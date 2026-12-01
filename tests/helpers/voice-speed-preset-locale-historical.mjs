import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const FIXTURE_URL = new URL("../fixtures/voice-speed-preset-locale-history.json", import.meta.url);
const REPO_ROOT = fileURLToPath(new URL("../..", import.meta.url));
const FIXTURE_SHA256 = "7943c2efef4b9b64406fe353f5bd4ab7f2473f1fee1b5c377780dc301cd993a5";
const EXPECTED_BASE_SHA = "c87640a67481b6e3e48ef0e93b90acdee2961933";
const EXPECTED_CANDIDATE_SHA = "644fd1c9d73807c9092c525fc5e1363fe921dd4d";
const TARGET_PATH = "static/portal/portal.js";
const ERROR_PREFIX = "Unreviewed Voice speed preset history";

const SCOPED_SIGNALS = [
  'presets: field.name === "speed" && Array.isArray(field.presets)',
  '? { ...preset, labelKey: `voiceUi.${preset.labelKey}` }',
];

function loadVerifiedRecord() {
  const canonicalText = readFileSync(FIXTURE_URL, "utf8").replace(/\r\n/g, "\n");
  const actualSha = createHash("sha256").update(canonicalText, "utf8").digest("hex");
  assert.equal(actualSha, FIXTURE_SHA256, `${ERROR_PREFIX}: fixture SHA-256 mismatch`);

  const fixture = JSON.parse(canonicalText);
  assert.ok(fixture && typeof fixture === "object" && !Array.isArray(fixture), `${ERROR_PREFIX}: invalid fixture object`);
  assert.equal(fixture.base_sha, EXPECTED_BASE_SHA, `${ERROR_PREFIX}: unexpected base_sha`);
  assert.equal(fixture.candidate_sha, EXPECTED_CANDIDATE_SHA, `${ERROR_PREFIX}: unexpected candidate_sha`);
  assert.ok(Array.isArray(fixture.records) && fixture.records.length === 1, `${ERROR_PREFIX}: expected exactly 1 record`);

  const [record] = fixture.records;
  assert.ok(record && typeof record === "object" && !Array.isArray(record), `${ERROR_PREFIX}: invalid fixture record`);
  assert.equal(record.path, TARGET_PATH, `${ERROR_PREFIX}: unexpected record path`);
  assert.equal(typeof record.before, "string", `${ERROR_PREFIX}: before must be a string`);
  assert.equal(typeof record.after, "string", `${ERROR_PREFIX}: after must be a string`);
  assert.ok(record.before.length > 0 && record.after.length > 0, `${ERROR_PREFIX}: before/after must be non-empty`);
  assert.notEqual(record.before, record.after, `${ERROR_PREFIX}: before and after must differ`);

  const beforeLf = record.before.replace(/\r\n/g, "\n");
  const afterLf = record.after.replace(/\r\n/g, "\n");
  return {
    beforeLf,
    afterLf,
    beforeCrlf: beforeLf.replace(/\n/g, "\r\n"),
    afterCrlf: afterLf.replace(/\n/g, "\r\n"),
  };
}

const RECORD = loadVerifiedRecord();

function isTargetPortalFile(file) {
  if (typeof file !== "string" || !file) return false;
  const rel = path.isAbsolute(file) ? path.relative(REPO_ROOT, file) : file;
  const normalized = rel.replace(/\\/g, "/").replace(/^\.\//, "");
  return normalized === TARGET_PATH;
}

function countExact(haystack, needle) {
  let count = 0;
  let offset = 0;
  while (true) {
    const idx = haystack.indexOf(needle, offset);
    if (idx === -1) return count;
    count += 1;
    offset = idx + needle.length;
  }
}

function replaceSingleExact(haystack, target, replacement) {
  const idx = haystack.indexOf(target);
  assert.ok(idx !== -1, `${ERROR_PREFIX}: missing exact postimage`);
  assert.equal(haystack.indexOf(target, idx + target.length), -1, `${ERROR_PREFIX}: duplicate exact postimage`);
  return `${haystack.slice(0, idx)}${replacement}${haystack.slice(idx + target.length)}`;
}

/** Peel the pinned Voice speed preset labelKey adapter postimage back to BASE. */
export function voiceSpeedPresetLocaleHistoricalSource(source, file) {
  assert.equal(typeof source, "string", `${ERROR_PREFIX}: source must be a string`);
  if (!isTargetPortalFile(file)) {
    return source;
  }

  const normalized = source.replace(/\r\n/g, "\n");
  const hasSignal = SCOPED_SIGNALS.some((signal) => normalized.includes(signal));
  const lfCount = countExact(source, RECORD.afterLf);
  const crlfCount = countExact(source, RECORD.afterCrlf);
  const normalizedCount = countExact(normalized, RECORD.afterLf);

  if (!hasSignal && normalizedCount === 0) {
    return source;
  }

  assert.ok(
    normalizedCount === 1 && lfCount + crlfCount === 1,
    `${ERROR_PREFIX}: expected single exact postimage (lf=${lfCount}, crlf=${crlfCount}, normalized=${normalizedCount})`,
  );

  const restored = crlfCount === 1
    ? replaceSingleExact(source, RECORD.afterCrlf, RECORD.beforeCrlf)
    : replaceSingleExact(source, RECORD.afterLf, RECORD.beforeLf);

  assert.ok(
    !SCOPED_SIGNALS.some((signal) => restored.includes(signal)),
    `${ERROR_PREFIX}: residual scoped signal remains after restoration`,
  );
  return restored;
}
