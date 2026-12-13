import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import { featureFamilyNativeChromeHistoricalSource, featureFamilyNativeChromeHistoricalSnapshot } from "./helpers/feature-family-native-chrome-historical.mjs";
import { featureFamilyReadabilityHistoricalSource, FAMILY_READABILITY_ADDITION } from "./helpers/feature-family-readability-historical.mjs";
import { galleryCustomerCopyHistoricalSource, galleryCustomerCopyHistoricalSnapshot } from "./helpers/gallery-customer-copy-historical.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const helperRel = "tests/helpers/feature-catalog-full-bundle135-historical.mjs";
const helperPath = path.join(root, helperRel);
const helperUrl = pathToFileURL(helperPath).href;
const sha256 = text => createHash("sha256").update(text).digest("hex");

// Pin physical candidate helper and Git BASE helper (both LF-normalized) BEFORE any evaluation.
const CANDIDATE_LF_SHA = "d8066da2af52b795442b4507febbc94f2181d802d8de89065647ed76461237e0";
const ORIGINAL_LF_SHA = "cb99595d1e898331bbd9c57413be8cdb51d91f74d38d85cac73f743091378208";
const candidateHelperSrc = fs.readFileSync(helperPath, "utf8").replace(/\r\n/g, "\n");
assert.equal(sha256(candidateHelperSrc), CANDIDATE_LF_SHA, "candidate helper LF SHA pin mismatch");

function readGitBlobLf(commits, relPath) {
  let err;
  for (const rev of commits) { try { return execFileSync("git", ["show", rev + ":" + relPath], { cwd: root, encoding: "utf8", maxBuffer: 16e6 }).replace(/\r\n/g, "\n"); } catch (e) { err = e; } }
  throw err;
}
const originalHelperSrc = readGitBlobLf(["c0b3f324f4c2262817f1bed6f2fd8f009ee41a99", "fa5ab57883e329b5a09ba216918d22ffca86c839"], helperRel);
assert.equal(sha256(originalHelperSrc), ORIGINAL_LF_SHA, "original BASE helper LF SHA pin mismatch");

const EXPECTED_IMPORT_HEADER = [
  'import assert from "node:assert/strict";',
  'import fs from "node:fs";',
  'import {createHash} from "node:crypto";',
  'import {featureFamilyNativeChromeHistoricalSource,featureFamilyNativeChromeHistoricalSnapshot} from "./feature-family-native-chrome-historical.mjs";',
  'import {featureFamilyReadabilityHistoricalSource} from "./feature-family-readability-historical.mjs";',
  'import {galleryCustomerCopyHistoricalSource,galleryCustomerCopyHistoricalSnapshot} from "./gallery-customer-copy-historical.mjs";',
  ""
].join("\n");

// Bounded VM host adapter: adapts only import bindings, import.meta.url and export syntax; no guards/bodies altered.
function compileHelper(source, label, upstream) {
  assert(source.startsWith(EXPECTED_IMPORT_HEADER), label + ": import header mismatch");
  let body = source.slice(EXPECTED_IMPORT_HEADER.length);
  assert.equal(body.split("import.meta.url").length - 1, 2, label + ": import.meta.url count mismatch");
  assert.equal(body.split("export function ").length - 1, 2, label + ": export count mismatch");
  body = body.replaceAll("import.meta.url", "__importMetaUrl").replaceAll("export function ", "function ");
  assert(!/^\s*(?:import|export)\b/m.test(body), label + ": unexpected module statement");
  const ctx = vm.createContext({ assert, fs, createHash, URL, __importMetaUrl: helperUrl, ...upstream });
  return vm.runInContext(
    '(function(){\n"use strict";\n' + body + "\nreturn { featureCatalogFullBundle135HistoricalSource, featureCatalogFullBundle135HistoricalSnapshot };\n})()",
    ctx,
    { filename: helperUrl + "#" + label }
  );
}

