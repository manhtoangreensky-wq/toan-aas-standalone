import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  APPLICATION_PROPOSAL_SHA256,
  BASE_SHA,
  BASE_SOURCE_LF_SHA256,
  CANDIDATE_SOURCE_LF_SHA256,
  FAIL,
  FILE,
  FIXTURE_FILE,
  FIXTURE_SHA256,
  RECORDS,
  SCHEMA_VERSION,
  SPEC_ID,
  applyWorkspaceDraftStableResumeHistorical,
  parsePinnedWorkspaceDraftStableResumeFixture,
} from "./helpers/workspace-draft-stable-resume-historical.mjs";
import {
  applyWorkspaceDraftResumeCopyHistorical,
} from "./helpers/workspace-draft-resume-copy-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const [COUNTER_REC, BRANCH_REC] = RECORDS;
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

test("git BASE 9996 forward 2 records reaches candidate 8b3a and LF/CRLF inverse restores BASE 6407", () => {
  const baseRaw = gitBase(FILE);
  const baseLf = lf(baseRaw);
  assert.equal(sha(baseLf), BASE_SOURCE_LF_SHA256);
  assert.equal(applyWorkspaceDraftStableResumeHistorical(baseRaw, FILE), baseRaw);
  assert.equal(applyWorkspaceDraftStableResumeHistorical(baseLf, FILE), baseLf);

  for (const rec of RECORDS) {
    assert.equal(countSub(baseLf, rec.before), 1, `${rec.id}: BASE must contain exact single before block`);
    assert.equal(countSub(baseLf, rec.after), 0, `${rec.id}: BASE must not already contain after block`);
  }
  assert.ok(baseLf.indexOf(COUNTER_REC.before) + COUNTER_REC.before.length <= baseLf.indexOf(BRANCH_REC.before));

  const candidateLf = baseLf
    .split(COUNTER_REC.before).join(COUNTER_REC.after)
    .split(BRANCH_REC.before).join(BRANCH_REC.after);
  assert.equal(sha(candidateLf), CANDIDATE_SOURCE_LF_SHA256);

  const curRaw = applyWorkspaceDraftResumeCopyHistorical(
    fs.readFileSync(path.join(ROOT, FILE), "utf8"),
    FILE,
  );
  const curLf = lf(curRaw);
  assert.equal(curLf, candidateLf);
  assert.equal(sha(curLf), CANDIDATE_SOURCE_LF_SHA256);

  const revertedLf = applyWorkspaceDraftStableResumeHistorical(candidateLf, FILE);
  assert.equal(revertedLf, baseLf);
  assert.equal(sha(revertedLf), BASE_SOURCE_LF_SHA256);
  assert.equal(applyWorkspaceDraftStableResumeHistorical(revertedLf, FILE), revertedLf);

  const revertedPhysicalRaw = applyWorkspaceDraftStableResumeHistorical(curRaw, FILE);
  const isCrlfOwned = curRaw.includes(crlf(BRANCH_REC.after));
  const expectedPhysicalRaw = isCrlfOwned
    ? curRaw.split(crlf(COUNTER_REC.after)).join(crlf(COUNTER_REC.before)).split(crlf(BRANCH_REC.after)).join(crlf(BRANCH_REC.before))
    : curRaw.split(COUNTER_REC.after).join(COUNTER_REC.before).split(BRANCH_REC.after).join(BRANCH_REC.before);
  assert.equal(revertedPhysicalRaw, expectedPhysicalRaw);
  assert.equal(lf(revertedPhysicalRaw), baseLf);
  assert.equal(sha(lf(revertedPhysicalRaw)), BASE_SOURCE_LF_SHA256);
  assert.equal(applyWorkspaceDraftStableResumeHistorical(revertedPhysicalRaw, FILE), revertedPhysicalRaw);

  const expectedBaseCrlf = crlf(baseLf);
  for (const candidateCrlf of [crlf(candidateLf), crlf(curLf)]) {
    const revertedCrlf = applyWorkspaceDraftStableResumeHistorical(candidateCrlf, FILE);
    assert.equal(revertedCrlf, expectedBaseCrlf);
    assert.equal(lf(revertedCrlf), baseLf);
    assert.equal(sha(lf(revertedCrlf)), BASE_SOURCE_LF_SHA256);
    assert.equal(applyWorkspaceDraftStableResumeHistorical(revertedCrlf, FILE), revertedCrlf);
  }
});

