"""Finite historical compatibility adapter for STEP6-FINAL-LOCALE-AX/C12-RESUME-COPY. Never loaded by the app."""
from __future__ import annotations

import hashlib as _hashlib
import json as _json
from pathlib import Path as _Path
from types import MappingProxyType as _MappingProxyType
from tests.helpers.voice_script_history_historical import apply_voice_script_history_historical as _apply_voice_script_history_historical

from tests.helpers.voice_vault_duplicate_destination_historical import (
    apply_voice_vault_duplicate_destination_historical as _apply_voice_vault_duplicate_destination_historical,
)

SCHEMA_VERSION = "c12-resume-copy-history.v1"
SPEC_ID = "STEP6-FINAL-LOCALE-AX/C12-RESUME-COPY"
BASE_SHA = "d9675fdf93977195a7caecf765d4cec6de1c8975"
APPLICATION_PROPOSAL_SHA256 = "0804cee7c5dcf421d84946fffd94d827a5b792fd5a4bc019c9c951681ba0d403"
FIXTURE_FILE = "tests/fixtures/workspace-draft-resume-copy-history.json"
FIXTURE_SHA256 = "0ffb3ef45219c838cb523a3a2757e00dde00e90637fa4f49edb009e4478850ef"
FAIL = "Unreviewed C12 workspace draft resume copy"

_ROOT = _Path(__file__).resolve().parents[2]
_FIXTURE_PATH = _ROOT / FIXTURE_FILE
_INT_FILE = "static/portal/integration.js"
_I18N_FILE = "static/portal/portal-i18n.js"
_TOP_KEYS = frozenset({"schema_version", "spec_id", "base_sha", "application_proposal_sha256", "files", "records"})
_FILE_KEYS = frozenset({"file", "base_source_lf_sha256", "candidate_source_lf_sha256", "record_ids"})
_RECORD_KEYS = frozenset({"id", "file", "before", "after", "before_sha256", "after_sha256"})

_EXPECTED_FILE_SPECS = (
    (
        _INT_FILE,
        "8b3a27303ef97830654b8e26d05fb136a40733fb6033316843219db8b0756e56",
        "756dca6bc2f2c0cbe9552320024c490c7d7b3d5f81a8867f5b252e1a0e0b47fd",
        (
            "C12-resume-helper",
            "C12-resume-invalid-id",
            "C12-resume-feature-mismatch",
            "C12-resume-restore-first",
            "C12-resume-restore-final",
            "C12-resume-success",
        ),
    ),
    (
        _I18N_FILE,
        "a7786e2c5b4a960132f56ccc71f5b66eb5ccacedbc6b56828bd3a1fa636635c2",
        "5255288ce281581c7d246efb8a8912913a25dac37d6b25622eaa300ff5b35197",
        ("C12-resume-dictionary",),
    ),
)

_EXPECTED_RECORD_SPECS = (
    (
        "C12-resume-helper",
        _INT_FILE,
        "a1abe5a1c26635a095359bbb379e3094841f2fca217929c9fada15ffd8017b98",
        "e92a1c96c79f6df64cbb92345029ce19f777056465cb281d2aebebff9832896f",
    ),
    (
        "C12-resume-invalid-id",
        _INT_FILE,
        "352608d1afcb2f75d5a066f8d7a0c2cb8518d79dfd255365eada8df71cfebb6b",
        "17012d78542b88c84ce62bc1caa15ce98db16f258b3e8be337abdfe1f893182a",
    ),
    (
        "C12-resume-feature-mismatch",
        _INT_FILE,
        "1e497176b0ed68152a16daef05bd6b05e52d06a0cf9799d5551a20fa11ef29e1",
        "daf1bae677179c96545c5730fe965e1466c0a0439d366fc48f6b087a674f32a7",
    ),
    (
        "C12-resume-restore-first",
        _INT_FILE,
        "95e1ace015f1bd685459e606eecb835236763e05282ed737353db839ab2064d4",
        "e82d571203e8a84ab09d3c0d7b4f7c7756ed49ef3603254e9ddc6210ce687c6a",
    ),
    (
        "C12-resume-restore-final",
        _INT_FILE,
        "7426b3c3036ba5f98e208fe837042e0dbacc9c1c4400a9532baeea142a4ea59d",
        "99ef945801732133763632fdd235b7805c8a24c66d03ddb6de6724a6f33e07b7",
    ),
    (
        "C12-resume-success",
        _INT_FILE,
        "7fc548b065ec34975594c0d31b8fbd2f6b6d3a122f96831cc56fbb52480979c3",
        "15de386e4f857fc609661377a82c86532b45352fca2fb82c9e6e0dbbdcbadf9e",
    ),
    (
        "C12-resume-dictionary",
        _I18N_FILE,
        "56ac8d9aec78a68e02530522fdfe05e7a4f1830560fc6e7236827a9338f31018",
        "7cb2a630f0087ed7d895633338705d7d2cfd5905bf163ee4f9265cc1f22efad7",
    ),
)

