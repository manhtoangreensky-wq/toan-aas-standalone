"""Finite input for old readers only, never application code."""
import hashlib
import json
from pathlib import Path

from tests.helpers.workspace_current401_historical import workspace_current401_historical_source

_ERROR = "Unreviewed workspace draft native alias history"
_TARGET_FILE = "static/portal/integration.js"
_BASE_SHA = "0855b7ca7840a4420fd437397a00bba804092ff8"
_CANDIDATE_SHA = "3ac2577817401fa4a330437d226b4407768e18d8"
_FIXTURE_SHA256 = "7f92d2d645091936d243a46a4f35ea5c8e5e51fc8c3549a2efc95f0ebdb1371f"
_RECORD_SIGNALS = (
    (
        "const aliasKey = !direct",
        "!direct && Object.prototype.hasOwnProperty.call(FEATURE_BY_PATH, normalized)",
        "aliasKey ? catalog.find",
    ),
    (
        'const restoreRoute = item.route === "/voice/create" && feature.key === "voice_tts"',
        "restoreWorkspaceDraft(restoreRoute, item.input, item.id)",
    ),
)
_ALL_SIGNALS = tuple(sig for group in _RECORD_SIGNALS for sig in group)

_raw = (
    (Path(__file__).parents[1] / "fixtures" / "workspace-draft-native-alias-history.json")
    .read_bytes()
    .decode("utf-8")
    .replace("\r\n", "\n")
)
assert hashlib.sha256(_raw.encode("utf-8")).hexdigest() == _FIXTURE_SHA256, _ERROR
_fixture = json.loads(_raw)
assert _fixture["base_sha"] == _BASE_SHA, _ERROR
assert _fixture["candidate_sha"] == _CANDIDATE_SHA, _ERROR
assert isinstance(_fixture["records"], list) and len(_fixture["records"]) == 2, _ERROR

_RECORDS = []
for _idx, _row in enumerate(_fixture["records"]):
    assert _row["path"] == _TARGET_FILE, _ERROR
    _before, _after = _row["before"], _row["after"]
    assert isinstance(_before, str) and isinstance(_after, str) and _before and _after and _before != _after, _ERROR
    assert all(_sig in _after and _sig not in _before for _sig in _RECORD_SIGNALS[_idx]), _ERROR
    _RECORDS.append((_after, _after.replace("\n", "\r\n"), _before))


def workspace_draft_native_alias_historical_source(source: str, file: str) -> str:
    """Reverse the 2 reviewed workspace-draft native alias blocks in static/portal/integration.js."""
    assert isinstance(source, str), _ERROR
    if file != _TARGET_FILE:
        return source
    source = workspace_current401_historical_source(source, file)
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
    return result
