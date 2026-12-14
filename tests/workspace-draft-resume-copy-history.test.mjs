import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { applyVoiceVaultDuplicateDestinationHistorical } from "./helpers/voice-vault-duplicate-destination-historical.mjs";
import { applyVoiceScriptHistoryHistorical } from "./helpers/voice-script-history-historical.mjs";
import {
  APPLICATION_PROPOSAL_SHA256, BASE_SHA, FAIL, FILE_PINS, FIXTURE_FILE, FIXTURE_SHA256,
  RECORDS, SCHEMA_VERSION, SPEC_ID, applyWorkspaceDraftResumeCopyHistorical,
  parsePinnedWorkspaceDraftResumeCopyFixture,
} from "./helpers/workspace-draft-resume-copy-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [INT_PIN, I18N_PIN] = FILE_PINS;
const INT_FILE = INT_PIN.file;
const I18N_FILE = I18N_PIN.file;
const INT_RECS = RECORDS.slice(0, 6);
const DICT_REC = RECORDS[6];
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
  assert.equal(rawLf, candidateLf, `${pin.file}: physical file must match forward candidate`);
  assert.equal(sha(rawLf), pin.candidate_source_lf_sha256, `${pin.file}: physical sha256 mismatch`);
}

test("git BASE forward 7 records reaches physical integration.js & portal-i18n.js before inverse; wrong physical 8b3a/a778 fails", () => {
  for (const pin of FILE_PINS) {
    const fileRecs = RECORDS.filter((rec) => rec.file === pin.file);
    const baseRaw = gitBase(pin.file);
    const baseLf = lf(baseRaw);
    assert.equal(sha(baseLf), pin.base_source_lf_sha256);
    assert.equal(applyWorkspaceDraftResumeCopyHistorical(baseRaw, pin.file), baseRaw);
    assert.equal(applyWorkspaceDraftResumeCopyHistorical(baseLf, pin.file), baseLf);

    const candidateLf = buildForwardLf(baseLf, fileRecs);
    assert.equal(sha(candidateLf), pin.candidate_source_lf_sha256);
    assert.notEqual(sha(baseLf), pin.candidate_source_lf_sha256);
    assert.throws(() => assertPhysicalCandidate(baseRaw, pin, candidateLf));
    assert.throws(() => assertPhysicalCandidate(baseLf, pin, candidateLf));

    const curRaw = applyVoiceScriptHistoryHistorical(fs.readFileSync(path.join(ROOT, pin.file), "utf8"), pin.file);
    const peeledRaw = applyVoiceVaultDuplicateDestinationHistorical(curRaw, pin.file);
    if (pin.file === I18N_FILE) assert.strictEqual(peeledRaw, curRaw);
    assertPhysicalCandidate(peeledRaw, pin, candidateLf);

    const revertedRaw = applyWorkspaceDraftResumeCopyHistorical(peeledRaw, pin.file);
    const isCrlfOwned = peeledRaw.includes(crlf(fileRecs[0].after));
    let expectedRaw = peeledRaw;
    for (const rec of fileRecs) {
      expectedRaw = expectedRaw.split(isCrlfOwned ? crlf(rec.after) : rec.after).join(isCrlfOwned ? crlf(rec.before) : rec.before);
    }
    assert.equal(revertedRaw, expectedRaw);
    assert.equal(applyWorkspaceDraftResumeCopyHistorical(curRaw, pin.file), expectedRaw);
    assert.equal(lf(revertedRaw), baseLf);
    assert.equal(sha(lf(revertedRaw)), pin.base_source_lf_sha256);
    assert.equal(applyWorkspaceDraftResumeCopyHistorical(revertedRaw, pin.file), revertedRaw);

    for (const [input, expected] of [
      [candidateLf, baseLf],
      [crlf(candidateLf), crlf(baseLf)],
      [crlf(lf(peeledRaw)), crlf(baseLf)],
    ]) {
      const reverted = applyWorkspaceDraftResumeCopyHistorical(input, pin.file);
      assert.equal(reverted, expected);
      assert.equal(lf(reverted), baseLf);
      assert.equal(sha(lf(reverted)), pin.base_source_lf_sha256);
      assert.equal(applyWorkspaceDraftResumeCopyHistorical(reverted, pin.file), reverted);
    }
  }
});

