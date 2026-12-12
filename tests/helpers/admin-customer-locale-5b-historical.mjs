// Finite historical compatibility adapter for ADMIN-CUSTOMER-LOCALE-5B. Never loaded by the app.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { offlinePwaContinuity5cHistoricalSource } from "./offline-pwa-continuity-5c-historical.mjs";
import { publicLegalPrivacyClarity6bHistoricalSource } from "./public-legal-privacy-clarity-6b-historical.mjs";
import { publicLegalPrivacyLocale6aHistoricalSource } from "./public-legal-privacy-locale-6a-historical.mjs";
import { voiceStudioLogoutFenceHistoricalSource } from "./voice-studio-logout-fence-historical.mjs";

const FAIL = "Unreviewed Admin customer locale 5b";
export const ADMIN_CUSTOMER_DIRECTORY_FILE = "static/portal/admin-customer-directory.js";
export const PORTAL_FILE = "static/portal/portal.js";
export const INTEGRATION_FILE = "static/portal/integration.js";
const TARGET_FILES = [ADMIN_CUSTOMER_DIRECTORY_FILE, PORTAL_FILE, INTEGRATION_FILE];
const FIXTURE_LF_SHA256 = "1822ef6188106c35ca6059f1532846ee35e39f00309f7311b224d67c4b1d6e40";
const BASE_SHA = "bf23f517bf8010f868a49b5581174c6be7c9ec68";
const SIGNALS_BY_FILE = new Map([
  [ADMIN_CUSTOMER_DIRECTORY_FILE, "  function text(vi, en, zh) {"],
  [PORTAL_FILE, "  function adminCustomerDirectoryText(vi, en, zh) {"],
  [INTEGRATION_FILE, "  function adminCustomerDirectoryFeedback(vi, en, zh) {"],
]);

const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");

const fixtureUrl = new URL("../fixtures/admin-customer-locale-5b-history.json", import.meta.url);
const fixtureRaw = fs.readFileSync(fixtureUrl, "utf8").replace(/\r\n/g, "\n");
assert.equal(sha256(fixtureRaw), FIXTURE_LF_SHA256, `${FAIL}: fixture checksum mismatch`);
const FIXTURE = JSON.parse(fixtureRaw);
assert.equal(FIXTURE.spec_id, "ADMIN-CUSTOMER-LOCALE-5B", `${FAIL}: invalid spec_id`);
assert.equal(FIXTURE.base_sha, BASE_SHA, `${FAIL}: invalid base_sha`);
assert.ok(Array.isArray(FIXTURE.records), `${FAIL}: invalid records`);
assert.equal(FIXTURE.records.length, 25, `${FAIL}: unexpected record count`);

const RECORDS_BY_FILE = new Map(TARGET_FILES.map((file) => [file, []]));
const SEEN_IDS = new Set();
for (const rec of FIXTURE.records) {
  assert.ok(typeof rec?.id === "string" && rec.id.length > 0, `${FAIL}: invalid record id`);
  assert.ok(!SEEN_IDS.has(rec.id), `${FAIL}: duplicate record id ${rec.id}`);
  SEEN_IDS.add(rec.id);
  assert.ok(RECORDS_BY_FILE.has(rec.file), `${FAIL}: unexpected file ${rec.file}`);
  assert.equal(typeof rec.before, "string", `${FAIL}: invalid before ${rec.id}`);
  assert.ok(typeof rec.after === "string" && rec.after.length > 0, `${FAIL}: invalid after ${rec.id}`);
  assert.notEqual(rec.before, rec.after, `${FAIL}: no-op record ${rec.id}`);
  assert.equal(sha256(rec.before), rec.before_sha256, `${FAIL}: before sha256 mismatch ${rec.id}`);
  assert.equal(sha256(rec.after), rec.after_sha256, `${FAIL}: after sha256 mismatch ${rec.id}`);
  RECORDS_BY_FILE.get(rec.file).push({
    id: rec.id,
    beforeLF: rec.before,
    beforeCRLF: rec.before.replace(/\n/g, "\r\n"),
    afterLF: rec.after,
    afterCRLF: rec.after.replace(/\n/g, "\r\n"),
  });
}
for (const [file, recs] of RECORDS_BY_FILE) {
  assert.ok(recs.length > 0, `${FAIL}: missing records for ${file}`);
}

