import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { adminCustomerCreateDialogHistoricalSource } from "./helpers/admin-customer-create-dialog-historical.mjs";
import { voiceStudioDefaultLabelHistoricalSource } from "./helpers/voice-studio-default-label-historical.mjs";
import {
  replaceOnce, swapOnce, measureNoIo, gitOut, readRaw, toLf,
} from "./helpers/voice-studio-default-single-label-subject.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_SHA = "382155fba311069f344975661cc7b73627f70578";
const PORTAL_FILE = "static/portal/portal.js";
const HELPER_URL = new URL("./helpers/voice-studio-default-label-historical.mjs", import.meta.url);
const HELPER_SOURCE = fs.readFileSync(HELPER_URL, "utf8");
const baseLf = gitOut(root, ["show", `${BASE_SHA}:${PORTAL_FILE}`]);
const baseCrlf = baseLf.replace(/\n/g, "\r\n");
const currentPhys = adminCustomerCreateDialogHistoricalSource(readRaw(root, PORTAL_FILE), PORTAL_FILE);
const currentLf = toLf(currentPhys);
const currentCrlf = currentLf.replace(/\n/g, "\r\n");
const expectedPhys = currentPhys === currentCrlf ? baseCrlf : baseLf;
let moduleSeq = 0;

const R0_OLD =
  '        const checkboxLabel = field.checkboxLabelKey\n' +
  '          ? uiText(field.checkboxLabelKey, field.checkboxLabel || "Tôi xác nhận")\n' +
  '          : (field.checkboxLabel || "Tôi xác nhận");';
const R0_NEW =
  '        const checkboxLabel = field.singleCheckboxLabel === true && !hasRequiredIndicator\n' +
  '          ? fieldLabel\n' +
  '          : field.checkboxLabelKey\n' +
  '            ? uiText(field.checkboxLabelKey, field.checkboxLabel || "Tôi xác nhận")\n' +
  '            : (field.checkboxLabel || "Tôi xác nhận");';
const R1_OLD =
  '      return `<div class="portal-field${wide ? " portal-field--wide" : ""}"${wrapperData}><label for="${id}">${safeText(fieldLabel)}${requiredMark}</label>${control}${help}${staged}${referencePicker}</div>`;';
const R1_NEW =
  '      return `<div class="portal-field${wide ? " portal-field--wide" : ""}"${wrapperData}>${field.type === "checkbox" && field.singleCheckboxLabel === true && !hasRequiredIndicator && field.control !== "textarea" && field.control !== "select" ? "" : `<label for="${id}">${safeText(fieldLabel)}${requiredMark}</label>`}${control}${help}${staged}${referencePicker}</div>`;';
const R2_OLD =
  '      { name: "is_default", label: voiceStudioText("field.isDefault.label", "Ưu tiên hồ sơ này"), type: "checkbox", checkboxLabelKey: "customerVoiceStudio.field.isDefault.confirm", help: voiceStudioText("field.isDefault.help", "") },';
const R2_NEW =
  '      { name: "is_default", label: voiceStudioText("field.isDefault.label", "Ưu tiên hồ sơ này"), type: "checkbox", singleCheckboxLabel: true, checkboxLabelKey: "customerVoiceStudio.field.isDefault.confirm", help: voiceStudioText("field.isDefault.help", "") },';

async function loadIsolatedHelper(withAccessor = false) {
  const accessor = withAccessor
    ? '\nexport function __testCacheSnapshot() {\n' +
      '  return typeof recentSuccesses === "undefined"\n' +
      '    ? []\n' +
      '    : recentSuccesses.map((entry) => ({ file: entry.file, source: entry.source, result: entry.result }));\n' +
      '}\n'
    : "";
  const tail = `\n// isolated-instance-${++moduleSeq}\n`;
  const url = `data:text/javascript;base64,${Buffer.from(HELPER_SOURCE + accessor + tail, "utf8").toString("base64")}`;
  return import(url);
}

