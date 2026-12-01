"""Finite inverse for reviewed native-label records; never application code."""
import json
import hashlib
from pathlib import Path
from tests.helpers.feature_catalog_full_bundle135_historical import feature_catalog_full_bundle135_historical_source

ROOT = Path(__file__).resolve().parents[2]
CONTRACT = json.loads((ROOT / "tests/fixtures/native-label-recovery-contract.json").read_bytes())
assert CONTRACT["base"] == "1a57e62152855b1cff39956d43ad0ccfd5f3d5cb"
assert len(CONTRACT["records"]) == 8
CHANGES = [*CONTRACT["records"], *CONTRACT.get("amendments", [])]
READINESS_RAW = (ROOT / "tests/fixtures/realtime-wallet-readiness-history.json").read_bytes().replace(b"\r\n", b"\n")
assert hashlib.sha256(READINESS_RAW).hexdigest() == "1eb1632d78df5f4718ff7593b4947c4e75c2869f45d0bc172285f8af239dd7d4"
READINESS = json.loads(READINESS_RAW)
READINESS_NEW = "\n".join(READINESS["newLines"])
READINESS_OLD = next(row["new"] for row in CHANGES if row["id"] == READINESS["priorRecordId"])
EARLY_RAW = (ROOT / "tests/fixtures/realtime-early-events-history.json").read_bytes().replace(b"\r\n", b"\n")
assert hashlib.sha256(EARLY_RAW).hexdigest() == "be161d47eb0f9804b215fe3bbba536116bc1db438de1c957c431f5d59afe1146"
EARLY = json.loads(EARLY_RAW)
assert EARLY["base"] == "d1e8d017958423c28102a486482ba36bad2a8902"
assert len(EARLY["records"]) == 4


def native_label_recovery_historical_source(source: str, file: str) -> str:
    if file == EARLY["file"] and any("\n".join(row["newLines"]) in source for row in EARLY["records"]):
        for row in reversed(EARLY["records"]):
            approved = "\n".join(row["newLines"])
            assert source.count(approved) == 1, "Unreviewed realtime early-event source"
            source = source.replace(approved, "\n".join(row["oldLines"]), 1)
    if file == READINESS["file"] and READINESS["marker"] in source:
        assert source.count(READINESS_NEW) == 1, "Unreviewed realtime wallet readiness source"
        source = source.replace(READINESS_NEW, READINESS_OLD, 1)
    source = feature_catalog_full_bundle135_historical_source(source, file)
    records = [row for row in CHANGES if row["file"] == file]
    if not any(row["new"] in source for row in records):
        return source
    for row in reversed(records):
        assert source.count(row["new"]) == 1, "Unreviewed native label recovery source"
        source = source.replace(row["new"], row["old"], 1)
    return source
