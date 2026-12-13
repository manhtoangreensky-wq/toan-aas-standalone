// Finite historical compatibility adapter for STEP6-ISOLATED-DELTA/C04-DUPLICATE-DESTINATION-FEEDBACK. Never loaded by the app.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";

export const SCHEMA_VERSION = "c04-duplicate-destination-history.v1";
export const SPEC_ID = "STEP6-ISOLATED-DELTA/C04-DUPLICATE-DESTINATION-FEEDBACK";
export const BASE_SHA = "677f9334055c6166f9a6f056b7be103ff06bb0ee";
export const APPLICATION_PROPOSAL_SHA256 = "219417157ffc7a97ce0553a6c6d63ed1a9d88d08dfa12400d35d7471779f99c2";
export const FIXTURE_FILE = "tests/fixtures/voice-vault-duplicate-destination-history.json";
export const FIXTURE_SHA256 = "966202288aa3898dd06286aa138d4357cd28a17bfad0d91287e614516e229e3b";
export const FIXTURE_BYTES = 5474;
export const FILE = "static/portal/integration.js";
export const FAIL = "Unreviewed voice vault duplicate destination";

const FIXTURE_URL = new URL("../fixtures/voice-vault-duplicate-destination-history.json", import.meta.url);

export const FILE_PINS = Object.freeze([
  Object.freeze({
    file: FILE,
    base_source_lf_sha256: "756dca6bc2f2c0cbe9552320024c490c7d7b3d5f81a8867f5b252e1a0e0b47fd",
    candidate_source_lf_sha256: "73aafafde56d8df0ef137b85dcceda454ec4fc90188ba61c832435b4a181ec49",
    record_ids: Object.freeze([
      "C04-duplicate-helper",
      "C04-duplicate-snapshot",
      "C04-duplicate-callsite",
    ]),
  }),
]);

export const BASE_SOURCE_LF_SHA256 = FILE_PINS[0].base_source_lf_sha256;
export const CANDIDATE_SOURCE_LF_SHA256 = FILE_PINS[0].candidate_source_lf_sha256;

export const RECORD_PINS = Object.freeze([
  Object.freeze({
    id: "C04-duplicate-helper",
    file: FILE,
    before_sha256: "0e39353383a8bea2e9370b4481433ed7b5a3419ebf1010bc6d4758ce46c0f41f",
    after_sha256: "49746ea7d167bcb175641715c17486a725ace83111246c547df48c48287c892d",
  }),
  Object.freeze({
    id: "C04-duplicate-snapshot",
    file: FILE,
    before_sha256: "8b36b13b022e1b163160515c32bfae5e81c48d43d33271742305938c21f57138",
    after_sha256: "5e059c9cbd122c00ddacfb43694f121bb32c3003a91fccff0b5b8ef79da1148d",
  }),
  Object.freeze({
    id: "C04-duplicate-callsite",
    file: FILE,
    before_sha256: "92b525913a542bc330e915bf8ceb2c61776abbfc907e93dfa8323fa3fe34a3a3",
    after_sha256: "0724b3857d4e26f8455933946b608fe27bb1d382ac30f538172ccbd0c0f5c967",
  }),
]);

const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");
const toCrlf = (text) => text.replace(/\n/g, "\r\n");

const OWNED_SIGNALS = Object.freeze([
  "showDuplicatedVoiceVault",
  "duplicateSessionEpoch",
  'action === "voice-vault-duplicate" ? voiceStudioSessionEpoch : null',
  "const isCurrent = (expectedPath, portal) => sessionEpoch === voiceStudioSessionEpoch",
  'const expectedSource = typeof sourceRoute === "string" ? sourceRoute.split("?")[0] : "";',
  'voiceStudioActionFeedbackText("voice-vault-duplicate", message ||',
]);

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

function assertNoOwnedSignals(text, file, reason) {
  for (const signal of OWNED_SIGNALS) {
    if (text.includes(signal)) throw new Error(`${FAIL}: ${reason} in ${file}`);
  }
}

