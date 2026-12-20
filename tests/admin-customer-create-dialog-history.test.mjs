import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  ADMIN_CUSTOMER_CREATE_DIALOG_BASE_SHA,
  ADMIN_CUSTOMER_CREATE_DIALOG_FAILURE_PREFIX,
  ADMIN_CUSTOMER_CREATE_DIALOG_FILES,
  adminCustomerCreateDialogHistoricalSource,
  validateAdminCustomerCreateDialogFixture,
} from "./helpers/admin-customer-create-dialog-historical.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORTAL_FILE = "static/portal/portal.js";
const fixtureUrl = new URL("./fixtures/admin-customer-create-dialog-history.json", import.meta.url);
const rawFixtureBytes = fs.readFileSync(fixtureUrl);
const rawFixtureLf = rawFixtureBytes.toString("utf8").replace(/\r\n/g, "\n");
const fixture = JSON.parse(rawFixtureLf);
const EDITS = [
  {
    file: PORTAL_FILE,
    old: "    if (action === \"apply-canonical-draft\") {\n      applyCanonicalDraftToForm(\n        source.getAttribute(\"data-canonical-route\") || context.path,\n        source.getAttribute(\"data-canonical-field\") || \"\",\n        source.getAttribute(\"data-canonical-text\") || \"\"\n      );\n      return;\n    }\n    const confirmation = source.getAttribute(\"data-portal-confirm\") || \"\";",
    new: "    if (action === \"apply-canonical-draft\") {\n      applyCanonicalDraftToForm(\n        source.getAttribute(\"data-canonical-route\") || context.path,\n        source.getAttribute(\"data-canonical-field\") || \"\",\n        source.getAttribute(\"data-canonical-text\") || \"\"\n      );\n      return;\n    }\n    if (action === \"admin-customer-create-close\") {\n      dispatchAdminCustomerCreateClose(source.getAttribute(\"data-portal-route\") || (context && context.path) || \"\");\n      return;\n    }\n    const confirmation = source.getAttribute(\"data-portal-confirm\") || \"\";",
  },
  {
    file: PORTAL_FILE,
    old: "      const fallback = main && main.querySelector('[data-portal-action=\"admin-manual-topup-filter\"][aria-pressed=\"true\"]');\n      if (fallback && typeof fallback.focus === \"function\") fallback.focus({ preventScroll: true });\n    });\n  }\n\n  function setPortalTargetInert(target, opened) {",
    new: "      const fallback = main && main.querySelector('[data-portal-action=\"admin-manual-topup-filter\"][aria-pressed=\"true\"]');\n      if (fallback && typeof fallback.focus === \"function\") fallback.focus({ preventScroll: true });\n    });\n  }\n\n  let adminCustomerCreateFocusGeneration = 0;\n  let adminCustomerCreateWasOpen = false;\n  let adminCustomerCreateReturnPending = false;\n\n  function isAdminCustomerCreateElementVisibleAndEnabled(element) {\n    if (!element || element.isConnected === false || element.disabled || element.hidden || element.inert) return false;\n    if (typeof element.hasAttribute === \"function\" && (element.hasAttribute(\"disabled\") || element.hasAttribute(\"hidden\"))) return false;\n    if (typeof element.getAttribute === \"function\") {\n      if (element.getAttribute(\"aria-hidden\") === \"true\" || element.getAttribute(\"aria-disabled\") === \"true\") return false;\n      if (String(element.tagName || \"\").toUpperCase() === \"INPUT\" && String(element.getAttribute(\"type\") || \"\").toLowerCase() === \"hidden\") return false;\n      const rawTabIndex = element.getAttribute(\"tabindex\");\n      if (rawTabIndex !== null && rawTabIndex !== \"\" && Number(rawTabIndex) < 0) return false;\n    }\n    if (typeof element.closest === \"function\" && element.closest('[hidden], [aria-hidden=\"true\"], [inert]')) return false;\n    if (typeof window !== \"undefined\" && typeof window.getComputedStyle === \"function\") {\n      try {\n        const style = window.getComputedStyle(element);\n        if (style && (style.display === \"none\" || style.visibility === \"hidden\" || style.visibility === \"collapse\")) return false;\n      } catch (_) { /* ignore non-element stubs */ }\n    }\n    if (typeof element.getClientRects === \"function\" && element.getClientRects().length === 0) return false;\n    return true;\n  }\n\n  function adminCustomerCreateDialogFocusables(dialog) {\n    if (!dialog || typeof dialog.querySelectorAll !== \"function\") return [];\n    return Array.from(dialog.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]):not([type=\"hidden\"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex=\"-1\"])'))\n      .filter(isAdminCustomerCreateElementVisibleAndEnabled);\n  }\n\n  function findAdminCustomerCreateOpener(main) {\n    if (!main || typeof main.querySelectorAll !== \"function\") return null;\n    return Array.from(main.querySelectorAll('[data-portal-action=\"admin-customer-create-open\"]'))\n      .find(isAdminCustomerCreateElementVisibleAndEnabled) || null;\n  }\n\n  function currentAdminCustomerCreateRoute() {\n    const bootstrap = typeof getBootstrap === \"function\" ? getBootstrap() : null;\n    return normalizePath((bootstrap && bootstrap.path) || (typeof window !== \"undefined\" && window.location ? window.location.pathname : \"\"));\n  }\n\n  function isAdminCustomerCreateListRoute(expectedPathname) {\n    if (currentAdminCustomerCreateRoute() !== \"/admin/customers\") return false;\n    if (expectedPathname && typeof window !== \"undefined\" && window.location && typeof window.location.pathname === \"string\") {\n      return normalizePath(window.location.pathname) === expectedPathname;\n    }\n    return true;\n  }\n\n  function dispatchAdminCustomerCreateClose(route) {\n    const bootstrap = !route && typeof getBootstrap === \"function\" ? getBootstrap() : null;\n    const closeRoute = route || (bootstrap && bootstrap.path) || \"/admin/customers\";\n    window.dispatchEvent(new CustomEvent(ACTION_EVENT, {\n      detail: Object.freeze({ action: \"admin-customer-create-close\", route: closeRoute, fields: Object.freeze({}) })\n    }));\n  }\n\n  function handleAdminCustomerCreateDialogTab(dialog, event) {\n    if (!dialog || !event) return false;\n    const focusables = adminCustomerCreateDialogFocusables(dialog);\n    if (!focusables.length) {\n      event.preventDefault();\n      if (typeof dialog.focus === \"function\") dialog.focus({ preventScroll: true });\n      return true;\n    }\n    const first = focusables[0];\n    const last = focusables[focusables.length - 1];\n    const active = typeof document !== \"undefined\" ? document.activeElement : null;\n    const activeIndex = active && typeof dialog.contains === \"function\" && dialog.contains(active) ? focusables.indexOf(active) : -1;\n    if (event.shiftKey && activeIndex <= 0) {\n      event.preventDefault();\n      if (typeof last.focus === \"function\") last.focus({ preventScroll: true });\n      return true;\n    }\n    if (!event.shiftKey && (activeIndex === -1 || activeIndex === focusables.length - 1)) {\n      event.preventDefault();\n      if (typeof first.focus === \"function\") first.focus({ preventScroll: true });\n      return true;\n    }\n    return false;\n  }\n\n  function syncAdminCustomerCreateDialog(main, actualPath, mountId, hadDialogBeforeReplace) {\n    const dialog = main && typeof main.querySelector === \"function\" ? main.querySelector(\"[data-customer-create-modal] [role=dialog]\") : null;\n    const normalizedPath = normalizePath(actualPath || \"\");\n    const onListRoute = normalizedPath === \"/admin/customers\";\n    const expectedPathname = typeof window !== \"undefined\" && window.location && typeof window.location.pathname === \"string\" ? normalizePath(window.location.pathname) : \"\";\n    const schedule = typeof window !== \"undefined\" && typeof window.requestAnimationFrame === \"function\" ? (fn) => window.requestAnimationFrame(fn) : (fn) => fn();\n    if (dialog) {\n      adminCustomerCreateReturnPending = false;\n      adminCustomerCreateWasOpen = onListRoute;\n      const focusGen = ++adminCustomerCreateFocusGeneration;\n      schedule(() => {\n        if (mountGeneration !== mountId || adminCustomerCreateFocusGeneration !== focusGen) return;\n        if (!main || main.isConnected === false || !dialog || dialog.isConnected === false) return;\n        if (currentAdminCustomerCreateRoute() !== normalizedPath) return;\n        if (expectedPathname && typeof window !== \"undefined\" && window.location && typeof window.location.pathname === \"string\" && normalizePath(window.location.pathname) !== expectedPathname) return;\n        if (typeof main.querySelector === \"function\" && main.querySelector(\"[data-customer-create-modal] [role=dialog]\") !== dialog) return;\n        const active = typeof document !== \"undefined\" ? document.activeElement : null;\n        if (active && active !== dialog && typeof dialog.contains === \"function\" && dialog.contains(active) && isAdminCustomerCreateElementVisibleAndEnabled(active)) return;\n        const emailInput = typeof dialog.querySelector === \"function\" ? dialog.querySelector(\"#new-cust-email\") : null;\n        const target = (emailInput && isAdminCustomerCreateElementVisibleAndEnabled(emailInput)) ? emailInput : (adminCustomerCreateDialogFocusables(dialog)[0] || dialog);\n        if (target && typeof target.focus === \"function\") target.focus({ preventScroll: true });\n      });\n      return;\n    }\n    if (!onListRoute) {\n      adminCustomerCreateWasOpen = false;\n      adminCustomerCreateReturnPending = false;\n      adminCustomerCreateFocusGeneration += 1;\n      return;\n    }\n    if (!adminCustomerCreateWasOpen && !hadDialogBeforeReplace && !adminCustomerCreateReturnPending) return;\n    adminCustomerCreateWasOpen = false;\n    adminCustomerCreateReturnPending = true;\n    const focusGen = ++adminCustomerCreateFocusGeneration;\n    schedule(() => {\n      if (mountGeneration !== mountId || adminCustomerCreateFocusGeneration !== focusGen) return;\n      if (!isAdminCustomerCreateListRoute(expectedPathname) || !main || main.isConnected === false) { adminCustomerCreateReturnPending = false; return; }\n      if (typeof main.querySelector === \"function\" && main.querySelector(\"[data-customer-create-modal] [role=dialog]\")) { adminCustomerCreateReturnPending = false; return; }\n      const opener = findAdminCustomerCreateOpener(main);\n      if (opener && typeof opener.focus === \"function\") { adminCustomerCreateReturnPending = false; opener.focus({ preventScroll: true }); return; }\n      if (!(typeof main.querySelector === \"function\" && main.querySelector('article[aria-busy=\"true\"]'))) adminCustomerCreateReturnPending = false;\n    });\n  }\n\n  function setPortalTargetInert(target, opened) {",
  },
  {
    file: PORTAL_FILE,
    old: "        if (event.shiftKey && (document.activeElement === first || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }\n        else if (!event.shiftKey && (document.activeElement === last || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }\n        return;\n      }\n      const installModal = document.querySelector(\"[data-portal-install-modal]\");",
    new: "        if (event.shiftKey && (document.activeElement === first || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); last.focus(); }\n        else if (!event.shiftKey && (document.activeElement === last || !manualAdminDialog.contains(document.activeElement))) { event.preventDefault(); first.focus(); }\n        return;\n      }\n      const customerCreateDialog = document.querySelector(\"[data-customer-create-modal] [role=dialog]\");\n      if (customerCreateDialog && event.key === \"Escape\" && !event.isComposing) {\n        event.preventDefault();\n        dispatchAdminCustomerCreateClose(\"\");\n        return;\n      }\n      if (customerCreateDialog && event.key === \"Tab\" && !event.ctrlKey && !event.metaKey && !event.altKey) {\n        handleAdminCustomerCreateDialogTab(customerCreateDialog, event);\n        return;\n      }\n      const installModal = document.querySelector(\"[data-portal-install-modal]\");",
  },
  {
    file: PORTAL_FILE,
    old: "    const replaceResult = featureCatalogRoute\n      ? motion.replace(shell, main, renderShell, { animate: false })\n      : motion.replace(shell, main, renderShell);\n    if (replaceResult && typeof replaceResult.then === \"function\") {\n      replaceResult.then(\n        () => { if (mountGeneration === mountId) restoreFocus(focus); },\n        () => { if (mountGeneration === mountId) restoreFocus(focus); }\n      );\n    } else {\n      restoreFocus(focus);\n    }",
    new: "    const hadAdminCustomerCreateDialog = Boolean(main.querySelector(\"[data-customer-create-modal] [role=dialog]\"));\n    const replaceResult = featureCatalogRoute\n      ? motion.replace(shell, main, renderShell, { animate: false })\n      : motion.replace(shell, main, renderShell);\n    if (replaceResult && typeof replaceResult.then === \"function\") {\n      replaceResult.then(\n        () => { if (mountGeneration === mountId) { restoreFocus(focus); syncAdminCustomerCreateDialog(main, actualPath, mountId, hadAdminCustomerCreateDialog); } },\n        () => { if (mountGeneration === mountId) { restoreFocus(focus); syncAdminCustomerCreateDialog(main, actualPath, mountId, hadAdminCustomerCreateDialog); } }\n      );\n    } else {\n      restoreFocus(focus);\n      syncAdminCustomerCreateDialog(main, actualPath, mountId, hadAdminCustomerCreateDialog);\n    }",
  },
];
const sha256Hex = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");
const byteLen = (text) => Buffer.byteLength(text, "utf8");
const replaceOnce = (src, oldStr, newStr) => {
  const parts = src.split(oldStr);
  assert.equal(parts.length, 2, `expected unique anchor: ${oldStr.slice(0, 48)}`);
  return parts[0] + newStr + parts[1];
};
const applyEdits = (baseLf, edits) => edits.reduce((acc, e) => replaceOnce(acc, e.old ?? e.before, e.new ?? e.after), baseLf);
const swapOnce = (src, a, b) => replaceOnce(replaceOnce(replaceOnce(src, a, "__MODAL_SWAP_TOKEN__"), b, a), "__MODAL_SWAP_TOKEN__", b);
const baseLf = execFileSync("git", ["show", `${ADMIN_CUSTOMER_CREATE_DIALOG_BASE_SHA}:${PORTAL_FILE}`], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }).replace(/\r\n/g, "\n");
const physRaw = fs.readFileSync(path.join(root, PORTAL_FILE), "utf8");
const physLf = physRaw.replace(/\r\n/g, "\n");
const postLf = applyEdits(baseLf, EDITS);
const failRe = { message: new RegExp(`^${ADMIN_CUSTOMER_CREATE_DIALOG_FAILURE_PREFIX}`) };

