from __future__ import annotations

import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import unittest
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from tests.helpers import public_auth_placeholder_historical as helper
from tests.helpers.admin_customer_dialog_visual_historical import admin_customer_dialog_visual_historical_source

BASE_SHA = "e896afbb0a5a90edef75f96564a49f4de42e8eaf"
CSS_FILE = "static/portal/portal-theme.css"
BEFORE_LF_SHA256 = "a15009992d79e7ba83146975a88671fd3e4678af18b3631eaec576a8e9090171"
AFTER_LF_SHA256 = "178c43c9d4c52e23c3ea9767c8f2b34cb874ec4901859d058faf993e84ff27a5"
BEFORE_BYTES = 890815
AFTER_BYTES = 891053
FIXTURE_LF_SHA256 = "5adff7c6daa9e882d849dc7a802bf9a38cff91b4481db486796d62407c681b57"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "public-auth-placeholder-source.json"
FAIL_RE = f"^{helper.PUBLIC_AUTH_PLACEHOLDER_FAILURE_PREFIX}"


def _sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _read_validated_fixture() -> dict:
    raw_text = FIXTURE_PATH.read_bytes().decode("utf-8", errors="strict")
    assert not re.search(r"\r(?!\n)", raw_text)
    lf = raw_text.replace("\r\n", "\n")
    assert _sha256_text(lf) == FIXTURE_LF_SHA256
    parsed = json.loads(lf)
    assert parsed["schema"] == helper.PUBLIC_AUTH_PLACEHOLDER_SCHEMA
    assert parsed["spec_id"] == helper.PUBLIC_AUTH_PLACEHOLDER_SPEC_ID
    assert parsed["base_sha"] == BASE_SHA
    assert parsed["file"] == CSS_FILE
    assert parsed["before_lf_sha256"] == BEFORE_LF_SHA256
    assert parsed["after_lf_sha256"] == AFTER_LF_SHA256
    assert parsed["before_bytes"] == BEFORE_BYTES
    assert parsed["after_bytes"] == AFTER_BYTES
    assert len(parsed["records"]) == 1
    return parsed


