import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { applyStep6ClosureHistorical } from "./step6-closure-historical.mjs";
import { applyVoiceSpeedPresetDisplayHistorical, verifyVoiceSpeedPresetPhysicalSource } from "./voice-speed-preset-display-historical.mjs";
export const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const FIXTURE_REL_PATH = "tests/fixtures/voice-script-history-panel-source.json";
const REGEX_PREFIX_WORDS = new Set([
  "return", "throw", "case", "else", "typeof", "void", "delete", "in", "of", "await", "yield", "new"
]);

export function normalizeLf(text) {
  if (typeof text !== "string") throw new TypeError("Source content must be a string.");
  return text.replace(/\r\n/g, "\n");
}

export function sha256Hex(text) {
  if (typeof text !== "string") throw new TypeError("Hash input must be a string.");
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const key of Object.keys(value)) deepFreeze(value[key]);
  }
  return value;
}

function loadFrozenFixture() {
  const fixturePath = path.resolve(REPO_ROOT, FIXTURE_REL_PATH);
  const parsed = JSON.parse(fs.readFileSync(fixturePath, "utf8"));
  if (!parsed || parsed.schema !== "voice-script-history-panel-source.v1" || parsed.normalization !== "CRLF_TO_LF_ONLY") {
    throw new Error("Invalid voice-script-history source fixture schema.");
  }
  if (!Array.isArray(parsed.files) || parsed.files.length !== 3) {
    throw new Error("Source fixture must pin exactly 3 candidate files.");
  }
  if (!Array.isArray(parsed.replacements) || parsed.replacements.length !== 27 || parsed.replacements.some((r) => r.count !== 1)) {
    throw new Error("Source fixture must retain exactly 27 replacement records with count 1.");
  }
  return deepFreeze(parsed);
}

export const FROZEN_FIXTURE = loadFrozenFixture();

export function verifyCandidateSources(sourcesByFile) {
  if (!sourcesByFile || typeof sourcesByFile !== "object" || Array.isArray(sourcesByFile)) {
    throw new TypeError("Candidate sources must be an object keyed by relative file path.");
  }
  const expectedFiles = FROZEN_FIXTURE.files.map((entry) => entry.file);
  const suppliedKeys = Object.keys(sourcesByFile);
  if (suppliedKeys.length !== expectedFiles.length || expectedFiles.some((f) => !Object.prototype.hasOwnProperty.call(sourcesByFile, f))) {
    throw new Error(`Expected exact 3 candidate files: ${expectedFiles.join(", ")}`);
  }
  const verified = {};
  const hashes = {};
  for (const entry of FROZEN_FIXTURE.files) {
    const normalized = normalizeLf(sourcesByFile[entry.file]);
    const actualHash = sha256Hex(normalized);
    if (actualHash === entry.base_sha256_lf) {
      throw new Error(`Rejected baseline source for ${entry.file}: hash ${actualHash} matches BASE ${FROZEN_FIXTURE.base_sha}`);
    }
    if (actualHash !== entry.candidate_sha256_lf) {
      throw new Error(`Rejected non-candidate source for ${entry.file}: got ${actualHash}, expected ${entry.candidate_sha256_lf}`);
    }
    verified[entry.file] = normalized;
    hashes[entry.file] = actualHash;
  }
  return Object.freeze({ sources: Object.freeze(verified), hashes: Object.freeze(hashes) });
}

export function readAndVerifyPhysicalCandidateSources() {
  const rawByFile = {};
  for (const entry of FROZEN_FIXTURE.files) {
    const raw = fs.readFileSync(path.resolve(REPO_ROOT, entry.file), "utf8");
    const step6Base = applyStep6ClosureHistorical(raw, entry.file);
    const verified = verifyVoiceSpeedPresetPhysicalSource(step6Base, entry.file);
    rawByFile[entry.file] = applyVoiceSpeedPresetDisplayHistorical(verified, entry.file);
  }
  return verifyCandidateSources(rawByFile);
}

const PINNED_CANDIDATE_SOURCES = readAndVerifyPhysicalCandidateSources();

export function getPinnedCandidateSources() {
  return PINNED_CANDIDATE_SOURCES;
}

