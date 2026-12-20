from __future__ import annotations
import asyncio, base64, hashlib, json, os, re, shutil, struct, subprocess, tempfile, unittest, zlib
from pathlib import Path
from unittest.mock import patch
import websockets
from scripts.ci.run_browser_verification import find_chrome_executable, find_free_port, launch_headless_chrome
from tests.helpers.admin_customer_dialog_visual_historical import (
    ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_BLOCK as BLOCK, ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_LINES as LINES,
    ADMIN_CUSTOMER_DIALOG_VISUAL_FILE as THEME_FILE, admin_customer_dialog_visual_historical_source as invert_visual,
)
from tests.helpers.recovery_natural_historical import recovery_natural_historical_source

ROOT, FIXTURE = Path(__file__).resolve().parents[1], Path(__file__).resolve().parents[1] / "tests" / "fixtures" / "admin-customer-dialog-browser.cjs"
LOCALES, THEMES, VIEWPORTS = ("vi", "en", "zh"), ("light", "dark"), ((390, 844), (1440, 900))
OPENER, MODAL = '[data-portal-action="admin-customer-create-open"]', "[data-customer-create-modal]"
CLOSE_X = '[data-customer-create-modal] .portal-card-header > button[data-portal-action="admin-customer-create-close"]'
CANCEL = '[data-customer-create-modal] .portal-inline-actions > button.portal-button--quiet[data-portal-action="admin-customer-create-close"]'
SUBMIT = '[data-customer-create-modal] button[type="submit"], [data-customer-create-modal] button[data-portal-action="admin-customer-create"]'
CLEAN_COUNTS, EXP_COUNTS = "open:0 close:0 create:0 other:0 total:0 writes:0", {"open": 9, "close": 8, "create": 0, "other": 0, "total": 17}
TWO_RAF = "new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))"
SNAP_JS = r"""(() => {
  const m = document.querySelector("[data-customer-create-modal]"), d = m && m.querySelector(".portal-admin-manual-topup-dialog");
  const bar = document.getElementById("qa-controls"), op = document.querySelector('[data-portal-action="admin-customer-create-open"]');
  const rc = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { left: r.left, top: r.top, right: r.right, bottom: r.bottom, width: r.width, height: r.height }; };
  const qaCnt = (document.getElementById("qa-counts") || {}).textContent || "";
  if (!m || !d) return { open: false, qaRect: rc(bar), openerRect: rc(op), qaCounts: qaCnt };
  const bgs = (e) => { const a = []; for (let c = e; c && c.nodeType === 1; c = c.parentElement) a.push(getComputedStyle(c).backgroundColor); return a; };
  const opc = (e) => { let o = 1; for (let c = e; c && c.nodeType === 1; c = c.parentElement) o *= parseFloat(getComputedStyle(c).opacity || "1"); return o; };
  const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden" && !e.closest(".portal-sr-only") && !(r.width <= 2 && r.height <= 2); };
  const texts = [], phs = [], ctrls = [];
  for (const e of d.querySelectorAll("*")) {
    if (!vis(e) || e.disabled || e.closest("[disabled]")) continue;
    const cs = getComputedStyle(e), tag = e.tagName.toLowerCase(), ctrl = tag === "input" || tag === "select" || tag === "textarea";
    if (ctrl && !["hidden", "checkbox", "radio"].includes(e.type)) {
      ctrls.push({ tag, id: e.id || "", fs: parseFloat(cs.fontSize) || 0 });
      texts.push({ tag, id: e.id || "", cls: String(e.className || ""), txt: e.value || tag, color: cs.color, bgs: bgs(e), op: opc(e) });
      if (tag !== "select") { const ph = getComputedStyle(e, "::placeholder"); phs.push({ tag, id: e.id || "", color: ph.color, bgs: bgs(e), op: (parseFloat(ph.opacity || "1")) * opc(e) }); }
    } else if (!ctrl && [...e.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim())) {
      texts.push({ tag, id: e.id || "", cls: String(e.className || ""), txt: e.textContent.trim().slice(0, 24), color: cs.color, bgs: bgs(e), op: opc(e) });
    }
  }
  const cx = d.querySelector('.portal-card-header > button[data-portal-action="admin-customer-create-close"]');
  const hd = d.querySelector(".portal-card-header > div :is(h1,h2,h3,.portal-card-title)");
  const lid = d.getAttribute("aria-labelledby") || "", lel = lid ? document.getElementById(lid) : null;
  const headingFits = Boolean(hd && hd.scrollWidth <= hd.clientWidth + 1 && hd.scrollHeight <= hd.clientHeight + 1);
  const ids = new Map(); for (const e of document.querySelectorAll("[id]")) ids.set(e.id, (ids.get(e.id) || 0) + 1);
  const foc = [...d.querySelectorAll('button:not([disabled]),input:not([disabled]):not([type="hidden"]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])')].filter(vis);
  return { open: true, theme: document.documentElement.getAttribute("data-portal-theme"), lang: document.documentElement.lang, adminShell: Boolean(document.querySelector('.portal-shell[data-portal-app-kind="admin"]')), vw: window.innerWidth, vh: window.innerHeight, scrollW: document.documentElement.scrollWidth, dupIds: [...ids.entries()].filter(([, n]) => n > 1).map(([k]) => k), role: d.getAttribute("role"), ariaModal: d.getAttribute("aria-modal"), labelledOk: Boolean(lel && lel.textContent.trim()), hasEmail: Boolean(d.querySelector("#new-cust-email")), hasCreate: Boolean(d.querySelector('[data-portal-action="admin-customer-create"]')), closeCount: d.querySelectorAll('[data-portal-action="admin-customer-create-close"]').length, dlgRect: rc(d), dlgBg: getComputedStyle(d).backgroundColor, closeRect: rc(cx), headingRect: rc(hd), headingFits, qaRect: rc(bar), openerRect: rc(op), texts, phs, ctrls, focusCount: foc.length, focusIndex: foc.indexOf(document.activeElement), qaCounts: qaCnt };
})()"""
class _StrSub(str): pass
def _parse_color(raw: str) -> tuple[float, float, float, float]:
    s = (raw or "").strip().lower()
    if m := re.fullmatch(r"rgba?\(\s*([0-9.]+)[\s,]+([0-9.]+)[\s,]+([0-9.]+)(?:\s*[,/]\s*([0-9.]+))?\s*\)", s): return (float(m[1]) / 255.0, float(m[2]) / 255.0, float(m[3]) / 255.0, float(m[4]) if m[4] is not None else 1.0)
    if m := re.fullmatch(r"color\(srgb\s+([0-9.]+)\s+([0-9.]+)\s+([0-9.]+)(?:\s*/\s*([0-9.]+))?\s*\)", s): return (float(m[1]), float(m[2]), float(m[3]), float(m[4]) if m[4] is not None else 1.0)
    raise AssertionError(f"Unsupported color format: {raw!r}")
