from __future__ import annotations

from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
import re
from types import MappingProxyType

from tests.helpers.voice_speed_preset_display_historical import (
    apply_voice_speed_preset_display_historical as _apply_voice_speed_preset_display_historical,
)
from tests.helpers.step6_closure_historical import apply_step6_closure_historical as _apply_step6_closure_historical

VOICE_SCRIPT_HISTORY_FAILURE_PREFIX = "FAIL:"
VOICE_SCRIPT_HISTORY_SCHEMA = "voice-script-history-panel-source.v1"
VOICE_SCRIPT_HISTORY_BASE_SHA = "c0b3f324f4c2262817f1bed6f2fd8f009ee41a99"
VOICE_SCRIPT_HISTORY_PUBLIC_PROOF_SHA = "fa5ab57883e329b5a09ba216918d22ffca86c839"
VOICE_SCRIPT_HISTORY_TREE_SHA = "b7ad9b481f41a1a052449c732d17f48704c88b91"
VOICE_SCRIPT_HISTORY_NORMALIZATION = "CRLF_TO_LF_ONLY"
VOICE_SCRIPT_HISTORY_FIXTURE_SHA256 = "f5078cd146765b4c432e65ec9400a0aa59cf6de4ab997cd9127f9d5c96f1d93b"
VOICE_SCRIPT_HISTORY_RECORD_COUNT = 27

_DEFAULT_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "voice-script-history-panel-source.json"
_ROOT_KEYS = ("schema", "base_sha", "public_source_proof_sha", "base_and_public_tree", "normalization", "files", "replacements")
_FILE_KEYS = ("file", "base_sha256_lf", "candidate_sha256_lf")
_RECORD_KEYS = ("count", "file", "new", "old")
_PINNED_SCALARS = (
    ("schema", VOICE_SCRIPT_HISTORY_SCHEMA), ("base_sha", VOICE_SCRIPT_HISTORY_BASE_SHA),
    ("public_source_proof_sha", VOICE_SCRIPT_HISTORY_PUBLIC_PROOF_SHA),
    ("base_and_public_tree", VOICE_SCRIPT_HISTORY_TREE_SHA), ("normalization", VOICE_SCRIPT_HISTORY_NORMALIZATION),
)


def _pin(file_name: str, base_sha: str, cand_sha: str) -> MappingProxyType[str, str]:
    """Create an immutable per-file SHA pin mapping."""
    return MappingProxyType({"file": file_name, "base_sha256_lf": base_sha, "candidate_sha256_lf": cand_sha})


VOICE_SCRIPT_HISTORY_FILE_PINS = (
    _pin("static/portal/portal.js", "cef345cfe4932e914d8aa488e575475c546964ad63dbb6437ac1aab8e3663602", "b3c940bcd2ed7ad4329e7935dc5a8db8432e08234c7b18bc106326e9e2b697b6"),
    _pin("static/portal/integration.js", "73aafafde56d8df0ef137b85dcceda454ec4fc90188ba61c832435b4a181ec49", "1ea1a21fb91b960e6f87ba34751f7f016f05ef6b06be3ce7639a0173881c99d6"),
    _pin("static/portal/portal-i18n.js", "5255288ce281581c7d246efb8a8912913a25dac37d6b25622eaa300ff5b35197", "5ae8a0dc4a3054f025d6f43b2800a4560ba129870bbd5591565825095e9272dd"),
)

VOICE_SCRIPT_HISTORY_CANONICAL_ORDER = MappingProxyType({
    "static/portal/portal-i18n.js": (0,),
    "static/portal/portal.js": (1, 2, 3, 4, 5, 6, 7),
    "static/portal/integration.js": (8, 18, 19, 20, 21, 22, 23, 9, 10, 11, 12, 13, 14, 15, 24, 25, 26, 16, 17),
})

_EXPECTED_RECORD_FILES = (
    ("static/portal/portal-i18n.js",) + ("static/portal/portal.js",) * 7 + ("static/portal/integration.js",) * 19
)

