from __future__ import annotations

from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
import re

LANDING_NATURAL_FAILURE_PREFIX = "FAIL:"
LANDING_NATURAL_SCHEMA = "landing-customer-natural-copy.v1"
LANDING_NATURAL_SPEC_ID = "LANDING-CUSTOMER-NATURAL-COPY"
LANDING_NATURAL_BASE_SHA = "41166e08aec971593246eb57baab662e437c28c2"
LANDING_NATURAL_TARGET_FILE = "static/portal/portal-i18n.js"
LANDING_NATURAL_BEFORE_LF_SHA256 = "633412997efa12444eabf42fc4d2ee984595a76d15efaff18b73f0b3575db09d"
LANDING_NATURAL_AFTER_LF_SHA256 = "25fdd0a2501e3a928b60b51e52519d140045f3179a45465b819b46260296f4a1"
LANDING_NATURAL_BEFORE_BLOCK_LF_SHA256 = "2d18d560f3d024f3c61426121ec5b688b503142492cbb6f5ab4f5bff0dd70513"
LANDING_NATURAL_AFTER_BLOCK_LF_SHA256 = "e9b3b0969a10db7bd7d534b73ca7cc5fa02908a8e7dee36cba973285ae7515d8"
LANDING_NATURAL_FIXTURE_LF_SHA256 = "614df7a77772c500a6c7f77b15c41bdf7b58da959f84d4efd07a71069be3c79c"

_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "landing-customer-natural-copy.json"
_BLOCK_OPEN = "  const LANDING_MESSAGES = {"
_BLOCK_CLOSE = "  };"
_DECL_RE = re.compile(r"[ \t]*const[ \t]+LANDING_MESSAGES[ \t]*=[ \t]*\{[ \t]*")
_LOCALE_ORDER = ("vi", "en", "zh")
_cached_raw_bytes: bytes | None = None
_cached_compiled: _CompiledFixture | None = None


@dataclass(frozen=True)
class _CompiledRow:
    locale: str
    key: str
    old: str
    new: str
    signal: str
    old_line: str
    new_line: str


@dataclass(frozen=True)
class _CompiledFixture:
    rows: tuple[_CompiledRow, ...]
    signals: tuple[str, ...]


def _fail(reason: str) -> ValueError:
    return ValueError(f"{LANDING_NATURAL_FAILURE_PREFIX} {reason}")


