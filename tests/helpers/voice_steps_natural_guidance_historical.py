"""Exact finite source inverse for Voice steps natural guidance history."""

import hashlib
import json
from pathlib import Path
import re
from typing import Optional

_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "voice-steps-natural-guidance-history.json"
_EXPECTED_FIXTURE_SHA256 = "1b137032ca00cdd1ac0703a3d921cd46a8266ed701642e472358fa5a16d0c24d"
_SPEC_ID = "VOICE-NATURAL-STEPS-03"
_BASE_SHA = "363ec327e1fd409cd43576add658b52acb5da5c5"
_TARGET_FILE = "static/portal/portal-i18n.js"
_BASE_SOURCE_SHA256 = "058a7fcfee025b484e929e9932d98dbd6f0bf3309b23719820afe0114e6c1605"
_CURRENT_SOURCE_SHA256 = "72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de"
_BLOCK_START = "  const VOICE_UI_COPY_ROWS = ["
_BLOCK_END = "\n  ];"
_ERROR_MSG = "Unreviewed Voice steps natural guidance history"
_LANGS = ("vi", "en", "zh")
_FIXTURE_KEYS = {"spec_id", "base_sha", "file", "base_source_sha256", "current_source_sha256", "records"}
_ROW_KEYS = {"file", "key", "before", "after", "before_sha256", "after_sha256", "before_values", "after_values"}
_EXPECTED_ROW_HASHES = {
    "voiceUi.form.draft": ("b60f0a5245d270c86a642cd25d4898ca73b3c9ee8fdcc86079b915c78f293f0c", "9053149300dac09b337423b17b533dfc13ea5e56514386c8dea5acf0ccfb5e26"),
    "voiceUi.form.guarded": ("47807ef27a8d7d70fe8c863ca27e9e665bea9c91c44578c4cd54167a7cf29840", "9f257fd8ba2ec3b91ef4d70670f7887165df6c883b29f55c6c52b5b568ba2169"),
    "voiceUi.form.processingNote": ("c736ed910850d8fb14bcf2fb6df317432412f84b5b2b0d0803554e0c5d887260", "99b66c327327392920e795a8f893961618f185c0f59e6ec4b124ec7e2434bab8"),
    "voiceUi.form.textCountNote": ("76ec9398b2d3cdcb66ababd92732d23fefa7d29a7066636ed1d8feecf89e3c43", "58676dbee193d8e6c11c63f25cec53aa04eb4f4475a40feec3e53d38a5768719"),
    "voiceUi.clone.step.sample": ("bb99cb364da4d891cbba6e2f554142b9461bf1856d9b980dfa8f02423dfda4cb", "adc074c112f1d76c5f782687613175e7335ab2c210e2ba918c1f38823b07b7b7"),
    "voiceUi.clone.step.name": ("a34cc2c6ad1997808c343666f5bbcc4707ec2a3f450e4cd7b63643020ed67978", "3e5b5ec76becf13c287123089ebfe3b2e36c0834103f2a8b6703ccc12d147c9c"),
    "voiceUi.clone.step.preview": ("78a5b3af91a8736bb333356c80596855fca44f3e00c993e6ce1ebcb1583b8730", "66bc6515f84b9e37dff36626e75211bbc03d6bacdbccfa2c8c34d500a17f3432"),
    "voiceUi.clone.step.save": ("5a021f7d3bdff6790a9ced408e820dfbb8887a7af7f76361e1b4ca03f28699da", "fc7e17174066dec79444ea30d09135965728cf8fd1178d227e3738191be41aa7"),
    "voiceUi.clone.step.back": ("7093629979c282c3e49dea65843eb888ea224cc83e0f3fa24595bae76481131d", "c0e8ffdfdefc9da46daa4c1f5227c2f9f7631a08b815825fb81ba736d1eaa128"),
    "voiceUi.clone.stepsGuarded": ("2df25719b61a420399a30862207f93857a70f1228fa750f3ec33689228d7965f", "34c10117b0557986a91d2314393b7d0e81385aedab5ac8269ebdbb631a8886e7"),
    "voiceUi.stt.output.waiting": ("9a3df6519cb633bac5d073d9e08741e20614e94ad71a8d8e5979b6b66832ea36", "c2d3b4bdbde6ce1ced6a00df12b2f3b14bbeaf753618bd69a193c6e30a6e7982"),
}
_REL_KEYS = tuple(key[len("voiceUi.") :] for key in _EXPECTED_ROW_HASHES)
_KEY_RE = re.compile(r'\[(["\'])(?:' + "|".join(re.escape(k) for k in _REL_KEYS) + r')\1\s*(?:,|\])')
_SOURCE_MEMO_LIMIT = 2
_source_memo: list[tuple[str, str]] = []


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _format_row(rel_key: str, values: dict[str, str]) -> str:
    encoded = ",".join(json.dumps(values[lang], ensure_ascii=False) for lang in _LANGS)
    return f'    [{json.dumps(rel_key, ensure_ascii=False)},{encoded}],\n'