function measureNoIo(fn) {
  const origRead = fs.readFileSync, origHash = crypto.createHash, origExec = RegExp.prototype.exec;
  const counts = { reads: 0, hashes: 0, execs: 0 };
  fs.readFileSync = (...args) => { counts.reads += 1; return origRead.apply(fs, args); };
  crypto.createHash = (...args) => { counts.hashes += 1; return origHash.apply(crypto, args); };
  RegExp.prototype.exec = function (...args) { counts.execs += 1; return origExec.apply(this, args); };
  try { return { out: fn(), counts }; }
  finally { fs.readFileSync = origRead; crypto.createHash = origHash; RegExp.prototype.exec = origExec; }
}

test("physical portal.js matches independent 4-record BASE 379 oracle, hashes, byte delta, and raw inverse", () => {
  const pin = ADMIN_CUSTOMER_CREATE_DIALOG_FILES[0];
  const expectedDelta = EDITS.reduce((n, e) => n + byteLen(e.new) - byteLen(e.old), 0);
  assert.equal(fixture.records.length, pin.record_count);
  assert.equal(sha256Hex(baseLf), pin.before_lf_sha256);
  assert.equal(byteLen(baseLf), pin.before_bytes);
  assert.equal(sha256Hex(postLf), pin.after_lf_sha256);
  assert.equal(byteLen(postLf), pin.before_bytes + expectedDelta);
  assert.equal(applyEdits(baseLf, fixture.records), postLf);
  assert.equal(physLf, postLf);
  assert.equal(sha256Hex(physLf), pin.after_lf_sha256);
  assert.equal(byteLen(physLf), byteLen(postLf));
  assert.equal(adminCustomerCreateDialogHistoricalSource(physLf, PORTAL_FILE), baseLf);
  const expectedPhys = physRaw === physLf.replace(/\n/g, "\r\n") ? baseLf.replace(/\n/g, "\r\n") : baseLf;
  assert.equal(adminCustomerCreateDialogHistoricalSource(physRaw, PORTAL_FILE), expectedPhys);
});

