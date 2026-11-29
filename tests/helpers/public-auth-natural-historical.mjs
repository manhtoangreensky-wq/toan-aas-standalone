// Finite old-reader input only; never imported by application code.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {authLoginErrorHistoricalSource} from "./auth-login-error-historical.mjs";
const hash = value => createHash("sha256").update(value).digest("hex");
const raw = fs.readFileSync(new URL("../fixtures/public-auth-natural-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fail = "Unreviewed public auth natural history";
assert.equal(hash(raw), "9726482724e3c2a48c5439f3d29b0af2ab588f6d9c59af14fa4760d53bd683fe", fail + " fixture");
const fixture = JSON.parse(raw);
assert.equal(fixture.base_sha, "ce312020d8bd90b69a215b9d060bbef2297b95bd");
assert.equal(fixture.file, "static/portal/portal-auth.js");
assert.equal(fixture.records.length, 2);
assert.equal(fixture.markers.length, 49);
for (const row of fixture.records) {
  assert.equal(hash(row.before), row.before_sha256);
  assert.equal(hash(row.after), row.after_sha256);
}
export function publicAuthNaturalHistoricalSource(source, file) {
  assert.equal(typeof source, "string", fail);
  source = authLoginErrorHistoricalSource(source, file);
  if (file !== fixture.file) return source;
  const normalized = source.replace(/\r\n/g, "\n");
  if (!fixture.records.some(row => normalized.includes(row.after))
    && !fixture.markers.some(marker => normalized.includes(marker))) return source;
  for (const row of [...fixture.records].reverse()) {
    const versions = [...new Set([row.after, row.after.replace(/\n/g, "\r\n")])];
    assert.equal(versions.reduce((sum, value) => sum + source.split(value).length - 1, 0),
      1, fail + " missing, changed or duplicate record");
    const after = versions.find(value => source.includes(value));
    const before = row.before.replace(/\n/g, after.includes("\r\n") ? "\r\n" : "\n");
    source = source.replace(after, () => before);
  }
  return source;
}
