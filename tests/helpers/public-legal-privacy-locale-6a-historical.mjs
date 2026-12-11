// Finite historical compatibility adapter for PUBLIC-LEGAL-PRIVACY-LOCALE-6A. Never loaded by the app.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";

const FAIL = "Unreviewed public legal/privacy locale history";
const TARGET_FILE = "app.py";
const FIXTURE_LF_SHA256 = "fa4490eb5a51c58856870415b204f876d3db897c0fb36875434835a8bb944b0d";
const EXPECTED_SPEC_ID = "PUBLIC-LEGAL-PRIVACY-LOCALE-6A";
const EXPECTED_BASE_SHA = "318c29a9115217ad5db4c8ff7db5ef3cb6940a39";
const EXPECTED_BEFORE_FILE_LF_SHA256 = "76bbab99028ff420a17283a17be19571a4e7953854c4334feb06ea9a36e4970f";
const EXPECTED_AFTER_FILE_LF_SHA256 = "72585b4428cf5be27f949f4c84a174a18fb6073dab2c3c404c67126a6d57ae7b";
const EXPECTED_RECORDS = [
  {
    id: "public-page-locale-docstring",
    before_sha256: "44c7299706292d879a0ecb0e7e9454b07c710541f51187599c96297bcd72ba8e",
    after_sha256: "04e25a8cad7fdca7eaa314a7a8bae86ef390056493c03d30b3b99034ee55a29f",
  },
  {
    id: "public-legal-privacy-locale-handoff",
    before_sha256: "d66d117ce44509b686260f87353ad4f4b5a17bb90bdcea95dd561e535c9ee598",
    after_sha256: "87aca58183ed2e776907f66d5fef4fff10d92216a51ca11c3757ebba215a4c66",
  },
];