def _comp(fg: tuple[float, float, float, float], bg: tuple[float, float, float, float]) -> tuple[float, float, float, float]:
    a = fg[3] + bg[3] * (1.0 - fg[3])
    return (0.0, 0.0, 0.0, 0.0) if a == 0 else (*(round((fg[i] * fg[3] + bg[i] * bg[3] * (1.0 - fg[3])) / a, 6) for i in range(3)), a)
def _resolve_bg(bgs: list[str]) -> tuple[float, float, float, float]:
    layers = [_parse_color(c) for c in bgs]; out, start = (1.0, 1.0, 1.0, 1.0), next((i for i, c in enumerate(layers) if c[3] >= 0.999), len(layers) - 1)
    for c in reversed(layers[: start + 1]): out = _comp(c, out) if c[3] > 0 else out
    return out
def _contrast(fg_raw: str, bgs: list[str], extra_op: float = 1.0) -> float:
    bg, fg = _resolve_bg(bgs), _parse_color(fg_raw); eff = _comp((fg[0], fg[1], fg[2], fg[3] * max(0.0, min(1.0, extra_op))), bg)
    lum = lambda c: sum(w * (v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4) for w, v in zip((0.2126, 0.7152, 0.0722), c[:3]))
    hi, lo = sorted((lum(eff), lum(bg)), reverse=True); return (hi + 0.05) / (lo + 0.05)
def _overlaps(a: dict | None, b: dict | None) -> bool:
    return bool(a and b and a["left"] < b["right"] - 1 and a["right"] > b["left"] + 1 and a["top"] < b["bottom"] - 1 and a["bottom"] > b["top"] + 1)
def _parse_counts(text: str) -> dict[str, int]:
    m = re.fullmatch(r"open:(\d+) close:(\d+) create:(\d+) other:(\d+) total:(\d+) writes:0", (text or "").strip())
    if not m: raise AssertionError(f"Bad qa-counts text: {text!r}")
    return {k: int(m[i]) for i, k in enumerate(("open", "close", "create", "other", "total"), 1)}
