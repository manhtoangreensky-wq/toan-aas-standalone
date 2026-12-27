from __future__ import annotations

import asyncio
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

JS_VISUAL_AUDIT = r"""(() => {
  function parseColor(str) {
    const m = String(str || '').match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
    if (!m) return null;
    return [Number(m[1]), Number(m[2]), Number(m[3]), m[4] === undefined ? 1 : Number(m[4])];
  }
  function relLum([r, g, b]) {
    const f = (c) => { const s = c / 255; return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4); };
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  }
  function blend(fg, bg) {
    const a = fg[3];
    return [fg[0]*a + bg[0]*(1-a), fg[1]*a + bg[1]*(1-a), fg[2]*a + bg[2]*(1-a), 1];
  }
  function effectiveBg(el) {
    const layers = [];
    let cur = el;
    while (cur && cur.nodeType === 1) {
      const c = parseColor(getComputedStyle(cur).backgroundColor);
      if (c && c[3] > 0) layers.push(c);
      cur = cur.parentElement;
    }
    let out = parseColor(getComputedStyle(document.documentElement).backgroundColor) || [243, 251, 252, 1];
    if (out[3] < 1) out = [out[0], out[1], out[2], 1];
    for (let i = layers.length - 1; i >= 0; i--) out = blend(layers[i], out);
    return out;
  }
  function contrastFor(fgStr, el) {
    const fg = parseColor(fgStr);
    if (!fg) return null;
    const bg = effectiveBg(el);
    const l1 = relLum(blend(fg, bg)), l2 = relLum(bg);
    return Number(((Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)).toFixed(2));
  }
  function isVisible(el) {
    if (!el) return false;
    const cs = getComputedStyle(el);
    if (cs.display === 'none' || cs.visibility === 'hidden' || Number(cs.opacity) === 0) return false;
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  }
  const lowContrast = [];
  for (const el of document.querySelectorAll('h1,h2,h3,h4,p,span,label,dt,dd,small,a,button,summary,li,em,strong')) {
    if (!isVisible(el) || el.disabled || el.closest('[disabled]') || el.closest('[aria-hidden="true"]')) continue;
    const txt = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()).map(n => n.textContent.trim()).join(' ');
    if (!txt) continue;
    const cs = getComputedStyle(el);
    const ratio = contrastFor(cs.color, el);
    if (ratio === null) continue;
    const size = parseFloat(cs.fontSize) || 14;
    const weight = parseInt(cs.fontWeight, 10) || 400;
    const threshold = (size >= 24 || (size >= 18.66 && weight >= 700)) ? 3.0 : 4.5;
    if (ratio < threshold) lowContrast.push({ tag: el.tagName.toLowerCase(), cls: String(el.className || '').slice(0, 40), text: txt.slice(0, 30), ratio, threshold });
  }
  return {
    vw: window.innerWidth,
    overflow: document.documentElement.scrollWidth > window.innerWidth,
    lowCount: lowContrast.length,
    lowContrast: lowContrast.slice(0, 10),
    fontFamily: getComputedStyle(document.body).fontFamily,
  };
})()"""


