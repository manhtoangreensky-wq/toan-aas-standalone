"""Pressure tests for the finite Voice natural guidance historical adapter."""

from functools import lru_cache
import hashlib
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.voice_natural_guidance_historical import (
    voice_natural_guidance_historical_source,
)
from tests.helpers.voice_library_natural_guidance_historical import (
    voice_library_natural_historical_source,
)
from tests.helpers.voice_flow_natural_guidance_historical import (
    voice_flow_natural_historical_source,
)
from tests.helpers.voice_steps_natural_guidance_historical import (
    voice_steps_natural_historical_source,
)
from tests.helpers.voice_upload_selection_historical import (
    voice_upload_selection_historical_source,
)

ROOT = Path(__file__).resolve().parents[1]
TARGET_FILE = "static/portal/portal-i18n.js"
SPEC_ID = "VOICE-NATURAL-GUIDANCE-01"
BASE_SHA = "1d42e089ff752ac0845bc0595252bde36775521c"
CURRENT_SOURCE_SHA = "70a4d5e12249d68170a3203327193902c4a4b7f0"
BASE_SOURCE_SHA256 = (
    "06ca9e4d6a76c2e1a4c58322bc4f2977ee0bfc30b08bcb0c1515f85984b3ca2e"
)
CURRENT_SOURCE_SHA256 = (
    "5c60899014bbabdb16bb7ef826a0c91b88a5efe00eae5f1c02ed5c61ed31ef53"
)
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "voice-natural-guidance-history.json"
EXPECTED_FIXTURE_SHA256 = (
    "ed14bf4c73401932c9125be0a123f7958709bdc759086de6d839be9479e982c3"
)
ERROR_MATCH = "Unreviewed Voice natural guidance history"
EXPECTED_KEYS = (
    "voiceUi.field.default_voice_gender.help",
    "voiceUi.field.voice_profile_id.help",
    "voiceUi.field.speed.help",
    "voiceUi.field.volume_percent.help",
    "voiceUi.field.display_name.help",
    "voiceUi.field.sample.help",
    "voiceUi.field.source.help",
    "voiceUi.field.source_language.help",
)


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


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
    return voice_library_natural_historical_source(
        voice_steps_natural_historical_source(
            voice_flow_natural_historical_source(
                voice_upload_selection_historical_source(
                    (ROOT / TARGET_FILE).read_bytes().decode("utf-8"), TARGET_FILE
                ),
                TARGET_FILE,
            ),
            TARGET_FILE,
        ),
        TARGET_FILE,
    ).replace("\r\n", "\n")


@lru_cache(maxsize=1)
def _fixture_records() -> list[dict]:
    canonical = FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    return list(json.loads(canonical)["records"])


def test_fixture_integrity() -> None:
    canonical = FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert _sha256(canonical) == EXPECTED_FIXTURE_SHA256
    data = json.loads(canonical)
    assert data["spec_id"] == SPEC_ID
    assert data["base_sha"] == BASE_SHA
    assert data["current_source_sha"] == CURRENT_SOURCE_SHA
    assert data["file"] == TARGET_FILE
    assert data["base_source_sha256"] == BASE_SOURCE_SHA256
    assert data["current_source_sha256"] == CURRENT_SOURCE_SHA256
    records = data["records"]
    assert len(records) == 8
    assert tuple(r["key"] for r in records) == EXPECTED_KEYS
    assert len({r["key"] for r in records}) == 8
    for record in records:
        assert record["file"] == TARGET_FILE
        before, after = record["before"], record["after"]
        assert before != after and before.endswith("\n") and after.endswith("\n")
        assert "\r" not in before and "\r" not in after
        assert before.count("\n") == 1 and after.count("\n") == 1
        assert _sha256(before) == record["before_sha256"]
        assert _sha256(after) == record["after_sha256"]
        assert set(record["before_values"]) == {"vi", "en", "zh"}
        assert set(record["after_values"]) == {"vi", "en", "zh"}
        assert any(
            record["after_values"][lang] != record["before_values"][lang]
            for lang in ("vi", "en", "zh")
        )


def test_real_current_restores_exact_git_base() -> None:
    raw_current = voice_library_natural_historical_source(
        voice_steps_natural_historical_source(
            voice_flow_natural_historical_source(
                voice_upload_selection_historical_source(
                    (ROOT / TARGET_FILE).read_bytes().decode("utf-8"), TARGET_FILE
                ),
                TARGET_FILE,
            ),
            TARGET_FILE,
        ),
        TARGET_FILE,
    )
    current = _current_source()
    base = _base_source()
    assert _sha256(base) == BASE_SOURCE_SHA256
    assert _sha256(current) == CURRENT_SOURCE_SHA256
    assert current != base
    restored_raw = voice_natural_guidance_historical_source(raw_current, TARGET_FILE)
    assert restored_raw.replace("\r\n", "\n") == base
    assert voice_natural_guidance_historical_source(current, TARGET_FILE) == base


def test_committed_base_is_identity() -> None:
    base = _base_source()
    base_crlf = base.replace("\n", "\r\n")
    assert voice_natural_guidance_historical_source(base, TARGET_FILE) == base
    assert voice_natural_guidance_historical_source(base_crlf, TARGET_FILE) == base_crlf
    assert voice_natural_guidance_historical_source("", TARGET_FILE) == ""


def test_foreign_file_identity() -> None:
    current = _current_source()
    malformed_foreign = f"{current}\n{_fixture_records()[0]['after']}"
    for wrong_file in (
        "static/portal/portal.js",
        "static/portal/integration.js",
        "portal-i18n.js",
        "static\\portal\\portal-i18n.js",
        "extra/static/portal/portal-i18n.js",
        "static/portal/portal-i18n.js/",
        "",
    ):
        assert voice_natural_guidance_historical_source(current, wrong_file) == current
        assert (
            voice_natural_guidance_historical_source(malformed_foreign, wrong_file)
            == malformed_foreign
        )