def _decode_png(data: bytes, exp_w: int, exp_h: int) -> None:
    if data[:8] != b"\x89PNG\r\n\x1a\n": raise AssertionError("Invalid PNG signature")
    pos, idat, dims = 8, bytearray(), None
    while pos + 8 <= len(data):
        ln, kind = struct.unpack(">I4s", data[pos : pos + 8]); chunk, pos = data[pos + 8 : pos + 8 + ln], pos + 12 + ln
        if kind == b"IHDR": dims = struct.unpack(">II", chunk[:8])
        elif kind == b"IDAT": idat.extend(chunk)
        elif kind == b"IEND": break
    if dims != (exp_w, exp_h) or not zlib.decompress(bytes(idat)): raise AssertionError(f"Bad PNG dims={dims}")
def _node_env() -> dict[str, str]:
    keys = ("PATH", "PATHEXT", "SystemRoot", "SYSTEMROOT", "WINDIR", "TEMP", "TMP", "HOME", "USERPROFILE", "LANG", "LC_ALL")
    return {k: os.environ[k] for k in keys if k in os.environ}
def _stop_proc(proc: subprocess.Popen | None) -> None:
    if proc is None: return
    if proc.poll() is None:
        proc.terminate()
        try: proc.wait(timeout=5)
        except subprocess.TimeoutExpired: proc.kill(); proc.wait(timeout=5)
    for pipe in (proc.stdout, proc.stderr):
        if pipe: pipe.close()
class _Cdp:
    def __init__(self, ws, origin: str) -> None:
        self.ws, self.origin, self.mid, self.pending, self.load_ev, self.errors, self.sid, self.rt = ws, origin, 0, {}, asyncio.Event(), [], None, None
    async def start(self) -> None:
        async def reader() -> None:
            while True:
                try: msg = json.loads(await self.ws.recv())
                except Exception: break
                if msg.get("id") in self.pending:
                    fut = self.pending.pop(msg["id"]); fut.set_exception(RuntimeError(str(msg["error"]))) if "error" in msg else fut.set_result(msg.get("result", {}))
                elif (m := msg.get("method")) == "Page.loadEventFired": self.load_ev.set()
                elif m == "Runtime.exceptionThrown": self.errors.append(str(msg.get("params")))
                elif m == "Runtime.consoleAPICalled" and (msg.get("params") or {}).get("type") == "error": self.errors.append(str(msg.get("params")))
                elif m == "Log.entryAdded" and ((msg.get("params") or {}).get("entry") or {}).get("level") == "error": self.errors.append(str(msg.get("params")))
                elif m == "Network.requestWillBeSent":
                    req = (msg.get("params") or {}).get("request") or {}; u, mt = req.get("url", ""), (req.get("method") or "GET").upper()
                    if mt not in ("GET", "HEAD"): self.errors.append(f"mutation: {mt} {u}")
                    if u and not (u.startswith(self.origin) or u.startswith("data:") or u.startswith("about:")): self.errors.append(f"external: {u}")
        self.rt = asyncio.create_task(reader())
        tid = (await self.call("Target.createTarget", {"url": "about:blank"}, root=True))["targetId"]
        self.sid = (await self.call("Target.attachToTarget", {"targetId": tid, "flatten": True}, root=True))["sessionId"]
        for dom in ("Page.enable", "Runtime.enable", "Log.enable", "Network.enable"): await self.call(dom)
    async def call(self, method: str, params: dict | None = None, root: bool = False) -> dict:
        self.mid += 1; fut = asyncio.get_running_loop().create_future(); self.pending[self.mid] = fut
        payload = {"id": self.mid, "method": method, "params": params or {}}
        if not root and self.sid: payload["sessionId"] = self.sid
        await self.ws.send(json.dumps(payload)); return await asyncio.wait_for(fut, timeout=20)
    async def goto(self, url: str) -> None:
        self.load_ev.clear(); await self.call("Page.navigate", {"url": url}); await asyncio.wait_for(self.load_ev.wait(), timeout=20)
        await self.wait_cond(f"Boolean(document.querySelector({json.dumps(OPENER)}))", "opener ready"); await self.ev(TWO_RAF)
    async def ev(self, expr: str):
        res = await self.call("Runtime.evaluate", {"expression": expr, "returnByValue": True, "awaitPromise": True})
        if "exceptionDetails" in res: raise AssertionError(f"JS exception: {res['exceptionDetails']}")
        return (res.get("result") or {}).get("value")
    async def wait_cond(self, expr: str, desc: str, timeout: float = 10.0) -> None:
        deadline = asyncio.get_running_loop().time() + timeout
        while not await self.ev(expr):
            if asyncio.get_running_loop().time() >= deadline:
                detail = await self.ev("({focus:document.activeElement?.id||document.activeElement?.tagName,email:document.getElementById('new-cust-email')?.value,counts:document.getElementById('qa-counts')?.textContent,viewport:[innerWidth,innerHeight],visual:visualViewport&&{x:visualViewport.offsetLeft,y:visualViewport.offsetTop,scale:visualViewport.scale}})")
                detail["clicks"] = getattr(self, "click_diagnostics", [])[-3:]
                if getattr(self, "evidence_dir", None): await self.png(self.evidence_dir / "failure.png", int(detail["viewport"][0]), int(detail["viewport"][1]))
                raise AssertionError(f"Timeout: {desc}; synthetic DOM={detail}")
            await asyncio.sleep(0.015)
    async def key(self, key: str, code: str, vk: int, shift: bool = False, text: str = "") -> None:
        base = {"key": key, "code": code, "windowsVirtualKeyCode": vk, "nativeVirtualKeyCode": vk, "modifiers": 8 if shift else 0}
        await self.call("Input.dispatchKeyEvent", {"type": "keyDown", **base, **({"text": text} if text else {})}); await self.call("Input.dispatchKeyEvent", {"type": "keyUp", **base})
    async def click_xy(self, x: float, y: float) -> None:
        for t in ("mouseMoved", "mousePressed", "mouseReleased"):
            await self.call("Input.dispatchMouseEvent", {"type": t, "x": x, "y": y, **({} if t == "mouseMoved" else {"button": "left", "clickCount": 1})})
    async def click_sel(self, sel: str, min_y: float = 0.0) -> None:
        await self.wait_cond(f"(() => {{ const e=document.querySelector({json.dumps(sel)}); if(!e) return false; const r=e.getBoundingClientRect(), hit=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2); return Boolean(hit&&(hit===e||e.contains(hit))); }})()", "native pointer target ready")
        box = await self.ev(f"(() => {{ const e = document.querySelector({json.dumps(sel)}); if (!e) return null; const r = e.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2, hit = document.elementFromPoint(x,y); return {{ x,y,w:r.width,h:r.height,id:e.id,tag:e.tagName,hitId:hit?.id,hitTag:hit?.tagName,hitMatches:Boolean(hit&&(hit===e||e.contains(hit))) }}; }})()")
        if not box or box["w"] <= 0 or box["h"] <= 0 or box["y"] < min_y: raise AssertionError(f"Unclickable {sel} box={box} min_y={min_y}")
        await self.click_xy(box["x"], box["y"])
        self.click_diagnostics = getattr(self, "click_diagnostics", []) + [{"selector":sel,**box,"focus":await self.ev("document.activeElement?.id||document.activeElement?.tagName")}]
    async def png(self, path: Path, w: int, h: int) -> str:
        raw = base64.b64decode((await self.call("Page.captureScreenshot", {"format": "png"}))["data"]); _decode_png(raw, w, h); path.write_bytes(raw); return hashlib.sha256(raw).hexdigest()
