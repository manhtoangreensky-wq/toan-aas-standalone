"""Finite historical source inverse for the Voice speed preset locale change."""

import hashlib
import json
from pathlib import Path

FIXTURE_PATH = (
    Path(__file__).resolve().parents[1]
    / "fixtures"
    / "voice-speed-preset-locale-history.json"
)
EXPECTED_FIXTURE_SHA256 = (
    "7943c2efef4b9b64406fe353f5bd4ab7f2473f1fee1b5c377780dc301cd993a5"
)
EXPECTED_BASE_SHA = "c87640a67481b6e3e48ef0e93b90acdee2961933"
EXPECTED_CANDIDATE_SHA = "644fd1c9d73807c9092c525fc5e1363fe921dd4d"
TARGET_FILE = "static/portal/portal.js"
ERROR_PREFIX = "Unreviewed Voice speed preset history"
NEW_SCOPED_SIGNALS = (
    'presets: field.name === "speed" && Array.isArray(field.presets)',
    "? { ...preset, labelKey: `voiceUi.${preset.labelKey}` }",
)


def _load_pinned_record() -> tuple[str, str, str]:
    """Verify canonical fixture hash and schema, returning (path, before, after)."""
    canonical = FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    actual_sha = hashlib.sha256(canonical.encode("utf-8")).hexdigest()
    assert actual_sha == EXPECTED_FIXTURE_SHA256, (
        f"{ERROR_PREFIX}: fixture SHA256 mismatch ({actual_sha})"
    )
    data = json.loads(canonical)
    assert isinstance(data, dict), f"{ERROR_PREFIX}: fixture root must be an object"
    assert data.get("base_sha") == EXPECTED_BASE_SHA, (
        f"{ERROR_PREFIX}: unexpected base_sha"
    )
    assert data.get("candidate_sha") == EXPECTED_CANDIDATE_SHA, (
        f"{ERROR_PREFIX}: unexpected candidate_sha"
    )
    records = data.get("records")
    assert isinstance(records, list) and len(records) == 1, (
        f"{ERROR_PREFIX}: expected exactly 1 fixture record"
    )
    record = records[0]
    assert isinstance(record, dict), f"{ERROR_PREFIX}: fixture record must be an object"
    path = record.get("path")
    before = record.get("before")
    after = record.get("after")
    assert path == TARGET_FILE, f"{ERROR_PREFIX}: unexpected record path {path!r}"
    assert isinstance(before, str) and before != "", (
        f"{ERROR_PREFIX}: record.before must be a non-empty string"
    )
    assert isinstance(after, str) and after != "", (
        f"{ERROR_PREFIX}: record.after must be a non-empty string"
    )
    assert before != after, f"{ERROR_PREFIX}: record.before and record.after must differ"
    return path, before, after


def voice_speed_preset_locale_historical_source(source: str, file: str) -> str:
    """Reject partial or duplicate epochs and peel only the pinned postimage."""
    assert isinstance(source, str), f"{ERROR_PREFIX}: source must be str"
    assert isinstance(file, str), f"{ERROR_PREFIX}: file must be str"
    path, before, after = _load_pinned_record()
    if file != path:
        return source

    normalized = source.replace("\r\n", "\n")
    has_signal = any(signal in normalized for signal in NEW_SCOPED_SIGNALS)
    norm_count = normalized.count(after)
    if not has_signal and norm_count == 0:
        return source

    after_crlf = after.replace("\n", "\r\n")
    lf_count = source.count(after)
    crlf_count = source.count(after_crlf)
    if norm_count != 1 or (lf_count + crlf_count) != 1:
        raise AssertionError(
            f"{ERROR_PREFIX}: expected 1 exact postimage, found "
            f"normalized={norm_count}, lf={lf_count}, crlf={crlf_count}"
        )

    for signal in NEW_SCOPED_SIGNALS:
        if normalized.count(signal) != after.count(signal):
            raise AssertionError(
                f"{ERROR_PREFIX}: unexpected extra scoped signal occurrence"
            )

    if lf_count == 1:
        return source.replace(after, before, 1)
    return source.replace(after_crlf, before.replace("\n", "\r\n"), 1)
