import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { createHash, webcrypto } from "node:crypto";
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
const normalize = value => JSON.parse(JSON.stringify(value));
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

const foreignAllPrefixesLF = [
  "  const OTHER_PRODUCT_COPY_ROWS = [",
  ...fixture.records.map(row => `${shortestDiffPrefix(row)}__FOREIGN__","EN","ZH"],`),
  "  ];",
  "",
].join("\n");
const foreignAllPrefixesCRLF = foreignAllPrefixesLF.replace(/\n/g, "\r\n");

function loadI18n(source, locale) {
  const noop = () => {};
  const document = {
    readyState: "loading",
    visibilityState: "visible",
    addEventListener: noop,
    querySelector: () => null,
    querySelectorAll: () => [],
    getElementById: () => null,
    documentElement: { lang: locale, setAttribute: noop, getAttribute: () => null, classList: { add: noop, remove: noop } },
    body: { classList: { add: noop, remove: noop, toggle: noop }, setAttribute: noop },
  };
  const window = {
    document,
    navigator: { language: locale, userAgent: "Voice library history check" },
    location: { pathname: "/voice", search: "", href: "https://unit.invalid/voice", origin: "https://unit.invalid" },
    addEventListener: noop,
    dispatchEvent: noop,
    CustomEvent: function () {},
    matchMedia: () => ({ matches: false, addEventListener: noop }),
    setTimeout: () => 0,
    clearTimeout: noop,
    crypto: webcrypto,
    localStorage: { getItem: () => null },
    sessionStorage: { getItem: () => null },
    __TOAN_AAS_PORTAL__: { path: "/voice", session: { authenticated: true, csrfToken: "synthetic-only" } },
  };
  const fetch = () => { throw Error("No network permitted"); };
  const box = vm.createContext({
    window,
    document,
    navigator: window.navigator,
    URL,
    URLSearchParams,
    Headers,
    FormData,
    Blob,
    AbortController,
    Intl,
    console,
    fetch,
    crypto: webcrypto,
    setTimeout: () => 0,
    clearTimeout: noop,
  });
  vm.runInContext(source, box);
  window.TOANAASI18n.setLocale(locale, { emit: false });
  return { box, window };
}

test("1. immutable fixture integrity matches real current and git BASE sources", () => {
  assert.equal(sha(rawFixture), "610bf8d86bae89023f1430dc6b9ad53eba9e206992eeffa28a400bff4fda1ee9");
  assert.equal(fixture.spec_id, "VOICE-NATURAL-LIBRARY-02");
  assert.equal(fixture.base_sha, "32ae94bb718ac47f6a8e56ee5ee5dc7a73809e56");
  assert.equal(fixture.current_source_sha, "38e10da30f267e255208d9d3f69a6964a42ada9e");
  assert.equal(OWNED_FILE, "static/portal/portal-i18n.js");
  assert.equal(fixture.records.length, 8);
  assert.equal(new Set(fixture.records.map(row => row.key)).size, 8);
  assert.deepEqual(fixture.records.map(row => row.key), [
    "voiceUi.output.waiting",
    "voiceUi.output.help",
    "voiceUi.library.description",
    "voiceUi.library.emptyHelp",
    "voiceUi.library.read.loading.body",
    "voiceUi.library.read.guarded.body",
    "voiceUi.library.previewMetadata",
    "voiceUi.library.actionsDescription",
  ]);
  assert.equal(sha(baseLF), fixture.base_source_sha256);
  assert.equal(sha(currentLF), fixture.current_source_sha256);
  assert.notEqual(currentLF, baseLF);
  for (const row of fixture.records) {
    assert.equal(row.file, OWNED_FILE);
    assert(row.key.startsWith("voiceUi."));
    assert.equal(sha(row.before), row.before_sha256);
    assert.equal(sha(row.after), row.after_sha256);
    for (const locale of ["vi", "en", "zh"]) {
      assert.equal(typeof row.before_values[locale], "string");
      assert.equal(typeof row.after_values[locale], "string");
      assert(row.before.includes(JSON.stringify(row.before_values[locale])));
      assert(row.after.includes(JSON.stringify(row.after_values[locale])));
    }
    assert.equal(currentLF.split(row.after).length - 1, 1);
    assert.equal(baseLF.split(row.before).length - 1, 1);
  }
});

test("2. full current source inverts cleanly to immutable BASE in LF and CRLF", () => {
  assert.equal(inverse(currentLF, OWNED_FILE), baseLF);
  assert.equal(inverse(currentCRLF, OWNED_FILE), baseCRLF);
});

