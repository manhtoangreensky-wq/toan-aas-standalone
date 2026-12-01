"""Exact finite source inverse for Voice flow natural guidance history."""

import hashlib
import json
from pathlib import Path
import re
from typing import Optional

_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "voice-flow-natural-guidance-history.json"
_EXPECTED_FIXTURE_SHA256 = "eb1a81ee93b3ed9ee9617908c9c52ab6bfd7e280e8cb64514bff970968510e67"
_EXPECTED_FIXTURE_BYTES = 33214
_SPEC_ID = "VOICE-FLOW-COPY-04"
_BASE_SHA = "e05f3a3410ad5c562016d7c36e51c2eff9569e54"
_TARGET_FILE = "static/portal/portal-i18n.js"
_BASE_SOURCE_SHA256 = "72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de"
_CURRENT_SOURCE_SHA256 = "9cc0380c5b82ca003255951eb0c1312fe936abcef04489b17bdbd2701f52f72a"
_BLOCK_START = "  const VOICE_UI_COPY_ROWS = ["
_BLOCK_END = "\n  ];"
_ERROR_MSG = "Unreviewed Voice flow natural guidance history"
_HELD_ZH_VALUE = "暂不可用"
_LANGS = ("vi", "en", "zh")
_FIXTURE_KEYS = {"spec_id", "base_sha", "file", "base_source_sha256", "current_source_sha256", "records"}
_ROW_KEYS = {"file", "key", "before", "after", "before_sha256", "after_sha256", "before_values", "after_values"}
_EXPECTED_ROW_HASHES = {
    "voiceUi.tool.clone.description": ("d9285f67a135b23252f8e225e0db1744c874dfc7b56c110bd8fc939e45422662", "e76d61df9ce216a2c07b257fabede0784dfbf529741e1cfbb70856b726ec89b2"),
    "voiceUi.tool.preview.description": ("342dab4fa11ec1fc8b264043e652d84043cc50974689f4ae5787a33aebff8952", "eba038a9df07a004d288de1587e7672ad05095a08ef2ff0af23d3e828a244a84"),
    "voiceUi.stt.form.guarded": ("636cae53303bdd3bcb49a9f779b17759443012320aa2cd48f6acdf2e3e1095d6", "6903a2832c04a56e0b8c1e88e80e87a47ca41764b9ccdd8176023741d8fb71b5"),
    "voiceUi.stt.form.processingNote": ("b7967a42f0e85ac6d483baf2a47779041cd36e7866d135356aa058b663c62b28", "43de25b8c75cfad6524e9889ad09d283589dab69c71d767cb932ddae1b1ba18a"),
    "voiceUi.clone.form.guarded": ("2e1b9aa9a930713a95860efbeacb2ba7c8223ea2ae5f14997b156c40e86184e7", "e049b10133212936f5ae3631c0f8e37c18f2dc3ef0bdff5c9a26bbcd391b26c1"),
    "voiceUi.flow.state.guarded": ("efec084480bdcbcf1a4970a2699a5c3550727ba70da9db310d0aca78f6e8976c", "50f3ddffcc23fa8c9088a136b3c19ec58c1a3d7f9e83abb15f5ad8a6797b8a5c"),
    "voiceUi.flow.note.awaiting_confirm": ("4e5b63bbef98e08483051d8a0fd7db7170d65c49a9cc1296d7b48aff03edba54", "2712e469850df1ada20a5a05598e017032e89407d82a92b8d824ae55d32bf118"),
    "voiceUi.flow.note.processing": ("580cdb6b295b16eb3c5bb96093fbee1eadc8a87dfb20741c9334d1a10d7061ba", "12048c312222c352f2853eb52b64645b54c047f8fd5fd964ad159320c5d776cd"),
    "voiceUi.flow.note.completed": ("54433ab64fb3ee9fafe2a000ca31e99957eb1e04f0bfc813ad5ed8153d4139ba", "3805566fe27154f0e1bdd96dcc3f2b43db779ca0261f389ad02b77599f4a3afb"),
    "voiceUi.flow.note.failed_no_charge": ("0e2424b4a400fc7cc6d481960cc7844cb2b39c5353882a45c8715c9d2ad1ed03", "816be56423ace61416af95a16efe8fd5ffb67a9a356099ae084ff4865ae07132"),
    "voiceUi.flow.note.guarded": ("eb7e37466833b3fb96723fa12a52f928cf08ccc38d77165679d7bca73b852acf", "a4116aa51730a43fa432aa687ae2a2999b02025e4646a54c30017baf1b2db120"),
    "voiceUi.flow.note.ready": ("eb652d499355c92c9c47485f44b0b709cb160bc95b6333d0f0be6fb1ec5ca142", "3c5e7bc8df7a35a0f0d29d753ad6e319dcbbdd030de07145cb45a535be2a2429"),
    "voiceUi.flow.quoteNote": ("bbc6073874f10fcd60f13e4486ef0652990f7cf75cc2e72541b30f077202999b", "d39e6b818e260eb6383d99dde9e8dd78b16b20cb2707fdea974916bbc225261b"),
    "voiceUi.flow.trackingPending": ("af147afb452cbc2d6b0d7edffce7ef8010576b108c1df50722cd527f26a88d9b", "d163303f43c092b76aba14049dd6e34253c27a07a033fed3474dcaa4ddfb1a03"),
    "voiceUi.flow.report.note": ("631037e3eacd50da35b05676661d2f5f59ceadea1ad7f7f9a4ebfbb061ecb23c", "7d29bfe98b260c6c9d7d8a9fcb8a40a3a0c90331516247a254ddbe61f7249ae2"),
    "voiceUi.flow.report.outputReady": ("6c0757c6677626b68ec86a60c0fe50de716a8149ffa3772bc9180f33a30e60fc", "8361506399c166557345bbe38feacbfd2f227543fae6e3901946597a8fabbb01"),
    "voiceUi.flow.report.outputPending": ("05f0605d91428a8db323f6d0cd70e580c7ff893a2e5e5b93d2fc4e2dba03f160", "859db4da4df7db24931eb97336e3caf5e27d16dfebe09d27a4ed799cfdd12eb3"),
    "voiceUi.flow.report.reason": ("46c7e7b90c7708246df158b82f86032f8d9226e44d5f7ea0e2b5a254deb6ef89", "8f32c8e7a380d092f9e4f2d7a7493cf554abe3d0d418adaac0b7a444d178ff4c"),
    "voiceUi.flow.note.error": ("26e6307a35e1794abed42856a962db08e2d2c7818987ab5f8605679f4dffbd1b", "bdb81d2b61f36af1156f2c012fa4f6ccbc244cee63b97f0629a03028dc9c89b6"),
    "voiceUi.flow.quoteNeedsRefreshNote": ("dfc4db69793a45c8e97a4a95b0e1a65ac22e85fb9aff8c2777742e18880ea1b4", "d1299c98cb6cc73c8573479e0d89f932969083b9967291fddd878830253d0695"),
    "voiceUi.flow.priceUnknown": ("4b238c160576752673257163ddef421ebc12d475bf0fb533203a3ed0d9da2073", "c201a1a3d79fb237deb0dddf008a0e1d519e4d0f37157403191bc18d3288ca07"),
    "voiceUi.flow.trackingReady": ("abdf13bbda38462feb0fdff41461c95bda3de5a000f9fab4d854719619ab69b9", "ba9c2f13792d320628a8a8d055041f3e1e9bc5399fe69334c6fd5af8ac439405"),
    "voiceUi.flow.note.empty": ("c422e42e88fd2baa123c503b2222234b0722ad6b3c5d097e3327edbbd8c5a792", "7a51b358e27c7b5b4c62bfedd94ffb99362c280ab2ccde947f24df2d529cba24"),
    "voiceUi.library.state.guarded": ("c9ddd849b3057d2a1dd711871ffb76e14bc2d29016d04fc0870f6968e2af027f", "d05140d64a599effa2e955c3a77171f285b21fbe0a7b8daa547d65f67cb6fd90"),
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


def _load_records() -> tuple[tuple[tuple[str, str, str, str, str, str], ...], tuple[str, ...]]:
    canonical = _FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert len(canonical.encode("utf-8")) == _EXPECTED_FIXTURE_BYTES and canonical.endswith("\n"), _ERROR_MSG
    assert _sha256(canonical) == _EXPECTED_FIXTURE_SHA256, _ERROR_MSG
    fixture = json.loads(canonical)
    assert isinstance(fixture, dict) and set(fixture) == _FIXTURE_KEYS, _ERROR_MSG
    assert fixture.get("spec_id") == _SPEC_ID and fixture.get("base_sha") == _BASE_SHA, _ERROR_MSG
    assert fixture.get("file") == _TARGET_FILE, _ERROR_MSG
    assert fixture.get("base_source_sha256") == _BASE_SOURCE_SHA256, _ERROR_MSG
    assert fixture.get("current_source_sha256") == _CURRENT_SOURCE_SHA256, _ERROR_MSG
    records = fixture.get("records")
    assert isinstance(records, list) and len(records) == 24, _ERROR_MSG

    keys: list[str] = []
    pairs: list[tuple[str, str, str, str, str, str]] = []
    witnesses: list[str] = []
    befores: list[str] = []
    changed_count = 0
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
        assert all(isinstance(bvals[lang], str) and bvals[lang] and isinstance(avals[lang], str) and avals[lang] for lang in _LANGS), _ERROR_MSG
        changed_langs = [avals[lang] for lang in _LANGS if avals[lang] != bvals[lang]]
        assert changed_langs, _ERROR_MSG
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
        witnesses.extend(changed_langs)
        witnesses.append(partial_witness)
        changed_count += len(changed_langs)
        befores.append(before)
        after_tuple = after_row.rstrip(",\n")
        pairs.append((after, before, after.replace("\n", "\r\n"), before.replace("\n", "\r\n"), f'    ["{rel_key}",', after_tuple))

    assert tuple(keys) == tuple(_EXPECTED_ROW_HASHES) and len(set(keys)) == 24, _ERROR_MSG
    assert changed_count == 71 and _HELD_ZH_VALUE not in witnesses, _ERROR_MSG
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
        after_lf in source or after_crlf in source or after_tuple in source
        for after_lf, _, after_crlf, _, _, after_tuple in _PAIRS
    ) or any(any(w in source[start:end] for w in _WITNESSES) for start, end in blocks)
    if not active:
        return source
    assert "\r" not in source.replace("\r\n", ""), _ERROR_MSG
    assert len(blocks) == 1 and blocks[0][1] is not None, _ERROR_MSG

    start, end = blocks[0]
    block = source[start:end]
    lf_counts = [block.count(after_lf) for after_lf, _, _, _, _, _ in _PAIRS]
    crlf_counts = [block.count(after_crlf) for _, _, after_crlf, _, _, _ in _PAIRS]
    if lf_counts == [1] * 24 and crlf_counts == [0] * 24:
        is_crlf = False
    elif lf_counts == [0] * 24 and crlf_counts == [1] * 24:
        is_crlf = True
    else:
        raise AssertionError(_ERROR_MSG)

    eol = "\r\n" if is_crlf else "\n"
    for after_lf, before_lf, after_crlf, before_crlf, row_prefix, after_tuple in _PAIRS:
        target = after_crlf if is_crlf else after_lf
        other = after_lf if is_crlf else after_crlf
        idx = block.find(target)
        assert idx > 0 and block[idx - 1] == "\n", _ERROR_MSG
        assert before_lf not in block and before_crlf not in block, _ERROR_MSG
        assert block.count(f"{eol}{row_prefix}") == 1, _ERROR_MSG
        assert source.count(target) == 1 and source.count(after_tuple) == 1 and other not in source, _ERROR_MSG
    assert len(_KEY_RE.findall(block)) == 24, _ERROR_MSG
    _check_span_eol(block, is_crlf)

    reverted = block
    for after_lf, before_lf, after_crlf, before_crlf, _, _ in _PAIRS:
        reverted = reverted.replace(after_crlf if is_crlf else after_lf, before_crlf if is_crlf else before_lf, 1)
    assert not any(w in reverted for w in _WITNESSES), _ERROR_MSG
    return source[:start] + reverted + source[end:]


def voice_flow_natural_historical_source(source: str, file: str) -> str:
    """Invert only the exact 24 approved FLOW04 rows inside VOICE_UI_COPY_ROWS."""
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
