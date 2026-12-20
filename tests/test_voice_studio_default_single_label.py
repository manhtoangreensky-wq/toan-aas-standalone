from __future__ import annotations

import hashlib
from pathlib import Path
import re
import subprocess
import unittest
from unittest.mock import patch

from tests.helpers.admin_customer_create_dialog_historical import (
    admin_customer_create_dialog_historical_source,
)
from tests.helpers.admin_customer_dialog_visual_historical import (
    admin_customer_dialog_visual_historical_source,
)
from tests.helpers.recovery_natural_historical import recovery_natural_historical_source
from tests.helpers.voice_studio_default_label_historical import (
    voice_studio_default_label_historical_source,
)

ROOT = Path(__file__).resolve().parents[1]
BASE_SHA = "382155fba311069f344975661cc7b73627f70578"
PORTAL_FILE = "static/portal/portal.js"
I18N_FILE = "static/portal/portal-i18n.js"
PORTAL_PIN = {
    "before_lf_sha256": "fd7c3cb0e2c316d7a72db066027a1c0a8552bd70efd8aa07e42decd2c2febfd3",
    "published_lf_sha256": "2707b89eed9756eaa62a80fff8f796b3ba5a5fcdce66605088500c749ff964da",
    "after_lf_sha256": "01a31bec47cd6c5019efe81c0de715e8690eeccdac7eabf26060c92fe86157b9",
    "before_bytes": 4620853,
    "published_bytes": 4621030,
    "after_bytes": 4621142,
    "records": 3,
}
I18N_PIN_SHA256 = "ea226b5e794c0970542ed24b66e8749396d72c0a64a4dcc48c46db12dcd0b79f"
EDITS = (
    (
        PORTAL_FILE,
        '        const checkboxLabel = field.checkboxLabelKey\n'
        '          ? uiText(field.checkboxLabelKey, field.checkboxLabel || "Tôi xác nhận")\n'
        '          : (field.checkboxLabel || "Tôi xác nhận");',
        '        const checkboxLabel = field.singleCheckboxLabel === true && !hasRequiredIndicator\n'
        '          ? fieldLabel\n'
        '          : field.checkboxLabelKey\n'
        '            ? uiText(field.checkboxLabelKey, field.checkboxLabel || "Tôi xác nhận")\n'
        '            : (field.checkboxLabel || "Tôi xác nhận");',
    ),
    (
        PORTAL_FILE,
        '      return `<div class="portal-field${wide ? " portal-field--wide" : ""}"${wrapperData}>'
        '<label for="${id}">${safeText(fieldLabel)}${requiredMark}</label>'
        '${control}${help}${staged}${referencePicker}</div>`;',
        '      return `<div class="portal-field${wide ? " portal-field--wide" : ""}"${wrapperData}>'
        '${field.type === "checkbox" && field.singleCheckboxLabel === true && !hasRequiredIndicator '
        '&& field.control !== "textarea" && field.control !== "select" ? "" : '
        '`<label for="${id}">${safeText(fieldLabel)}${requiredMark}</label>`}'
        '${control}${help}${staged}${referencePicker}</div>`;',
    ),
    (
        PORTAL_FILE,
        '      { name: "is_default", label: voiceStudioText("field.isDefault.label", "Ưu tiên hồ sơ này"), '
        'type: "checkbox", checkboxLabelKey: "customerVoiceStudio.field.isDefault.confirm", '
        'help: voiceStudioText("field.isDefault.help", "") },',
        '      { name: "is_default", label: voiceStudioText("field.isDefault.label", "Ưu tiên hồ sơ này"), '
        'type: "checkbox", singleCheckboxLabel: true, checkboxLabelKey: "customerVoiceStudio.field.isDefault.confirm", '
        'help: voiceStudioText("field.isDefault.help", "") },',
    ),
)
PUBLISHED_POSTIMAGES = (
    '        const checkboxLabel = field.singleCheckboxLabel === true\n'
    '          ? fieldLabel\n'
    '          : field.checkboxLabelKey\n'
    '            ? uiText(field.checkboxLabelKey, field.checkboxLabel || "Tôi xác nhận")\n'
    '            : (field.checkboxLabel || "Tôi xác nhận");',
    '      return `<div class="portal-field${wide ? " portal-field--wide" : ""}"${wrapperData}>${field.type === "checkbox" && field.singleCheckboxLabel === true ? "" : `<label for="${id}">${safeText(fieldLabel)}${requiredMark}</label>`}${control}${help}${staged}${referencePicker}</div>`;',
    '      { name: "is_default", label: voiceStudioText("field.isDefault.label", "Ưu tiên hồ sơ này"), type: "checkbox", singleCheckboxLabel: true, checkboxLabelKey: "customerVoiceStudio.field.isDefault.confirm", help: voiceStudioText("field.isDefault.help", "") },',
)
NON_APP_RELEASE_DOCS = frozenset({
    "TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md",
    "TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md",
    "KIEM-THU/DANH-SACH-CASE.md",
    "reports/migration/preflight.json",
    "reports/migration/p0-05d-tester-workspace.json",
    "reports/migration/web_inventory.json",
    "PROGRESS.md",
})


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


