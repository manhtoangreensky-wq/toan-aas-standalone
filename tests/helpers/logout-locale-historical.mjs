// Only old-test source inputs. Never imported by application code.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {workspaceDraftFeedbackHistoricalSource} from "./workspace-draft-feedback-historical.mjs";
const raw = fs.readFileSync(new URL("../fixtures/logout-locale-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const hash = value => createHash("sha256").update(value).digest("hex");
assert.equal(hash(raw), "c919d97db108ca4190d9db3acdce615ba859583300340023249e55c1472a6c2d", "Unreviewed logout locale history fixture");
const fixture = JSON.parse(raw), failure = "Unreviewed logout locale history";
assert.equal(fixture.base_sha, "65a58a9292ffed64729e3005c480aa2a991f6397");
assert.equal(fixture.records.length, 2);
for (const row of fixture.records) {
  assert.equal(row.file, "static/portal/integration.js");
  assert.equal(hash(row.before), row.before_sha256);
  assert.equal(hash(row.after), row.after_sha256);
}
export function logoutLocaleHistoricalSource(source, file) {
  assert.equal(typeof source, "string", failure);
  if (file !== "static/portal/integration.js") return source;
  source = workspaceDraftFeedbackHistoricalSource(source, file);
  const normalized = source.replace(/\r\n/g, "\n");
  if (!fixture.records.some(row => normalized.includes(row.after))
    && !/logoutLocale|\/login\?lang=\$\{logoutLocale/.test(normalized)) return source;
  const ending = source.includes("\r\n") ? "\r\n" : "\n";
  for (const row of [...fixture.records].reverse()) {
    const after = row.after.replace(/\n/g, ending), before = row.before.replace(/\n/g, ending);
    assert.equal(source.split(after).length - 1, 1, failure + " missing, altered or duplicate record");
    source = source.replace(after, () => before);
  }
  return source;
}