function measureScans(fn) {
  const origIndexOf = String.prototype.indexOf;
  const origIncludes = String.prototype.includes;
  const counts = { indexOf: 0, includes: 0 };
  String.prototype.indexOf = function (...args) {
    counts.indexOf += 1;
    return origIndexOf.apply(this, args);
  };
  String.prototype.includes = function (...args) {
    counts.includes += 1;
    return origIncludes.apply(this, args);
  };
  try {
    return { out: fn(), counts, error: null };
  } catch (error) {
    return { out: undefined, counts, error };
  } finally {
    String.prototype.indexOf = origIndexOf;
    String.prototype.includes = origIncludes;
  }
}

function assertSnapshotsEqual(got, expected, label) {
  assert.equal(got.length, expected.length, `${label}: cache length`);
  for (let i = 0; i < expected.length; i += 1) {
    assert.equal(got[i].file, expected[i].file, `${label}: entry ${i} file`);
    assert.equal(got[i].source === expected[i].source, true, `${label}: entry ${i} exact source`);
    assert.equal(got[i].result === expected[i].result, true, `${label}: entry ${i} exact result`);
  }
}

test("default-label memo caches up to 2 exact LF/CRLF pairs, refreshes LRU, and revalidates evicted input", async () => {
  const mod = await loadIsolatedHelper(true);
  const fn = mod.voiceStudioDefaultLabelHistoricalSource;
  const eLf = { file: PORTAL_FILE, source: currentLf, result: baseLf };
  const eCrlf = { file: PORTAL_FILE, source: currentCrlf, result: baseCrlf };
  const outsideA = `/* outside-a */\n${currentLf}\n/* tail-a */\n`;
  const expectedA = `/* outside-a */\n${baseLf}\n/* tail-a */\n`;
  const eA = { file: PORTAL_FILE, source: outsideA, result: expectedA };

  let r = measureScans(() => fn(currentLf, PORTAL_FILE));
  assert.equal(r.error, null); assert.equal(r.out, baseLf); assert.ok(r.counts.indexOf > 0);
  assertSnapshotsEqual(mod.__testCacheSnapshot(), [eLf], "after cold LF");

  r = measureScans(() => fn(currentLf, PORTAL_FILE));
  assert.equal(r.error, null); assert.equal(r.out, baseLf);
  assert.deepEqual(r.counts, { indexOf: 0, includes: 0 });
  assertSnapshotsEqual(mod.__testCacheSnapshot(), [eLf], "after warm LF");

  r = measureScans(() => fn(currentCrlf, PORTAL_FILE));
  assert.equal(r.error, null); assert.equal(r.out, baseCrlf); assert.ok(r.counts.indexOf > 0);
  assertSnapshotsEqual(mod.__testCacheSnapshot(), [eCrlf, eLf], "after cold CRLF");

  r = measureScans(() => fn(currentLf, PORTAL_FILE));
  assert.equal(r.error, null); assert.equal(r.out, baseLf);
  assert.deepEqual(r.counts, { indexOf: 0, includes: 0 });
  assertSnapshotsEqual(mod.__testCacheSnapshot(), [eLf, eCrlf], "alternating LF hit refreshes LRU");

  r = measureScans(() => fn(currentCrlf, PORTAL_FILE));
  assert.equal(r.error, null); assert.equal(r.out, baseCrlf);
  assert.deepEqual(r.counts, { indexOf: 0, includes: 0 });
  assertSnapshotsEqual(mod.__testCacheSnapshot(), [eCrlf, eLf], "alternating CRLF hit refreshes LRU");

  r = measureScans(() => fn(outsideA, PORTAL_FILE));
  assert.equal(r.error, null); assert.equal(r.out, expectedA); assert.ok(r.counts.indexOf > 0);
  assertSnapshotsEqual(mod.__testCacheSnapshot(), [eA, eCrlf], "third valid input evicts LRU LF");

  r = measureScans(() => fn(currentCrlf, PORTAL_FILE));
  assert.equal(r.error, null); assert.equal(r.out, baseCrlf);
  assert.deepEqual(r.counts, { indexOf: 0, includes: 0 });
  assertSnapshotsEqual(mod.__testCacheSnapshot(), [eCrlf, eA], "retained CRLF still hits");

  r = measureScans(() => fn(currentLf, PORTAL_FILE));
  assert.equal(r.error, null); assert.equal(r.out, baseLf); assert.ok(r.counts.indexOf > 0);
  assertSnapshotsEqual(mod.__testCacheSnapshot(), [eLf, eCrlf], "evicted LF revalidates");
});

