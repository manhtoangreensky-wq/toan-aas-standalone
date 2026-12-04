"""Tests for Python finite CSS historical inverse of voice studio lane readability."""

import pathlib
import subprocess
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from tests.helpers.voice_lane_readability_historical import (
    VOICE_LANE_READABILITY_RECORDS,
    voice_lane_readability_historical_source,
)

OWNED_FILE = "static/portal/portal.css"
BASE_COMMIT = "97671de94ba1fbb0977be3c9e70679e2bd1ece19"

A1 = ".portal-voice-lane-heading p { margin: 0; color: #b7cedd; font-size: 12px; line-height: 1.65; }"
R1 = ":root .portal-page.portal-voice-studio .portal-voice-lane-rail .portal-voice-lane-heading .portal-section-kicker { color: var(--portal-rail-text); font-size: 12px; }"
A2 = ".portal-voice-lane-action { grid-column: 2; align-self: end; color: #83c5ff; font-size: 10px; font-weight: 760; }"
R2 = ":root .portal-page.portal-voice-studio .portal-voice-lane-card :is(.portal-voice-lane-copy strong, .portal-voice-lane-copy > span, .portal-voice-lane-copy em, .portal-voice-lane-action, .portal-voice-lane-icon) { color: var(--portal-ink); }"
R3 = ":root .portal-page.portal-voice-studio :is(.portal-voice-lane-copy > span, .portal-voice-lane-action) { font-size: 12px; }"

EXPECTED_RECORDS = (
    {"file": OWNED_FILE, "old": A1, "new": f"{A1}\n{R1}"},
    {"file": OWNED_FILE, "old": A2, "new": f"{A2}\n{R2}\n{R3}"},
)


def _apply_records(css: str, eol: str = "\n") -> str:
    out = css
    for rec in EXPECTED_RECORDS:
        old_part, new_part = rec["old"].replace("\n", eol), rec["new"].replace("\n", eol)
        idx = out.find(old_part)
        assert idx != -1 and out.find(old_part, idx + 1) == -1
        out = out[:idx] + new_part + out[idx + len(old_part) :]
    return out


def _make_fixture(
    b0: str = f"{A1}\n{R1}",
    b1: str = f"{A2}\n{R2}\n{R3}",
    pre: str = "/* pre */\n.u1 { color: #111; }",
    mid: str = ".portal-voice-lane-rail { display: grid; }\n.portal-voice-lane-copy > span { color: #b7cedd; }",
    post: str = ".u2 { opacity: 0.9; }",
) -> str:
    return "\n".join(part for part in (pre, b0, mid, b1, post) if part != "")


def _assert_fails_closed(source, file=OWNED_FILE) -> None:
    try:
        voice_lane_readability_historical_source(source, file)
    except AssertionError:
        return
    raise AssertionError(f"Expected AssertionError for {file!r}")


def test_immutable_base_roundtrip_frozen_records_physical_css_and_idempotence() -> None:
    assert isinstance(VOICE_LANE_READABILITY_RECORDS, tuple)
    assert len(VOICE_LANE_READABILITY_RECORDS) == 2
    for idx, rec in enumerate(VOICE_LANE_READABILITY_RECORDS):
        assert rec == EXPECTED_RECORDS[idx]
        try:
            rec["file"] = "x"
        except TypeError:
            pass
        else:
            raise AssertionError("Record must be frozen")
    base_blob = subprocess.run(
        ["git", "-C", str(REPO_ROOT), "show", f"{BASE_COMMIT}:{OWNED_FILE}"],
        capture_output=True,
        check=True,
    ).stdout.decode("utf-8")
    base_eol = "\r\n" if "\r\n" in base_blob and "\n" not in base_blob.replace("\r\n", "") else "\n"
    candidate = _apply_records(base_blob, base_eol)
    assert voice_lane_readability_historical_source(candidate, OWNED_FILE) == base_blob
    assert voice_lane_readability_historical_source(base_blob, OWNED_FILE) == base_blob
    assert voice_lane_readability_historical_source(voice_lane_readability_historical_source(candidate, OWNED_FILE), OWNED_FILE) == base_blob
    current_physical = (REPO_ROOT / OWNED_FILE).read_bytes().decode("utf-8")
    physical_crlf = "\r\n" in current_physical and "\n" not in current_physical.replace("\r\n", "")
    expected_base_physical = base_blob.replace("\n", "\r\n") if physical_crlf and base_eol == "\n" else base_blob
    expected_candidate_physical = _apply_records(expected_base_physical, "\r\n") if physical_crlf and base_eol == "\n" else candidate
    assert current_physical == expected_candidate_physical
    assert voice_lane_readability_historical_source(current_physical, OWNED_FILE) == expected_base_physical
    assert current_physical != expected_base_physical
    for rule in (R1, R2, R3):
        assert rule in current_physical


