import crypto from "node:crypto";
import fs from "node:fs";
export const LANDING_NATURAL_FAILURE_PREFIX = "FAIL:";
export const LANDING_NATURAL_SCHEMA = "landing-customer-natural-copy.v1";
export const LANDING_NATURAL_SPEC_ID = "LANDING-CUSTOMER-NATURAL-COPY";
export const LANDING_NATURAL_BASE_SHA = "41166e08aec971593246eb57baab662e437c28c2";
export const LANDING_NATURAL_TARGET_FILE = "static/portal/portal-i18n.js";
export const LANDING_NATURAL_BEFORE_LF_SHA256 = "633412997efa12444eabf42fc4d2ee984595a76d15efaff18b73f0b3575db09d";
export const LANDING_NATURAL_AFTER_LF_SHA256 = "25fdd0a2501e3a928b60b51e52519d140045f3179a45465b819b46260296f4a1";
export const LANDING_NATURAL_BEFORE_BLOCK_LF_SHA256 = "2d18d560f3d024f3c61426121ec5b688b503142492cbb6f5ab4f5bff0dd70513";
export const LANDING_NATURAL_AFTER_BLOCK_LF_SHA256 = "e9b3b0969a10db7bd7d534b73ca7cc5fa02908a8e7dee36cba973285ae7515d8";
export const LANDING_NATURAL_FIXTURE_LF_SHA256 = "614df7a77772c500a6c7f77b15c41bdf7b58da959f84d4efd07a71069be3c79c";
const FIXTURE_URL = new URL("../fixtures/landing-customer-natural-copy.json", import.meta.url);
const BLOCK_OPEN = "  const LANDING_MESSAGES = {";
const BLOCK_CLOSE = "  };";
const LOCALE_ORDER = ["vi", "en", "zh"];
const fail = (reason) => new Error(`${LANDING_NATURAL_FAILURE_PREFIX} ${reason}`);
const sha256Hex = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");
const hasLineBoundary = (text, start, len) =>
  (start === 0 || text[start - 1] === "\n" || text[start - 1] === "\r") &&
  (start + len === text.length || text[start + len] === "\n" || text[start + len] === "\r");