test("warm default-label memo preserves type checks, foreign identity, empty, and no-op without mutating cache", async () => {
  const mod = await loadIsolatedHelper(true);
  const fn = mod.voiceStudioDefaultLabelHistoricalSource;
  assert.equal(fn(currentLf, PORTAL_FILE), baseLf);
  assert.equal(fn(currentCrlf, PORTAL_FILE), baseCrlf);
  const warmed = [
    { file: PORTAL_FILE, source: currentCrlf, result: baseCrlf },
    { file: PORTAL_FILE, source: currentLf, result: baseLf },
  ];
  assertSnapshotsEqual(mod.__testCacheSnapshot(), warmed, "initial warm");

  for (const bad of [null, undefined, 42, true, Buffer.from(currentLf), [currentLf], {}, new String(currentLf)]) {
    const r1 = measureScans(() => fn(bad, PORTAL_FILE));
    assert.ok(r1.error instanceof TypeError && /^FAIL:/.test(r1.error.message));
    assert.deepEqual(r1.counts, { indexOf: 0, includes: 0 });
    assertSnapshotsEqual(mod.__testCacheSnapshot(), warmed, "bad source");
    const r2 = measureScans(() => fn(currentLf, bad));
    assert.ok(r2.error instanceof TypeError && /^FAIL:/.test(r2.error.message));
    assert.deepEqual(r2.counts, { indexOf: 0, includes: 0 });
    assertSnapshotsEqual(mod.__testCacheSnapshot(), warmed, "bad file");
  }
  const boxedFile = measureScans(() => fn(currentLf, new String(PORTAL_FILE)));
  assert.ok(boxedFile.error instanceof TypeError && /^FAIL:/.test(boxedFile.error.message));
  assert.deepEqual(boxedFile.counts, { indexOf: 0, includes: 0 });
  assertSnapshotsEqual(mod.__testCacheSnapshot(), warmed, "boxed portal file");

  for (const foreign of ["static/portal/portal-i18n.js", "static/portal/portal-auth.js", "static/portal/integration.js"]) {
    const r = measureScans(() => fn(currentLf, foreign));
    assert.equal(r.error, null); assert.equal(r.out, currentLf);
    assert.deepEqual(r.counts, { indexOf: 0, includes: 0 });
    assertSnapshotsEqual(mod.__testCacheSnapshot(), warmed, `foreign ${foreign}`);
  }
  const emptyRes = measureScans(() => fn("", PORTAL_FILE));
  assert.equal(emptyRes.error, null); assert.equal(emptyRes.out, "");
  assert.deepEqual(emptyRes.counts, { indexOf: 0, includes: 0 });
  assertSnapshotsEqual(mod.__testCacheSnapshot(), warmed, "empty source");

  for (const noop of [baseLf, baseCrlf, "const y = other.singleCheckboxLabel;"]) {
    const r = measureScans(() => fn(noop, PORTAL_FILE));
    assert.equal(r.error, null); assert.equal(r.out, noop);
    assert.equal(r.counts.indexOf, 0);
    assertSnapshotsEqual(mod.__testCacheSnapshot(), warmed, "noop source");
  }
});

