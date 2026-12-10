"""Tests for the finite AUTH-LIFECYCLE-4ABC Python historical source adapter."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.admin_customer_locale_5b_historical import admin_customer_locale_5b_historical_source
from tests.helpers.auth_lifecycle_4abc_historical import (
    APP_FILE,
    COPYFAST_AUTH_FILE,
    FAIL,
    INTEGRATION_FILE,
    PORTAL_AUTH_FILE,
    PORTAL_FILE,
    auth_lifecycle_4abc_historical_source,
)

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = json.loads((ROOT / "tests" / "fixtures" / "auth-lifecycle-4abc-history.json").read_bytes())
BASE_SHA = FIXTURE["base_sha"]


def _sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _git_base(rel: str) -> str:
    proc = subprocess.run(["git", "-C", str(ROOT), "show", f"{BASE_SHA}:{rel}"], check=True, capture_output=True)
    return proc.stdout.decode("utf-8").replace("\r\n", "\n")


def _read_current_5b(rel: str) -> str:
    return admin_customer_locale_5b_historical_source(
        (ROOT / rel).read_bytes().decode("utf-8").replace("\r\n", "\n"),
        rel,
    )


@pytest.mark.parametrize(
    "rel,base_hash,curr_hash",
    [
        (PORTAL_AUTH_FILE, FIXTURE["portal_auth_base_lf_sha256"], FIXTURE["portal_auth_curr_lf_sha256"]),
        (PORTAL_FILE, FIXTURE["portal_base_lf_sha256"], FIXTURE["portal_curr_lf_sha256"]),
        (INTEGRATION_FILE, FIXTURE["integration_base_lf_sha256"], FIXTURE["integration_curr_lf_sha256"]),
        (APP_FILE, FIXTURE["app_base_lf_sha256"], FIXTURE["app_curr_lf_sha256"]),
        (COPYFAST_AUTH_FILE, FIXTURE["copyfast_auth_base_lf_sha256"], FIXTURE["copyfast_auth_curr_lf_sha256"]),
    ],
)
def test_restores_exact_base_lf_crlf_and_is_idempotent(rel: str, base_hash: str, curr_hash: str) -> None:
    cur = _read_current_5b(rel)
    base = _git_base(rel)
    assert _sha(cur) == curr_hash
    assert _sha(base) == base_hash

    rev = auth_lifecycle_4abc_historical_source(cur, rel)
    assert rev == base
    assert auth_lifecycle_4abc_historical_source(rev, rel) is rev
    assert auth_lifecycle_4abc_historical_source(base, rel) is base

    crlf_cur = cur.replace("\n", "\r\n")
    crlf_base = base.replace("\n", "\r\n")
    assert auth_lifecycle_4abc_historical_source(crlf_cur, rel) == crlf_base
    prefix, suffix = "// outer-crlf\r\n", "\n// outer-lf\n"
    assert auth_lifecycle_4abc_historical_source(prefix + cur + suffix, rel) == prefix + base + suffix


def test_identity_typeguards_and_fail_closed_mutations() -> None:
    cur_auth = _read_current_5b(PORTAL_AUTH_FILE)
    cur_p = _read_current_5b(PORTAL_FILE)
    cur_int = _read_current_5b(INTEGRATION_FILE)
    cur_app = _read_current_5b(APP_FILE)
    cur_ca = _read_current_5b(COPYFAST_AUTH_FILE)
    for foreign in ("static/portal/portal.css", "static/portal/portal-i18n.js", "./static/portal/portal.js", "other.js", ""):
        assert auth_lifecycle_4abc_historical_source(cur_auth, foreign) is cur_auth
        assert auth_lifecycle_4abc_historical_source(cur_p, foreign) is cur_p
        assert auth_lifecycle_4abc_historical_source(cur_int, foreign) is cur_int
        assert auth_lifecycle_4abc_historical_source(cur_app, foreign) is cur_app
        assert auth_lifecycle_4abc_historical_source(cur_ca, foreign) is cur_ca
    with pytest.raises(TypeError):
        auth_lifecycle_4abc_historical_source(None, PORTAL_AUTH_FILE)  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        auth_lifecycle_4abc_historical_source(cur_p, 123)  # type: ignore[arg-type]

    for rel, cur in ((PORTAL_AUTH_FILE, cur_auth), (PORTAL_FILE, cur_p), (INTEGRATION_FILE, cur_int), (APP_FILE, cur_app), (COPYFAST_AUTH_FILE, cur_ca)):
        recs = [r for r in FIXTURE["records"] if r["file"] == rel]
        rec0 = recs[0]
        witness = FIXTURE["witnesses"][rel][0]
        bad_cases = [
            cur + "\n" + rec0["after"],
            cur + f"\n# {witness}\n",
        ]
        if len(recs) > 1:
            bad_cases.append(cur.replace(rec0["after"], rec0["before"], 1))
        else:
            bad_cases.append(cur.replace(rec0["after"], rec0["after"].split("\n", 1)[1], 1))
        for bad in bad_cases:
            with pytest.raises(ValueError, match=FAIL):
                auth_lifecycle_4abc_historical_source(bad, rel)