test("reverts LF/CRLF bundles for both files while preserving external mixed EOL and special replacement tokens", () => {
  const intAfter = INT_RECS.map((r) => r.after).join("");
  const intBefore = INT_RECS.map((r) => r.before).join("");
  assert.equal(applyWorkspaceDraftResumeCopyHistorical(intAfter, INT_FILE), intBefore);
  assert.equal(applyWorkspaceDraftResumeCopyHistorical(intBefore, INT_FILE), intBefore);
  assert.equal(applyWorkspaceDraftResumeCopyHistorical(crlf(intAfter), INT_FILE), crlf(intBefore));
  assert.equal(applyWorkspaceDraftResumeCopyHistorical(crlf(intBefore), INT_FILE), crlf(intBefore));

  const prefix = "/* head $$ $& $1 */\r\nfunction keepLf() {\n  return 1;\r\n}\n";
  const gap = "\n  /* gap $$ $1 */\r\n  const keep = 2;\n";
  const suffix = "\r\n/* tail $$ $& */\n";
  const mixedAfterLf = prefix + INT_RECS.map((r) => r.after).join(gap) + suffix;
  const mixedBeforeLf = prefix + INT_RECS.map((r) => r.before).join(gap) + suffix;
  const mixedAfterCrlf = prefix + INT_RECS.map((r) => crlf(r.after)).join(gap) + suffix;
  const mixedBeforeCrlf = prefix + INT_RECS.map((r) => crlf(r.before)).join(gap) + suffix;
  assert.equal(applyWorkspaceDraftResumeCopyHistorical(mixedAfterLf, INT_FILE), mixedBeforeLf);
  assert.equal(applyWorkspaceDraftResumeCopyHistorical(mixedAfterCrlf, INT_FILE), mixedBeforeCrlf);
  assert.equal(applyWorkspaceDraftResumeCopyHistorical(mixedBeforeLf, INT_FILE), mixedBeforeLf);
  assert.equal(applyWorkspaceDraftResumeCopyHistorical(prefix + DICT_REC.after + suffix, I18N_FILE), prefix + DICT_REC.before + suffix);
  assert.equal(applyWorkspaceDraftResumeCopyHistorical(prefix + crlf(DICT_REC.after) + suffix, I18N_FILE), prefix + crlf(DICT_REC.before) + suffix);
  assert.equal(applyWorkspaceDraftResumeCopyHistorical(prefix + DICT_REC.before + suffix, I18N_FILE), prefix + DICT_REC.before + suffix);
});

test("enforces type guards, empty strings, foreign/normalized paths, cross-file isolation, and no-signal identity", () => {
  const fullIntAfter = INT_RECS.map((r) => r.after).join("");
  for (const bad of [null, undefined, 123, {}, [], true, new String("x")]) {
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(bad, INT_FILE), TYPE_RE);
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(bad, I18N_FILE), TYPE_RE);
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(bad, "other.js"), TYPE_RE);
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical("", bad), TYPE_RE);
  }
  for (const f of [INT_FILE, I18N_FILE, "unknown.js"]) {
    assert.strictEqual(applyWorkspaceDraftResumeCopyHistorical("", f), "");
  }
  const foreignPaths = [
    "static/portal/portal.js", "STATIC/portal/integration.js", "./static/portal/integration.js",
    "static\\portal\\integration.js", "static/portal/integration.js ", "__proto__", "constructor",
  ];
  for (const badPath of foreignPaths) {
    assert.strictEqual(applyWorkspaceDraftResumeCopyHistorical(fullIntAfter, badPath), fullIntAfter);
    assert.strictEqual(applyWorkspaceDraftResumeCopyHistorical(DICT_REC.after, badPath), DICT_REC.after);
  }
  assert.strictEqual(applyWorkspaceDraftResumeCopyHistorical(fullIntAfter, I18N_FILE), fullIntAfter);
  assert.strictEqual(applyWorkspaceDraftResumeCopyHistorical(DICT_REC.after, INT_FILE), DICT_REC.after);
  const noSignalInt = `${INT_RECS.map((r) => r.before).join("\n")}\nlet workspaceDraftResumeRequestEpoch = 0;\n`;
  const noSignalI18n = '  const KEEP = { "workspaceDrafts.save.invalidId": "x" };\n  verifyEqualKeysets();\n';
  assert.strictEqual(applyWorkspaceDraftResumeCopyHistorical(noSignalInt, INT_FILE), noSignalInt);
  assert.strictEqual(applyWorkspaceDraftResumeCopyHistorical(noSignalI18n, I18N_FILE), noSignalI18n);
});

