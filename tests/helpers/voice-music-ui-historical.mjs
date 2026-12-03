// Finite historical compatibility adapter for VOICE-MUSIC-UI-20261203. Never loaded by the app.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { voiceStudioDictionaryHistoricalSnapshot } from "./voice-studio-dictionary-historical.mjs";

const FAIL = "Unreviewed voice/music UI history";
const I18N_FILE = "static/portal/portal-i18n.js";
const SPEC_ID = "VOICE-MUSIC-UI-20261203";
const BASE_SHA = "c9e266f1c83080e1f379a3b20e5458616f868188";
const FIXTURE_SHA256 = "f041f9e5e51e5146bd10182d63353064fcaa569f40fd83e2a44b86a19968089d";
const FIXTURE_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../fixtures/voice-music-ui-history.json");
const LOCALES = ["vi", "en", "zh"];
const OWNER_SPECS = new Map([["VOICE_STUDIO_UI_COPY_ROWS", { prefix: "customerVoiceStudio.", count: 18 }], ["MUSIC_PRODUCT_COPY_ROWS", { prefix: "musicProduct.", count: 4 }]]);
const OWNER_OPEN_RE = /^([ \t]*)const\s+(VOICE_STUDIO_UI_COPY_ROWS|MUSIC_PRODUCT_COPY_ROWS)\s*=\s*\[\s*$/;
const OWNER_CLOSE_RE = /^[ \t]*\];\s*$/;

function parseRawTuple(text, strict) {
  if (typeof text !== "string" || /[\r\n]/.test(text)) { if (strict) assert.fail(`${FAIL}: single-line string required`); return null; }
  let body = text.trim();
  if (body.startsWith(",")) body = body.slice(1).trimStart();
  else if (body.endsWith(",")) body = body.slice(0, -1).trimEnd();
  if (!body.startsWith("[") || !body.endsWith("]")) { if (strict) assert.fail(`${FAIL}: tuple expected`); return null; }
  try { const tuple = JSON.parse(body); return Array.isArray(tuple) ? { tuple, core: body } : null; }
  catch (err) { if (strict) throw err; return null; }
}

function parseFixtureRow(line, shortKey, label) {
  const { tuple, core } = parseRawTuple(line, true);
  assert(tuple.length === 4 && tuple.every(v => typeof v === "string") && tuple[0] === shortKey, `${FAIL}: ${label} tuple`);
  return { vi: tuple[1], en: tuple[2], zh: tuple[3], core };
}

export function loadVoiceMusicUiHistoryFixture(fixturePath = FIXTURE_PATH, expectedSha256 = FIXTURE_SHA256) {
  const rawBytes = fs.readFileSync(fixturePath);
  const canonicalBytes = rawBytes.includes(13) ? Buffer.from(rawBytes.toString("latin1").replace(/\r\n/g, "\n"), "latin1") : rawBytes;
  assert.equal(createHash("sha256").update(canonicalBytes).digest("hex"), expectedSha256, `${FAIL}: fixture sha256 mismatch`);
  const data = JSON.parse(canonicalBytes.toString("utf8"));
  assert(data && typeof data === "object" && data.spec_id === SPEC_ID && data.base_sha === BASE_SHA && data.file === I18N_FILE, `${FAIL}: bad fixture header`);
  assert(Array.isArray(data.records) && data.records.length === 22, `${FAIL}: fixture must have 22 records`);
  const seen = new Set();
  const counts = new Map([...OWNER_SPECS.keys()].map(name => [name, 0]));
  const records = data.records.map((rec, idx) => {
    const spec = rec && typeof rec === "object" ? OWNER_SPECS.get(rec.owner) : null;
    assert(spec && typeof rec.key === "string" && !seen.has(rec.key) && rec.key.startsWith(spec.prefix), `${FAIL}: bad record ${idx}`);
    seen.add(rec.key);
    const shortKey = rec.key.slice(spec.prefix.length);
    assert.notEqual(rec.before, rec.after, `${FAIL}: unchanged row ${rec.key}`);
    const beforeP = parseFixtureRow(rec.before, shortKey, `${rec.key} before`);
    const afterP = parseFixtureRow(rec.after, shortKey, `${rec.key} after`);
    for (const loc of LOCALES) assert.notEqual(beforeP[loc], afterP[loc], `${FAIL}: unchanged ${loc} ${rec.key}`);
    counts.set(rec.owner, counts.get(rec.owner) + 1);
    return {
      owner: rec.owner, key: rec.key, shortKey, shortKeyLiteral: JSON.stringify(shortKey),
      before: rec.before, after: rec.after, afterCore: afterP.core,
      beforeValues: { vi: beforeP.vi, en: beforeP.en, zh: beforeP.zh },
      afterValues: { vi: afterP.vi, en: afterP.en, zh: afterP.zh },
      afterLiterals: LOCALES.map(loc => JSON.stringify(afterP[loc])),
    };
  });
  for (const [owner, spec] of OWNER_SPECS) assert.equal(counts.get(owner), spec.count, `${FAIL}: count ${owner}`);
  return records;
}