_COMMON_KEYS = (
    "workspaceDrafts.resume.invalidId",
    "workspaceDrafts.resume.featureMismatch",
    "workspaceDrafts.resume.restoreEmpty",
    "workspaceDrafts.resume.resumed",
)
_OWNED_SIGNALS = {
    _INT_FILE: _COMMON_KEYS
    + (
        "workspaceDraftResumeText",
        "workspaceDrafts.resume.${key}",
        'throw new Error("Không tìm thấy bản nháp hợp lệ.',
        'throw new Error("Không thể mở bản nháp này',
        'throw new Error("Bản nháp này không có nội dung',
        'toast("Đã mở lại bản nháp.',
    ),
    _I18N_FILE: _COMMON_KEYS
    + (
        "WORKSPACE_DRAFT_RESUME_COPY_ROWS",
        "workspaceDrafts.resume.${row[0]}",
        '["invalidId", "Không tìm thấy bản nháp hợp lệ. Vui lòng mở lại bản nháp và thử lại."',
        '["featureMismatch", "Không thể mở',
        '["restoreEmpty", "Bản nháp này',
        '["resumed", "Đã mở lại',
        "Unable to find a valid draft. Please reopen the draft and try again.",
        "This draft cannot be opened with the current tool.",
        "This draft has no suitable content to reopen.",
        "This draft has been reopened. Please select your files again, review the pricing, and check your choices before continuing. Processing has not started automatically.",
        "未找到有效的草稿。请重新打开草稿后再试。",
        "无法使用当前工具打开此草稿。",
        "此草稿没有适合重新打开的内容。",
        "草稿已重新打开。继续前请重新选择文件、查看报价并检查各项选择。处理尚未自动开始。",
    ),
}

__all__ = [
    "SCHEMA_VERSION",
    "SPEC_ID",
    "BASE_SHA",
    "APPLICATION_PROPOSAL_SHA256",
    "FIXTURE_FILE",
    "FIXTURE_SHA256",
    "FAIL",
    "FILE_PINS",
    "RECORDS",
    "apply_workspace_draft_resume_copy_historical",
]

def _sha256_text(text: str) -> str:
    return _hashlib.sha256(text.encode("utf-8")).hexdigest()

def _validate_fixture_payload(payload: object) -> tuple[_MappingProxyType, tuple[_MappingProxyType, ...]]:
    if not isinstance(payload, dict) or frozenset(payload.keys()) != _TOP_KEYS:
        raise ValueError(f"{FAIL}: invalid fixture envelope")
    if payload["schema_version"] != SCHEMA_VERSION or payload["spec_id"] != SPEC_ID:
        raise ValueError(f"{FAIL}: schema or spec mismatch")
    if payload["base_sha"] != BASE_SHA or payload["application_proposal_sha256"] != APPLICATION_PROPOSAL_SHA256:
        raise ValueError(f"{FAIL}: base or proposal sha mismatch")
    files = payload["files"]
    if not isinstance(files, list) or len(files) != len(_EXPECTED_FILE_SPECS):
        raise ValueError(f"{FAIL}: files pin count mismatch")
    file_pins: dict[str, _MappingProxyType] = {}
    for entry, (exp_file, exp_base, exp_cand, exp_ids) in zip(files, _EXPECTED_FILE_SPECS):
        if not isinstance(entry, dict) or frozenset(entry.keys()) != _FILE_KEYS:
            raise ValueError(f"{FAIL}: invalid file pin keys")
        if entry["file"] != exp_file:
            raise ValueError(f"{FAIL}: file pin path mismatch")
        if entry["base_source_lf_sha256"] != exp_base or entry["candidate_source_lf_sha256"] != exp_cand:
            raise ValueError(f"{FAIL}: file pin sha mismatch")
        rec_ids = entry["record_ids"]
        if not isinstance(rec_ids, list) or not all(isinstance(r, str) for r in rec_ids) or tuple(rec_ids) != exp_ids:
            raise ValueError(f"{FAIL}: file pin record_ids mismatch")
        file_pins[exp_file] = _MappingProxyType(
            {
                "file": exp_file,
                "base_source_lf_sha256": exp_base,
                "candidate_source_lf_sha256": exp_cand,
                "record_ids": exp_ids,
            }
        )
    records = payload["records"]
    if not isinstance(records, list) or len(records) != len(_EXPECTED_RECORD_SPECS):
        raise ValueError(f"{FAIL}: record count mismatch")
    frozen: list[_MappingProxyType] = []
    for rec, (exp_id, exp_file, exp_before_sha, exp_after_sha) in zip(records, _EXPECTED_RECORD_SPECS):
        if not isinstance(rec, dict) or frozenset(rec.keys()) != _RECORD_KEYS:
            raise ValueError(f"{FAIL}: invalid record keys")
        if rec["id"] != exp_id or rec["file"] != exp_file:
            raise ValueError(f"{FAIL}: record order or file mismatch")
        before = rec["before"]
        after = rec["after"]
        if not isinstance(before, str) or not isinstance(after, str) or before == after:
            raise ValueError(f"{FAIL}: invalid record text")
        if "\r" in before or "\r" in after or not before.endswith("\n") or not after.endswith("\n"):
            raise ValueError(f"{FAIL}: record blocks must use LF with trailing LF")
        if rec["before_sha256"] != exp_before_sha or _sha256_text(before) != exp_before_sha:
            raise ValueError(f"{FAIL}: record before checksum mismatch")
        if rec["after_sha256"] != exp_after_sha or _sha256_text(after) != exp_after_sha:
            raise ValueError(f"{FAIL}: record after checksum mismatch")
        frozen.append(_MappingProxyType(dict(rec)))
    return _MappingProxyType(file_pins), tuple(frozen)

