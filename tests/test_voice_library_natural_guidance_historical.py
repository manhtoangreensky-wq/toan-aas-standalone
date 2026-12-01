"""Pressure tests for the finite Voice library natural guidance historical adapter."""

from functools import lru_cache
import hashlib
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.voice_library_natural_guidance_historical import (
    voice_library_natural_historical_source,
)
from tests.helpers.voice_flow_natural_guidance_historical import (
    voice_flow_natural_historical_source,
)
from tests.helpers.voice_steps_natural_guidance_historical import (
    voice_steps_natural_historical_source,
)
from tests.helpers.voice_upload_selection_historical import (
    voice_upload_selection_historical_source,
)

ROOT = Path(__file__).resolve().parents[1]
TARGET_FILE = "static/portal/portal-i18n.js"
SPEC_ID = "VOICE-NATURAL-LIBRARY-02"
BASE_SHA = "32ae94bb718ac47f6a8e56ee5ee5dc7a73809e56"
CURRENT_SOURCE_SHA = "38e10da30f267e255208d9d3f69a6964a42ada9e"
BASE_SOURCE_SHA256 = "5c60899014bbabdb16bb7ef826a0c91b88a5efe00eae5f1c02ed5c61ed31ef53"
CURRENT_SOURCE_SHA256 = "058a7fcfee025b484e929e9932d98dbd6f0bf3309b23719820afe0114e6c1605"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "voice-library-natural-guidance-history.json"
EXPECTED_FIXTURE_SHA256 = "610bf8d86bae89023f1430dc6b9ad53eba9e206992eeffa28a400bff4fda1ee9"
OWNER_START = "  const VOICE_UI_COPY_ROWS = ["
OWNER_END = "\n  ];"
ERROR_MATCH = "Unreviewed Voice library natural guidance history"
EXPECTED_KEYS = (
    "voiceUi.output.waiting",
    "voiceUi.output.help",
    "voiceUi.library.description",
    "voiceUi.library.emptyHelp",
    "voiceUi.library.read.loading.body",
    "voiceUi.library.read.guarded.body",
    "voiceUi.library.previewMetadata",
    "voiceUi.library.actionsDescription",
)
EXPECTED_ROW_HASHES = {
    "voiceUi.output.waiting": ("366696692eb0d14da38195eef9fb64ba4f14167dedc1afe194fd924b71f382e6", "b902e66f7b5a0498a79a5a7cd9e5a6d0439d93d7511b35ad92fd4f9759fd4db8"),
    "voiceUi.output.help": ("ce51d9d47ab6b9c7bb8de145799c3ad3d51f2353cd3ff482d062266c0acf45ed", "ba0029f78f2e3ae180d8209faccd9ffaeca914aa0744c7196dd5a7557b9ed764"),
    "voiceUi.library.description": ("983c02e3686539246f6b2a208fed0009e8820aded8dbca633656c66e92df709a", "77badd14417364e4ea6758b33f4255548480737ad549db3ba7e6b752593b993d"),
    "voiceUi.library.emptyHelp": ("35fda7608aae8e08a255acd7090b04203b5623443301da7c674537399d45641b", "3f14954427fb4a36a3b68e921b7759beb14bd4d47a408f2fb38d66457c2f0a07"),
    "voiceUi.library.read.loading.body": ("258e19f08e8c45cba4758413991eeeb7cc72a3a734fc7e05d1056df09bc4707c", "fc061663d48a128fb3c3543e9e11f5b0ae22220fbc208600034be8a156362ce4"),
    "voiceUi.library.read.guarded.body": ("b0b34fe4af0e398046f0490496acf16d518b00cea9f5a42c193ea323520739c5", "1e1f69ca812e315831b6a4502fd5dedcc1cd14eff666656508c13e75cfe27724"),
    "voiceUi.library.previewMetadata": ("fc1717907270454e8eb0d7e34d30907b8f3f54cb4907f052a3e1bf3ce795257b", "48cf708829d1c52c6b5584183dfe47c86f6c409e2e4a715b94a7cf2854c31eae"),
    "voiceUi.library.actionsDescription": ("917cbaf84bfa5d5c14531b9708751abf49bbbb55b3fdc3a7ad6e23efaf0f6855", "64252d286a0f1b0c862d41a17702ed181c70f380f4e00512406bb2079d475722"),
}


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


