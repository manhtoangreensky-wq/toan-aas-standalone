"""Verify the historical comparator accepts only the reviewed admission patch."""
import hashlib
import json
from pathlib import Path
import subprocess
import unittest

from tests.helpers.native_label_recovery_historical import native_label_recovery_historical_source

ROOT = Path(__file__).resolve().parents[1]
CONTRACT = json.loads((ROOT / "tests/fixtures/native-label-recovery-contract.json").read_bytes())
REVIEW = json.loads((ROOT / "tests/fixtures/realtime-wallet-readiness-history.json").read_bytes())
SOURCE = (ROOT / REVIEW["file"]).read_text(encoding="utf-8")
APPROVED = "\n".join(REVIEW["newLines"])
PRIOR = subprocess.check_output(
    ["git", "show", "88e3a6305cbf3427bf74f44ae35da65ae9d83e75:" + REVIEW["file"]],
    cwd=ROOT, encoding="utf-8",
)
EXPECTED = "0bffd102ef146a0436b9f8f783d2e035b9874bace9e6a47ec07e3befe35eb14e"


class RealtimeWalletHistoryTests(unittest.TestCase):
    def inverse(self, value):
        return native_label_recovery_historical_source(value, REVIEW["file"])

    def test_reviewed_admission_matches_prior_authority(self):
        self.assertEqual(SOURCE.count(APPROVED), 1)
        result = self.inverse(SOURCE)
        self.assertEqual(hashlib.sha256(result.encode()).hexdigest(), EXPECTED)
        self.assertEqual(result, self.inverse(PRIOR))

    def test_preserves_unrelated_source_and_other_files(self):
        self.assertEqual(self.inverse("# prefix\n" + SOURCE + "\n# suffix"), "# prefix\n" + self.inverse(PRIOR) + "\n# suffix")
        self.assertEqual(native_label_recovery_historical_source(APPROVED, "other.py"), APPROVED)

    def test_rejects_unreviewed_admission(self):
        for mutated in (
            SOURCE.replace("math.isfinite(bal)", "True"),
            SOURCE.replace("if not is_admin_role:", "if False:"),
            SOURCE.replace("            ) from None", ""),
            SOURCE + "\n" + APPROVED,
        ):
            with self.subTest(mutated=mutated[-20:]):
                with self.assertRaisesRegex(AssertionError, "Unreviewed (realtime wallet readiness|native label recovery) source"):
                    self.inverse(mutated)
