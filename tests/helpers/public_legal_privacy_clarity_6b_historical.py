import hashlib
import json
from pathlib import Path
import re
from tests.helpers.voice_script_history_historical import apply_voice_script_history_historical as _apply_voice_script_history_historical
from tests.helpers.step6_closure_historical import apply_step6_closure_historical as _apply_step6_closure_historical

from tests.helpers.shell_metadata_natural_copy_6c1_historical import (
    shell_metadata_natural_copy_6c1_historical_source,
)

FAILURE_MESSAGE = "Unreviewed public legal/privacy clarity 6b history"
_EXPECTED_FIXTURE_LF_SHA256 = "2d620e2f22ffdd8287c541c85cf91cbec2c399219173a2bc2754a284cf3acfd7"
_EXPECTED_SPEC_ID = "PUBLIC-LEGAL-PRIVACY-CLARITY-6B"
_EXPECTED_BASE_SHA = "a61bffa647d860b4ee28444ef491a49872e2db48"
_FIXTURE_PATH = Path(__file__).resolve().parents[2] / "tests" / "fixtures" / "public-legal-privacy-clarity-6b-history.json"
_EXPECTED_FILES = {
    "static/portal/portal.js": {
        "before_lf_sha256": "8a584431aa3885520a92273c2cb071b92345648c5e106d1e6a20cc76d6719a6f",
        "after_lf_sha256": "dc7eb001283c901ceb6556732f3794aa1539fea45788820c74e9bd47f7f74d5d",
    },
    "static/portal/portal-i18n.js": {
        "before_lf_sha256": "9853fe987fcab5ef39c38933e72aab339bf0a49a2984786da0803f19eccc4478",
        "after_lf_sha256": "a7786e2c5b4a960132f56ccc71f5b66eb5ccacedbc6b56828bd3a1fa636635c2",
    },
    "copyfast_pages.py": {
        "before_lf_sha256": "93382a7aa0d2a2a151ba6bcaa0daca9b216e43cb955393fa2d0b2c1eb701c48d",
        "after_lf_sha256": "d6d14b517d054a6b27fe1f9a369f3a5c2e22258d125d8f541b60f6b45f99e76b",
    },
    "static/portal/portal-theme.css": {
        "before_lf_sha256": "7b97d5dc87d0de24f19eeda580d91c4edf010e4506cd391fa8e7bdaf30a82dd9",
        "after_lf_sha256": "197b86150dce6ccec5c572c301d13cabd85094240feecb6b9891c747d2899291",
    },
}
_EXPECTED_RECORDS = (
    ("legal-notice-renderer", "static/portal/portal.js",
     "9e69afac43dfb79371268b83117736a64ce69e14b30758360b963bc37d67fd33",
     "33a11d27ce7e4f6ae7785021a227ee443bb1fce5aa0a60f304ff0b92a06ba9dd"),
    ("legal-privacy-catalogue", "static/portal/portal-i18n.js",
     "31ef1cf4e17f7716bc244adf05e9f9aecbd7e9d2d64d3e3f28900898d51ffe61",
     "52342e9d00627932287310d951c3320a6a833ace270d9740ff72f31c16944a46"),
    ("legal-privacy-descriptions", "copyfast_pages.py",
     "8dc3f7d92cfc0333296a784728ef5357f7bda4d079eea7e28670fcd8a64bc8fd",
     "5e8a2a6dc4134fcb9fff7345f6c6f76394984dc3493ad32783fd86c2e952c8a9"),
    ("legal-privacy-notice-styles", "static/portal/portal-theme.css",
     "0e827d5bd0218bfbbc5cd05527166c421402127df7cede3ba3520e66a0e08ec6",
     "1ed221e17764722f0bfb02ead076213186610d1ee0a51049413b5f692223b115"),
)
_PORTAL_SIGNALS = (
    "portal-legal-privacy-page", "noticeTitle", "noticeBody",
    "Chưa có nội dung chính thức",
    "Chính sách riêng tư chưa được công bố tại đây.",
    "Điều khoản sử dụng chưa được công bố tại đây.",
)
_PAGES_SIGNALS = (
    "Thông tin về điều khoản sử dụng của TOAN AAS.",
    "Thông tin về quyền riêng tư khi sử dụng TOAN AAS.",
    "Information about the TOAN AAS Terms of Use.",
    "Information about privacy when using TOAN AAS.",
    "关于 TOAN AAS 使用条款的信息。",
    "关于使用 TOAN AAS 时隐私方面的信息。",
)
_I18N_SIGNALS = _PAGES_SIGNALS + (
    "Chưa có nội dung chính thức", "Điều khoản sử dụng chưa được công bố tại đây.",
    "Chính sách riêng tư chưa được công bố tại đây.", "No official content yet",
    "The Terms of Use have not been published here yet.",
    "The Privacy Policy has not been published here yet.",
    "暂无正式内容", "使用条款尚未在此发布。", "隐私政策尚未在此发布。",
)
_CSS_SIGNAL_RES = (
    re.compile(r"/\*[^\n*]*PUBLIC-LEGAL-PRIVACY-CLARITY-6B\b"),
    re.compile(r"\.portal-page\.portal-legal-privacy-page\b"),
    re.compile(r":root\s+[^{\n]*\.portal-legal-privacy-page\b"),
    re.compile(r"\.portal-legal-privacy-page\s+\.portal-notice--info\b"),
)
_SCOPED_SIGNALS = {
    "static/portal/portal.js": (re.compile(r"\bfunction\s+renderLegal\s*\([^)]*\)\s*\{"), _PORTAL_SIGNALS, False),
    "static/portal/portal-i18n.js": (re.compile(r"\b(?:const\s+)?LEGAL_PRIVACY_MESSAGES(?:\.(?:vi|en|zh))?\s*=\s*\{|\bObject\.assign\s*\(\s*LEGAL_PRIVACY_MESSAGES\b"), _I18N_SIGNALS, False),
    "copyfast_pages.py": (re.compile(r"""(["'])/(?:legal|privacy)\1\s*:\s*\{"""), _PAGES_SIGNALS, True),
}
_CACHE: tuple[bytes, dict[str, tuple[str, str]]] | None = None


