from __future__ import annotations
from dataclasses import dataclass
import json
from pathlib import Path
import re
ADMIN_CUSTOMER_CREATE_DIALOG_FAILURE_PREFIX = "FAIL:"
ADMIN_CUSTOMER_CREATE_DIALOG_SCHEMA = "admin-customer-create-dialog-history.v1"
ADMIN_CUSTOMER_CREATE_DIALOG_SPEC_ID = "ADMIN-CUSTOMER-CREATE-DIALOG-20261219"
ADMIN_CUSTOMER_CREATE_DIALOG_BASE_SHA = "379e8a6b662048c9d180cdf4f800929bb137501f"
_PORTAL_FILE = "static/portal/portal.js"
ADMIN_CUSTOMER_CREATE_DIALOG_FILES = ({"file": _PORTAL_FILE, "before_lf_sha256": "01a31bec47cd6c5019efe81c0de715e8690eeccdac7eabf26060c92fe86157b9", "after_lf_sha256": "b7df0788974e09b6d788fd03d64c0e09ff4d29ba7fe45b3412adebd622283ea6", "before_bytes": 4621142, "record_count": 4},)
_CANONICAL_RECORDS = (
    ("    if (action === \"apply-canonical-draft\") {\n      applyCanonicalDraftToForm(\n        source.getAttribute(\"data-canonical-route\") || context.path,\n        source.getAttribute(\"data-canonical-field\") || \"\",\n        source.getAttribute(\"data-canonical-text\") || \"\"\n      );\n      return;\n    }\n    const confirmation = source.getAttribute(\"data-portal-confirm\") || \"\";", "    if (action === \"apply-canonical-draft\") {\n      applyCanonicalDraftToForm(\n        source.getAttribute(\"data-canonical-route\") || context.path,\n        source.getAttribute(\"data-canonical-field\") || \"\",\n        source.getAttribute(\"data-canonical-text\") || \"\"\n      );\n      return;\n    }\n    if (action === \"admin-customer-create-close\") {\n      dispatchAdminCustomerCreateClose(source.getAttribute(\"data-portal-route\") || (context && context.path) || \"\");\n      return;\n    }\n    const confirmation = source.getAttribute(\"data-portal-confirm\") || \"\";"),
    ("      const fallback = main && main.querySelector('[data-portal-action=\"admin-manual-topup-filter\"][aria-pressed=\"true\"]');\n      if (fallback && typeof fallback.focus === \"function\") fallback.focus({ preventScroll: true });\n    });\n  }\n\n  function setPortalTargetInert(target, opened) {", "      const fallback = main && main.querySelector('[data-portal-action=\"admin-manual-topup-filter\"][aria-pressed=\"true\"]');\n      if (fallback && typeof fallback.focus === \"function\") fallback.focus({ preventScroll: true });\n    });\n  }\n\n  let adminCustomerCreateFocusGeneration = 0;\n  let adminCustomerCreateWasOpen = false;\n  let adminCustomerCreateReturnPending = false;\n\n  function isAdminCustomerCreateElementVisibleAndEnabled(element) {\n    if (!element || element.isConnected === false || element.disabled || element.hidden || element.inert) return false;\n    if (typeof element.hasAttribute === \"function\" && (element.hasAttribute(\"disabled\") || element.hasAttribute(\"hidden\"))) return false;\n    if (typeof element.getAttribute === \"function\") {\n      if (element.getAttribute(\"aria-hidden\") === \"true\" || element.getAttribute(\"aria-disabled\") === \"true\") return false;\n      if (String(element.tagName || \"\").toUpperCase() === \"INPUT\" && String(element.getAttribute(\"type\") || \"\").toLowerCase() === \"hidden\") return false;\n      const rawTabIndex = element.getAttribute(\"tabindex\");\n      if (rawTabIndex !== null && rawTabIndex !== \"\" && Number(rawTabIndex) < 0) return false;\n    }\n    if (typeof element.closest === \"function\" && element.closest('[hidden], [aria-hidden=\"true\"], [inert]')) return false;\n    if (typeof window !== \"undefined\" && typeof window.getComputedStyle === \"function\") {\n      try {\n        const style = window.getComputedStyle(element);\n        if (style && (style.display === \"none\" || style.visibility === \"hidden\" || style.visibility === \"collapse\")) return false;\n      } catch (_) { /* ignore non-element stubs */ }\n    }\n    if (typeof element.getClientRects === \"function\" && element.getClientRects().length === 0) return false;\n    return true;\n  }\n\n  function adminCustomerCreateDialogFocusables(dialog) {\n    if (!dialog || typeof dialog.querySelectorAll !== \"function\") return [];\n    return Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=\"hidden\"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])'))\n      .filter(isAdminCustomerCreateElementVisibleAndEnabled);\n  }\n\n  function findAdminCustomerCreateOpener(main) {\n    if (!main || typeof main.querySelectorAll !== \"function\") return null;\n    return Array.from(main.querySelectorAll('[data-portal-action=\"admin-customer-create-open\"]'))\n      .find(isAdminCustomerCreateElementVisibleAndEnabled) || null;\n  }\n\n  function currentAdminCustomerCreateRoute() {\n    const bootstrap = typeof getBootstrap === \"function\" ? getBootstrap() : null;\n    return normalizePath((bootstrap && bootstrap.path) || (typeof window !== \"undefined\" && window.location ? window.location.pathname : \"\"));\n  }\n\n  function isAdminCustomerCreateListRoute(expectedPathname) {\n    if (currentAdminCustomerCreateRoute() !== \"/admin/customers\") return false;\n    if (expectedPathname && typeof window !== \"undefined\" && window.location && typeof window.location.pathname === \"string\") {\n      return normalizePath(window.location.pathname) === expectedPathname;\n    }\n    return true;\n  }\n\n  function dispatchAdminCustomerCreateClose(route) {\n    const bootstrap = !route && typeof getBootstrap === \"function\" ? getBootstrap() : null;\n    const closeRoute = route || (bootstrap && bootstrap.path) || \"/admin/customers\";\n    window.dispatchEvent(new CustomEvent(ACTION_EVENT, {\n      detail: Object.freeze({ action: \"admin-customer-create-close\", route: closeRoute, fields: Object.freeze({}) })\n    }));\n  }\n\n  function handleAdminCustomerCreateDialogTab(dialog, event) {\n    if (!dialog || !event) return false;\n    const focusables = adminCustomerCreateDialogFocusables(dialog);\n    if (!focusables.length) {\n      event.preventDefault();\n      if (typeof dialog.focus === \"function\") dialog.focus({ preventScroll: true });\n      return true;\n    }\n    const first = focusables[0];\n    const last = focusables[focusables.length - 1];\n    const active = typeof document !== \"undefined\" ? document.activeElement : null;\n    const activeIndex = active && typeof dialog.contains === \"function\" && dialog.contains(active) ? focusables.indexOf(active) : -1;\n    if (event.shiftKey && activeIndex <= 0) {\n      event.preventDefault();\n      if (typeof last.focus === \"function\") last.focus({ preventScroll: true });\n      return true;\n    }\n    if (!event.shiftKey && (activeIndex === -1 || activeIndex === focusables.length - 1)) {\n      event.preventDefault();\n      if (typeof first.focus === \"function\") first.focus({ preventScroll: true });\n      return true;\n    }\n    return false;\n  }\n\n  function syncAdminCustomerCreateDialog(main, actualPath, mountId, hadDialogBeforeReplace) {\n    const dialog = main && typeof main.querySelector === \"function\" ? main.querySelector(\"[data-customer-create-modal] [role=dialog]\") : null;\n    const normalizedPath = normalizePath(actualPath || \"\");\n    const onListRoute = normalizedPath === \"/admin/customers\";\n    const expectedPathname = typeof window !== \"undefined\" && window.location && typeof window.location.pathname === \"string\" ? normalizePath(window.location.pathname) : \"\";\n    const schedule = typeof window !== \"undefined\" && typeof window.requestAnimationFrame === \"function\" ? (fn) => window.requestAnimationFrame(fn) : (fn) => fn();\n    if (dialog) {\n      adminCustomerCreateReturnPending = false;\n      adminCustomerCreateWasOpen = onListRoute;\n      const focusGen = ++adminCustomerCreateFocusGeneration;\n      schedule(() => {\n        if (mountGeneration !== mountId || adminCustomerCreateFocusGeneration !== focusGen) return;\n        if (!main || main.isConnected === false || !dialog || dialog.isConnected === false) return;\n        if (currentAdminCustomerCreateRoute() !== normalizedPath) return;\n        if (expectedPathname && typeof window !== \"undefined\" && window.location && typeof window.location.pathname === \"string\" && normalizePath(window.location.pathname) !== expectedPathname) return;\n        if (typeof main.querySelector === \"function\" && main.querySelector(\"[data-customer-create-modal] [role=dialog]\") !== dialog) return;\n        const active = typeof document !== \"undefined\" ? document.activeElement : null;\n        if (active && active !== dialog && typeof dialog.contains === \"function\" && dialog.contains(active) && isAdminCustomerCreateElementVisibleAndEnabled(active)) return;\n        const emailInput = typeof dialog.querySelector === \"function\" ? dialog.querySelector(\"#new-cust-email\") : null;\n        const target = (emailInput && isAdminCustomerCreateElementVisibleAndEnabled(emailInput)) ? emailInput : (adminCustomerCreateDialogFocusables(dialog)[0] || dialog);\n        if (target && typeof target.focus === \"function\") target.focus({ preventScroll: true });\n      });\n      return;\n    }\n    if (!onListRoute) {\n      adminCustomerCreateWasOpen = false;\n      adminCustomerCreateReturnPending = false;\n      adminCustomerCreateFocusGeneration += 1;\n      return;\n    }\n    if (!adminCustomerCreateWasOpen && !hadDialogBeforeReplace && !adminCustomerCreateReturnPending) return;\n    adminCustomerCreateWasOpen = false;\n    adminCustomerCreateReturnPending = true;\n    const focusGen = ++adminCustomerCreateFocusGeneration;\n    schedule(() => {\n      if (mountGeneration !== mountId || adminCustomerCreateFocusGeneration !== focusGen) return;\n      if (!isAdminCustomerCreateListRoute(expectedPathname) || !main || main.isConnected === false) { adminCustomerCreateReturnPending = false; return; }\n      if (typeof main.querySelector === \"function\" && main.querySelector(\"[data-customer-create-modal] [role=dialog]\")) { adminCustomerCreateReturnPending = false; return; }\n      const opener = findAdminCustomerCreateOpener(main);\n      if (opener && typeof opener.focus === \"function\") { adminCustomerCreateReturnPending = false; opener.focus({ preventScroll: true }); return; }\n      if (!(typeof main.querySelector === \"function\" && main.querySelector('article[aria-busy=\"true\"]'))) adminCustomerCreateReturnPending = false;\n    });\n  }\n\n  function setPortalTargetInert(target, opened) {"),
    ("        if (event.shiftKey && (document.activeElement === first || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }\n        else if (!event.shiftKey && (document.activeElement === last || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }\n        return;\n      }\n      const installModal = document.querySelector(\"[data-portal-install-modal]\");", "        if (event.shiftKey && (document.activeElement === first || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }\n        else if (!event.shiftKey && (document.activeElement === last || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }\n        return;\n      }\n      const customerCreateDialog = document.querySelector(\"[data-customer-create-modal] [role=dialog]\");\n      if (customerCreateDialog && event.key === \"Escape\" && !event.isComposing) {\n        event.preventDefault();\n        dispatchAdminCustomerCreateClose(\"\");\n        return;\n      }\n      if (customerCreateDialog && event.key === \"Tab\" && !event.ctrlKey && !event.metaKey && !event.altKey) {\n        handleAdminCustomerCreateDialogTab(customerCreateDialog, event);\n        return;\n      }\n      const installModal = document.querySelector(\"[data-portal-install-modal]\");"),
    ("    const replaceResult = featureCatalogRoute\n      ? motion.replace(shell, main, renderShell, { animate: false })\n      : motion.replace(shell, main, renderShell);\n    if (replaceResult && typeof replaceResult.then === \"function\") {\n      replaceResult.then(\n        () => { if (mountGeneration === mountId) restoreFocus(focus); },\n        () => { if (mountGeneration === mountId) restoreFocus(focus); }\n      );\n    } else {\n      restoreFocus(focus);\n    }", "    const hadAdminCustomerCreateDialog = Boolean(main.querySelector(\"[data-customer-create-modal] [role=dialog]\"));\n    const replaceResult = featureCatalogRoute\n      ? motion.replace(shell, main, renderShell, { animate: false })\n      : motion.replace(shell, main, renderShell);\n    if (replaceResult && typeof replaceResult.then === \"function\") {\n      replaceResult.then(\n        () => { if (mountGeneration === mountId) { restoreFocus(focus); syncAdminCustomerCreateDialog(main, actualPath, mountId, hadAdminCustomerCreateDialog); } },\n        () => { if (mountGeneration === mountId) { restoreFocus(focus); syncAdminCustomerCreateDialog(main, actualPath, mountId, hadAdminCustomerCreateDialog); } }\n      );\n    } else {\n      restoreFocus(focus);\n      syncAdminCustomerCreateDialog(main, actualPath, mountId, hadAdminCustomerCreateDialog);\n    }"),
)
_OWNED_SIGNALS = (
    'if (action === "admin-customer-create-close")', "let adminCustomerCreateFocusGeneration = 0;", "function isAdminCustomerCreateElementVisibleAndEnabled(",
    "function adminCustomerCreateDialogFocusables(", "function findAdminCustomerCreateOpener(", "function currentAdminCustomerCreateRoute(",
    "function isAdminCustomerCreateListRoute(", "function dispatchAdminCustomerCreateClose(", "function handleAdminCustomerCreateDialogTab(",
    "function syncAdminCustomerCreateDialog(", 'const customerCreateDialog = document.querySelector("[data-customer-create-modal] [role=dialog]");', "const hadAdminCustomerCreateDialog =",
)
_REGEX_KEYWORDS = frozenset({"return", "throw", "case", "default", "delete", "void", "typeof", "yield", "await", "in", "instanceof", "of", "new", "do", "else"})
_CONTROL_PAREN_KEYWORDS = frozenset({"if", "while", "for", "with"})
_REGEX_PREFIX_PUNCT = frozenset("[{,:?=!&|^~+*%<>-;")
_LINE_END_RE = re.compile(r"[\r\n]")
_STR_SINGLE_RE = re.compile(r"[\\'\r\n]")
_STR_DOUBLE_RE = re.compile(r'[\\"\r\n]')
_TEMPLATE_STOP_RE = re.compile(r"[\\`]|\$\{")
_REGEX_STOP_RE = re.compile(r"[\\/\[\]\r\n]")
_REGEX_FLAGS_RE = re.compile(r"[A-Za-z]*")
_CODE_TOKEN_RE = re.compile(r"[ \t\r\n]+|//|/\*|[A-Za-z_$][A-Za-z0-9_$]*|[0-9][0-9A-Za-z_.]*|\+\+|--|.")
_BARE_CR_RE = re.compile(r"\r(?!\n)")
_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "admin-customer-create-dialog-history.json"
_cached_raw_bytes: bytes | None = None
_cached_compiled: tuple[_CompiledRecord, ...] | None = None
_recent_successes: list[tuple[str, str, tuple[_CompiledRecord, ...], str]] = []
@dataclass(frozen=True)
class _CompiledRecord:
    old: str; old_crlf: str; new: str; new_crlf: str
    old_pattern: re.Pattern[str]; pattern: re.Pattern[str]
