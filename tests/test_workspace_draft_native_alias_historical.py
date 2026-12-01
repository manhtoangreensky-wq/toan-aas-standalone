"""Pressure tests for workspace draft native alias historical source inverse."""
import hashlib
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.workspace_draft_native_alias_historical import (
    workspace_draft_native_alias_historical_source as inverse,
)
from tests.helpers.workspace_current401_historical import (
    workspace_current401_historical_source,
)

ROOT = Path(__file__).resolve().parents[1]
FILE = "static/portal/integration.js"
BASE = "0855b7ca7840a4420fd437397a00bba804092ff8"
CANDIDATE = "3ac2577817401fa4a330437d226b4407768e18d8"
FIXTURE_SHA256 = "7f92d2d645091936d243a46a4f35ea5c8e5e51fc8c3549a2efc95f0ebdb1371f"
ERROR_MATCH = "Unreviewed workspace draft native alias history"

FIXTURE_RAW = (
    (ROOT / "tests/fixtures/workspace-draft-native-alias-history.json")
    .read_bytes()
    .decode("utf-8")
    .replace("\r\n", "\n")
)
FIXTURE = json.loads(FIXTURE_RAW)
RAW_BEFORE = subprocess.check_output(["git", "show", f"{BASE}:{FILE}"], cwd=ROOT).decode("utf-8")
RAW_AFTER = workspace_current401_historical_source((ROOT / FILE).read_bytes().decode("utf-8"), FILE)
BEFORE = RAW_BEFORE.replace("\r\n", "\n")
AFTER = RAW_AFTER.replace("\r\n", "\n")


def _first_record_index() -> int:
    return min(range(len(FIXTURE["records"])), key=lambda i: AFTER.index(FIXTURE["records"][i]["after"]))


def test_raw_current_matches_git_base_plus_two_reviewed_records():
    assert hashlib.sha256(FIXTURE_RAW.encode("utf-8")).hexdigest() == FIXTURE_SHA256
    assert FIXTURE["base_sha"] == BASE
    assert FIXTURE["candidate_sha"] == CANDIDATE
    assert len(FIXTURE["records"]) == 2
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
@pytest.mark.parametrize("index", [0, 1])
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
            postimage.replace("workspaceDraftFeatureForRoute", "workspaceDraftOther", 1),
            1,
        )
    elif kind == "duplicate":
        changed = source + ending + postimage
    elif kind == "duplicate_opposite_eol":
        changed = source + other_ending + row["after"].replace("\n", other_ending)
    else:
        marker = "const item = direct" if index == 0 else "window.history.pushState"
        changed = source.replace(postimage, postimage.split(marker, 1)[0], 1)
    assert changed != source
    with pytest.raises(AssertionError, match=ERROR_MATCH):
        inverse(changed, FILE)


def test_standalone_partial_and_internally_mixed_eol_are_rejected():
    partial_alias = (
        BEFORE
        + '\nconst aliasKey = !direct && Object.prototype.hasOwnProperty.call(FEATURE_BY_PATH, normalized) && typeof FEATURE_BY_PATH[normalized] === "string";\n'
    )
    partial_resume = (
        BEFORE
        + '\nconst restoreRoute = item.route === "/voice/create" && feature.key === "voice_tts" ? "/voice/tts" : item.route;\n'
    )
    row0_lf = FIXTURE["records"][0]["after"]
    row0_mixed = row0_lf.replace("\n", "\r\n", 1)
    row1_lf = FIXTURE["records"][1]["after"]
    row1_mixed = row1_lf.replace("\n", "\r\n", 1)
    for bad in (
        partial_alias,
        partial_resume,
        AFTER + "\n" + row0_mixed,
        AFTER.replace(row0_lf, row0_mixed, 1),
        AFTER + "\n" + row1_mixed,
        AFTER.replace(row1_lf, row1_mixed, 1),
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


def test_outside_changed_bytes_remain_visible_after_inverse():
    first_row = FIXTURE["records"][_first_record_index()]
    pos = AFTER.index(first_row["after"])
    head_marker = "/* outside-head Ω 2026 */\n"
    interior_marker = "\n/* outside-interior β */"
    tail_marker = "\n/* outside-tail Δ 42% */"
    if "\n" in AFTER[:pos]:
        mutated_after = AFTER.replace("\n", "\n" + head_marker, 1)
        mutated_before = BEFORE.replace("\n", "\n" + head_marker, 1)
    else:
        mutated_after = head_marker + AFTER
        mutated_before = head_marker + BEFORE
    mutated_after = mutated_after.replace(first_row["after"], first_row["after"] + interior_marker, 1) + tail_marker
    mutated_before = mutated_before.replace(first_row["before"], first_row["before"] + interior_marker, 1) + tail_marker
    inverted = inverse(mutated_after, FILE)
    assert inverted == mutated_before
    assert inverted != BEFORE
    assert head_marker in inverted and interior_marker in inverted and tail_marker in inverted