async def _open_enter(cdp: _Cdp) -> None:
    for _ in range(120):
        if await cdp.ev(f"Boolean(document.activeElement && document.activeElement.matches({json.dumps(OPENER)}))"):
            await cdp.key("Enter", "Enter", 13, text="\r")
            await cdp.wait_cond("Boolean(document.querySelector('[data-customer-create-modal]') && document.activeElement && document.activeElement.id === 'new-cust-email')", "open + email focus"); return
        await cdp.key("Tab", "Tab", 9)
    raise AssertionError("Opener not reached via Tab")
def _check_visual(snap: dict, loc: str, theme: str, w: int, h: int) -> tuple[list[str], float, float]:
    issues, min_t, min_p = [], 99.0, 99.0
    if (snap["vw"], snap["vh"]) != (w, h): issues.append(f"viewport {snap['vw']}x{snap['vh']} != {w}x{h}")
    if snap["theme"] != theme or snap["lang"].lower().split("-")[0] != loc or not snap["adminShell"]: issues.append("theme/lang/adminShell mismatch")
    if snap["role"] != "dialog" or snap["ariaModal"] != "true" or not snap["labelledOk"] or not snap["hasEmail"] or not snap["hasCreate"] or snap["closeCount"] < 2: issues.append("ARIA/controls mismatch")
    if snap["dupIds"]: issues.append(f"dupIds={snap['dupIds']}")
    if snap["scrollW"] > w + 1: issues.append(f"overflow {snap['scrollW']}>{w}")
    if _parse_color(snap["dlgBg"])[3] < 0.999: issues.append(f"transparent bg {snap['dlgBg']}")
    if _overlaps(snap["qaRect"], snap["dlgRect"]): issues.append(f"qa bar overlaps dialog {snap['qaRect']} vs {snap['dlgRect']}")
    for item in snap["texts"]:
        r = _contrast(item["color"], item["bgs"], item["op"]); min_t = min(min_t, r)
        if r < 4.5: issues.append(f"text {r:.2f}<4.5 ({item['tag']}#{item['id']} .{item['cls']} {item['txt']!r})")
    for item in snap["phs"]:
        r = _contrast(item["color"], item["bgs"], item["op"]); min_p = min(min_p, r)
        if r < 4.5: issues.append(f"placeholder {r:.2f}<4.5 ({item['tag']}#{item['id']})")
    for ctrl in snap["ctrls"]:
        if ctrl["fs"] < 15.95: issues.append(f"fontSize {ctrl['fs']}<16 ({ctrl['tag']}#{ctrl['id']})")
    cr, hr = snap["closeRect"], snap["headingRect"]
    if not cr or abs(cr["width"] - 44.0) > 1.0 or abs(cr["height"] - 44.0) > 1.0: issues.append(f"close size {cr}")
    if not hr or hr["width"] <= 0 or not snap["headingFits"] or (cr and hr["right"] > cr["left"] + 1.0): issues.append(f"heading clipped/overlapped {hr}")
    return issues, min_t, min_p