test("3. BASE and no-signal inputs remain exact identity including foreign prefixes", () => {
  assert.equal(inverse(baseLF, OWNED_FILE), baseLF);
  assert.equal(inverse(baseCRLF, OWNED_FILE), baseCRLF);
  assert.equal(inverse("const older = true;\n", OWNED_FILE), "const older = true;\n");
  assert.equal(inverse("const older = true;\r\n", OWNED_FILE), "const older = true;\r\n");
  assert.equal(inverse(baseLF + "\r\n// MIXED\r\n", OWNED_FILE), baseLF + "\r\n// MIXED\r\n");
  assert.equal(inverse(baseCRLF + "\n// MIXED\n", OWNED_FILE), baseCRLF + "\n// MIXED\n");
  assert.equal(inverse("const older = true;\n// MIXED\r\n", OWNED_FILE), "const older = true;\n// MIXED\r\n");
  assert.equal(inverse(baseLF + "\r", OWNED_FILE), baseLF + "\r");
  assert.equal(inverse(shortestDiffPrefix(fixture.records[0]) + 'n thị khác."\n', OWNED_FILE), shortestDiffPrefix(fixture.records[0]) + 'n thị khác."\n');
  assert.equal(inverse(foreignAllPrefixesLF, OWNED_FILE), foreignAllPrefixesLF);
  assert.equal(inverse(foreignAllPrefixesCRLF, OWNED_FILE), foreignAllPrefixesCRLF);
  assert.equal(inverse(foreignAllPrefixesLF + baseLF, OWNED_FILE), foreignAllPrefixesLF + baseLF);
  assert.equal(inverse(baseLF + "\n" + foreignAllPrefixesLF, OWNED_FILE), baseLF + "\n" + foreignAllPrefixesLF);
  assert.equal(inverse(foreignAllPrefixesCRLF + baseCRLF, OWNED_FILE), foreignAllPrefixesCRLF + baseCRLF);
});

test("4. foreign files remain exact identity even with owned-like content", () => {
  for (const foreignFile of [
    "static/portal/portal.js",
    "static/portal/integration.js",
    "./static/portal/portal-i18n.js",
    "static/portal/portal-i18n.js.bak",
  ]) {
    assert.equal(inverse(currentLF, foreignFile), currentLF);
    assert.equal(inverse(baseLF, foreignFile), baseLF);
    const brokenForeign = currentLF.replace(fixture.records[0].after, () => "");
    assert.equal(inverse(brokenForeign, foreignFile), brokenForeign);
  }
});

test("5. unknown prefix and suffix preserve content and EOL style in LF and CRLF", () => {
  const prefixLF = "// UNKNOWN_PREFIX\n";
  const suffixLF = "\n// UNKNOWN_SUFFIX\n";
  assert.equal(inverse(prefixLF + currentLF + suffixLF, OWNED_FILE), prefixLF + baseLF + suffixLF);
  assert.equal(inverse(prefixLF + baseLF + suffixLF, OWNED_FILE), prefixLF + baseLF + suffixLF);
  const prefixCRLF = "// UNKNOWN_PREFIX\r\n";
  const suffixCRLF = "\r\n// UNKNOWN_SUFFIX\r\n";
  assert.equal(inverse(prefixCRLF + currentCRLF + suffixCRLF, OWNED_FILE), prefixCRLF + baseCRLF + suffixCRLF);
  assert.equal(inverse(prefixCRLF + baseCRLF + suffixCRLF, OWNED_FILE), prefixCRLF + baseCRLF + suffixCRLF);
  assert.equal(inverse(currentLF + "\r\n// MIXED\r\n", OWNED_FILE), baseLF + "\r\n// MIXED\r\n");
  assert.equal(inverse(currentCRLF + "\n// MIXED\n", OWNED_FILE), baseCRLF + "\n// MIXED\n");
  assert.equal(inverse(prefixCRLF + currentLF + suffixCRLF, OWNED_FILE), prefixCRLF + baseLF + suffixCRLF);
  assert.equal(inverse(prefixCRLF + baseLF + suffixCRLF, OWNED_FILE), prefixCRLF + baseLF + suffixCRLF);
  assert.equal(inverse(prefixLF + currentCRLF + suffixLF, OWNED_FILE), prefixLF + baseCRLF + suffixLF);
  assert.equal(inverse(prefixLF + baseCRLF + suffixLF, OWNED_FILE), prefixLF + baseCRLF + suffixLF);
  assert.equal(inverse(foreignAllPrefixesLF + currentLF, OWNED_FILE), foreignAllPrefixesLF + baseLF);
  assert.equal(inverse(currentLF + "\n" + foreignAllPrefixesLF, OWNED_FILE), baseLF + "\n" + foreignAllPrefixesLF);
  assert.equal(inverse(foreignAllPrefixesCRLF + currentCRLF, OWNED_FILE), foreignAllPrefixesCRLF + baseCRLF);
  const row0 = fixture.records[0];
  const withNextLineSpace = currentLF.replace(row0.after, () => row0.after + " ");
  assert.equal(inverse(withNextLineSpace, OWNED_FILE), baseLF.replace(row0.before, () => row0.before + " "));
});