const NEW_DOC_SIGNAL_RE = /This[ \t]+controls[ \t]+presentation[ \t]+for[ \t]+reviewed[ \t]+public[ \t]+pages\b/;
const NEW_ELIF_SIGNAL_RE =
  /^[ \t]*elif[ \t]+normalized[ \t]+in[ \t]*[{(\[][ \t]*(?:["']\/legal["'][ \t]*,[ \t]*["']\/privacy["']|["']\/privacy["'][ \t]*,[ \t]*["']\/legal["'])[ \t]*[})\]][ \t]*:/m;
const OWNED_ANCHOR_RE =
  /^[ \t]*elif[ \t]+normalized[ \t]+==[ \t]+["']\/password-recovery["'][ \t]*:[ \t]*\r?\n[ \t]*portal_interface_locale[ \t]*=[ \t]*_public_access_interface_locale\(request\)[ \t]*\r?\n/gm;

const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");

function loadPinnedRecords() {
  const fixtureRaw = fs
    .readFileSync(new URL("../fixtures/public-legal-privacy-locale-6a-history.json", import.meta.url), "utf8")
    .replace(/\r\n/g, "\n");
  assert.equal(sha256(fixtureRaw), FIXTURE_LF_SHA256, `${FAIL}: fixture checksum mismatch`);
  const fixture = JSON.parse(fixtureRaw);
  assert.equal(fixture.spec_id, EXPECTED_SPEC_ID, `${FAIL}: invalid spec_id`);
  assert.equal(fixture.base_sha, EXPECTED_BASE_SHA, `${FAIL}: invalid base_sha`);
  assert.ok(fixture.files && typeof fixture.files === "object" && !Array.isArray(fixture.files), `${FAIL}: invalid files map`);
  assert.deepEqual(Object.keys(fixture.files), [TARGET_FILE], `${FAIL}: unexpected file keys`);
  assert.equal(
    fixture.files[TARGET_FILE].before_lf_sha256,
    EXPECTED_BEFORE_FILE_LF_SHA256,
    `${FAIL}: before file sha256 mismatch`,
  );
  assert.equal(
    fixture.files[TARGET_FILE].after_lf_sha256,
    EXPECTED_AFTER_FILE_LF_SHA256,
    `${FAIL}: after file sha256 mismatch`,
  );
  assert.ok(Array.isArray(fixture.records), `${FAIL}: records must be an array`);
  assert.equal(fixture.records.length, EXPECTED_RECORDS.length, `${FAIL}: unexpected record count`);

  return fixture.records.map((rec, index) => {
    const expected = EXPECTED_RECORDS[index];
    assert.equal(rec.id, expected.id, `${FAIL}: unexpected record id ${rec.id}`);
    assert.equal(rec.file, TARGET_FILE, `${FAIL}: unexpected file ${rec.file}`);
    assert.equal(typeof rec.before, "string", `${FAIL}: invalid before text ${rec.id}`);
    assert.equal(typeof rec.after, "string", `${FAIL}: invalid after text ${rec.id}`);
    assert.equal(rec.before_sha256, expected.before_sha256, `${FAIL}: pinned before sha256 mismatch ${rec.id}`);
    assert.equal(rec.after_sha256, expected.after_sha256, `${FAIL}: pinned after sha256 mismatch ${rec.id}`);
    assert.equal(sha256(rec.before), rec.before_sha256, `${FAIL}: before sha256 mismatch ${rec.id}`);
    assert.equal(sha256(rec.after), rec.after_sha256, `${FAIL}: after sha256 mismatch ${rec.id}`);
    return {
      id: rec.id,
      beforeLF: rec.before,
      beforeCRLF: rec.before.replace(/\n/g, "\r\n"),
      afterLF: rec.after,
      afterCRLF: rec.after.replace(/\n/g, "\r\n"),
    };
  });
}

const RECORDS = loadPinnedRecords();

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

function hasOwnedBranchModification(source) {
  OWNED_ANCHOR_RE.lastIndex = 0;
  let match;
  while ((match = OWNED_ANCHOR_RE.exec(source)) !== null) {
    const start = match.index + match[0].length;
    const tail = source.slice(start, start + 600);
    const returnIdx = tail.search(/^[ \t]*return[ \t]+_attach_live_translate_studio\(/m);
    if (returnIdx <= 0) continue;
    const between = tail.slice(0, returnIdx);
    if (/\r?\ndef[ \t]+/.test(between)) continue;
    if (between.includes("/legal") || between.includes("/privacy")) return true;
  }
  return false;
}

function hasActiveSignal(source) {
  if (RECORDS.some((rec) => source.includes(rec.afterLF) || source.includes(rec.afterCRLF))) return true;
  if (NEW_DOC_SIGNAL_RE.test(source) || NEW_ELIF_SIGNAL_RE.test(source)) return true;
  return hasOwnedBranchModification(source);
}

function isKnownBefore(source) {
  if (!source.includes("\r")) return sha256(source) === EXPECTED_BEFORE_FILE_LF_SHA256;
  if (/(?:^|[^\r])\n/.test(source) || /\r(?!\n)/.test(source)) return false;
  return sha256(source.replace(/\r\n/g, "\n")) === EXPECTED_BEFORE_FILE_LF_SHA256;
}

/**
 * Finite historical inverse for PUBLIC-LEGAL-PRIVACY-LOCALE-6A.
 * Reverts only the two reviewed app.py deltas back to BASE; never loaded by the app.
 */
export function publicLegalPrivacyLocale6aHistoricalSource(source, file) {
  if (typeof source !== "string") throw new TypeError(`${FAIL}: source must be a string`);
  if (typeof file !== "string") throw new TypeError(`${FAIL}: file must be a string`);
  if (file !== TARGET_FILE || source.length === 0) return source;
  if (isKnownBefore(source)) return source;
  if (!hasActiveSignal(source)) return source;

  const hasCrlf = source.includes("\r\n");
  const hasBareLf = /(?:^|[^\r])\n/.test(source);
  const hasBareCr = /\r(?!\n)/.test(source);
  if (hasBareCr || (hasCrlf && hasBareLf)) {
    throw new Error(`${FAIL}: mixed or unsupported EOL`);
  }

  const plan = [];
  let prevEnd = -1;
  let fileCrlfMode = null;
  for (const rec of RECORDS) {
    const lfHits = findOccurrences(source, rec.afterLF);
    const crlfHits = rec.afterCRLF === rec.afterLF ? [] : findOccurrences(source, rec.afterCRLF);
    if (lfHits.length + crlfHits.length !== 1) {
      throw new Error(`${FAIL}: missing, altered, or duplicate postimage ${rec.id}`);
    }
    const useCrlf = crlfHits.length === 1;
    if (rec.afterCRLF !== rec.afterLF) {
      if (hasCrlf !== useCrlf) throw new Error(`${FAIL}: inconsistent record EOL ${rec.id}`);
      if (fileCrlfMode === null) fileCrlfMode = useCrlf;
      else if (fileCrlfMode !== useCrlf) throw new Error(`${FAIL}: inconsistent record EOL ${rec.id}`);
    }
    const start = useCrlf ? crlfHits[0] : lfHits[0];
    const len = useCrlf ? rec.afterCRLF.length : rec.afterLF.length;
    if (start < prevEnd) throw new Error(`${FAIL}: overlapping or out-of-order postimage ${rec.id}`);
    prevEnd = start + len;
    plan.push({ start, end: prevEnd, replacement: useCrlf ? rec.beforeCRLF : rec.beforeLF });
  }

  let out = "";
  let cursor = 0;
  for (const step of plan) {
    out += source.slice(cursor, step.start) + step.replacement;
    cursor = step.end;
  }
  out += source.slice(cursor);

  const outLF = hasCrlf ? out.replace(/\r\n/g, "\n") : out;
  if (sha256(outLF) !== EXPECTED_BEFORE_FILE_LF_SHA256) {
    throw new Error(`${FAIL}: post-inversion checksum mismatch`);
  }
  if (hasActiveSignal(out)) {
    throw new Error(`${FAIL}: residual owned postimage`);
  }
  return out;
}