VOICE_SCRIPT_HISTORY_OWNED_SIGNALS = (
    "validVoiceHistoryRevision", "normalizeVoiceScriptHistory", "renderVoiceScriptHistorySlotInner",
    "renderVoiceScriptHistorySlot", "refreshVoiceScriptHistory", "emptyVoiceScriptHistoryProjection",
    "invalidateVoiceScriptHistoryState", "voiceScriptHistoryCurrentContext", "voiceScriptHistoryIsCurrent",
    "parseVoiceScriptHistoryPayload", "loadVoiceScriptHistory", "pageVoiceScriptHistory",
    "voiceScriptHistoryRequestEpoch", "voiceScriptHistoryLoadedEpoch", "voiceScriptHistoryLoadedSessionEpoch",
    "voiceScriptHistoryLoadedDetailEpoch", "__voiceScriptHistoryOffset", "voiceScriptHistory", "VoiceScriptHistory",
    "voice_script_history_invalid", "voice-script-history-page", "data-voice-script-history-slot",
    "data-voice-script-history-offset", "portal-voice-script-history-slot", "portal-voice-script-history-actions",
    '"voice-script-history"', "'voice-script-history'", "script.history.", "script.history.view",
    "script.history.loading", "script.history.failed", "script.history.retry", "script.history.empty",
    "script.history.previous", "script.history.next", "script.history.range", "script.history.region",
)

_KNOWN_FILES = frozenset(pin["file"] for pin in VOICE_SCRIPT_HISTORY_FILE_PINS)
_cached_raw_bytes: bytes | None = None
_cached_compiled_by_file: dict[str, tuple[_CompiledRecord, ...]] | None = None


@dataclass(frozen=True)
class _CompiledRecord:
    """Immutable compiled OLD/NEW replacement pair for one fixture record."""
    old: str
    old_crlf: str
    new: str
    new_crlf: str
    has_new_nl: bool
    pattern: re.Pattern[str] | None


def _fail(reason: str) -> ValueError:
    """Build a ValueError prefixed with VOICE_SCRIPT_HISTORY_FAILURE_PREFIX."""
    return ValueError(f"{VOICE_SCRIPT_HISTORY_FAILURE_PREFIX} {reason}")


def _has_owned_signal(text: str) -> bool:
    """Return True when text contains any finite signal owned by the 27-record feature."""
    return any(signal in text for signal in VOICE_SCRIPT_HISTORY_OWNED_SIGNALS)


def _deep_freeze(value: object) -> object:
    """Recursively convert dicts and lists into read-only MappingProxyType and tuples."""
    if type(value) is dict:
        return MappingProxyType({k: _deep_freeze(v) for k, v in value.items()})
    if type(value) is list:
        return tuple(_deep_freeze(item) for item in value)
    return value


def _strict_object_pairs(pairs: list[tuple[str, object]]) -> dict[str, object]:
    """Build a dict from JSON key-value pairs while rejecting duplicate keys."""
    obj: dict[str, object] = {}
    for key, val in pairs:
        if key in obj:
            raise _fail("duplicate JSON key")
        obj[key] = val
    return obj


