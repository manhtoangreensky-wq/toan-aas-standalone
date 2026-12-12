"""Exact finite Responsive & Accessibility 5a inverse for historical CSS checks; never runtime code."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import re

from tests.helpers.public_legal_privacy_clarity_6b_historical import public_legal_privacy_clarity_6b_historical_source

RESPONSIVE_A11Y_5A_FAIL = "Unreviewed responsive-a11y-5a history"
_FIXTURE_RAW = (
    Path(__file__).parents[1] / "fixtures/responsive-a11y-5a-history.json"
).read_bytes().replace(b"\r\n", b"\n")
assert (
    hashlib.sha256(_FIXTURE_RAW).hexdigest()
    == "7dab60126c0a4a5054b268c90d1749b842bc856fda511edcc10fd43086a3dae0"
), f"{RESPONSIVE_A11Y_5A_FAIL} fixture"
RESPONSIVE_A11Y_5A_FIXTURE = json.loads(_FIXTURE_RAW)
assert RESPONSIVE_A11Y_5A_FIXTURE["file"] == "static/portal/portal-theme.css"
assert RESPONSIVE_A11Y_5A_FIXTURE["base_sha"] == "3cdbb6a8a86d644961468dcb860df3de16e443b6"

_MARKER_RE = re.compile(
    r"(?:"
    r"/\*\s*R218-5A:"
    r"|\.portal-landing-locale-link:is\(:hover,\s*:focus-visible,\s*\[aria-current=[\"']true[\"']\]\)"
    r"|\.portal-landing-locale-link[^{};]*\{[^{}]*(?:--portal-teal-dark-soft|--portal-teal-dark-ink)"
    r"|\.portal-landing-brand[^{};]*\{[^{}]*min-height:\s*44px"
    r"|gap:\s*clamp\(8px,\s*1vw,\s*18px\)"
    r"|\.portal-shell:not\(\.portal-shell--auth\):not\(\.portal-shell--landing\)\s+\.portal-workspace\s*\{\s*position:\s*relative;?"
    r"|:is\(\.portal-user-dropdown-item,\s*\.portal-user-dropdown-logout\)"
    r"|\.portal-user-dropdown-item:is\(:hover,\s*:focus-visible\)"
    r"|\.portal-user-dropdown-logout[^{};]*\{[^{}]*--portal-danger"
    r"|\.portal-header-actions\s+\.portal-command-trigger\s+kbd\s*\{[^{}]*white-space:\s*nowrap"
    r")"
)

_CSS_LEX_RE = re.compile(
    r'''(?s)/\*.*?\*/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|'''
    r'''\\[^\r\n]|[{}]|/\*|["'\\]'''
)


def _has_zero_top_level_depth(source: str, limit: int) -> bool:
    depth = 0
    for match in _CSS_LEX_RE.finditer(source[:limit]):
        token = match.group(0)
        if token == "{":
            depth += 1
        elif token == "}":
            if depth == 0:
                return False
            depth -= 1
        elif token in ("/*", "'", '"', "\\"):
            return False
    return depth == 0


_FULL_LF = RESPONSIVE_A11Y_5A_FIXTURE["anchor"] + RESPONSIVE_A11Y_5A_FIXTURE["addition"]
_ANCHOR_LF = RESPONSIVE_A11Y_5A_FIXTURE["anchor"]
_ADD_LF = RESPONSIVE_A11Y_5A_FIXTURE["addition"]
_ANCHOR_HEAD_LF = _ANCHOR_LF[:-2]
_UPSTREAM_DAMAGED_TAILS = ("}", "X", "XOWNED_RECORD_CHANGED")


def _find_anchor_and_addition(source: str, eol: str) -> list[tuple[int, str, str]]:
    head = _ANCHOR_HEAD_LF.replace("\n", eol)
    add = _ADD_LF.replace("\n", eol)
    hits: list[tuple[int, str, str]] = []
    for tail in _UPSTREAM_DAMAGED_TAILS:
        pre = head + tail + eol
        seq = pre + add
        pos = 0
        while (pos := source.find(seq, pos)) != -1:
            hits.append((pos, pre, seq))
            pos += len(seq)
    return hits


def responsive_a11y_5a_historical_source(source: str, file: str) -> str:
    assert isinstance(source, str), RESPONSIVE_A11Y_5A_FAIL
    if file != RESPONSIVE_A11Y_5A_FIXTURE["file"]:
        return source
    source = public_legal_privacy_clarity_6b_historical_source(source, file)
    if not _MARKER_RE.search(source):
        return source
    candidates = _find_anchor_and_addition(source, "\n") + _find_anchor_and_addition(source, "\r\n")
    assert len(candidates) == 1, f"{RESPONSIVE_A11Y_5A_FAIL} block"
    idx, pre, seq = candidates[0]
    assert _has_zero_top_level_depth(source, idx), f"{RESPONSIVE_A11Y_5A_FAIL} scope"
    result = source[:idx] + pre + source[idx + len(seq):]
    assert not _MARKER_RE.search(result), f"{RESPONSIVE_A11Y_5A_FAIL} residual"
    return result