@lru_cache(maxsize=1)
def _base_source() -> str:
    proc = subprocess.run(
        ["git", "-C", str(ROOT), "show", f"{BASE_SHA}:{TARGET_FILE}"],
        check=True,
        capture_output=True,
    )
    return proc.stdout.decode("utf-8").replace("\r\n", "\n")


@lru_cache(maxsize=1)
def _current_source() -> str:
    return voice_steps_natural_historical_source(
        voice_flow_natural_historical_source(
            voice_upload_selection_historical_source(
                (ROOT / TARGET_FILE).read_bytes().decode("utf-8"),
                TARGET_FILE,
            ),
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
    pos = text.index(old, start, end)
    return text[:pos] + replacement


def test_fixture_integrity() -> None:
    canonical = FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert _sha256(canonical) == EXPECTED_FIXTURE_SHA256
    data = json.loads(canonical)
    assert data["spec_id"] == SPEC_ID
    assert data["base_sha"] == BASE_SHA
    assert data["current_source_sha"] == CURRENT_SOURCE_SHA
    assert data["file"] == TARGET_FILE
    assert data["base_source_sha256"] == BASE_SOURCE_SHA256
    assert data["current_source_sha256"] == CURRENT_SOURCE_SHA256
    records = data["records"]
    assert len(records) == 8
    assert tuple(r["key"] for r in records) == EXPECTED_KEYS
    for record in records:
        key = record["key"]
        assert record["file"] == TARGET_FILE
        before, after = record["before"], record["after"]
        assert before != after and before.endswith("\n") and after.endswith("\n")
        assert "\r" not in before and "\r" not in after
        assert before.count("\n") == 1 and after.count("\n") == 1
        assert _sha256(before) == record["before_sha256"] == EXPECTED_ROW_HASHES[key][0]
        assert _sha256(after) == record["after_sha256"] == EXPECTED_ROW_HASHES[key][1]
        bvals, avals = record["before_values"], record["after_values"]
        assert set(bvals) == {"vi", "en", "zh"} and set(avals) == {"vi", "en", "zh"}
        assert all(
            isinstance(bvals[l], str) and bvals[l] and isinstance(avals[l], str) and avals[l] and avals[l] != bvals[l]
            for l in ("vi", "en", "zh")
        )
        rel_key = key[len("voiceUi.") :]
        assert before == f'    ["{rel_key}","{bvals["vi"]}","{bvals["en"]}","{bvals["zh"]}"],\n'
        assert after == f'    ["{rel_key}","{avals["vi"]}","{avals["en"]}","{avals["zh"]}"],\n'


def test_real_current_restores_exact_git_base() -> None:
    raw_current = voice_steps_natural_historical_source(
        voice_flow_natural_historical_source(
            voice_upload_selection_historical_source(
                (ROOT / TARGET_FILE).read_bytes().decode("utf-8"),
                TARGET_FILE,
            ),
            TARGET_FILE,
        ),
        TARGET_FILE,
    )
    current = _current_source()
    base = _base_source()
    assert _sha256(base) == BASE_SOURCE_SHA256
    assert _sha256(current) == CURRENT_SOURCE_SHA256
    assert current != base
    restored_raw = voice_library_natural_historical_source(raw_current, TARGET_FILE)
    assert restored_raw.replace("\r\n", "\n") == base
    if "\r\n" in raw_current:
        assert restored_raw == base.replace("\n", "\r\n")
    assert voice_library_natural_historical_source(current, TARGET_FILE) == base


def test_base_and_no_signal_identity() -> None:
    base = _base_source()
    base_crlf = base.replace("\n", "\r\n")
    start, end = _owner_span(base)
    outside_base = base[:start] + base[end:]
    assert "output.waiting" in outside_base
    assert voice_library_natural_historical_source(base, TARGET_FILE) == base
    assert voice_library_natural_historical_source(base_crlf, TARGET_FILE) == base_crlf
    assert voice_library_natural_historical_source("", TARGET_FILE) == ""

    r0 = _fixture_records()[0]
    diff_idx = next(i for i, (b, a) in enumerate(zip(r0["before"], r0["after"])) if b != a)
    r0_prefix = r0["after"][: diff_idx + 1]
    foreign_outside = (
        "  const OTHER_PRODUCT_COPY_ROWS = [\n"
        f'{r0_prefix} khác.","Other product EN.","Other product ZH."],\n'
        '    ["library.description","Các giọng ngoài phạm vi.","Other EN.","Other ZH."],\n'
        "  ];\n"
    )
    assert voice_library_natural_historical_source(foreign_outside, TARGET_FILE) == foreign_outside
    wrapped_base = f"{foreign_outside}{base}\n{foreign_outside}"
    assert voice_library_natural_historical_source(wrapped_base, TARGET_FILE) == wrapped_base


def test_foreign_file_identity() -> None:
    current = _current_source()
    r0 = _fixture_records()[0]
    malformed_foreign = _replace_in_owner(current, r0["after"], r0["before"])
    for wrong_file in (
        "static/portal/portal.js",
        "static/portal/integration.js",
        "portal-i18n.js",
        "static\\portal\\portal-i18n.js",
        "extra/static/portal/portal-i18n.js",
        "static/portal/portal-i18n.js/",
        "",
    ):
        assert voice_library_natural_historical_source(current, wrong_file) == current
        assert voice_library_natural_historical_source(malformed_foreign, wrong_file) == malformed_foreign


def test_unknown_bytes_and_eol_preserved() -> None:
    current = _current_source()
    base = _base_source()
    foreign_rel = '    ["output.waiting","Kết quả chỉ hiệ khác.","Other","Other"],\n'
    prefix = f"// foreign-prefix\r\n  const OTHER_COPY = [\n{foreign_rel}  ];\n"
    suffix = '\n// foreign-suffix: giữ nguyên — 保留\n// ["library.emptyHelp","Hiện không có"]\n'
    assert (
        voice_library_natural_historical_source(prefix + current + suffix, TARGET_FILE)
        == prefix + base + suffix
    )
    current_crlf = current.replace("\n", "\r\n")
    base_crlf = base.replace("\n", "\r\n")
    assert "\r\n" in current_crlf
    assert voice_library_natural_historical_source(current_crlf, TARGET_FILE) == base_crlf
    crlf_prefix = f"// crlf-prefix\n{foreign_rel}".replace("\n", "\r\n")
    crlf_suffix = "\r\n// crlf-suffix: giữ nguyên\r\n"
    assert (
        voice_library_natural_historical_source(crlf_prefix + current_crlf + crlf_suffix, TARGET_FILE)
        == crlf_prefix + base_crlf + crlf_suffix
    )


def test_idempotence() -> None:
    current = _current_source()
    base = _base_source()
    once = voice_library_natural_historical_source(current, TARGET_FILE)
    twice = voice_library_natural_historical_source(once, TARGET_FILE)
    assert once == base and twice == base

    current_crlf = current.replace("\n", "\r\n")
    base_crlf = base.replace("\n", "\r\n")
    once_crlf = voice_library_natural_historical_source(current_crlf, TARGET_FILE)
    twice_crlf = voice_library_natural_historical_source(once_crlf, TARGET_FILE)
    assert once_crlf == base_crlf and twice_crlf == base_crlf

    prefix = "// foreign-prefix\r\n"
    suffix = "\n// foreign-suffix: giữ nguyên\n"
    once_wrapped = voice_library_natural_historical_source(prefix + current + suffix, TARGET_FILE)
    twice_wrapped = voice_library_natural_historical_source(once_wrapped, TARGET_FILE)
    assert once_wrapped == prefix + base + suffix and twice_wrapped == once_wrapped


def test_malformed_vectors_rejected() -> None:
    current = _current_source()
    current_crlf = current.replace("\n", "\r\n")
    base = _base_source()
    records = _fixture_records()
    start, end = _owner_span(current)
    b_start, b_end = _owner_span(base)
    c_start, c_end = _owner_span(current_crlf)
    assert current[end - 5 : end] == OWNER_END
    assert current_crlf[c_end - 6 : c_end] == "\r\n  ];"
    for record in records:
        assert record["after"] in current[start:end] and record["before"] in base[b_start:b_end]

    vectors: list[tuple[str, str]] = []
    for rec in records:
        key = rec["key"]
        before_crlf, after_crlf = rec["before"].replace("\n", "\r\n"), rec["after"].replace("\n", "\r\n")
        en_val, zh_val = rec["after_values"]["en"], rec["after_values"]["zh"]
        altered_en = rec["after"].replace(f'"{en_val}"', f'"{en_val[:-1]}!"', 1)
        altered_zh = rec["after"].replace(f'"{zh_val}"', f'"{zh_val[:-1]}！"', 1)
        assert altered_en != rec["after"] and altered_zh != rec["after"]
        diff_idx = next(i for i, (b, a) in enumerate(zip(rec["before"], rec["after"])) if b != a)
        prefix = rec["after"][: diff_idx + 1]
        assert prefix not in rec["before"] and not any(v in prefix for v in rec["after_values"].values())
        vectors.extend([
            (f"replace_{key}", _replace_in_owner(current, rec["after"], rec["before"])),
            (f"delete_{key}", _replace_in_owner(current, rec["after"], "")),
            (f"dup_lf_{key}", _replace_in_owner(current, rec["after"], rec["after"] * 2)),
            (f"dup_crlf_{key}", _replace_in_owner(current_crlf, after_crlf, after_crlf * 2)),
            (f"before_after_lf_{key}", _replace_in_owner(current, rec["after"], rec["before"] + rec["after"])),
            (f"before_after_crlf_{key}", _replace_in_owner(current_crlf, after_crlf, before_crlf + after_crlf)),
            (f"alter_en_{key}", _replace_in_owner(current, rec["after"], altered_en)),
            (f"alter_zh_{key}", _replace_in_owner(current, rec["after"], altered_zh)),
            (f"one_after_{key}", _replace_in_owner(base, rec["before"], rec["after"])),
            (f"lf_one_crlf_{key}", _replace_in_owner(current, rec["after"], after_crlf)),
            (f"crlf_one_lf_{key}", _replace_in_owner(current_crlf, after_crlf, rec["after"])),
            (f"prefix_closed_{key}", _replace_in_owner(base, rec["before"], f"{prefix}\n")),
            (f"prefix_trunc_{key}", _truncate_in_owner(base, rec["before"], prefix)),
        ])

    half_a, half_b = current, current
    for rec in records[:4]:
        half_a = _replace_in_owner(half_a, rec["after"], rec["before"])
    for rec in records[4:]:
        half_b = _replace_in_owner(half_b, rec["after"], rec["before"])
    r0, r1, r2, _, r4, r5, r6, _ = records
    vectors.extend([
        ("half_mixed_a", half_a),
        ("half_mixed_b", half_b),
        ("lf_crlf_close", current[: end - 5] + "\r\n  ];" + current[end:]),
        ("crlf_lf_close", current_crlf[: c_end - 6] + "\n  ];" + current_crlf[c_end:]),
        ("trunc_after_r0", current[: current.index(r0["after"], start, end) + len(r0["after"])]),
        ("trunc_mid_r2", current[: current.index(r2["after"], start, end) + len(r2["after"]) // 2]),
        ("trunc_before_close", current[: end - 5]),
        ("bare_cr", _replace_in_owner(current, r1["after"], r1["after"].replace("\n", "\r"))),
        ("indent", _replace_in_owner(current, r4["after"], r4["after"].lstrip(" "))),
        ("commented_out", _replace_in_owner(current, r4["after"], f"// {r4['after']}")),
        ("no_terminal_lf", _replace_in_owner(current, r5["after"], r5["after"].rstrip("\n"))),
        ("signal_only_owner", _replace_in_owner(base, r6["before"], f'    // {r6["after_values"]["en"]}\n')),
        ("dup_owner_block", f"{current}\n{current[start:end]}\n"),
    ])
    for _label, invalid in vectors:
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            voice_library_natural_historical_source(invalid, TARGET_FILE)


def test_nonstring_input_rejected() -> None:
    current = _current_source()
    for bad_source in (None, b"bytes", 123, True, ["line"], {"source": current}):
        with pytest.raises(TypeError):
            voice_library_natural_historical_source(bad_source, TARGET_FILE)
        with pytest.raises(TypeError):
            voice_library_natural_historical_source(bad_source, "static/portal/portal.js")
    for bad_file in (None, b"static/portal/portal-i18n.js", 42, Path(TARGET_FILE), [TARGET_FILE]):
        with pytest.raises(TypeError):
            voice_library_natural_historical_source(current, bad_file)
