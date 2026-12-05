from __future__ import annotations

import hashlib
import json
from pathlib import Path
import subprocess
import sys

import pytest

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from tests.helpers.voice_studio_action_feedback_historical import (  # noqa: E402
    voice_studio_action_feedback_historical_source,
)
from tests.helpers.voice_studio_form_copy_historical import (  # noqa: E402
    voice_studio_form_copy_historical_source,
)

BASE_SHA = "7307323b5e92f6457ebed209b96af6b6ecd23989"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "voice-studio-form-copy-history.json"
FIXTURE_SHA256_LF = "6a725828052800e263db15303a11b8712d92ef8bf7ed5f0c353982ba6278c788"
INTEGRATION_FILE = "static/portal/integration.js"
I18N_FILE = "static/portal/portal-i18n.js"


def _load_fixture() -> dict:
    lf_bytes = FIXTURE_PATH.read_bytes().replace(b"\r\n", b"\n")
    assert len(lf_bytes) == 35230
    assert hashlib.sha256(lf_bytes).hexdigest() == FIXTURE_SHA256_LF
    return json.loads(lf_bytes.decode("utf-8"))


def _git_show_base_bytes(rel_path: str) -> bytes:
    proc = subprocess.run(
        ["git", "show", f"{BASE_SHA}:{rel_path}"],
        cwd=ROOT,
        capture_output=True,
        check=True,
    )
    return proc.stdout


def _build_candidate(base_text: str, records: list[dict]) -> str:
    text = base_text
    for rec in records:
        owner_start, owner_end = rec["owner_start"], rec["owner_end"]
        assert text.count(owner_start) == 1 and text.count(owner_end) == 1
        s_idx = text.index(owner_start)
        e_idx = text.index(owner_end, s_idx)
        owner = text[s_idx:e_idx]
        assert owner.count(rec["before"]) == 1
        owner = owner.replace(rec["before"], rec["after"], 1)
        text = text[:s_idx] + owner + text[e_idx:]
    return text


def _to_crlf(text: str) -> str:
    return text.replace("\r\n", "\n").replace("\n", "\r\n")


def _mutate_line(text: str, predicate, transform) -> str:
    lines = text.split("\n")
    hits = [i for i, line in enumerate(lines) if predicate(line)]
    assert len(hits) == 1
    updated = transform(lines[hits[0]])
    assert updated != lines[hits[0]]
    lines[hits[0]] = updated
    return "\n".join(lines)


@pytest.fixture(scope="module")
def bundle() -> dict:
    fixture = _load_fixture()
    by_id = {rec["id"]: rec for rec in fixture["records"]}
    base_int_bytes = _git_show_base_bytes(INTEGRATION_FILE)
    base_i18n_bytes = _git_show_base_bytes(I18N_FILE)
    base_int, base_i18n = base_int_bytes.decode("utf-8"), base_i18n_bytes.decode("utf-8")
    cand_int = _build_candidate(base_int, [by_id["validation-integration"]])
    cand_i18n = _build_candidate(base_i18n, [by_id["validation-catalogue"], by_id["lane-0"], by_id["lane-1"]])
    return {
        "fixture": fixture,
        "by_id": by_id,
        "base_int_bytes": base_int_bytes,
        "base_i18n_bytes": base_i18n_bytes,
        "base_int": base_int,
        "base_i18n": base_i18n,
        "cand_int": cand_int,
        "cand_i18n": cand_i18n,
    }


def test_fixture_contract_and_real_physical_source(bundle: dict) -> None:
    fixture = bundle["fixture"]
    assert fixture["spec_id"] == "VOICE-STUDIO-FORM-COPY-20261204"
    assert fixture["base_sha"] == BASE_SHA
    assert len(fixture["records"]) == 4
    assert len(fixture["added_rows"]) == 33
    assert len(fixture["changed_rows"]) == 2
    for rel, base_key, cand_key in (
        (INTEGRATION_FILE, "base_int_bytes", "cand_int"),
        (I18N_FILE, "base_i18n_bytes", "cand_i18n"),
    ):
        physical_bytes = (ROOT / rel).read_bytes()
        physical_bytes = voice_studio_action_feedback_historical_source(
            physical_bytes.decode("utf-8"), rel
        ).encode("utf-8")
        base_bytes = bundle[base_key]
        cand_bytes = bundle[cand_key].encode("utf-8")
        assert physical_bytes in (base_bytes, cand_bytes)
        reverted = voice_studio_form_copy_historical_source(physical_bytes.decode("utf-8"), rel)
        assert reverted == base_bytes.decode("utf-8")
        assert voice_studio_form_copy_historical_source(reverted, rel) == reverted


