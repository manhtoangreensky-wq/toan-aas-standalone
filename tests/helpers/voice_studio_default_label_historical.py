# Finite historical compatibility adapter for C02-SINGLE-DEFAULT-LABEL-20261219. Never loaded by the app.
from __future__ import annotations

PORTAL_FILE = "static/portal/portal.js"
FAILURE_PREFIX = "FAIL:"
_EXPECTED_MARKER_COUNTS = (
    ("field.singleCheckboxLabel", 2),
    ("singleCheckboxLabel:", 1),
)
_R0_OLD_LINES = (
    '        const checkboxLabel = field.checkboxLabelKey',
    '          ? uiText(field.checkboxLabelKey, field.checkboxLabel || "Tôi xác nhận")',
    '          : (field.checkboxLabel || "Tôi xác nhận");',
)
_R0_NEW_LINES = (
    '        const checkboxLabel = field.singleCheckboxLabel === true && !hasRequiredIndicator',
    '          ? fieldLabel',
    '          : field.checkboxLabelKey',
    '            ? uiText(field.checkboxLabelKey, field.checkboxLabel || "Tôi xác nhận")',
    '            : (field.checkboxLabel || "Tôi xác nhận");',
)
_R0_OLD_LF = "\n".join(_R0_OLD_LINES)
_R0_OLD_CRLF = "\r\n".join(_R0_OLD_LINES)
_R1_OLD = (
    '      return `<div class="portal-field${wide ? " portal-field--wide" : ""}"${wrapperData}>'
    '<label for="${id}">${safeText(fieldLabel)}${requiredMark}</label>'
    '${control}${help}${staged}${referencePicker}</div>`;'
)
_R1_NEW = (
    '      return `<div class="portal-field${wide ? " portal-field--wide" : ""}"${wrapperData}>'
    '${field.type === "checkbox" && field.singleCheckboxLabel === true && !hasRequiredIndicator '
    '&& field.control !== "textarea" && field.control !== "select" ? "" : '
    '`<label for="${id}">${safeText(fieldLabel)}${requiredMark}</label>`}'
    '${control}${help}${staged}${referencePicker}</div>`;'
)
_R2_OLD = (
    '      { name: "is_default", label: voiceStudioText("field.isDefault.label", "Ưu tiên hồ sơ này"), '
    'type: "checkbox", checkboxLabelKey: "customerVoiceStudio.field.isDefault.confirm", '
    'help: voiceStudioText("field.isDefault.help", "") },'
)
_R2_NEW = (
    '      { name: "is_default", label: voiceStudioText("field.isDefault.label", "Ưu tiên hồ sơ này"), '
    'type: "checkbox", singleCheckboxLabel: true, checkboxLabelKey: "customerVoiceStudio.field.isDefault.confirm", '
    'help: voiceStudioText("field.isDefault.help", "") },'
)


def _fail(reason: str) -> ValueError:
    return ValueError(f"{FAILURE_PREFIX} {reason}")


def _has_owned_signal(source: str) -> bool:
    return any(marker in source for marker, _expected in _EXPECTED_MARKER_COUNTS)


def _count_literal(source: str, needle: str) -> int:
    count = 0
    idx = 0
    while (pos := source.find(needle, idx)) != -1:
        count += 1
        idx = pos + 1
    return count


def _check_line_boundary(source: str, start: int, end: int) -> None:
    if start > 0:
        if source[start - 1] == "\r":
            raise _fail("lone CR before owned default-label block")
        if source[start - 1] != "\n":
            raise _fail("owned default-label block must start at line boundary")
    if end < len(source):
        if source[end : end + 1] == "\r" and source[end : end + 2] != "\r\n":
            raise _fail("bad CR after owned default-label block")
        if source[end] not in ("\n", "\r"):
            raise _fail("owned default-label block must end at line boundary")


def _find_multiline_matches(source: str, lines: tuple[str, ...]) -> list[tuple[int, int, str | None]]:
    hits: list[tuple[int, int, str | None]] = []
    idx = 0
    while (start := source.find(lines[0], idx)) != -1:
        pos = start + len(lines[0])
        eol: str | None = None
        matched = True
        for line in lines[1:]:
            if source[pos : pos + 2] == "\r\n":
                line_eol = "\r\n"
                pos += 2
            elif source[pos : pos + 1] == "\n":
                line_eol = "\n"
                pos += 1
            elif source[pos : pos + 1] == "\r":
                raise _fail("mixed or invalid EOL inside owned default-label block")
            else:
                matched = False
                break
            if not source.startswith(line, pos):
                matched = False
                break
            if eol is None:
                eol = line_eol
            elif eol != line_eol:
                raise _fail("mixed or invalid EOL inside owned default-label block")
            pos += len(line)
        if matched:
            _check_line_boundary(source, start, pos)
            hits.append((start, pos, eol))
        idx = start + 1
    return hits


def _find_single_line_matches(source: str, target: str) -> list[tuple[int, int, str | None]]:
    hits: list[tuple[int, int, str | None]] = []
    idx = 0
    while (start := source.find(target, idx)) != -1:
        end = start + len(target)
        _check_line_boundary(source, start, end)
        hits.append((start, end, None))
        idx = start + 1
    return hits


def voice_studio_default_label_historical_source(source: str, file: str) -> str:
    """Revert approved C02-SINGLE-DEFAULT-LABEL-20261219 spans back to BASE."""
    if type(source) is not str or type(file) is not str:
        raise TypeError(f"{FAILURE_PREFIX} source and file must be primitive strings")
    if file != PORTAL_FILE or source == "" or not _has_owned_signal(source):
        return source
    for marker, expected in _EXPECTED_MARKER_COUNTS:
        if _count_literal(source, marker) != expected:
            raise _fail("partial, altered, or duplicate owned default-label marker")
    hits0 = _find_multiline_matches(source, _R0_NEW_LINES)
    hits1 = _find_single_line_matches(source, _R1_NEW)
    hits2 = _find_single_line_matches(source, _R2_NEW)
    if len(hits0) != 1 or len(hits1) != 1 or len(hits2) != 1:
        raise _fail("partial, missing, altered, or duplicate owned default-label postimages")
    if (
        _find_multiline_matches(source, _R0_OLD_LINES)
        or _find_single_line_matches(source, _R1_OLD)
        or _find_single_line_matches(source, _R2_OLD)
    ):
        raise _fail("residual or duplicate old default-label record alongside owned postimage")
    chosen = (
        (hits0[0][0], hits0[0][1], _R0_OLD_CRLF if hits0[0][2] == "\r\n" else _R0_OLD_LF),
        (hits1[0][0], hits1[0][1], _R1_OLD),
        (hits2[0][0], hits2[0][1], _R2_OLD),
    )
    for i in range(1, len(chosen)):
        if chosen[i][0] < chosen[i - 1][1]:
            raise _fail("out-of-order or overlapping owned default-label postimages")
    out = source
    for start, end, replacement in reversed(chosen):
        out = out[:start] + replacement + out[end:]
    if _has_owned_signal(out):
        raise _fail("residual owned default-label signal after inversion")
    return out
