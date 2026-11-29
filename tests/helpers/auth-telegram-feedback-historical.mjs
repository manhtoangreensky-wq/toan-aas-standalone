// Finite test-only input. Never imported by application code.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {authNativeValidationHistoricalSource} from "./auth-native-validation-historical.mjs";
const hash = value => createHash("sha256").update(value).digest("hex");
const raw = fs.readFileSync(new URL("../fixtures/auth-telegram-feedback-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fail = "Unreviewed auth Telegram feedback history";
assert.equal(hash(raw), "c958f79513e7d0ad4758f5e90a6c621d10f8079fd7ec1ed3db349cd15e10470f", fail + " fixture");
const fixture = JSON.parse(raw);
assert.equal(fixture.base_sha, "ace841722e7618420bdd4a063762f35789bb620f");
assert.equal(fixture.file, "static/portal/portal-auth.js");
assert.equal(fixture.records.length, 9);assert.equal(fixture.markers.length, 9);
for (const row of fixture.records) {
  assert.equal(hash(row.before), row.before_sha256);
  assert.equal(hash(row.after), row.after_sha256);
}
export function authTelegramFeedbackHistoricalSource(source, file) {
  assert.equal(typeof source, "string", fail);
  source = authNativeValidationHistoricalSource(source, file);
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