async def _run_batch1_chrome_suite() -> dict:
    chrome_path = find_chrome_executable()
    port = find_free_port()
    tmp_dir = Path(tempfile.mkdtemp(prefix="toanaas_s6_e2e_"))
    shot_dir = Path(os.environ.get("STEP6_EVIDENCE_DIR") or tmp_dir)
    shot_dir.mkdir(parents=True, exist_ok=True)
    db_path = tmp_dir / "e2e.db"
    assets_dir = tmp_dir / "assets"
    assets_dir.mkdir()
    origin = f"http://127.0.0.1:{port}"
    env = os.environ.copy()
    env.update({
        "DB_FILE": str(db_path),
        "WEBAPP_SESSION_DB_PATH": str(db_path),
        "WEB_SESSION_SECRET": "step6-chrome-e2e-secret-key-at-least-48-bytes!!",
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
    })
    log_file = open(tmp_dir / "server.log", "w", encoding="utf-8")
    proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app:app", "--host", "127.0.0.1", "--port", str(port), "--log-level", "warning"],
        env=env, cwd=str(ROOT), stdout=log_file, stderr=log_file,
    )
    results: dict = {"errors": [], "c06": {}, "c05": {}, "visual": [], "shots": []}
    try:
        for _ in range(60):
            try:
                if urllib.request.urlopen(f"{origin}/health", timeout=1).status == 200:
                    break
            except Exception:
                time.sleep(0.25)
        chrome_res = launch_headless_chrome(chrome_path=chrome_path, tmp_dir=tmp_dir)
        chrome_proc = chrome_res.proc
        try:
            async with websockets.connect(chrome_res.ws_url, max_size=50 * 1024 * 1024) as ws:
                mid = 0
                pending: dict[int, asyncio.Future] = {}
                load_ev = asyncio.Event()
                paused: list[dict] = []
                pause_patterns: list[str] = []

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
                            results["errors"].append(str(msg.get("params")))
                        elif msg.get("method") == "Fetch.requestPaused":
                            p = msg.get("params") or {}
                            u = (p.get("request") or {}).get("url", "")
                            s = msg.get("sessionId")
                            if any(pat in u for pat in pause_patterns):
                                paused.append({"requestId": p["requestId"], "url": u, "method": (p.get("request") or {}).get("method", ""), "sid": s})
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

                async def ev(expr: str):
                    res = await c("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True}, sid)
                    return (res.get("result") or {}).get("value")

                async def goto(url: str, wait: float = 0.7) -> None:
                    load_ev.clear()
                    await c("Page.navigate", {"url": url}, sid)
                    await asyncio.wait_for(load_ev.wait(), timeout=20)
                    await asyncio.sleep(wait)

                await c("Page.enable", s_id=sid)
                await c("Runtime.enable", s_id=sid)
                await c("Fetch.enable", {"patterns": [{"urlPattern": f"{origin}/api/v1/*"}]}, sid)

                await goto(f"{origin}/login?lang=vi", 0.5)
                await ev("""(async () => {
                  await fetch('/api/v1/auth/register', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email:'e2e_s6@example.com', password:'ProbePassword2026!', display_name:'Step6 E2E'})});
                  await fetch('/api/v1/auth/login', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email:'e2e_s6@example.com', password:'ProbePassword2026!'})});
                })()""")

                # C06-P0
                await goto(f"{origin}/voice/tts?lang=vi", 0.8)
                await ev("""(async () => {
                  const form = document.querySelector('form[data-portal-form][data-portal-route="/voice/tts"]');
                  const ta = form.querySelector('textarea[name="script"]');
                  ta.value = 'E2E Step6 C06 P0'; ta.dispatchEvent(new Event('input', {bubbles:true}));
                  form.querySelector('button[type="submit"], button[data-portal-action="workspace-draft-save"]').click();
                  await new Promise(r => setTimeout(r, 700));
                })()""")
                await goto(f"{origin}/workspace?lang=vi", 0.8)
                results["c06"]["P0"] = await ev("""(async () => {
                  const btn = document.querySelector('button[data-portal-action="workspace-draft-resume"]');
                  if (!btn) return {ok:false};
                  btn.click();
                  await new Promise(r => setTimeout(r, 800));
                  return {ok: window.location.pathname === '/voice/tts', script: document.querySelector('textarea[name="script"]')?.value || ''};
                })()""")

                # C06-O2 with wait loop for resume control
                await ev("document.querySelectorAll('.portal-toast').forEach(n => n.remove()); window.history.back();")
                btn_ready = await ev("""(async () => {
                  for (let i = 0; i < 20; i++) {
                    if (document.querySelector('button[data-portal-action="workspace-draft-resume"]')) return true;
                    await new Promise(r => setTimeout(r, 100));
                  }
                  return false;
                })()""")
                paused.clear()
                pause_patterns[:] = ["/api/v1/workspace/drafts/"]
                await ev("document.querySelector('button[data-portal-action=\"workspace-draft-resume\"]')?.click()")
                await asyncio.sleep(0.35)
                await ev("window.history.forward()")
                await asyncio.sleep(0.45)
                pause_patterns.clear()
                for pr in list(paused):
                    await c("Fetch.continueRequest", {"requestId": pr["requestId"]}, pr["sid"])
                paused.clear()
                await asyncio.sleep(0.6)
                results["c06"]["O2"] = {"btnReady": btn_ready, **(await ev("(() => ({path: window.location.pathname, toasts: [...document.querySelectorAll('.portal-toast')].map(x=>x.textContent.trim())}))()"))}

                # C06-S2 save interrupted by soft back
                await goto(f"{origin}/voice/tts?lang=vi", 0.8)
                await ev("document.querySelectorAll('.portal-toast').forEach(n => n.remove())")
                paused.clear()
                pause_patterns[:] = ["/api/v1/workspace/drafts"]
                await ev("""(() => {
                  const form = document.querySelector('form[data-portal-form][data-portal-route="/voice/tts"]');
                  const ta = form.querySelector('textarea[name="script"]');
                  ta.value = 'E2E S2 stale route'; ta.dispatchEvent(new Event('input', {bubbles:true}));
                  form.querySelector('button[type="submit"], button[data-portal-action="workspace-draft-save"]').click();
                })()""")
                await asyncio.sleep(0.35)
                await ev("window.history.back()")
                await asyncio.sleep(0.45)
                pause_patterns.clear()
                for pr in list(paused):
                    await c("Fetch.continueRequest", {"requestId": pr["requestId"]}, pr["sid"])
                paused.clear()
                await asyncio.sleep(0.6)
                results["c06"]["S2"] = await ev("(() => ({path: window.location.pathname, toasts: [...document.querySelectorAll('.portal-toast')].map(x=>x.textContent.trim())}))()")

                # C05 stale cue-sheet after rehydrate
                seed = await ev("""(async () => {
                  const me = await (await fetch('/api/v1/auth/me')).json();
                  const csrf = me?.data?.csrf_token || '';
                  const v = await (await fetch('/api/v1/voice-studio/vaults', {method:'POST', headers:{'Content-Type':'application/json','X-CSRF-Token':csrf}, body: JSON.stringify({title:'E2E C05 Vault', vault_kind:'delivery_style', language:'vi', style_notes:'calm clear probe notes', use_context:'probe', consent_status:'not_required', consent_note:'', is_default:false, tags:[], idempotency_key:'probe-vault-c05-e2e-1'})})).json();
                  const vid = v?.data?.vault?.id;
                  if (!vid) return {ok:false, v};
                  const s = await (await fetch('/api/v1/voice-studio/vaults/' + vid + '/scripts', {method:'POST', headers:{'Content-Type':'application/json','X-CSRF-Token':csrf}, body: JSON.stringify({title:'Script C05', script_kind:'narration', language:'vi', audience:'', pace_wpm:140, script_text:'Xin chào mọi người hôm nay đọc chậm rãi rõ ràng.', delivery_notes:'', pronunciation_notes:'', tags:[], expected_revision:1, idempotency_key:'probe-script-c05-e2e-1'})})).json();
                  return {ok: Boolean(s?.data?.script?.id), vid, sid: s?.data?.script?.id, v, s};
                })()""")
                assert seed and seed.get("ok"), f"C05 seed failed: {seed}"
                vid = seed["vid"]
                await goto(f"{origin}/voice-studio/{vid}?lang=vi", 0.8)
                paused.clear()
                pause_patterns[:] = ["/cue-sheet"]
                await ev("document.querySelector('button[data-portal-action=\"voice-script-cue-sheet\"]')?.click()")
                await asyncio.sleep(0.35)
                busy_mid = await ev("document.querySelector('button[data-portal-action=\"voice-script-cue-sheet\"]')?.getAttribute('aria-busy')")
                pause_patterns.clear()
                await ev("""(async () => {
                  document.querySelectorAll('.portal-toast').forEach(n => n.remove());
                  const f = document.querySelector('form[data-portal-action="voice-script-update"]');
                  const inp = f.querySelector('[name="title"]');
                  inp.value = 'Script Updated E2E'; inp.dispatchEvent(new Event('input', {bubbles:true}));
                  f.querySelector('button[type="submit"]').click();
                  await new Promise(r => setTimeout(r, 700));
                })()""")
                await ev("document.querySelectorAll('.portal-toast').forEach(n => n.remove())")
                for pr in list(paused):
                    await c("Fetch.continueRequest", {"requestId": pr["requestId"]}, pr["sid"])
                paused.clear()
                await asyncio.sleep(0.6)
                after_cue = await ev("(() => ({toasts: [...document.querySelectorAll('.portal-toast')].map(x=>x.textContent.trim()), cueCount: document.querySelectorAll('.portal-voice-cue-sheet').length, busy: document.querySelector('button[data-portal-action=\"voice-script-cue-sheet\"]')?.getAttribute('aria-busy')}))()")
                results["c05"] = {"busyMid": busy_mid, "afterRelease": after_cue}

                # Visual & WCAG matrix across Light/Dark and mobile/tablet/desktop viewports + CJK font check
                matrix = [
                    ("/", "light", 390, 844, "landing_light_390.png"),
                    ("/", "dark", 1440, 900, "landing_dark_1440.png"),
                    ("/login?lang=zh", "light", 390, 844, "login_zh_light_390.png"),
                    ("/dashboard", "dark", 1440, 900, "dashboard_dark_1440.png"),
                    ("/voice/tts", "light", 390, 844, None),
                    (f"/voice-studio/{vid}", "light", 700, 900, "voicestudio_light_700.png"),
                    (f"/voice-studio/{vid}", "dark", 701, 900, None),
                    ("/music/song", "light", 390, 844, None),
                    ("/workspace", "dark", 1440, 900, None),
                ]
                for route, theme, w, h, shot_name in matrix:
                    await c("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": 1, "mobile": w <= 430}, sid)
                    await ev(f"localStorage.setItem('toan-aas-portal-theme','{theme}'); localStorage.setItem('toanaas.portal.theme','{theme}');")
                    await goto(f"{origin}{route}", 0.7)
                    audit = await ev(JS_VISUAL_AUDIT)
                    results["visual"].append({"route": route, "theme": theme, "vw": w, **audit})
                    if shot_name:
                        shot_b64 = (await c("Page.captureScreenshot", {"format": "png"}, sid)).get("data", "")
                        if shot_b64:
                            import base64
                            out_png = shot_dir / shot_name
                            out_png.write_bytes(base64.b64decode(shot_b64))
                            results["shots"].append(str(out_png))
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
    return results