const idBoundary = (v, _ctx) => v;
const makeUpstream = trace => !trace ? {
  galleryCustomerCopyHistoricalSource: idBoundary, featureFamilyNativeChromeHistoricalSource: idBoundary,
  featureFamilyReadabilityHistoricalSource: idBoundary, galleryCustomerCopyHistoricalSnapshot: idBoundary,
  featureFamilyNativeChromeHistoricalSnapshot: idBoundary
} : {
  galleryCustomerCopyHistoricalSource: (s, t) => (trace.push(["gallery", t, s.length]), s),
  featureFamilyNativeChromeHistoricalSource: (s, t) => (trace.push(["nativeChrome", t, s.length]), s),
  featureFamilyReadabilityHistoricalSource: (s, t) => (trace.push(["readability", t, s.length]), s),
  galleryCustomerCopyHistoricalSnapshot: (e, l) => (trace.push(["gallerySnap", l]), e),
  featureFamilyNativeChromeHistoricalSnapshot: (e, l) => (trace.push(["nativeChromeSnap", l]), e)
};

// Unit-vs-real boundary: tests 1-12 isolate the 3 named upstream boundaries in fresh VMs; test 13 exercises real imports.
const isolatedNewMod = compileHelper(candidateHelperSrc, "isolated-new", makeUpstream(null));
const isolatedOldMod = compileHelper(originalHelperSrc, "isolated-old", makeUpstream(null));
const newIso = isolatedNewMod.featureCatalogFullBundle135HistoricalSource;
const oldIso = isolatedOldMod.featureCatalogFullBundle135HistoricalSource;
const newTrace = [], oldTrace = [], expectedCalls = ["gallery", "nativeChrome", "readability"];
const tracedNewMod = compileHelper(candidateHelperSrc, "traced-new", makeUpstream(newTrace));
const tracedOldMod = compileHelper(originalHelperSrc, "traced-old", makeUpstream(oldTrace));

const fixtureRaw = fs.readFileSync(path.join(root, "tests/fixtures/feature-catalog-full-bundle135.json"), "utf8").replace(/\r\n/g, "\n");
assert.equal(sha256(fixtureRaw), "bcde5343c0494c81f7deefeb9fcae35293f2ecee4e35e4a35ff4d84ae0f08d28");
const fixture = JSON.parse(fixtureRaw), file = "static/portal/portal-i18n.js", rows = fixture.records, prefix = "featureCatalog.entry.";
const added = new Set(fixture.missingKeys.flatMap(key => [prefix + key + ".title", prefix + key + ".description"]));
const expectedKeys = new Set(fixture.keys.flatMap(key => [prefix + key + ".title", prefix + key + ".description"]));
const failRe = /Unreviewed full-bundle135 historical/;

const beforeSource = execFileSync("git", ["show", fixture.base_sha + ":" + file], { cwd: root, encoding: "utf8", maxBuffer: 16e6 }).replace(/\r\n/g, "\n");
assert.equal(sha256(beforeSource), fixture.beforeLfSha256);
let afterSource = beforeSource;
for (const row of rows) { assert.equal(afterSource.split(row.old).length - 1, 1); afterSource = afterSource.replace(row.old, () => row.new); }
assert.equal(sha256(afterSource), fixture.afterLfSha256);
const rowOffsets = rows.map(row => { const at = afterSource.indexOf(row.new); assert(at >= 0 && at === afterSource.lastIndexOf(row.new)); return at; });
const sampleIndices = new Set([0, 1, Math.floor(rows.length / 2), rows.length - 1]);
const reorderSampleIndices = new Set([0, 1, Math.floor(rows.length / 2), rows.length - 3, rows.length - 2]);
const mutateNew = s => s.endsWith('",') ? s.slice(0, -2) + 'X",' : s.slice(0, -1) + "X" + s.slice(-1);

const SUBDUB_FALLBACK_MARKER = "    const extensionBalanceFallback = {";
const SUBDUB_BANNER_MARKER = "    const extensionBannerHtml = `";
const SUBDUB_BALANCE_NEW = '<span>${safeText(extensionBalanceFallback)}</span>';
const SUBDUB_BALANCE_OLD = '<span>${safeText(uiText("subdubExtensionUi.balanceBody", "Cần tài khoản đã nạp Xu để sử dụng dịch trực tiếp."))}</span>';
const subdubGood = "/* P */\n" + SUBDUB_FALLBACK_MARKER + "\n      vi: 'a'\n    };\n" + SUBDUB_BANNER_MARKER + SUBDUB_BALANCE_NEW + "`;\n";
const subdubExpected = "/* P */\n" + SUBDUB_BANNER_MARKER + SUBDUB_BALANCE_OLD + "`;\n";
const subdubBad = "/* P */\n" + SUBDUB_FALLBACK_MARKER + "\n    };\n";

