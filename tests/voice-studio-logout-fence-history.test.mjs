import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  AFTER, BEFORE, FAIL, FILE, voiceStudioLogoutFenceHistoricalSource,
} from "./helpers/voice-studio-logout-fence-historical.mjs";
import {
  applyWorkspaceDraftResumeCopyHistorical,
} from "./helpers/workspace-draft-resume-copy-historical.mjs";
import {
  applyWorkspaceDraftStableResumeHistorical,
} from "./helpers/workspace-draft-stable-resume-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_SHA = "8940bdab53d43ecb89346f596de1ffcabee64a6b";
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const FAIL_RE = { name: "Error", message: new RegExp(`^${escapeRegExp(FAIL)}`) };
const TYPE_RE = { name: "TypeError", message: new RegExp(`^${escapeRegExp(FAIL)}`) };
const lf = (s) => s.replace(/\r\n/g, "\n");
const crlf = (s) => lf(s).replace(/\n/g, "\r\n");
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const gitBase = (f) => execFileSync("git", ["show", `${BASE_SHA}:${f}`], {
  cwd: ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024,
});
const countSub = (text, sub) => text.split(sub).length - 1;

test("physical integration.js matches BASE plus single Voice logout increment and inverse restores BASE", () => {
  const baseRaw = gitBase(FILE);
  const baseLf = lf(baseRaw);
  assert.equal(countSub(baseLf, BEFORE), 1, "BASE must contain exact single BEFORE block");
  assert.equal(countSub(baseLf, AFTER), 0, "BASE must not already contain AFTER block");
  assert.equal(voiceStudioLogoutFenceHistoricalSource(baseRaw, FILE), baseRaw);
  assert.equal(voiceStudioLogoutFenceHistoricalSource(baseLf, FILE), baseLf);

  const curRaw = applyWorkspaceDraftStableResumeHistorical(
    applyWorkspaceDraftResumeCopyHistorical(
      fs.readFileSync(path.join(ROOT, FILE), "utf8"),
      FILE,
    ),
    FILE,
  );
  const curLf = lf(curRaw);
  const expectedCurLf = baseLf.split(BEFORE).join(AFTER);
  assert.equal(curLf, expectedCurLf);
  assert.equal(sha(curLf), sha(expectedCurLf));

  const revertedRaw = voiceStudioLogoutFenceHistoricalSource(curRaw, FILE);
  const isCrlfOwned = curRaw.includes(crlf(AFTER));
  const expectedRaw = isCrlfOwned ? curRaw.split(crlf(AFTER)).join(crlf(BEFORE)) : curRaw.split(AFTER).join(BEFORE);
  assert.equal(revertedRaw, expectedRaw);
  assert.equal(lf(revertedRaw), baseLf);
  assert.equal(sha(lf(revertedRaw)), sha(baseLf));
  assert.equal(voiceStudioLogoutFenceHistoricalSource(revertedRaw, FILE), revertedRaw);
});

test("reverts exact LF and CRLF postimages, preserves baseline idempotence and external mixed EOL", () => {
  assert.equal(voiceStudioLogoutFenceHistoricalSource(AFTER, FILE), BEFORE);
  assert.equal(voiceStudioLogoutFenceHistoricalSource(BEFORE, FILE), BEFORE);
  assert.equal(voiceStudioLogoutFenceHistoricalSource(crlf(AFTER), FILE), crlf(BEFORE));
  assert.equal(voiceStudioLogoutFenceHistoricalSource(crlf(BEFORE), FILE), crlf(BEFORE));

  const prefix = "let voiceStudioSessionEpoch = 0;\r\nfunction keepMixed() { return voiceStudioSessionEpoch; }\n";
  const suffix = "\n      if (action === \"start-telegram-link\") {\r\n        ++voiceStudioSessionEpoch;\n      }";
  assert.equal(voiceStudioLogoutFenceHistoricalSource(prefix + AFTER + suffix, FILE), prefix + BEFORE + suffix);
  assert.equal(
    voiceStudioLogoutFenceHistoricalSource(prefix + crlf(AFTER) + suffix, FILE),
    prefix + crlf(BEFORE) + suffix,
  );
  assert.equal(voiceStudioLogoutFenceHistoricalSource(prefix + BEFORE + suffix, FILE), prefix + BEFORE + suffix);
});

