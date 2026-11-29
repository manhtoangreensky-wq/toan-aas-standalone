"""Finite test-only input, never an application dependency."""
import hashlib
import json
from pathlib import Path
from tests.helpers.auth_mfa_feedback_historical import auth_mfa_feedback_historical_source

_raw = (Path(__file__).parents[1] / "fixtures/auth-register-feedback-history.json").read_text(encoding="utf-8").replace("\r\n", "\n")
assert hashlib.sha256(_raw.encode()).hexdigest() == "7846dc8c8c52b34269e981fb85a859e784a8d10631d72731ebf1f41d79481fa5"
_fixture = json.loads(_raw)
assert _fixture["base_sha"] == "7fc8e31a686d007b607f2e6ffce28c0a024872c3"
assert _fixture["file"] == "static/portal/portal-auth.js"
assert len(_fixture["records"]) == 5
assert len(_fixture["markers"]) == 5
for _row in _fixture["records"]:
    for _part in ("before", "after"):
        assert hashlib.sha256(_row[_part].encode()).hexdigest() == _row[_part + "_sha256"]


def auth_register_feedback_historical_source(source: str, file: str) -> str:
    failure = "Unreviewed auth register feedback history"
    assert isinstance(source, str), failure
    source = auth_mfa_feedback_historical_source(source, file)
    if file != _fixture["file"]:
        return source
    normalized = source.replace("\r\n", "\n")
    if not any(row["after"] in normalized for row in _fixture["records"]) and not any(
        marker in normalized for marker in _fixture["markers"]
    ):
        return source
    for row in reversed(_fixture["records"]):
        versions = list(dict.fromkeys((row["after"], row["after"].replace("\n", "\r\n"))))
        assert sum(source.count(value) for value in versions) == 1, failure
        after = next(value for value in versions if value in source)
        before = row["before"].replace("\n", "\r\n" if "\r\n" in after else "\n")
        source = source.replace(after, before, 1)
    return source