test("rejects partial, missing, reordered, and duplicate postimages across LF and CRLF", () => {
  const fullIntAfter = INT_RECS.map((r) => r.after).join("");
  for (let i = 0; i < INT_RECS.length; i += 1) {
    const leaveOneOut = INT_RECS.filter((_, j) => j !== i).map((r) => r.after).join("");
    const oneBefore = INT_RECS.map((r, j) => (j === i ? r.before : r.after)).join("");
    const dupOne = INT_RECS.map((r, j) => (j === i ? r.after + r.after : r.after)).join("");
    const dupMixed = INT_RECS.map((r, j) => (j === i ? r.after + crlf(r.after) : r.after)).join("");
    for (const s of [
      INT_RECS[i].after, crlf(INT_RECS[i].after), leaveOneOut, crlf(leaveOneOut),
      oneBefore, crlf(oneBefore), dupOne, crlf(dupOne), dupMixed,
    ]) {
      assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(s, INT_FILE), FAIL_RE);
    }
  }
  for (let i = 0; i < INT_RECS.length - 1; i += 1) {
    const swapped = [...INT_RECS];
    [swapped[i], swapped[i + 1]] = [swapped[i + 1], swapped[i]];
    const swappedLf = swapped.map((r) => r.after).join("");
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(swappedLf, INT_FILE), FAIL_RE);
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(crlf(swappedLf), INT_FILE), FAIL_RE);
  }
  for (const s of [`${DICT_REC.after}${DICT_REC.after}`, `${crlf(DICT_REC.after)}${crlf(DICT_REC.after)}`, `${DICT_REC.after}${crlf(DICT_REC.after)}`]) {
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(s, I18N_FILE), FAIL_RE);
  }
  assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(`${fullIntAfter}${fullIntAfter}`, INT_FILE), FAIL_RE);
});

