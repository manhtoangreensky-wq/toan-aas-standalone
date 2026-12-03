"""Pressure the single finite old-reader CSS inverse; raw native tests stay separate."""
import json
from pathlib import Path
import subprocess

import pytest

from tests.helpers.auth_toggle_contrast_historical import auth_toggle_contrast_historical_source as inverse

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = json.loads((ROOT / "tests/fixtures/auth-toggle-contrast-history.json").read_text(encoding="utf-8"))
FILE = "static/portal/portal-theme.css"
BEFORE = subprocess.check_output(["git", "show", FIXTURE["base_sha"] + ":" + FILE], cwd=ROOT).decode().replace("\r\n", "\n")
AFTER = (ROOT / FILE).read_text(encoding="utf-8")
VOICE_BEFORE = ":root .portal-feature-workspace--voice-task :is(.portal-field-help, .portal-form-note) { color: var(--portal-muted); }"
VOICE_BLOCK = "\n".join([
    ':root .portal-feature-workspace--voice-task form:is([data-portal-route="/voice/stt"], [data-portal-route="/voice/clone"]) .portal-field-staged {',
    "  color: var(--portal-ink);",
    "  font-size: 14px;",
    "  line-height: 1.6;",
    "}",
])
VOICE_AFTER = VOICE_BEFORE + "\n" + VOICE_BLOCK


def test_only_approved_pair_reconstructs_actual_committed_css_and_is_idempotent():
    assert BEFORE.count(FIXTURE["before"]) == 1
    assert BEFORE.count(VOICE_BEFORE) == 1
    assert VOICE_BLOCK not in BEFORE
    assert AFTER == BEFORE.replace(FIXTURE["before"], FIXTURE["after"], 1).replace(VOICE_BEFORE, VOICE_AFTER, 1)
    assert inverse(AFTER, FILE) == BEFORE
    assert inverse(BEFORE, FILE) == BEFORE
    assert inverse(inverse(AFTER, FILE), FILE) == BEFORE


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
def test_unknown_prefix_suffix_and_interior_bytes_remain_exact(ending):
    source, previous = AFTER.replace("\n", ending), BEFORE.replace("\n", ending)
    prefix, suffix = "/* CUSTOMER α 客户 */\r\n", "\n/* EXTRA */"
    assert inverse(prefix + source + suffix, FILE) == prefix + previous + suffix
    anchor, inserted = "/* U01.A:", "/* CUSTOMER */\r\n"
    assert inverse(source.replace(anchor, inserted + anchor, 1), FILE) == previous.replace(anchor, inserted + anchor, 1)


@pytest.mark.parametrize("ending", ["\n", "\r\n"])
@pytest.mark.parametrize(
    "kind",
    [
        "changed",
        "duplicate",
        "partial",
        "mixed_duplicate",
        "voice_changed",
        "voice_changed_route",
        "voice_duplicate",
        "voice_partial",
        "voice_mixed_duplicate",
        "voice_mixed_eol",
        "voice_whole_block_mixed_eol",
        "voice_detached",
    ],
)
def test_changed_duplicate_partial_owned_css_fails_closed(ending, kind):
    other_ending = "\r\n" if ending == "\n" else "\n"
    source, owned = AFTER.replace("\n", ending), FIXTURE["after"].replace("\n", ending)
    voice_owned = VOICE_BLOCK.replace("\n", ending)
    voice_owned_after = VOICE_AFTER.replace("\n", ending)
    damaged = {
        "changed": source.replace(owned, owned.replace("--portal-ink", "--unapproved-ink"), 1),
        "duplicate": source + ending + owned,
        "partial": source.replace(owned, owned[:-8], 1),
        "mixed_duplicate": source + ending + FIXTURE["after"].replace("\n", other_ending),
        "voice_changed": source.replace(voice_owned, voice_owned.replace("--portal-ink", "--unapproved-ink"), 1),
        "voice_changed_route": source.replace(voice_owned, voice_owned.replace("/voice/stt", "/voice/other"), 1),
        "voice_duplicate": source + ending + voice_owned,
        "voice_partial": source.replace(voice_owned, voice_owned[:-8], 1),
        "voice_mixed_duplicate": source + ending + VOICE_BLOCK.replace("\n", other_ending),
        "voice_mixed_eol": source.replace(voice_owned, VOICE_BLOCK.replace("\n", other_ending), 1),
        "voice_whole_block_mixed_eol": source.replace(voice_owned_after, VOICE_AFTER.replace("\n", other_ending), 1),
        "voice_detached": source.replace(voice_owned_after, VOICE_BEFORE, 1) + ending + voice_owned,
    }[kind]
    assert damaged != source
    with pytest.raises(AssertionError, match="Unreviewed auth toggle contrast history"):
        inverse(damaged, FILE)


def test_foreign_targets_and_non_owned_inputs_remain_exact_and_invalid_types_fail():
    assert inverse(AFTER, "static/portal/portal.css") == AFTER
    unknown = "/* CUSTOMER */\r\n"
    assert inverse(unknown, FILE) == unknown
    unrelated_staged = ".portal-page.portal-document-translate .portal-field-staged { color: var(--portal-text); }\r\n"
    assert inverse(unrelated_staged, FILE) == unrelated_staged
    with pytest.raises(AssertionError, match="Unreviewed auth toggle contrast history"):
        inverse(None, FILE)
