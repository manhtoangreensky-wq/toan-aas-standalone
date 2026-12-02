import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { createHash, webcrypto } from "node:crypto";
import { fileURLToPath } from "node:url";
import { voiceUploadSelectionHistoricalSource } from "./helpers/voice-upload-selection-historical.mjs";
import { voiceFlowNaturalHistoricalSource as inverse, voiceFlowNaturalHistoricalSnapshot as snapshot } from "./helpers/voice-flow-natural-guidance-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sha = value => createHash("sha256").update(value).digest("hex");
const normalize = value => JSON.parse(JSON.stringify(value));
const EXPECTED_FIXTURE_SHA256 = "eb1a81ee93b3ed9ee9617908c9c52ab6bfd7e280e8cb64514bff970968510e67";
const rawFixture = fs.readFileSync(new URL("./fixtures/voice-flow-natural-guidance-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(sha(rawFixture), EXPECTED_FIXTURE_SHA256);
const fixture = JSON.parse(rawFixture);
const OWNED_FILE = fixture.file;
const rawCurrent = voiceUploadSelectionHistoricalSource(fs.readFileSync(path.join(ROOT, OWNED_FILE), "utf8"), OWNED_FILE);
const currentLF = rawCurrent.replace(/\r\n/g, "\n");
const baseLF = execFileSync("git", ["show", `${fixture.base_sha}:${OWNED_FILE}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 30e6 }).replace(/\r\n/g, "\n");
const currentCRLF = currentLF.replace(/\n/g, "\r\n"), baseCRLF = baseLF.replace(/\n/g, "\r\n");
const EXPECTED_ROW_HASHES = {
  "voiceUi.tool.clone.description": ["d9285f67a135b23252f8e225e0db1744c874dfc7b56c110bd8fc939e45422662", "e76d61df9ce216a2c07b257fabede0784dfbf529741e1cfbb70856b726ec89b2"],
  "voiceUi.tool.preview.description": ["342dab4fa11ec1fc8b264043e652d84043cc50974689f4ae5787a33aebff8952", "eba038a9df07a004d288de1587e7672ad05095a08ef2ff0af23d3e828a244a84"],
  "voiceUi.stt.form.guarded": ["636cae53303bdd3bcb49a9f779b17759443012320aa2cd48f6acdf2e3e1095d6", "6903a2832c04a56e0b8c1e88e80e87a47ca41764b9ccdd8176023741d8fb71b5"],
  "voiceUi.stt.form.processingNote": ["b7967a42f0e85ac6d483baf2a47779041cd36e7866d135356aa058b663c62b28", "43de25b8c75cfad6524e9889ad09d283589dab69c71d767cb932ddae1b1ba18a"],
  "voiceUi.clone.form.guarded": ["2e1b9aa9a930713a95860efbeacb2ba7c8223ea2ae5f14997b156c40e86184e7", "e049b10133212936f5ae3631c0f8e37c18f2dc3ef0bdff5c9a26bbcd391b26c1"],
  "voiceUi.flow.state.guarded": ["efec084480bdcbcf1a4970a2699a5c3550727ba70da9db310d0aca78f6e8976c", "50f3ddffcc23fa8c9088a136b3c19ec58c1a3d7f9e83abb15f5ad8a6797b8a5c"],
  "voiceUi.flow.note.awaiting_confirm": ["4e5b63bbef98e08483051d8a0fd7db7170d65c49a9cc1296d7b48aff03edba54", "2712e469850df1ada20a5a05598e017032e89407d82a92b8d824ae55d32bf118"],
  "voiceUi.flow.note.processing": ["580cdb6b295b16eb3c5bb96093fbee1eadc8a87dfb20741c9334d1a10d7061ba", "12048c312222c352f2853eb52b64645b54c047f8fd5fd964ad159320c5d776cd"],
  "voiceUi.flow.note.completed": ["54433ab64fb3ee9fafe2a000ca31e99957eb1e04f0bfc813ad5ed8153d4139ba", "3805566fe27154f0e1bdd96dcc3f2b43db779ca0261f389ad02b77599f4a3afb"],
  "voiceUi.flow.note.failed_no_charge": ["0e2424b4a400fc7cc6d481960cc7844cb2b39c5353882a45c8715c9d2ad1ed03", "816be56423ace61416af95a16efe8fd5ffb67a9a356099ae084ff4865ae07132"],
  "voiceUi.flow.note.guarded": ["eb7e37466833b3fb96723fa12a52f928cf08ccc38d77165679d7bca73b852acf", "a4116aa51730a43fa432aa687ae2a2999b02025e4646a54c30017baf1b2db120"],
  "voiceUi.flow.note.ready": ["eb652d499355c92c9c47485f44b0b709cb160bc95b6333d0f0be6fb1ec5ca142", "3c5e7bc8df7a35a0f0d29d753ad6e319dcbbdd030de07145cb45a535be2a2429"],
  "voiceUi.flow.quoteNote": ["bbc6073874f10fcd60f13e4486ef0652990f7cf75cc2e72541b30f077202999b", "d39e6b818e260eb6383d99dde9e8dd78b16b20cb2707fdea974916bbc225261b"],
  "voiceUi.flow.trackingPending": ["af147afb452cbc2d6b0d7edffce7ef8010576b108c1df50722cd527f26a88d9b", "d163303f43c092b76aba14049dd6e34253c27a07a033fed3474dcaa4ddfb1a03"],
  "voiceUi.flow.report.note": ["631037e3eacd50da35b05676661d2f5f59ceadea1ad7f7f9a4ebfbb061ecb23c", "7d29bfe98b260c6c9d7d8a9fcb8a40a3a0c90331516247a254ddbe61f7249ae2"],
  "voiceUi.flow.report.outputReady": ["6c0757c6677626b68ec86a60c0fe50de716a8149ffa3772bc9180f33a30e60fc", "8361506399c166557345bbe38feacbfd2f227543fae6e3901946597a8fabbb01"],
  "voiceUi.flow.report.outputPending": ["05f0605d91428a8db323f6d0cd70e580c7ff893a2e5e5b93d2fc4e2dba03f160", "859db4da4df7db24931eb97336e3caf5e27d16dfebe09d27a4ed799cfdd12eb3"],
  "voiceUi.flow.report.reason": ["46c7e7b90c7708246df158b82f86032f8d9226e44d5f7ea0e2b5a254deb6ef89", "8f32c8e7a380d092f9e4f2d7a7493cf554abe3d0d418adaac0b7a444d178ff4c"],
  "voiceUi.flow.note.error": ["26e6307a35e1794abed42856a962db08e2d2c7818987ab5f8605679f4dffbd1b", "bdb81d2b61f36af1156f2c012fa4f6ccbc244cee63b97f0629a03028dc9c89b6"],
  "voiceUi.flow.quoteNeedsRefreshNote": ["dfc4db69793a45c8e97a4a95b0e1a65ac22e85fb9aff8c2777742e18880ea1b4", "d1299c98cb6cc73c8573479e0d89f932969083b9967291fddd878830253d0695"],
  "voiceUi.flow.priceUnknown": ["4b238c160576752673257163ddef421ebc12d475bf0fb533203a3ed0d9da2073", "c201a1a3d79fb237deb0dddf008a0e1d519e4d0f37157403191bc18d3288ca07"],
  "voiceUi.flow.trackingReady": ["abdf13bbda38462feb0fdff41461c95bda3de5a000f9fab4d854719619ab69b9", "ba9c2f13792d320628a8a8d055041f3e1e9bc5399fe69334c6fd5af8ac439405"],
  "voiceUi.flow.note.empty": ["c422e42e88fd2baa123c503b2222234b0722ad6b3c5d097e3327edbbd8c5a792", "7a51b358e27c7b5b4c62bfedd94ffb99362c280ab2ccde947f24df2d529cba24"],
  "voiceUi.library.state.guarded": ["c9ddd849b3057d2a1dd711871ffb76e14bc2d29016d04fc0870f6968e2af027f", "d05140d64a599effa2e955c3a77171f285b21fbe0a7b8daa547d65f67cb6fd90"],
};
const EXPECTED_KEYS = Object.keys(EXPECTED_ROW_HASHES);
const shortestDiffPrefix = row => { let i = 0; while (i < row.before.length && i < row.after.length && row.before[i] === row.after[i]) i += 1; return row.after.slice(0, i + 1); };
const foreignAllPrefixesLF = ["  const OTHER_PRODUCT_COPY_ROWS = [", ...fixture.records.map(row => `${shortestDiffPrefix(row)}__FOREIGN__","EN","ZH"],`), "  ];", ""].join("\n");
const foreignAllPrefixesCRLF = foreignAllPrefixesLF.replace(/\n/g, "\r\n");
const baseOwnerStart = baseLF.indexOf("  const VOICE_UI_COPY_ROWS = [");
const baseOwnerBlock = baseLF.slice(baseOwnerStart, baseLF.indexOf("\n  ];", baseOwnerStart) + 5);
const FAIL_RE = /Unreviewed voice flow/;

function loadI18n(source, locale) {
  const noop = () => {}, cl = { add: noop, remove: noop, toggle: noop };
  const document = { readyState: "loading", visibilityState: "visible", addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: { lang: locale, setAttribute: noop, getAttribute: () => null, classList: cl }, body: { classList: cl, setAttribute: noop } };
  const window = { document, navigator: { language: locale, userAgent: "Voice flow history check" }, location: { pathname: "/voice", search: "", href: "https://unit.invalid/voice", origin: "https://unit.invalid" }, addEventListener: noop, dispatchEvent: noop, CustomEvent: function () {}, matchMedia: () => ({ matches: false, addEventListener: noop }), setTimeout: () => 0, clearTimeout: noop, crypto: webcrypto, localStorage: { getItem: () => null }, sessionStorage: { getItem: () => null }, __TOAN_AAS_PORTAL__: { path: "/voice", session: { authenticated: true, csrfToken: "synthetic-only" } } };
  const box = vm.createContext({ window, document, navigator: window.navigator, URL, URLSearchParams, Headers, FormData, Blob, AbortController, Intl, console, fetch: () => { throw Error("No network permitted"); }, crypto: webcrypto, setTimeout: () => 0, clearTimeout: noop });
  vm.runInContext(source, box);
  window.TOANAASI18n.setLocale(locale, { emit: false });
  return { box, window };
}

test("1. immutable fixture pin and metadata match real physical current and git BASE", () => {
  const canonical = fs.readFileSync(new URL("./fixtures/voice-flow-natural-guidance-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(Buffer.byteLength(canonical, "utf8"), 33214);
  assert.equal(sha(canonical), EXPECTED_FIXTURE_SHA256);
  const data = JSON.parse(canonical);
  assert.deepEqual(Object.keys(data), ["spec_id", "base_sha", "file", "base_source_sha256", "current_source_sha256", "records"]);
  assert.equal(data.spec_id, "VOICE-FLOW-COPY-04");
  assert.equal(data.base_sha, "e05f3a3410ad5c562016d7c36e51c2eff9569e54");
  assert(!Object.hasOwn(data, "current_source_sha"));
  assert.equal(data.file, "static/portal/portal-i18n.js");
  assert.equal(data.base_source_sha256, "72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de");
  assert.equal(data.current_source_sha256, "9cc0380c5b82ca003255951eb0c1312fe936abcef04489b17bdbd2701f52f72a");
  assert.equal(data.records.length, 24);
  assert.equal(new Set(data.records.map(row => row.key)).size, 24);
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
    }
    assert.equal(row.before, `    [${JSON.stringify(relKey)},${JSON.stringify(row.before_values.vi)},${JSON.stringify(row.before_values.en)},${JSON.stringify(row.before_values.zh)}],\n`);
    assert.equal(row.after, `    [${JSON.stringify(relKey)},${JSON.stringify(row.after_values.vi)},${JSON.stringify(row.after_values.en)},${JSON.stringify(row.after_values.zh)}],\n`);
    assert.equal(currentLF.split(row.after).length - 1, 1);
    assert.equal(baseLF.split(row.before).length - 1, 1);
  }
});

test("2. 71 changed locale witnesses are unique and absent from BASE owner; ZH held value stays unchanged", () => {
  const held = fixture.records.find(row => row.key === "voiceUi.library.state.guarded");
  assert.equal(held.before_values.zh, "暂不可用");
  assert.equal(held.after_values.zh, "暂不可用");
  const changed = [];
  for (const row of fixture.records) {
    const rowChanged = ["vi", "en", "zh"].filter(l => row.after_values[l] !== row.before_values[l]).map(l => row.after_values[l]);
    assert(rowChanged.length > 0);
    changed.push(...rowChanged);
    const minPrefix = shortestDiffPrefix(row);
    assert(!baseOwnerBlock.includes(minPrefix) && !Object.values(row.after_values).some(v => minPrefix.includes(v)));
  }
  assert.equal(changed.length, 71);
  assert.equal(new Set(changed).size, 71);
  for (const witness of changed) assert(!baseOwnerBlock.includes(witness) && !baseOwnerBlock.includes(JSON.stringify(witness)));
});

test("3. full physical current source inverts cleanly to immutable BASE in raw, LF, and CRLF", () => {
  assert.equal(inverse(rawCurrent, OWNED_FILE), rawCurrent.includes("\r\n") ? baseCRLF : baseLF);
  assert.equal(inverse(currentLF, OWNED_FILE), baseLF);
  assert.equal(inverse(currentCRLF, OWNED_FILE), baseCRLF);
});

test("4. BASE, no-signal, outside signals, and foreign-block-only prefixes remain exact identity", () => {
  const outsideProse = "// " + fixture.records[17].after_values.en + "\n// " + fixture.records[23].after_values.en + "\n";
  for (const input of [
    baseLF, baseCRLF, "", "const older = true;\n", "const older = true;\r\n",
    baseLF + "\r\n// MIXED\r\n", baseCRLF + "\n// MIXED\n", "const older = true;\n// MIXED\r\n", baseLF + "\r",
    shortestDiffPrefix(fixture.records[0]) + 'oàn toàn khác."\n', foreignAllPrefixesLF, foreignAllPrefixesCRLF,
    foreignAllPrefixesLF + baseLF, baseLF + "\n" + foreignAllPrefixesLF, foreignAllPrefixesCRLF + baseCRLF,
    outsideProse + baseLF, baseLF + "\n" + outsideProse, baseLF + "\n  const VOICE_UI_COPY_ROWS = [",
  ]) assert.equal(inverse(input, OWNED_FILE), input);
});

test("5. foreign files remain exact identity even with owned-like or malformed content", () => {
  for (const foreignFile of ["static/portal/portal.js", "static/portal/integration.js", "./static/portal/portal-i18n.js", "static/portal/portal-i18n.js.bak", "static\\portal\\portal-i18n.js", ""]) {
    assert.equal(inverse(currentLF, foreignFile), currentLF);
    assert.equal(inverse(baseLF, foreignFile), baseLF);
    const brokenForeign = currentLF.replace(fixture.records[0].after, () => "");
    assert.equal(inverse(brokenForeign, foreignFile), brokenForeign);
  }
});

test("6. unknown wrappers, unrelated mixed EOL, and idempotence preserve bytes without mirrored oracle", () => {
  const prefixLF = "// UNKNOWN_PREFIX\n", suffixLF = "\n// UNKNOWN_SUFFIX\n";
  const prefixCRLF = "// UNKNOWN_PREFIX\r\n", suffixCRLF = "\r\n// UNKNOWN_SUFFIX\r\n";
  for (const [input, expected] of [
    [prefixLF + currentLF + suffixLF, prefixLF + baseLF + suffixLF], [prefixLF + baseLF + suffixLF, prefixLF + baseLF + suffixLF],
    [prefixCRLF + currentCRLF + suffixCRLF, prefixCRLF + baseCRLF + suffixCRLF], [prefixCRLF + baseCRLF + suffixCRLF, prefixCRLF + baseCRLF + suffixCRLF],
    [currentLF + "\r\n// MIXED\r\n", baseLF + "\r\n// MIXED\r\n"], [currentCRLF + "\n// MIXED\n", baseCRLF + "\n// MIXED\n"],
    [prefixCRLF + currentLF + suffixCRLF, prefixCRLF + baseLF + suffixCRLF], [prefixLF + currentCRLF + suffixLF, prefixLF + baseCRLF + suffixLF],
    [foreignAllPrefixesLF + currentLF, foreignAllPrefixesLF + baseLF], [currentLF + "\n" + foreignAllPrefixesLF, baseLF + "\n" + foreignAllPrefixesLF],
    [foreignAllPrefixesCRLF + currentCRLF, foreignAllPrefixesCRLF + baseCRLF],
    [currentLF.replace(fixture.records[0].after, () => fixture.records[0].after + " "), baseLF.replace(fixture.records[0].before, () => fixture.records[0].before + " ")],
  ]) assert.equal(inverse(input, OWNED_FILE), expected);
  assert.equal(inverse(baseLF, OWNED_FILE), baseLF);
  assert.equal(inverse(baseCRLF, OWNED_FILE), baseCRLF);
  const expectedWrapped = "// PRE\n" + baseLF + "\n// POST\n";
  assert.equal(inverse("// PRE\n" + currentLF + "\n// POST\n", OWNED_FILE), expectedWrapped);
  assert.equal(inverse(expectedWrapped, OWNED_FILE), expectedWrapped);
});

test("7. all 24 record corruptions and row-level EOL mismatches fail closed", () => {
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
    ]) assert.throws(() => inverse(currentLF.replace(row.after, () => replacement), OWNED_FILE), FAIL_RE);
    assert.throws(() => inverse(currentLF.replace(row.after, () => row.after.replace(/\n/g, "\r\n")), OWNED_FILE), FAIL_RE);
    assert.throws(() => inverse(currentCRLF.replace(row.after.replace(/\n/g, "\r\n"), () => row.after), OWNED_FILE), FAIL_RE);
    assert.throws(() => inverse(baseLF.replace(row.before, () => minPrefix), OWNED_FILE), FAIL_RE);
    assert.throws(() => inverse(baseCRLF.replace(row.before.replace(/\n/g, "\r\n"), () => minPrefix), OWNED_FILE), FAIL_RE);
  }
});