def _sha256_hex(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _has_line_boundary(text: str, start: int, length: int) -> bool:
    ok_before = start == 0 or text[start - 1] in ("\n", "\r")
    end = start + length
    return ok_before and (end == len(text) or text[end] in ("\n", "\r"))


def _detect_eol(text: str) -> str:
    if re.search(r"\r(?!\n)", text):
        return "invalid"
    has_crlf = "\r\n" in text
    has_bare_lf = "\n" in text.replace("\r\n", "")
    if has_crlf and has_bare_lf:
        return "invalid"
    return "\r\n" if has_crlf else "\n" if has_bare_lf else ""


def validate_landing_natural_fixture(data: object) -> _CompiledFixture:
    if type(data) is not dict:
        raise _fail("landing natural copy fixture must be an object")
    if (
        data.get("schema") != LANDING_NATURAL_SCHEMA
        or data.get("spec_id") != LANDING_NATURAL_SPEC_ID
        or data.get("base_sha") != LANDING_NATURAL_BASE_SHA
        or data.get("file") != LANDING_NATURAL_TARGET_FILE
        or data.get("before_lf_sha256") != LANDING_NATURAL_BEFORE_LF_SHA256
        or data.get("after_lf_sha256") != LANDING_NATURAL_AFTER_LF_SHA256
    ):
        raise _fail("landing natural copy fixture envelope mismatch")
    rows = data.get("rows")
    if type(rows) is not list or len(rows) != 78:
        raise _fail("landing natural copy fixture must contain exactly 78 rows")
    seen_pairs: set[tuple[str, str]] = set()
    keys_by_locale: dict[str, list[str]] = {loc: [] for loc in _LOCALE_ORDER}
    compiled_rows: list[_CompiledRow] = []
    for idx, row in enumerate(rows):
        if type(row) is not dict:
            raise _fail(f"invalid fixture row at index {idx}")
        expected_locale = _LOCALE_ORDER[idx // 26]
        key, locale, old_val, new_val = row.get("key"), row.get("locale"), row.get("old"), row.get("new")
        if any(type(v) is not str for v in (key, locale, old_val, new_val)):
            raise _fail(f"fixture row {idx} fields must be strings")
        if locale != expected_locale:
            raise _fail(f"fixture row {idx} locale order mismatch")
        if not key.startswith("landing.") or not old_val.strip() or not new_val.strip() or old_val == new_val:
            raise _fail(f"fixture row {idx} must have nonempty non-noop landing copy")
        if any("\r" in part or "\n" in part for part in (key, old_val, new_val)):
            raise _fail(f"fixture row {idx} must be single-line")
        pair = (locale, key)
        if pair in seen_pairs:
            raise _fail(f"duplicate fixture row {locale}.{key}")
        seen_pairs.add(pair)
        keys_by_locale[locale].append(key)
        key_lit = json.dumps(key, ensure_ascii=False)
        old_lit = json.dumps(old_val, ensure_ascii=False)
        new_lit = json.dumps(new_val, ensure_ascii=False)
        compiled_rows.append(
            _CompiledRow(locale, key, old_val, new_val, f"{key_lit}: {new_lit}", f"      {key_lit}: {old_lit},", f"      {key_lit}: {new_lit},")
        )
    vi_keys = keys_by_locale["vi"]
    if len(set(vi_keys)) != 26 or len(keys_by_locale["en"]) != 26 or len(keys_by_locale["zh"]) != 26:
        raise _fail("fixture locale keysets must each contain 26 unique keys")
    if keys_by_locale["en"] != vi_keys or keys_by_locale["zh"] != vi_keys:
        raise _fail("fixture key order mismatch across locales")
    return _CompiledFixture(rows=tuple(compiled_rows), signals=tuple(r.signal for r in compiled_rows))


def _load_compiled() -> _CompiledFixture:
    global _cached_raw_bytes, _cached_compiled
    try:
        raw_bytes = _FIXTURE_PATH.read_bytes()
    except OSError as exc:
        raise _fail("cannot read landing natural copy fixture") from exc
    if _cached_raw_bytes is not None and _cached_raw_bytes == raw_bytes and _cached_compiled is not None:
        return _cached_compiled
    try:
        raw_text = raw_bytes.decode("utf-8", errors="strict")
    except UnicodeDecodeError as exc:
        raise _fail("landing natural copy fixture is not valid UTF-8") from exc
    if re.search(r"\r(?!\n)", raw_text):
        raise _fail("landing natural copy fixture contains bare CR")
    normalized_lf = raw_text.replace("\r\n", "\n")
    if _sha256_hex(normalized_lf) != LANDING_NATURAL_FIXTURE_LF_SHA256:
        raise _fail("landing natural copy fixture normalized-LF SHA-256 mismatch")
    try:
        data = json.loads(normalized_lf)
    except json.JSONDecodeError as exc:
        raise _fail("landing natural copy fixture invalid JSON") from exc
    compiled = validate_landing_natural_fixture(data)
    _cached_raw_bytes = raw_bytes
    _cached_compiled = compiled
    return compiled


def _find_owned_block_bounds(source: str) -> tuple[int, int]:
    starts = [(m.start(), m.group(0)) for m in _DECL_RE.finditer(source) if _has_line_boundary(source, m.start(), len(m.group(0)))]
    if len(starts) != 1:
        raise _fail("expected exactly one LANDING_MESSAGES block")
    block_start, open_text = starts[0]
    if open_text != _BLOCK_OPEN:
        raise _fail("expected exact LANDING_MESSAGES declaration line")
    pos = block_start + len(_BLOCK_OPEN)
    while (close_pos := source.find(_BLOCK_CLOSE, pos)) != -1:
        if _has_line_boundary(source, close_pos, len(_BLOCK_CLOSE)):
            return block_start, close_pos + len(_BLOCK_CLOSE)
        pos = close_pos + 1
    raise _fail("unterminated LANDING_MESSAGES block")


def _parse_landing_locale_ranges(lines: list[str]) -> dict[str, tuple[int, int]]:
    start_matches = [i for i, line in enumerate(lines) if re.fullmatch(r"\s*const\s+LANDING_MESSAGES\s*=\s*\{\s*", line)]
    if len(start_matches) != 1:
        raise _fail("expected exactly one LANDING_MESSAGES block")
    block_start = start_matches[0]
    block_end = next((i for i in range(block_start + 1, len(lines)) if lines[i] == _BLOCK_CLOSE), -1)
    if block_end == -1:
        raise _fail("unterminated LANDING_MESSAGES block")
    locale_order: list[str] = []
    ranges: dict[str, tuple[int, int]] = {}
    active_locale: str | None = None
    active_start = -1
    for i in range(block_start + 1, block_end):
        line = lines[i]
        open_match = re.fullmatch(r"    (vi|en|zh):\s*\{\s*", line)
        if open_match:
            if active_locale is not None:
                raise _fail("nested locale block in LANDING_MESSAGES")
            active_locale = open_match.group(1)
            if active_locale in ranges:
                raise _fail(f"duplicate {active_locale} block in LANDING_MESSAGES")
            locale_order.append(active_locale)
            active_start = i
            continue
        if re.fullmatch(r"    \},?\s*", line):
            if active_locale is None:
                raise _fail("unexpected locale block close in LANDING_MESSAGES")
            ranges[active_locale] = (active_start, i)
            active_locale = None
            active_start = -1
    if active_locale is not None or tuple(locale_order) != _LOCALE_ORDER:
        raise _fail("invalid LANDING_MESSAGES locale blocks")
    return ranges


def apply_landing_customer_natural_historical(source: str, file: str) -> str:
    """Revert approved LANDING-CUSTOMER-NATURAL-COPY R1 changes back to BASE."""
    if type(source) is not str or type(file) is not str:
        raise TypeError(f"{LANDING_NATURAL_FAILURE_PREFIX} source and file must be primitive strings")
    if file != LANDING_NATURAL_TARGET_FILE or source == "":
        return source
    compiled = _load_compiled()
    if not any(sig in source for sig in compiled.signals):
        return source
    block_start, block_end = _find_owned_block_bounds(source)
    prefix, block_text, suffix = source[:block_start], source[block_start:block_end], source[block_end:]
    block_eol = _detect_eol(block_text)
    if block_eol == "invalid":
        raise _fail("mixed or bare-CR line endings inside owned block")
    block_lf = block_text.replace("\r\n", "\n") if block_eol == "\r\n" else block_text
    if _sha256_hex(block_lf) == LANDING_NATURAL_BEFORE_BLOCK_LF_SHA256:
        raise _fail("owned signal outside preimage LANDING_MESSAGES block")

    lines = block_lf.split("\n")
    ranges = _parse_landing_locale_ranges(lines)
    prev_idx = {loc: -1 for loc in _LOCALE_ORDER}
    replacements: list[tuple[int, str]] = []
    for row in compiled.rows:
        if source.count(row.signal) != 1:
            raise _fail(f"missing or duplicate owned row signal for {row.locale}.{row.key}")
        matching_lines = [idx for idx, line in enumerate(lines) if line == row.new_line]
        if len(matching_lines) != 1:
            raise _fail(f"expected exact unique line for {row.locale}.{row.key}")
        idx = matching_lines[0]
        start, end = ranges[row.locale]
        if idx <= start or idx >= end:
            raise _fail(f"row {row.locale}.{row.key} outside expected locale block")
        if idx <= prev_idx[row.locale]:
            raise _fail(f"row {row.locale}.{row.key} out of order")
        prev_idx[row.locale] = idx
        replacements.append((idx, row.old_line))

    if _sha256_hex(block_lf) != LANDING_NATURAL_AFTER_BLOCK_LF_SHA256:
        raise _fail("owned block does not match accepted postimage SHA-256")
    out_lines = list(lines)
    for idx, old_line in replacements:
        out_lines[idx] = old_line
    out_block_lf = "\n".join(out_lines)
    if _sha256_hex(out_block_lf) != LANDING_NATURAL_BEFORE_BLOCK_LF_SHA256:
        raise _fail("inverted owned block does not match accepted preimage SHA-256")
    if any(sig in out_block_lf for sig in compiled.signals):
        raise _fail("residual owned signal after inversion")
    out_block = out_block_lf.replace("\n", "\r\n") if block_eol == "\r\n" else out_block_lf
    return prefix + out_block + suffix