test("warm default-label memo fails closed on every malformed vector and leaves full cache entries unchanged", async () => {
  const mod = await loadIsolatedHelper(true);
  const fn = mod.voiceStudioDefaultLabelHistoricalSource;
  assert.equal(fn(currentLf, PORTAL_FILE), baseLf);
  assert.equal(fn(currentCrlf, PORTAL_FILE), baseCrlf);
  const warmed = [
    { file: PORTAL_FILE, source: currentCrlf, result: baseCrlf },
    { file: PORTAL_FILE, source: currentLf, result: baseLf },
  ];
  assertSnapshotsEqual(mod.__testCacheSnapshot(), warmed, "initial warm before errors");

  const commentNegatives = [R0_NEW, R1_NEW, R2_NEW].flatMap((rec) => [
    replaceOnce(currentLf, rec, `//${rec}`),
    replaceOnce(currentLf, rec, `/*${rec}`),
  ]);
  const vectors = [
    replaceOnce(currentLf, R0_NEW, R0_OLD),
    replaceOnce(currentLf, R1_NEW, R1_OLD),
    replaceOnce(currentLf, R2_NEW, R2_OLD),
    replaceOnce(currentLf, R0_NEW, `${R0_NEW}\n${R0_NEW}`),
    replaceOnce(currentLf, R1_NEW, `${R1_NEW}\n${R1_NEW}`),
    replaceOnce(currentLf, R2_NEW, `${R2_NEW}\n${R2_NEW}`),
    replaceOnce(currentLf, R0_NEW, replaceOnce(R0_NEW, "field.singleCheckboxLabel === true", "field.singleCheckboxLabel === false")),
    replaceOnce(currentLf, R2_NEW, replaceOnce(R2_NEW, "singleCheckboxLabel: true", "singleCheckboxLabel: false")),
    replaceOnce(currentLf, R0_NEW, replaceOnce(R0_NEW, " && !hasRequiredIndicator", "")),
    replaceOnce(currentLf, R1_NEW, replaceOnce(R1_NEW, " && !hasRequiredIndicator", "")),
    replaceOnce(currentLf, R1_NEW, replaceOnce(R1_NEW, ' && field.control !== "textarea"', "")),
    replaceOnce(currentLf, R1_NEW, replaceOnce(R1_NEW, ' && field.control !== "select"', "")),
    ...commentNegatives,
    replaceOnce(currentLf, R1_NEW, `const s = '${R1_NEW}';`),
    replaceOnce(currentLf, R2_NEW, `${R2_NEW} // trailing`),
    replaceOnce(currentLf, R0_NEW, `\r${R0_NEW}`),
    replaceOnce(currentLf, `${R1_NEW}\n`, `${R1_NEW}\r`),
    replaceOnce(currentLf, `${R2_NEW}\n`, `${R2_NEW}\r\r\n`),
    replaceOnce(currentLf, `${R0_NEW}\n`, `${R0_NEW.replace("\n", "\r\n")}\n`),
    swapOnce(currentLf, R0_NEW, R1_NEW),
    swapOnce(currentLf, R1_NEW, R2_NEW),
    `${currentLf}\n${R2_OLD}\n`,
  ];
  for (let idx = 0; idx < vectors.length; idx += 1) {
    const vec = vectors[idx];
    assert.notEqual(vec, currentLf);
    assert.notEqual(vec, currentCrlf);
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const r = measureScans(() => fn(vec, PORTAL_FILE));
      assert.ok(r.error instanceof Error && /^FAIL:/.test(r.error.message), `vector ${idx} attempt ${attempt}`);
      assert.ok(r.counts.indexOf > 0, `vector ${idx} attempt ${attempt} must validate`);
      assertSnapshotsEqual(mod.__testCacheSnapshot(), warmed, `vector ${idx} attempt ${attempt}`);
    }
  }
});