test("finite modal adapter handles LF/CRLF, idempotence, prefix/suffix/interior bytes, line-comment backtick, foreign paths, prose, types, and zero I/O", () => {
  const zero = { reads: 0, hashes: 0, execs: 0 };
  assert.equal(adminCustomerCreateDialogHistoricalSource(postLf, PORTAL_FILE), baseLf);
  assert.equal(adminCustomerCreateDialogHistoricalSource(postLf.replace(/\n/g, "\r\n"), PORTAL_FILE), baseLf.replace(/\n/g, "\r\n"));
  assert.equal(adminCustomerCreateDialogHistoricalSource(adminCustomerCreateDialogHistoricalSource(postLf, PORTAL_FILE), PORTAL_FILE), baseLf);
  assert.equal(adminCustomerCreateDialogHistoricalSource(EDITS.map((e) => e.new).join("\n"), PORTAL_FILE), EDITS.map((e) => e.old).join("\n"));

  const fPre = "/* foreign crlf */\r\n/* foreign lf */\n", fSuf = "\n/* tail crlf */\r\n";
  const interiorOld = "function renderPage(page, context) {";
  const interiorNew = "/* foreign-interior */ function renderPage(page, context) {";
  const wrapped = fPre + replaceOnce(postLf, interiorOld, interiorNew) + fSuf;
  const expectedWrapped = fPre + replaceOnce(baseLf, interiorOld, interiorNew) + fSuf;
  assert.equal(adminCustomerCreateDialogHistoricalSource(wrapped, PORTAL_FILE), expectedWrapped);
  assert.equal(adminCustomerCreateDialogHistoricalSource(fPre + postLf.replace(/\n/g, "\r\n") + fSuf, PORTAL_FILE), fPre + baseLf.replace(/\n/g, "\r\n") + fSuf);

  const lineCommentBt = "// foreign `note\n";
  assert.equal(adminCustomerCreateDialogHistoricalSource(replaceOnce(postLf, EDITS[0].new, lineCommentBt + EDITS[0].new), PORTAL_FILE), replaceOnce(baseLf, EDITS[0].old, lineCommentBt + EDITS[0].old));
  assert.equal(adminCustomerCreateDialogHistoricalSource(lineCommentBt + postLf, PORTAL_FILE), lineCommentBt + baseLf);
  const lineCommentBtCrlf = "// foreign `note\r\n";
  assert.equal(adminCustomerCreateDialogHistoricalSource(replaceOnce(postLf, EDITS[0].new, lineCommentBtCrlf + EDITS[0].new), PORTAL_FILE), replaceOnce(baseLf, EDITS[0].old, lineCommentBtCrlf + EDITS[0].old));

  for (const noop of [baseLf, "", 'const x = "admin-customer-create-close";']) {
    const m = measureNoIo(() => adminCustomerCreateDialogHistoricalSource(noop, PORTAL_FILE));
    assert.equal(m.out, noop); assert.deepEqual(m.counts, zero);
  }
  for (const foreign of ["static/portal/portal-i18n.js", "static/portal/portal-auth.js", "static/portal/integration.js"]) {
    const m = measureNoIo(() => adminCustomerCreateDialogHistoricalSource(postLf, foreign));
    assert.equal(m.out, postLf); assert.deepEqual(m.counts, zero);
  }
  for (const bad of [null, undefined, 42, true, Buffer.from("x"), ["x"], {}, new String("x")]) {
    assert.throws(() => adminCustomerCreateDialogHistoricalSource(bad, PORTAL_FILE), { name: "TypeError", message: /^FAIL:/ });
    assert.throws(() => adminCustomerCreateDialogHistoricalSource("x", bad), { name: "TypeError", message: /^FAIL:/ });
  }
});

