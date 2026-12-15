from __future__ import annotations

from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
import re
from types import MappingProxyType

VOICE_SPEED_PRESET_FAILURE_PREFIX = "FAIL:"
VOICE_SPEED_PRESET_SCHEMA = "voice-speed-preset-display-source.v1"
VOICE_SPEED_PRESET_BASE_SHA = "95a78c83fe4fc681850cc7f3882cf73a403360ee"
VOICE_SPEED_PRESET_BASE_TREE = "76288a259243d729d5f4e3a08195d19f1915a4e0"
VOICE_SPEED_PRESET_NORMALIZATION = "CRLF_TO_LF_ONLY"
VOICE_SPEED_PRESET_FIXTURE_SHA256 = "fcc1b9a05446d06bd566559d51a88af9ab223dfd4fa396433365aa7e7653b18c"
VOICE_SPEED_PRESET_RECORD_COUNT = 4

_DEFAULT_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "voice-speed-preset-display-source.json"
_ROOT_KEYS = ("schema", "base_sha", "base_tree", "normalization", "files", "replacements")
_FILE_KEYS = ("file", "base_sha256_lf", "candidate_sha256_lf")
_RECORD_KEYS = ("count", "file", "new", "old")
_PINNED_SCALARS = (
    ("schema", VOICE_SPEED_PRESET_SCHEMA),
    ("base_sha", VOICE_SPEED_PRESET_BASE_SHA),
    ("base_tree", VOICE_SPEED_PRESET_BASE_TREE),
    ("normalization", VOICE_SPEED_PRESET_NORMALIZATION),
)


def _pin(file_name: str, base_sha: str, cand_sha: str) -> MappingProxyType[str, str]:
    """Create an immutable per-file SHA pin mapping."""
    return MappingProxyType({"file": file_name, "base_sha256_lf": base_sha, "candidate_sha256_lf": cand_sha})


VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS = (
    _pin("static/portal/portal.js", "b3c940bcd2ed7ad4329e7935dc5a8db8432e08234c7b18bc106326e9e2b697b6", "b231a00e1e2a6818f49a3b71a741e5db85dd527dad27a5e311ab7df4ce5d05a6"),
    _pin("static/portal/portal-i18n.js", "5ae8a0dc4a3054f025d6f43b2800a4560ba129870bbd5591565825095e9272dd", "633412997efa12444eabf42fc4d2ee984595a76d15efaff18b73f0b3575db09d"),
)

VOICE_SPEED_PRESET_CANONICAL_ORDER = MappingProxyType({
    "static/portal/portal.js": (0, 1, 2),
    "static/portal/portal-i18n.js": (3,),
})

_EXPECTED_RECORD_FILES = ("static/portal/portal.js",) * 3 + ("static/portal/portal-i18n.js",)

VOICE_SPEED_PRESET_OWNED_SIGNALS = (
    "presetCustomLabelKey",
    "presetInvalidLabelKey",
    "data-portal-preset-custom-label",
    "data-portal-preset-invalid-label",
    "field.speed.presetCustomLabel",
    "field.speed.presetInvalidLabel",
    "voiceUi.field.speed.presetCustomLabel",
    "voiceUi.field.speed.presetInvalidLabel",
)

_CANDIDATE_LF_SHAS = MappingProxyType({pin["file"]: pin["candidate_sha256_lf"] for pin in VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS})
_KNOWN_FILES = frozenset(_CANDIDATE_LF_SHAS)
_cached_raw_bytes: bytes | None = None
_cached_compiled_by_file: dict[str, tuple[_CompiledRecord, ...]] | None = None


@dataclass(frozen=True)
class _CompiledRecord:
    """Immutable compiled OLD/NEW replacement pair for one fixture record."""

    old: str
    old_crlf: str
    new: str
    new_crlf: str
    pattern: re.Pattern[str]


def _fail(reason: str) -> ValueError:
    """Build a ValueError prefixed with VOICE_SPEED_PRESET_FAILURE_PREFIX."""
    return ValueError(f"{VOICE_SPEED_PRESET_FAILURE_PREFIX} {reason}")


def _has_owned_signal(text: str) -> bool:
    """Return True when text contains any finite signal owned by the 4-record feature."""
    return any(signal in text for signal in VOICE_SPEED_PRESET_OWNED_SIGNALS)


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


def parse_pinned_voice_speed_preset_fixture(raw: str) -> MappingProxyType[str, object]:
    """Verify raw LF UTF-8 fixture SHA before parsing and return deeply immutable data."""
    if type(raw) is not str:
        raise TypeError(f"{VOICE_SPEED_PRESET_FAILURE_PREFIX} raw fixture must be a primitive string")
    try:
        raw_bytes = raw.encode("utf-8", errors="strict")
    except UnicodeEncodeError as exc:
        raise _fail("fixture invalid UTF-8") from exc
    # Verify raw SHA-256 before JSON parsing so CRLF, BOM, or extra bytes fail closed.
    if hashlib.sha256(raw_bytes).hexdigest() != VOICE_SPEED_PRESET_FIXTURE_SHA256:
        raise _fail("fixture raw SHA-256 mismatch")
    try:
        data = json.loads(raw, object_pairs_hook=_strict_object_pairs)
    except json.JSONDecodeError as exc:
        raise _fail("invalid JSON fixture") from exc
    if (
        type(data) is not dict
        or tuple(data.keys()) != _ROOT_KEYS
        or any(type(data[k]) is not str or data[k] != v for k, v in _PINNED_SCALARS)
        or type(data["files"]) is not list
        or len(data["files"]) != len(VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS)
        or type(data["replacements"]) is not list
        or len(data["replacements"]) != VOICE_SPEED_PRESET_RECORD_COUNT
    ):
        raise _fail("fixture envelope mismatch")
    for actual, pin in zip(data["files"], VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS):
        if type(actual) is not dict or tuple(actual.keys()) != _FILE_KEYS or any(type(actual[k]) is not str or actual[k] != pin[k] for k in _FILE_KEYS):
            raise _fail("fixture file pin mismatch")
    for idx, rec in enumerate(data["replacements"]):
        if (
            type(rec) is not dict or tuple(rec.keys()) != _RECORD_KEYS
            or type(rec["count"]) is not int or rec["count"] != 1
            or type(rec["file"]) is not str or rec["file"] != _EXPECTED_RECORD_FILES[idx]
            or type(rec["new"]) is not str or type(rec["old"]) is not str
            or not rec["new"] or not rec["old"] or rec["new"] == rec["old"]
            or "\r" in rec["new"] or "\r" in rec["old"]
            or "\n" not in rec["new"] or rec["new"].endswith("\n") != rec["old"].endswith("\n")
        ):
            raise _fail("fixture replacement record mismatch")
    by_file = {fn: [data["replacements"][i] for i in order] for fn, order in VOICE_SPEED_PRESET_CANONICAL_ORDER.items()}
    return _deep_freeze({**data, "by_file": by_file})  # type: ignore[return-value]