test("6. source inverse is idempotent across LF, CRLF, and wrapped inputs", () => {
  const onceLF = inverse(currentLF, OWNED_FILE);
  assert.equal(onceLF, baseLF);
  assert.equal(inverse(onceLF, OWNED_FILE), onceLF);
  const onceCRLF = inverse(currentCRLF, OWNED_FILE);
  assert.equal(onceCRLF, baseCRLF);
  assert.equal(inverse(onceCRLF, OWNED_FILE), onceCRLF);
  const wrapped = "// PRE\n" + currentLF + "\n// POST\n";
  const onceWrapped = inverse(wrapped, OWNED_FILE);
  assert.equal(inverse(onceWrapped, OWNED_FILE), onceWrapped);
  const onceMixed = inverse(currentLF + "\r\n// MIXED\r\n", OWNED_FILE);
  assert.equal(onceMixed, baseLF + "\r\n// MIXED\r\n");
  assert.equal(inverse(onceMixed, OWNED_FILE), onceMixed);
});

test("7. malformed, partial, mixed-epoch, mixed-EOL, and truncated vectors fail closed", () => {
  for (const row of fixture.records) {
    const minPrefix = shortestDiffPrefix(row);
    const vectors = [
      row.after.slice(0, -1),
      row.after.replace("],\n", "\n"),
      minPrefix,
      row.before,
      "",
      row.after.slice(0, -1) + " \n",
      row.after.replace(row.after_values.vi, row.after_values.vi + "!"),
      row.after.replace(row.after_values.en, row.after_values.en + "!"),
      row.after + row.after.replace(row.after_values.vi, row.after_values.vi + "!"),
      row.after + row.after,
      row.before + row.after,
    ];
    for (const replacement of vectors) {
      assert.throws(() => inverse(currentLF.replace(row.after, () => replacement), OWNED_FILE), /Unreviewed voice/);
    }
    assert.throws(() => inverse(currentLF.replace(row.after, () => row.after.replace(/\n/g, "\r\n")), OWNED_FILE), /Unreviewed voice/);
    assert.throws(() => inverse(currentCRLF.replace(row.after.replace(/\n/g, "\r\n"), () => row.after), OWNED_FILE), /Unreviewed voice/);
    assert(!row.before.includes(minPrefix));
    assert(!Object.values(row.after_values).some(value => minPrefix.includes(value)));
    assert.throws(() => inverse(baseLF.replace(row.before, () => minPrefix), OWNED_FILE), /Unreviewed voice/);
    assert.throws(() => inverse(baseCRLF.replace(row.before.replace(/\n/g, "\r\n"), () => minPrefix), OWNED_FILE), /Unreviewed voice/);
  }
  let halfMixed = currentLF;
  for (const row of fixture.records.slice(0, 4)) halfMixed = halfMixed.replace(row.after, () => row.before);
  assert.throws(() => inverse(halfMixed, OWNED_FILE), /Unreviewed voice/);
  assert.throws(() => inverse(fixture.records[0].after, OWNED_FILE), /Unreviewed voice/);
  const sorted = [...fixture.records].sort((a, b) => currentLF.indexOf(a.after) - currentLF.indexOf(b.after));
  const firstLF = sorted[0];
  const lastLF = sorted[sorted.length - 1];
  const firstCRLF = firstLF.after.replace(/\n/g, "\r\n");
  assert.throws(() => inverse(currentLF.replace(firstLF.after, () => firstLF.after + "// INNER_MIXED\r\n"), OWNED_FILE), /Unreviewed voice/);
  assert.throws(() => inverse(currentCRLF.replace(firstCRLF, () => firstCRLF + "// INNER_MIXED\n"), OWNED_FILE), /Unreviewed voice/);
  assert.throws(() => inverse(currentLF + "\r", OWNED_FILE), /Unreviewed voice/);
  assert.throws(() => inverse(currentLF.slice(0, currentLF.indexOf(firstLF.after) + firstLF.after.length), OWNED_FILE), /Unreviewed voice/);
  assert.throws(() => inverse(currentLF.slice(0, currentLF.indexOf(lastLF.after) + shortestDiffPrefix(lastLF).length), OWNED_FILE), /Unreviewed voice/);
  const closeAt = currentLF.indexOf("\n  ];", currentLF.indexOf(lastLF.after));
  assert(closeAt > 0);
  assert.throws(() => inverse(currentLF.slice(0, closeAt), OWNED_FILE), /Unreviewed voice/);
  const ownerMarker = "\n  const VOICE_UI_COPY_ROWS = [";
  const ownerLine = currentLF.indexOf(ownerMarker);
  const ownerStart = ownerLine >= 0 ? ownerLine + 1 : currentLF.indexOf("  const VOICE_UI_COPY_ROWS = [");
  assert(ownerStart >= 0);
  assert.throws(() => inverse(currentLF + "\n" + currentLF.slice(ownerStart, closeAt + 5) + "\n", OWNED_FILE), /Unreviewed voice/);
});

