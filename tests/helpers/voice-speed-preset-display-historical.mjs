import crypto from "node:crypto";
import fs from "node:fs";

export const VOICE_SPEED_PRESET_DISPLAY_FAILURE_PREFIX = "FAIL:";
export const VOICE_SPEED_PRESET_DISPLAY_SCHEMA = "voice-speed-preset-display-source.v1";
export const VOICE_SPEED_PRESET_DISPLAY_BASE_SHA = "95a78c83fe4fc681850cc7f3882cf73a403360ee";
export const VOICE_SPEED_PRESET_DISPLAY_TREE_SHA = "76288a259243d729d5f4e3a08195d19f1915a4e0";
export const VOICE_SPEED_PRESET_DISPLAY_NORMALIZATION = "CRLF_TO_LF_ONLY";
export const VOICE_SPEED_PRESET_DISPLAY_FIXTURE_SHA256 = "fcc1b9a05446d06bd566559d51a88af9ab223dfd4fa396433365aa7e7653b18c";
export const VOICE_SPEED_PRESET_DISPLAY_RECORD_COUNT = 4;

const DEFAULT_FIXTURE_URL = new URL("../fixtures/voice-speed-preset-display-source.json", import.meta.url);
const ROOT_KEYS = ["schema", "base_sha", "base_tree", "normalization", "files", "replacements"];
const FILE_KEYS = ["file", "base_sha256_lf", "candidate_sha256_lf"];
const RECORD_KEYS = ["count", "file", "new", "old"];
const EXPECTED_RECORD_FILES = [
  "static/portal/portal.js",
  "static/portal/portal.js",
  "static/portal/portal.js",
  "static/portal/portal-i18n.js",
];

const deepFreeze = (value) => {
  if (value === null || typeof value !== "object") return value;
  for (const key of Object.keys(value)) deepFreeze(value[key]);
  return Object.freeze(value);
};

const makeNullProto = (entries) => {
  const obj = Object.create(null);
  for (const [k, v] of entries) {
    Object.defineProperty(obj, k, { value: v, enumerable: true, configurable: true, writable: true });
  }
  return obj;
};

export const VOICE_SPEED_PRESET_DISPLAY_FILE_PINS = deepFreeze([
  makeNullProto([
    ["file", "static/portal/portal.js"],
    ["base_sha256_lf", "b3c940bcd2ed7ad4329e7935dc5a8db8432e08234c7b18bc106326e9e2b697b6"],
    ["candidate_sha256_lf", "b231a00e1e2a6818f49a3b71a741e5db85dd527dad27a5e311ab7df4ce5d05a6"],
  ]),
  makeNullProto([
    ["file", "static/portal/portal-i18n.js"],
    ["base_sha256_lf", "5ae8a0dc4a3054f025d6f43b2800a4560ba129870bbd5591565825095e9272dd"],
    ["candidate_sha256_lf", "633412997efa12444eabf42fc4d2ee984595a76d15efaff18b73f0b3575db09d"],
  ]),
]);

export const VOICE_SPEED_PRESET_DISPLAY_CANONICAL_ORDER = deepFreeze(makeNullProto([
  ["static/portal/portal.js", [0, 1, 2]],
  ["static/portal/portal-i18n.js", [3]],
]));

export const VOICE_SPEED_PRESET_DISPLAY_OWNED_SIGNALS = deepFreeze([
  "presetCustomLabelKey",
  "presetInvalidLabelKey",
  "data-portal-preset-custom-label",
  "data-portal-preset-invalid-label",
  "field.speed.presetCustomLabel",
  "field.speed.presetInvalidLabel",
  "voiceUi.field.speed.presetCustomLabel",
  "voiceUi.field.speed.presetInvalidLabel",
]);

const KNOWN_FILES = new Set(VOICE_SPEED_PRESET_DISPLAY_FILE_PINS.map((pin) => pin.file));
const fail = (reason) => new Error(`${VOICE_SPEED_PRESET_DISPLAY_FAILURE_PREFIX} ${reason}`);
const sha256Hex = (data) => crypto.createHash("sha256").update(data).digest("hex");
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasOwnedSignal = (text) => VOICE_SPEED_PRESET_DISPLAY_OWNED_SIGNALS.some((signal) => text.includes(signal));
const hasExactOrderedKeys = (obj, expected) => {
  if (obj === null || typeof obj !== "object" || Array.isArray(obj)) return false;
  const actual = Object.keys(obj);
  return actual.length === expected.length && expected.every((key, idx) => actual[idx] === key);
};