function findOccurrences(text, sub) {
  const hits = [];
  let pos = 0;
  while (true) {
    const idx = text.indexOf(sub, pos);
    if (idx === -1) break;
    hits.push(idx);
    pos = idx + 1;
  }
  return hits;
}

function isPureCrlf(text) {
  let pos = 0;
  let sawCrlf = false;
  while (true) {
    const idx = text.indexOf("\n", pos);
    if (idx === -1) return sawCrlf;
    if (idx === 0 || text[idx - 1] !== "\r") return false;
    sawCrlf = true;
    pos = idx + 1;
  }
}

function hasActiveSignal(source, file) {
  const signal = SIGNALS_BY_FILE.get(file);
  if (signal && source.includes(signal)) return true;
  const recs = RECORDS_BY_FILE.get(file) || [];
  return recs.some((rec) => source.includes(rec.afterLF) || source.includes(rec.afterCRLF));
}

export function adminCustomerLocale5bHistoricalSource(source, file) {
  if (typeof source !== "string") throw new TypeError(`${FAIL}: source must be a string`);
  if (typeof file !== "string") throw new TypeError(`${FAIL}: file must be a string`);
  source = voiceStudioLogoutFenceHistoricalSource(source, file);
  source = publicLegalPrivacyClarity6bHistoricalSource(source, file);
  source = publicLegalPrivacyLocale6aHistoricalSource(source, file);
  source = offlinePwaContinuity5cHistoricalSource(source, file);
  if (!RECORDS_BY_FILE.has(file) || source.length === 0) return source;
  if (!hasActiveSignal(source, file)) return source;

  const recs = RECORDS_BY_FILE.get(file);
  const located = [];
  let fileCrlfMode = null;
  for (const rec of recs) {
    const rawLfHits = findOccurrences(source, rec.afterLF);
    const crlfHits = rec.afterCRLF === rec.afterLF ? [] : findOccurrences(source, rec.afterCRLF);
    const crlfSet = new Set(crlfHits);
    const lfHits = rec.afterLF.startsWith("\n") && crlfHits.length > 0
      ? rawLfHits.filter((idx) => idx === 0 || !crlfSet.has(idx - 1))
      : rawLfHits;
    if (lfHits.length + crlfHits.length !== 1) {
      throw new Error(`${FAIL}: missing, altered, or duplicate postimage ${rec.id}`);
    }
    const useCrlf = crlfHits.length === 1;
    const singleLineAfter = rec.afterCRLF === rec.afterLF;
    if (!singleLineAfter) {
      if (fileCrlfMode === null) fileCrlfMode = useCrlf;
      else if (fileCrlfMode !== useCrlf) throw new Error(`${FAIL}: inconsistent record EOL ${rec.id}`);
    }
    const start = useCrlf ? crlfHits[0] : lfHits[0];
    const len = useCrlf ? rec.afterCRLF.length : rec.afterLF.length;
    located.push({ id: rec.id, start, end: start + len, rec, useCrlf, singleLineAfter });
  }

  located.sort((a, b) => a.start - b.start || a.end - b.end);
  const fallbackCrlf = fileCrlfMode === null ? isPureCrlf(source) : fileCrlfMode;
  let out = "";
  let cursor = 0;
  let prevEnd = -1;
  for (const step of located) {
    if (step.start < prevEnd) {
      throw new Error(`${FAIL}: overlapping postimage ${step.id}`);
    }
    const useCrlf = step.singleLineAfter ? fallbackCrlf : step.useCrlf;
    const replacement = useCrlf ? step.rec.beforeCRLF : step.rec.beforeLF;
    out += source.slice(cursor, step.start) + replacement;
    cursor = step.end;
    prevEnd = step.end;
  }
  out += source.slice(cursor);

  const signal = SIGNALS_BY_FILE.get(file);
  if (signal && out.includes(signal)) {
    throw new Error(`${FAIL}: residual owned signal (${signal})`);
  }
  for (const rec of recs) {
    if (out.includes(rec.afterLF) || out.includes(rec.afterCRLF)) {
      throw new Error(`${FAIL}: residual owned postimage ${rec.id}`);
    }
  }
  return out;
}
