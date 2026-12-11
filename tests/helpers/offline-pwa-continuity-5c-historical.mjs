// Finite historical compatibility adapter for OFFLINE-PWA-CONTINUITY-5C. Never loaded by the app.
import { createHash } from "node:crypto";
import fs from "node:fs";

const FAIL = "Unreviewed Offline PWA continuity 5c";
const SPEC_ID = "OFFLINE-PWA-CONTINUITY-5C";
const BASE_SHA = "ad6bccf3a5982854bf8a546fb71885428c959a55";
const FIXTURE_LF_SHA256 = "08ffc8f0fdd03ad17c89abde355192ab85be0406906ebcd4f786170d20119c16";
const FIXTURE_URL = new URL("../fixtures/offline-pwa-continuity-5c-history.json", import.meta.url);

export const OFFLINE_JS_FILE = "static/portal/offline.js";
export const OFFLINE_HTML_FILE = "static/portal/offline.html";

const EXPECTED_FILES = new Map([
  [OFFLINE_JS_FILE, {
    beforeLfSha256: "94c197bfb52199d41ab35dbdcf43995aa6839c4f90a28c071ddecaf2f57159d6",
    afterLfSha256: "07907d0b54f4f2c3eb4af98a9beeaefdca60e666bf22d57bf224ea01b17c0bd2",
  }],
  [OFFLINE_HTML_FILE, {
    beforeLfSha256: "cc8a54608aee86826d9cfec05cde52959877a6ba1b806631ea297ef1bc5c066c",
    afterLfSha256: "0ae3e0038565c4ceafd53e8260ec876f50a80b3b0543407f89d100a0753a9a35",
  }],
]);

const EXPECTED_RECORDS = new Map([
  [OFFLINE_JS_FILE, {
    id: "offline-locale-retry",
    beforeSha256: "26c1010611668933c22d65af6f12974245bfd3427d4e0a0c4c66f9b8b19653f4",
    afterSha256: "f01a4cf2e67da4e04b596ba0bec7bfa8b2115a1ab68b88b28f77ddbba0fb37a1",
  }],
  [OFFLINE_HTML_FILE, {
    id: "offline-selected-contrast",
    beforeSha256: "96b27d556f75424ef886cf15c02565969e0b727d2f8e17b6f08b698e7811d4e3",
    afterSha256: "17473881b5f7e23d6393f0d9dc7abdc97be82595b1e620b69072161faf06ffde",
  }],
]);

const JS_ACTIVE_PATTERNS = [
  /\bfunction\s+getSafeContext\b/,
  /\bconst\s+publicPaths\b/,
  /\bfunction\s+buildRetryHref\b/,
  /\bfunction\s+setRetryHref\b/,
];

const JS_OLD_OWNED_PATTERNS = [
  /\bconst\s+locale\s*=\s*Object\.prototype\.hasOwnProperty\.call\(copy,\s*value\)\s*\?\s*value\s*:\s*"vi"\s*;/,
  /\bsetLocale\(Object\.prototype\.hasOwnProperty\.call\(copy,\s*browserLocale\)\s*\?\s*browserLocale\s*:\s*"vi"\)\s*;/,
];