test("8. partial owner, raw prose inside owner, mixed epoch, duplicate/truncated EOF owner, and mixed owner EOL fail closed", () => {
  let halfA = currentLF, halfB = currentLF;
  for (const row of fixture.records.slice(0, 12)) halfA = halfA.replace(row.after, () => row.before);
  for (const row of fixture.records.slice(12)) halfB = halfB.replace(row.after, () => row.before);
  const sorted = [...fixture.records].sort((a, b) => currentLF.indexOf(a.after) - currentLF.indexOf(b.after));
  const firstLF = sorted[0], lastLF = sorted[sorted.length - 1];
  const firstCRLF = firstLF.after.replace(/\n/g, "\r\n"), lastCRLF = lastLF.after.replace(/\n/g, "\r\n");
  const closeAt = currentLF.indexOf("\n  ];", currentLF.indexOf(lastLF.after));
  const cCloseAt = currentCRLF.indexOf("\r\n  ];", currentCRLF.indexOf(lastCRLF));
  const ownerLine = currentLF.indexOf("\n  const VOICE_UI_COPY_ROWS = [");
  const ownerStart = ownerLine >= 0 ? ownerLine + 1 : currentLF.indexOf("  const VOICE_UI_COPY_ROWS = [");
  assert(closeAt > 0 && cCloseAt > 0 && ownerStart >= 0);
  for (const bad of [
    halfA, halfB, baseLF.replace(fixture.records[0].before, () => fixture.records[0].after), baseLF + "\n" + fixture.records[0].after,
    baseLF.replace(fixture.records[0].before, () => `    // ${fixture.records[0].after_values.en}\n`),
    baseLF.replace(fixture.records[17].before, () => `    // ${fixture.records[17].after_values.zh}\n`),
    currentLF.replace(firstLF.after, () => `    // ${fixture.records[17].after_values.en}\n` + firstLF.after),
    fixture.records[0].after, currentLF + "\r",
    currentLF.replace(firstLF.after, () => firstLF.after + "// INNER_MIXED\r\n"),
    currentCRLF.replace(firstCRLF, () => firstCRLF + "// INNER_MIXED\n"),
    currentLF.slice(0, currentLF.indexOf(firstLF.after) + firstLF.after.length),
    currentLF.slice(0, currentLF.indexOf(lastLF.after) + shortestDiffPrefix(lastLF).length),
    currentLF.slice(0, closeAt), currentLF.slice(0, closeAt) + "\r\n  ];" + currentLF.slice(closeAt + 5),
    currentCRLF.slice(0, cCloseAt) + "\n  ];" + currentCRLF.slice(cCloseAt + 6),
    currentLF + "\n" + currentLF.slice(ownerStart, closeAt + 5) + "\n",
    currentLF + "\n  const VOICE_UI_COPY_ROWS = [", currentCRLF + "\r\n  const VOICE_UI_COPY_ROWS = [",
    currentLF + "\n  const VOICE_UI_COPY_ROWS = [\n", currentCRLF + "\r\n  const VOICE_UI_COPY_ROWS = [\r\n",
    baseLF + "\n  const VOICE_UI_COPY_ROWS = [\n    // " + fixture.records[17].after_values.en + "\n",
  ]) assert.throws(() => inverse(bad, OWNED_FILE), FAIL_RE);
});