def parse_pinned_voice_script_history_fixture(raw: str) -> MappingProxyType[str, object]:
    """Verify raw LF UTF-8 fixture SHA before parsing and return deeply immutable data."""
    if type(raw) is not str:
        raise TypeError(f"{VOICE_SCRIPT_HISTORY_FAILURE_PREFIX} raw fixture must be a primitive string")
    try:
        raw_bytes = raw.encode("utf-8", errors="strict")
    except UnicodeEncodeError as exc:
        raise _fail("fixture invalid UTF-8") from exc
    # Verify raw SHA-256 before JSON parsing so CRLF, BOM, or extra bytes fail closed.
    if hashlib.sha256(raw_bytes).hexdigest() != VOICE_SCRIPT_HISTORY_FIXTURE_SHA256:
        raise _fail("fixture raw SHA-256 mismatch")
    try:
        data = json.loads(raw, object_pairs_hook=_strict_object_pairs)
    except json.JSONDecodeError as exc:
        raise _fail("invalid JSON fixture") from exc
    if (
        type(data) is not dict or tuple(data.keys()) != _ROOT_KEYS
        or any(type(data[k]) is not str or data[k] != v for k, v in _PINNED_SCALARS)
        or type(data["files"]) is not list or len(data["files"]) != len(VOICE_SCRIPT_HISTORY_FILE_PINS)
        or type(data["replacements"]) is not list or len(data["replacements"]) != VOICE_SCRIPT_HISTORY_RECORD_COUNT
    ):
        raise _fail("fixture envelope mismatch")
    for actual, pin in zip(data["files"], VOICE_SCRIPT_HISTORY_FILE_PINS):
        if type(actual) is not dict or tuple(actual.keys()) != _FILE_KEYS or any(type(actual[k]) is not str or actual[k] != pin[k] for k in _FILE_KEYS):
            raise _fail("fixture file pin mismatch")
    for idx, rec in enumerate(data["replacements"]):
        if (
            type(rec) is not dict or tuple(rec.keys()) != _RECORD_KEYS
            or type(rec["count"]) is not int or rec["count"] != 1
            or type(rec["file"]) is not str or rec["file"] != _EXPECTED_RECORD_FILES[idx]
            or type(rec["new"]) is not str or type(rec["old"]) is not str
            or not rec["new"] or not rec["old"] or rec["new"] == rec["old"]
            or "\r" in rec["new"] or "\r" in rec["old"] or rec["new"].endswith("\n") or rec["old"].endswith("\n")
        ):
            raise _fail("fixture replacement record mismatch")
    by_file = {fn: [data["replacements"][i] for i in order] for fn, order in VOICE_SCRIPT_HISTORY_CANONICAL_ORDER.items()}
    return _deep_freeze({**data, "by_file": by_file})  # type: ignore[return-value]


def _compile_record(rec: MappingProxyType[str, object]) -> _CompiledRecord:
    """Compile one immutable fixture record into LF/CRLF variants and multiline regex."""
    rec_new, rec_old = rec["new"], rec["old"]
    assert type(rec_new) is str and type(rec_old) is str
    has_new_nl = "\n" in rec_new
    pattern = re.compile(r"(?:\r+\n?|\n)".join(re.escape(p) for p in rec_new.split("\n"))) if has_new_nl else None
    return _CompiledRecord(rec_old, rec_old.replace("\n", "\r\n"), rec_new, rec_new.replace("\n", "\r\n"), has_new_nl, pattern)


def _load_compiled_fixture() -> dict[str, tuple[_CompiledRecord, ...]]:
    """Read, SHA-verify, and cache compiled immutable fixture records."""
    global _cached_raw_bytes, _cached_compiled_by_file
    try:
        with open(_DEFAULT_FIXTURE_PATH, "rb") as fh:
            raw_bytes = fh.read()
    except OSError as exc:
        raise _fail("cannot read pinned fixture") from exc
    if type(raw_bytes) is not bytes:
        raise _fail("invalid fixture bytes")
    if _cached_raw_bytes is not None and _cached_raw_bytes == raw_bytes and _cached_compiled_by_file is not None:
        return _cached_compiled_by_file
    _cached_raw_bytes = None
    _cached_compiled_by_file = None
    if hashlib.sha256(raw_bytes).hexdigest() != VOICE_SCRIPT_HISTORY_FIXTURE_SHA256:
        raise _fail("fixture raw SHA-256 mismatch")
    try:
        raw_text = raw_bytes.decode("utf-8", errors="strict")
    except UnicodeDecodeError as exc:
        raise _fail("fixture invalid UTF-8") from exc
    parsed = parse_pinned_voice_script_history_fixture(raw_text)
    by_file = parsed["by_file"]
    compiled = {fn: tuple(_compile_record(r) for r in by_file[fn]) for fn in _KNOWN_FILES}  # type: ignore[index]
    _cached_raw_bytes = raw_bytes
    _cached_compiled_by_file = compiled
    return compiled


def _check_boundary_cr(source: str, start: int | None, end: int, label: str) -> None:
    """Reject lone CR immediately before start or unpaired CR (EOF or CR+non-LF) after end."""
    if start is not None and start > 0 and source[start - 1] == "\r":
        raise _fail(f"lone CR before {label}")
    # Preserve valid outer CRLF (CR followed by LF), rejecting lone CR at EOF or CR + non-LF.
    if source[end : end + 1] == "\r" and source[end : end + 2] != "\r\n":
        raise _fail(f"bad CR after {label}")


