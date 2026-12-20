from __future__ import annotations

import hashlib
from pathlib import Path
import subprocess
import unittest
from unittest.mock import patch

from tests.helpers.admin_customer_create_dialog_historical import (
    admin_customer_create_dialog_historical_source,
)
from tests.helpers.admin_customer_dialog_visual_historical import (
    admin_customer_dialog_visual_historical_source,
)
from tests.helpers.public_auth_caption_historical import (
    public_auth_caption_historical_source,
)
from tests.helpers.recovery_natural_historical import (
    recovery_natural_historical_source,
)
from tests.helpers.voice_studio_default_label_historical import (
    voice_studio_default_label_historical_source,
)

ROOT = Path(__file__).resolve().parents[1]
BASE_SHA = "94a52616168455a9463e8b9815f9855c761eef16"
I18N_FILE = "static/portal/portal-i18n.js"
PORTAL_FILE = "static/portal/portal.js"
PORTAL_AUTH_FILE = "static/portal/portal-auth.js"
EDITS = (
    (I18N_FILE, '"access.brand.subtitle": "Không gian AI",', '"access.brand.subtitle": "Không gian làm việc",'),
    (I18N_FILE, '"access.brand.subtitle": "AI workspace",', '"access.brand.subtitle": "Workspace",'),
    (I18N_FILE, '"access.brand.subtitle": "AI 工作空间",', '"access.brand.subtitle": "工作空间",'),
    (PORTAL_FILE, 'safeText(accessText("brand.subtitle", "Không gian AI"))', 'safeText(accessText("brand.subtitle", "Không gian làm việc"))'),
)
PINS = {
    I18N_FILE: {
        "before_lf_sha256": "9ae7b436d42a05d4514e7f0d0df474d7da15e6f7b6706fb0560c4676ccc60e96",
        "after_lf_sha256": "ea226b5e794c0970542ed24b66e8749396d72c0a64a4dcc48c46db12dcd0b79f",
        "before_bytes": 2891379,
        "after_bytes": 2891382,
        "records": 3,
    },
    PORTAL_FILE: {
        "before_lf_sha256": "3b0fb181867bf42ec87daac154fc3683bed6b08143fd0f0a2cefc91b1ba6cc2b",
        "after_lf_sha256": "fd7c3cb0e2c316d7a72db066027a1c0a8552bd70efd8aa07e42decd2c2febfd3",
        "before_bytes": 4620844,
        "after_bytes": 4620853,
        "records": 1,
    },
}
AUTH_PIN = {
    "sha256": "4691616acfc75da4d416f01f780882203090bee9482069cb1108cd27e38069e1",
    "bytes": 54730,
}


class _StrSub(str):
    pass