def test_invalid_types_foreign_files_and_no_signal_identity() -> None:
    for bad_src in (None, b"code", 123):
        with pytest.raises(TypeError):
            voice_studio_form_copy_historical_source(bad_src, INTEGRATION_FILE)  # type: ignore[arg-type]
    for bad_file in (None, b"static/portal/integration.js", Path(INTEGRATION_FILE)):
        with pytest.raises(TypeError):
            voice_studio_form_copy_historical_source("const x = 1;\n", bad_file)  # type: ignore[arg-type]
    sample = "const x = 1;\r\nconst y = 2;\r\n"
    for foreign in ("static/portal/portal.js", "app.py", "integration.js", ""):
        assert voice_studio_form_copy_historical_source(sample, foreign) == sample
    for known in (INTEGRATION_FILE, I18N_FILE):
        assert voice_studio_form_copy_historical_source(sample, known) == sample


def test_integration_lf_crlf_idempotence_and_unrelated_retention(bundle: dict) -> None:
    base_int, cand_int = bundle["base_int"], bundle["cand_int"]
    assert voice_studio_form_copy_historical_source(base_int, INTEGRATION_FILE) == base_int
    reverted = voice_studio_form_copy_historical_source(cand_int, INTEGRATION_FILE)
    assert reverted == base_int
    assert voice_studio_form_copy_historical_source(reverted, INTEGRATION_FILE) == base_int
    base_crlf, cand_crlf = _to_crlf(base_int), _to_crlf(cand_int)
    assert voice_studio_form_copy_historical_source(base_crlf, INTEGRATION_FILE) == base_crlf
    assert voice_studio_form_copy_historical_source(cand_crlf, INTEGRATION_FILE) == base_crlf
    tail = "\r\n// unrelated CRLF tail\r\n"
    assert voice_studio_form_copy_historical_source(cand_int + tail, INTEGRATION_FILE) == base_int + tail


def test_integration_fail_closed_cases(bundle: dict) -> None:
    rec = bundle["by_id"]["validation-integration"]
    base_int, cand_int = bundle["base_int"], bundle["cand_int"]
    bad_variants = [
        cand_int.replace(rec["signals"][0], rec["signals"][0] + "_BROKEN", 1),
        cand_int.replace(rec["signals"][1], "voiceStudioValidationTextBroken(", 1),
        cand_int.replace(rec["after"], rec["after"] + "\n" + rec["after"], 1),
        cand_int.replace(rec["owner_end"], f"// {rec['signals'][0]}\n{rec['owner_end']}", 1),
        cand_int + f"\n// {rec['signals'][1]}\n",
        base_int + f"\n{rec['after']}\n",
        _mutate_line(cand_int, lambda ln: ln.startswith(rec["owner_start"]), lambda ln: f"{rec['owner_start']}dup() {{}}\n{ln}"),
        cand_int.replace(rec["owner_end"], "// removed owner_end", 1),
        _mutate_line(cand_int, lambda ln: ln.startswith(rec["owner_start"]), lambda ln: ln + "\r"),
    ]
    for variant in bad_variants:
        with pytest.raises(ValueError):
            voice_studio_form_copy_historical_source(variant, INTEGRATION_FILE)


