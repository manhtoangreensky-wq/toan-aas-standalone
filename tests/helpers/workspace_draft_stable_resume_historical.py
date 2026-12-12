"""Finite historical compatibility adapter for STEP6-ISOLATED-DELTA/C06-STABLE-RESUME. Never loaded by the app."""
from __future__ import annotations

import hashlib as _hashlib
import json as _json
from pathlib import Path as _Path
from types import MappingProxyType as _MappingProxyType

SCHEMA_VERSION = "c06-history.v1"
SPEC_ID = "STEP6-ISOLATED-DELTA/C06-STABLE-RESUME"
BASE_SHA = "9996727e44e584452c67b3f90b5e3af7cd4a9d2e"
FILE = "static/portal/integration.js"
FAIL = "Unreviewed workspace draft stable resume"
APPLICATION_PROPOSAL_SHA256 = "d33223a1d346960c373df12b4c649647f206a64318cf368f9d66d4167aba34bd"
BASE_SOURCE_LF_SHA256 = "6407eb141e41fc0b476562474a20eb3f53189319c299084e392864aa37c9b762"
CANDIDATE_SOURCE_LF_SHA256 = "8b3a27303ef97830654b8e26d05fb136a40733fb6033316843219db8b0756e56"
FIXTURE_SHA256 = "a999e532410cd0791e289a9c4cb67a4b3c6bfbba4323a80bff4a24abb1aef5a8"

_FIXTURE_PATH = (
    _Path(__file__).resolve().parents[2]
    / "tests"
    / "fixtures"
    / "workspace-draft-stable-resume-history.json"
)
_TOP_LEVEL_PINS = {
    "schema_version": SCHEMA_VERSION,
    "spec_id": SPEC_ID,
    "base_sha": BASE_SHA,
    "file": FILE,
    "application_proposal_sha256": APPLICATION_PROPOSAL_SHA256,
    "base_source_lf_sha256": BASE_SOURCE_LF_SHA256,
    "candidate_source_lf_sha256": CANDIDATE_SOURCE_LF_SHA256,
}
_EXPECTED_TOP_KEYS = set(_TOP_LEVEL_PINS) | {"records"}
_EXPECTED_RECORD_KEYS = {"id", "file", "before", "after", "before_sha256", "after_sha256"}
_EXPECTED_RECORD_PINS = (
    (
        "C06-resume-counter",
        FILE,
        "6668d7a23b3d5d2abc5505ea81142f3d9c48e4bdb79538d6dccf5a24b7c5bc45",
        "219f61e3ac4ea66857863a5b73a07cdc1f40bc9db3f85e845ba7f2340f580f0d",
    ),
    (
        "C06-resume-branch",
        FILE,
        "b771a10821bfd6ff3835ce25c14ee8df27b01cd46af8382f6ea7d8474b070b1f",
        "435ec4865ac9c0c6993890b71b8fe12ff17a760fef080ef5048a8288bb4da8d0",
    ),
)
_RESUME_HEADERS = (
    'if (action === "workspace-draft-resume")',
    "if (action === 'workspace-draft-resume')",
)
_OWNED_GLOBAL_MARKERS = (
    "workspaceDraftResumeRequestEpoch",
    "entryWorkspaceSessionEpoch",
    "expectedWorkspaceSessionEpoch",
    "expectedErrorWorkspaceSessionEpoch",
    "invokeWorkspaceSessionEpoch",
    "isDestinationRouteAndSessionOwned",
    "isPostHydrateOwned",
    "onDestinationFormEdit",
    "destinationFormEdited",
    "snapshotDraftId",
    "snapshotItemRoute",
    "snapshotFeatureKey",
    "hydrateInvocationValid",
    "validHydrateProgress",
)
_OWNED_BRANCH_MARKERS = _OWNED_GLOBAL_MARKERS + (
    "readIdentitySnapshot",
    "sameIdentitySnapshot",
    "readContextPath",
    "readLocationPath",
    "isOriginOwned",
    "isCurrentForError",
    "entryPortalEpoch",
    "entryCanonicalEpoch",
    "expectedPortalEpoch",
    "expectedCanonicalEpoch",
    "expectedErrorPortalEpoch",
    "expectedErrorCanonicalEpoch",
    "invokePortalEpoch",
    "invokeCanonicalEpoch",
    "snapshotInput",
    "destinationRoute",
    "location_pushed",
    "listenerAttached",
    "reapplied",
    "resumeEpoch",
    "rawItem",
    "rawInput",
    "validRoute",
    "frozenCopy",
    "detail && detail.workspaceDraftId",
)


