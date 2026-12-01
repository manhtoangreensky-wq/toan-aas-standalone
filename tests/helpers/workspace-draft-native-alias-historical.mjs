// Only old-test source inputs. Never imported by application code.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {workspaceCurrent401HistoricalSource} from "./workspace-current401-historical.mjs";

const TARGET_FILE = "static/portal/integration.js";
const BASE_SHA = "0855b7ca7840a4420fd437397a00bba804092ff8";
const CANDIDATE_SHA = "3ac2577817401fa4a330437d226b4407768e18d8";
const FIXTURE_SHA256 = "7f92d2d645091936d243a46a4f35ea5c8e5e51fc8c3549a2efc95f0ebdb1371f";
const ALIAS_GUARD_SIGNAL = "const aliasKey = !direct && Object.prototype.hasOwnProperty.call(FEATURE_BY_PATH, normalized)";
const ALIAS_FALLBACK_SIGNAL = "aliasKey ? catalog.find((candidate) => candidate && candidate.key === aliasKey) : null";
const RESTORE_ROUTE_SIGNAL = 'const restoreRoute = item.route === "/voice/create" && feature.key === "voice_tts"';
const RESTORE_CALL_SIGNAL = "restoreWorkspaceDraft(restoreRoute, item.input, item.id)";
const failure = "Unreviewed workspace draft native alias history";

const raw = fs.readFileSync(
  new URL("../fixtures/workspace-draft-native-alias-history.json", import.meta.url),
  "utf8"
).replace(/\r\n/g, "\n");
const hash = value => createHash("sha256").update(value).digest("hex");
assert.equal(hash(raw), FIXTURE_SHA256, failure + " fixture");

const fixture = JSON.parse(raw);
assert.equal(fixture.base_sha, BASE_SHA, failure + " fixture base_sha");
assert.equal(fixture.candidate_sha, CANDIDATE_SHA, failure + " fixture candidate_sha");
assert.ok(Array.isArray(fixture.records), failure + " fixture records");
assert.equal(fixture.records.length, 2, failure + " fixture count");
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

export function workspaceDraftNativeAliasHistoricalSource(source, file) {
  assert.equal(typeof source, "string", failure);
  if (file !== TARGET_FILE) return source;
  source = workspaceCurrent401HistoricalSource(source, file);
  const normalized = source.replace(/\r\n/g, "\n");
  const hasSignal = normalized.includes(ALIAS_GUARD_SIGNAL)
    || normalized.includes(ALIAS_FALLBACK_SIGNAL)
    || normalized.includes(RESTORE_ROUTE_SIGNAL)
    || normalized.includes(RESTORE_CALL_SIGNAL)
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
