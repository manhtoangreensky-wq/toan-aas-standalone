"""Finite historical compatibility adapter for AUTH-LIFECYCLE-4ABC. Never loaded by the app."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

from tests.helpers.admin_customer_locale_5b_historical import admin_customer_locale_5b_historical_source

FAIL = "Unreviewed Auth continuation, provider surface & lifecycle history"
PORTAL_AUTH_FILE = "static/portal/portal-auth.js"
PORTAL_FILE = "static/portal/portal.js"
INTEGRATION_FILE = "static/portal/integration.js"
APP_FILE = "app.py"
COPYFAST_AUTH_FILE = "copyfast_auth.py"
_TARGET_FILES = (PORTAL_AUTH_FILE, PORTAL_FILE, INTEGRATION_FILE, APP_FILE, COPYFAST_AUTH_FILE)
_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "auth-lifecycle-4abc-history.json"
_FIXTURE_LF_SHA256 = "1d8bd1647c8020dbd9e2eea4a6a47ebdd6ca1fe2ff966036da6f64d15b53beda"

_raw_bytes = _FIXTURE_PATH.read_bytes().replace(b"\r\n", b"\n")
if hashlib.sha256(_raw_bytes).hexdigest() != _FIXTURE_LF_SHA256:
    raise ValueError(f"{FAIL}: fixture checksum mismatch")
_FIXTURE = json.loads(_raw_bytes.decode("utf-8"))
if _FIXTURE.get("spec_id") != "AUTH-LIFECYCLE-4ABC" or len(_FIXTURE.get("records", ())) != 22:
    raise ValueError(f"{FAIL}: invalid fixture metadata")

_RECORDS_BY_FILE: dict[str, list[dict[str, str]]] = {file: [] for file in _TARGET_FILES}
for _rec in _FIXTURE["records"]:
    if _rec["file"] not in _RECORDS_BY_FILE:
        raise ValueError(f"{FAIL}: unexpected file {_rec['file']}")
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

_WITNESSES_BY_FILE: dict[str, tuple[str, ...]] = {
    file: tuple(_FIXTURE["witnesses"][file]) for file in _TARGET_FILES
}

__all__ = [
    "FAIL",
    "PORTAL_AUTH_FILE",
    "PORTAL_FILE",
    "INTEGRATION_FILE",
    "APP_FILE",
    "COPYFAST_AUTH_FILE",
    "auth_lifecycle_4abc_historical_source",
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


def _has_active_signal(source: str, file: str) -> bool:
    if any(w in source for w in _WITNESSES_BY_FILE[file]):
        return True
    return any((r["after_lf"] in source or r["after_crlf"] in source) for r in _RECORDS_BY_FILE[file])


def auth_lifecycle_4abc_historical_source(source: str, file: str) -> str:
    """Project finite 4abc changes in portal-auth.js, portal.js, and integration.js back to 70f6fe12 or fail closed."""
    if not isinstance(source, str):
        raise TypeError(f"{FAIL}: source must be str")
    if not isinstance(file, str):
        raise TypeError(f"{FAIL}: file must be str")
    source = admin_customer_locale_5b_historical_source(source, file)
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

    for witness in _WITNESSES_BY_FILE[file]:
        if witness in out:
            raise ValueError(f"{FAIL}: residual owned postimage ({witness})")
    return out
