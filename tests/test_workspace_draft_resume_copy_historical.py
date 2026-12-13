"""Tests for the finite STEP6-FINAL-LOCALE-AX/C12-RESUME-COPY workspace-draft resume copy adapter."""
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

from tests.helpers import workspace_draft_resume_copy_historical as helper_mod
from tests.helpers.voice_script_history_historical import apply_voice_script_history_historical as _apply_voice_script_history_historical
from tests.helpers.workspace_draft_resume_copy_historical import (
    APPLICATION_PROPOSAL_SHA256,
    BASE_SHA,
    FAIL,
    FILE_PINS,
    FIXTURE_FILE,
    FIXTURE_SHA256,
    RECORDS,
    SCHEMA_VERSION,
    SPEC_ID,
    apply_workspace_draft_resume_copy_historical,
)
from tests.helpers.voice_vault_duplicate_destination_historical import (
    apply_voice_vault_duplicate_destination_historical,
)

INT_FILE = "static/portal/integration.js"
I18N_FILE = "static/portal/portal-i18n.js"
FIXTURE_PATH = ROOT / FIXTURE_FILE
_EXPECTED_IDS = [
    "C12-resume-helper",
    "C12-resume-invalid-id",
    "C12-resume-feature-mismatch",
    "C12-resume-restore-first",
    "C12-resume-restore-final",
    "C12-resume-success",
    "C12-resume-dictionary",
]


def _sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _git_show(sha: str, rel: str) -> str:
    proc = subprocess.run(["git", "-C", str(ROOT), "show", f"{sha}:{rel}"], check=True, capture_output=True)
    return proc.stdout.decode("utf-8").replace("\r\n", "\n")


def _file_records(rel_path: str) -> list[MappingProxyType]:
    return [rec for rec in RECORDS if rec["file"] == rel_path]


def test_exports_and_pinned_fixture_metadata() -> None:
    expected = {
        "SCHEMA_VERSION",
        "SPEC_ID",
        "BASE_SHA",
        "APPLICATION_PROPOSAL_SHA256",
        "FIXTURE_FILE",
        "FIXTURE_SHA256",
        "FAIL",
        "FILE_PINS",
        "RECORDS",
        "apply_workspace_draft_resume_copy_historical",
    }
    assert set(helper_mod.__all__) == expected
    assert {n for n in dir(helper_mod) if not n.startswith("_") and n != "annotations"} == expected
    assert SCHEMA_VERSION == "c12-resume-copy-history.v1"
    assert SPEC_ID == "STEP6-FINAL-LOCALE-AX/C12-RESUME-COPY"
    assert BASE_SHA == "d9675fdf93977195a7caecf765d4cec6de1c8975"
    assert APPLICATION_PROPOSAL_SHA256 == "0804cee7c5dcf421d84946fffd94d827a5b792fd5a4bc019c9c951681ba0d403"
    assert FIXTURE_FILE == "tests/fixtures/workspace-draft-resume-copy-history.json"
    assert FIXTURE_SHA256 == "0ffb3ef45219c838cb523a3a2757e00dde00e90637fa4f49edb009e4478850ef"
    assert isinstance(FAIL, str) and FAIL
    assert hashlib.sha256(FIXTURE_PATH.read_bytes()).hexdigest() == FIXTURE_SHA256
    assert isinstance(FILE_PINS, MappingProxyType) and tuple(FILE_PINS) == (INT_FILE, I18N_FILE)
    for rel_path, base_sha, cand_sha, rec_ids in (
        (INT_FILE, "8b3a27303ef97830654b8e26d05fb136a40733fb6033316843219db8b0756e56", "756dca6bc2f2c0cbe9552320024c490c7d7b3d5f81a8867f5b252e1a0e0b47fd", tuple(_EXPECTED_IDS[:6])),
        (I18N_FILE, "a7786e2c5b4a960132f56ccc71f5b66eb5ccacedbc6b56828bd3a1fa636635c2", "5255288ce281581c7d246efb8a8912913a25dac37d6b25622eaa300ff5b35197", (_EXPECTED_IDS[6],)),
    ):
        pin = FILE_PINS[rel_path]
        assert isinstance(pin, MappingProxyType)
        with pytest.raises(TypeError):
            pin["file"] = "mutated"  # type: ignore[index]
        assert pin["base_source_lf_sha256"] == base_sha and pin["candidate_source_lf_sha256"] == cand_sha
        assert pin["record_ids"] == rec_ids
    assert len(RECORDS) == 7 and [rec["id"] for rec in RECORDS] == _EXPECTED_IDS
    for rec in RECORDS:
        assert isinstance(rec, MappingProxyType)
        with pytest.raises(TypeError):
            rec["id"] = "mutated"  # type: ignore[index]
        assert rec["before"] != rec["after"]
        assert "\r" not in rec["before"] and "\r" not in rec["after"]
        assert rec["before"].endswith("\n") and rec["after"].endswith("\n")
        assert _sha(rec["before"]) == rec["before_sha256"] and _sha(rec["after"]) == rec["after_sha256"]


