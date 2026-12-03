"""Finite inverse for reviewed native-label records; never application code."""
import json
import hashlib
from pathlib import Path
from tests.helpers.feature_catalog_full_bundle135_historical import feature_catalog_full_bundle135_historical_source
from tests.helpers.realtime_snapshot_receipt_historical import realtime_snapshot_receipt_historical_source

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
WALLET_IDENTITY_RAW = (ROOT / "tests/fixtures/bridge-wallet-read-identity-history.json").read_bytes().replace(b"\r\n", b"\n")
assert hashlib.sha256(WALLET_IDENTITY_RAW).hexdigest() == "293a7c99a89380afc238cf3fa783e55aed61b42c2a1ae58d09c0957fcfa5de8f"
WALLET_IDENTITY = json.loads(WALLET_IDENTITY_RAW)
assert WALLET_IDENTITY["spec"] == "RT-ADMISSION-PREFIX"
assert WALLET_IDENTITY["base"] == "01566a7e26dd866db9dbf4ac54d90ca4d245b12c"
assert WALLET_IDENTITY["file"] == "copyfast_bridge.py"
WALLET_IDENTITY_NEW = "\n".join(WALLET_IDENTITY["newLines"])
WALLET_IDENTITY_OLD = "\n".join(WALLET_IDENTITY["oldLines"])
EXPORT_RAW = (ROOT / "tests/fixtures/realtime-export-history.json").read_bytes().replace(b"\r\n", b"\n")
assert hashlib.sha256(EXPORT_RAW).hexdigest() == "92bc5ff93fac95efd748330774d25eeebf2c6883143273bf57c286f88d47ea51"
EXPORT = json.loads(EXPORT_RAW)
EXPORT_NEW = "\n".join(EXPORT["newLines"])
EXPORT_OLD = "\n".join(EXPORT["oldLines"])


def native_label_recovery_historical_source(source: str, file: str) -> str:
    source = realtime_snapshot_receipt_historical_source(source, file)
    if file == EXPORT["file"] and any(marker in source for marker in EXPORT["markers"]):
        assert source.count(EXPORT_NEW) == 1, "Unreviewed realtime export snapshot source"
        assert all(source.count(marker) == 1 for marker in EXPORT["markers"]), "Duplicate realtime export snapshot source"
        source = source.replace(EXPORT_NEW, EXPORT_OLD, 1)
    if file == WALLET_IDENTITY["file"] and any(marker in source for marker in WALLET_IDENTITY["markers"]):
        assert source.count(WALLET_IDENTITY_NEW) == 1, "Unreviewed bridge wallet read identity source"
        source = source.replace(WALLET_IDENTITY_NEW, WALLET_IDENTITY_OLD, 1)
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
