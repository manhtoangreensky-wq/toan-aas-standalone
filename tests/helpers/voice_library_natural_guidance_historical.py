"""Exact finite source inverse for Voice library natural guidance history."""

import hashlib
import json
from pathlib import Path
from typing import Optional

_FIXTURE_PATH = (
    Path(__file__).resolve().parents[1]
    / "fixtures"
    / "voice-library-natural-guidance-history.json"
)
_EXPECTED_FIXTURE_SHA256 = "610bf8d86bae89023f1430dc6b9ad53eba9e206992eeffa28a400bff4fda1ee9"
_SPEC_ID = "VOICE-NATURAL-LIBRARY-02"
_BASE_SHA = "32ae94bb718ac47f6a8e56ee5ee5dc7a73809e56"
_CURRENT_SOURCE_SHA = "38e10da30f267e255208d9d3f69a6964a42ada9e"
_TARGET_FILE = "static/portal/portal-i18n.js"
_BASE_SOURCE_SHA256 = "5c60899014bbabdb16bb7ef826a0c91b88a5efe00eae5f1c02ed5c61ed31ef53"
_CURRENT_SOURCE_SHA256 = "058a7fcfee025b484e929e9932d98dbd6f0bf3309b23719820afe0114e6c1605"
_BLOCK_START = "  const VOICE_UI_COPY_ROWS = ["
_BLOCK_END = "\n  ];"
_ERROR_MSG = "Unreviewed Voice library natural guidance history"
_LANGS = ("vi", "en", "zh")
_EXPECTED_KEYS = (
    "voiceUi.output.waiting",
    "voiceUi.output.help",
    "voiceUi.library.description",
    "voiceUi.library.emptyHelp",
    "voiceUi.library.read.loading.body",
    "voiceUi.library.read.guarded.body",
    "voiceUi.library.previewMetadata",
    "voiceUi.library.actionsDescription",
)


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _load_records() -> tuple[
    tuple[tuple[str, str, str, str, str], ...],
    tuple[str, ...],
]:
    canonical = _FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert _sha256(canonical) == _EXPECTED_FIXTURE_SHA256, _ERROR_MSG
    fixture = json.loads(canonical)
    assert fixture.get("spec_id") == _SPEC_ID, _ERROR_MSG
    assert fixture.get("base_sha") == _BASE_SHA, _ERROR_MSG
    assert fixture.get("current_source_sha") == _CURRENT_SOURCE_SHA, _ERROR_MSG
    assert fixture.get("file") == _TARGET_FILE, _ERROR_MSG
    assert fixture.get("base_source_sha256") == _BASE_SOURCE_SHA256, _ERROR_MSG
    assert fixture.get("current_source_sha256") == _CURRENT_SOURCE_SHA256, _ERROR_MSG
    records = fixture.get("records")
    assert isinstance(records, list) and len(records) == 8, _ERROR_MSG

    keys: list[str] = []
    pairs: list[tuple[str, str, str, str, str]] = []
    witnesses: list[str] = []
    befores: list[str] = []
    for row in records:
        assert row.get("file") == _TARGET_FILE, _ERROR_MSG
        key = row.get("key")
        assert isinstance(key, str) and key in _EXPECTED_KEYS, _ERROR_MSG
        keys.append(key)
        before, after = row.get("before"), row.get("after")
        assert isinstance(before, str) and isinstance(after, str), _ERROR_MSG
        assert before != after and before.endswith("\n") and after.endswith("\n"), _ERROR_MSG
        assert "\r" not in before and "\r" not in after, _ERROR_MSG
        assert before.count("\n") == 1 and after.count("\n") == 1, _ERROR_MSG
        assert _sha256(before) == row.get("before_sha256"), _ERROR_MSG
        assert _sha256(after) == row.get("after_sha256"), _ERROR_MSG
        bvals, avals = row.get("before_values"), row.get("after_values")
        assert isinstance(bvals, dict) and isinstance(avals, dict), _ERROR_MSG
        assert set(bvals) == set(_LANGS) and set(avals) == set(_LANGS), _ERROR_MSG
        assert all(
            isinstance(bvals[lang], str)
            and bvals[lang]
            and isinstance(avals[lang], str)
            and avals[lang]
            for lang in _LANGS
        ), _ERROR_MSG
        rel_key = key[len("voiceUi.") :]
        assert (
            before == f'    ["{rel_key}","{bvals["vi"]}","{bvals["en"]}","{bvals["zh"]}"],\n'
        ), _ERROR_MSG
        assert (
            after == f'    ["{rel_key}","{avals["vi"]}","{avals["en"]}","{avals["zh"]}"],\n'
        ), _ERROR_MSG
        changed = [avals[lang] for lang in _LANGS if avals[lang] != bvals[lang]]
        assert changed, _ERROR_MSG
        before_row, after_row = before.lstrip(" "), after.lstrip(" ")
        diff_idx = next(
            (i for i, (b_ch, a_ch) in enumerate(zip(before_row, after_row)) if b_ch != a_ch),
            min(len(before_row), len(after_row)),
        )
        partial_witness = after_row[: diff_idx + 1]
        assert partial_witness not in before, _ERROR_MSG
        witnesses.extend(changed)
        witnesses.append(partial_witness)
        befores.append(before)
        pairs.append((after, before, after.replace("\n", "\r\n"), before.replace("\n", "\r\n"), f'    ["{rel_key}",'))

    assert tuple(keys) == _EXPECTED_KEYS and len(set(keys)) == 8, _ERROR_MSG
    assert len(set(witnesses)) == len(witnesses), _ERROR_MSG
    assert not any(w in b for w in witnesses for b in befores), _ERROR_MSG
    return tuple(pairs), tuple(witnesses)