async def _run_state(cdp: _Cdp, origin: str, ev_dir: Path, loc: str, theme: str, w: int, h: int) -> dict:
    cdp.evidence_dir = ev_dir
    await cdp.call("Emulation.setDeviceMetricsOverride", {"width": w, "height": h, "deviceScaleFactor": 1, "mobile": w < 700})
    await cdp.goto(f"{origin}/admin/customers?locale={loc}&theme={theme}")
    pre = await cdp.ev(SNAP_JS); issues = ["qa bar overlaps opener"] if _overlaps(pre["qaRect"], pre["openerRect"]) else []
    await _open_enter(cdp); await cdp.ev(TWO_RAF); snap = await cdp.ev(SNAP_JS)
    if not snap.get("open"): raise AssertionError(f"{loc}/{theme}/{w}x{h}: not open")
    v_issues, min_t, min_p = _check_visual(snap, loc, theme, w, h); issues.extend(v_issues)
    (ev_dir / f"{loc}-{theme}-{w}x{h}-visual.json").write_text(json.dumps({"snapshot":snap,"visualIssues":v_issues,"minTextContrast":min_t,"minPlaceholderContrast":min_p},ensure_ascii=False,indent=2),encoding="utf-8")
    shot = f"{loc}-{theme}-{w}x{h}.png"; shot_sha = await cdp.png(ev_dir / shot, w, h)
    cur, nf = snap["focusIndex"], snap["focusCount"]
    if cur < 0 or nf < 3: issues.append(f"invalid focusables cur={cur} n={nf}")
    else:
        for _ in range(cur): await cdp.key("Tab", "Tab", 9, shift=True)
        if (await cdp.ev(SNAP_JS))["focusIndex"] != 0: issues.append("Shift+Tab first fail")
        await cdp.key("Tab", "Tab", 9, shift=True)
        if (await cdp.ev(SNAP_JS))["focusIndex"] != nf - 1: issues.append("Shift+Tab wrap fail")
        await cdp.key("Tab", "Tab", 9)
        if (await cdp.ev(SNAP_JS))["focusIndex"] != 0: issues.append("Tab wrap fail")
    closed = f"!document.querySelector('{MODAL}') && Boolean(document.activeElement && document.activeElement.matches({json.dumps(OPENER)}))"
    stale = f"Boolean(document.querySelector('{MODAL}') || (document.activeElement && (!document.activeElement.isConnected || document.activeElement.closest('{MODAL}') || document.activeElement.id === 'new-cust-email')))"
    bar_b = snap["qaRect"]["bottom"]
    val_js = f"(() => {{ const e = document.getElementById('new-cust-email'); return {{ open: Boolean(document.querySelector('{MODAL}')), vm: Boolean(e && e.validity.valueMissing), tm: Boolean(e && e.validity.typeMismatch), counts: (document.getElementById('qa-counts') || {{}}).textContent || '' }}; }})()"
    await cdp.click_sel(SUBMIT, bar_b); bv = await cdp.ev(val_js)
    if not bv["open"] or not bv["vm"] or _parse_counts(bv["counts"]) != {"open": 1, "close": 0, "create": 0, "other": 0, "total": 1}: issues.append(f"blank submit {bv}")
    await cdp.click_sel("#new-cust-email", bar_b); await cdp.wait_cond("document.activeElement?.id === 'new-cust-email'", "email focused")
    await cdp.call("Input.insertText", {"text": "not-an-email"})
    await cdp.wait_cond("(document.getElementById('new-cust-email') || {}).value === 'not-an-email'", "email typed")
    await cdp.click_sel(SUBMIT, bar_b); iv = await cdp.ev(val_js)
    if not iv["open"] or not iv["tm"] or _parse_counts(iv["counts"]) != {"open": 1, "close": 0, "create": 0, "other": 0, "total": 1}: issues.append(f"invalid submit {iv}")
    await cdp.click_sel(CANCEL, bar_b); await cdp.wait_cond(closed, "invalid cancel")
    await _open_enter(cdp); await cdp.key("Escape", "Escape", 27); await cdp.wait_cond(closed, "escape")
    await _open_enter(cdp)
    await cdp.call("Input.dispatchKeyEvent", {"type":"keyDown","key":"a","code":"KeyA","windowsVirtualKeyCode":65,"modifiers":2}); await cdp.call("Input.dispatchKeyEvent", {"type":"keyUp","key":"a","code":"KeyA","windowsVirtualKeyCode":65,"modifiers":2})
    await cdp.key("Backspace","Backspace",8); await cdp.wait_cond("document.getElementById('new-cust-email').validity.valueMissing", "blank cancel precondition")
    await cdp.click_sel(CANCEL, bar_b); await cdp.wait_cond(closed, "blank cancel")
    await _open_enter(cdp); await cdp.click_sel(CLOSE_X, bar_b); await cdp.wait_cond(closed, "X close")
    await _open_enter(cdp); dr = (await cdp.ev(SNAP_JS))["dlgRect"]; top_gap = dr["top"] - bar_b
    bx, by = (w / 2.0, bar_b + top_gap / 2.0) if top_gap > 10 else (dr["left"] / 2.0, max(bar_b + 8.0, h / 2.0)) if dr["left"] > 10 else (w / 2.0, min(h - 4.0, dr["bottom"] + 8.0))
    if by <= bar_b or (dr["left"] <= bx <= dr["right"] and dr["top"] <= by <= dr["bottom"]): issues.append(f"no backdrop point {bx},{by}")
    else:
        await cdp.wait_cond(f"Boolean(document.elementFromPoint({bx},{by})?.matches('[data-customer-create-modal] .portal-admin-manual-topup-backdrop'))", "backdrop pointer ready")
        await cdp.click_xy(bx, by); await cdp.wait_cond(closed, "backdrop close")
    await cdp.click_sel('[data-qa-action="remount"]'); await cdp.wait_cond("Number(document.getElementById('qa-controls').dataset.qaRemounts) === 1", "closed remount"); await cdp.ev(TWO_RAF)
    if await cdp.ev(stale): issues.append("closed remount stale focus")
    for cyc in range(3):
        if cyc == 0: await cdp.click_sel(OPENER, bar_b); await cdp.wait_cond(f"Boolean(document.querySelector('{MODAL}'))", "rapid init open")
        await cdp.key("Escape", "Escape", 27) if cyc != 1 else await cdp.click_sel(CLOSE_X, bar_b)
        await cdp.wait_cond(f"!document.querySelector('{MODAL}')", f"rapid close {cyc}", timeout=5.0)
        await cdp.click_sel(OPENER, bar_b); await cdp.ev(TWO_RAF)
        if not await cdp.ev(f"Boolean(document.querySelector('{MODAL}')?.isConnected && document.activeElement?.id === 'new-cust-email' && document.activeElement.isConnected)"): issues.append(f"rapid reopen {cyc} fail")
    old_ref = (await cdp.call("Runtime.evaluate", {"expression": f"[document.querySelector('{MODAL}'), document.getElementById('new-cust-email')]", "returnByValue": False}))["result"]["objectId"]
    await cdp.click_sel('[data-qa-action="remount"]'); await cdp.wait_cond("Number(document.getElementById('qa-controls').dataset.qaRemounts) === 2", "open remount"); await cdp.ev(TWO_RAF)
    rm = (await cdp.call("Runtime.callFunctionOn", {"objectId": old_ref, "functionDeclaration": f"function() {{ const m = document.querySelector('{MODAL}'), e = document.getElementById('new-cust-email'); return {{ open: Boolean(m && m.isConnected), emailOk: Boolean(e && e.isConnected && document.activeElement === e), replaced: m !== this[0], oldDead: Boolean(this[0] && this[1] && !this[0].isConnected && !this[1].isConnected) }}; }}", "returnByValue": True}))["result"]["value"]
    await cdp.call("Runtime.releaseObject", {"objectId": old_ref})
    if not rm["open"] or not rm["emailOk"] or (rm["replaced"] and not rm["oldDead"]): issues.append(f"open remount {rm}")
    old_ref = (await cdp.call("Runtime.evaluate", {"expression": f"[document.querySelector('{MODAL}'), document.getElementById('new-cust-email')]", "returnByValue": False}))["result"]["objectId"]
    await cdp.click_sel('[data-qa-action="route-away"]'); await cdp.wait_cond(f"Number(document.getElementById('qa-controls').dataset.qaRoutes) === 1 && location.pathname === '/dashboard' && !document.querySelector('{MODAL}')", "open route-away"); await cdp.ev(TWO_RAF)
    rt_ok = (await cdp.call("Runtime.callFunctionOn", {"objectId": old_ref, "functionDeclaration": "function() { return Boolean(this[0] && this[1] && !this[0].isConnected && !this[1].isConnected); }", "returnByValue": True}))["result"]["value"]
    await cdp.call("Runtime.releaseObject", {"objectId": old_ref})
    if not rt_ok or await cdp.ev(stale): issues.append(f"open route-away oldDead={rt_ok}")
    counts = _parse_counts(await cdp.ev("(document.getElementById('qa-counts') || {}).textContent || ''"))
    if counts != EXP_COUNTS: issues.append(f"counts {counts} != {EXP_COUNTS}")
    await cdp.click_sel('[data-qa-action="reset"]'); await cdp.wait_cond(f"location.pathname === '/admin/customers' && (document.getElementById('qa-counts') || {{}}).textContent === {json.dumps(CLEAN_COUNTS)}", "qa reset")
    return {"locale": loc, "theme": theme, "viewport": [w, h], "dlgBg": snap["dlgBg"], "minTextContrast": round(min_t, 3), "minPlaceholderContrast": round(min_p, 3), "closeRect": snap["closeRect"], "qaRect": snap["qaRect"], "counts": counts, "blankValueMissing": bv["vm"], "invalidTypeMismatch": iv["tm"], "rapidCycles": 3, "remountOpen": rm, "screenshot": shot, "screenshotSha256": shot_sha, "issues": issues}