export function parsePinnedVoiceVaultDuplicateDestinationFixture(raw) {
  if (typeof raw !== "string") throw new TypeError(`${FAIL}: fixture must be a string`);
  if (raw.includes("\r")) throw new Error(`${FAIL}: fixture must use LF`);
  if (Buffer.byteLength(raw, "utf8") !== FIXTURE_BYTES) throw new Error(`${FAIL}: fixture byte length mismatch`);
  if (sha256(raw) !== FIXTURE_SHA256) throw new Error(`${FAIL}: fixture sha256 mismatch`);
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`${FAIL}: invalid fixture JSON`);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${FAIL}: fixture root must be an object`);
  }
  if (
    parsed.schema_version !== SCHEMA_VERSION ||
    parsed.spec_id !== SPEC_ID ||
    parsed.base_sha !== BASE_SHA ||
    parsed.application_proposal_sha256 !== APPLICATION_PROPOSAL_SHA256
  ) {
    throw new Error(`${FAIL}: fixture metadata mismatch`);
  }
  if (!Array.isArray(parsed.files) || parsed.files.length !== FILE_PINS.length) {
    throw new Error(`${FAIL}: fixture files length mismatch`);
  }
  for (let i = 0; i < FILE_PINS.length; i += 1) {
    const actual = parsed.files[i];
    const expected = FILE_PINS[i];
    if (
      !actual || typeof actual !== "object" || Array.isArray(actual) ||
      actual.file !== expected.file ||
      actual.base_source_lf_sha256 !== expected.base_source_lf_sha256 ||
      actual.candidate_source_lf_sha256 !== expected.candidate_source_lf_sha256 ||
      !Array.isArray(actual.record_ids) ||
      actual.record_ids.length !== expected.record_ids.length ||
      actual.record_ids.some((id, j) => id !== expected.record_ids[j])
    ) {
      throw new Error(`${FAIL}: fixture file pin mismatch`);
    }
  }
  if (!Array.isArray(parsed.records) || parsed.records.length !== RECORD_PINS.length) {
    throw new Error(`${FAIL}: fixture records length mismatch`);
  }
  const frozenRecords = [];
  for (let i = 0; i < RECORD_PINS.length; i += 1) {
    const actual = parsed.records[i];
    const expected = RECORD_PINS[i];
    if (
      !actual || typeof actual !== "object" || Array.isArray(actual) ||
      actual.id !== expected.id || actual.file !== expected.file ||
      typeof actual.before !== "string" || typeof actual.after !== "string" ||
      actual.before.includes("\r") || actual.after.includes("\r") ||
      actual.before_sha256 !== expected.before_sha256 ||
      actual.after_sha256 !== expected.after_sha256 ||
      sha256(actual.before) !== expected.before_sha256 ||
      sha256(actual.after) !== expected.after_sha256
    ) {
      throw new Error(`${FAIL}: fixture record pin mismatch`);
    }
    frozenRecords.push(Object.freeze({
      id: actual.id,
      file: actual.file,
      before: actual.before,
      after: actual.after,
      before_sha256: actual.before_sha256,
      after_sha256: actual.after_sha256,
    }));
  }
  return Object.freeze(frozenRecords);
}

export const RECORDS = parsePinnedVoiceVaultDuplicateDestinationFixture(fs.readFileSync(FIXTURE_URL, "utf8"));

for (const rec of RECORDS) {
  assert.equal(rec.before.includes("\r"), false, `${FAIL}: ${rec.id} before must use LF`);
  assert.equal(rec.after.includes("\r"), false, `${FAIL}: ${rec.id} after must use LF`);
  assert.equal(sha256(rec.before), rec.before_sha256, `${FAIL}: ${rec.id} before sha256 mismatch`);
  assert.equal(sha256(rec.after), rec.after_sha256, `${FAIL}: ${rec.id} after sha256 mismatch`);
}

export function applyVoiceVaultDuplicateDestinationHistorical(source, file) {
  if (typeof source !== "string") throw new TypeError(`${FAIL}: source must be a string`);
  if (typeof file !== "string") throw new TypeError(`${FAIL}: file must be a string`);
  if (file !== FILE || source.length === 0) return source;

  const hits = [];
  for (const rec of RECORDS) {
    const afterCrlf = toCrlf(rec.after);
    const lfHits = findOccurrences(source, rec.after);
    const crlfHits = afterCrlf === rec.after ? [] : findOccurrences(source, afterCrlf);
    const total = lfHits.length + crlfHits.length;
    if (total > 1) throw new Error(`${FAIL}: duplicate postimage for ${rec.id} in ${file}`);
    if (total === 1) {
      const isCrlf = crlfHits.length === 1;
      const afterStr = isCrlf ? afterCrlf : rec.after;
      const beforeStr = isCrlf ? toCrlf(rec.before) : rec.before;
      const start = isCrlf ? crlfHits[0] : lfHits[0];
      hits.push({ start, end: start + afterStr.length, before: beforeStr, isCrlf });
    }
  }

  if (hits.length === 0) {
    assertNoOwnedSignals(source, file, "unreviewed C04 delta");
    return source;
  }
  if (hits.length !== RECORDS.length) throw new Error(`${FAIL}: partial postimage in ${file}`);
  for (let i = 1; i < hits.length; i += 1) {
    if (hits[i].isCrlf !== hits[0].isCrlf) throw new Error(`${FAIL}: mixed EOL across owned records in ${file}`);
    if (hits[i - 1].end > hits[i].start) throw new Error(`${FAIL}: reordered or overlapping owned records in ${file}`);
  }

  let reverted = "";
  let cursor = 0;
  for (const hit of hits) {
    reverted += source.slice(cursor, hit.start) + hit.before;
    cursor = hit.end;
  }
  reverted += source.slice(cursor);
  assertNoOwnedSignals(reverted, file, "stray C04 delta");
  return reverted;
}