def test_git_base_forward_physical_provenance_and_full_source_inverse() -> None:
    for rel_path, pin in FILE_PINS.items():
        base_lf = _git_show(BASE_SHA, rel_path)
        assert _sha(base_lf) == pin["base_source_lf_sha256"]
        expected_lf, cursor = base_lf, 0
        for rec in _file_records(rel_path):
            assert base_lf.count(rec["before"]) == 1 and rec["after"] not in base_lf
            pos = expected_lf.index(rec["before"], cursor)
            expected_lf = expected_lf[:pos] + rec["after"] + expected_lf[pos + len(rec["before"]):]
            cursor = pos + len(rec["after"])
        assert _sha(expected_lf) == pin["candidate_source_lf_sha256"]

        actual_raw = _apply_voice_script_history_historical((ROOT / rel_path).read_bytes().decode("utf-8"), rel_path)
        physical_raw = apply_voice_vault_duplicate_destination_historical(actual_raw, rel_path)
        if rel_path == I18N_FILE:
            assert physical_raw is actual_raw
        physical_lf = physical_raw.replace("\r\n", "\n")
        assert physical_lf != base_lf and _sha(physical_lf) != pin["base_source_lf_sha256"]
        assert physical_lf == expected_lf and _sha(physical_lf) == pin["candidate_source_lf_sha256"]

        restored_raw = apply_workspace_draft_resume_copy_historical(physical_raw, rel_path)
        assert restored_raw.replace("\r\n", "\n") == base_lf
        assert _sha(restored_raw.replace("\r\n", "\n")) == pin["base_source_lf_sha256"]
        assert apply_workspace_draft_resume_copy_historical(actual_raw, rel_path) == restored_raw
        restored_lf = apply_workspace_draft_resume_copy_historical(physical_lf, rel_path)
        assert restored_lf == base_lf and _sha(restored_lf) == pin["base_source_lf_sha256"]
        assert apply_workspace_draft_resume_copy_historical(physical_lf.replace("\n", "\r\n"), rel_path) == base_lf.replace("\n", "\r\n")
        assert apply_workspace_draft_resume_copy_historical(base_lf, rel_path) is base_lf
        assert apply_workspace_draft_resume_copy_historical(restored_lf, rel_path) is restored_lf


