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

import websockets

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.ci.run_browser_verification import (
    find_chrome_executable,
    find_free_port,
    launch_headless_chrome,
)


async def _run_motion_7a_7b_probe() -> dict:
    chrome_path = find_chrome_executable()
    port = find_free_port()
    tmp_dir = Path(tempfile.mkdtemp(prefix="toanaas_m7ab_"))
    db_path = tmp_dir / "m7ab.db"
    assets_dir = tmp_dir / "assets"
    assets_dir.mkdir()
    origin = f"http://127.0.0.1:{port}"
    env = os.environ.copy()
    env.update({
        "DB_FILE": str(db_path),
        "WEBAPP_SESSION_DB_PATH": str(db_path),
        "WEB_SESSION_SECRET": "motion-7a-7b-chrome-secret-key-at-least-48-bytes!!",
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
    out: dict = {"errors": [], "motion7a": {}, "motion7b": {}}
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

                async def goto(url: str, wait: float = 0.6) -> None:
                    load_ev.clear()
                    await c("Page.navigate", {"url": url}, sid)
                    await asyncio.wait_for(load_ev.wait(), timeout=20)
                    await asyncio.sleep(wait)

                async def inject_perf_observers() -> None:
                    await c("Page.addScriptToEvaluateOnNewDocument", {
                        "source": """(() => {
                          window.__s6Perf = { cls: 0, lcp: 0, longtasks: 0 };
                          try {
                            new PerformanceObserver((list) => {
                              for (const e of list.getEntries()) if (!e.hadRecentInput) window.__s6Perf.cls += e.value;
                            }).observe({ type: 'layout-shift', buffered: true });
                          } catch {}
                          try {
                            new PerformanceObserver((list) => {
                              for (const e of list.getEntries()) window.__s6Perf.lcp = Math.max(window.__s6Perf.lcp, e.startTime);
                            }).observe({ type: 'largest-contentful-paint', buffered: true });
                          } catch {}
                          try {
                            new PerformanceObserver((list) => {
                              window.__s6Perf.longtasks += list.getEntries().length;
                            }).observe({ type: 'longtask', buffered: true });
                          } catch {}
                        })();"""
                    }, sid)

                await c("Page.enable", None, sid)
                await c("Runtime.enable", None, sid)
                await c("Emulation.setDeviceMetricsOverride", {"width": 1440, "height": 900, "deviceScaleFactor": 1, "mobile": False}, sid)
                await inject_perf_observers()

                # 1. Public Landing Motion 7b (normal motion)
                await goto(f"{origin}/?lang=vi", 1.1)
                landing_metrics = await ev("""(async () => {
                  let frames = 0; const t0 = performance.now();
                  await new Promise((res) => {
                    function step() {
                      frames++;
                      if (performance.now() - t0 >= 450) res(); else requestAnimationFrame(step);
                    }
                    requestAnimationFrame(step);
                  });
                  const elapsed = performance.now() - t0;
                  const fps = Math.round((frames * 1000) / Math.max(1, elapsed));
                  const tBtn = document.querySelector('a.portal-button, button.portal-button');
                  const clickStart = performance.now();
                  if (tBtn) tBtn.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
                  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
                  const inpMs = Math.round(performance.now() - clickStart);
                  const rootStyle = getComputedStyle(document.documentElement);
                  const fastToken = rootStyle.getPropertyValue('--portal-motion-fast').trim();
                  const baseToken = rootStyle.getPropertyValue('--portal-motion-base').trim();
                  return {
                    cls: Number(window.__s6Perf.cls.toFixed(4)),
                    lcpMs: Math.round(window.__s6Perf.lcp),
                    longtasks: window.__s6Perf.longtasks,
                    fps, inpMs, fastToken, baseToken
                  };
                })()""")
                out["motion7b"]["landing"] = landing_metrics

                # 2. Authenticate and test Dashboard Motion 7a
                await goto(f"{origin}/login?lang=vi", 0.4)
                await ev("""(async () => {
                  await fetch('/api/v1/auth/register', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email:'m7ab_probe@example.com', password:'ProbePassword2026!', display_name:'M7AB'})});
                  await fetch('/api/v1/auth/login', {method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({email:'m7ab_probe@example.com', password:'ProbePassword2026!'})});
                })()""")

                # Quick scroll test during the 0..450ms window using .portal-workspace scrollTop
                await goto(f"{origin}/dashboard?lang=vi", 0.15)
                scroll_check = await ev("""(async () => {
                  const ws = document.querySelector('.portal-workspace');
                  if (ws) ws.scrollTop = 900;
                  await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
                  return {
                    wsTop: ws ? ws.scrollTop : 0,
                    winY: window.scrollY,
                    pendingAfterScroll: document.querySelectorAll('.is-pending').length
                  };
                })()""")

                # Fresh dashboard load without scrolling -> once hydration + WORKSPACE_REVEAL_FALLBACK_MS (900ms) settle, 0 targets remain at opacity 0.12
                await goto(f"{origin}/dashboard?lang=vi", 0.3)
                settled_check = await ev("""(async () => {
                  let targets = [];
                  for (let i = 0; i < 30; i++) {
                    targets = [...document.querySelectorAll('.portal-dashboard-motion-target, .portal-workspace-motion-target')];
                    const rem = targets.filter((t) => t.classList.contains('is-pending') || parseFloat(getComputedStyle(t).opacity) < 0.99);
                    if (targets.length >= 3 && rem.length === 0) break;
                    await new Promise((r) => setTimeout(r, 100));
                  }
                  const pending = targets.filter((t) => t.classList.contains('is-pending')).length;
                  const dim = targets.filter((t) => parseFloat(getComputedStyle(t).opacity) < 0.99).length;
                  return {
                    targetCount: targets.length,
                    pendingCount: pending,
                    dimCount: dim,
                    cls: Number(window.__s6Perf.cls.toFixed(4)),
                    lcpMs: Math.round(window.__s6Perf.lcp),
                    longtasks: window.__s6Perf.longtasks
                  };
                })()""")

                # Dynamic prefers-reduced-motion toggle cleanup on open dashboard
                await c("Emulation.setEmulatedMedia", {"features": [{"name": "prefers-reduced-motion", "value": "reduce"}]}, sid)
                await asyncio.sleep(0.25)
                reduced_toggle = await ev("""(() => ({
                  reducedMatches: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
                  leftoverPending: document.querySelectorAll('.is-pending').length,
                  leftoverMotionAttr: document.querySelectorAll('[data-portal-motion]').length,
                  targetClasses: document.querySelectorAll('.portal-dashboard-motion-target').length
                }))()""")

                # Rapid navigations + overlapping ViewTransition replace() calls -> 0 InvalidStateError / runtime exceptions
                await c("Emulation.setEmulatedMedia", {"features": []}, sid)
                await goto(f"{origin}/dashboard?lang=vi", 0.5)
                rapid_replace = await ev("""(async () => {
                  const main = document.querySelector('main');
                  const shell = document.querySelector('.portal-shell');
                  const motion = window.TOANAASPortalMotion;
                  if (motion && main && typeof motion.replace === 'function') {
                    await Promise.all([
                      motion.replace(shell, main, () => {}, { animate: true }),
                      motion.replace(shell, main, () => {}, { animate: true }),
                    ]);
                  }
                  return { ok: Boolean(motion && main) };
                })()""")
                for r in ["/voice/tts", "/workspace", "/music/song", "/voice-studio"]:
                    await c("Page.navigate", {"url": f"{origin}{r}"}, sid)
                    await asyncio.sleep(0.08)
                await goto(f"{origin}/dashboard?lang=vi", 0.5)
                rapid_nav = await ev("""(async () => {
                  for (let i = 0; i < 30; i++) {
                    const ts = [...document.querySelectorAll('.portal-dashboard-motion-target, .portal-workspace-motion-target')];
                    if (ts.length >= 3 && ts.every((t) => !t.classList.contains('is-pending') && parseFloat(getComputedStyle(t).opacity) >= 0.99)) break;
                    await new Promise((r) => setTimeout(r, 100));
                  }
                  return {
                    ok: true,
                    finalPath: window.location.pathname,
                    dimAtEnd: [...document.querySelectorAll('.portal-dashboard-motion-target')].filter((t) => t.classList.contains('is-pending') || parseFloat(getComputedStyle(t).opacity) < 0.99).length
                  };
                })()""")
                rapid_nav["rapidReplace"] = rapid_replace

                out["motion7a"] = {"scrollCheck": scroll_check, "settledNoScroll": settled_check, "reducedToggle": reduced_toggle, "rapidNav": rapid_nav}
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


def test_step6_motion_7a_dashboard_scroller_and_7b_telemetry() -> None:
    res = asyncio.run(_run_motion_7a_7b_probe())
    assert res["errors"] == [], f"Runtime errors during motion 7a/7b: {res['errors']}"

    assert res["motion7a"]["scrollCheck"]["pendingAfterScroll"] == 0, f"Scroll on .portal-workspace failed: {res['motion7a']}"
    assert res["motion7a"]["rapidNav"]["dimAtEnd"] == 0, f"Rapid nav left dim dashboard targets: {res['motion7a']}"

    settled = res["motion7a"]["settledNoScroll"]
    assert settled["targetCount"] >= 3, f"Expected dashboard targets, got {settled}"
    assert settled["pendingCount"] == 0, f"Stuck .is-pending targets on dashboard: {settled}"
    assert settled["dimCount"] == 0, f"Dim targets stuck at low opacity: {settled}"
    assert settled["cls"] < 0.10, f"Dashboard CLS too high: {settled}"
    assert settled["lcpMs"] <= 2500, f"Dashboard LCP > 2.5s: {settled}"

    reduced = res["motion7a"]["reducedToggle"]
    assert reduced["reducedMatches"] is True
    assert reduced["leftoverPending"] == 0
    assert reduced["leftoverMotionAttr"] == 0
    assert reduced["targetClasses"] == 0

    landing = res["motion7b"]["landing"]
    assert landing["cls"] < 0.10, f"Landing CLS too high: {landing}"
    assert landing["lcpMs"] <= 2500, f"Landing LCP > 2.5s: {landing}"
    assert landing["inpMs"] <= 200, f"Landing INP > 200ms: {landing}"
    assert landing["fps"] >= 20, f"Chrome rAF FPS anomalously low: {landing}"


if __name__ == "__main__":
    print(json.dumps(asyncio.run(_run_motion_7a_7b_probe()), indent=2))
