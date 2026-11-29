// Finite test-only input. Never imported by application code.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {authMfaFeedbackHistoricalSource} from "./auth-mfa-feedback-historical.mjs";
const hash = value => createHash("sha256").update(value).digest("hex");
const raw = fs.readFileSync(new URL("../fixtures/auth-register-feedback-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fail = "Unreviewed auth register feedback history";
assert.equal(hash(raw), "7846dc8c8c52b34269e981fb85a859e784a8d10631d72731ebf1f41d79481fa5", fail + " fixture");
const fixture = JSON.parse(raw);
assert.equal(fixture.base_sha, "7fc8e31a686d007b607f2e6ffce28c0a024872c3");
assert.equal(fixture.file, "static/portal/portal-auth.js");
assert.equal(fixture.records.length, 5);assert.equal(fixture.markers.length, 5);
for (const row of fixture.records) {
  assert.equal(hash(row.before), row.before_sha256);
  assert.equal(hash(row.after), row.after_sha256);
}
export function authRegisterFeedbackHistoricalSource(source, file) {
  assert.equal(typeof source, "string", fail);
  source = authMfaFeedbackHistoricalSource(source, file);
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
