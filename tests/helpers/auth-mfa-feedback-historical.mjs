// Finite test-only input. Never imported by application code.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {authTelegramFeedbackHistoricalSource} from "./auth-telegram-feedback-historical.mjs";
const hash = value => createHash("sha256").update(value).digest("hex");
const raw = fs.readFileSync(new URL("../fixtures/auth-mfa-feedback-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fail = "Unreviewed auth MFA feedback history";
assert.equal(hash(raw), "7569fac1df65e815bcdacac759ec24e6744cdb22125e5c0a14ce6da2262747e0", fail + " fixture");
const fixture = JSON.parse(raw);
assert.equal(fixture.base_sha, "966d4a2b4d4e6b1bb6b50880152e4c57f114956d");
assert.equal(fixture.file, "static/portal/portal-auth.js");
assert.equal(fixture.records.length, 10);assert.equal(fixture.markers.length, 10);
for (const row of fixture.records) {
  assert.equal(hash(row.before), row.before_sha256);
  assert.equal(hash(row.after), row.after_sha256);
}
export function authMfaFeedbackHistoricalSource(source, file) {
  assert.equal(typeof source, "string", fail);
  source = authTelegramFeedbackHistoricalSource(source, file);
  if (file !== fixture.file) return source;
  const normalized = source.replace(/\r\n/g, "\n");
  if (!fixture.records.some(row => normalized.includes(row.after))
    && !fixture.markers.some(marker => normalized.includes(marker))) return source;
  for (const row of [...fixture.records].reverse()) {
    const versions = [...new Set([row.after, row.after.replace(/\n/g, "\r\n")])];
    assert.equal(versions.reduce((sum, value) => sum + source.split(value).length - 1, 0), 1, fail);
    const after = versions.find(value => source.includes(value));
    const before = row.before.replace(/\n/g, after.includes("\r\n") ? "\r\n" : "\n");
    source = source.replace(after, () => before);
  }
  return source;
}
