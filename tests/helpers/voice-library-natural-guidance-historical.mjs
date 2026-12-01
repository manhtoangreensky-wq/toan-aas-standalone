// Exact finite inverse for historical test inputs only; never used by the application.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";

const fail = "Unreviewed voice library natural-guidance history";
const sha = value => createHash("sha256").update(value).digest("hex");
const raw = fs
  .readFileSync(new URL("../fixtures/voice-library-natural-guidance-history.json", import.meta.url), "utf8")
  .replace(/\r\n/g, "\n");
assert.equal(sha(raw), "610bf8d86bae89023f1430dc6b9ad53eba9e206992eeffa28a400bff4fda1ee9", fail + " fixture");

const fixture = JSON.parse(raw);
const locales = ["vi", "en", "zh"];
const expectedKeys = [
  "voiceUi.output.waiting",
  "voiceUi.output.help",
  "voiceUi.library.description",
  "voiceUi.library.emptyHelp",
  "voiceUi.library.read.loading.body",
  "voiceUi.library.read.guarded.body",
  "voiceUi.library.previewMetadata",
  "voiceUi.library.actionsDescription",
];
assert.equal(fixture.spec_id, "VOICE-NATURAL-LIBRARY-02", fail + " spec");
assert.equal(fixture.base_sha, "32ae94bb718ac47f6a8e56ee5ee5dc7a73809e56", fail + " base");
assert.equal(fixture.current_source_sha, "38e10da30f267e255208d9d3f69a6964a42ada9e", fail + " current");
assert.equal(fixture.file, "static/portal/portal-i18n.js", fail + " file");
assert.equal(fixture.base_source_sha256, "5c60899014bbabdb16bb7ef826a0c91b88a5efe00eae5f1c02ed5c61ed31ef53", fail + " base sha256");
assert.equal(fixture.current_source_sha256, "058a7fcfee025b484e929e9932d98dbd6f0bf3309b23719820afe0114e6c1605", fail + " current sha256");
assert(Array.isArray(fixture.records), fail + " records");
assert.equal(fixture.records.length, 8, fail + " records");
assert.equal(new Set(fixture.records.map(row => row.key)).size, 8, fail + " unique keys");
assert.deepEqual(fixture.records.map(row => row.key), expectedKeys, fail + " exact keys");

const records = fixture.records.map(row => {
  assert.equal(row.file, fixture.file, fail + " record file");
  assert(typeof row.key === "string" && row.key.startsWith("voiceUi."), fail + " record key");
  assert(typeof row.before === "string" && row.before.endsWith("\n"), fail + " record before");
  assert(typeof row.after === "string" && row.after.endsWith("\n"), fail + " record after");
  assert.equal(sha(row.before), row.before_sha256, fail + " before sha256");
  assert.equal(sha(row.after), row.after_sha256, fail + " after sha256");
  for (const locale of locales) {
    assert.equal(typeof row.before_values?.[locale], "string", fail + " before value");
    assert.equal(typeof row.after_values?.[locale], "string", fail + " after value");
    assert(row.before.includes(JSON.stringify(row.before_values[locale])), fail + " before value line");
    assert(row.after.includes(JSON.stringify(row.after_values[locale])), fail + " after value line");
  }
  const witnesses = locales
    .filter(locale => row.after_values[locale] !== row.before_values[locale])
    .map(locale => JSON.stringify(row.after_values[locale]));
  assert(witnesses.length > 0, fail + " witness");
  const tuplePrefix = `    [${JSON.stringify(row.key.slice("voiceUi.".length))},`;
  assert(row.before.startsWith(tuplePrefix) && row.after.startsWith(tuplePrefix), fail + " row prefix");
  let diffAt = 0;
  while (diffAt < row.before.length && diffAt < row.after.length && row.before[diffAt] === row.after[diffAt]) {
    diffAt += 1;
  }
  assert(diffAt >= tuplePrefix.length && diffAt < row.after.length - 1, fail + " prefix diff");
  const prefixWitness = row.after.slice(0, diffAt + 1);
  assert(!prefixWitness.includes("\n") && !prefixWitness.includes("\r"), fail + " prefix eol");
  assert(!row.before.includes(prefixWitness), fail + " distinguishing prefix");
  witnesses.push(prefixWitness);
  return {
    ...row,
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
    if ((idx === 0 || source[idx - 1] === "\n") && (source[afterOpen] === "\n" || source.startsWith("\r\n", afterOpen))) {
      const closeLF = source.indexOf(OWNER_CLOSE_LF, afterOpen);
      blocks.push(
        closeLF === -1
          ? { start: idx, end: source.length, closed: false }
          : { start: idx, end: closeLF + OWNER_CLOSE_LF.length, closed: true },
      );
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
    return (
      countHits(block, after) === 1 &&
      countHits(block, before) === 0 &&
      !block.includes(otherAfter) &&
      !block.includes(otherBefore)
    );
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
    return { after, before, start, end: start + after.length };
  });
  const spanStart = Math.min(...positions.map(item => item.start));
  const spanEnd = Math.max(...positions.map(item => item.end));
  const span = ownerBlock.slice(spanStart, spanEnd);
  assert(isCRLF ? !/(?:^|[^\r])\n/.test(span) : !span.includes("\r"), fail + " mixed EOL");
  let nextOwnerBlock = ownerBlock;
  for (const item of positions) {
    nextOwnerBlock = nextOwnerBlock.replace(item.after, () => item.before);
  }
  assert(!records.some(row => row.witnesses.some(w => nextOwnerBlock.includes(w))), fail + " unknown or partial owned source");
  return source.slice(0, block.start) + nextOwnerBlock + source.slice(block.end);
}

export function voiceLibraryNaturalHistoricalSource(source, file) {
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

export function voiceLibraryNaturalHistoricalSnapshot(entries, locale) {
  assert(Array.isArray(entries) && locales.includes(locale), fail + " snapshot input");
  const found = entries.filter(row => Array.isArray(row) && owned.has(row[0]));
  if (!found.length) return entries;
  for (const row of found) assert.equal(row.length, 2, fail + " entry shape");
  assert.equal(new Set(found.map(row => row[0])).size, found.length, fail + " duplicate values");
  if (found.every(([key, value]) => value === owned.get(key).before_values[locale])) return entries;
  assert.equal(found.length, 8, fail + " incomplete values");
  for (const [key, value] of found) {
    assert.equal(value, owned.get(key).after_values[locale], fail + " changed value");
  }
  return entries.map(row =>
    Array.isArray(row) && owned.has(row[0])
      ? [row[0], owned.get(row[0]).before_values[locale]]
      : row,
  );
}