def _fail(reason: str) -> ValueError: return ValueError(f"{ADMIN_CUSTOMER_CREATE_DIALOG_FAILURE_PREFIX} {reason}")
def _has_owned_signal(source: str) -> bool: return any(sig in source for sig in _OWNED_SIGNALS)
def _remember_success(file: str, source: str, compiled: tuple[_CompiledRecord, ...], result: str) -> None:
    global _recent_successes
    kept = [e for e in _recent_successes if e[2] is compiled and not (e[0] == file and e[1] == source)]
    _recent_successes = [(file, source, compiled, result), *kept][:2]
def validate_admin_customer_create_dialog_fixture(data: object) -> tuple[_CompiledRecord, ...]:
    if type(data) is not dict or set(data.keys()) != {"schema", "spec_id", "base_sha", "files", "records"}: raise _fail("create-dialog fixture envelope mismatch")
    if data.get("schema") != ADMIN_CUSTOMER_CREATE_DIALOG_SCHEMA or data.get("spec_id") != ADMIN_CUSTOMER_CREATE_DIALOG_SPEC_ID or data.get("base_sha") != ADMIN_CUSTOMER_CREATE_DIALOG_BASE_SHA: raise _fail("create-dialog fixture identity mismatch")
    files = data.get("files")
    if type(files) is not list or len(files) != 1: raise _fail("create-dialog fixture files metadata mismatch")
    got, exp = files[0], ADMIN_CUSTOMER_CREATE_DIALOG_FILES[0]
    if type(got) is not dict or set(got.keys()) != {"file", "before_lf_sha256", "after_lf_sha256", "before_bytes", "record_count"} or got.get("file") != exp["file"] or got.get("before_lf_sha256") != exp["before_lf_sha256"] or got.get("after_lf_sha256") != exp["after_lf_sha256"] or type(got.get("before_bytes")) is not int or got.get("before_bytes") != exp["before_bytes"] or type(got.get("record_count")) is not int or got.get("record_count") != exp["record_count"]: raise _fail("create-dialog fixture file pin mismatch")
    records = data.get("records")
    if type(records) is not list or len(records) != len(_CANONICAL_RECORDS): raise _fail("create-dialog fixture must contain exactly 4 records")
    seen_before: set[str] = set(); seen_after: set[str] = set(); compiled: list[_CompiledRecord] = []
    for idx, rec in enumerate(records):
        if type(rec) is not dict or set(rec.keys()) != {"file", "before", "after"}: raise _fail(f"invalid create-dialog fixture record at index {idx}")
        fn, old, new = rec.get("file"), rec.get("before"), rec.get("after")
        if type(fn) is not str or type(old) is not str or type(new) is not str: raise _fail(f"create-dialog fixture record {idx} fields must be primitive strings")
        if fn != _PORTAL_FILE or not old.strip() or not new.strip() or old == new or "\r" in old or "\r" in new: raise _fail(f"create-dialog fixture record {idx} invalid contents")
        if old in seen_before or new in seen_after: raise _fail(f"duplicate create-dialog fixture record at index {idx}")
        if (old, new) != _CANONICAL_RECORDS[idx]: raise _fail(f"create-dialog fixture record {idx} canonical mismatch")
        seen_before.add(old); seen_after.add(new)
        old_pat = re.compile(r"(?:\r+\n?|\n)".join(re.escape(part) for part in old.split("\n")))
        pat = re.compile(r"(?:\r+\n?|\n)".join(re.escape(part) for part in new.split("\n")))
        compiled.append(_CompiledRecord(old, old.replace("\n", "\r\n"), new, new.replace("\n", "\r\n"), old_pat, pat))
    return tuple(compiled)