def test_i18n_complete_independent_old_subset_crlf_and_unknown_rows(bundle: dict) -> None:
    by_id, fixture = bundle["by_id"], bundle["fixture"]
    base_i18n, cand_i18n = bundle["base_i18n"], bundle["cand_i18n"]
    assert voice_studio_form_copy_historical_source(base_i18n, I18N_FILE) == base_i18n
    reverted = voice_studio_form_copy_historical_source(cand_i18n, I18N_FILE)
    assert reverted == base_i18n
    assert len(cand_i18n.split("\n")) - len(reverted.split("\n")) == 33
    assert voice_studio_form_copy_historical_source(reverted, I18N_FILE) == base_i18n
    for row in fixture["added_rows"]:
        short_key = row["key"].replace("customerVoiceStudio.", "", 1)
        assert f'"{short_key}"' in cand_i18n and f'"{short_key}"' not in reverted
    for crow in fixture["changed_rows"]:
        assert crow["after"]["en"] in cand_i18n and crow["after"]["en"] not in reverted
        assert crow["before"]["en"] in reverted
    base_crlf, cand_crlf = _to_crlf(base_i18n), _to_crlf(cand_i18n)
    assert voice_studio_form_copy_historical_source(cand_crlf, I18N_FILE) == base_crlf
    assert voice_studio_form_copy_historical_source(base_crlf, I18N_FILE) == base_crlf
    cat_only = _build_candidate(base_i18n, [by_id["validation-catalogue"]])
    assert voice_studio_form_copy_historical_source(cat_only, I18N_FILE) == base_i18n
    lanes_only = _build_candidate(base_i18n, [by_id["lane-0"], by_id["lane-1"]])
    assert voice_studio_form_copy_historical_source(lanes_only, I18N_FILE) == base_i18n
    lane0_b, lane1_b = by_id["lane-0"]["before"] + "\n", by_id["lane-1"]["before"] + "\n"
    assert lane0_b in base_i18n and lane1_b in base_i18n
    for subset in (base_i18n.replace(lane1_b, "", 1), base_i18n.replace(lane0_b, "", 1), base_i18n.replace(lane0_b, "", 1).replace(lane1_b, "", 1)):
        assert voice_studio_form_copy_historical_source(subset, I18N_FILE) == subset
    unknown_row = '    ["voiceStudio.unknown.keep.row","GIỮ","KEEP","保留"],'
    owner_start = by_id["validation-catalogue"]["owner_start"]
    tail = "\r\n// unrelated CRLF tail\r\n"
    cand_ext = _mutate_line(cand_i18n, lambda ln: ln.startswith(owner_start), lambda ln: ln + "\n" + unknown_row) + tail
    base_ext = _mutate_line(base_i18n, lambda ln: ln.startswith(owner_start), lambda ln: ln + "\n" + unknown_row) + tail
    assert voice_studio_form_copy_historical_source(cand_ext, I18N_FILE) == base_ext