test("reverts exact LF and CRLF pairs while preserving outside bytes, mixed EOL, and baseline idempotence", () => {
  const pairLf = `${COUNTER_REC.after}${BRANCH_REC.after}`;
  const basePairLf = `${COUNTER_REC.before}${BRANCH_REC.before}`;
  assert.equal(applyWorkspaceDraftStableResumeHistorical(pairLf, FILE), basePairLf);
  assert.equal(applyWorkspaceDraftStableResumeHistorical(basePairLf, FILE), basePairLf);
  assert.equal(applyWorkspaceDraftStableResumeHistorical(crlf(pairLf), FILE), crlf(basePairLf));
  assert.equal(applyWorkspaceDraftStableResumeHistorical(crlf(basePairLf), FILE), crlf(basePairLf));

  const prefix = "const keepHeader = 'raw\\r\\n';\r\nfunction keepBefore() {\n  ++canonicalSessionEpoch;\r\n  return portalHydrationEpoch;\n}\r\n";
  const middle = "\n  let unrelatedGap = 1;\r\n  if (action === \"workspace-draft-list\") {\r\n    ++workspaceDraftSessionEpoch;\n  }\r\n";
  const suffix = "\n      if (action === \"start-telegram-link\") {\r\n        ++portalHydrationEpoch;\n      }\r\n// exact trailing bytes";

  assert.equal(
    applyWorkspaceDraftStableResumeHistorical(prefix + COUNTER_REC.after + middle + BRANCH_REC.after + suffix, FILE),
    prefix + COUNTER_REC.before + middle + BRANCH_REC.before + suffix,
  );
  assert.equal(
    applyWorkspaceDraftStableResumeHistorical(prefix + crlf(COUNTER_REC.after) + middle + crlf(BRANCH_REC.after) + suffix, FILE),
    prefix + crlf(COUNTER_REC.before) + middle + crlf(BRANCH_REC.before) + suffix,
  );
  assert.equal(
    applyWorkspaceDraftStableResumeHistorical(prefix + COUNTER_REC.before + middle + BRANCH_REC.before + suffix, FILE),
    prefix + COUNTER_REC.before + middle + BRANCH_REC.before + suffix,
  );
});

test("enforces type guards and returns identity for empty, foreign files, and authentic no-signal code", () => {
  assert.equal(applyWorkspaceDraftStableResumeHistorical("", FILE), "");
  const pairLf = `${COUNTER_REC.after}${BRANCH_REC.after}`;
  const alteredCounter = mutateExact(COUNTER_REC.after, "workspaceDraftResumeRequestEpoch = 0;", "workspaceDraftResumeRequestEpoch = 1;");
  assert.equal(applyWorkspaceDraftStableResumeHistorical(pairLf, "static/portal/portal.js"), pairLf);
  assert.equal(applyWorkspaceDraftStableResumeHistorical(alteredCounter, "other.js"), alteredCounter);

  const unrelatedCode = [
    "let portalHydrationEpoch = 1;",
    COUNTER_REC.before,
    '      if (action === "workspace-draft-save") {',
    "        ++workspaceDraftSessionEpoch;",
    "        ++canonicalSessionEpoch;",
    "      }",
    BRANCH_REC.before,
    '      if (action === "start-telegram-link") {',
    "        ++portalHydrationEpoch;",
    "      }",
  ].join("\n");
  assert.equal(applyWorkspaceDraftStableResumeHistorical(unrelatedCode, FILE), unrelatedCode);

  for (const bad of [null, undefined, 123, {}]) {
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(bad, FILE), TYPE_RE);
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(bad, "other.js"), TYPE_RE);
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical("", bad), TYPE_RE);
  }
});

test("rejects missing records, wrong order, and duplicate postimages across LF and CRLF", () => {
  const missingAndOrderCases = [
    COUNTER_REC.after,
    crlf(COUNTER_REC.after),
    `${COUNTER_REC.after}${BRANCH_REC.before}`,
    `${crlf(COUNTER_REC.after)}${crlf(BRANCH_REC.before)}`,
    BRANCH_REC.after,
    crlf(BRANCH_REC.after),
    `${COUNTER_REC.before}${BRANCH_REC.after}`,
    `${crlf(COUNTER_REC.before)}${crlf(BRANCH_REC.after)}`,
    `${BRANCH_REC.after}${COUNTER_REC.after}`,
    `${crlf(BRANCH_REC.after)}${crlf(COUNTER_REC.after)}`,
  ];
  const duplicateCases = [
    `${COUNTER_REC.after}${COUNTER_REC.after}${BRANCH_REC.after}`,
    `${crlf(COUNTER_REC.after)}${crlf(COUNTER_REC.after)}${crlf(BRANCH_REC.after)}`,
    `${COUNTER_REC.after}${crlf(COUNTER_REC.after)}${BRANCH_REC.after}`,
    `${COUNTER_REC.after}${BRANCH_REC.after}${BRANCH_REC.after}`,
    `${crlf(COUNTER_REC.after)}${crlf(BRANCH_REC.after)}${crlf(BRANCH_REC.after)}`,
    `${COUNTER_REC.after}${BRANCH_REC.after}${crlf(BRANCH_REC.after)}`,
    `${COUNTER_REC.after}${BRANCH_REC.after}${COUNTER_REC.after}${BRANCH_REC.after}`,
  ];
  for (const sample of [...missingAndOrderCases, ...duplicateCases]) {
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(sample, FILE), FAIL_RE);
  }
});

