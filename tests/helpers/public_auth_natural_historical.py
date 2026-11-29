"""Finite old-reader input, never an application dependency."""
import hashlib
import json
from pathlib import Path
from tests.helpers.auth_login_error_historical import auth_login_error_historical_source

_raw = (Path(__file__).parents[1] / "fixtures/public-auth-natural-history.json").read_text(encoding="utf-8").replace("\r\n", "\n")
assert hashlib.sha256(_raw.encode()).hexdigest() == "9726482724e3c2a48c5439f3d29b0af2ab588f6d9c59af14fa4760d53bd683fe"
_fixture = json.loads(_raw)
assert _fixture["base_sha"] == "ce312020d8bd90b69a215b9d060bbef2297b95bd"
assert _fixture["file"] == "static/portal/portal-auth.js"
assert len(_fixture["records"]) == 2
assert len(_fixture["markers"]) == 49
for _row in _fixture["records"]:
    for _part in ("before", "after"):
        assert hashlib.sha256(_row[_part].encode()).hexdigest() == _row[_part + "_sha256"]


def public_auth_natural_historical_source(source: str, file: str) -> str:
    failure = "Unreviewed public auth natural history"
    assert isinstance(source, str), failure
    source = auth_login_error_historical_source(source, file)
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