def test_i18n_fail_closed_partial_mixed_duplicate_wrong_and_escaped(bundle: dict) -> None:
    by_id, lane0_row = bundle["by_id"], bundle["fixture"]["changed_rows"][0]["after"]
    base_i18n, cand_i18n = bundle["base_i18n"], bundle["cand_i18n"]
    lane0_b, lane0_a = by_id["lane-0"]["before"], by_id["lane-0"]["after"]
    lane1_b, lane1_a = by_id["lane-1"]["before"], by_id["lane-1"]["after"]
    lanes_only = _build_candidate(base_i18n, [by_id["lane-0"], by_id["lane-1"]])
    cat_rec = by_id["validation-catalogue"]
    is_lbl1 = lambda ln: '"validation.label_01"' in ln
    bad_variants = [
        "\n".join(ln for ln in cand_i18n.split("\n") if not is_lbl1(ln)),
        _mutate_line(cand_i18n, is_lbl1, lambda ln: ln + "\n" + ln),
        cand_i18n.replace(cat_rec["after"], cat_rec["after"] + "\n" + cat_rec["after"], 1),
        _mutate_line(cand_i18n, is_lbl1, lambda ln: ln.replace('"Keyword"', '"Wrong keyword"', 1)),
        _mutate_line(cand_i18n, is_lbl1, lambda ln: ln.replace('"Từ khóa"', '"__SWAP__"').replace('"Keyword"', '"Từ khóa"').replace('"__SWAP__"', '"Keyword"')),
        _mutate_line(cand_i18n, is_lbl1, lambda ln: "[ " + " , ".join(json.dumps(x, ensure_ascii=False) for x in json.loads(ln.strip().rstrip(","))) + " ],"),
        _mutate_line(cand_i18n, is_lbl1, lambda ln: ln.replace('"validation.label_01"', '"\\u0076alidation.label_01"', 1)),
        _mutate_line(cand_i18n, is_lbl1, lambda ln: ln.replace('"validation.label_01"', '"renamed.label_01"', 1)),
        _mutate_line(cand_i18n, is_lbl1, lambda ln: '    ["validation.label_01","Từ khóa","Keyword"],'),
        cand_i18n.replace(lane0_a, lane0_b, 1),
        lanes_only.replace(lane0_a, lane0_b, 1),
        cand_i18n.replace(lane1_a, lane1_b, 1),
        cand_i18n.replace(lane1_a + "\n", "", 1),
        cand_i18n.replace(lane0_a, lane0_a + "\n" + lane0_a, 1),
        cand_i18n.replace(lane0_a, lane0_a.replace("Choose a default voice", "Wrong lane EN", 1), 1),
        cand_i18n.replace(lane0_a, lane0_a.replace(lane0_row["vi"], "__SWAP__").replace(lane0_row["en"], lane0_row["vi"]).replace("__SWAP__", lane0_row["en"]), 1),
        cand_i18n.replace(lane0_a, lane0_a.replace('"lane.description"', '"\\u006cane.description"', 1), 1),
        cand_i18n.replace(lane0_a, lane0_a.replace('["lane.description",', '[ "lane.description" ,', 1), 1),
        cand_i18n.replace(lane0_a, lane0_a.replace('"lane.description"', '"renamed.lane.description"', 1), 1),
        base_i18n + '\n    ["validation.label_01","Từ khóa","Keyword","关键词"],\n',
        base_i18n + '\n    ["renamed.val","T\\u1eeb kh\\u00f3a","Keyword","\\u5173\\u952e\\u8bcd"],\n',
        base_i18n + f"\n{lane0_a}\n",
        base_i18n + "\n" + lane0_a.replace('"lane.description"', '"renamed.lane"', 1) + "\n",
        _mutate_line(cand_i18n, lambda ln: ln.startswith(cat_rec["owner_start"]), lambda ln: f"{ln}\n{ln}"),
        cand_i18n.replace(cat_rec["owner_end"], "// removed owner_end", 1),
        _mutate_line(cand_i18n, lambda ln: ln.startswith(cat_rec["owner_start"]), lambda ln: ln + "\r"),
    ]
    for variant in bad_variants:
        with pytest.raises(ValueError):
            voice_studio_form_copy_historical_source(variant, I18N_FILE)


