"""Finite historical compatibility adapter for VOICE-MUSIC-UI-20261203."""
import hashlib, json, re
from pathlib import Path

FAIL = "Unreviewed voice/music UI history"
I18N_FILE = "static/portal/portal-i18n.js"
SPEC_ID, BASE_SHA = "VOICE-MUSIC-UI-20261203", "c9e266f1c83080e1f379a3b20e5458616f868188"
FIXTURE_SHA256 = "f041f9e5e51e5146bd10182d63353064fcaa569f40fd83e2a44b86a19968089d"
FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "voice-music-ui-history.json"
LOCALES = ("vi", "en", "zh")
OWNER_SPECS = {"VOICE_STUDIO_UI_COPY_ROWS": ("customerVoiceStudio.", 18), "MUSIC_PRODUCT_COPY_ROWS": ("musicProduct.", 4)}
OWNER_OPEN_RE = re.compile(r"^[ \t]*const\s+(VOICE_STUDIO_UI_COPY_ROWS|MUSIC_PRODUCT_COPY_ROWS)\s*=\s*\[\s*\Z")
OWNER_CLOSE_RE = re.compile(r"^[ \t]*\];\s*\Z")


def _parse_raw_tuple(text, strict):
    if not isinstance(text, str) or "\r" in text or "\n" in text:
        if strict:
            raise ValueError(f"{FAIL}: single-line string required")
        return None
    body = text.strip()
    body = body[1:].lstrip() if body.startswith(",") else (body[:-1].rstrip() if body.endswith(",") else body)
    if not (body.startswith("[") and body.endswith("]")):
        if strict:
            raise ValueError(f"{FAIL}: tuple expected")
        return None
    try:
        val = json.loads(body)
        return (val, body) if isinstance(val, list) else None
    except ValueError:
        if strict:
            raise
        return None


def _parse_fixture_row(line, short_key, label):
    val, core = _parse_raw_tuple(line, True)
    if len(val) != 4 or not all(isinstance(v, str) for v in val) or val[0] != short_key:
        raise ValueError(f"{FAIL}: {label} tuple")
    return {"vi": val[1], "en": val[2], "zh": val[3]}, core


def load_voice_music_ui_history_fixture(fixture_path: Path = FIXTURE_PATH, expected_sha256: str = FIXTURE_SHA256):
    raw_bytes = Path(fixture_path).read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw_bytes).hexdigest() != expected_sha256:
        raise ValueError(f"{FAIL}: fixture sha256 mismatch")
    data = json.loads(raw_bytes.decode("utf-8"))
    if not isinstance(data, dict) or data.get("spec_id") != SPEC_ID or data.get("base_sha") != BASE_SHA or data.get("file") != I18N_FILE:
        raise ValueError(f"{FAIL}: bad fixture header")
    raw_records = data.get("records")
    if not isinstance(raw_records, list) or len(raw_records) != 22:
        raise ValueError(f"{FAIL}: fixture must have 22 records")
    seen, counts, records = set(), {o: 0 for o in OWNER_SPECS}, []
    for idx, rec in enumerate(raw_records):
        if not isinstance(rec, dict) or rec.get("owner") not in OWNER_SPECS:
            raise ValueError(f"{FAIL}: bad record {idx}")
        owner, key = rec["owner"], rec.get("key")
        prefix, _ = OWNER_SPECS[owner]
        if not isinstance(key, str) or key in seen or not key.startswith(prefix):
            raise ValueError(f"{FAIL}: bad key in record {idx}")
        seen.add(key)
        short_key, before, after = key[len(prefix):], rec.get("before"), rec.get("after")
        if before == after:
            raise ValueError(f"{FAIL}: unchanged row {key}")
        b_vals, _ = _parse_fixture_row(before, short_key, f"{key} before")
        a_vals, a_core = _parse_fixture_row(after, short_key, f"{key} after")
        if any(b_vals[loc] == a_vals[loc] for loc in LOCALES):
            raise ValueError(f"{FAIL}: unchanged locale {key}")
        counts[owner] += 1
        records.append({
            "owner": owner, "key": key, "short_key": short_key,
            "short_key_literal": json.dumps(short_key, ensure_ascii=False),
            "before": before, "after": after, "after_core": a_core,
            "before_values": b_vals, "after_values": a_vals,
            "after_literals": [json.dumps(a_vals[loc], ensure_ascii=False) for loc in LOCALES],
        })
    for owner, (_, expected_count) in OWNER_SPECS.items():
        if counts[owner] != expected_count:
            raise ValueError(f"{FAIL}: count {owner}")
    return records


