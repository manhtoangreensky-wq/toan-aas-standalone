"""Native CSS-component regression for public auth input placeholders; no app/auth/DB/server.

Raw candidate CSS and immutable Git BASE CSS are resolved directly by headless Chrome.
"""
from __future__ import annotations

import asyncio
import html
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import urllib.request

import websockets

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from scripts.ci.run_browser_verification import find_chrome_executable, find_free_port

BASE_SHA = "e896afbb0a5a90edef75f96564a49f4de42e8eaf"
GENERIC_ANCHOR = (
    ".portal-auth-page--access .portal-input::placeholder,\n"
    ".portal-auth-page--access .portal-textarea::placeholder {\n"
    "  color: var(--portal-light-placeholder);\n"
    "}"
)
ROUTES = (
    ("/login", "public", (
        ("email", "email", "Email", "you@example.com"),
        ("password", "password", "Mật khẩu", "Nhập mật khẩu"),
    )),
    ("/register", "public", (
        ("name", "text", "Tên hiển thị", "Tên bạn muốn dùng"),
        ("email", "email", "Email", "you@example.com"),
        ("password", "password", "Mật khẩu", "Tối thiểu 12 ký tự"),
        ("confirm_password", "password", "Xác nhận mật khẩu", "Nhập lại mật khẩu"),
    )),
    ("/password-recovery", "public", (
        ("email", "email", "Email", "you@example.com"),
    )),
    ("/admin/login", "comparator", (
        ("email", "email", "Email", "admin@example.com"),
        ("password", "password", "Mật khẩu", "Nhập mật khẩu"),
    )),
    ("/dashboard", "comparator", (
        ("query", "text", "Tìm kiếm", "Tìm nhanh"),
        ("note", "textarea", "Ghi chú", "Ghi chú nội bộ"),
    )),
)
MEASURE_JS = """(async () => {
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const canvas = new OffscreenCanvas(1, 1), ctx = canvas.getContext("2d");
  const rgba = v => { ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = "rgba(0,0,0,0)"; ctx.fillStyle = v; ctx.fillRect(0, 0, 1, 1); return [...ctx.getImageData(0, 0, 1, 1).data]; };
  const NEW_SEL = 'html:not([data-portal-theme="dark"]) .portal-auth-page--access form:is([data-portal-route="/login"], [data-portal-route="/register"], [data-portal-route="/password-recovery"]) .portal-input';
  const out = [];
  for (const el of document.querySelectorAll("form[data-portal-route] .portal-input, form[data-portal-route] .portal-textarea")) {
    await Promise.all(el.getAnimations().filter(a => a.playState === "running" && a.effect?.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => {})));
    const inp = getComputedStyle(el), ph = getComputedStyle(el, "::placeholder"), rect = el.getBoundingClientRect();
    const phColor = rgba(ph.color), phFill = rgba(ph.webkitTextFillColor || ph.color);
    const phBg = rgba(ph.backgroundColor), inpBg = rgba(inp.backgroundColor), inpColor = rgba(inp.color);
    let unknown = null, backing = null;
    if (ph.opacity !== "1" || inp.opacity !== "1") unknown = `opacity:${ph.opacity}/${inp.opacity}`;
    else if (ph.backgroundImage !== "none" || inp.backgroundImage !== "none") unknown = "bgImage";
    else if (phColor[3] !== 255 || phFill[3] !== 255 || String(phColor) !== String(phFill)) unknown = `phAlpha:${phColor}/${phFill}`;
    else if (phBg[3] === 255) backing = phBg;
    else if (phBg[3] !== 0) unknown = `phBgAlpha:${phBg[3]}`;
    else if (inpBg[3] === 255) backing = inpBg;
    else if (inpBg[3] !== 0) unknown = `inpBgAlpha:${inpBg[3]}`;
    let cur = el.parentElement;
    while (!unknown && cur) {
      const cs = getComputedStyle(cur);
      if (cs.opacity !== "1" || cs.filter !== "none" || (cs.backdropFilter && cs.backdropFilter !== "none") || cs.mixBlendMode !== "normal" || cs.clipPath !== "none") {
        unknown = `ancestor:${cur.tagName}`; break;
      }
      if (!backing) {
        if (cs.backgroundImage !== "none") { unknown = `ancestorBgImg:${cur.tagName}`; break; }
        const abg = rgba(cs.backgroundColor);
        if (abg[3] === 255) backing = abg;
        else if (abg[3] !== 0) { unknown = `ancestorBgAlpha:${cur.tagName}`; break; }
      }
      cur = cur.parentElement;
    }
    if (!unknown && !backing) unknown = "noOpaqueBacking";
    out.push({
      tag: el.tagName.toLowerCase(), name: el.getAttribute("name"), type: el.getAttribute("type") || "",
      placeholder: el.getAttribute("placeholder"), value: el.value, disabled: el.disabled,
      label: (el.closest("label")?.querySelector("span")?.textContent || "").trim(),
      matchesNewRule: el.matches(NEW_SEL), phColor, backing, unknown, phOpacity: ph.opacity, inpOpacity: inp.opacity,
      inpColor, inpBg, fontSize: inp.fontSize, phFontSize: ph.fontSize,
      border: [inp.borderTopColor, inp.borderRightColor, inp.borderBottomColor, inp.borderLeftColor, inp.borderTopWidth],
      width: Number(rect.width.toFixed(2)), height: Number(rect.height.toFixed(2)),
    });
  }
  return out;
})()"""