def _read_raw_lf(rel_path: str) -> str:
    return (ROOT / rel_path).read_bytes().decode("utf-8").replace("\r\n", "\n")


def _is_non_app_path(rel_path: str) -> bool:
    return rel_path.startswith("tests/") or rel_path.startswith("docs/") or rel_path == "MAP.md" or rel_path in NON_APP_RELEASE_DOCS


def _replace_once(source: str, old: str, new: str) -> str:
    parts = source.split(old)
    if len(parts) != 2:
        raise AssertionError(f"expected unique anchor: {old[:60]}")
    return parts[0] + new + parts[1]


def _apply_expected_edits(base_lf: str, edits: tuple[tuple[str, str, str], ...]) -> str:
    out = base_lf
    for _rel, old, new in edits:
        out = _replace_once(out, old, new)
    return out


def _swap_once(source: str, a: str, b: str) -> str:
    token = "__C02_DEFAULT_LABEL_SWAP_TOKEN__"
    if token in source:
        raise AssertionError("unexpected swap token collision")
    return _replace_once(_replace_once(_replace_once(source, a, token), b, a), token, b)


class TestVoiceStudioDefaultSingleLabel(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.base_portal_lf = _git_show_lf(PORTAL_FILE)
        if len(EDITS) != PORTAL_PIN["records"] or len(PUBLISHED_POSTIMAGES) != PORTAL_PIN["records"]:
            raise AssertionError("expected exactly 3 published postimage records")
        published_edits = tuple((rel, old, post) for (rel, old, _new), post in zip(EDITS, PUBLISHED_POSTIMAGES))
        cls.published_portal_lf = _apply_expected_edits(cls.base_portal_lf, published_edits)
        cls.phys_portal_lf = admin_customer_create_dialog_historical_source(_read_raw_lf(PORTAL_FILE), PORTAL_FILE)
        cls.base_i18n_lf = _git_show_lf(I18N_FILE)
        cls.phys_i18n_lf = _read_raw_lf(I18N_FILE)

    def test_raw_physical_portal_matches_independent_three_record_oracle_and_scope(self) -> None:
        self.assertEqual(len(EDITS), PORTAL_PIN["records"])
        expected_lf = _apply_expected_edits(self.base_portal_lf, EDITS)
        self.assertEqual(_sha256_hex(self.base_portal_lf), PORTAL_PIN["before_lf_sha256"])
        self.assertEqual(_byte_len(self.base_portal_lf), PORTAL_PIN["before_bytes"])
        self.assertEqual(_sha256_hex(self.published_portal_lf), PORTAL_PIN["published_lf_sha256"])
        self.assertEqual(_byte_len(self.published_portal_lf), PORTAL_PIN["published_bytes"])
        self.assertEqual(_sha256_hex(expected_lf), PORTAL_PIN["after_lf_sha256"])
        self.assertEqual(_byte_len(expected_lf), PORTAL_PIN["after_bytes"])
        self.assertEqual(self.phys_portal_lf, expected_lf)
        self.assertEqual(_sha256_hex(self.phys_portal_lf), PORTAL_PIN["after_lf_sha256"])
        self.assertEqual(self.phys_i18n_lf, self.base_i18n_lf)
        self.assertEqual(_sha256_hex(self.phys_i18n_lf), I18N_PIN_SHA256)
        self.assertEqual(self.base_portal_lf.count("singleCheckboxLabel"), 0)
        self.assertEqual(self.phys_portal_lf.count("singleCheckboxLabel"), 3)
        for _rel, old, new in EDITS:
            self.assertEqual(self.phys_portal_lf.count(new), 1)
            self.assertEqual(self.phys_portal_lf.count(old), 0)
        for row in (
            '["field.isDefault.confirm","Ưu tiên hồ sơ này","Prefer this profile","优先使用此档案"],',
            '["field.isDefault.label","Ưu tiên hồ sơ này trong phòng thu","Prefer this profile in Voice Studio","在语音工作室优先使用此档案"],',
            '["field.isDefault.help","Tùy chọn này chỉ áp dụng trong không gian làm việc này, không làm thay đổi cài đặt ở các công cụ hoặc dịch vụ khác.","This preference applies only in this workspace and does not update settings in other tools or services.","此偏好设置仅适用于当前工作区，不会更改其他工具或服务中的设置。"],',
        ):
            self.assertEqual(self.phys_i18n_lf.count(row), 1)
        theme_file = "static/portal/portal-theme.css"
        changed = [line.strip() for line in _git_out(["diff", "--name-only", BASE_SHA]).splitlines() if line.strip()]
        app_changed = sorted(p for p in changed if not _is_non_app_path(p))
        if theme_file in app_changed:
            base_theme_lf = _git_show_lf(theme_file)
            phys_theme_raw = (ROOT / theme_file).read_bytes().decode("utf-8")
            inverted_theme_lf = admin_customer_dialog_visual_historical_source(phys_theme_raw, theme_file).replace("\r\n", "\n")
            self.assertEqual(inverted_theme_lf, base_theme_lf)
            if phys_theme_raw.replace("\r\n", "\n") != base_theme_lf:
                app_changed = [p for p in app_changed if p != theme_file]
        self.assertEqual(app_changed, [PORTAL_FILE])
        untracked = [
            line.strip()
            for line in _git_out(["ls-files", "--others", "--exclude-standard"]).splitlines()
            if line.strip() and not _is_non_app_path(line.strip())
        ]
        self.assertEqual(untracked, [])

    def test_adapter_positives_roundtrip_foreign_bytes_prose_types_and_zero_io(self) -> None:
        post_lf = _apply_expected_edits(self.base_portal_lf, EDITS)
        with (
            patch.object(Path, "read_bytes", side_effect=AssertionError("must not read files")),
            patch.object(hashlib, "sha256", side_effect=AssertionError("must not hash")),
            patch.object(re, "compile", side_effect=AssertionError("must not compile regex")),
        ):
            self.assertEqual(voice_studio_default_label_historical_source(post_lf, PORTAL_FILE), self.base_portal_lf)
            self.assertEqual(voice_studio_default_label_historical_source(self.base_portal_lf, PORTAL_FILE), self.base_portal_lf)
            self.assertEqual(
                voice_studio_default_label_historical_source(post_lf.replace("\n", "\r\n"), PORTAL_FILE),
                self.base_portal_lf.replace("\n", "\r\n"),
            )
            self.assertEqual(
                voice_studio_default_label_historical_source(
                    voice_studio_default_label_historical_source(post_lf, PORTAL_FILE), PORTAL_FILE
                ),
                self.base_portal_lf,
            )
            f_pre, f_suf = "/* foreign crlf */\r\n/* foreign lf */\n", "\n/* foreign tail crlf */\r\n"
            f_pre_lf, f_suf_lf = "/* foreign lf */\n", "\n/* foreign tail lf */"
            self.assertEqual(voice_studio_default_label_historical_source(f_pre + post_lf + f_suf, PORTAL_FILE), f_pre + self.base_portal_lf + f_suf)
            self.assertEqual(
                voice_studio_default_label_historical_source(f_pre_lf + post_lf.replace("\n", "\r\n") + f_suf_lf, PORTAL_FILE),
                f_pre_lf + self.base_portal_lf.replace("\n", "\r\n") + f_suf_lf,
            )
            self.assertEqual(
                voice_studio_default_label_historical_source("\n".join(e[2] for e in EDITS), PORTAL_FILE),
                "\n".join(e[1] for e in EDITS),
            )
            for foreign in (I18N_FILE, "static/portal/portal-auth.js", "static/portal/integration.js"):
                self.assertEqual(voice_studio_default_label_historical_source(post_lf, foreign), post_lf)
            self.assertEqual(voice_studio_default_label_historical_source("", PORTAL_FILE), "")
            for prose in (
                'const n = "single checkbox label";',
                'const n = "singleCheckboxLabel";',
                'const x = { "other.singleCheckboxLabel": true };',
                'const l = "Ưu tiên hồ sơ này trong phòng thu";',
                'const c = "Tôi xác nhận";',
                "const y = other.singleCheckboxLabel;",
            ):
                self.assertEqual(voice_studio_default_label_historical_source(prose, PORTAL_FILE), prose)
        for bad in (None, 42, True, b"x", ["x"], {}, _StrSub("x")):
            with self.assertRaisesRegex(TypeError, "^FAIL:"):
                voice_studio_default_label_historical_source(bad, PORTAL_FILE)  # type: ignore[arg-type]
            with self.assertRaisesRegex(TypeError, "^FAIL:"):
                voice_studio_default_label_historical_source("x", bad)  # type: ignore[arg-type]

    def test_adapter_negatives_and_recovery_seam(self) -> None:
        e0, e1, e2 = EDITS
        post_lf = _apply_expected_edits(self.base_portal_lf, EDITS)
        for subset in ((e0,), (e1,), (e2,), (e0, e1), (e0, e2), (e1, e2)):
            partial = _apply_expected_edits(self.base_portal_lf, subset)
            self.assertNotEqual(partial, post_lf)
            with self.assertRaisesRegex(ValueError, "^FAIL:"):
                voice_studio_default_label_historical_source(partial, PORTAL_FILE)
        boundary_negatives = tuple(
            _replace_once(post_lf, rec, variant)
            for rec in (e0[2], e1[2], e2[2])
            for variant in (f"//{rec}", f"/*{rec}", f"// {rec}", f"/* {rec}", f"{rec} // trailing", f"{rec} /* trailing */")
        )
        negatives = (
            *boundary_negatives,
            _replace_once(post_lf, e0[2], f"const s = `{e0[2]}`;"),
            _replace_once(post_lf, e1[2], f"const s = '{e1[2]}';"),
            _replace_once(post_lf, e2[2], f"const s = `{e2[2]}`;"),
            _replace_once(post_lf, e0[2], _replace_once(e0[2], "field.singleCheckboxLabel === true", "field.singleCheckboxLabel === false")),
            _replace_once(post_lf, e0[2], _replace_once(e0[2], "field.singleCheckboxLabel === true", "field.singleCheckboxLabel == true")),
            _replace_once(post_lf, e0[2], _replace_once(e0[2], " && !hasRequiredIndicator", "")),
            _replace_once(post_lf, e0[2], _replace_once(e0[2], "? fieldLabel", '? "Other"')),
            _replace_once(post_lf, e0[2], e0[2][:-1]),
            _replace_once(post_lf, e0[2], _replace_once(e0[2], "= field.", "=  field.")),
            _replace_once(post_lf, e0[2], _replace_once(e0[2], "const checkboxLabel", "// const checkboxLabel")),
            f"{e0[2]}\n", f"{e1[2]}\n", f"{e2[2]}\n",
            _replace_once(post_lf, e1[2], _replace_once(e1[2], "field.singleCheckboxLabel === true", "field.singleCheckboxLabel === false")),
            _replace_once(post_lf, e1[2], _replace_once(e1[2], " && !hasRequiredIndicator", "")),
            _replace_once(post_lf, e1[2], _replace_once(e1[2], ' && field.control !== "textarea"', "")),
            _replace_once(post_lf, e1[2], _replace_once(e1[2], ' && field.control !== "select"', "")),
            _replace_once(post_lf, e1[2], _replace_once(e1[2], '? "" :', '? "x" :')),
            _replace_once(post_lf, e1[2], _replace_once(e1[2], 'field.type === "checkbox" && ', "")),
            _replace_once(post_lf, e1[2], _replace_once(e1[2], "&& field.singleCheckboxLabel", "&&  field.singleCheckboxLabel")),
            _replace_once(post_lf, e2[2], _replace_once(e2[2], "singleCheckboxLabel: true", "singleCheckboxLabel: false")),
            _replace_once(post_lf, e2[2], _replace_once(e2[2], "singleCheckboxLabel: true", 'singleCheckboxLabel: "true"')),
            _replace_once(post_lf, e2[2], _replace_once(e2[2], "singleCheckboxLabel: true", "singleCheckboxLabel: 1")),
            _replace_once(post_lf, e2[2], _replace_once(e2[2], "singleCheckboxLabel: true", "singleCheckboxLabel : true")),
            _replace_once(post_lf, e2[2], e2[2][:-1]),
            _replace_once(post_lf, e0[2], f"{e0[2]}\n{e0[2]}"),
            _replace_once(post_lf, e1[2], f"{e1[2]}\n{e1[2]}"),
            _replace_once(post_lf, e2[2], f"{e2[2]}\n{e2[2]}"),
            f"{post_lf}\n// field.singleCheckboxLabel === true\n",
            f"{post_lf}\n// singleCheckboxLabel: true\n",
            f"{post_lf}\n{e0[1]}\n", f"{post_lf}\n{e1[1]}\n", f"{post_lf}\n{e2[1]}\n",
            f"{self.base_portal_lf}\n// field.singleCheckboxLabel === true\n",
            f"{self.base_portal_lf}\n// singleCheckboxLabel: true\n",
            _swap_once(post_lf, e0[2], e1[2]),
            _swap_once(post_lf, e1[2], e2[2]),
            _swap_once(post_lf, e0[2], e2[2]),
            _replace_once(post_lf, f"{e0[2]}\n", f"{e0[2].replace(chr(10), chr(13) + chr(10), 1)}\n"),
            _replace_once(post_lf, f"{e0[2]}\n", f"{e0[2].replace(chr(10), chr(13))}\n"),
            _replace_once(post_lf, f"{e0[2]}\n", f"{e0[2].replace(chr(10), chr(13) + chr(13) + chr(10))}\n"),
            _replace_once(post_lf, e0[2], f"\r{e0[2]}"),
            _replace_once(post_lf, e1[2], f"\r{e1[2]}"),
            _replace_once(post_lf, e2[2], f"\r{e2[2]}"),
            _replace_once(post_lf, f"{e0[2]}\n", f"{e0[2]}\r"),
            _replace_once(post_lf, f"{e1[2]}\n", f"{e1[2]}\r"),
            _replace_once(post_lf, f"{e2[2]}\n", f"{e2[2]}\r"),
            _replace_once(post_lf, f"{e0[2]}\n", f"{e0[2]}\r\r\n"),
            _replace_once(post_lf, f"{e1[2]}\n", f"{e1[2]}\r\r\n"),
            _replace_once(post_lf, f"{e2[2]}\n", f"{e2[2]}\r\r\n"),
        )
        for vec in negatives:
            self.assertNotEqual(vec, post_lf)
            with self.assertRaisesRegex(ValueError, "^FAIL:"):
                voice_studio_default_label_historical_source(vec, PORTAL_FILE)
        with self.assertRaisesRegex(ValueError, "^FAIL:"):
            recovery_natural_historical_source(f"{e2[2]}\n", PORTAL_FILE)
        with self.assertRaisesRegex(TypeError, "^FAIL:"):
            recovery_natural_historical_source(None, PORTAL_FILE)  # type: ignore[arg-type]


if __name__ == "__main__":
    unittest.main()
