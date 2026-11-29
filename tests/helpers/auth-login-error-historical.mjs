// Finite test input only; never imported by application code.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {authRegisterFeedbackHistoricalSource} from "./auth-register-feedback-historical.mjs";
const hash = value => createHash("sha256").update(value).digest("hex");
const raw = fs.readFileSync(new URL("../fixtures/auth-login-error-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fail = "Unreviewed auth login error history";
assert.equal(hash(raw), "a519b7ce6bf7d6fdf7bdd896076ce770b3d71256310a12b270a4336496aa129f", fail + " fixture");
const fixture = JSON.parse(raw);
assert.equal(fixture.base_sha, "3decca55d105169a50e2094393075dabfb7a5f05");
assert.equal(fixture.file, "static/portal/portal-auth.js");
assert.equal(fixture.records.length, 4);assert.equal(fixture.markers.length, 4);
for (const row of fixture.records) {
  assert.equal(hash(row.before), row.before_sha256);
  assert.equal(hash(row.after), row.after_sha256);
}
export function authLoginErrorHistoricalSource(source, file) {
  assert.equal(typeof source, "string", fail);
  source = authRegisterFeedbackHistoricalSource(source, file);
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
