import crypto from "node:crypto";
import fs from "node:fs";

export const UTILITY_CURRENT_OUTPUT_FAILURE_PREFIX = "FAIL:";
export const UTILITY_CURRENT_OUTPUT_FIXTURE_SHA256 = "6ef4c71c80d0b4fa7d02f2a9e23be6c5b672832ce315e06cacd13f28d285c10e";
const FIXTURE_URL = new URL("../fixtures/utility-current-output-history.json", import.meta.url);
const EXPECTED_SCHEMA = "utility-current-output-history.v1";
const EXPECTED_BASE = "379e8a6b662048c9d180cdf4f800929bb137501f";
const TARGET_FILE = "static/portal/portal.js";
const EXPECTED_BEFORE_FILE_SHA = "01a31bec47cd6c5019efe81c0de715e8690eeccdac7eabf26060c92fe86157b9";
const EXPECTED_AFTER_FILE_SHA = "1edb16c1ce19d53e7715e78aea0610df9f8c5704ee1696f6c7dd21d189163a8c";
const EXPECTED_START = "  function handleFreeToolAction(actionEl, event) {";
const EXPECTED_END = "\n  function guideCenterCatalogState(context) {";
const EXPECTED_BEFORE_HANDLER_SHA = "98841f620390200ff4797a72981777440b72babe343e091d59aa1927c7e3c762";
const EXPECTED_AFTER_HANDLER_SHA = "a20d1705ff08efdec3f3d80ac83aa120b40298f218a6e8d940f575439da4d890";
const EXPECTED_BEFORE_BYTES = 18584;
const EXPECTED_AFTER_BYTES = 18678;
const NEEDLE = "function handleFreeToolAction(actionEl, event) {";
const FIXTURE_KEYS = [
  "schema", "base", "file", "before_file_sha256", "after_file_sha256",
  "start", "end", "before_handler_sha256", "after_handler_sha256",
  "before_handler_bytes", "after_handler_bytes", "before_handler", "after_handler", "records",
];
const REGEX_KEYWORDS = new Set([
  "return", "throw", "case", "delete", "void", "typeof", "in", "instanceof",
  "of", "new", "else", "do", "yield", "await", "export", "default", "extends",
]);
const hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const isObj = (v) => v !== null && typeof v === "object" && !Array.isArray(v) && Object.getPrototypeOf(v) === Object.prototype;
const isPosInt = (v) => typeof v === "number" && Number.isSafeInteger(v) && v > 0;
const sha256 = (s) => crypto.createHash("sha256").update(s, "utf8").digest("hex");
const utf8Len = (s) => Buffer.byteLength(s, "utf8");
const fail = (msg) => { throw new Error(`${UTILITY_CURRENT_OUTPUT_FAILURE_PREFIX} ${msg}`); };
const isIdentStart = (c) => (c >= 65 && c <= 90) || (c >= 97 && c <= 122) || c === 95 || c === 36;
const isIdentPart = (c) => isIdentStart(c) || (c >= 48 && c <= 57);
const isDigit = (c) => c >= 48 && c <= 57;

