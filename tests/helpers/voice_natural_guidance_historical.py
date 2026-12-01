"""Exact finite source inverse for Voice natural guidance history, not current UI."""

import hashlib
import json
from pathlib import Path

_FIXTURE_PATH = (
    Path(__file__).resolve().parents[1]
    / "fixtures"
    / "voice-natural-guidance-history.json"
)
_EXPECTED_FIXTURE_SHA256 = (
    "ed14bf4c73401932c9125be0a123f7958709bdc759086de6d839be9479e982c3"
)
_SPEC_ID = "VOICE-NATURAL-GUIDANCE-01"
_BASE_SHA = "1d42e089ff752ac0845bc0595252bde36775521c"
_CURRENT_SOURCE_SHA = "70a4d5e12249d68170a3203327193902c4a4b7f0"
_TARGET_FILE = "static/portal/portal-i18n.js"
_BASE_SOURCE_SHA256 = (
    "06ca9e4d6a76c2e1a4c58322bc4f2977ee0bfc30b08bcb0c1515f85984b3ca2e"
)
_CURRENT_SOURCE_SHA256 = (
    "5c60899014bbabdb16bb7ef826a0c91b88a5efe00eae5f1c02ed5c61ed31ef53"
)
_ERROR_MSG = "Unreviewed Voice natural guidance history"
_LANGS = ("vi", "en", "zh")


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _load_records() -> tuple[
    tuple[tuple[str, str, str, str], ...],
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

    keys: set[str] = set()
    pairs: list[tuple[str, str, str, str]] = []
    witnesses: list[str] = []
    befores: list[str] = []
    for row in records:
        assert row.get("file") == _TARGET_FILE, _ERROR_MSG
        key = row.get("key")
        assert (
            isinstance(key, str)
            and key.startswith("voiceUi.field.")
            and key.endswith(".help")
        ), _ERROR_MSG
        keys.add(key)
        before, after = row.get("before"), row.get("after")
        assert isinstance(before, str) and isinstance(after, str), _ERROR_MSG
        assert before != after and before.endswith("\n") and after.endswith("\n"), _ERROR_MSG
        assert "\r" not in before and "\r" not in after, _ERROR_MSG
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
        changed = [avals[lang] for lang in _LANGS if avals[lang] != bvals[lang]]
        assert changed, _ERROR_MSG
        before_row, after_row = before.lstrip(" "), after.lstrip(" ")
        vi_prefix = f'["{key[len("voiceUi."):]}","'
        assert (
            before_row.startswith(vi_prefix) and after_row.startswith(vi_prefix)
        ), _ERROR_MSG
        vi_start = len(vi_prefix)
        vi_end = vi_start + len(avals["vi"])
        assert after_row[vi_start:vi_end] == avals["vi"], _ERROR_MSG
        diff_idx = next(
            (i for i, (b_ch, a_ch) in enumerate(zip(before_row, after_row)) if b_ch != a_ch),
            min(len(before_row), len(after_row)),
        )
        partial_witness = after_row[: diff_idx + 1]
        assert partial_witness not in before, _ERROR_MSG
        witnesses.extend(changed)
        witnesses.append(partial_witness)
        befores.append(before)
        pairs.append((after, before, after.replace("\n", "\r\n"), before.replace("\n", "\r\n")))

    assert len(keys) == 8 and len(set(witnesses)) == len(witnesses), _ERROR_MSG
    assert not any(w in b for w in witnesses for b in befores), _ERROR_MSG
    return tuple(pairs), tuple(witnesses)


_PAIRS, _WITNESSES = _load_records()


def _check_span_eol(span: str, is_crlf: bool) -> None:
    if is_crlf:
        stripped = span.replace("\r\n", "")
        assert "\r" not in stripped and "\n" not in stripped, _ERROR_MSG
    else:
        assert "\r" not in span, _ERROR_MSG


def voice_natural_guidance_historical_source(source: str, file: str) -> str:
    """Invert only the exact 8 approved VNG01 rows in portal-i18n.js."""
    if not isinstance(source, str) or not isinstance(file, str):
        raise TypeError("source and file must be str")
    if file != _TARGET_FILE:
        return source
    if not any(witness in source for witness in _WITNESSES):
        return source

    lf_counts = [source.count(after_lf) for after_lf, _, _, _ in _PAIRS]
    crlf_counts = [source.count(after_crlf) for _, _, after_crlf, _ in _PAIRS]
    if lf_counts == [1] * 8 and crlf_counts == [0] * 8:
        is_crlf = False
    elif lf_counts == [0] * 8 and crlf_counts == [1] * 8:
        is_crlf = True
    else:
        raise AssertionError(_ERROR_MSG)

    starts: list[int] = []
    ends: list[int] = []
    for after_lf, _, after_crlf, _ in _PAIRS:
        target = after_crlf if is_crlf else after_lf
        idx = source.find(target)
        assert idx == 0 or source[idx - 1] == "\n", _ERROR_MSG
        starts.append(idx)
        ends.append(idx + len(target))
    _check_span_eol(source[min(starts) : max(ends)], is_crlf)

    result = source
    for after_lf, before_lf, after_crlf, before_crlf in _PAIRS:
        result = result.replace(
            after_crlf if is_crlf else after_lf,
            before_crlf if is_crlf else before_lf,
            1,
        )
    assert not any(witness in result for witness in _WITNESSES), _ERROR_MSG
    return result
