"""Reviewed export-only inverse must retain all older immutable source guards."""
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.native_label_recovery_historical import native_label_recovery_historical_source
from tests.helpers.realtime_snapshot_receipt_historical import realtime_snapshot_receipt_historical_source

ROOT = Path(__file__).resolve().parents[1]
REVIEW = json.loads((ROOT / "tests/fixtures/realtime-export-history.json").read_bytes())
SOURCE = realtime_snapshot_receipt_historical_source(
    (ROOT / REVIEW["file"]).read_text(encoding="utf-8"), REVIEW["file"],
)
BASELINE = subprocess.check_output(
    ["git", "show", REVIEW["base"] + ":" + REVIEW["file"]], cwd=ROOT,
).decode().replace("\r\n", "\n")
APPROVED = "\n".join(REVIEW["newLines"])
PRIOR = "\n".join(REVIEW["oldLines"])


def project(value):
    return native_label_recovery_historical_source(value, REVIEW["file"])


def test_export_inverse_changes_only_reviewed_export_seam():
    assert SOURCE.count(APPROVED) == 1
    assert SOURCE.replace(APPROVED, PRIOR, 1) == BASELINE
    assert project(SOURCE) == project(BASELINE)
    assert project(project(SOURCE)) == project(BASELINE)
    assert project("# prefix\n" + SOURCE + "\n# suffix") == (
        "# prefix\n" + project(BASELINE) + "\n# suffix"
    )
    assert native_label_recovery_historical_source(SOURCE, "other.py") == SOURCE


@pytest.mark.parametrize("mutation", [
    "delete", "duplicate", "predicate", "owner", "query", "state_write", "marker",
])
def test_unreviewed_export_changes_cannot_disappear_in_history(mutation):
    changed = {
        "delete": "",
        "duplicate": APPROVED + "\n" + APPROVED,
        "predicate": APPROVED.replace(" >= ", " > "),
        "owner": APPROVED.replace("if str(row[0]) != owner_id:", "if False:"),
        "query": APPROVED.replace("WHERE session_id=?", "WHERE session_id!=?"),
        "state_write": APPROVED.replace("session = snapshot", "_ACTIVE_SESSIONS[session_id] = snapshot"),
        "marker": APPROVED.replace("# Export a detached snapshot", "# Unreviewed export"),
    }[mutation]
    with pytest.raises(AssertionError):
        project(SOURCE.replace(APPROVED, changed, 1))
