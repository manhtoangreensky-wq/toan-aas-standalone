// Finite historical compatibility adapter for STEP6-ISOLATED-DELTA/C05-D02. Never loaded by the app.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import {
  applyWorkspaceDraftResumeCopyHistorical,
} from "./workspace-draft-resume-copy-historical.mjs";
import {
  applyWorkspaceDraftStableResumeHistorical,
} from "./workspace-draft-stable-resume-historical.mjs";

export const FILE = "static/portal/integration.js";
export const FAIL = "Unreviewed Voice Studio logout fence";

const BEFORE_SHA256 = "8ae22d4845444f207007119e7b247e792db506a6009c4ff11436cd7e1f234462";
const AFTER_SHA256 = "2a12404ef3a542d18f90e7d6fc60dbbe03b9be7afc68ef6d4ac13fb084667011";

export const BEFORE = [
  '      if (action === "auth-logout") {',
  '        const logoutLocale = publicAuthInterfaceLocale();',
  '        clearSessionScopedTransientDrafts();',
  '        ++canonicalSessionEpoch;',
  '        ++adminManualTopupHydrationEpoch;',
].join("\n") + "\n";

export const AFTER = [
  '      if (action === "auth-logout") {',
  '        const logoutLocale = publicAuthInterfaceLocale();',
  '        clearSessionScopedTransientDrafts();',
  '        ++canonicalSessionEpoch;',
  '        ++voiceStudioSessionEpoch;',
  '        ++adminManualTopupHydrationEpoch;',
].join("\n") + "\n";

const BEFORE_CRLF = BEFORE.replace(/\n/g, "\r\n");
const AFTER_CRLF = AFTER.replace(/\n/g, "\r\n");

const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");
assert.equal(sha256(BEFORE), BEFORE_SHA256, `${FAIL}: before sha256 mismatch`);
assert.equal(sha256(AFTER), AFTER_SHA256, `${FAIL}: after sha256 mismatch`);

const LOGOUT_BRANCH_RE = /if\s*\(\s*action\s*===\s*["']auth-logout["']\s*\)\s*\{/g;
const NEXT_ACTION_RE = /if\s*\(\s*action\s*===\s*["']start-telegram-link["']\s*\)\s*\{/g;
const CANONICAL_TO_VOICE_RE = /\+\+canonicalSessionEpoch;[ \t]*(?:\r\n|\n|\r)?[ \t]*\+\+voiceStudioSessionEpoch;/;

function findOccurrences(text, sub) {
  const hits = [];
  let pos = 0;
  while (true) {
    const idx = text.indexOf(sub, pos);
    if (idx === -1) break;
    hits.push(idx);
    pos = idx + 1;
  }
  return hits;
}

function hasVoiceInLogoutBranch(source) {
  LOGOUT_BRANCH_RE.lastIndex = 0;
  let match;
  while ((match = LOGOUT_BRANCH_RE.exec(source)) !== null) {
    NEXT_ACTION_RE.lastIndex = match.index + match[0].length;
    const nextMatch = NEXT_ACTION_RE.exec(source);
    const branchEnd = nextMatch ? nextMatch.index : source.length;
    if (source.slice(match.index, branchEnd).includes("voiceStudioSessionEpoch")) {
      return true;
    }
  }
  return false;
}

export function voiceStudioLogoutFenceHistoricalSource(source, file) {
  if (typeof source !== "string") throw new TypeError(`${FAIL}: source must be a string`);
  if (typeof file !== "string") throw new TypeError(`${FAIL}: file must be a string`);
  source = applyWorkspaceDraftResumeCopyHistorical(source, file);
  if (file !== FILE || source.length === 0) return source;

  const currentSource = applyWorkspaceDraftStableResumeHistorical(source, file);
  const lfHits = findOccurrences(currentSource, AFTER);
  const crlfHits = findOccurrences(currentSource, AFTER_CRLF);
  const totalHits = lfHits.length + crlfHits.length;
  if (totalHits > 1) {
    throw new Error(`${FAIL}: duplicate postimage in ${file}`);
  }

  let reverted = currentSource;
  if (totalHits === 1) {
    const isLf = lfHits.length === 1;
    const idx = isLf ? lfHits[0] : crlfHits[0];
    const afterStr = isLf ? AFTER : AFTER_CRLF;
    const beforeStr = isLf ? BEFORE : BEFORE_CRLF;
    reverted = currentSource.slice(0, idx) + beforeStr + currentSource.slice(idx + afterStr.length);
  }

  if (hasVoiceInLogoutBranch(reverted) || CANONICAL_TO_VOICE_RE.test(reverted)) {
    throw new Error(`${FAIL}: unreviewed Voice Studio logout delta in ${file}`);
  }
  return reverted;
}
