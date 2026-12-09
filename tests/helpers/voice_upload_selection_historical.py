"""Exact finite source inverse for VOICE-UPLOAD-SELECTION-COPY-05 historical checks."""
import re

from tests.helpers.music_upload_copilot_historical import music_upload_copilot_historical_source
from tests.helpers.voice_music_ui_historical import voice_music_ui_historical_source
from tests.helpers.voice_studio_detail_clarity_historical import voice_studio_detail_clarity_historical_source
from tests.helpers.voice_studio_detail_label_historical import voice_studio_detail_label_historical_source

ERROR_MSG = "Unreviewed Voice upload selection history"
PORTAL_FILE = "static/portal/portal.js"
I18N_FILE = "static/portal/portal-i18n.js"

_PORTAL_OWNER_HEAD_LF = (
    '    if (voiceTask) {\n'
    '      const localSttSettingsEnabled = route === "/voice/stt" && context.session\n'
    '        && context.session.authenticated === true && context.session.csrfReady === true;\n'
    '      const fields = page.fields.map((field) => ({\n'
    '        ...field,\n'
    '        labelKey: `voiceUi.field.${field.name}.label`,'
)
_PORTAL_OWNER_HEAD_CRLF = _PORTAL_OWNER_HEAD_LF.replace("\n", "\r\n")
_PORTAL_LABEL_LINE = 'labelKey: `voiceUi.field.${field.name}.label`,'
_PORTAL_STT_GUARD = '      const localSttSettingsEnabled = route === "/voice/stt"'
_PORTAL_OWNER_CLOSE = "\n      }));"
_PORTAL_BEFORE_LF = (
    '        helpKey: field.help ? `voiceUi.field.${field.name}.help` : undefined,\n'
    '        checkboxLabelKey: field.type === "checkbox" ? "voiceUi.field.consent.confirm" : undefined,\n'
)
_PORTAL_AFTER_LF = (
    '        helpKey: field.help ? `voiceUi.field.${field.name}.help` : undefined,\n'
    '        stagedHelpKey: field.type === "file" ? "voiceUi.form.staged" : undefined,\n'
    '        checkboxLabelKey: field.type === "checkbox" ? "voiceUi.field.consent.confirm" : undefined,\n'
)
_PORTAL_POSTIMAGE_EXPR = 'stagedHelpKey: field.type === "file" ? "voiceUi.form.staged"'
_PORTAL_PRICING_OLD = '        <div class="portal-subdub-extension-step"><strong>${safeText(uiText("subdubExtensionUi.balanceTitle", "3. Kiểm tra số dư"))}</strong><span>${safeText(uiText("subdubExtensionUi.balanceBody", "Cần tài khoản đã nạp Xu. Cước dịch trực tiếp bằng hai lần cước Phụ đề & Lồng tiếng thông thường."))}</span></div>'
_PORTAL_PRICING_NEW = '        <div class="portal-subdub-extension-step"><strong>${safeText(uiText("subdubExtensionUi.balanceTitle", "3. Kiểm tra số dư"))}</strong><span>${safeText(uiText("subdubExtensionUi.balanceBody", "Cần tài khoản đã nạp Xu để sử dụng dịch trực tiếp."))}</span></div>'
_SUBDUB_FALLBACK_MARKER = "    const extensionBalanceFallback = {"
_SUBDUB_BANNER_MARKER = "    const extensionBannerHtml = `"
_SUBDUB_BALANCE_NEW = '<span>${safeText(extensionBalanceFallback)}</span>'
_SUBDUB_BALANCE_OLD = '<span>${safeText(uiText("subdubExtensionUi.balanceBody", "Cần tài khoản đã nạp Xu để sử dụng dịch trực tiếp."))}</span>'
_PORTAL_OWNER_WITNESS_RE = re.compile(r"\bstaged\b|stagedHelp|voiceUi\.form\.staged|form\.staged")

