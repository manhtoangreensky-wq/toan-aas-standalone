"""Finite historical compatibility adapter for VOICE-STUDIO-CUE-NATURAL-FEEDBACK-HISTORY-06D2A."""
import json

if __package__:
    from .voice_studio_form_copy_historical import voice_studio_form_copy_historical_source
else:
    from voice_studio_form_copy_historical import voice_studio_form_copy_historical_source

FAIL = "Unreviewed Voice studio cue copy history"
I18N_FILE = "static/portal/portal-i18n.js"
_OWNER_LINE = "  const VOICE_STUDIO_UI_COPY_ROWS = ["
_FOLLOWING_LINE = '    ["feedback.filtered","Đã áp dụng bộ lọc.","Filters applied.","已应用筛选条件。"],'
_rec = lambda k, v, e, z: {"key": k, "vi": v, "en": e, "zh": z, "row": f"    {json.dumps([k, v, e, z], ensure_ascii=False, separators=(',', ':'))},"}
RECORDS = (
    _rec("feedback.cueReady", "Đã hiển thị bảng nhịp đọc.", "Reading timing guide is ready.", "已显示朗读节奏指南。"),
    _rec("feedback.cueUnavailable", "Chưa tải được bảng nhịp đọc. Hãy thử lại.", "Couldn't load the reading timing guide. Please try again.", "未能加载朗读节奏指南，请重试。"),
    _rec("feedback.cueSelectionInvalid", "Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.", "The profile or script is invalid. Please reload the page.", "档案或台词无效，请刷新页面。"),
)
_KEYS = {r["key"] for r in RECORDS}
_ESC = {"n": "\n", "r": "\r", "t": "\t", "b": "\b", "f": "\f", "v": "\v"}
_RE_KW = {"return", "case", "throw", "else", "do", "typeof", "void", "delete", "in", "instanceof", "new", "await", "yield", "export", "default", "of"}
_HEX = set("0123456789abcdefABCDEF"); _ID0 = set("abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_$"); _ID = _ID0 | set("0123456789")
_read_hex = lambda s, i, w: int(s[i : i + w], 16) if i + w <= len(s) and all(c in _HEX for c in s[i : i + w]) else -1
_has_triple = lambda el: any(el[i] is not None and el[i + 1] is not None and el[i + 2] is not None and any(r["vi"] == el[i] and r["en"] == el[i + 1] and r["zh"] == el[i + 2] for r in RECORDS) for i in range(max(0, len(el) - 2)))
def _decode_string(src: str, start: int, is_tpl: bool):
    q, out, i, n = "`" if is_tpl else src[start], [], start + 1, len(src)
    while i < n:
        ch = src[i]
        if ch == q: return "".join(out), i + 1, False
        if is_tpl and ch == "$" and i + 1 < n and src[i + 1] == "{": return None, i + 2, True
        if not is_tpl and ch in ("\n", "\r"): return None, i, False
        if ch != "\\": out.append(ch); i += 1; continue
        if i + 1 >= n: i += 1; break
        i += 1; e = src[i]
        if e in ("\r", "\n"): i += 2 if e == "\r" and i + 1 < n and src[i + 1] == "\n" else 1; continue
        if e in _ESC: out.append(_ESC[e]); i += 1; continue
        if e == "u" and i + 1 < n and src[i + 1] == "{":
            end = src.find("}", i + 2)
            cp = _read_hex(src, i + 2, end - i - 2) if end > i + 2 and end - i <= 12 else -1
            if 0 <= cp <= 0x10FFFF: out.append(chr(cp)); i = end + 1; continue
        elif e in ("x", "u"):
            w = 2 if e == "x" else 4; cp = _read_hex(src, i + 1, w)
            if cp >= 0: out.append(chr(cp)); i += w + 1; continue
        out.append("\0" if e == "0" and not (i + 1 < n and "0" <= src[i + 1] <= "9") else e); i += 1
    return None, i, False
def _skip_regex(src: str, start: int) -> int:
    i, n, in_class = start + 1, len(src), False
    while i < n:
        ch = src[i]
        if ch in ("\n", "\r"): return start + 1
        if ch == "\\":
            if i + 1 < n and src[i + 1] in ("\n", "\r"): return start + 1
            i += 2; continue
        if ch == "[": in_class = True
        elif ch == "]" and in_class: in_class = False
        elif ch == "/" and not in_class: return i + 1
        i += 1
    return start + 1
