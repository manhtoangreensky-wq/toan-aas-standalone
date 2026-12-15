import crypto from "node:crypto";
import fs from "node:fs";
import { applyStep6ClosureHistorical } from "./step6-closure-historical.mjs";
import { applyVoiceSpeedPresetDisplayHistorical } from "./voice-speed-preset-display-historical.mjs";
export const VOICE_SCRIPT_HISTORY_FAILURE_PREFIX = "FAIL:";
export const VOICE_SCRIPT_HISTORY_SCHEMA = "voice-script-history-panel-source.v1";
export const VOICE_SCRIPT_HISTORY_BASE_SHA = "c0b3f324f4c2262817f1bed6f2fd8f009ee41a99";
export const VOICE_SCRIPT_HISTORY_PUBLIC_PROOF_SHA = "fa5ab57883e329b5a09ba216918d22ffca86c839";
export const VOICE_SCRIPT_HISTORY_TREE_SHA = "b7ad9b481f41a1a052449c732d17f48704c88b91";
export const VOICE_SCRIPT_HISTORY_NORMALIZATION = "CRLF_TO_LF_ONLY";
export const VOICE_SCRIPT_HISTORY_FIXTURE_SHA256 = "f5078cd146765b4c432e65ec9400a0aa59cf6de4ab997cd9127f9d5c96f1d93b";
export const VOICE_SCRIPT_HISTORY_RECORD_COUNT = 27;

const DEFAULT_FIXTURE_URL = new URL("../fixtures/voice-script-history-panel-source.json", import.meta.url);
const ROOT_KEYS = ["schema", "base_sha", "public_source_proof_sha", "base_and_public_tree", "normalization", "files", "replacements"];
const FILE_KEYS = ["file", "base_sha256_lf", "candidate_sha256_lf"];
const RECORD_KEYS = ["count", "file", "new", "old"];

const deepFreeze = (value) => {
  if (value === null || typeof value !== "object") return value;
  for (const key of Object.keys(value)) deepFreeze(value[key]);
  return Object.freeze(value);
};

const makeNullProto = (entries) => {
  const obj = Object.create(null);
  for (const [k, v] of entries) Object.defineProperty(obj, k, { value: v, enumerable: true, configurable: true, writable: true });
  return obj;
};

export const VOICE_SCRIPT_HISTORY_FILE_PINS = deepFreeze([
  makeNullProto([["file", "static/portal/portal.js"], ["base_sha256_lf", "cef345cfe4932e914d8aa488e575475c546964ad63dbb6437ac1aab8e3663602"], ["candidate_sha256_lf", "b3c940bcd2ed7ad4329e7935dc5a8db8432e08234c7b18bc106326e9e2b697b6"]]),
  makeNullProto([["file", "static/portal/integration.js"], ["base_sha256_lf", "73aafafde56d8df0ef137b85dcceda454ec4fc90188ba61c832435b4a181ec49"], ["candidate_sha256_lf", "1ea1a21fb91b960e6f87ba34751f7f016f05ef6b06be3ce7639a0173881c99d6"]]),
  makeNullProto([["file", "static/portal/portal-i18n.js"], ["base_sha256_lf", "5255288ce281581c7d246efb8a8912913a25dac37d6b25622eaa300ff5b35197"], ["candidate_sha256_lf", "5ae8a0dc4a3054f025d6f43b2800a4560ba129870bbd5591565825095e9272dd"]]),
]);

export const VOICE_SCRIPT_HISTORY_CANONICAL_ORDER = deepFreeze(makeNullProto([
  ["static/portal/portal-i18n.js", [0]],
  ["static/portal/portal.js", [1, 2, 3, 4, 5, 6, 7]],
  ["static/portal/integration.js", [8, 18, 19, 20, 21, 22, 23, 9, 10, 11, 12, 13, 14, 15, 24, 25, 26, 16, 17]],
]));

const EXPECTED_RECORD_FILES = [
  "static/portal/portal-i18n.js",
  ...Array(7).fill("static/portal/portal.js"),
  ...Array(19).fill("static/portal/integration.js"),
];

