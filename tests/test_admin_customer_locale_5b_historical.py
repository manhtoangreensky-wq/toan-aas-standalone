"""Tests for the finite ADMIN-CUSTOMER-LOCALE-5B Python historical source adapter."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers import admin_customer_locale_5b_historical as helper_mod
from tests.helpers.admin_customer_locale_5b_historical import (
    BASE_SHA,
    FAIL,
    INTEGRATION_FILE,
    MODULE_FILE,
    PORTAL_FILE,
    SPEC_ID,
    admin_customer_locale_5b_historical_source,
)
from tests.helpers.auth_lifecycle_4abc_historical import auth_lifecycle_4abc_historical_source
from tests.helpers.public_legal_privacy_clarity_6b_historical import public_legal_privacy_clarity_6b_historical_source
from tests.helpers.voice_studio_logout_fence_historical import voice_studio_logout_fence_historical_source

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = json.loads((ROOT / "tests" / "fixtures" / "admin-customer-locale-5b-history.json").read_bytes().replace(b"\r\n", b"\n"))
OLD_FIXTURE = json.loads((ROOT / "tests" / "fixtures" / "auth-lifecycle-4abc-history.json").read_bytes().replace(b"\r\n", b"\n"))
OLD_BASE_SHA = OLD_FIXTURE["base_sha"]
SIGNALS = {
    MODULE_FILE: "  function text(vi, en, zh) {",
    PORTAL_FILE: "  function adminCustomerDirectoryText(vi, en, zh) {",
    INTEGRATION_FILE: "  function adminCustomerDirectoryFeedback(vi, en, zh) {",
}


def _sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _git_show(sha: str, rel: str) -> str:
    proc = subprocess.run(["git", "-C", str(ROOT), "show", f"{sha}:{rel}"], check=True, capture_output=True)
    return proc.stdout.decode("utf-8").replace("\r\n", "\n")


def _read_physical(rel: str) -> str:
    return public_legal_privacy_clarity_6b_historical_source(
        voice_studio_logout_fence_historical_source(
            (ROOT / rel).read_bytes().decode("utf-8"),
            rel,
        ),
        rel,
    ).replace("\r\n", "\n")


def _alter(text: str) -> str:
    return text[:-1] + ("Y" if text[-1] == "X" else "X")


def _forward_from_base(base: str, recs: list[dict[str, str]]) -> str:
    located: list[tuple[int, int, str]] = []
    for rec in recs:
        pos = base.find(rec["before"])
        assert pos != -1 and base.find(rec["before"], pos + 1) == -1, f"bad before for {rec['id']}"
        located.append((pos, pos + len(rec["before"]), rec["after"]))
    located.sort(key=lambda item: (item[0], item[1]))
    parts: list[str] = []
    cursor = 0
    for start, end, repl in located:
        assert start >= cursor, "overlapping before spans"
        parts.append(base[cursor:start])
        parts.append(repl)
        cursor = end
    parts.append(base[cursor:])
    return "".join(parts)


def test_fixture_metadata_and_record_hashes() -> None:
    assert FIXTURE["spec_id"] == SPEC_ID
    assert FIXTURE["base_sha"] == BASE_SHA
    assert len(FIXTURE["records"]) == 25
    assert len({rec["id"] for rec in FIXTURE["records"]}) == 25
    for rec in FIXTURE["records"]:
        assert rec["file"] in SIGNALS
        assert _sha(rec["before"]) == rec["before_sha256"]
        assert _sha(rec["after"]) == rec["after_sha256"]


@pytest.mark.parametrize("rel", [MODULE_FILE, PORTAL_FILE, INTEGRATION_FILE])
def test_restores_exact_base_forward_lf_crlf_and_outer_interior(rel: str) -> None:
    cur = _read_physical(rel)
    base = _git_show(BASE_SHA, rel)
    recs = [rec for rec in FIXTURE["records"] if rec["file"] == rel]
    assert _forward_from_base(base, recs) == cur

    rev = admin_customer_locale_5b_historical_source(cur, rel)
    assert rev == base
    assert admin_customer_locale_5b_historical_source(rev, rel) is rev
    assert admin_customer_locale_5b_historical_source(base, rel) is base

    assert admin_customer_locale_5b_historical_source(cur.replace("\n", "\r\n"), rel) == base.replace("\n", "\r\n")
    prefix, suffix = "// outer-crlf\r\n", "\n// outer-lf\n"
    assert admin_customer_locale_5b_historical_source(prefix + cur + suffix, rel) == prefix + base + suffix

    cur_spans = sorted((cur.find(r["after"]), cur.find(r["after"]) + len(r["after"]), r) for r in recs)
    cut_cur, cut_base = cur_spans[0][1], cur_spans[0][0] + len(cur_spans[0][2]["before"])
    interior = "/* unknown-interior */\n"
    assert admin_customer_locale_5b_historical_source(cur[:cut_cur] + interior + cur[cut_cur:], rel) == (
        base[:cut_base] + interior + base[cut_base:]
    )


@pytest.mark.parametrize("rel", [MODULE_FILE, PORTAL_FILE, INTEGRATION_FILE])
def test_identity_typeguards_foreign_and_fail_closed_mutations(rel: str) -> None:
    cur = _read_physical(rel)
    base = _git_show(BASE_SHA, rel)
    recs = [rec for rec in FIXTURE["records"] if rec["file"] == rel]
    signal = SIGNALS[rel]

    for foreign in (
        "static/portal/portal.css", "static/portal/portal-i18n.js",
        "./static/portal/admin-customer-directory.js", "./static/portal/portal.js",
        "static\\portal\\integration.js", "other.js", "",
    ):
        assert admin_customer_locale_5b_historical_source(cur, foreign) is cur
    assert admin_customer_locale_5b_historical_source("", rel) == ""
    with pytest.raises(TypeError):
        admin_customer_locale_5b_historical_source(None, rel)  # type: ignore[arg-type]
    with pytest.raises(TypeError):
        admin_customer_locale_5b_historical_source(cur, 123)  # type: ignore[arg-type]

    bad_cases = [
        base + f"\n// {signal}\n",
        cur + f"\n// {signal}\n",
        cur + "\n" + recs[0]["after"],
        cur.replace(recs[0]["after"], recs[0]["before"], 1),
        cur.replace(recs[-1]["after"], recs[-1]["before"], 1),
        cur.replace(recs[0]["after"], "", 1),
        cur.replace(recs[0]["after"], _alter(recs[0]["after"]), 1),
        cur.replace(recs[-1]["after"], _alter(recs[-1]["after"]), 1),
    ]
    ml_recs = [r for r in recs if "\n" in r["after"]]
    if len(ml_recs) >= 2:
        bad_cases.append(cur.replace(ml_recs[0]["after"], ml_recs[0]["after"].replace("\n", "\r\n"), 1))
    elif ml_recs and ml_recs[0]["after"].count("\n") >= 2:
        bad_cases.append(cur.replace(ml_recs[0]["after"], ml_recs[0]["after"].replace("\n", "\r\n", 1), 1))
    elif ml_recs:
        bad_cases.append(cur.replace(ml_recs[0]["after"], ml_recs[0]["after"].replace("\n", "\r\r\n", 1), 1))
    for bad in bad_cases:
        with pytest.raises(ValueError, match=FAIL):
            admin_customer_locale_5b_historical_source(bad, rel)


@pytest.mark.parametrize("rel", [MODULE_FILE, PORTAL_FILE, INTEGRATION_FILE])
def test_handles_non_physical_record_order_and_rejects_overlap(rel: str, monkeypatch: pytest.MonkeyPatch) -> None:
    cur = _read_physical(rel)
    base = _git_show(BASE_SHA, rel)
    orig = helper_mod._RECORDS_BY_FILE[rel]
    monkeypatch.setitem(helper_mod._RECORDS_BY_FILE, rel, list(reversed(orig)))
    assert admin_customer_locale_5b_historical_source(cur, rel) == base

    sig = SIGNALS[rel]
    overlap_recs = [
        {"id": "ov-1", "before_lf": "A", "before_crlf": "A", "after_lf": f"{sig} X", "after_crlf": f"{sig} X"},
        {"id": "ov-2", "before_lf": "B", "before_crlf": "B", "after_lf": "X Y", "after_crlf": "X Y"},
    ]
    monkeypatch.setitem(helper_mod._RECORDS_BY_FILE, rel, overlap_recs)
    with pytest.raises(ValueError, match=FAIL):
        admin_customer_locale_5b_historical_source(f"{sig} X Y", rel)


@pytest.mark.parametrize("rel", [MODULE_FILE, PORTAL_FILE, INTEGRATION_FILE])
def test_old_helper_portal_and_integration_positive_and_negative(rel: str) -> None:
    cur = _read_physical(rel)
    base_5b = _git_show(BASE_SHA, rel)
    old_base = _git_show(OLD_BASE_SHA, rel)
    recs = [rec for rec in FIXTURE["records"] if rec["file"] == rel]

    rev = auth_lifecycle_4abc_historical_source(cur, rel)
    assert rev == old_base
    assert auth_lifecycle_4abc_historical_source(rev, rel) is rev
    assert auth_lifecycle_4abc_historical_source(base_5b, rel) == old_base

    for bad in (
        cur.replace(recs[0]["after"], recs[0]["before"], 1),
        cur + "\n" + recs[0]["after"],
        cur.replace(recs[-1]["after"], _alter(recs[-1]["after"]), 1),
    ):
        with pytest.raises(ValueError, match=FAIL):
            auth_lifecycle_4abc_historical_source(bad, rel)
