"""Test-only exact inverse of reviewed storage/receipt edits before older authority."""
from functools import lru_cache
import hashlib
import json
from pathlib import Path
import subprocess

ROOT = Path(__file__).resolve().parents[2]
RAW = (ROOT / "tests/fixtures/realtime-snapshot-receipt-history.json").read_bytes().replace(b"\r\n", b"\n")
assert hashlib.sha256(RAW).hexdigest() == "fe18521f01863a0094f4bf2cdd5b9925354b74d450d55dfd9ccb42cf4a05ce7d"
REVIEW = json.loads(RAW)
assert REVIEW["base"] == "baed92da19ddf663e7f0fb226e0c25cd17265864"
assert len(REVIEW["records"]) == 4


@lru_cache(maxsize=1)
def baseline():
    return subprocess.check_output(
        ["git", "show", REVIEW["base"] + ":" + REVIEW["file"]], cwd=ROOT,
    ).decode("utf-8").replace("\r\n", "\n")


def block(source, record):
    assert source.count(record["start"]) == 1, "Unreviewed/duplicate realtime storage seam"
    start = source.index(record["start"])
    assert source.count(record["end"]) == 1, "Missing/duplicate realtime storage boundary"
    end = source.index(record["end"], start)
    if record["includeEnd"]:
        end += len(record["end"])
    return source[start:end]


def realtime_snapshot_receipt_historical_source(source, file):
    if file != REVIEW["file"] or not any(marker in source for marker in REVIEW["markers"]):
        return source
    for record in REVIEW["records"]:
        approved = block(source, record)
        assert hashlib.sha256(approved.encode("utf-8")).hexdigest() == record["sha256"], (
            "Unreviewed realtime storage/receipt source"
        )
        source = source.replace(approved, block(baseline(), record), 1)
    return source
