from __future__ import annotations

from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
import re

PUBLIC_AUTH_PLACEHOLDER_FAILURE_PREFIX = "FAIL:"
PUBLIC_AUTH_PLACEHOLDER_SCHEMA = "public-auth-placeholder-source.v1"
PUBLIC_AUTH_PLACEHOLDER_SPEC_ID = "C09-PUBLIC-AUTH-PLACEHOLDER-CONTRAST"
PUBLIC_AUTH_PLACEHOLDER_BASE_SHA = "e896afbb0a5a90edef75f96564a49f4de42e8eaf"
PUBLIC_AUTH_PLACEHOLDER_TARGET_FILE = "static/portal/portal-theme.css"
PUBLIC_AUTH_PLACEHOLDER_BEFORE_LF_SHA256 = "a15009992d79e7ba83146975a88671fd3e4678af18b3631eaec576a8e9090171"
PUBLIC_AUTH_PLACEHOLDER_AFTER_LF_SHA256 = "178c43c9d4c52e23c3ea9767c8f2b34cb874ec4901859d058faf993e84ff27a5"
PUBLIC_AUTH_PLACEHOLDER_BEFORE_BYTES = 890815
PUBLIC_AUTH_PLACEHOLDER_AFTER_BYTES = 891053
PUBLIC_AUTH_PLACEHOLDER_FIXTURE_LF_SHA256 = "5adff7c6daa9e882d849dc7a802bf9a38cff91b4481db486796d62407c681b57"
PUBLIC_AUTH_PLACEHOLDER_MAX_MEMO = 2
PUBLIC_AUTH_PLACEHOLDER_OWNED_SIGNALS = (
    'html:not([data-portal-theme="dark"]) .portal-auth-page--access form:is(',
    ".portal-auth-page--access form:is([data-portal-route=",
    'form:is([data-portal-route="/login"], [data-portal-route="/register"], [data-portal-route="/password-recovery"])',
)

_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "public-auth-placeholder-source.json"
_LONE_CR_RE = re.compile(r"\r(?!\n)")
_cached_raw_bytes: bytes | None = None
_cached_compiled: _CompiledRecord | None = None
_result_memo: dict[str, str] = {}


@dataclass(frozen=True)
class _CompiledRecord:
    old: str
    old_crlf: str
    new: str
    new_crlf: str
    pattern: re.Pattern[str]


def _fail(reason: str) -> ValueError:
    return ValueError(f"{PUBLIC_AUTH_PLACEHOLDER_FAILURE_PREFIX} {reason}")


def _fail_clear(reason: str) -> ValueError:
    global _cached_raw_bytes, _cached_compiled
    _cached_raw_bytes = None
    _cached_compiled = None
    _result_memo.clear()
    return _fail(reason)


def _has_owned_signal(text: str) -> bool:
    return any(signal in text for signal in PUBLIC_AUTH_PLACEHOLDER_OWNED_SIGNALS)