function* linesWith(source, needle) {
  for (let pos = 0; pos < source.length; ) {
    const hit = source.indexOf(needle, pos);
    if (hit === -1) return;
    const start = source.lastIndexOf("\n", hit) + 1;
    const nl = source.indexOf("\n", hit);
    const rawEnd = nl === -1 ? source.length : nl;
    yield source.slice(start, rawEnd > start && source[rawEnd - 1] === "\r" ? rawEnd - 1 : rawEnd);
    pos = nl === -1 ? source.length : nl + 1;
  }
}

function hasAnyNewSignal(source, records) {
  for (const rec of records) {
    if (source.includes(rec.afterCore)) return true;
    for (const lit of rec.afterLiterals) {
      for (const line of linesWith(source, lit)) {
        if (line !== rec.before && (line.includes(rec.shortKeyLiteral) || rec.afterLiterals.filter(item => line.includes(item)).length >= 2)) return true;
      }
    }
  }
  for (const marker of ["\\u", "\\/"]) {
    for (const line of linesWith(source, marker)) {
      const raw = parseRawTuple(line, false);
      if (!raw || raw.tuple.length < 2 || typeof raw.tuple[0] !== "string") continue;
      const vals = raw.tuple.slice(1);
      if (records.some(r => (r.shortKey === raw.tuple[0] && vals.some(v => LOCALES.some(l => v === r.afterValues[l])))
        || LOCALES.filter(l => vals.includes(r.afterValues[l])).length >= 2)) return true;
    }
  }
  return false;
}

function splitLinesLossless(source) {
  const lines = [];
  let start = 0;
  for (let i = 0; i < source.length; i += 1) {
    if (source[i] !== "\n") continue;
    const hasCr = i > start && source[i - 1] === "\r";
    lines.push({ text: source.slice(start, hasCr ? i - 1 : i), eol: hasCr ? "\r\n" : "\n" });
    start = i + 1;
  }
  if (start < source.length || lines.length === 0) lines.push({ text: source.slice(start), eol: "" });
  return lines;
}

function findOwnerBlocks(lines) {
  const blocks = new Map();
  const lineOwners = new Array(lines.length).fill(null);
  for (let i = 0; i < lines.length; i += 1) {
    const match = OWNER_OPEN_RE.exec(lines[i].text);
    if (!match) continue;
    const owner = match[2];
    assert(!blocks.has(owner), `${FAIL}: duplicate owner block ${owner}`);
    let closeIdx = -1;
    for (let j = i + 1; j < lines.length; j += 1) {
      assert(!OWNER_OPEN_RE.test(lines[j].text), `${FAIL}: unclosed owner block ${owner}`);
      if (OWNER_CLOSE_RE.test(lines[j].text)) { closeIdx = j; break; }
    }
    assert(closeIdx !== -1, `${FAIL}: unclosed owner block ${owner}`);
    blocks.set(owner, { owner, openIdx: i, closeIdx, openEol: lines[i].eol });
    for (let k = i + 1; k < closeIdx; k += 1) lineOwners[k] = owner;
    i = closeIdx;
  }
  return { blocks, lineOwners };
}