test("distinct outside changes never collide, canonical records stay intact, and zero I/O remains", async () => {
  const mod = await loadIsolatedHelper(true);
  const fn = mod.voiceStudioDefaultLabelHistoricalSource;
  const zero = { reads: 0, hashes: 0, execs: 0 };
  const expectedR0OldBlock = [
    "const R0_OLD_LINES = Object.freeze([",
    ...R0_OLD.split("\n").map((line) => `  '${line}',`),
    "]);",
  ].join("\n");
  assert.ok(toLf(HELPER_SOURCE).includes(`\n${expectedR0OldBlock}\n`), "canonical R0_OLD_LINES array literal missing");
  for (const rec of [R1_OLD, R2_OLD, R1_NEW, R2_NEW]) {
    assert.ok(HELPER_SOURCE.includes(rec), "canonical record literal missing");
  }
  for (const line of R0_NEW.split("\n")) {
    assert.ok(HELPER_SOURCE.includes(line), "canonical R0 line literal missing");
  }
  assert.equal(/\bimport\b|\brequire\(|\bprocess\b|\bfetch\(|\bglobalThis\b/.test(HELPER_SOURCE), false);

  const cold = measureNoIo(() => fn(currentLf, PORTAL_FILE));
  assert.equal(cold.out, baseLf); assert.deepEqual(cold.counts, zero);
  const warm = measureNoIo(() => fn(currentLf, PORTAL_FILE));
  assert.equal(warm.out, baseLf); assert.deepEqual(warm.counts, zero);
  const noop = measureNoIo(() => fn(baseLf, PORTAL_FILE));
  assert.equal(noop.out, baseLf); assert.deepEqual(noop.counts, zero);

  const outsideA = `/* outside-a */\n${currentLf}\n/* tail-a */\n`;
  const expectedA = `/* outside-a */\n${baseLf}\n/* tail-a */\n`;
  const trimmedA = outsideA.slice(0, -1);
  const expectedTrimmedA = expectedA.slice(0, -1);
  const outsideB = `/* outside-b */\n${currentLf}\n/* tail-b */\n`;
  const expectedB = `/* outside-b */\n${baseLf}\n/* tail-b */\n`;

  assert.equal(fn(outsideA, PORTAL_FILE), expectedA);
  let r = measureScans(() => fn(outsideA, PORTAL_FILE));
  assert.equal(r.out, expectedA); assert.deepEqual(r.counts, { indexOf: 0, includes: 0 });
  r = measureScans(() => fn(trimmedA, PORTAL_FILE));
  assert.equal(r.out, expectedTrimmedA); assert.ok(r.counts.indexOf > 0);
  r = measureScans(() => fn(outsideB, PORTAL_FILE));
  assert.equal(r.out, expectedB); assert.ok(r.counts.indexOf > 0);
  assertSnapshotsEqual(mod.__testCacheSnapshot(), [
    { file: PORTAL_FILE, source: outsideB, result: expectedB },
    { file: PORTAL_FILE, source: trimmedA, result: expectedTrimmedA },
  ], "outside distinct entries");
  assert.equal(fn(outsideB, "static/portal/portal-i18n.js"), outsideB);
  assert.equal(fn(trimmedA, "static/portal/portal-auth.js"), trimmedA);
});

test("direct module 100 warm repeated calls on physical portal complete under 500ms", () => {
  assert.equal(voiceStudioDefaultLabelHistoricalSource(currentPhys, PORTAL_FILE), expectedPhys);
  const start = performance.now();
  for (let i = 0; i < 100; i += 1) {
    assert.equal(voiceStudioDefaultLabelHistoricalSource(currentPhys, PORTAL_FILE), expectedPhys);
  }
  const elapsedMs = performance.now() - start;
  assert.ok(elapsedMs < 500, `expected 100 warm repeated calls < 500ms, got ${elapsedMs.toFixed(2)}ms`);
});