test("rejects altered, truncated, single-line no-LF, and stray residual C12 signals", () => {
  const intMutants = [
    [0, mutateExact(INT_RECS[0].after, "workspaceDrafts.resume.", "workspaceDrafts.other.")],
    [0, mutateExact(INT_RECS[0].after, "workspaceDrafts.save.", "workspaceDrafts.mutated.")],
    [0, INT_RECS[0].after.split("\n").slice(0, -3).join("\n") + "\n"],
    [1, mutateExact(INT_RECS[1].after, '"workspace-draft-resume"', '"workspace-draft-changed"')],
    [2, mutateExact(INT_RECS[2].after, "featureMismatch", "featureMismatchAlt")],
    [3, mutateExact(INT_RECS[3].after, "!restored", "!restoredAlt")],
    [4, mutateExact(INT_RECS[4].after, "!reapplied", "!reappliedAlt")],
    [5, mutateExact(INT_RECS[5].after, "toast(", "notify(")],
  ];
  for (const idx of [1, 2, 3, 4, 5]) {
    intMutants.push([idx, mutateExact(INT_RECS[idx].after, "workspaceDraftResumeText", "otherResumeText")]);
    intMutants.push([idx, INT_RECS[idx].after.trimEnd()]);
  }
  for (const [idx, mutant] of intMutants) {
    const bundled = INT_RECS.map((r, j) => (j === idx ? mutant : r.after)).join("");
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(mutant, INT_FILE), FAIL_RE);
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(bundled, INT_FILE), FAIL_RE);
  }
  const fullIntAfter = INT_RECS.map((r) => r.after).join("");
  assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(`${fullIntAfter}\nworkspaceDraftResumeText("resumed", "x");`, INT_FILE), FAIL_RE);
  assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(`${fullIntAfter}\nconst s = "Không thể mở bản nháp này bằng công cụ hiện tại.";`, INT_FILE), FAIL_RE);
  for (const mutant of [
    mutateExact(DICT_REC.after, "WORKSPACE_DRAFT_RESUME_COPY_ROWS", "WORKSPACE_DRAFT_ALT_ROWS"),
    mutateExact(DICT_REC.after, "workspaceDrafts.resume.", "workspaceDrafts.other."),
    mutateExact(DICT_REC.after, "This draft cannot be opened with the current tool.", "Mutated tool copy."),
    mutateExact(DICT_REC.after, "无法使用当前工具打开此草稿。", "无法打开。"),
    mutateExact(DICT_REC.after, "  verifyEqualKeysets();\n", ""),
    DICT_REC.after.trimEnd(),
    `${DICT_REC.after}\nconst stray = "workspaceDrafts.resume.resumed";\n`,
  ]) {
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(mutant, I18N_FILE), FAIL_RE);
  }
});

test("rejects mixed EOL inside owned records and across the 6 integration owned records", () => {
  for (const idx of [0, 1]) {
    const rec = INT_RECS[idx];
    for (const mutant of [
      replaceNth(rec.after, "\n", 0, "\r\n"), replaceNth(crlf(rec.after), "\r\n", 0, "\n"),
      replaceNth(rec.after, "\n", 1, "\r"), replaceNth(rec.after, "\n", 1, "\r\r\n"),
    ]) {
      assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(mutant, INT_FILE), FAIL_RE);
      assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(INT_RECS.map((r, j) => (j === idx ? mutant : r.after)).join(""), INT_FILE), FAIL_RE);
    }
  }
  for (const idx of [2, 3, 4, 5]) {
    const rec = INT_RECS[idx];
    for (const mutant of [replaceNth(rec.after, "\n", 0, "\r"), replaceNth(rec.after, "\n", 0, "\r\r\n")]) {
      assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(mutant, INT_FILE), FAIL_RE);
      assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(INT_RECS.map((r, j) => (j === idx ? mutant : r.after)).join(""), INT_FILE), FAIL_RE);
    }
  }
  for (let i = 0; i < INT_RECS.length; i += 1) {
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(INT_RECS.map((r, j) => (j === i ? crlf(r.after) : r.after)).join(""), INT_FILE), FAIL_RE);
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(INT_RECS.map((r, j) => (j === i ? r.after : crlf(r.after))).join(""), INT_FILE), FAIL_RE);
  }
  for (const dictBadEol of [
    replaceNth(DICT_REC.after, "\n", 0, "\r\n"), replaceNth(crlf(DICT_REC.after), "\r\n", 1, "\n"),
    replaceNth(DICT_REC.after, "\n", 2, "\r"), replaceNth(DICT_REC.after, "\n", 2, "\r\r\n"),
  ]) {
    assert.throws(() => applyWorkspaceDraftResumeCopyHistorical(dictBadEol, I18N_FILE), FAIL_RE);
  }
});