function runTraced(mod, trace, input, target) {
  trace.length = 0;
  try { return { ok: true, out: mod.featureCatalogFullBundle135HistoricalSource(input, target), trace: trace.slice() }; }
  catch (err) { return { ok: false, err, trace: trace.slice() }; }
}

function assertMatrix(total, sampleSet, expectedSampled, buildBad) {
  let covered = 0, sampled = 0;
  for (let i = 0; i < total; i++) {
    const bad = buildBad(i);
    assert.throws(() => newIso(bad, file), failRe);
    if (sampleSet.has(i)) { assert.throws(() => oldIso(bad, file), failRe); sampled++; }
    covered++;
  }
  assert.equal(covered, total);
  assert.equal(sampled, expectedSampled);
}

test("isolated parity: canonical full-source forward/inverse hash, output and upstream order", () => {
  const oldRun = runTraced(tracedOldMod, oldTrace, afterSource, file);
  const newRun = runTraced(tracedNewMod, newTrace, afterSource, file);
  assert(oldRun.ok && newRun.ok && newRun.out === oldRun.out && newRun.out === beforeSource);
  assert.equal(sha256(oldRun.out), fixture.beforeLfSha256);
  assert.equal(sha256(newRun.out), fixture.beforeLfSha256);
  assert.deepEqual(newRun.trace, expectedCalls.map(k => [k, file, afterSource.length]));
  assert.deepEqual(newRun.trace, oldRun.trace);
  assert.equal(newIso(newRun.out, file), beforeSource);
  assert.equal(newIso(beforeSource, file), oldIso(beforeSource, file));
});

test("isolated parity: prefix and suffix unrelated text with replacement tokens preserved byte-exact", () => {
  const pre = "/* LEAD $& $1 $$ $' $` */\n", post = "\n/* TAIL $& $1 $$ $' $` */";
  const wrapped = pre + afterSource + post;
  assert.equal(newIso(wrapped, file), oldIso(wrapped, file));
  assert.equal(newIso(wrapped, file), pre + beforeSource + post);
  assert.equal(newIso(pre + beforeSource + post, file), pre + beforeSource + post);
});

test("isolated matrix: rejects all 289 missing records (OLD sampled 4)", () => assertMatrix(rows.length, sampleIndices, 4, i => afterSource.slice(0, rowOffsets[i]) + afterSource.slice(rowOffsets[i] + rows[i].new.length)));
test("isolated matrix: rejects all 289 duplicated records (OLD sampled 4)", () => assertMatrix(rows.length, sampleIndices, 4, i => afterSource + (rows[i].new.includes("\n") ? "\n" + rows[i].new : "\n// " + rows[i].new)));
test("isolated matrix: rejects all 289 changed records (OLD sampled 4)", () => assertMatrix(rows.length, sampleIndices, 4, i => afterSource.slice(0, rowOffsets[i]) + mutateNew(rows[i].new) + afterSource.slice(rowOffsets[i] + rows[i].new.length)));
test("isolated matrix: rejects all 288 reordered adjacent records (OLD sampled 5)", () => assertMatrix(rows.length - 1, reorderSampleIndices, 5, i => {
  const a = rowOffsets[i], b = rowOffsets[i + 1], r1 = rows[i], r2 = rows[i + 1];
  assert(a + r1.new.length <= b);
  return afterSource.slice(0, a) + r2.new + afterSource.slice(a + r1.new.length, b) + r1.new + afterSource.slice(b + r2.new.length);
}));