export function resolveVerifiedSources(sourcesByFile) {
  return sourcesByFile === undefined ? PINNED_CANDIDATE_SOURCES.sources : verifyCandidateSources(sourcesByFile).sources;
}

function scanQuoted(text, start, quote) {
  let i = start + 1;
  while (i < text.length) {
    if (text[i] === "\\") { i += 2; continue; }
    if (text[i] === quote) return i + 1;
    i += 1;
  }
  throw new Error("Unterminated JS string literal.");
}

function scanRegex(text, start) {
  let i = start + 1;
  let inClass = false;
  while (i < text.length) {
    if (text[i] === "\\") { i += 2; continue; }
    if (text[i] === "[") inClass = true;
    else if (text[i] === "]" && inClass) inClass = false;
    else if (text[i] === "/" && !inClass) {
      i += 1;
      while (i < text.length && /[a-zA-Z]/.test(text[i])) i += 1;
      return i;
    }
    i += 1;
  }
  throw new Error("Unterminated JS regex literal.");
}

export function scanJsDelimiter(text, startIdx, openCh, closeCh, stopOnSemicolon = false, anchorPos = -1) {
  const states = [{ kind: "code", braceDepth: 0 }];
  const braceStarts = [];
  const spans = [];
  let targetDepth = 0;
  let canStartRegex = true;
  let i = startIdx;
  while (i < text.length) {
    const top = states[states.length - 1];
    const ch = text[i];
    if (top.kind === "template") {
      if (ch === "\\") { i += 2; continue; }
      if (ch === "`") { states.pop(); canStartRegex = false; i += 1; continue; }
      if (ch === "$" && text[i + 1] === "{") {
        states.push({ kind: "code", braceDepth: 1 });
        canStartRegex = true;
        i += 2;
        continue;
      }
      i += 1;
      continue;
    }
    if (/\s/.test(ch)) { i += 1; continue; }
    if (ch === "/" && text[i + 1] === "/") {
      const nl = text.indexOf("\n", i + 2);
      i = nl === -1 ? text.length : nl + 1;
      continue;
    }
    if (ch === "/" && text[i + 1] === "*") {
      const end = text.indexOf("*/", i + 2);
      if (end === -1) throw new Error("Unterminated block comment.");
      i = end + 2;
      continue;
    }
    if (ch === "'" || ch === "\"") { i = scanQuoted(text, i, ch); canStartRegex = false; continue; }
    if (ch === "`") { states.push({ kind: "template" }); i += 1; continue; }
    if (ch === "/") {
      if (canStartRegex) { i = scanRegex(text, i); canStartRegex = false; continue; }
      canStartRegex = true;
      i += 1;
      continue;
    }
    if (/[a-zA-Z_$]/.test(ch)) {
      let j = i + 1;
      while (j < text.length && /[a-zA-Z0-9_$]/.test(text[j])) j += 1;
      canStartRegex = REGEX_PREFIX_WORDS.has(text.slice(i, j));
      i = j;
      continue;
    }
    if (/[0-9]/.test(ch)) {
      let j = i + 1;
      while (j < text.length && /[0-9a-fA-FxXoObBn._]/.test(text[j])) j += 1;
      canStartRegex = false;
      i = j;
      continue;
    }
    if (states.length > 1) {
      if (ch === "{") { top.braceDepth += 1; canStartRegex = true; }
      else if (ch === "}") {
        top.braceDepth -= 1;
        if (top.braceDepth === 0) states.pop();
        else canStartRegex = false;
      } else {
        canStartRegex = !")]".includes(ch);
      }
      i += 1;
      continue;
    }
    if (anchorPos < 0 && stopOnSemicolon && targetDepth === 0 && ch === ";") return i + 1;
    if (openCh.includes(ch)) {
      targetDepth += 1;
      if (anchorPos >= 0 && ch === "{") braceStarts.push(i);
    } else if (closeCh.includes(ch)) {
      targetDepth -= 1;
      if (anchorPos >= 0 && ch === "}") {
        const openPos = braceStarts.pop();
        if (openPos !== undefined && openPos <= anchorPos && anchorPos <= i) {
          spans.push({ depth: braceStarts.length + 1, start: openPos, end: i + 1 });
        }
        if (i > anchorPos && braceStarts.length <= 1 && spans.length > 0) return spans;
      }
      if (anchorPos < 0 && !stopOnSemicolon && targetDepth === 0) return i + 1;
    }
    if ((ch === "+" || ch === "-") && text[i + 1] === ch) { canStartRegex = false; i += 2; continue; }
    canStartRegex = !")]".includes(ch);
    i += 1;
  }
  if (anchorPos >= 0) return spans;
  throw new Error(`Unterminated JS block near index ${startIdx}`);
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export function extractFunction(sourceText, fnName) {
  const rx = new RegExp(`^  (?:async )?function ${escapeRegExp(fnName)}\\s*\\(`, "gm");
  const matches = Array.from(sourceText.matchAll(rx));
  if (matches.length !== 1) throw new Error(`Expected unique function ${fnName}, found ${matches.length}`);
  const start = matches[0].index;
  const openParen = sourceText.indexOf("(", start);
  const afterParams = scanJsDelimiter(sourceText, openParen, "(", ")", false);
  const openBrace = sourceText.indexOf("{", afterParams);
  const end = scanJsDelimiter(sourceText, openBrace, "{", "}", false);
  return sourceText.slice(start, end).trimStart();
}

export function extractConstStatement(sourceText, constName) {
  const rx = new RegExp(`^  const ${escapeRegExp(constName)}\\s*=`, "gm");
  const matches = Array.from(sourceText.matchAll(rx));
  if (matches.length !== 1) throw new Error(`Expected unique const ${constName}, found ${matches.length}`);
  const end = scanJsDelimiter(sourceText, matches[0].index, "({[", ")}]", true);
  return sourceText.slice(matches[0].index, end).trimStart();
}

export function extractStatementAfter(sourceText, startPos) {
  const end = scanJsDelimiter(sourceText, startPos, "({[", ")}]", true);
  return sourceText.slice(startPos, end).trimStart();
}

export function extractEnclosingScopes(sourceText, anchorText) {
  const scopes = [];
  let pos = 0;
  while ((pos = sourceText.indexOf(anchorText, pos)) !== -1) {
    const spans = scanJsDelimiter(sourceText, 0, "{", "}", false, pos);
    const depth2 = spans.find((s) => s.depth === 2) || spans[0];
    if (!depth2) throw new Error(`No enclosing scope for anchor: ${anchorText}`);
    scopes.push(sourceText.slice(Math.max(0, depth2.start - 140), depth2.end));
    pos += anchorText.length;
  }
  if (!scopes.length) throw new Error(`Anchor not found in source: ${anchorText}`);
  return scopes;
}

export function countOccurrences(haystack, needle) {
  if (!needle) throw new Error("Search needle must be non-empty.");
  let count = 0;
  let pos = 0;
  while ((pos = haystack.indexOf(needle, pos)) !== -1) { count += 1; pos += needle.length; }
  return count;
}

export function computeFullInverse(sourcesByFile) {
  const verified = resolveVerifiedSources(sourcesByFile);
  const inverted = {};
  for (const entry of FROZEN_FIXTURE.files) {
    let text = verified[entry.file];
    const records = FROZEN_FIXTURE.replacements.filter((r) => r.file === entry.file);
    for (let i = records.length - 1; i >= 0; i -= 1) {
      const rec = records[i];
      const count = countOccurrences(text, rec.new);
      if (count !== rec.count || rec.count !== 1) throw new Error(`Inverse count error in ${entry.file} #${i}: ${count}`);
      const idx = text.indexOf(rec.new);
      text = text.slice(0, idx) + rec.old + text.slice(idx + rec.new.length);
    }
    const actualBaseHash = sha256Hex(text);
    if (actualBaseHash !== entry.base_sha256_lf) throw new Error(`Inverse hash error in ${entry.file}: ${actualBaseHash}`);
    inverted[entry.file] = text;
  }
  return Object.freeze(inverted);
}

export function readRealGitBase(relPath) {
  if (!FROZEN_FIXTURE.files.some((entry) => entry.file === relPath)) throw new Error(`Invalid Git lookup file: ${relPath}`);
  return normalizeLf(execFileSync("git", ["show", `${FROZEN_FIXTURE.base_sha}:${relPath}`], {
    cwd: REPO_ROOT,
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024
  }));
}
