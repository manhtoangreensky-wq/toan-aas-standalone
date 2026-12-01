import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  voiceLibraryNaturalHistoricalSource as inverse,
  voiceLibraryNaturalHistoricalSnapshot as snapshot,
} from "./helpers/voice-library-natural-guidance-historical.mjs";
import { voiceUploadSelectionHistoricalSource } from "./helpers/voice-upload-selection-historical.mjs";
import { voiceFlowNaturalHistoricalSource } from "./helpers/voice-flow-natural-guidance-historical.mjs";
import { voiceStepsNaturalHistoricalSource } from "./helpers/voice-steps-natural-guidance-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sha = value => createHash("sha256").update(value).digest("hex");
const rawFixture = fs
  .readFileSync(new URL("./fixtures/voice-library-natural-guidance-history.json", import.meta.url), "utf8")
  .replace(/\r\n/g, "\n");
const fixture = JSON.parse(rawFixture);
const OWNED_FILE = fixture.file;
const currentLF = voiceStepsNaturalHistoricalSource(
  voiceFlowNaturalHistoricalSource(
    voiceUploadSelectionHistoricalSource(
      fs.readFileSync(path.join(ROOT, OWNED_FILE), "utf8"),
      OWNED_FILE,
    ),
    OWNED_FILE,
  ),
  OWNED_FILE,
).replace(/\r\n/g, "\n");
const baseLF = execFileSync("git", ["show", `${fixture.base_sha}:${OWNED_FILE}`], {
  cwd: ROOT,
  encoding: "utf8",
  maxBuffer: 30e6,
}).replace(/\r\n/g, "\n");
const currentCRLF = currentLF.replace(/\n/g, "\r\n");
const baseCRLF = baseLF.replace(/\n/g, "\r\n");

function shortestDiffPrefix(row) {
  let diffAt = 0;
  while (diffAt < row.before.length && diffAt < row.after.length && row.before[diffAt] === row.after[diffAt]) {
    diffAt += 1;
  }
  return row.after.slice(0, diffAt + 1);
}

test("1. memoized repeated current, old, wrapped, and >2 interleaved valid inputs preserve git BASE and EOL", () => {
  assert.equal(sha(rawFixture), "610bf8d86bae89023f1430dc6b9ad53eba9e206992eeffa28a400bff4fda1ee9");
  assert.equal(sha(baseLF), fixture.base_source_sha256);
  assert.equal(sha(currentLF), fixture.current_source_sha256);
  assert.notEqual(currentLF, baseLF);

  const prefixLF = "// UNKNOWN_PREFIX \u00e9 \u4e2d\n";
  const suffixLF = "\n// UNKNOWN_SUFFIX \u2014 end\n";
  const prefixCRLF = "// UNKNOWN_PREFIX \u00e9 \u4e2d\r\n";
  const suffixCRLF = "\r\n// UNKNOWN_SUFFIX \u2014 end\r\n";
  const foreignRows = [
    "  const OTHER_COPY_ROWS = [",
    ...fixture.records.map(row => `${shortestDiffPrefix(row)}__FOREIGN__","EN","ZH"],`),
    "  ];",
    "",
  ].join("\n");

  const validCases = [
    [currentLF, baseLF],
    [baseLF, baseLF],
    [currentCRLF, baseCRLF],
    [baseCRLF, baseCRLF],
    [prefixLF + currentLF + suffixLF, prefixLF + baseLF + suffixLF],
    [prefixCRLF + currentCRLF + suffixCRLF, prefixCRLF + baseCRLF + suffixCRLF],
    [prefixCRLF + currentLF + suffixCRLF, prefixCRLF + baseLF + suffixCRLF],
    [prefixLF + baseLF + suffixLF, prefixLF + baseLF + suffixLF],
    [foreignRows + currentLF, foreignRows + baseLF],
    [currentLF + "\r\n// MIXED_OUTER\r\n", baseLF + "\r\n// MIXED_OUTER\r\n"],
    ["const older = true;\n", "const older = true;\n"],
  ];

  for (const [input, expected] of validCases) {
    for (let i = 0; i < 3; i += 1) {
      assert.equal(inverse(input, OWNED_FILE), expected);
    }
  }

  const currentCopy = ("x" + currentLF).slice(1);
  assert.equal(inverse(currentCopy, OWNED_FILE), baseLF);

  const sequence = [0, 1, 2, 4, 0, 5, 6, 1, 8, 9, 0, 2, 4, 1, 3, 7, 10, 0, 1];
  for (const idx of sequence) {
    const [input, expected] = validCases[idx];
    assert.equal(inverse(input, OWNED_FILE), expected);
  }
  assert.equal(inverse(inverse(validCases[4][0], OWNED_FILE), OWNED_FILE), validCases[4][1]);
});