def test_minimal_lf_crlf_outside_mixed_eol_and_cross_file_identity() -> None:
    pre, mid, suf = "/* pre \u00e9 */\r\nline1\n", "\n  /* mid */\r\n", "\n  /* end \u4e2d */\r\n"
    for rel_path in (INT_FILE, I18N_FILE):
        recs = _file_records(rel_path)
        chain_after = pre + mid.join(r["after"] for r in recs) + suf
        chain_before = pre + mid.join(r["before"] for r in recs) + suf
        chain_after_c = pre + mid.join(r["after"].replace("\n", "\r\n") for r in recs) + suf
        chain_before_c = pre + mid.join(r["before"].replace("\n", "\r\n") for r in recs) + suf
        assert apply_workspace_draft_resume_copy_historical(chain_after, rel_path) == chain_before
        assert apply_workspace_draft_resume_copy_historical(chain_after_c, rel_path) == chain_before_c
        assert apply_workspace_draft_resume_copy_historical(chain_before, rel_path) is chain_before
        assert apply_workspace_draft_resume_copy_historical(chain_before_c, rel_path) is chain_before_c

    phys = {p: _apply_voice_script_history_historical((ROOT / p).read_bytes().decode("utf-8"), p).replace("\r\n", "\n") for p in FILE_PINS}
    assert apply_workspace_draft_resume_copy_historical(phys[INT_FILE], I18N_FILE) is phys[INT_FILE]
    assert apply_workspace_draft_resume_copy_historical(phys[I18N_FILE], INT_FILE) is phys[I18N_FILE]
    for bad_path in ("static/portal/portal.js", "Static/portal/integration.js", "./static/portal/integration.js", "static\\portal\\integration.js"):
        assert apply_workspace_draft_resume_copy_historical(phys[INT_FILE], bad_path) is phys[INT_FILE]
    for rel_path in (INT_FILE, I18N_FILE, "static/portal/portal.js"):
        empty, unrelated = "", "function bumpCopy() {\r\n  return workspaceDraftText('save', 'ok');\n}\n"
        assert apply_workspace_draft_resume_copy_historical(empty, rel_path) is empty
        assert apply_workspace_draft_resume_copy_historical(unrelated, rel_path) is unrelated


@pytest.mark.parametrize("bad_source", [None, 123, b"bytes", ["src"]])
@pytest.mark.parametrize("target_file", [INT_FILE, I18N_FILE, "static/portal/portal.js"])
def test_type_guard_source(bad_source: object, target_file: str) -> None:
    with pytest.raises(TypeError, match=FAIL):
        apply_workspace_draft_resume_copy_historical(bad_source, target_file)  # type: ignore[arg-type]


@pytest.mark.parametrize("bad_file", [None, 123, Path(INT_FILE)])
@pytest.mark.parametrize("source_val", [RECORDS[0]["before"], ""])
def test_type_guard_file(bad_file: object, source_val: str) -> None:
    with pytest.raises(TypeError, match=FAIL):
        apply_workspace_draft_resume_copy_historical(source_val, bad_file)  # type: ignore[arg-type]


def test_integration_fail_closed_mutations() -> None:
    recs = _file_records(INT_FILE)
    afters = [r["after"] for r in recs]
    befores = [r["before"] for r in recs]
    sep = "// sep\n"
    full = sep.join(afters)
    mutants: list[str] = list(afters) + [full + "\n" + afters[0], full + "\n" + afters[5].replace("\n", "\r\n")]
    for i in range(6):
        partial = list(afters)
        partial[i] = befores[i]
        mutants.append(sep.join(partial))
        mixed_one = list(afters)
        mixed_one[i] = afters[i].replace("\n", "\r\n")
        mutants.append(sep.join(mixed_one))
        mixed_rev = [a.replace("\n", "\r\n") for a in afters]
        mixed_rev[i] = afters[i]
        mutants.append(sep.join(mixed_rev))
    for i, j in ((0, 1), (3, 4)):
        reord = list(afters)
        reord[i], reord[j] = reord[j], reord[i]
        mutants.append(sep.join(reord))
    for k in (0, 1):
        lines = afters[k].splitlines()
        tail_mutant = "\n".join(lines[:-1]) + "\n" if k == 0 else lines[-1] + "\n"
        mutants.extend([
            sep.join(afters[:k] + [afters[k].replace("\n", "\r\n", 1)] + afters[k + 1:]),
            sep.join(afters[:k] + [afters[k].replace("\n", "\r", 1)] + afters[k + 1:]),
            sep.join(afters[:k] + [afters[k].replace("\n", "\r\r\n", 1)] + afters[k + 1:]),
            "\n".join(lines[1:]) + "\n",
            tail_mutant,
        ])
    generic_base_prefix = "\n".join(afters[1].splitlines()[:-1]) + "\n"
    assert generic_base_prefix == "\n".join(befores[1].splitlines()[:-1]) + "\n"
    assert apply_workspace_draft_resume_copy_historical(generic_base_prefix, INT_FILE) is generic_base_prefix
    for k in (2, 3, 4, 5):
        mutants.extend([
            sep.join(afters[:k] + [afters[k][:-1]] + afters[k + 1:]),
            sep.join(afters[:k] + [afters[k][:-1] + "\r"] + afters[k + 1:]),
            sep.join(afters[:k] + [afters[k][:-1] + "\r\r\n"] + afters[k + 1:]),
        ])
    mutants.extend([
        full.replace("workspaceDraftResumeText", "workspaceDraftResumeX", 1),
        full.replace("workspaceDraftText(", "workspaceDraftTextX(", 1),
        full.replace("++workspaceDraftResumeRequestEpoch;", "workspaceDraftResumeRequestEpoch += 1;", 1),
        full.replace('"invalidId"', '"otherId"', 1),
        full.replace('"featureMismatch"', '"otherFeature"', 1),
        full.replace('"restoreEmpty"', '"otherEmpty"', 1),
        full.replace("toast(", "alert(", 1),
        full + '\n  const stray = workspaceDraftResumeText("resumed", "x");\n',
        full + '\n  throw new Error("Không tìm thấy bản nháp hợp lệ.");\n',
    ])
    for bad in mutants:
        with pytest.raises(ValueError, match=FAIL):
            apply_workspace_draft_resume_copy_historical(bad, INT_FILE)


