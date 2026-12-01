// Only old-test source inputs. Never imported by application code.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {workspaceDraftNativeAliasHistoricalSource} from "./workspace-draft-native-alias-historical.mjs";

const TARGET_FILE = "static/portal/integration.js";
const BASE_SHA = "a1f62392024f1d567c80e2e82efd778c2d27ccb8";
const CANDIDATE_SHA = "a98cd6a03a6e642861caeeff13d1ab3b1dc5f4b2";
const FIXTURE_SHA256 = "9d7c32e6853c482fe20ed93b1ec5ebf76cc69261de6445837390cbbb879a9747";
const failure = "Unreviewed workspace draft feedback history";

const raw = fs.readFileSync(
  new URL("../fixtures/workspace-draft-feedback-history.json", import.meta.url),
  "utf8"
).replace(/\r\n/g, "\n");
const hash = value => createHash("sha256").update(value).digest("hex");
assert.equal(hash(raw), FIXTURE_SHA256, failure + " fixture");

const fixture = JSON.parse(raw);
assert.equal(fixture.base_sha, BASE_SHA, failure + " fixture base_sha");
assert.equal(fixture.candidate_sha, CANDIDATE_SHA, failure + " fixture candidate_sha");
assert.ok(Array.isArray(fixture.records), failure + " fixture records");
assert.equal(fixture.records.length, 3, failure + " fixture count");
for (const row of fixture.records) {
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

export function workspaceDraftFeedbackHistoricalSource(source, file) {
  assert.equal(typeof source, "string", failure);
  if (file !== TARGET_FILE) return source;
  source = workspaceDraftNativeAliasHistoricalSource(source, file);
  const normalized = source.replace(/\r\n/g, "\n");
  const hasSignal = /draftRequestSnapshot/.test(normalized)
    || fixture.records.some(row => normalized.includes(row.after));
  if (!hasSignal) return source;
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
  return result;
}