test("rejects partial, altered, and stray C06 deltas for counter and branch records", () => {
  const counterMutants = [
    COUNTER_REC.after.split("\n").filter((l) => !l.includes("workspaceDraftSessionEpoch")).join("\n"),
    COUNTER_REC.after.split("\n").filter((l) => !l.includes("workspaceDraftHydrationEpoch")).join("\n"),
    COUNTER_REC.after.trimEnd(),
    mutateExact(COUNTER_REC.after, "workspaceDraftResumeRequestEpoch = 0;", "workspaceDraftResumeRequestEpoch = 1;"),
    mutateExact(COUNTER_REC.after, "workspaceDraftResumeRequestEpoch = 0;", "workspaceDraftResumeRequestEpoch = 0; // altered"),
    mutateExact(COUNTER_REC.after, "workspaceDraftHydrationEpoch = 0;", "workspaceDraftHydrationEpoch = 1;"),
    mutateExact(COUNTER_REC.after, "workspaceDraftSessionEpoch = 0;", "workspaceDraftSessionEpoch = 1;"),
  ];
  const branchMutants = [
    BRANCH_REC.after.split("\n").slice(1).join("\n"),
    mutateExact(BRANCH_REC.after, '"workspace-draft-resume"', '"workspace-draft-resume-changed"'),
    BRANCH_REC.after.split("\n").filter((l) => !l.includes("const resumeEpoch")).join("\n"),
    BRANCH_REC.after.split("\n").filter((l) => !l.includes("Object.freeze")).join("\n"),
    BRANCH_REC.after.split("\n").filter((l) => !l.includes("toast(")).join("\n"),
    BRANCH_REC.after.trimEnd(),
    mutateExact(BRANCH_REC.after, "++workspaceDraftResumeRequestEpoch", "workspaceDraftResumeRequestEpoch += 1"),
    mutateExact(BRANCH_REC.after, "portalDelta === 1", "portalDelta === 2"),
    mutateExact(BRANCH_REC.after, "destinationFormEdited = true;", "destinationFormEdited = false;"),
  ];
  const extraMutants = [
    `${COUNTER_REC.after}${BRANCH_REC.after}\nconst stray = workspaceDraftResumeRequestEpoch;`,
    `${COUNTER_REC.after}${BRANCH_REC.after}\nconst strayId = snapshotDraftId;`,
    `${COUNTER_REC.before}${mutateExact(BRANCH_REC.before, "await hydrate();", "++workspaceDraftSessionEpoch;\n        await hydrate();")}`,
    `${COUNTER_REC.before}${mutateExact(BRANCH_REC.before, "await hydrate();", "++canonicalSessionEpoch;\n        await hydrate();")}`,
  ];
  for (const sample of counterMutants) {
    assert.notEqual(sample, COUNTER_REC.after);
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(sample, FILE), FAIL_RE);
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(sample + BRANCH_REC.after, FILE), FAIL_RE);
  }
  for (const sample of branchMutants) {
    assert.notEqual(sample, BRANCH_REC.after);
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(sample, FILE), FAIL_RE);
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(COUNTER_REC.after + sample, FILE), FAIL_RE);
  }
  for (const sample of extraMutants) {
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(sample, FILE), FAIL_RE);
  }
});