function exactKeys(obj, keys, label) {
  if (!isObj(obj)) fail(`invalid object for ${label}`);
  const actual = Object.keys(obj);
  if (actual.length !== keys.length || !keys.every((k) => hasOwn(obj, k))) fail(`unexpected keys for ${label}`);
}
function uniqueIndex(src, needle, label) {
  const first = src.indexOf(needle);
  if (first === -1) fail(`missing ${label}`);
  if (src.indexOf(needle, first + 1) !== -1) fail(`duplicate ${label}`);
  return first;
}
function applyOrdered(src, records, fromKey, toKey) {
  let out = src;
  let minStart = 0;
  const spans = [];
  for (let i = 0; i < records.length; i += 1) {
    const fromText = records[i][fromKey];
    const pos = uniqueIndex(src, fromText, `fixture record #${i} ${fromKey}`);
    if (pos < minStart) fail(`fixture record #${i} out of order or overlapping`);
    spans.push({ pos, end: pos + fromText.length, toText: records[i][toKey] });
    minStart = pos + fromText.length;
  }
  for (let i = spans.length - 1; i >= 0; i -= 1) {
    out = out.slice(0, spans[i].pos) + spans[i].toText + out.slice(spans[i].end);
  }
  return out;
}
export function validateUtilityCurrentOutputFixture(data) {
  exactKeys(data, FIXTURE_KEYS, "fixture");
  if (data.schema !== EXPECTED_SCHEMA || data.base !== EXPECTED_BASE || data.file !== TARGET_FILE) fail("fixture metadata mismatch");
  if (data.before_file_sha256 !== EXPECTED_BEFORE_FILE_SHA || data.after_file_sha256 !== EXPECTED_AFTER_FILE_SHA) fail("fixture file pin mismatch");
  if (data.start !== EXPECTED_START || data.end !== EXPECTED_END) fail("fixture boundary mismatch");
  if (data.before_handler_sha256 !== EXPECTED_BEFORE_HANDLER_SHA || data.after_handler_sha256 !== EXPECTED_AFTER_HANDLER_SHA) fail("fixture handler pin mismatch");
  if (!isPosInt(data.before_handler_bytes) || data.before_handler_bytes !== EXPECTED_BEFORE_BYTES) fail("fixture before byte count mismatch");
  if (!isPosInt(data.after_handler_bytes) || data.after_handler_bytes !== EXPECTED_AFTER_BYTES) fail("fixture after byte count mismatch");
  const { before_handler: beforeH, after_handler: afterH, records } = data;
  if (typeof beforeH !== "string" || typeof afterH !== "string" || beforeH.includes("\r") || afterH.includes("\r")) fail("fixture handler text invalid");
  if (!beforeH.startsWith(EXPECTED_START) || !afterH.startsWith(EXPECTED_START) || !beforeH.endsWith("\n") || !afterH.endsWith("\n")) fail("fixture handler bounds invalid");
  if (utf8Len(beforeH) !== EXPECTED_BEFORE_BYTES || sha256(beforeH) !== EXPECTED_BEFORE_HANDLER_SHA) fail("fixture before_handler pin mismatch");
  if (utf8Len(afterH) !== EXPECTED_AFTER_BYTES || sha256(afterH) !== EXPECTED_AFTER_HANDLER_SHA) fail("fixture after_handler pin mismatch");
  if (!Array.isArray(records) || records.length !== 3) fail("fixture records must contain exactly 3 items");
  const seenOld = new Set(), seenNew = new Set();
  for (let i = 0; i < records.length; i += 1) {
    const rec = records[i];
    exactKeys(rec, ["old", "new"], `record:${i}`);
    if (typeof rec.old !== "string" || typeof rec.new !== "string" || !rec.old || !rec.new || rec.old === rec.new) fail(`invalid record strings at ${i}`);
    if (rec.old.includes("\r") || rec.new.includes("\r")) fail(`CR inside fixture record ${i}`);
    if (seenOld.has(rec.old) || seenNew.has(rec.new) || seenOld.has(rec.new) || seenNew.has(rec.old)) fail(`duplicate or overlapping fixture record at ${i}`);
    seenOld.add(rec.old);
    seenNew.add(rec.new);
  }
  if (applyOrdered(beforeH, records, "old", "new") !== afterH) fail("fixture forward records do not match after_handler");
  if (applyOrdered(afterH, records, "new", "old") !== beforeH) fail("fixture inverse records do not match before_handler");
  return data;
}
function loadFixture() {
  let rawBytes, rawText, data;
  try { rawBytes = fs.readFileSync(FIXTURE_URL); } catch (err) { fail(`unable to read fixture: ${err && err.message}`); }
  if (crypto.createHash("sha256").update(rawBytes).digest("hex") !== UTILITY_CURRENT_OUTPUT_FIXTURE_SHA256) fail("fixture raw sha256 mismatch");
  try { rawText = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(rawBytes); } catch (err) { fail(`fixture invalid UTF-8: ${err && err.message}`); }
  if (rawText.includes("\r")) fail("fixture must use LF only");
  try { data = JSON.parse(rawText); } catch { fail("fixture invalid JSON"); }
  return validateUtilityCurrentOutputFixture(data);
}
function findExecutableHandler(source) {
  const len = source.length;
  const CODE = 0, LINE = 1, BLOCK = 2, STR = 3, TPL = 4, REGEX = 5;
  let mode = CODE, quote = 0, inClass = false, canStartRegex = true, prevPunct = "";
  let fnDepth = 0, hStart = -1;
  const tplStack = [], matches = [];
  for (let i = 0; i < len;) {
    const ch = source.charCodeAt(i);
    if (mode === LINE) {
      i += 1;
      if (ch === 10) mode = CODE;
      continue;
    }
    if (mode === BLOCK) {
      if (ch === 42 && i + 1 < len && source.charCodeAt(i + 1) === 47) { i += 2; mode = CODE; }
      else i += 1;
      continue;
    }
    if (mode === STR) {
      if (ch === 92) { i += (i + 2 < len && source.charCodeAt(i + 1) === 13 && source.charCodeAt(i + 2) === 10) ? 3 : 2; continue; }
      i += 1;
      if (ch === quote) { mode = CODE; canStartRegex = false; prevPunct = "lit"; }
      continue;
    }
    if (mode === TPL) {
      if (ch === 92) { i += (i + 2 < len && source.charCodeAt(i + 1) === 13 && source.charCodeAt(i + 2) === 10) ? 3 : 2; continue; }
      if (ch === 96) { i += 1; mode = CODE; canStartRegex = false; prevPunct = "lit"; continue; }
      if (ch === 36 && i + 1 < len && source.charCodeAt(i + 1) === 123) { tplStack.push(0); mode = CODE; canStartRegex = true; prevPunct = "{"; i += 2; continue; }
      i += 1;
      continue;
    }
    if (mode === REGEX) {
      if (ch === 92) { if (i + 1 < len && (source.charCodeAt(i + 1) === 10 || source.charCodeAt(i + 1) === 13)) { mode = CODE; i += 1; } else i += 2; continue; }
      if (ch === 10 || ch === 13) { mode = CODE; i += 1; continue; }
      if (ch === 91) { inClass = true; i += 1; continue; }
      if (ch === 93) { inClass = false; i += 1; continue; }
      if (ch === 47 && !inClass) {
        i += 1;
        while (i < len && isIdentPart(source.charCodeAt(i))) i += 1;
        mode = CODE; canStartRegex = false; prevPunct = "lit"; continue;
      }
      i += 1;
      continue;
    }
    if (ch === 32 || ch === 9 || ch === 10 || ch === 13 || ch === 12 || ch === 11) { i += 1; continue; }
    if (ch === 47 && i + 1 < len) {
      const next = source.charCodeAt(i + 1);
      if (next === 47) { i += 2; mode = LINE; continue; }
      if (next === 42) { i += 2; mode = BLOCK; continue; }
      if (canStartRegex) { i += 1; inClass = false; mode = REGEX; continue; }
      i += 1; canStartRegex = true; prevPunct = "/"; continue;
    }
    if (ch === 34 || ch === 39) { quote = ch; mode = STR; i += 1; continue; }
    if (ch === 96) { mode = TPL; i += 1; continue; }
    if (isIdentStart(ch)) {
      const idStart = i;
      i += 1;
      while (i < len && isIdentPart(source.charCodeAt(i))) i += 1;
      const word = source.slice(idStart, i);
      if (word === "function" && prevPunct !== "." && source.startsWith(NEEDLE, idStart)) {
        const okStart = idStart >= 2 && source.charCodeAt(idStart - 1) === 32 && source.charCodeAt(idStart - 2) === 32 && (idStart === 2 || source.charCodeAt(idStart - 3) === 10);
        if (!okStart) fail(`invalid boundary before handleFreeToolAction in ${TARGET_FILE}`);
        if (fnDepth > 0 || matches.length > 0) fail(`duplicate handleFreeToolAction in ${TARGET_FILE}`);
        hStart = idStart - 2; fnDepth = 1; i = idStart + NEEDLE.length; canStartRegex = true; prevPunct = "{";
        continue;
      }
      canStartRegex = prevPunct !== "." && REGEX_KEYWORDS.has(word);
      prevPunct = "id";
      continue;
    }
    if (isDigit(ch)) {
      i += 1;
      while (i < len && (isIdentPart(source.charCodeAt(i)) || source.charCodeAt(i) === 46)) i += 1;
      canStartRegex = false; prevPunct = "num"; continue;
    }
    if (ch === 123) {
      if (tplStack.length > 0) tplStack[tplStack.length - 1] += 1;
      else if (fnDepth > 0) fnDepth += 1;
      canStartRegex = true; prevPunct = "{"; i += 1; continue;
    }
    if (ch === 125) {
      if (tplStack.length > 0) {
        if (tplStack[tplStack.length - 1] === 0) { tplStack.pop(); mode = TPL; i += 1; continue; }
        tplStack[tplStack.length - 1] -= 1;
      } else if (fnDepth > 0) {
        fnDepth -= 1;
        if (fnDepth === 0) {
          let hEnd = i + 1;
          if (hEnd < len && source.charCodeAt(hEnd) === 10) hEnd += 1;
          else if (hEnd < len && source.charCodeAt(hEnd) === 13) {
            if (hEnd + 1 < len && source.charCodeAt(hEnd + 1) === 10) hEnd += 2;
            else fail(`bare CR after handleFreeToolAction in ${TARGET_FILE}`);
          }
          matches.push({ start: hStart, end: hEnd });
          hStart = -1;
        }
      }
      canStartRegex = true; prevPunct = "}"; i += 1; continue;
    }
    if (ch === 41 || ch === 93) { canStartRegex = false; prevPunct = ch === 41 ? ")" : "]"; i += 1; continue; }
    if (ch === 46) { canStartRegex = false; prevPunct = "."; i += 1; continue; }
    if ("([,;:?=!&|^~+-*%<>".indexOf(source[i]) !== -1) { canStartRegex = true; prevPunct = source[i]; i += 1; continue; }
    i += 1;
  }
  if (fnDepth > 0) fail(`unclosed handleFreeToolAction in ${TARGET_FILE}`);
  if (matches.length === 0) return null;
  if (matches.length !== 1) fail(`duplicate handleFreeToolAction in ${TARGET_FILE}`);
  return matches[0];
}
function inspectHandlerEol(span) {
  let lf = 0, crlf = 0;
  for (let i = 0; i < span.length; i += 1) {
    const ch = span.charCodeAt(i);
    if (ch === 13) {
      if (i + 1 < span.length && span.charCodeAt(i + 1) === 10) { crlf += 1; i += 1; }
      else fail(`bare CR inside owned handler in ${TARGET_FILE}`);
    } else if (ch === 10) {
      lf += 1;
    }
  }
  if (lf > 0 && crlf > 0) fail(`mixed EOL inside owned handler in ${TARGET_FILE}`);
  return crlf > 0 ? "\r\n" : "\n";
}
export function utilityCurrentOutputHistoricalSource(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${UTILITY_CURRENT_OUTPUT_FAILURE_PREFIX} source and file must be primitive strings`);
  }
  if (file !== TARGET_FILE || source.length === 0 || source.indexOf(NEEDLE) === -1) return source;
  const spanInfo = findExecutableHandler(source);
  if (!spanInfo) return source;
  const handlerSpan = source.slice(spanInfo.start, spanInfo.end);
  const eol = inspectHandlerEol(handlerSpan);
  const norm = eol === "\r\n" ? handlerSpan.replace(/\r\n/g, "\n") : handlerSpan;
  const fixture = loadFixture();
  if (norm === fixture.before_handler) return source;
  if (norm !== fixture.after_handler) fail(`partial, mutated, mixed, or unknown handleFreeToolAction in ${TARGET_FILE}`);
  const inverted = applyOrdered(norm, fixture.records, "new", "old");
  if (inverted !== fixture.before_handler || sha256(inverted) !== EXPECTED_BEFORE_HANDLER_SHA || utf8Len(inverted) !== EXPECTED_BEFORE_BYTES) {
    fail(`inverted handleFreeToolAction failed pinned before oracle in ${TARGET_FILE}`);
  }
  const restored = eol === "\r\n" ? inverted.replace(/\n/g, "\r\n") : inverted;
  return source.slice(0, spanInfo.start) + restored + source.slice(spanInfo.end);
}
