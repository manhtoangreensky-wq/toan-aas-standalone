"""Finite historical compatibility adapter for STEP6-ISOLATED-DELTA/C04-DUPLICATE-DESTINATION-FEEDBACK. Never loaded by the app."""
from __future__ import annotations

import hashlib as _hashlib
import json as _json
from pathlib import Path as _Path
from types import MappingProxyType as _MappingProxyType

SCHEMA_VERSION = "c04-duplicate-destination-history.v1"
SPEC_ID = "STEP6-ISOLATED-DELTA/C04-DUPLICATE-DESTINATION-FEEDBACK"
BASE_SHA = "677f9334055c6166f9a6f056b7be103ff06bb0ee"
APPLICATION_PROPOSAL_SHA256 = "219417157ffc7a97ce0553a6c6d63ed1a9d88d08dfa12400d35d7471779f99c2"
FIXTURE_FILE = "tests/fixtures/voice-vault-duplicate-destination-history.json"
FIXTURE_SHA256 = "966202288aa3898dd06286aa138d4357cd28a17bfad0d91287e614516e229e3b"
FILE = "static/portal/integration.js"
FAIL = "Unreviewed C04 voice vault duplicate destination"

_ROOT = _Path(__file__).resolve().parents[2]
_FIXTURE_PATH = _ROOT / FIXTURE_FILE
_TOP_KEYS = frozenset({"schema_version", "spec_id", "base_sha", "application_proposal_sha256", "files", "records"})
_FILE_KEYS = frozenset({"file", "base_source_lf_sha256", "candidate_source_lf_sha256", "record_ids"})
_RECORD_KEYS = frozenset({"id", "file", "before", "after", "before_sha256", "after_sha256"})

_EXPECTED_FILE_SPECS = (
    (
        FILE,
        "756dca6bc2f2c0cbe9552320024c490c7d7b3d5f81a8867f5b252e1a0e0b47fd",
        "73aafafde56d8df0ef137b85dcceda454ec4fc90188ba61c832435b4a181ec49",
        (
            "C04-duplicate-helper",
            "C04-duplicate-snapshot",
            "C04-duplicate-callsite",
        ),
    ),
)

_EXPECTED_RECORD_SPECS = (
    (
        "C04-duplicate-helper",
        FILE,
        "0e39353383a8bea2e9370b4481433ed7b5a3419ebf1010bc6d4758ce46c0f41f",
        "49746ea7d167bcb175641715c17486a725ace83111246c547df48c48287c892d",
    ),
    (
        "C04-duplicate-snapshot",
        FILE,
        "8b36b13b022e1b163160515c32bfae5e81c48d43d33271742305938c21f57138",
        "5e059c9cbd122c00ddacfb43694f121bb32c3003a91fccff0b5b8ef79da1148d",
    ),
    (
        "C04-duplicate-callsite",
        FILE,
        "92b525913a542bc330e915bf8ceb2c61776abbfc907e93dfa8323fa3fe34a3a3",
        "0724b3857d4e26f8455933946b608fe27bb1d382ac30f538172ccbd0c0f5c967",
    ),
)

_OWNED_SIGNALS = {
    FILE: (
        "showDuplicatedVoiceVault",
        "duplicateSessionEpoch",
        'toast(voiceStudioActionFeedbackText("voice-vault-duplicate", message || "Đã nhân bản Voice Vault riêng tư."));',
    ),
}

__all__ = [
    "SCHEMA_VERSION",
    "SPEC_ID",
    "BASE_SHA",
    "APPLICATION_PROPOSAL_SHA256",
    "FIXTURE_FILE",
    "FIXTURE_SHA256",
    "FILE",
    "FAIL",
    "FILE_PINS",
    "RECORDS",
    "apply_voice_vault_duplicate_destination_historical",
]

def _sha256_text(text: str) -> str:
    return _hashlib.sha256(text.encode("utf-8")).hexdigest()