test("8. non-string source inputs fail closed", () => {
  for (const bad of [null, undefined, 42, true, {}, [], Buffer.from(currentLF)]) {
    assert.throws(() => inverse(bad, OWNED_FILE), /Unreviewed voice/);
    assert.throws(() => inverse(bad, "static/portal/portal.js"), /Unreviewed voice/);
  }
});

for (const locale of ["vi", "en", "zh"]) {
  test(`snapshot(${locale}): restores real dictionary, preserves foreign order/immutability, rejects invalid vectors`, () => {
    const nowVm = loadI18n(currentLF, locale);
    const oldVm = loadI18n(baseLF, locale);
    const vmNowEntries = vm.runInContext(`Object.entries(window.TOANAASI18n.messages["${locale}"])`, nowVm.box);
    const vmNowSnap = JSON.stringify(vmNowEntries);
    const oldDict = normalize(oldVm.window.TOANAASI18n.messages[locale]);
    const restoredDict = Object.fromEntries(normalize(snapshot(vmNowEntries, locale)));
    assert.equal(JSON.stringify(vmNowEntries), vmNowSnap);
    assert.deepEqual(restoredDict, oldDict);

    const currentRows = fixture.records.map(row => [row.key, row.after_values[locale]]);
    const beforeRows = fixture.records.map(row => [row.key, row.before_values[locale]]);
    const foreignStart = ["CUSTOMER", "QA <img src=x>"];
    const foreignMid = ["voiceUi.field.custom", "Custom user label"];
    const foreignEnd = ["summary.custom", "Preserved trailing entry"];
    const input = [foreignStart, ...currentRows.slice(0, 4), foreignMid, ...currentRows.slice(4), foreignEnd];
    const expected = [foreignStart, ...beforeRows.slice(0, 4), foreignMid, ...beforeRows.slice(4), foreignEnd];
    const inputSnapshot = JSON.stringify(input);

    assert.deepEqual(snapshot(input, locale), expected);
    assert.equal(JSON.stringify(input), inputSnapshot);
    assert.deepEqual(snapshot(expected, locale), expected);
    assert.deepEqual(snapshot([foreignStart, foreignEnd], locale), [foreignStart, foreignEnd]);
    assert.deepEqual(snapshot([], locale), []);

    assert.throws(() => snapshot([...currentRows, currentRows[0]], locale), /Unreviewed voice/);
    assert.throws(() => snapshot([...beforeRows, beforeRows[0]], locale), /Unreviewed voice/);
    assert.throws(() => snapshot(currentRows.map((row, idx) => (idx === 7 ? currentRows[0] : row)), locale), /Unreviewed voice/);
    assert.throws(() => snapshot(currentRows.slice(1), locale), /Unreviewed voice/);
    assert.throws(() => snapshot(currentRows.slice(0, -1), locale), /Unreviewed voice/);
    assert.throws(() => snapshot(currentRows.map((row, idx) => (idx === 0 ? [row[0], row[1] + "!"] : row)), locale), /Unreviewed voice/);
    assert.throws(() => snapshot(currentRows.map((row, idx) => (idx === 1 ? [row[0], beforeRows[1][1]] : row)), locale), /Unreviewed voice/);
    assert.throws(() => snapshot(beforeRows.map((row, idx) => (idx === 1 ? [row[0], row[1] + "!"] : row)), locale), /Unreviewed voice/);
    assert.throws(() => snapshot([[currentRows[0][0]]], locale), /Unreviewed voice/);
    assert.throws(() => snapshot([[currentRows[0][0], currentRows[0][1], "extra"]], locale), /Unreviewed voice/);
    assert.throws(() => snapshot(null, locale), /Unreviewed voice/);
    assert.throws(() => snapshot(currentRows, "fr"), /Unreviewed voice/);
  });
}