def test_alias_amendment_and_escapes() -> None:
    fx = _load_fixture()
    by_id = {r["id"]: r for r in fx["records"]}
    cat_rec, int_rec = by_id["validation-catalogue"], by_id["validation-integration"]
    int_file = str(int_rec.get("file") or "static/portal/integration.js")
    base_i18n = _git_show_base_bytes(I18N_FILE).decode("utf-8")
    base_int = _git_show_base_bytes(int_file).decode("utf-8")
    cand_i18n = _build_candidate(base_i18n, [cat_rec, by_id["lane-0"], by_id["lane-1"]])
    cand_int = _build_candidate(base_int, [int_rec])
    eol = "\r\n" if "\r\n" in base_i18n else "\n"
    assert voice_studio_form_copy_historical_source(base_i18n, I18N_FILE) == base_i18n
    assert voice_studio_form_copy_historical_source(base_int, int_file) == base_int
    assert voice_studio_form_copy_historical_source(cand_i18n, I18N_FILE) == base_i18n
    assert voice_studio_form_copy_historical_source(cand_int, int_file) == base_int
    for base_src, rec, fp in ((base_i18n, cat_rec, I18N_FILE), (base_int, int_rec, int_file)):
        os_t, oe_t = str(rec["owner_start"]), str(rec["owner_end"])
        for mut in (base_src.replace(os_t, f"{os_t}\n{os_t}", 1), base_src.replace(oe_t, "// e", 1), base_src.replace(os_t, "// s", 1).replace(oe_t, "// e", 1), base_src.replace(os_t, f"{os_t}\n// m\r\n", 1)):
            assert voice_studio_form_copy_historical_source(mut, fp) == mut
    assert voice_studio_form_copy_historical_source(base_int + "\n// validation generic word\n", int_file) == base_int + "\n// validation generic word\n"
    added = {r["key"].split("customerVoiceStudio.")[-1]: r for r in fx["added_rows"]}
    alias_map = {
        "validation.label_01": ("filter.tag.label",), "validation.label_02": ("field.title.label",), "validation.label_03": ("field.kind.label",),
        "validation.label_04": ("field.languageLabel", "field.language.label", "script.field.language"), "validation.label_05": ("vaultKind.deliveryStyle", "field.style.label"),
        "validation.label_06": ("field.context.label",), "validation.label_07": ("field.consent.label",), "validation.label_08": ("field.consentNote.label",),
        "validation.label_11": ("script.field.title",), "validation.label_12": ("script.field.kind",), "validation.label_13": ("script.field.audience",),
        "validation.label_14": ("script.field.text",), "validation.label_16": ("script.field.pronunciation",), "validation.label_17": ("filter.q.label",),
    }
    alias_lines = [line for vk, aks in alias_map.items() for ak in aks for raw in (json.dumps([ak, added[vk]["vi"], added[vk]["en"], added[vk]["zh"]], ensure_ascii=False),) for line in (f"    {raw}", f"    ,{raw},", f"    , {raw}")]
    l01, l02, l09 = added["validation.label_01"], added["validation.label_02"], added["validation.label_09"]
    pos_block = eol.join(alias_lines + [f'    ,{json.dumps(["detail.editor.title", l01["vi"] + " chi tiết", l01["en"] + " detail", l01["zh"] + " 详情"], ensure_ascii=False)},', f'    {json.dumps(["field.brandKeywords", "Từ khóa " + l01["vi"], "Keyword " + l01["en"], "关键词 " + l01["zh"]], ensure_ascii=False)}', "    // Từ khóa / Keyword / 关键词"])
    for pos in (base_i18n.replace(cat_rec["owner_end"], f"{pos_block}{eol}{cat_rec['owner_end']}", 1), f"{base_i18n}{eol}{pos_block}{eol}"):
        assert voice_studio_form_copy_historical_source(pos, I18N_FILE) == pos
    u_esc = lambda s: "".join(f"\\u{ord(c):04x}" for c in s)
    bad_rows = [
        f'    {json.dumps(["filter.tag.label", l01["en"], l01["vi"], l01["zh"]], ensure_ascii=False)}',
        f'    {json.dumps(["filter.tag.label", l02["vi"], l02["en"], l02["zh"]], ensure_ascii=False)}',
        '    ["validation.label_09", "x", "y"',
        f'    ["renamed.bad", {json.dumps(l09["vi"], ensure_ascii=False)}, {json.dumps(l09["en"], ensure_ascii=False)}, {json.dumps(l09["zh"], ensure_ascii=False)}',
        f'    ["{u_esc("customerVoiceStudio.validation.label_09")}", "{u_esc(l09["vi"])}", "{u_esc(l09["en"])}", "{u_esc(l09["zh"])}"]',
    ]
    for vk in ["validation.label_09", "validation.label_10", "validation.label_15", *alias_map]:
        r = added[vk]
        bad_rows.extend((f'    ,{json.dumps(["renamed.copy.key", r["vi"], r["en"], r["zh"]], ensure_ascii=False)},', f'    ["{u_esc("renamed.copy.key")}", "{u_esc(r["vi"])}", "{u_esc(r["en"])}", "{u_esc(r["zh"])}"]', f'    , ["{u_esc(vk)}", "{u_esc(r["vi"])}", "{u_esc(r["en"])}", "{u_esc(r["zh"])}"]'))
    for row in bad_rows:
        for variant in (base_i18n.replace(cat_rec["owner_end"], f"{row}{eol}{cat_rec['owner_end']}", 1), f"{base_i18n}{eol}{row}{eol}", row):
            with pytest.raises(ValueError):
                voice_studio_form_copy_historical_source(variant, I18N_FILE)
    for bad_int in (cand_int.replace(str(int_rec["owner_start"]), f"{int_rec['owner_start']}\n// m\r\n", 1), base_int + "\n" + str(int_rec["signals"][0])):
        with pytest.raises(ValueError):
            voice_studio_form_copy_historical_source(bad_int, int_file)
    with pytest.raises(ValueError):
        voice_studio_form_copy_historical_source(cand_i18n.replace('"validation.label_01"', '"filter.tag.label"', 1), I18N_FILE)
    extra_alias = f'{eol}    {json.dumps(["filter.tag.label", l01["vi"], l01["en"], l01["zh"]], ensure_ascii=False)}{eol}'
    assert voice_studio_form_copy_historical_source(cand_i18n + extra_alias, I18N_FILE) == base_i18n + extra_alias
