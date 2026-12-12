"""Finite whole-HTML control helper for 6C1 natural shell metadata."""
import hashlib
import html
import json
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[2]
_FIXTURE_PATH = ROOT / "tests/fixtures/shell-metadata-natural-copy-6c1.json"
_FIXTURE_SHA256 = "ab4dd258f1c26418d55e25992fb09fbdf102eea81cae4b5b636a1ed2ce6f13a8"
_LOCALES = ("vi", "en", "zh")
_OLD_DESCRIPTIONS = {
    "vi": "TOAN AAS Workspace — giao diện Web an toàn.",
    "en": "TOAN AAS Workspace — secure Web interface.",
    "zh": "TOAN AAS 工作台 — 安全的 Web 界面。",
}
_OLD_TITLES = {
    "/login": {"vi": "Đăng nhập · TOAN AAS", "en": "Sign in · TOAN AAS", "zh": "登录 · TOAN AAS"},
    "/documents/merge": {"vi": "TOAN AAS Workspace", "en": "TOAN AAS Workspace", "zh": "TOAN AAS 工作台"},
}
_EXPECTED_DEFAULTS = {
    "description": {"vi": "Không gian làm việc TOAN AAS.", "en": "Your TOAN AAS workspace.", "zh": "您的 TOAN AAS 工作台。"},
    "workspace_title": {"vi": "Không gian làm việc · TOAN AAS"},
}
_ATTR_RE = re.compile(r'\s*(?P<name>[^\s=/>]+)(?:\s*=\s*(?:"(?P<dq>[^"]*)"|\'(?P<sq>[^\']*)\'|(?P<uq>[^\s"\'=>/]+)))?')
_TITLE_RE = re.compile(r"<title(?=\s|>|/)((?:\"[^\"]*\"|'[^']*'|[^\"'>])*)>(.*?)</title>", re.I | re.S)
_TITLE_OPEN_RE = re.compile(r"<title(?=\s|>|/)", re.I)
_META_RE = re.compile(r"<meta(?=\s|>|/)((?:\"[^\"]*\"|'[^']*'|[^\"'>])*)>", re.I)
_META_DESC_OPEN_RE = re.compile(r"""<meta(?=\s|>|/)[^>]*\bname\s*=\s*(?:"description"|'description'|description(?=\s|>|/))""", re.I)
_SCRIPT_RE = re.compile(r"<script(?=\s|>|/)((?:\"[^\"]*\"|'[^']*'|[^\"'>])*)>(.*?)</script>", re.I | re.S)
_BOOTSTRAP_OPEN_RE = re.compile(r"""<script(?=\s|>|/)[^>]*\bid\s*=\s*(?:"portal-bootstrap"|'portal-bootstrap'|portal-bootstrap(?=\s|>|/))""", re.I)
_COMMENT_MARKER_1 = "is a literal server-replaced JSON placeholder."
_COMMENT_MARKER_2 = "FastAPI must create it from a signed session, never from raw browser input."
_HTML_COMMENT_RE = re.compile(r"<!--(.*?)-->", re.S)
_OWNED_COMMENT_BODY_RE = re.compile(
    rf"\s*`(?P<json>.*?)`\s+{re.escape(_COMMENT_MARKER_1)}\s+{re.escape(_COMMENT_MARKER_2)}\s*",
    re.S,
)


def _parse_json_strict(raw: str) -> dict[str, object]:
    def _pairs(items: list[tuple[str, object]]) -> dict[str, object]:
        obj: dict[str, object] = {}
        for k, v in items:
            if k in obj:
                raise ValueError(f"duplicate JSON key: {k!r}")
            obj[k] = v
        return obj

    def _no_const(tok: str) -> object:
        raise ValueError(f"invalid JSON constant: {tok!r}")

    data = json.loads(raw, object_pairs_hook=_pairs, parse_constant=_no_const)
    if not isinstance(data, dict):
        raise ValueError("JSON root must be an object")
    return data


def _load_defaults() -> dict[str, dict[str, str]]:
    raw = _FIXTURE_PATH.read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw).hexdigest() != _FIXTURE_SHA256:
        raise AssertionError("Pinned 6C1 authority fixture SHA256 mismatch")
    defaults = _parse_json_strict(raw.decode("utf-8")).get("defaults")
    if defaults != _EXPECTED_DEFAULTS:
        raise AssertionError("Pinned 6C1 authority defaults mismatch")
    return defaults  # type: ignore[return-value]


_AUTHORITY_DEFAULTS = _load_defaults()


def _parse_attrs(attr_text: str) -> dict[str, tuple[str, int, int, bool]]:
    attrs: dict[str, tuple[str, int, int, bool]] = {}
    pos, n = 0, len(attr_text)
    while pos < n:
        if attr_text[pos:].strip() in ("", "/"):
            break
        if pos > 0 and not attr_text[pos].isspace():
            raise ValueError("missing whitespace between HTML attributes")
        m = _ATTR_RE.match(attr_text, pos)
        if m is None:
            raise ValueError("malformed HTML attribute")
        name = m.group("name").lower()
        if name in attrs:
            raise ValueError(f"duplicate HTML attribute: {name!r}")
        attrs[name] = next(
            ((m.group(k), m.start(k), m.end(k), q) for k, q in (("dq", True), ("sq", True), ("uq", False)) if m.group(k) is not None),
            ("", m.end(), m.end(), False),
        )
        pos = m.end()
    return attrs