def test_preserves_lf_crlf_outside_bytes_unrelated_rules_and_mixed_outside_eol() -> None:
    base_lf = _make_fixture(b0=A1, b1=A2, pre="/* @prefix */\n.keep-a { z-index: 2; }", post=".keep-b { gap: 4px; }\n/* @suffix */")
    cand_lf = _apply_records(base_lf, "\n")
    assert voice_lane_readability_historical_source(cand_lf, OWNED_FILE) == base_lf
    assert voice_lane_readability_historical_source(base_lf, OWNED_FILE) == base_lf
    base_crlf, cand_crlf = base_lf.replace("\n", "\r\n"), cand_lf.replace("\n", "\r\n")
    out_crlf = voice_lane_readability_historical_source(cand_crlf, OWNED_FILE)
    assert out_crlf == base_crlf and "\n" not in out_crlf.replace("\r\n", "")
    mixed_base = f"/* top */\r\n{A1}\n.unrelated {{ margin: 1px; }}\r\n{A2}\n/* end */"
    assert voice_lane_readability_historical_source(_apply_records(mixed_base, "\n"), OWNED_FILE) == mixed_base
    mixed_base_crlf_owned = f"/* top */\n{A1}\r\n.unrelated {{ margin: 1px; }}\r\n{A2}\n/* end */"
    mixed_cand_crlf_owned = f"/* top */\n{A1}\r\n{R1}\r\n.unrelated {{ margin: 1px; }}\r\n{A2}\r\n{R2}\r\n{R3}\n/* end */"
    assert voice_lane_readability_historical_source(mixed_cand_crlf_owned, OWNED_FILE) == mixed_base_crlf_owned


def test_typeguard_before_foreign_identity_and_retains_unknown_old_comment_inputs() -> None:
    for bad in (None, 42, {}, [], b"bytes"):
        _assert_fails_closed(bad, OWNED_FILE)
        _assert_fails_closed(bad, "static/portal/portal.js")
        _assert_fails_closed(bad, None)
    cand, partial = _make_fixture(), _make_fixture(b0=f"{A1}\n{R1}", b1=A2)
    for foreign in ("static/portal/portal.js", "static/portal/portal-theme.css", "other/static/portal/portal.css", "", None):
        assert voice_lane_readability_historical_source(cand, foreign) == cand
        assert voice_lane_readability_historical_source(partial, foreign) == partial
    for alias in ("./static/portal/portal.css", "static\\portal\\portal.css"):
        assert voice_lane_readability_historical_source(cand, alias) == _make_fixture(b0=A1, b1=A2)
    unknown_drift = ".unknown-drift-keep { color: #123456; font-size: 15px; }"
    assert voice_lane_readability_historical_source(unknown_drift, OWNED_FILE) == unknown_drift
    assert voice_lane_readability_historical_source(f"{cand}\n{unknown_drift}", OWNED_FILE) == f"{_make_fixture(b0=A1, b1=A2)}\n{unknown_drift}"
    old_lane_styles = "\n".join([
        ".portal-voice-lane-rail { display: grid; gap: 10px; }",
        ".portal-voice-lane-heading .portal-section-kicker { color: #8fb0c7; font-size: 10px; }",
        ".portal-voice-lane-card { border-radius: 14px; color: var(--portal-ink); }",
        ".portal-voice-lane-copy strong { color: #eef6ff; }",
        f"/* comment mentioning .portal-voice-lane-action and {R2} */",
        A1,
        A2,
    ])
    assert voice_lane_readability_historical_source(old_lane_styles, OWNED_FILE) == old_lane_styles
    assert voice_lane_readability_historical_source(f"{_make_fixture(b0=A1, b1=A2)}\n{unknown_drift}", OWNED_FILE) == f"{_make_fixture(b0=A1, b1=A2)}\n{unknown_drift}"


