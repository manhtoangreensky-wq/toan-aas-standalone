"""Finite historical inverse for voice studio lane readability CSS."""

import re
from types import MappingProxyType

OWNED_FILE = "static/portal/portal.css"

VOICE_LANE_READABILITY_RECORDS = (
    MappingProxyType({"file": OWNED_FILE, "old": ".portal-voice-lane-heading p { margin: 0; color: #b7cedd; font-size: 12px; line-height: 1.65; }", "new": ".portal-voice-lane-heading p { margin: 0; color: #b7cedd; font-size: 12px; line-height: 1.65; }\n:root .portal-page.portal-voice-studio .portal-voice-lane-rail .portal-voice-lane-heading .portal-section-kicker { color: var(--portal-rail-text); font-size: 12px; }"}),
    MappingProxyType({"file": OWNED_FILE, "old": ".portal-voice-lane-action { grid-column: 2; align-self: end; color: #83c5ff; font-size: 10px; font-weight: 760; }", "new": ".portal-voice-lane-action { grid-column: 2; align-self: end; color: #83c5ff; font-size: 10px; font-weight: 760; }\n:root .portal-page.portal-voice-studio .portal-voice-lane-card :is(.portal-voice-lane-copy strong, .portal-voice-lane-copy > span, .portal-voice-lane-copy em, .portal-voice-lane-action, .portal-voice-lane-icon) { color: var(--portal-ink); }\n:root .portal-page.portal-voice-studio :is(.portal-voice-lane-copy > span, .portal-voice-lane-action) { font-size: 12px; }"}),
)

_STRIP_RE = re.compile(r'''"(?:\\[^\r\n]|[^"\\])*"|'(?:\\[^\r\n]|[^'\\])*'|/\*[\s\S]*?(?:\*/|\Z)''')
_NON_EOL_RE = re.compile(r"[^\r\n]")
_WS_RE = re.compile(r"\s+")
_AFTER_RE = re.compile(r"[\r\n;.#\[:*@a-zA-Z_-]")
_ROOT_RE = re.compile(r"(?:^|[\s,+~>(]):root(?![A-Za-z0-9_\[-])")
_LEAF_RE = re.compile(r"\.(?:portal-voice-lane-copy\s*(?:>|strong\b|em\b)|portal-voice-lane-(?:action|icon)\b)", re.ASCII)
_BARE_CR_RE = re.compile(r"\r(?!\n)")


def _strip_comments_same_length(css: str) -> str:
    return _STRIP_RE.sub(lambda m: _NON_EOL_RE.sub(" ", m.group(0)) if m.group(0).startswith("/*") else m.group(0), css)


def _scan_css(css: str):
    rules, top_spans, stack = [], [], []
    stmt_start = top_start = i = 0
    quote, n = "", len(css)
    while i < n:
        ch = css[i]
        if quote:
            if ch == "\\" and i + 1 < n:
                i += 2
                continue
            if ch == quote:
                quote = ""
        elif ch in ('"', "'"):
            quote = ch
        elif ch == "{":
            if not stack:
                top_spans.append((top_start, i))
            stack.append([css[stmt_start:i], i, False])
            if len(stack) > 1:
                stack[-2][2] = True
            stmt_start = i + 1
        elif ch == "}":
            if stack:
                top_sel, top_brace, top_nested = stack.pop()
                if not top_nested:
                    rules.append((" ".join([x[0] for x in stack] + [top_sel]), css[top_brace + 1 : i]))
                if not stack:
                    top_start = i + 1
            stmt_start = i + 1
        elif ch == ";" and not stack:
            stmt_start = i + 1
        i += 1
    if not stack:
        top_spans.append((top_start, n))
    if stack:
        rules.append((" ".join(x[0] for x in stack), css[stmt_start:]))
    elif stmt_start < n and css[stmt_start:].strip():
        rules.append((css[stmt_start:], ""))
    return rules, top_spans


