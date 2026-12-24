from __future__ import annotations

from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
import re

from .public_auth_caption_historical import public_auth_caption_historical_source
from .utility_current_output_historical import utility_current_output_historical_source
from .voice_studio_default_label_historical import voice_studio_default_label_historical_source

RECOVERY_NATURAL_FAILURE_PREFIX = "FAIL:"
RECOVERY_NATURAL_SCHEMA = "recovery-natural-copy-source.v1"
RECOVERY_NATURAL_SPEC_ID = "RECOVERY-NATURAL-COPY"
RECOVERY_NATURAL_BASE_SHA = "bd2cddbd9c02577a63a77140c3992cf935c6e9c2"
RECOVERY_NATURAL_FIXTURE_LF_SHA256 = "2b61dd7ce4d267742ec3dc6a8f8ce4edd4cffc5485aefa6ec35155614531ee0e"
RECOVERY_NATURAL_FILES = (
    {
        "file": "static/portal/portal-i18n.js",
        "before_lf_sha256": "25fdd0a2501e3a928b60b51e52519d140045f3179a45465b819b46260296f4a1",
        "after_lf_sha256": "9ae7b436d42a05d4514e7f0d0df474d7da15e6f7b6706fb0560c4676ccc60e96",
        "before_bytes": 2890910,
        "after_bytes": 2891379,
        "record_count": 9,
    },
    {
        "file": "static/portal/portal.js",
        "before_lf_sha256": "7dfdb35d3454470799d6ed447c34287c141b4563f0d81ecec886ee7ebb09a4b9",
        "after_lf_sha256": "3b0fb181867bf42ec87daac154fc3683bed6b08143fd0f0a2cefc91b1ba6cc2b",
        "before_bytes": 4620602,
        "after_bytes": 4620844,
        "record_count": 4,
    },
)

_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "recovery-natural-copy-source.json"
_KNOWN_FILES = frozenset(entry["file"] for entry in RECOVERY_NATURAL_FILES)
_OWNED_SIGNALS: dict[str, tuple[str, ...]] = {
    "static/portal/portal-i18n.js": (
        '"access.recoveryTelegramTitle":',
        '"access.recoveryTelegramLabel":',
        '"access.primary.recoveryDescription": "Nhập địa chỉ thư điện tử đã dùng để tạo tài khoản."',
        '"access.field.recoveryEmail": "Địa chỉ thư điện tử"',
        '"access.help.recoveryEmail": "Sau khi gửi yêu cầu, hãy kiểm tra hộp thư đến và mục thư rác."',
        '"access.primary.recoveryDescription": "Enter the email address you used to create your account."',
        '"access.field.recoveryEmail": "Email address"',
        '"access.help.recoveryEmail": "After sending your request, check your inbox and spam folder."',
        '"access.primary.recoveryDescription": "请输入创建账户时使用的邮箱地址。"',
        '"access.field.recoveryEmail": "邮箱地址"',
        '"access.help.recoveryEmail": "提交请求后，请查看收件箱和垃圾邮件文件夹。"',
    ),
    "static/portal/portal.js": (
        'accessText("recoveryTelegramTitle"',
        'accessText("recoveryTelegramLabel"',
        'accessText("primary.recoveryDescription", "Nhập địa chỉ thư điện tử đã dùng để tạo tài khoản.")',
        'label: "Địa chỉ thư điện tử", labelKey: "access.field.recoveryEmail"',
        'help: "Sau khi gửi yêu cầu, hãy kiểm tra hộp thư đến và mục thư rác.", helpKey: "access.help.recoveryEmail"',
    ),
}

_cached_raw_bytes: bytes | None = None
_cached_compiled: dict[str, tuple[_CompiledRecord, ...]] | None = None
_recent_successes: list[tuple[str, str, dict[str, tuple[_CompiledRecord, ...]], str]] = []


@dataclass(frozen=True)
class _CompiledRecord:
    old: str
    old_crlf: str
    new: str
    new_crlf: str
    has_new_nl: bool
    pattern: re.Pattern[str] | None


def _fail(reason: str) -> ValueError:
    return ValueError(f"{RECOVERY_NATURAL_FAILURE_PREFIX} {reason}")


