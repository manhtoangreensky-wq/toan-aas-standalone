// Finite historical compatibility adapter for STEP6-ISOLATED-DELTA/C06-STABLE-RESUME. Never loaded by the app.
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const FILE = "static/portal/integration.js";
export const FAIL = "Unreviewed Workspace Draft stable resume";
export const FIXTURE_FILE = "tests/fixtures/workspace-draft-stable-resume-history.json";
export const FIXTURE_SHA256 = "a999e532410cd0791e289a9c4cb67a4b3c6bfbba4323a80bff4a24abb1aef5a8";
export const SCHEMA_VERSION = "c06-history.v1";
export const SPEC_ID = "STEP6-ISOLATED-DELTA/C06-STABLE-RESUME";
export const BASE_SHA = "9996727e44e584452c67b3f90b5e3af7cd4a9d2e";
export const APPLICATION_PROPOSAL_SHA256 = "d33223a1d346960c373df12b4c649647f206a64318cf368f9d66d4167aba34bd";
export const BASE_SOURCE_LF_SHA256 = "6407eb141e41fc0b476562474a20eb3f53189319c299084e392864aa37c9b762";
export const CANDIDATE_SOURCE_LF_SHA256 = "8b3a27303ef97830654b8e26d05fb136a40733fb6033316843219db8b0756e56";

const EXPECTED_RECORDS = [
  {
    id: "C06-resume-counter",
    before_sha256: "6668d7a23b3d5d2abc5505ea81142f3d9c48e4bdb79538d6dccf5a24b7c5bc45",
    after_sha256: "219f61e3ac4ea66857863a5b73a07cdc1f40bc9db3f85e845ba7f2340f580f0d",
  },
  {
    id: "C06-resume-branch",
    before_sha256: "b771a10821bfd6ff3835ce25c14ee8df27b01cd46af8382f6ea7d8474b070b1f",
    after_sha256: "435ec4865ac9c0c6993890b71b8fe12ff17a760fef080ef5048a8288bb4da8d0",
  },
];

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const FIXTURE_PATH = path.join(ROOT, "tests", "fixtures", "workspace-draft-stable-resume-history.json");
const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");
const toCrlf = (text) => text.replace(/\n/g, "\r\n");
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function assertPinned(condition, message) {
  if (!condition) throw new Error(`${FAIL}: ${message}`);
}

export function parsePinnedWorkspaceDraftStableResumeFixture(rawFixture) {
  if (typeof rawFixture !== "string") {
    throw new TypeError(`${FAIL}: fixture must be a string`);
  }
  assertPinned(sha256(rawFixture) === FIXTURE_SHA256, "fixture sha256 mismatch");
  const parsed = JSON.parse(rawFixture);
  assertPinned(parsed && typeof parsed === "object" && !Array.isArray(parsed), "fixture must be an object");
  assertPinned(parsed.schema_version === SCHEMA_VERSION, "fixture schema_version mismatch");
  assertPinned(parsed.spec_id === SPEC_ID, "fixture spec_id mismatch");
  assertPinned(parsed.base_sha === BASE_SHA, "fixture base_sha mismatch");
  assertPinned(parsed.file === FILE, "fixture file mismatch");
  assertPinned(
    parsed.application_proposal_sha256 === APPLICATION_PROPOSAL_SHA256,
    "fixture application_proposal_sha256 mismatch",
  );
  assertPinned(parsed.base_source_lf_sha256 === BASE_SOURCE_LF_SHA256, "fixture base_source_lf_sha256 mismatch");
  assertPinned(
    parsed.candidate_source_lf_sha256 === CANDIDATE_SOURCE_LF_SHA256,
    "fixture candidate_source_lf_sha256 mismatch",
  );
  assertPinned(
    Array.isArray(parsed.records) && parsed.records.length === EXPECTED_RECORDS.length,
    "fixture records mismatch",
  );

  return Object.freeze(parsed.records.map((rec, index) => {
    const pin = EXPECTED_RECORDS[index];
    assertPinned(rec && typeof rec === "object" && !Array.isArray(rec), `invalid record ${index}`);
    assertPinned(rec.id === pin.id, `record ${index} id mismatch`);
    assertPinned(rec.file === FILE, `record ${pin.id} file mismatch`);
    assertPinned(typeof rec.before === "string" && typeof rec.after === "string", `record ${pin.id} payloads must be strings`);
    assertPinned(!rec.before.includes("\r") && !rec.after.includes("\r"), `record ${pin.id} payloads must use LF`);
    assertPinned(rec.before_sha256 === pin.before_sha256, `record ${pin.id} before_sha256 pin mismatch`);
    assertPinned(rec.after_sha256 === pin.after_sha256, `record ${pin.id} after_sha256 pin mismatch`);
    assertPinned(sha256(rec.before) === pin.before_sha256, `record ${pin.id} before sha256 mismatch`);
    assertPinned(sha256(rec.after) === pin.after_sha256, `record ${pin.id} after sha256 mismatch`);
    return Object.freeze({
      id: rec.id,
      file: rec.file,
      before: rec.before,
      after: rec.after,
      before_sha256: rec.before_sha256,
      after_sha256: rec.after_sha256,
    });
  }));
}