test("finite modal adapter fails closed on partial, mutated, duplicated, mixed, reordered, comment, string, template, EOL, and fixture tamper vectors", () => {
  for (let mask = 1; mask < (1 << EDITS.length) - 1; mask += 1) {
    const subset = EDITS.filter((_, idx) => (mask & (1 << idx)) !== 0);
    const partial = applyEdits(baseLf, subset);
    assert.notEqual(partial, postLf);
    assert.throws(() => adminCustomerCreateDialogHistoricalSource(partial, PORTAL_FILE), failRe);
  }
  const e0New = EDITS[0].new;
  const negatives = [
    replaceOnce(postLf, e0New, `/*\ncontext header\n${e0New}\ncontext footer\n*/`),
    replaceOnce(postLf, e0New, `const fixtureText = \`\ncontext header\n${e0New}\ncontext footer\n\`;`),
    replaceOnce(postLf, e0New, `const fixtureText = \`\ncontext header\n\${(() => {\n${e0New}\n})()}\ncontext footer\n\`;`),
  ];
  for (let i = 0; i < EDITS.length; i += 1) {
    const e = EDITS[i], next = EDITS[(i + 1) % EDITS.length];
    negatives.push(
      replaceOnce(postLf, e.new, e.new.replace("\n ", "\n  ")),
      replaceOnce(postLf, e.new, `${e.new}\n${e.new}`),
      `${postLf}\n${e.old}\n`,
      swapOnce(postLf, e.new, next.new),
      replaceOnce(postLf, e.new, `//${e.new}`),
      replaceOnce(postLf, e.new, `/*${e.new}`),
      replaceOnce(postLf, e.new, `// ${e.new}`),
      replaceOnce(postLf, e.new, `/* ${e.new}`),
      replaceOnce(postLf, e.new, `${e.new} // trailing`),
      replaceOnce(postLf, e.new, `${e.new} /* trailing */`),
      replaceOnce(postLf, e.new, `/*\n${e.new}\n*/`),
      replaceOnce(postLf, e.new, `const s = \`${e.new}\`;`),
      replaceOnce(postLf, e.new, `const s = '${e.new}';`),
      replaceOnce(postLf, e.new, `const s = \`\n${e.new}\n\`;`),
      replaceOnce(postLf, `${e.new}\n`, `${e.new.replace("\n", "\r\n")}\n`),
      replaceOnce(postLf, `${e.new}\n`, `${e.new.replace(/\n/g, "\r")}\n`),
      replaceOnce(postLf, `${e.new}\n`, `${e.new.replace(/\n/g, "\r\r\n")}\n`),
      replaceOnce(postLf, e.new, `\r${e.new}`),
      replaceOnce(postLf, `${e.new}\n`, `${e.new}\r`),
      replaceOnce(postLf, `${e.new}\n`, `${e.new}\r\r\n`),
    );
  }
  for (const vec of negatives) {
    assert.notEqual(vec, postLf);
    assert.throws(() => adminCustomerCreateDialogHistoricalSource(vec, PORTAL_FILE), failRe);
  }
  for (const badFixture of [
    { ...fixture, schema: "bad.v1" },
    { ...fixture, spec_id: "OTHER" },
    { ...fixture, base_sha: "0000" },
    { ...fixture, extra: true },
    { ...fixture, files: [] },
    { ...fixture, files: [{ ...fixture.files[0], before_bytes: "4621142" }] },
    { ...fixture, files: [{ ...fixture.files[0], after_lf_sha256: "bad" }] },
    { ...fixture, files: [{ ...fixture.files[0], record_count: 3 }] },
    { ...fixture, records: fixture.records.slice(0, 3) },
    { ...fixture, records: fixture.records.map((r, i) => (i === 0 ? { ...r, before: r.after } : r)) },
    { ...fixture, records: fixture.records.map((r, i) => (i === 1 ? { ...fixture.records[0] } : r)) },
    { ...fixture, records: fixture.records.map((r, i) => (i === 0 ? { ...r, after: `${r.after}\r` } : r)) },
    { ...fixture, records: fixture.records.map((r, i) => (i === 0 ? { ...r, after: `${r.after} ` } : r)) },
    { ...fixture, records: fixture.records.map((r, i) => (i === 0 ? { ...r, file: "static/portal/portal-i18n.js" } : r)) },
  ]) {
    assert.throws(() => validateAdminCustomerCreateDialogFixture(badFixture), failRe);
  }
  const origRead = fs.readFileSync;
  try {
    for (const fake of [() => { throw new Error("ENOENT"); }, () => Buffer.from("{}"), () => Buffer.from([0xff, 0xfe]), () => Buffer.from(rawFixtureLf.replace('"before"', '"before"\r'), "utf8"), () => Buffer.from(rawFixtureLf.replace("admin-customer-create-close", "other-action"), "utf8")]) {
      fs.readFileSync = (f, ...r) => (String(f) === fixtureUrl.href ? fake() : origRead.call(fs, f, ...r));
      assert.throws(() => adminCustomerCreateDialogHistoricalSource(postLf, PORTAL_FILE), failRe);
    }
  } finally { fs.readFileSync = origRead; }
});