test("9. ZH held value does not trigger always-active false positive in old source or snapshot", () => {
  const held = fixture.records[23];
  const oldWithHeldComment = baseLF.replace("  const VOICE_UI_COPY_ROWS = [\n", () => "  const VOICE_UI_COPY_ROWS = [\n    // 暂不可用\n");
  assert.equal(inverse(oldWithHeldComment, OWNED_FILE), oldWithHeldComment);
  assert.equal(inverse(held.before, OWNED_FILE), held.before);
  const zhHeldOnly = [["voiceUi.library.state.guarded", "暂不可用"]];
  assert.deepEqual(snapshot(zhHeldOnly, "zh"), zhHeldOnly);
  const zhHeldAndOld = [["voiceUi.library.state.guarded", "暂不可用"], [fixture.records[11].key, fixture.records[11].before_values.zh]];
  assert.deepEqual(snapshot(zhHeldAndOld, "zh"), zhHeldAndOld);
  assert.throws(() => snapshot([["voiceUi.library.state.guarded", "暂不可用"], [fixture.records[11].key, fixture.records[11].after_values.zh]], "zh"), FAIL_RE);
  assert.throws(() => snapshot([["voiceUi.library.state.guarded", held.after_values.en]], "en"), FAIL_RE);
});

test("10. non-string source inputs fail closed before file lookup", () => {
  for (const bad of [null, undefined, 42, true, {}, [], Buffer.from(currentLF), new String(currentLF)]) {
    assert.throws(() => inverse(bad, OWNED_FILE), FAIL_RE);
    assert.throws(() => inverse(bad, "static/portal/portal.js"), FAIL_RE);
  }
});

