"""Pressure tests for workspace draft feedback historical source inverse."""
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.workspace_draft_feedback_historical import (
    workspace_draft_feedback_historical_source as inverse,
)
from tests.helpers.workspace_draft_native_alias_historical import (
    workspace_draft_native_alias_historical_source,
)

ROOT = Path(__file__).resolve().parents[1]
FILE = "static/portal/integration.js"
BASE = "a1f62392024f1d567c80e2e82efd778c2d27ccb8"
CANDIDATE = "a98cd6a03a6e642861caeeff13d1ab3b1dc5f4b2"
ERROR_MATCH = "Unreviewed workspace draft feedback history"

FIXTURE_RAW = (
    (ROOT / "tests/fixtures/workspace-draft-feedback-history.json")
    .read_bytes()
    .decode("utf-8")
    .replace("\r\n", "\n")
)
FIXTURE = json.loads(FIXTURE_RAW)
RAW_BEFORE = subprocess.check_output(["git", "show", f"{BASE}:{FILE}"], cwd=ROOT).decode("utf-8")
RAW_AFTER = workspace_draft_native_alias_historical_source(
    (ROOT / FILE).read_bytes().decode("utf-8"),
    FILE,
)
BEFORE = RAW_BEFORE.replace("\r\n", "\n")
AFTER = RAW_AFTER.replace("\r\n", "\n")


def _first_record_index() -> int:
    return min(range(len(FIXTURE["records"])), key=lambda i: AFTER.index(FIXTURE["records"][i]["after"]))


def test_raw_current_matches_git_base_plus_three_reviewed_records():
    assert FIXTURE["base_sha"] == BASE
    assert FIXTURE["candidate_sha"] == CANDIDATE
    assert len(FIXTURE["records"]) == 3
    expected = BEFORE
    for row in FIXTURE["records"]:
        assert row["path"] == FILE
        assert expected.count(row["before"]) == 1
        expected = expected.replace(row["before"], row["after"], 1)
    assert AFTER == expected
    crlf_checkout = "\r\n" in RAW_AFTER and "\r\n" not in RAW_BEFORE
    expected_raw = expected.replace("\n", "\r\n") if crlf_checkout else expected
    expected_before_raw = RAW_BEFORE.replace("\n", "\r\n") if crlf_checkout else RAW_BEFORE
    assert RAW_AFTER == expected_raw
    assert inverse(RAW_AFTER, FILE) == expected_before_raw
    assert inverse(RAW_BEFORE, FILE) == RAW_BEFORE
    assert inverse(inverse(RAW_AFTER, FILE), FILE) == expected_before_raw


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
def test_inverse_reconstructs_base_and_keeps_unknown_unicode_bytes(ending):
    before = BEFORE.replace("\n", ending)
    after = AFTER.replace("\n", ending)
    assert inverse(after, FILE) == before
    assert inverse(before, FILE) == before
    assert inverse(inverse(after, FILE), FILE) == before
    first = FIXTURE["records"][_first_record_index()]
    r_after = first["after"].replace("\n", ending)
    r_before = first["before"].replace("\n", ending)
    prefix = "/* 客户 α 25% */" + ending
    interior = ending + "/* 内部 Δ 42% & <literal> */"
    suffix = ending + "/* CUSTOMER <b>& literal */"
    after_wrapped = prefix + after.replace(r_after, r_after + interior, 1) + suffix
    before_wrapped = prefix + before.replace(r_before, r_before + interior, 1) + suffix
    assert inverse(after_wrapped, FILE) == before_wrapped
    assert inverse(inverse(after_wrapped, FILE), FILE) == before_wrapped


@pytest.mark.parametrize("outer_eol,record_eol", [("\r\n", "\n"), ("\n", "\r\n")])
def test_unknown_outer_eol_differs_from_owned_record_eol(outer_eol, record_eol):
    before = BEFORE.replace("\n", record_eol)
    after = AFTER.replace("\n", record_eol)
    first = FIXTURE["records"][_first_record_index()]
    r_after = first["after"].replace("\n", record_eol)
    r_before = first["before"].replace("\n", record_eol)
    prefix = "/* 前缀 mixed α */" + outer_eol + "// second" + outer_eol
    interior = outer_eol + "/* 边界 Δ */"
    suffix = outer_eol + "/* 后缀 Ω */"
    after_mixed = prefix + after.replace(r_after, r_after + interior, 1) + suffix
    before_mixed = prefix + before.replace(r_before, r_before + interior, 1) + suffix
    assert inverse(after_mixed, FILE) == before_mixed


def test_per_record_mixed_eol_between_records_preserves_each_record_eol():
    row1 = FIXTURE["records"][1]
    after_mixed = AFTER.replace(row1["after"], row1["after"].replace("\n", "\r\n"), 1)
    before_mixed = BEFORE.replace(row1["before"], row1["before"].replace("\n", "\r\n"), 1)
    assert inverse(after_mixed, FILE) == before_mixed


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
@pytest.mark.parametrize("index", [0, 1, 2])
@pytest.mark.parametrize(
    "kind",
    ["missing", "altered", "duplicate", "duplicate_opposite_eol", "partial"],
)
def test_incomplete_changed_duplicate_or_partial_record_is_rejected(ending, index, kind):
    source = AFTER.replace("\n", ending)
    row = FIXTURE["records"][index]
    postimage = row["after"].replace("\n", ending)
    other_ending = "\r\n" if ending == "\n" else "\n"
    if kind == "missing":
        changed = source.replace(postimage, row["before"].replace("\n", ending), 1)
    elif kind == "altered":
        changed = source.replace(
            postimage,
            postimage.replace("workspaceDraftReadState", "workspaceDraftOther", 1),
            1,
        )
    elif kind == "duplicate":
        changed = source + ending + postimage
    elif kind == "duplicate_opposite_eol":
        changed = source + other_ending + row["after"].replace("\n", other_ending)
    else:
        changed = source.replace(postimage, postimage.split("await hydrateWorkspaceDrafts", 1)[0], 1)
    assert changed != source
    with pytest.raises(AssertionError, match=ERROR_MATCH):
        inverse(changed, FILE)


def test_standalone_partial_and_internally_mixed_eol_are_rejected():
    partial_on_base = BEFORE + "\nconst draftRequestSnapshot = Object.freeze({ requestEpoch: 1 });\n"
    row0_lf = FIXTURE["records"][0]["after"]
    row0_mixed = row0_lf.replace("\n", "\r\n", 1)
    for bad in (
        partial_on_base,
        AFTER + "\n" + row0_mixed,
        AFTER.replace(row0_lf, row0_mixed, 1),
    ):
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            inverse(bad, FILE)


def test_foreign_and_no_signal_inputs_keep_identity():
    crlf_after = AFTER.replace("\n", "\r\n")
    assert inverse(AFTER, "static/portal/portal.js") == AFTER
    assert inverse(crlf_after, "static/portal/portal.js") == crlf_after
    assert inverse("/* unrelated 自由 */\r\n", FILE) == "/* unrelated 自由 */\r\n"
    assert inverse("", FILE) == ""


@pytest.mark.parametrize("bad_source", [None, 123, b"bytes"])
def test_invalid_source_type_is_rejected(bad_source):
    with pytest.raises(AssertionError, match=ERROR_MATCH):
        inverse(bad_source, FILE)
