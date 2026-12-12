import crypto from "node:crypto";
import fs from "node:fs";

export const SHELL_METADATA_6C1_FAILURE_MESSAGE = "Unreviewed shell metadata 6c1 history";
export const SHELL_METADATA_6C1_SPEC_ID = "SHELL-METADATA-NATURAL-COPY-6C1";
export const SHELL_METADATA_6C1_BASE_SHA = "fb60c059c42465a2a4f0cc065ad0b70c26697e64";
export const SHELL_METADATA_6C1_FIXTURE_LF_SHA256 = "0a74b0c8a20744bd11ce8292c9c16aca5627e5a55005c1589dfd640a20cf40a0";

const DEFAULT_FIXTURE_URL = new URL("../fixtures/shell-metadata-natural-copy-6c1-history.json", import.meta.url);
const FILE_META_PINS = new Map([
  ["copyfast_pages.py", {
    before_lf_sha256: "d6d14b517d054a6b27fe1f9a369f3a5c2e22258d125d8f541b60f6b45f99e76b",
    after_lf_sha256: "a5d03412a4c72bb4df574b020a15c95e4f6ad7e3c08cf618b6c88192fd10fb38",
  }],
  ["static/portal/portal.js", {
    before_lf_sha256: "dc7eb001283c901ceb6556732f3794aa1539fea45788820c74e9bd47f7f74d5d",
    after_lf_sha256: "cef345cfe4932e914d8aa488e575475c546964ad63dbb6437ac1aab8e3663602",
  }],
]);
const EXPECTED_RECORDS = [
  ...Array.from({ length: 35 }, (_, i) => [`titles-${String(i + 1).padStart(2, "0")}`, "copyfast_pages.py"]),
  ...Array.from({ length: 19 }, (_, i) => [`descriptions-${String(i + 1).padStart(2, "0")}`, "copyfast_pages.py"]),
  ["title-consumer-01", "static/portal/portal.js"],
];
const HEX64_RE = /^[0-9a-f]{64}$/;
const ROOT_KEYS = ["spec_id", "base_sha", "files", "records"];
const META_KEYS = ["before_lf_sha256", "after_lf_sha256"];
const RECORD_KEYS = ["id", "file", "before", "after", "before_sha256", "after_sha256"];

const fail = () => new Error(SHELL_METADATA_6C1_FAILURE_MESSAGE);
const sha256Hex = (d) => crypto.createHash("sha256").update(typeof d === "string" ? Buffer.from(d, "utf8") : d).digest("hex");
const hasExactKeys = (o, keys) => o !== null && typeof o === "object" && !Array.isArray(o) &&
  Object.keys(o).length === keys.length && keys.every((k) => Object.prototype.hasOwnProperty.call(o, k));

/** Parse JSON while rejecting duplicate object keys at any depth. */
function parseJsonStrict(text) {
  let i = 0;
  const n = text.length;
  const ws = () => { while (i < n && " \t\n\r".includes(text[i])) i += 1; };
  const str = () => {
    const s = i;
    for (i += 1; i < n; i += text[i] === "\\" ? 2 : 1) if (text[i] === '"') return JSON.parse(text.slice(s, ++i));
    throw fail();
  };
  const seq = (endCh, pushFn) => {
    i += 1; ws();
    if (text[i] === endCh) { i += 1; return; }
    while (true) {
      pushFn(); ws();
      if (text[i] === endCh) { i += 1; return; }
      if (text[i++] !== ",") throw fail();
      ws();
    }
  };
  const val = () => {
    ws();
    if (i >= n) throw fail();
    if (text[i] === '"') return str();
    if (text[i] === "{") {
      const obj = Object.create(null), seen = new Set();
      seq("}", () => {
        if (text[i] !== '"') throw fail();
        const k = str();
        if (seen.has(k)) throw fail();
        seen.add(k); ws();
        if (text[i++] !== ":") throw fail();
        Object.defineProperty(obj, k, { value: val(), enumerable: true, configurable: true, writable: true });
      });
      return obj;
    }
    if (text[i] === "[") { const arr = []; seq("]", () => arr.push(val())); return arr; }
    const s = i;
    while (i < n && !" \t\n\r,]}".includes(text[i])) i += 1;
    return JSON.parse(text.slice(s, i));
  };
  try { const res = val(); ws(); if (i !== n) throw fail(); return res; } catch { throw fail(); }
}