let cachedRaw = null;
let cachedCompiled = null;
let recentSuccesses = [];
function rememberSuccess(compiled, source, result) {
  const kept = recentSuccesses.filter((entry) => entry.compiled === compiled && entry.source !== source);
  recentSuccesses = [{ compiled, source, result }, ...kept].slice(0, 2);
}
function countOccurrences(haystack, needle) {
  let count = 0;
  let pos = 0;
  while ((pos = haystack.indexOf(needle, pos)) !== -1) {
    count += 1;
    pos += 1;
  }
  return count;
}
function detectEol(text) {
  if (/\r(?!\n)/.test(text)) return "invalid";
  const hasCrlf = text.includes("\r\n");
  const hasBareLf = text.replace(/\r\n/g, "").includes("\n");
  if (hasCrlf && hasBareLf) return "invalid";
  return hasCrlf ? "\r\n" : hasBareLf ? "\n" : "";
}
export function validateLandingNaturalFixture(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw fail("landing natural copy fixture must be an object");
  }
  if (
    data.schema !== LANDING_NATURAL_SCHEMA || data.spec_id !== LANDING_NATURAL_SPEC_ID ||
    data.base_sha !== LANDING_NATURAL_BASE_SHA || data.file !== LANDING_NATURAL_TARGET_FILE ||
    data.before_lf_sha256 !== LANDING_NATURAL_BEFORE_LF_SHA256 || data.after_lf_sha256 !== LANDING_NATURAL_AFTER_LF_SHA256
  ) {
    throw fail("landing natural copy fixture envelope mismatch");
  }
  if (!Array.isArray(data.rows) || data.rows.length !== 78) {
    throw fail("landing natural copy fixture must contain exactly 78 rows");
  }
  const seenPairs = new Set();
  const keysByLocale = { vi: [], en: [], zh: [] };
  const compiledRows = [];
  for (let i = 0; i < data.rows.length; i += 1) {
    const row = data.rows[i];
    if (!row || typeof row !== "object" || Array.isArray(row)) throw fail(`invalid fixture row at index ${i}`);
    const expectedLocale = LOCALE_ORDER[Math.floor(i / 26)];
    const { key, locale, old: oldVal, new: newVal } = row;
    if ([key, locale, oldVal, newVal].some((v) => typeof v !== "string")) throw fail(`fixture row ${i} fields must be strings`);
    if (locale !== expectedLocale) throw fail(`fixture row ${i} locale order mismatch`);
    if (!key.startsWith("landing.") || !oldVal.trim() || !newVal.trim() || oldVal === newVal) {
      throw fail(`fixture row ${i} must have nonempty non-noop landing copy`);
    }
    if (/[\r\n]/.test(key) || /[\r\n]/.test(oldVal) || /[\r\n]/.test(newVal)) throw fail(`fixture row ${i} must be single-line`);
    const pairKey = `${locale}:${key}`;
    if (seenPairs.has(pairKey)) throw fail(`duplicate fixture row ${pairKey}`);
    seenPairs.add(pairKey);
    keysByLocale[locale].push(key);
    const keyLit = JSON.stringify(key);
    const oldLit = JSON.stringify(oldVal);
    const newLit = JSON.stringify(newVal);
    compiledRows.push({
      locale, key, old: oldVal, new: newVal,
      signal: `${keyLit}: ${newLit}`, oldLine: `      ${keyLit}: ${oldLit},`, newLine: `      ${keyLit}: ${newLit},`,
    });
  }
  const viKeys = keysByLocale.vi;
  if (new Set(viKeys).size !== 26 || keysByLocale.en.length !== 26 || keysByLocale.zh.length !== 26) {
    throw fail("fixture locale keysets must each contain 26 unique keys");
  }
  for (let i = 0; i < 26; i += 1) {
    if (keysByLocale.en[i] !== viKeys[i] || keysByLocale.zh[i] !== viKeys[i]) throw fail(`fixture key order mismatch at position ${i}`);
  }
  return { rows: compiledRows, signals: compiledRows.map((row) => row.signal) };
}
function loadCompiled() {
  let rawBytes;
  try { rawBytes = fs.readFileSync(FIXTURE_URL); } catch { throw fail("cannot read landing natural copy fixture"); }
  if (cachedRaw && Buffer.compare(cachedRaw, rawBytes) === 0 && cachedCompiled) return cachedCompiled;
  let rawText;
  try { rawText = new TextDecoder("utf-8", { fatal: true }).decode(rawBytes); } catch { throw fail("landing natural copy fixture is not valid UTF-8"); }
  if (/\r(?!\n)/.test(rawText)) throw fail("landing natural copy fixture contains bare CR");
  const normalizedLf = rawText.replace(/\r\n/g, "\n");
  if (sha256Hex(normalizedLf) !== LANDING_NATURAL_FIXTURE_LF_SHA256) throw fail("landing natural copy fixture normalized-LF SHA-256 mismatch");
  let data;
  try { data = JSON.parse(normalizedLf); } catch { throw fail("landing natural copy fixture invalid JSON"); }
  const compiled = validateLandingNaturalFixture(data);
  cachedRaw = rawBytes;
  cachedCompiled = compiled;
  return compiled;
}
function findOwnedBlockBounds(source) {
  const declRe = /[ \t]*const[ \t]+LANDING_MESSAGES[ \t]*=[ \t]*\{[ \t]*/g;
  const starts = [];
  let match;
  while ((match = declRe.exec(source)) !== null) {
    if (hasLineBoundary(source, match.index, match[0].length)) starts.push({ start: match.index, text: match[0] });
  }
  if (starts.length !== 1) throw fail("expected exactly one LANDING_MESSAGES block");
  if (starts[0].text !== BLOCK_OPEN) throw fail("expected exact LANDING_MESSAGES declaration line");
  const blockStart = starts[0].start;
  let pos = blockStart + BLOCK_OPEN.length;
  let blockEnd = -1;
  while ((pos = source.indexOf(BLOCK_CLOSE, pos)) !== -1) {
    if (hasLineBoundary(source, pos, BLOCK_CLOSE.length)) {
      blockEnd = pos + BLOCK_CLOSE.length;
      break;
    }
    pos += 1;
  }
  if (blockEnd === -1) throw fail("unterminated LANDING_MESSAGES block");
  return { blockStart, blockEnd };
}
function parseLandingLocaleRanges(lines) {
  const startMatches = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (/^\s*const\s+LANDING_MESSAGES\s*=\s*\{\s*$/.test(lines[i])) startMatches.push(i);
  }
  if (startMatches.length !== 1) throw fail("expected exactly one LANDING_MESSAGES block");
  const blockStart = startMatches[0];
  const blockEnd = lines.indexOf(BLOCK_CLOSE, blockStart + 1);
  if (blockEnd === -1) throw fail("unterminated LANDING_MESSAGES block");
  const localeOrder = [];
  const ranges = Object.create(null);
  let activeLocale = null;
  let activeStart = -1;
  for (let i = blockStart + 1; i < blockEnd; i += 1) {
    const line = lines[i];
    const openMatch = line.match(/^    (vi|en|zh):\s*\{\s*$/);
    if (openMatch) {
      if (activeLocale !== null) throw fail("nested locale block in LANDING_MESSAGES");
      activeLocale = openMatch[1];
      if (Object.prototype.hasOwnProperty.call(ranges, activeLocale)) throw fail(`duplicate ${activeLocale} block in LANDING_MESSAGES`);
      localeOrder.push(activeLocale);
      activeStart = i;
      continue;
    }
    if (/^    \},?\s*$/.test(line)) {
      if (activeLocale === null) throw fail("unexpected locale block close in LANDING_MESSAGES");
      ranges[activeLocale] = { start: activeStart, end: i };
      activeLocale = null;
      activeStart = -1;
    }
  }
  if (activeLocale !== null || localeOrder.join(",") !== "vi,en,zh") throw fail("invalid LANDING_MESSAGES locale blocks");
  return ranges;
}
export function applyLandingCustomerNaturalHistorical(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${LANDING_NATURAL_FAILURE_PREFIX} source and file must be primitive strings`);
  }
  if (file !== LANDING_NATURAL_TARGET_FILE || source === "") return source;
  const compiled = loadCompiled();
  for (let i = 0; i < recentSuccesses.length; i += 1) {
    const entry = recentSuccesses[i];
    if (entry.compiled === compiled && entry.source === source) {
      if (i !== 0) {
        recentSuccesses.splice(i, 1);
        recentSuccesses.unshift(entry);
      }
      return entry.result;
    }
  }
  const hasSignal = compiled.signals.some((sig) => source.includes(sig));
  if (!hasSignal) {
    rememberSuccess(compiled, source, source);
    return source;
  }
  const { blockStart, blockEnd } = findOwnedBlockBounds(source);
  const prefix = source.slice(0, blockStart);
  const blockText = source.slice(blockStart, blockEnd);
  const suffix = source.slice(blockEnd);
  const blockEol = detectEol(blockText);
  if (blockEol === "invalid") throw fail("mixed or bare-CR line endings inside owned block");
  const blockLf = blockEol === "\r\n" ? blockText.replace(/\r\n/g, "\n") : blockText;
  if (sha256Hex(blockLf) === LANDING_NATURAL_BEFORE_BLOCK_LF_SHA256) {
    throw fail("owned signal outside preimage LANDING_MESSAGES block");
  }
  const lines = blockLf.split("\n");
  const ranges = parseLandingLocaleRanges(lines);
  const prevIdxByLocale = { vi: -1, en: -1, zh: -1 };
  const replacements = [];
  for (const row of compiled.rows) {
    if (countOccurrences(source, row.signal) !== 1) throw fail(`missing or duplicate owned row signal for ${row.locale}.${row.key}`);
    const matchingLines = [];
    for (let idx = 0; idx < lines.length; idx += 1) {
      if (lines[idx] === row.newLine) matchingLines.push(idx);
    }
    if (matchingLines.length !== 1) throw fail(`expected exact unique line for ${row.locale}.${row.key}`);
    const idx = matchingLines[0];
    const range = ranges[row.locale];
    if (idx <= range.start || idx >= range.end) throw fail(`row ${row.locale}.${row.key} outside expected locale block`);
    if (idx <= prevIdxByLocale[row.locale]) throw fail(`row ${row.locale}.${row.key} out of order`);
    prevIdxByLocale[row.locale] = idx;
    replacements.push({ idx, oldLine: row.oldLine });
  }
  if (sha256Hex(blockLf) !== LANDING_NATURAL_AFTER_BLOCK_LF_SHA256) {
    throw fail("owned block does not match accepted postimage SHA-256");
  }
  const outLines = lines.slice();
  for (const { idx, oldLine } of replacements) outLines[idx] = oldLine;
  const outBlockLf = outLines.join("\n");
  if (sha256Hex(outBlockLf) !== LANDING_NATURAL_BEFORE_BLOCK_LF_SHA256) {
    throw fail("inverted owned block does not match accepted preimage SHA-256");
  }
  if (compiled.signals.some((sig) => outBlockLf.includes(sig))) throw fail("residual owned signal after inversion");
  const outBlock = blockEol === "\r\n" ? outBlockLf.replace(/\n/g, "\r\n") : outBlockLf;
  const result = prefix + outBlock + suffix;
  rememberSuccess(compiled, source, result);
  return result;
}
