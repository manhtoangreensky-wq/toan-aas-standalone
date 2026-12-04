import hashlib
import subprocess
from pathlib import Path
import pytest
from tests.helpers.voice_studio_cue_integration_historical import (
    voice_studio_cue_integration_historical_source,
)

BASE_SHA = "e97cf6aebb06893d661ddbbeb2d60bc884670c02"
TARGET_FILE = "static/portal/integration.js"
REPO_ROOT = Path(__file__).resolve().parents[1]
R0_START = "  async function hydrateVoiceCueSheet(vaultId, scriptId) {"
R0_END = "      merge({ voiceCueSheet: {} });\n      throw error;\n    }\n  }"
R1_START = '      if (action === "voice-script-cue-sheet") {'
R1_END = "          setActionBusy(action, route, false);\n        }\n        return;\n      }\n"


def _sha256(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _assert_same_text(actual: str, expected: str) -> None:
    assert _sha256(actual) == _sha256(expected)
    assert len(actual) == len(expected)
    same = actual == expected
    assert same


def _slice_block(text: str, start_marker: str, end_marker: str) -> str:
    start = text.index(start_marker)
    end = text.index(end_marker, start)
    return text[start : end + len(end_marker)]


@pytest.fixture(scope="module")
def bundle_ctx():
    current_raw = (REPO_ROOT / TARGET_FILE).read_bytes().decode("utf-8")
    base_raw = subprocess.run(
        ["git", "show", f"{BASE_SHA}:{TARGET_FILE}"],
        cwd=REPO_ROOT,
        check=True,
        capture_output=True,
    ).stdout.decode("utf-8")
    current_lf = current_raw.replace("\r\n", "\n")
    base_lf = base_raw.replace("\r\n", "\n")
    return {
        "current_raw": current_raw,
        "base_raw": base_raw,
        "current_lf": current_lf,
        "base_lf": base_lf,
        "rec0_new": _slice_block(current_lf, R0_START, R0_END),
        "rec1_new": _slice_block(current_lf, R1_START, R1_END),
        "rec0_old": _slice_block(base_lf, R0_START, R0_END),
        "rec1_old": _slice_block(base_lf, R1_START, R1_END),
    }


def test_reverses_real_bundle_to_base_lf_and_crlf_with_idempotence(bundle_ctx):
    current_raw = bundle_ctx["current_raw"]
    base_raw = bundle_ctx["base_raw"]
    current_lf = bundle_ctx["current_lf"]
    base_lf = bundle_ctx["base_lf"]
    current_crlf = current_lf.replace("\n", "\r\n")
    base_crlf = base_lf.replace("\n", "\r\n")
    expected_raw = base_crlf if "\r\n" in current_raw else base_lf
    rev_raw = voice_studio_cue_integration_historical_source(current_raw, TARGET_FILE)
    _assert_same_text(rev_raw, expected_raw)
    _assert_same_text(voice_studio_cue_integration_historical_source(rev_raw, TARGET_FILE), expected_raw)
    rev_lf = voice_studio_cue_integration_historical_source(current_lf, TARGET_FILE)
    _assert_same_text(rev_lf, base_lf)
    _assert_same_text(voice_studio_cue_integration_historical_source(rev_lf, TARGET_FILE), base_lf)
    rev_crlf = voice_studio_cue_integration_historical_source(current_crlf, TARGET_FILE)
    _assert_same_text(rev_crlf, base_crlf)
    _assert_same_text(voice_studio_cue_integration_historical_source(rev_crlf, TARGET_FILE), base_crlf)
    _assert_same_text(voice_studio_cue_integration_historical_source(base_raw, TARGET_FILE), base_raw)
    _assert_same_text(voice_studio_cue_integration_historical_source(base_crlf, TARGET_FILE), base_crlf)


def test_preserves_identity_foreign_types_and_unicode_segments(bundle_ctx):
    current_lf = bundle_ctx["current_lf"]
    rec0_new, rec1_new = bundle_ctx["rec0_new"], bundle_ctx["rec1_new"]
    rec0_old, rec1_old = bundle_ctx["rec0_old"], bundle_ctx["rec1_old"]
    assert rec0_new != rec0_old and rec1_new != rec1_old
    for text in ("", "// plain\nprint('ok')\n", 'voiceStudioFeedbackText("vaultReady", "ok");'):
        assert voice_studio_cue_integration_historical_source(text, TARGET_FILE) == text
    for foreign in ("static/portal/portal.js", "static/portal/portal-i18n.js", ""):
        _assert_same_text(voice_studio_cue_integration_historical_source(current_lf, foreign), current_lf)
        broken = 'voiceStudioFeedbackText("cueReady", "x");'
        assert voice_studio_cue_integration_historical_source(broken, foreign) == broken
    for bad in (None, 123, {}, [], b"bytes"):
        with pytest.raises(AssertionError):
            voice_studio_cue_integration_historical_source(bad, TARGET_FILE)
        with pytest.raises(AssertionError):
            voice_studio_cue_integration_historical_source(bad, "static/portal/portal.js")
    prefix = '// Tiếng Việt — 日本語 — 🎙️ <div data-x="%20$&$$"></div>\n'
    interior = "\n/* %E2%82%AC interior — € $' $1 */\n"
    suffix = "\n// hậu tố 中文 %25 &amp;\n"
    assert (
        voice_studio_cue_integration_historical_source(prefix + rec0_new + interior + rec1_new + suffix, TARGET_FILE)
        == prefix + rec0_old + interior + rec1_old + suffix
    )
    mixed01_in = prefix + rec0_new + interior + rec1_new.replace("\n", "\r\n") + suffix
    mixed01_out = prefix + rec0_old + interior + rec1_old.replace("\n", "\r\n") + suffix
    assert voice_studio_cue_integration_historical_source(mixed01_in, TARGET_FILE) == mixed01_out
    mixed10_in = prefix + rec0_new.replace("\n", "\r\n") + interior + rec1_new + suffix
    mixed10_out = prefix + rec0_old.replace("\n", "\r\n") + interior + rec1_old + suffix
    assert voice_studio_cue_integration_historical_source(mixed10_in, TARGET_FILE) == mixed10_out


@pytest.mark.parametrize("mutator", [
    lambda c, r0, r1: r1,
    lambda c, r0, r1: r0,
    lambda c, r0, r1: r1 + "\n" + r0,
    lambda c, r0, r1: c.replace(r0, r0.replace("voiceStudioCueSheetHydrationEpoch", "otherEpoch"), 1),
    lambda c, r0, r1: c.replace(r1, r1.replace("setActionBusy(action, route, true);", "setOtherBusy(action, route, true);"), 1),
    lambda c, r0, r1: r0 + "\n" + c,
    lambda c, r0, r1: c + "\n" + r1,
    lambda c, r0, r1: r0.replace("\n", "\r\n") + "\n" + c,
    lambda c, r0, r1: c + "\n" + r1.replace("\n", "\r\n"),
    lambda c, r0, r1: c.replace(r0, r0.replace("\n", "\r\n", 1), 1),
    lambda c, r0, r1: c.replace(r1, r1.replace("\n", "\r\n", 1), 1),
])
def test_rejects_partial_order_changed_duplicate_and_eol_drift(bundle_ctx, mutator):
    sample = mutator(bundle_ctx["current_lf"], bundle_ctx["rec0_new"], bundle_ctx["rec1_new"])
    with pytest.raises(AssertionError):
        voice_studio_cue_integration_historical_source(sample, TARGET_FILE)


@pytest.mark.parametrize("mutator", [
    lambda c, r0, r1: c + '\nvoiceStudioFeedbackText("cueSelectionInvalid", "Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.");\n',
    lambda c, r0, r1: c + '\nvoiceStudioFeedbackText("cueUnavailable", "Chưa tải được bảng nhịp đọc. Hãy thử lại.");\n',
    lambda c, r0, r1: c + '\nvoiceStudioFeedbackText("cueReady", "Đã hiển thị bảng nhịp đọc.");\n',
    lambda c, r0, r1: c + "\nconst result = await hydrateVoiceCueSheet(vaultId, scriptId);\n",
    lambda c, r0, r1: c.replace(r0, r0.replace('"cueSelectionInvalid"', '"cueSelectionInvalidX"'), 1),
    lambda c, r0, r1: c.replace(r0, r0.replace('"cueUnavailable"', '"cueUnavailableX"'), 1),
    lambda c, r0, r1: c.replace(r1, r1.replace('"cueReady"', '"cueReadyX"'), 1),
    lambda c, r0, r1: c.replace(r0, r0.replace("Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.", "Khác 1"), 1),
    lambda c, r0, r1: c.replace(r0, r0.replace("Chưa tải được bảng nhịp đọc. Hãy thử lại.", "Khác 2"), 1),
    lambda c, r0, r1: c.replace(r1, r1.replace("Đã hiển thị bảng nhịp đọc.", "Khác 3"), 1),
    lambda c, r0, r1: c.replace(r1, r1.replace("if (!result) return;", "if (result === null) return;"), 1),
    lambda c, r0, r1: c.replace(r1, r1.replace("if (!result) return;\n", ""), 1),
    lambda c, r0, r1: c.replace(r1, r1.replace("const result = await hydrateVoiceCueSheet(vaultId, scriptId);", "const cue = await hydrateVoiceCueSheet(vaultId, scriptId);").replace("if (!result) return;", "if (!cue) return;"), 1),
])
def test_rejects_detached_signals_changed_keys_fallbacks_and_guard(bundle_ctx, mutator):
    sample = mutator(bundle_ctx["current_lf"], bundle_ctx["rec0_new"], bundle_ctx["rec1_new"])
    with pytest.raises(AssertionError):
        voice_studio_cue_integration_historical_source(sample, TARGET_FILE)
