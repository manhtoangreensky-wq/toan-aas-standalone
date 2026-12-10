"""Finite historical compatibility adapter for GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC. Never loaded by the app."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

from tests.helpers.auth_lifecycle_4abc_historical import (
    auth_lifecycle_4abc_historical_source,
)

FAIL = "Unreviewed Generic flow, suggestions & confirm history"
PORTAL_FILE = "static/portal/portal.js"
I18N_FILE = "static/portal/portal-i18n.js"
INTEGRATION_FILE = "static/portal/integration.js"
_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "generic-flow-suggestions-confirm-history.json"
_FIXTURE_LF_SHA256 = "ede184810cf3bab48977dc8118283d8cf7b2f08ec43760dd8294733c1621cd7d"

_raw_bytes = _FIXTURE_PATH.read_bytes().replace(b"\r\n", b"\n")
if hashlib.sha256(_raw_bytes).hexdigest() != _FIXTURE_LF_SHA256:
    raise ValueError(f"{FAIL}: fixture checksum mismatch")
_FIXTURE = json.loads(_raw_bytes.decode("utf-8"))
if _FIXTURE.get("spec_id") != "GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC" or len(_FIXTURE.get("added_rows", ())) != 197:
    raise ValueError(f"{FAIL}: invalid fixture metadata")

_RECORDS_BY_FILE: dict[str, list[dict[str, str]]] = {PORTAL_FILE: [], I18N_FILE: [], INTEGRATION_FILE: []}
for _rec in _FIXTURE["records"]:
    if hashlib.sha256(_rec["before"].encode("utf-8")).hexdigest() != _rec["before_sha256"]:
        raise ValueError(f"{FAIL}: before sha256 mismatch {_rec['id']}")
    if hashlib.sha256(_rec["after"].encode("utf-8")).hexdigest() != _rec["after_sha256"]:
        raise ValueError(f"{FAIL}: after sha256 mismatch {_rec['id']}")
    _RECORDS_BY_FILE[_rec["file"]].append({
        "id": _rec["id"],
        "before_lf": _rec["before"],
        "before_crlf": _rec["before"].replace("\n", "\r\n"),
        "after_lf": _rec["after"],
        "after_crlf": _rec["after"].replace("\n", "\r\n"),
    })

_STRICT_PORTAL_RESIDUALS = ("genericUi.", '"genericUi.', "`genericUi.")
_STRICT_I18N_WITNESSES = ("GENERIC_UI_COPY_ROWS", '"genericUi.', "`genericUi.")
_STRICT_INTEGRATION_RESIDUALS = ("GENERIC_FEATURE_FEEDBACK_KEYS", "genericFeatureFeedbackText")

__all__ = ["generic_flow_suggestions_confirm_historical_source"]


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


def _has_active_signal(source: str, file: str) -> bool:
    if file == I18N_FILE and any(w in source for w in _STRICT_I18N_WITNESSES):
        return True
    if file == PORTAL_FILE and any(w in source for w in _STRICT_PORTAL_RESIDUALS):
        return True
    if file == INTEGRATION_FILE and any(w in source for w in _STRICT_INTEGRATION_RESIDUALS):
        return True
    return any((r["after_lf"] in source or r["after_crlf"] in source) for r in _RECORDS_BY_FILE[file])


def generic_flow_suggestions_confirm_historical_source(source: str, file: str) -> str:
    """Project finite 3abc changes in portal.js, portal-i18n.js, and integration.js back to 9426407e or fail closed."""
    if not isinstance(source, str):
        raise TypeError(f"{FAIL}: source must be str")
    if not isinstance(file, str):
        raise TypeError(f"{FAIL}: file must be str")
    source = auth_lifecycle_4abc_historical_source(source, file)
    if file not in _RECORDS_BY_FILE or not source:
        return source
    if not _has_active_signal(source, file):
        return source

    plan: list[tuple[int, int, str]] = []
    prev_end = -1
    file_crlf_mode: bool | None = None
    for rec in _RECORDS_BY_FILE[file]:
        lf_hits = _find_all(source, rec["after_lf"])
        crlf_hits = [] if rec["after_crlf"] == rec["after_lf"] else _find_all(source, rec["after_crlf"])
        if len(lf_hits) + len(crlf_hits) != 1:
            raise ValueError(f"{FAIL}: missing, altered, or duplicate postimage {rec['id']}")
        use_crlf = len(crlf_hits) == 1
        if rec["after_crlf"] != rec["after_lf"]:
            if file_crlf_mode is None:
                file_crlf_mode = use_crlf
            elif file_crlf_mode != use_crlf:
                raise ValueError(f"{FAIL}: inconsistent record EOL {rec['id']}")
        start = crlf_hits[0] if use_crlf else lf_hits[0]
        length = len(rec["after_crlf"] if use_crlf else rec["after_lf"])
        if start < prev_end:
            raise ValueError(f"{FAIL}: overlapping or out-of-order postimage {rec['id']}")
        prev_end = start + length
        plan.append((start, prev_end, rec["before_crlf"] if use_crlf else rec["before_lf"]))

    out_parts: list[str] = []
    cursor = 0
    for start, end, repl in plan:
        out_parts.append(source[cursor:start])
        out_parts.append(repl)
        cursor = end
    out_parts.append(source[cursor:])
    out = "".join(out_parts)

    residuals = (
        _STRICT_PORTAL_RESIDUALS
        if file == PORTAL_FILE
        else _STRICT_I18N_WITNESSES
        if file == I18N_FILE
        else _STRICT_INTEGRATION_RESIDUALS
    )
    for witness in residuals:
        if witness in out:
            raise ValueError(f"{FAIL}: residual owned postimage ({witness})")
    return out
