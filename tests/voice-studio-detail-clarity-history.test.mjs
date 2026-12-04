import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { I18N_FILE, I18N_RECORDS, PORTAL_FILE, PORTAL_RECORDS, voiceStudioDetailClarityHistoricalSource as peel } from "./helpers/voice-studio-detail-clarity-historical.mjs";
const BASE_SHA = "baed92da19ddf663e7f0fb226e0c25cd17265864";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const toLf = (s) => s.replace(/\r\n/g, "\n");
const toCrlf = (s) => toLf(s).replace(/\n/g, "\r\n");
const readCur = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const gitBase = (rel) => execFileSync("git", ["show", `${BASE_SHA}:${rel}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 });
const DETAIL_BRANCH = [
  "    if (/^\\/voice-studio\\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(normalized)) {",
  "      const vaultId = normalized.split(\"/\").pop();",
  "      return Object.freeze({",
  `        ${PORTAL_RECORDS[0].new}`,
  "      });",
  "    }",
].join("\n");
function makeSynthPortal({ r1InCanAct = false, r1Detached = false } = {}) {
  const [r1, r2, r3] = PORTAL_RECORDS;
  const rpBody = r1InCanAct ? "    return null;" : (r1Detached ? `    return {\n      ${r1.new}\n    };` : DETAIL_BRANCH);
  const caBody = r1InCanAct ? DETAIL_BRANCH : "    return false;";
  return ["  function resolvePage(path) {", rpBody, "  }", "  function canAct(page, context) {", caBody, "  }", r2.new, "  function renderVoiceVaultCards(items, context) {", "    return '';", "  }", "  function renderVoiceStudioDetail(page, context) {", r3.new, "  }", "  const VIDEO_STUDIO_PLAN_STATE_LABELS = Object.freeze({", "  });"].join("\n");
}
test("finite 06D1 contract covers exact two files and 3+4 records", () => {
  assert.equal(PORTAL_FILE, "static/portal/portal.js");
  assert.equal(I18N_FILE, "static/portal/portal-i18n.js");
  assert.equal(PORTAL_RECORDS.length, 3);
  assert.equal(I18N_RECORDS.length, 4);
});
test("current portal.js and portal-i18n.js peel to Git BASE byte-exact across LF/CRLF and unknown bytes", () => {
  for (const rel of [PORTAL_FILE, I18N_FILE]) {
    const cur = readCur(rel), base = gitBase(rel);
    assert.notEqual(cur, base);
    assert.equal(peel(cur, rel), base);
    assert.equal(sha256(peel(cur, rel)), sha256(base));
    assert.equal(peel(toLf(cur), rel), toLf(base));
    assert.equal(peel(toCrlf(cur), rel), toCrlf(base));
    const prefix = "/* keep-unknown-\u2713 */\r\n";
    assert.equal(peel(prefix + cur, rel), prefix + base);
  }
});
test("idempotence and all-old identity on BASE LF and CRLF", () => {
  for (const rel of [PORTAL_FILE, I18N_FILE]) {
    const cur = readCur(rel), base = gitBase(rel);
    assert.equal(peel(base, rel), base);
    assert.equal(peel(peel(cur, rel), rel), base);
    assert.equal(peel(toCrlf(base), rel), toCrlf(base));
  }
});
test("foreign file, no signal, and type guards", () => {
  const curPortal = readCur(PORTAL_FILE), curI18n = readCur(I18N_FILE);
  for (const foreign of ["static/portal/integration.js", "other.js", ""]) {
    assert.equal(peel(curPortal, foreign), curPortal);
    assert.equal(peel(curI18n, foreign), curI18n);
  }
  for (const rel of [PORTAL_FILE, I18N_FILE]) {
    for (const nosig of ["", "// unrelated\r\n", "  function resolvePage(path) { return null; }\n"]) assert.equal(peel(nosig, rel), nosig);
    for (const bad of [null, 123, {}]) assert.throws(() => peel(bad, rel));
  }
  for (const badFile of [null, 123, {}]) assert.throws(() => peel(curPortal, badFile));
});
test("portal.js partial, duplicate, changed postimage, wrong owner, and detached throw", () => {
  const cur = toLf(readCur(PORTAL_FILE)), base = toLf(gitBase(PORTAL_FILE));
  const [r1, r2, r3] = PORTAL_RECORDS;
  assert.equal(peel(makeSynthPortal(), PORTAL_FILE), makeSynthPortal().replace(r1.new, r1.old).replace(r2.new, r2.old).replace(r3.new, r3.old));
  for (const r of PORTAL_RECORDS) assert.throws(() => peel(cur.replace(r.new, r.old), PORTAL_FILE));
  assert.throws(() => peel(cur.replace(r1.new, `${r1.new}\n        ${r1.new}`), PORTAL_FILE));
  assert.throws(() => peel(cur.replace(r2.new, `${r2.new}\n${r2.new}`), PORTAL_FILE));
  assert.throws(() => peel(cur.replace(r3.new, `${r3.new}\n${r3.new}`), PORTAL_FILE));
  assert.throws(() => peel(base.replace(r1.old, `${r1.old}\n        ${r1.old}`), PORTAL_FILE));
  assert.throws(() => peel(cur.replace(r1.new, r1.new.replace("Hồ sơ giọng và lời thoại", "Hồ sơ khác")), PORTAL_FILE));
  assert.throws(() => peel(cur.replace(r2.new, r2.new.replace("policy.toggle", "policy.changed")), PORTAL_FILE));
  assert.throws(() => peel(cur.replace(r3.new, r3.new.replace("detail.sections.history", "detail.sections.changed")), PORTAL_FILE));
  assert.throws(() => peel(cur.replace(r3.new, r3.new.replace("\n\n", "\n      <!-- x -->\n")), PORTAL_FILE));
  assert.throws(() => peel(makeSynthPortal({ r1InCanAct: true }), PORTAL_FILE));
  assert.throws(() => peel(cur.replace(r2.new, "").replace("  function canAct(page, context) {", `${r2.new}\n  function canAct(page, context) {`), PORTAL_FILE));
  assert.throws(() => peel(cur.replace(r2.new, "").replace("  function renderVoiceVaultCards(items, context) {", `  function renderVoiceVaultCards(items, context) {\n${r2.new}`), PORTAL_FILE));
  assert.throws(() => peel(cur.replace(r3.new, "    </article>`;").replace("  function renderVoiceVaultCards(items, context) {", `  function renderVoiceVaultCards(items, context) {\n${r3.new}`), PORTAL_FILE));
  assert.throws(() => peel(cur.replace(r3.new, "    </article>`;").replace("  const VIDEO_STUDIO_PLAN_STATE_LABELS = Object.freeze({", `${r3.new}\n  const VIDEO_STUDIO_PLAN_STATE_LABELS = Object.freeze({`), PORTAL_FILE));
  assert.throws(() => peel(makeSynthPortal({ r1Detached: true }), PORTAL_FILE));
  for (const r of PORTAL_RECORDS) {
    assert.throws(() => peel(r.new, PORTAL_FILE));
    assert.throws(() => peel(`${cur}\n${r.new}`, PORTAL_FILE));
  }
});
test("portal-i18n.js partial, duplicate, changed postimage, wrong owner, and detached throw", () => {
  const cur = toLf(readCur(I18N_FILE)), base = toLf(gitBase(I18N_FILE));
  for (const r of I18N_RECORDS) {
    assert.throws(() => peel(cur.replace(r.new, r.old), I18N_FILE));
    assert.throws(() => peel(cur.replace(`\n${r.new}`, ""), I18N_FILE));
    assert.throws(() => peel(cur.replace(r.new, `${r.new}\n${r.new}`), I18N_FILE));
    assert.throws(() => peel(base.replace(r.old, `${r.old}\n${r.old}`), I18N_FILE));
    assert.throws(() => peel(cur.replace(r.new, `${r.new} /* x */`), I18N_FILE));
    assert.throws(() => peel(cur.replace(`\n${r.new}`, "") + `\nconst OTHER_ROWS = [\n${r.new}\n];\n`, I18N_FILE));
    assert.throws(() => peel(r.new, I18N_FILE));
    assert.throws(() => peel(`${cur}\n${r.new}`, I18N_FILE));
  }
  const r3 = I18N_RECORDS[2];
  assert.throws(() => peel(cur.replace(r3.new, r3.new.replace("Each save creates a new version.", "Changed.")), I18N_FILE));
});
test("new tuple values cannot hide behind renamed or spaced keys, even with Unicode escapes", () => {
  const row = I18N_RECORDS[0].new;
  const escaped = JSON.stringify(["composer.changed", ...JSON.parse(row.trim().replace(/^,/, "")).slice(1)])
    .replace(/[^\x00-\x7f]/g, (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"));
  for (const changed of [row.replace('"composer.description",', '"composer.changed",'), row.replace('"composer.description",', '"composer.description" ,'), escaped]) {
    assert.throws(() => peel(`const VOICE_STUDIO_UI_COPY_ROWS = [\n${changed}\n];\n`, I18N_FILE));
    assert.throws(() => peel(`const OTHER_ROWS = [\n${changed}\n];\n`, I18N_FILE));
  }
});
test("candidate prefilter preserves all-ASCII Unicode escapes, whitespace/key variants, and large unrelated bundles", () => {
  const escAll = (s) => s.replace(/[\s\S]/g, (c) => `\\u${c.charCodeAt(0).toString(16).padStart(4, "0")}`);
  const valuesOf = (row) => JSON.parse(row.trim().replace(/^,/, "")).slice(1);
  for (const rec of I18N_RECORDS) {
    const row = rec.new;
    const allEscaped = `    ,[${[`${rec.key}.changed.${String.fromCodePoint(0x1f600)}`, ...valuesOf(row)].map((s) => `"${escAll(s)}"`).join(",")}]`;
    const variants = [
      allEscaped,
      row.replace(",[", ", ["),
      row.replace(`"${rec.key}",`, `"${rec.key}" ,`),
      row.replace('"]', '" ]'),
      row.replace(`"${rec.key}",`, `"${rec.key}.renamed",`),
    ];
    for (const variant of variants) {
      assert.throws(() => peel(`const VOICE_STUDIO_UI_COPY_ROWS = [\n${variant}\n];\n`, I18N_FILE));
      assert.throws(() => peel(`const OTHER_ROWS = [\n${variant}\n];\n`, I18N_FILE));
      assert.throws(() => peel(`const VOICE_STUDIO_UI_COPY_ROWS = [\n];\nconst OTHER_ROWS = [\n${variant}\n];\n`, I18N_FILE));
    }
  }
  const values = valuesOf(I18N_RECORDS[0].new);
  const makeLines = (tag, n) => Array.from({ length: n }, (_, i) => `    ,["${tag}.${i}","Mục ${i}","Item ${i}","项目 ${i}"]`);
  const noise = [
    ...makeLines("pre", 400),
    `    ,["escaped.unrelated","${escAll("Test " + String.fromCodePoint(0x1f600))}","\\u0054\\u0065\\u0073\\u0074","\\u6d4b\\u8bd5\\ud83d\\ude00"]`,
    `    ,["false.pos.five","${values[0]}","${values[1]}","${values[2]}","extra"]`,
    `    ,["false.pos.swap","${values[1]}","${values[0]}","${values[2]}"]`,
    `    ,["false.pos.sub","x ${values[0]}","${values[1]}","${values[2]}"]`,
    '    ,["malformed.row", "unterminated',
    "    ,[1, 2,",
    `    {"nonArray": "${values[0]}"}`,
    '    "plain string line"',
    '    // ["composer.description", "comment"]',
    ...makeLines("suf", 400),
  ].join("\n");
  const wrapOwned = () => `const VOICE_STUDIO_UI_COPY_ROWS = [\n${noise}\n${I18N_RECORDS.map((r) => r.old).join("\n")}\n];\n`;
  const wrapOther = () => `const OTHER_ROWS = [\n${noise}\n];\n`;
  assert.equal(peel(wrapOwned(), I18N_FILE), wrapOwned());
  assert.equal(peel(toCrlf(wrapOwned()), I18N_FILE), toCrlf(wrapOwned()));
  assert.equal(peel(wrapOther(), I18N_FILE), wrapOther());
});