def _scan_code(src: str, match_start: int, skip_start: int, skip_end: int):
    arrays, braces, i, n = [], [], 0, len(src)
    can_regex, after_dot, saw_match = True, False, match_start < 0
    push_null = lambda: arrays[-1].append(None) if arrays else None
    while i < n:
        if i == match_start: saw_match = True
        if skip_start >= 0 and skip_start <= i < skip_end: i, can_regex, after_dot = skip_end, True, False; continue
        ch = src[i]
        if ch in (" ", "\t", "\r", "\n"): i += 1; continue
        if ch == "/" and i + 1 < n and src[i + 1] == "/": nl = src.find("\n", i + 2); i = n if nl < 0 else nl + 1; continue
        if ch == "/" and i + 1 < n and src[i + 1] == "*": end = src.find("*/", i + 2); i = n if end < 0 else end + 2; continue
        was_dot, after_dot = after_dot, False
        if ch == "/" and can_regex: i = _skip_regex(src, i); can_regex = False; continue
        if ch in ('"', "'", "`"):
            txt, nxt, interp = _decode_string(src, i, ch == "`")
            if txt is not None and txt in _KEYS: return True, saw_match
            arrays[-1].append(txt) if arrays and txt is not None else push_null()
            if interp: braces.append("tpl")
            can_regex, i = interp, nxt; continue
        if ch == "[": push_null(); arrays.append([]); can_regex = True; i += 1; continue
        if ch == "]":
            if arrays and _has_triple(arrays.pop()): return True, saw_match
            can_regex = False; i += 1; continue
        if ch == "{": push_null(); braces.append("b"); can_regex = True; i += 1; continue
        if ch == "}":
            if braces and braces.pop() == "tpl":
                _, nxt, interp = _decode_string(src, i, True)
                if interp: braces.append("tpl")
                can_regex, i = interp, nxt; continue
            can_regex = True; i += 1; continue
        if ch in _ID0:
            j = i + 1
            while j < n and src[j] in _ID: j += 1
            can_regex = (not was_dot) and (src[i:j] in _RE_KW); push_null(); i = j; continue
        if ch == ")" or (ch in ("+", "-") and i + 1 < n and src[i + 1] == ch): can_regex = False; i += 1 if ch == ")" else 2; continue
        if "0" <= ch <= "9":
            j = i + 1
            while j < n and (src[j] in _ID or src[j] == "."): j += 1
            push_null(); can_regex = False; i = j; continue
        if ch != ",": push_null()
        after_dot = ch == "."; can_regex = not after_dot; i += 1
    return any(_has_triple(a) for a in arrays), saw_match
def _find_exact_matches(src: str):
    hits = []
    for eol in ("\r\n", "\n"):
        block = eol.join([_OWNER_LINE, *(r["row"] for r in RECORDS), _FOLLOWING_LINE])
        i = 0
        while (idx := src.find(block, i)) >= 0:
            end = idx + len(block)
            if (idx == 0 or src[idx - 1] == "\n") and (end == len(src) or src[end] == "\n" or src.startswith("\r\n", end)):
                hits.append((idx, idx + len(_OWNER_LINE) + len(eol), end - len(_FOLLOWING_LINE)))
            i = idx + 1
    return hits
def voice_studio_cue_copy_historical_source(source: str, file: str) -> str:
    if not isinstance(source, str): raise TypeError(f"{FAIL}: source must be str")
    if not isinstance(file, str): raise TypeError(f"{FAIL}: file must be str")
    if file != I18N_FILE: return source
    source = voice_studio_form_copy_historical_source(source, file)
    hits = _find_exact_matches(source)
    if len(hits) > 1: raise ValueError(f"{FAIL}: duplicate cue copy block")
    match_start, skip_start, skip_end = hits[0] if hits else (-1, -1, -1)
    signal, saw_match = _scan_code(source, match_start, skip_start, skip_end)
    if not saw_match or signal: raise ValueError(f"{FAIL}: invalid cue copy history")
    return source[:skip_start] + source[skip_end:] if hits else source
