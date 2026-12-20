from __future__ import annotations

import hashlib
import json
from pathlib import Path
import re
import subprocess
import unittest
from unittest.mock import patch

from tests.helpers import admin_customer_create_dialog_historical as helper

ROOT = Path(__file__).resolve().parents[1]
PORTAL_FILE = "static/portal/portal.js"
FIXTURE_PATH = ROOT / "tests" / "fixtures" / "admin-customer-create-dialog-history.json"
EDITS = (
    (
        "    if (action === \"apply-canonical-draft\") {\n      applyCanonicalDraftToForm(\n        source.getAttribute(\"data-canonical-route\") || context.path,\n        source.getAttribute(\"data-canonical-field\") || \"\",\n        source.getAttribute(\"data-canonical-text\") || \"\"\n      );\n      return;\n    }\n    const confirmation = source.getAttribute(\"data-portal-confirm\") || \"\";",
        "    if (action === \"apply-canonical-draft\") {\n      applyCanonicalDraftToForm(\n        source.getAttribute(\"data-canonical-route\") || context.path,\n        source.getAttribute(\"data-canonical-field\") || \"\",\n        source.getAttribute(\"data-canonical-text\") || \"\"\n      );\n      return;\n    }\n    if (action === \"admin-customer-create-close\") {\n      dispatchAdminCustomerCreateClose(source.getAttribute(\"data-portal-route\") || (context && context.path) || \"\");\n      return;\n    }\n    const confirmation = source.getAttribute(\"data-portal-confirm\") || \"\";",
    ),
    (
        "      const fallback = main && main.querySelector('[data-portal-action=\"admin-manual-topup-filter\"][aria-pressed=\"true\"]');\n      if (fallback && typeof fallback.focus === \"function\") fallback.focus({ preventScroll: true });\n    });\n  }\n\n  function setPortalTargetInert(target, opened) {",
        "      const fallback = main && main.querySelector('[data-portal-action=\"admin-manual-topup-filter\"][aria-pressed=\"true\"]');\n      if (fallback && typeof fallback.focus === \"function\") fallback.focus({ preventScroll: true });\n    });\n  }\n\n  let adminCustomerCreateFocusGeneration = 0;\n  let adminCustomerCreateWasOpen = false;\n  let adminCustomerCreateReturnPending = false;\n\n  function isAdminCustomerCreateElementVisibleAndEnabled(element) {\n    if (!element || element.isConnected === false || element.disabled || element.hidden || element.inert) return false;\n    if (typeof element.hasAttribute === \"function\" && (element.hasAttribute(\"disabled\") || element.hasAttribute(\"hidden\"))) return false;\n    if (typeof element.getAttribute === \"function\") {\n      if (element.getAttribute(\"aria-hidden\") === \"true\" || element.getAttribute(\"aria-disabled\") === \"true\") return false;\n      if (String(element.tagName || \"\").toUpperCase() === \"INPUT\" && String(element.getAttribute(\"type\") || \"\").toLowerCase() === \"hidden\") return false;\n      const rawTabIndex = element.getAttribute(\"tabindex\");\n      if (rawTabIndex !== null && rawTabIndex !== \"\" && Number(rawTabIndex) < 0) return false;\n    }\n    if (typeof element.closest === \"function\" && element.closest('[hidden], [aria-hidden=\"true\"], [inert]')) return false;\n    if (typeof window !== \"undefined\" && typeof window.getComputedStyle === \"function\") {\n      try {\n        const style = window.getComputedStyle(element);\n        if (style && (style.display === \"none\" || style.visibility === \"hidden\" || style.visibility === \"collapse\")) return false;\n      } catch (_) { /* ignore non-element stubs */ }\n    }\n    if (typeof element.getClientRects === \"function\" && element.getClientRects().length === 0) return false;\n    return true;\n  }\n\n  function adminCustomerCreateDialogFocusables(dialog) {\n    if (!dialog || typeof dialog.querySelectorAll !== \"function\") return [];\n    return Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=\"hidden\"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])'))\n      .filter(isAdminCustomerCreateElementVisibleAndEnabled);\n  }\n\n  function findAdminCustomerCreateOpener(main) {\n    if (!main || typeof main.querySelectorAll !== \"function\") return null;\n    return Array.from(main.querySelectorAll('[data-portal-action=\"admin-customer-create-open\"]'))\n      .find(isAdminCustomerCreateElementVisibleAndEnabled) || null;\n  }\n\n  function currentAdminCustomerCreateRoute() {\n    const bootstrap = typeof getBootstrap === \"function\" ? getBootstrap() : null;\n    return normalizePath((bootstrap && bootstrap.path) || (typeof window !== \"undefined\" && window.location ? window.location.pathname : \"\"));\n  }\n\n  function isAdminCustomerCreateListRoute(expectedPathname) {\n    if (currentAdminCustomerCreateRoute() !== \"/admin/customers\") return false;\n    if (expectedPathname && typeof window !== \"undefined\" && window.location && typeof window.location.pathname === \"string\") {\n      return normalizePath(window.location.pathname) === expectedPathname;\n    }\n    return true;\n  }\n\n  function dispatchAdminCustomerCreateClose(route) {\n    const bootstrap = !route && typeof getBootstrap === \"function\" ? getBootstrap() : null;\n    const closeRoute = route || (bootstrap && bootstrap.path) || \"/admin/customers\";\n    window.dispatchEvent(new CustomEvent(ACTION_EVENT, {\n      detail: Object.freeze({ action: \"admin-customer-create-close\", route: closeRoute, fields: Object.freeze({}) })\n    }));\n  }\n\n  function handleAdminCustomerCreateDialogTab(dialog, event) {\n    if (!dialog || !event) return false;\n    const focusables = adminCustomerCreateDialogFocusables(dialog);\n    if (!focusables.length) {\n      event.preventDefault();\n      if (typeof dialog.focus === \"function\") dialog.focus({ preventScroll: true });\n      return true;\n    }\n    const first = focusables[0];\n    const last = focusables[focusables.length - 1];\n    const active = typeof document !== \"undefined\" ? document.activeElement : null;\n    const activeIndex = active && typeof dialog.contains === \"function\" && dialog.contains(active) ? focusables.indexOf(active) : -1;\n    if (event.shiftKey && activeIndex <= 0) {\n      event.preventDefault();\n      if (typeof last.focus === \"function\") last.focus({ preventScroll: true });\n      return true;\n    }\n    if (!event.shiftKey && (activeIndex === -1 || activeIndex === focusables.length - 1)) {\n      event.preventDefault();\n      if (typeof first.focus === \"function\") first.focus({ preventScroll: true });\n      return true;\n    }\n    return false;\n  }\n\n  function syncAdminCustomerCreateDialog(main, actualPath, mountId, hadDialogBeforeReplace) {\n    const dialog = main && typeof main.querySelector === \"function\" ? main.querySelector(\"[data-customer-create-modal] [role=dialog]\") : null;\n    const normalizedPath = normalizePath(actualPath || \"\");\n    const onListRoute = normalizedPath === \"/admin/customers\";\n    const expectedPathname = typeof window !== \"undefined\" && window.location && typeof window.location.pathname === \"string\" ? normalizePath(window.location.pathname) : \"\";\n    const schedule = typeof window !== \"undefined\" && typeof window.requestAnimationFrame === \"function\" ? (fn) => window.requestAnimationFrame(fn) : (fn) => fn();\n    if (dialog) {\n      adminCustomerCreateReturnPending = false;\n      adminCustomerCreateWasOpen = onListRoute;\n      const focusGen = ++adminCustomerCreateFocusGeneration;\n      schedule(() => {\n        if (mountGeneration !== mountId || adminCustomerCreateFocusGeneration !== focusGen) return;\n        if (!main || main.isConnected === false || !dialog || dialog.isConnected === false) return;\n        if (currentAdminCustomerCreateRoute() !== normalizedPath) return;\n        if (expectedPathname && typeof window !== \"undefined\" && window.location && typeof window.location.pathname === \"string\" && normalizePath(window.location.pathname) !== expectedPathname) return;\n        if (typeof main.querySelector === \"function\" && main.querySelector(\"[data-customer-create-modal] [role=dialog]\") !== dialog) return;\n        const active = typeof document !== \"undefined\" ? document.activeElement : null;\n        if (active && active !== dialog && typeof dialog.contains === \"function\" && dialog.contains(active) && isAdminCustomerCreateElementVisibleAndEnabled(active)) return;\n        const emailInput = typeof dialog.querySelector === \"function\" ? dialog.querySelector(\"#new-cust-email\") : null;\n        const target = (emailInput && isAdminCustomerCreateElementVisibleAndEnabled(emailInput)) ? emailInput : (adminCustomerCreateDialogFocusables(dialog)[0] || dialog);\n        if (target && typeof target.focus === \"function\") target.focus({ preventScroll: true });\n      });\n      return;\n    }\n    if (!onListRoute) {\n      adminCustomerCreateWasOpen = false;\n      adminCustomerCreateReturnPending = false;\n      adminCustomerCreateFocusGeneration += 1;\n      return;\n    }\n    if (!adminCustomerCreateWasOpen && !hadDialogBeforeReplace && !adminCustomerCreateReturnPending) return;\n    adminCustomerCreateWasOpen = false;\n    adminCustomerCreateReturnPending = true;\n    const focusGen = ++adminCustomerCreateFocusGeneration;\n    schedule(() => {\n      if (mountGeneration !== mountId || adminCustomerCreateFocusGeneration !== focusGen) return;\n      if (!isAdminCustomerCreateListRoute(expectedPathname) || !main || main.isConnected === false) { adminCustomerCreateReturnPending = false; return; }\n      if (typeof main.querySelector === \"function\" && main.querySelector(\"[data-customer-create-modal] [role=dialog]\")) { adminCustomerCreateReturnPending = false; return; }\n      const opener = findAdminCustomerCreateOpener(main);\n      if (opener && typeof opener.focus === \"function\") { adminCustomerCreateReturnPending = false; opener.focus({ preventScroll: true }); return; }\n      if (!(typeof main.querySelector === \"function\" && main.querySelector('article[aria-busy=\"true\"]'))) adminCustomerCreateReturnPending = false;\n    });\n  }\n\n  function setPortalTargetInert(target, opened) {",
    ),
    (
        "        if (event.shiftKey && (document.activeElement === first || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }\n        else if (!event.shiftKey && (document.activeElement === last || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }\n        return;\n      }\n      const installModal = document.querySelector(\"[data-portal-install-modal]\");",
        "        if (event.shiftKey && (document.activeElement === first || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }\n        else if (!event.shiftKey && (document.activeElement === last || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }\n        return;\n      }\n      const customerCreateDialog = document.querySelector(\"[data-customer-create-modal] [role=dialog]\");\n      if (customerCreateDialog && event.key === \"Escape\" && !event.isComposing) {\n        event.preventDefault();\n        dispatchAdminCustomerCreateClose(\"\");\n        return;\n      }\n      if (customerCreateDialog && event.key === \"Tab\" && !event.ctrlKey && !event.metaKey && !event.altKey) {\n        handleAdminCustomerCreateDialogTab(customerCreateDialog, event);\n        return;\n      }\n      const installModal = document.querySelector(\"[data-portal-install-modal]\");",
    ),
    (
        "    const replaceResult = featureCatalogRoute\n      ? motion.replace(shell, main, renderShell, { animate: false })\n      : motion.replace(shell, main, renderShell);\n    if (replaceResult && typeof replaceResult.then === \"function\") {\n      replaceResult.then(\n        () => { if (mountGeneration === mountId) restoreFocus(focus); },\n        () => { if (mountGeneration === mountId) restoreFocus(focus); }\n      );\n    } else {\n      restoreFocus(focus);\n    }",
        "    const hadAdminCustomerCreateDialog = Boolean(main.querySelector(\"[data-customer-create-modal] [role=dialog]\"));\n    const replaceResult = featureCatalogRoute\n      ? motion.replace(shell, main, renderShell, { animate: false })\n      : motion.replace(shell, main, renderShell);\n    if (replaceResult && typeof replaceResult.then === \"function\") {\n      replaceResult.then(\n        () => { if (mountGeneration === mountId) { restoreFocus(focus); syncAdminCustomerCreateDialog(main, actualPath, mountId, hadAdminCustomerCreateDialog); } },\n        () => { if (mountGeneration === mountId) { restoreFocus(focus); syncAdminCustomerCreateDialog(main, actualPath, mountId, hadAdminCustomerCreateDialog); } }\n      );\n    } else {\n      restoreFocus(focus);\n      syncAdminCustomerCreateDialog(main, actualPath, mountId, hadAdminCustomerCreateDialog);\n    }",
    ),
)


