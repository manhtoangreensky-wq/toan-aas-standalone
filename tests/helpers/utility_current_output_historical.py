import hashlib
import json
from pathlib import Path
UTILITY_CURRENT_OUTPUT_FAILURE_PREFIX = "FAIL:"
UTILITY_CURRENT_OUTPUT_FIXTURE_SHA256 = "6ef4c71c80d0b4fa7d02f2a9e23be6c5b672832ce315e06cacd13f28d285c10e"
_FIXTURE_PATH = Path(__file__).resolve().parent.parent / "fixtures" / "utility-current-output-history.json"
_EXPECTED_SCHEMA = "utility-current-output-history.v1"
_EXPECTED_BASE = "379e8a6b662048c9d180cdf4f800929bb137501f"
_TARGET_FILE = "static/portal/portal.js"
_EXPECTED_BEFORE_FILE_SHA = "01a31bec47cd6c5019efe81c0de715e8690eeccdac7eabf26060c92fe86157b9"
_EXPECTED_AFTER_FILE_SHA = "1edb16c1ce19d53e7715e78aea0610df9f8c5704ee1696f6c7dd21d189163a8c"
_EXPECTED_START = "  function handleFreeToolAction(actionEl, event) {"
_EXPECTED_END = "\n  function guideCenterCatalogState(context) {"
_EXPECTED_BEFORE_HANDLER_SHA = "98841f620390200ff4797a72981777440b72babe343e091d59aa1927c7e3c762"
_EXPECTED_AFTER_HANDLER_SHA = "a20d1705ff08efdec3f3d80ac83aa120b40298f218a6e8d940f575439da4d890"
_EXPECTED_BEFORE_BYTES = 18584
_EXPECTED_AFTER_BYTES = 18678
_NEEDLE = "function handleFreeToolAction(actionEl, event) {"
_FIXTURE_KEYS = frozenset(("schema", "base", "file", "before_file_sha256", "after_file_sha256", "start", "end", "before_handler_sha256", "after_handler_sha256", "before_handler_bytes", "after_handler_bytes", "before_handler", "after_handler", "records"))
_REGEX_KEYWORDS = frozenset(("return", "throw", "case", "delete", "void", "typeof", "in", "instanceof", "of", "new", "else", "do", "yield", "await", "export", "default", "extends"))
_RESET_PUNCT = frozenset("([,;:?=!&|^~+-*%<>")
def _fail(msg: str) -> None: raise ValueError(f"{UTILITY_CURRENT_OUTPUT_FAILURE_PREFIX} {msg}")
def _sha256_text(text: str) -> str: return hashlib.sha256(text.encode("utf-8")).hexdigest()
def _utf8_len(text: str) -> int: return len(text.encode("utf-8"))
def _is_ident_start(ch: str) -> bool: code = ord(ch); return (65 <= code <= 90) or (97 <= code <= 122) or code in (95, 36)
def _is_ident_part(ch: str) -> bool: code = ord(ch); return _is_ident_start(ch) or (48 <= code <= 57)
def _is_digit(ch: str) -> bool: code = ord(ch); return 48 <= code <= 57
def _no_dup_object(pairs: list[tuple[str, object]]) -> dict[str, object]:
    out: dict[str, object] = {}
    for k, v in pairs:
        if k in out: _fail(f"duplicate JSON key {k}")
        out[k] = v
    return out
def _reject_constant(token: str) -> None: _fail(f"invalid JSON constant {token}")
def _exact_keys(obj: object, keys: frozenset[str], label: str) -> None:
    if type(obj) is not dict or frozenset(obj.keys()) != keys: _fail(f"unexpected keys for {label}")
def _unique_index(src: str, needle: str, label: str) -> int:
    first = src.find(needle)
    if first == -1: _fail(f"missing {label}")
    if src.find(needle, first + 1) != -1: _fail(f"duplicate {label}")
    return first