test("isolated guards: rejects outside duplicates, detached locale, duplicate markers and partial/extra counts", () => {
  const singleIdx = rows.findIndex(r => r.kind === "replace" && r.locale === "vi" && !r.new.includes("\n"));
  assert(singleIdx >= 0);
  const r = rows[singleIdx], at = rowOffsets[singleIdx];
  const withoutSingle = afterSource.slice(0, at) + afterSource.slice(at + r.new.length);
  const firstAdded = '      "' + [...added][0] + '": "PARTIAL",\n';
  const ownerStartMarker = "  const FEATURE_CATALOG_MESSAGES = {", ownerEndMarker = "\n  // Media Studio follows";
  const enMarker = "    en: {\n", viMarker = "    vi: {\n";
  const ownerStart = afterSource.indexOf(ownerStartMarker), ownerEnd = afterSource.indexOf(ownerEndMarker, ownerStart);
  assert(ownerStart >= 0 && ownerEnd > ownerStart && afterSource.indexOf(ownerStartMarker, ownerStart + ownerStartMarker.length) === -1 && afterSource.indexOf(ownerEndMarker, ownerEnd + ownerEndMarker.length) === -1);
  const ownerSection = afterSource.slice(ownerStart, ownerEnd), relOwnedEnAt = ownerSection.indexOf(enMarker), ownedEnAt = ownerStart + relOwnedEnAt, outsideEnAt = afterSource.indexOf(enMarker);
  assert(outsideEnAt >= 0 && outsideEnAt < ownerStart && relOwnedEnAt > 0 && ownedEnAt + enMarker.length <= ownerEnd && ownerSection.indexOf(enMarker, relOwnedEnAt + enMarker.length) === -1);
  assert.equal(afterSource.slice(ownedEnAt, ownedEnAt + enMarker.length), enMarker);
  const cases = [
    ["prefix raw dup", "// " + r.new + "\n" + afterSource],
    ["other locale raw dup", afterSource.replace("    en: {\n", "    en: {\n      // " + r.new + "\n")],
    ["suffix raw dup", afterSource + "\n// " + r.new],
    ["detached into en", withoutSingle.replace("    en: {\n", "    en: {\n" + r.new + "\n")],
    ["detached outside owner", withoutSingle + "\n" + r.new],
    ["duplicate start marker", afterSource + "\n  const FEATURE_CATALOG_MESSAGES = {"],
    ["duplicate end marker", afterSource + "\n  // Media Studio follows"],
    ["duplicate locale marker", afterSource.slice(0, ownedEnAt) + viMarker + afterSource.slice(ownedEnAt)],
    ["duplicate locale close", afterSource.replace("\n  // Media Studio follows", "\n    }\n  };\n  // Media Studio follows")],
    ["extra expected key count", afterSource + '\n      "' + [...expectedKeys][0] + '": "EXTRA",'],
    ["partial added key set", beforeSource.replace("    vi: {\n", "    vi: {\n" + firstAdded)]
  ];
  for (const [label, bad] of cases) {
    assert.throws(() => newIso(bad, file), failRe, label + " (new)");
    assert.throws(() => oldIso(bad, file), failRe, label + " (old)");
  }
  const outsideControl = afterSource.replace(enMarker, viMarker + enMarker);
  const oldOutside = oldIso(outsideControl, file), newOutside = newIso(outsideControl, file);
  assert.equal(newOutside, oldOutside);
  assert.equal(newOutside.slice(0, ownerStart + viMarker.length), outsideControl.slice(0, ownerStart + viMarker.length));
  assert.equal(newOutside, beforeSource.slice(0, outsideEnAt) + viMarker + beforeSource.slice(outsideEnAt));
});

test("isolated parity: preserves no-new-owned-key OLD and unknown bytes verbatim", () => {
  const customKey = '      "featureCatalog.entry.custom_untracked_xyz.title": "CUSTOM",\n';
  const inputs = [
    '/* UNKNOWN_TEXT */\nconst obj = {\n  "featureCatalog.entry.dashboard.title": "RAW"\n};\n',
    beforeSource.replace("    vi: {\n", "    vi: {\n" + customKey),
    beforeSource.replace("  const FEATURE_CATALOG_MESSAGES = {", "/* NO_ADDED */")
  ];
  for (const input of inputs) {
    assert.equal(newIso(input, file), oldIso(input, file));
    assert.equal(newIso(input, file), input);
  }
});

test("isolated boundaries: peels SubDub, preserves unrelated paths and calls 3 upstream boundaries in order", () => {
  for (const [mod, tr] of [[tracedOldMod, oldTrace], [tracedNewMod, newTrace]]) {
    const g = runTraced(mod, tr, subdubGood, "static/portal/portal.js");
    assert(g.ok && g.out === subdubExpected);
    assert.deepEqual(g.trace, expectedCalls.map(k => [k, "static/portal/portal.js", subdubExpected.length]));
    const b = runTraced(mod, tr, subdubBad, "static/portal/portal.js");
    assert(!b.ok && failRe.test(b.err.message) && b.trace.length === 0);
    const u = runTraced(mod, tr, afterSource, "customer/unrelated.js");
    assert(u.ok && u.out === afterSource);
    assert.deepEqual(u.trace, expectedCalls.map(k => [k, "customer/unrelated.js", afterSource.length]));
  }
});

