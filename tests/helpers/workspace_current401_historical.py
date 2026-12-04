"""Finite input for old readers only, never application code."""
import hashlib
import json
from pathlib import Path

from tests.helpers.voice_studio_cue_integration_historical import (
    voice_studio_cue_integration_historical_source,
)

_ERROR = "Unreviewed workspace current401 history"
_SPEC_ID = "AUTH-WORKSPACE-STALE-SESSION-01"
_TARGET_FILE = "static/portal/integration.js"
_BASE_SHA = "d987a9f8817bdf77991a1fa06f10d710b433ae4f"
_SOURCE_AFTER_SHA256 = "534f18e483bb57402ad6e528ca17d9be23eededbe42c60fddb11ed6f5b2593bd"
_FIXTURE_SHA256 = "af4d492e1851952ae8c54a16324adb5eb5a835e125282dc19c84b8330951cf92"
_RECORD_SIGNALS = (
    (
        'const expectedCsrfToken = String(expectedSession.csrfToken || "");',
        'const expectedEmail = String(expectedSession.email || "");',
    ),
    (
        "const sessionMatches = () => {",
        "if (!workspaceDraftRequestIsCurrent(requestEpoch, sessionEpoch, expectedPath) || !sessionMatches()) return [];",
    ),
)
_ALL_SIGNALS = tuple(sig for group in _RECORD_SIGNALS for sig in group)

_raw = (
    (Path(__file__).resolve().parents[1] / "fixtures" / "workspace-current401-history.json")
    .read_bytes()
    .decode("utf-8")
    .replace("\r\n", "\n")
)
assert hashlib.sha256(_raw.encode("utf-8")).hexdigest() == _FIXTURE_SHA256, _ERROR
_fixture = json.loads(_raw)
assert isinstance(_fixture, dict), _ERROR
assert _fixture.get("spec_id") == _SPEC_ID, _ERROR
assert _fixture.get("base_sha") == _BASE_SHA, _ERROR
assert _fixture.get("source_after_sha256") == _SOURCE_AFTER_SHA256, _ERROR
_raw_records = _fixture.get("records")
assert isinstance(_raw_records, list) and len(_raw_records) == 2, _ERROR

_RECORDS = []
for _idx, _row in enumerate(_raw_records):
    assert isinstance(_row, dict), _ERROR
    assert _row.get("path") == _TARGET_FILE, _ERROR
    _before, _after = _row.get("before"), _row.get("after")
    assert (
        isinstance(_before, str)
        and isinstance(_after, str)
        and _before
        and _after
        and _before != _after
    ), _ERROR
    assert all(_sig in _after and _sig not in _before for _sig in _RECORD_SIGNALS[_idx]), _ERROR
    _RECORDS.append((_after, _after.replace("\n", "\r\n"), _before))


def workspace_current401_historical_source(source: str, file: str) -> str:
    """Reverse the 2 reviewed current401 blocks in static/portal/integration.js."""
    assert isinstance(source, str), _ERROR
    if file != _TARGET_FILE:
        return source
    source = voice_studio_cue_integration_historical_source(source, file)
    normalized = source.replace("\r\n", "\n")
    if (
        not any(after_lf in normalized for after_lf, _, _ in _RECORDS)
        and not any(sig in normalized for sig in _ALL_SIGNALS)
    ):
        return source
    replacements = []
    for after_lf, after_crlf, before_lf in _RECORDS:
        lf_count = source.count(after_lf)
        crlf_count = source.count(after_crlf)
        assert lf_count + crlf_count == 1 and normalized.count(after_lf) == 1, _ERROR
        if crlf_count == 1:
            replacements.append((after_crlf, before_lf.replace("\n", "\r\n")))
        else:
            replacements.append((after_lf, before_lf))
    result = source
    for after_exact, before_exact in reversed(replacements):
        assert result.count(after_exact) == 1, _ERROR
        result = result.replace(after_exact, before_exact, 1)
    result_normalized = result.replace("\r\n", "\n")
    assert not any(after_lf in result_normalized for after_lf, _, _ in _RECORDS), _ERROR
    assert not any(sig in result_normalized for sig in _ALL_SIGNALS), _ERROR
    return result
