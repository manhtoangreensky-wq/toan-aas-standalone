// Only old-test source inputs. Never imported by application code.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {voiceStudioCueIntegrationHistoricalSource} from "./voice-studio-cue-integration-historical.mjs";

const TARGET_FILE = "static/portal/integration.js";
const SPEC_ID = "AUTH-WORKSPACE-STALE-SESSION-01";
const BASE_SHA = "d987a9f8817bdf77991a1fa06f10d710b433ae4f";
const SOURCE_AFTER_SHA256 = "534f18e483bb57402ad6e528ca17d9be23eededbe42c60fddb11ed6f5b2593bd";
const FIXTURE_SHA256 = "af4d492e1851952ae8c54a16324adb5eb5a835e125282dc19c84b8330951cf92";
const OWNED_SIGNALS = [
  'const expectedCsrfToken = String(expectedSession.csrfToken || "");',
  'const expectedEmail = String(expectedSession.email || "");',
  "const sessionMatches = () => {",
  "if (!workspaceDraftRequestIsCurrent(requestEpoch, sessionEpoch, expectedPath) || !sessionMatches()) return [];"
];
const failure = "Unreviewed workspace current401 history";

const raw = fs.readFileSync(
  new URL("../fixtures/workspace-current401-history.json", import.meta.url),
  "utf8"
).replace(/\r\n/g, "\n");
const hash = value => createHash("sha256").update(value).digest("hex");
assert.equal(hash(raw), FIXTURE_SHA256, failure + " fixture");

const fixture = JSON.parse(raw);
assert.ok(fixture && typeof fixture === "object" && !Array.isArray(fixture), failure + " fixture schema");
assert.equal(fixture.spec_id, SPEC_ID, failure + " fixture spec_id");
assert.equal(fixture.base_sha, BASE_SHA, failure + " fixture base_sha");
assert.equal(fixture.source_after_sha256, SOURCE_AFTER_SHA256, failure + " fixture source_after_sha256");
assert.ok(Array.isArray(fixture.records), failure + " fixture records");
assert.equal(fixture.records.length, 2, failure + " fixture count");
for (const row of fixture.records) {
  assert.ok(row && typeof row === "object", failure + " fixture row");
  assert.equal(row.path, TARGET_FILE, failure + " fixture path");
  assert.equal(typeof row.before, "string", failure + " fixture before");
  assert.equal(typeof row.after, "string", failure + " fixture after");
  assert.ok(row.before.length > 0 && row.after.length > 0 && row.before !== row.after, failure + " fixture pair");
}

function countOccurrences(text, needle) {
  let count = 0;
  let index = 0;
  while ((index = text.indexOf(needle, index)) !== -1) {
    count += 1;
    index += needle.length;
  }
  return count;
}

function hasOwnedSignal(normalized) {
  return OWNED_SIGNALS.some(signal => normalized.includes(signal))
    || fixture.records.some(row => normalized.includes(row.after));
}

export function workspaceCurrent401HistoricalSource(source, file) {
  assert.equal(typeof source, "string", failure);
  if (file !== TARGET_FILE) return source;
  source = voiceStudioCueIntegrationHistoricalSource(source, file);
  const normalized = source.replace(/\r\n/g, "\n");
  if (!hasOwnedSignal(normalized)) return source;
  const plans = fixture.records.map(row => {
    const afterLf = row.after;
    const afterCrlf = row.after.replace(/\n/g, "\r\n");
    const lfCount = countOccurrences(source, afterLf);
    const crlfCount = countOccurrences(source, afterCrlf);
    const normCount = countOccurrences(normalized, afterLf);
    assert.equal(lfCount + crlfCount, 1, failure + " missing, altered or duplicate record");
    assert.equal(normCount, 1, failure + " missing, altered or duplicate record");
    const ending = crlfCount === 1 ? "\r\n" : "\n";
    return {
      after: ending === "\r\n" ? afterCrlf : afterLf,
      before: row.before.replace(/\n/g, ending)
    };
  });
  let result = source;
  for (const plan of plans.reverse()) {
    assert.equal(countOccurrences(result, plan.after), 1, failure + " missing, altered or duplicate record");
    result = result.replace(plan.after, () => plan.before);
  }
  assert.ok(!hasOwnedSignal(result.replace(/\r\n/g, "\n")), failure + " remaining reviewed slice");
  return result;
}