def _find_nodes(text: str, route: str, locale: str, old_desc: str, old_title: str):
    t_matches = list(_TITLE_RE.finditer(text))
    if len(t_matches) != 1 or len(_TITLE_OPEN_RE.findall(text)) != 1:
        raise ValueError("expected unique <title>...</title> node")
    tm = t_matches[0]
    if tm.group(1).strip():
        _parse_attrs(tm.group(1))
    if tm.group(2) != html.escape(old_title, quote=True):
        raise ValueError("unexpected <title> metadata")
    metas = [(mm.start(1), a) for mm in _META_RE.finditer(text) if (a := _parse_attrs(mm.group(1))).get("name", ("",))[0].lower() == "description"]
    if len(metas) != 1 or len(_META_DESC_OPEN_RE.findall(text)) != 1:
        raise ValueError("expected unique <meta name=description> node")
    moff, mattrs = metas[0]
    if not mattrs["name"][3] or mattrs["name"][0] != "description":
        raise ValueError("meta name=description must be quoted")
    c_attr = mattrs.get("content")
    if c_attr is None or not c_attr[3] or c_attr[0] != html.escape(old_desc, quote=True):
        raise ValueError("unexpected or unquoted meta description")
    scripts = [(sm, a) for sm in _SCRIPT_RE.finditer(text) if (a := _parse_attrs(sm.group(1))).get("id", ("",))[0] == "portal-bootstrap"]
    if len(scripts) != 1 or len(_BOOTSTRAP_OPEN_RE.findall(text)) != 1:
        raise ValueError("expected unique portal-bootstrap <script> node")
    sm, sattrs = scripts[0]
    if not sattrs["id"][3] or sattrs.get("type") is None or not sattrs["type"][3] or sattrs["type"][0].lower() != "application/json":
        raise ValueError("portal-bootstrap requires quoted type='application/json'")
    payload = _parse_json_strict(sm.group(2))
    if payload.get("path") != route or payload.get("interfaceLocale") != locale or payload.get("title") != old_title:
        raise ValueError("unexpected portal-bootstrap payload")
    return (tm.start(2), tm.end(2)), (moff + c_attr[1], moff + c_attr[2]), (sm.start(2), sm.end(2), sm.group(2), payload)


def _find_bootstrap_comment(text: str, s_raw: str):
    """Return the optional owned bootstrap comment JSON span, or None."""
    c1, c2 = text.count(_COMMENT_MARKER_1), text.count(_COMMENT_MARKER_2)
    if c1 == 0 and c2 == 0:
        return None
    if c1 != 1 or c2 != 1:
        raise ValueError("duplicate or mismatched bootstrap comment markers")
    owned = [cm for cm in _HTML_COMMENT_RE.finditer(text) if _COMMENT_MARKER_1 in cm.group(1) or _COMMENT_MARKER_2 in cm.group(1)]
    if len(owned) != 1:
        raise ValueError("malformed bootstrap comment")
    bm = _OWNED_COMMENT_BODY_RE.fullmatch(owned[0].group(1))
    if bm is None:
        raise ValueError("malformed bootstrap comment boilerplate")
    if bm.group("json") != s_raw:
        raise ValueError("bootstrap comment payload mismatch")
    return owned[0].start(1) + bm.start("json"), owned[0].start(1) + bm.end("json")


def expected_shell_control_html_6c1(old_body: bytes, route: str, locale: str) -> bytes:
    """Return frozen-BASE HTML with only the 3 6C1 metadata nodes and optional bootstrap comment updated."""
    if not isinstance(old_body, bytes):
        raise TypeError("old_body must be bytes")
    if locale not in _LOCALES:
        raise ValueError(f"unsupported locale: {locale!r}")
    if not isinstance(route, str):
        raise TypeError("route must be str")
    if route not in _OLD_TITLES:
        return old_body
    text = old_body.decode("utf-8")
    old_desc, old_title = _OLD_DESCRIPTIONS[locale], _OLD_TITLES[route][locale]
    new_desc = _AUTHORITY_DEFAULTS["description"][locale]
    new_title = _AUTHORITY_DEFAULTS["workspace_title"]["vi"] if (route == "/documents/merge" and locale == "vi") else old_title
    t_span, m_span, (s0, s1, s_raw, old_payload) = _find_nodes(text, route, locale, old_desc, old_title)
    c_span = _find_bootstrap_comment(text, s_raw)
    old_tok, new_tok = json.dumps(old_title, ensure_ascii=False), json.dumps(new_title, ensure_ascii=False)
    if s_raw.count(old_tok) != 1:
        raise ValueError("expected unique bootstrap title token")
    new_s = s_raw if new_title == old_title else s_raw.replace(old_tok, new_tok, 1)
    if new_title != old_title and _parse_json_strict(new_s) != {**old_payload, "title": new_title}:
        raise ValueError("bootstrap replacement altered non-title JSON")
    edits = [
        (t_span[0], t_span[1], html.escape(new_title, quote=True)),
        (m_span[0], m_span[1], html.escape(new_desc, quote=True)),
        (s0, s1, new_s),
    ]
    if c_span is not None:
        edits.append((c_span[0], c_span[1], new_s))
    edits.sort(key=lambda item: item[0])
    if any(edits[i][1] > edits[i + 1][0] for i in range(len(edits) - 1)):
        raise ValueError("overlapping metadata nodes")
    out, pos = [], 0
    for start, end, repl in edits:
        out += (text[pos:start], repl)
        pos = end
    return "".join([*out, text[pos:]]).encode("utf-8")
