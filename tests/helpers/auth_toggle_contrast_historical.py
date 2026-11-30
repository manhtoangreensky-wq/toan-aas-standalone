"""One approved CSS inverse for old tests only; never application code."""
import hashlib
import json
from pathlib import Path

FAIL = "Unreviewed auth toggle contrast history"
RAW = (Path(__file__).parents[1] / "fixtures/auth-toggle-contrast-history.json").read_bytes().replace(b"\r\n", b"\n")
assert hashlib.sha256(RAW).hexdigest() == "9fdc2800e70bbbb4038ee4a1234f7897a062463d3664f7023bfae96daa365ea5", FAIL
FIXTURE = json.loads(RAW)
assert FIXTURE["base_sha"] == "04ff62e27584239eb1e9d527f36f9bf825607f7e"
assert FIXTURE["file"] == "static/portal/portal-theme.css"


def auth_toggle_contrast_historical_source(source: str, file: str) -> str:
    assert isinstance(source, str), FAIL
    if file != FIXTURE["file"] or FIXTURE["marker"] not in source:
        return source
    versions = [FIXTURE["after"], FIXTURE["after"].replace("\n", "\r\n")]
    assert sum(source.count(version) for version in versions) == 1, FAIL
    assert source.count(FIXTURE["marker"]) == 1, FAIL + " marker"
    after = next(version for version in versions if version in source)
    ending = "\r\n" if "\r\n" in after else "\n"
    return source.replace(after, FIXTURE["before"].replace("\n", ending), 1)