export const VOICE_SCRIPT_HISTORY_OWNED_SIGNALS = deepFreeze([
  "validVoiceHistoryRevision", "normalizeVoiceScriptHistory", "renderVoiceScriptHistorySlotInner",
  "renderVoiceScriptHistorySlot", "refreshVoiceScriptHistory", "emptyVoiceScriptHistoryProjection",
  "invalidateVoiceScriptHistoryState", "voiceScriptHistoryCurrentContext", "voiceScriptHistoryIsCurrent",
  "parseVoiceScriptHistoryPayload", "loadVoiceScriptHistory", "pageVoiceScriptHistory",
  "voiceScriptHistoryRequestEpoch", "voiceScriptHistoryLoadedEpoch", "voiceScriptHistoryLoadedSessionEpoch",
  "voiceScriptHistoryLoadedDetailEpoch", "__voiceScriptHistoryOffset", "voiceScriptHistory",
  "VoiceScriptHistory", "voice_script_history_invalid", "voice-script-history-page",
  "data-voice-script-history-slot", "data-voice-script-history-offset", "portal-voice-script-history-slot",
  "portal-voice-script-history-actions", '"voice-script-history"', "'voice-script-history'",
  "script.history.", "script.history.view", "script.history.loading", "script.history.failed",
  "script.history.retry", "script.history.empty", "script.history.previous",
  "script.history.next", "script.history.range", "script.history.region",
]);

const KNOWN_FILES = new Set(VOICE_SCRIPT_HISTORY_FILE_PINS.map((pin) => pin.file));
const fail = (reason) => new Error(`${VOICE_SCRIPT_HISTORY_FAILURE_PREFIX} ${reason}`);
const sha256Hex = (data) => crypto.createHash("sha256").update(data).digest("hex");
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasOwnedSignal = (text) => VOICE_SCRIPT_HISTORY_OWNED_SIGNALS.some((signal) => text.includes(signal));
const hasExactOrderedKeys = (obj, expected) => {
  if (obj === null || typeof obj !== "object" || Array.isArray(obj)) return false;
  const actual = Object.keys(obj);
  return actual.length === expected.length && expected.every((key, idx) => actual[idx] === key);
};

/** Parse JSON strictly while rejecting duplicate keys at any depth. */
function parseJsonStrict(text) {
  let i = 0;
  const n = text.length;
  const ws = () => { while (i < n && " \t\n\r".includes(text[i])) i += 1; };
  const str = () => {
    const s = i;
    for (i += 1; i < n; i += text[i] === "\\" ? 2 : 1) if (text[i] === '"') return JSON.parse(text.slice(s, ++i));
    throw fail("unterminated JSON string");
  };
  const seq = (endCh, pushFn) => {
    i += 1; ws();
    if (text[i] === endCh) { i += 1; return; }
    while (true) {
      pushFn(); ws();
      if (text[i] === endCh) { i += 1; return; }
      if (text[i++] !== ",") throw fail("malformed JSON delimiter");
      ws();
    }
  };
  const val = () => {
    ws();
    if (i >= n) throw fail("unexpected JSON EOF");
    if (text[i] === '"') return str();
    if (text[i] === "{") {
      const obj = Object.create(null), seen = new Set();
      seq("}", () => {
        if (text[i] !== '"') throw fail("expected JSON key");
        const key = str();
        if (seen.has(key)) throw fail("duplicate JSON key");
        seen.add(key); ws();
        if (text[i++] !== ":") throw fail("expected colon");
        Object.defineProperty(obj, key, { value: val(), enumerable: true, configurable: true, writable: true });
      });
      return obj;
    }
    if (text[i] === "[") { const arr = []; seq("]", () => arr.push(val())); return arr; }
    const s = i;
    while (i < n && !" \t\n\r,]}".includes(text[i])) i += 1;
    return JSON.parse(text.slice(s, i));
  };
  let result;
  try { result = val(); ws(); } catch { throw fail("invalid JSON fixture"); }
  if (i !== n) throw fail("trailing JSON content");
  return result;
}

