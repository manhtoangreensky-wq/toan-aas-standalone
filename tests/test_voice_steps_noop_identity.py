"""Focused object-identity and bounded-memo tests for Voice steps natural guidance."""

from functools import lru_cache
import hashlib
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.voice_flow_natural_guidance_historical import voice_flow_natural_historical_source
import tests.helpers.voice_steps_natural_guidance_historical as helper_mod
from tests.helpers.voice_steps_natural_guidance_historical import voice_steps_natural_historical_source
from tests.helpers.voice_upload_selection_historical import voice_upload_selection_historical_source

ROOT = Path(__file__).resolve().parents[1]
TARGET_FILE = "static/portal/portal-i18n.js"
BASE_SHA = "363ec327e1fd409cd43576add658b52acb5da5c5"
BASE_SOURCE_SHA256 = "058a7fcfee025b484e929e9932d98dbd6f0bf3309b23719820afe0114e6c1605"
CURRENT_SOURCE_SHA256 = "72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "voice-steps-natural-guidance-history.json"
ERROR_MATCH = "Unreviewed Voice steps natural guidance history"
FOREIGN_SUFFIX = '\n// foreign-suffix: giữ nguyên — 保留\n// ["form.draft","Bạn có thể"]\n'


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


@lru_cache(maxsize=1)
def _base_source() -> str:
    cmd = ["git", "-C", str(ROOT), "show", f"{BASE_SHA}:{TARGET_FILE}"]
    text = subprocess.run(cmd, check=True, capture_output=True).stdout.decode("utf-8").replace("\r\n", "\n")
    assert _sha256(text) == BASE_SOURCE_SHA256
    return text


@lru_cache(maxsize=1)
def _current_source() -> str:
    text = voice_flow_natural_historical_source(
        voice_upload_selection_historical_source(
            (ROOT / TARGET_FILE).read_bytes().decode("utf-8"),
            TARGET_FILE,
        ),
        TARGET_FILE,
    ).replace("\r\n", "\n")
    assert _sha256(text) == CURRENT_SOURCE_SHA256
    return text


def _fresh_copy(text: str, marker: str = "!") -> str:
    assert len(text) >= 2 and len(marker) == 1
    copy = (marker + text)[1:]
    assert copy == text and copy is not text
    return copy


def _fresh_pair(text: str) -> tuple[str, str]:
    a, b = _fresh_copy(text, "!"), _fresh_copy(text, "?")
    assert a == b and a is not b
    return a, b


@pytest.mark.parametrize("kind", ["base_lf", "base_crlf", "older_no_signal", "foreign_suffix", "foreign_only"])
def test_noop_equal_distinct_strings_preserve_input_identity(kind: str) -> None:
    base = _base_source()
    seeds = {
        "base_lf": base,
        "base_crlf": base.replace("\n", "\r\n"),
        "older_no_signal": "const older = true;\n",
        "foreign_suffix": base + FOREIGN_SUFFIX,
        "foreign_only": FOREIGN_SUFFIX,
    }
    a, b = _fresh_pair(seeds[kind])
    assert a == b and a is not b
    assert voice_steps_natural_historical_source(a, TARGET_FILE) is a
    assert len(helper_mod._source_memo) <= 2
    for _ in range(3):
        assert voice_steps_natural_historical_source(b, TARGET_FILE) is b
        assert len(helper_mod._source_memo) <= 2
    assert voice_steps_natural_historical_source(a, TARGET_FILE) is a
    c = _fresh_copy(seeds[kind], "#")
    assert c == a and c is not a and c is not b
    assert voice_steps_natural_historical_source(c, TARGET_FILE) is c
    assert len(helper_mod._source_memo) <= 2


