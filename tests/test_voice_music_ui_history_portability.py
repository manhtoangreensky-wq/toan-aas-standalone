"""Portability and no-signal tests for VOICE-MUSIC-UI-20261203 historical adapter."""
import hashlib
import json
from pathlib import Path

import pytest

from tests.helpers.voice_music_ui_historical import (
    FAIL,
    load_voice_music_ui_history_fixture,
    voice_music_ui_historical_source,
)

ROOT = Path(__file__).resolve().parents[1]
I18N_FILE = "static/portal/portal-i18n.js"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "voice-music-ui-history.json"
FIXTURE_SHA256 = "f041f9e5e51e5146bd10182d63353064fcaa569f40fd83e2a44b86a19968089d"


def _build_old_owner_source(records, eol="\n"):
    voice_rows = [r["before"] for r in records if r["owner"] == "VOICE_STUDIO_UI_COPY_ROWS"]
    music_rows = [r["before"] for r in records if r["owner"] == "MUSIC_PRODUCT_COPY_ROWS"]
    lines = [
        "const VOICE_STUDIO_UI_COPY_ROWS = [",
        *voice_rows,
        "];",
        "const MUSIC_PRODUCT_COPY_ROWS = [",
        *music_rows,
        "];",
        "",
    ]
    return eol.join(lines)


def test_fixture_accepts_lf_and_crlf_and_rejects_tampered_value(tmp_path: Path):
    lf_bytes = FIXTURE_PATH.read_bytes().replace(b"\r\n", b"\n")
    assert hashlib.sha256(lf_bytes).hexdigest() == FIXTURE_SHA256
    crlf_bytes = lf_bytes.replace(b"\n", b"\r\n")
    assert hashlib.sha256(crlf_bytes).hexdigest() != FIXTURE_SHA256
    lf_path = tmp_path / "lf.json"
    crlf_path = tmp_path / "crlf.json"
    lf_path.write_bytes(lf_bytes)
    crlf_path.write_bytes(crlf_bytes)
    lf_records = load_voice_music_ui_history_fixture(lf_path)
    crlf_records = load_voice_music_ui_history_fixture(crlf_path)
    assert len(lf_records) == 22
    assert len(crlf_records) == 22
    assert crlf_records == lf_records
    data = json.loads(lf_bytes.decode("utf-8"))
    row = json.loads(lf_records[0]["after_core"])
    row[2] = f"{row[2]}-tampered"
    data["records"][0]["after"] = f"    {json.dumps(row, ensure_ascii=False)},"
    tampered_lf = f"{json.dumps(data, ensure_ascii=False, indent=2)}\n".encode("utf-8")
    bad_lf = tmp_path / "bad_lf.json"
    bad_crlf = tmp_path / "bad_crlf.json"
    bad_lf.write_bytes(tampered_lf)
    bad_crlf.write_bytes(tampered_lf.replace(b"\n", b"\r\n"))
    with pytest.raises(ValueError, match="fixture sha256 mismatch"):
        load_voice_music_ui_history_fixture(bad_lf)
    with pytest.raises(ValueError, match="fixture sha256 mismatch"):
        load_voice_music_ui_history_fixture(bad_crlf)


def test_no_signal_returns_exact_identity_for_empty_unclosed_and_old_owners():
    dup_empty = "const VOICE_STUDIO_UI_COPY_ROWS = [\n];\nconst VOICE_STUDIO_UI_COPY_ROWS = [\n];\n"
    unclosed = 'const VOICE_STUDIO_UI_COPY_ROWS = [\n  ["legacyKey", "vi", "en", "zh"],\n'
    out_dup = voice_music_ui_historical_source(dup_empty, I18N_FILE)
    out_unclosed = voice_music_ui_historical_source(unclosed, I18N_FILE)
    assert out_dup == dup_empty and out_dup is dup_empty
    assert out_unclosed == unclosed and out_unclosed is unclosed
    records = load_voice_music_ui_history_fixture()
    old_crlf = _build_old_owner_source(records, "\r\n")
    voice_before = [r["before"] for r in records if r["owner"] == "VOICE_STUDIO_UI_COPY_ROWS"]
    dup_old = "\n".join(["const VOICE_STUDIO_UI_COPY_ROWS = [", *voice_before, "];", "const VOICE_STUDIO_UI_COPY_ROWS = [", *voice_before, "];", ""])
    unclosed_old = "\n".join(["const VOICE_STUDIO_UI_COPY_ROWS = [", *voice_before, ""])
    out_old = voice_music_ui_historical_source(old_crlf, I18N_FILE)
    out_dup_old = voice_music_ui_historical_source(dup_old, I18N_FILE)
    out_unclosed_old = voice_music_ui_historical_source(unclosed_old, I18N_FILE)
    assert out_old == old_crlf and out_old is old_crlf
    assert out_dup_old == dup_old and out_dup_old is dup_old
    assert out_unclosed_old == unclosed_old and out_unclosed_old is unclosed_old


def test_fail_closed_when_one_new_row_is_in_duplicate_unclosed_or_detached():
    records = load_voice_music_ui_history_fixture()
    sample = next(r for r in records if r["owner"] == "VOICE_STUDIO_UI_COPY_ROWS")
    dup_with_new = f"const VOICE_STUDIO_UI_COPY_ROWS = [\n];\nconst VOICE_STUDIO_UI_COPY_ROWS = [\n{sample['after']}\n];\n"
    unclosed_with_new = f"const VOICE_STUDIO_UI_COPY_ROWS = [\n{sample['after']}\n"
    detached_with_new = f"const UNRELATED_COPY_ROWS = [\n{sample['after']}\n];\n"
    with pytest.raises(ValueError, match=f"{FAIL}: duplicate owner block"):
        voice_music_ui_historical_source(dup_with_new, I18N_FILE)
    with pytest.raises(ValueError, match=f"{FAIL}: unclosed owner block"):
        voice_music_ui_historical_source(unclosed_with_new, I18N_FILE)
    with pytest.raises(ValueError, match=f"{FAIL}: detached"):
        voice_music_ui_historical_source(detached_with_new, I18N_FILE)


def test_renamed_escaped_new_values_fail_inside_and_outside_each_owner():
    records = load_voice_music_ui_history_fixture()
    for owner in ("VOICE_STUDIO_UI_COPY_ROWS", "MUSIC_PRODUCT_COPY_ROWS"):
        rec = next(row for row in records if row["owner"] == owner)
        raw = json.dumps(["changed.key", *[rec["after_values"][loc] for loc in ("vi", "en", "zh")]], ensure_ascii=False)
        row = "".join(f"\\u{ord(ch):04x}" if ch.isalpha() or ord(ch) >= 128 else ch for ch in raw)
        for container in (owner, "UNRELATED_COPY_ROWS"):
            with pytest.raises(ValueError, match="Unreviewed voice/music UI history"):
                voice_music_ui_historical_source(f"const {container} = [\n{row}\n];\n", I18N_FILE)