_I18N_OWNER_START = "  const VOICE_UI_COPY_ROWS = ["
_I18N_OWNER_CLOSE = "\n  ];"
_I18N_ROW_LF = (
    '    ["form.staged","Đã chọn {count} tệp. Bạn không cần chọn lại khi tiếp tục.",'
    '"Files selected: {count}. You do not need to select them again to continue.",'
    '"已选择 {count} 个文件。继续时无需重新选择。"],\n'
)
_I18N_NEXT_LF = (
    '    ["form.textCount","{words} từ · {characters} ký tự",'
    '"{words} words · {characters} characters",'
    '"{words} 个词段 · {characters} 个字符"],\n'
)
_I18N_ROW_CORE = _I18N_ROW_LF.strip()[:-1]
_I18N_WITNESSES = (
    '["form.stag',
    '"form.staged"',
    "Đã chọn {count} tệp",
    "Bạn không cần chọn lại khi tiếp tục",
    "Files selected: {count}",
    "You do not need to select them again",
    "已选择 {count} 个文件",
    "继续时无需重新选择",
)


def _check_owner_eol(owner_block: str, eol: str) -> None:
    if eol == "\r\n":
        stripped = owner_block.replace("\r\n", "")
        assert "\n" not in stripped and "\r" not in stripped, ERROR_MSG
    else:
        assert "\r" not in owner_block, ERROR_MSG


def _portal_outside_has_signal(text: str) -> bool:
    if _PORTAL_POSTIMAGE_EXPR in text:
        return True
    for line in text.splitlines():
        if '"voiceUi.form.staged"' in line:
            head = line.lstrip()
            if not (head.startswith("//") or head.startswith("/*") or head.startswith("*")):
                return True
    return False


def _find_all(text: str, needle: str) -> list[int]:
    out: list[int] = []
    pos = text.find(needle)
    while pos != -1:
        out.append(pos)
        pos = text.find(needle, pos + len(needle))
    return out


def _peel_portal(source: str) -> str:
    fallback_hits = source.count(_SUBDUB_FALLBACK_MARKER)
    assert fallback_hits <= 1, ERROR_MSG
    if fallback_hits == 1:
        start = source.index(_SUBDUB_FALLBACK_MARKER)
        banner = source.index(_SUBDUB_BANNER_MARKER, start)
        suffix = source[banner:].replace(_SUBDUB_BALANCE_NEW, _SUBDUB_BALANCE_OLD, 1)
        assert suffix != source[banner:], ERROR_MSG
        source = source[:start] + suffix
    pricing_hits = source.count(_PORTAL_PRICING_NEW)
    assert pricing_hits <= 1, ERROR_MSG
    pricing_peeled = source.replace(_PORTAL_PRICING_NEW, _PORTAL_PRICING_OLD, 1) if pricing_hits == 1 else source
    label_positions = _find_all(source, _PORTAL_LABEL_LINE)
    if len(label_positions) != 1:
        has_sig = _portal_outside_has_signal(source)
        for lp in label_positions:
            end_pos = source.find(_PORTAL_OWNER_CLOSE, lp)
            span = source[lp : end_pos if end_pos != -1 else len(source)]
            if _PORTAL_OWNER_WITNESS_RE.search(span):
                has_sig = True
        assert not has_sig, ERROR_MSG
        return pricing_peeled
    lp = label_positions[0]
    head_end = lp + len(_PORTAL_LABEL_LINE)
    if source.endswith(_PORTAL_OWNER_HEAD_CRLF, 0, head_end):
        owner_start, eol = head_end - len(_PORTAL_OWNER_HEAD_CRLF), "\r\n"
    elif source.endswith(_PORTAL_OWNER_HEAD_LF, 0, head_end):
        owner_start, eol = head_end - len(_PORTAL_OWNER_HEAD_LF), "\n"
    else:
        end_pos = source.find(_PORTAL_OWNER_CLOSE, lp)
        span = source[lp : end_pos if end_pos != -1 else len(source)]
        assert not (_portal_outside_has_signal(source) or _PORTAL_OWNER_WITNESS_RE.search(span)), ERROR_MSG
        return pricing_peeled
    if owner_start > 0 and source[owner_start - 1] != "\n":
        end_pos = source.find(_PORTAL_OWNER_CLOSE, head_end)
        span = source[owner_start : end_pos + len(_PORTAL_OWNER_CLOSE) if end_pos != -1 else len(source)]
        assert not (_portal_outside_has_signal(source) or _PORTAL_OWNER_WITNESS_RE.search(span)), ERROR_MSG
        return pricing_peeled
    close_pos = source.find(_PORTAL_OWNER_CLOSE, head_end)
    if close_pos == -1:
        assert not (_portal_outside_has_signal(source) or _PORTAL_OWNER_WITNESS_RE.search(source[owner_start:])), ERROR_MSG
        return pricing_peeled
    owner_end = close_pos + len(_PORTAL_OWNER_CLOSE)
    owner_block = source[owner_start:owner_end]
    outside = source[:owner_start] + source[owner_end:]
    assert not _portal_outside_has_signal(outside), ERROR_MSG
    if not _PORTAL_OWNER_WITNESS_RE.search(owner_block):
        return pricing_peeled
    assert source.count(_PORTAL_STT_GUARD) == 1, ERROR_MSG
    _check_owner_eol(owner_block, eol)
    target = ("\n" + _PORTAL_AFTER_LF).replace("\n", eol)
    replacement = ("\n" + _PORTAL_BEFORE_LF).replace("\n", eol)
    assert owner_block.count(target) == 1, ERROR_MSG
    peeled_owner = owner_block.replace(target, replacement, 1)
    assert not _PORTAL_OWNER_WITNESS_RE.search(peeled_owner), ERROR_MSG
    return pricing_peeled[:owner_start] + peeled_owner + pricing_peeled[owner_end:]


