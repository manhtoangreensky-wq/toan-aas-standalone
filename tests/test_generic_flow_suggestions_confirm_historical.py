"""Tests for the finite GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC Python historical source adapter."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.auth_lifecycle_4abc_historical import (
    auth_lifecycle_4abc_historical_source,
)
from tests.helpers.generic_flow_suggestions_confirm_historical import (
    FAIL,
    I18N_FILE,
    INTEGRATION_FILE,
    PORTAL_FILE,
    generic_flow_suggestions_confirm_historical_source,
)

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = json.loads((ROOT / "tests" / "fixtures" / "generic-flow-suggestions-confirm-history.json").read_bytes())
BASE_SHA = FIXTURE["base_sha"]


def _sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _git_base(rel: str) -> str:
    proc = subprocess.run(["git", "-C", str(ROOT), "show", f"{BASE_SHA}:{rel}"], check=True, capture_output=True)
    return proc.stdout.decode("utf-8").replace("\r\n", "\n")


@pytest.mark.parametrize(
    "rel,base_hash,curr_hash",
    [
        (PORTAL_FILE, FIXTURE["portal_base_lf_sha256"], FIXTURE["portal_curr_lf_sha256"]),
        (I18N_FILE, FIXTURE["i18n_base_lf_sha256"], FIXTURE["i18n_curr_lf_sha256"]),
        (INTEGRATION_FILE, FIXTURE["integration_base_lf_sha256"], FIXTURE["integration_curr_lf_sha256"]),
    ],
)
def test_restores_exact_base_lf_crlf_and_is_idempotent(rel: str, base_hash: str, curr_hash: str) -> None:
    cur = auth_lifecycle_4abc_historical_source(
        (ROOT / rel).read_bytes().decode("utf-8").replace("\r\n", "\n"),
        rel,
    )
    base = _git_base(rel)
    assert _sha(cur) == curr_hash
    assert _sha(base) == base_hash

    rev = generic_flow_suggestions_confirm_historical_source(cur, rel)
    assert rev == base
    assert generic_flow_suggestions_confirm_historical_source(rev, rel) is rev
    assert generic_flow_suggestions_confirm_historical_source(base, rel) is base

    crlf_cur = cur.replace("\n", "\r\n")
    crlf_base = base.replace("\n", "\r\n")
    assert generic_flow_suggestions_confirm_historical_source(crlf_cur, rel) == crlf_base
    prefix, suffix = "// outer-crlf\r\n", "\n// outer-lf\n"
    assert generic_flow_suggestions_confirm_historical_source(prefix + cur + suffix, rel) == prefix + base + suffix


def test_identity_typeguards_and_fail_closed_mutations() -> None:
    cur_p = auth_lifecycle_4abc_historical_source((ROOT / PORTAL_FILE).read_bytes().decode("utf-8").replace("\r\n", "\n"), PORTAL_FILE)
    cur_i = (ROOT / I18N_FILE).read_bytes().decode("utf-8").replace("\r\n", "\n")
    cur_int = auth_lifecycle_4abc_historical_source((ROOT / INTEGRATION_FILE).read_bytes().decode("utf-8").replace("\r\n", "\n"), INTEGRATION_FILE)
    for foreign in ("static/portal/portal.css", "./static/portal/portal.js", "other.js", ""):
        assert generic_flow_suggestions_confirm_historical_source(cur_p, foreign) is cur_p
        assert generic_flow_suggestions_confirm_historical_source(cur_i, foreign) is cur_i
        assert generic_flow_suggestions_confirm_historical_source(cur_int, foreign) is cur_int
    with pytest.raises(TypeError):
        generic_flow_suggestions_confirm_historical_source(None, PORTAL_FILE)  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        generic_flow_suggestions_confirm_historical_source(cur_p, 123)  # type: ignore[arg-type]

    p0 = next(r for r in FIXTURE["records"] if r["file"] == PORTAL_FILE)
    i0 = next(r for r in FIXTURE["records"] if r["file"] == I18N_FILE)
    int0 = next(r for r in FIXTURE["records"] if r["file"] == INTEGRATION_FILE)
    for bad, rel in (
        (cur_p.replace(p0["after"], p0["before"], 1), PORTAL_FILE),
        (cur_p + "\n" + p0["after"], PORTAL_FILE),
        (cur_i.replace('["value.yes", "Có"', '["value.yes", "SAI"', 1), I18N_FILE),
        (cur_i + '\nconst leak = "genericUi.result.prompt";\n', I18N_FILE),
        (cur_int.replace(int0["after"], int0["before"], 1), INTEGRATION_FILE),
        (cur_int + "\nfunction genericFeatureFeedbackText() {}\n", INTEGRATION_FILE),
    ):
        with pytest.raises(ValueError, match=FAIL):
            generic_flow_suggestions_confirm_historical_source(bad, rel)
