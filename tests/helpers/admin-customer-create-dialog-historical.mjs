import fs from "node:fs";

export const ADMIN_CUSTOMER_CREATE_DIALOG_FAILURE_PREFIX = "FAIL:";
export const ADMIN_CUSTOMER_CREATE_DIALOG_SCHEMA = "admin-customer-create-dialog-history.v1";
export const ADMIN_CUSTOMER_CREATE_DIALOG_SPEC_ID = "ADMIN-CUSTOMER-CREATE-DIALOG-20261219";
export const ADMIN_CUSTOMER_CREATE_DIALOG_BASE_SHA = "379e8a6b662048c9d180cdf4f800929bb137501f";
const PORTAL_FILE = "static/portal/portal.js";
export const ADMIN_CUSTOMER_CREATE_DIALOG_FILES = Object.freeze([
  Object.freeze({
    file: PORTAL_FILE,
    before_lf_sha256: "01a31bec47cd6c5019efe81c0de715e8690eeccdac7eabf26060c92fe86157b9",
    after_lf_sha256: "b7df0788974e09b6d788fd03d64c0e09ff4d29ba7fe45b3412adebd622283ea6",
    before_bytes: 4621142,
    record_count: 4,
  }),
]);
const CANONICAL_RECORDS = Object.freeze([
  Object.freeze({
    before: "    if (action === \"apply-canonical-draft\") {\n      applyCanonicalDraftToForm(\n        source.getAttribute(\"data-canonical-route\") || context.path,\n        source.getAttribute(\"data-canonical-field\") || \"\",\n        source.getAttribute(\"data-canonical-text\") || \"\"\n      );\n      return;\n    }\n    const confirmation = source.getAttribute(\"data-portal-confirm\") || \"\";",
    after: "    if (action === \"apply-canonical-draft\") {\n      applyCanonicalDraftToForm(\n        source.getAttribute(\"data-canonical-route\") || context.path,\n        source.getAttribute(\"data-canonical-field\") || \"\",\n        source.getAttribute(\"data-canonical-text\") || \"\"\n      );\n      return;\n    }\n    if (action === \"admin-customer-create-close\") {\n      dispatchAdminCustomerCreateClose(source.getAttribute(\"data-portal-route\") || (context && context.path) || \"\");\n      return;\n    }\n    const confirmation = source.getAttribute(\"data-portal-confirm\") || \"\";",
  }),
  Object.freeze({
    before: "      const fallback = main && main.querySelector('[data-portal-action=\"admin-manual-topup-filter\"][aria-pressed=\"true\"]');\n      if (fallback && typeof fallback.focus === \"function\") fallback.focus({ preventScroll: true });\n    });\n  }\n\n  function setPortalTargetInert(target, opened) {",
    after: "      const fallback = main && main.querySelector('[data-portal-action=\"admin-manual-topup-filter\"][aria-pressed=\"true\"]');\n      if (fallback && typeof fallback.focus === \"function\") fallback.focus({ preventScroll: true });\n    });\n  }\n\n  let adminCustomerCreateFocusGeneration = 0;\n  let adminCustomerCreateWasOpen = false;\n  let adminCustomerCreateReturnPending = false;\n\n  function isAdminCustomerCreateElementVisibleAndEnabled(element) {\n    if (!element || element.isConnected === false || element.disabled || element.hidden || element.inert) return false;\n    if (typeof element.hasAttribute === \"function\" && (element.hasAttribute(\"disabled\") || element.hasAttribute(\"hidden\"))) return false;\n    if (typeof element.getAttribute === \"function\") {\n      if (element.getAttribute(\"aria-hidden\") === \"true\" || element.getAttribute(\"aria-disabled\") === \"true\") return false;\n      if (String(element.tagName || \"\").toUpperCase() === \"INPUT\" && String(element.getAttribute(\"type\") || \"\").toLowerCase() === \"hidden\") return false;\n      const rawTabIndex = element.getAttribute(\"tabindex\");\n      if (rawTabIndex !== null && rawTabIndex !== \"\" && Number(rawTabIndex) < 0) return false;\n    }\n    if (typeof element.closest === \"function\" && element.closest('[hidden], [aria-hidden=\"true\"], [inert]')) return false;\n    if (typeof window !== \"undefined\" && typeof window.getComputedStyle === \"function\") {\n      try {\n        const style = window.getComputedStyle(element);\n        if (style && (style.display === \"none\" || style.visibility === \"hidden\" || style.visibility === \"collapse\")) return false;\n      } catch (_) { /* ignore non-element stubs */ }\n    }\n    if (typeof element.getClientRects === \"function\" && element.getClientRects().length === 0) return false;\n    return true;\n  }\n\n  function adminCustomerCreateDialogFocusables(dialog) {\n    if (!dialog || typeof dialog.querySelectorAll !== \"function\") return [];\n    return Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=\"hidden\"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])'))\n      .filter(isAdminCustomerCreateElementVisibleAndEnabled);\n  }\n\n  function findAdminCustomerCreateOpener(main) {\n    if (!main || typeof main.querySelectorAll !== \"function\") return null;\n    return Array.from(main.querySelectorAll('[data-portal-action=\"admin-customer-create-open\"]'))\n      .find(isAdminCustomerCreateElementVisibleAndEnabled) || null;\n  }\n\n  function currentAdminCustomerCreateRoute() {\n    const bootstrap = typeof getBootstrap === \"function\" ? getBootstrap() : null;\n    return normalizePath((bootstrap && bootstrap.path) || (typeof window !== \"undefined\" && window.location ? window.location.pathname : \"\"));\n  }\n\n  function isAdminCustomerCreateListRoute(expectedPathname) {\n    if (currentAdminCustomerCreateRoute() !== \"/admin/customers\") return false;\n    if (expectedPathname && typeof window !== \"undefined\" && window.location && typeof window.location.pathname === \"string\") {\n      return normalizePath(window.location.pathname) === expectedPathname;\n    }\n    return true;\n  }\n\n  function dispatchAdminCustomerCreateClose(route) {\n    const bootstrap = !route && typeof getBootstrap === \"function\" ? getBootstrap() : null;\n    const closeRoute = route || (bootstrap && bootstrap.path) || \"/admin/customers\";\n    window.dispatchEvent(new CustomEvent(ACTION_EVENT, {\n      detail: Object.freeze({ action: \"admin-customer-create-close\", route: closeRoute, fields: Object.freeze({}) })\n    }));\n  }\n\n  function handleAdminCustomerCreateDialogTab(dialog, event) {\n    if (!dialog || !event) return false;\n    const focusables = adminCustomerCreateDialogFocusables(dialog);\n    if (!focusables.length) {\n      event.preventDefault();\n      if (typeof dialog.focus === \"function\") dialog.focus({ preventScroll: true });\n      return true;\n    }\n    const first = focusables[0];\n    const last = focusables[focusables.length - 1];\n    const active = typeof document !== \"undefined\" ? document.activeElement : null;\n    const activeIndex = active && typeof dialog.contains === \"function\" && dialog.contains(active) ? focusables.indexOf(active) : -1;\n    if (event.shiftKey && activeIndex <= 0) {\n      event.preventDefault();\n      if (typeof last.focus === \"function\") last.focus({ preventScroll: true });\n      return true;\n    }\n    if (!event.shiftKey && (activeIndex === -1 || activeIndex === focusables.length - 1)) {\n      event.preventDefault();\n      if (typeof first.focus === \"function\") first.focus({ preventScroll: true });\n      return true;\n    }\n    return false;\n  }\n\n  function syncAdminCustomerCreateDialog(main, actualPath, mountId, hadDialogBeforeReplace) {\n    const dialog = main && typeof main.querySelector === \"function\" ? main.querySelector(\"[data-customer-create-modal] [role=dialog]\") : null;\n    const normalizedPath = normalizePath(actualPath || \"\");\n    const onListRoute = normalizedPath === \"/admin/customers\";\n    const expectedPathname = typeof window !== \"undefined\" && window.location && typeof window.location.pathname === \"string\" ? normalizePath(window.location.pathname) : \"\";\n    const schedule = typeof window !== \"undefined\" && typeof window.requestAnimationFrame === \"function\" ? (fn) => window.requestAnimationFrame(fn) : (fn) => fn();\n    if (dialog) {\n      adminCustomerCreateReturnPending = false;\n      adminCustomerCreateWasOpen = onListRoute;\n      const focusGen = ++adminCustomerCreateFocusGeneration;\n      schedule(() => {\n        if (mountGeneration !== mountId || adminCustomerCreateFocusGeneration !== focusGen) return;\n        if (!main || main.isConnected === false || !dialog || dialog.isConnected === false) return;\n        if (currentAdminCustomerCreateRoute() !== normalizedPath) return;\n        if (expectedPathname && typeof window !== \"undefined\" && window.location && typeof window.location.pathname === \"string\" && normalizePath(window.location.pathname) !== expectedPathname) return;\n        if (typeof main.querySelector === \"function\" && main.querySelector(\"[data-customer-create-modal] [role=dialog]\") !== dialog) return;\n        const active = typeof document !== \"undefined\" ? document.activeElement : null;\n        if (active && active !== dialog && typeof dialog.contains === \"function\" && dialog.contains(active) && isAdminCustomerCreateElementVisibleAndEnabled(active)) return;\n        const emailInput = typeof dialog.querySelector === \"function\" ? dialog.querySelector(\"#new-cust-email\") : null;\n        const target = (emailInput && isAdminCustomerCreateElementVisibleAndEnabled(emailInput)) ? emailInput : (adminCustomerCreateDialogFocusables(dialog)[0] || dialog);\n        if (target && typeof target.focus === \"function\") target.focus({ preventScroll: true });\n      });\n      return;\n    }\n    if (!onListRoute) {\n      adminCustomerCreateWasOpen = false;\n      adminCustomerCreateReturnPending = false;\n      adminCustomerCreateFocusGeneration += 1;\n      return;\n    }\n    if (!adminCustomerCreateWasOpen && !hadDialogBeforeReplace && !adminCustomerCreateReturnPending) return;\n    adminCustomerCreateWasOpen = false;\n    adminCustomerCreateReturnPending = true;\n    const focusGen = ++adminCustomerCreateFocusGeneration;\n    schedule(() => {\n      if (mountGeneration !== mountId || adminCustomerCreateFocusGeneration !== focusGen) return;\n      if (!isAdminCustomerCreateListRoute(expectedPathname) || !main || main.isConnected === false) { adminCustomerCreateReturnPending = false; return; }\n      if (typeof main.querySelector === \"function\" && main.querySelector(\"[data-customer-create-modal] [role=dialog]\")) { adminCustomerCreateReturnPending = false; return; }\n      const opener = findAdminCustomerCreateOpener(main);\n      if (opener && typeof opener.focus === \"function\") { adminCustomerCreateReturnPending = false; opener.focus({ preventScroll: true }); return; }\n      if (!(typeof main.querySelector === \"function\" && main.querySelector('article[aria-busy=\"true\"]'))) adminCustomerCreateReturnPending = false;\n    });\n  }\n\n  function setPortalTargetInert(target, opened) {",
  }),
  Object.freeze({
    before: "        if (event.shiftKey && (document.activeElement === first || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }\n        else if (!event.shiftKey && (document.activeElement === last || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }\n        return;\n      }\n      const installModal = document.querySelector(\"[data-portal-install-modal]\");",
    after: "        if (event.shiftKey && (document.activeElement === first || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }\n        else if (!event.shiftKey && (document.activeElement === last || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }\n        return;\n      }\n      const customerCreateDialog = document.querySelector(\"[data-customer-create-modal] [role=dialog]\");\n      if (customerCreateDialog && event.key === \"Escape\" && !event.isComposing) {\n        event.preventDefault();\n        dispatchAdminCustomerCreateClose(\"\");\n        return;\n      }\n      if (customerCreateDialog && event.key === \"Tab\" && !event.ctrlKey && !event.metaKey && !event.altKey) {\n        handleAdminCustomerCreateDialogTab(customerCreateDialog, event);\n        return;\n      }\n      const installModal = document.querySelector(\"[data-portal-install-modal]\");",
  }),
  Object.freeze({
    before: "    const replaceResult = featureCatalogRoute\n      ? motion.replace(shell, main, renderShell, { animate: false })\n      : motion.replace(shell, main, renderShell);\n    if (replaceResult && typeof replaceResult.then === \"function\") {\n      replaceResult.then(\n        () => { if (mountGeneration === mountId) restoreFocus(focus); },\n        () => { if (mountGeneration === mountId) restoreFocus(focus); }\n      );\n    } else {\n      restoreFocus(focus);\n    }",
    after: "    const hadAdminCustomerCreateDialog = Boolean(main.querySelector(\"[data-customer-create-modal] [role=dialog]\"));\n    const replaceResult = featureCatalogRoute\n      ? motion.replace(shell, main, renderShell, { animate: false })\n      : motion.replace(shell, main, renderShell);\n    if (replaceResult && typeof replaceResult.then === \"function\") {\n      replaceResult.then(\n        () => { if (mountGeneration === mountId) { restoreFocus(focus); syncAdminCustomerCreateDialog(main, actualPath, mountId, hadAdminCustomerCreateDialog); } },\n        () => { if (mountGeneration === mountId) { restoreFocus(focus); syncAdminCustomerCreateDialog(main, actualPath, mountId, hadAdminCustomerCreateDialog); } }\n      );\n    } else {\n      restoreFocus(focus);\n      syncAdminCustomerCreateDialog(main, actualPath, mountId, hadAdminCustomerCreateDialog);\n    }",
  }),
]);
const OWNED_SIGNALS = Object.freeze([
  'if (action === "admin-customer-create-close")',
  "let adminCustomerCreateFocusGeneration = 0;",
  "function isAdminCustomerCreateElementVisibleAndEnabled(",
  "function adminCustomerCreateDialogFocusables(",
  "function findAdminCustomerCreateOpener(",
  "function currentAdminCustomerCreateRoute(",
  "function isAdminCustomerCreateListRoute(",
  "function dispatchAdminCustomerCreateClose(",
  "function handleAdminCustomerCreateDialogTab(",
  "function syncAdminCustomerCreateDialog(",
  'const customerCreateDialog = document.querySelector("[data-customer-create-modal] [role=dialog]");',
  "const hadAdminCustomerCreateDialog =",
]);
const REGEX_KEYWORDS = new Set(["return", "throw", "case", "default", "delete", "void", "typeof", "yield", "await", "in", "instanceof", "of", "new", "do", "else"]);
const CONTROL_PAREN_KEYWORDS = new Set(["if", "while", "for", "with"]);
const FIXTURE_URL = new URL("../fixtures/admin-customer-create-dialog-history.json", import.meta.url);
const fail = (reason) => new Error(`${ADMIN_CUSTOMER_CREATE_DIALOG_FAILURE_PREFIX} ${reason}`);
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasOwnedSignal = (source) => OWNED_SIGNALS.some((sig) => source.includes(sig));
const hasExactKeys = (obj, expected) => Object.keys(obj).length === expected.length && expected.every((k) => Object.prototype.hasOwnProperty.call(obj, k));
let cachedRaw = null;
let cachedCompiled = null;
let recentSuccesses = [];
function rememberSuccess(file, source, compiled, result) {
  const kept = recentSuccesses.filter((entry) => entry.compiled === compiled && !(entry.file === file && entry.source === source));
  recentSuccesses = [{ file, source, compiled, result }, ...kept].slice(0, 2);
}
export function validateAdminCustomerCreateDialogFixture(data) {
  if (!data || typeof data !== "object" || Array.isArray(data) || !hasExactKeys(data, ["schema", "spec_id", "base_sha", "files", "records"])) {
    throw fail("create-dialog fixture envelope mismatch");
  }
  if (data.schema !== ADMIN_CUSTOMER_CREATE_DIALOG_SCHEMA || data.spec_id !== ADMIN_CUSTOMER_CREATE_DIALOG_SPEC_ID || data.base_sha !== ADMIN_CUSTOMER_CREATE_DIALOG_BASE_SHA) {
    throw fail("create-dialog fixture identity mismatch");
  }
  const exp = ADMIN_CUSTOMER_CREATE_DIALOG_FILES[0];
  if (!Array.isArray(data.files) || data.files.length !== 1) throw fail("create-dialog fixture files metadata mismatch");
  const got = data.files[0];
  if (
    !got || typeof got !== "object" || Array.isArray(got) ||
    !hasExactKeys(got, ["file", "before_lf_sha256", "after_lf_sha256", "before_bytes", "record_count"]) ||
    got.file !== exp.file || got.before_lf_sha256 !== exp.before_lf_sha256 ||
    got.after_lf_sha256 !== exp.after_lf_sha256 || !Number.isInteger(got.before_bytes) ||
    got.before_bytes !== exp.before_bytes || !Number.isInteger(got.record_count) || got.record_count !== exp.record_count
  ) throw fail("create-dialog fixture file pin mismatch");
  if (!Array.isArray(data.records) || data.records.length !== CANONICAL_RECORDS.length) {
    throw fail("create-dialog fixture must contain exactly 4 records");
  }
  const seenBefore = new Set(), seenAfter = new Set(), compiled = [];
  for (let i = 0; i < data.records.length; i += 1) {
    const rec = data.records[i];
    if (!rec || typeof rec !== "object" || Array.isArray(rec) || !hasExactKeys(rec, ["file", "before", "after"])) {
      throw fail(`invalid create-dialog fixture record at index ${i}`);
    }
    const { file, before, after } = rec;
    if (typeof file !== "string" || typeof before !== "string" || typeof after !== "string") {
      throw fail(`create-dialog fixture record ${i} fields must be primitive strings`);
    }
    if (file !== PORTAL_FILE || !before.trim() || !after.trim() || before === after || before.includes("\r") || after.includes("\r")) {
      throw fail(`create-dialog fixture record ${i} invalid contents`);
    }
    if (seenBefore.has(before) || seenAfter.has(after)) throw fail(`duplicate create-dialog fixture record at index ${i}`);
    if (before !== CANONICAL_RECORDS[i].before || after !== CANONICAL_RECORDS[i].after) {
      throw fail(`create-dialog fixture record ${i} canonical mismatch`);
    }
    seenBefore.add(before); seenAfter.add(after);
    compiled.push({
      old: before, oldCrlf: before.replace(/\n/g, "\r\n"),
      new: after, newCrlf: after.replace(/\n/g, "\r\n"),
      oldPattern: new RegExp(before.split("\n").map(escapeRegex).join("(?:\\r+\\n?|\\n)"), "g"),
      pattern: new RegExp(after.split("\n").map(escapeRegex).join("(?:\\r+\\n?|\\n)"), "g"),
    });
  }
  return compiled;
}
function loadCompiled() {
  let rawBytes;
  try { rawBytes = fs.readFileSync(FIXTURE_URL); } catch { throw fail("cannot read create-dialog fixture"); }
  if (!(rawBytes instanceof Uint8Array)) throw fail("create-dialog fixture read must return bytes");
  if (cachedRaw && Buffer.compare(cachedRaw, rawBytes) === 0 && cachedCompiled) return cachedCompiled;
  let rawText;
  try { rawText = new TextDecoder("utf-8", { fatal: true }).decode(rawBytes); } catch { throw fail("create-dialog fixture is not valid UTF-8"); }
  if (/\r(?!\n)/.test(rawText)) throw fail("create-dialog fixture contains bare CR");
  let data;
  try { data = JSON.parse(rawText.replace(/\r\n/g, "\n")); } catch { throw fail("create-dialog fixture invalid JSON"); }
  const compiled = validateAdminCustomerCreateDialogFixture(data);
  cachedRaw = rawBytes; cachedCompiled = compiled;
  return compiled;
}
function checkLineBoundaries(source, start, end) {
  if (start > 0 && source[start - 1] !== "\n") throw fail("owned modal block does not start at line boundary");
  if (end < source.length) {
    const ch = source[end];
    if (ch === "\r") { if (source[end + 1] !== "\n") throw fail("bad CR after owned modal block"); }
    else if (ch !== "\n") throw fail("trailing text after owned modal block");
  }
}
function assertMatchesInCodeContext(source, starts) {
  const sorted = [...starts].sort((a, b) => a - b);
  let tIdx = 0, mode = "code", inRegexClass = false, canStartRegex = true, lastWord = "", afterDot = false, i = 0;
  const templateStack = [], parenStack = [], n = source.length;
  const checkSkipped = (nextI) => {
    if (tIdx < sorted.length && sorted[tIdx] < nextI) throw fail("owned modal block is not in top-level code context");
  };
  const skipEsc = (idx) => (source.charCodeAt(idx + 1) === 13 && source.charCodeAt(idx + 2) === 10) ? idx + 3 : idx + 2;
  while (i < n && tIdx < sorted.length) {
    const ch = source.charCodeAt(i);
    if (mode === "line") {
      const nl = source.indexOf("\n", i), cr = source.indexOf("\r", i);
      const nextI = nl === -1 ? (cr === -1 ? n : cr + 1) : (cr === -1 || nl < cr ? nl + 1 : cr + 1);
      checkSkipped(nextI); i = nextI; mode = "code"; continue;
    }
    if (mode === "block") {
      const end = source.indexOf("*/", i), nextI = end === -1 ? n : end + 2;
      checkSkipped(nextI); i = nextI; mode = "code"; continue;
    }
    if (mode === "single" || mode === "double") {
      const q = mode === "single" ? 39 : 34;
      if (ch === 92) { const nextI = skipEsc(i); checkSkipped(nextI); i = nextI; continue; }
      checkSkipped(i + 1); i += 1; if (ch === q || ch === 10 || ch === 13) mode = "code"; continue;
    }
    if (mode === "template") {
      if (ch === 92) { const nextI = skipEsc(i); checkSkipped(nextI); i = nextI; continue; }
      if (ch === 96) { checkSkipped(i + 1); i += 1; mode = "code"; canStartRegex = false; lastWord = ""; afterDot = false; continue; }
      if (ch === 36 && source.charCodeAt(i + 1) === 123) {
        templateStack.push(0); checkSkipped(i + 2); i += 2; mode = "code"; canStartRegex = true; lastWord = ""; afterDot = false; continue;
      }
      checkSkipped(i + 1); i += 1; continue;
    }
    if (mode === "regex") {
      if (ch === 92) { checkSkipped(i + 2); i += 2; continue; }
      if (ch === 91) { inRegexClass = true; checkSkipped(i + 1); i += 1; continue; }
      if (ch === 93) { inRegexClass = false; checkSkipped(i + 1); i += 1; continue; }
      if (ch === 10 || ch === 13) { checkSkipped(i + 1); i += 1; mode = "code"; continue; }
      if (ch === 47 && !inRegexClass) {
        let nextI = i + 1;
        while (nextI < n && ((source.charCodeAt(nextI) >= 97 && source.charCodeAt(nextI) <= 122) || (source.charCodeAt(nextI) >= 65 && source.charCodeAt(nextI) <= 90))) nextI += 1;
        checkSkipped(nextI); i = nextI; mode = "code"; canStartRegex = false; lastWord = ""; afterDot = false; continue;
      }
      checkSkipped(i + 1); i += 1; continue;
    }
    if (sorted[tIdx] === i) {
      if (templateStack.length !== 0) throw fail("owned modal block is inside template expression");
      tIdx += 1; if (tIdx >= sorted.length) return;
    }
    if (ch === 32 || ch === 9 || ch === 10 || ch === 13) { i += 1; continue; }
    if (ch === 47) {
      const next = source.charCodeAt(i + 1);
      if (next === 47) { checkSkipped(i + 2); i += 2; mode = "line"; continue; }
      if (next === 42) { checkSkipped(i + 2); i += 2; mode = "block"; continue; }
      if (canStartRegex) { checkSkipped(i + 1); i += 1; mode = "regex"; inRegexClass = false; continue; }
      canStartRegex = true; lastWord = ""; afterDot = false; i += 1; continue;
    }
    if (ch === 39 || ch === 34 || ch === 96) {
      mode = ch === 39 ? "single" : ch === 34 ? "double" : "template";
      canStartRegex = false; lastWord = ""; afterDot = false; i += 1; continue;
    }
    if (ch === 123) { if (templateStack.length) templateStack[templateStack.length - 1] += 1; canStartRegex = true; lastWord = ""; afterDot = false; i += 1; continue; }
    if (ch === 125) {
      if (templateStack.length) {
        if (templateStack[templateStack.length - 1] === 0) { templateStack.pop(); mode = "template"; lastWord = ""; afterDot = false; i += 1; continue; }
        templateStack[templateStack.length - 1] -= 1;
      }
      canStartRegex = true; lastWord = ""; afterDot = false; i += 1; continue;
    }
    if (ch === 40) { parenStack.push(CONTROL_PAREN_KEYWORDS.has(lastWord)); canStartRegex = true; lastWord = ""; afterDot = false; i += 1; continue; }
    if (ch === 41) { canStartRegex = parenStack.length ? parenStack.pop() : false; lastWord = ""; afterDot = false; i += 1; continue; }
    if (ch === 46) { afterDot = true; lastWord = ""; canStartRegex = false; i += 1; continue; }
    if (ch === 43 || ch === 45) {
      if (source.charCodeAt(i + 1) === ch) { checkSkipped(i + 2); i += 2; continue; }
      canStartRegex = true; lastWord = ""; afterDot = false; i += 1; continue;
    }
    if ((ch >= 65 && ch <= 90) || (ch >= 97 && ch <= 122) || ch === 95 || ch === 36) {
      let end = i + 1;
      while (end < n) {
        const wc = source.charCodeAt(end);
        if ((wc >= 65 && wc <= 90) || (wc >= 97 && wc <= 122) || (wc >= 48 && wc <= 57) || wc === 95 || wc === 36) end += 1; else break;
      }
      const word = source.slice(i, end); checkSkipped(end);
      if (afterDot) { canStartRegex = false; lastWord = ""; afterDot = false; } else { lastWord = word; canStartRegex = REGEX_KEYWORDS.has(word); }
      i = end; continue;
    }
    if (ch >= 48 && ch <= 57) {
      let end = i + 1;
      while (end < n) {
        const dc = source.charCodeAt(end);
        if ((dc >= 48 && dc <= 57) || dc === 46 || dc === 95 || (dc >= 65 && dc <= 90) || (dc >= 97 && dc <= 122)) end += 1; else break;
      }
      checkSkipped(end); canStartRegex = false; lastWord = ""; afterDot = false; i = end; continue;
    }
    if (ch === 93) { canStartRegex = false; lastWord = ""; afterDot = false; i += 1; continue; }
    if (ch === 91 || ch === 44 || ch === 59 || ch === 58 || ch === 63 || ch === 61 || ch === 33 || ch === 38 || ch === 124 || ch === 94 || ch === 126 || ch === 42 || ch === 37 || ch === 60 || ch === 62) {
      canStartRegex = true; lastWord = ""; afterDot = false; i += 1; continue;
    }
    afterDot = false; i += 1;
  }
  if (tIdx !== sorted.length) throw fail("owned modal block context check incomplete");
}
function findMatches(source, rec) {
  const hits = [];
  rec.pattern.lastIndex = 0;
  let m;
  while ((m = rec.pattern.exec(source)) !== null) {
    const start = m.index, end = start + m[0].length;
    checkLineBoundaries(source, start, end);
    const eol = m[0] === rec.new ? "\n" : m[0] === rec.newCrlf ? "\r\n" : null;
    if (eol === null) throw fail("mixed or invalid EOL inside owned modal block");
    hits.push({ start, end, eol });
    rec.pattern.lastIndex = start + 1;
  }
  return hits;
}
function hasOldMatch(source, rec) {
  rec.oldPattern.lastIndex = 0;
  return rec.oldPattern.exec(source) !== null;
}
export function adminCustomerCreateDialogHistoricalSource(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${ADMIN_CUSTOMER_CREATE_DIALOG_FAILURE_PREFIX} source and file must be primitive strings`);
  }
  if (file !== PORTAL_FILE || source === "" || !hasOwnedSignal(source)) return source;
  const compiled = loadCompiled();
  for (let i = 0; i < recentSuccesses.length; i += 1) {
    const entry = recentSuccesses[i];
    if (entry.file === file && entry.source === source && entry.compiled === compiled) {
      if (i !== 0) { recentSuccesses.splice(i, 1); recentSuccesses.unshift(entry); }
      return entry.result;
    }
  }
  const chosen = [];
  let totalHits = 0;
  for (const rec of compiled) {
    if (hasOldMatch(source, rec)) throw fail("mixed old and new owned modal block");
    const hits = findMatches(source, rec);
    totalHits += hits.length;
    if (hits.length === 1) chosen.push({ rec, ...hits[0] });
  }
  if (chosen.length !== compiled.length || totalHits !== compiled.length) {
    throw fail("partial, missing, or duplicate owned modal postimages");
  }
  const eols = new Set(chosen.map((c) => c.eol));
  if (eols.size !== 1) throw fail("mixed EOL across owned modal records");
  for (let i = 1; i < chosen.length; i += 1) {
    if (chosen[i].start < chosen[i - 1].end) throw fail("out-of-order or overlapping owned modal postimages");
  }
  assertMatchesInCodeContext(source, chosen.map((c) => c.start));
  const chosenEol = [...eols][0];
  let out = source;
  for (let i = chosen.length - 1; i >= 0; i -= 1) {
    const { rec, start, end } = chosen[i];
    out = out.slice(0, start) + (chosenEol === "\r\n" ? rec.oldCrlf : rec.old) + out.slice(end);
  }
  if (hasOwnedSignal(out)) throw fail("residual owned modal signal after inversion");
  rememberSuccess(file, source, compiled, out);
  return out;
}
