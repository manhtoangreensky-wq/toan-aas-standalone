"""Python historical authority must allow only the four exact reviewed seam edits."""
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.native_label_recovery_historical import native_label_recovery_historical_source

ROOT = Path(__file__).resolve().parents[1]
REVIEW = json.loads((ROOT / "tests/fixtures/realtime-early-events-history.json").read_bytes())
SOURCE = (ROOT / REVIEW["file"]).read_text(encoding="utf-8")
BASELINE = subprocess.check_output(
    ["git", "show", REVIEW["base"] + ":" + REVIEW["file"]], cwd=ROOT,
).decode().replace("\r\n", "\n")


def inverse(value):
    return native_label_recovery_historical_source(value, REVIEW["file"])


def test_early_events_reaches_unchanged_historical_authority_and_preserves_outside_bytes():
    expected = inverse(BASELINE)
    assert inverse(SOURCE) == expected
    assert inverse(inverse(SOURCE)) == expected
    assert inverse("# prefix\n" + SOURCE + "\n# suffix") == "# prefix\n" + expected + "\n# suffix"
    assert native_label_recovery_historical_source(SOURCE, "other/customer.py") == SOURCE


@pytest.mark.parametrize("record", REVIEW["records"], ids=lambda row: row["id"])
def test_changed_partial_or_duplicated_early_seam_is_rejected(record):
    approved = "\n".join(record["newLines"])
    assert SOURCE.count(approved) == 1
    changed = approved.replace("early_events", "unreviewed", 1)
    for value in (SOURCE.replace(approved, ""), SOURCE + "\n" + approved,
                  SOURCE.replace(approved, changed)):
        with pytest.raises(AssertionError):
            inverse(value)