def _no_dup_pairs(pairs: list[tuple[str, object]]) -> dict[str, object]:
    obj: dict[str, object] = {}
    for key, val in pairs:
        if key in obj:
            raise ValueError(FAILURE_MESSAGE)
        obj[key] = val
    return obj


def _load_operations() -> dict[str, tuple[str, str]]:
    global _CACHE
    try:
        raw_bytes = _FIXTURE_PATH.read_bytes()
        if _CACHE is not None and _CACHE[0] == raw_bytes:
            return _CACHE[1]
        lf_bytes = raw_bytes.replace(b"\r\n", b"\n")
        if hashlib.sha256(lf_bytes).hexdigest() != _EXPECTED_FIXTURE_LF_SHA256:
            raise ValueError(FAILURE_MESSAGE)
        data = json.loads(lf_bytes.decode("utf-8"), object_pairs_hook=_no_dup_pairs)
    except (OSError, UnicodeDecodeError, json.JSONDecodeError) as exc:
        raise ValueError(FAILURE_MESSAGE) from exc
    if (not isinstance(data, dict) or list(data.keys()) != ["spec_id", "base_sha", "files", "records"]
            or data["spec_id"] != _EXPECTED_SPEC_ID or data["base_sha"] != _EXPECTED_BASE_SHA):
        raise ValueError(FAILURE_MESSAGE)
    files, records = data["files"], data["records"]
    if not isinstance(files, dict) or list(files.keys()) != list(_EXPECTED_FILES):
        raise ValueError(FAILURE_MESSAGE)
    for fpath, expected_meta in _EXPECTED_FILES.items():
        meta = files[fpath]
        if (not isinstance(meta, dict)
                or list(meta.keys()) != ["before_lf_sha256", "after_lf_sha256"]
                or meta != expected_meta):
            raise ValueError(FAILURE_MESSAGE)
    if not isinstance(records, list) or len(records) != len(_EXPECTED_RECORDS):
        raise ValueError(FAILURE_MESSAGE)
    ops: dict[str, tuple[str, str]] = {}
    for rec, (exp_id, exp_file, exp_bsha, exp_asha) in zip(records, _EXPECTED_RECORDS):
        if (not isinstance(rec, dict)
                or list(rec.keys()) != ["id", "file", "before", "after", "before_sha256", "after_sha256"]):
            raise ValueError(FAILURE_MESSAGE)
        before, after = rec["before"], rec["after"]
        if (rec["id"] != exp_id or rec["file"] != exp_file
                or not isinstance(before, str) or not isinstance(after, str)
                or not before or not after or "\r" in before or "\r" in after
                or rec["before_sha256"] != exp_bsha or rec["after_sha256"] != exp_asha
                or hashlib.sha256(before.encode("utf-8")).hexdigest() != exp_bsha
                or hashlib.sha256(after.encode("utf-8")).hexdigest() != exp_asha):
            raise ValueError(FAILURE_MESSAGE)
        if exp_file == "static/portal/portal-theme.css":
            if not after.startswith(before):
                raise ValueError(FAILURE_MESSAGE)
            ops[exp_file] = ("", after[len(before) :])
        else:
            ops[exp_file] = (before, after)
    _CACHE = (raw_bytes, ops)
    return ops