def _load_compiled() -> tuple[_CompiledRecord, ...]:
    global _cached_raw_bytes, _cached_compiled
    try:
        raw_bytes = _FIXTURE_PATH.read_bytes()
    except OSError as exc: raise _fail("cannot read create-dialog fixture") from exc
    if type(raw_bytes) is not bytes: raise _fail("create-dialog fixture read must return bytes")
    if _cached_raw_bytes is not None and _cached_raw_bytes == raw_bytes and _cached_compiled is not None: return _cached_compiled
    try:
        raw_text = raw_bytes.decode("utf-8", errors="strict")
    except UnicodeDecodeError as exc: raise _fail("create-dialog fixture is not valid UTF-8") from exc
    if _BARE_CR_RE.search(raw_text): raise _fail("create-dialog fixture contains bare CR")
    try:
        data = json.loads(raw_text.replace("\r\n", "\n"))
    except json.JSONDecodeError as exc: raise _fail("create-dialog fixture invalid JSON") from exc
    compiled = validate_admin_customer_create_dialog_fixture(data)
    _cached_raw_bytes = raw_bytes; _cached_compiled = compiled
    return compiled
def _check_line_boundaries(source: str, start: int, end: int) -> None:
    if start > 0 and source[start - 1] != "\n": raise _fail("owned modal block does not start at line boundary")
    if end < len(source):
        ch = source[end]
        if ch == "\r":
            if source[end : end + 2] != "\r\n": raise _fail("bad CR after owned modal block")
        elif ch != "\n": raise _fail("trailing text after owned modal block")