test("11. memoized >2 interleaved, invalid-after-valid, repeated-invalid, and repair-after-invalid inputs", () => {
  const prefixLF = "// UNKNOWN_PREFIX \u00e9 \u4e2d\n", suffixLF = "\n// UNKNOWN_SUFFIX \u2014 end\n";
  const prefixCRLF = "// UNKNOWN_PREFIX \u00e9 \u4e2d\r\n", suffixCRLF = "\r\n// UNKNOWN_SUFFIX \u2014 end\r\n";
  const validCases = [
    [currentLF, baseLF], [baseLF, baseLF], [currentCRLF, baseCRLF], [baseCRLF, baseCRLF],
    [prefixLF + currentLF + suffixLF, prefixLF + baseLF + suffixLF], [prefixCRLF + currentCRLF + suffixCRLF, prefixCRLF + baseCRLF + suffixCRLF],
    [prefixCRLF + currentLF + suffixCRLF, prefixCRLF + baseLF + suffixCRLF], [prefixLF + baseLF + suffixLF, prefixLF + baseLF + suffixLF],
    [foreignAllPrefixesLF + currentLF, foreignAllPrefixesLF + baseLF], [currentLF + "\r\n// MIXED_OUTER\r\n", baseLF + "\r\n// MIXED_OUTER\r\n"],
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
    assert.throws(() => inverse(bad, OWNED_FILE), FAIL_RE);
    assert.throws(() => inverse(bad, OWNED_FILE), FAIL_RE);
    assert.equal(inverse(baseLF, OWNED_FILE), baseLF);
    assert.throws(() => inverse(bad, OWNED_FILE), FAIL_RE);
  }
  const wrappedBad = "// WRAP\n" + bad1;
  assert.throws(() => inverse(wrappedBad, OWNED_FILE), FAIL_RE);
  assert.throws(() => inverse(wrappedBad, OWNED_FILE), FAIL_RE);
  assert.equal(inverse(wrappedBad.replace(r0.after_values.en + "!", () => r0.after_values.en), OWNED_FILE), "// WRAP\n" + baseLF);
  assert.equal(inverse(bad1.replace(r0.after_values.en + "!", () => r0.after_values.en), OWNED_FILE), baseLF);
  assert.equal(inverse(bad2.replace(shortestDiffPrefix(rLast), () => rLast.before), OWNED_FILE), baseLF);
  assert.equal(inverse(bad3.replace(r0.before, () => r0.after), OWNED_FILE), baseLF);
  assert.equal(inverse(currentLF, "static/portal/portal.js"), currentLF);
  assert.equal(inverse(bad1, "./static/portal/portal-i18n.js"), bad1);
});