def _luminance(rgb: list[int]) -> float:
    linear = [(c / 255.0) / 12.92 if (c / 255.0) <= 0.04045 else ((c / 255.0 + 0.055) / 1.055) ** 2.4 for c in rgb[:3]]
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2]


def _contrast(fg: list[int], bg: list[int]) -> float:
    l1, l2 = _luminance(fg), _luminance(bg)
    return (max(l1, l2) + 0.05) / (min(l1, l2) + 0.05)


def _build_html(css: str, theme: str, route: str, fields: tuple[tuple[str, str, str, str], ...]) -> str:
    body_cls = "portal-shell" if route == "/dashboard" else "portal-shell portal-shell--auth"
    art_cls = "portal-page" if route == "/dashboard" else "portal-auth-page portal-auth-page--access"
    card_cls = "portal-card portal-card-pad" if route == "/dashboard" else "portal-card portal-card-pad portal-auth-card"
    max_w = 560 if route == "/dashboard" else 360
    controls = []
    for name, kind, label, placeholder in fields:
        lbl = html.escape(label)
        ph = html.escape(placeholder, quote=True)
        nm = html.escape(name, quote=True)
        if kind == "textarea":
            ctl = f'<textarea class="portal-textarea" name="{nm}" placeholder="{ph}"></textarea>'
        else:
            ctl = f'<input class="portal-input" name="{nm}" type="{html.escape(kind, quote=True)}" placeholder="{ph}">'
        controls.append(f'<label class="portal-field"><span>{lbl}</span>{ctl}</label>')
    return (
        f'<!doctype html><html lang="vi" data-portal-theme="{theme}"><head><style>{css}</style></head>'
        f'<body class="{body_cls}" data-portal-app-kind="customer"><main class="portal-main" id="portal-main">'
        f'<article class="{art_cls}"><section class="{card_cls}" style="width:min(100%, {max_w}px)">'
        f'<form data-portal-form data-portal-route="{html.escape(route, quote=True)}">{"".join(controls)}</form>'
        f"</section></article></main></body></html>"
    )


async def _probe(ws_url: str, css_variants: dict[str, str]) -> tuple[dict, list[str]]:
    obs: dict = {}
    external: list[str] = []
    counter = 0
    async with websockets.connect(ws_url, max_size=8 * 1024 * 1024) as ws:
        async def send(method: str, params: dict | None = None, session: str | None = None) -> dict:
            nonlocal counter
            counter += 1
            req = {"id": counter, "method": method, "params": params or {}}
            if session:
                req["sessionId"] = session
            await ws.send(json.dumps(req))
            while True:
                msg = json.loads(await asyncio.wait_for(ws.recv(), timeout=15))
                if msg.get("method") == "Network.requestWillBeSent":
                    url = msg["params"]["request"]["url"]
                    if url.startswith(("http:", "https:", "ws:", "wss:")):
                        external.append(url)
                if msg.get("id") == req["id"]:
                    assert "error" not in msg, msg.get("error")
                    return msg.get("result", {})

        target = await send("Target.createTarget", {"url": "about:blank"})
        session = (await send("Target.attachToTarget", {"targetId": target["targetId"], "flatten": True}))["sessionId"]
        for method in ("Page.enable", "Runtime.enable", "Network.enable"):
            await send(method, session=session)
        await send("Network.setBlockedURLs", {"urls": ["http://*", "https://*", "ws://*", "wss://*"]}, session)
        await send("Emulation.setEmulatedMedia", {"features": [{"name": "prefers-reduced-motion", "value": "reduce"}]}, session)
        frame = (await send("Page.getFrameTree", session=session))["frameTree"]["frame"]["id"]
        for width, height in ((390, 844), (1440, 900)):
            await send("Emulation.setDeviceMetricsOverride", {"width": width, "height": height, "deviceScaleFactor": 1, "mobile": width <= 430}, session)
            for theme in ("light", "dark"):
                for variant, css in css_variants.items():
                    for route, kind, fields in ROUTES:
                        await send("Page.setDocumentContent", {"frameId": frame, "html": _build_html(css, theme, route, fields)}, session)
                        res = await send("Runtime.evaluate", {"expression": MEASURE_JS, "awaitPromise": True, "returnByValue": True}, session)
                        assert "exceptionDetails" not in res, res.get("exceptionDetails")
                        items = res["result"]["value"]
                        assert len(items) == len(fields)
                        for item in items:
                            obs[(variant, kind, theme, width, route, item["name"])] = item
        await send("Target.closeTarget", {"targetId": target["targetId"]})
    return obs, external


