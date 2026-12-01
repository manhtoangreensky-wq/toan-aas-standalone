import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { voiceUploadSelectionHistoricalSource } from "./helpers/voice-upload-selection-historical.mjs";
import { voiceSpeedPresetLocaleHistoricalSource } from "./helpers/voice-speed-preset-locale-historical.mjs";

const REPO_ROOT = fileURLToPath(new URL("..", import.meta.url));
const TARGET_FILE = "static/portal/portal.js";
const BASE_SHA = "c87640a67481b6e3e48ef0e93b90acdee2961933";
const CANDIDATE_SHA = "644fd1c9d73807c9092c525fc5e1363fe921dd4d";
const FIXTURE_SHA256 = "7943c2efef4b9b64406fe353f5bd4ab7f2473f1fee1b5c377780dc301cd993a5";

const FIXTURE_PATH = path.join(REPO_ROOT, "tests", "fixtures", "voice-speed-preset-locale-history.json");
const PORTAL_PATH = path.join(REPO_ROOT, "static", "portal", "portal.js");

const FIXTURE_TEXT = readFileSync(FIXTURE_PATH, "utf8").replace(/\r\n/g, "\n");
const FIXTURE = JSON.parse(FIXTURE_TEXT);
const RECORD = FIXTURE.records[0];
const CURRENT_PORTAL = voiceUploadSelectionHistoricalSource(readFileSync(PORTAL_PATH, "utf8"), TARGET_FILE).replace(/\r\n/g, "\n");
const BASE_PORTAL = execFileSync(
  "git",
  ["show", `${BASE_SHA}:${TARGET_FILE}`],
  { cwd: REPO_ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 },
).replace(/\r\n/g, "\n");

function assertRejected(input, file = TARGET_FILE) {
  assert.throws(
    () => voiceSpeedPresetLocaleHistoricalSource(input, file),
    (err) => err instanceof assert.AssertionError && /Unreviewed Voice speed preset history/.test(err.message),
  );
}

test("canonical history fixture matches independent raw SHA-256 and pinned metadata", () => {
  const actualSha = createHash("sha256").update(FIXTURE_TEXT, "utf8").digest("hex");
  assert.equal(actualSha, FIXTURE_SHA256);
  assert.equal(FIXTURE.base_sha, BASE_SHA);
  assert.equal(FIXTURE.candidate_sha, CANDIDATE_SHA);
  assert.equal(FIXTURE.records.length, 1);
  assert.equal(RECORD.path, TARGET_FILE);
  assert.ok(RECORD.before.length > 0 && RECORD.after.length > 0);
  assert.notEqual(RECORD.before, RECORD.after);
});

test("restores current static/portal/portal.js completely to committed BASE", () => {
  assert.notEqual(CURRENT_PORTAL, BASE_PORTAL);
  assert.ok(CURRENT_PORTAL.includes(RECORD.after));
  const restored = voiceSpeedPresetLocaleHistoricalSource(CURRENT_PORTAL, TARGET_FILE);
  assert.equal(restored, BASE_PORTAL);
  assert.equal(voiceSpeedPresetLocaleHistoricalSource(CURRENT_PORTAL, "static\\portal\\portal.js"), BASE_PORTAL);
});

test("leaves committed BASE portal.js unchanged as a NOP", () => {
  assert.equal(voiceSpeedPresetLocaleHistoricalSource(BASE_PORTAL, TARGET_FILE), BASE_PORTAL);
});

test("ignores unrelated file identities without altering source bytes", () => {
  for (const wrongFile of ["static/portal/portal-i18n.js", "other/static/portal/portal.js", "portal.js", ""]) {
    assert.equal(voiceSpeedPresetLocaleHistoricalSource(CURRENT_PORTAL, wrongFile), CURRENT_PORTAL);
  }
});

test("retains foreign suffix bytes while peeling only the pinned postimage", () => {
  const suffix = "\n// foreign-tail-sentinel-vsp\n";
  const restored = voiceSpeedPresetLocaleHistoricalSource(CURRENT_PORTAL + suffix, TARGET_FILE);
  assert.equal(restored, BASE_PORTAL + suffix);
});

test("preserves CRLF line endings across restored portal.js", () => {
  const crlfCurrent = CURRENT_PORTAL.replace(/\r?\n/g, "\r\n");
  const crlfBase = BASE_PORTAL.replace(/\r?\n/g, "\r\n");
  const restored = voiceSpeedPresetLocaleHistoricalSource(crlfCurrent, TARGET_FILE);
  assert.equal(restored, crlfBase);
  assert.ok(!/(^|[^\r])\n/.test(restored));
});

test("restoration is idempotent on already-restored BASE output", () => {
  const once = voiceSpeedPresetLocaleHistoricalSource(CURRENT_PORTAL, TARGET_FILE);
  const twice = voiceSpeedPresetLocaleHistoricalSource(once, TARGET_FILE);
  assert.equal(once, BASE_PORTAL);
  assert.equal(twice, once);
});

test("rejects duplicate postimages including mixed LF and CRLF duplicates", () => {
  const lfDuplicate = CURRENT_PORTAL.replace(RECORD.after, `${RECORD.after}\n${RECORD.after}`);
  const mixedDuplicate = CURRENT_PORTAL.replace(RECORD.after, `${RECORD.after}\n${RECORD.after.replace(/\n/g, "\r\n")}`);
  assertRejected(lfDuplicate);
  assertRejected(mixedDuplicate);
});

test("rejects one-character-changed postimages", () => {
  const oneCharLabelKey = RECORD.after.replace('"option.speed.1.2"', '"option.speed.1.3"');
  const oneCharSignal = RECORD.after.replace('=== "speed"', '=== "spedd"');
  assert.notEqual(oneCharLabelKey, RECORD.after);
  assert.notEqual(oneCharSignal, RECORD.after);
  assertRejected(CURRENT_PORTAL.replace(RECORD.after, oneCharLabelKey));
  assertRejected(CURRENT_PORTAL.replace(RECORD.after, oneCharSignal));
});

test("rejects missing postimage when any scoped new signal is present", () => {
  const withPresetsSignal = `${BASE_PORTAL}\n// ` + 'presets: field.name === "speed" && Array.isArray(field.presets)\n';
  const withLabelKeySignal = `${BASE_PORTAL}\n// ` + '? { ...preset, labelKey: `voiceUi.${preset.labelKey}` }\n';
  assertRejected(withPresetsSignal);
  assertRejected(withLabelKeySignal);
});

test("rejects partial new fragments and mixed-EOL postimages", () => {
  const partialHead = RECORD.after.split("\n").slice(0, 3).join("\n");
  const partialTail = RECORD.after.split("\n").slice(-4).join("\n");
  const mixedLineEndings = RECORD.after.replace("\n", "\r\n");
  assertRejected(CURRENT_PORTAL.replace(RECORD.after, partialHead));
  assertRejected(CURRENT_PORTAL.replace(RECORD.after, partialTail));
  assertRejected(CURRENT_PORTAL.replace(RECORD.after, mixedLineEndings));
});