def _sha256_bytes(raw: bytes) -> str:
    return _hashlib.sha256(raw).hexdigest()


def _sha256_text(text: str) -> str:
    return _hashlib.sha256(text.encode("utf-8")).hexdigest()


def _validate_fixture_payload(data: object) -> tuple[_MappingProxyType[str, str], ...]:
    if not isinstance(data, dict):
        raise ValueError(f"{FAIL}: fixture root must be object")
    if set(data.keys()) != _EXPECTED_TOP_KEYS:
        raise ValueError(f"{FAIL}: fixture top-level keys mismatch")
    for key, expected_val in _TOP_LEVEL_PINS.items():
        if not isinstance(data.get(key), str) or data.get(key) != expected_val:
            raise ValueError(f"{FAIL}: fixture pin mismatch for {key}")

    raw_records = data.get("records")
    if not isinstance(raw_records, list) or len(raw_records) != len(_EXPECTED_RECORD_PINS):
        raise ValueError(f"{FAIL}: fixture records count mismatch")

    validated: list[_MappingProxyType[str, str]] = []
    for record, (rec_id, rec_file, before_sha, after_sha) in zip(raw_records, _EXPECTED_RECORD_PINS):
        if not isinstance(record, dict) or set(record.keys()) != _EXPECTED_RECORD_KEYS:
            raise ValueError(f"{FAIL}: fixture record keys mismatch")
        if record.get("id") != rec_id or record.get("file") != rec_file:
            raise ValueError(f"{FAIL}: fixture record identity mismatch for {rec_id}")
        if record.get("before_sha256") != before_sha or record.get("after_sha256") != after_sha:
            raise ValueError(f"{FAIL}: fixture record pin mismatch for {rec_id}")

        before = record.get("before")
        after = record.get("after")
        if not isinstance(before, str) or not isinstance(after, str) or not before or not after:
            raise ValueError(f"{FAIL}: fixture record snippets must be non-empty str for {rec_id}")
        if "\r" in before or "\r" in after or not before.endswith("\n") or not after.endswith("\n"):
            raise ValueError(f"{FAIL}: fixture record snippets must use terminal LF for {rec_id}")
        if before == after:
            raise ValueError(f"{FAIL}: fixture record before equals after for {rec_id}")
        if _sha256_text(before) != before_sha:
            raise ValueError(f"{FAIL}: fixture before checksum mismatch for {rec_id}")
        if _sha256_text(after) != after_sha:
            raise ValueError(f"{FAIL}: fixture after checksum mismatch for {rec_id}")

        validated.append(
            _MappingProxyType(
                {
                    "id": rec_id,
                    "file": rec_file,
                    "before": before,
                    "after": after,
                    "before_sha256": before_sha,
                    "after_sha256": after_sha,
                }
            )
        )
    return tuple(validated)


def _parse_fixture_bytes(raw: bytes) -> tuple[_MappingProxyType[str, str], ...]:
    if not isinstance(raw, bytes):
        raise TypeError(f"{FAIL}: fixture raw payload must be bytes")
    if _sha256_bytes(raw) != FIXTURE_SHA256:
        raise ValueError(f"{FAIL}: fixture sha256 mismatch")
    try:
        payload = _json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, _json.JSONDecodeError) as exc:
        raise ValueError(f"{FAIL}: invalid fixture JSON") from exc
    return _validate_fixture_payload(payload)


def _load_fixture(path: _Path = _FIXTURE_PATH) -> tuple[_MappingProxyType[str, str], ...]:
    if not path.is_file():
        raise FileNotFoundError(f"{FAIL}: missing fixture {path}")
    return _parse_fixture_bytes(path.read_bytes())