/** Verify raw LF UTF-8 fixture SHA before parsing and return deep-frozen pinned data. */
export function parsePinnedVoiceSpeedPresetDisplayFixture(raw) {
  if (typeof raw !== "string") {
    throw new TypeError(`${VOICE_SPEED_PRESET_DISPLAY_FAILURE_PREFIX} raw fixture must be a primitive string`);
  }
  if (sha256Hex(Buffer.from(raw, "utf8")) !== VOICE_SPEED_PRESET_DISPLAY_FIXTURE_SHA256) {
    throw fail("fixture raw SHA-256 mismatch");
  }
  let data;
  try { data = JSON.parse(raw); } catch { throw fail("invalid JSON fixture"); }
  if (
    !hasExactOrderedKeys(data, ROOT_KEYS)
    || data.schema !== VOICE_SPEED_PRESET_DISPLAY_SCHEMA
    || data.base_sha !== VOICE_SPEED_PRESET_DISPLAY_BASE_SHA
    || data.base_tree !== VOICE_SPEED_PRESET_DISPLAY_TREE_SHA
    || data.normalization !== VOICE_SPEED_PRESET_DISPLAY_NORMALIZATION
    || !Array.isArray(data.files) || data.files.length !== VOICE_SPEED_PRESET_DISPLAY_FILE_PINS.length
    || !Array.isArray(data.replacements) || data.replacements.length !== VOICE_SPEED_PRESET_DISPLAY_RECORD_COUNT
  ) throw fail("fixture envelope mismatch");
  const files = data.files.map((actual, i) => {
    const pin = VOICE_SPEED_PRESET_DISPLAY_FILE_PINS[i];
    if (
      !hasExactOrderedKeys(actual, FILE_KEYS)
      || actual.file !== pin.file
      || actual.base_sha256_lf !== pin.base_sha256_lf
      || actual.candidate_sha256_lf !== pin.candidate_sha256_lf
    ) throw fail("fixture file pin mismatch");
    return makeNullProto(FILE_KEYS.map((k) => [k, actual[k]]));
  });
  const replacements = data.replacements.map((rec, i) => {
    if (
      !hasExactOrderedKeys(rec, RECORD_KEYS) || rec.count !== 1 || rec.file !== EXPECTED_RECORD_FILES[i]
      || typeof rec.new !== "string" || typeof rec.old !== "string"
      || !rec.new || !rec.old || rec.new === rec.old || rec.new.includes("\r") || rec.old.includes("\r")
    ) throw fail("fixture replacement record mismatch");
    return makeNullProto(RECORD_KEYS.map((k) => [k, rec[k]]));
  });
  const byFileEntries = [];
  for (const file of KNOWN_FILES) {
    byFileEntries.push([file, VOICE_SPEED_PRESET_DISPLAY_CANONICAL_ORDER[file].map((idx) => replacements[idx])]);
  }
  return deepFreeze(makeNullProto([
    ["schema", data.schema], ["base_sha", data.base_sha], ["base_tree", data.base_tree],
    ["normalization", data.normalization], ["files", files],
    ["replacements", replacements], ["byFile", makeNullProto(byFileEntries)],
  ]));
}

let cachedRawBytes = null;
let cachedCompiled = null;

