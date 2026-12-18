from __future__ import annotations

from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
import re
from types import MappingProxyType

from .landing_customer_natural_historical import apply_landing_customer_natural_historical
from .public_auth_placeholder_historical import public_auth_placeholder_historical_source
from .recovery_natural_historical import recovery_natural_historical_source

STEP6_CLOSURE_FAILURE_PREFIX = "FAIL:"
STEP6_CLOSURE_SCHEMA = "step6-closure-history.v1"
STEP6_CLOSURE_SPEC_ID = "STEP6-CLOSURE-BATCH1"
STEP6_CLOSURE_BASE_SHA = "e03b99899ad895900444c907151c996910c1aca2"
STEP6_CLOSURE_FIXTURE_SHA256 = "a8a3ae67b486e8a48b74f82573c95232e7b38dc5b88488452803606b8e6b1949"
STEP6_CLOSURE_OWNED_SIGNALS = (
    "voiceStudioCueSheetActionEpoch",
    "voiceScriptCueBusyDepth",
    "beginWorkspaceDraftWriteOwnership",
    "workspaceDraftWriteIsCurrent",
    "workspaceDraftWriteEpoch",
    "workspaceScroller",
    "/* STEP6-CLOSURE-20261215:",
    "musicStateKey",
)

_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "step6-closure-history.json"
_KNOWN_FILES = frozenset(("static/portal/integration.js", "static/portal/portal-theme.css", "static/portal/portal-motion.js", "static/portal/portal.js"))
_cached_raw_bytes: bytes | None = None
_cached_by_file: dict[str, tuple[_CompiledRecord, ...]] | None = None


@dataclass(frozen=True)
class _CompiledRecord:
    old: str
    old_crlf: str
    new: str
    new_crlf: str
    has_new_nl: bool
    pattern: re.Pattern[str] | None


def _fail(reason: str) -> ValueError:
    return ValueError(f"{STEP6_CLOSURE_FAILURE_PREFIX} {reason}")


def _has_owned_signal(text: str) -> bool:
    return any(signal in text for signal in STEP6_CLOSURE_OWNED_SIGNALS)


def _load_compiled() -> dict[str, tuple[_CompiledRecord, ...]]:
    global _cached_raw_bytes, _cached_by_file
    try:
        raw_bytes = _FIXTURE_PATH.read_bytes()
    except OSError as exc:
        raise _fail("cannot read step6 closure fixture") from exc
    if _cached_raw_bytes is not None and _cached_raw_bytes == raw_bytes and _cached_by_file is not None:
        return _cached_by_file
    if hashlib.sha256(raw_bytes).hexdigest() != STEP6_CLOSURE_FIXTURE_SHA256:
        raise _fail("step6 closure fixture SHA-256 mismatch")
    data = json.loads(raw_bytes.decode("utf-8", errors="strict"))
    if (
        type(data) is not dict
        or data.get("schema") != STEP6_CLOSURE_SCHEMA
        or data.get("spec_id") != STEP6_CLOSURE_SPEC_ID
        or data.get("base_sha") != STEP6_CLOSURE_BASE_SHA
    ):
        raise _fail("step6 closure fixture envelope mismatch")
    grouped: dict[str, list[_CompiledRecord]] = {fn: [] for fn in _KNOWN_FILES}
    for rec in data.get("records", ()):
        fn = rec["file"]
        old, new = rec["before"], rec["after"]
        has_nl = "\n" in new
        pat = re.compile(r"(?:\r+\n?|\n)".join(re.escape(p) for p in new.split("\n"))) if has_nl else None
        grouped[fn].append(_CompiledRecord(old, old.replace("\n", "\r\n"), new, new.replace("\n", "\r\n"), has_nl, pat))
    compiled = {fn: tuple(recs) for fn, recs in grouped.items()}
    _cached_raw_bytes = raw_bytes
    _cached_by_file = compiled
    return compiled


def _check_boundary_cr(source: str, start: int, end: int) -> None:
    if start > 0 and source[start - 1] == "\r":
        raise _fail("lone CR before owned block")
    if source[end : end + 1] == "\r" and source[end : end + 2] != "\r\n":
        raise _fail("bad CR after owned block")


def _find_matches(source: str, rec: _CompiledRecord) -> list[tuple[int, int, str | None]]:
    hits: list[tuple[int, int, str | None]] = []
    if not rec.has_new_nl:
        idx = 0
        while (pos := source.find(rec.new, idx)) != -1:
            end = pos + len(rec.new)
            _check_boundary_cr(source, pos, end)
            hits.append((pos, end, None))
            idx = pos + 1
        return hits
    assert rec.pattern is not None
    pos = 0
    while (m := rec.pattern.search(source, pos)) is not None:
        start, end = m.start(), m.end()
        _check_boundary_cr(source, start, end)
        matched = m.group(0)
        eol = "\n" if matched == rec.new else "\r\n" if matched == rec.new_crlf else None
        if eol is None:
            raise _fail("mixed or invalid EOL inside owned block")
        hits.append((start, end, eol))
        pos = start + 1
    return hits


def apply_step6_closure_historical(source: str, file: str) -> str:
    """Revert approved STEP6-CLOSURE-BATCH1 changes back to BASE."""
    if type(source) is not str or type(file) is not str:
        raise TypeError(f"{STEP6_CLOSURE_FAILURE_PREFIX} source and file must be primitive strings")
    source = public_auth_placeholder_historical_source(source, file)
    source = recovery_natural_historical_source(source, file)
    source = apply_landing_customer_natural_historical(source, file)
    if file not in _KNOWN_FILES or source == "":
        return source
    records = _load_compiled()[file]
    record_hits = [_find_matches(source, rec) for rec in records]
    total_hits = sum(len(hits) for hits in record_hits)
    chosen = [(rec, *hits[0]) for rec, hits in zip(records, record_hits) if len(hits) == 1]
    if total_hits == 0:
        if _has_owned_signal(source):
            raise _fail("residual owned signal without complete postimages")
        return source
    if len(chosen) != len(records) or total_hits != len(records):
        raise _fail("partial or duplicate owned postimages")
    eols = {eol for _, _, _, eol in chosen if eol is not None}
    if len(eols) != 1:
        raise _fail("mixed EOL across owned multiline records")
    for idx, (_rec, start, _end, _eol) in enumerate(chosen):
        if idx > 0 and start < chosen[idx - 1][2]:
            raise _fail("out-of-order or overlapping owned postimages")
    chosen_eol = next(iter(eols))
    out = source
    for rec, start, end, _eol in reversed(chosen):
        out = out[:start] + (rec.old_crlf if chosen_eol == "\r\n" else rec.old) + out[end:]
    if _has_owned_signal(out):
        raise _fail("residual owned signal after inversion")
    return out