def _stop_owned_chrome(process: subprocess.Popen, ws_url: str | None, port: int) -> None:
    if process.poll() is not None:
        return

    close_sent = False
    graceful_ack = False
    valid_url = False
    if (
        isinstance(port, int)
        and not isinstance(port, bool)
        and 1 <= port <= 65535
        and isinstance(ws_url, str)
    ):
        prefix = f"ws://127.0.0.1:{port}/devtools/browser/"
        if ws_url.startswith(prefix):
            browser_id = ws_url[len(prefix):]
            valid_url = (
                0 < len(browser_id) <= 128
                and all(
                    ch in "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_"
                    for ch in browser_id
                )
            )

    if valid_url:
        async def _send_browser_close() -> bool:
            nonlocal close_sent
            connector = websockets.connect(
                ws_url,
                open_timeout=2,
                close_timeout=2,
                max_size=64 * 1024,
            )
            ws = await asyncio.wait_for(connector.__aenter__(), timeout=2)
            close_exc = (None, None, None)
            acked = False
            try:
                await asyncio.wait_for(
                    ws.send(json.dumps({"id": 1, "method": "Browser.close"})),
                    timeout=2,
                )
                close_sent = True
                deadline = asyncio.get_running_loop().time() + 2.0
                for _ in range(32):
                    remaining = deadline - asyncio.get_running_loop().time()
                    if remaining <= 0:
                        break
                    msg = json.loads(await asyncio.wait_for(ws.recv(), timeout=remaining))
                    if not isinstance(msg, dict):
                        break
                    msg_id = msg.get("id")
                    if isinstance(msg_id, int) and not isinstance(msg_id, bool) and msg_id == 1:
                        acked = "error" not in msg
                        break
                return acked
            except BaseException as exc:
                close_exc = (type(exc), exc, exc.__traceback__)
                raise
            finally:
                await asyncio.wait_for(connector.__aexit__(*close_exc), timeout=2)

        try:
            graceful_ack = asyncio.run(_send_browser_close())
        except Exception:
            graceful_ack = False

    if graceful_ack:
        try:
            process.wait(timeout=8)
            return
        except subprocess.TimeoutExpired:
            pass

    if process.poll() is not None:
        return

    if close_sent and not graceful_ack:
        try:
            process.wait(timeout=8)
            return
        except subprocess.TimeoutExpired:
            if process.poll() is not None:
                return

    process.terminate()
    try:
        process.wait(timeout=8)
    except subprocess.TimeoutExpired:
        process.kill()
        process.wait(timeout=5)


