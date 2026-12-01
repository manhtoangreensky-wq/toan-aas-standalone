"""Finite input for old readers only, never application code."""
import hashlib
import json
from pathlib import Path

from tests.helpers.workspace_draft_native_alias_historical import (
    workspace_draft_native_alias_historical_source,
)

_ERROR = "Unreviewed workspace draft feedback history"
_TARGET_FILE = "static/portal/integration.js"
_BASE_SHA = "a1f62392024f1d567c80e2e82efd778c2d27ccb8"
_CANDIDATE_SHA = "a98cd6a03a6e642861caeeff13d1ab3b1dc5f4b2"
_FIXTURE_SHA256 = "9d7c32e6853c482fe20ed93b1ec5ebf76cc69261de6445837390cbbb879a9747"
_SIGNAL = "draftRequestSnapshot"

_raw = (
    (Path(__file__).parents[1] / "fixtures" / "workspace-draft-feedback-history.json")
    .read_bytes()
    .decode("utf-8")
    .replace("\r\n", "\n")
)
assert hashlib.sha256(_raw.encode("utf-8")).hexdigest() == _FIXTURE_SHA256, _ERROR
_fixture = json.loads(_raw)
assert _fixture["base_sha"] == _BASE_SHA, _ERROR
assert _fixture["candidate_sha"] == _CANDIDATE_SHA, _ERROR
assert isinstance(_fixture["records"], list) and len(_fixture["records"]) == 3, _ERROR

_RECORDS = []
for _row in _fixture["records"]:
    assert _row["path"] == _TARGET_FILE, _ERROR
    _before, _after = _row["before"], _row["after"]
    assert isinstance(_before, str) and isinstance(_after, str) and _before and _after and _before != _after, _ERROR
    assert _SIGNAL in _after and _SIGNAL not in _before, _ERROR
    _RECORDS.append((_after, _after.replace("\n", "\r\n"), _before))


def workspace_draft_feedback_historical_source(source: str, file: str) -> str:
    """Reverse the 3 reviewed workspace-draft feedback caller blocks in static/portal/integration.js."""
    assert isinstance(source, str), _ERROR
    if file != _TARGET_FILE:
        return source
    source = workspace_draft_native_alias_historical_source(source, file)
    normalized = source.replace("\r\n", "\n")
    if not any(after_lf in normalized for after_lf, _, _ in _RECORDS) and _SIGNAL not in normalized:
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
    return result
