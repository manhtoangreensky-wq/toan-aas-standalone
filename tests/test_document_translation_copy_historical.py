"""Pressure-test the actual finite Python old-reader input."""
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.document_translation_copy_historical import document_translation_historical_source as inverse
from tests.helpers.workspace_draft_resume_copy_historical import apply_workspace_draft_resume_copy_historical as _apply_c12_resume_copy

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = json.loads((ROOT / "tests/fixtures/document-translation-copy-history.json").read_text(encoding="utf-8"))
FILES = ("static/portal/portal.js", "static/portal/portal-i18n.js", "static/portal/portal-theme.css")


def previous(file):
    return subprocess.check_output(["git", "show", FIXTURE["base_sha"] + ":" + file], cwd=ROOT).decode().replace("\r\n", "\n")


@pytest.mark.parametrize("file", FILES)
def test_exact_source_reconstruction_keeps_foreign_bytes_and_crlf(file):
    before, after = previous(file), (ROOT / file).read_text(encoding="utf-8")
    assert inverse(after, file) == before
    assert inverse(before, file) == before
    assert inverse(after + "\nCUSTOMER_UNKNOWN", file) == before + "\nCUSTOMER_UNKNOWN"
    assert inverse(after.replace("\n", "\r\n"), file) == before.replace("\n", "\r\n")


@pytest.mark.parametrize("index", [0, 7])
@pytest.mark.parametrize("changed", [False, True])
def test_partial_epoch_is_rejected_even_when_only_one_marker_remains(index, changed):
    row = FIXTURE["records"][index]
    after = row["after"]
    if changed:
        marker = "field.stagedHelpKey" if index == 0 else "docTranslate.page.title"
        after = after.replace(marker, marker + "Changed", 1)
    partial = previous(row["file"]).replace(row["before"], after, 1)
    with pytest.raises(AssertionError, match="Unreviewed document translation history"):
        inverse(partial, row["file"])


@pytest.mark.parametrize("index", range(21))
def test_duplicate_owned_record_is_rejected(index):
    row = FIXTURE["records"][index]
    after = (ROOT / row["file"]).read_text(encoding="utf-8")
    with pytest.raises(AssertionError, match="Unreviewed document translation history"):
        inverse(after + "\n" + row["after"], row["file"])


@pytest.mark.parametrize("file", FILES)
def test_changed_owned_postimage_is_rejected(file):
    after = (ROOT / file).read_text(encoding="utf-8")
    after = _apply_c12_resume_copy(after, file)
    row = next(row for row in FIXTURE["records"] if row["file"] == file and row["after"] in after)
    changed = after.replace(row["after"], row["after"][:-1] + "X", 1)
    with pytest.raises(AssertionError, match="Unreviewed document translation history"):
        inverse(changed, file)
