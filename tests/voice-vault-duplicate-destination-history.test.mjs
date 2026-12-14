import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  APPLICATION_PROPOSAL_SHA256, BASE_SHA, BASE_SOURCE_LF_SHA256, CANDIDATE_SOURCE_LF_SHA256,
  FAIL, FILE, FILE_PINS, FIXTURE_BYTES, FIXTURE_FILE, FIXTURE_SHA256, RECORD_PINS, RECORDS,
  SCHEMA_VERSION, SPEC_ID, applyVoiceVaultDuplicateDestinationHistorical,
  parsePinnedVoiceVaultDuplicateDestinationFixture,
} from "./helpers/voice-vault-duplicate-destination-historical.mjs";
import { applyVoiceScriptHistoryHistorical } from "./helpers/voice-script-history-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const HELPER_FILE = "tests/helpers/voice-vault-duplicate-destination-historical.mjs";
const [FILE_PIN] = FILE_PINS;
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const FAIL_RE = { name: "Error", message: new RegExp(`^${escapeRegExp(FAIL)}`) };
const TYPE_RE = { name: "TypeError", message: new RegExp(`^${escapeRegExp(FAIL)}`) };
const lf = (s) => s.replace(/\r\n/g, "\n");
const crlf = (s) => lf(s).replace(/\n/g, "\r\n");
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const countSub = (text, sub) => text.split(sub).length - 1;
const gitBase = (f) => execFileSync("git", ["show", `${BASE_SHA}:${f}`], {
  cwd: ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024,
});
const mutateExact = (text, search, replacement) => {
  const next = text.replace(search, replacement);
  assert.notEqual(next, text);
  return next;
};
const replaceNth = (text, needle, index, replacement) => {
  let pos = -1;
  for (let i = 0; i <= index; i += 1) {
    pos = text.indexOf(needle, pos + 1);
    assert.notEqual(pos, -1);
  }
  return text.slice(0, pos) + replacement + text.slice(pos + needle.length);
};

function buildForwardLf(baseLf, recs) {
  let prevEnd = 0;
  let nextLf = baseLf;
  for (const rec of recs) {
    assert.equal(countSub(baseLf, rec.before), 1, `${rec.id}: BASE must contain single before`);
    assert.equal(countSub(baseLf, rec.after), 0, `${rec.id}: BASE must not contain after`);
    const idx = baseLf.indexOf(rec.before);
    assert.ok(idx >= prevEnd, `${rec.id}: BASE record order mismatch`);
    prevEnd = idx + rec.before.length;
    nextLf = nextLf.split(rec.before).join(rec.after);
  }
  return nextLf;
}

function assertPhysicalCandidate(raw, pin, candidateLf) {
  const rawLf = lf(raw);
  assert.equal(sha(rawLf), pin.candidate_source_lf_sha256, `${pin.file}: physical sha256 mismatch`);
  assert.ok(rawLf === candidateLf, `${pin.file}: physical file must match forward candidate`);
}

test("git BASE forward 3 records reaches physical integration.js before inverse; wrong physical 756d/foreign fails", () => {
  const baseRaw = gitBase(FILE);
  const baseLf = lf(baseRaw);
  assert.equal(sha(baseLf), FILE_PIN.base_source_lf_sha256);
  assert.equal(applyVoiceVaultDuplicateDestinationHistorical(baseRaw, FILE), baseRaw);
  assert.equal(applyVoiceVaultDuplicateDestinationHistorical(baseLf, FILE), baseLf);

  const candidateLf = buildForwardLf(baseLf, RECORDS);
  assert.equal(sha(candidateLf), FILE_PIN.candidate_source_lf_sha256);
  assert.notEqual(sha(baseLf), FILE_PIN.candidate_source_lf_sha256);
  assert.throws(() => assertPhysicalCandidate(baseRaw, FILE_PIN, candidateLf));
  assert.throws(() => assertPhysicalCandidate(baseLf, FILE_PIN, candidateLf));
  assert.throws(() => assertPhysicalCandidate(`${candidateLf}\n/* stray */\n`, FILE_PIN, candidateLf));

  const curRaw = applyVoiceScriptHistoryHistorical(fs.readFileSync(path.join(ROOT, FILE), "utf8"), FILE);
  assertPhysicalCandidate(curRaw, FILE_PIN, candidateLf);

  const revertedRaw = applyVoiceVaultDuplicateDestinationHistorical(curRaw, FILE);
  const isCrlfOwned = curRaw.includes(crlf(RECORDS[0].after));
  let expectedRaw = curRaw;
  for (const rec of RECORDS) {
    expectedRaw = expectedRaw.split(isCrlfOwned ? crlf(rec.after) : rec.after).join(isCrlfOwned ? crlf(rec.before) : rec.before);
  }
  assert.equal(revertedRaw, expectedRaw);
  assert.equal(lf(revertedRaw), baseLf);
  assert.equal(sha(lf(revertedRaw)), FILE_PIN.base_source_lf_sha256);
  assert.equal(applyVoiceVaultDuplicateDestinationHistorical(revertedRaw, FILE), revertedRaw);

  for (const [input, expected] of [
    [candidateLf, baseLf],
    [crlf(candidateLf), crlf(baseLf)],
    [crlf(lf(curRaw)), crlf(baseLf)],
  ]) {
    const reverted = applyVoiceVaultDuplicateDestinationHistorical(input, FILE);
    assert.equal(reverted, expected);
    assert.equal(lf(reverted), baseLf);
    assert.equal(sha(lf(reverted)), FILE_PIN.base_source_lf_sha256);
    assert.equal(applyVoiceVaultDuplicateDestinationHistorical(reverted, FILE), reverted);
  }
});

