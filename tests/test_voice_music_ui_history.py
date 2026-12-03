"""Tests for the finite VOICE-MUSIC-UI-20261203 historical source adapter."""
import hashlib
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.voice_studio_detail_clarity_historical import (
    voice_studio_detail_clarity_historical_source,
)
from tests.helpers.voice_music_ui_historical import (
    FAIL,
    load_voice_music_ui_history_fixture,
    voice_music_ui_historical_source,
)

ROOT = Path(__file__).resolve().parents[1]
BASE_SHA = "c9e266f1c83080e1f379a3b20e5458616f868188"
I18N_FILE = "static/portal/portal-i18n.js"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "voice-music-ui-history.json"
FIXTURE_SHA256 = "f041f9e5e51e5146bd10182d63353064fcaa569f40fd83e2a44b86a19968089d"


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _raw_read(rel: str) -> str:
    with (ROOT / rel).open(encoding="utf-8", newline="") as handle:
        return voice_studio_detail_clarity_historical_source(handle.read(), rel)


def _base_lf(rel: str) -> str:
    proc = subprocess.run(["git", "show", f"{BASE_SHA}:{rel}"], cwd=ROOT, capture_output=True, check=True)
    return proc.stdout.decode("utf-8").replace("\r\n", "\n")


def _build_synth(records, voice="after", music="after", voice_eol="\n", music_eol="\n", prefix="", suffix="", voice_lines=None, music_lines=None, extra_voice=(), extra_music=()):
    parts = [prefix]
    for owner, mode, eol, custom, extra in (
        ("VOICE_STUDIO_UI_COPY_ROWS", voice, voice_eol, voice_lines, extra_voice),
        ("MUSIC_PRODUCT_COPY_ROWS", music, music_eol, music_lines, extra_music),
    ):
        if mode == "omit":
            continue
        rows = custom if custom is not None else [r[mode] + eol for r in records if r["owner"] == owner]
        parts.append(f"  const {owner} = [{eol}{''.join(rows)}{''.join(extra)}  ];{eol}")
    parts.append(suffix)
    return "".join(parts)


def test_fixture_hash_and_schema_validation(tmp_path):
    records = load_voice_music_ui_history_fixture()
    assert len(records) == 22
    assert sum(1 for r in records if r["owner"] == "VOICE_STUDIO_UI_COPY_ROWS") == 18
    assert sum(1 for r in records if r["owner"] == "MUSIC_PRODUCT_COPY_ROWS") == 4
    with pytest.raises(ValueError, match=FAIL):
        load_voice_music_ui_history_fixture(FIXTURE_PATH, "0" * 64)
    raw_obj = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
    mutated = tmp_path / "mutated.json"
    mutated.write_text(json.dumps({**raw_obj, "base_sha": "0" * 40}), encoding="utf-8")
    with pytest.raises(ValueError, match=FAIL):
        load_voice_music_ui_history_fixture(mutated, FIXTURE_SHA256)
    bad_payloads = [
        "{bad json",
        json.dumps({**raw_obj, "spec_id": "OTHER"}),
        json.dumps({**raw_obj, "records": raw_obj["records"][:-1]}),
        json.dumps({**raw_obj, "records": [{**raw_obj["records"][0], "key": raw_obj["records"][1]["key"]}, *raw_obj["records"][1:]]}),
        json.dumps({**raw_obj, "records": [{**raw_obj["records"][0], "after": raw_obj["records"][0]["before"]}, *raw_obj["records"][1:]]}),
        json.dumps({**raw_obj, "records": [{**raw_obj["records"][0], "owner": "MUSIC_PRODUCT_COPY_ROWS"}, *raw_obj["records"][1:]]}),
    ]
    for idx, payload in enumerate(bad_payloads):
        fp = tmp_path / f"bad_{idx}.json"
        fp.write_bytes(payload.encode("utf-8"))
        with pytest.raises(ValueError):
            load_voice_music_ui_history_fixture(fp, _sha256(payload))


