import assert from "node:assert/strict";
import cp from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { adminCustomerCreateDialogHistoricalSource } from "./helpers/admin-customer-create-dialog-historical.mjs";
import { adminCustomerDialogVisualHistoricalSource } from "./helpers/admin-customer-dialog-visual-historical.mjs";
import { recoveryNaturalHistoricalSource } from "./helpers/recovery-natural-historical.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_SHA = "379e8a6b662048c9d180cdf4f800929bb137501f";
const THEME_FILE = "static/portal/portal-theme.css";
const PORTAL_FILE = "static/portal/portal.js";
const PORTAL_HELD_LF_SHA256 = "b7df0788974e09b6d788fd03d64c0e09ff4d29ba7fe45b3412adebd622283ea6";
const UNIQUE_EOF_ANCHOR = [
  "  border-color: var(--portal-border);",
  "  background: var(--portal-surface-light);",
  "}",
  'html:not([data-portal-theme="dark"]) .portal-shell:not([data-portal-app-kind="admin"]) .portal-page :is(.portal-capability-hub-audit, .portal-capability-family-summary) > summary {',
  "  color: var(--portal-ink);",
  "}",
  'html:not([data-portal-theme="dark"]) .portal-shell:not([data-portal-app-kind="admin"]) .portal-page :is(.portal-capability-hub-audit, .portal-capability-family-summary) > summary::after {',
  "  color: var(--portal-action-hover);",
  "}",
  'html:not([data-portal-theme="dark"]) .portal-shell:not([data-portal-app-kind="admin"]) .portal-page :is(.portal-capability-hub-audit, .portal-capability-family-summary)[open] > summary {',
  "  border-bottom-color: var(--portal-border);",
  "}",
].join("\n");
const REQUIRED_LINES = [
  "/* ADMIN-CUSTOMER-DIALOG-VISUAL-20261220: customer dialog only. */",
  ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] .portal-admin-manual-topup-dialog {',
  "  background: var(--portal-surface-light);",
  "  color: var(--portal-ink);",
  "}",
  ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] :is(.portal-section-kicker, .portal-button--quiet) {',
  "  color: var(--portal-ink) !important;",
  "}",
  ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] :is(input, select, textarea) {',
  "  font-size: 16px;",
  "}",
  ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] :is(input, textarea)::placeholder {',
  "  color: var(--portal-muted) !important;",
  "  opacity: 1;",
  "}",
  ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] .portal-card-header > div {',
  "  min-width: 0;",
  "}",
  ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] .portal-card-header > button[data-portal-action="admin-customer-create-close"] {',
  "  width: 44px;",
  "  min-width: 44px;",
  "  min-height: 44px;",
  "  flex: 0 0 44px;",
  "  padding-inline: 0;",
  "}",
  "/* END ADMIN-CUSTOMER-DIALOG-VISUAL-20261220 */",
];
const REQUIRED_BLOCK = REQUIRED_LINES.join("\n");
const toLf = (text) => text.replace(/\r\n/g, "\n");
const sha256Hex = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");
const gitShowLf = (rel) => toLf(cp.execFileSync("git", ["show", `${BASE_SHA}:${rel}`], { cwd: root, encoding: "utf8" }));
const readLocalRaw = (rel) => fs.readFileSync(path.join(root, rel), "utf8");
function measureNoIo(fn) {
  const counts = { reads: 0, hashes: 0, execs: 0 };
  const origRead = fs.readFileSync, origHash = crypto.createHash, origExec = cp.exec;
  fs.readFileSync = (...args) => { counts.reads += 1; return origRead.apply(fs, args); };
  crypto.createHash = (...args) => { counts.hashes += 1; return origHash.apply(crypto, args); };
  cp.exec = (...args) => { counts.execs += 1; return origExec.apply(cp, args); };
  try { return { out: fn(), counts }; }
  finally { fs.readFileSync = origRead; crypto.createHash = origHash; cp.exec = origExec; }
}
test("portal-theme.css equals immutable BASE 379 plus exact scoped dialog block and portal.js stays at held b7 SHA", () => {
  const baseThemeLf = gitShowLf(THEME_FILE);
  const physThemeRaw = readLocalRaw(THEME_FILE);
  const physThemeLf = toLf(physThemeRaw);
  const parts = baseThemeLf.split(UNIQUE_EOF_ANCHOR);
  assert.equal(parts.length, 2);
  const expectedThemeLf = `${parts[0]}${UNIQUE_EOF_ANCHOR}\n\n${REQUIRED_BLOCK}${parts[1]}`;
  assert.equal(physThemeLf, expectedThemeLf);
  assert.equal(toLf(adminCustomerDialogVisualHistoricalSource(physThemeRaw, THEME_FILE)), baseThemeLf);
  const selectorLines = REQUIRED_LINES.filter((line) => line.trim().endsWith("{"));
  assert.equal(selectorLines.length, 6);
  for (const sel of selectorLines) {
    assert.ok(sel.startsWith(':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] '), sel);
  }
  assert.ok(!REQUIRED_BLOCK.includes("--portal-surface-card"));
  assert.ok(!REQUIRED_BLOCK.includes(".portal-card {") && !REQUIRED_BLOCK.includes(".portal-card{"));
  assert.equal(sha256Hex(toLf(readLocalRaw(PORTAL_FILE))), PORTAL_HELD_LF_SHA256);
});
test("visual CSS adapter handles LF/CRLF, idempotence, outside bytes, prose, foreign paths, types, and zero I/O", () => {
  const baseLf = gitShowLf(THEME_FILE);
  const parts = baseLf.split(UNIQUE_EOF_ANCHOR);
  assert.equal(parts.length, 2);
  const postLf = `${parts[0]}${UNIQUE_EOF_ANCHOR}\n\n${REQUIRED_BLOCK}${parts[1]}`;
  const postCrlf = postLf.replace(/\n/g, "\r\n");
  const baseCrlf = baseLf.replace(/\n/g, "\r\n");
  const blockCrlf = REQUIRED_BLOCK.replace(/\n/g, "\r\n");
  const zero = { reads: 0, hashes: 0, execs: 0 };
  let m = measureNoIo(() => adminCustomerDialogVisualHistoricalSource(postLf, THEME_FILE));
  assert.equal(m.out, baseLf); assert.deepEqual(m.counts, zero);
  m = measureNoIo(() => adminCustomerDialogVisualHistoricalSource(baseLf, THEME_FILE));
  assert.equal(m.out, baseLf); assert.deepEqual(m.counts, zero);
  assert.equal(adminCustomerDialogVisualHistoricalSource(postCrlf, THEME_FILE), baseCrlf);
  assert.equal(adminCustomerDialogVisualHistoricalSource(m.out, THEME_FILE), baseLf);
  assert.equal(adminCustomerDialogVisualHistoricalSource(REQUIRED_BLOCK, THEME_FILE), "");
  const fPre = "/* crlf */\r\n/* lf */\n", fSuf = "\n/* tail crlf */\r\n";
  const fPreLf = "/* lf */\n", fSufLf = "\n/* tail lf */";
  assert.equal(adminCustomerDialogVisualHistoricalSource(fPre + REQUIRED_BLOCK + fSuf, THEME_FILE), fPre + fSuf);
  assert.equal(adminCustomerDialogVisualHistoricalSource(fPreLf + blockCrlf + fSufLf, THEME_FILE), fPreLf + fSufLf);
  assert.equal(adminCustomerDialogVisualHistoricalSource(`/* h */\r\n\n${REQUIRED_BLOCK}`, THEME_FILE), "/* h */\r\n\n");
  assert.equal(adminCustomerDialogVisualHistoricalSource(`/* h */\n\r\n${blockCrlf}`, THEME_FILE), "/* h */\n\r\n");
  assert.equal(adminCustomerDialogVisualHistoricalSource(`/* h */\r\n\r\n${blockCrlf}\r\n`, THEME_FILE), "/* h */\r\n");
  assert.equal(adminCustomerDialogVisualHistoricalSource(`/* h */\r\n\n\n${REQUIRED_BLOCK}\n`, THEME_FILE), "/* h */\r\n\n");
  const interior = '/* tick ` quote " \' { */\nbody { content: "} /*"; }\n\n';
  assert.equal(adminCustomerDialogVisualHistoricalSource(interior + REQUIRED_BLOCK + "\n", THEME_FILE), interior.slice(0, -2) + "\n");
  for (const foreign of [PORTAL_FILE, "static/portal/portal.css", "static/portal/portal-i18n.js"]) {
    assert.equal(adminCustomerDialogVisualHistoricalSource(postLf, foreign), postLf);
  }
  assert.equal(adminCustomerDialogVisualHistoricalSource("", THEME_FILE), "");
  for (const prose of ["/* customer dialog */", "/* data-customer-create-modal */", "body { color: var(--portal-ink); }"]) {
    m = measureNoIo(() => adminCustomerDialogVisualHistoricalSource(prose, THEME_FILE));
    assert.equal(m.out, prose); assert.deepEqual(m.counts, zero);
  }
  for (const bad of [null, undefined, 42, true, Buffer.from("x"), ["x"], {}, new String("x")]) {
    assert.throws(() => adminCustomerDialogVisualHistoricalSource(bad, THEME_FILE), { name: "TypeError", message: /^FAIL:/ });
    assert.throws(() => adminCustomerDialogVisualHistoricalSource("x", bad), { name: "TypeError", message: /^FAIL:/ });
  }
});
test("visual CSS adapter rejects partial, mutated, reordered, duplicate, bad EOL, boundary, and embedded blocks plus protects seams", () => {
  const baseLf = gitShowLf(THEME_FILE);
  const parts = baseLf.split(UNIQUE_EOF_ANCHOR);
  assert.equal(parts.length, 2);
  const postLf = `${parts[0]}${UNIQUE_EOF_ANCHOR}\n\n${REQUIRED_BLOCK}${parts[1]}`;
  const reordered = [...REQUIRED_LINES.slice(0, 1), ...REQUIRED_LINES.slice(5, 8), ...REQUIRED_LINES.slice(1, 5), ...REQUIRED_LINES.slice(8)].join("\n");
  const negatives = [
    REQUIRED_LINES.slice(1).join("\n"),
    REQUIRED_LINES.slice(0, -1).join("\n"),
    REQUIRED_LINES.slice(1, -1).join("\n"),
    `${REQUIRED_LINES[0]}\n`,
    `${REQUIRED_LINES.at(-1)}\n`,
    REQUIRED_LINES.filter((_, i) => i < 1 || i > 4).join("\n"),
    REQUIRED_LINES.filter((_, i) => i < 18 || i > 24).join("\n"),
    REQUIRED_BLOCK.replace("font-size: 16px;", "font-size: 15px;"),
    REQUIRED_BLOCK.replace("width: 44px;", "width: 40px;"),
    REQUIRED_BLOCK.replace("opacity: 1;", "opacity: 0.5;"),
    REQUIRED_BLOCK.replace("color: var(--portal-ink);", "color:  var(--portal-ink);"),
    reordered,
    `${REQUIRED_BLOCK}\n\n${REQUIRED_BLOCK}`,
    `${REQUIRED_BLOCK}\n${REQUIRED_LINES[0]}`,
    `${REQUIRED_BLOCK}\n${REQUIRED_LINES.at(-1)}`,
    `${REQUIRED_BLOCK}\n${REQUIRED_LINES[1]}`,
    REQUIRED_BLOCK.replace("\n", "\r\n"),
    REQUIRED_BLOCK.replace(/\n/g, "\r"),
    REQUIRED_BLOCK.replace("\n", "\r\r\n"),
    `\r${REQUIRED_BLOCK}`,
    `${REQUIRED_BLOCK}\r`,
    `${REQUIRED_BLOCK}\r\r\n`,
    `x${REQUIRED_BLOCK}`,
    `${REQUIRED_BLOCK} /* trailing */`,
    `/*${REQUIRED_BLOCK}`,
    `${REQUIRED_BLOCK} */`,
    `/*\ncontext header\n${REQUIRED_BLOCK}\ncontext footer\n*/`,
    `body::before { content: '\nheader\n${REQUIRED_BLOCK}\nfooter\n'; }`,
    `body::before { content: "\nheader\n${REQUIRED_BLOCK}\nfooter\n"; }`,
    `body {\n${REQUIRED_BLOCK}\n}`,
    `@media (min-width: 1px) {\n${REQUIRED_BLOCK}\n}`,
    `}\n\n${REQUIRED_BLOCK}`,
  ];
  const failRe = { message: /^FAIL:/ };
  for (const vec of negatives) {
    assert.notEqual(vec, postLf);
    assert.throws(() => adminCustomerDialogVisualHistoricalSource(vec, THEME_FILE), failRe);
  }
  assert.equal(recoveryNaturalHistoricalSource(postLf, THEME_FILE), baseLf);
  assert.throws(() => recoveryNaturalHistoricalSource(`${REQUIRED_LINES[0]}\n`, THEME_FILE), failRe);
  assert.throws(() => recoveryNaturalHistoricalSource(null, THEME_FILE), { name: "TypeError", message: /^FAIL:/ });
  assert.equal(adminCustomerCreateDialogHistoricalSource(postLf, THEME_FILE), postLf);
});