export const RECORDS = parsePinnedWorkspaceDraftStableResumeFixture(fs.readFileSync(FIXTURE_PATH, "utf8"));
const [COUNTER_REC, BRANCH_REC] = RECORDS;
const COUNTER_BEFORE_CRLF = toCrlf(COUNTER_REC.before);
const COUNTER_AFTER_CRLF = toCrlf(COUNTER_REC.after);
const BRANCH_BEFORE_CRLF = toCrlf(BRANCH_REC.before);
const BRANCH_AFTER_CRLF = toCrlf(BRANCH_REC.after);

const GLOBAL_C06_SIGNALS = [
  "workspaceDraftResumeRequestEpoch",
  "isDestinationRouteAndSessionOwned",
  "isPostHydrateOwned",
  "onDestinationFormEdit",
  "destinationFormEdited",
  "snapshotItemRoute",
  "snapshotFeatureKey",
  "snapshotDraftId",
];

const BRANCH_C06_SIGNALS = [
  "workspaceDraftSessionEpoch",
  "portalHydrationEpoch",
  "canonicalSessionEpoch",
  "readIdentitySnapshot",
  "sameIdentitySnapshot",
  "isOriginOwned",
  "isCurrentForError",
  "hydrateInvocationValid",
  "validHydrateProgress",
  "entryWorkspaceSessionEpoch",
  "expectedWorkspaceSessionEpoch",
  "expectedErrorWorkspaceSessionEpoch",
  "invokeWorkspaceSessionEpoch",
];

const RESUME_BRANCH_RE = /^([ \t]*)(?:\}\s*else\s+)?if\s*\(\s*action\s*===\s*["']workspace-draft-resume["']\s*\)\s*\{/gm;
const ANY_ACTION_RE = /if\s*\(\s*action\s*===\s*["'][^"']+["']\s*\)\s*\{/g;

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

function findRecordHits(text, lfBlock, crlfBlock) {
  const hits = [];
  for (const idx of findOccurrences(text, lfBlock)) {
    hits.push({ idx, len: lfBlock.length, mode: "lf" });
  }
  for (const idx of findOccurrences(text, crlfBlock)) {
    hits.push({ idx, len: crlfBlock.length, mode: "crlf" });
  }
  return hits;
}

function hasResidualC06Delta(source) {
  if (GLOBAL_C06_SIGNALS.some((token) => source.includes(token))) {
    return true;
  }
  RESUME_BRANCH_RE.lastIndex = 0;
  let match;
  while ((match = RESUME_BRANCH_RE.exec(source)) !== null) {
    const searchFrom = match.index + match[0].length;
    ANY_ACTION_RE.lastIndex = searchFrom;
    const nextAction = ANY_ACTION_RE.exec(source);
    const closeRe = new RegExp(`(?:\\r\\n|\\n)${escapeRegExp(match[1])}\\}(?=\\r|\\n|$|[ \\t]*else\\b)`, "g");
    closeRe.lastIndex = searchFrom;
    const closeMatch = closeRe.exec(source);
    let branchEnd = source.length;
    if (nextAction && nextAction.index < branchEnd) branchEnd = nextAction.index;
    if (closeMatch && closeMatch.index < branchEnd) branchEnd = closeMatch.index;
    const branchBody = source.slice(match.index, branchEnd);
    if (BRANCH_C06_SIGNALS.some((token) => branchBody.includes(token))) {
      return true;
    }
  }
  return false;
}

export function applyWorkspaceDraftStableResumeHistorical(source, file) {
  if (typeof source !== "string") throw new TypeError(`${FAIL}: source must be a string`);
  if (typeof file !== "string") throw new TypeError(`${FAIL}: file must be a string`);
  if (file !== FILE || source.length === 0) return source;

  const counterHits = findRecordHits(source, COUNTER_REC.after, COUNTER_AFTER_CRLF);
  const branchHits = findRecordHits(source, BRANCH_REC.after, BRANCH_AFTER_CRLF);
  if (counterHits.length > 1 || branchHits.length > 1) {
    throw new Error(`${FAIL}: duplicate postimage in ${file}`);
  }
  if (counterHits.length !== branchHits.length) {
    throw new Error(`${FAIL}: incomplete C06 postimage in ${file}`);
  }

  let reverted = source;
  if (counterHits.length === 1) {
    const counterHit = counterHits[0];
    const branchHit = branchHits[0];
    if (counterHit.idx + counterHit.len > branchHit.idx) {
      throw new Error(`${FAIL}: out-of-order or overlapping C06 postimage in ${file}`);
    }
    if (counterHit.mode !== branchHit.mode) {
      throw new Error(`${FAIL}: mixed EOL across C06 owned records in ${file}`);
    }
    const counterBefore = counterHit.mode === "lf" ? COUNTER_REC.before : COUNTER_BEFORE_CRLF;
    const branchBefore = branchHit.mode === "lf" ? BRANCH_REC.before : BRANCH_BEFORE_CRLF;
    reverted = (
      source.slice(0, counterHit.idx)
      + counterBefore
      + source.slice(counterHit.idx + counterHit.len, branchHit.idx)
      + branchBefore
      + source.slice(branchHit.idx + branchHit.len)
    );
  }

  if (hasResidualC06Delta(reverted)) {
    throw new Error(`${FAIL}: unreviewed C06 stable-resume delta in ${file}`);
  }
  return reverted;
}