/** Verify raw LF UTF-8 fixture SHA before parsing and return deep-frozen pinned data. */
export function parsePinnedVoiceScriptHistoryFixture(raw) {
  if (typeof raw !== "string") {
    throw new TypeError(`${VOICE_SCRIPT_HISTORY_FAILURE_PREFIX} raw fixture must be a primitive string`);
  }
  if (sha256Hex(Buffer.from(raw, "utf8")) !== VOICE_SCRIPT_HISTORY_FIXTURE_SHA256) {
    throw fail("fixture raw SHA-256 mismatch");
  }
  const data = parseJsonStrict(raw);
  if (
    !hasExactOrderedKeys(data, ROOT_KEYS)
    || data.schema !== VOICE_SCRIPT_HISTORY_SCHEMA
    || data.base_sha !== VOICE_SCRIPT_HISTORY_BASE_SHA
    || data.public_source_proof_sha !== VOICE_SCRIPT_HISTORY_PUBLIC_PROOF_SHA
    || data.base_and_public_tree !== VOICE_SCRIPT_HISTORY_TREE_SHA
    || data.normalization !== VOICE_SCRIPT_HISTORY_NORMALIZATION
    || !Array.isArray(data.files) || data.files.length !== VOICE_SCRIPT_HISTORY_FILE_PINS.length
    || !Array.isArray(data.replacements) || data.replacements.length !== VOICE_SCRIPT_HISTORY_RECORD_COUNT
  ) throw fail("fixture envelope mismatch");
  for (let i = 0; i < VOICE_SCRIPT_HISTORY_FILE_PINS.length; i += 1) {
    const actual = data.files[i], pin = VOICE_SCRIPT_HISTORY_FILE_PINS[i];
    if (!hasExactOrderedKeys(actual, FILE_KEYS) || actual.file !== pin.file || actual.base_sha256_lf !== pin.base_sha256_lf || actual.candidate_sha256_lf !== pin.candidate_sha256_lf) {
      throw fail("fixture file pin mismatch");
    }
  }
  for (let i = 0; i < VOICE_SCRIPT_HISTORY_RECORD_COUNT; i += 1) {
    const rec = data.replacements[i];
    if (
      !hasExactOrderedKeys(rec, RECORD_KEYS) || rec.count !== 1 || rec.file !== EXPECTED_RECORD_FILES[i]
      || typeof rec.new !== "string" || typeof rec.old !== "string"
      || !rec.new || !rec.old || rec.new === rec.old || rec.new.includes("\r") || rec.old.includes("\r")
    ) throw fail("fixture replacement record mismatch");
  }
  const byFileEntries = [];
  for (const file of KNOWN_FILES) {
    byFileEntries.push([file, VOICE_SCRIPT_HISTORY_CANONICAL_ORDER[file].map((idx) => data.replacements[idx])]);
  }
  return deepFreeze(makeNullProto([
    ["schema", data.schema], ["base_sha", data.base_sha], ["public_source_proof_sha", data.public_source_proof_sha],
    ["base_and_public_tree", data.base_and_public_tree], ["normalization", data.normalization],
    ["files", data.files], ["replacements", data.replacements], ["byFile", makeNullProto(byFileEntries)],
  ]));
}

let cachedRawBytes = null;
let cachedCompiledByFile = null;

function compileByFile(parsed) {
  const compiled = Object.create(null);
  for (const file of KNOWN_FILES) {
    compiled[file] = parsed.byFile[file].map((rec) => {
      const hasNewNl = rec.new.includes("\n");
      return {
        old: rec.old,
        oldCrlf: rec.old.replace(/\n/g, "\r\n"),
        new: rec.new,
        newCrlf: rec.new.replace(/\n/g, "\r\n"),
        hasNewNl,
        regex: hasNewNl ? new RegExp(rec.new.split("\n").map(escapeRegex).join("(?:\\r+\\n?|\\n)"), "g") : null,
      };
    });
  }
  return compiled;
}