def _compile_record(rec: MappingProxyType[str, object]) -> _CompiledRecord:
    """Compile one immutable fixture record into LF/CRLF variants and multiline regex."""
    rec_new, rec_old = rec["new"], rec["old"]
    assert type(rec_new) is str and type(rec_old) is str
    pattern = re.compile(r"(?:\r+\n?|\n)".join(re.escape(p) for p in rec_new.split("\n")))
    return _CompiledRecord(rec_old, rec_old.replace("\n", "\r\n"), rec_new, rec_new.replace("\n", "\r\n"), pattern)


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
    if hashlib.sha256(raw_bytes).hexdigest() != VOICE_SPEED_PRESET_FIXTURE_SHA256:
        raise _fail("fixture raw SHA-256 mismatch")
    try:
        raw_text = raw_bytes.decode("utf-8", errors="strict")
    except UnicodeDecodeError as exc:
        raise _fail("fixture invalid UTF-8") from exc
    parsed = parse_pinned_voice_speed_preset_fixture(raw_text)
    by_file = parsed["by_file"]
    compiled = {fn: tuple(_compile_record(r) for r in by_file[fn]) for fn in _KNOWN_FILES}  # type: ignore[index]
    _cached_raw_bytes = raw_bytes
    _cached_compiled_by_file = compiled
    return compiled


def _check_boundary_cr(source: str, start: int, end: int) -> None:
    """Reject lone CR immediately before start or unpaired CR (EOF or CR+non-LF) after end."""
    if start > 0 and source[start - 1] == "\r":
        raise _fail("lone CR before owned block")
    # Preserve valid outer CRLF (CR followed by LF), rejecting lone CR at EOF or CR + non-LF.
    if source[end : end + 1] == "\r" and source[end : end + 2] != "\r\n":
        raise _fail("bad CR after owned block")


def _find_record_matches(source: str, rec: _CompiledRecord) -> list[tuple[int, int, str]]:
    """Locate all matches of rec.new (LF or CRLF) and validate EOL/boundary CRs."""
    matches: list[tuple[int, int, str]] = []
    pos = 0
    while (hit := rec.pattern.search(source, pos)) is not None:
        start, end = hit.start(), hit.end()
        _check_boundary_cr(source, start, end)
        matched = hit.group(0)
        eol = "\n" if matched == rec.new else "\r\n" if matched == rec.new_crlf else None
        if eol is None:
            raise _fail("mixed or invalid EOL inside owned block")
        matches.append((start, end, eol))
        pos = start + 1
    return matches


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
        raise _fail("partial or duplicate owned postimages")
    eols: set[str] = set()
    for idx, (_rec, start, _end, eol) in enumerate(chosen):
        if idx > 0 and start < chosen[idx - 1][2]:
            raise _fail("out-of-order or overlapping owned postimages")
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


def verify_voice_speed_preset_physical_source(source: str, file: str) -> str:
    """Verify full candidate LF SHA-256 (CRLF_TO_LF_ONLY) for known files before inversion."""
    if type(source) is not str or type(file) is not str:
        raise TypeError(f"{VOICE_SPEED_PRESET_FAILURE_PREFIX} source and file must be primitive strings")
    if file not in _KNOWN_FILES:
        return source
    _load_compiled_fixture()
    if "\r" in source:
        stripped = source.replace("\r\n", "")
        if "\r" in stripped or "\n" in stripped:
            raise _fail("mixed or invalid EOL in physical source")
    lf_source = source.replace("\r\n", "\n")
    try:
        lf_bytes = lf_source.encode("utf-8", errors="strict")
    except UnicodeEncodeError as exc:
        raise _fail("physical source invalid UTF-8") from exc
    if hashlib.sha256(lf_bytes).hexdigest() != _CANDIDATE_LF_SHAS[file]:
        raise _fail(f"physical candidate SHA-256 mismatch for {file}")
    return source


def apply_voice_speed_preset_display_historical(source: str, file: str) -> str:
    """Revert the 4 owned voice-speed-preset-display changes in a known portal JS file back to BASE."""
    if type(source) is not str or type(file) is not str:
        raise TypeError(f"{VOICE_SPEED_PRESET_FAILURE_PREFIX} source and file must be primitive strings")
    if file not in _KNOWN_FILES or source == "":
        return source
    return _invert_known_file_source(source, _load_compiled_fixture()[file])