for (const [n, locale] of ["vi", "en", "zh"].entries()) {
  test(`${12 + n}. snapshot(${locale}): restores real dictionary, preserves foreign order/immutability, rejects invalid vectors`, () => {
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
    const input = Object.freeze([foreignStart, ...currentRows.slice(0, 12), foreignMid, ...currentRows.slice(12), foreignEnd].map(row => Object.freeze([...row])));
    const expected = [foreignStart, ...beforeRows.slice(0, 12), foreignMid, ...beforeRows.slice(12), foreignEnd];
    const inputSnap = JSON.stringify(input), restored = snapshot(input, locale);
    assert.deepEqual(restored, expected);
    assert.equal(JSON.stringify(input), inputSnap);
    assert.notEqual(restored, input);
    assert.deepEqual(snapshot(expected, locale), expected);
    assert.deepEqual(snapshot([foreignStart, foreignEnd], locale), [foreignStart, foreignEnd]);
    assert.deepEqual(snapshot([], locale), []);
    for (const bad of [
      [...currentRows, currentRows[0]], [...beforeRows, beforeRows[0]],
      currentRows.map((row, idx) => (idx === 23 ? currentRows[0] : row)),
      currentRows.slice(1), currentRows.slice(0, -1),
      currentRows.map((row, idx) => (idx === 0 ? [row[0], row[1] + "!"] : row)),
      currentRows.map((row, idx) => (idx === 23 ? [row[0], row[1] + "!"] : row)),
      currentRows.map((row, idx) => (idx === 1 ? [row[0], beforeRows[1][1]] : row)),
      beforeRows.map((row, idx) => (idx === 1 ? [row[0], row[1] + "!"] : row)),
      beforeRows.map((row, idx) => (idx === 23 ? [row[0], row[1] + "!"] : row)),
      [[currentRows[0][0]]], [[currentRows[0][0], currentRows[0][1], "extra"]], null,
    ]) assert.throws(() => snapshot(bad, locale), FAIL_RE);
    assert.throws(() => snapshot(currentRows, "fr"), FAIL_RE);
  });
}
