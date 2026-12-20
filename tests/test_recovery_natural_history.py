from __future__ import annotations

import hashlib
import json
from pathlib import Path
import subprocess
import unittest
from unittest.mock import patch

from tests.helpers.admin_customer_create_dialog_historical import admin_customer_create_dialog_historical_source
from tests.helpers import public_auth_caption_historical as caption_helper
from tests.helpers.voice_studio_default_label_historical import voice_studio_default_label_historical_source
from tests.helpers import recovery_natural_historical as helper
from tests.helpers import step6_closure_historical as step6_helper

ROOT = Path(__file__).resolve().parents[1]
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "recovery-natural-copy-source.json"
I18N_FILE = "static/portal/portal-i18n.js"
PORTAL_FILE = "static/portal/portal.js"


class _StrSub(str):
    pass


def _sha256_hex(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _git_show_lf(rel_path: str) -> str:
    return subprocess.check_output(
        ["git", "show", f"{helper.RECOVERY_NATURAL_BASE_SHA}:{rel_path}"],
        cwd=ROOT,
    ).decode("utf-8").replace("\r\n", "\n")


def _build_postimage_lf(base_lf: str, records: list[dict[str, str]]) -> str:
    out = base_lf
    for rec in records:
        parts = out.split(rec["before"])
        if len(parts) != 2:
            raise AssertionError(f"expected single BASE anchor for {rec['file']}")
        out = parts[0] + rec["after"] + parts[1]
    return out


class TestRecoveryNaturalHistory(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.raw_fixture_bytes = FIXTURE_PATH.read_bytes()
        cls.fixture_lf = cls.raw_fixture_bytes.decode("utf-8").replace("\r\n", "\n")
        cls.fixture = json.loads(cls.fixture_lf)
        cls.git_base_i18n_lf = _git_show_lf(I18N_FILE)
        cls.git_base_portal_lf = _git_show_lf(PORTAL_FILE)
        cls.physical_i18n_raw = caption_helper.public_auth_caption_historical_source(
            (ROOT / I18N_FILE).read_bytes().decode("utf-8"),
            I18N_FILE,
        )
        cls.physical_i18n_lf = cls.physical_i18n_raw.replace("\r\n", "\n")
        cls.physical_portal_raw = caption_helper.public_auth_caption_historical_source(
            voice_studio_default_label_historical_source(
                admin_customer_create_dialog_historical_source(
                    (ROOT / PORTAL_FILE).read_bytes().decode("utf-8"),
                    PORTAL_FILE,
                ),
                PORTAL_FILE,
            ),
            PORTAL_FILE,
        )
        cls.physical_portal_lf = cls.physical_portal_raw.replace("\r\n", "\n")

    def test_raw_physical_hashes_and_exact_13_record_delta_from_git_base(self) -> None:
        self.assertEqual(_sha256_hex(self.fixture_lf), helper.RECOVERY_NATURAL_FIXTURE_LF_SHA256)
        i18n_pin, portal_pin = helper.RECOVERY_NATURAL_FILES
        self.assertEqual(_sha256_hex(self.git_base_i18n_lf), i18n_pin["before_lf_sha256"])
        self.assertEqual(_sha256_hex(self.git_base_portal_lf), portal_pin["before_lf_sha256"])
        self.assertEqual(_sha256_hex(self.physical_i18n_lf), i18n_pin["after_lf_sha256"])
        self.assertEqual(_sha256_hex(self.physical_portal_lf), portal_pin["after_lf_sha256"])
        self.assertEqual(self.physical_i18n_lf, _build_postimage_lf(self.git_base_i18n_lf, self.fixture["records"][:9]))
        self.assertEqual(self.physical_portal_lf, _build_postimage_lf(self.git_base_portal_lf, self.fixture["records"][9:]))
        self.assertEqual(helper.recovery_natural_historical_source(self.physical_i18n_lf, I18N_FILE), self.git_base_i18n_lf)
        self.assertEqual(helper.recovery_natural_historical_source(self.physical_portal_lf, PORTAL_FILE), self.git_base_portal_lf)
        raw_i18n_exp = self.git_base_i18n_lf.replace("\n", "\r\n") if "\r\n" in self.physical_i18n_raw else self.git_base_i18n_lf
        raw_portal_exp = self.git_base_portal_lf.replace("\n", "\r\n") if "\r\n" in self.physical_portal_raw else self.git_base_portal_lf
        self.assertEqual(helper.recovery_natural_historical_source(self.physical_i18n_raw, I18N_FILE), raw_i18n_exp)
        self.assertEqual(helper.recovery_natural_historical_source(self.physical_portal_raw, PORTAL_FILE), raw_portal_exp)

    def test_finite_positive_roundtrip_idempotence_outside_bytes_and_types(self) -> None:
        post_i18n = _build_postimage_lf(self.git_base_i18n_lf, self.fixture["records"][:9])
        post_portal = _build_postimage_lf(self.git_base_portal_lf, self.fixture["records"][9:])
        self.assertEqual(_sha256_hex(post_i18n), helper.RECOVERY_NATURAL_FILES[0]["after_lf_sha256"])
        self.assertEqual(_sha256_hex(post_portal), helper.RECOVERY_NATURAL_FILES[1]["after_lf_sha256"])

        self.assertEqual(helper.recovery_natural_historical_source(post_i18n, I18N_FILE), self.git_base_i18n_lf)
        self.assertEqual(helper.recovery_natural_historical_source(post_portal, PORTAL_FILE), self.git_base_portal_lf)
        self.assertEqual(helper.recovery_natural_historical_source(post_i18n.replace("\n", "\r\n"), I18N_FILE), self.git_base_i18n_lf.replace("\n", "\r\n"))
        self.assertEqual(helper.recovery_natural_historical_source(post_portal.replace("\n", "\r\n"), PORTAL_FILE), self.git_base_portal_lf.replace("\n", "\r\n"))
        self.assertEqual(helper.recovery_natural_historical_source(self.git_base_i18n_lf, I18N_FILE), self.git_base_i18n_lf)
        self.assertEqual(helper.recovery_natural_historical_source(self.git_base_portal_lf, PORTAL_FILE), self.git_base_portal_lf)
        inv_i18n = helper.recovery_natural_historical_source(post_i18n, I18N_FILE)
        self.assertEqual(helper.recovery_natural_historical_source(inv_i18n, I18N_FILE), self.git_base_i18n_lf)
        self.assertEqual(
            step6_helper.apply_step6_closure_historical(post_portal, PORTAL_FILE),
            step6_helper.apply_step6_closure_historical(self.git_base_portal_lf, PORTAL_FILE),
        )

        f_prefix, f_suffix = "/* foreign crlf */\r\n/* foreign lf */\n", "\n/* tail crlf */\r\n"
        wrapped_i18n = f_prefix + post_i18n.replace('"landing.hero.title": "Biến ý tưởng thành quy trình nội dung rõ ràng.",', '"landing.hero.title": "PRIOR-STAGE",', 1) + f_suffix
        exp_i18n = f_prefix + self.git_base_i18n_lf.replace('"landing.hero.title": "Biến ý tưởng thành quy trình nội dung rõ ràng.",', '"landing.hero.title": "PRIOR-STAGE",', 1) + f_suffix
        self.assertEqual(helper.recovery_natural_historical_source(wrapped_i18n, I18N_FILE), exp_i18n)
        self.assertEqual(helper.recovery_natural_historical_source(f_prefix + post_portal.replace("\n", "\r\n") + f_suffix, PORTAL_FILE), f_prefix + self.git_base_portal_lf.replace("\n", "\r\n") + f_suffix)

        for foreign in ("static/portal/integration.js", "static/portal/portal-theme.css", "static/portal/portal-auth.js"):
            self.assertEqual(helper.recovery_natural_historical_source(post_i18n, foreign), post_i18n)
        self.assertEqual(helper.recovery_natural_historical_source("", I18N_FILE), "")
        self.assertEqual(helper.recovery_natural_historical_source('  "other.field": "Địa chỉ thư điện tử",\n', I18N_FILE), '  "other.field": "Địa chỉ thư điện tử",\n')
        self.assertEqual(helper.recovery_natural_historical_source('  label: "Địa chỉ thư điện tử", labelKey: "other.email",\n', PORTAL_FILE), '  label: "Địa chỉ thư điện tử", labelKey: "other.email",\n')

        with patch.object(Path, "read_bytes", side_effect=AssertionError("must not read fixture for unowned input")):
            self.assertEqual(helper.recovery_natural_historical_source(self.git_base_i18n_lf, I18N_FILE), self.git_base_i18n_lf)
            self.assertEqual(helper.recovery_natural_historical_source(self.git_base_portal_lf, PORTAL_FILE), self.git_base_portal_lf)
            self.assertEqual(helper.recovery_natural_historical_source(post_i18n, "static/portal/portal-auth.js"), post_i18n)

        for bad in (None, 42, True, b"x", ["x"], {}, _StrSub("x")):
            with self.assertRaisesRegex(TypeError, f"^{helper.RECOVERY_NATURAL_FAILURE_PREFIX}"):
                helper.recovery_natural_historical_source(bad, I18N_FILE)  # type: ignore[arg-type]
            with self.assertRaisesRegex(TypeError, f"^{helper.RECOVERY_NATURAL_FAILURE_PREFIX}"):
                helper.recovery_natural_historical_source("x", bad)  # type: ignore[arg-type]
            with self.assertRaises(TypeError):
                step6_helper.apply_step6_closure_historical(bad, PORTAL_FILE)  # type: ignore[arg-type]

    def _check_per_record(self, base_lf: str, post_lf: str, recs: list[dict[str, str]], file: str, fail_re: str) -> None:
        def mutate(text: str) -> str:
            return text.replace("\n ", "\n  ", 1) if "\n " in text else text.replace('name: "email"', 'name:  "email"', 1)

        for idx, rec in enumerate(recs):
            nxt = recs[(idx + 1) % len(recs)]
            vectors = (
                _build_postimage_lf(base_lf, [rec]),
                _build_postimage_lf(base_lf, [other for j, other in enumerate(recs) if j != idx]),
                post_lf.replace(rec["after"], mutate(rec["after"]), 1),
                post_lf.replace(rec["after"], f"{rec['after']}\n{rec['after']}", 1),
                post_lf.replace(rec["after"], "__REC_SWAP__", 1).replace(nxt["after"], rec["after"], 1).replace("__REC_SWAP__", nxt["after"], 1),
            )
            for vec in vectors:
                self.assertNotEqual(vec, post_lf, f"negative mutation for {file}#{idx} must differ")
                with self.assertRaisesRegex(ValueError, fail_re):
                    helper.recovery_natural_historical_source(vec, file)

    def test_fail_closed_negatives_and_tampered_fixture(self) -> None:
        post_i18n = _build_postimage_lf(self.git_base_i18n_lf, self.fixture["records"][:9])
        post_portal = _build_postimage_lf(self.git_base_portal_lf, self.fixture["records"][9:])
        i0, p0, p1 = self.fixture["records"][0], self.fixture["records"][9], self.fixture["records"][10]
        fail_re = f"^{helper.RECOVERY_NATURAL_FAILURE_PREFIX}"

        self._check_per_record(self.git_base_i18n_lf, post_i18n, self.fixture["records"][:9], I18N_FILE, fail_re)
        self._check_per_record(self.git_base_portal_lf, post_portal, self.fixture["records"][9:], PORTAL_FILE, fail_re)

        for fn, post, extras in (
            (I18N_FILE, post_i18n, (
                post_i18n.replace("Mở Telegram @toanaasbot để đăng nhập", "Mở Telegram khác", 1),
                f'{post_i18n}\n// "access.recoveryTelegramTitle": "dup"\n',
                f'{self.git_base_i18n_lf}\n// "access.recoveryTelegramTitle": "dup"\n',
                post_i18n.replace(i0["after"], i0["after"].replace("\n", "\r\n"), 1),
                post_i18n.replace(i0["after"], i0["after"].replace("\n", "\r"), 1),
                post_i18n.replace(f"{i0['after']}\n", f"{i0['after']}\r", 1),
            )),
            (PORTAL_FILE, post_portal, (
                self.git_base_portal_lf.replace(p0["before"], p0["before"].replace("Email tài khoản", "Địa chỉ thư điện tử"), 1),
                self.git_base_portal_lf.replace(p0["before"], p0["before"].replace("Hệ thống sẽ gửi hướng dẫn khôi phục mật khẩu về email của bạn.", "Sau khi gửi yêu cầu, hãy kiểm tra hộp thư đến và mục thư rác."), 1),
                post_portal.replace(p1["after"], p1["after"].replace("\n", "\r\n"), 1),
                post_portal.replace(p1["after"], p1["after"].replace("\n", "\r"), 1),
                post_portal.replace(p0["after"], f"\r{p0['after']}", 1),
                post_portal.replace(p0["after"], f"{p0['after']}\r\r", 1),
            )),
        ):
            for bad in extras:
                self.assertNotEqual(bad, post)
                with self.assertRaisesRegex(ValueError, fail_re):
                    helper.recovery_natural_historical_source(bad, fn)

        orig = (helper._cached_raw_bytes, helper._cached_compiled, list(helper._recent_successes))
        try:
            self.assertEqual(helper.recovery_natural_historical_source(post_i18n, I18N_FILE), self.git_base_i18n_lf)
            self.assertEqual(helper.recovery_natural_historical_source(post_portal, PORTAL_FILE), self.git_base_portal_lf)
            self.assertEqual(helper.recovery_natural_historical_source(post_i18n.replace("\n", "\r\n"), I18N_FILE), self.git_base_i18n_lf.replace("\n", "\r\n"))
            self.assertEqual(len(helper._recent_successes), 2)
            with self.assertRaisesRegex(ValueError, fail_re):
                helper.recovery_natural_historical_source(post_i18n.replace(i0["after"], i0["after"].replace("\n ", "\n  ", 1), 1), I18N_FILE)
            self.assertEqual(len(helper._recent_successes), 2)
            self.assertEqual(helper.recovery_natural_historical_source(post_portal, PORTAL_FILE), self.git_base_portal_lf)
            with patch.object(Path, "read_bytes", side_effect=OSError("missing")):
                with self.assertRaisesRegex(ValueError, fail_re):
                    helper.recovery_natural_historical_source(post_portal, PORTAL_FILE)
            for payload in (b"{}", self.fixture_lf.replace('"before"', '"before"\r', 1).encode("utf-8"), self.fixture_lf.replace("Email address", "Email address!", 1).encode("utf-8")):
                with patch.object(Path, "read_bytes", return_value=payload):
                    with self.assertRaisesRegex(ValueError, fail_re):
                        helper.recovery_natural_historical_source(post_portal, PORTAL_FILE)
        finally:
            helper._cached_raw_bytes, helper._cached_compiled = orig[0], orig[1]
            helper._recent_successes[:] = orig[2]

        with self.assertRaisesRegex(ValueError, fail_re):
            helper.validate_recovery_natural_fixture({**self.fixture, "schema": "bad.v1"})
        with self.assertRaisesRegex(ValueError, fail_re):
            helper.validate_recovery_natural_fixture({**self.fixture, "records": self.fixture["records"][:12]})
        with self.assertRaisesRegex(ValueError, fail_re):
            helper.validate_recovery_natural_fixture({**self.fixture, "records": [{**r, "before": r["after"]} if i == 0 else r for i, r in enumerate(self.fixture["records"])]})
        with self.assertRaisesRegex(ValueError, fail_re):
            helper.validate_recovery_natural_fixture({**self.fixture, "records": [dict(self.fixture["records"][0]) if i == 1 else r for i, r in enumerate(self.fixture["records"])]})


if __name__ == "__main__":
    unittest.main()