test("reverts LF/CRLF bundles while preserving external mixed EOL and special replacement tokens", () => {
  const bundleAfter = RECORDS.map((r) => r.after).join("\n");
  const bundleBefore = RECORDS.map((r) => r.before).join("\n");
  assert.equal(applyVoiceVaultDuplicateDestinationHistorical(bundleAfter, FILE), bundleBefore);
  assert.equal(applyVoiceVaultDuplicateDestinationHistorical(bundleBefore, FILE), bundleBefore);
  assert.equal(applyVoiceVaultDuplicateDestinationHistorical(crlf(bundleAfter), FILE), crlf(bundleBefore));
  assert.equal(applyVoiceVaultDuplicateDestinationHistorical(crlf(bundleBefore), FILE), crlf(bundleBefore));

  const prefix = "/* head $$ $& $1 $' */\r\nfunction keepLf() {\n  return 1;\r\n}\n";
  const gap = "\r\n  /* gap $$ $1 $` */\n  const keep = 2;\r\n";
  const suffix = "\r\n/* tail $$ $& */\n";
  const mixedAfterLf = prefix + RECORDS.map((r) => r.after).join(gap) + suffix;
  const mixedBeforeLf = prefix + RECORDS.map((r) => r.before).join(gap) + suffix;
  const mixedAfterCrlf = prefix + RECORDS.map((r) => crlf(r.after)).join(gap) + suffix;
  const mixedBeforeCrlf = prefix + RECORDS.map((r) => crlf(r.before)).join(gap) + suffix;
  assert.equal(applyVoiceVaultDuplicateDestinationHistorical(mixedAfterLf, FILE), mixedBeforeLf);
  assert.equal(applyVoiceVaultDuplicateDestinationHistorical(mixedAfterCrlf, FILE), mixedBeforeCrlf);
  assert.equal(applyVoiceVaultDuplicateDestinationHistorical(mixedBeforeLf, FILE), mixedBeforeLf);
});

test("enforces type guards, empty strings, foreign/normalized paths, and no-signal identity", () => {
  const fullAfter = RECORDS.map((r) => r.after).join("\n");
  for (const bad of [null, undefined, 123, {}, [], true, new String("x")]) {
    assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(bad, FILE), TYPE_RE);
    assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(bad, "other.js"), TYPE_RE);
    assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical("", bad), TYPE_RE);
  }
  for (const f of [FILE, "static/portal/portal-i18n.js", "unknown.js"]) {
    assert.strictEqual(applyVoiceVaultDuplicateDestinationHistorical("", f), "");
  }
  const foreignPaths = [
    "static/portal/portal.js", "static/portal/portal-i18n.js", "STATIC/portal/integration.js",
    "./static/portal/integration.js", "static\\portal\\integration.js", "static/portal/integration.js ",
    "__proto__", "constructor",
  ];
  for (const badPath of foreignPaths) {
    assert.strictEqual(applyVoiceVaultDuplicateDestinationHistorical(fullAfter, badPath), fullAfter);
  }
  const noSignal = [
    RECORDS.map((r) => r.before).join("\n"),
    'const keepCopy = "Đã nhân bản Voice Vault riêng tư.";',
    'const keepAction = "voice-vault-duplicate";',
  ].join("\n") + "\n";
  assert.strictEqual(applyVoiceVaultDuplicateDestinationHistorical(noSignal, FILE), noSignal);
});