def test_unknown_prefix_suffix_and_eol_preserved() -> None:
    current = _current_source()
    base = _base_source()
    prefix = "// foreign-prefix\r\n"
    suffix = "\n// foreign-suffix: giữ nguyên — 保留\n"
    assert (
        voice_natural_guidance_historical_source(prefix + current + suffix, TARGET_FILE)
        == prefix + base + suffix
    )
    current_crlf = current.replace("\n", "\r\n")
    base_crlf = base.replace("\n", "\r\n")
    assert "\r\n" in current_crlf
    assert (
        voice_natural_guidance_historical_source(current_crlf, TARGET_FILE)
        == base_crlf
    )
    crlf_prefix = "// crlf-prefix\r\n"
    crlf_suffix = "\r\n// crlf-suffix: giữ nguyên\r\n"
    assert (
        voice_natural_guidance_historical_source(
            crlf_prefix + current_crlf + crlf_suffix, TARGET_FILE
        )
        == crlf_prefix + base_crlf + crlf_suffix
    )


def test_idempotence() -> None:
    current = _current_source()
    base = _base_source()
    once = voice_natural_guidance_historical_source(current, TARGET_FILE)
    twice = voice_natural_guidance_historical_source(once, TARGET_FILE)
    assert once == base and twice == base

    current_crlf = current.replace("\n", "\r\n")
    base_crlf = base.replace("\n", "\r\n")
    once_crlf = voice_natural_guidance_historical_source(current_crlf, TARGET_FILE)
    twice_crlf = voice_natural_guidance_historical_source(once_crlf, TARGET_FILE)
    assert once_crlf == base_crlf and twice_crlf == base_crlf

    prefix = "// foreign-prefix\r\n"
    suffix = "\n// foreign-suffix: giữ nguyên\n"
    once_wrapped = voice_natural_guidance_historical_source(
        prefix + current + suffix, TARGET_FILE
    )
    twice_wrapped = voice_natural_guidance_historical_source(once_wrapped, TARGET_FILE)
    assert once_wrapped == prefix + base + suffix
    assert twice_wrapped == once_wrapped


def test_malformed_partial_missing_changed_duplicate_mixed_eol_rejected() -> None:
    current = _current_source()
    current_crlf = current.replace("\n", "\r\n")
    base = _base_source()
    records = _fixture_records()
    for record in records:
        assert record["after"] in current and record["before"] in base

    r0, r1, r2, r3, r4, r5, r6, r7 = records
    partial = r2["after"][: len(r2["after"]) // 2]
    minimal_partial = '    ["field.speed.help","Chọn tốc độ n'
    assert minimal_partial in r2["after"] and minimal_partial not in r2["before"]
    r0_after_crlf = r0["after"].replace("\n", "\r\n")
    r2_after_crlf = r2["after"].replace("\n", "\r\n")
    r7_after_crlf = r7["after"].replace("\n", "\r\n")
    assert "male or female voice." in r0["after"]
    assert "listening pace." in r2["after"]

    vectors = [
        ("missing_reverted_one", current.replace(r0["after"], r0["before"], 1)),
        ("missing_deleted_one", current.replace(r3["after"], "", 1)),
        ("missing_seven_only_one", base.replace(r2["before"], r2["after"], 1)),
        ("partial_in_base", base.replace(r2["before"], partial, 1)),
        ("partial_minimal_changed_prefix", base.replace(r2["before"], minimal_partial, 1)),
        ("partial_extra_in_current", f"{current}\n{partial}\n"),
        ("partial_no_terminal_lf", current.replace(r5["after"], r5["after"].rstrip("\n"), 1)),
        ("malformed_bare_cr", current.replace(r1["after"], r1["after"].replace("\n", "\r"), 1)),
        ("malformed_signal_only", f"{base}\n// {r6['after_values']['en']}\n"),
        ("malformed_indent", current.replace(r4["after"], r4["after"].lstrip(" "), 1)),
        ("malformed_commented_out", current.replace(r4["after"], f"// {r4['after']}", 1)),
        (
            "changed_gender_en",
            current.replace(
                r0["after"],
                r0["after"].replace("male or female voice.", "male or female voica.", 1),
                1,
            ),
        ),
        (
            "changed_speed_en",
            current.replace(
                r2["after"],
                r2["after"].replace("listening pace.", "listening paca.", 1),
                1,
            ),
        ),
        ("duplicate_lf", f"{current}\n{r0['after']}"),
        ("duplicate_crlf", f"{current_crlf}\r\n{r7_after_crlf}"),
        ("mixed_eol_one_crlf", current.replace(r0["after"], r0_after_crlf, 1)),
        ("mixed_eol_one_lf", current_crlf.replace(r7_after_crlf, r7["after"], 1)),
        ("mixed_eol_duplicate_crlf", f"{current}\r\n{r2_after_crlf}"),
    ]
    for _label, invalid in vectors:
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            voice_natural_guidance_historical_source(invalid, TARGET_FILE)


def test_nonstring_input_rejected() -> None:
    current = _current_source()
    for bad_source in (None, b"bytes", 123, True, ["line"], {"source": current}):
        with pytest.raises(TypeError):
            voice_natural_guidance_historical_source(bad_source, TARGET_FILE)
        with pytest.raises(TypeError):
            voice_natural_guidance_historical_source(bad_source, "static/portal/portal.js")
    for bad_file in (None, b"static/portal/portal-i18n.js", 42, Path(TARGET_FILE), [TARGET_FILE]):
        with pytest.raises(TypeError):
            voice_natural_guidance_historical_source(current, bad_file)