def test_actual_current_to_base_c9_exact_and_idempotence():
    raw_i18n = _raw_read(I18N_FILE)
    curr_lf = raw_i18n.replace("\r\n", "\n")
    curr_crlf = curr_lf.replace("\n", "\r\n")
    base_lf = _base_lf(I18N_FILE)
    base_crlf = base_lf.replace("\n", "\r\n")
    peeled_lf = voice_music_ui_historical_source(curr_lf, I18N_FILE)
    peeled_crlf = voice_music_ui_historical_source(curr_crlf, I18N_FILE)
    peeled_raw = voice_music_ui_historical_source(raw_i18n, I18N_FILE)
    assert _sha256(peeled_lf) == _sha256(base_lf) and peeled_lf == base_lf
    assert _sha256(peeled_crlf) == _sha256(base_crlf) and peeled_crlf == base_crlf
    assert _sha256(peeled_raw.replace("\r\n", "\n")) == _sha256(base_lf)
    assert voice_music_ui_historical_source(peeled_lf, I18N_FILE) == base_lf
    assert voice_music_ui_historical_source(peeled_crlf, I18N_FILE) == base_crlf
    assert voice_music_ui_historical_source(base_lf, I18N_FILE) == base_lf


def test_type_guards_foreign_no_signal_mixed_and_unknown_outside_bytes():
    records = load_voice_music_ui_history_fixture()
    for bad in (None, 123, {}):
        with pytest.raises(TypeError):
            voice_music_ui_historical_source(bad, I18N_FILE)
        with pytest.raises(TypeError):
            voice_music_ui_historical_source("ok", bad)
    curr_lf = _raw_read(I18N_FILE).replace("\r\n", "\n")
    assert voice_music_ui_historical_source(curr_lf, "static/portal/portal.js") == curr_lf
    assert voice_music_ui_historical_source(curr_lf, "static/portal/portal.css") == curr_lf
    no_signal = 'const OTHER = [["a","b","c","d"]];\r\n'
    assert voice_music_ui_historical_source(no_signal, I18N_FILE) == no_signal
    extra_v = ['    ["unrelated.v","x","y","z"],\n']
    extra_m = ['    ["unrelated.m", "x", "y", "z"],\r\n']
    prefix = "// crlf-prefix\r\n// unknown-bytes\n"
    suffix = "// tail-lf\n// tail-crlf\r\n// no-eol"
    synth_in = _build_synth(records, voice_eol="\n", music_eol="\r\n", prefix=prefix, suffix=suffix, extra_voice=extra_v, extra_music=extra_m)
    synth_exp = _build_synth(records, voice="before", music="before", voice_eol="\n", music_eol="\r\n", prefix=prefix, suffix=suffix, extra_voice=extra_v, extra_music=extra_m)
    assert voice_music_ui_historical_source(synth_in, I18N_FILE) == synth_exp
    assert voice_music_ui_historical_source(_build_synth(records, voice="before", music="after"), I18N_FILE) == _build_synth(records, voice="before", music="before")
    assert voice_music_ui_historical_source(_build_synth(records, voice="after", music="omit"), I18N_FILE) == _build_synth(records, voice="before", music="omit")


@pytest.mark.parametrize("owner", ["VOICE_STUDIO_UI_COPY_ROWS", "MUSIC_PRODUCT_COPY_ROWS"])
def test_per_owner_negative_cases(owner):
    records = load_voice_music_ui_history_fixture()
    own = [r for r in records if r["owner"] == owner]
    other = [r for r in records if r["owner"] != owner]
    lines_key = "voice_lines" if owner == "VOICE_STUDIO_UI_COPY_ROWS" else "music_lines"
    extra_key = "extra_voice" if owner == "VOICE_STUDIO_UI_COPY_ROWS" else "extra_music"
    eol_key = "voice_eol" if owner == "VOICE_STUDIO_UI_COPY_ROWS" else "music_eol"
    after_lines = [r["after"] + "\n" for r in own]
    bad_cases = [
        {lines_key: [after_lines[0].replace(own[0]["after_values"]["en"], own[0]["after_values"]["en"] + " X"), *after_lines[1:]]},
        {extra_key: [own[0]["after"] + "\n"]},
        {lines_key: [own[0]["before"] + "\n", *after_lines[1:]]},
        {lines_key: after_lines[1:]},
        {extra_key: [other[0]["after"] + "\n"]},
        {"suffix": own[0]["after"] + "\n"},
        {lines_key: [own[0]["after"] + "\r\n", *after_lines[1:]]},
        {eol_key: "\r\n", lines_key: [own[0]["after"] + "\n", *(r["after"] + "\r\n" for r in own[1:])]},
    ]
    for kwargs in bad_cases:
        with pytest.raises(ValueError, match=FAIL):
            voice_music_ui_historical_source(_build_synth(records, **kwargs), I18N_FILE)


def test_duplicate_owner_block_asserts():
    records = load_voice_music_ui_history_fixture()
    dup = _build_synth(records) + _build_synth(records, music="omit")
    with pytest.raises(ValueError, match=FAIL):
        voice_music_ui_historical_source(dup, I18N_FILE)
