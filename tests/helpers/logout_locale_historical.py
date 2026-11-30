"""Finite input for old readers only, never application code."""
import hashlib
import json
from pathlib import Path

from tests.helpers.workspace_draft_feedback_historical import workspace_draft_feedback_historical_source

_raw = (Path(__file__).parents[1] / "fixtures" / "logout-locale-history.json").read_text(encoding="utf-8").replace("\r\n", "\n")
assert hashlib.sha256(_raw.encode()).hexdigest() == "c919d97db108ca4190d9db3acdce615ba859583300340023249e55c1472a6c2d"
_fixture = json.loads(_raw)
assert _fixture["base_sha"] == "65a58a9292ffed64729e3005c480aa2a991f6397"
assert len(_fixture["records"]) == 2
for _row in _fixture["records"]:
    assert _row["file"] == "static/portal/integration.js"
    for _part in ("before", "after"):
        assert hashlib.sha256(_row[_part].encode()).hexdigest() == _row[f"{_part}_sha256"]


def logout_locale_historical_source(source: str, file: str) -> str:
    assert isinstance(source, str), "Unreviewed logout locale history"
    if file != "static/portal/integration.js":
        return source
    source = workspace_draft_feedback_historical_source(source, file)
    normalized = source.replace("\r\n", "\n")
    if not any(row["after"] in normalized for row in _fixture["records"]) and "logoutLocale" not in normalized:
        return source
    ending = "\r\n" if "\r\n" in source else "\n"
    for row in reversed(_fixture["records"]):
        after, before = (row[part].replace("\n", ending) for part in ("after", "before"))
        assert source.count(after) == 1, "Unreviewed logout locale history"
        source = source.replace(after, before, 1)
    return source
