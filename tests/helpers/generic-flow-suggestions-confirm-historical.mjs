// Finite historical compatibility adapter for GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC. Never loaded by the app.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { authLifecycle4abcHistoricalSource } from "./auth-lifecycle-4abc-historical.mjs";
import { workspaceDraftResumeCopyHistoricalSnapshot } from "./workspace-draft-resume-copy-snapshot.mjs";

const FAIL = "Unreviewed Generic flow, suggestions & confirm history";
const PORTAL_FILE = "static/portal/portal.js";
const I18N_FILE = "static/portal/portal-i18n.js";
const INTEGRATION_FILE = "static/portal/integration.js";
const FIXTURE_LF_SHA256 = "ede184810cf3bab48977dc8118283d8cf7b2f08ec43760dd8294733c1621cd7d";
const LOCALES = ["vi", "en", "zh"];

const rawFixture = fs.readFileSync(new URL("../fixtures/generic-flow-suggestions-confirm-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(createHash("sha256").update(rawFixture, "utf8").digest("hex"), FIXTURE_LF_SHA256, `${FAIL}: fixture checksum mismatch`);
const FIXTURE = JSON.parse(rawFixture);
assert.equal(FIXTURE.spec_id, "GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC", `${FAIL}: bad spec_id`);
assert.equal(FIXTURE.added_rows.length, 197, `${FAIL}: unexpected added_rows count`);

const RECORDS_BY_FILE = new Map([[PORTAL_FILE, []], [I18N_FILE, []], [INTEGRATION_FILE, []]]);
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

const STRICT_PORTAL_RESIDUALS = [
  "genericUi.",
  '"genericUi.',
  "`genericUi.",
];
const STRICT_I18N_WITNESSES = [
  "GENERIC_UI_COPY_ROWS",
  '"genericUi.',
  "`genericUi.",
];
const STRICT_INTEGRATION_RESIDUALS = [
  "GENERIC_FEATURE_FEEDBACK_KEYS",
  "genericFeatureFeedbackText",
];

const ADDED_ROWS = new Map(FIXTURE.added_rows.map((r) => [r.key, r]));
const GENERIC_UI_KEYS = new Set(FIXTURE.added_rows.filter((r) => r.key.startsWith("genericUi.")).map((r) => r.key));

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
    if (STRICT_I18N_WITNESSES.some((w) => source.includes(w))) return true;
  } else if (file === PORTAL_FILE) {
    if (STRICT_PORTAL_RESIDUALS.some((w) => source.includes(w))) return true;
  } else if (file === INTEGRATION_FILE) {
    if (STRICT_INTEGRATION_RESIDUALS.some((w) => source.includes(w))) return true;
  }
  const recs = RECORDS_BY_FILE.get(file) || [];
  return recs.some((r) => source.includes(r.afterLF) || source.includes(r.afterCRLF));
}

export function genericFlowSuggestionsConfirmHistoricalSource(source, file) {
  if (typeof source !== "string") throw new TypeError(`${FAIL}: source must be a string`);
  if (typeof file !== "string") throw new TypeError(`${FAIL}: file must be a string`);
  source = authLifecycle4abcHistoricalSource(source, file);
  if (!RECORDS_BY_FILE.has(file) || source.length === 0) return source;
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

  const residuals = file === PORTAL_FILE
    ? STRICT_PORTAL_RESIDUALS
    : file === I18N_FILE
      ? STRICT_I18N_WITNESSES
      : STRICT_INTEGRATION_RESIDUALS;
  for (const witness of residuals) {
    if (out.includes(witness)) {
      throw new Error(`${FAIL}: residual owned postimage (${witness})`);
    }
  }
  return out;
}

export function genericFlowSuggestionsConfirmHistoricalSnapshot(entries, locale) {
  if (!Array.isArray(entries)) throw new TypeError(`${FAIL}: entries must be an array`);
  if (typeof locale !== "string") throw new TypeError(`${FAIL}: locale must be a string`);
  if (!LOCALES.includes(locale)) throw new RangeError(`${FAIL}: unsupported locale ${locale}`);
  entries = workspaceDraftResumeCopyHistoricalSnapshot(entries, locale);

  for (const entry of entries) {
    const key = Array.isArray(entry)
      ? (typeof entry[0] === "string" ? entry[0] : "")
      : (typeof entry === "string" ? entry : (entry && typeof entry === "object" && typeof entry.key === "string" ? entry.key : ""));
    if (key.startsWith("genericUi.") && !ADDED_ROWS.has(key)) {
      throw new Error(`${FAIL}: unexpected owned snapshot key ${key}`);
    }
    if (!Array.isArray(entry) && key.startsWith("genericUi.")) {
      throw new Error(`${FAIL}: invalid non-tuple snapshot entry ${key}`);
    }
  }

  const seen = new Set();
  for (const entry of entries) {
    if (Array.isArray(entry) && typeof entry[0] === "string" && GENERIC_UI_KEYS.has(entry[0])) {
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
  if (seen.size > 0 && seen.size !== GENERIC_UI_KEYS.size) {
    throw new Error(`${FAIL}: incomplete genericUi snapshot group (${seen.size}/${GENERIC_UI_KEYS.size})`);
  }
  if (seen.size !== GENERIC_UI_KEYS.size) return entries;
  return entries.filter((entry) => !(Array.isArray(entry) && typeof entry[0] === "string" && ADDED_ROWS.has(entry[0])));
}