def _i18n_has_witness(text: str) -> bool:
    return any(w in text for w in _I18N_WITNESSES)


def _peel_i18n(source: str) -> str:
    start_positions = _find_all(source, _I18N_OWNER_START)
    if len(start_positions) != 1:
        has_sig = _I18N_ROW_CORE in source
        for sp in start_positions:
            ep = source.find(_I18N_OWNER_CLOSE, sp + len(_I18N_OWNER_START))
            span = source[sp : ep if ep != -1 else len(source)]
            if _i18n_has_witness(span):
                has_sig = True
        assert not has_sig, ERROR_MSG
        return source
    start = start_positions[0]
    after_start = start + len(_I18N_OWNER_START)
    if source.startswith("\r\n", after_start):
        eol = "\r\n"
    elif source.startswith("\n", after_start):
        eol = "\n"
    else:
        assert not (_I18N_ROW_CORE in source or _i18n_has_witness(source[start:])), ERROR_MSG
        return source
    if start > 0 and source[start - 1] != "\n":
        end_pos = source.find(_I18N_OWNER_CLOSE, after_start)
        span = source[start : end_pos + len(_I18N_OWNER_CLOSE) if end_pos != -1 else len(source)]
        assert not (_I18N_ROW_CORE in source or _i18n_has_witness(span)), ERROR_MSG
        return source
    close_pos = source.find(_I18N_OWNER_CLOSE, after_start)
    if close_pos == -1:
        assert not (_I18N_ROW_CORE in source or _i18n_has_witness(source[start:])), ERROR_MSG
        return source
    owner_end = close_pos + len(_I18N_OWNER_CLOSE)
    owner_block = source[start:owner_end]
    outside = source[:start] + source[owner_end:]
    assert _I18N_ROW_CORE not in outside, ERROR_MSG
    if not _i18n_has_witness(owner_block):
        return source
    _check_owner_eol(owner_block, eol)
    target = ("\n" + _I18N_ROW_LF + _I18N_NEXT_LF).replace("\n", eol)
    replacement = ("\n" + _I18N_NEXT_LF).replace("\n", eol)
    assert owner_block.count(target) == 1, ERROR_MSG
    peeled_owner = owner_block.replace(target, replacement, 1)
    assert not _i18n_has_witness(peeled_owner), ERROR_MSG
    return source[:start] + peeled_owner + source[owner_end:]


def voice_upload_selection_historical_source(source: str, file: str) -> str:
    """Peel only the two approved VOICE-UPLOAD-SELECTION-COPY-05 records."""
    if not isinstance(source, str):
        raise TypeError("source must be str")
    if not isinstance(file, str):
        raise TypeError("file must be str")
    if file in (PORTAL_FILE, I18N_FILE):
        source = music_upload_copilot_historical_source(source, file)
    source = voice_studio_detail_clarity_historical_source(source, file)
    source = voice_studio_detail_label_historical_source(source, file)
    source = voice_music_ui_historical_source(source, file)
    if file == PORTAL_FILE:
        return _peel_portal(source)
    if file == I18N_FILE:
        return _peel_i18n(source)
    return source