function compileFixture(parsed) {
  const byFile = Object.create(null);
  const pinsByFile = Object.create(null);
  for (const pin of parsed.files) pinsByFile[pin.file] = pin;
  for (const file of KNOWN_FILES) {
    byFile[file] = parsed.byFile[file].map((rec) => {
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
  return { byFile, pinsByFile };
}

function loadCompiledFixture() {
  const prevBytes = cachedRawBytes;
  const prevCompiled = cachedCompiled;
  cachedRawBytes = null;
  cachedCompiled = null;
  let rawBytes;
  try { rawBytes = fs.readFileSync(DEFAULT_FIXTURE_URL); } catch { throw fail("cannot read pinned fixture"); }
  const bytes = Buffer.isBuffer(rawBytes)
    ? rawBytes
    : rawBytes instanceof Uint8Array
      ? Buffer.from(rawBytes)
      : typeof rawBytes === "string"
        ? Buffer.from(rawBytes, "utf8")
        : null;
  if (!bytes) throw fail("invalid fixture bytes");
  if (prevBytes && prevBytes.equals(bytes)) {
    cachedRawBytes = prevBytes;
    cachedCompiled = prevCompiled;
    return prevCompiled;
  }
  // Verify exact raw fixture SHA-256 before UTF-8 decode or JSON parse so CRLF/BOM/extra bytes fail closed.
  if (sha256Hex(bytes) !== VOICE_SPEED_PRESET_DISPLAY_FIXTURE_SHA256) throw fail("fixture raw SHA-256 mismatch");
  let rawText;
  try { rawText = new TextDecoder("utf-8", { fatal: true }).decode(bytes); } catch { throw fail("fixture invalid UTF-8"); }
  const compiled = compileFixture(parsePinnedVoiceSpeedPresetDisplayFixture(rawText));
  cachedRawBytes = bytes;
  cachedCompiled = compiled;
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

function invertKnownFileSource(source, records) {
  let totalHits = 0;
  const chosen = [];
  for (const rec of records) {
    const hits = findRecordMatches(source, rec);
    totalHits += hits.length;
    if (hits.length === 1) chosen.push({ rec, ...hits[0] });
  }
  if (totalHits === 0) {
    if (hasOwnedSignal(source)) throw fail("residual owned signal without complete postimages");
    return source;
  }
  if (chosen.length !== records.length || totalHits !== records.length) {
    throw fail("partial or duplicate owned postimages");
  }
  const eols = new Set();
  for (let i = 0; i < chosen.length; i += 1) {
    if (i > 0 && chosen[i].start < chosen[i - 1].end) throw fail("out-of-order or overlapping owned postimages");
    if (chosen[i].eol !== null) eols.add(chosen[i].eol);
  }
  if (eols.size !== 1) throw fail("mixed EOL across owned multiline records");
  const [chosenEol] = eols;
  let out = source;
  // Slice from back to front so offsets stay valid and $&/$1/$$/$'/$` in outer code stay literal.
  for (let i = chosen.length - 1; i >= 0; i -= 1) {
    const { rec, start, end } = chosen[i];
    out = out.slice(0, start) + (chosenEol === "\r\n" ? rec.oldCrlf : rec.old) + out.slice(end);
  }
  if (hasOwnedSignal(out)) throw fail("residual owned signal after inversion");
  return out;
}

/** Verify that a known candidate source matches its pinned physical LF SHA-256 before inversion. */
export function verifyVoiceSpeedPresetPhysicalSource(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${VOICE_SPEED_PRESET_DISPLAY_FAILURE_PREFIX} source and file must be primitive strings`);
  }
  if (!KNOWN_FILES.has(file)) return source;
  const compiled = loadCompiledFixture();
  const lfSource = source.replace(/\r\n/g, "\n");
  const actualHash = sha256Hex(Buffer.from(lfSource, "utf8"));
  const pin = compiled.pinsByFile[file];
  if (actualHash === pin.base_sha256_lf) {
    throw fail(`physical source matches BASE_SHA for ${file}`);
  }
  if (actualHash !== pin.candidate_sha256_lf) {
    throw fail(`physical candidate SHA-256 mismatch for ${file}`);
  }
  return source;
}

/** Revert the 4 owned voice-speed-preset-display changes in a known portal JS file back to BASE. */
export function applyVoiceSpeedPresetDisplayHistorical(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${VOICE_SPEED_PRESET_DISPLAY_FAILURE_PREFIX} source and file must be primitive strings`);
  }
  if (!KNOWN_FILES.has(file) || source === "") return source;
  return invertKnownFileSource(source, loadCompiledFixture().byFile[file]);
}