_PAIRS, _WITNESSES = _load_records()


def _check_span_eol(span: str, is_crlf: bool) -> None:
    if is_crlf:
        stripped = span.replace("\r\n", "")
        assert "\r" not in stripped and "\n" not in stripped, _ERROR_MSG
    else:
        assert "\r" not in span, _ERROR_MSG


def _find_owner_blocks(source: str) -> list[tuple[int, Optional[int]]]:
    blocks: list[tuple[int, Optional[int]]] = []
    pos = 0
    while True:
        idx = source.find(_BLOCK_START, pos)
        if idx == -1:
            break
        if idx == 0 or source[idx - 1] in ("\n", "\r"):
            close_idx = source.find(_BLOCK_END, idx + len(_BLOCK_START))
            if close_idx == -1:
                blocks.append((idx, None))
                break
            end = close_idx + len(_BLOCK_END)
            blocks.append((idx, end))
            pos = end
        else:
            pos = idx + 1
    return blocks


def voice_library_natural_historical_source(source: str, file: str) -> str:
    """Invert only the exact 8 approved Library02 rows inside VOICE_UI_COPY_ROWS."""
    if not isinstance(source, str) or not isinstance(file, str):
        raise TypeError("source and file must be str")
    if file != _TARGET_FILE:
        return source
    blocks = _find_owner_blocks(source)
    if not blocks:
        return source
    if not any(any(w in source[start:end] for w in _WITNESSES) for start, end in blocks):
        return source
    assert len(blocks) == 1 and blocks[0][1] is not None, _ERROR_MSG

    start, end = blocks[0]
    block = source[start:end]
    lf_counts = [block.count(after_lf) for after_lf, _, _, _, _ in _PAIRS]
    crlf_counts = [block.count(after_crlf) for _, _, after_crlf, _, _ in _PAIRS]
    if lf_counts == [1] * 8 and crlf_counts == [0] * 8:
        is_crlf = False
    elif lf_counts == [0] * 8 and crlf_counts == [1] * 8:
        is_crlf = True
    else:
        raise AssertionError(_ERROR_MSG)

    eol = "\r\n" if is_crlf else "\n"
    for after_lf, before_lf, after_crlf, before_crlf, row_prefix in _PAIRS:
        target = after_crlf if is_crlf else after_lf
        idx = block.find(target)
        assert idx > 0 and block[idx - 1] == "\n", _ERROR_MSG
        assert before_lf not in block and before_crlf not in block, _ERROR_MSG
        assert block.count(f"{eol}{row_prefix}") == 1, _ERROR_MSG
    _check_span_eol(block, is_crlf)

    reverted = block
    for after_lf, before_lf, after_crlf, before_crlf, _ in _PAIRS:
        reverted = reverted.replace(
            after_crlf if is_crlf else after_lf,
            before_crlf if is_crlf else before_lf,
            1,
        )
    assert not any(w in reverted for w in _WITNESSES), _ERROR_MSG
    return source[:start] + reverted + source[end:]
