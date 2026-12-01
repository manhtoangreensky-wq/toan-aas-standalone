import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { createHash, webcrypto } from "node:crypto";
import { fileURLToPath } from "node:url";
import { voiceUploadSelectionHistoricalSource } from "./helpers/voice-upload-selection-historical.mjs";
import { voiceFlowNaturalHistoricalSource } from "./helpers/voice-flow-natural-guidance-historical.mjs";
import { voiceStepsNaturalHistoricalSource as inverse, voiceStepsNaturalHistoricalSnapshot as snapshot } from "./helpers/voice-steps-natural-guidance-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sha = value => createHash("sha256").update(value).digest("hex");
const normalize = value => JSON.parse(JSON.stringify(value));
const EXPECTED_FIXTURE_SHA256 = "1b137032ca00cdd1ac0703a3d921cd46a8266ed701642e472358fa5a16d0c24d";
const rawFixture = fs.readFileSync(new URL("./fixtures/voice-steps-natural-guidance-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(sha(rawFixture), EXPECTED_FIXTURE_SHA256);
const fixture = JSON.parse(rawFixture);
const OWNED_FILE = fixture.file;
const rawCurrent = voiceFlowNaturalHistoricalSource(
  voiceUploadSelectionHistoricalSource(fs.readFileSync(path.join(ROOT, OWNED_FILE), "utf8"), OWNED_FILE),
  OWNED_FILE,
);
const currentLF = rawCurrent.replace(/\r\n/g, "\n");
const baseLF = execFileSync("git", ["show", `${fixture.base_sha}:${OWNED_FILE}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 30e6 }).replace(/\r\n/g, "\n");
const currentCRLF = currentLF.replace(/\n/g, "\r\n");
const baseCRLF = baseLF.replace(/\n/g, "\r\n");
const EXPECTED_ROW_HASHES = {
  "voiceUi.form.draft": ["b60f0a5245d270c86a642cd25d4898ca73b3c9ee8fdcc86079b915c78f293f0c", "9053149300dac09b337423b17b533dfc13ea5e56514386c8dea5acf0ccfb5e26"],
  "voiceUi.form.guarded": ["47807ef27a8d7d70fe8c863ca27e9e665bea9c91c44578c4cd54167a7cf29840", "9f257fd8ba2ec3b91ef4d70670f7887165df6c883b29f55c6c52b5b568ba2169"],
  "voiceUi.form.processingNote": ["c736ed910850d8fb14bcf2fb6df317432412f84b5b2b0d0803554e0c5d887260", "99b66c327327392920e795a8f893961618f185c0f59e6ec4b124ec7e2434bab8"],
  "voiceUi.form.textCountNote": ["76ec9398b2d3cdcb66ababd92732d23fefa7d29a7066636ed1d8feecf89e3c43", "58676dbee193d8e6c11c63f25cec53aa04eb4f4475a40feec3e53d38a5768719"],
  "voiceUi.clone.step.sample": ["bb99cb364da4d891cbba6e2f554142b9461bf1856d9b980dfa8f02423dfda4cb", "adc074c112f1d76c5f782687613175e7335ab2c210e2ba918c1f38823b07b7b7"],
  "voiceUi.clone.step.name": ["a34cc2c6ad1997808c343666f5bbcc4707ec2a3f450e4cd7b63643020ed67978", "3e5b5ec76becf13c287123089ebfe3b2e36c0834103f2a8b6703ccc12d147c9c"],
  "voiceUi.clone.step.preview": ["78a5b3af91a8736bb333356c80596855fca44f3e00c993e6ce1ebcb1583b8730", "66bc6515f84b9e37dff36626e75211bbc03d6bacdbccfa2c8c34d500a17f3432"],
  "voiceUi.clone.step.save": ["5a021f7d3bdff6790a9ced408e820dfbb8887a7af7f76361e1b4ca03f28699da", "fc7e17174066dec79444ea30d09135965728cf8fd1178d227e3738191be41aa7"],
  "voiceUi.clone.step.back": ["7093629979c282c3e49dea65843eb888ea224cc83e0f3fa24595bae76481131d", "c0e8ffdfdefc9da46daa4c1f5227c2f9f7631a08b815825fb81ba736d1eaa128"],
  "voiceUi.clone.stepsGuarded": ["2df25719b61a420399a30862207f93857a70f1228fa750f3ec33689228d7965f", "34c10117b0557986a91d2314393b7d0e81385aedab5ac8269ebdbb631a8886e7"],
  "voiceUi.stt.output.waiting": ["9a3df6519cb633bac5d073d9e08741e20614e94ad71a8d8e5979b6b66832ea36", "c2d3b4bdbde6ce1ced6a00df12b2f3b14bbeaf753618bd69a193c6e30a6e7982"],
};
const EXPECTED_KEYS = Object.keys(EXPECTED_ROW_HASHES);

function shortestDiffPrefix(row) {
  let diffAt = 0;
  while (diffAt < row.before.length && diffAt < row.after.length && row.before[diffAt] === row.after[diffAt]) diffAt += 1;
  return row.after.slice(0, diffAt + 1);
}

const foreignAllPrefixesLF = ["  const OTHER_PRODUCT_COPY_ROWS = [", ...fixture.records.map(row => `${shortestDiffPrefix(row)}__FOREIGN__","EN","ZH"],`), "  ];", ""].join("\n");
const foreignAllPrefixesCRLF = foreignAllPrefixesLF.replace(/\n/g, "\r\n");

function loadI18n(source, locale) {
  const noop = () => {};
  const document = {
    readyState: "loading", visibilityState: "visible", addEventListener: noop,
    querySelector: () => null, querySelectorAll: () => [], getElementById: () => null,
    documentElement: { lang: locale, setAttribute: noop, getAttribute: () => null, classList: { add: noop, remove: noop } },
    body: { classList: { add: noop, remove: noop, toggle: noop }, setAttribute: noop },
  };
  const window = {
    document, navigator: { language: locale, userAgent: "Voice steps history check" },
    location: { pathname: "/voice", search: "", href: "https://unit.invalid/voice", origin: "https://unit.invalid" },
    addEventListener: noop, dispatchEvent: noop, CustomEvent: function () {},
    matchMedia: () => ({ matches: false, addEventListener: noop }), setTimeout: () => 0, clearTimeout: noop, crypto: webcrypto,
    localStorage: { getItem: () => null }, sessionStorage: { getItem: () => null },
    __TOAN_AAS_PORTAL__: { path: "/voice", session: { authenticated: true, csrfToken: "synthetic-only" } },
  };
  const box = vm.createContext({
    window, document, navigator: window.navigator, URL, URLSearchParams, Headers, FormData, Blob, AbortController,
    Intl, console, fetch: () => { throw Error("No network permitted"); }, crypto: webcrypto, setTimeout: () => 0, clearTimeout: noop,
  });
  vm.runInContext(source, box);
  window.TOANAASI18n.setLocale(locale, { emit: false });
  return { box, window };
}

test("1. immutable fixture integrity matches real physical current and git BASE sources", () => {
  const canonical = fs.readFileSync(new URL("./fixtures/voice-steps-natural-guidance-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(sha(canonical), EXPECTED_FIXTURE_SHA256);
  const data = JSON.parse(canonical);
  assert.deepEqual(Object.keys(data), ["spec_id", "base_sha", "file", "base_source_sha256", "current_source_sha256", "records"]);
  assert.equal(data.spec_id, "VOICE-NATURAL-STEPS-03");
  assert.equal(data.base_sha, "363ec327e1fd409cd43576add658b52acb5da5c5");
  assert(!Object.hasOwn(data, "current_source_sha"));
  assert.equal(data.file, "static/portal/portal-i18n.js");
  assert.equal(data.base_source_sha256, "058a7fcfee025b484e929e9932d98dbd6f0bf3309b23719820afe0114e6c1605");
  assert.equal(data.current_source_sha256, "72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de");
  assert.equal(data.records.length, 11);
  assert.equal(new Set(data.records.map(row => row.key)).size, 11);
  assert.deepEqual(data.records.map(row => row.key), EXPECTED_KEYS);
  assert.equal(sha(baseLF), data.base_source_sha256);
  assert.equal(sha(currentLF), data.current_source_sha256);
  assert.notEqual(currentLF, baseLF);
  for (const row of data.records) {
    assert.equal(row.file, OWNED_FILE);
    assert(row.key.startsWith("voiceUi."));
    assert.deepEqual([row.before_sha256, row.after_sha256], EXPECTED_ROW_HASHES[row.key]);
    assert.equal(sha(row.before), row.before_sha256);
    assert.equal(sha(row.after), row.after_sha256);
    const relKey = row.key.slice("voiceUi.".length);
    for (const locale of ["vi", "en", "zh"]) {
      assert(typeof row.before_values[locale] === "string" && row.before_values[locale].length > 0);
      assert(typeof row.after_values[locale] === "string" && row.after_values[locale].length > 0);
      assert.notEqual(row.after_values[locale], row.before_values[locale]);
    }
    assert.equal(row.before, `    [${JSON.stringify(relKey)},${JSON.stringify(row.before_values.vi)},${JSON.stringify(row.before_values.en)},${JSON.stringify(row.before_values.zh)}],\n`);
    assert.equal(row.after, `    [${JSON.stringify(relKey)},${JSON.stringify(row.after_values.vi)},${JSON.stringify(row.after_values.en)},${JSON.stringify(row.after_values.zh)}],\n`);
    assert.equal(currentLF.split(row.after).length - 1, 1);
    assert.equal(baseLF.split(row.before).length - 1, 1);
  }
});

test("2. full physical current source inverts cleanly to immutable BASE in LF and CRLF", () => {
  assert.equal(inverse(rawCurrent, OWNED_FILE), rawCurrent.includes("\r\n") ? baseCRLF : baseLF);
  assert.equal(inverse(currentLF, OWNED_FILE), baseLF);
  assert.equal(inverse(currentCRLF, OWNED_FILE), baseCRLF);
});

test("3. BASE, no-signal, and foreign-block-only prefix inputs remain exact identity", () => {
  for (const input of [
    baseLF, baseCRLF, "", "const older = true;\n", "const older = true;\r\n",
    baseLF + "\r\n// MIXED\r\n", baseCRLF + "\n// MIXED\n", "const older = true;\n// MIXED\r\n", baseLF + "\r",
    shortestDiffPrefix(fixture.records[0]) + 'oàn toàn khác."\n',
    foreignAllPrefixesLF, foreignAllPrefixesCRLF,
    foreignAllPrefixesLF + baseLF, baseLF + "\n" + foreignAllPrefixesLF, foreignAllPrefixesCRLF + baseCRLF,
    baseLF + "\n  const VOICE_UI_COPY_ROWS = [",
  ]) assert.equal(inverse(input, OWNED_FILE), input);
});

test("4. foreign files remain exact identity even with owned-like or malformed content", () => {
  for (const foreignFile of ["static/portal/portal.js", "static/portal/integration.js", "./static/portal/portal-i18n.js", "static/portal/portal-i18n.js.bak", "static\\portal\\portal-i18n.js", ""]) {
    assert.equal(inverse(currentLF, foreignFile), currentLF);
    assert.equal(inverse(baseLF, foreignFile), baseLF);
    const brokenForeign = currentLF.replace(fixture.records[0].after, () => "");
    assert.equal(inverse(brokenForeign, foreignFile), brokenForeign);
  }
});

test("5. unknown wrappers, unrelated bytes, EOL preservation, and idempotence", () => {
  const prefixLF = "// UNKNOWN_PREFIX\n", suffixLF = "\n// UNKNOWN_SUFFIX\n";
  const prefixCRLF = "// UNKNOWN_PREFIX\r\n", suffixCRLF = "\r\n// UNKNOWN_SUFFIX\r\n";
  for (const [input, expected] of [
    [prefixLF + currentLF + suffixLF, prefixLF + baseLF + suffixLF],
    [prefixLF + baseLF + suffixLF, prefixLF + baseLF + suffixLF],
    [prefixCRLF + currentCRLF + suffixCRLF, prefixCRLF + baseCRLF + suffixCRLF],
    [prefixCRLF + baseCRLF + suffixCRLF, prefixCRLF + baseCRLF + suffixCRLF],
    [currentLF + "\r\n// MIXED\r\n", baseLF + "\r\n// MIXED\r\n"],
    [currentCRLF + "\n// MIXED\n", baseCRLF + "\n// MIXED\n"],
    [prefixCRLF + currentLF + suffixCRLF, prefixCRLF + baseLF + suffixCRLF],
    [prefixLF + currentCRLF + suffixLF, prefixLF + baseCRLF + suffixLF],
    [foreignAllPrefixesLF + currentLF, foreignAllPrefixesLF + baseLF],
    [currentLF + "\n" + foreignAllPrefixesLF, baseLF + "\n" + foreignAllPrefixesLF],
    [foreignAllPrefixesCRLF + currentCRLF, foreignAllPrefixesCRLF + baseCRLF],
    [currentLF.replace(fixture.records[0].after, () => fixture.records[0].after + " "), baseLF.replace(fixture.records[0].before, () => fixture.records[0].before + " ")],
  ]) assert.equal(inverse(input, OWNED_FILE), expected);
  assert.equal(inverse(inverse(currentLF, OWNED_FILE), OWNED_FILE), baseLF);
  assert.equal(inverse(inverse(currentCRLF, OWNED_FILE), OWNED_FILE), baseCRLF);
  const onceWrapped = inverse("// PRE\n" + currentLF + "\n// POST\n", OWNED_FILE);
  assert.equal(inverse(onceWrapped, OWNED_FILE), onceWrapped);
});

test("6. malformed, partial, altered, duplicate, mixed-epoch, mixed-EOL, and owner-block vectors fail closed", () => {
  for (const row of fixture.records) {
    const minPrefix = shortestDiffPrefix(row);
    for (const replacement of [
      row.after.slice(0, -1), row.after.replace("],\n", "\n"), minPrefix, row.before, "",
      row.after.slice(0, -1) + " \n", row.after.slice(1), "// " + row.after,
      row.after.replace(row.after_values.vi, row.after_values.vi + "!"),
      row.after.replace(row.after_values.en, row.after_values.en + "!"),
      row.after.replace(row.after_values.zh, row.after_values.zh + "!"),
      row.after + row.after.replace(row.after_values.vi, row.after_values.vi + "!"),
      row.after + row.after, row.before + row.after, row.after.replace(/\n/g, "\r"),
    ]) assert.throws(() => inverse(currentLF.replace(row.after, () => replacement), OWNED_FILE), /Unreviewed voice steps/);
    assert.throws(() => inverse(currentLF.replace(row.after, () => row.after.replace(/\n/g, "\r\n")), OWNED_FILE), /Unreviewed voice steps/);
    assert.throws(() => inverse(currentCRLF.replace(row.after.replace(/\n/g, "\r\n"), () => row.after), OWNED_FILE), /Unreviewed voice steps/);
    assert(!row.before.includes(minPrefix) && !Object.values(row.after_values).some(value => minPrefix.includes(value)));
    assert.throws(() => inverse(baseLF.replace(row.before, () => minPrefix), OWNED_FILE), /Unreviewed voice steps/);
    assert.throws(() => inverse(baseCRLF.replace(row.before.replace(/\n/g, "\r\n"), () => minPrefix), OWNED_FILE), /Unreviewed voice steps/);
  }
  let halfA = currentLF, halfB = currentLF;
  for (const row of fixture.records.slice(0, 5)) halfA = halfA.replace(row.after, () => row.before);
  for (const row of fixture.records.slice(5)) halfB = halfB.replace(row.after, () => row.before);
  const sorted = [...fixture.records].sort((a, b) => currentLF.indexOf(a.after) - currentLF.indexOf(b.after));
  const firstLF = sorted[0], lastLF = sorted[sorted.length - 1];
  const firstCRLF = firstLF.after.replace(/\n/g, "\r\n"), lastCRLF = lastLF.after.replace(/\n/g, "\r\n");
  const closeAt = currentLF.indexOf("\n  ];", currentLF.indexOf(lastLF.after));
  const cCloseAt = currentCRLF.indexOf("\r\n  ];", currentCRLF.indexOf(lastCRLF));
  const ownerLine = currentLF.indexOf("\n  const VOICE_UI_COPY_ROWS = [");
  const ownerStart = ownerLine >= 0 ? ownerLine + 1 : currentLF.indexOf("  const VOICE_UI_COPY_ROWS = [");
  assert(closeAt > 0 && cCloseAt > 0 && ownerStart >= 0);
  for (const bad of [
    halfA, halfB, baseLF.replace(fixture.records[0].before, () => fixture.records[0].after),
    baseLF.replace(fixture.records[0].before, () => `    // ${fixture.records[0].after_values.en}\n`),
    fixture.records[0].after, currentLF + "\r",
    currentLF.replace(firstLF.after, () => firstLF.after + "// INNER_MIXED\r\n"),
    currentCRLF.replace(firstCRLF, () => firstCRLF + "// INNER_MIXED\n"),
    currentLF.slice(0, currentLF.indexOf(firstLF.after) + firstLF.after.length),
    currentLF.slice(0, currentLF.indexOf(lastLF.after) + shortestDiffPrefix(lastLF).length),
    currentLF.slice(0, closeAt),
    currentLF.slice(0, closeAt) + "\r\n  ];" + currentLF.slice(closeAt + 5),
    currentCRLF.slice(0, cCloseAt) + "\n  ];" + currentCRLF.slice(cCloseAt + 6),
    currentLF + "\n" + currentLF.slice(ownerStart, closeAt + 5) + "\n",
    currentLF + "\n  const VOICE_UI_COPY_ROWS = [",
    currentCRLF + "\r\n  const VOICE_UI_COPY_ROWS = [",
    currentLF + "\n  const VOICE_UI_COPY_ROWS = [\n",
    currentCRLF + "\r\n  const VOICE_UI_COPY_ROWS = [\r\n",
  ]) assert.throws(() => inverse(bad, OWNED_FILE), /Unreviewed voice steps/);
});

test("7. non-string source inputs fail closed before file lookup", () => {
  for (const bad of [null, undefined, 42, true, {}, [], Buffer.from(currentLF), new String(currentLF)]) {
    assert.throws(() => inverse(bad, OWNED_FILE), /Unreviewed voice steps/);
    assert.throws(() => inverse(bad, "static/portal/portal.js"), /Unreviewed voice steps/);
  }
});

test("8. memoized >2 interleaved, invalid-after-valid, repeated-invalid, and repair-after-invalid inputs", () => {
  const prefixLF = "// UNKNOWN_PREFIX \u00e9 \u4e2d\n", suffixLF = "\n// UNKNOWN_SUFFIX \u2014 end\n";
  const prefixCRLF = "// UNKNOWN_PREFIX \u00e9 \u4e2d\r\n", suffixCRLF = "\r\n// UNKNOWN_SUFFIX \u2014 end\r\n";
  const validCases = [
    [currentLF, baseLF], [baseLF, baseLF], [currentCRLF, baseCRLF], [baseCRLF, baseCRLF],
    [prefixLF + currentLF + suffixLF, prefixLF + baseLF + suffixLF],
    [prefixCRLF + currentCRLF + suffixCRLF, prefixCRLF + baseCRLF + suffixCRLF],
    [prefixCRLF + currentLF + suffixCRLF, prefixCRLF + baseLF + suffixCRLF],
    [prefixLF + baseLF + suffixLF, prefixLF + baseLF + suffixLF],
    [foreignAllPrefixesLF + currentLF, foreignAllPrefixesLF + baseLF],
    [currentLF + "\r\n// MIXED_OUTER\r\n", baseLF + "\r\n// MIXED_OUTER\r\n"],
    ["const older = true;\n", "const older = true;\n"],
  ];
  for (const [input, expected] of validCases) for (let i = 0; i < 3; i += 1) assert.equal(inverse(input, OWNED_FILE), expected);
  assert.equal(inverse(("x" + currentLF).slice(1), OWNED_FILE), baseLF);
  for (const idx of [0, 1, 2, 4, 0, 5, 6, 1, 8, 9, 0, 2, 4, 1, 3, 7, 10, 0, 1]) {
    const [input, expected] = validCases[idx];
    assert.equal(inverse(input, OWNED_FILE), expected);
  }
  const r0 = fixture.records[0], rLast = fixture.records[fixture.records.length - 1];
  const bad1 = currentLF.replace(r0.after, () => r0.after.replace(r0.after_values.en, r0.after_values.en + "!"));
  const bad2 = baseLF.replace(rLast.before, () => shortestDiffPrefix(rLast));
  const bad3 = currentLF.replace(r0.after, () => r0.before);
  for (const bad of [bad1, bad2, bad3, currentLF + "\r", currentCRLF.replace(r0.after.replace(/\n/g, "\r\n"), () => r0.after)]) {
    assert.equal(inverse(currentLF, OWNED_FILE), baseLF);
    assert.throws(() => inverse(bad, OWNED_FILE), /Unreviewed voice steps/);
    assert.throws(() => inverse(bad, OWNED_FILE), /Unreviewed voice steps/);
    assert.equal(inverse(baseLF, OWNED_FILE), baseLF);
    assert.throws(() => inverse(bad, OWNED_FILE), /Unreviewed voice steps/);
  }
  const wrappedBad = "// WRAP\n" + bad1;
  assert.throws(() => inverse(wrappedBad, OWNED_FILE), /Unreviewed voice steps/);
  assert.throws(() => inverse(wrappedBad, OWNED_FILE), /Unreviewed voice steps/);
  assert.equal(inverse(wrappedBad.replace(r0.after_values.en + "!", () => r0.after_values.en), OWNED_FILE), "// WRAP\n" + baseLF);
  assert.equal(inverse(bad1.replace(r0.after_values.en + "!", () => r0.after_values.en), OWNED_FILE), baseLF);
  assert.equal(inverse(bad2.replace(shortestDiffPrefix(rLast), () => rLast.before), OWNED_FILE), baseLF);
  assert.equal(inverse(bad3.replace(r0.before, () => r0.after), OWNED_FILE), baseLF);
  assert.equal(inverse(currentLF, "static/portal/portal.js"), currentLF);
  assert.equal(inverse(bad1, "./static/portal/portal-i18n.js"), bad1);
});

for (const locale of ["vi", "en", "zh"]) {
  test(`snapshot(${locale}): restores real dictionary, preserves foreign order/immutability, rejects invalid vectors`, () => {
    const nowVm = loadI18n(currentLF, locale), oldVm = loadI18n(baseLF, locale);
    const vmNowEntries = vm.runInContext(`Object.entries(window.TOANAASI18n.messages["${locale}"])`, nowVm.box);
    const vmNowSnap = JSON.stringify(vmNowEntries);
    const oldDict = normalize(oldVm.window.TOANAASI18n.messages[locale]);
    const restoredDict = Object.fromEntries(normalize(snapshot(vmNowEntries, locale)));
    assert.equal(JSON.stringify(vmNowEntries), vmNowSnap);
    assert.deepEqual(restoredDict, oldDict);
    const currentRows = fixture.records.map(row => [row.key, row.after_values[locale]]);
    const beforeRows = fixture.records.map(row => [row.key, row.before_values[locale]]);
    const foreignStart = ["CUSTOMER", "QA <img src=x>"], foreignMid = ["voiceUi.field.custom", "Custom user label"], foreignEnd = ["summary.custom", "Preserved trailing entry"];
    const input = Object.freeze([foreignStart, ...currentRows.slice(0, 5), foreignMid, ...currentRows.slice(5), foreignEnd].map(row => Object.freeze([...row])));
    const expected = [foreignStart, ...beforeRows.slice(0, 5), foreignMid, ...beforeRows.slice(5), foreignEnd];
    const inputSnap = JSON.stringify(input), restored = snapshot(input, locale);
    assert.deepEqual(restored, expected);
    assert.equal(JSON.stringify(input), inputSnap);
    assert.notEqual(restored, input);
    assert.deepEqual(snapshot(expected, locale), expected);
    assert.deepEqual(snapshot([foreignStart, foreignEnd], locale), [foreignStart, foreignEnd]);
    assert.deepEqual(snapshot([], locale), []);
    for (const bad of [
      [...currentRows, currentRows[0]], [...beforeRows, beforeRows[0]],
      currentRows.map((row, idx) => (idx === 10 ? currentRows[0] : row)),
      currentRows.slice(1), currentRows.slice(0, -1),
      currentRows.map((row, idx) => (idx === 0 ? [row[0], row[1] + "!"] : row)),
      currentRows.map((row, idx) => (idx === 1 ? [row[0], beforeRows[1][1]] : row)),
      beforeRows.map((row, idx) => (idx === 1 ? [row[0], row[1] + "!"] : row)),
      [[currentRows[0][0]]], [[currentRows[0][0], currentRows[0][1], "extra"]], null,
    ]) assert.throws(() => snapshot(bad, locale), /Unreviewed voice steps/);
    assert.throws(() => snapshot(currentRows, "fr"), /Unreviewed voice steps/);
  });
}
