"""Finite historical compatibility adapter for ADMIN-CUSTOMER-LOCALE-5B. Never loaded by the app."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

from tests.helpers.offline_pwa_continuity_5c_historical import offline_pwa_continuity_5c_historical_source
from tests.helpers.public_legal_privacy_clarity_6b_historical import public_legal_privacy_clarity_6b_historical_source
from tests.helpers.public_legal_privacy_locale_6a_historical import public_legal_privacy_locale_6a_historical_source
from tests.helpers.voice_studio_logout_fence_historical import voice_studio_logout_fence_historical_source

FAIL = "Unreviewed Admin customer locale 5b"
SPEC_ID = "ADMIN-CUSTOMER-LOCALE-5B"
BASE_SHA = "bf23f517bf8010f868a49b5581174c6be7c9ec68"
MODULE_FILE = "static/portal/admin-customer-directory.js"
PORTAL_FILE = "static/portal/portal.js"
INTEGRATION_FILE = "static/portal/integration.js"
_TARGET_FILES = (MODULE_FILE, PORTAL_FILE, INTEGRATION_FILE)
_SIGNAL_BY_FILE: dict[str, str] = {
    MODULE_FILE: "  function text(vi, en, zh) {",
    PORTAL_FILE: "  function adminCustomerDirectoryText(vi, en, zh) {",
    INTEGRATION_FILE: "  function adminCustomerDirectoryFeedback(vi, en, zh) {",
}
_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "admin-customer-locale-5b-history.json"
_FIXTURE_LF_SHA256 = "1822ef6188106c35ca6059f1532846ee35e39f00309f7311b224d67c4b1d6e40"

_raw_bytes = _FIXTURE_PATH.read_bytes().replace(b"\r\n", b"\n")
if hashlib.sha256(_raw_bytes).hexdigest() != _FIXTURE_LF_SHA256:
    raise ValueError(f"{FAIL}: fixture checksum mismatch")
_FIXTURE = json.loads(_raw_bytes.decode("utf-8"))
if (
    not isinstance(_FIXTURE, dict)
    or _FIXTURE.get("spec_id") != SPEC_ID
    or _FIXTURE.get("base_sha") != BASE_SHA
    or not isinstance(_FIXTURE.get("records"), list)
    or len(_FIXTURE["records"]) != 25
):
    raise ValueError(f"{FAIL}: invalid fixture metadata")

_RECORDS_BY_FILE: dict[str, list[dict[str, str]]] = {file: [] for file in _TARGET_FILES}
_seen_ids: set[str] = set()
for _rec in _FIXTURE["records"]:
    if not isinstance(_rec, dict) or _rec.get("file") not in _RECORDS_BY_FILE:
        raise ValueError(f"{FAIL}: unexpected file {_rec.get('file') if isinstance(_rec, dict) else None}")
    _rec_id = _rec.get("id")
    if not isinstance(_rec_id, str) or not _rec_id or _rec_id in _seen_ids:
        raise ValueError(f"{FAIL}: invalid or duplicate record id {_rec_id}")
    _seen_ids.add(_rec_id)
    _before = _rec.get("before")
    _after = _rec.get("after")
    if not isinstance(_before, str) or not isinstance(_after, str) or not _after or _before == _after:
        raise ValueError(f"{FAIL}: invalid record payload {_rec_id}")
    if hashlib.sha256(_before.encode("utf-8")).hexdigest() != _rec.get("before_sha256"):
        raise ValueError(f"{FAIL}: before sha256 mismatch {_rec_id}")
    if hashlib.sha256(_after.encode("utf-8")).hexdigest() != _rec.get("after_sha256"):
        raise ValueError(f"{FAIL}: after sha256 mismatch {_rec_id}")
    _RECORDS_BY_FILE[_rec["file"]].append({
        "id": _rec_id,
        "before_lf": _before,
        "before_crlf": _before.replace("\n", "\r\n"),
        "after_lf": _after,
        "after_crlf": _after.replace("\n", "\r\n"),
    })
if any(not _recs for _recs in _RECORDS_BY_FILE.values()):
    raise ValueError(f"{FAIL}: missing records for owned file")

__all__ = [
    "FAIL",
    "SPEC_ID",
    "BASE_SHA",
    "MODULE_FILE",
    "PORTAL_FILE",
    "INTEGRATION_FILE",
    "admin_customer_locale_5b_historical_source",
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
    if _SIGNAL_BY_FILE[file] in source:
        return True
    return any(r["after_lf"] in source or r["after_crlf"] in source for r in _RECORDS_BY_FILE[file])


def admin_customer_locale_5b_historical_source(source: str, file: str) -> str:
    """Project finite 5b changes in admin-customer-directory.js, portal.js, and integration.js back to bf23f517 or fail closed."""
    if not isinstance(source, str):
        raise TypeError(f"{FAIL}: source must be str")
    if not isinstance(file, str):
        raise TypeError(f"{FAIL}: file must be str")
    source = voice_studio_logout_fence_historical_source(source, file)
    source = public_legal_privacy_clarity_6b_historical_source(source, file)
    source = public_legal_privacy_locale_6a_historical_source(source, file)
    source = offline_pwa_continuity_5c_historical_source(source, file)
    if file not in _RECORDS_BY_FILE or not source:
        return source
    if not _has_active_signal(source, file):
        return source

    located: list[tuple[int, int, str, dict[str, str]]] = []
    file_crlf_mode: bool | None = None
    for rec in _RECORDS_BY_FILE[file]:
        crlf_hits = [] if rec["after_crlf"] == rec["after_lf"] else _find_all(source, rec["after_crlf"])
        lf_hits = _find_all(source, rec["after_lf"])
        if rec["after_lf"].startswith("\n") and crlf_hits:
            crlf_starts = set(crlf_hits)
            lf_hits = [idx for idx in lf_hits if idx - 1 not in crlf_starts]
        if len(lf_hits) + len(crlf_hits) != 1:
            raise ValueError(f"{FAIL}: missing, altered, or duplicate postimage {rec['id']}")
        use_crlf = len(crlf_hits) == 1
        if rec["after_crlf"] != rec["after_lf"]:
            if file_crlf_mode is None:
                file_crlf_mode = use_crlf
            elif file_crlf_mode != use_crlf:
                raise ValueError(f"{FAIL}: inconsistent record EOL {rec['id']}")
        start = crlf_hits[0] if use_crlf else lf_hits[0]
        after_len = len(rec["after_crlf"] if use_crlf else rec["after_lf"])
        located.append((start, start + after_len, rec["id"], rec))

    located.sort(key=lambda item: (item[0], item[1]))
    prev_end = -1
    effective_crlf = bool(file_crlf_mode)
    plan: list[tuple[int, int, str]] = []
    for start, end, rec_id, rec in located:
        if start < prev_end:
            raise ValueError(f"{FAIL}: overlapping postimage {rec_id}")
        prev_end = end
        plan.append((start, end, rec["before_crlf"] if effective_crlf else rec["before_lf"]))

    out_parts: list[str] = []
    cursor = 0
    for start, end, repl in plan:
        out_parts.append(source[cursor:start])
        out_parts.append(repl)
        cursor = end
    out_parts.append(source[cursor:])
    out = "".join(out_parts)

    if _has_active_signal(out, file):
        raise ValueError(f"{FAIL}: residual owned postimage ({file})")
    return out