function assertNoOutsideNewRows(lines, lineOwners, records) {
  const hints = ["\\u", "\\/"];
  for (const rec of records) hints.push(rec.afterCore, ...rec.afterLiterals);
  const hintRe = new RegExp([...new Set(hints)].map(s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"));
  for (let idx = 0; idx < lines.length; idx += 1) {
    const text = lines[idx].text;
    if (!text.includes("\"") || !hintRe.test(text)) continue;
    const lineOwner = lineOwners[idx];
    const trimmed = text.trim();
    const raw = parseRawTuple(text, false);
    const parsed = raw ? raw.tuple : null;
    for (const rec of records) {
      if (lineOwner === rec.owner) continue;
      const hitExact = text === rec.after || trimmed === rec.after.trim() || text.includes(rec.afterCore);
      const hitTuple = Boolean(parsed && ((parsed[0] === rec.shortKey && parsed.slice(1).some(v => LOCALES.some(l => v === rec.afterValues[l])))
        || LOCALES.filter(loc => parsed.slice(1).includes(rec.afterValues[loc])).length >= 2));
      const hitLit = text.includes(rec.shortKeyLiteral) && rec.afterLiterals.some(lit => text.includes(lit));
      assert(!hitExact && !hitTuple && !hitLit, `${FAIL}: ${lineOwner !== null ? "wrong owner" : "detached"} ${rec.key}`);
    }
  }
}

function peelOwnerBlock(lines, block, ownerRecords, replacements) {
  const byShortKey = new Map(ownerRecords.map(rec => [rec.shortKey, rec]));
  const afterHits = new Map(ownerRecords.map(rec => [rec.key, []]));
  const beforeHits = new Map(ownerRecords.map(rec => [rec.key, []]));
  const changedHits = [];
  let hasNewSignal = false;
  for (let idx = block.openIdx + 1; idx < block.closeIdx; idx += 1) {
    const text = lines[idx].text;
    const exactAfter = ownerRecords.find(rec => text === rec.after);
    if (exactAfter) { afterHits.get(exactAfter.key).push(idx); hasNewSignal = true; continue; }
    const exactBefore = ownerRecords.find(rec => text === rec.before);
    if (exactBefore) { beforeHits.get(exactBefore.key).push(idx); continue; }
    const raw = parseRawTuple(text, false);
    const tupleRec = raw && typeof raw.tuple[0] === "string" ? byShortKey.get(raw.tuple[0]) : null;
    const parsedWitness = raw && ownerRecords.find(rec => LOCALES.filter(loc => raw.tuple.slice(1).includes(rec.afterValues[loc])).length >= 2);
    const tupleAfterHit = Boolean(parsedWitness || (tupleRec && raw.tuple.slice(1).some(v => LOCALES.some(l => v === tupleRec.afterValues[l]))));
    const valRec = tupleRec || parsedWitness || ownerRecords.find(rec => text.includes(rec.shortKeyLiteral))
      || ownerRecords.find(rec => rec.afterLiterals.filter(lit => text.includes(lit)).length >= 2);
    if (valRec) {
      changedHits.push(valRec.key);
      if (tupleAfterHit || valRec.afterLiterals.some(lit => text.includes(lit))) hasNewSignal = true;
    }
  }
  if (!hasNewSignal) return;
  assert((block.openEol === "\n" || block.openEol === "\r\n") && !lines[block.openIdx].text.includes("\r"), `${FAIL}: wrong eol on ${block.owner}`);
  assert.equal(changedHits.length, 0, `${FAIL}: changed row in ${block.owner}: ${changedHits[0]}`);
  for (const rec of ownerRecords) {
    assert.equal(beforeHits.get(rec.key).length, 0, `${FAIL}: partial mix in ${block.owner}: ${rec.key}`);
    const hits = afterHits.get(rec.key);
    assert(hits.length === 1, `${FAIL}: ${hits.length ? "duplicate" : "missing"} row in ${block.owner}: ${rec.key}`);
    assert.equal(lines[hits[0]].eol, block.openEol, `${FAIL}: wrong eol on ${rec.key}`);
    replacements.set(hits[0], rec.before);
  }
}

export function voiceMusicUiHistoricalSource(source, file) {
  assert.equal(typeof source, "string", `${FAIL}: source must be a string`);
  assert.equal(typeof file, "string", `${FAIL}: file must be a string`);
  if (file !== I18N_FILE) return source;
  const records = loadVoiceMusicUiHistoryFixture();
  if (!hasAnyNewSignal(source, records)) return source;
  const lines = splitLinesLossless(source);
  const { blocks, lineOwners } = findOwnerBlocks(lines);
  assertNoOutsideNewRows(lines, lineOwners, records);
  const replacements = new Map();
  for (const owner of OWNER_SPECS.keys()) {
    const block = blocks.get(owner);
    if (block) peelOwnerBlock(lines, block, records.filter(rec => rec.owner === owner), replacements);
  }
  if (replacements.size === 0) return source;
  return lines.map((line, idx) => (replacements.has(idx) ? replacements.get(idx) : line.text) + line.eol).join("");
}

export function voiceMusicUiHistoricalSnapshot(entries, locale) {
  assert(Array.isArray(entries) && LOCALES.includes(locale), `${FAIL}: invalid snapshot input`);
  entries = voiceStudioDictionaryHistoricalSnapshot(entries, locale);
  const records = loadVoiceMusicUiHistoryFixture();
  const peelMap = new Map();
  for (const [owner, spec] of OWNER_SPECS) {
    const ownerMap = new Map(records.filter(r => r.owner === owner).map(r => [r.key, r]));
    const found = entries.filter(row => Array.isArray(row) && ownerMap.has(row[0]));
    if (!found.length) continue;
    for (const row of found) assert.equal(row.length, 2, `${FAIL}: snapshot entry shape for ${row[0]}`);
    assert.equal(new Set(found.map(row => row[0])).size, found.length, `${FAIL}: duplicate snapshot key in ${owner}`);
    if (found.every(([key, value]) => value === ownerMap.get(key).beforeValues[locale])) continue;
    assert.equal(found.length, spec.count, `${FAIL}: incomplete snapshot keys in ${owner}`);
    for (const [key, value] of found) {
      assert.equal(value, ownerMap.get(key).afterValues[locale], `${FAIL}: unexpected snapshot value for ${key}`);
      peelMap.set(key, ownerMap.get(key).beforeValues[locale]);
    }
  }
  if (peelMap.size === 0) return entries;
  return entries.map(row => (Array.isArray(row) && peelMap.has(row[0]) ? [row[0], peelMap.get(row[0])] : row));
}
