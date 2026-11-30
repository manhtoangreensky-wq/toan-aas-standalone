"""Native CSS-component regression; full actual-app proof is a separate gate.

No FastAPI/auth modules, database, accounts, provider, ENV file or network page.
Raw application CSS is resolved by Chrome itself, not a custom cascade parser.
"""
from __future__ import annotations

import asyncio
import json
from pathlib import Path
import subprocess
import time
import urllib.request

import pytest
import websockets

from scripts.ci.run_browser_verification import find_chrome_executable, find_free_port

ROOT = Path(__file__).resolve().parents[1]
HTML = """<!doctype html><html data-portal-theme="__THEME__">
<head><style>__CSS__</style></head>
<body class="portal-shell" data-portal-app-kind="customer">
<main class="portal-main" id="portal-main"><article class="portal-auth-page portal-auth-page--access">
<section class="portal-card portal-card-pad portal-auth-card" style="width:320px">
<span class="portal-password-control"><input class="portal-input" type="password" aria-label="Mật khẩu">
<button id="probe" class="portal-password-toggle" type="button" aria-label="Hiện">
<span data-portal-password-toggle-label>Hiện</span></button></span>
</section></article></main></body></html>"""
MEASURE = """(async () => {
  const element = document.getElementById("probe");
  await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  await Promise.all(element.getAnimations().filter(item => item.playState === "running" &&
    item.effect?.getTiming().iterations !== Infinity).map(item => item.finished.catch(() => {})));
  const label = element.querySelector("span"), foreground = getComputedStyle(label), background = getComputedStyle(element);
  const rgba = value => {
    const canvas = new OffscreenCanvas(1, 1), ctx = canvas.getContext("2d");
    ctx.fillStyle = value; ctx.fillRect(0, 0, 1, 1);
    return [...ctx.getImageData(0, 0, 1, 1).data];
  };
  return {text: label.textContent, foreground: rgba(foreground.webkitTextFillColor || foreground.color),
    background: rgba(background.backgroundColor), opacity: background.opacity,
    fontSize: foreground.fontSize, type: element.getAttribute("type")};
})()"""


def _luminance(rgb):
    channels = [value / 255 for value in rgb[:3]]
    linear = [value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4 for value in channels]
    return sum(value * weight for value, weight in zip(linear, (0.2126, 0.7152, 0.0722)))


async def _probe(ws_url, css):
    results, external, counter = {}, [], 0
    async with websockets.connect(ws_url, max_size=4 * 1024 * 1024) as ws:
        async def send(method, params=None, session=None):
            nonlocal counter
            counter += 1
            request = {"id": counter, "method": method, "params": params or {}}
            if session:
                request["sessionId"] = session
            await ws.send(json.dumps(request))
            while True:
                message = json.loads(await asyncio.wait_for(ws.recv(), timeout=15))
                if message.get("method") == "Network.requestWillBeSent":
                    url = message["params"]["request"]["url"]
                    if url.startswith(("http:", "https:", "ws:", "wss:")):
                        external.append(url)
                if message.get("id") == request["id"]:
                    assert "error" not in message, message.get("error")
                    return message.get("result", {})

        target = await send("Target.createTarget", {"url": "about:blank"})
        attached = await send("Target.attachToTarget", {"targetId": target["targetId"], "flatten": True})
        session = attached["sessionId"]
        for method in ("Page.enable", "Runtime.enable", "DOM.enable", "CSS.enable", "Network.enable"):
            await send(method, session=session)
        await send("Network.setBlockedURLs", {"urls": ["http://*", "https://*", "ws://*", "wss://*"]}, session)
        await send("Emulation.setEmulatedMedia", {"features": [{"name": "prefers-reduced-motion", "value": "reduce"}]}, session)
        await send("Emulation.setDeviceMetricsOverride", {"width": 390, "height": 844, "deviceScaleFactor": 1, "mobile": False}, session)
        for theme in ("light", "dark"):
            frame = (await send("Page.getFrameTree", session=session))["frameTree"]["frame"]["id"]
            await send("Page.setDocumentContent", {"frameId": frame, "html": HTML.replace("__THEME__", theme).replace("__CSS__", css)}, session)
            document = await send("DOM.getDocument", session=session)
            node = await send("DOM.querySelector", {"nodeId": document["root"]["nodeId"], "selector": "#probe"}, session)
            assert node["nodeId"] > 0
            for state in ("hover", "focus-visible"):
                pseudo = ["hover"] if state == "hover" else ["focus", "focus-visible"]
                await send("CSS.forcePseudoState", {"nodeId": node["nodeId"], "forcedPseudoClasses": pseudo}, session)
                measured = await send("Runtime.evaluate", {"expression": MEASURE, "awaitPromise": True, "returnByValue": True}, session)
                assert "exceptionDetails" not in measured, measured.get("exceptionDetails")
                results[(theme, state)] = measured["result"]["value"]
        await send("Target.closeTarget", {"targetId": target["targetId"]})
    assert external == [], "CSS component must not request external resources"
    assert len(results) == 4
    return results


@pytest.fixture(scope="module")
def chromium_probe(tmp_path_factory):
    css = "\n".join((ROOT / "static/portal" / name).read_text(encoding="utf-8") for name in ("portal.css", "portal-theme.css"))
    assert "</style" not in css.lower()
    directory = tmp_path_factory.mktemp("auth_toggle_css")
    port = find_free_port()
    with (directory / "chrome.log").open("wb") as log:
        process = subprocess.Popen([
            find_chrome_executable(), "--headless=new", "--no-sandbox", "--disable-dev-shm-usage",
            "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-extensions",
            "--no-first-run", "--no-default-browser-check", f"--remote-debugging-port={port}",
            f"--user-data-dir={directory / 'profile'}", "about:blank",
        ], stdout=subprocess.DEVNULL, stderr=log)
        try:
            deadline, ws_url = time.monotonic() + 25, None
            while time.monotonic() < deadline and process.poll() is None:
                try:
                    with urllib.request.urlopen(f"http://127.0.0.1:{port}/json/version", timeout=1) as response:
                        ws_url = json.load(response)["webSocketDebuggerUrl"]
                    break
                except (OSError, ValueError, KeyError):
                    time.sleep(0.1)
            assert ws_url, "Owned headless Chrome did not become ready"
            return asyncio.run(_probe(ws_url, css))
        finally:
            process.terminate()
            try:
                process.wait(timeout=8)
            except subprocess.TimeoutExpired:
                process.kill()
                process.wait(timeout=5)


@pytest.mark.parametrize("theme", ["light", "dark"])
@pytest.mark.parametrize("state", ["hover", "focus-visible"])
def test_password_toggle_interactive_text_is_readable(chromium_probe, theme, state):
    measured = chromium_probe[(theme, state)]
    assert measured["text"] == "Hiện" and measured["type"] == "button"
    assert measured["foreground"][3] == measured["background"][3] == 255, measured
    assert measured["opacity"] == "1"
    a, b = (_luminance(measured[key]) for key in ("foreground", "background"))
    ratio = (max(a, b) + 0.05) / (min(a, b) + 0.05)
    assert ratio >= 4.5, f"{theme}/{state}: {ratio:.6f}:1, actual colors={measured}"