def _apply_ordered(src: str, records: list[dict[str, str]], from_key: str, to_key: str) -> str:
    spans: list[tuple[int, int, str]] = []; min_start = 0
    for i, rec in enumerate(records):
        from_text = rec[from_key]; pos = _unique_index(src, from_text, f"fixture record #{i} {from_key}")
        if pos < min_start: _fail(f"fixture record #{i} out of order or overlapping")
        spans.append((pos, pos + len(from_text), rec[to_key])); min_start = pos + len(from_text)
    out = src
    for start, end, to_text in reversed(spans): out = out[:start] + to_text + out[end:]
    return out
def validate_utility_current_output_fixture(data: object) -> dict[str, object]:
    _exact_keys(data, _FIXTURE_KEYS, "fixture"); assert type(data) is dict
    if data["schema"] != _EXPECTED_SCHEMA or data["base"] != _EXPECTED_BASE or data["file"] != _TARGET_FILE: _fail("fixture metadata mismatch")
    if data["before_file_sha256"] != _EXPECTED_BEFORE_FILE_SHA or data["after_file_sha256"] != _EXPECTED_AFTER_FILE_SHA: _fail("fixture file pin mismatch")
    if data["start"] != _EXPECTED_START or data["end"] != _EXPECTED_END: _fail("fixture boundary mismatch")
    if data["before_handler_sha256"] != _EXPECTED_BEFORE_HANDLER_SHA or data["after_handler_sha256"] != _EXPECTED_AFTER_HANDLER_SHA: _fail("fixture handler pin mismatch")
    if type(data["before_handler_bytes"]) is not int or data["before_handler_bytes"] != _EXPECTED_BEFORE_BYTES: _fail("fixture before byte count mismatch")
    if type(data["after_handler_bytes"]) is not int or data["after_handler_bytes"] != _EXPECTED_AFTER_BYTES: _fail("fixture after byte count mismatch")
    before_h, after_h, records = data["before_handler"], data["after_handler"], data["records"]
    if type(before_h) is not str or type(after_h) is not str or "\r" in before_h or "\r" in after_h: _fail("fixture handler text invalid")
    if not before_h.startswith(_EXPECTED_START) or not after_h.startswith(_EXPECTED_START) or not before_h.endswith("\n") or not after_h.endswith("\n"): _fail("fixture handler bounds invalid")
    if _utf8_len(before_h) != _EXPECTED_BEFORE_BYTES or _sha256_text(before_h) != _EXPECTED_BEFORE_HANDLER_SHA: _fail("fixture before_handler pin mismatch")
    if _utf8_len(after_h) != _EXPECTED_AFTER_BYTES or _sha256_text(after_h) != _EXPECTED_AFTER_HANDLER_SHA: _fail("fixture after_handler pin mismatch")
    if type(records) is not list or len(records) != 3: _fail("fixture records must contain exactly 3 items")
    seen_old: set[str] = set(); seen_new: set[str] = set()
    for i, rec in enumerate(records):
        _exact_keys(rec, frozenset(("old", "new")), f"record:{i}"); old_s, new_s = rec["old"], rec["new"]
        if type(old_s) is not str or type(new_s) is not str or not old_s or not new_s or old_s == new_s: _fail(f"invalid record strings at {i}")
        if "\r" in old_s or "\r" in new_s: _fail(f"CR inside fixture record {i}")
        if old_s in seen_old or new_s in seen_new or new_s in seen_old or old_s in seen_new: _fail(f"duplicate or overlapping fixture record at {i}")
        seen_old.add(old_s); seen_new.add(new_s)
    if _apply_ordered(before_h, records, "old", "new") != after_h: _fail("fixture forward records do not match after_handler")
    if _apply_ordered(after_h, records, "new", "old") != before_h: _fail("fixture inverse records do not match before_handler")
    return data
