// Finite historical compatibility adapter for AUTH-LIFECYCLE-4ABC. Never loaded by the app.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { adminCustomerLocale5bHistoricalSource } from "./admin-customer-locale-5b-historical.mjs";

const FAIL = "Unreviewed Auth continuation, provider surface & lifecycle history";
export const PORTAL_AUTH_FILE = "static/portal/portal-auth.js";
export const PORTAL_FILE = "static/portal/portal.js";
export const INTEGRATION_FILE = "static/portal/integration.js";
export const APP_FILE = "app.py";
export const COPYFAST_AUTH_FILE = "copyfast_auth.py";
const TARGET_FILES = [PORTAL_AUTH_FILE, PORTAL_FILE, INTEGRATION_FILE, APP_FILE, COPYFAST_AUTH_FILE];
const FIXTURE_LF_SHA256 = "1d8bd1647c8020dbd9e2eea4a6a47ebdd6ca1fe2ff966036da6f64d15b53beda";

const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");

const fixtureRaw = fs.readFileSync(new URL("../fixtures/auth-lifecycle-4abc-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(sha256(fixtureRaw), FIXTURE_LF_SHA256, `${FAIL}: fixture checksum mismatch`);
const FIXTURE = JSON.parse(fixtureRaw);
assert.equal(FIXTURE.spec_id, "AUTH-LIFECYCLE-4ABC", `${FAIL}: invalid spec_id`);
assert.equal(FIXTURE.base_sha, "70f6fe1293c958c48142959b5ba65cac3254c198", `${FAIL}: invalid base_sha`);
assert.equal(FIXTURE.records.length, 22, `${FAIL}: unexpected record count`);

const RECORDS_BY_FILE = new Map(TARGET_FILES.map((file) => [file, []]));
for (const rec of FIXTURE.records) {
  assert.ok(RECORDS_BY_FILE.has(rec.file), `${FAIL}: unexpected file ${rec.file}`);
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

const WITNESSES_BY_FILE = new Map(
  TARGET_FILES.map((file) => [file, Array.isArray(FIXTURE.witnesses[file]) ? FIXTURE.witnesses[file] : []]),
);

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

function hasActiveSignal(source, file) {
  const witnesses = WITNESSES_BY_FILE.get(file) || [];
  if (witnesses.some((token) => source.includes(token))) return true;
  const recs = RECORDS_BY_FILE.get(file) || [];
  return recs.some((rec) => source.includes(rec.afterLF) || source.includes(rec.afterCRLF));
}

export function authLifecycle4abcHistoricalSource(source, file) {
  if (typeof source !== "string") throw new TypeError(`${FAIL}: source must be a string`);
  if (typeof file !== "string") throw new TypeError(`${FAIL}: file must be a string`);
  source = adminCustomerLocale5bHistoricalSource(source, file);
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

  for (const witness of WITNESSES_BY_FILE.get(file) || []) {
    if (out.includes(witness)) {
      throw new Error(`${FAIL}: residual owned postimage (${witness})`);
    }
  }
  return out;
}
