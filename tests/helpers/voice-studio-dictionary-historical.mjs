// Finite historical compatibility adapter for VOICE-STUDIO-DICTIONARY-HISTORY-06D2A. Never loaded by the app.
import assert from "node:assert/strict";
import { I18N_RECORDS } from "./voice-studio-detail-clarity-historical.mjs";
import { RECORDS as CUE_RECORDS } from "./voice-studio-cue-copy-historical.mjs";
import { voiceStudioFormCopyHistoricalSnapshot } from "./voice-studio-form-copy-historical.mjs";

const FAIL = "VOICE-STUDIO-DICTIONARY-HISTORY-06D2A";
const PREFIX = "customerVoiceStudio.";
const LOCALES = Object.freeze(["vi", "en", "zh"]);

function parseDetailTuple(rawLine, expectedKey) {
  assert.equal(typeof rawLine, "string", `${FAIL}: detail tuple line must be a string`);
  const tuple = JSON.parse(rawLine.trim().replace(/^,/, ""));
  assert(
    Array.isArray(tuple) && tuple.length === 4 && tuple[0] === expectedKey && tuple.every(v => typeof v === "string"),
    `${FAIL}: invalid detail tuple for ${expectedKey}`
  );
  return Object.freeze({ vi: tuple[1], en: tuple[2], zh: tuple[3] });
}

const DETAIL_MAP = new Map(
  I18N_RECORDS.map(record => [
    `${PREFIX}${record.key}`,
    Object.freeze({
      old: parseDetailTuple(record.old, record.key),
      new: parseDetailTuple(record.new, record.key),
    }),
  ])
);
assert.equal(DETAIL_MAP.size, 4, `${FAIL}: expected 4 detail clarity records`);

const CUE_MAP = new Map(
  CUE_RECORDS.map(record => {
    assert(
      typeof record?.key === "string" && LOCALES.every(loc => typeof record[loc] === "string"),
      `${FAIL}: invalid cue record for ${record?.key}`
    );
    return [`${PREFIX}${record.key}`, Object.freeze({ vi: record.vi, en: record.en, zh: record.zh })];
  })
);
assert.equal(CUE_MAP.size, 3, `${FAIL}: expected 3 cue copy records`);

function collectGroupEntries(entries, keyMap, groupName) {
  const found = entries.filter(row => keyMap.has(row[0]));
  for (const row of found) {
    assert.equal(row.length, 2, `${FAIL}: ${groupName} entry shape for ${row[0]}`);
  }
  assert.equal(new Set(found.map(row => row[0])).size, found.length, `${FAIL}: duplicate ${groupName} key`);
  return found;
}

/**
 * Reverts the four changed Voice Studio detail rows and strips the three added cue keys when present.
 */
export function voiceStudioDictionaryHistoricalSnapshot(entries, locale) {
  assert(Array.isArray(entries) && LOCALES.includes(locale), `${FAIL}: invalid snapshot input`);
  entries = voiceStudioFormCopyHistoricalSnapshot(entries, locale);
  for (const row of entries) {
    assert(Array.isArray(row), `${FAIL}: malformed dictionary entry`);
  }
  const detailFound = collectGroupEntries(entries, DETAIL_MAP, "detail");
  const replaceMap = new Map();
  if (detailFound.length > 0) {
    for (const [key, value] of detailFound) {
      const pair = DETAIL_MAP.get(key);
      assert(
        value === pair.old[locale] || value === pair.new[locale],
        `${FAIL}: unexpected detail value for ${key}`
      );
    }
    const allOld = detailFound.every(([key, value]) => value === DETAIL_MAP.get(key).old[locale]);
    if (!allOld) {
      assert.equal(detailFound.length, DETAIL_MAP.size, `${FAIL}: incomplete detail keys`);
      for (const [key, value] of detailFound) {
        const pair = DETAIL_MAP.get(key);
        assert.equal(value, pair.new[locale], `${FAIL}: mixed detail old/new value for ${key}`);
        replaceMap.set(key, pair.old[locale]);
      }
    }
  }
  const cueFound = collectGroupEntries(entries, CUE_MAP, "cue");
  const removeKeys = new Set();
  if (cueFound.length > 0) {
    assert.equal(cueFound.length, CUE_MAP.size, `${FAIL}: incomplete cue keys`);
    for (const [key, value] of cueFound) {
      assert.equal(value, CUE_MAP.get(key)[locale], `${FAIL}: unexpected cue value for ${key}`);
      removeKeys.add(key);
    }
  }
  if (replaceMap.size === 0 && removeKeys.size === 0) return entries;
  const next = [];
  for (const row of entries) {
    if (removeKeys.has(row[0])) continue;
    next.push(replaceMap.has(row[0]) ? [row[0], replaceMap.get(row[0])] : row);
  }
  return next;
}