def _sha256_hex(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _byte_len(text: str) -> int:
    return len(text.encode("utf-8"))


def _git_out(args: list[str]) -> str:
    return subprocess.check_output(["git", *args], cwd=ROOT).decode("utf-8").replace("\r\n", "\n")


def _git_show_lf(rel_path: str) -> str:
    return _git_out(["show", f"{BASE_SHA}:{rel_path}"])


def _read_physical_lf(rel_path: str) -> str:
    return voice_studio_default_label_historical_source(
        admin_customer_create_dialog_historical_source(
            (ROOT / rel_path).read_bytes().decode("utf-8"),
            rel_path,
        ),
        rel_path,
    ).replace("\r\n", "\n")


NON_APP_RELEASE_DOCS = frozenset({
    "TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md",
    "TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md",
    "KIEM-THU/DANH-SACH-CASE.md",
    "reports/migration/preflight.json",
    "reports/migration/p0-05d-tester-workspace.json",
    "reports/migration/web_inventory.json",
    "PROGRESS.md",
})


def _is_non_app_path(rel_path: str) -> bool:
    return rel_path.startswith("tests/") or rel_path.startswith("docs/") or rel_path == "MAP.md" or rel_path in NON_APP_RELEASE_DOCS


def _apply_expected_edits(base_lf: str, edits: tuple[tuple[str, str, str], ...]) -> str:
    out = base_lf
    for rel_path, old, new in edits:
        parts = out.split(old)
        if len(parts) != 2:
            raise AssertionError(f"expected unique BASE anchor in {rel_path}: {old}")
        out = parts[0] + new + parts[1]
    return out


def _swap_once(source: str, a: str, b: str) -> str:
    token = "__CAPTION_SWAP_TOKEN__"
    if token in source:
        raise AssertionError("unexpected swap token collision")
    return source.replace(a, token, 1).replace(b, a, 1).replace(token, b, 1)


class TestPublicAuthCaptionConsistency(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.base_i18n_lf = _git_show_lf(I18N_FILE)
        cls.base_portal_lf = _git_show_lf(PORTAL_FILE)
        cls.base_auth_lf = _git_show_lf(PORTAL_AUTH_FILE)
        cls.phys_i18n_lf = _read_physical_lf(I18N_FILE)
        cls.phys_portal_lf = _read_physical_lf(PORTAL_FILE)
        cls.phys_auth_lf = _read_physical_lf(PORTAL_AUTH_FILE)

    def test_raw_physical_sources_match_independent_four_record_oracle_and_pins(self) -> None:
        i18n_edits, portal_edits = EDITS[:3], EDITS[3:]
        self.assertEqual(len(i18n_edits), PINS[I18N_FILE]["records"])
        self.assertEqual(len(portal_edits), PINS[PORTAL_FILE]["records"])

        expected_i18n_lf = _apply_expected_edits(self.base_i18n_lf, i18n_edits)
        expected_portal_lf = _apply_expected_edits(self.base_portal_lf, portal_edits)
        for rel, base_lf, exp_lf, phys_lf in (
            (I18N_FILE, self.base_i18n_lf, expected_i18n_lf, self.phys_i18n_lf),
            (PORTAL_FILE, self.base_portal_lf, expected_portal_lf, self.phys_portal_lf),
        ):
            pin = PINS[rel]
            self.assertEqual(_sha256_hex(base_lf), pin["before_lf_sha256"])
            self.assertEqual(_byte_len(base_lf), pin["before_bytes"])
            self.assertEqual(_sha256_hex(exp_lf), pin["after_lf_sha256"])
            self.assertEqual(_byte_len(exp_lf), pin["after_bytes"])
            self.assertEqual(phys_lf, exp_lf)
            self.assertEqual(_sha256_hex(phys_lf), pin["after_lf_sha256"])

        self.assertEqual(_sha256_hex(self.base_auth_lf), AUTH_PIN["sha256"])
        self.assertEqual(_sha256_hex(self.phys_auth_lf), AUTH_PIN["sha256"])
        self.assertEqual(_byte_len(self.phys_auth_lf), AUTH_PIN["bytes"])
        self.assertEqual(self.phys_auth_lf, self.base_auth_lf)

        visual_css_file = "static/portal/portal-theme.css"
        visual_base_sha = "379e8a6b662048c9d180cdf4f800929bb137501f"
        changed = [line.strip() for line in _git_out(["diff", "--name-only", BASE_SHA]).splitlines() if line.strip()]
        app_changed = sorted(p for p in changed if not _is_non_app_path(p))
        if visual_css_file in app_changed:
            phys_css_raw = (ROOT / visual_css_file).read_bytes().decode("utf-8", errors="strict")
            visual_base_css = subprocess.check_output(
                ["git", "show", f"{visual_base_sha}:{visual_css_file}"],
                cwd=ROOT,
            ).decode("utf-8", errors="strict").replace("\r\n", "\n")
            inverted_css = admin_customer_dialog_visual_historical_source(phys_css_raw, visual_css_file).replace("\r\n", "\n")
            self.assertEqual(inverted_css, visual_base_css)
            if phys_css_raw.replace("\r\n", "\n") != visual_base_css:
                app_changed = [p for p in app_changed if p != visual_css_file]
        self.assertEqual(app_changed, sorted([I18N_FILE, PORTAL_FILE]))
        untracked_app = [
            line.strip()
            for line in _git_out(["ls-files", "--others", "--exclude-standard"]).splitlines()
            if line.strip() and not _is_non_app_path(line.strip())
        ]
        self.assertEqual(untracked_app, [])

        for _rel, old, new in i18n_edits:
            self.assertEqual(self.phys_i18n_lf.count(new), 1)
            self.assertEqual(self.phys_i18n_lf.count(old), 0)
        for admin_line in (
            '"access.admin.brandSubtitle": "Trung tâm quản trị",',
            '"access.admin.brandSubtitle": "Administration center",',
            '"access.admin.brandSubtitle": "管理中心",',
        ):
            self.assertEqual(self.phys_i18n_lf.count(admin_line), 1)
            self.assertEqual(self.base_i18n_lf.count(admin_line), 1)
        self.assertEqual(self.phys_portal_lf.count(portal_edits[0][2]), 1)
        self.assertEqual(self.phys_portal_lf.count(portal_edits[0][1]), 0)
        self.assertEqual(self.phys_portal_lf.count('safeText(accessText("admin.brandSubtitle", "Trung tâm quản trị"))'), 1)

    def test_caption_adapter_positives_roundtrip_foreign_bytes_types_and_zero_io(self) -> None:
        post_i18n = _apply_expected_edits(self.base_i18n_lf, EDITS[:3])
        post_portal = _apply_expected_edits(self.base_portal_lf, EDITS[3:])
        with (
            patch.object(Path, "read_bytes", side_effect=AssertionError("must not read files")),
            patch.object(hashlib, "sha256", side_effect=AssertionError("must not hash")),
        ):
            self.assertEqual(public_auth_caption_historical_source(post_i18n, I18N_FILE), self.base_i18n_lf)
            self.assertEqual(public_auth_caption_historical_source(post_portal, PORTAL_FILE), self.base_portal_lf)
            self.assertEqual(public_auth_caption_historical_source(post_i18n.replace("\n", "\r\n"), I18N_FILE), self.base_i18n_lf.replace("\n", "\r\n"))
            self.assertEqual(public_auth_caption_historical_source(post_portal.replace("\n", "\r\n"), PORTAL_FILE), self.base_portal_lf.replace("\n", "\r\n"))
            self.assertEqual(public_auth_caption_historical_source(self.base_i18n_lf, I18N_FILE), self.base_i18n_lf)
            self.assertEqual(public_auth_caption_historical_source(self.base_portal_lf, PORTAL_FILE), self.base_portal_lf)
            self.assertEqual(public_auth_caption_historical_source(public_auth_caption_historical_source(post_i18n, I18N_FILE), I18N_FILE), self.base_i18n_lf)
            self.assertEqual(public_auth_caption_historical_source(public_auth_caption_historical_source(post_portal, PORTAL_FILE), PORTAL_FILE), self.base_portal_lf)

            f_prefix, f_suffix = "/* foreign crlf */\r\n/* foreign lf */\n", "\n/* foreign tail crlf */\r\n"
            outside_old = '"landing.hero.title": "Biến ý tưởng thành quy trình nội dung rõ ràng.",'
            outside_new = '"landing.hero.title": "FOREIGN-STAGE",'
            self.assertEqual(public_auth_caption_historical_source(f_prefix + post_i18n.replace(outside_old, outside_new, 1) + f_suffix, I18N_FILE), f_prefix + self.base_i18n_lf.replace(outside_old, outside_new, 1) + f_suffix)
            self.assertEqual(public_auth_caption_historical_source(f_prefix + post_i18n.replace("\n", "\r\n") + f_suffix, I18N_FILE), f_prefix + self.base_i18n_lf.replace("\n", "\r\n") + f_suffix)
            self.assertEqual(public_auth_caption_historical_source(f_prefix + post_portal.replace("\n", "\r\n") + f_suffix, PORTAL_FILE), f_prefix + self.base_portal_lf.replace("\n", "\r\n") + f_suffix)
            self.assertEqual(public_auth_caption_historical_source("\n".join(e[2] for e in EDITS[:3]), I18N_FILE), "\n".join(e[1] for e in EDITS[:3]))

            for foreign in (PORTAL_AUTH_FILE, "static/portal/integration.js", "static/portal/portal-theme.css"):
                self.assertEqual(public_auth_caption_historical_source(post_i18n, foreign), post_i18n)
                self.assertEqual(public_auth_caption_historical_source(post_portal, foreign), post_portal)
            self.assertEqual(public_auth_caption_historical_source("", I18N_FILE), "")
            self.assertEqual(public_auth_caption_historical_source("", PORTAL_FILE), "")
            for prose in ('  "other.key": "Không gian làm việc",\n', '  "access.context.kicker": "Không gian làm việc",\n', '  "other.en": "Workspace",\n', '  "other.zh": "工作空间",\n'):
                self.assertEqual(public_auth_caption_historical_source(prose, I18N_FILE), prose)
            other_portal = 'safeText(accessText("other.subtitle", "Không gian làm việc"))'
            self.assertEqual(public_auth_caption_historical_source(other_portal, PORTAL_FILE), other_portal)

        for bad in (None, 42, True, b"x", ["x"], {}, _StrSub("x")):
            with self.assertRaisesRegex(TypeError, "^FAIL:"):
                public_auth_caption_historical_source(bad, I18N_FILE)  # type: ignore[arg-type]
            with self.assertRaisesRegex(TypeError, "^FAIL:"):
                public_auth_caption_historical_source("x", bad)  # type: ignore[arg-type]

    def test_caption_adapter_negatives_and_recovery_seam(self) -> None:
        e0, e1, e2, p0 = EDITS
        post_i18n = _apply_expected_edits(self.base_i18n_lf, (e0, e1, e2))
        post_portal = _apply_expected_edits(self.base_portal_lf, (p0,))

        for subset in ((e0,), (e1,), (e2,), (e0, e1), (e0, e2), (e1, e2)):
            partial = _apply_expected_edits(self.base_i18n_lf, subset)
            self.assertNotEqual(partial, post_i18n)
            with self.assertRaisesRegex(ValueError, "^FAIL:"):
                public_auth_caption_historical_source(partial, I18N_FILE)

        i18n_negatives = (
            post_i18n.replace(f"{e0[2]}\n", "", 1),
            post_i18n.replace(e0[2], '"access.brand.subtitle": "Không gian khác",', 1),
            post_i18n.replace(e1[2], '"access.brand.subtitle": "AI Workspace",', 1),
            post_i18n.replace(e2[2], '"access.brand.subtitle": "我的工作空间",', 1),
            post_i18n.replace(e0[2], '"access.brand.subtitle": "Không gian làm việc"', 1),
            post_i18n.replace(e1[2], '"access.brand.subtitle":  "Workspace",', 1),
            post_i18n.replace(e2[2], f"{e2[2]} // edited", 1),
            post_i18n.replace(e0[2], f"// {e0[2]}", 1),
            f"{e0[2]}\n",
            '"access.brand.subtitle": "Không gian mới",\n',
            post_i18n.replace(e0[2], f"{e0[2]}\n{e0[2]}", 1),
            f"{post_i18n}\n// {e0[2]}\n",
            f"{self.base_i18n_lf}\n// {e0[2]}\n",
            f"{self.base_i18n_lf}\n// {e0[1]}\n",
            _swap_once(post_i18n, e0[2], e1[2]),
            _swap_once(post_i18n, e1[2], e2[2]),
            _swap_once(self.base_i18n_lf, e0[1], e1[1]),
            post_i18n.replace(f"{e0[2]}\n", f"{e0[2]}\r\n", 1),
            post_i18n.replace(f"{e0[2]}\n", f"{e0[2]}\r", 1),
            post_i18n.replace(e0[2], f"\r{e0[2]}", 1),
            post_i18n.replace(f"      {e0[2]}", f"\r      {e0[2]}", 1),
            post_i18n.replace(f"{e0[2]}\n", f"{e0[2]}\r\r\n", 1),
        )
        for vec in i18n_negatives:
            self.assertNotEqual(vec, post_i18n)
            with self.assertRaisesRegex(ValueError, "^FAIL:"):
                public_auth_caption_historical_source(vec, I18N_FILE)

        portal_negatives = (
            post_portal.replace(p0[2], 'safeText(accessText("brand.subtitle", "Không gian khác"))', 1),
            post_portal.replace(p0[2], 'safeText(accessText("brand.subtitle",  "Không gian làm việc"))', 1),
            post_portal.replace(p0[2], 'otherFn(accessText("brand.subtitle", "Không gian làm việc"))', 1),
            post_portal.replace(p0[2], 'accessText("brand.subtitle", "Không gian làm việc")', 1),
            post_portal.replace(p0[2], f"{p0[2]}{p0[2]}", 1),
            self.base_portal_lf.replace(p0[1], f"{p0[1]}{p0[1]}", 1),
            f"{post_portal}\n{p0[1]}\n",
            post_portal.replace(p0[2], f"\r{p0[2]}", 1),
            post_portal.replace(p0[2], f"{p0[2]}\r", 1),
            post_portal.replace(p0[2] + "}</small>", p0[2] + "}</small>\r\r\n", 1),
        )
        for vec in portal_negatives:
            self.assertNotEqual(vec, post_portal)
            with self.assertRaisesRegex(ValueError, "^FAIL:"):
                public_auth_caption_historical_source(vec, PORTAL_FILE)

        with self.assertRaisesRegex(ValueError, "^FAIL:"):
            recovery_natural_historical_source(f"{e0[2]}\n", I18N_FILE)
        with self.assertRaisesRegex(ValueError, "^FAIL:"):
            recovery_natural_historical_source('safeText(accessText("brand.subtitle", "Không gian khác"))', PORTAL_FILE)


if __name__ == "__main__":
    unittest.main()
