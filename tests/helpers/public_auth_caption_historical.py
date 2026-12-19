from __future__ import annotations

__all__ = ["public_auth_caption_historical_source"]

_I18N_FILE = "static/portal/portal-i18n.js"
_PORTAL_FILE = "static/portal/portal.js"
_FAILURE_PREFIX = "FAIL:"
_I18N_KEY = '"access.brand.subtitle":'
_I18N_RECORDS = (
    (
        '"access.brand.subtitle": "Không gian AI",',
        '"access.brand.subtitle": "Không gian làm việc",',
    ),
    (
        '"access.brand.subtitle": "AI workspace",',
        '"access.brand.subtitle": "Workspace",',
    ),
    (
        '"access.brand.subtitle": "AI 工作空间",',
        '"access.brand.subtitle": "工作空间",',
    ),
)
_PORTAL_PREFIX = "safeText("
_PORTAL_SIGNAL = 'accessText("brand.subtitle"'
_PORTAL_OLD = 'safeText(accessText("brand.subtitle", "Không gian AI"))'
_PORTAL_NEW = 'safeText(accessText("brand.subtitle", "Không gian làm việc"))'


def _fail(reason: str) -> ValueError:
    return ValueError(f"{_FAILURE_PREFIX} {reason}")


def _find_all_positions(source: str, needle: str) -> list[int]:
    positions: list[int] = []
    idx = 0
    step = len(needle)
    while (pos := source.find(needle, idx)) != -1:
        positions.append(pos)
        idx = pos + step
    return positions


def _check_i18n_owned_line(source: str, start: int, end: int) -> str | None:
    i = start - 1
    while i >= 0:
        ch = source[i]
        if ch == "\n":
            break
        if ch == "\r":
            raise _fail("bare CR before owned caption line")
        if ch not in (" ", "\t"):
            raise _fail("unexpected prefix on owned caption line")
        i -= 1
    if end == len(source):
        return None
    nxt = source[end]
    if nxt == "\n":
        return "\n"
    if nxt == "\r":
        if end + 1 < len(source) and source[end + 1] == "\n":
            return "\r\n"
        raise _fail("malformed EOL after owned caption line")
    raise _fail("unexpected trailing text on owned caption line")


def _check_portal_owned_line(source: str, start: int, end: int) -> None:
    i = start - 1
    while i >= 0:
        ch = source[i]
        if ch == "\n":
            break
        if ch == "\r":
            raise _fail("bare CR before owned caption call")
        i -= 1
    length = len(source)
    i = end
    while i < length:
        ch = source[i]
        if ch == "\n":
            break
        if ch == "\r":
            if i + 1 < length and source[i + 1] == "\n":
                break
            raise _fail("malformed EOL after owned caption call")
        i += 1


def _invert_i18n(source: str) -> str:
    positions = _find_all_positions(source, _I18N_KEY)
    if not positions:
        return source
    if len(positions) != len(_I18N_RECORDS):
        raise _fail("incomplete or duplicate owned caption keys")
    hits: list[tuple[int, str, int, int, str]] = []
    eols: set[str] = set()
    for pos in positions:
        matched: tuple[int, str, int, int, str] | None = None
        for index, (old, new) in enumerate(_I18N_RECORDS):
            if source.startswith(new, pos):
                matched = (index, "new", pos, pos + len(new), old)
                break
            if source.startswith(old, pos):
                matched = (index, "old", pos, pos + len(old), old)
                break
        if matched is None:
            raise _fail("altered owned caption entry")
        eol = _check_i18n_owned_line(source, matched[2], matched[3])
        if eol is not None:
            eols.add(eol)
        hits.append(matched)
    if len(eols) > 1:
        raise _fail("mixed EOL across owned caption records")
    for expected_index, hit in enumerate(hits):
        if hit[0] != expected_index:
            raise _fail("reordered owned caption records")
    states = {hit[1] for hit in hits}
    if len(states) != 1:
        raise _fail("partial or mixed owned caption records")
    if hits[0][1] == "old":
        return source
    out = source
    for _index, _state, start, end, old in reversed(hits):
        out = out[:start] + old + out[end:]
    return out


def _invert_portal(source: str) -> str:
    positions = _find_all_positions(source, _PORTAL_SIGNAL)
    if not positions:
        return source
    if len(positions) != 1:
        raise _fail("duplicate owned caption call")
    pos = positions[0]
    prefix_len = len(_PORTAL_PREFIX)
    if pos < prefix_len or source[pos - prefix_len : pos] != _PORTAL_PREFIX:
        raise _fail("altered owned caption wrapper")
    start = pos - prefix_len
    if source.startswith(_PORTAL_OLD, start):
        _check_portal_owned_line(source, start, start + len(_PORTAL_OLD))
        return source
    if source.startswith(_PORTAL_NEW, start):
        end = start + len(_PORTAL_NEW)
        _check_portal_owned_line(source, start, end)
        return source[:start] + _PORTAL_OLD + source[end:]
    raise _fail("altered owned caption call")


def public_auth_caption_historical_source(source: str, file: str) -> str:
    """Undo only the four owned PUBLIC-AUTH-CAPTION-CONSISTENCY-20261219 edits."""
    if type(source) is not str or type(file) is not str:
        raise TypeError(f"{_FAILURE_PREFIX} source and file must be primitive strings")
    if source == "":
        return source
    if file == _I18N_FILE:
        return _invert_i18n(source)
    if file == _PORTAL_FILE:
        return _invert_portal(source)
    return source