test("rejects partial, missing, reordered, and duplicate postimages across LF and CRLF", () => {
  const fullAfter = RECORDS.map((r) => r.after).join("\n");
  for (let i = 0; i < RECORDS.length; i += 1) {
    const leaveOneOut = RECORDS.filter((_, j) => j !== i).map((r) => r.after).join("\n");
    const oneBefore = RECORDS.map((r, j) => (j === i ? r.before : r.after)).join("\n");
    const dupOne = RECORDS.map((r, j) => (j === i ? `${r.after}\n${r.after}` : r.after)).join("\n");
    const dupMixed = RECORDS.map((r, j) => (j === i ? `${r.after}\n${crlf(r.after)}` : r.after)).join("\n");
    for (const s of [
      RECORDS[i].after, crlf(RECORDS[i].after), leaveOneOut, crlf(leaveOneOut),
      oneBefore, crlf(oneBefore), dupOne, crlf(dupOne), dupMixed,
    ]) {
      assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(s, FILE), FAIL_RE);
    }
  }
  for (let i = 0; i < RECORDS.length - 1; i += 1) {
    const swapped = [...RECORDS];
    [swapped[i], swapped[i + 1]] = [swapped[i + 1], swapped[i]];
    const swappedLf = swapped.map((r) => r.after).join("\n");
    assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(swappedLf, FILE), FAIL_RE);
    assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(crlf(swappedLf), FILE), FAIL_RE);
  }
  assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(`${fullAfter}\n${fullAfter}`, FILE), FAIL_RE);
});

test("rejects altered, truncated, and stray residual C04 signals", () => {
  const mutants = [
    [0, mutateExact(RECORDS[0].after, "showDuplicatedVoiceVault", "showAltVoiceVault")],
    [0, mutateExact(RECORDS[0].after, "voiceStudioSessionEpoch", "altSessionEpoch")],
    [0, mutateExact(RECORDS[0].after, "window.history.pushState", "window.history.replaceState")],
    [0, mutateExact(RECORDS[0].after, 'voiceStudioReadState: "loading"', 'voiceStudioReadState: "ready"')],
    [0, mutateExact(RECORDS[0].after, 'voiceStudioActionFeedbackText("voice-vault-duplicate"', 'voiceStudioActionFeedbackText("voice-vault-alt"')],
    [0, RECORDS[0].after.split("\n").slice(0, -2).join("\n")],
    [1, mutateExact(RECORDS[1].after, "duplicateSessionEpoch", "altSessionEpoch")],
    [1, mutateExact(RECORDS[1].after, '"voice-vault-duplicate"', '"voice-vault-alt"')],
    [1, RECORDS[1].after.split("\n").slice(0, -1).join("\n")],
    [2, mutateExact(RECORDS[2].after, "showDuplicatedVoiceVault", "showAltVoiceVault")],
    [2, mutateExact(RECORDS[2].after, "duplicateSessionEpoch", "altSessionEpoch")],
    [2, mutateExact(RECORDS[2].after, "result.message", "result.title")],
    [2, RECORDS[2].after.split("\n").slice(0, -1).join("\n")],
  ];
  for (const [idx, mutant] of mutants) {
    const bundled = RECORDS.map((r, j) => (j === idx ? mutant : r.after)).join("\n");
    assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(mutant, FILE), FAIL_RE);
    assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(bundled, FILE), FAIL_RE);
  }
  const fullAfter = RECORDS.map((r) => r.after).join("\n");
  for (const stray of [
    'showDuplicatedVoiceVault("v1", "/voice-studio", 1, "x");',
    "const duplicateSessionEpoch = voiceStudioSessionEpoch;",
    'const s = action === "voice-vault-duplicate" ? voiceStudioSessionEpoch : null;',
    "const isCurrent = (expectedPath, portal) => sessionEpoch === voiceStudioSessionEpoch;",
    'voiceStudioActionFeedbackText("voice-vault-duplicate", message || "x");',
  ]) {
    assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(`${fullAfter}\n${stray}\n`, FILE), FAIL_RE);
  }
});

test("rejects mixed EOL inside owned records and across the 3 owned records", () => {
  for (let idx = 0; idx < RECORDS.length; idx += 1) {
    const rec = RECORDS[idx];
    for (const mutant of [
      replaceNth(rec.after, "\n", 0, "\r\n"),
      replaceNth(crlf(rec.after), "\r\n", 0, "\n"),
      replaceNth(rec.after, "\n", 0, "\r"),
      replaceNth(rec.after, "\n", 0, "\r\r\n"),
    ]) {
      assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(mutant, FILE), FAIL_RE);
      assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(RECORDS.map((r, j) => (j === idx ? mutant : r.after)).join("\n"), FILE), FAIL_RE);
    }
  }
  for (let i = 0; i < RECORDS.length; i += 1) {
    assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(RECORDS.map((r, j) => (j === i ? crlf(r.after) : r.after)).join("\n"), FILE), FAIL_RE);
    assert.throws(() => applyVoiceVaultDuplicateDestinationHistorical(RECORDS.map((r, j) => (j === i ? r.after : crlf(r.after))).join("\n"), FILE), FAIL_RE);
  }
});

