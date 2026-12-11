"""Finite historical compatibility adapter for PUBLIC-LEGAL-PRIVACY-LOCALE-6A. Never loaded by the app."""
from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

_FAIL = "Unreviewed public legal/privacy locale history"
_APP_FILE = "app.py"
_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "public-legal-privacy-locale-6a-history.json"
_FIXTURE_LF_SHA256 = "fa4490eb5a51c58856870415b204f876d3db897c0fb36875434835a8bb944b0d"
_EXPECTED_SPEC_ID = "PUBLIC-LEGAL-PRIVACY-LOCALE-6A"
_EXPECTED_BASE_SHA = "318c29a9115217ad5db4c8ff7db5ef3cb6940a39"
_BEFORE_LF_SHA256 = "76bbab99028ff420a17283a17be19571a4e7953854c4334feb06ea9a36e4970f"
_AFTER_LF_SHA256 = "72585b4428cf5be27f949f4c84a174a18fb6073dab2c3c404c67126a6d57ae7b"
_EXPECTED_RECORDS = (
    (
        "public-page-locale-docstring",
        "44c7299706292d879a0ecb0e7e9454b07c710541f51187599c96297bcd72ba8e",
        "04e25a8cad7fdca7eaa314a7a8bae86ef390056493c03d30b3b99034ee55a29f",
    ),
    (
        "public-legal-privacy-locale-handoff",
        "d66d117ce44509b686260f87353ad4f4b5a17bb90bdcea95dd561e535c9ee598",
        "87aca58183ed2e776907f66d5fef4fff10d92216a51ca11c3757ebba215a4c66",
    ),
)
_DOC_SIGNAL_RE = re.compile(
    r"This\s+controls\s+presentation\s+for\s+reviewed\s+public\s+pages\s+only\."
)
_ELIF_SIGNAL_RE = re.compile(
    r"""\belif\s+normalized\s+in\s*[\{\(\[]\s*(?:["']/legal["']\s*,\s*["']/privacy["']|["']/privacy["']\s*,\s*["']/legal["'])\s*,?\s*[\}\)\]]\s*:"""
)

__all__ = ["public_legal_privacy_locale_6a_historical_source"]

def _sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()

def _sha256_lf_text(text: str) -> str:
    return _sha256_bytes(text.replace("\r\n", "\n").encode("utf-8"))

def _load_records() -> tuple[dict[str, str], ...]:
    raw_bytes = _FIXTURE_PATH.read_bytes().replace(b"\r\n", b"\n")
    if _sha256_bytes(raw_bytes) != _FIXTURE_LF_SHA256:
        raise ValueError(f"{_FAIL}: fixture checksum mismatch")
    fixture = json.loads(raw_bytes.decode("utf-8"))
    if not isinstance(fixture, dict):
        raise ValueError(f"{_FAIL}: invalid fixture root")
    if fixture.get("spec_id") != _EXPECTED_SPEC_ID:
        raise ValueError(f"{_FAIL}: invalid fixture spec_id")
    if fixture.get("base_sha") != _EXPECTED_BASE_SHA:
        raise ValueError(f"{_FAIL}: invalid fixture base_sha")
    files = fixture.get("files")
    if not isinstance(files, dict) or list(files.keys()) != [_APP_FILE]:
        raise ValueError(f"{_FAIL}: invalid fixture file keys")
    app_meta = files[_APP_FILE]
    if not isinstance(app_meta, dict):
        raise ValueError(f"{_FAIL}: invalid app.py fixture metadata")
    if app_meta.get("before_lf_sha256") != _BEFORE_LF_SHA256:
        raise ValueError(f"{_FAIL}: invalid fixture before_lf_sha256")
    if app_meta.get("after_lf_sha256") != _AFTER_LF_SHA256:
        raise ValueError(f"{_FAIL}: invalid fixture after_lf_sha256")
    raw_records = fixture.get("records")
    if not isinstance(raw_records, list) or len(raw_records) != len(_EXPECTED_RECORDS):
        raise ValueError(f"{_FAIL}: invalid fixture record count")
    records: list[dict[str, str]] = []
    for rec, (exp_id, exp_before_sha, exp_after_sha) in zip(raw_records, _EXPECTED_RECORDS):
        if not isinstance(rec, dict) or rec.get("id") != exp_id:
            raise ValueError(f"{_FAIL}: invalid fixture record id or order")
        if rec.get("file") != _APP_FILE:
            raise ValueError(f"{_FAIL}: unexpected fixture record file {rec.get('file')}")
        before = rec.get("before")
        after = rec.get("after")
        if not isinstance(before, str) or not isinstance(after, str) or before == after:
            raise ValueError(f"{_FAIL}: invalid fixture record text {exp_id}")
        if "\r" in before or "\r" in after:
            raise ValueError(f"{_FAIL}: fixture record must use LF {exp_id}")
        if (
            rec.get("before_sha256") != exp_before_sha
            or _sha256_bytes(before.encode("utf-8")) != exp_before_sha
        ):
            raise ValueError(f"{_FAIL}: before sha256 mismatch {exp_id}")
        if (
            rec.get("after_sha256") != exp_after_sha
            or _sha256_bytes(after.encode("utf-8")) != exp_after_sha
        ):
            raise ValueError(f"{_FAIL}: after sha256 mismatch {exp_id}")
        records.append({
            "id": exp_id,
            "before_lf": before,
            "before_crlf": before.replace("\n", "\r\n"),
            "after_lf": after,
            "after_crlf": after.replace("\n", "\r\n"),
        })
    return tuple(records)