def _sha256_hex(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _has_owned_signal(source: str, file: str) -> bool:
    return any(sig in source for sig in _OWNED_SIGNALS[file])


def _remember_success(file: str, source: str, compiled: dict[str, tuple[_CompiledRecord, ...]], result: str) -> None:
    global _recent_successes
    kept = [
        entry
        for entry in _recent_successes
        if entry[2] is compiled and not (entry[0] == file and entry[1] == source)
    ]
    _recent_successes = [(file, source, compiled, result), *kept][:2]


def validate_recovery_natural_fixture(data: object) -> dict[str, tuple[_CompiledRecord, ...]]:
    if type(data) is not dict:
        raise _fail("recovery natural copy fixture must be an object")
    if (
        data.get("schema") != RECOVERY_NATURAL_SCHEMA
        or data.get("spec_id") != RECOVERY_NATURAL_SPEC_ID
        or data.get("base_sha") != RECOVERY_NATURAL_BASE_SHA
    ):
        raise _fail("recovery natural copy fixture envelope mismatch")
    files = data.get("files")
    if type(files) is not list or len(files) != len(RECOVERY_NATURAL_FILES):
        raise _fail("recovery natural copy fixture files metadata mismatch")
    for idx, (exp, got) in enumerate(zip(RECOVERY_NATURAL_FILES, files)):
        if (
            type(got) is not dict
            or got.get("file") != exp["file"]
            or got.get("before_lf_sha256") != exp["before_lf_sha256"]
            or got.get("after_lf_sha256") != exp["after_lf_sha256"]
            or type(got.get("before_bytes")) is not int or got.get("before_bytes") != exp["before_bytes"]
            or type(got.get("after_bytes")) is not int or got.get("after_bytes") != exp["after_bytes"]
            or type(got.get("record_count")) is not int or got.get("record_count") != exp["record_count"]
        ):
            raise _fail(f"recovery natural copy fixture file pin mismatch at index {idx}")
    records = data.get("records")
    if type(records) is not list or len(records) != 13:
        raise _fail("recovery natural copy fixture must contain exactly 13 records")
    grouped: dict[str, list[_CompiledRecord]] = {entry["file"]: [] for entry in RECOVERY_NATURAL_FILES}
    seen_before: set[tuple[str, str]] = set()
    seen_after: set[tuple[str, str]] = set()
    for idx, rec in enumerate(records):
        if type(rec) is not dict:
            raise _fail(f"invalid recovery fixture record at index {idx}")
        fn, old, new = rec.get("file"), rec.get("before"), rec.get("after")
        expected_fn = RECOVERY_NATURAL_FILES[0]["file"] if idx < 9 else RECOVERY_NATURAL_FILES[1]["file"]
        if type(fn) is not str or type(old) is not str or type(new) is not str:
            raise _fail(f"recovery fixture record {idx} fields must be primitive strings")
        if fn != expected_fn:
            raise _fail(f"recovery fixture record {idx} file order mismatch")
        if not old.strip() or not new.strip() or old == new:
            raise _fail(f"recovery fixture record {idx} must be nonempty and non-noop")
        if "\r" in old or "\r" in new:
            raise _fail(f"recovery fixture record {idx} must not contain CR")
        if (fn, old) in seen_before or (fn, new) in seen_after:
            raise _fail(f"duplicate recovery fixture record at index {idx}")
        seen_before.add((fn, old))
        seen_after.add((fn, new))
        has_nl = "\n" in new
        pat = re.compile(r"(?:\r+\n?|\n)".join(re.escape(part) for part in new.split("\n"))) if has_nl else None
        grouped[fn].append(_CompiledRecord(old, old.replace("\n", "\r\n"), new, new.replace("\n", "\r\n"), has_nl, pat))
    return {fn: tuple(recs) for fn, recs in grouped.items()}


def _load_compiled() -> dict[str, tuple[_CompiledRecord, ...]]:
    global _cached_raw_bytes, _cached_compiled
    try:
        raw_bytes = _FIXTURE_PATH.read_bytes()
    except OSError as exc:
        raise _fail("cannot read recovery natural copy fixture") from exc
    if type(raw_bytes) is not bytes:
        raise _fail("recovery natural copy fixture read must return bytes")
    if _cached_raw_bytes is not None and _cached_raw_bytes == raw_bytes and _cached_compiled is not None:
        return _cached_compiled
    try:
        raw_text = raw_bytes.decode("utf-8", errors="strict")
    except UnicodeDecodeError as exc:
        raise _fail("recovery natural copy fixture is not valid UTF-8") from exc
    if re.search(r"\r(?!\n)", raw_text):
        raise _fail("recovery natural copy fixture contains bare CR")
    normalized_lf = raw_text.replace("\r\n", "\n")
    if _sha256_hex(normalized_lf) != RECOVERY_NATURAL_FIXTURE_LF_SHA256:
        raise _fail("recovery natural copy fixture normalized-LF SHA-256 mismatch")
    try:
        data = json.loads(normalized_lf)
    except json.JSONDecodeError as exc:
        raise _fail("recovery natural copy fixture invalid JSON") from exc
    compiled = validate_recovery_natural_fixture(data)
    _cached_raw_bytes = raw_bytes
    _cached_compiled = compiled
    return compiled


def _check_boundary_cr(source: str, start: int, end: int) -> None:
    if start > 0 and source[start - 1] == "\r":
        raise _fail("lone CR before owned recovery block")
    if source[end : end + 1] == "\r" and source[end : end + 2] != "\r\n":
        raise _fail("bad CR after owned recovery block")


def _find_matches(source: str, rec: _CompiledRecord) -> list[tuple[int, int, str | None]]:
    hits: list[tuple[int, int, str | None]] = []
    if not rec.has_new_nl:
        idx = 0
        while (pos := source.find(rec.new, idx)) != -1:
            end = pos + len(rec.new)
            _check_boundary_cr(source, pos, end)
            hits.append((pos, end, None))
            idx = pos + 1
        return hits
    assert rec.pattern is not None
    pos = 0
    while (m := rec.pattern.search(source, pos)) is not None:
        start, end = m.start(), m.end()
        _check_boundary_cr(source, start, end)
        matched = m.group(0)
        eol = "\n" if matched == rec.new else "\r\n" if matched == rec.new_crlf else None
        if eol is None:
            raise _fail("mixed or invalid EOL inside owned recovery block")
        hits.append((start, end, eol))
        pos = start + 1
    return hits


def recovery_natural_historical_source(source: str, file: str) -> str:
    """Revert approved RECOVERY-NATURAL-COPY R1 spans back to BASE."""
    if type(source) is not str or type(file) is not str:
        raise TypeError(f"{RECOVERY_NATURAL_FAILURE_PREFIX} source and file must be primitive strings")
    if file == "static/portal/portal.js" and ('status.textContent = freeToolsText("json.toast.invalid"' in source or 'if (!inp) { if (out) out.value = ""; showToast(freeToolsText("codec.toast.emptyUrlDecode"' in source):
        source = utility_current_output_historical_source(source, file)
    source = voice_studio_default_label_historical_source(source, file)
    source = public_auth_caption_historical_source(source, file)
    if file not in _KNOWN_FILES or source == "" or not _has_owned_signal(source, file):
        return source
    compiled = _load_compiled()
    for idx, entry in enumerate(_recent_successes):
        if entry[0] == file and entry[1] == source and entry[2] is compiled:
            if idx != 0:
                _recent_successes.insert(0, _recent_successes.pop(idx))
            return entry[3]
    records = compiled[file]
    record_hits = [_find_matches(source, rec) for rec in records]
    total_hits = sum(len(hits) for hits in record_hits)
    chosen = [(rec, *hits[0]) for rec, hits in zip(records, record_hits) if len(hits) == 1]
    if len(chosen) != len(records) or total_hits != len(records):
        raise _fail("partial, missing, or duplicate owned recovery postimages")
    eols = {eol for _, _, _, eol in chosen if eol is not None}
    if any(rec.has_new_nl for rec in records) and len(eols) != 1:
        raise _fail("mixed EOL across owned multiline recovery records")
    for idx, (_rec, start, _end, _eol) in enumerate(chosen):
        if idx > 0 and start < chosen[idx - 1][2]:
            raise _fail("out-of-order or overlapping owned recovery postimages")
    chosen_eol = next(iter(eols), "\n")
    out = source
    for rec, start, end, _eol in reversed(chosen):
        out = out[:start] + (rec.old_crlf if chosen_eol == "\r\n" else rec.old) + out[end:]
    if _has_owned_signal(out, file):
        raise _fail("residual owned recovery signal after inversion")
    _remember_success(file, source, compiled, out)
    return out
