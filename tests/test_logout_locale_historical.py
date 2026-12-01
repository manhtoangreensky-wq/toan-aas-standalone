"""Catch old-reader adapters masking anything beyond the reviewed logout edits."""
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.logout_locale_historical import logout_locale_historical_source as inverse
from tests.helpers.workspace_draft_feedback_historical import workspace_draft_feedback_historical_source

ROOT = Path(__file__).resolve().parents[1]
FILE = "static/portal/integration.js"
BASE = "65a58a9292ffed64729e3005c480aa2a991f6397"
FIXTURE = json.loads((ROOT / "tests/fixtures/logout-locale-history.json").read_text(encoding="utf-8"))
BEFORE = subprocess.check_output(["git", "show", BASE + ":" + FILE], cwd=ROOT).decode().replace("\r\n", "\n")
AFTER = workspace_draft_feedback_historical_source(
    (ROOT / FILE).read_bytes().decode("utf-8"),
    FILE,
).replace("\r\n", "\n")


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
def test_inverse_reconstructs_independent_base_and_keeps_unknown_bytes(ending):
    expected = BEFORE
    for row in FIXTURE["records"]:
        assert expected.count(row["before"]) == 1
        expected = expected.replace(row["before"], row["after"], 1)
    assert AFTER == expected
    before, after = (value.replace("\n", ending) for value in (BEFORE, AFTER))
    prefix, suffix = "/* 客户 α 25% */" + ending, ending + "/* CUSTOMER <b>& literal */"
    assert inverse(after, FILE) == before
    assert inverse(before, FILE) == before
    assert inverse(inverse(after, FILE), FILE) == before
    assert inverse(prefix + after + suffix, FILE) == prefix + before + suffix


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
@pytest.mark.parametrize("index", [0, 1])
@pytest.mark.parametrize("kind", ["missing", "altered", "duplicate"])
def test_incomplete_changed_or_duplicate_record_is_not_hidden(ending, index, kind):
    source = AFTER.replace("\n", ending)
    row = FIXTURE["records"][index]
    postimage = row["after"].replace("\n", ending)
    if kind == "missing":
        changed = source.replace(postimage, row["before"].replace("\n", ending), 1)
    elif kind == "altered":
        changed = source.replace(postimage, postimage.replace("logoutLocale", "logoutOther", 1), 1)
    else:
        changed = source + ending + postimage
    assert changed != source
    with pytest.raises(AssertionError, match="Unreviewed logout locale history"):
        inverse(changed, FILE)


def test_foreign_and_no_signal_input_keep_identity_and_invalid_input_is_rejected():
    assert inverse(AFTER, "static/portal/portal.js") == AFTER
    assert inverse("/* unrelated 自由 */\r\n", FILE) == "/* unrelated 自由 */\r\n"
    with pytest.raises(AssertionError, match="Unreviewed logout locale history"):
        inverse(None, FILE)