def _load_compiled() -> _CompiledRecord:
    global _cached_raw_bytes, _cached_compiled
    try:
        raw_bytes = _FIXTURE_PATH.read_bytes()
    except OSError as exc:
        raise _fail_clear("cannot read public auth placeholder fixture") from exc
    if type(raw_bytes) is not bytes:
        raise _fail_clear("public auth placeholder fixture read did not return bytes")
    if _cached_raw_bytes is not None and _cached_raw_bytes == raw_bytes and _cached_compiled is not None:
        return _cached_compiled
    try:
        text = raw_bytes.decode("utf-8", errors="strict")
    except UnicodeDecodeError as exc:
        raise _fail_clear("public auth placeholder fixture invalid UTF-8") from exc
    if _LONE_CR_RE.search(text):
        raise _fail_clear("public auth placeholder fixture contains lone CR")
    normalized_lf = text.replace("\r\n", "\n")
    if hashlib.sha256(normalized_lf.encode("utf-8")).hexdigest() != PUBLIC_AUTH_PLACEHOLDER_FIXTURE_LF_SHA256:
        raise _fail_clear("public auth placeholder fixture LF SHA-256 mismatch")
    try:
        data = json.loads(normalized_lf)
    except json.JSONDecodeError as exc:
        raise _fail_clear("public auth placeholder fixture invalid JSON") from exc
    if (
        type(data) is not dict
        or data.get("schema") != PUBLIC_AUTH_PLACEHOLDER_SCHEMA
        or data.get("spec_id") != PUBLIC_AUTH_PLACEHOLDER_SPEC_ID
        or data.get("base_sha") != PUBLIC_AUTH_PLACEHOLDER_BASE_SHA
        or data.get("file") != PUBLIC_AUTH_PLACEHOLDER_TARGET_FILE
        or data.get("before_lf_sha256") != PUBLIC_AUTH_PLACEHOLDER_BEFORE_LF_SHA256
        or data.get("after_lf_sha256") != PUBLIC_AUTH_PLACEHOLDER_AFTER_LF_SHA256
        or type(data.get("before_bytes")) is not int
        or data.get("before_bytes") != PUBLIC_AUTH_PLACEHOLDER_BEFORE_BYTES
        or type(data.get("after_bytes")) is not int
        or data.get("after_bytes") != PUBLIC_AUTH_PLACEHOLDER_AFTER_BYTES
        or type(data.get("records")) is not list
        or len(data["records"]) != 1
    ):
        raise _fail_clear("public auth placeholder fixture envelope mismatch")
    rec = data["records"][0]
    if type(rec) is not dict:
        raise _fail_clear("public auth placeholder fixture record invalid")
    before, after = rec.get("before"), rec.get("after")
    if (
        type(before) is not str
        or type(after) is not str
        or before == ""
        or after == ""
        or before == after
        or "\r" in before
        or "\r" in after
        or "\n" not in after
    ):
        raise _fail_clear("public auth placeholder fixture record invalid")
    compiled = _CompiledRecord(
        old=before,
        old_crlf=before.replace("\n", "\r\n"),
        new=after,
        new_crlf=after.replace("\n", "\r\n"),
        pattern=re.compile(r"(?:\r\n|\r|\n)".join(re.escape(part) for part in after.split("\n"))),
    )
    _cached_raw_bytes = raw_bytes
    _cached_compiled = compiled
    _result_memo.clear()
    return compiled


def _check_boundary_cr(source: str, start: int, end: int) -> None:
    if start > 0 and source[start - 1] == "\r":
        raise _fail("lone CR before owned block")
    if source[end : end + 1] == "\r" and source[end : end + 2] != "\r\n":
        raise _fail("bad CR after owned block")


def _find_matches(source: str, rec: _CompiledRecord) -> list[tuple[int, int, str]]:
    hits: list[tuple[int, int, str]] = []
    pos = 0
    while (m := rec.pattern.search(source, pos)) is not None:
        start, end = m.start(), m.end()
        _check_boundary_cr(source, start, end)
        matched = m.group(0)
        eol = "\n" if matched == rec.new else "\r\n" if matched == rec.new_crlf else None
        if eol is None:
            raise _fail("mixed or invalid EOL inside owned block")
        hits.append((start, end, eol))
        pos = start + 1
    return hits


def public_auth_placeholder_historical_source(source: str, file: str) -> str:
    """Revert approved C09-PUBLIC-AUTH-PLACEHOLDER-CONTRAST CSS change back to BASE."""
    if type(source) is not str or type(file) is not str:
        raise TypeError(f"{PUBLIC_AUTH_PLACEHOLDER_FAILURE_PREFIX} source and file must be primitive strings")
    if file != PUBLIC_AUTH_PLACEHOLDER_TARGET_FILE or source == "" or not _has_owned_signal(source):
        return source
    rec = _load_compiled()
    if source in _result_memo:
        out = _result_memo.pop(source)
        _result_memo[source] = out
        return out
    hits = _find_matches(source, rec)
    if len(hits) == 0:
        raise _fail("residual owned signal without complete postimage")
    if len(hits) > 1:
        raise _fail("duplicate owned postimage")
    start, end, eol = hits[0]
    out = source[:start] + (rec.old_crlf if eol == "\r\n" else rec.old) + source[end:]
    if _has_owned_signal(out):
        raise _fail("residual owned signal after inversion")
    if len(_result_memo) >= PUBLIC_AUTH_PLACEHOLDER_MAX_MEMO:
        _result_memo.pop(next(iter(_result_memo)))
    _result_memo[source] = out
    return out