test("2. malformed, mixed, duplicate, and minimal-prefix inputs still throw after warming; fail-valid-fail never caches pass", () => {
  assert.equal(inverse(currentLF, OWNED_FILE), baseLF);
  assert.equal(inverse(baseLF, OWNED_FILE), baseLF);

  for (const row of fixture.records) {
    const minPrefix = shortestDiffPrefix(row);
    const badCurrentReplacements = [
      row.after.slice(0, -1),
      row.after.replace("],\n", "\n"),
      minPrefix,
      row.before,
      "",
      row.after.replace(row.after_values.vi, row.after_values.vi + "!"),
      row.after + row.after,
      row.before + row.after,
      row.after.replace(/\n/g, "\r\n"),
    ];
    for (const replacement of badCurrentReplacements) {
      assert.throws(() => inverse(currentLF.replace(row.after, () => replacement), OWNED_FILE), /Unreviewed voice/);
    }
    assert.throws(() => inverse(baseLF.replace(row.before, () => minPrefix), OWNED_FILE), /Unreviewed voice/);
  }

  let halfMixed = currentLF;
  for (const row of fixture.records.slice(0, 4)) halfMixed = halfMixed.replace(row.after, () => row.before);
  const sorted = [...fixture.records].sort((a, b) => currentLF.indexOf(a.after) - currentLF.indexOf(b.after));
  const firstLF = sorted[0];
  const lastLF = sorted[sorted.length - 1];
  const closeAt = currentLF.indexOf("\n  ];", currentLF.indexOf(lastLF.after));
  const ownerMarker = "\n  const VOICE_UI_COPY_ROWS = [";
  const ownerLine = currentLF.indexOf(ownerMarker);
  const ownerStart = ownerLine >= 0 ? ownerLine + 1 : currentLF.indexOf("  const VOICE_UI_COPY_ROWS = [");
  assert(closeAt > 0 && ownerStart >= 0);

  const wrappedLF = "// WRAP_PREFIX\n" + currentLF + "\n// WRAP_SUFFIX\n";
  const wrappedBaseLF = "// WRAP_PREFIX\n" + baseLF + "\n// WRAP_SUFFIX\n";
  const stickyFailures = [
    halfMixed,
    currentLF.replace(firstLF.after, () => firstLF.after + firstLF.after),
    currentLF.replace(lastLF.after, () => shortestDiffPrefix(lastLF)),
    currentLF.replace(firstLF.after, () => firstLF.after + "// INNER_MIXED\r\n"),
    currentLF.slice(0, closeAt),
    currentLF + "\n" + currentLF.slice(ownerStart, closeAt + 5) + "\n",
    currentLF + "\r",
  ];

  for (const bad of stickyFailures) {
    assert.throws(() => inverse(bad, OWNED_FILE), /Unreviewed voice/);
    assert.equal(inverse(currentLF, OWNED_FILE), baseLF);
    assert.equal(inverse(wrappedLF, OWNED_FILE), wrappedBaseLF);
    assert.equal(inverse(baseLF, OWNED_FILE), baseLF);
    assert.throws(() => inverse(bad, OWNED_FILE), /Unreviewed voice/);
  }
  assert.equal(inverse(currentCRLF, OWNED_FILE), baseCRLF);
  assert.throws(() => inverse(currentCRLF.replace(firstLF.after.replace(/\n/g, "\r\n"), () => firstLF.after), OWNED_FILE), /Unreviewed voice/);
});

test("3. foreign file identity and non-string rejection hold after warming owned input; snapshots remain finite and immutable", () => {
  assert.equal(inverse(currentLF, OWNED_FILE), baseLF);
  assert.equal(inverse(currentLF, OWNED_FILE), baseLF);

  const brokenForeign = currentLF.replace(fixture.records[0].after, () => "");
  for (const foreignFile of [
    "static/portal/portal.js",
    "static/portal/integration.js",
    "./static/portal/portal-i18n.js",
    "static/portal/portal-i18n.js.bak",
    "",
  ]) {
    assert.equal(inverse(currentLF, foreignFile), currentLF);
    assert.equal(inverse(baseLF, foreignFile), baseLF);
    assert.equal(inverse(brokenForeign, foreignFile), brokenForeign);
  }

  for (const bad of [null, undefined, 42, true, {}, [], Buffer.from(currentLF), new String(currentLF)]) {
    assert.throws(() => inverse(bad, OWNED_FILE), /Unreviewed voice/);
    assert.throws(() => inverse(bad, "static/portal/portal.js"), /Unreviewed voice/);
  }
  assert.equal(inverse(currentLF, OWNED_FILE), baseLF);

  for (const locale of ["vi", "en", "zh"]) {
    const currentRows = fixture.records.map(row => [row.key, row.after_values[locale]]);
    const beforeRows = fixture.records.map(row => [row.key, row.before_values[locale]]);
    const foreignHead = ["CUSTOMER", "QA <img src=x>"];
    const foreignMid = ["voiceUi.field.custom", "Custom user label"];
    const foreignTail = ["summary.custom", "Preserved trailing entry"];
    const input = Object.freeze([foreignHead, ...currentRows.slice(0, 4), foreignMid, ...currentRows.slice(4), foreignTail].map(row => Object.freeze([...row])));
    const expected = [foreignHead, ...beforeRows.slice(0, 4), foreignMid, ...beforeRows.slice(4), foreignTail];
    const inputSnap = JSON.stringify(input);

    const restored = snapshot(input, locale);
    assert.deepEqual(restored, expected);
    assert.equal(JSON.stringify(input), inputSnap);
    assert.notEqual(restored, input);
    assert.deepEqual(snapshot(expected, locale), expected);
    assert.deepEqual(snapshot([foreignHead, foreignTail], locale), [foreignHead, foreignTail]);

    assert.throws(() => snapshot([...currentRows, currentRows[0]], locale), /Unreviewed voice/);
    assert.throws(() => snapshot(currentRows.slice(1), locale), /Unreviewed voice/);
    assert.throws(() => snapshot(currentRows.map((row, idx) => (idx === 0 ? [row[0], row[1] + "!"] : row)), locale), /Unreviewed voice/);
    assert.throws(() => snapshot(currentRows.map((row, idx) => (idx === 1 ? [row[0], beforeRows[1][1]] : row)), locale), /Unreviewed voice/);
    assert.throws(() => snapshot([[currentRows[0][0]]], locale), /Unreviewed voice/);
    assert.throws(() => snapshot(currentRows, "fr"), /Unreviewed voice/);
    assert.throws(() => snapshot(null, locale), /Unreviewed voice/);
  }
});