def test_fails_closed_on_partial_duplicate_or_reordered_rules() -> None:
    vectors = (
        _make_fixture(b0=f"{A1}\n{R1}", b1=A2),
        _make_fixture(b0=A1, b1=f"{A2}\n{R2}"),
        _make_fixture(b0=A1, b1=f"{A2}\n{R3}"),
        _make_fixture(b0=f"{A1}\n{R1}", b1=f"{A2}\n{R2}"),
        _make_fixture(b0=f"{A1}\n{R1}", b1=f"{A2}\n{R3}"),
        _make_fixture(b0=A1, b1=f"{A2}\n{R2}\n{R3}"),
        _make_fixture(b0=f"{A1}\n{R1}\n{R1}"),
        _make_fixture(b1=f"{A2}\n{R2}\n{R2}\n{R3}"),
        _make_fixture(b1=f"{A2}\n{R2}\n{R3}\n{R3}"),
        f"{_make_fixture()}\n{A1}\n{R1}",
        f"{_make_fixture()}\n{A2}\n{R2}\n{R3}",
        _make_fixture(b1=f"{A2}\n{R3}\n{R2}"),
        _make_fixture(b0=f"{R1}\n{A1}"),
        _make_fixture(b1=f"{R2}\n{R3}\n{A2}"),
        _make_fixture(b0=f"{A1}\n{R2}\n{R3}", b1=f"{A2}\n{R1}"),
    )
    for vec in vectors:
        _assert_fails_closed(vec)


def test_fails_closed_on_changed_declaration_scope_detachment_or_extra_owned_rule() -> None:
    vectors = (
        _make_fixture(b0=f"{A1}\n{R1.replace('12px', '13px')}"),
        _make_fixture(b0=f"{A1}\n{R1.replace('--portal-rail-text', '--portal-ink')}"),
        _make_fixture(b1=f"{A2}\n{R2.replace('var(--portal-ink)', '#ffffff')}\n{R3}"),
        _make_fixture(b1=f"{A2}\n{R2}\n{R3.replace('12px', '11px')}"),
        _make_fixture(b0=f"{A1}\n{R1.replace(':root ', '')}", b1=A2),
        _make_fixture(b0=A1, b1=f"{A2}\n{R2.replace('.portal-page.portal-voice-studio ', '.portal-voice-studio ')}\n{R3}"),
        _make_fixture(b0=A1, b1=f"{A2}\n{R2.replace(':root .portal-page.portal-voice-studio ', '')}\n{R3.replace(':root .portal-page.portal-voice-studio ', '')}"),
        _make_fixture(b0=f"{A1}\n{R1.replace('.portal-voice-lane-rail ', '')}"),
        _make_fixture(b1=f"{A2}\n{R2.replace(', .portal-voice-lane-icon', '')}\n{R3}"),
        _make_fixture(b0=f"{A1}\n@media (min-width: 900px) {{ {R1} }}", b1=A2),
        _make_fixture(b0=f"{A1}\n\n{R1}"),
        _make_fixture(b1=f"{A2}\n/* gap */\n{R2}\n{R3}"),
        _make_fixture(b1=f"{A2}\n{R2}\n.gap {{ color: red; }}\n{R3}"),
        _make_fixture(b0=f"{A1.replace('1.65', '1.5')}\n{R1}"),
        _make_fixture(b0=R1),
        f"{_make_fixture()}\n:root .portal-page.portal-voice-studio .portal-voice-lane-heading p {{ color: var(--portal-ink); }}",
        f"{_make_fixture()}\n:root .portal-page.portal-voice-studio .portal-voice-lane-rail {{ color: var(--portal-rail-text); }}",
    )
    for vec in vectors:
        _assert_fails_closed(vec)


def test_fails_closed_on_mixed_or_changed_eol_inside_owned_added_blocks() -> None:
    vectors = (
        _make_fixture(b1=f"{A2}\r\n{R2}\n{R3}"),
        _make_fixture(b1=f"{A2}\n{R2}\r\n{R3}"),
        _make_fixture(b0=f"{A1}\r\n{R1}", b1=f"{A2}\n{R2}\n{R3}"),
        _make_fixture(b0=f"{A1}\n{R1}", b1=f"{A2}\r\n{R2}\r\n{R3}"),
        f"/* lf */\n{A1}\r\n{R1}\n.mid {{ gap: 2px; }}\n{A2}\r\n{R2}\r\n{R3}\n",
        f"/* crlf */\r\n{A1}\n{R1}\r\n.mid {{ gap: 2px; }}\r\n{A2}\n{R2}\n{R3}\r\n",
    )
    for vec in vectors:
        _assert_fails_closed(vec)
