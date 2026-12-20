from __future__ import annotations

import hashlib
import json
from pathlib import Path
import subprocess
import unittest
from unittest.mock import patch

from tests.helpers.public_auth_placeholder_historical import public_auth_placeholder_historical_source
from tests.helpers.recovery_natural_historical import recovery_natural_historical_source
from tests.helpers import step6_closure_historical as helper
from tests.test_landing_customer_natural_copy import TestLandingCustomerNaturalCopyHistorical
from tests.test_public_auth_placeholder_history import TestPublicAuthPlaceholderHistory
from tests.test_recovery_natural_history import TestRecoveryNaturalHistory
from tests.test_public_auth_caption_consistency import TestPublicAuthCaptionConsistency
from tests.test_voice_studio_default_single_label import TestVoiceStudioDefaultSingleLabel
from tests.test_admin_customer_create_dialog_historical import TestAdminCustomerCreateDialogHistorical
from tests.test_admin_customer_dialog_visual import TestAdminCustomerDialogVisual

ROOT = Path(__file__).resolve().parents[1]
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "step6-closure-history.json"
FILES = ("static/portal/integration.js", "static/portal/portal-theme.css", "static/portal/portal-motion.js", "static/portal/portal.js")


def _sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


class Step6ClosureHistoricalTests(unittest.TestCase):
    def test_fixture_and_physical_git_base_roundtrip_lf_crlf(self) -> None:
        raw_fixture = FIXTURE_PATH.read_bytes()
        self.assertEqual(_sha256(raw_fixture), helper.STEP6_CLOSURE_FIXTURE_SHA256)
        parsed = json.loads(raw_fixture.decode("utf-8"))
        self.assertEqual(parsed["schema"], helper.STEP6_CLOSURE_SCHEMA)
        self.assertEqual(parsed["spec_id"], helper.STEP6_CLOSURE_SPEC_ID)
        self.assertEqual(parsed["base_sha"], helper.STEP6_CLOSURE_BASE_SHA)

        for rel in FILES:
            # historical Batch1-after after peeling placeholder stage and the later RECOVERY-NATURAL-COPY delta; the new suite checks raw current source independently.
            physical_lf = recovery_natural_historical_source(
                public_auth_placeholder_historical_source(
                    (ROOT / rel).read_bytes().decode("utf-8"),
                    rel,
                ),
                rel,
            ).replace("\r\n", "\n")
            git_base_lf = subprocess.check_output(
                ["git", "show", f"{helper.STEP6_CLOSURE_BASE_SHA}:{rel}"],
                cwd=ROOT,
            ).decode("utf-8").replace("\r\n", "\n")
            self.assertEqual(_sha256(git_base_lf.encode("utf-8")), parsed["files"][rel]["before_lf_sha256"])
            self.assertEqual(_sha256(physical_lf.encode("utf-8")), parsed["files"][rel]["after_lf_sha256"])

            inv_lf = helper.apply_step6_closure_historical(physical_lf, rel)
            self.assertEqual(inv_lf, git_base_lf)
            self.assertEqual(helper.apply_step6_closure_historical(inv_lf, rel), git_base_lf)

            crlf_in = physical_lf.replace("\n", "\r\n")
            git_base_crlf = git_base_lf.replace("\n", "\r\n")
            inv_crlf = helper.apply_step6_closure_historical(crlf_in, rel)
            self.assertEqual(inv_crlf, git_base_crlf)
            self.assertEqual(helper.apply_step6_closure_historical(inv_crlf, rel), git_base_crlf)

    def test_type_guards_foreign_paths_and_outer_mixed_eol(self) -> None:
        for bad in (None, 42, b"x", ["x"], {}):
            with self.assertRaises(TypeError):
                helper.apply_step6_closure_historical(bad, FILES[0])  # type: ignore[arg-type]
            with self.assertRaises(TypeError):
                helper.apply_step6_closure_historical("x", bad)  # type: ignore[arg-type]

        self.assertEqual(helper.apply_step6_closure_historical("", FILES[0]), "")
        sig = helper.STEP6_CLOSURE_OWNED_SIGNALS[0]
        self.assertEqual(helper.apply_step6_closure_historical(sig, "static/portal/portal-auth.js"), sig)

        parsed = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
        css_rec = next(r for r in parsed["records"] if r["file"] == FILES[1])
        mixed_in = f"/* crlf */\r\n{css_rec['after']}\n/* tail */\r\n"
        mixed_out = f"/* crlf */\r\n{css_rec['before']}\n/* tail */\r\n"
        self.assertEqual(helper.apply_step6_closure_historical(mixed_in, FILES[1]), mixed_out)

    def test_fail_closed_negatives_and_tampered_fixture_cache_bypass(self) -> None:
        parsed = json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))
        for sig in helper.STEP6_CLOSURE_OWNED_SIGNALS:
            with self.assertRaisesRegex(ValueError, f"^{helper.STEP6_CLOSURE_FAILURE_PREFIX}"):
                helper.apply_step6_closure_historical(f"// {sig}\n", FILES[0])

        int_recs = [r for r in parsed["records"] if r["file"] == FILES[0]]
        with self.assertRaisesRegex(ValueError, f"^{helper.STEP6_CLOSURE_FAILURE_PREFIX}"):
            helper.apply_step6_closure_historical(int_recs[0]["after"], FILES[0])

        full_int = (ROOT / FILES[0]).read_bytes().decode("utf-8").replace("\r\n", "\n")
        with self.assertRaisesRegex(ValueError, f"^{helper.STEP6_CLOSURE_FAILURE_PREFIX}"):
            helper.apply_step6_closure_historical(full_int + "\n" + int_recs[0]["after"], FILES[0])

        mixed = full_int.replace(int_recs[0]["after"], int_recs[0]["after"].replace("\n", "\r\n"), 1)
        with self.assertRaisesRegex(ValueError, f"^{helper.STEP6_CLOSURE_FAILURE_PREFIX}"):
            helper.apply_step6_closure_historical(mixed, FILES[0])

        orig_cached = (helper._cached_raw_bytes, helper._cached_by_file)
        try:
            helper._cached_raw_bytes = None
            helper._cached_by_file = None
            with patch.object(Path, "read_bytes", return_value=b"{}"):
                with self.assertRaisesRegex(ValueError, f"^{helper.STEP6_CLOSURE_FAILURE_PREFIX}"):
                    helper.apply_step6_closure_historical("anything", FILES[0])
        finally:
            helper._cached_raw_bytes, helper._cached_by_file = orig_cached


if __name__ == "__main__":
    unittest.main()