class TestPublicAuthPlaceholderHistory(unittest.TestCase):
    def test_raw_current_css_and_git_base_roundtrip_lf_crlf(self) -> None:
        rec = _read_validated_fixture()["records"][0]
        current_bytes = (ROOT / CSS_FILE).read_bytes()
        current_css = current_bytes.decode("utf-8", errors="strict")
        self.assertNotIn("\r", current_css)
        raw_css = admin_customer_dialog_visual_historical_source(current_css, CSS_FILE)
        visual_base_css = subprocess.check_output(
            ["git", "show", f"379e8a6b662048c9d180cdf4f800929bb137501f:{CSS_FILE}"],
            cwd=ROOT,
        ).decode("utf-8", errors="strict").replace("\r\n", "\n")
        self.assertEqual(raw_css, visual_base_css)
        raw_bytes = raw_css.encode("utf-8")
        self.assertNotIn("\r", raw_css)
        self.assertEqual(len(raw_bytes), AFTER_BYTES)
        self.assertEqual(hashlib.sha256(raw_bytes).hexdigest(), AFTER_LF_SHA256)

        git_base = subprocess.check_output(
            ["git", "show", f"{BASE_SHA}:{CSS_FILE}"],
            cwd=ROOT,
        ).decode("utf-8").replace("\r\n", "\n")
        self.assertEqual(len(git_base.encode("utf-8")), BEFORE_BYTES)
        self.assertEqual(_sha256_text(git_base), BEFORE_LF_SHA256)

        self.assertEqual(git_base.count(rec["before"]), 1)
        self.assertEqual(git_base.replace(rec["before"], rec["after"], 1), raw_css)
        self.assertEqual(helper.public_auth_placeholder_historical_source(raw_css, CSS_FILE), git_base)
        self.assertEqual(helper.public_auth_placeholder_historical_source(git_base, CSS_FILE), git_base)

        crlf_in = raw_css.replace("\n", "\r\n")
        crlf_base = git_base.replace("\n", "\r\n")
        self.assertEqual(helper.public_auth_placeholder_historical_source(crlf_in, CSS_FILE), crlf_base)
        self.assertEqual(helper.public_auth_placeholder_historical_source(crlf_base, CSS_FILE), crlf_base)
        self.assertIn("--portal-light-placeholder: #5b7d86;", raw_css)
        self.assertIn("--portal-muted: #456b77;", raw_css)
        self.assertTrue(rec["after"].startswith(rec["before"]))
        inserted_suffix = rec["after"][len(rec["before"]) :]
        self.assertIn(rec["after"], raw_css)
        self.assertNotIn("!important", inserted_suffix)

    def test_type_guards_unowned_cheap_identity_crlf_fixture_mixed_outer_and_2memo(self) -> None:
        rec = _read_validated_fixture()["records"][0]
        orig_read_bytes = Path.read_bytes
        reads = 0

        def counting_read(path_obj: Path) -> bytes:
            nonlocal reads
            if path_obj.resolve() == FIXTURE_PATH.resolve():
                reads += 1
            return orig_read_bytes(path_obj)

        with patch.object(Path, "read_bytes", autospec=True, side_effect=counting_read):
            for bad in (None, 42, b"x", ["x"], {}):
                with self.assertRaises(TypeError):
                    helper.public_auth_placeholder_historical_source(bad, CSS_FILE)  # type: ignore[arg-type]
                with self.assertRaises(TypeError):
                    helper.public_auth_placeholder_historical_source("x", bad)  # type: ignore[arg-type]

            unowned = (
                ("", CSS_FILE),
                (rec["before"], CSS_FILE),
                ('form[data-portal-route="/login"] .portal-input::placeholder { color: var(--portal-muted); }', CSS_FILE),
                ('html:not([data-portal-theme="dark"]) .portal-card { color: var(--portal-muted); }', CSS_FILE),
                (rec["after"], "static/portal/portal-auth.js"),
            )
            for src, rel in unowned:
                self.assertEqual(helper.public_auth_placeholder_historical_source(src, rel), src)
            self.assertEqual(reads, 0)

            mixed_in = f"/* crlf */\r\n{rec['after']}\n/* tail */\r\n"
            mixed_out = f"/* crlf */\r\n{rec['before']}\n/* tail */\r\n"
            self.assertEqual(helper.public_auth_placeholder_historical_source(mixed_in, CSS_FILE), mixed_out)

            s1 = f"/* 1 */\n{rec['after']}\n"
            s2 = f"/* 2 */\n{rec['after']}\n"
            s3 = f"/* 3 */\n{rec['after']}\n"
            before_reads = reads
            self.assertEqual(helper.public_auth_placeholder_historical_source(s1, CSS_FILE), f"/* 1 */\n{rec['before']}\n")
            self.assertEqual(helper.public_auth_placeholder_historical_source(s1, CSS_FILE), f"/* 1 */\n{rec['before']}\n")
            self.assertEqual(reads - before_reads, 2)
            self.assertEqual(helper.public_auth_placeholder_historical_source(s2, CSS_FILE), f"/* 2 */\n{rec['before']}\n")
            self.assertEqual(helper.public_auth_placeholder_historical_source(s3, CSS_FILE), f"/* 3 */\n{rec['before']}\n")
            self.assertEqual(len(helper._result_memo), 2)
            self.assertEqual(list(helper._result_memo.keys()), [s2, s3])

            with self.assertRaisesRegex(ValueError, FAIL_RE):
                helper.public_auth_placeholder_historical_source(
                    f"/* neg */\n{rec['after'].replace('var(--portal-muted)', '#456b77')}",
                    CSS_FILE,
                )
            self.assertEqual(len(helper._result_memo), 2)

        crlf_fixture = orig_read_bytes(FIXTURE_PATH).decode("utf-8").replace("\r\n", "\n").replace("\n", "\r\n").encode("utf-8")
        with patch.object(Path, "read_bytes", autospec=True, return_value=crlf_fixture):
            self.assertEqual(helper.public_auth_placeholder_historical_source(rec["after"], CSS_FILE), rec["before"])

    def test_fail_closed_negatives_and_warm_fixture_tamper(self) -> None:
        rec = _read_validated_fixture()["records"][0]
        rule_only = rec["after"][rec["after"].index("html:not(") :]
        negatives = (
            rule_only,
            rec["after"][:-10],
            rec["after"].replace("var(--portal-muted)", "#456b77"),
            rec["after"].replace("var(--portal-muted)", "var(--portal-accent)"),
            rec["after"].replace('data-portal-theme="dark"', 'data-portal-theme="light"'),
            rec["after"].replace('html:not([data-portal-theme="dark"]) ', ""),
            rec["after"].replace(', [data-portal-route="/password-recovery"]', ""),
            rec["after"].replace('"/password-recovery"', '"/admin/login"'),
            f"{rec['after']}\n{rec['after']}",
            rec["after"].replace("\n", "\r\n", 1),
            rec["after"].replace("\n", "\r", 1),
            f"\r{rec['after']}",
            f"{rec['after']}\r",
        )
        for bad in negatives:
            self.assertNotEqual(bad, rec["after"])
            with self.assertRaisesRegex(ValueError, FAIL_RE):
                helper.public_auth_placeholder_historical_source(bad, CSS_FILE)

        self.assertEqual(helper.public_auth_placeholder_historical_source(rec["after"], CSS_FILE), rec["before"])
        for tampered in (b"{}", b"\xff\xfe", b'{"bad":\r"cr"}'):
            with patch.object(Path, "read_bytes", autospec=True, return_value=tampered):
                with self.assertRaisesRegex(ValueError, FAIL_RE):
                    helper.public_auth_placeholder_historical_source(rec["after"], CSS_FILE)
        with patch.object(Path, "read_bytes", autospec=True, side_effect=OSError("boom")):
            with self.assertRaisesRegex(ValueError, FAIL_RE):
                helper.public_auth_placeholder_historical_source(rec["after"], CSS_FILE)
        self.assertEqual(helper.public_auth_placeholder_historical_source(rec["after"], CSS_FILE), rec["before"])


if __name__ == "__main__":
    unittest.main()