def _find_record_matches(source: str, rec: _CompiledRecord) -> list[tuple[int, int, str | None]]:
    """Locate all matches of rec.new (LF or CRLF) and validate EOL/boundary CRs."""
    matches: list[tuple[int, int, str | None]] = []
    if not rec.has_new_nl:
        from_idx, new_len = 0, len(rec.new)
        while (pos := source.find(rec.new, from_idx)) != -1:
            end = pos + new_len
            _check_boundary_cr(source, pos, end, "line-free record")
            matches.append((pos, end, None))
            from_idx = pos + 1
        return matches
    assert rec.pattern is not None
    pos = 0
    while (hit := rec.pattern.search(source, pos)) is not None:
        start, end = hit.start(), hit.end()
        _check_boundary_cr(source, start, end, "owned block")
        matched = hit.group(0)
        eol = "\n" if matched == rec.new else "\r\n" if matched == rec.new_crlf else None
        if eol is None:
            raise _fail("mixed or invalid EOL inside owned block")
        matches.append((start, end, eol))
        pos = start + 1
    return matches


def _is_exact_old_contained_hit(source: str, rec: _CompiledRecord, start: int) -> bool:
    """Return True when a line-free hit is the exact prefix of an intact rec.old."""
    old_len = len(rec.old) if source.startswith(rec.old, start) else len(rec.old_crlf) if source.startswith(rec.old_crlf, start) else 0
    if not old_len:
        return False
    _check_boundary_cr(source, None, start + old_len, "owned old block")
    return True


def _is_exact_old_only_source(source: str, record_hits: list[tuple[_CompiledRecord, list[tuple[int, int, str | None]]]]) -> bool:
    """Allow identity when only line-free hits appear, each inside exact record4.OLD."""
    if _has_owned_signal(source):
        return False
    non_empty = [(rec, hits) for rec, hits in record_hits if hits]
    return bool(non_empty) and all(
        not rec.has_new_nl and all(_is_exact_old_contained_hit(source, rec, s) for s, _, _ in hits)
        for rec, hits in non_empty
    )


def _invert_known_file_source(source: str, records: tuple[_CompiledRecord, ...]) -> str:
    """Invert all owned NEW blocks to OLD in canonical physical order or fail closed."""
    record_hits = [(rec, _find_record_matches(source, rec)) for rec in records]
    total_hits = sum(len(hits) for _, hits in record_hits)
    chosen = [(rec, *hits[0]) for rec, hits in record_hits if len(hits) == 1]
    if total_hits == 0:
        if _has_owned_signal(source):
            raise _fail("residual owned signal without complete postimages")
        return source
    if len(chosen) != len(records) or total_hits != len(records):
        if _is_exact_old_only_source(source, record_hits):
            return source
        raise _fail("partial or duplicate owned postimages")
    eols: set[str] = set()
    for idx, (rec, start, _end, eol) in enumerate(chosen):
        if idx > 0 and start < chosen[idx - 1][2]:
            raise _fail("out-of-order or overlapping owned postimages")
        if not rec.has_new_nl and _is_exact_old_contained_hit(source, rec, start):
            raise _fail("partial or duplicate owned postimages")
        if eol is not None:
            eols.add(eol)
    if len(eols) != 1:
        raise _fail("mixed EOL across owned multiline records")
    chosen_eol = next(iter(eols))
    out = source
    # Replace back-to-front so earlier offsets stay valid and literal $ tokens remain untouched.
    for rec, start, end, _eol in reversed(chosen):
        out = out[:start] + (rec.old_crlf if chosen_eol == "\r\n" else rec.old) + out[end:]
    if _has_owned_signal(out):
        raise _fail("residual owned signal after inversion")
    return out


def apply_voice_script_history_historical(source: str, file: str) -> str:
    """Revert the 27 owned voice-script-history changes in a known portal JS file back to BASE."""
    if type(source) is not str or type(file) is not str:
        raise TypeError(f"{VOICE_SCRIPT_HISTORY_FAILURE_PREFIX} source and file must be primitive strings")
    if file not in _KNOWN_FILES or source == "":
        return source
    source = _apply_step6_closure_historical(_apply_voice_speed_preset_display_historical(source, file), file)
    return _invert_known_file_source(source, _load_compiled_fixture()[file])