test("isolated purity: repeated alternating calls stay pure with zero state leakage", () => {
  const pre = "/* ALT $& */\n", post = "\n/* ALT $$ */";
  const bad = afterSource.slice(0, rowOffsets[1]) + mutateNew(rows[1].new) + afterSource.slice(rowOffsets[1] + rows[1].new.length);
  for (let round = 0; round < 3; round++) {
    assert.equal(newIso(afterSource, file), beforeSource);
    assert.throws(() => newIso(bad, file), failRe);
    assert.equal(newIso(beforeSource, file), beforeSource);
    assert.equal(newIso(pre + afterSource + post, file), pre + beforeSource + post);
    assert.throws(() => newIso(afterSource + "\n// " + rows[1].new, file), failRe);
    assert.equal(newIso(afterSource, "customer/other.js"), afterSource);
  }
});

test("protected helper pins, SubDub peel, upstream call order and snapshot remain exact", () => {
  assert(candidateHelperSrc.trimEnd().split("\n").length <= 150);
  const exactUpstreamOrder = "source=galleryCustomerCopyHistoricalSource(source,target);\n  source=featureFamilyNativeChromeHistoricalSource(source,target);\n  source=featureFamilyReadabilityHistoricalSource(source,target);\n  if(target!==file)return source;";
  for (const snippet of [
    EXPECTED_IMPORT_HEADER.trimEnd(),
    '"bcde5343c0494c81f7deefeb9fcae35293f2ecee4e35e4a35ff4d84ae0f08d28"',
    '"fdfe2f753e641c5a5ecc7d6a19305fa3c42b7b30"',
    '"a342ad1156e277bb3a529b6cda7b396fde528d19bae098a8662c392fb197ae1c"',
    '"6c6e866460c6e0473ecd7dbe6715673cf7ab6019b92f2dd44fa966f21c7105e2"',
    "function peelSubdubCustomerFallback(source, target) {",
    "export function featureCatalogFullBundle135HistoricalSnapshot(entries,locale){",
    exactUpstreamOrder
  ]) assert(candidateHelperSrc.includes(snippet), "missing protected snippet");
  assert.deepEqual(isolatedNewMod.featureCatalogFullBundle135HistoricalSnapshot([["unknown.k", "v"]], "vi").map(r => [...r]), [["unknown.k", "v"]]);
  assert.deepEqual(isolatedOldMod.featureCatalogFullBundle135HistoricalSnapshot([["unknown.k", "v"]], "vi").map(r => [...r]), [["unknown.k", "v"]]);
  assert.throws(() => isolatedNewMod.featureCatalogFullBundle135HistoricalSnapshot([["unknown.k", "v"]], "xx"), failRe);
  assert.throws(() => isolatedNewMod.featureCatalogFullBundle135HistoricalSnapshot([[[...added][0], "bad"]], "vi"), failRe);
});