def _find_clean_blocks(comment_free: str, top_spans, block: str):
    hits, n, pos = [], len(comment_free), comment_free.find(block)
    while pos != -1:
        if any(s <= pos <= e for s, e in top_spans):
            b, f = pos - 1, pos + len(block)
            while b >= 0 and comment_free[b] in (" ", "\t"):
                b -= 1
            while f < n and comment_free[f] in (" ", "\t"):
                f += 1
            if (b < 0 or comment_free[b] in "\r\n};") and (f >= n or _AFTER_RE.match(comment_free[f])):
                hits.append((pos, pos + len(block)))
        pos = comment_free.find(block, pos + 1)
    return hits


def _has_owned_voice_lane_signal(raw_sel: str, raw_body: str) -> bool:
    sel = _WS_RE.sub(" ", raw_sel).strip()
    if ".portal-voice-lane-" not in sel:
        return False
    body = _WS_RE.sub(" ", raw_body).strip()
    has_studio_page = ".portal-page.portal-voice-studio" in sel
    has_studio_or_page = ".portal-voice-studio" in sel or ".portal-page" in sel
    has_theme_var = "--portal-rail-text" in body or "--portal-ink" in body
    has_kicker = ".portal-section-kicker" in sel and (has_studio_or_page or ".portal-voice-lane-rail" in sel or has_theme_var)
    has_leaf = bool(_LEAF_RE.search(sel))
    return (
        bool(_ROOT_RE.search(sel)) or ":is(" in sel or has_kicker
        or (has_studio_page and (has_theme_var or has_leaf or "font-size:" in body))
        or (has_studio_or_page and (has_theme_var or "font-size: 12px" in body))
        or (has_leaf and has_theme_var)
    )


def _match_record(comment_free: str, top_spans, rec):
    old = rec["old"]
    return [
        *((s, e, "\n", old) for s, e in _find_clean_blocks(comment_free, top_spans, rec["new"])),
        *((s, e, "\r\n", old) for s, e in _find_clean_blocks(comment_free, top_spans, rec["new"].replace("\n", "\r\n"))),
    ]


def voice_lane_readability_historical_source(source: str, file: str) -> str:
    """Revert the 3 voice lane readability rules on static/portal/portal.css or fail closed."""
    assert isinstance(source, str), "voice_lane_readability_historical_source requires str source"
    normalized_file = re.sub(r"^\./", "", file.replace("\\", "/")) if isinstance(file, str) else ""
    if normalized_file != OWNED_FILE:
        return source
    comment_free = _strip_comments_same_length(source)
    rules, top_spans = _scan_css(comment_free)
    m0, m1 = (_match_record(comment_free, top_spans, rec) for rec in VOICE_LANE_READABILITY_RECORDS)
    reverted = source
    if m0 or m1:
        assert len(m0) == 1, "Expected exactly one voice lane heading readability block"
        assert len(m1) == 1, "Expected exactly one voice lane action readability block"
        assert m0[0][2] == m1[0][2], "Mixed EOL across voice lane readability blocks"
        edits = sorted((m0[0], m1[0]), key=lambda item: item[0], reverse=True)
        assert edits[0][0] >= edits[1][1], "Overlapping voice lane readability blocks"
        for start, end, _eol, old in edits:
            reverted = reverted[:start] + old + reverted[end:]
        crlf_out, lf_out, cr_out = "\r\n" in reverted, "\n" in reverted.replace("\r\n", ""), bool(_BARE_CR_RE.search(reverted))
        if crlf_out != lf_out and not cr_out:
            assert m0[0][2] == ("\r\n" if crlf_out else "\n"), "Changed EOL in voice lane blocks"
    remaining_rules = _scan_css(_strip_comments_same_length(reverted))[0] if (m0 or m1) else rules
    for sel, body in remaining_rules:
        assert not _has_owned_voice_lane_signal(sel, body), "Unexpected voice lane readability CSS rule"
    return reverted
