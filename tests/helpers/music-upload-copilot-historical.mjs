// Finite historical compatibility adapter for MUSIC-UPLOAD-COPILOT-2C. Never loaded by the app.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import {
  genericFlowSuggestionsConfirmHistoricalSnapshot,
  genericFlowSuggestionsConfirmHistoricalSource,
} from "./generic-flow-suggestions-confirm-historical.mjs";

const FAIL = "Unreviewed Music upload & Copilot history";
const PORTAL_FILE = "static/portal/portal.js";
const I18N_FILE = "static/portal/portal-i18n.js";
const FIXTURE_LF_SHA256 = "26d5deb0b75f54503bd5cf0fa25ebfe065fa1b724901dd37a7a6f85ced203b2e";
const LOCALES = ["vi", "en", "zh"];

const rawFixture = fs.readFileSync(new URL("../fixtures/music-upload-copilot-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(createHash("sha256").update(rawFixture, "utf8").digest("hex"), FIXTURE_LF_SHA256, `${FAIL}: fixture checksum mismatch`);
const FIXTURE = JSON.parse(rawFixture);
assert.equal(FIXTURE.spec_id, "MUSIC-UPLOAD-COPILOT-2C", `${FAIL}: bad spec_id`);
assert.equal(FIXTURE.added_rows.length, 154, `${FAIL}: unexpected added_rows count`);

const RECORDS_BY_FILE = new Map([[PORTAL_FILE, []], [I18N_FILE, []]]);
for (const rec of FIXTURE.records) {
  assert.equal(createHash("sha256").update(rec.before, "utf8").digest("hex"), rec.before_sha256, `${FAIL}: before sha256 mismatch ${rec.id}`);
  assert.equal(createHash("sha256").update(rec.after, "utf8").digest("hex"), rec.after_sha256, `${FAIL}: after sha256 mismatch ${rec.id}`);
  const bucket = RECORDS_BY_FILE.get(rec.file);
  assert(bucket, `${FAIL}: unexpected record file ${rec.file}`);
  bucket.push({
    id: rec.id,
    beforeLF: rec.before,
    beforeCRLF: rec.before.replace(/\n/g, "\r\n"),
    afterLF: rec.after,
    afterCRLF: rec.after.replace(/\n/g, "\r\n"),
  });
}

const PORTAL_WITNESSES = [
  "Tệp nhạc của bạn",
  "musicUploadUi.",
  "musicUploadTask",
  "musicUploadText",
  "assistantReply.",
  "copilotReplyText",
  'route === "/music/upload"',
  'actions: [',
];
const EXCLUSIVE_PORTAL_WITNESSES = [
  "Tệp nhạc của bạn",
  "musicUploadUi.",
  "musicUploadTask",
  "musicUploadText",
  "assistantReply.",
  "copilotReplyText",
  'classifyPageBoundary',
];
const STRICT_PORTAL_RESIDUALS = [
  "Tệp nhạc của bạn",
  "musicUploadUi.",
  "musicUploadTask",
  "musicUploadText",
  "assistantReply.",
  "copilotReplyText",
];
const STRICT_I18N_WITNESSES = [
  "MUSIC_UPLOAD_COPY_ROWS",
  "ASSISTANT_REPLY_COPY_ROWS",
  '"musicUploadUi.',
  "`musicUploadUi.",
  '"assistantReply.',
  "`assistantReply.",
];

const ADDED_ROWS = new Map(FIXTURE.added_rows.map((r) => [r.key, r]));
const MUSIC_UPLOAD_KEYS = new Set(FIXTURE.added_rows.filter((r) => r.key.startsWith("musicUploadUi.")).map((r) => r.key));
const ASSISTANT_REPLY_KEYS = new Set(FIXTURE.added_rows.filter((r) => r.key.startsWith("assistantReply.")).map((r) => r.key));

function findOccurrences(text, pattern) {
  const hits = [];
  for (let pos = 0; ; ) {
    const idx = text.indexOf(pattern, pos);
    if (idx === -1) break;
    hits.push(idx);
    pos = idx + 1;
  }
  return hits;
}

function hasActiveSignal(source, file) {
  if (file === I18N_FILE) {
    return STRICT_I18N_WITNESSES.some((w) => source.includes(w));
  }
  if (STRICT_PORTAL_RESIDUALS.some((w) => source.includes(w))) return true;
  return RECORDS_BY_FILE.get(PORTAL_FILE).some((r) => source.includes(r.afterLF) || source.includes(r.afterCRLF));
}

export function musicUploadCopilotHistoricalSource(source, file) {
  if (typeof source !== "string") throw new TypeError(`${FAIL}: source must be a string`);
  if (typeof file !== "string") throw new TypeError(`${FAIL}: file must be a string`);
  source = genericFlowSuggestionsConfirmHistoricalSource(source, file);
  if ((file !== PORTAL_FILE && file !== I18N_FILE) || source.length === 0) return source;
  if (!hasActiveSignal(source, file)) return source;

  const recs = RECORDS_BY_FILE.get(file);
  const plan = [];
  let prevEnd = -1;
  let fileCrlfMode = null;
  for (const rec of recs) {
    const lfHits = findOccurrences(source, rec.afterLF);
    const crlfHits = rec.afterCRLF === rec.afterLF ? [] : findOccurrences(source, rec.afterCRLF);
    if (lfHits.length + crlfHits.length !== 1) {
      throw new Error(`${FAIL}: missing, altered, or duplicate postimage ${rec.id}`);
    }
    const useCrlf = crlfHits.length === 1;
    if (rec.afterCRLF !== rec.afterLF) {
      if (fileCrlfMode === null) fileCrlfMode = useCrlf;
      else if (fileCrlfMode !== useCrlf) throw new Error(`${FAIL}: inconsistent record EOL ${rec.id}`);
    }
    const start = useCrlf ? crlfHits[0] : lfHits[0];
    const len = useCrlf ? rec.afterCRLF.length : rec.afterLF.length;
    if (start < prevEnd) {
      throw new Error(`${FAIL}: overlapping or out-of-order postimage ${rec.id}`);
    }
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

  const residuals = file === PORTAL_FILE ? STRICT_PORTAL_RESIDUALS : STRICT_I18N_WITNESSES;
  for (const witness of residuals) {
    if (out.includes(witness)) {
      throw new Error(`${FAIL}: residual owned postimage (${witness})`);
    }
  }
  return out;
}

function validateSnapshotGroup(entries, keySet, label, locale) {
  const seen = new Set();
  for (const entry of entries) {
    if (Array.isArray(entry) && typeof entry[0] === "string" && keySet.has(entry[0])) {
      if (entry.length !== 2 || typeof entry[1] !== "string") {
        throw new Error(`${FAIL}: malformed snapshot entry for ${entry[0]}`);
      }
      if (seen.has(entry[0])) {
        throw new Error(`${FAIL}: duplicate snapshot entry for ${entry[0]}`);
      }
      if (entry[1] !== ADDED_ROWS.get(entry[0])[locale]) {
        throw new Error(`${FAIL}: mismatched snapshot value for ${entry[0]} (${locale})`);
      }
      seen.add(entry[0]);
    }
  }
  if (seen.size > 0 && seen.size !== keySet.size) {
    throw new Error(`${FAIL}: incomplete ${label} snapshot group (${seen.size}/${keySet.size})`);
  }
  return seen.size === keySet.size;
}

export function musicUploadCopilotHistoricalSnapshot(entries, locale) {
  if (!Array.isArray(entries)) throw new TypeError(`${FAIL}: entries must be an array`);
  if (typeof locale !== "string") throw new TypeError(`${FAIL}: locale must be a string`);
  if (!LOCALES.includes(locale)) throw new RangeError(`${FAIL}: unsupported locale ${locale}`);
  entries = genericFlowSuggestionsConfirmHistoricalSnapshot(entries, locale);

  for (const entry of entries) {
    const key = Array.isArray(entry)
      ? (typeof entry[0] === "string" ? entry[0] : "")
      : (typeof entry === "string" ? entry : (entry && typeof entry === "object" && typeof entry.key === "string" ? entry.key : ""));
    if ((key.startsWith("musicUploadUi.") || key.startsWith("assistantReply.")) && !ADDED_ROWS.has(key)) {
      throw new Error(`${FAIL}: unexpected owned snapshot key ${key}`);
    }
    if (!Array.isArray(entry) && (key.startsWith("musicUploadUi.") || key.startsWith("assistantReply."))) {
      throw new Error(`${FAIL}: invalid non-tuple snapshot entry ${key}`);
    }
  }

  const hasMusicUpload = validateSnapshotGroup(entries, MUSIC_UPLOAD_KEYS, "musicUploadUi", locale);
  const hasAssistantReply = validateSnapshotGroup(entries, ASSISTANT_REPLY_KEYS, "assistantReply", locale);
  if (!hasMusicUpload && !hasAssistantReply) return entries;

  return entries.filter((entry) => !(Array.isArray(entry) && typeof entry[0] === "string" && ADDED_ROWS.has(entry[0])));
}