def _lines_with(source: str, needle: str):
    pos = 0
    while pos < len(source):
        hit = source.find(needle, pos)
        if hit == -1:
            return
        start = source.rfind("\n", 0, hit) + 1
        nl = source.find("\n", hit)
        raw_end = len(source) if nl == -1 else nl
        yield source[start:raw_end - 1 if raw_end > start and source[raw_end - 1] == "\r" else raw_end]
        pos = len(source) if nl == -1 else nl + 1


def _has_any_new_signal(source: str, records) -> bool:
    for rec in records:
        if rec["after_core"] in source:
            return True
        for lit in rec["after_literals"]:
            for line in _lines_with(source, lit):
                if line != rec["before"] and (rec["short_key_literal"] in line or sum(x in line for x in rec["after_literals"]) >= 2):
                    return True
    for marker in ("\\u", "\\/"):
        for line in _lines_with(source, marker):
            raw = _parse_raw_tuple(line, False)
            if not raw or len(raw[0]) < 2 or not isinstance(raw[0][0], str):
                continue
            vals = raw[0][1:]
            if any((r["short_key"] == raw[0][0] and any(v in r["after_values"].values() for v in vals)) or sum(av in vals for av in r["after_values"].values()) >= 2 for r in records):
                return True
    return False


def _split_lines_lossless(source: str):
    lines, start = [], 0
    while True:
        idx = source.find("\n", start)
        if idx == -1:
            break
        has_cr = idx > start and source[idx - 1] == "\r"
        lines.append((source[start:idx - 1 if has_cr else idx], "\r\n" if has_cr else "\n"))
        start = idx + 1
    if start < len(source) or not lines:
        lines.append((source[start:], ""))
    return lines


def _find_owner_blocks(lines):
    blocks, line_owners, idx = {}, [None] * len(lines), 0
    while idx < len(lines):
        match = OWNER_OPEN_RE.match(lines[idx][0])
        if not match:
            idx += 1
            continue
        owner = match.group(1)
        if owner in blocks:
            raise ValueError(f"{FAIL}: duplicate owner block {owner}")
        close_idx = -1
        for probe in range(idx + 1, len(lines)):
            if OWNER_OPEN_RE.match(lines[probe][0]):
                raise ValueError(f"{FAIL}: unclosed owner block {owner}")
            if OWNER_CLOSE_RE.match(lines[probe][0]):
                close_idx = probe
                break
        if close_idx == -1:
            raise ValueError(f"{FAIL}: unclosed owner block {owner}")
        blocks[owner] = (idx, close_idx, lines[idx][1])
        for body_idx in range(idx + 1, close_idx):
            line_owners[body_idx] = owner
        idx = close_idx + 1
    return blocks, line_owners


def _assert_no_outside_new_rows(lines, line_owners, records):
    hints = ["\\u", "\\/"] + [h for rec in records for h in (rec["after_core"], *rec["after_literals"])]
    hint_re = re.compile("|".join(re.escape(h) for h in dict.fromkeys(hints)))
    for idx, (text, _) in enumerate(lines):
        if '"' not in text or not hint_re.search(text):
            continue
        line_owner, trimmed = line_owners[idx], text.strip()
        raw = _parse_raw_tuple(text, False)
        parsed = raw[0] if raw else None
        for rec in records:
            if line_owner == rec["owner"]:
                continue
            hit_exact = text == rec["after"] or trimmed == rec["after"].strip() or rec["after_core"] in text
            hit_tuple = bool(parsed and ((parsed[0] == rec["short_key"] and any(v in rec["after_values"].values() for v in parsed[1:]))
                                        or sum(value in parsed[1:] for value in rec["after_values"].values()) >= 2))
            hit_lit = rec["short_key_literal"] in text and any(lit in text for lit in rec["after_literals"])
            if hit_exact or hit_tuple or hit_lit:
                raise ValueError(f"{FAIL}: {'wrong owner' if line_owner else 'detached'} {rec['key']}")