function loadCompiledFixture() {
  let rawBytes;
  try { rawBytes = fs.readFileSync(DEFAULT_FIXTURE_URL); } catch { throw fail("cannot read pinned fixture"); }
  const bytes = Buffer.isBuffer(rawBytes) ? rawBytes : rawBytes instanceof Uint8Array ? Buffer.from(rawBytes) : typeof rawBytes === "string" ? Buffer.from(rawBytes, "utf8") : null;
  if (!bytes) throw fail("invalid fixture bytes");
  if (cachedRawBytes && cachedRawBytes.equals(bytes)) return cachedCompiledByFile;
  cachedRawBytes = null;
  cachedCompiledByFile = null;
  // Verify exact raw fixture SHA-256 before UTF-8 decode or JSON parse so CRLF/extra bytes fail closed.
  if (sha256Hex(bytes) !== VOICE_SCRIPT_HISTORY_FIXTURE_SHA256) throw fail("fixture raw SHA-256 mismatch");
  let rawText;
  try { rawText = new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch { throw fail("fixture invalid UTF-8"); }
  const compiled = compileByFile(parsePinnedVoiceScriptHistoryFixture(rawText));
  cachedRawBytes = bytes;
  cachedCompiledByFile = compiled;
  return compiled;
}

function findRecordMatches(source, rec) {
  const matches = [];
  if (!rec.hasNewNl) {
    for (let from = 0; ; ) {
      const pos = source.indexOf(rec.new, from);
      if (pos === -1) return matches;
      const end = pos + rec.new.length;
      if (pos > 0 && source[pos - 1] === "\r") throw fail("lone CR before line-free record");
      if (end < source.length && source[end] === "\r" && source[end + 1] !== "\n") throw fail("bad CR after line-free record");
      matches.push({ start: pos, end, eol: null });
      from = pos + 1;
    }
  }
  rec.regex.lastIndex = 0;
  for (let hit; (hit = rec.regex.exec(source)) !== null; ) {
    const pos = hit.index, matched = hit[0], end = pos + matched.length;
    if (pos > 0 && source[pos - 1] === "\r") throw fail("lone CR before owned block");
    if (end < source.length && source[end] === "\r" && source[end + 1] !== "\n") throw fail("bad CR after owned block");
    let eol;
    if (matched === rec.new) eol = "\n";
    else if (matched === rec.newCrlf) eol = "\r\n";
    else throw fail("mixed or invalid EOL inside owned block");
    matches.push({ start: pos, end, eol });
    rec.regex.lastIndex = pos + 1;
  }
  return matches;
}

function isExactOldContainedHit(source, rec, start) {
  const oldLen = source.startsWith(rec.old, start) ? rec.old.length : source.startsWith(rec.oldCrlf, start) ? rec.oldCrlf.length : 0;
  if (!oldLen) return false;
  const oldEnd = start + oldLen;
  if (oldEnd < source.length && source[oldEnd] === "\r" && source[oldEnd + 1] !== "\n") throw fail("bad CR after owned old block");
  return true;
}

function isExactOldOnlySource(source, recordHits) {
  if (hasOwnedSignal(source)) return false;
  let sawLineFreeHit = false;
  for (const { rec, hits } of recordHits) {
    if (!hits.length) continue;
    if (rec.hasNewNl) return false;
    sawLineFreeHit = true;
    if (hits.some((hit) => !isExactOldContainedHit(source, rec, hit.start))) return false;
  }
  return sawLineFreeHit;
}

function invertKnownFileSource(source, records) {
  let totalHits = 0;
  const chosen = [];
  const recordHits = [];
  for (const rec of records) {
    const hits = findRecordMatches(source, rec);
    recordHits.push({ rec, hits });
    totalHits += hits.length;
    if (hits.length === 1) chosen.push({ rec, ...hits[0] });
  }
  if (totalHits === 0) {
    if (hasOwnedSignal(source)) throw fail("residual owned signal without complete postimages");
    return source;
  }
  if (chosen.length !== records.length || totalHits !== records.length) {
    // Allow identity only when every line-free hit is inside exact record4.OLD without owned signals or other NEW records.
    if (isExactOldOnlySource(source, recordHits)) return source;
    throw fail("partial or duplicate owned postimages");
  }
  const eols = new Set();
  for (let i = 0; i < chosen.length; i += 1) {
    if (i > 0 && chosen[i].start < chosen[i - 1].end) throw fail("out-of-order or overlapping owned postimages");
    if (!chosen[i].rec.hasNewNl && isExactOldContainedHit(source, chosen[i].rec, chosen[i].start)) throw fail("partial or duplicate owned postimages");
    if (chosen[i].eol !== null) eols.add(chosen[i].eol);
  }
  if (eols.size !== 1) throw fail("mixed EOL across owned multiline records");
  const [chosenEol] = eols;
  let out = source;
  // Slice from back to front so offsets stay valid and $&/$1/$$/$'/$` in outer code stay literal.
  for (let i = chosen.length - 1; i >= 0; i -= 1) {
    const { rec, start, end } = chosen[i];
    // Line-free record 4 inherits the uniform EOL chosen by the other multiline records in portal.js.
    out = out.slice(0, start) + (chosenEol === "\r\n" ? rec.oldCrlf : rec.old) + out.slice(end);
  }
  if (hasOwnedSignal(out)) throw fail("residual owned signal after inversion");
  return out;
}

/** Revert the 27 owned voice-script-history changes in a known portal JS file back to BASE. */
export function applyVoiceScriptHistoryHistorical(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${VOICE_SCRIPT_HISTORY_FAILURE_PREFIX} source and file must be primitive strings`);
  }
  if (!KNOWN_FILES.has(file) || source === "") return source;
  const baseSource = applyVoiceSpeedPresetDisplayHistorical(applyStep6ClosureHistorical(source, file), file);
  return invertKnownFileSource(baseSource, loadCompiledFixture()[file]);
}