def _assert_matches_in_code_context(source: str, starts: list[int]) -> None:
    sorted_starts = sorted(starts); t_idx, mode, in_regex_class = 0, "code", False
    template_stack: list[int] = []; paren_stack: list[bool] = []
    can_start_regex, last_word, after_dot = True, "", False; i, n = 0, len(source)
    def check_skipped(next_i: int) -> None:
        if t_idx < len(sorted_starts) and sorted_starts[t_idx] < next_i: raise _fail("owned modal block is not in top-level code context")
    while i < n and t_idx < len(sorted_starts):
        if mode == "line":
            m = _LINE_END_RE.search(source, i); next_i = m.end() if m else n
            check_skipped(next_i); i = next_i; mode = "code"; continue
        if mode == "block":
            pos = source.find("*/", i); next_i = n if pos == -1 else pos + 2
            check_skipped(next_i); i = next_i; mode = "code"; continue
        if mode in ("single", "double"):
            pat = _STR_SINGLE_RE if mode == "single" else _STR_DOUBLE_RE; m = pat.search(source, i)
            if m is None: check_skipped(n); i = n; continue
            if m.group(0) == "\\": next_i = m.start() + (3 if source[m.start() + 1 : m.start() + 3] == "\r\n" else 2); check_skipped(next_i); i = next_i; continue
            next_i = m.end(); check_skipped(next_i); i = next_i; mode = "code"; continue
        if mode == "template":
            m = _TEMPLATE_STOP_RE.search(source, i)
            if m is None: check_skipped(n); i = n; continue
            tok = m.group(0)
            if tok == "\\": next_i = m.start() + (3 if source[m.start() + 1 : m.start() + 3] == "\r\n" else 2); check_skipped(next_i); i = next_i; continue
            next_i = m.end(); check_skipped(next_i); i = next_i; mode = "code"; last_word = ""; after_dot = False
            if tok == "`": can_start_regex = False
            else: template_stack.append(0); can_start_regex = True
            continue
        if mode == "regex":
            m = _REGEX_STOP_RE.search(source, i)
            if m is None: check_skipped(n); i = n; continue
            ch = m.group(0)
            if ch == "\\": next_i = m.start() + 2; check_skipped(next_i); i = next_i; continue
            next_i = m.end()
            if ch == "[": in_regex_class = True; check_skipped(next_i); i = next_i; continue
            if ch == "]": in_regex_class = False; check_skipped(next_i); i = next_i; continue
            if ch in "\r\n": check_skipped(next_i); i = next_i; mode = "code"; continue
            if ch == "/" and not in_regex_class: fm = _REGEX_FLAGS_RE.match(source, next_i); next_i = fm.end() if fm else next_i; check_skipped(next_i); i = next_i; mode = "code"; can_start_regex = False; last_word = ""; after_dot = False; continue
            check_skipped(next_i); i = next_i; continue
        m = _CODE_TOKEN_RE.match(source, i)
        if m is None: break
        tok, end = m.group(0), m.end()
        if tok[0] in " \t\r\n":
            while t_idx < len(sorted_starts) and sorted_starts[t_idx] < end:
                if template_stack: raise _fail("owned modal block is inside template expression")
                t_idx += 1
            i = end; continue
        if sorted_starts[t_idx] == i:
            if template_stack: raise _fail("owned modal block is inside template expression")
            t_idx += 1
            if t_idx >= len(sorted_starts): return
        check_skipped(end); i = end
        if tok == "//": mode = "line"
        elif tok == "/*": mode = "block"
        elif tok == "/":
            if can_start_regex: mode = "regex"; in_regex_class = False
            else: can_start_regex = True; last_word = ""; after_dot = False
        elif tok == "'": mode = "single"; can_start_regex = False; last_word = ""; after_dot = False
        elif tok == '"': mode = "double"; can_start_regex = False; last_word = ""; after_dot = False
        elif tok == "`": mode = "template"; can_start_regex = False; last_word = ""; after_dot = False
        elif tok == "{":
            if template_stack: template_stack[-1] += 1
            can_start_regex = True; last_word = ""; after_dot = False
        elif tok == "}":
            if template_stack:
                if template_stack[-1] == 0:
                    template_stack.pop(); mode = "template"; last_word = ""; after_dot = False; continue
                template_stack[-1] -= 1
            can_start_regex = True; last_word = ""; after_dot = False
        elif tok == "(": paren_stack.append(last_word in _CONTROL_PAREN_KEYWORDS); can_start_regex = True; last_word = ""; after_dot = False
        elif tok == ")": can_start_regex = paren_stack.pop() if paren_stack else False; last_word = ""; after_dot = False
        elif tok == ".": after_dot = True; last_word = ""; can_start_regex = False
        elif tok in ("++", "--"): pass
        elif tok[0].isalpha() or tok[0] in "_$":
            if after_dot: can_start_regex = False; last_word = ""; after_dot = False
            else: last_word = tok; can_start_regex = tok in _REGEX_KEYWORDS
        elif tok[0].isdigit() or tok == "]": can_start_regex = False; last_word = ""; after_dot = False
        elif tok in _REGEX_PREFIX_PUNCT: can_start_regex = True; last_word = ""; after_dot = False
        else: after_dot = False
    if t_idx != len(sorted_starts): raise _fail("owned modal block context check incomplete")