test("rejects mixed EOL inside owned records and across the 2 owned records", () => {
  const mixedCounter = [
    mutateExact(COUNTER_REC.after, "workspaceDraftHydrationEpoch = 0;\n", "workspaceDraftHydrationEpoch = 0;\r\n"),
    mutateExact(crlf(COUNTER_REC.after), "workspaceDraftHydrationEpoch = 0;\r\n", "workspaceDraftHydrationEpoch = 0;\n"),
  ];
  const mixedBranch = [
    mutateExact(BRANCH_REC.after, "{\n", "{\r\n"),
    mutateExact(BRANCH_REC.after, "++workspaceDraftResumeRequestEpoch;\n", "++workspaceDraftResumeRequestEpoch;\r\n"),
    mutateExact(crlf(BRANCH_REC.after), "++workspaceDraftResumeRequestEpoch;\r\n", "++workspaceDraftResumeRequestEpoch;\n"),
  ];
  const mixedAcross = [
    `${COUNTER_REC.after}${crlf(BRANCH_REC.after)}`,
    `${crlf(COUNTER_REC.after)}${BRANCH_REC.after}`,
    `${COUNTER_REC.after}\n${crlf(BRANCH_REC.after)}`,
    `${crlf(COUNTER_REC.after)}\r\n${BRANCH_REC.after}`,
  ];
  for (const sample of mixedCounter) {
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(sample, FILE), FAIL_RE);
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(sample + BRANCH_REC.after, FILE), FAIL_RE);
  }
  for (const sample of mixedBranch) {
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(sample, FILE), FAIL_RE);
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(COUNTER_REC.after + sample, FILE), FAIL_RE);
  }
  for (const sample of mixedAcross) {
    assert.throws(() => applyWorkspaceDraftStableResumeHistorical(sample, FILE), FAIL_RE);
  }
});

test("pins immutable fixture sha256, spec metadata, record checksums, and rejects tampered fixtures", () => {
  assert.equal(FIXTURE_SHA256, "a999e532410cd0791e289a9c4cb67a4b3c6bfbba4323a80bff4a24abb1aef5a8");
  assert.equal(SCHEMA_VERSION, "c06-history.v1");
  assert.equal(SPEC_ID, "STEP6-ISOLATED-DELTA/C06-STABLE-RESUME");
  assert.equal(BASE_SHA, "9996727e44e584452c67b3f90b5e3af7cd4a9d2e");
  assert.equal(FILE, "static/portal/integration.js");
  assert.equal(APPLICATION_PROPOSAL_SHA256, "d33223a1d346960c373df12b4c649647f206a64318cf368f9d66d4167aba34bd");
  assert.equal(BASE_SOURCE_LF_SHA256, "6407eb141e41fc0b476562474a20eb3f53189319c299084e392864aa37c9b762");
  assert.equal(CANDIDATE_SOURCE_LF_SHA256, "8b3a27303ef97830654b8e26d05fb136a40733fb6033316843219db8b0756e56");

  const rawFixture = fs.readFileSync(path.join(ROOT, FIXTURE_FILE), "utf8");
  assert.equal(rawFixture.includes("\r"), false, "immutable fixture must use LF");
  assert.equal(rawFixture.endsWith("\n"), true, "immutable fixture must end with LF");
  assert.equal(sha(rawFixture), FIXTURE_SHA256);

  const parsed = JSON.parse(rawFixture);
  assert.equal(parsed.schema_version, SCHEMA_VERSION);
  assert.equal(parsed.spec_id, SPEC_ID);
  assert.equal(parsed.base_sha, BASE_SHA);
  assert.equal(parsed.file, FILE);
  assert.equal(parsed.application_proposal_sha256, APPLICATION_PROPOSAL_SHA256);
  assert.equal(parsed.base_source_lf_sha256, BASE_SOURCE_LF_SHA256);
  assert.equal(parsed.candidate_source_lf_sha256, CANDIDATE_SOURCE_LF_SHA256);
  assert.equal(parsed.records.length, 2);
  for (let i = 0; i < 2; i += 1) {
    assert.equal(parsed.records[i].id, RECORDS[i].id);
    assert.equal(parsed.records[i].file, RECORDS[i].file);
    assert.equal(parsed.records[i].before_sha256, RECORDS[i].before_sha256);
    assert.equal(parsed.records[i].after_sha256, RECORDS[i].after_sha256);
    assert.equal(sha(parsed.records[i].before), RECORDS[i].before_sha256);
    assert.equal(sha(parsed.records[i].after), RECORDS[i].after_sha256);
  }

  assert.equal(parsePinnedWorkspaceDraftStableResumeFixture(rawFixture).length, 2);
  for (const tampered of [
    mutateExact(rawFixture, SCHEMA_VERSION, "c06-history.v2"),
    mutateExact(rawFixture, SPEC_ID, "STEP6-ISOLATED-DELTA/C06-TAMPERED"),
    mutateExact(rawFixture, BASE_SHA, "0".repeat(40)),
    mutateExact(rawFixture, FILE, "static/portal/portal.js"),
    mutateExact(rawFixture, "C06-resume-counter", "C06-resume-tampered"),
    crlf(rawFixture),
    `${rawFixture}\n`,
  ]) {
    assert.throws(() => parsePinnedWorkspaceDraftStableResumeFixture(tampered), FAIL_RE);
  }
  for (const bad of [null, undefined, 123, {}]) {
    assert.throws(() => parsePinnedWorkspaceDraftStableResumeFixture(bad), TYPE_RE);
  }
});