function parseAndValidateFixture(rawBytes, expectedLfSha256) {
  let rawText;
  try { rawText = new TextDecoder("utf-8", { fatal: true }).decode(rawBytes); } catch { throw fail(); }
  if (sha256Hex(rawText.replace(/\r\n/g, "\n")) !== expectedLfSha256) throw fail();
  const data = parseJsonStrict(rawText);
  if (!hasExactKeys(data, ROOT_KEYS) || data.spec_id !== SHELL_METADATA_6C1_SPEC_ID ||
      data.base_sha !== SHELL_METADATA_6C1_BASE_SHA || !hasExactKeys(data.files, [...FILE_META_PINS.keys()])) throw fail();
  for (const [fname, pin] of FILE_META_PINS) {
    const meta = data.files[fname];
    if (!hasExactKeys(meta, META_KEYS) || meta.before_lf_sha256 !== pin.before_lf_sha256 ||
        meta.after_lf_sha256 !== pin.after_lf_sha256) throw fail();
  }
  if (!Array.isArray(data.records) || data.records.length !== EXPECTED_RECORDS.length) throw fail();
  const byFile = new Map([["copyfast_pages.py", []], ["static/portal/portal.js", []]]);
  for (let i = 0; i < EXPECTED_RECORDS.length; i += 1) {
    const rec = data.records[i], [expId, expFile] = EXPECTED_RECORDS[i];
    if (!hasExactKeys(rec, RECORD_KEYS) || rec.id !== expId || rec.file !== expFile) throw fail();
    const { before, after, before_sha256: bSha, after_sha256: aSha } = rec;
    if (typeof before !== "string" || typeof after !== "string" || !before || !after) throw fail();
    if (before === after || before.includes("\r") || after.includes("\r")) throw fail();
    if (!HEX64_RE.test(bSha) || !HEX64_RE.test(aSha)) throw fail();
    if (sha256Hex(before) !== bSha || sha256Hex(after) !== aSha) throw fail();
    byFile.get(expFile).push({
      before, beforeCrlf: before.replace(/\n/g, "\r\n"),
      after, afterCrlf: after.replace(/\n/g, "\r\n"), hasNl: after.includes("\n"),
    });
  }
  return byFile;
}

function findAllPositions(source, needle) {
  const positions = [];
  for (let from = 0; ; ) {
    const idx = source.indexOf(needle, from);
    if (idx === -1) return positions;
    positions.push(idx);
    from = idx + 1;
  }
}

function invertFileSource(source, records) {
  let totalMatches = 0;
  const chosen = [];
  for (const rec of records) {
    const matches = [], crlfRanges = [];
    if (rec.hasNl) {
      for (const pos of findAllPositions(source, rec.afterCrlf)) {
        const end = pos + rec.afterCrlf.length;
        crlfRanges.push([pos, end]);
        matches.push({ start: pos, end, replacement: rec.beforeCrlf });
      }
    }
    for (const pos of findAllPositions(source, rec.after)) {
      const end = pos + rec.after.length;
      if (rec.after.startsWith("\n") && pos > 0 && source[pos - 1] === "\r") continue;
      if (crlfRanges.some(([cs, ce]) => pos >= cs && end <= ce)) continue;
      matches.push({ start: pos, end, replacement: rec.before });
    }
    totalMatches += matches.length;
    if (matches.length === 1) chosen.push(matches[0]);
  }
  if (totalMatches === 0) return source;
  if (chosen.length !== records.length || totalMatches !== records.length) throw fail();
  chosen.sort((a, b) => a.start - b.start || a.end - b.end);
  for (let i = 1; i < chosen.length; i += 1) if (chosen[i].start < chosen[i - 1].end) throw fail();
  let out = source;
  for (let i = chosen.length - 1; i >= 0; i -= 1) out = out.slice(0, chosen[i].start) + chosen[i].replacement + out.slice(chosen[i].end);
  return out;
}

/** Create a historical inverter pinned to a fixture path and expected LF SHA-256. */
export function createShellMetadataNaturalCopy6c1HistoricalInverter(
  fixturePath = DEFAULT_FIXTURE_URL,
  expectedLfSha256 = SHELL_METADATA_6C1_FIXTURE_LF_SHA256,
) {
  if (typeof expectedLfSha256 !== "string" || !HEX64_RE.test(expectedLfSha256)) throw fail();
  if (typeof fixturePath !== "string" && !(fixturePath instanceof URL)) throw fail();
  let cachedRawBytes = null, cachedByFile = null;
  return (source, file) => {
    if (typeof source !== "string" || typeof file !== "string") throw new TypeError(SHELL_METADATA_6C1_FAILURE_MESSAGE);
    if (!FILE_META_PINS.has(file)) return source;
    let rawBytes;
    try { rawBytes = fs.readFileSync(fixturePath); } catch { throw fail(); }
    if (!cachedRawBytes || !cachedRawBytes.equals(rawBytes)) {
      cachedRawBytes = cachedByFile = null;
      cachedByFile = parseAndValidateFixture(rawBytes, expectedLfSha256);
      cachedRawBytes = rawBytes;
    }
    return invertFileSource(source, cachedByFile.get(file));
  };
}

const defaultInverter = createShellMetadataNaturalCopy6c1HistoricalInverter();

/** Revert reviewed 6C1 shell metadata blocks back to BASE before-blocks. */
export function shellMetadataNaturalCopy6c1HistoricalSource(source, file) {
  return defaultInverter(source, file);
}