class _StrSub(str):
    pass


def _sha256_hex(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _byte_len(text: str) -> int:
    return len(text.encode("utf-8"))


def _replace_once(src: str, old: str, new: str) -> str:
    parts = src.split(old)
    if len(parts) != 2:
        raise AssertionError(f"expected unique anchor: {old[:48]}")
    return parts[0] + new + parts[1]


def _apply_edits(base_lf: str, edits: tuple[tuple[str, str], ...]) -> str:
    out = base_lf
    for old, new in edits:
        out = _replace_once(out, old, new)
    return out


def _swap_once(src: str, a: str, b: str) -> str:
    token = "__MODAL_SWAP_TOKEN__"
    return _replace_once(_replace_once(_replace_once(src, a, token), b, a), token, b)


class TestAdminCustomerCreateDialogHistorical(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.fixture_lf = FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
        cls.fixture = json.loads(cls.fixture_lf)
        cls.base_lf = subprocess.check_output(
            ["git", "show", f"{helper.ADMIN_CUSTOMER_CREATE_DIALOG_BASE_SHA}:{PORTAL_FILE}"],
            cwd=ROOT,
        ).decode("utf-8").replace("\r\n", "\n")
        cls.phys_raw = (ROOT / PORTAL_FILE).read_bytes().decode("utf-8")
        cls.phys_lf = cls.phys_raw.replace("\r\n", "\n")
        cls.post_lf = _apply_edits(cls.base_lf, EDITS)

    def test_physical_portal_matches_independent_four_record_oracle_and_raw_inverse(self) -> None:
        pin = helper.ADMIN_CUSTOMER_CREATE_DIALOG_FILES[0]
        expected_delta = sum(_byte_len(new) - _byte_len(old) for old, new in EDITS)
        self.assertEqual(len(self.fixture["records"]), pin["record_count"])
        self.assertEqual(_sha256_hex(self.base_lf), pin["before_lf_sha256"])
        self.assertEqual(_byte_len(self.base_lf), pin["before_bytes"])
        self.assertEqual(_sha256_hex(self.post_lf), pin["after_lf_sha256"])
        self.assertEqual(_byte_len(self.post_lf), pin["before_bytes"] + expected_delta)
        fixture_edits = tuple((r["before"], r["after"]) for r in self.fixture["records"])
        self.assertEqual(_apply_edits(self.base_lf, fixture_edits), self.post_lf)
        self.assertEqual(self.phys_lf, self.post_lf)
        self.assertEqual(_sha256_hex(self.phys_lf), pin["after_lf_sha256"])
        self.assertEqual(_byte_len(self.phys_lf), _byte_len(self.post_lf))
        self.assertEqual(helper.admin_customer_create_dialog_historical_source(self.phys_lf, PORTAL_FILE), self.base_lf)
        exp_raw = self.base_lf.replace("\n", "\r\n") if self.phys_raw == self.phys_lf.replace("\n", "\r\n") else self.base_lf
        self.assertEqual(helper.admin_customer_create_dialog_historical_source(self.phys_raw, PORTAL_FILE), exp_raw)

    def test_positives_outside_bytes_line_comment_backtick_foreign_paths_types_and_zero_io(self) -> None:
        self.assertEqual(helper.admin_customer_create_dialog_historical_source(self.post_lf, PORTAL_FILE), self.base_lf)
        self.assertEqual(helper.admin_customer_create_dialog_historical_source(self.post_lf.replace("\n", "\r\n"), PORTAL_FILE), self.base_lf.replace("\n", "\r\n"))
        inv = helper.admin_customer_create_dialog_historical_source(self.post_lf, PORTAL_FILE)
        self.assertEqual(helper.admin_customer_create_dialog_historical_source(inv, PORTAL_FILE), self.base_lf)
        self.assertEqual(helper.admin_customer_create_dialog_historical_source("\n".join(new for _o, new in EDITS), PORTAL_FILE), "\n".join(old for old, _n in EDITS))
        f_pre, f_suf = "/* foreign crlf */\r\n/* foreign lf */\n", "\n/* tail crlf */\r\n"
        i_old, i_new = "function renderPage(page, context) {", "/* foreign-interior */ function renderPage(page, context) {"
        self.assertEqual(
            helper.admin_customer_create_dialog_historical_source(f_pre + _replace_once(self.post_lf, i_old, i_new) + f_suf, PORTAL_FILE),
            f_pre + _replace_once(self.base_lf, i_old, i_new) + f_suf,
        )
        self.assertEqual(
            helper.admin_customer_create_dialog_historical_source(f_pre + self.post_lf.replace("\n", "\r\n") + f_suf, PORTAL_FILE),
            f_pre + self.base_lf.replace("\n", "\r\n") + f_suf,
        )
        line_comment_bt = "// foreign `note\n"
        self.assertEqual(
            helper.admin_customer_create_dialog_historical_source(_replace_once(self.post_lf, EDITS[0][1], line_comment_bt + EDITS[0][1]), PORTAL_FILE),
            _replace_once(self.base_lf, EDITS[0][0], line_comment_bt + EDITS[0][0]),
        )
        self.assertEqual(helper.admin_customer_create_dialog_historical_source(line_comment_bt + self.post_lf, PORTAL_FILE), line_comment_bt + self.base_lf)
        line_comment_bt_crlf = "// foreign `note\r\n"
        self.assertEqual(
            helper.admin_customer_create_dialog_historical_source(_replace_once(self.post_lf, EDITS[0][1], line_comment_bt_crlf + EDITS[0][1]), PORTAL_FILE),
            _replace_once(self.base_lf, EDITS[0][0], line_comment_bt_crlf + EDITS[0][0]),
        )
        with (
            patch.object(Path, "read_bytes", side_effect=AssertionError("must not read fixture")),
            patch.object(hashlib, "sha256", side_effect=AssertionError("must not hash")),
            patch.object(re, "compile", side_effect=AssertionError("must not compile")),
        ):
            for noop in (self.base_lf, "", 'const x = "admin-customer-create-close";'):
                self.assertEqual(helper.admin_customer_create_dialog_historical_source(noop, PORTAL_FILE), noop)
            for foreign in ("static/portal/portal-i18n.js", "static/portal/portal-auth.js", "static/portal/integration.js"):
                self.assertEqual(helper.admin_customer_create_dialog_historical_source(self.post_lf, foreign), self.post_lf)
        for bad in (None, 42, True, b"x", ["x"], {}, _StrSub("x")):
            with self.assertRaisesRegex(TypeError, "^FAIL:"):
                helper.admin_customer_create_dialog_historical_source(bad, PORTAL_FILE)  # type: ignore[arg-type]
            with self.assertRaisesRegex(TypeError, "^FAIL:"):
                helper.admin_customer_create_dialog_historical_source("x", bad)  # type: ignore[arg-type]

    def test_negatives_and_fixture_tamper_fail_closed(self) -> None:
        fail_re = f"^{helper.ADMIN_CUSTOMER_CREATE_DIALOG_FAILURE_PREFIX}"
        for mask in range(1, (1 << len(EDITS)) - 1):
            subset = tuple(e for idx, e in enumerate(EDITS) if mask & (1 << idx))
            partial = _apply_edits(self.base_lf, subset)
            self.assertNotEqual(partial, self.post_lf)
            with self.assertRaisesRegex(ValueError, fail_re):
                helper.admin_customer_create_dialog_historical_source(partial, PORTAL_FILE)
        e0_new = EDITS[0][1]
        negatives: list[str] = [
            _replace_once(self.post_lf, e0_new, f"/*\ncontext header\n{e0_new}\ncontext footer\n*/"),
            _replace_once(self.post_lf, e0_new, f"const fixtureText = `\ncontext header\n{e0_new}\ncontext footer\n`;"),
            _replace_once(self.post_lf, e0_new, f"const fixtureText = `\ncontext header\n${{(() => {{\n{e0_new}\n}})()}}\ncontext footer\n`;"),
        ]
        for idx, (old, new) in enumerate(EDITS):
            _no, next_new = EDITS[(idx + 1) % len(EDITS)]
            negatives.extend((
                _replace_once(self.post_lf, new, new.replace("\n ", "\n  ", 1)),
                _replace_once(self.post_lf, new, f"{new}\n{new}"),
                f"{self.post_lf}\n{old}\n",
                _swap_once(self.post_lf, new, next_new),
                _replace_once(self.post_lf, new, f"//{new}"),
                _replace_once(self.post_lf, new, f"/*{new}"),
                _replace_once(self.post_lf, new, f"// {new}"),
                _replace_once(self.post_lf, new, f"/* {new}"),
                _replace_once(self.post_lf, new, f"{new} // trailing"),
                _replace_once(self.post_lf, new, f"{new} /* trailing */"),
                _replace_once(self.post_lf, new, f"/*\n{new}\n*/"),
                _replace_once(self.post_lf, new, f"const s = `{new}`;"),
                _replace_once(self.post_lf, new, f"const s = '{new}';"),
                _replace_once(self.post_lf, new, f"const s = `\n{new}\n`;"),
                _replace_once(self.post_lf, f"{new}\n", f"{new.replace(chr(10), chr(13) + chr(10), 1)}\n"),
                _replace_once(self.post_lf, f"{new}\n", f"{new.replace(chr(10), chr(13))}\n"),
                _replace_once(self.post_lf, f"{new}\n", f"{new.replace(chr(10), chr(13) + chr(13) + chr(10))}\n"),
                _replace_once(self.post_lf, new, f"\r{new}"),
                _replace_once(self.post_lf, f"{new}\n", f"{new}\r"),
                _replace_once(self.post_lf, f"{new}\n", f"{new}\r\r\n"),
            ))
        for vec in negatives:
            self.assertNotEqual(vec, self.post_lf)
            with self.assertRaisesRegex(ValueError, fail_re):
                helper.admin_customer_create_dialog_historical_source(vec, PORTAL_FILE)
        for bad_fixture in (
            {**self.fixture, "schema": "bad.v1"},
            {**self.fixture, "spec_id": "OTHER"},
            {**self.fixture, "base_sha": "0000"},
            {**self.fixture, "extra": True},
            {**self.fixture, "files": []},
            {**self.fixture, "files": [{**self.fixture["files"][0], "before_bytes": True}]},
            {**self.fixture, "files": [{**self.fixture["files"][0], "after_lf_sha256": "bad"}]},
            {**self.fixture, "files": [{**self.fixture["files"][0], "record_count": 3}]},
            {**self.fixture, "records": self.fixture["records"][:3]},
            {**self.fixture, "records": [{**r, "before": r["after"]} if i == 0 else r for i, r in enumerate(self.fixture["records"])]},
            {**self.fixture, "records": [dict(self.fixture["records"][0]) if i == 1 else r for i, r in enumerate(self.fixture["records"])]},
            {**self.fixture, "records": [{**r, "after": f"{r['after']}\r"} if i == 0 else r for i, r in enumerate(self.fixture["records"])]},
            {**self.fixture, "records": [{**r, "after": f"{r['after']} "} if i == 0 else r for i, r in enumerate(self.fixture["records"])]},
            {**self.fixture, "records": [{**r, "file": "static/portal/portal-i18n.js"} if i == 0 else r for i, r in enumerate(self.fixture["records"])]},
        ):
            with self.assertRaisesRegex(ValueError, fail_re):
                helper.validate_admin_customer_create_dialog_fixture(bad_fixture)
        orig = (helper._cached_raw_bytes, helper._cached_compiled, list(helper._recent_successes))
        try:
            self.assertEqual(helper.admin_customer_create_dialog_historical_source(self.post_lf, PORTAL_FILE), self.base_lf)
            self.assertEqual(helper.admin_customer_create_dialog_historical_source(self.post_lf.replace("\n", "\r\n"), PORTAL_FILE), self.base_lf.replace("\n", "\r\n"))
            self.assertEqual(len(helper._recent_successes), 2)
            with self.assertRaisesRegex(ValueError, fail_re):
                helper.admin_customer_create_dialog_historical_source(self.post_lf.replace(EDITS[0][1], "mutated", 1), PORTAL_FILE)
            self.assertEqual(len(helper._recent_successes), 2)
            with patch.object(Path, "read_bytes", side_effect=OSError("missing")):
                with self.assertRaisesRegex(ValueError, fail_re):
                    helper.admin_customer_create_dialog_historical_source(self.post_lf, PORTAL_FILE)
            for payload in (b"{}", b"\xff\xfe", self.fixture_lf.replace('"before"', '"before"\r', 1).encode("utf-8"), self.fixture_lf.replace("admin-customer-create-close", "other-action", 1).encode("utf-8")):
                with patch.object(Path, "read_bytes", return_value=payload):
                    with self.assertRaisesRegex(ValueError, fail_re):
                        helper.admin_customer_create_dialog_historical_source(self.post_lf, PORTAL_FILE)
        finally:
            helper._cached_raw_bytes, helper._cached_compiled = orig[0], orig[1]
            helper._recent_successes[:] = orig[2]


if __name__ == "__main__":
    unittest.main()
