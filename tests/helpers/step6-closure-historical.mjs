import crypto from "node:crypto";
import fs from "node:fs";
import { applyLandingCustomerNaturalHistorical } from "./landing-customer-natural-historical.mjs";
import { publicAuthPlaceholderHistoricalSource } from "./public-auth-placeholder-historical.mjs";
import { recoveryNaturalHistoricalSource } from "./recovery-natural-historical.mjs";

export const STEP6_CLOSURE_FAILURE_PREFIX = "FAIL:";
export const STEP6_CLOSURE_SCHEMA = "step6-closure-history.v1";
export const STEP6_CLOSURE_SPEC_ID = "STEP6-CLOSURE-BATCH1";
export const STEP6_CLOSURE_BASE_SHA = "e03b99899ad895900444c907151c996910c1aca2";
export const STEP6_CLOSURE_FIXTURE_SHA256 = "a8a3ae67b486e8a48b74f82573c95232e7b38dc5b88488452803606b8e6b1949";
export const STEP6_CLOSURE_OWNED_SIGNALS = Object.freeze([
  "voiceStudioCueSheetActionEpoch",
  "voiceScriptCueBusyDepth",
  "beginWorkspaceDraftWriteOwnership",
  "workspaceDraftWriteIsCurrent",
  "workspaceDraftWriteEpoch",
  "workspaceScroller",
  "/* STEP6-CLOSURE-20261215:",
  "musicStateKey",
]);

const FIXTURE_URL = new URL("../fixtures/step6-closure-history.json", import.meta.url);
const KNOWN_FILES = new Set(["static/portal/integration.js", "static/portal/portal-theme.css", "static/portal/portal-motion.js", "static/portal/portal.js"]);
const fail = (reason) => new Error(`${STEP6_CLOSURE_FAILURE_PREFIX} ${reason}`);
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasOwnedSignal = (text) => STEP6_CLOSURE_OWNED_SIGNALS.some((sig) => text.includes(sig));
let cachedRaw = null;
let cachedByFile = null;

function loadCompiled() {
  let rawBytes;
  try { rawBytes = fs.readFileSync(FIXTURE_URL); } catch { throw fail("cannot read step6 closure fixture"); }
  if (cachedRaw && Buffer.compare(cachedRaw, rawBytes) === 0 && cachedByFile) return cachedByFile;
  if (crypto.createHash("sha256").update(rawBytes).digest("hex") !== STEP6_CLOSURE_FIXTURE_SHA256) {
    throw fail("step6 closure fixture SHA-256 mismatch");
  }
  const data = JSON.parse(rawBytes.toString("utf8"));
  if (data.schema !== STEP6_CLOSURE_SCHEMA || data.spec_id !== STEP6_CLOSURE_SPEC_ID || data.base_sha !== STEP6_CLOSURE_BASE_SHA) {
    throw fail("step6 closure fixture envelope mismatch");
  }
  const byFile = { "static/portal/integration.js": [], "static/portal/portal-theme.css": [], "static/portal/portal-motion.js": [], "static/portal/portal.js": [] };
  for (const rec of data.records) {
    const hasNewNl = rec.after.includes("\n");
    const pattern = hasNewNl
      ? new RegExp(rec.after.split("\n").map(escapeRegex).join("(?:\\r+\\n?|\\n)"), "g")
      : null;
    byFile[rec.file].push({
      old: rec.before,
      oldCrlf: rec.before.replace(/\n/g, "\r\n"),
      new: rec.after,
      newCrlf: rec.after.replace(/\n/g, "\r\n"),
      hasNewNl,
      pattern,
    });
  }
  cachedRaw = rawBytes;
  cachedByFile = byFile;
  return byFile;
}

function checkBoundaryCr(source, start, end) {
  if (start > 0 && source[start - 1] === "\r") throw fail("lone CR before owned block");
  if (source[end] === "\r" && source[end + 1] !== "\n") throw fail("bad CR after owned block");
}

function findMatches(source, rec) {
  const hits = [];
  if (!rec.hasNewNl) {
    let idx = 0;
    while ((idx = source.indexOf(rec.new, idx)) !== -1) {
      const end = idx + rec.new.length;
      checkBoundaryCr(source, idx, end);
      hits.push({ start: idx, end, eol: null });
      idx += 1;
    }
    return hits;
  }
  rec.pattern.lastIndex = 0;
  let m;
  while ((m = rec.pattern.exec(source)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    checkBoundaryCr(source, start, end);
    const eol = m[0] === rec.new ? "\n" : m[0] === rec.newCrlf ? "\r\n" : null;
    if (eol === null) throw fail("mixed or invalid EOL inside owned block");
    hits.push({ start, end, eol });
    rec.pattern.lastIndex = start + 1;
  }
  return hits;
}

export function applyStep6ClosureHistorical(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${STEP6_CLOSURE_FAILURE_PREFIX} source and file must be primitive strings`);
  }
  source = publicAuthPlaceholderHistoricalSource(source, file);
  source = recoveryNaturalHistoricalSource(source, file);
  source = applyLandingCustomerNaturalHistorical(source, file);
  if (!KNOWN_FILES.has(file) || source === "") return source;
  const records = loadCompiled()[file];
  const recordHits = records.map((rec) => findMatches(source, rec));
  const totalHits = recordHits.reduce((n, h) => n + h.length, 0);
  const chosen = [];
  for (let i = 0; i < records.length; i += 1) {
    if (recordHits[i].length === 1) chosen.push({ rec: records[i], ...recordHits[i][0] });
  }
  if (totalHits === 0) {
    if (hasOwnedSignal(source)) throw fail("residual owned signal without complete postimages");
    return source;
  }
  if (chosen.length !== records.length || totalHits !== records.length) {
    throw fail("partial or duplicate owned postimages");
  }
  const eols = new Set(chosen.map((c) => c.eol).filter((e) => e !== null));
  if (eols.size !== 1) throw fail("mixed EOL across owned multiline records");
  for (let i = 1; i < chosen.length; i += 1) {
    if (chosen[i].start < chosen[i - 1].end) throw fail("out-of-order or overlapping owned postimages");
  }
  const [chosenEol] = eols;
  let out = source;
  for (let i = chosen.length - 1; i >= 0; i -= 1) {
    const { rec, start, end } = chosen[i];
    out = out.slice(0, start) + (chosenEol === "\r\n" ? rec.oldCrlf : rec.old) + out.slice(end);
  }
  if (hasOwnedSignal(out)) throw fail("residual owned signal after inversion");
  return out;
}