RECORDS = _load_fixture()
_COUNTER_SPEC = (
    RECORDS[0]["id"],
    RECORDS[0]["before"],
    RECORDS[0]["after"],
    RECORDS[0]["before"].replace("\n", "\r\n"),
    RECORDS[0]["after"].replace("\n", "\r\n"),
)
_BRANCH_SPEC = (
    RECORDS[1]["id"],
    RECORDS[1]["before"],
    RECORDS[1]["after"],
    RECORDS[1]["before"].replace("\n", "\r\n"),
    RECORDS[1]["after"].replace("\n", "\r\n"),
)

__all__ = [
    "SCHEMA_VERSION",
    "SPEC_ID",
    "BASE_SHA",
    "FILE",
    "FAIL",
    "APPLICATION_PROPOSAL_SHA256",
    "BASE_SOURCE_LF_SHA256",
    "CANDIDATE_SOURCE_LF_SHA256",
    "FIXTURE_SHA256",
    "RECORDS",
    "apply_workspace_draft_stable_resume_historical",
]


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


def _find_record_postimage(
    source: str,
    spec: tuple[str, str, str, str, str],
) -> tuple[int, int, str, bool] | None:
    rec_id, before_lf, after_lf, before_crlf, after_crlf = spec
    lf_hits = _find_all(source, after_lf)
    crlf_hits = _find_all(source, after_crlf)
    total = len(lf_hits) + len(crlf_hits)
    if total > 1:
        raise ValueError(f"{FAIL}: duplicate {rec_id} owned postimage")
    if total == 0:
        return None
    if lf_hits:
        idx = lf_hits[0]
        return (idx, idx + len(after_lf), before_lf, False)
    idx = crlf_hits[0]
    return (idx, idx + len(after_crlf), before_crlf, True)


def _find_resume_branch_end(text: str, idx: int, header_len: int) -> int:
    end = len(text)
    next_action = text.find("if (action ===", idx + header_len)
    if next_action != -1:
        end = next_action
    for close_tok in ("\n      }", "\r\n      }"):
        close_idx = text.find(close_tok, idx + header_len)
        if close_idx != -1 and close_idx + len(close_tok) < end:
            end = close_idx + len(close_tok)
    return end


def _has_owned_signal(text: str) -> bool:
    for marker in _OWNED_GLOBAL_MARKERS:
        if marker in text:
            return True
    for header in _RESUME_HEADERS:
        for idx in _find_all(text, header):
            end = _find_resume_branch_end(text, idx, len(header))
            branch = text[idx:end]
            for marker in _OWNED_BRANCH_MARKERS:
                if marker in branch:
                    return True
    return False


def apply_workspace_draft_stable_resume_historical(source: str, file: str) -> str:
    """Project finite C06 workspace-draft stable-resume delta in integration.js back to 9996727e or fail closed."""
    if not isinstance(source, str):
        raise TypeError(f"{FAIL}: source must be str")
    if not isinstance(file, str):
        raise TypeError(f"{FAIL}: file must be str")
    if file != FILE or not source:
        return source

    counter_match = _find_record_postimage(source, _COUNTER_SPEC)
    branch_match = _find_record_postimage(source, _BRANCH_SPEC)

    if counter_match is None and branch_match is None:
        if _has_owned_signal(source):
            raise ValueError(f"{FAIL}: unreviewed workspace draft stable resume mutation")
        return source

    if counter_match is None or branch_match is None:
        raise ValueError(f"{FAIL}: incomplete owned postimage")

    c_start, c_end, c_before, c_crlf = counter_match
    b_start, b_end, b_before, b_crlf = branch_match
    if c_crlf != b_crlf:
        raise ValueError(f"{FAIL}: inconsistent EOL across owned records")
    if c_end > b_start:
        raise ValueError(f"{FAIL}: out-of-order or overlapping owned records")

    reverted = (
        source[:c_start]
        + c_before
        + source[c_end:b_start]
        + b_before
        + source[b_end:]
    )
    if _has_owned_signal(reverted):
        raise ValueError(f"{FAIL}: extra owned workspace draft stable resume signal")
    return reverted