def _validate_fixture_payload(payload: object) -> tuple[_MappingProxyType, tuple[_MappingProxyType, ...]]:
    if not isinstance(payload, dict) or frozenset(payload.keys()) != _TOP_KEYS:
        raise ValueError(f"{FAIL}: invalid fixture envelope")
    if payload["schema_version"] != SCHEMA_VERSION or payload["spec_id"] != SPEC_ID:
        raise ValueError(f"{FAIL}: schema or spec mismatch")
    if payload["base_sha"] != BASE_SHA or payload["application_proposal_sha256"] != APPLICATION_PROPOSAL_SHA256:
        raise ValueError(f"{FAIL}: base or proposal sha mismatch")
    files = payload["files"]
    if not isinstance(files, list) or len(files) != len(_EXPECTED_FILE_SPECS):
        raise ValueError(f"{FAIL}: files pin count mismatch")
    file_pins: dict[str, _MappingProxyType] = {}
    for entry, (exp_file, exp_base, exp_cand, exp_ids) in zip(files, _EXPECTED_FILE_SPECS):
        if not isinstance(entry, dict) or frozenset(entry.keys()) != _FILE_KEYS:
            raise ValueError(f"{FAIL}: invalid file pin keys")
        if entry["file"] != exp_file:
            raise ValueError(f"{FAIL}: file pin path mismatch")
        if entry["base_source_lf_sha256"] != exp_base or entry["candidate_source_lf_sha256"] != exp_cand:
            raise ValueError(f"{FAIL}: file pin sha mismatch")
        rec_ids = entry["record_ids"]
        if not isinstance(rec_ids, list) or not all(isinstance(r, str) for r in rec_ids) or tuple(rec_ids) != exp_ids:
            raise ValueError(f"{FAIL}: file pin record_ids mismatch")
        file_pins[exp_file] = _MappingProxyType(
            {
                "file": exp_file,
                "base_source_lf_sha256": exp_base,
                "candidate_source_lf_sha256": exp_cand,
                "record_ids": exp_ids,
            }
        )
    records = payload["records"]
    if not isinstance(records, list) or len(records) != len(_EXPECTED_RECORD_SPECS):
        raise ValueError(f"{FAIL}: record count mismatch")
    frozen: list[_MappingProxyType] = []
    for rec, (exp_id, exp_file, exp_before_sha, exp_after_sha) in zip(records, _EXPECTED_RECORD_SPECS):
        if not isinstance(rec, dict) or frozenset(rec.keys()) != _RECORD_KEYS:
            raise ValueError(f"{FAIL}: invalid record keys")
        if rec["id"] != exp_id or rec["file"] != exp_file:
            raise ValueError(f"{FAIL}: record order or file mismatch")
        before = rec["before"]
        after = rec["after"]
        if not isinstance(before, str) or not isinstance(after, str) or not before or not after or before == after:
            raise ValueError(f"{FAIL}: invalid record text")
        if "\r" in before or "\r" in after:
            raise ValueError(f"{FAIL}: record blocks must use LF")
        if rec["before_sha256"] != exp_before_sha or _sha256_text(before) != exp_before_sha:
            raise ValueError(f"{FAIL}: record before checksum mismatch")
        if rec["after_sha256"] != exp_after_sha or _sha256_text(after) != exp_after_sha:
            raise ValueError(f"{FAIL}: record after checksum mismatch")
        frozen.append(_MappingProxyType(dict(rec)))
    return _MappingProxyType(file_pins), tuple(frozen)

def _parse_fixture_bytes(raw: bytes) -> tuple[_MappingProxyType, tuple[_MappingProxyType, ...]]:
    if not isinstance(raw, (bytes, bytearray)):
        raise ValueError(f"{FAIL}: fixture bytes required")
    if _hashlib.sha256(raw).hexdigest() != FIXTURE_SHA256:
        raise ValueError(f"{FAIL}: fixture sha256 mismatch")
    try:
        payload = _json.loads(bytes(raw).decode("utf-8"))
    except (UnicodeDecodeError, _json.JSONDecodeError) as exc:
        raise ValueError(f"{FAIL}: invalid fixture json") from exc
    return _validate_fixture_payload(payload)

