"""Exercise the finite Python inverse against real BASE and malformed epochs."""
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.public_auth_natural_historical import public_auth_natural_historical_source as inverse
from tests.helpers.auth_login_error_historical import auth_login_error_historical_source

ROOT = Path(__file__).resolve().parents[1]
FILE = "static/portal/portal-auth.js"
BASE = "ce312020d8bd90b69a215b9d060bbef2297b95bd"
FIXTURE = json.loads((ROOT / "tests/fixtures/public-auth-natural-history.json").read_text(encoding="utf-8"))
BEFORE = subprocess.check_output(["git", "show", BASE + ":" + FILE], cwd=ROOT).decode().replace("\r\n", "\n")
AFTER = auth_login_error_historical_source((ROOT / FILE).read_text(encoding="utf-8").replace("\r\n", "\n"), FILE)


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
def test_exact_reconstruction_preserves_unknown_bytes_and_mixed_prefix_ending(ending):
    expected = BEFORE
    for row in FIXTURE["records"]:
        assert expected.count(row["before"]) == 1
        expected = expected.replace(row["before"], row["after"], 1)
    assert expected == AFTER
    source, before = (value.replace("\n", ending) for value in (AFTER, BEFORE))
    assert inverse(source, FILE) == before
    assert inverse(before, FILE) == before
    prefix, suffix = "/* CUSTOMER 自由 α25% */\r\n", "\n/* <b>& 客户 */"
    assert inverse(prefix + source + suffix, FILE) == prefix + before + suffix


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
@pytest.mark.parametrize("index", [0, 1])
@pytest.mark.parametrize("kind", ["missing", "changed", "duplicate", "partial", "duplicateOtherEncoding"])
def test_owned_partial_changed_or_duplicate_bytes_fail_closed(ending, index, kind):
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
    with pytest.raises(AssertionError, match="Unreviewed public auth natural history"):
        inverse(changed, FILE)


@pytest.mark.parametrize("marker", FIXTURE["markers"])
def test_only_one_new_slot_is_not_treated_as_an_old_unchanged_dictionary(marker):
    assert marker not in BEFORE
    with pytest.raises(AssertionError, match="Unreviewed public auth natural history"):
        inverse(BEFORE + "\n" + marker, FILE)


def test_foreign_target_and_non_owned_source_keep_identity_and_invalid_input_is_rejected():
    assert inverse(AFTER, "static/portal/integration.js") == AFTER
    unknown = "/* CUSTOMER source */\r\n"
    assert inverse(unknown, FILE) == unknown
    with pytest.raises(AssertionError, match="Unreviewed public auth natural history"):
        inverse(None, FILE)
