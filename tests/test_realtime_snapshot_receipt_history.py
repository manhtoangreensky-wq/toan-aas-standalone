"""Pressure-test the new inverse; all older fixtures/pins remain immutable."""
import pytest

from tests.helpers.realtime_snapshot_receipt_historical import (
    ROOT, REVIEW, baseline, block, realtime_snapshot_receipt_historical_source as inverse,
)

SOURCE = (ROOT / REVIEW["file"]).read_text(encoding="utf-8")


def test_reviewed_inverse_restores_every_outside_byte_and_is_idempotent():
    assert inverse(SOURCE, REVIEW["file"]) == baseline()
    assert inverse(baseline(), REVIEW["file"]) == baseline()
    assert inverse("# prefix\n" + SOURCE + "\n# suffix", REVIEW["file"]) == (
        "# prefix\n" + baseline() + "\n# suffix"
    )
    assert inverse(SOURCE, "other.py") == SOURCE


@pytest.mark.parametrize("record", REVIEW["records"], ids=lambda item: item["start"])
@pytest.mark.parametrize("mutation", ["delete", "duplicate", "change"])
def test_unreviewed_partial_or_changed_storage_seam_is_rejected(record, mutation):
    approved = block(SOURCE, record)
    replacement = {"delete": "", "duplicate": approved + approved,
                   "change": approved.replace("session", "unreviewed_session", 1)}[mutation]
    with pytest.raises(AssertionError):
        inverse(SOURCE.replace(approved, replacement, 1), REVIEW["file"])