def _load_fixture() -> dict[str, object]:
    try: raw_bytes = _FIXTURE_PATH.read_bytes()
    except OSError as exc: _fail(f"unable to read fixture: {exc}")
    if hashlib.sha256(raw_bytes).hexdigest() != UTILITY_CURRENT_OUTPUT_FIXTURE_SHA256: _fail("fixture raw sha256 mismatch")
    if raw_bytes.startswith(b"\xef\xbb\xbf") or b"\r" in raw_bytes: _fail("fixture must be UTF-8 LF without BOM")
    try: raw_text = raw_bytes.decode("utf-8", errors="strict")
    except UnicodeDecodeError as exc: _fail(f"fixture invalid UTF-8: {exc}")
    try: data = json.loads(raw_text, object_pairs_hook=_no_dup_object, parse_constant=_reject_constant)
    except ValueError as exc:
        if str(exc).startswith(UTILITY_CURRENT_OUTPUT_FAILURE_PREFIX): raise
        _fail(f"fixture invalid JSON: {exc}")
    return validate_utility_current_output_fixture(data)
def _find_executable_handler(source: str) -> tuple[int, int] | None:
    size = len(source); code_m, line_m, block_m, str_m, tpl_m, regex_m = 0, 1, 2, 3, 4, 5
    mode, quote, in_class, can_start_regex, prev_punct = code_m, "", False, True, ""
    fn_depth, h_start = 0, -1; tpl_stack: list[int] = []; matches: list[tuple[int, int]] = []; i = 0
    while i < size:
        ch = source[i]
        if mode == line_m:
            i += 1
            if ch == "\n": mode = code_m
            continue
        if mode == block_m:
            if ch == "*" and i + 1 < size and source[i + 1] == "/": i += 2; mode = code_m
            else: i += 1
            continue
        if mode == str_m:
            if ch == "\\": i += 3 if i + 2 < size and source[i + 1] == "\r" and source[i + 2] == "\n" else 2; continue
            i += 1
            if ch == quote: mode, can_start_regex, prev_punct = code_m, False, "lit"
            continue
        if mode == tpl_m:
            if ch == "\\": i += 3 if i + 2 < size and source[i + 1] == "\r" and source[i + 2] == "\n" else 2; continue
            if ch == "`": i += 1; mode, can_start_regex, prev_punct = code_m, False, "lit"; continue
            if ch == "$" and i + 1 < size and source[i + 1] == "{": tpl_stack.append(0); mode, can_start_regex, prev_punct = code_m, True, "{"; i += 2; continue
            i += 1; continue
        if mode == regex_m:
            if ch == "\\":
                if i + 1 < size and source[i + 1] in ("\n", "\r"): mode = code_m; i += 1
                else: i += 2
                continue
            if ch in ("\n", "\r"): mode = code_m; i += 1; continue
            if ch == "[": in_class = True
            elif ch == "]": in_class = False
            elif ch == "/" and not in_class:
                i += 1
                while i < size and _is_ident_part(source[i]): i += 1
                mode, can_start_regex, prev_punct = code_m, False, "lit"; continue
            i += 1; continue
        if ch in (" ", "\t", "\n", "\r", "\f", "\v"): i += 1; continue
        if ch == "/" and i + 1 < size:
            nxt = source[i + 1]
            if nxt == "/": i += 2; mode = line_m; continue
            if nxt == "*": i += 2; mode = block_m; continue
            if can_start_regex: i += 1; in_class, mode = False, regex_m; continue
            i += 1; can_start_regex, prev_punct = True, "/"; continue
        if ch in ('"', "'"): quote, mode = ch, str_m; i += 1; continue
        if ch == "`": mode = tpl_m; i += 1; continue
        if _is_ident_start(ch):
            id_start = i; i += 1
            while i < size and _is_ident_part(source[i]): i += 1
            word = source[id_start:i]
            if word == "function" and prev_punct != "." and source.startswith(_NEEDLE, id_start):
                ok_start = id_start >= 2 and source[id_start - 2 : id_start] == "  " and (id_start == 2 or source[id_start - 3] == "\n")
                if not ok_start: _fail(f"invalid boundary before handleFreeToolAction in {_TARGET_FILE}")
                if fn_depth > 0 or matches: _fail(f"duplicate handleFreeToolAction in {_TARGET_FILE}")
                h_start, fn_depth, i, can_start_regex, prev_punct = id_start - 2, 1, id_start + len(_NEEDLE), True, "{"; continue
            can_start_regex, prev_punct = prev_punct != "." and word in _REGEX_KEYWORDS, "id"; continue
        if _is_digit(ch):
            i += 1
            while i < size and (_is_ident_part(source[i]) or source[i] == "."): i += 1
            can_start_regex, prev_punct = False, "num"; continue
        if ch == "{":
            if tpl_stack: tpl_stack[-1] += 1
            elif fn_depth > 0: fn_depth += 1
            can_start_regex, prev_punct = True, "{"
        elif ch == "}":
            if tpl_stack:
                if tpl_stack[-1] == 0: tpl_stack.pop(); mode = tpl_m; i += 1; continue
                tpl_stack[-1] -= 1
            elif fn_depth > 0:
                fn_depth -= 1
                if fn_depth == 0:
                    h_end = i + 1
                    if h_end < size and source[h_end] == "\n": h_end += 1
                    elif h_end < size and source[h_end] == "\r":
                        if h_end + 1 < size and source[h_end + 1] == "\n": h_end += 2
                        else: _fail(f"bare CR after handleFreeToolAction in {_TARGET_FILE}")
                    matches.append((h_start, h_end)); h_start = -1
            can_start_regex, prev_punct = True, "}"
        elif ch in (")", "]"): can_start_regex, prev_punct = False, ch
        elif ch == ".": can_start_regex, prev_punct = False, "."
        elif ch in _RESET_PUNCT: can_start_regex, prev_punct = True, ch
        i += 1
    if fn_depth > 0: _fail(f"unclosed handleFreeToolAction in {_TARGET_FILE}")
    if not matches: return None
    if len(matches) != 1: _fail(f"duplicate handleFreeToolAction in {_TARGET_FILE}")
    return matches[0]