_RECORDS = _load_records()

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

def _has_mixed_eol(source: str) -> bool:
    has_crlf = "\r\n" in source
    stripped = source.replace("\r\n", "")
    return (has_crlf and "\n" in stripped) or ("\r" in stripped)

def _has_active_signal(source: str) -> bool:
    if _DOC_SIGNAL_RE.search(source) or _ELIF_SIGNAL_RE.search(source):
        return True
    return any((rec["after_lf"] in source or rec["after_crlf"] in source) for rec in _RECORDS)

def public_legal_privacy_locale_6a_historical_source(source: str, file: str) -> str:
    """Invert exact PUBLIC-LEGAL-PRIVACY-LOCALE-6A deltas in app.py back to 318c29a9 or fail closed."""
    if not isinstance(source, str):
        raise TypeError(f"{_FAIL}: source must be str")
    if not isinstance(file, str):
        raise TypeError(f"{_FAIL}: file must be str")
    if file != _APP_FILE or not source:
        return source
    mixed_eol = _has_mixed_eol(source)
    source_lf_sha = _sha256_lf_text(source)
    if source_lf_sha == _BEFORE_LF_SHA256 and not mixed_eol:
        return source
    if not _has_active_signal(source):
        return source
    if mixed_eol:
        raise ValueError(f"{_FAIL}: mixed or unsupported EOL")
    file_is_crlf = "\r\n" in source
    plan: list[tuple[int, int, str]] = []
    prev_end = -1
    for rec in _RECORDS:
        lf_hits = _find_all(source, rec["after_lf"])
        crlf_hits = [] if rec["after_crlf"] == rec["after_lf"] else _find_all(source, rec["after_crlf"])
        if len(lf_hits) + len(crlf_hits) != 1:
            raise ValueError(f"{_FAIL}: missing, altered, or duplicate postimage {rec['id']}")
        use_crlf = len(crlf_hits) == 1
        if rec["after_crlf"] != rec["after_lf"] and use_crlf != file_is_crlf:
            raise ValueError(f"{_FAIL}: inconsistent record EOL {rec['id']}")
        start = crlf_hits[0] if use_crlf else lf_hits[0]
        length = len(rec["after_crlf"] if use_crlf else rec["after_lf"])
        if start < prev_end:
            raise ValueError(f"{_FAIL}: overlapping or out-of-order postimage {rec['id']}")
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
    if _has_active_signal(out):
        raise ValueError(f"{_FAIL}: residual owned postimage")
    if source_lf_sha != _AFTER_LF_SHA256 or _sha256_lf_text(out) != _BEFORE_LF_SHA256:
        raise ValueError(f"{_FAIL}: unreviewed app.py state")
    return out
