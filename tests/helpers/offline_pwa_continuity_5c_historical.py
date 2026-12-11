"""Finite historical compatibility adapter for OFFLINE-PWA-CONTINUITY-5C. Never loaded by the app."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import re

FAIL = "Unreviewed Offline PWA continuity 5c"
SPEC_ID = "OFFLINE-PWA-CONTINUITY-5C"
BASE_SHA = "ad6bccf3a5982854bf8a546fb71885428c959a55"
FIXTURE_LF_SHA256 = "08ffc8f0fdd03ad17c89abde355192ab85be0406906ebcd4f786170d20119c16"
JS_FILE = "static/portal/offline.js"
HTML_FILE = "static/portal/offline.html"
_TARGET_FILES = (JS_FILE, HTML_FILE)
_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "offline-pwa-continuity-5c-history.json"

_JS_SIGNALS = (
    "function getSafeContext",
    "const publicPaths",
    "function buildRetryHref",
    "function setRetryHref",
)
_HTML_OWNED_SIGNAL_RE = re.compile(
    r'\.offline-language-switcher\s+button\[aria-pressed="true"\]\s*\{[^}]*?\bbackground(?:-color)?\s*:\s*#0f766e(?![0-9a-fA-F])',
    re.IGNORECASE,
)
_HTML_OLD_SIGNAL_RE = re.compile(
    r'\.offline-language-switcher\s+button\[aria-pressed="true"\]\s*\{[^}]*?\bbackground(?:-color)?\s*:\s*#0d9488(?![0-9a-fA-F])',
    re.IGNORECASE,
)


def _sha256_lf(text: str) -> str:
    return hashlib.sha256(text.replace("\r\n", "\n").encode("utf-8")).hexdigest()


def _is_hex_sha256(value: object) -> bool:
    return isinstance(value, str) and len(value) == 64 and all(ch in "0123456789abcdef" for ch in value)


def _load_fixture() -> dict[str, dict[str, str]]:
    raw_text = _FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    if hashlib.sha256(raw_text.encode("utf-8")).hexdigest() != FIXTURE_LF_SHA256:
        raise ValueError(f"{FAIL}: fixture sha256 mismatch")

    payload = json.loads(raw_text)
    if not isinstance(payload, dict):
        raise ValueError(f"{FAIL}: fixture payload must be object")
    if payload.get("spec_id") != SPEC_ID:
        raise ValueError(f"{FAIL}: fixture spec_id mismatch")
    if payload.get("base_sha") != BASE_SHA:
        raise ValueError(f"{FAIL}: fixture base_sha mismatch")

    records = payload.get("records")
    files = payload.get("files")
    if not isinstance(records, list) or len(records) != 2:
        raise ValueError(f"{FAIL}: fixture must contain 2 records")
    if not isinstance(files, list) or len(files) != 2:
        raise ValueError(f"{FAIL}: fixture must contain 2 files")

    records_by_file: dict[str, dict[str, str]] = {}
    for rec in records:
        if not isinstance(rec, dict):
            raise ValueError(f"{FAIL}: fixture record must be object")
        rec_id = rec.get("id")
        rec_file = rec.get("file")
        before = rec.get("before")
        after = rec.get("after")
        before_sha = rec.get("before_sha256")
        after_sha = rec.get("after_sha256")
        if not all(isinstance(v, str) and v for v in (rec_id, rec_file, before, after, before_sha, after_sha)):
            raise ValueError(f"{FAIL}: malformed fixture record fields")
        if rec_file not in _TARGET_FILES or rec_file in records_by_file:
            raise ValueError(f"{FAIL}: unexpected or duplicate fixture record file")
        before_lf = before.replace("\r\n", "\n")
        after_lf = after.replace("\r\n", "\n")
        if before_lf == after_lf:
            raise ValueError(f"{FAIL}: fixture record before/after must differ")
        if _sha256_lf(before_lf) != before_sha or _sha256_lf(after_lf) != after_sha:
            raise ValueError(f"{FAIL}: fixture record hash mismatch for {rec_file}")
        records_by_file[rec_file] = {
            "id": rec_id,
            "file": rec_file,
            "before": before_lf,
            "after": after_lf,
            "before_sha256": before_sha,
            "after_sha256": after_sha,
        }

    seen_files: set[str] = set()
    for entry in files:
        if not isinstance(entry, dict):
            raise ValueError(f"{FAIL}: fixture file entry must be object")
        entry_file = entry.get("file")
        before_lf_sha = entry.get("before_lf_sha256")
        after_lf_sha = entry.get("after_lf_sha256")
        if entry_file not in _TARGET_FILES or entry_file in seen_files:
            raise ValueError(f"{FAIL}: unexpected or duplicate fixture file entry")
        if not (_is_hex_sha256(before_lf_sha) and _is_hex_sha256(after_lf_sha)):
            raise ValueError(f"{FAIL}: malformed file sha256 in fixture for {entry_file}")
        seen_files.add(entry_file)

    if set(records_by_file) != set(_TARGET_FILES) or seen_files != set(_TARGET_FILES):
        raise ValueError(f"{FAIL}: incomplete fixture coverage")
    return records_by_file


_RECORDS_BY_FILE = _load_fixture()


def _has_active_signal(source: str, file: str) -> bool:
    if file == JS_FILE:
        return any(signal in source for signal in _JS_SIGNALS)
    if file == HTML_FILE:
        return _HTML_OWNED_SIGNAL_RE.search(source) is not None
    return False


def _detect_eol(source: str, file: str) -> str:
    cr_count = source.count("\r")
    lf_count = source.count("\n")
    crlf_count = source.count("\r\n")
    if cr_count == 0:
        return "\n"
    if cr_count == lf_count and crlf_count == lf_count:
        return "\r\n"
    raise ValueError(f"{FAIL}: mixed EOL in {file}")


def offline_pwa_continuity_5c_historical_source(source: str, file: str) -> str:
    """Project finite 5c changes in offline.js and offline.html back to ad6bccf3 or fail closed."""
    if not isinstance(source, str):
        raise TypeError(f"{FAIL}: source must be str")
    if not isinstance(file, str):
        raise TypeError(f"{FAIL}: file must be str")
    if file not in _RECORDS_BY_FILE or not source:
        return source
    if not _has_active_signal(source, file):
        return source

    eol = _detect_eol(source, file)
    rec = _RECORDS_BY_FILE[file]
    before_eol = rec["before"].replace("\n", eol)
    after_eol = rec["after"].replace("\n", eol)

    match_index = source.find(after_eol)
    if match_index == -1:
        raise ValueError(f"{FAIL}: missing complete 5c postimage in {file}")
    if source.find(after_eol, match_index + 1) != -1:
        raise ValueError(f"{FAIL}: duplicate 5c postimage in {file}")
    if before_eol in source or (file == HTML_FILE and _HTML_OLD_SIGNAL_RE.search(source) is not None):
        raise ValueError(f"{FAIL}: mixed old and new 5c change in {file}")

    prefix = source[:match_index]
    suffix = source[match_index + len(after_eol):]
    projected = f"{prefix}{before_eol}{suffix}"
    if _has_active_signal(projected, file):
        raise ValueError(f"{FAIL}: residual 5c signal after inverse in {file}")
    return projected
