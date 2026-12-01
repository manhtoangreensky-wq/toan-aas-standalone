// Exact finite inverse for historical test inputs only; never used by the application.
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";

const fail = "Unreviewed voice natural-guidance history";
const sha = value => createHash("sha256").update(value).digest("hex");
const raw = fs
  .readFileSync(new URL("../fixtures/voice-natural-guidance-history.json", import.meta.url), "utf8")
  .replace(/\r\n/g, "\n");
assert.equal(sha(raw), "ed14bf4c73401932c9125be0a123f7958709bdc759086de6d839be9479e982c3", fail + " fixture");

const fixture = JSON.parse(raw);
const locales = ["vi", "en", "zh"];
assert.equal(fixture.spec_id, "VOICE-NATURAL-GUIDANCE-01", fail + " spec");
assert.equal(fixture.base_sha, "1d42e089ff752ac0845bc0595252bde36775521c", fail + " base");
assert.equal(fixture.current_source_sha, "70a4d5e12249d68170a3203327193902c4a4b7f0", fail + " current");
assert.equal(fixture.file, "static/portal/portal-i18n.js", fail + " file");
assert.equal(fixture.base_source_sha256, "06ca9e4d6a76c2e1a4c58322bc4f2977ee0bfc30b08bcb0c1515f85984b3ca2e", fail + " base sha256");
assert.equal(fixture.current_source_sha256, "5c60899014bbabdb16bb7ef826a0c91b88a5efe00eae5f1c02ed5c61ed31ef53", fail + " current sha256");
assert(Array.isArray(fixture.records), fail + " records");
assert.equal(fixture.records.length, 8, fail + " records");
assert.equal(new Set(fixture.records.map(row => row.key)).size, 8, fail + " unique keys");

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
const countHits = (source, needle) => source.split(needle).length - 1;

function matchesStyle(source, useCRLF) {
  return records.every(row => {
    const after = useCRLF ? row.afterCRLF : row.after;
    const before = useCRLF ? row.beforeCRLF : row.before;
    const otherAfter = useCRLF ? row.after : row.afterCRLF;
    const otherBefore = useCRLF ? row.before : row.beforeCRLF;
    return (
      countHits(source, after) === 1 &&
      countHits(source, before) === 0 &&
      !source.includes(otherAfter) &&
      !source.includes(otherBefore)
    );
  });
}

export function voiceNaturalGuidanceHistoricalSource(source, file) {
  assert.equal(typeof source, "string", fail + " source");
  if (file !== fixture.file) return source;
  const active = records.some(
    row =>
      source.includes(row.after) ||
      source.includes(row.afterCRLF) ||
      row.witnesses.some(w => source.includes(w)),
  );
  if (!active) return source;
  assert(!/\r(?!\n)/.test(source), fail + " mixed EOL");
  const isLF = matchesStyle(source, false);
  const isCRLF = matchesStyle(source, true);
  assert(isLF !== isCRLF, fail + " missing, changed, duplicate or mixed EOL");
  const positions = records.map(row => {
    const after = isCRLF ? row.afterCRLF : row.after;
    const before = isCRLF ? row.beforeCRLF : row.before;
    const start = source.indexOf(after);
    return { after, before, start, end: start + after.length };
  });
  const spanStart = Math.min(...positions.map(item => item.start));
  const spanEnd = Math.max(...positions.map(item => item.end));
  const span = source.slice(spanStart, spanEnd);
  assert(isCRLF ? !/(?:^|[^\r])\n/.test(span) : !span.includes("\r"), fail + " mixed EOL");
  let result = source;
  for (const item of positions) {
    result = result.replace(item.after, () => item.before);
  }
  assert(!records.some(row => row.witnesses.some(w => result.includes(w))), fail + " unknown or partial owned source");
  return result;
}

export function voiceNaturalGuidanceHistoricalSnapshot(entries, locale) {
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