const HTML_ACTIVE_SIGNAL_RE =
  /\.offline-language-switcher\s+button\[aria-pressed=["']true["']\]\s*\{(?:[^}]*[;\s])?background(?:-color)?\s*:\s*#0f766e(?![0-9a-fA-F])/i;

const HTML_OLD_OWNED_RE =
  /\.offline-language-switcher\s+button\[aria-pressed=["']true["']\]\s*\{(?:[^}]*[;\s])?background(?:-color)?\s*:\s*#0d9488(?![0-9a-fA-F])/i;

function sha256Hex(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function failMalformed(message) {
  throw new Error(`${FAIL}: ${message}`);
}

function loadVerifiedRecords() {
  let normalizedRaw;
  try {
    normalizedRaw = fs.readFileSync(FIXTURE_URL, "utf8").replace(/\r\n/g, "\n");
  } catch (error) {
    failMalformed(`unable to read fixture (${error && error.message ? error.message : String(error)})`);
  }
  if (sha256Hex(normalizedRaw) !== FIXTURE_LF_SHA256) {
    failMalformed("fixture LF sha256 mismatch");
  }
  let fixture;
  try {
    fixture = JSON.parse(normalizedRaw);
  } catch {
    failMalformed("fixture JSON is malformed");
  }
  if (!fixture || typeof fixture !== "object") failMalformed("fixture root must be an object");
  if (fixture.spec_id !== SPEC_ID) failMalformed("unexpected fixture spec_id");
  if (fixture.base_sha !== BASE_SHA) failMalformed("unexpected fixture base_sha");
  if (!Array.isArray(fixture.files) || fixture.files.length !== EXPECTED_FILES.size) {
    failMalformed("fixture must declare exactly 2 files");
  }
  if (!Array.isArray(fixture.records) || fixture.records.length !== EXPECTED_RECORDS.size) {
    failMalformed("fixture must declare exactly 2 records");
  }

  const seenFiles = new Set();
  for (const entry of fixture.files) {
    if (!entry || typeof entry !== "object" || typeof entry.file !== "string") {
      failMalformed("invalid fixture file entry");
    }
    const expected = EXPECTED_FILES.get(entry.file);
    if (!expected || seenFiles.has(entry.file)) {
      failMalformed(`unexpected or duplicate fixture file entry: ${entry.file}`);
    }
    if (entry.before_lf_sha256 !== expected.beforeLfSha256 || entry.after_lf_sha256 !== expected.afterLfSha256) {
      failMalformed(`fixture file hash mismatch for ${entry.file}`);
    }
    seenFiles.add(entry.file);
  }
  if (seenFiles.size !== EXPECTED_FILES.size) failMalformed("missing expected fixture file entries");

  const recordsByFile = new Map();
  for (const rec of fixture.records) {
    if (!rec || typeof rec !== "object" || typeof rec.file !== "string") {
      failMalformed("invalid fixture record entry");
    }
    const expected = EXPECTED_RECORDS.get(rec.file);
    if (!expected || recordsByFile.has(rec.file)) {
      failMalformed(`unexpected or duplicate fixture record for ${rec.file}`);
    }
    if (rec.id !== expected.id) failMalformed(`unexpected record id for ${rec.file}`);
    if (typeof rec.before !== "string" || rec.before.length === 0) {
      failMalformed(`missing before text for ${rec.id}`);
    }
    if (typeof rec.after !== "string" || rec.after.length === 0 || rec.after === rec.before) {
      failMalformed(`invalid after text for ${rec.id}`);
    }
    if (rec.before_sha256 !== expected.beforeSha256 || sha256Hex(rec.before) !== expected.beforeSha256) {
      failMalformed(`record before_sha256 mismatch for ${rec.id}`);
    }
    if (rec.after_sha256 !== expected.afterSha256 || sha256Hex(rec.after) !== expected.afterSha256) {
      failMalformed(`record after_sha256 mismatch for ${rec.id}`);
    }
    recordsByFile.set(rec.file, { id: rec.id, file: rec.file, before: rec.before, after: rec.after });
  }
  if (recordsByFile.size !== EXPECTED_RECORDS.size) failMalformed("missing expected fixture records");
  return recordsByFile;
}

const RECORDS_BY_FILE = loadVerifiedRecords();

function hasActiveSignal(source, file) {
  if (file === OFFLINE_JS_FILE) {
    return JS_ACTIVE_PATTERNS.some((pattern) => pattern.test(source));
  }
  if (file === OFFLINE_HTML_FILE) {
    return HTML_ACTIVE_SIGNAL_RE.test(source);
  }
  return false;
}

function hasOldOwnedSnippet(source, file, expectedBefore) {
  if (source.includes(expectedBefore)) return true;
  if (file === OFFLINE_JS_FILE) {
    return JS_OLD_OWNED_PATTERNS.some((pattern) => pattern.test(source));
  }
  if (file === OFFLINE_HTML_FILE) {
    return HTML_OLD_OWNED_RE.test(source);
  }
  return false;
}

function detectCrlfMode(source, file) {
  const hasCrlf = source.includes("\r\n");
  const hasBareLf = /(^|[^\r])\n/.test(source);
  const hasBareCr = /\r(?!\n)/.test(source);
  if ((hasCrlf && hasBareLf) || hasBareCr) {
    failMalformed(`mixed EOL in ${file}`);
  }
  return hasCrlf;
}

function findSingleOccurrence(source, target, recordId, file) {
  const firstIndex = source.indexOf(target);
  if (firstIndex === -1) {
    failMalformed(`missing or altered postimage for ${recordId} in ${file}`);
  }
  if (source.indexOf(target, firstIndex + 1) !== -1) {
    failMalformed(`duplicate postimage for ${recordId} in ${file}`);
  }
  return firstIndex;
}

/**
 * Finite test-only inverse for OFFLINE-PWA-CONTINUITY-5C.
 * Returns foreign, empty, no-signal, and already-old sources identically.
 */
export function offlinePwaContinuity5cHistoricalSource(source, file) {
  if (typeof source !== "string") throw new TypeError(`${FAIL}: source must be a string`);
  if (typeof file !== "string") throw new TypeError(`${FAIL}: file must be a string`);
  if (!RECORDS_BY_FILE.has(file) || source.length === 0) return source;
  if (!hasActiveSignal(source, file)) return source;

  const crlfMode = detectCrlfMode(source, file);
  const rec = RECORDS_BY_FILE.get(file);
  const expectedAfter = crlfMode ? rec.after.replace(/\n/g, "\r\n") : rec.after;
  const expectedBefore = crlfMode ? rec.before.replace(/\n/g, "\r\n") : rec.before;

  const matchIndex = findSingleOccurrence(source, expectedAfter, rec.id, file);
  if (hasOldOwnedSnippet(source, file, expectedBefore)) {
    failMalformed(`mixed old and new owned state for ${rec.id} in ${file}`);
  }

  const restored = source.slice(0, matchIndex) + expectedBefore + source.slice(matchIndex + expectedAfter.length);
  if (restored.includes(expectedAfter) || hasActiveSignal(restored, file)) {
    failMalformed(`residual postimage for ${rec.id} in ${file}`);
  }
  return restored;
}
