"""Tests for the finite STEP6-ISOLATED-DELTA/C06-STABLE-RESUME workspace-draft adapter."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import subprocess
from types import MappingProxyType

import pytest

from tests.helpers import workspace_draft_stable_resume_historical as helper_mod
from tests.helpers.workspace_draft_resume_copy_historical import (
    apply_workspace_draft_resume_copy_historical,
)
from tests.helpers.workspace_draft_stable_resume_historical import (
    APPLICATION_PROPOSAL_SHA256,
    BASE_SHA,
    BASE_SOURCE_LF_SHA256,
    CANDIDATE_SOURCE_LF_SHA256,
    FAIL,
    FILE,
    FIXTURE_SHA256,
    RECORDS,
    SCHEMA_VERSION,
    SPEC_ID,
    apply_workspace_draft_stable_resume_historical,
)

ROOT = Path(__file__).resolve().parents[1]
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "workspace-draft-stable-resume-history.json"
_C_BEFORE = RECORDS[0]["before"]
_C_AFTER = RECORDS[0]["after"]
_B_BEFORE = RECORDS[1]["before"]
_B_AFTER = RECORDS[1]["after"]
_C_BEFORE_CRLF = _C_BEFORE.replace("\n", "\r\n")
_C_AFTER_CRLF = _C_AFTER.replace("\n", "\r\n")
_B_BEFORE_CRLF = _B_BEFORE.replace("\n", "\r\n")
_B_AFTER_CRLF = _B_AFTER.replace("\n", "\r\n")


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
        "FILE",
        "FAIL",
        "APPLICATION_PROPOSAL_SHA256",
        "BASE_SOURCE_LF_SHA256",
        "CANDIDATE_SOURCE_LF_SHA256",
        "FIXTURE_SHA256",
        "RECORDS",
        "apply_workspace_draft_stable_resume_historical",
    }
    assert set(helper_mod.__all__) == expected
    public_names = {
        name for name in dir(helper_mod) if not name.startswith("_") and name != "annotations"
    }
    assert public_names == expected
    assert SCHEMA_VERSION == "c06-history.v1"
    assert SPEC_ID == "STEP6-ISOLATED-DELTA/C06-STABLE-RESUME"
    assert BASE_SHA == "9996727e44e584452c67b3f90b5e3af7cd4a9d2e"
    assert FILE == "static/portal/integration.js"
    assert isinstance(FAIL, str) and FAIL
    assert APPLICATION_PROPOSAL_SHA256 == "d33223a1d346960c373df12b4c649647f206a64318cf368f9d66d4167aba34bd"
    assert BASE_SOURCE_LF_SHA256 == "6407eb141e41fc0b476562474a20eb3f53189319c299084e392864aa37c9b762"
    assert CANDIDATE_SOURCE_LF_SHA256 == "8b3a27303ef97830654b8e26d05fb136a40733fb6033316843219db8b0756e56"
    assert FIXTURE_SHA256 == "a999e532410cd0791e289a9c4cb67a4b3c6bfbba4323a80bff4a24abb1aef5a8"
    assert hashlib.sha256(FIXTURE_PATH.read_bytes()).hexdigest() == FIXTURE_SHA256
    assert len(RECORDS) == 2
    assert [rec["id"] for rec in RECORDS] == ["C06-resume-counter", "C06-resume-branch"]
    for rec in RECORDS:
        assert isinstance(rec, MappingProxyType)
        with pytest.raises(TypeError):
            rec["id"] = "mutated"  # type: ignore[index]
        assert rec["before"] != rec["after"]
        assert "\r" not in rec["before"] and "\r" not in rec["after"]
        assert _sha(rec["before"]) == rec["before_sha256"]
        assert _sha(rec["after"]) == rec["after_sha256"]


def test_git_base_forward_two_records_and_full_source_lf_crlf_inverse() -> None:
    base_lf = _git_show(BASE_SHA, FILE)
    assert _sha(base_lf) == BASE_SOURCE_LF_SHA256
    assert base_lf.count(_C_BEFORE) == 1 and _C_AFTER not in base_lf
    assert base_lf.count(_B_BEFORE) == 1 and _B_AFTER not in base_lf

    candidate_lf = base_lf.replace(_C_BEFORE, _C_AFTER, 1).replace(_B_BEFORE, _B_AFTER, 1)
    assert _sha(candidate_lf) == CANDIDATE_SOURCE_LF_SHA256

    physical_raw = apply_workspace_draft_resume_copy_historical(
        (ROOT / FILE).read_bytes().decode("utf-8"),
        FILE,
    )
    physical_lf = physical_raw.replace("\r\n", "\n")
    assert physical_lf == candidate_lf
    assert _sha(physical_lf) == CANDIDATE_SOURCE_LF_SHA256

    restored_raw = apply_workspace_draft_stable_resume_historical(physical_raw, FILE)
    restored_lf = restored_raw.replace("\r\n", "\n")
    assert restored_lf == base_lf
    assert _sha(restored_lf) == BASE_SOURCE_LF_SHA256

    restored_from_lf = apply_workspace_draft_stable_resume_historical(physical_lf, FILE)
    assert restored_from_lf == base_lf
    assert _sha(restored_from_lf) == BASE_SOURCE_LF_SHA256

    physical_crlf = physical_lf.replace("\n", "\r\n")
    restored_crlf = apply_workspace_draft_stable_resume_historical(physical_crlf, FILE)
    assert restored_crlf == base_lf.replace("\n", "\r\n")

    assert apply_workspace_draft_stable_resume_historical(base_lf, FILE) is base_lf
    assert apply_workspace_draft_stable_resume_historical(restored_from_lf, FILE) is restored_from_lf


def test_minimal_lf_crlf_and_idempotence_identity() -> None:
    pair_after = _C_AFTER + "\n" + _B_AFTER
    pair_before = _C_BEFORE + "\n" + _B_BEFORE
    pair_after_crlf = pair_after.replace("\n", "\r\n")
    pair_before_crlf = pair_before.replace("\n", "\r\n")

    assert apply_workspace_draft_stable_resume_historical(pair_after, FILE) == pair_before
    assert apply_workspace_draft_stable_resume_historical(pair_after_crlf, FILE) == pair_before_crlf
    assert apply_workspace_draft_stable_resume_historical(_C_AFTER + _B_AFTER, FILE) == _C_BEFORE + _B_BEFORE
    assert apply_workspace_draft_stable_resume_historical(pair_before, FILE) is pair_before
    assert apply_workspace_draft_stable_resume_historical(pair_before_crlf, FILE) is pair_before_crlf


def test_outside_bytes_and_mixed_eol_preserved() -> None:
    prefix = "/* external-crlf\r\n */\n// external-lf\n"
    middle = "\n  let unrelatedEpoch = 0;\r\n// mid-lf\n"
    suffix = '\n      if (action === "workspace-draft-save") {\r\n        ++workspaceDraftSessionEpoch;\n      }\r\n'

    assert (
        apply_workspace_draft_stable_resume_historical(prefix + _C_AFTER + middle + _B_AFTER + suffix, FILE)
        == prefix + _C_BEFORE + middle + _B_BEFORE + suffix
    )
    assert (
        apply_workspace_draft_stable_resume_historical(
            prefix + _C_AFTER_CRLF + middle + _B_AFTER_CRLF + suffix, FILE
        )
        == prefix + _C_BEFORE_CRLF + middle + _B_BEFORE_CRLF + suffix
    )


def test_foreign_empty_and_no_signal_identity() -> None:
    pair_after = _C_AFTER + "\n" + _B_AFTER
    altered = _C_AFTER.replace("= 0;", "= 1;")
    empty = ""
    unrelated = "function bumpDraft() {\r\n  ++workspaceDraftSessionEpoch;\n  ++workspaceDraftHydrationEpoch;\n}\n"

    assert apply_workspace_draft_stable_resume_historical(pair_after, "static/portal/portal.js") is pair_after
    assert apply_workspace_draft_stable_resume_historical(altered, "static/portal/portal.js") is altered
    assert apply_workspace_draft_stable_resume_historical(empty, FILE) is empty
    assert apply_workspace_draft_stable_resume_historical(empty, "static/portal/portal.js") is empty
    assert apply_workspace_draft_stable_resume_historical(unrelated, FILE) is unrelated


@pytest.mark.parametrize("bad_source", [None, 123, b"bytes", ["src"]])
@pytest.mark.parametrize("target_file", [FILE, "static/portal/portal.js"])
def test_type_guard_source(bad_source: object, target_file: str) -> None:
    with pytest.raises(TypeError, match=FAIL):
        apply_workspace_draft_stable_resume_historical(bad_source, target_file)  # type: ignore[arg-type]


@pytest.mark.parametrize("bad_file", [None, 123, Path(FILE)])
@pytest.mark.parametrize("source_val", [_C_BEFORE, ""])
def test_type_guard_file(bad_file: object, source_val: str) -> None:
    with pytest.raises(TypeError, match=FAIL):
        apply_workspace_draft_stable_resume_historical(source_val, bad_file)  # type: ignore[arg-type]


@pytest.mark.parametrize(
    "mutated",
    [
        _C_AFTER,
        _B_AFTER,
        _C_AFTER + "\n" + _B_BEFORE,
        _C_BEFORE + "\n" + _B_AFTER,
        _B_AFTER + "\n" + _C_AFTER,
        _C_AFTER + "\n" + _C_AFTER + "\n" + _B_AFTER,
        _C_AFTER + "\n" + _C_AFTER_CRLF + "\n" + _B_AFTER,
        _C_AFTER + "\n" + _B_AFTER + "\n" + _B_AFTER,
        _C_AFTER + "\n" + _B_AFTER + "\n" + _B_AFTER_CRLF,
        _C_AFTER + "\n" + _B_AFTER_CRLF,
        _C_AFTER_CRLF + "\r\n" + _B_AFTER,
        _C_AFTER.replace("\n", "\r\n", 1) + "\n" + _B_AFTER,
        _C_AFTER + "\n" + _B_AFTER.replace("\n", "\r\n", 1),
        _C_AFTER.replace("\n", "\r\n", 1),
        _B_AFTER.replace("\n", "\r\n", 1),
        "\n".join(_C_AFTER.splitlines()[1:]) + "\n",
        "  let workspaceDraftResumeRequestEpoch = 0;\n",
        "\n".join(_B_AFTER.splitlines()[:10]) + "\n",
        "\n".join(_B_AFTER.splitlines()[2:]) + "\n",
        "\n".join(_B_AFTER.splitlines()[-6:]) + "\n",
        _C_AFTER.replace("= 0;\n", "= 1;\n", 1),
        _C_AFTER.replace("workspaceDraftResumeRequestEpoch = 0;", "workspaceDraftResumeRequestEpoch = 1;"),
        _C_AFTER.replace("workspaceDraftResumeRequestEpoch = 0;", "workspaceDraftResumeRequestEpoch = 0; // extra"),
        _B_AFTER.replace("++workspaceDraftResumeRequestEpoch;", "workspaceDraftResumeRequestEpoch += 1;"),
        _B_AFTER.replace('if (action === "workspace-draft-resume")', 'if (action === "workspace-draft-resume-x")'),
        _B_AFTER.replace("destinationFormEdited = true;", "destinationFormEdited = false;"),
        _C_AFTER + "\n" + _B_AFTER + "\n  let workspaceDraftResumeRequestEpoch = 0;\n",
        _C_AFTER + "\n" + _B_AFTER + '\n      if (action === "workspace-draft-resume") {\n        const resumeEpoch = ++workspaceDraftResumeRequestEpoch;\n      }\n',
        _C_AFTER + "\n" + _B_AFTER + "\n  onDestinationFormEdit({});\n",
    ],
)
def test_fail_closed_mutations(mutated: str) -> None:
    with pytest.raises(ValueError, match=FAIL):
        apply_workspace_draft_stable_resume_historical(mutated, FILE)


def test_fixture_integrity_spec_and_pins_fail_closed(tmp_path: Path) -> None:
    with pytest.raises(FileNotFoundError, match=FAIL):
        helper_mod._load_fixture(tmp_path / "missing.json")

    raw = FIXTURE_PATH.read_bytes()
    with pytest.raises(ValueError, match=FAIL):
        helper_mod._parse_fixture_bytes(raw + b" ")

    base_payload = json.loads(raw.decode("utf-8"))
    mutations: list[dict[str, object]] = []
    for key, bad_val in (
        ("schema_version", "c06-history.v0"),
        ("spec_id", "WRONG-SPEC"),
        ("base_sha", "0" * 40),
        ("file", "static/portal/portal.js"),
        ("application_proposal_sha256", "0" * 64),
        ("base_source_lf_sha256", "0" * 64),
        ("candidate_source_lf_sha256", "0" * 64),
    ):
        mut = json.loads(json.dumps(base_payload))
        mut[key] = bad_val
        mutations.append(mut)

    missing_key = json.loads(json.dumps(base_payload))
    del missing_key["spec_id"]
    mutations.append(missing_key)

    short_records = json.loads(json.dumps(base_payload))
    short_records["records"] = short_records["records"][:1]
    mutations.append(short_records)

    swapped_records = json.loads(json.dumps(base_payload))
    swapped_records["records"] = [swapped_records["records"][1], swapped_records["records"][0]]
    mutations.append(swapped_records)

    altered_after = json.loads(json.dumps(base_payload))
    altered_after["records"][0]["after"] += "// tampered\n"
    mutations.append(altered_after)

    crlf_before = json.loads(json.dumps(base_payload))
    crlf_before["records"][1]["before"] = crlf_before["records"][1]["before"].replace("\n", "\r\n")
    mutations.append(crlf_before)

    for mut in mutations:
        with pytest.raises(ValueError, match=FAIL):
            helper_mod._validate_fixture_payload(mut)
