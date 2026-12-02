"""Pressure tests for the finite Voice speed preset locale historical adapter."""

from functools import lru_cache
import hashlib
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.voice_speed_preset_locale_historical import (
    voice_speed_preset_locale_historical_source,
)
from tests.helpers.voice_upload_selection_historical import (
    voice_upload_selection_historical_source,
)

ROOT = Path(__file__).resolve().parents[1]
TARGET_FILE = "static/portal/portal.js"
BASE_SHA = "c87640a67481b6e3e48ef0e93b90acdee2961933"
CANDIDATE_SHA = "644fd1c9d73807c9092c525fc5e1363fe921dd4d"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "voice-speed-preset-locale-history.json"
EXPECTED_FIXTURE_SHA256 = (
    "7943c2efef4b9b64406fe353f5bd4ab7f2473f1fee1b5c377780dc301cd993a5"
)
ERROR_MATCH = "Unreviewed Voice speed preset history"
SIGNAL_MAPPER_HEAD = 'presets: field.name === "speed" && Array.isArray(field.presets)'
SIGNAL_LABEL_KEY = "? { ...preset, labelKey: `voiceUi.${preset.labelKey}` }"


@lru_cache(maxsize=1)
def _base_source() -> str:
    proc = subprocess.run(
        ["git", "-C", str(ROOT), "show", f"{BASE_SHA}:{TARGET_FILE}"],
        check=True,
        capture_output=True,
    )
    return proc.stdout.decode("utf-8").replace("\r\n", "\n")


@lru_cache(maxsize=1)
def _current_source() -> str:
    return voice_upload_selection_historical_source(
        (ROOT / TARGET_FILE).read_bytes().decode("utf-8"),
        TARGET_FILE,
    ).replace("\r\n", "\n")


@lru_cache(maxsize=1)
def _fixture_record() -> dict[str, str]:
    canonical = FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    data = json.loads(canonical)
    return dict(data["records"][0])


def test_fixture_raw_sha_and_pinned_metadata() -> None:
    canonical = FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert hashlib.sha256(canonical.encode("utf-8")).hexdigest() == EXPECTED_FIXTURE_SHA256
    data = json.loads(canonical)
    assert data["base_sha"] == BASE_SHA
    assert data["candidate_sha"] == CANDIDATE_SHA
    assert len(data["records"]) == 1
    record = data["records"][0]
    assert record["path"] == TARGET_FILE
    assert isinstance(record["before"], str) and record["before"]
    assert isinstance(record["after"], str) and record["after"]
    assert record["before"] != record["after"]


def test_current_portal_restores_exact_committed_base() -> None:
    raw_current = voice_upload_selection_historical_source(
        (ROOT / TARGET_FILE).read_bytes().decode("utf-8"),
        TARGET_FILE,
    )
    current = _current_source()
    base = _base_source()
    assert current != base
    restored_raw = voice_speed_preset_locale_historical_source(raw_current, TARGET_FILE)
    assert restored_raw.replace("\r\n", "\n") == base
    assert voice_speed_preset_locale_historical_source(current, TARGET_FILE) == base


def test_committed_base_is_unchanged_noop() -> None:
    base = _base_source()
    assert voice_speed_preset_locale_historical_source(base, TARGET_FILE) == base


@pytest.mark.parametrize(
    "wrong_file",
    [
        "static/portal/integration.js",
        "portal.js",
        "static\\portal\\portal.js",
        "extra/static/portal/portal.js",
    ],
)
def test_wrong_file_identity_returns_source_unchanged(wrong_file: str) -> None:
    current = _current_source()
    assert voice_speed_preset_locale_historical_source(current, wrong_file) == current


def test_foreign_prefix_and_suffix_retained_verbatim() -> None:
    current = _current_source()
    base = _base_source()
    prefix = "// foreign-prefix\r\n"
    suffix = "\n// foreign-suffix: giữ nguyên\n"
    actual = voice_speed_preset_locale_historical_source(
        prefix + current + suffix, TARGET_FILE
    )
    assert actual == prefix + base + suffix


def test_crlf_source_preserved_into_crlf_base() -> None:
    current_crlf = _current_source().replace("\r\n", "\n").replace("\n", "\r\n")
    expected_crlf = _base_source().replace("\r\n", "\n").replace("\n", "\r\n")
    assert "\r\n" in current_crlf
    actual = voice_speed_preset_locale_historical_source(current_crlf, TARGET_FILE)
    assert actual == expected_crlf


def test_idempotency_after_peeling_to_base() -> None:
    once = voice_speed_preset_locale_historical_source(_current_source(), TARGET_FILE)
    twice = voice_speed_preset_locale_historical_source(once, TARGET_FILE)
    assert once == _base_source()
    assert twice == once


def test_duplicate_and_mixed_crlf_after_rejected() -> None:
    current = _current_source()
    after = _fixture_record()["after"]
    for malformed in (
        current + "\n" + after,
        current + "\r\n" + after.replace("\n", "\r\n"),
    ):
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            voice_speed_preset_locale_historical_source(malformed, TARGET_FILE)


@pytest.mark.parametrize(
    ("old_text", "new_text"),
    [
        ("option.speed.0.85", "option.speed.0.86"),
        ("presetAriaLabelKey", "presetAriaLabelKex"),
    ],
)
def test_one_character_changed_in_postimage_rejected(
    old_text: str, new_text: str
) -> None:
    current = _current_source()
    after = _fixture_record()["after"]
    assert after in current and after.count(old_text) == 1
    altered = current.replace(after, after.replace(old_text, new_text, 1), 1)
    with pytest.raises(AssertionError, match=ERROR_MATCH):
        voice_speed_preset_locale_historical_source(altered, TARGET_FILE)


@pytest.mark.parametrize("signal", [SIGNAL_MAPPER_HEAD, SIGNAL_LABEL_KEY])
def test_missing_postimage_with_new_signal_rejected(signal: str) -> None:
    base_with_signal = f"{_base_source()}\n// {signal}\n"
    with pytest.raises(AssertionError, match=ERROR_MATCH):
        voice_speed_preset_locale_historical_source(base_with_signal, TARGET_FILE)


def test_partial_new_fragment_rejected() -> None:
    record = _fixture_record()
    partial = "\n".join(record["after"].splitlines()[:-1])
    base_partial = _base_source().replace(record["before"], partial, 1)
    assert base_partial != _base_source()
    extra_partial = f"{_current_source()}\n{partial}\n"
    for invalid in (base_partial, extra_partial):
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            voice_speed_preset_locale_historical_source(invalid, TARGET_FILE)
