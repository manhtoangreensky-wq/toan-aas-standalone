from pathlib import Path
import pytest

from tests.helpers.voice_studio_detail_label_historical import voice_studio_detail_label_historical_source
from tests.helpers.voice_upload_selection_historical import voice_upload_selection_historical_source

ROOT = Path(__file__).resolve().parent.parent
PORTAL_FILE = "static/portal/portal.js"
PORTAL_PATH = ROOT / "static" / "portal" / "portal.js"
OLD_CALLS = (
    "renderFields(voiceStudioVaultFields(context), canUpdate, context, voiceStudioVaultValues(vault))",
    'renderFields(voiceStudioScriptFields(), canScriptCreate, context, { script_kind: "narration", language: String(vault.language || "vi"), pace_wpm: "145" })',
    "renderFields(voiceStudioScriptFields(), canUpdate, context, voiceStudioScriptValues(script))",
)
NEW_CALLS = (
    'renderFields(voiceStudioVaultFields(context), canUpdate, context, voiceStudioVaultValues(vault), "voice-vault-" + String(vault.id))',
    'renderFields(voiceStudioScriptFields(), canScriptCreate, context, { script_kind: "narration", language: String(vault.language || "vi"), pace_wpm: "145" }, "voice-script-create-" + String(vault.id))',
    'renderFields(voiceStudioScriptFields(), canUpdate, context, voiceStudioScriptValues(script), "voice-script-" + scriptId)',
)
PREFIX = '/* hdr */ const marker = "http://keep"; '
SUFFIX = " /* tail */ const keepEnd = 1;"


def _make_fixture(detail_lines, card_lines, eol="\n", extra=""):
    parts = [
        PREFIX + "function renderVoiceStudioDetail(vault, context) {",
        '  const tpl = `<span class="${context ? `{ok}` : \'x\'}"></span>`;',
        r"""  const re = /['"{}\/]/g; const ratio = 10 / 2; // inline comment""",
        *[f"  {line};" for line in detail_lines],
        "}",
        "function renderVoiceScriptCard(script, context) {",
        "  const scriptId = String(script.id);",
        *[f"  {line};" for line in card_lines],
        "}",
    ]
    if extra:
        parts.append(extra)
    return eol.join(parts) + SUFFIX


def test_rejects_non_string_source_or_file():
    for bad_src in (None, 123, b"x"):
        with pytest.raises(TypeError):
            voice_studio_detail_label_historical_source(bad_src, PORTAL_FILE)
    for bad_file in (None, 123, b"static/portal/portal.js"):
        with pytest.raises(TypeError):
            voice_studio_detail_label_historical_source("ok", bad_file)


def test_peels_current_portal_to_c9_byte_exact_and_idempotent():
    current = PORTAL_PATH.read_bytes().decode("utf-8")
    expected = current
    expected_delta_bytes = 0
    for old_expr, new_expr in zip(OLD_CALLS, NEW_CALLS):
        first = expected.find(new_expr)
        assert first != -1
        assert expected.find(new_expr, first + len(new_expr)) == -1
        expected = expected[:first] + old_expr + expected[first + len(new_expr) :]
        expected_delta_bytes += len(new_expr.encode("utf-8")) - len(old_expr.encode("utf-8"))
    peeled = voice_studio_detail_label_historical_source(current, PORTAL_FILE)
    assert peeled == expected
    assert len(current.encode("utf-8")) - len(peeled.encode("utf-8")) == expected_delta_bytes
    assert voice_studio_detail_label_historical_source(peeled, PORTAL_FILE) == peeled
    assert voice_studio_detail_label_historical_source(current, "static/portal/portal-i18n.js") == current


def test_lf_crlf_prefix_suffix_identity_and_idempotence():
    for eol in ("\n", "\r\n"):
        current = _make_fixture([NEW_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[2]], eol)
        old = _make_fixture([OLD_CALLS[0], OLD_CALLS[1]], [OLD_CALLS[2]], eol)
        peeled = voice_studio_detail_label_historical_source(current, PORTAL_FILE)
        assert peeled == old
        assert peeled.startswith(PREFIX) and peeled.endswith(SUFFIX)
        assert ("\r\n" in peeled) is (eol == "\r\n")
        if eol == "\r\n":
            assert "\n" not in peeled.replace("\r\n", "")
        assert voice_studio_detail_label_historical_source(peeled, PORTAL_FILE) == peeled
        assert voice_studio_detail_label_historical_source(old, PORTAL_FILE) == old
        assert voice_studio_detail_label_historical_source(current, "static/portal/integration.js") == current
    unrelated = PREFIX + "const noop = 1;" + SUFFIX
    assert voice_studio_detail_label_historical_source(unrelated, PORTAL_FILE) == unrelated


def test_rejects_partial_and_duplicate_three_cases():
    partials = [
        _make_fixture([OLD_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[2]]),
        _make_fixture([NEW_CALLS[0], OLD_CALLS[1]], [NEW_CALLS[2]]),
        _make_fixture([NEW_CALLS[0], NEW_CALLS[1]], [OLD_CALLS[2]]),
    ]
    for src in partials:
        with pytest.raises(ValueError):
            voice_studio_detail_label_historical_source(src, PORTAL_FILE)
    with pytest.raises(ValueError, match="voice studio detail label history"):
        voice_upload_selection_historical_source(partials[0], PORTAL_FILE)
    duplicates = [
        _make_fixture([NEW_CALLS[0], NEW_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[2]]),
        _make_fixture([NEW_CALLS[0], NEW_CALLS[1], NEW_CALLS[1]], [NEW_CALLS[2]]),
        _make_fixture([NEW_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[2], NEW_CALLS[2]]),
    ]
    for src in duplicates:
        with pytest.raises(ValueError):
            voice_studio_detail_label_historical_source(src, PORTAL_FILE)


def test_rejects_changed_namespace_wrong_owner_and_detached():
    changed = [
        _make_fixture([NEW_CALLS[0].replace("voice-vault-", "voice-vault-v2-"), NEW_CALLS[1]], [NEW_CALLS[2]]),
        _make_fixture([NEW_CALLS[0], NEW_CALLS[1].replace("voice-script-create-", "other-create-")], [NEW_CALLS[2]]),
        _make_fixture([NEW_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[2].replace("voice-script-", "voice-script-alt-")]),
    ]
    for src in changed:
        with pytest.raises(ValueError):
            voice_studio_detail_label_historical_source(src, PORTAL_FILE)
    wrong_owner = [
        _make_fixture([NEW_CALLS[0], NEW_CALLS[1], NEW_CALLS[2]], [OLD_CALLS[2]]),
        _make_fixture([OLD_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[0], NEW_CALLS[2]]),
        _make_fixture([NEW_CALLS[0], OLD_CALLS[1]], [NEW_CALLS[1], NEW_CALLS[2]]),
    ]
    for src in wrong_owner:
        with pytest.raises(ValueError):
            voice_studio_detail_label_historical_source(src, PORTAL_FILE)
    detached = [
        _make_fixture([NEW_CALLS[0], NEW_CALLS[1]], [OLD_CALLS[2]], "\n", "function detachedHost() {\n  " + NEW_CALLS[2] + ";\n}"),
        _make_fixture([OLD_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[2]], "\n", "function detachedHost() {\n  " + NEW_CALLS[0] + ";\n}"),
        PREFIX + "function otherFn() { " + "; ".join(NEW_CALLS) + "; }" + SUFFIX,
    ]
    for src in detached:
        with pytest.raises(ValueError):
            voice_studio_detail_label_historical_source(src, PORTAL_FILE)