def test_dictionary_fail_closed_mutations() -> None:
    after = _file_records(I18N_FILE)[0]["after"]
    lines = after.splitlines()
    mutants = [
        after[:-1],
        after[:-1] + "\r",
        after[:-1] + "\r\r\n",
        after + after,
        after + after.replace("\n", "\r\n"),
        after.replace("\n", "\r\n", 1),
        after.replace("\n", "\r", 1),
        after.replace("\n", "\r\r\n", 1),
        "\n".join(lines[1:]) + "\n",
        "\n".join(lines[:-1]) + "\n",
        after.replace("WORKSPACE_DRAFT_RESUME_COPY_ROWS", "OTHER_ROWS"),
        after.replace("workspaceDrafts.resume.", "workspaceDrafts.other."),
        after.replace('"zh"', '"ja"'),
        after + "\n  const extra = WORKSPACE_DRAFT_RESUME_COPY_ROWS;\n",
    ]
    for bad in mutants:
        with pytest.raises(ValueError, match=FAIL):
            apply_workspace_draft_resume_copy_historical(bad, I18N_FILE)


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
    m_missing = json.loads(json.dumps(base))
    del m_missing["spec_id"]
    m_extra = json.loads(json.dumps(base))
    m_extra["extra"] = 1
    m_fswap = json.loads(json.dumps(base))
    m_fswap["files"] = [m_fswap["files"][1], m_fswap["files"][0]]
    m_fsha = json.loads(json.dumps(base))
    m_fsha["files"][0]["base_source_lf_sha256"] = "0" * 64
    m_fids = json.loads(json.dumps(base))
    m_fids["files"][1]["record_ids"] = []
    m_short = json.loads(json.dumps(base))
    m_short["records"] = m_short["records"][:-1]
    m_rswap = json.loads(json.dumps(base))
    m_rswap["records"][0], m_rswap["records"][1] = m_rswap["records"][1], m_rswap["records"][0]
    m_ralt = json.loads(json.dumps(base))
    m_ralt["records"][0]["after"] += "// tampered\n"
    m_rcrlf = json.loads(json.dumps(base))
    m_rcrlf["records"][1]["before"] = m_rcrlf["records"][1]["before"].replace("\n", "\r\n")
    m_rnolf = json.loads(json.dumps(base))
    m_rnolf["records"][2]["after"] = m_rnolf["records"][2]["after"][:-1]
    mutations.extend([m_missing, m_extra, m_fswap, m_fsha, m_fids, m_short, m_rswap, m_ralt, m_rcrlf, m_rnolf])
    for mut in mutations:
        with pytest.raises(ValueError, match=FAIL):
            helper_mod._validate_fixture_payload(mut)