def _find_matches(source: str, rec: _CompiledRecord) -> list[tuple[int, int, str]]:
    hits: list[tuple[int, int, str]] = []; pos = 0
    while (m := rec.pattern.search(source, pos)) is not None:
        start, end = m.start(), m.end()
        _check_line_boundaries(source, start, end)
        matched = m.group(0)
        eol = "\n" if matched == rec.new else "\r\n" if matched == rec.new_crlf else None
        if eol is None: raise _fail("mixed or invalid EOL inside owned modal block")
        hits.append((start, end, eol)); pos = start + 1
    return hits
def admin_customer_create_dialog_historical_source(source: str, file: str) -> str:
    """Revert held ADMIN-CUSTOMER-CREATE-DIALOG-20261219 portal.js hunks back to BASE 379."""
    if type(source) is not str or type(file) is not str: raise TypeError(f"{ADMIN_CUSTOMER_CREATE_DIALOG_FAILURE_PREFIX} source and file must be primitive strings")
    if file != _PORTAL_FILE or source == "" or not _has_owned_signal(source): return source
    compiled = _load_compiled()
    for idx, entry in enumerate(_recent_successes):
        if entry[0] == file and entry[1] == source and entry[2] is compiled:
            if idx != 0: _recent_successes.insert(0, _recent_successes.pop(idx))
            return entry[3]
    chosen: list[tuple[_CompiledRecord, int, int, str]] = []; total_hits = 0
    for rec in compiled:
        if rec.old_pattern.search(source) is not None: raise _fail("mixed old and new owned modal block")
        hits = _find_matches(source, rec); total_hits += len(hits)
        if len(hits) == 1: chosen.append((rec, *hits[0]))
    if len(chosen) != len(compiled) or total_hits != len(compiled): raise _fail("partial, missing, or duplicate owned modal postimages")
    eols = {eol for _, _, _, eol in chosen}
    if len(eols) != 1: raise _fail("mixed EOL across owned modal records")
    for idx in range(1, len(chosen)):
        if chosen[idx][1] < chosen[idx - 1][2]: raise _fail("out-of-order or overlapping owned modal postimages")
    _assert_matches_in_code_context(source, [c[1] for c in chosen])
    chosen_eol = next(iter(eols)); out = source
    for rec, start, end, _eol in reversed(chosen): out = out[:start] + (rec.old_crlf if chosen_eol == "\r\n" else rec.old) + out[end:]
    if _has_owned_signal(out): raise _fail("residual owned modal signal after inversion")
    _remember_success(file, source, compiled, out)
    return out
