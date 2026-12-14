"""Tests for the finite STEP6-ISOLATED-DELTA/C04-DUPLICATE-DESTINATION-FEEDBACK adapter."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import subprocess
import sys
from types import MappingProxyType

import pytest

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from tests.helpers import voice_vault_duplicate_destination_historical as helper_mod
from tests.helpers.voice_script_history_historical import apply_voice_script_history_historical
from tests.helpers.voice_vault_duplicate_destination_historical import (
    APPLICATION_PROPOSAL_SHA256,
    BASE_SHA,
    FAIL,
    FILE,
    FILE_PINS,
    FIXTURE_FILE,
    FIXTURE_SHA256,
    RECORDS,
    SCHEMA_VERSION,
    SPEC_ID,
    apply_voice_vault_duplicate_destination_historical,
)

INT_FILE = "static/portal/integration.js"
FIXTURE_PATH = ROOT / FIXTURE_FILE
_EXPECTED_IDS = [
    "C04-duplicate-helper",
    "C04-duplicate-snapshot",
    "C04-duplicate-callsite",
]


def _sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _git_show(sha: str, rel: str) -> str:
    proc = subprocess.run(["git", "-C", str(ROOT), "show", f"{sha}:{rel}"], check=True, capture_output=True)
    return proc.stdout.decode("utf-8").replace("\r\n", "\n")


def test_exports_and_pinned_fixture_metadata() -> None:
    expected = {
        "SCHEMA_VERSION",
        "SPEC_ID",
        "BASE_SHA",
        "APPLICATION_PROPOSAL_SHA256",
        "FIXTURE_FILE",
        "FIXTURE_SHA256",
        "FILE",
        "FAIL",
        "FILE_PINS",
        "RECORDS",
        "apply_voice_vault_duplicate_destination_historical",
    }
    assert set(helper_mod.__all__) == expected
    assert {n for n in dir(helper_mod) if not n.startswith("_") and n != "annotations"} == expected
    assert SCHEMA_VERSION == "c04-duplicate-destination-history.v1"
    assert SPEC_ID == "STEP6-ISOLATED-DELTA/C04-DUPLICATE-DESTINATION-FEEDBACK"
    assert BASE_SHA == "677f9334055c6166f9a6f056b7be103ff06bb0ee"
    assert APPLICATION_PROPOSAL_SHA256 == "219417157ffc7a97ce0553a6c6d63ed1a9d88d08dfa12400d35d7471779f99c2"
    assert FIXTURE_FILE == "tests/fixtures/voice-vault-duplicate-destination-history.json"
    assert FIXTURE_SHA256 == "966202288aa3898dd06286aa138d4357cd28a17bfad0d91287e614516e229e3b"
    assert FILE == INT_FILE
    assert isinstance(FAIL, str) and FAIL
    assert hashlib.sha256(FIXTURE_PATH.read_bytes()).hexdigest() == FIXTURE_SHA256
    assert isinstance(FILE_PINS, MappingProxyType) and tuple(FILE_PINS) == (INT_FILE,)
    pin = FILE_PINS[INT_FILE]
    assert isinstance(pin, MappingProxyType)
    with pytest.raises(TypeError):
        pin["file"] = "mutated"  # type: ignore[index]
    assert pin["base_source_lf_sha256"] == "756dca6bc2f2c0cbe9552320024c490c7d7b3d5f81a8867f5b252e1a0e0b47fd"
    assert pin["candidate_source_lf_sha256"] == "73aafafde56d8df0ef137b85dcceda454ec4fc90188ba61c832435b4a181ec49"
    assert pin["record_ids"] == tuple(_EXPECTED_IDS)
    assert isinstance(RECORDS, tuple) and len(RECORDS) == 3 and [rec["id"] for rec in RECORDS] == _EXPECTED_IDS
    for rec in RECORDS:
        assert isinstance(rec, MappingProxyType)
        with pytest.raises(TypeError):
            rec["id"] = "mutated"  # type: ignore[index]
        assert rec["file"] == INT_FILE and rec["before"] and rec["after"] and rec["before"] != rec["after"]
        assert "\r" not in rec["before"] and "\r" not in rec["after"]
        assert _sha(rec["before"]) == rec["before_sha256"] and _sha(rec["after"]) == rec["after_sha256"]


def test_git_base_forward_physical_provenance_and_full_source_inverse() -> None:
    pin = FILE_PINS[INT_FILE]
    base_lf = _git_show(BASE_SHA, INT_FILE)
    assert _sha(base_lf) == pin["base_source_lf_sha256"]
    expected_lf, cursor = base_lf, 0
    for rec in RECORDS:
        assert base_lf.count(rec["before"]) == 1 and rec["after"] not in base_lf
        pos = expected_lf.index(rec["before"], cursor)
        expected_lf = expected_lf[:pos] + rec["after"] + expected_lf[pos + len(rec["before"]):]
        cursor = pos + len(rec["after"])
    assert _sha(expected_lf) == pin["candidate_source_lf_sha256"]

    physical_raw = apply_voice_script_history_historical((ROOT / INT_FILE).read_bytes().decode("utf-8"), INT_FILE)
    physical_lf = physical_raw.replace("\r\n", "\n")
    assert physical_lf != base_lf and _sha(physical_lf) != pin["base_source_lf_sha256"]
    assert physical_lf == expected_lf and _sha(physical_lf) == pin["candidate_source_lf_sha256"]

    restored_raw = apply_voice_vault_duplicate_destination_historical(physical_raw, INT_FILE)
    assert restored_raw.replace("\r\n", "\n") == base_lf
    assert _sha(restored_raw.replace("\r\n", "\n")) == pin["base_source_lf_sha256"]
    restored_lf = apply_voice_vault_duplicate_destination_historical(physical_lf, INT_FILE)
    assert restored_lf == base_lf and _sha(restored_lf) == pin["base_source_lf_sha256"]
    assert apply_voice_vault_duplicate_destination_historical(physical_lf.replace("\n", "\r\n"), INT_FILE) == base_lf.replace("\n", "\r\n")
    assert apply_voice_vault_duplicate_destination_historical(base_lf, INT_FILE) is base_lf
    assert apply_voice_vault_duplicate_destination_historical(restored_lf, INT_FILE) is restored_lf

    wrong_base_lf = _git_show("d9675fdf93977195a7caecf765d4cec6de1c8975", INT_FILE)
    assert _sha(wrong_base_lf) != pin["base_source_lf_sha256"] and wrong_base_lf != base_lf
    assert apply_voice_vault_duplicate_destination_historical(wrong_base_lf, INT_FILE) is wrong_base_lf
    assert apply_voice_vault_duplicate_destination_historical(wrong_base_lf, INT_FILE) != base_lf
    for bad_phys in (
        physical_lf.replace("showDuplicatedVoiceVault", "showDuplicatedVoiceVaultX", 1),
        physical_lf.replace(RECORDS[1]["after"], RECORDS[1]["before"], 1),
        physical_lf + "\n  const stray = duplicateSessionEpoch;\n",
    ):
        with pytest.raises(ValueError, match=FAIL):
            apply_voice_vault_duplicate_destination_historical(bad_phys, INT_FILE)


def test_minimal_lf_crlf_outside_mixed_eol_and_cross_file_identity() -> None:
    pre, mid, suf = "/* pre \u00e9 */\r\nline1\n", "\n  /* mid */\r\n", "\n  /* end \u4e2d */\r\n"
    chain_after = pre + mid.join(r["after"] for r in RECORDS) + suf
    chain_before = pre + mid.join(r["before"] for r in RECORDS) + suf
    chain_after_c = pre + mid.join(r["after"].replace("\n", "\r\n") for r in RECORDS) + suf
    chain_before_c = pre + mid.join(r["before"].replace("\n", "\r\n") for r in RECORDS) + suf
    assert apply_voice_vault_duplicate_destination_historical(chain_after, INT_FILE) == chain_before
    assert apply_voice_vault_duplicate_destination_historical(chain_after_c, INT_FILE) == chain_before_c
    assert apply_voice_vault_duplicate_destination_historical(chain_before, INT_FILE) is chain_before
    assert apply_voice_vault_duplicate_destination_historical(chain_before_c, INT_FILE) is chain_before_c

    phys_lf = (ROOT / INT_FILE).read_bytes().decode("utf-8").replace("\r\n", "\n")
    for bad_path in (
        "static/portal/portal-i18n.js",
        "static/portal/portal.js",
        "Static/portal/integration.js",
        "./static/portal/integration.js",
        "static\\portal\\integration.js",
    ):
        assert apply_voice_vault_duplicate_destination_historical(phys_lf, bad_path) is phys_lf
    for rel_path in (INT_FILE, "static/portal/portal.js"):
        empty, unrelated = "", "function bumpCopy() {\r\n  return voiceStudioMutation({ action: 'save' });\n}\n"
        assert apply_voice_vault_duplicate_destination_historical(empty, rel_path) is empty
        assert apply_voice_vault_duplicate_destination_historical(unrelated, rel_path) is unrelated


@pytest.mark.parametrize("bad_source", [None, 123, b"bytes", ["src"]])
@pytest.mark.parametrize("target_file", [INT_FILE, "static/portal/portal-i18n.js", "static/portal/portal.js"])
def test_type_guard_source(bad_source: object, target_file: str) -> None:
    with pytest.raises(TypeError, match=FAIL):
        apply_voice_vault_duplicate_destination_historical(bad_source, target_file)  # type: ignore[arg-type]


@pytest.mark.parametrize("bad_file", [None, 123, Path(INT_FILE)])
@pytest.mark.parametrize("source_val", [RECORDS[0]["before"], ""])
def test_type_guard_file(bad_file: object, source_val: str) -> None:
    with pytest.raises(TypeError, match=FAIL):
        apply_voice_vault_duplicate_destination_historical(source_val, bad_file)  # type: ignore[arg-type]


def test_integration_fail_closed_mutations() -> None:
    afters = [r["after"] for r in RECORDS]
    befores = [r["before"] for r in RECORDS]
    sep = "// sep\n"
    full = sep.join(afters)
    mutants: list[str] = list(afters)
    for i in range(3):
        mutants.extend([full + "\n" + afters[i], full + "\n" + afters[i].replace("\n", "\r\n")])
        partial = list(afters)
        partial[i] = befores[i]
        mutants.append(sep.join(partial))
        mixed_one = list(afters)
        mixed_one[i] = afters[i].replace("\n", "\r\n")
        mutants.append(sep.join(mixed_one))
        mixed_rev = [a.replace("\n", "\r\n") for a in afters]
        mixed_rev[i] = afters[i]
        mutants.append(sep.join(mixed_rev))
    for i, j in ((0, 1), (1, 2)):
        reord = list(afters)
        reord[i], reord[j] = reord[j], reord[i]
        mutants.append(sep.join(reord))
    for k in (0, 1, 2):
        lines = afters[k].splitlines()
        mutants.extend([
            sep.join(afters[:k] + [afters[k].replace("\n", "\r\n", 1)] + afters[k + 1:]),
            sep.join(afters[:k] + [afters[k].replace("\n", "\r", 1)] + afters[k + 1:]),
            sep.join(afters[:k] + [afters[k].replace("\n", "\r\r\n", 1)] + afters[k + 1:]),
            "\n".join(lines[1:]),
            "\n".join(lines[:-1]),
            sep.join(afters[:k] + [afters[k][:-1]] + afters[k + 1:]),
            sep.join(afters[:k] + [afters[k][1:]] + afters[k + 1:]),
        ])
    for base_frag in (befores[0], befores[1].splitlines()[0] + "\n", "\n".join(befores[2].splitlines()[:2]) + "\n"):
        assert apply_voice_vault_duplicate_destination_historical(base_frag, INT_FILE) is base_frag
    mutants.extend([
        full.replace("showDuplicatedVoiceVault", "showDuplicatedVoiceVaultX", 1),
        full.replace("showDuplicatedVoiceVault", "showDuplicatedVoiceVaultX"),
        full.replace("duplicateSessionEpoch", "duplicateSessionEpochX", 1),
        full.replace("duplicateSessionEpoch", "duplicateSessionEpochX"),
        full.replace('"voice-vault-duplicate"', '"voice-vault-other"', 1),
        full.replace("window.history.pushState", "window.history.replaceState", 1),
        full.replace("sessionEpoch === voiceStudioSessionEpoch", "true", 1),
        full + "\n  const stray = showDuplicatedVoiceVault;\n",
        full + "\n  const strayEpoch = duplicateSessionEpoch;\n",
        full + '\n  toast(voiceStudioActionFeedbackText("voice-vault-duplicate", message || "Đã nhân bản Voice Vault riêng tư."));\n',
    ])
    for bad in mutants:
        with pytest.raises(ValueError, match=FAIL):
            apply_voice_vault_duplicate_destination_historical(bad, INT_FILE)


def test_fixture_integrity_and_pin_rejections(tmp_path: Path) -> None:
    with pytest.raises(FileNotFoundError, match=FAIL):
        helper_mod._load_fixture(tmp_path / "missing.json")
    raw = FIXTURE_PATH.read_bytes()
    for bad_raw in (raw + b" ", raw.replace(b"\n", b"\r\n")):
        with pytest.raises(ValueError, match=FAIL):
            helper_mod._parse_fixture_bytes(bad_raw)
    base = json.loads(raw.decode("utf-8"))
    mutations: list[dict[str, object]] = []
    for k, v in (("schema_version", "v0"), ("spec_id", "WRONG"), ("base_sha", "0" * 40), ("application_proposal_sha256", "0" * 64)):
        m = json.loads(json.dumps(base))
        m[k] = v
        mutations.append(m)
    for field, val in (("file", "static/portal/portal.js"), ("base_source_lf_sha256", "0" * 64), ("candidate_source_lf_sha256", "0" * 64), ("record_ids", [])):
        m = json.loads(json.dumps(base))
        m["files"][0][field] = val
        mutations.append(m)
    m_missing = json.loads(json.dumps(base))
    del m_missing["spec_id"]
    m_extra = json.loads(json.dumps(base))
    m_extra["extra"] = 1
    m_fempty = json.loads(json.dumps(base))
    m_fempty["files"] = []
    m_fextra = json.loads(json.dumps(base))
    m_fextra["files"].append(json.loads(json.dumps(m_fextra["files"][0])))
    m_short = json.loads(json.dumps(base))
    m_short["records"] = m_short["records"][:-1]
    m_rswap = json.loads(json.dumps(base))
    m_rswap["records"][0], m_rswap["records"][1] = m_rswap["records"][1], m_rswap["records"][0]
    m_ralt = json.loads(json.dumps(base))
    m_ralt["records"][0]["after"] += "// tampered\n"
    m_rempty = json.loads(json.dumps(base))
    m_rempty["records"][0]["before"] = ""
    m_rcrlf = json.loads(json.dumps(base))
    m_rcrlf["records"][1]["before"] = m_rcrlf["records"][1]["before"].replace("\n", "\r\n")
    m_rsame = json.loads(json.dumps(base))
    m_rsame["records"][2]["after"] = m_rsame["records"][2]["before"]
    m_rsha = json.loads(json.dumps(base))
    m_rsha["records"][2]["after_sha256"] = "0" * 64
    mutations.extend([m_missing, m_extra, m_fempty, m_fextra, m_short, m_rswap, m_ralt, m_rempty, m_rcrlf, m_rsame, m_rsha])
    for mut in mutations:
        with pytest.raises(ValueError, match=FAIL):
            helper_mod._validate_fixture_payload(mut)
