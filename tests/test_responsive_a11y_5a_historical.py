from __future__ import annotations

import hashlib
from pathlib import Path
import subprocess

import pytest

from tests.helpers.public_legal_privacy_clarity_6b_historical import (
    public_legal_privacy_clarity_6b_historical_source,
)
from tests.helpers.responsive_a11y_5a_historical import (
    RESPONSIVE_A11Y_5A_FAIL,
    RESPONSIVE_A11Y_5A_FIXTURE,
    responsive_a11y_5a_historical_source,
)

ROOT = Path(__file__).resolve().parents[1]
FILE = RESPONSIVE_A11Y_5A_FIXTURE["file"]
BASE_SHA = RESPONSIVE_A11Y_5A_FIXTURE["base_sha"]


def _lf(s: str) -> str:
    return s.replace("\r\n", "\n")


def _crlf(s: str) -> str:
    return _lf(s).replace("\n", "\r\n")


def _sha(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def test_responsive_a11y_5a_round_trip_and_preserves_foreign_and_eols() -> None:
    disk = _lf(public_legal_privacy_clarity_6b_historical_source((ROOT / FILE).read_bytes().decode("utf-8"), FILE))
    base = _lf(
        subprocess.check_output(["git", "show", f"{BASE_SHA}:{FILE}"], cwd=ROOT).decode("utf-8")
    )
    assert _sha(disk) == RESPONSIVE_A11Y_5A_FIXTURE["curr_lf_sha256"]
    assert _sha(base) == RESPONSIVE_A11Y_5A_FIXTURE["base_lf_sha256"]

    rev_lf = responsive_a11y_5a_historical_source(disk, FILE)
    assert rev_lf == base
    assert responsive_a11y_5a_historical_source(rev_lf, FILE) == base
    assert responsive_a11y_5a_historical_source(base, FILE) == base
    assert responsive_a11y_5a_historical_source(_crlf(disk), FILE) == _crlf(base)

    prefix = "/* PRE { } */\n"
    suffix = "\n/* SUFFIX */\n"
    assert responsive_a11y_5a_historical_source(prefix + disk + suffix, FILE) == prefix + base + suffix
    assert responsive_a11y_5a_historical_source(_crlf(prefix + disk + suffix), FILE) == _crlf(prefix + base + suffix)

    for foreign in ("static/portal/portal.css", "static/portal/portal.js", "other.css", ""):
        assert responsive_a11y_5a_historical_source(disk, foreign) == disk


def test_responsive_a11y_5a_fails_closed_on_invalid_or_mutated_variants() -> None:
    for bad_type in (None, 123, {}, []):
        with pytest.raises(AssertionError, match=RESPONSIVE_A11Y_5A_FAIL):
            responsive_a11y_5a_historical_source(bad_type, FILE)  # type: ignore[arg-type]

    disk = _lf(public_legal_privacy_clarity_6b_historical_source((ROOT / FILE).read_bytes().decode("utf-8"), FILE))
    add = RESPONSIVE_A11Y_5A_FIXTURE["addition"]
    full = RESPONSIVE_A11Y_5A_FIXTURE["anchor"] + add

    def with_mutated_addition(next_add: str) -> str:
        return disk.replace(add, next_add, 1)

    bad_variants = [
        with_mutated_addition(add.replace("--portal-teal-dark-ink", "--portal-ink", 1)),
        with_mutated_addition(add.replace("min-height: 44px;\n}", "min-height: 41px;\n}", 1)),
        with_mutated_addition(add.replace("--portal-danger", "--portal-muted", 1)),
        disk[:-12],
        disk + "\n" + add,
        disk.replace(RESPONSIVE_A11Y_5A_FIXTURE["marker"] + "\n", RESPONSIVE_A11Y_5A_FIXTURE["marker"] + "\r\n", 1),
        disk.replace(full, RESPONSIVE_A11Y_5A_FIXTURE["anchor"] + "@media (min-width: 1px) {\n" + add + "}\n", 1),
        RESPONSIVE_A11Y_5A_FIXTURE["anchor"].rstrip("\n") + "\n/* split */\n" + add,
    ]
    for bad in bad_variants:
        with pytest.raises(AssertionError, match=RESPONSIVE_A11Y_5A_FAIL):
            responsive_a11y_5a_historical_source(bad, FILE)