def _load_fixture(path: _Path = _FIXTURE_PATH) -> tuple[_MappingProxyType, tuple[_MappingProxyType, ...]]:
    if not path.is_file():
        raise FileNotFoundError(f"{FAIL}: missing fixture {path}")
    return _parse_fixture_bytes(path.read_bytes())

def _build_records_by_file(records: tuple[_MappingProxyType, ...]) -> dict[str, tuple[dict[str, str], ...]]:
    grouped: dict[str, list[dict[str, str]]] = {FILE: []}
    for rec in records:
        grouped[rec["file"]].append(
            {
                "id": rec["id"],
                "before": rec["before"],
                "after": rec["after"],
                "before_crlf": rec["before"].replace("\n", "\r\n"),
                "after_crlf": rec["after"].replace("\n", "\r\n"),
            }
        )
    return {path: tuple(items) for path, items in grouped.items()}

def _find_all(text: str, sub: str) -> list[int]:
    hits: list[int] = []
    pos = 0
    while True:
        idx = text.find(sub, pos)
        if idx == -1:
            break
        hits.append(idx)
        pos = idx + 1
    return hits

def _has_owned_signal(file: str, text: str) -> bool:
    return any(sig in text for sig in _OWNED_SIGNALS[file])

FILE_PINS, RECORDS = _load_fixture()
_RECORDS_BY_FILE = _build_records_by_file(RECORDS)

def apply_voice_vault_duplicate_destination_historical(source: str, file: str) -> str:
    """Invert finite STEP6-ISOLATED-DELTA/C04-DUPLICATE-DESTINATION-FEEDBACK changes back to 677f9334 or fail closed."""
    if not isinstance(source, str):
        raise TypeError(f"{FAIL}: source must be str")
    if not isinstance(file, str):
        raise TypeError(f"{FAIL}: file must be str")
    if file not in FILE_PINS or not source:
        return source
    records = _RECORDS_BY_FILE[file]
    matches: list[tuple[int, int, str]] = []
    eols: set[str] = set()
    for rec in records:
        after_lf = rec["after"]
        after_crlf = rec["after_crlf"]
        lf_hits = _find_all(source, after_lf)
        crlf_hits = _find_all(source, after_crlf)
        if len(lf_hits) + len(crlf_hits) > 1:
            raise ValueError(f"{FAIL}: duplicate owned postimage for {rec['id']}")
        if lf_hits:
            pos = lf_hits[0]
            matches.append((pos, pos + len(after_lf), rec["before"]))
            eols.add("lf")
        elif crlf_hits:
            pos = crlf_hits[0]
            matches.append((pos, pos + len(after_crlf), rec["before_crlf"]))
            eols.add("crlf")
    if not matches:
        if _has_owned_signal(file, source):
            raise ValueError(f"{FAIL}: unreviewed C04 mutation in {file}")
        return source
    if len(matches) != len(records):
        raise ValueError(f"{FAIL}: partial C04 postimage in {file}")
    if len(eols) > 1:
        raise ValueError(f"{FAIL}: mixed EOL across owned spans in {file}")
    for prev, cur in zip(matches, matches[1:]):
        if prev[1] > cur[0]:
            raise ValueError(f"{FAIL}: out-of-order or overlapping owned records in {file}")
    parts: list[str] = []
    cursor = 0
    for start, end, replacement in matches:
        parts.append(source[cursor:start])
        parts.append(replacement)
        cursor = end
    parts.append(source[cursor:])
    reverted = "".join(parts)
    if _has_owned_signal(file, reverted):
        raise ValueError(f"{FAIL}: residual owned C04 signal in {file}")
    return reverted
