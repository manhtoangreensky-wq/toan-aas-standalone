"""Finite historical compatibility adapter for STEP6-ISOLATED-DELTA/C05-D02. Never loaded by the app."""
from __future__ import annotations

import hashlib as _hashlib

from tests.helpers.workspace_draft_resume_copy_historical import (
    apply_workspace_draft_resume_copy_historical as _apply_workspace_draft_resume_copy_historical_source,
)
from tests.helpers.workspace_draft_stable_resume_historical import (
    apply_workspace_draft_stable_resume_historical as _apply_workspace_draft_stable_resume_historical_source,
)

FILE = "static/portal/integration.js"
FAIL = "Unreviewed Voice Studio logout fence"
BEFORE = (
    '      if (action === "auth-logout") {\n'
    "        const logoutLocale = publicAuthInterfaceLocale();\n"
    "        clearSessionScopedTransientDrafts();\n"
    "        ++canonicalSessionEpoch;\n"
    "        ++adminManualTopupHydrationEpoch;\n"
)
AFTER = (
    '      if (action === "auth-logout") {\n'
    "        const logoutLocale = publicAuthInterfaceLocale();\n"
    "        clearSessionScopedTransientDrafts();\n"
    "        ++canonicalSessionEpoch;\n"
    "        ++voiceStudioSessionEpoch;\n"
    "        ++adminManualTopupHydrationEpoch;\n"
)

_BEFORE_SHA256 = "8ae22d4845444f207007119e7b247e792db506a6009c4ff11436cd7e1f234462"
_AFTER_SHA256 = "2a12404ef3a542d18f90e7d6fc60dbbe03b9be7afc68ef6d4ac13fb084667011"
if _hashlib.sha256(BEFORE.encode("utf-8")).hexdigest() != _BEFORE_SHA256:
    raise ValueError(f"{FAIL}: BEFORE checksum mismatch")
if _hashlib.sha256(AFTER.encode("utf-8")).hexdigest() != _AFTER_SHA256:
    raise ValueError(f"{FAIL}: AFTER checksum mismatch")

_BEFORE_CRLF = BEFORE.replace("\n", "\r\n")
_AFTER_CRLF = AFTER.replace("\n", "\r\n")
_LOGOUT_HEADERS = ('if (action === "auth-logout")', "if (action === 'auth-logout')")
_NEXT_ACTION = "start-telegram-link"
_CANONICAL_INC = "++canonicalSessionEpoch;"
_VOICE_INC = "++voiceStudioSessionEpoch;"
_VOICE_IDENT = "voiceStudioSessionEpoch"

__all__ = [
    "FILE",
    "FAIL",
    "BEFORE",
    "AFTER",
    "voice_studio_logout_fence_historical_source",
]


def _find_all(text: str, sub: str) -> list[int]:
    hits: list[int] = []
    pos = 0
    while True:
        idx = text.find(sub, pos)
        if idx == -1:
            break
        hits.append(idx)
        pos = idx + 1
    return hits


def _has_logout_voice_branch(text: str) -> bool:
    for header in _LOGOUT_HEADERS:
        for idx in _find_all(text, header):
            end = text.find(_NEXT_ACTION, idx + len(header))
            branch = text[idx:] if end == -1 else text[idx:end]
            if _VOICE_IDENT in branch:
                return True
    return False


def _has_canonical_to_voice_transition(text: str) -> bool:
    for idx in _find_all(text, _CANONICAL_INC):
        tail = text[idx + len(_CANONICAL_INC):].lstrip(" \t\r\n")
        if tail.startswith(_VOICE_INC) or tail.startswith(_VOICE_IDENT):
            return True
    return False


def _has_owned_signal(text: str) -> bool:
    return _has_logout_voice_branch(text) or _has_canonical_to_voice_transition(text)


def voice_studio_logout_fence_historical_source(source: str, file: str) -> str:
    """Project finite C05-D02 Voice Studio logout fence in integration.js back to 8940bdab or fail closed."""
    if not isinstance(source, str):
        raise TypeError(f"{FAIL}: source must be str")
    if not isinstance(file, str):
        raise TypeError(f"{FAIL}: file must be str")
    source = _apply_workspace_draft_resume_copy_historical_source(source, file)
    if file != FILE or not source:
        return source
    source = _apply_workspace_draft_stable_resume_historical_source(source, file)

    lf_hits = _find_all(source, AFTER)
    crlf_hits = _find_all(source, _AFTER_CRLF)
    total_hits = len(lf_hits) + len(crlf_hits)
    if total_hits > 1:
        raise ValueError(f"{FAIL}: duplicate owned postimage")
    if total_hits == 1:
        if lf_hits:
            hit, target, replacement = lf_hits[0], AFTER, BEFORE
        else:
            hit, target, replacement = crlf_hits[0], _AFTER_CRLF, _BEFORE_CRLF
        reverted = source[:hit] + replacement + source[hit + len(target):]
        if _has_owned_signal(reverted):
            raise ValueError(f"{FAIL}: extra owned voice logout fence signal")
        return reverted
    if _has_owned_signal(source):
        raise ValueError(f"{FAIL}: unreviewed voice logout fence mutation")
    return source
