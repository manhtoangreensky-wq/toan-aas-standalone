from __future__ import annotations

import asyncio
import base64
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request

import pytest
import websockets

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.ci.run_browser_verification import (
    find_chrome_executable,
    find_free_port,
    launch_headless_chrome,
)

VIEWPORTS = (320, 375, 390, 414, 700, 701, 768, 1024, 1440)


async def _run_c01_c13_chrome_e2e() -> dict:
    from tests.test_step6_closure_chrome_gates import JS_VISUAL_AUDIT

    chrome_path = find_chrome_executable()
    port = find_free_port()
    tmp_dir = Path(tempfile.mkdtemp(prefix="toanaas_s6_c13_"))
    shot_dir = Path(os.environ.get("STEP6_EVIDENCE_DIR") or tmp_dir)
    shot_dir.mkdir(parents=True, exist_ok=True)
    db_path = tmp_dir / "c13.db"
    assets_dir = tmp_dir / "assets"
    assets_dir.mkdir()
    origin = f"http://127.0.0.1:{port}"
    env = os.environ.copy()
    env.update({
        "DB_FILE": str(db_path),
        "WEBAPP_SESSION_DB_PATH": str(db_path),
        "WEB_SESSION_SECRET": "step6-c13-chrome-e2e-secret-key-48-bytes-long!!",
        "WEBAPP_ASSET_VAULT_ENABLED": "true",
        "WEBAPP_ASSET_VAULT_ROOT": str(assets_dir),
        "WEBAPP_COPYFAST_ENABLED": "true",
        "WEBAPP_ADMIN_ERP_ENABLED": "true",
        "WEBAPP_VOICE_STUDIO_ENABLED": "true",
        "WEBAPP_PWA_ENABLED": "false",
        "WEBAPP_TOPOLOGY": "sqlite_single_replica",
        "WEBAPP_REPLICA_COUNT": "1",
        "WEBAPP_RATE_LIMIT_DISABLED": "true",
        "TTS_PROVIDER": "disabled",
        "PAYOS_ENABLED": "false",
        "PYTHONUTF8": "1",
    })
    log_file = open(tmp_dir / "server.log", "w", encoding="utf-8")
    proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app:app", "--host", "127.0.0.1", "--port", str(port), "--log-level", "warning"],
        env=env, cwd=str(ROOT), stdout=log_file, stderr=log_file,
    )
    out: dict = {"errors": [], "locales": {}, "c04": {}, "c05": {}, "c06": {}, "viewports": [], "wcagRoutes": [], "c01Inputs": {}, "shots": []}
    try:
        for _ in range(60):
            try:
                if urllib.request.urlopen(f"{origin}/health", timeout=1).status == 200:
                    break
            except Exception:
                time.sleep(0.2)
        chrome_res = launch_headless_chrome(chrome_path=chrome_path, tmp_dir=tmp_dir)
        chrome_proc = chrome_res.proc
        try:
            async with websockets.connect(chrome_res.ws_url, max_size=50 * 1024 * 1024) as ws:
                mid = 0
                pending: dict[int, asyncio.Future] = {}
                load_ev = asyncio.Event()
                paused: list[dict] = []
                pause_pats: list[str] = []

                async def reader() -> None:
                    while True:
                        try:
                            msg = json.loads(await ws.recv())
                        except Exception:
                            break
                        if msg.get("id") in pending:
                            pending.pop(msg["id"]).set_result(msg.get("result", {}))
                        elif msg.get("method") == "Page.loadEventFired":
                            load_ev.set()
                        elif msg.get("method") == "Runtime.exceptionThrown":
                            out["errors"].append(str(msg.get("params")))
                        elif msg.get("method") == "Fetch.requestPaused":
                            p = msg.get("params") or {}
                            u = (p.get("request") or {}).get("url", "")
                            s = msg.get("sessionId")
                            if any(pat in u for pat in pause_pats):
                                paused.append({"requestId": p["requestId"], "url": u, "sid": s})
                            else:
                                asyncio.create_task(c("Fetch.continueRequest", {"requestId": p["requestId"]}, s))

                rt = asyncio.create_task(reader())

                async def c(m: str, p: dict | None = None, s_id: str | None = None) -> dict:
                    nonlocal mid
                    mid += 1
                    fut = asyncio.get_running_loop().create_future()
                    pending[mid] = fut
                    payload: dict = {"id": mid, "method": m, "params": p or {}}
                    if s_id:
                        payload["sessionId"] = s_id
                    await ws.send(json.dumps(payload))
                    return await asyncio.wait_for(fut, timeout=20)

                tid = (await c("Target.createTarget", {"url": "about:blank"}))["targetId"]
                sid = (await c("Target.attachToTarget", {"targetId": tid, "flatten": True}))["sessionId"]
                await c("Page.enable", s_id=sid)
                await c("Runtime.enable", s_id=sid)
                await c("Fetch.enable", {"patterns": [{"urlPattern": f"{origin}/api/v1/*"}]}, sid)

                async def goto(url: str, wait: float = 0.65) -> None:
                    load_ev.clear()
                    await c("Page.navigate", {"url": url}, sid)
                    await asyncio.wait_for(load_ev.wait(), timeout=20)
                    await asyncio.sleep(wait)

                async def ev(expr: str):
                    res = await c("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True}, sid)
                    assert "exceptionDetails" not in res, f"JS exception: {res.get('exceptionDetails')}"
                    return (res.get("result") or {}).get("value")

                async def wait_sel(sel: str, timeout: float = 12.0) -> None:
                    deadline = asyncio.get_running_loop().time() + timeout
                    js_sel = json.dumps(sel)
                    while True:
                        if await ev(f"Boolean(document.querySelector({js_sel}))"):
                            return
                        if asyncio.get_running_loop().time() >= deadline:
                            raise AssertionError(f"Timed out waiting for selector {sel} on {await ev('location.pathname')}")
                        await asyncio.sleep(0.05)

                async def wait_cond(js_expr: str, desc: str, timeout: float = 12.0) -> None:
                    deadline = asyncio.get_running_loop().time() + timeout
                    while True:
                        if await ev(js_expr):
                            return
                        if asyncio.get_running_loop().time() >= deadline:
                            raise AssertionError(f"Timed out waiting for {desc} on {await ev('location.pathname')}")
                        await asyncio.sleep(0.05)

                async def snap(name: str) -> None:
                    b64 = (await c("Page.captureScreenshot", {"format": "png"}, sid)).get("data", "")
                    if b64:
                        p = shot_dir / name
                        p.write_bytes(base64.b64decode(b64))
                        out["shots"].append(str(p))

                # C09/C02 public routes WCAG Light/Dark (1440 & 390) before login
                await goto(f"{origin}/login?lang=vi", 0.2)
                await wait_sel(".portal-auth-page")
                for pub_route in ("/login?lang=vi", "/register?lang=vi", "/password-recovery?lang=vi", "/legal", "/privacy"):
                    for th in ("light", "dark"):
                        for vw in (1440, 390):
                            await c("Emulation.setDeviceMetricsOverride", {"width": vw, "height": 900, "deviceScaleFactor": 1, "mobile": vw <= 430}, sid)
                            await ev(f"localStorage.setItem('toan-aas-portal-theme','{th}'); window.TOANAASTheme?.setTheme?.('{th}');")
                            await goto(f"{origin}{pub_route}", 0.2)
                            await wait_sel(".portal-auth-page, .portal-page h1")
                            await ev(f"window.TOANAASTheme?.setTheme?.('{th}');")
                            await asyncio.sleep(0.15)
                            vis = await ev("({attr:document.documentElement.getAttribute('data-portal-theme'), audit:" + JS_VISUAL_AUDIT + "})")
                            out["wcagRoutes"].append({"route": pub_route, "theme": th, "vw": vw, "attr": vis["attr"], "overflow": vis["audit"]["overflow"], "lowCount": vis["audit"]["lowCount"], "low": vis["audit"]["lowContrast"]})
                            if pub_route == "/login?lang=vi" and th == "dark" and vw == 1440:
                                await snap("c09_login_dark_1440.png")

                await ev(f"localStorage.setItem('toan-aas-portal-theme','light'); window.TOANAASTheme?.setTheme?.('light');")
                await c("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False}, sid)
                await goto(f"{origin}/login?lang=vi", 0.2)
                await wait_sel(".portal-auth-page")
                await ev("""(async () => {
                  for (const [email, name] of [['actor_a@example.com','ActorA'],['actor_b@example.com','ActorB']]) {
                    await fetch('/api/v1/auth/register', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email, password:'QaPassword!2026', display_name:name})});
                  }
                  await fetch('/api/v1/auth/login', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email:'actor_a@example.com', password:'QaPassword!2026'})});
                })()""")
                await goto(f"{origin}/dashboard", 0.25)
                await wait_sel(".portal-page h1")

                # C01 + C03 + C13 across real profile interface-locale API
                for loc in ("en", "zh", "vi"):
                    api_res = await ev(f"""(async () => {{
                      const me = await (await fetch('/api/v1/auth/me', {{credentials:'same-origin'}})).json();
                      const r = await fetch('/api/v1/auth/profile/interface-locale', {{
                        method:'POST', credentials:'same-origin',
                        headers:{{'Content-Type':'application/json','X-CSRF-Token': me?.data?.csrf_token || ''}},
                        body: JSON.stringify({{locale: {json.dumps(loc)}}})
                      }});
                      return r.status;
                    }})()""")
                    await c("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 1, "mobile": True}, sid)
                    await goto(f"{origin}/music/song", 0.2)
                    await wait_sel("[data-music-product-state]")
                    song = await ev("""(() => ({
                      lang: document.documentElement.lang,
                      state: document.querySelector('[data-music-product-state]')?.textContent?.trim() || '',
                      title: document.title
                    }))()""")
                    if loc == "zh":
                        await snap("c13_music_song_zh_390.png")
                    await goto(f"{origin}/voice-studio", 0.2)
                    await wait_sel('[data-portal-form][data-portal-action="voice-vault-create"]')
                    vs_err = await ev("""(async () => {
                      document.querySelectorAll('.portal-toast').forEach(n => n.remove());
                      const f = document.querySelector('[data-portal-form][data-portal-action="voice-vault-create"]');
                      const ti = f?.querySelector('[name="title"]');
                      if (ti) ti.value = '';
                      f?.querySelector('button[type="submit"]')?.click();
                      await new Promise(r => setTimeout(r, 200));
                      return [...document.querySelectorAll('.portal-toast')].map(n => n.textContent.trim());
                    })()""")
                    await goto(f"{origin}/voice/clone", 0.2)
                    await wait_sel("[data-voice-clone-steps] ol li")
                    clone = await ev("""(() => ({
                      steps: document.querySelectorAll('[data-voice-clone-steps] ol li').length,
                      summary: document.querySelector('[data-voice-clone-steps] summary')?.textContent?.trim() || '',
                      notice: document.querySelector('.portal-form-note')?.textContent?.trim() || ''
                    }))()""")
                    if loc == "en":
                        await snap("c01_clone_en_390.png")
                    out["locales"][loc] = {"api": api_res, "song": song, "vsErr": vs_err, "clone": clone}

                # C04 all 14 Voice Studio write + compose + cue-sheet endpoints
                await c("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False}, sid)
                await goto(f"{origin}/voice-studio", 0.6)
                c04 = await ev("""(async () => {
                  const me = await (await fetch('/api/v1/auth/me', {credentials:'same-origin'})).json();
                  const csrf = me?.data?.csrf_token || '';
                  const req = async (m, u, b) => {
                    const r = await fetch('/api/v1' + u, {
                      method: m, credentials: 'same-origin',
                      headers: {'Content-Type':'application/json','X-CSRF-Token':csrf},
                      body: JSON.stringify({...b, idempotency_key: 'c04-' + Math.random().toString(36).slice(2) + 'abcdefghij'})
                    });
                    return {status: r.status, json: await r.json()};
                  };
                  const v1 = await req('POST', '/voice-studio/vaults', {title:'TikTok Voice Vault', vault_kind:'delivery_style', language:'vi', style_notes:'Warm', use_context:'YouTube', consent_status:'not_required', consent_note:'', is_default:false, tags:[]});
                  const vid = v1.json.data.vault.id;
                  const vUpd = await req('PATCH', `/voice-studio/vaults/${vid}`, {expected_revision: v1.json.data.vault.revision, title:'TikTok Voice Vault v2', vault_kind:'delivery_style', language:'vi', style_notes:'Clear', use_context:'Facebook', consent_status:'not_required', consent_note:'', is_default:false, tags:[]});
                  const vDup = await req('POST', `/voice-studio/vaults/${vid}/duplicate`, {expected_revision: vUpd.json.data.vault.revision});
                  const vArch = await req('POST', `/voice-studio/vaults/${vid}/archive`, {expected_revision: vUpd.json.data.vault.revision});
                  const vRest = await req('POST', `/voice-studio/vaults/${vid}/restore`, {expected_revision: vArch.json.data.vault.revision});
                  const vRV = await req('POST', `/voice-studio/vaults/${vid}/restore-version`, {expected_revision: vRest.json.data.vault.revision, target_revision: 1});
                  const vComp = await req('POST', `/voice-studio/vaults/${vid}/compose`, {expected_revision: vRV.json.data.vault.revision});
                  const s1 = await req('POST', `/voice-studio/vaults/${vid}/scripts`, {expected_revision: vComp.json.data.vault.revision, title:'Script C04', script_kind:'narration', language:'vi', audience:'Khán giả', pace_wpm:145, script_text:'Giữ nguyên tên YouTube và Facebook.', delivery_notes:'Rõ ràng', pronunciation_notes:'', tags:[]});
                  const sid1 = s1.json.data.script.id;
                  const sUpd = await req('PATCH', `/voice-studio/vaults/${vid}/scripts/${sid1}`, {expected_revision: s1.json.data.script.revision, title:'Script C04 v2', script_kind:'narration', language:'vi', audience:'Khán giả', pace_wpm:150, script_text:'Giữ nguyên tên YouTube và Facebook.', delivery_notes:'Chậm', pronunciation_notes:'', tags:[]});
                  const sDup = await req('POST', `/voice-studio/vaults/${vid}/scripts/${sid1}/duplicate`, {expected_revision: sUpd.json.data.script.revision});
                  const sArch = await req('POST', `/voice-studio/vaults/${vid}/scripts/${sid1}/archive`, {expected_revision: sUpd.json.data.script.revision});
                  const sRest = await req('POST', `/voice-studio/vaults/${vid}/scripts/${sid1}/restore`, {expected_revision: sArch.json.data.script.revision});
                  const sRV = await req('POST', `/voice-studio/vaults/${vid}/scripts/${sid1}/restore-version`, {expected_revision: sRest.json.data.script.revision, target_revision: 1});
                  const cue = await fetch(`/api/v1/voice-studio/vaults/${vid}/scripts/${sid1}/cue-sheet`, {credentials:'same-origin'});
                  return {vid, sid1, statuses:[v1.status,vUpd.status,vDup.status,vArch.status,vRest.status,vRV.status,vComp.status,s1.status,sUpd.status,sDup.status,sArch.status,sRest.status,sRV.status,cue.status]};
                })()""")
                out["c04"] = c04
                vid, sid1 = c04["vid"], c04["sid1"]

                # C02/C09/C12 viewport matrix 320..1440 including 700/701 breakpoint
                await goto(f"{origin}/voice-studio/{vid}", 0.25)
                await wait_sel(f'[data-portal-action="voice-script-cue-sheet"][data-voice-script-id="{sid1}"]')
                c12_text = await ev("document.body.innerText.includes('YouTube') && document.body.innerText.includes('Facebook')")
                out["c04"]["c12Preserved"] = c12_text
                await snap("c04_voicestudio_dom_1440.png")
                for vw in VIEWPORTS:
                    await c("Emulation.setDeviceMetricsOverride", {"width": vw, "height": 900, "deviceScaleFactor": 1, "mobile": vw <= 430}, sid)
                    await asyncio.sleep(0.15)
                    vis = await ev(JS_VISUAL_AUDIT)
                    dup_ids = await ev("(() => { const m=new Map(); for(const e of document.querySelectorAll('[id]')) m.set(e.id,(m.get(e.id)||0)+1); return [...m.entries()].filter(([,c])=>c>1); })()")
                    out["viewports"].append({"vw": vw, "overflow": vis["overflow"], "lowCount": vis["lowCount"], "dupIds": dup_ids})
                    if vw == 701:
                        await ev("localStorage.setItem('toan-aas-portal-theme','dark'); localStorage.setItem('toanaas.portal.theme','dark'); document.documentElement.dataset.theme='dark';")
                        await asyncio.sleep(0.15)
                        await snap("c02_voicestudio_701_dark.png")

                # C05-D01/D06 busy -> SPA nav -> delayed release
                await c("Emulation.setDeviceMetricsOverride", {"width": 1280, "height": 900, "deviceScaleFactor": 1, "mobile": False}, sid)
                await goto(f"{origin}/voice-studio/{vid}", 0.25)
                await wait_sel(f'[data-portal-action="voice-script-cue-sheet"][data-voice-script-id="{sid1}"]')
                paused.clear()
                pause_pats[:] = [f"/voice-studio/vaults/{vid}/scripts/{sid1}/cue-sheet"]
                busy_mid = await ev(f"""(() => {{
                  document.querySelectorAll('.portal-toast').forEach(n => n.remove());
                  const btn = document.querySelector('[data-portal-action="voice-script-cue-sheet"][data-voice-script-id="{sid1}"]');
                  btn.click();
                  return btn.getAttribute('aria-busy') + '|' + Boolean(btn.disabled);
                }})()""")
                for _ in range(80):
                    if paused:
                        break
                    await asyncio.sleep(0.05)
                await ev("document.querySelector('a[href=\"/voice\"]')?.click()")
                await wait_cond("location.pathname === '/voice'", "C05 nav to /voice")
                pause_pats.clear()
                for pr in list(paused):
                    await c("Fetch.continueRequest", {"requestId": pr["requestId"]}, pr["sid"])
                paused.clear()
                await asyncio.sleep(0.5)
                out["c05"] = {"busyMid": busy_mid, **(await ev("(() => ({path:location.pathname, cueCount:document.querySelectorAll('.portal-voice-cue-sheet').length, toasts:[...document.querySelectorAll('.portal-toast')].map(n=>n.textContent.trim())}))()"))}

                # Seed 2 drafts for C06-O1, editedUpdateAssociation, R1, H2, H1, S1
                seeded_ids: list[str] = []
                for txt in ("DRAFT_A_HOLD", "DRAFT_B_FAST"):
                    await goto(f"{origin}/voice/tts", 0.2)
                    await wait_sel('form[data-portal-form][data-portal-route="/voice/tts"] textarea[name="script"]')
                    await ev(f"""(() => {{
                      const f = document.querySelector('form[data-portal-form][data-portal-route="/voice/tts"]');
                      const ta = f.querySelector('textarea[name="script"]');
                      ta.value = {json.dumps(txt)}; ta.dispatchEvent(new Event('input', {{bubbles:true}}));
                      f.querySelector('button[type="submit"], button[data-portal-action="workspace-draft-save"]').click();
                    }})()""")
                    await wait_cond(f"(async () => {{ const r = await fetch('/api/v1/workspace/drafts?limit=10', {{credentials:'same-origin'}}); const d = await r.json(); const ids = ((d && d.data && d.data.items) || []).map(x => x.id); return ids.some(id => !{json.dumps(seeded_ids)}.includes(id)); }})()", f"seeded draft {txt}")
                    new_id = await ev(f"(async () => {{ const r = await fetch('/api/v1/workspace/drafts?limit=10', {{credentials:'same-origin'}}); const d = await r.json(); const ids = ((d && d.data && d.data.items) || []).map(x => x.id); return ids.find(id => !{json.dumps(seeded_ids)}.includes(id)) || ''; }})()")
                    seeded_ids.append(new_id)
                id_a, id_b = seeded_ids[0], seeded_ids[1]
                await goto(f"{origin}/workspace", 0.25)
                await wait_sel(f'[data-portal-action="workspace-draft-resume"][data-workspace-draft-id="{id_a}"]')
                await wait_sel(f'[data-portal-action="workspace-draft-resume"][data-workspace-draft-id="{id_b}"]')

                # C06-O1: Resume A held, Resume B fast, release A -> B stays + 1 toast
                paused.clear()
                pause_pats[:] = [f"/api/v1/workspace/drafts/{id_a}"]
                await ev(f"""(() => {{
                  document.querySelectorAll('.portal-toast').forEach(n => n.remove());
                  document.querySelector('[data-portal-action="workspace-draft-resume"][data-workspace-draft-id="{id_a}"]')?.click();
                }})()""")
                for _ in range(80):
                    if paused:
                        break
                    await asyncio.sleep(0.05)
                await ev(f"document.querySelector('[data-portal-action=\"workspace-draft-resume\"][data-workspace-draft-id=\"{id_b}\"]')?.click()")
                await wait_cond("location.pathname === '/voice/tts' && document.querySelector('textarea[name=\"script\"]')?.value === 'DRAFT_B_FAST'", "C06-O1 fast resume B hydrated")
                pause_pats.clear()
                for pr in list(paused):
                    await c("Fetch.continueRequest", {"requestId": pr["requestId"]}, pr["sid"])
                paused.clear()
                await asyncio.sleep(0.5)
                o1_state = await ev("(() => ({path:location.pathname, script:document.querySelector('textarea[name=\"script\"]')?.value || '', toasts:[...document.querySelectorAll('.portal-toast')].map(n=>n.textContent.trim())}))()")
                out["c06"]["O1"] = o1_state

                # C06 editedUpdateAssociation -> update -> reload /workspace -> resume id_b -> persisted
                await ev("""(() => {
                  const f = document.querySelector('form[data-portal-form][data-portal-route="/voice/tts"]');
                  const ta = f.querySelector('textarea[name="script"]');
                  ta.value = 'EDITED_ASSOC_V2'; ta.dispatchEvent(new Event('input', {bubbles:true}));
                  const btn = document.querySelector('button[data-portal-action="workspace-draft-update"]') || f.querySelector('button[type="submit"]');
                  btn?.click();
                })()""")
                await wait_cond(f"(async () => {{ const r = await fetch('/api/v1/workspace/drafts/{id_b}', {{credentials:'same-origin'}}); const d = await r.json(); return d?.data?.item?.input?.script === 'EDITED_ASSOC_V2' || d?.data?.draft?.input?.script === 'EDITED_ASSOC_V2'; }})()", "draft update persisted")
                await goto(f"{origin}/workspace", 0.25)
                await wait_sel(f'[data-portal-action="workspace-draft-resume"][data-workspace-draft-id="{id_b}"]')
                await ev(f"document.querySelector('[data-portal-action=\"workspace-draft-resume\"][data-workspace-draft-id=\"{id_b}\"]')?.click()")
                await wait_cond("location.pathname === '/voice/tts' && document.querySelector('textarea[name=\"script\"]')?.value === 'EDITED_ASSOC_V2'", "C06 editedReload hydrated")
                out["c06"]["editedReload"] = await ev("document.querySelector('textarea[name=\"script\"]')?.value || ''")

                # C06-R1: workspace refresh held -> SPA nav /dashboard -> release
                await goto(f"{origin}/workspace", 0.25)
                await wait_sel('[data-portal-action="workspace-drafts-refresh"]')
                paused.clear()
                pause_pats[:] = ["/api/v1/workspace/drafts?"]
                await ev("document.querySelectorAll('.portal-toast').forEach(n => n.remove()); document.querySelector('[data-portal-action=\"workspace-drafts-refresh\"]')?.click();")
                for _ in range(80):
                    if paused:
                        break
                    await asyncio.sleep(0.05)
                await ev("document.querySelector('a[href=\"/dashboard\"]')?.click()")
                await asyncio.sleep(0.4)
                pause_pats.clear()
                for pr in list(paused):
                    await c("Fetch.continueRequest", {"requestId": pr["requestId"]}, pr["sid"])
                paused.clear()
                await asyncio.sleep(0.5)
                out["c06"]["R1"] = await ev("(() => ({path:location.pathname, toasts:[...document.querySelectorAll('.portal-toast')].map(n=>n.textContent.trim())}))()")

                # C06-H2 (403 on draft detail) & H1 (stale 401 on /auth/me after nav)
                await goto(f"{origin}/workspace", 0.25)
                await wait_sel(f'[data-portal-action="workspace-draft-resume"][data-workspace-draft-id="{id_a}"]')
                paused.clear()
                pause_pats[:] = [f"/api/v1/workspace/drafts/{id_a}"]
                await ev(f"document.querySelector('[data-portal-action=\"workspace-draft-resume\"][data-workspace-draft-id=\"{id_a}\"]')?.click()")
                for _ in range(80):
                    if paused:
                        break
                    await asyncio.sleep(0.05)
                pause_pats.clear()
                for pr in list(paused):
                    await c("Fetch.fulfillRequest", {
                        "requestId": pr["requestId"], "responseCode": 403,
                        "responseHeaders": [{"name": "Content-Type", "value": "application/json"}],
                        "body": base64.b64encode(b'{"ok":false,"detail":"Forbidden"}').decode(),
                    }, pr["sid"])
                paused.clear()
                await asyncio.sleep(0.5)
                out["c06"]["H2"] = await ev("location.pathname")

                # C06-S1: cross-session Actor A Resume held -> session switched to Actor B -> release A's 200 payload
                paused.clear()
                pause_pats[:] = [f"/api/v1/workspace/drafts/{id_a}"]
                await ev(f"document.querySelectorAll('.portal-toast').forEach(n => n.remove()); document.querySelector('[data-portal-action=\"workspace-draft-resume\"][data-workspace-draft-id=\"{id_a}\"]')?.click()")
                for _ in range(80):
                    if paused:
                        break
                    await asyncio.sleep(0.05)
                await ev("""(async () => {
                  const me = await (await fetch('/api/v1/auth/me', {credentials:'same-origin'})).json();
                  await fetch('/api/v1/auth/logout', {method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json','X-CSRF-Token':me?.data?.csrf_token||''}, body:'{}'});
                  await fetch('/api/v1/auth/login', {method:'POST', credentials:'same-origin', headers:{'Content-Type':'application/json'}, body:JSON.stringify({email:'actor_b@example.com', password:'QaPassword!2026'})});
                  window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true}));
                })()""")
                await asyncio.sleep(0.7)
                pause_pats.clear()
                for pr in list(paused):
                    await c("Fetch.fulfillRequest", {
                        "requestId": pr["requestId"], "responseCode": 200,
                        "responseHeaders": [{"name": "Content-Type", "value": "application/json"}],
                        "body": base64.b64encode(json.dumps({"ok": True, "status": "read_only", "data": {"item": {"id": id_a, "feature_key": "voice_tts", "route": "/voice/tts", "input": {"script": "SECRET_ACTOR_A_ONLY"}}, "draft": {"id": id_a, "feature_key": "voice_tts", "route": "/voice/tts", "input": {"script": "SECRET_ACTOR_A_ONLY"}}}}).encode()).decode(),
                    }, pr["sid"])
                paused.clear()
                await asyncio.sleep(0.5)
                out["c06"]["S1"] = await ev("(() => ({hasSecret:document.body.innerText.includes('SECRET_ACTOR_A_ONLY'), taVal:document.querySelector('textarea[name=\"script\"]')?.value || null, toasts:[...document.querySelectorAll('.portal-toast')].map(n=>n.textContent.trim())}))()")

                # C06-H1: stale 401 /api/v1/auth/me triggered before nav -> fulfill after SPA nav -> stays on /dashboard
                await ev("localStorage.setItem('toan-aas-portal-theme','light'); window.TOANAASTheme?.setTheme?.('light');")
                await goto(f"{origin}/workspace", 0.25)
                await wait_sel('a[href="/dashboard"]')
                paused.clear()
                pause_pats[:] = ["/api/v1/auth/me"]
                await ev("window.dispatchEvent(new PageTransitionEvent('pageshow', {persisted:true}));")
                for _ in range(40):
                    if paused:
                        break
                    await asyncio.sleep(0.05)
                await ev("document.querySelector('a[href=\"/dashboard\"]')?.click()")
                await asyncio.sleep(0.35)
                pause_pats.clear()
                for pr in list(paused):
                    await c("Fetch.fulfillRequest", {
                        "requestId": pr["requestId"], "responseCode": 401,
                        "responseHeaders": [{"name": "Content-Type", "value": "application/json"}],
                        "body": base64.b64encode(b'{"detail":"expired"}').decode(),
                    }, pr["sid"])
                paused.clear()
                await asyncio.sleep(0.5)
                out["c06"]["H1"] = {"fulfilled": True, "path": await ev("location.pathname")}

                # C01 sample/audio file upload guards on /voice/clone and /music/upload
                for fi_route, fi_name in (("/voice/clone", "sample"), ("/music/upload", "audio")):
                    await goto(f"{origin}{fi_route}", 0.2)
                    await wait_sel(f'input[type="file"][name="{fi_name}"]')
                    out["c01Inputs"][fi_route] = await ev(f"(() => {{ const el = document.querySelector('input[type=\"file\"][name=\"{fi_name}\"]'); return el ? {{name: el.name, disabled: el.disabled, accept: el.accept}} : null; }})()")

                # Extended C09/C02 Light/Dark WCAG sweep across customer routes (desktop & mobile)
                for cust_route in ("/music", "/music/upload", "/video/product", "/pricing", "/wallet", "/wallet/topup", "/account", "/account?oauth=error", "/account/security", "/account/activity", "/account/data-controls", "/tools", "/support"):
                    for th in ("light", "dark"):
                        for vw in (1440, 390):
                            await c("Emulation.setDeviceMetricsOverride", {"width": vw, "height": 900, "deviceScaleFactor": 1, "mobile": vw <= 430}, sid)
                            await ev(f"localStorage.setItem('toan-aas-portal-theme','{th}'); window.TOANAASTheme?.setTheme?.('{th}');")
                            await goto(f"{origin}{cust_route}", 0.2)
                            await wait_sel(".portal-page h1")
                            await ev(f"window.TOANAASTheme?.setTheme?.('{th}');")
                            await asyncio.sleep(0.2)
                            vis = await ev("({attr:document.documentElement.getAttribute('data-portal-theme'), eyebrowOk:(()=>{const eb=document.querySelector('.portal-hero .portal-eyebrow'); if(!eb) return true; const m=/rgba?\\((\\d+),\\s*(\\d+),\\s*(\\d+)/.exec(getComputedStyle(eb).color||''); return !m || (document.documentElement.getAttribute('data-portal-theme')==='dark' ? Number(m[1])+Number(m[2])>=200 : Number(m[2])<140);})(), audit:" + JS_VISUAL_AUDIT + "})")
                            out["wcagRoutes"].append({"route": cust_route, "theme": th, "vw": vw, "attr": vis["attr"], "eyebrowOk": vis["eyebrowOk"], "overflow": vis["audit"]["overflow"], "lowCount": vis["audit"]["lowCount"], "low": vis["audit"]["lowContrast"]})
                            if th == "light" and vw == 1440 and cust_route in ("/pricing", "/tools", "/account"):
                                await snap(f"c09_{cust_route.strip('/').replace('/', '_')}_light_1440.png")

                rt.cancel()
                await asyncio.gather(rt, return_exceptions=True)
        finally:
            chrome_proc.terminate()
            try:
                chrome_proc.wait(timeout=5)
            except Exception:
                chrome_proc.kill()
    finally:
        proc.terminate()
        try:
            proc.wait(timeout=5)
        except Exception:
            proc.kill()
        log_file.close()
        shutil.rmtree(tmp_dir, ignore_errors=True)
    return out


def test_step6_c01_c13_closure_chrome_e2e() -> None:
    res = asyncio.run(_run_c01_c13_chrome_e2e())
    assert res["errors"] == [], f"Runtime exceptions: {res['errors']}"

    expected_val = {
        "en": "Complete the required fields before continuing.",
        "zh": "请先填写必填项，然后继续。",
        "vi": "Hãy hoàn tất các trường bắt buộc trước khi tiếp tục.",
    }
    for loc, exp_err in expected_val.items():
        row = res["locales"][loc]
        assert row["api"] == 200
        assert exp_err in row["vsErr"]
        assert "Chưa" not in row["song"]["state"] if loc != "vi" else True
        assert row["clone"]["steps"] == 7

    assert res["c04"]["statuses"] == [200] * 14
    assert res["c04"]["c12Preserved"] is True

    for vp in res["viewports"]:
        assert vp["overflow"] is False, vp
        assert vp["lowCount"] == 0, vp
        assert vp["dupIds"] == [], vp

    assert res["c05"]["busyMid"] == "true|true"
    assert res["c05"]["path"] == "/voice"
    assert res["c05"]["cueCount"] == 0
    assert res["c05"]["toasts"] == []

    assert res["c06"]["O1"]["path"] == "/voice/tts"
    assert res["c06"]["O1"]["script"] == "DRAFT_B_FAST"
    assert len(res["c06"]["O1"]["toasts"]) == 1
    assert res["c06"]["editedReload"] == "EDITED_ASSOC_V2"
    assert res["c06"]["R1"]["path"] == "/dashboard"
    assert res["c06"]["R1"]["toasts"] == []
    assert res["c06"]["H2"] == "/workspace"
    assert res["c06"]["S1"]["hasSecret"] is False
    assert res["c06"]["S1"]["taVal"] != "SECRET_ACTOR_A_ONLY"
    assert res["c06"]["H1"]["path"] == "/dashboard", res["c06"]
    assert res["c01Inputs"]["/voice/clone"]["disabled"] is True
    assert res["c01Inputs"]["/music/upload"]["disabled"] is True
    for wcag in res["wcagRoutes"]:
        assert wcag["attr"] == wcag["theme"], wcag
        assert wcag.get("eyebrowOk", True) is True, wcag
        assert wcag["overflow"] is False, wcag
        assert wcag["lowCount"] == 0, wcag
    assert res["c06"]["S1"]["toasts"] == []