def test_step6_closure_batch1_chrome_e2e() -> None:
    res = asyncio.run(_run_batch1_chrome_suite())
    assert res["errors"] == [], f"Uncaught runtime exceptions: {res['errors']}"
    assert res["c06"]["P0"]["ok"] is True
    assert res["c06"]["P0"]["script"] == "E2E Step6 C06 P0"
    assert res["c06"]["O2"]["btnReady"] is True
    assert res["c06"]["O2"]["toasts"] == []
    assert res["c06"]["S2"]["toasts"] == []
    assert res["c05"]["busyMid"] == "true"
    assert res["c05"]["afterRelease"]["cueCount"] == 0
    assert res["c05"]["afterRelease"]["toasts"] == []
    assert res["c05"]["afterRelease"]["busy"] in (None, "false")
    for entry in res["visual"]:
        assert entry["overflow"] is False, f"Horizontal overflow on {entry}"
        assert entry["lowCount"] == 0, f"Low contrast on {entry}"
        assert "Noto Sans SC" in entry["fontFamily"], f"Missing CJK fallback on {entry}"


from tests.test_step6_c01_c13_closure_chrome_e2e import test_step6_c01_c13_closure_chrome_e2e  # noqa: E402,F401
from tests.test_public_auth_placeholder_contrast import test_public_auth_placeholder_contrast_matrix  # noqa: E402,F401
from tests.test_public_auth_placeholder_cleanup import (  # noqa: E402,F401
    test_graceful_browser_close_waits_without_signals,
    test_already_exited_process_never_connects_or_signals,
    test_invalid_url_or_port_never_connects_and_uses_fallback,
    test_pre_send_failures_fall_back_immediately_to_terminate,
    test_post_send_lost_ack_or_error_waits_and_skips_signals_if_exited,
    test_post_send_lost_ack_or_error_timeout_falls_back_to_terminate,
    test_post_send_lost_ack_timeout_escalates_kill_and_propagates,
    test_no_signal_if_process_exits_during_protocol_error,
    test_wait_timeouts_escalate_terminate_kill_and_propagate_final_failure,
    test_caller_initializes_ws_url_and_always_calls_cleanup,
)


if __name__ == "__main__":
    data = asyncio.run(_run_batch1_chrome_suite())
    print(json.dumps(data, ensure_ascii=False, indent=2))