def _scan_block_end(source: str, open_idx: int, open_ch: str, py: bool = False) -> int:
    stack, i, n = [open_ch], open_idx + 1, len(source)
    while i < n and stack:
        top, ch = stack[-1], source[i]
        if top in ("'", '"', "'''", '"""'):
            if ch == "\\":
                i = min(n, i + 2)
            elif source.startswith(top, i):
                i += len(top)
                stack.pop()
            else:
                i += 1
        elif top == "`":
            if ch == "\\":
                i = min(n, i + 2)
            elif ch == "`":
                stack.pop()
                i += 1
            elif ch == "$" and i + 1 < n and source[i + 1] == "{":
                stack.append("{")
                i += 2
            else:
                i += 1
        elif py and ch == "#":
            nl = source.find("\n", i + 1)
            i = n if nl == -1 else nl + 1
        elif not py and ch == "/" and i + 1 < n and source[i + 1] in ("/", "*"):
            if source[i + 1] == "/":
                nl = source.find("\n", i + 2)
                i = n if nl == -1 else nl + 1
            else:
                end_c = source.find("*/", i + 2)
                i = n if end_c == -1 else end_c + 2
        elif py and (source.startswith("'''", i) or source.startswith('"""', i)):
            stack.append(source[i : i + 3])
            i += 3
        elif ch in ("'", '"') or (not py and ch == "`"):
            stack.append(ch)
            i += 1
        elif ch == "{" or (not py and ch == "("):
            stack.append(ch)
            i += 1
        elif (ch == "}" and top == "{") or (not py and ch == ")" and top == "("):
            stack.pop()
            i += 1
        else:
            i += 1
    return i


def _has_owned_signal(source: str, file: str) -> bool:
    if file == "static/portal/portal-theme.css":
        return any(pattern.search(source) for pattern in _CSS_SIGNAL_RES)
    spec = _SCOPED_SIGNALS.get(file)
    if spec is None:
        return False
    regex, signals, py = spec
    for match in regex.finditer(source):
        open_ch = "{" if source[match.end() - 1] == "{" else "("
        open_idx = match.end() - 1 if open_ch == "{" else source.find("(", match.start())
        block = source[match.start() : _scan_block_end(source, open_idx, open_ch, py)]
        if any(sig in block for sig in signals):
            return True
    return False


def _find_matches(source: str, pattern: str, skip: tuple[tuple[int, int], ...] = ()) -> list[tuple[int, int]]:
    spans: list[tuple[int, int]] = []
    leading_nl, pat_len, start = pattern.startswith(("\n", "\r\n")), len(pattern), 0
    while True:
        idx = source.find(pattern, start)
        if idx == -1:
            break
        end = idx + pat_len
        if not any(not (end <= s or idx >= e) for s, e in skip) and not (leading_nl and idx > 0 and source[idx - 1] == "\r"):
            spans.append((idx, end))
        start = idx + 1
    return spans


def public_legal_privacy_clarity_6b_historical_source(source: str, file: str) -> str:
    """Invert approved PUBLIC-LEGAL-PRIVACY-CLARITY-6B deltas for known files."""
    if not isinstance(source, str) or not isinstance(file, str):
        raise TypeError("source and file must be str")
    if not source:
        return source
    if type(source) is str and file == "static/portal/portal-motion.js":
        return _apply_step6_closure_historical(source, file)
    ops = _load_operations()
    if file not in ops:
        return source
    if type(source) is str and type(file) is str:
        source = _apply_step6_closure_historical(source, file)
    if type(source) is str and type(file) is str:
        source = _apply_voice_script_history_historical(source, file)
    source = shell_metadata_natural_copy_6c1_historical_source(source, file)
    op_before, op_after = ops[file]
    after_crlf, before_crlf = op_after.replace("\n", "\r\n"), op_before.replace("\n", "\r\n")
    crlf_spans = _find_matches(source, after_crlf)
    lf_spans = _find_matches(source, op_after, tuple(crlf_spans))
    matches = [(s, e, before_crlf) for s, e in crlf_spans] + [(s, e, op_before) for s, e in lf_spans]
    if not matches:
        if _has_owned_signal(source, file):
            raise ValueError(FAILURE_MESSAGE)
        return source
    if len(matches) > 1:
        raise ValueError(FAILURE_MESSAGE)
    start, end, replacement = matches[0]
    inverted = source[:start] + replacement + source[end:]
    if _has_owned_signal(inverted, file):
        raise ValueError(FAILURE_MESSAGE)
    return inverted
