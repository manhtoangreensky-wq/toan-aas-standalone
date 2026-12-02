"""Finite historical compatibility tests for RT-ADMISSION-PREFIX bridge read fix."""

import hashlib
import json
from pathlib import Path
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from tests.helpers.native_label_recovery_historical import native_label_recovery_historical_source

BASE = "01566a7e26dd866db9dbf4ac54d90ca4d245b12c"
TARGET = "copyfast_bridge.py"
FIXTURE_RAW = (ROOT / "tests/fixtures/bridge-wallet-read-identity-history.json").read_bytes().replace(b"\r\n", b"\n")
assert hashlib.sha256(FIXTURE_RAW).hexdigest() == "293a7c99a89380afc238cf3fa783e55aed61b42c2a1ae58d09c0957fcfa5de8f"
FIXTURE = json.loads(FIXTURE_RAW)
APPROVED_BLOCK = "\n".join(FIXTURE["newLines"])
CURRENT = (ROOT / TARGET).read_bytes().decode("utf-8").replace("\r\n", "\n")
BASE_SOURCE = subprocess.check_output(["git", "-C", str(ROOT), "show", f"{BASE}:{TARGET}"]).decode("utf-8").replace("\r\n", "\n")


def _sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


class BridgeWalletReadIdentityHistoryTests(unittest.TestCase):
    def test_full_inverse_matches_git_base_and_sha256(self) -> None:
        self.assertNotEqual(CURRENT, BASE_SOURCE)
        inv_current = native_label_recovery_historical_source(CURRENT, TARGET)
        inv_base = native_label_recovery_historical_source(BASE_SOURCE, TARGET)
        self.assertEqual(inv_current, inv_base)
        self.assertEqual(_sha(inv_current), _sha(inv_base))

    def test_marker_free_legacy_and_idempotence(self) -> None:
        inv_current = native_label_recovery_historical_source(CURRENT, TARGET)
        inv_base = native_label_recovery_historical_source(BASE_SOURCE, TARGET)
        self.assertEqual(native_label_recovery_historical_source(inv_current, TARGET), inv_base)
        legacy_only = "# legacy bridge source without new markers\n"
        self.assertEqual(native_label_recovery_historical_source(legacy_only, TARGET), legacy_only)

    def test_preserves_unrelated_bytes_and_other_filenames(self) -> None:
        prefix = "\r\n# unrelated prefix — giữ nguyên\r\n"
        suffix = "\r\n# unrelated suffix — end\n"
        inv_base = native_label_recovery_historical_source(BASE_SOURCE, TARGET)
        self.assertEqual(native_label_recovery_historical_source(prefix + CURRENT + suffix, TARGET), prefix + inv_base + suffix)
        self.assertEqual(native_label_recovery_historical_source(prefix + BASE_SOURCE + suffix, TARGET), prefix + inv_base + suffix)
        other_payload = "# _actor_raw = 'telegram-1'\n# _bare_uid = '1'\n"
        self.assertEqual(native_label_recovery_historical_source(other_payload, "other/unrelated.py"), other_payload)

    def test_rejects_mutations_in_approved_block(self) -> None:
        mutations = [
            ("change_get_to_post", CURRENT.replace(APPROVED_BLOCK, APPROVED_BLOCK.replace('method.upper() == "GET"', 'method.upper() == "POST"'))),
            ("remove_allowed_path", CURRENT.replace(APPROVED_BLOCK, APPROVED_BLOCK.replace('{"/internal/v1/wallet", "/internal/v1/wallet/history"}', '{"/internal/v1/wallet"}'))),
            ("replace_actor_equality", CURRENT.replace(APPROVED_BLOCK, APPROVED_BLOCK.replace("_actor_raw == _query_uid", "True"))),
            ("remove_numeric_guard", CURRENT.replace(APPROVED_BLOCK, APPROVED_BLOCK.replace("if _TELEGRAM_OWNER_ID_RE.fullmatch(_bare_uid):", "if True:"))),
            ("change_shallow_copy_target", CURRENT.replace(APPROVED_BLOCK, APPROVED_BLOCK.replace('params = {**params, "user_id": _bare_uid}', 'params = {**params, "actor_id": _bare_uid}'))),
            ("duplicate_approved_block", CURRENT.replace(APPROVED_BLOCK, APPROVED_BLOCK + "\n" + APPROVED_BLOCK)),
            ("remove_actor_raw_assign", CURRENT.replace(APPROVED_BLOCK, APPROVED_BLOCK.replace('            _actor_raw = str(actor_id or "").strip()\n', ""))),
            ("remove_bare_uid_assign", CURRENT.replace(APPROVED_BLOCK, APPROVED_BLOCK.replace("                _bare_uid = _actor_raw[9:]\n", ""))),
            ("detach_anchor_comment", CURRENT.replace(APPROVED_BLOCK, APPROVED_BLOCK.replace("        _ = request_id\n", "        _ = request_id\n        # detached\n"))),
        ]
        for label, mutated in mutations:
            with self.subTest(mutation=label):
                self.assertNotEqual(mutated, CURRENT)
                with self.assertRaisesRegex(AssertionError, "Unreviewed bridge wallet read identity source"):
                    native_label_recovery_historical_source(mutated, TARGET)
