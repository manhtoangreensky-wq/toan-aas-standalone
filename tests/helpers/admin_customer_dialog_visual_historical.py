from __future__ import annotations

import re

ADMIN_CUSTOMER_DIALOG_VISUAL_FAILURE_PREFIX = "FAIL:"
ADMIN_CUSTOMER_DIALOG_VISUAL_FILE = "static/portal/portal-theme.css"
ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_LINES = (
    "/* ADMIN-CUSTOMER-DIALOG-VISUAL-20261220: customer dialog only. */",
    ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] .portal-admin-manual-topup-dialog {',
    "  background: var(--portal-surface-light);",
    "  color: var(--portal-ink);",
    "}",
    ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] :is(.portal-section-kicker, .portal-button--quiet) {',
    "  color: var(--portal-ink) !important;",
    "}",
    ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] :is(input, select, textarea) {',
    "  font-size: 16px;",
    "}",
    ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] :is(input, textarea)::placeholder {',
    "  color: var(--portal-muted) !important;",
    "  opacity: 1;",
    "}",
    ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] .portal-card-header > div {',
    "  min-width: 0;",
    "}",
    ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] .portal-card-header > button[data-portal-action="admin-customer-create-close"] {',
    "  width: 44px;",
    "  min-width: 44px;",
    "  min-height: 44px;",
    "  flex: 0 0 44px;",
    "  padding-inline: 0;",
    "}",
    "/* END ADMIN-CUSTOMER-DIALOG-VISUAL-20261220 */",
)
ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_BLOCK = "\n".join(ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_LINES)
_BLOCK_CRLF = "\r\n".join(ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_LINES)
_OWNED_SIGNALS = (
    "ADMIN-CUSTOMER-DIALOG-VISUAL-20261220",
    "[data-customer-create-modal] .portal-admin-manual-topup-dialog",
    "[data-customer-create-modal] :is(.portal-section-kicker, .portal-button--quiet)",
    "[data-customer-create-modal] :is(input, select, textarea)",
    "[data-customer-create-modal] :is(input, textarea)::placeholder",
    "[data-customer-create-modal] .portal-card-header > div",
    '[data-customer-create-modal] .portal-card-header > button[data-portal-action="admin-customer-create-close"]',
)
_BLOCK_RE = re.compile(r"(?:\r+\n?|\n)".join(re.escape(line) for line in ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_LINES))
_CSS_TOKEN_RE = re.compile(
    r'/\*[\s\S]*?\*/|\'(?:\\(?:\r\n|[\s\S])|[^\'\\])*\'|"(?:\\(?:\r\n|[\s\S])|[^"\\])*"|/\*|\'|"|\{|\}'
)


def _fail(reason: str) -> ValueError:
    return ValueError(f"{ADMIN_CUSTOMER_DIALOG_VISUAL_FAILURE_PREFIX} {reason}")


def _has_owned_signal(source: str) -> bool:
    return any(sig in source for sig in _OWNED_SIGNALS)


def _is_top_level_css(source: str, limit: int) -> bool:
    depth = 0
    for match in _CSS_TOKEN_RE.finditer(source, 0, limit):
        tok = match.group(0)
        if tok == "{":
            depth += 1
        elif tok == "}":
            if depth == 0:
                return False
            depth -= 1
        elif tok in ("/*", "'", '"'):
            return False
    return depth == 0


def admin_customer_dialog_visual_historical_source(source: str, file: str) -> str:
    """Revert the exact ADMIN-CUSTOMER-DIALOG-VISUAL-20261220 CSS append back to BASE."""
    if type(source) is not str or type(file) is not str:
        raise TypeError(f"{ADMIN_CUSTOMER_DIALOG_VISUAL_FAILURE_PREFIX} source and file must be primitive strings")
    if file != ADMIN_CUSTOMER_DIALOG_VISUAL_FILE or source == "" or not _has_owned_signal(source):
        return source
    hits: list[tuple[int, int, str]] = []
    pos = 0
    while (match := _BLOCK_RE.search(source, pos)) is not None:
        hits.append((match.start(), match.end(), match.group(0)))
        pos = match.start() + 1
    if len(hits) != 1:
        raise _fail("partial, missing, mutated, or duplicate owned visual CSS block")
    start, end, text = hits[0]
    eol = "\n" if text == ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_BLOCK else "\r\n" if text == _BLOCK_CRLF else None
    if eol is None:
        raise _fail("mixed or invalid EOL inside owned visual CSS block")
    if start > 0 and source[start - 1] == "\r":
        raise _fail("lone CR before owned visual CSS block")
    if start > 0 and source[start - 1] != "\n":
        raise _fail("owned visual CSS block must start on its own line")
    if end < len(source):
        if source[end : end + 1] == "\r" and source[end : end + 2] != "\r\n":
            raise _fail("bad CR after owned visual CSS block")
        if source[end : end + 1] != "\n" and source[end : end + 2] != "\r\n":
            raise _fail("trailing content after owned visual CSS block")
    if not _is_top_level_css(source, start):
        raise _fail("owned visual CSS block must be top-level outside comments, strings, and rule blocks")
    sep = eol * 2
    has_canonical_sep = (
        start >= len(sep)
        and source[start - len(sep) : start] == sep
        and (eol != "\n" or start < 3 or source[start - 3] != "\r")
    )
    cut_start = start - len(sep) if has_canonical_sep else start
    out = source[:cut_start] + source[end:]
    if _has_owned_signal(out):
        raise _fail("residual owned visual CSS signal after inversion")
    return out
