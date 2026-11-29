"""Pressure the single finite old-reader CSS inverse; raw native tests stay separate."""
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.auth_toggle_contrast_historical import auth_toggle_contrast_historical_source as inverse

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = json.loads((ROOT / "tests/fixtures/auth-toggle-contrast-history.json").read_text(encoding="utf-8"))
FILE = "static/portal/portal-theme.css"
BEFORE = subprocess.check_output(["git", "show", FIXTURE["base_sha"] + ":" + FILE], cwd=ROOT).decode().replace("\r\n", "\n")
AFTER = (ROOT / FILE).read_text(encoding="utf-8")


def test_only_approved_pair_reconstructs_actual_committed_css_and_is_idempotent():
    assert BEFORE.count(FIXTURE["before"]) == 1
    assert AFTER == BEFORE.replace(FIXTURE["before"], FIXTURE["after"], 1)
    assert inverse(AFTER, FILE) == BEFORE
    assert inverse(BEFORE, FILE) == BEFORE
    assert inverse(inverse(AFTER, FILE), FILE) == BEFORE


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
def test_unknown_prefix_suffix_and_interior_bytes_remain_exact(ending):
    source, previous = AFTER.replace("\n", ending), BEFORE.replace("\n", ending)
    prefix, suffix = "/* CUSTOMER α 客户 */\r\n", "\n/* EXTRA */"
    assert inverse(prefix + source + suffix, FILE) == prefix + previous + suffix
    anchor, inserted = "/* U01.A:", "/* CUSTOMER */\r\n"
    assert inverse(source.replace(anchor, inserted + anchor, 1), FILE) == previous.replace(anchor, inserted + anchor, 1)


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
@pytest.mark.parametrize("kind", ["changed", "duplicate", "partial", "mixed_duplicate"])
def test_changed_duplicate_partial_owned_css_fails_closed(ending, kind):
    source, owned = AFTER.replace("\n", ending), FIXTURE["after"].replace("\n", ending)
    damaged = {
        "changed": source.replace(owned, owned.replace("--portal-ink", "--unapproved-ink"), 1),
        "duplicate": source + ending + owned,
        "partial": source.replace(owned, owned[:-8], 1),
        "mixed_duplicate": source + ending + FIXTURE["after"].replace("\n", "\r\n" if ending == "\n" else "\n"),
    }[kind]
    assert damaged != source
    with pytest.raises(AssertionError, match="Unreviewed auth toggle contrast history"):
        inverse(damaged, FILE)


def test_foreign_targets_and_non_owned_inputs_remain_exact_and_invalid_types_fail():
    assert inverse(AFTER, "static/portal/portal.css") == AFTER
    unknown = "/* CUSTOMER */\r\n"
    assert inverse(unknown, FILE) == unknown
    with pytest.raises(AssertionError, match="Unreviewed auth toggle contrast history"):
        inverse(None, FILE)