test("isolated lex controls: line-start, tab, CR, LF, LS, PS vs comment and mid-line against OLD regex", () => {
  const origDeclRe = /^[ \t]*"(featureCatalog\.entry\.[a-z0-9_]+\.(?:title|description))":/gm;
  const isOrigDecl = s => [...s.matchAll(origDeclRe)].some(m => added.has(m[1]));
  const knownAddedKey = prefix + fixture.missingKeys[0] + ".title";
  assert(added.has(knownAddedKey));
  const decl = '"' + knownAddedKey + '": "v",';
  const cases = [
    ["line-start", decl, true], ["tab", "\t" + decl, true], ["space-tab", "  \t" + decl, true],
    ["CR", "x\r" + decl, true], ["LF", "x\n" + decl, true], ["LS", "x\u2028" + decl, true], ["PS", "x\u2029" + decl, true],
    ["comment", "// " + decl, false], ["indented-comment", "  // " + decl, false], ["block-comment", "/* */ " + decl, false], ["mid-line", "const s = " + decl, false]
  ];
  for (const [kind, rawInput, expectedDecl] of cases) {
    assert.equal(isOrigDecl(rawInput), expectedDecl, kind + " raw regex");
    const oldRaw = runTraced(tracedOldMod, oldTrace, rawInput, file), newRaw = runTraced(tracedNewMod, newTrace, rawInput, file);
    if (expectedDecl) {
      assert(!oldRaw.ok && !newRaw.ok && failRe.test(oldRaw.err.message) && failRe.test(newRaw.err.message), kind + " fail");
      assert.deepEqual(oldRaw.trace, [], kind + " old before upstream"); assert.deepEqual(newRaw.trace, [], kind + " new before upstream");
    } else {
      assert(oldRaw.ok && newRaw.ok && oldRaw.out === rawInput && newRaw.out === rawInput, kind + " unchanged");
      assert.deepEqual(oldRaw.trace.map(x => x[0]), expectedCalls); assert.deepEqual(newRaw.trace.map(x => x[0]), expectedCalls);
    }
    const marked = "  const FEATURE_CATALOG_MESSAGES = {\n" + rawInput + "\n  // Media Studio follows";
    assert.equal(isOrigDecl(marked), expectedDecl, kind + " marked regex");
    const oldM = runTraced(tracedOldMod, oldTrace, marked, file), newM = runTraced(tracedNewMod, newTrace, marked, file);
    assert.deepEqual(oldM.trace.map(x => x[0]), expectedCalls); assert.deepEqual(newM.trace.map(x => x[0]), expectedCalls);
    if (expectedDecl) assert(!oldM.ok && !newM.ok && failRe.test(oldM.err.message) && failRe.test(newM.err.message), kind + " fail after upstream");
    else assert(oldM.ok && newM.ok && oldM.out === marked && newM.out === marked, kind + " marked unchanged");
  }
});

test("real-upstream smoke: actual module imports canonical, malformed, SubDub, CSS readability, native-chrome and snapshot", async () => {
  const realMod = await import(helperUrl);
  const realOld = compileHelper(originalHelperSrc, "real-upstream-old", {
    galleryCustomerCopyHistoricalSource, featureFamilyNativeChromeHistoricalSource, featureFamilyReadabilityHistoricalSource,
    galleryCustomerCopyHistoricalSnapshot, featureFamilyNativeChromeHistoricalSnapshot
  });
  const malformed = afterSource.slice(0, rowOffsets[0]) + afterSource.slice(rowOffsets[0] + rows[0].new.length);
  const cssAnchor = "/* Clean end-user catalog cards: hide technical engine, boundary and readiness labels */\n.portal-module-card-signals,\n.portal-boundary-label,\n.portal-engine-label,\n.portal-readiness-label {\n  display: none !important;\n}\n\n";
  const cssInput = "/* CSS */\n" + cssAnchor + FAMILY_READABILITY_ADDITION;
  const nativeChromeBad = '  function renderFeatureFamily(page, context) {\n    return `<div class="portal-section-heading"><div><h2>`;\n  function nextFn() {}\n';
  for (const arm of [realMod, realOld]) {
    assert.equal(arm.featureCatalogFullBundle135HistoricalSource(afterSource, file), beforeSource);
    assert.throws(() => arm.featureCatalogFullBundle135HistoricalSource(malformed, file), failRe);
    assert.equal(arm.featureCatalogFullBundle135HistoricalSource(subdubGood, "static/portal/portal.js"), subdubExpected);
    assert.throws(() => arm.featureCatalogFullBundle135HistoricalSource(subdubBad, "static/portal/portal.js"), failRe);
    assert.equal(arm.featureCatalogFullBundle135HistoricalSource(cssInput, "static/portal/portal-theme.css"), "/* CSS */\n" + cssAnchor);
    assert.throws(() => arm.featureCatalogFullBundle135HistoricalSource(nativeChromeBad, "static/portal/portal.js"), /Unreviewed feature-family native chrome/);
    assert.equal(arm.featureCatalogFullBundle135HistoricalSource(afterSource, "customer/unrelated.js"), afterSource);
    assert.deepEqual(arm.featureCatalogFullBundle135HistoricalSnapshot([["unknown.k", "v"]], "vi").map(r => [...r]), [["unknown.k", "v"]]);
  }
});
