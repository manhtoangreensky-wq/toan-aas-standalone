"""Tests for the finite STEP6-ISOLATED-DELTA/C05-D02 Voice Studio logout fence adapter."""
from __future__ import annotations

import hashlib
from pathlib import Path
import subprocess

import pytest

from tests.helpers import voice_studio_logout_fence_historical as helper_mod
from tests.helpers.voice_studio_logout_fence_historical import (
    AFTER,
    BEFORE,
    FAIL,
    FILE,
    voice_studio_logout_fence_historical_source,
)
from tests.helpers.workspace_draft_resume_copy_historical import (
    apply_workspace_draft_resume_copy_historical,
)
from tests.helpers.workspace_draft_stable_resume_historical import (
    apply_workspace_draft_stable_resume_historical,
)

ROOT = Path(__file__).resolve().parents[1]
BASE_SHA = "8940bdab53d43ecb89346f596de1ffcabee64a6b"
EXPECTED_BEFORE_SHA = "8ae22d4845444f207007119e7b247e792db506a6009c4ff11436cd7e1f234462"
EXPECTED_AFTER_SHA = "2a12404ef3a542d18f90e7d6fc60dbbe03b9be7afc68ef6d4ac13fb084667011"


def _sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _git_show(sha: str, rel: str) -> str:
    proc = subprocess.run(["git", "-C", str(ROOT), "show", f"{sha}:{rel}"], check=True, capture_output=True)
    return proc.stdout.decode("utf-8").replace("\r\n", "\n")


def test_exports_and_pinned_block_checksums() -> None:
    expected = {"FILE", "FAIL", "BEFORE", "AFTER", "voice_studio_logout_fence_historical_source"}
    assert set(helper_mod.__all__) == expected
    public_names = {
        name for name in dir(helper_mod) if not name.startswith("_") and name != "annotations"
    }
    assert public_names == expected
    assert FILE == "static/portal/integration.js"
    assert isinstance(FAIL, str) and FAIL
    assert BEFORE != AFTER
    assert _sha(BEFORE) == EXPECTED_BEFORE_SHA
    assert _sha(AFTER) == EXPECTED_AFTER_SHA


def test_physical_source_matches_base_plus_single_insert_and_inverse_restores_base() -> None:
    base_lf = _git_show(BASE_SHA, FILE)
    assert base_lf.count(BEFORE) == 1
    assert AFTER not in base_lf

    expected_current_lf = base_lf.replace(BEFORE, AFTER, 1)
    physical_raw = apply_workspace_draft_stable_resume_historical(
        apply_workspace_draft_resume_copy_historical(
            (ROOT / FILE).read_bytes().decode("utf-8"),
            FILE,
        ),
        FILE,
    )
    physical_lf = physical_raw.replace("\r\n", "\n")

    assert physical_lf == expected_current_lf
    assert _sha(physical_lf) == _sha(expected_current_lf)
    assert physical_lf.count(AFTER) == 1
    assert BEFORE not in physical_lf

    restored_lf = voice_studio_logout_fence_historical_source(physical_lf, FILE)
    assert restored_lf == base_lf
    assert _sha(restored_lf) == _sha(base_lf)

    restored_raw = voice_studio_logout_fence_historical_source(physical_raw, FILE)
    assert restored_raw.replace("\r\n", "\n") == base_lf

    physical_crlf = physical_lf.replace("\n", "\r\n")
    assert voice_studio_logout_fence_historical_source(physical_crlf, FILE) == base_lf.replace("\n", "\r\n")

    assert voice_studio_logout_fence_historical_source(base_lf, FILE) == base_lf
    assert voice_studio_logout_fence_historical_source(restored_lf, FILE) == base_lf


def test_lf_crlf_and_baseline_idempotence() -> None:
    before_crlf = BEFORE.replace("\n", "\r\n")
    after_crlf = AFTER.replace("\n", "\r\n")

    assert voice_studio_logout_fence_historical_source(AFTER, FILE) == BEFORE
    assert voice_studio_logout_fence_historical_source(after_crlf, FILE) == before_crlf
    assert voice_studio_logout_fence_historical_source(BEFORE, FILE) == BEFORE
    assert voice_studio_logout_fence_historical_source(before_crlf, FILE) == before_crlf