def _inspect_handler_eol(span: str) -> str:
    lf, crlf, i, size = 0, 0, 0, len(span)
    while i < size:
        ch = span[i]
        if ch == "\r":
            if i + 1 < size and span[i + 1] == "\n": crlf += 1; i += 2; continue
            _fail(f"bare CR inside owned handler in {_TARGET_FILE}")
        elif ch == "\n": lf += 1
        i += 1
    if lf > 0 and crlf > 0: _fail(f"mixed EOL inside owned handler in {_TARGET_FILE}")
    return "\r\n" if crlf > 0 else "\n"
def utility_current_output_historical_source(source: str, file: str) -> str:
    if type(source) is not str or type(file) is not str: raise TypeError(f"{UTILITY_CURRENT_OUTPUT_FAILURE_PREFIX} source and file must be exact str")
    if file != _TARGET_FILE or not source or _NEEDLE not in source: return source
    span_info = _find_executable_handler(source)
    if span_info is None: return source
    start, end = span_info; handler_span = source[start:end]; eol = _inspect_handler_eol(handler_span)
    norm = handler_span.replace("\r\n", "\n") if eol == "\r\n" else handler_span
    fixture = _load_fixture()
    if norm == fixture["before_handler"]: return source
    if norm != fixture["after_handler"]: _fail(f"partial, mutated, mixed, or unknown handleFreeToolAction in {_TARGET_FILE}")
    inverted = _apply_ordered(norm, fixture["records"], "new", "old")
    if inverted != fixture["before_handler"] or _sha256_text(inverted) != _EXPECTED_BEFORE_HANDLER_SHA or _utf8_len(inverted) != _EXPECTED_BEFORE_BYTES: _fail(f"inverted handleFreeToolAction failed pinned before oracle in {_TARGET_FILE}")
    restored = inverted.replace("\n", "\r\n") if eol == "\r\n" else inverted
    return source[:start] + restored + source[end:]