def test_current_inversion_and_interleave_memo_bounded() -> None:
    current, base = _current_source(), _base_source()
    assert current != base
    current_crlf, base_crlf = current.replace("\n", "\r\n"), base.replace("\n", "\r\n")
    raw_current = voice_flow_natural_historical_source(
        voice_upload_selection_historical_source(
            (ROOT / TARGET_FILE).read_bytes().decode("utf-8"),
            TARGET_FILE,
        ),
        TARGET_FILE,
    )
    raw_expected = base_crlf if "\r\n" in raw_current else base
    raw_out = voice_steps_natural_historical_source(raw_current, TARGET_FILE)
    assert raw_out == raw_expected and raw_out is not raw_current
    assert len(helper_mod._source_memo) <= 2

    for src, expected in ((current, base), (current_crlf, base_crlf)):
        cur_a, cur_b = _fresh_pair(src)
        assert cur_a == cur_b and cur_a is not cur_b
        out_a = voice_steps_natural_historical_source(cur_a, TARGET_FILE)
        assert out_a == expected and out_a is not cur_a and out_a != cur_a
        assert len(helper_mod._source_memo) <= 2
        for _ in range(3):
            out_b = voice_steps_natural_historical_source(cur_b, TARGET_FILE)
            assert out_b == expected and out_b is not cur_b and out_b != cur_b
            assert len(helper_mod._source_memo) <= 2
        assert voice_steps_natural_historical_source(out_b, TARGET_FILE) is out_b
        assert len(helper_mod._source_memo) <= 2

    older = _fresh_copy("const older = true;\n")
    foreign_cur = "// pre\n" + current + FOREIGN_SUFFIX
    foreign_base = "// pre\n" + base + FOREIGN_SUFFIX
    entries = (
        (current, base, True),
        (base, base, False),
        (current_crlf, base_crlf, True),
        (base_crlf, base_crlf, False),
        (older, older, False),
        (foreign_cur, foreign_base, True),
        (foreign_base, foreign_base, False),
    )
    sequence = (
        (0, False), (1, False), (2, False), (0, True), (1, True), (3, False),
        (4, False), (2, True), (5, False), (6, False), (0, False), (1, True),
        (3, True), (4, True), (5, True), (6, True), (1, False), (0, True), (2, False),
    )
    for idx, use_clone in sequence:
        src, expected, transforms = entries[idx]
        probe = _fresh_copy(src, "~") if use_clone else src
        out = voice_steps_natural_historical_source(probe, TARGET_FILE)
        if transforms:
            assert out == expected and out is not probe and out != probe
        else:
            assert out is probe
        assert len(helper_mod._source_memo) <= 2


def test_file_and_type_guards_run_before_memo_lookup() -> None:
    current, base = _current_source(), _base_source()
    current_crlf = current.replace("\n", "\r\n")
    cur_copy, base_copy = _fresh_copy(current, "!"), _fresh_copy(base, "?")
    unowned_bad = current + "\n  const VOICE_UI_COPY_ROWS = ["

    assert voice_steps_natural_historical_source(current, TARGET_FILE) == base
    assert voice_steps_natural_historical_source(base, TARGET_FILE) is base
    memo_len_before = len(helper_mod._source_memo)
    assert memo_len_before <= 2

    for wrong_file in ("static/portal/portal.js", "static/portal/integration.js", "portal-i18n.js", ""):
        for warmed in (current, cur_copy, base, base_copy, unowned_bad):
            assert voice_steps_natural_historical_source(warmed, wrong_file) is warmed
            assert len(helper_mod._source_memo) == memo_len_before <= 2

    assert voice_steps_natural_historical_source(current, TARGET_FILE) == base
    assert voice_steps_natural_historical_source(current_crlf, TARGET_FILE) == base.replace("\n", "\r\n")
    memo_len_warmed = len(helper_mod._source_memo)
    assert memo_len_warmed <= 2

    for bad_source in (None, b"bytes", 123, True, ["line"], {"source": current}):
        with pytest.raises(TypeError):
            voice_steps_natural_historical_source(bad_source, TARGET_FILE)
        with pytest.raises(TypeError):
            voice_steps_natural_historical_source(bad_source, "static/portal/portal.js")
        assert len(helper_mod._source_memo) == memo_len_warmed <= 2
    for bad_file in (None, b"static/portal/portal-i18n.js", 42, Path(TARGET_FILE), [TARGET_FILE]):
        for warmed in (current, current_crlf, base):
            with pytest.raises(TypeError):
                voice_steps_natural_historical_source(warmed, bad_file)
            assert len(helper_mod._source_memo) == memo_len_warmed <= 2


def test_exceptions_do_not_enter_memo() -> None:
    current, base = _current_source(), _base_source()
    rec0 = json.loads(FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n"))["records"][0]
    assert current.count(rec0["after"]) == 1
    bad_partial = current.replace(rec0["after"], rec0["before"], 1)
    bad_detached = current + "\n  const VOICE_UI_COPY_ROWS = ["

    assert voice_steps_natural_historical_source(current, TARGET_FILE) == base
    memo_len_before = len(helper_mod._source_memo)
    assert memo_len_before <= 2

    for bad in (bad_partial, bad_detached):
        for _ in range(3):
            with pytest.raises(AssertionError, match=ERROR_MATCH):
                voice_steps_natural_historical_source(bad, TARGET_FILE)
            assert len(helper_mod._source_memo) == memo_len_before <= 2

    for bad_source, bad_file in ((123, TARGET_FILE), (current, None), (None, "static/portal/portal.js")):
        with pytest.raises(TypeError):
            voice_steps_natural_historical_source(bad_source, bad_file)
        assert len(helper_mod._source_memo) == memo_len_before <= 2

    base_copy = _fresh_copy(base, "?")
    assert voice_steps_natural_historical_source(current, TARGET_FILE) == base
    assert voice_steps_natural_historical_source(base_copy, TARGET_FILE) is base_copy
    assert len(helper_mod._source_memo) <= 2
