"""Pressure tests for the finite Voice flow natural guidance historical adapter."""

from functools import lru_cache
import hashlib, json, subprocess
from pathlib import Path

import pytest

import tests.helpers.voice_flow_natural_guidance_historical as helper_mod
from tests.helpers.voice_flow_natural_guidance_historical import voice_flow_natural_historical_source
from tests.helpers.voice_upload_selection_historical import voice_upload_selection_historical_source

ROOT = Path(__file__).resolve().parents[1]
TARGET_FILE = "static/portal/portal-i18n.js"
SPEC_ID = "VOICE-FLOW-COPY-04"
BASE_SHA = "e05f3a3410ad5c562016d7c36e51c2eff9569e54"
BASE_SOURCE_SHA256 = "72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de"
CURRENT_SOURCE_SHA256 = "9cc0380c5b82ca003255951eb0c1312fe936abcef04489b17bdbd2701f52f72a"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "voice-flow-natural-guidance-history.json"
EXPECTED_FIXTURE_SHA256 = "eb1a81ee93b3ed9ee9617908c9c52ab6bfd7e280e8cb64514bff970968510e67"
EXPECTED_FIXTURE_BYTES = 33214
OWNER_START, OWNER_END = "  const VOICE_UI_COPY_ROWS = [", "\n  ];"
ERROR_MATCH = "Unreviewed Voice flow natural guidance history"
HELD_ZH_KEY, HELD_ZH_VALUE = "voiceUi.library.state.guarded", "暂不可用"
FOREIGN_SUFFIX = '\n// foreign-suffix: giữ nguyên — 保留\n// ["tool.clone.description","Xác nhận"]\n'
EXPECTED_ROW_HASHES = {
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
EXPECTED_KEYS = tuple(EXPECTED_ROW_HASHES)


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


@lru_cache(maxsize=1)
def _base_source() -> str:
    return subprocess.run(["git", "-C", str(ROOT), "show", f"{BASE_SHA}:{TARGET_FILE}"], check=True, capture_output=True).stdout.decode("utf-8").replace("\r\n", "\n")


@lru_cache(maxsize=1)
def _current_source() -> str:
    return voice_upload_selection_historical_source(
        (ROOT / TARGET_FILE).read_bytes().decode("utf-8"),
        TARGET_FILE,
    ).replace("\r\n", "\n")


@lru_cache(maxsize=1)
def _fixture_records() -> list[dict]:
    return list(json.loads(FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n"))["records"])


def _owner_span(text: str) -> tuple[int, int]:
    start = text.index(OWNER_START)
    return start, text.index(OWNER_END, start) + len(OWNER_END)


def _replace_in_owner(text: str, old: str, new: str) -> str:
    start, end = _owner_span(text)
    block = text[start:end]
    assert block.count(old) == 1
    return text[:start] + block.replace(old, new, 1) + text[end:]


def _truncate_in_owner(text: str, old: str, replacement: str) -> str:
    start, end = _owner_span(text)
    return text[: text.index(old, start, end)] + replacement


def _row_prefix(rec: dict) -> str:
    return rec["after"][: next(i for i, (b, a) in enumerate(zip(rec["before"], rec["after"])) if b != a) + 1]


def _foreign_prefix_block() -> str:
    rows = [f'{_row_prefix(rec)}__FOREIGN__","EN","ZH"],' for rec in _fixture_records()]
    return "\n".join(["  const OTHER_PRODUCT_COPY_ROWS = [", *rows, "  ];", ""])


def _fresh_copy(text: str, marker: str = "!") -> str:
    copy = (marker + text)[1:]
    assert copy == text and copy is not text
    return copy


def _fresh_pair(text: str) -> tuple[str, str]:
    a, b = _fresh_copy(text, "!"), _fresh_copy(text, "?")
    assert a == b and a is not b
    return a, b


def _memo_snapshot() -> tuple[tuple[tuple[str, str], ...], tuple[tuple[int, int], ...]]:
    snap = tuple(helper_mod._source_memo)
    return snap, tuple((id(s), id(r)) for s, r in snap)


def test_fixture_integrity() -> None:
    canonical = FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert len(canonical.encode("utf-8")) == EXPECTED_FIXTURE_BYTES and canonical.endswith("\n")
    assert _sha256(canonical) == EXPECTED_FIXTURE_SHA256
    data = json.loads(canonical)
    assert set(data) == {"spec_id", "base_sha", "file", "base_source_sha256", "current_source_sha256", "records"} and "current_source_sha" not in data
    assert data["spec_id"] == SPEC_ID and data["base_sha"] == BASE_SHA and data["file"] == TARGET_FILE
    assert data["base_source_sha256"] == BASE_SOURCE_SHA256 and data["current_source_sha256"] == CURRENT_SOURCE_SHA256
    records = data["records"]
    assert len(records) == 24 and tuple(r["key"] for r in records) == EXPECTED_KEYS and len({r["key"] for r in records}) == 24
    changed = 0
    for r in records:
        k, b, a = r["key"], r["before"], r["after"]
        bv, av = r["before_values"], r["after_values"]
        assert r["file"] == TARGET_FILE and b != a and b.endswith("\n") and a.endswith("\n") and "\r" not in b + a and b.count("\n") == 1 == a.count("\n")
        assert _sha256(b) == r["before_sha256"] == EXPECTED_ROW_HASHES[k][0] and _sha256(a) == r["after_sha256"] == EXPECTED_ROW_HASHES[k][1]
        assert set(bv) == {"vi", "en", "zh"} == set(av) and all(isinstance(bv[l], str) and bv[l] and isinstance(av[l], str) and av[l] for l in ("vi", "en", "zh"))
        changed += sum(1 for l in ("vi", "en", "zh") if av[l] != bv[l])
        assert (bv["zh"] == av["zh"] == HELD_ZH_VALUE and bv["vi"] != av["vi"] and bv["en"] != av["en"]) if k == HELD_ZH_KEY else all(av[l] != bv[l] for l in ("vi", "en", "zh"))
        rk = k[len("voiceUi.") :]
        assert b == f'    ["{rk}","{bv["vi"]}","{bv["en"]}","{bv["zh"]}"],\n' and a == f'    ["{rk}","{av["vi"]}","{av["en"]}","{av["zh"]}"],\n'
    assert changed == 71


def test_real_current_restores_exact_git_base() -> None:
    raw_current = voice_upload_selection_historical_source(
        (ROOT / TARGET_FILE).read_bytes().decode("utf-8"),
        TARGET_FILE,
    )
    current, base = _current_source(), _base_source()
    assert _sha256(base) == BASE_SOURCE_SHA256 and _sha256(current) == CURRENT_SOURCE_SHA256 and current != base
    restored_raw = voice_flow_natural_historical_source(raw_current, TARGET_FILE)
    assert restored_raw.replace("\r\n", "\n") == base and restored_raw is not raw_current
    assert restored_raw == (base.replace("\n", "\r\n") if "\r\n" in raw_current else base)
    restored = voice_flow_natural_historical_source(current, TARGET_FILE)
    assert restored == base and restored is not current


def test_base_and_no_signal_identity() -> None:
    base = _base_source()
    base_crlf, (start, end), foreign_lf = base.replace("\n", "\r\n"), _owner_span(base), _foreign_prefix_block()
    foreign_crlf = foreign_lf.replace("\n", "\r\n")
    r0_prefix = f'{_row_prefix(_fixture_records()[0])} khác."\n'
    for text in (
        base, base_crlf, "", "const older = true;\n", "const older = true;\r\n", base[:start] + base[end:],
        base + "\r\n// MIXED\r\n", base_crlf + "\n// MIXED\n", base + "\r", r0_prefix,
        foreign_lf, foreign_crlf, foreign_lf + base, f"{base}\n{foreign_lf}", foreign_crlf + base_crlf,
    ):
        assert voice_flow_natural_historical_source(text, TARGET_FILE) is text


def test_held_zh_value_does_not_activate_base() -> None:
    base = _base_source()
    held_rec = next(r for r in _fixture_records() if r["key"] == HELD_ZH_KEY)
    with_extra_zh = _replace_in_owner(base, held_rec["before"], f'{held_rec["before"]}    // {HELD_ZH_VALUE}\n')
    only_held_zh = _replace_in_owner(base, held_rec["before"], f'    // {HELD_ZH_VALUE}\n')
    for candidate in (base, base.replace("\n", "\r\n"), with_extra_zh, only_held_zh):
        assert voice_flow_natural_historical_source(candidate, TARGET_FILE) is candidate
    for changed_prose in (held_rec["after_values"]["vi"], held_rec["after_values"]["en"]):
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            voice_flow_natural_historical_source(_replace_in_owner(base, held_rec["before"], f'    // {changed_prose}\n'), TARGET_FILE)


def test_foreign_file_identity() -> None:
    current, base = _current_source(), _base_source()
    malformed_foreign = _replace_in_owner(current, _fixture_records()[0]["after"], _fixture_records()[0]["before"])
    for wrong_file in ("static/portal/portal.js", "static/portal/integration.js", "portal-i18n.js", "static\\portal\\portal-i18n.js", "extra/static/portal/portal-i18n.js", "static/portal/portal-i18n.js/", "./static/portal/portal-i18n.js", ""):
        for payload in (current, base, malformed_foreign):
            assert voice_flow_natural_historical_source(payload, wrong_file) is payload


def test_unknown_bytes_and_eol_preserved() -> None:
    current, base = _current_source(), _base_source()
    current_crlf, base_crlf = current.replace("\n", "\r\n"), base.replace("\n", "\r\n")
    foreign_lf = _foreign_prefix_block()
    foreign_crlf, r0 = foreign_lf.replace("\n", "\r\n"), _fixture_records()[0]
    prefix, crlf_pre, crlf_suf = f"// foreign-prefix\r\n{foreign_lf}", "// crlf-prefix\r\n", "\r\n// crlf-suffix: giữ nguyên\r\n"
    cases = (
        (prefix + current + FOREIGN_SUFFIX, prefix + base + FOREIGN_SUFFIX), (foreign_lf + current, foreign_lf + base),
        (f"{current}\n{foreign_lf}", f"{base}\n{foreign_lf}"), (current_crlf, base_crlf), (foreign_crlf + current_crlf, foreign_crlf + base_crlf),
        (crlf_pre + current_crlf + crlf_suf, crlf_pre + base_crlf + crlf_suf), (crlf_pre + current + crlf_suf, crlf_pre + base + crlf_suf),
        ("// lf-pre\n" + current_crlf + "\n// lf-suf\n", "// lf-pre\n" + base_crlf + "\n// lf-suf\n"),
        (current + "\r\n// MIXED\r\n", base + "\r\n// MIXED\r\n"), (current_crlf + "\n// MIXED\n", base_crlf + "\n// MIXED\n"),
        (current.replace(r0["after"], f"{r0['after']} ", 1), base.replace(r0["before"], f"{r0['before']} ", 1)),
    )
    for source, expected in cases:
        out = voice_flow_natural_historical_source(source, TARGET_FILE)
        assert out == expected and out is not source


def test_idempotence_and_noop_identity() -> None:
    current, base = _current_source(), _base_source()
    current_crlf, base_crlf = current.replace("\n", "\r\n"), base.replace("\n", "\r\n")
    for source, expected in ((current, base), (current_crlf, base_crlf), ("// pre\r\n" + current + "\n// post\n", "// pre\r\n" + base + "\n// post\n"), (current + "\r\n// MIXED\r\n", base + "\r\n// MIXED\r\n")):
        once = voice_flow_natural_historical_source(source, TARGET_FILE)
        assert once == expected and once is not source and voice_flow_natural_historical_source(once, TARGET_FILE) is once


@pytest.mark.parametrize("kind", ["base_lf", "base_crlf", "older_no_signal", "foreign_suffix", "foreign_only", "held_zh_comment"])
def test_noop_and_transform_distinct_copies_on_warmed_memo(kind: str) -> None:
    base, current = _base_source(), _current_source()
    held_rec = next(r for r in _fixture_records() if r["key"] == HELD_ZH_KEY)
    seeds = {
        "base_lf": base, "base_crlf": base.replace("\n", "\r\n"), "older_no_signal": "const older = true;\n",
        "foreign_suffix": base + FOREIGN_SUFFIX, "foreign_only": FOREIGN_SUFFIX,
        "held_zh_comment": _replace_in_owner(base, held_rec["before"], f'{held_rec["before"]}    // {HELD_ZH_VALUE}\n'),
    }
    a, b = _fresh_pair(seeds[kind])
    assert voice_flow_natural_historical_source(a, TARGET_FILE) is a and len(helper_mod._source_memo) <= 2
    for _ in range(3):
        assert voice_flow_natural_historical_source(b, TARGET_FILE) is b and len(helper_mod._source_memo) <= 2
    c = _fresh_copy(seeds[kind], "#")
    assert voice_flow_natural_historical_source(a, TARGET_FILE) is a and voice_flow_natural_historical_source(c, TARGET_FILE) is c and len(helper_mod._source_memo) <= 2
    if kind in ("base_lf", "base_crlf"):
        src, expected = (current, base) if kind == "base_lf" else (current.replace("\n", "\r\n"), base.replace("\n", "\r\n"))
        cur_a, cur_b = _fresh_pair(src)
        out_a = voice_flow_natural_historical_source(cur_a, TARGET_FILE)
        assert out_a == expected and out_a is not cur_a and out_a != cur_a and len(helper_mod._source_memo) <= 2
        for _ in range(3):
            out_b = voice_flow_natural_historical_source(cur_b, TARGET_FILE)
            assert out_b is out_a and out_b is not cur_b and len(helper_mod._source_memo) <= 2
        assert voice_flow_natural_historical_source(out_b, TARGET_FILE) is out_b


def test_memo_interleave_bound2_and_guards_before_lookup() -> None:
    current, base = _current_source(), _base_source()
    current_crlf, base_crlf, older = current.replace("\n", "\r\n"), base.replace("\n", "\r\n"), _fresh_copy("const older = true;\n")
    entries = ((current, base, True), (base, base, False), (current_crlf, base_crlf, True), (base_crlf, base_crlf, False), (older, older, False), ("// pre\n" + current + FOREIGN_SUFFIX, "// pre\n" + base + FOREIGN_SUFFIX, True), ("// pre\n" + base + FOREIGN_SUFFIX, "// pre\n" + base + FOREIGN_SUFFIX, False))
    for idx, use_clone in ((0, False), (1, False), (2, False), (0, True), (1, True), (3, False), (4, False), (2, True), (5, False), (6, False), (0, False), (1, True), (3, True), (4, True), (5, True), (6, True), (1, False), (0, True), (2, False)):
        src, expected, transforms = entries[idx]
        probe = _fresh_copy(src, "~") if use_clone else src
        out = voice_flow_natural_historical_source(probe, TARGET_FILE)
        assert ((out == expected and out is not probe and out != probe) if transforms else (out is probe)) and len(helper_mod._source_memo) <= 2
    cur_copy, base_copy, unowned_bad = _fresh_copy(current, "!"), _fresh_copy(base, "?"), current + f"\n{OWNER_START}"
    assert voice_flow_natural_historical_source(current, TARGET_FILE) == base and voice_flow_natural_historical_source(base, TARGET_FILE) is base
    snap = _memo_snapshot()
    assert len(snap[0]) <= 2
    for wrong_file in ("static/portal/portal.js", "static/portal/integration.js", "portal-i18n.js", ""):
        for warmed in (current, cur_copy, base, base_copy, unowned_bad):
            assert voice_flow_natural_historical_source(warmed, wrong_file) is warmed and _memo_snapshot() == snap
    for bad_src in (None, b"bytes", 123, True, ["line"], {"source": current}):
        for fn_file in (TARGET_FILE, "static/portal/portal.js"):
            with pytest.raises(TypeError):
                voice_flow_natural_historical_source(bad_src, fn_file)
            assert _memo_snapshot() == snap
    for bad_file in (None, b"static/portal/portal-i18n.js", 42, Path(TARGET_FILE), [TARGET_FILE]):
        for warmed in (current, current_crlf, base):
            with pytest.raises(TypeError):
                voice_flow_natural_historical_source(warmed, bad_file)
            assert _memo_snapshot() == snap


def test_per_row_corruptions_and_prefix_activation_rejected() -> None:
    current, base = _current_source(), _base_source()
    current_crlf = current.replace("\n", "\r\n")
    for rec in _fixture_records():
        rel = rec["key"][len("voiceUi.") :]
        b_crlf, a_crlf = rec["before"].replace("\n", "\r\n"), rec["after"].replace("\n", "\r\n")
        vi, en, zh = rec["after_values"]["vi"], rec["after_values"]["en"], rec["after_values"]["zh"]
        prefix = _row_prefix(rec)
        assert prefix not in rec["before"] and not any(v in prefix for v in rec["after_values"].values())
        cur_muts = (
            rec["before"], "", rec["after"] * 2, f'{rec["after"]}    ["{rel}","A","B","C"],\n', f'{rec["after"]}  ["{rel}","A","B","C"],\n',
            rec["before"] + rec["after"], rec["after"].replace(f'"{vi}"', f'"{vi[:-1]}!"', 1),
            rec["after"].replace(f'"{en}"', f'"{en[:-1]}!"', 1), rec["after"].replace(f'"{zh}"', f'"{zh[:-1]}！"', 1), a_crlf, f"{prefix}\n",
        )
        base_muts = [rec["after"], f"{prefix}\n", f"    // {vi}\n", f"    // {en}\n"]
        if zh != rec["before_values"]["zh"]:
            base_muts.append(f"    // {zh}\n")
        vectors = (
            *(_replace_in_owner(current, rec["after"], new) for new in cur_muts),
            *(_replace_in_owner(current_crlf, a_crlf, new) for new in (a_crlf * 2, b_crlf + a_crlf, rec["after"])),
            *(_replace_in_owner(base, rec["before"], new) for new in base_muts),
            _truncate_in_owner(base, rec["before"], prefix), f"{base}\n{rec['after'].strip()}", f"{current}\n{rec['after'].strip()}",
        )
        for invalid in vectors:
            with pytest.raises(AssertionError, match=ERROR_MATCH):
                voice_flow_natural_historical_source(invalid, TARGET_FILE)


def test_owner_and_eol_corruptions_rejected() -> None:
    current, base = _current_source(), _base_source()
    current_crlf, records = current.replace("\n", "\r\n"), _fixture_records()
    (start, end), (b_start, b_end), (_, c_end) = _owner_span(current), _owner_span(base), _owner_span(current_crlf)
    assert current[end - 5 : end] == OWNER_END and current_crlf[c_end - 6 : c_end] == "\r\n  ];"
    assert all(rec["after"] in current[start:end] and rec["before"] in base[b_start:b_end] for rec in records)
    ordered = sorted(records, key=lambda r: current.index(r["after"], start, end))
    first_rec, mid_rec, last_rec = ordered[0], ordered[12], ordered[-1]
    first_crlf, half_a, half_b = first_rec["after"].replace("\n", "\r\n"), current, current
    for rec in records[:12]:
        half_a = _replace_in_owner(half_a, rec["after"], rec["before"])
    for rec in records[12:]:
        half_b = _replace_in_owner(half_b, rec["after"], rec["before"])
    vectors = (
        half_a, half_b, current[: end - 5] + "\r\n  ];" + current[end:], current_crlf[: c_end - 6] + "\n  ];" + current_crlf[c_end:],
        _replace_in_owner(current, first_rec["after"], first_rec["after"] + "// INNER_MIXED\r\n"),
        _replace_in_owner(current_crlf, first_crlf, first_crlf + "// INNER_MIXED\n"),
        current[: current.index(first_rec["after"], start, end) + len(first_rec["after"])],
        current[: current.index(mid_rec["after"], start, end) + len(mid_rec["after"]) // 2], current[: end - 5], current + "\r",
        _replace_in_owner(current, first_rec["after"], first_rec["after"].replace("\n", "\r")),
        _replace_in_owner(current, mid_rec["after"], mid_rec["after"].lstrip(" ")),
        _replace_in_owner(current, mid_rec["after"], f"// {mid_rec['after']}"),
        _replace_in_owner(current, last_rec["after"], last_rec["after"].rstrip("\n")),
        _replace_in_owner(base, last_rec["before"], f'    // {last_rec["after_values"]["en"]}\n'),
        first_rec["after"], f"{current}\n{first_rec['after']}", f"{current}\n{current[start:end]}\n",
        f"{current}\n{OWNER_START}", f"{current_crlf}\r\n{OWNER_START}",
    )
    for invalid in vectors:
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            voice_flow_natural_historical_source(invalid, TARGET_FILE)


def test_memo_rejected_after_valid_repeated_and_repair() -> None:
    current, base = _current_source(), _base_source()
    start, end = _owner_span(current)
    r0, r1 = _fixture_records()[0], _fixture_records()[1]
    rel0 = r0["key"][len("voiceUi.") :]
    alt_r0 = r0["after"].replace(r0["after_values"]["en"], r0["after_values"]["en"][:-1] + "!", 1)
    dup_r0 = f'{r0["after"]}    ["{rel0}","Alt VI","Alt EN","Alt ZH"],\n'
    pairs = (
        (_replace_in_owner(current, r0["after"], alt_r0), alt_r0, r0["after"]),
        (_replace_in_owner(current, r0["after"], dup_r0), dup_r0, r0["after"]),
        (_replace_in_owner(current, r0["after"], r0["before"] + r0["after"]), r0["before"] + r0["after"], r0["after"]),
        (_replace_in_owner(current, r1["after"], _row_prefix(r1) + "\n"), _row_prefix(r1) + "\n", r1["after"]),
        (current[: end - 5] + "\r\n  ];" + current[end:], current[start : end - 5] + "\r\n  ];", current[start:end]),
    )
    assert voice_flow_natural_historical_source(current, TARGET_FILE) == base and voice_flow_natural_historical_source(base, TARGET_FILE) is base
    for bad, bad_part, good_part in pairs:
        snap = _memo_snapshot()
        for _ in range(3):
            with pytest.raises(AssertionError, match=ERROR_MATCH):
                voice_flow_natural_historical_source(bad, TARGET_FILE)
            assert _memo_snapshot() == snap
        repaired = bad.replace(bad_part, good_part, 1)
        out = voice_flow_natural_historical_source(repaired, TARGET_FILE)
        assert out == base and out is not repaired
        post_snap = _memo_snapshot()
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            voice_flow_natural_historical_source(bad, TARGET_FILE)
        assert _memo_snapshot() == post_snap