def test_public_auth_placeholder_contrast_matrix() -> None:
    cand_portal = (ROOT / "static/portal/portal.css").read_text(encoding="utf-8")
    cand_theme = (ROOT / "static/portal/portal-theme.css").read_text(encoding="utf-8")
    base_portal = subprocess.check_output(["git", "show", f"{BASE_SHA}:static/portal/portal.css"], cwd=ROOT).decode("utf-8")
    base_theme = subprocess.check_output(["git", "show", f"{BASE_SHA}:static/portal/portal-theme.css"], cwd=ROOT).decode("utf-8")
    assert "--portal-light-placeholder: #5b7d86;" in cand_theme
    assert "--portal-muted: #456b77;" in cand_theme
    assert cand_theme.count(GENERIC_ANCHOR) == 1
    cand_css, base_css = f"{cand_portal}\n{cand_theme}", f"{base_portal}\n{base_theme}"
    assert "</style" not in cand_css.lower() and "</style" not in base_css.lower()

    with tempfile.TemporaryDirectory(prefix="public_auth_ph_") as tmp:
        directory = Path(tmp)
        port = find_free_port()
        with (directory / "chrome.log").open("wb") as log:
            process = subprocess.Popen([
                find_chrome_executable(), "--headless=new", "--no-sandbox", "--disable-dev-shm-usage",
                "--disable-background-networking", "--disable-component-update", "--disable-sync", "--disable-extensions",
                "--no-first-run", "--no-default-browser-check", f"--remote-debugging-port={port}",
                f"--user-data-dir={directory / 'profile'}", "about:blank",
            ], stdout=subprocess.DEVNULL, stderr=log)
            ws_url = None
            try:
                deadline = time.monotonic() + 25
                while time.monotonic() < deadline and process.poll() is None:
                    try:
                        with urllib.request.urlopen(f"http://127.0.0.1:{port}/json/version", timeout=1) as resp:
                            ws_url = json.load(resp)["webSocketDebuggerUrl"]
                        break
                    except (OSError, ValueError, KeyError):
                        time.sleep(0.1)
                assert ws_url, "Owned headless Chrome did not become ready"
                obs, external = asyncio.run(_probe(ws_url, {"base": base_css, "candidate": cand_css}))
            finally:
                _stop_owned_chrome(process, ws_url, port)

    assert external == [], f"External requests blocked: {external}"
    public_keys = [k for k in obs if k[0] == "candidate" and k[1] == "public"]
    comp_keys = [k for k in obs if k[0] == "candidate" and k[1] == "comparator"]
    assert len(public_keys) == 28 and len(comp_keys) == 16
    for item in obs.values():
        assert item["unknown"] is None and item["phColor"][3] == 255 and item["backing"][3] == 255, item

    preserved_fields = ("inpColor", "inpBg", "inpOpacity", "fontSize", "border", "width", "height", "name", "type", "placeholder", "value", "disabled", "label")
    for _, kind, theme, width, route, name in public_keys:
        base = obs[("base", kind, theme, width, route, name)]
        cand = obs[("candidate", kind, theme, width, route, name)]
        for field in preserved_fields:
            assert cand[field] == base[field], f"public {theme}/{width}/{route}/{name} {field} changed"
        if theme == "light":
            assert base["phColor"][:3] == [91, 125, 134] and base["backing"][:3] == [255, 255, 255]
            assert _contrast(base["phColor"], base["backing"]) < 4.5
        else:
            assert base["phColor"][:3] == [131, 165, 173] and base["backing"][:3] == [10, 45, 53]
            assert cand["phColor"] == base["phColor"] and cand["backing"] == base["backing"]
            assert cand["matchesNewRule"] is False and _contrast(cand["phColor"], cand["backing"]) >= 4.5

    for _, kind, theme, width, route, name in comp_keys:
        base = obs[("base", kind, theme, width, route, name)]
        cand = obs[("candidate", kind, theme, width, route, name)]
        assert cand["matchesNewRule"] is False, f"Comparator {route}/{name} matched new selector"
        for field in ("phColor", "phOpacity", "backing", "phFontSize", *preserved_fields):
            assert cand[field] == base[field], f"Comparator {theme}/{width}/{route}/{name} {field} changed"

    light_failures = []
    for _, kind, theme, width, route, name in public_keys:
        if theme != "light":
            continue
        cand = obs[("candidate", kind, theme, width, route, name)]
        ratio = _contrast(cand["phColor"], cand["backing"])
        if not cand["matchesNewRule"] or cand["phColor"][:3] != [69, 107, 119] or cand["backing"][:3] != [255, 255, 255] or ratio < 4.5:
            light_failures.append({
                "route": route, "width": width, "name": name, "matchesNewRule": cand["matchesNewRule"],
                "phColor": cand["phColor"], "backing": cand["backing"], "ratio": round(ratio, 6),
            })
    assert not light_failures, (
        f"public=28 comparators={len(comp_keys)} light_failures={len(light_failures)} sample={light_failures[:4]}"
    )