def test_external_prefix_suffix_and_mixed_eol_outside_preserved() -> None:
    prefix = "/* external-crlf\r\n */\n// external-lf\n"
    suffix = '\n      if (action === "start-telegram-link") {\r\n        ++voiceStudioSessionEpoch;\n      }\r\n'
    after_crlf = AFTER.replace("\n", "\r\n")
    before_crlf = BEFORE.replace("\n", "\r\n")

    assert voice_studio_logout_fence_historical_source(prefix + AFTER + suffix, FILE) == prefix + BEFORE + suffix
    assert (
        voice_studio_logout_fence_historical_source(prefix + after_crlf + suffix, FILE)
        == prefix + before_crlf + suffix
    )


def test_foreign_empty_and_no_signal_identity() -> None:
    altered = AFTER.replace("++voiceStudioSessionEpoch;", "voiceStudioSessionEpoch += 1;")
    unrelated_voice = "function bumpVoice() {\r\n  ++voiceStudioSessionEpoch;\n}\n"

    assert voice_studio_logout_fence_historical_source(AFTER, "static/portal/portal.js") == AFTER
    assert voice_studio_logout_fence_historical_source(altered, "static/portal/portal.js") == altered
    assert voice_studio_logout_fence_historical_source("", FILE) == ""
    assert voice_studio_logout_fence_historical_source(unrelated_voice, FILE) == unrelated_voice


@pytest.mark.parametrize("bad_source", [None, 123, b"bytes"])
def test_type_guard_source(bad_source: object) -> None:
    with pytest.raises(TypeError, match=FAIL):
        voice_studio_logout_fence_historical_source(bad_source, FILE)  # type: ignore[arg-type]


@pytest.mark.parametrize("bad_file", [None, 123, Path(FILE)])
def test_type_guard_file(bad_file: object) -> None:
    with pytest.raises(TypeError, match=FAIL):
        voice_studio_logout_fence_historical_source(BEFORE, bad_file)  # type: ignore[arg-type]


@pytest.mark.parametrize(
    "mutated",
    [
        AFTER.replace("++voiceStudioSessionEpoch;", "voiceStudioSessionEpoch += 1;"),
        AFTER.replace("++voiceStudioSessionEpoch;", "++voiceStudioSessionEpoch; // extra"),
        AFTER.replace("++adminManualTopupHydrationEpoch;", "++otherTopupEpoch;"),
        AFTER.replace("++canonicalSessionEpoch;", "++otherCanonicalEpoch;"),
        AFTER + "\n" + AFTER,
        AFTER + "\n" + AFTER.replace("\n", "\r\n"),
        AFTER.replace("\n", "\r\n") + "\r\n" + AFTER.replace("\n", "\r\n"),
        AFTER + '\n      if (action === "auth-logout") {\n        ++voiceStudioSessionEpoch;\n      }',
        AFTER + "\n        ++voiceStudioSessionEpoch;\n",
        "\n".join(AFTER.splitlines()[:5]),
        "\n".join(AFTER.splitlines()[1:]),
        AFTER.replace('if (action === "auth-logout")', 'if (action === "auth-logout-x")'),
        "        ++canonicalSessionEpoch;\n        ++voiceStudioSessionEpoch;",
        AFTER.replace("        clearSessionScopedTransientDrafts();\n", ""),
        AFTER.replace("\n        ++voiceStudioSessionEpoch;", "\r\n        ++voiceStudioSessionEpoch;"),
        AFTER.replace("\n        ++adminManualTopupHydrationEpoch;", "\r\n        ++adminManualTopupHydrationEpoch;"),
        AFTER.replace("\n", "\r\n", 1),
        "        ++canonicalSessionEpoch;\r\n        ++voiceStudioSessionEpoch;\n        ++adminManualTopupHydrationEpoch;",
    ],
)
def test_fail_closed_rejections(mutated: str) -> None:
    with pytest.raises(ValueError, match=FAIL):
        voice_studio_logout_fence_historical_source(mutated, FILE)
