"""Pressure tests for the finite Voice steps natural guidance historical adapter."""

from functools import lru_cache
import hashlib
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.voice_flow_natural_guidance_historical import voice_flow_natural_historical_source
from tests.helpers.voice_steps_natural_guidance_historical import voice_steps_natural_historical_source
from tests.helpers.voice_upload_selection_historical import voice_upload_selection_historical_source

ROOT = Path(__file__).resolve().parents[1]
TARGET_FILE = "static/portal/portal-i18n.js"
SPEC_ID = "VOICE-NATURAL-STEPS-03"
BASE_SHA = "363ec327e1fd409cd43576add658b52acb5da5c5"
BASE_SOURCE_SHA256 = "058a7fcfee025b484e929e9932d98dbd6f0bf3309b23719820afe0114e6c1605"
CURRENT_SOURCE_SHA256 = "72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "voice-steps-natural-guidance-history.json"
EXPECTED_FIXTURE_SHA256 = "1b137032ca00cdd1ac0703a3d921cd46a8266ed701642e472358fa5a16d0c24d"
OWNER_START = "  const VOICE_UI_COPY_ROWS = ["
OWNER_END = "\n  ];"
ERROR_MATCH = "Unreviewed Voice steps natural guidance history"
EXPECTED_ROW_HASHES = {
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
EXPECTED_KEYS = tuple(EXPECTED_ROW_HASHES)


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


@lru_cache(maxsize=1)
def _base_source() -> str:
    proc = subprocess.run(["git", "-C", str(ROOT), "show", f"{BASE_SHA}:{TARGET_FILE}"], check=True, capture_output=True)
    return proc.stdout.decode("utf-8").replace("\r\n", "\n")


@lru_cache(maxsize=1)
def _current_source() -> str:
    return voice_flow_natural_historical_source(
        voice_upload_selection_historical_source(
            (ROOT / TARGET_FILE).read_bytes().decode("utf-8"),
            TARGET_FILE,
        ),
        TARGET_FILE,
    ).replace("\r\n", "\n")


@lru_cache(maxsize=1)
def _fixture_records() -> list[dict]:
    canonical = FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    return list(json.loads(canonical)["records"])


def _owner_span(text: str) -> tuple[int, int]:
    start = text.index(OWNER_START)
    end = text.index(OWNER_END, start) + len(OWNER_END)
    return start, end


def _replace_in_owner(text: str, old: str, new: str) -> str:
    start, end = _owner_span(text)
    block = text[start:end]
    assert block.count(old) == 1
    return text[:start] + block.replace(old, new, 1) + text[end:]


def _truncate_in_owner(text: str, old: str, replacement: str) -> str:
    start, end = _owner_span(text)
    return text[: text.index(old, start, end)] + replacement


def _row_prefix(rec: dict) -> str:
    diff_idx = next(i for i, (b, a) in enumerate(zip(rec["before"], rec["after"])) if b != a)
    return rec["after"][: diff_idx + 1]


def _foreign_prefix_block() -> str:
    rows = [f'{_row_prefix(rec)}__FOREIGN__","EN","ZH"],' for rec in _fixture_records()]
    return "\n".join(["  const OTHER_PRODUCT_COPY_ROWS = [", *rows, "  ];", ""])


def test_fixture_integrity() -> None:
    canonical = FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert _sha256(canonical) == EXPECTED_FIXTURE_SHA256
    data = json.loads(canonical)
    assert set(data) == {"spec_id", "base_sha", "file", "base_source_sha256", "current_source_sha256", "records"}
    assert "current_source_sha" not in data
    assert data["spec_id"] == SPEC_ID and data["base_sha"] == BASE_SHA and data["file"] == TARGET_FILE
    assert data["base_source_sha256"] == BASE_SOURCE_SHA256 and data["current_source_sha256"] == CURRENT_SOURCE_SHA256
    records = data["records"]
    assert len(records) == 11 and tuple(r["key"] for r in records) == EXPECTED_KEYS and len({r["key"] for r in records}) == 11
    for record in records:
        key = record["key"]
        assert record["file"] == TARGET_FILE
        before, after = record["before"], record["after"]
        assert before != after and before.endswith("\n") and after.endswith("\n")
        assert "\r" not in before and "\r" not in after and before.count("\n") == 1 and after.count("\n") == 1
        assert _sha256(before) == record["before_sha256"] == EXPECTED_ROW_HASHES[key][0]
        assert _sha256(after) == record["after_sha256"] == EXPECTED_ROW_HASHES[key][1]
        bvals, avals = record["before_values"], record["after_values"]
        assert set(bvals) == {"vi", "en", "zh"} and set(avals) == {"vi", "en", "zh"}
        assert all(isinstance(bvals[l], str) and bvals[l] and isinstance(avals[l], str) and avals[l] and avals[l] != bvals[l] for l in ("vi", "en", "zh"))
        rel_key = key[len("voiceUi.") :]
        assert before == f'    ["{rel_key}","{bvals["vi"]}","{bvals["en"]}","{bvals["zh"]}"],\n'
        assert after == f'    ["{rel_key}","{avals["vi"]}","{avals["en"]}","{avals["zh"]}"],\n'


def test_real_current_restores_exact_git_base() -> None:
    raw_current = voice_flow_natural_historical_source(
        voice_upload_selection_historical_source(
            (ROOT / TARGET_FILE).read_bytes().decode("utf-8"),
            TARGET_FILE,
        ),
        TARGET_FILE,
    )
    current, base = _current_source(), _base_source()
    assert _sha256(base) == BASE_SOURCE_SHA256 and _sha256(current) == CURRENT_SOURCE_SHA256 and current != base
    restored_raw = voice_steps_natural_historical_source(raw_current, TARGET_FILE)
    assert restored_raw.replace("\r\n", "\n") == base
    if "\r\n" in raw_current:
        assert restored_raw == base.replace("\n", "\r\n")
    assert voice_steps_natural_historical_source(current, TARGET_FILE) == base


def test_base_and_no_signal_identity() -> None:
    base = _base_source()
    base_crlf = base.replace("\n", "\r\n")
    start, end = _owner_span(base)
    outside_base = base[:start] + base[end:]
    foreign_lf = _foreign_prefix_block()
    foreign_crlf = foreign_lf.replace("\n", "\r\n")
    r0_prefix = f'{_row_prefix(_fixture_records()[0])} khác."\n'
    for text in (
        base, base_crlf, "", "const older = true;\n", "const older = true;\r\n",
        outside_base, base + "\r\n// MIXED\r\n", base_crlf + "\n// MIXED\n", base + "\r",
        r0_prefix, foreign_lf, foreign_crlf, foreign_lf + base, f"{base}\n{foreign_lf}", foreign_crlf + base_crlf,
    ):
        assert voice_steps_natural_historical_source(text, TARGET_FILE) == text


def test_foreign_file_identity() -> None:
    current, base = _current_source(), _base_source()
    r0 = _fixture_records()[0]
    malformed_foreign = _replace_in_owner(current, r0["after"], r0["before"])
    for wrong_file in (
        "static/portal/portal.js", "static/portal/integration.js", "portal-i18n.js",
        "static\\portal\\portal-i18n.js", "extra/static/portal/portal-i18n.js",
        "static/portal/portal-i18n.js/", "./static/portal/portal-i18n.js", "",
    ):
        assert voice_steps_natural_historical_source(current, wrong_file) == current
        assert voice_steps_natural_historical_source(base, wrong_file) == base
        assert voice_steps_natural_historical_source(malformed_foreign, wrong_file) == malformed_foreign


def test_unknown_bytes_and_eol_preserved() -> None:
    current, base = _current_source(), _base_source()
    current_crlf, base_crlf = current.replace("\n", "\r\n"), base.replace("\n", "\r\n")
    foreign_lf = _foreign_prefix_block()
    foreign_crlf = foreign_lf.replace("\n", "\r\n")
    prefix = f"// foreign-prefix\r\n{foreign_lf}"
    suffix = '\n// foreign-suffix: giữ nguyên — 保留\n// ["form.draft","Bạn có thể"]\n'
    crlf_prefix, crlf_suffix = "// crlf-prefix\r\n", "\r\n// crlf-suffix: giữ nguyên\r\n"
    r0 = _fixture_records()[0]
    cases = [
        (prefix + current + suffix, prefix + base + suffix),
        (foreign_lf + current, foreign_lf + base),
        (f"{current}\n{foreign_lf}", f"{base}\n{foreign_lf}"),
        (current_crlf, base_crlf),
        (foreign_crlf + current_crlf, foreign_crlf + base_crlf),
        (crlf_prefix + current_crlf + crlf_suffix, crlf_prefix + base_crlf + crlf_suffix),
        (crlf_prefix + current + crlf_suffix, crlf_prefix + base + crlf_suffix),
        ("// lf-pre\n" + current_crlf + "\n// lf-suf\n", "// lf-pre\n" + base_crlf + "\n// lf-suf\n"),
        (current + "\r\n// MIXED\r\n", base + "\r\n// MIXED\r\n"),
        (current_crlf + "\n// MIXED\n", base_crlf + "\n// MIXED\n"),
        (current.replace(r0["after"], f"{r0['after']} ", 1), base.replace(r0["before"], f"{r0['before']} ", 1)),
    ]
    for source, expected in cases:
        assert voice_steps_natural_historical_source(source, TARGET_FILE) == expected


def test_idempotence() -> None:
    current, base = _current_source(), _base_source()
    current_crlf, base_crlf = current.replace("\n", "\r\n"), base.replace("\n", "\r\n")
    for source, expected in (
        (current, base),
        (current_crlf, base_crlf),
        ("// pre\r\n" + current + "\n// post\n", "// pre\r\n" + base + "\n// post\n"),
        (current + "\r\n// MIXED\r\n", base + "\r\n// MIXED\r\n"),
    ):
        once = voice_steps_natural_historical_source(source, TARGET_FILE)
        assert once == expected
        assert voice_steps_natural_historical_source(once, TARGET_FILE) == expected


def test_per_row_corruptions_and_prefix_activation_rejected() -> None:
    current, base = _current_source(), _base_source()
    current_crlf = current.replace("\n", "\r\n")
    for rec in _fixture_records():
        rel_key = rec["key"][len("voiceUi.") :]
        before_crlf, after_crlf = rec["before"].replace("\n", "\r\n"), rec["after"].replace("\n", "\r\n")
        vi_val, en_val, zh_val = rec["after_values"]["vi"], rec["after_values"]["en"], rec["after_values"]["zh"]
        prefix = _row_prefix(rec)
        assert prefix not in rec["before"] and not any(v in prefix for v in rec["after_values"].values())
        vectors = [
            _replace_in_owner(current, rec["after"], rec["before"]),
            _replace_in_owner(current, rec["after"], ""),
            _replace_in_owner(current, rec["after"], rec["after"] * 2),
            _replace_in_owner(current_crlf, after_crlf, after_crlf * 2),
            _replace_in_owner(current, rec["after"], f'{rec["after"]}    ["{rel_key}","Alt VI","Alt EN","Alt ZH"],\n'),
            _replace_in_owner(current, rec["after"], f'{rec["after"]}  ["{rel_key}","Alt VI","Alt EN","Alt ZH"],\n'),
            _replace_in_owner(current, rec["after"], rec["before"] + rec["after"]),
            _replace_in_owner(current_crlf, after_crlf, before_crlf + after_crlf),
            _replace_in_owner(current, rec["after"], rec["after"].replace(f'"{vi_val}"', f'"{vi_val[:-1]}!"', 1)),
            _replace_in_owner(current, rec["after"], rec["after"].replace(f'"{en_val}"', f'"{en_val[:-1]}!"', 1)),
            _replace_in_owner(current, rec["after"], rec["after"].replace(f'"{zh_val}"', f'"{zh_val[:-1]}！"', 1)),
            _replace_in_owner(base, rec["before"], rec["after"]),
            _replace_in_owner(current, rec["after"], after_crlf),
            _replace_in_owner(current_crlf, after_crlf, rec["after"]),
            _replace_in_owner(base, rec["before"], f"{prefix}\n"),
            _replace_in_owner(current, rec["after"], f"{prefix}\n"),
            _truncate_in_owner(base, rec["before"], prefix),
        ]
        for invalid in vectors:
            with pytest.raises(AssertionError, match=ERROR_MATCH):
                voice_steps_natural_historical_source(invalid, TARGET_FILE)


def test_owner_and_eol_corruptions_rejected() -> None:
    current, base = _current_source(), _base_source()
    current_crlf = current.replace("\n", "\r\n")
    records = _fixture_records()
    start, end = _owner_span(current)
    b_start, b_end = _owner_span(base)
    _, c_end = _owner_span(current_crlf)
    assert current[end - 5 : end] == OWNER_END and current_crlf[c_end - 6 : c_end] == "\r\n  ];"
    for rec in records:
        assert rec["after"] in current[start:end] and rec["before"] in base[b_start:b_end]
    ordered = sorted(records, key=lambda r: current.index(r["after"], start, end))
    first_rec, mid_rec, last_rec = ordered[0], ordered[5], ordered[-1]
    first_crlf = first_rec["after"].replace("\n", "\r\n")
    half_a, half_b = current, current
    for rec in records[:5]:
        half_a = _replace_in_owner(half_a, rec["after"], rec["before"])
    for rec in records[5:]:
        half_b = _replace_in_owner(half_b, rec["after"], rec["before"])
    vectors = [
        half_a, half_b,
        current[: end - 5] + "\r\n  ];" + current[end:],
        current_crlf[: c_end - 6] + "\n  ];" + current_crlf[c_end:],
        _replace_in_owner(current, first_rec["after"], first_rec["after"] + "// INNER_MIXED\r\n"),
        _replace_in_owner(current_crlf, first_crlf, first_crlf + "// INNER_MIXED\n"),
        current[: current.index(first_rec["after"], start, end) + len(first_rec["after"])],
        current[: current.index(mid_rec["after"], start, end) + len(mid_rec["after"]) // 2],
        current[: end - 5], current + "\r",
        _replace_in_owner(current, first_rec["after"], first_rec["after"].replace("\n", "\r")),
        _replace_in_owner(current, mid_rec["after"], mid_rec["after"].lstrip(" ")),
        _replace_in_owner(current, mid_rec["after"], f"// {mid_rec['after']}"),
        _replace_in_owner(current, last_rec["after"], last_rec["after"].rstrip("\n")),
        _replace_in_owner(base, last_rec["before"], f'    // {last_rec["after_values"]["en"]}\n'),
        first_rec["after"], f"{current}\n{first_rec['after']}",
        f"{current}\n{current[start:end]}\n",
        f"{current}\n{OWNER_START}", f"{current_crlf}\r\n{OWNER_START}",
    ]
    for invalid in vectors:
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            voice_steps_natural_historical_source(invalid, TARGET_FILE)


def test_memo_interleave_and_guard_before_lookup() -> None:
    current, base = _current_source(), _base_source()
    current_crlf, base_crlf = current.replace("\n", "\r\n"), base.replace("\n", "\r\n")
    foreign_lf = _foreign_prefix_block()
    valid_cases = [
        (current, base), (base, base),
        (current_crlf, base_crlf), (base_crlf, base_crlf),
        ("// PRE\n" + current + "\n// POST\n", "// PRE\n" + base + "\n// POST\n"),
        ("// PRE\r\n" + current_crlf + "\r\n// POST\r\n", "// PRE\r\n" + base_crlf + "\r\n// POST\r\n"),
        ("// PRE\r\n" + current + "\r\n// POST\r\n", "// PRE\r\n" + base + "\r\n// POST\r\n"),
        (foreign_lf + current, foreign_lf + base),
        (current + "\r\n// MIXED\r\n", base + "\r\n// MIXED\r\n"),
        ("const older = true;\n", "const older = true;\n"),
    ]
    for source, expected in valid_cases:
        for _ in range(3):
            assert voice_steps_natural_historical_source(source, TARGET_FILE) == expected
    assert voice_steps_natural_historical_source(("x" + current)[1:], TARGET_FILE) == base
    for idx in (0, 1, 2, 4, 0, 5, 6, 1, 8, 9, 0, 2, 4, 1, 3, 7, 8, 0, 1):
        source, expected = valid_cases[idx]
        assert voice_steps_natural_historical_source(source, TARGET_FILE) == expected
    assert voice_steps_natural_historical_source(current, "static/portal/portal.js") == current
    assert voice_steps_natural_historical_source(base, "./static/portal/portal-i18n.js") == base
    with pytest.raises(TypeError):
        voice_steps_natural_historical_source(123, "static/portal/portal.js")
    with pytest.raises(TypeError):
        voice_steps_natural_historical_source(current, None)
    assert voice_steps_natural_historical_source(current, TARGET_FILE) == base


def test_memo_invalid_after_valid_repeated_and_repair() -> None:
    current, base = _current_source(), _base_source()
    start, end = _owner_span(current)
    r0, r1 = _fixture_records()[0], _fixture_records()[1]
    rel0 = r0["key"][len("voiceUi.") :]
    alt_r0 = r0["after"].replace(r0["after_values"]["en"], r0["after_values"]["en"][:-1] + "!", 1)
    dup_key_r0 = f'{r0["after"]}    ["{rel0}","Alt VI","Alt EN","Alt ZH"],\n'
    bad_close = current[start : end - 5] + "\r\n  ];"
    good_close = current[start:end]
    pairs = [
        (_replace_in_owner(current, r0["after"], alt_r0), alt_r0, r0["after"]),
        (_replace_in_owner(current, r0["after"], dup_key_r0), dup_key_r0, r0["after"]),
        (_replace_in_owner(current, r0["after"], r0["before"] + r0["after"]), r0["before"] + r0["after"], r0["after"]),
        (_replace_in_owner(current, r1["after"], _row_prefix(r1) + "\n"), _row_prefix(r1) + "\n", r1["after"]),
        (current[: end - 5] + "\r\n  ];" + current[end:], bad_close, good_close),
    ]
    assert voice_steps_natural_historical_source(current, TARGET_FILE) == base
    assert voice_steps_natural_historical_source(base, TARGET_FILE) == base
    for bad, bad_part, good_part in pairs:
        for _ in range(3):
            with pytest.raises(AssertionError, match=ERROR_MATCH):
                voice_steps_natural_historical_source(bad, TARGET_FILE)
        repaired = bad.replace(bad_part, good_part, 1)
        assert voice_steps_natural_historical_source(repaired, TARGET_FILE) == base
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            voice_steps_natural_historical_source(bad, TARGET_FILE)


def test_nonstring_input_rejected() -> None:
    current = _current_source()
    for bad_source in (None, b"bytes", 123, True, ["line"], {"source": current}):
        with pytest.raises(TypeError):
            voice_steps_natural_historical_source(bad_source, TARGET_FILE)
        with pytest.raises(TypeError):
            voice_steps_natural_historical_source(bad_source, "static/portal/portal.js")
    for bad_file in (None, b"static/portal/portal-i18n.js", 42, Path(TARGET_FILE), [TARGET_FILE]):
        with pytest.raises(TypeError):
            voice_steps_natural_historical_source(current, bad_file)
