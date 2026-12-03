// Exact finite inverse for historical test inputs only; never used by the application.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";
import { voiceMusicUiHistoricalSnapshot } from "./voice-music-ui-historical.mjs";

const fail = "Unreviewed voice flow natural-guidance history";
const sha = value => createHash("sha256").update(value).digest("hex");
const EXPECTED_FIXTURE_SHA256 = "eb1a81ee93b3ed9ee9617908c9c52ab6bfd7e280e8cb64514bff970968510e67";
const raw = fs
  .readFileSync(new URL("../fixtures/voice-flow-natural-guidance-history.json", import.meta.url), "utf8")
  .replace(/\r\n/g, "\n");
assert.equal(sha(raw), EXPECTED_FIXTURE_SHA256, fail + " fixture");
const fixture = JSON.parse(raw);
const locales = ["vi", "en", "zh"];
const expectedRowHashes = {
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
const expectedKeys = Object.keys(expectedRowHashes);
assert.deepEqual(Object.keys(fixture), ["spec_id", "base_sha", "file", "base_source_sha256", "current_source_sha256", "records"], fail + " fixture keys");
assert.equal(fixture.spec_id, "VOICE-FLOW-COPY-04", fail + " spec");
assert.equal(fixture.base_sha, "e05f3a3410ad5c562016d7c36e51c2eff9569e54", fail + " base");
assert(!Object.hasOwn(fixture, "current_source_sha"), fail + " unexpected current sha");
assert.equal(fixture.file, "static/portal/portal-i18n.js", fail + " file");
assert.equal(fixture.base_source_sha256, "72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de", fail + " base sha256");
assert.equal(fixture.current_source_sha256, "9cc0380c5b82ca003255951eb0c1312fe936abcef04489b17bdbd2701f52f72a", fail + " current sha256");
assert(Array.isArray(fixture.records) && fixture.records.length === 24, fail + " records");
assert.equal(new Set(fixture.records.map(row => row.key)).size, 24, fail + " unique keys");
assert.deepEqual(fixture.records.map(row => row.key), expectedKeys, fail + " exact keys");

const records = fixture.records.map(row => {
  assert.deepEqual(Object.keys(row), ["file", "key", "before", "after", "before_sha256", "after_sha256", "before_values", "after_values"], fail + " row keys");
  assert.equal(row.file, fixture.file, fail + " record file");
  assert(typeof row.key === "string" && row.key.startsWith("voiceUi."), fail + " record key");
  assert(typeof row.before === "string" && row.before.endsWith("\n"), fail + " record before");
  assert(typeof row.after === "string" && row.after.endsWith("\n"), fail + " record after");
  assert.deepEqual([row.before_sha256, row.after_sha256], expectedRowHashes[row.key], fail + " row hash pin");
  assert.equal(sha(row.before), row.before_sha256, fail + " before sha256");
  assert.equal(sha(row.after), row.after_sha256, fail + " after sha256");
  assert.deepEqual(Object.keys(row.before_values), locales, fail + " before locales");
  assert.deepEqual(Object.keys(row.after_values), locales, fail + " after locales");
  const relKey = row.key.slice("voiceUi.".length);
  for (const locale of locales) {
    assert(typeof row.before_values[locale] === "string" && row.before_values[locale], fail + " before value");
    assert(typeof row.after_values[locale] === "string" && row.after_values[locale], fail + " after value");
  }
  assert.equal(row.before, `    [${JSON.stringify(relKey)},${JSON.stringify(row.before_values.vi)},${JSON.stringify(row.before_values.en)},${JSON.stringify(row.before_values.zh)}],\n`, fail + " before tuple");
  assert.equal(row.after, `    [${JSON.stringify(relKey)},${JSON.stringify(row.after_values.vi)},${JSON.stringify(row.after_values.en)},${JSON.stringify(row.after_values.zh)}],\n`, fail + " after tuple");
  const witnesses = locales.filter(l => row.after_values[l] !== row.before_values[l]).flatMap(l => [JSON.stringify(row.after_values[l]), row.after_values[l]]);
  assert(witnesses.length > 0, fail + " witness");
  const tuplePrefix = `    [${JSON.stringify(relKey)},`;
  let diffAt = 0;
  while (diffAt < row.before.length && diffAt < row.after.length && row.before[diffAt] === row.after[diffAt]) diffAt += 1;
  assert(diffAt >= tuplePrefix.length && diffAt < row.after.length - 1, fail + " prefix diff");
  const prefixWitness = row.after.slice(0, diffAt + 1);
  assert(!prefixWitness.includes("\n") && !prefixWitness.includes("\r") && !row.before.includes(prefixWitness), fail + " prefix");
  witnesses.push(prefixWitness);
  return {
    ...row,
    tuplePrefix,
    witnesses,
    beforeCRLF: row.before.replace(/\n/g, "\r\n"),
    afterCRLF: row.after.replace(/\n/g, "\r\n"),
  };
});
const changedValues = records.flatMap(row => locales.filter(l => row.after_values[l] !== row.before_values[l]).map(l => row.after_values[l]));
assert.equal(changedValues.length, 71, fail + " changed count");
assert.equal(new Set(changedValues).size, 71, fail + " unique witnesses");

const owned = new Map(records.map(row => [row.key, row]));
const countHits = (text, needle) => text.split(needle).length - 1;
const OWNER_OPEN = "  const VOICE_UI_COPY_ROWS = [";
const OWNER_CLOSE_LF = "\n  ];";

function findOwnerBlocks(source) {
  const blocks = [];
  let pos = 0;
  while (true) {
    const idx = source.indexOf(OWNER_OPEN, pos);
    if (idx === -1) break;
    const afterOpen = idx + OWNER_OPEN.length;
    if (
      (idx === 0 || source[idx - 1] === "\n" || source[idx - 1] === "\r") &&
      (afterOpen === source.length || source[afterOpen] === "\n" || source[afterOpen] === "\r")
    ) {
      const closeLF = source.indexOf(OWNER_CLOSE_LF, afterOpen);
      blocks.push(closeLF === -1 ? { start: idx, end: source.length, closed: false } : { start: idx, end: closeLF + OWNER_CLOSE_LF.length, closed: true });
    }
    pos = afterOpen;
  }
  return blocks;
}

function matchesStyle(block, useCRLF) {
  return records.every(row => {
    const after = useCRLF ? row.afterCRLF : row.after;
    const before = useCRLF ? row.beforeCRLF : row.before;
    const otherAfter = useCRLF ? row.after : row.afterCRLF;
    const otherBefore = useCRLF ? row.before : row.beforeCRLF;
    return countHits(block, after) === 1 && countHits(block, before) === 0 && !block.includes(otherAfter) && !block.includes(otherBefore);
  });
}

const SOURCE_MEMO_LIMIT = 2;
const sourceMemo = [];

function invertOwnedHistoricalSource(source) {
  const blocks = findOwnerBlocks(source);
  const active =
    records.some(row => source.includes(row.after) || source.includes(row.afterCRLF)) ||
    blocks.some(block => {
      const region = source.slice(block.start, block.end);
      return records.some(row => row.witnesses.some(w => region.includes(w)));
    });
  if (!active) return source;
  assert(!/\r(?!\n)/.test(source), fail + " mixed EOL");
  assert.equal(blocks.length, 1, fail + " owner block");
  const [block] = blocks;
  assert(block.closed, fail + " truncated owner block");
  const ownerBlock = source.slice(block.start, block.end);
  const isLF = !ownerBlock.includes("\r") && matchesStyle(ownerBlock, false);
  const isCRLF = !/(?:^|[^\r])\n/.test(ownerBlock) && matchesStyle(ownerBlock, true);
  assert(isLF !== isCRLF, fail + " missing, changed, duplicate or mixed EOL");
  const eol = isCRLF ? "\r\n" : "\n";
  assert(
    records.every(row => {
      const after = isCRLF ? row.afterCRLF : row.after;
      const otherAfter = isCRLF ? row.after : row.afterCRLF;
      return countHits(source, after) === 1 && !source.includes(otherAfter);
    }),
    fail + " duplicate or mixed EOL",
  );
  const positions = records.map(row => {
    const after = isCRLF ? row.afterCRLF : row.after;
    const before = isCRLF ? row.beforeCRLF : row.before;
    const start = ownerBlock.indexOf(after);
    assert(start > 0 && ownerBlock[start - 1] === "\n", fail + " row boundary");
    assert.equal(countHits(ownerBlock, eol + row.tuplePrefix), 1, fail + " duplicate row key");
    return { after, before, start, end: start + after.length };
  });
  const spanStart = Math.min(...positions.map(item => item.start));
  const spanEnd = Math.max(...positions.map(item => item.end));
  const span = ownerBlock.slice(spanStart, spanEnd);
  assert(isCRLF ? !/(?:^|[^\r])\n/.test(span) : !span.includes("\r"), fail + " mixed EOL");
  let nextOwnerBlock = ownerBlock;
  for (const item of positions) nextOwnerBlock = nextOwnerBlock.replace(item.after, () => item.before);
  assert(!records.some(row => row.witnesses.some(w => nextOwnerBlock.includes(w))), fail + " unknown or partial owned source");
  return source.slice(0, block.start) + nextOwnerBlock + source.slice(block.end);
}

export function voiceFlowNaturalHistoricalSource(source, file) {
  assert.equal(typeof source, "string", fail + " source");
  if (file !== fixture.file) return source;
  for (let i = 0; i < sourceMemo.length; i += 1) {
    const entry = sourceMemo[i];
    if (entry.source === source) {
      if (i > 0) {
        sourceMemo.splice(i, 1);
        sourceMemo.unshift(entry);
      }
      return entry.result;
    }
  }
  const result = invertOwnedHistoricalSource(source);
  if (sourceMemo.length >= SOURCE_MEMO_LIMIT) sourceMemo.pop();
  sourceMemo.unshift({ source, result });
  return result;
}

export function voiceFlowNaturalHistoricalSnapshot(entries, locale) {
  assert(Array.isArray(entries) && locales.includes(locale), fail + " snapshot input");
  const baseEntries = voiceMusicUiHistoricalSnapshot(entries, locale);
  const found = baseEntries.filter(row => Array.isArray(row) && owned.has(row[0]));
  if (!found.length) return baseEntries;
  for (const row of found) assert.equal(row.length, 2, fail + " entry shape");
  assert.equal(new Set(found.map(row => row[0])).size, found.length, fail + " duplicate values");
  if (found.every(([key, value]) => value === owned.get(key).before_values[locale])) return baseEntries;
  assert.equal(found.length, 24, fail + " incomplete values");
  for (const [key, value] of found) assert.equal(value, owned.get(key).after_values[locale], fail + " changed value");
  return baseEntries.map(row => (Array.isArray(row) && owned.has(row[0]) ? [row[0], owned.get(row[0]).before_values[locale]] : row));
}