def _parse_fixture_bytes(raw: bytes) -> tuple[_MappingProxyType, tuple[_MappingProxyType, ...]]:
    if not isinstance(raw, (bytes, bytearray)):
        raise ValueError(f"{FAIL}: fixture bytes required")
    if _hashlib.sha256(raw).hexdigest() != FIXTURE_SHA256:
        raise ValueError(f"{FAIL}: fixture sha256 mismatch")
    try:
        payload = _json.loads(bytes(raw).decode("utf-8"))
    except (UnicodeDecodeError, _json.JSONDecodeError) as exc:
        raise ValueError(f"{FAIL}: invalid fixture json") from exc
    return _validate_fixture_payload(payload)

def _load_fixture(path: _Path = _FIXTURE_PATH) -> tuple[_MappingProxyType, tuple[_MappingProxyType, ...]]:
    if not path.is_file():
        raise FileNotFoundError(f"{FAIL}: missing fixture {path}")
    return _parse_fixture_bytes(path.read_bytes())

def _build_records_by_file(records: tuple[_MappingProxyType, ...]) -> dict[str, tuple[dict[str, str], ...]]:
    grouped: dict[str, list[dict[str, str]]] = {_INT_FILE: [], _I18N_FILE: []}
    for rec in records:
        grouped[rec["file"]].append(
            {
                "id": rec["id"],
                "before": rec["before"],
                "after": rec["after"],
                "before_crlf": rec["before"].replace("\n", "\r\n"),
                "after_crlf": rec["after"].replace("\n", "\r\n"),
            }
        )
    return {path: tuple(items) for path, items in grouped.items()}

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

def _has_owned_signal(file: str, text: str) -> bool:
    return any(sig in text for sig in _OWNED_SIGNALS[file])

FILE_PINS, RECORDS = _load_fixture()
_RECORDS_BY_FILE = _build_records_by_file(RECORDS)

def apply_workspace_draft_resume_copy_historical(source: str, file: str) -> str:
    """Invert finite STEP6-FINAL-LOCALE-AX/C12-RESUME-COPY changes back to d9675fdf or fail closed."""
    if not isinstance(source, str):
        raise TypeError(f"{FAIL}: source must be str")
    if not isinstance(file, str):
        raise TypeError(f"{FAIL}: file must be str")
    if file not in FILE_PINS or not source:
        return source
    if type(source) is str and type(file) is str:
        source = _apply_voice_script_history_historical(source, file)
    source = _apply_voice_vault_duplicate_destination_historical(source, file)
    records = _RECORDS_BY_FILE[file]
    matches: list[tuple[int, int, str]] = []
    eols: set[str] = set()
    for rec in records:
        after_lf = rec["after"]
        after_crlf = rec["after_crlf"]
        lf_hits = _find_all(source, after_lf)
        crlf_hits = _find_all(source, after_crlf)
        if len(lf_hits) + len(crlf_hits) > 1:
            raise ValueError(f"{FAIL}: duplicate owned postimage for {rec['id']}")
        if lf_hits:
            pos = lf_hits[0]
            matches.append((pos, pos + len(after_lf), rec["before"]))
            eols.add("lf")
        elif crlf_hits:
            pos = crlf_hits[0]
            matches.append((pos, pos + len(after_crlf), rec["before_crlf"]))
            eols.add("crlf")
    if not matches:
        if _has_owned_signal(file, source):
            raise ValueError(f"{FAIL}: unreviewed C12 mutation in {file}")
        return source
    if len(matches) != len(records):
        raise ValueError(f"{FAIL}: partial C12 postimage in {file}")
    if len(eols) > 1:
        raise ValueError(f"{FAIL}: mixed EOL across owned spans in {file}")
    for prev, cur in zip(matches, matches[1:]):
        if prev[1] > cur[0]:
            raise ValueError(f"{FAIL}: out-of-order or overlapping owned records in {file}")
    parts: list[str] = []
    cursor = 0
    for start, end, replacement in matches:
        parts.append(source[cursor:start])
        parts.append(replacement)
        cursor = end
    parts.append(source[cursor:])
    reverted = "".join(parts)
    if _has_owned_signal(file, reverted):
        raise ValueError(f"{FAIL}: residual owned C12 signal in {file}")
    return reverted
