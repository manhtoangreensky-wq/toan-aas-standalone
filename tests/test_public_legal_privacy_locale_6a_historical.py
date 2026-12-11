"""Tests for PUBLIC-LEGAL-PRIVACY-LOCALE-6A historical compatibility adapter."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

import pytest

import tests.helpers.public_legal_privacy_locale_6a_historical as helper_mod
from tests.helpers.auth_lifecycle_4abc_historical import (
    APP_FILE,
    auth_lifecycle_4abc_historical_source,
)
from tests.helpers.public_legal_privacy_locale_6a_historical import (
    public_legal_privacy_locale_6a_historical_source,
)

_ROOT = Path(__file__).resolve().parents[1]
_FIXTURE_PATH = _ROOT / "tests" / "fixtures" / "public-legal-privacy-locale-6a-history.json"
_APP_PATH = _ROOT / "app.py"
_FIXTURE_LF_SHA256 = "fa4490eb5a51c58856870415b204f876d3db897c0fb36875434835a8bb944b0d"
_EXPECTED_SPEC_ID = "PUBLIC-LEGAL-PRIVACY-LOCALE-6A"
_EXPECTED_BASE_SHA = "318c29a9115217ad5db4c8ff7db5ef3cb6940a39"
_BEFORE_LF_SHA256 = "76bbab99028ff420a17283a17be19571a4e7953854c4334feb06ea9a36e4970f"
_AFTER_LF_SHA256 = "72585b4428cf5be27f949f4c84a174a18fb6073dab2c3c404c67126a6d57ae7b"
_EXPECTED_RECORDS = (
    (
        "public-page-locale-docstring",
        "44c7299706292d879a0ecb0e7e9454b07c710541f51187599c96297bcd72ba8e",
        "04e25a8cad7fdca7eaa314a7a8bae86ef390056493c03d30b3b99034ee55a29f",
    ),
    (
        "public-legal-privacy-locale-handoff",
        "d66d117ce44509b686260f87353ad4f4b5a17bb90bdcea95dd561e535c9ee598",
        "87aca58183ed2e776907f66d5fef4fff10d92216a51ca11c3757ebba215a4c66",
    ),
)


def _sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _sha256_lf_text(text: str) -> str:
    return _sha256_bytes(text.replace("\r\n", "\n").encode("utf-8"))


def _load_fixture() -> dict:
    raw_bytes = _FIXTURE_PATH.read_bytes().replace(b"\r\n", b"\n")
    assert _sha256_bytes(raw_bytes) == _FIXTURE_LF_SHA256
    return json.loads(raw_bytes.decode("utf-8"))


def _apply_exact_pairs(text: str, pairs: list[tuple[str, str]]) -> str:
    out = text
    for old, new in pairs:
        assert out.count(old) == 1
        out = out.replace(old, new, 1)
    return out


def _reconstruct_before_and_after_lf() -> tuple[str, str, dict]:
    fixture = _load_fixture()
    physical_lf = _APP_PATH.read_bytes().replace(b"\r\n", b"\n").decode("utf-8")
    physical_sha = _sha256_lf_text(physical_lf)
    records = fixture["records"]
    if physical_sha == _BEFORE_LF_SHA256:
        before_lf = physical_lf
        after_lf = _apply_exact_pairs(
            before_lf,
            [(rec["before"], rec["after"]) for rec in records],
        )
        assert _sha256_lf_text(after_lf) == _AFTER_LF_SHA256
        return before_lf, after_lf, fixture
    if physical_sha == _AFTER_LF_SHA256:
        after_lf = physical_lf
        before_lf = _apply_exact_pairs(
            after_lf,
            [(rec["after"], rec["before"]) for rec in records],
        )
        assert _sha256_lf_text(before_lf) == _BEFORE_LF_SHA256
        return before_lf, after_lf, fixture
    raise AssertionError(
        f"Physical app.py LF sha256 {physical_sha} matches neither BASE ({_BEFORE_LF_SHA256}) "
        f"nor candidate ({_AFTER_LF_SHA256})"
    )


def test_only_entry_function_exported() -> None:
    assert helper_mod.__all__ == ["public_legal_privacy_locale_6a_historical_source"]
    assert callable(public_legal_privacy_locale_6a_historical_source)


def test_fixture_pin_metadata_and_record_hashes() -> None:
    fixture = _load_fixture()
    assert fixture["spec_id"] == _EXPECTED_SPEC_ID
    assert fixture["base_sha"] == _EXPECTED_BASE_SHA
    assert list(fixture["files"].keys()) == ["app.py"]
    assert fixture["files"]["app.py"]["before_lf_sha256"] == _BEFORE_LF_SHA256
    assert fixture["files"]["app.py"]["after_lf_sha256"] == _AFTER_LF_SHA256

    records = fixture["records"]
    assert len(records) == len(_EXPECTED_RECORDS)
    for rec, (exp_id, exp_before_sha, exp_after_sha) in zip(records, _EXPECTED_RECORDS):
        assert rec["id"] == exp_id
        assert rec["file"] == "app.py"
        assert rec["before_sha256"] == exp_before_sha
        assert rec["after_sha256"] == exp_after_sha
        assert _sha256_bytes(rec["before"].encode("utf-8")) == exp_before_sha
        assert _sha256_bytes(rec["after"].encode("utf-8")) == exp_after_sha


def test_baseline_and_candidate_lf_and_crlf() -> None:
    before_lf, after_lf, _ = _reconstruct_before_and_after_lf()
    before_crlf = before_lf.replace("\n", "\r\n")
    after_crlf = after_lf.replace("\n", "\r\n")

    assert public_legal_privacy_locale_6a_historical_source(before_lf, "app.py") == before_lf
    assert public_legal_privacy_locale_6a_historical_source(before_crlf, "app.py") == before_crlf

    inv_lf = public_legal_privacy_locale_6a_historical_source(after_lf, "app.py")
    assert inv_lf == before_lf
    assert "\r\n" not in inv_lf
    assert _sha256_lf_text(inv_lf) == _BEFORE_LF_SHA256

    inv_crlf = public_legal_privacy_locale_6a_historical_source(after_crlf, "app.py")
    assert inv_crlf == before_crlf
    assert "\n" not in inv_crlf.replace("\r\n", "")
    assert _sha256_lf_text(inv_crlf) == _BEFORE_LF_SHA256


def test_non_target_empty_and_unrelated_legacy_identity() -> None:
    _, after_lf, _ = _reconstruct_before_and_after_lf()

    assert public_legal_privacy_locale_6a_historical_source("", "app.py") == ""
    for other_path in ("copyfast_auth.py", "static/portal/portal.js", "./app.py", "sub/app.py"):
        assert public_legal_privacy_locale_6a_historical_source(after_lf, other_path) == after_lf

    legacy_samples = (
        "def old_app_snapshot():\n    return 'legacy'\n",
        '@app.get("/legal")\ndef legal_page():\n    return "/privacy"\n',
    )
    for sample in legacy_samples:
        assert public_legal_privacy_locale_6a_historical_source(sample, "app.py") == sample


@pytest.mark.parametrize("bad_source", [None, 123, b"app", ["line"]])
def test_type_guard_source_before_passthrough(bad_source: object) -> None:
    with pytest.raises(TypeError):
        public_legal_privacy_locale_6a_historical_source(bad_source, "other.py")  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        public_legal_privacy_locale_6a_historical_source(bad_source, "app.py")  # type: ignore[arg-type]


@pytest.mark.parametrize("bad_file", [None, 123, b"app.py", ["app.py"]])
def test_type_guard_file_before_passthrough(bad_file: object) -> None:
    with pytest.raises(TypeError):
        public_legal_privacy_locale_6a_historical_source("", bad_file)  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        public_legal_privacy_locale_6a_historical_source("legacy\n", bad_file)  # type: ignore[arg-type]


def test_partial_states_fail_closed() -> None:
    before_lf, _, fixture = _reconstruct_before_and_after_lf()
    rec0, rec1 = fixture["records"]

    new_doc_only = _apply_exact_pairs(before_lf, [(rec0["before"], rec0["after"])])
    new_branch_only = _apply_exact_pairs(before_lf, [(rec1["before"], rec1["after"])])

    with pytest.raises(ValueError):
        public_legal_privacy_locale_6a_historical_source(new_doc_only, "app.py")
    with pytest.raises(ValueError):
        public_legal_privacy_locale_6a_historical_source(new_branch_only, "app.py")


def test_missing_and_duplicate_postimages_fail_closed() -> None:
    _, after_lf, fixture = _reconstruct_before_and_after_lf()
    rec0, rec1 = fixture["records"]

    missing_doc = after_lf.replace(rec0["after"], "This controls presentation for altered public pages.", 1)
    missing_branch = after_lf.replace(
        rec1["after"],
        rec1["after"].replace('elif normalized in {"/legal", "/privacy"}:', 'elif normalized in {"/legal", "/terms"}:', 1),
        1,
    )
    dup_doc = after_lf + f"\n# {rec0['after']}\n"
    dup_branch = after_lf + f"\n{rec1['after']}\n"

    for bad in (missing_doc, missing_branch, dup_doc, dup_branch):
        with pytest.raises(ValueError):
            public_legal_privacy_locale_6a_historical_source(bad, "app.py")


def test_meaningful_corruption_out_of_order_and_mixed_eol_fail_closed() -> None:
    _, after_lf, fixture = _reconstruct_before_and_after_lf()
    rec0, rec1 = fixture["records"]

    altered_branch_ws = after_lf.replace(
        rec1["after"],
        rec1["after"].replace('elif normalized in {"/legal", "/privacy"}:', 'elif  normalized  in  {"/legal", "/privacy"}:', 1),
        1,
    )
    altered_branch_body = after_lf.replace(
        rec1["after"],
        rec1["after"].replace(
            'elif normalized in {"/legal", "/privacy"}:\n        portal_interface_locale = _public_access_interface_locale(request)',
            'elif normalized in {"/legal", "/privacy"}:\n        portal_interface_locale = "en"',
            1,
        ),
        1,
    )
    unreviewed_extra_edit = after_lf + "\n# unreviewed extra line\n"
    out_of_order = f"{rec1['after']}\n{rec0['after']}\n"
    mixed_eol_branch = after_lf.replace(rec1["after"], rec1["after"].replace("\n", "\r\n"), 1)
    mixed_eol_crlf = after_lf.replace("\n", "\r\n").replace(
        rec1["after"].replace("\n", "\r\n"),
        rec1["after"],
        1,
    )
    lone_cr = after_lf.replace("\n", "\r", 1)

    for bad in (
        altered_branch_ws,
        altered_branch_body,
        unreviewed_extra_edit,
        out_of_order,
        mixed_eol_branch,
        mixed_eol_crlf,
        lone_cr,
    ):
        with pytest.raises(ValueError):
            public_legal_privacy_locale_6a_historical_source(bad, "app.py")


def test_composition_through_4abc_helper_matches_baseline() -> None:
    before_lf, after_lf, fixture = _reconstruct_before_and_after_lf()
    rec0 = fixture["records"][0]
    new_doc_only = _apply_exact_pairs(before_lf, [(rec0["before"], rec0["after"])])

    baseline_4abc = auth_lifecycle_4abc_historical_source(before_lf, APP_FILE)
    candidate_4abc = auth_lifecycle_4abc_historical_source(after_lf, APP_FILE)
    assert candidate_4abc == baseline_4abc

    with pytest.raises(TypeError, match="Unreviewed Auth continuation"):
        auth_lifecycle_4abc_historical_source(None, APP_FILE)  # type: ignore[arg-type]
    with pytest.raises(TypeError, match="Unreviewed Auth continuation"):
        auth_lifecycle_4abc_historical_source(before_lf, None)  # type: ignore[arg-type]
    with pytest.raises(ValueError, match="Unreviewed public legal/privacy locale history"):
        auth_lifecycle_4abc_historical_source(new_doc_only, APP_FILE)
