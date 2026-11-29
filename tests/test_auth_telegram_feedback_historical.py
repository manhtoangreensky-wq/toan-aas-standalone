"""Exercise finite input against committed BASE and malformed epochs."""
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.auth_telegram_feedback_historical import auth_telegram_feedback_historical_source as inverse
from tests.helpers.auth_native_validation_historical import auth_native_validation_historical_source

ROOT = Path(__file__).resolve().parents[1]
FILE = "static/portal/portal-auth.js"
BASE = "ace841722e7618420bdd4a063762f35789bb620f"
FIXTURE = json.loads((ROOT / "tests/fixtures/auth-telegram-feedback-history.json").read_text(encoding="utf-8"))
BEFORE = subprocess.check_output(["git", "show", BASE + ":" + FILE], cwd=ROOT).decode().replace("\r\n", "\n")
AFTER = auth_native_validation_historical_source((ROOT / FILE).read_text(encoding="utf-8").replace("\r\n", "\n"), FILE)


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
def test_exact_reconstruction_and_unknown_bytes(ending):
    assert FIXTURE["base_sha"] == BASE
    assert len(FIXTURE["records"]) == 9
    assert len(FIXTURE["markers"]) == 9
    expected = BEFORE
    for row in FIXTURE["records"]:
        assert expected.count(row["before"]) == 1
        expected = expected.replace(row["before"], row["after"], 1)
    assert expected == AFTER
    source, before = (value.replace("\n", ending) for value in (AFTER, BEFORE))
    assert inverse(source, FILE) == before
    assert inverse(before, FILE) == before
    assert inverse(inverse(source, FILE), FILE) == before
    prefix, suffix = "/* CUSTOMER 自由 α25% */\r\n", "\n/* <b>& 客户 */"
    assert inverse(prefix + source + suffix, FILE) == prefix + before + suffix
    anchor, delta = "  function randomKey() {", "\r\n    /* CUSTOMER interior */"
    assert inverse(source.replace(anchor, anchor + delta, 1), FILE) == before.replace(anchor, anchor + delta, 1)


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
@pytest.mark.parametrize("index", range(9))
@pytest.mark.parametrize("kind", ["missing", "changed", "duplicate", "partial", "duplicateOtherEncoding"])
def test_owned_malformed_records_fail_closed(ending, index, kind):
    source = AFTER.replace("\n", ending)
    row = FIXTURE["records"][index]
    owned = row["after"].replace("\n", ending)
    alternatives = {
        "missing": source.replace(owned, row["before"].replace("\n", ending), 1),
        "changed": source.replace(owned, "X" + owned[1:], 1),
        "duplicate": source + ending + owned,
        "partial": source.replace(owned, owned[:len(owned) // 2], 1),
        "duplicateOtherEncoding": source + ending + row["after"].replace("\n", "\r\n" if ending == "\n" else "\n"),
    }
    changed = alternatives[kind]
    assert changed != source
    with pytest.raises(AssertionError, match="Unreviewed auth Telegram feedback history"):
        inverse(changed, FILE)


@pytest.mark.parametrize("marker", FIXTURE["markers"])
def test_single_marker_does_not_disguise_partial_epoch(marker):
    assert marker not in BEFORE
    with pytest.raises(AssertionError, match="Unreviewed auth Telegram feedback history"):
        inverse(BEFORE + "\n" + marker, FILE)


def test_other_target_unknown_source_and_invalid_type():
    assert inverse(AFTER, "static/portal/integration.js") == AFTER
    unknown = "/* CUSTOMER source */\r\n"
    assert inverse(unknown, FILE) == unknown
    with pytest.raises(AssertionError, match="Unreviewed auth Telegram feedback history"):
        inverse(None, FILE)