test("preserves foreign files, empty input, authentic baseline without Voice in logout, and checks types", () => {
  assert.equal(voiceStudioLogoutFenceHistoricalSource("", FILE), "");
  assert.equal(voiceStudioLogoutFenceHistoricalSource(AFTER, "static/portal/portal.js"), AFTER);
  const altered = AFTER.replace("++canonicalSessionEpoch;", "++alteredEpoch;");
  assert.equal(voiceStudioLogoutFenceHistoricalSource(altered, "static/portal/portal.js"), altered);

  const unrelatedVoice = [
    "let voiceStudioSessionEpoch = 1;",
    BEFORE,
    '      if (action === "start-telegram-link") {',
    "        ++voiceStudioSessionEpoch;",
    "      }",
  ].join("\n");
  assert.equal(voiceStudioLogoutFenceHistoricalSource(unrelatedVoice, FILE), unrelatedVoice);

  for (const bad of [null, undefined, 123, {}]) {
    assert.throws(() => voiceStudioLogoutFenceHistoricalSource(bad, FILE), TYPE_RE);
    assert.throws(() => voiceStudioLogoutFenceHistoricalSource(bad, "other.js"), TYPE_RE);
    assert.throws(() => voiceStudioLogoutFenceHistoricalSource("", bad), TYPE_RE);
  }
});

test("rejects altered owned counters retaining Voice identifier and stray Voice in logout", () => {
  const alteredCases = [
    AFTER.replace("++voiceStudioSessionEpoch;", "voiceStudioSessionEpoch += 1;"),
    AFTER.replace("++voiceStudioSessionEpoch;", "++voiceStudioSessionEpoch; // altered"),
    AFTER.replace("++canonicalSessionEpoch;", "++canonicalSessionEpochAltered;"),
    `${AFTER}\n        ++voiceStudioSessionEpoch;\n      if (action === "start-telegram-link") {}`,
  ];
  for (const sample of alteredCases) {
    assert.throws(() => voiceStudioLogoutFenceHistoricalSource(sample, FILE), FAIL_RE);
  }
});

test("rejects duplicate postimages across LF and CRLF", () => {
  for (const sample of [`${AFTER}\n${AFTER}`, `${crlf(AFTER)}\r\n${crlf(AFTER)}`, `${AFTER}\n${crlf(AFTER)}`]) {
    assert.throws(() => voiceStudioLogoutFenceHistoricalSource(sample, FILE), FAIL_RE);
  }
});

test("rejects partial owned postimages and canonical-to-Voice fragments with missing or changed header", () => {
  const lines = AFTER.split("\n");
  const partialWithHeader = [
    lines.filter((line) => !line.includes("publicAuthInterfaceLocale")).join("\n"),
    lines.filter((line) => !line.includes("clearSessionScopedTransientDrafts")).join("\n"),
    lines.filter((line) => !line.includes("canonicalSessionEpoch")).join("\n"),
    lines.filter((line) => !line.includes("adminManualTopupHydrationEpoch")).join("\n"),
  ];
  const fragmentCases = [
    lines.slice(1).join("\n"),
    AFTER.replace('"auth-logout"', '"auth-logout-changed"'),
    "        ++canonicalSessionEpoch;\n        ++voiceStudioSessionEpoch;",
    "        ++canonicalSessionEpoch;\r\n        ++voiceStudioSessionEpoch;",
  ];
  for (const sample of [...partialWithHeader, ...fragmentCases]) {
    assert.throws(() => voiceStudioLogoutFenceHistoricalSource(sample, FILE), FAIL_RE);
  }
});

test("rejects mixed EOL inside the owned block", () => {
  const mixedHeaderLf = AFTER.replace("{\n", "{\r\n");
  const mixedInnerLf = AFTER.replace("\n        ++voiceStudioSessionEpoch;", "\r\n        ++voiceStudioSessionEpoch;");
  const mixedInnerCrlf = crlf(AFTER).replace("\r\n        ++voiceStudioSessionEpoch;", "\n        ++voiceStudioSessionEpoch;");
  for (const sample of [mixedHeaderLf, mixedInnerLf, mixedInnerCrlf]) {
    assert.throws(() => voiceStudioLogoutFenceHistoricalSource(sample, FILE), FAIL_RE);
  }
});