def _load_records() -> tuple[tuple[tuple[str, str, str, str, str], ...], tuple[str, ...]]:
    canonical = _FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert _sha256(canonical) == _EXPECTED_FIXTURE_SHA256, _ERROR_MSG
    fixture = json.loads(canonical)
    assert isinstance(fixture, dict) and set(fixture) == _FIXTURE_KEYS, _ERROR_MSG
    assert fixture.get("spec_id") == _SPEC_ID and fixture.get("base_sha") == _BASE_SHA, _ERROR_MSG
    assert fixture.get("file") == _TARGET_FILE, _ERROR_MSG
    assert fixture.get("base_source_sha256") == _BASE_SOURCE_SHA256, _ERROR_MSG
    assert fixture.get("current_source_sha256") == _CURRENT_SOURCE_SHA256, _ERROR_MSG
    records = fixture.get("records")
    assert isinstance(records, list) and len(records) == 11, _ERROR_MSG

    keys: list[str] = []
    pairs: list[tuple[str, str, str, str, str]] = []
    witnesses: list[str] = []
    befores: list[str] = []
    for row in records:
        assert isinstance(row, dict) and set(row) == _ROW_KEYS, _ERROR_MSG
        assert row.get("file") == _TARGET_FILE, _ERROR_MSG
        key = row.get("key")
        assert isinstance(key, str) and key in _EXPECTED_ROW_HASHES, _ERROR_MSG
        keys.append(key)
        before, after = row.get("before"), row.get("after")
        assert isinstance(before, str) and isinstance(after, str), _ERROR_MSG
        assert before != after and before.endswith("\n") and after.endswith("\n"), _ERROR_MSG
        assert "\r" not in before and "\r" not in after, _ERROR_MSG
        assert before.count("\n") == 1 and after.count("\n") == 1, _ERROR_MSG
        exp_before_sha, exp_after_sha = _EXPECTED_ROW_HASHES[key]
        assert _sha256(before) == row.get("before_sha256") == exp_before_sha, _ERROR_MSG
        assert _sha256(after) == row.get("after_sha256") == exp_after_sha, _ERROR_MSG
        bvals, avals = row.get("before_values"), row.get("after_values")
        assert isinstance(bvals, dict) and isinstance(avals, dict), _ERROR_MSG
        assert set(bvals) == set(_LANGS) and set(avals) == set(_LANGS), _ERROR_MSG
        assert all(
            isinstance(bvals[lang], str) and bvals[lang] and isinstance(avals[lang], str) and avals[lang] and avals[lang] != bvals[lang]
            for lang in _LANGS
        ), _ERROR_MSG
        rel_key = key[len("voiceUi.") :]
        assert before == _format_row(rel_key, bvals) and after == _format_row(rel_key, avals), _ERROR_MSG
        before_row, after_row = before.lstrip(" "), after.lstrip(" ")
        diff_idx = next(
            (i for i, (b_ch, a_ch) in enumerate(zip(before_row, after_row)) if b_ch != a_ch),
            min(len(before_row), len(after_row)),
        )
        partial_witness = after_row[: diff_idx + 1]
        assert "\n" not in partial_witness and "\r" not in partial_witness, _ERROR_MSG
        assert partial_witness not in before, _ERROR_MSG
        witnesses.extend(avals[lang] for lang in _LANGS)
        witnesses.append(partial_witness)
        befores.append(before)
        pairs.append((after, before, after.replace("\n", "\r\n"), before.replace("\n", "\r\n"), f'    ["{rel_key}",'))

    assert tuple(keys) == tuple(_EXPECTED_ROW_HASHES) and len(set(keys)) == 11, _ERROR_MSG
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


def _invert_owned_historical_source(source: str) -> str:
    blocks = _find_owner_blocks(source)
    active = any(
        after_lf in source or after_crlf in source
        for after_lf, _, after_crlf, _, _ in _PAIRS
    ) or any(any(w in source[start:end] for w in _WITNESSES) for start, end in blocks)
    if not active:
        return source
    assert "\r" not in source.replace("\r\n", ""), _ERROR_MSG
    assert len(blocks) == 1 and blocks[0][1] is not None, _ERROR_MSG

    start, end = blocks[0]
    block = source[start:end]
    lf_counts = [block.count(after_lf) for after_lf, _, _, _, _ in _PAIRS]
    crlf_counts = [block.count(after_crlf) for _, _, after_crlf, _, _ in _PAIRS]
    if lf_counts == [1] * 11 and crlf_counts == [0] * 11:
        is_crlf = False
    elif lf_counts == [0] * 11 and crlf_counts == [1] * 11:
        is_crlf = True
    else:
        raise AssertionError(_ERROR_MSG)

    eol = "\r\n" if is_crlf else "\n"
    for after_lf, before_lf, after_crlf, before_crlf, row_prefix in _PAIRS:
        target = after_crlf if is_crlf else after_lf
        other = after_lf if is_crlf else after_crlf
        idx = block.find(target)
        assert idx > 0 and block[idx - 1] == "\n", _ERROR_MSG
        assert before_lf not in block and before_crlf not in block, _ERROR_MSG
        assert block.count(f"{eol}{row_prefix}") == 1, _ERROR_MSG
        assert source.count(target) == 1 and other not in source, _ERROR_MSG
    assert len(_KEY_RE.findall(block)) == 11, _ERROR_MSG
    _check_span_eol(block, is_crlf)

    reverted = block
    for after_lf, before_lf, after_crlf, before_crlf, _ in _PAIRS:
        reverted = reverted.replace(after_crlf if is_crlf else after_lf, before_crlf if is_crlf else before_lf, 1)
    assert not any(w in reverted for w in _WITNESSES), _ERROR_MSG
    return source[:start] + reverted + source[end:]


def voice_steps_natural_historical_source(source: str, file: str) -> str:
    """Invert only the exact 11 approved Steps03 rows inside VOICE_UI_COPY_ROWS."""
    if type(source) is not str or type(file) is not str:
        raise TypeError("source and file must be str")
    if file != _TARGET_FILE:
        return source
    for idx, (cached_source, cached_result) in enumerate(_source_memo):
        if cached_source == source:
            if idx > 0:
                _source_memo.pop(idx)
                _source_memo.insert(0, (cached_source, cached_result))
            return source if cached_result is cached_source else cached_result
    result = _invert_owned_historical_source(source)
    if len(_source_memo) >= _SOURCE_MEMO_LIMIT:
        _source_memo.pop()
    _source_memo.insert(0, (source, result))
    return result
