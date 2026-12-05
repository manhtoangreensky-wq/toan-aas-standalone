"""Finite input for old readers only, never application code."""

from tests.helpers.voice_studio_form_copy_historical import voice_studio_form_copy_historical_source

_ERROR = "Unreviewed voice studio cue integration history"
_TARGET_FILE = "static/portal/integration.js"
_INVALID_OLD = 'throw new Error("Mã Voice Vault hoặc script không hợp lệ.");'
_INVALID_NEW = 'throw new Error(voiceStudioFeedbackText("cueSelectionInvalid", "Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang."));'
_UNAVAIL_OLD = 'throw new Error("Máy chủ chưa trả cue-sheet cục bộ hợp lệ.");'
_UNAVAIL_NEW = 'throw new Error(voiceStudioFeedbackText("cueUnavailable", "Chưa tải được bảng nhịp đọc. Hãy thử lại."));'


def _build_hydrate(invalid_stmt: str, unavail_stmt: str) -> str:
    return "\n".join((
        "  async function hydrateVoiceCueSheet(vaultId, scriptId) {",
        f"    if (!validVoiceStudioVaultId(vaultId) || !validVoiceStudioScriptId(scriptId)) {invalid_stmt}",
        '    const route = "/voice-studio/" + encodeURIComponent(String(vaultId));',
        "    const requestEpoch = ++voiceStudioCueSheetHydrationEpoch;",
        "    const sessionEpoch = voiceStudioSessionEpoch;",
        "    if (currentPortalPath() !== route) return null;",
        "    try {",
        "      const result = await api(`/voice-studio/vaults/${encodeURIComponent(String(vaultId))}/scripts/${encodeURIComponent(String(scriptId))}/cue-sheet`);",
        "      if (!voiceStudioRequestIsCurrent(requestEpoch, voiceStudioCueSheetHydrationEpoch, sessionEpoch, route)) return null;",
        '      const data = result.data && typeof result.data === "object" ? result.data : {};',
        '      const items = Array.isArray(data.items) ? data.items.filter((item) => item && typeof item === "object").slice(0, 200) : [];',
        "      if (",
        '        String(data.script_id || "") !== String(scriptId)',
        '        || data.execution !== "local_deterministic_writing_aid"',
        "        || data.provider_called !== false",
        "        || data.audio_created !== false",
        '        || !data.metrics || typeof data.metrics !== "object"',
        "      ) {",
        f"        {unavail_stmt}",
        "      }",
        "      if (!voiceStudioRequestIsCurrent(requestEpoch, voiceStudioCueSheetHydrationEpoch, sessionEpoch, route)) return null;",
        "      merge({ voiceCueSheet: { ...data, items, vault_id: String(vaultId), script_id: String(scriptId) } });",
        "      return { ...data, items };",
        "    } catch (error) {",
        "      if (!voiceStudioRequestIsCurrent(requestEpoch, voiceStudioCueSheetHydrationEpoch, sessionEpoch, route)) return null;",
        "      merge({ voiceCueSheet: {} });",
        "      throw error;",
        "    }",
        "  }",
    ))


def _build_action(invalid_stmt: str, call_lines: tuple[str, ...]) -> str:
    return "\n".join((
        '      if (action === "voice-script-cue-sheet") {',
        '        const vaultId = String(detail.voiceVaultId || "").trim();',
        '        const scriptId = String(detail.voiceScriptId || "").trim();',
        f"        if (!validVoiceStudioVaultId(vaultId) || !validVoiceStudioScriptId(scriptId)) {invalid_stmt}",
        "        setActionBusy(action, route, true);",
        "        try {",
        *call_lines,
        "        } finally {",
        "          setActionBusy(action, route, false);",
        "        }",
        "        return;",
        "      }",
        "",
    ))


_RECORDS = (
    (_build_hydrate(_INVALID_OLD, _UNAVAIL_OLD), _build_hydrate(_INVALID_NEW, _UNAVAIL_NEW)),
    (
        _build_action(_INVALID_OLD, (
            "          await hydrateVoiceCueSheet(vaultId, scriptId);",
            '          toast("Đã tạo cue-sheet cục bộ để review script; không có audio hoặc preview.");',
        )),
        _build_action(_INVALID_NEW, (
            "          const result = await hydrateVoiceCueSheet(vaultId, scriptId);",
            "          if (!result) return;",
            '          toast(voiceStudioFeedbackText("cueReady", "Đã hiển thị bảng nhịp đọc."));',
        )),
    ),
)

_OWNED_SIGNALS = (
    'voiceStudioFeedbackText("cueSelectionInvalid",',
    '"Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang."',
    'voiceStudioFeedbackText("cueUnavailable",',
    '"Chưa tải được bảng nhịp đọc. Hãy thử lại."',
    'voiceStudioFeedbackText("cueReady",',
    '"Đã hiển thị bảng nhịp đọc."',
    "const result = await hydrateVoiceCueSheet(vaultId, scriptId);",
)


def _has_owned_signal(normalized: str) -> bool:
    return any(sig in normalized for sig in _OWNED_SIGNALS) or any(
        after_lf in normalized for _, after_lf in _RECORDS
    )


def voice_studio_cue_integration_historical_source(source: str, file: str) -> str:
    """Reverse the 2 reviewed Voice cue blocks in static/portal/integration.js."""
    assert isinstance(source, str), _ERROR
    if file != _TARGET_FILE:
        return source
    try:
        source = voice_studio_form_copy_historical_source(source, file)
    except ValueError as exc:
        raise AssertionError(_ERROR) from exc
    normalized = source.replace("\r\n", "\n")
    if not _has_owned_signal(normalized):
        return source
    plans = []
    for before_lf, after_lf in _RECORDS:
        after_crlf = after_lf.replace("\n", "\r\n")
        lf_count = source.count(after_lf)
        crlf_count = source.count(after_crlf)
        assert lf_count + crlf_count == 1 and normalized.count(after_lf) == 1, _ERROR
        ending = "\r\n" if crlf_count == 1 else "\n"
        after_exact = after_crlf if crlf_count == 1 else after_lf
        plans.append((source.index(after_exact), after_exact, before_lf.replace("\n", ending)))
    idx0, after0, before0 = plans[0]
    idx1, after1, before1 = plans[1]
    assert 0 <= idx0 and idx0 + len(after0) <= idx1, _ERROR
    result = (
        source[:idx0]
        + before0
        + source[idx0 + len(after0) : idx1]
        + before1
        + source[idx1 + len(after1) :]
    )
    assert not _has_owned_signal(result.replace("\r\n", "\n")), _ERROR
    return result