test("pins immutable fixture sha256, metadata, file pin, 3 records, no old-helper import, and rejects tampered fixtures", () => {
  assert.equal(FIXTURE_SHA256, "966202288aa3898dd06286aa138d4357cd28a17bfad0d91287e614516e229e3b");
  assert.equal(FIXTURE_BYTES, 5474);
  assert.equal(SCHEMA_VERSION, "c04-duplicate-destination-history.v1");
  assert.equal(SPEC_ID, "STEP6-ISOLATED-DELTA/C04-DUPLICATE-DESTINATION-FEEDBACK");
  assert.equal(BASE_SHA, "677f9334055c6166f9a6f056b7be103ff06bb0ee");
  assert.equal(APPLICATION_PROPOSAL_SHA256, "219417157ffc7a97ce0553a6c6d63ed1a9d88d08dfa12400d35d7471779f99c2");
  assert.equal(FILE, "static/portal/integration.js");
  assert.equal(BASE_SOURCE_LF_SHA256, "756dca6bc2f2c0cbe9552320024c490c7d7b3d5f81a8867f5b252e1a0e0b47fd");
  assert.equal(CANDIDATE_SOURCE_LF_SHA256, "73aafafde56d8df0ef137b85dcceda454ec4fc90188ba61c832435b4a181ec49");
  assert.equal(Object.isFrozen(FILE_PINS), true);
  assert.equal(Object.isFrozen(FILE_PIN), true);
  assert.equal(Object.isFrozen(FILE_PIN.record_ids), true);
  assert.equal(Object.isFrozen(RECORDS), true);
  assert.equal(Object.isFrozen(RECORD_PINS), true);
  assert.throws(() => { RECORDS.push({}); }, TypeError);
  assert.throws(() => { FILE_PIN.record_ids[0] = "tampered"; }, TypeError);
  for (const rec of RECORDS) {
    assert.equal(Object.isFrozen(rec), true);
    assert.throws(() => { rec.after = "tampered"; }, TypeError);
  }
  const helperSrc = fs.readFileSync(path.join(ROOT, HELPER_FILE), "utf8");
  assert.equal(/from\s+["']\./.test(helperSrc), false);
  const rawFixture = fs.readFileSync(path.join(ROOT, FIXTURE_FILE), "utf8");
  assert.equal(rawFixture.includes("\r"), false);
  assert.equal(Buffer.byteLength(rawFixture, "utf8"), FIXTURE_BYTES);
  assert.equal(sha(rawFixture), FIXTURE_SHA256);
  const parsed = JSON.parse(rawFixture);
  assert.equal(parsed.files.length, FILE_PINS.length);
  assert.equal(parsed.files[0].file, FILE_PIN.file);
  assert.equal(parsed.files[0].base_source_lf_sha256, FILE_PIN.base_source_lf_sha256);
  assert.equal(parsed.files[0].candidate_source_lf_sha256, FILE_PIN.candidate_source_lf_sha256);
  assert.deepEqual(parsed.files[0].record_ids, [...FILE_PIN.record_ids]);
  assert.equal(parsed.records.length, RECORDS.length);
  for (let i = 0; i < RECORDS.length; i += 1) {
    assert.equal(parsed.records[i].id, RECORDS[i].id);
    assert.equal(parsed.records[i].file, RECORDS[i].file);
    assert.equal(sha(parsed.records[i].before), RECORDS[i].before_sha256);
    assert.equal(sha(parsed.records[i].after), RECORDS[i].after_sha256);
  }
  assert.equal(parsePinnedVoiceVaultDuplicateDestinationFixture(rawFixture).length, 3);
  for (const t of [
    mutateExact(rawFixture, SCHEMA_VERSION, "c04-duplicate-destination-history.v2"),
    mutateExact(rawFixture, SPEC_ID, "STEP6-ISOLATED-DELTA/TAMPERED"),
    mutateExact(rawFixture, BASE_SHA, "0".repeat(40)),
    mutateExact(rawFixture, APPLICATION_PROPOSAL_SHA256, "f".repeat(64)),
    mutateExact(rawFixture, FILE_PIN.base_source_lf_sha256, "a".repeat(64)),
    mutateExact(rawFixture, FILE_PIN.candidate_source_lf_sha256, "b".repeat(64)),
    mutateExact(rawFixture, "C04-duplicate-helper", "C04-duplicate-tampered"),
    mutateExact(rawFixture, "C04-duplicate-snapshot", "C04-snap-tampered"),
    mutateExact(rawFixture, "C04-duplicate-callsite", "C04-call-tampered"),
    crlf(rawFixture), `${rawFixture}\n`, "{}", "not-json\n",
  ]) {
    assert.throws(() => parsePinnedVoiceVaultDuplicateDestinationFixture(t), FAIL_RE);
  }
  for (const bad of [null, undefined, 123, {}, [], new String("x")]) {
    assert.throws(() => parsePinnedVoiceVaultDuplicateDestinationFixture(bad), TYPE_RE);
  }
});