test("pins immutable fixture sha256, metadata, 2 file pins, 7 records, and rejects tampered fixtures", () => {
  assert.equal(FIXTURE_SHA256, "0ffb3ef45219c838cb523a3a2757e00dde00e90637fa4f49edb009e4478850ef");
  assert.equal(SCHEMA_VERSION, "c12-resume-copy-history.v1");
  assert.equal(SPEC_ID, "STEP6-FINAL-LOCALE-AX/C12-RESUME-COPY");
  assert.equal(BASE_SHA, "d9675fdf93977195a7caecf765d4cec6de1c8975");
  assert.equal(APPLICATION_PROPOSAL_SHA256, "0804cee7c5dcf421d84946fffd94d827a5b792fd5a4bc019c9c951681ba0d403");
  assert.equal(INT_PIN.base_source_lf_sha256, "8b3a27303ef97830654b8e26d05fb136a40733fb6033316843219db8b0756e56");
  assert.equal(INT_PIN.candidate_source_lf_sha256, "756dca6bc2f2c0cbe9552320024c490c7d7b3d5f81a8867f5b252e1a0e0b47fd");
  assert.equal(I18N_PIN.base_source_lf_sha256, "a7786e2c5b4a960132f56ccc71f5b66eb5ccacedbc6b56828bd3a1fa636635c2");
  assert.equal(I18N_PIN.candidate_source_lf_sha256, "5255288ce281581c7d246efb8a8912913a25dac37d6b25622eaa300ff5b35197");
  const rawFixture = fs.readFileSync(path.join(ROOT, FIXTURE_FILE), "utf8");
  assert.equal(rawFixture.includes("\r"), false);
  assert.equal(rawFixture.endsWith("\n"), true);
  assert.equal(sha(rawFixture), FIXTURE_SHA256);
  const parsed = JSON.parse(rawFixture);
  assert.equal(parsed.files.length, FILE_PINS.length);
  for (let i = 0; i < FILE_PINS.length; i += 1) {
    assert.equal(parsed.files[i].file, FILE_PINS[i].file);
    assert.equal(parsed.files[i].base_source_lf_sha256, FILE_PINS[i].base_source_lf_sha256);
    assert.equal(parsed.files[i].candidate_source_lf_sha256, FILE_PINS[i].candidate_source_lf_sha256);
    assert.deepEqual(parsed.files[i].record_ids, [...FILE_PINS[i].record_ids]);
  }
  assert.equal(parsed.records.length, RECORDS.length);
  for (let i = 0; i < RECORDS.length; i += 1) {
    assert.equal(parsed.records[i].id, RECORDS[i].id);
    assert.equal(parsed.records[i].file, RECORDS[i].file);
    assert.equal(sha(parsed.records[i].before), RECORDS[i].before_sha256);
    assert.equal(sha(parsed.records[i].after), RECORDS[i].after_sha256);
  }
  assert.equal(parsePinnedWorkspaceDraftResumeCopyFixture(rawFixture).length, 7);
  for (const t of [
    mutateExact(rawFixture, SCHEMA_VERSION, "c12-resume-copy-history.v2"),
    mutateExact(rawFixture, SPEC_ID, "STEP6-FINAL-LOCALE-AX/TAMPERED"),
    mutateExact(rawFixture, BASE_SHA, "0".repeat(40)),
    mutateExact(rawFixture, APPLICATION_PROPOSAL_SHA256, "f".repeat(64)),
    mutateExact(rawFixture, INT_PIN.base_source_lf_sha256, "a".repeat(64)),
    mutateExact(rawFixture, "C12-resume-helper", "C12-resume-tampered"),
    mutateExact(rawFixture, "C12-resume-dictionary", "C12-dict-tampered"),
    crlf(rawFixture), `${rawFixture}\n`, "{}", "not-json\n",
  ]) {
    assert.throws(() => parsePinnedWorkspaceDraftResumeCopyFixture(t), FAIL_RE);
  }
  for (const bad of [null, undefined, 123, {}, [], new String("x")]) {
    assert.throws(() => parsePinnedWorkspaceDraftResumeCopyFixture(bad), TYPE_RE);
  }
});