class TestAdminCustomerDialogVisual(unittest.TestCase):
    def test_visual_readability_12_states(self) -> None:
        async def run() -> tuple[list[dict], list[str]]:
            tmp_dir = Path(tempfile.mkdtemp(prefix="admin_cust_dlg_vis_"))
            ev_raw = os.environ.get("ADMIN_CUSTOMER_DIALOG_EVIDENCE_DIR", "").strip()
            ev_dir = Path(ev_raw).resolve() if ev_raw else tmp_dir / "evidence"
            if ev_dir == ROOT or ROOT in ev_dir.parents: raise AssertionError("Evidence dir must be outside repo")
            ev_dir.mkdir(parents=True, exist_ok=True); node_proc = chrome_proc = cdp = None; states: list[dict] = []
            try:
                node_proc = subprocess.Popen(["node", str(FIXTURE), "--repo", str(ROOT), "--port", str(find_free_port())], stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, env=_node_env(), cwd=str(ROOT))
                line = await asyncio.wait_for(asyncio.to_thread(node_proc.stdout.readline), timeout=10)
                if not line: raise RuntimeError(f"Fixture failed: {node_proc.stderr.read() if node_proc.stderr else ''}")
                origin = json.loads(line)["origin"]; chrome_res = launch_headless_chrome(find_chrome_executable(), tmp_dir); chrome_proc = chrome_res.proc
                async with websockets.connect(chrome_res.ws_url, max_size=50 * 1024 * 1024) as ws:
                    cdp = _Cdp(ws, origin); await cdp.start()
                    for loc in LOCALES:
                        for theme in THEMES:
                            for w, h in VIEWPORTS: states.append(await _run_state(cdp, origin, ev_dir, loc, theme, w, h))
                    errs = list(cdp.errors)
                (ev_dir / "summary.json").write_text(json.dumps({"spec": "ADMIN-CUSTOMER-CREATE-DIALOG-20261219", "acceptance": "VISUAL_READABILITY", "staticWriteInvariant": "GET_HEAD_only_serverWrites_0", "states": states, "errors": errs}, indent=2), encoding="utf-8")
                return states, errs
            finally:
                if cdp and cdp.rt: cdp.rt.cancel()
                _stop_proc(chrome_proc); _stop_proc(node_proc); shutil.rmtree(tmp_dir, ignore_errors=True)
        states, errs = asyncio.run(run())
        self.assertEqual(len(states), 12); self.assertEqual(errs, []); self.assertEqual([s for s in states if s["issues"]], [])
    def test_visual_historical_helper(self) -> None:
        base_lf, block_crlf = "/* base */\nbody { color: var(--portal-ink); }\n", BLOCK.replace("\n", "\r\n")
        post_lf, post_crlf = f"{base_lf}\n{BLOCK}\n", f"{base_lf}\n{BLOCK}\n".replace("\n", "\r\n")
        f_pre, f_suf = "/* crlf */\r\n/* lf */\n", "\n/* tail */\r\n"
        interior = '/* tick ` quote " \' { */\nbody { content: "} /*"; }\n\n'
        with patch.object(Path, "read_bytes", side_effect=AssertionError("no read")), patch.object(hashlib, "sha256", side_effect=AssertionError("no hash")), patch.object(re, "compile", side_effect=AssertionError("no compile")):
            for src, exp in ((post_lf, base_lf), (base_lf, base_lf), (post_crlf, base_lf.replace("\n", "\r\n")), (invert_visual(post_lf, THEME_FILE), base_lf), (f_pre + BLOCK + f_suf, f_pre + f_suf), (interior + BLOCK + "\n", interior[:-2] + "\n"), (f"/* h */\r\n\n{BLOCK}", "/* h */\r\n\n"), (f"/* h */\n\r\n{block_crlf}", "/* h */\n\r\n"), (f"/* h */\r\n\r\n{block_crlf}\r\n", "/* h */\r\n"), (f"/* h */\r\n\n\n{BLOCK}\n", "/* h */\r\n\n")):
                self.assertEqual(invert_visual(src, THEME_FILE), exp)
            for fn in ("static/portal/portal.js", "static/portal/portal.css", "static/portal/portal-i18n.js"): self.assertEqual(invert_visual(post_lf, fn), post_lf)
            for pr in ("", "/* customer dialog */", "/* data-customer-create-modal */"): self.assertEqual(invert_visual(pr, THEME_FILE), pr)
        for bad in (None, 42, True, b"x", ["x"], {}, _StrSub("x")):
            with self.assertRaisesRegex(TypeError, "^FAIL:"): invert_visual(bad, THEME_FILE)  # type: ignore[arg-type]
            with self.assertRaisesRegex(TypeError, "^FAIL:"): invert_visual("x", bad)  # type: ignore[arg-type]
        reord = "\n".join([LINES[0], *LINES[5:8], *LINES[1:5], *LINES[8:]])
        for vec in ("\n".join(LINES[1:]), "\n".join(LINES[:-1]), "\n".join(LINES[1:-1]), f"{LINES[0]}\n", f"{LINES[-1]}\n", BLOCK.replace("font-size: 16px;", "font-size: 15px;"), BLOCK.replace("width: 44px;", "width: 40px;"), reord, f"{BLOCK}\n\n{BLOCK}", f"{BLOCK}\n{LINES[0]}", f"{BLOCK}\n{LINES[-1]}", f"{BLOCK}\n{LINES[1]}", BLOCK.replace("\n", "\r\n", 1), BLOCK.replace("\n", "\r"), BLOCK.replace("\n", "\r\r\n", 1), f"\r{BLOCK}", f"{BLOCK}\r", f"{BLOCK}\r\r\n", f"x{BLOCK}", f"{BLOCK} /* t */", f"/*{BLOCK}", f"{BLOCK} */", f"/*\nhdr\n{BLOCK}\nftr\n*/", f"body::before {{ content: '\nhdr\n{BLOCK}\nftr\n'; }}", f'body::before {{ content: "\nhdr\n{BLOCK}\nftr\n"; }}', f"body {{\n{BLOCK}\n}}", f"@media (min-width: 1px) {{\n{BLOCK}\n}}", f"}}\n\n{BLOCK}"):
            with self.assertRaisesRegex(ValueError, "^FAIL:"): invert_visual(vec, THEME_FILE)
        self.assertEqual(recovery_natural_historical_source(post_lf, THEME_FILE), base_lf)
        with self.assertRaisesRegex(ValueError, "^FAIL:"): recovery_natural_historical_source(f"{LINES[0]}\n", THEME_FILE)
        with self.assertRaisesRegex(TypeError, "^FAIL:"): recovery_natural_historical_source(None, THEME_FILE)  # type: ignore[arg-type]
if __name__ == "__main__": unittest.main()
