// Exact finite inverse for historical test inputs only; never used by the application.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";

const fail = "Unreviewed voice steps natural-guidance history";
const sha = value => createHash("sha256").update(value).digest("hex");
const EXPECTED_FIXTURE_SHA256 = "1b137032ca00cdd1ac0703a3d921cd46a8266ed701642e472358fa5a16d0c24d";
const raw = fs
  .readFileSync(new URL("../fixtures/voice-steps-natural-guidance-history.json", import.meta.url), "utf8")
  .replace(/\r\n/g, "\n");
assert.equal(sha(raw), EXPECTED_FIXTURE_SHA256, fail + " fixture");
const fixture = JSON.parse(raw);
const locales = ["vi", "en", "zh"];
const expectedKeys = [
  "voiceUi.form.draft",
  "voiceUi.form.guarded",
  "voiceUi.form.processingNote",
  "voiceUi.form.textCountNote",
  "voiceUi.clone.step.sample",
  "voiceUi.clone.step.name",
  "voiceUi.clone.step.preview",
  "voiceUi.clone.step.save",
  "voiceUi.clone.step.back",
  "voiceUi.clone.stepsGuarded",
  "voiceUi.stt.output.waiting",
];
const expectedRowHashes = {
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
assert.deepEqual(Object.keys(fixture), ["spec_id", "base_sha", "file", "base_source_sha256", "current_source_sha256", "records"], fail + " fixture keys");
assert.equal(fixture.spec_id, "VOICE-NATURAL-STEPS-03", fail + " spec");
assert.equal(fixture.base_sha, "363ec327e1fd409cd43576add658b52acb5da5c5", fail + " base");
assert(!Object.hasOwn(fixture, "current_source_sha"), fail + " unexpected current sha");
assert.equal(fixture.file, "static/portal/portal-i18n.js", fail + " file");
assert.equal(fixture.base_source_sha256, "058a7fcfee025b484e929e9932d98dbd6f0bf3309b23719820afe0114e6c1605", fail + " base sha256");
assert.equal(fixture.current_source_sha256, "72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de", fail + " current sha256");
assert(Array.isArray(fixture.records) && fixture.records.length === 11, fail + " records");
assert.equal(new Set(fixture.records.map(row => row.key)).size, 11, fail + " unique keys");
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

export function voiceStepsNaturalHistoricalSource(source, file) {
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

export function voiceStepsNaturalHistoricalSnapshot(entries, locale) {
  assert(Array.isArray(entries) && locales.includes(locale), fail + " snapshot input");
  const found = entries.filter(row => Array.isArray(row) && owned.has(row[0]));
  if (!found.length) return entries;
  for (const row of found) assert.equal(row.length, 2, fail + " entry shape");
  assert.equal(new Set(found.map(row => row[0])).size, found.length, fail + " duplicate values");
  if (found.every(([key, value]) => value === owned.get(key).before_values[locale])) return entries;
  assert.equal(found.length, 11, fail + " incomplete values");
  for (const [key, value] of found) assert.equal(value, owned.get(key).after_values[locale], fail + " changed value");
  return entries.map(row => (Array.isArray(row) && owned.has(row[0]) ? [row[0], owned.get(row[0]).before_values[locale]] : row));
}