def _peel_owner_block(lines, owner, block, owner_records, replacements):
    open_idx, close_idx, open_eol = block
    by_short_key = {rec["short_key"]: rec for rec in owner_records}
    after_hits = {rec["key"]: [] for rec in owner_records}
    before_hits = {rec["key"]: [] for rec in owner_records}
    changed_hits, has_new_signal = [], False
    for idx in range(open_idx + 1, close_idx):
        text = lines[idx][0]
        exact_after = next((rec for rec in owner_records if text == rec["after"]), None)
        if exact_after:
            after_hits[exact_after["key"]].append(idx)
            has_new_signal = True
            continue
        exact_before = next((rec for rec in owner_records if text == rec["before"]), None)
        if exact_before:
            before_hits[exact_before["key"]].append(idx)
            continue
        raw = _parse_raw_tuple(text, False)
        tuple_rec = by_short_key.get(raw[0][0]) if raw and raw[0] and isinstance(raw[0][0], str) else None
        parsed_witness = next((rec for rec in owner_records if sum(value in raw[0][1:] for value in rec["after_values"].values()) >= 2), None) if raw else None
        tuple_after = bool(parsed_witness or (tuple_rec and any(v in tuple_rec["after_values"].values() for v in raw[0][1:])))
        val_rec = tuple_rec or parsed_witness or next((rec for rec in owner_records if rec["short_key_literal"] in text), None)
        if val_rec is None:
            val_rec = next((rec for rec in owner_records if sum(lit in text for lit in rec["after_literals"]) >= 2), None)
        if val_rec is not None:
            changed_hits.append(val_rec["key"])
            if tuple_after or any(lit in text for lit in val_rec["after_literals"]):
                has_new_signal = True
    if not has_new_signal:
        return
    if open_eol not in ("\n", "\r\n") or "\r" in lines[open_idx][0] or changed_hits:
        raise ValueError(f"{FAIL}: invalid {owner}")
    for rec in owner_records:
        if before_hits[rec["key"]]:
            raise ValueError(f"{FAIL}: partial mix in {owner}: {rec['key']}")
        hits = after_hits[rec["key"]]
        if len(hits) != 1:
            raise ValueError(f"{FAIL}: {'duplicate' if hits else 'missing'} row in {owner}: {rec['key']}")
        if lines[hits[0]][1] != open_eol:
            raise ValueError(f"{FAIL}: wrong eol on {rec['key']}")
        replacements[hits[0]] = rec["before"]


def voice_music_ui_historical_source(source: str, file: str) -> str:
    """Peel only the 22 approved VOICE-MUSIC-UI-20261203 rows in static/portal/portal-i18n.js."""
    if not isinstance(source, str):
        raise TypeError("source must be str")
    if not isinstance(file, str):
        raise TypeError("file must be str")
    if file != I18N_FILE:
        return source
    records = load_voice_music_ui_history_fixture()
    if not _has_any_new_signal(source, records):
        return source
    lines = _split_lines_lossless(source)
    blocks, line_owners = _find_owner_blocks(lines)
    _assert_no_outside_new_rows(lines, line_owners, records)
    replacements = {}
    for owner in OWNER_SPECS:
        if owner in blocks:
            _peel_owner_block(lines, owner, blocks[owner], [r for r in records if r["owner"] == owner], replacements)
    if not replacements:
        return source
    return "".join(f"{replacements.get(idx, line_text)}{eol}" for idx, (line_text, eol) in enumerate(lines))
