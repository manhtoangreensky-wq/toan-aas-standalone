import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { shellMetadataNaturalCopy6c1HistoricalSource } from "./shell-metadata-natural-copy-6c1-historical.mjs";
import { applyWorkspaceDraftResumeCopyHistorical } from "./workspace-draft-resume-copy-historical.mjs";
import { applyVoiceScriptHistoryHistorical } from "./voice-script-history-historical.mjs";
import { applyStep6ClosureHistorical } from "./step6-closure-historical.mjs";

const FAILURE_IDENTITY = "Unreviewed public legal/privacy clarity 6b history";
const EXPECTED_FIXTURE_SHA256 = "2d620e2f22ffdd8287c541c85cf91cbec2c399219173a2bc2754a284cf3acfd7";
const EXPECTED_SPEC_ID = "PUBLIC-LEGAL-PRIVACY-CLARITY-6B";
const EXPECTED_BASE_SHA = "a61bffa647d860b4ee28444ef491a49872e2db48";
const CSS_FILE = "static/portal/portal-theme.css";
const FIXTURE_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../fixtures/public-legal-privacy-clarity-6b-history.json");

const EXPECTED_FILES = [
  ["static/portal/portal.js", "8a584431aa3885520a92273c2cb071b92345648c5e106d1e6a20cc76d6719a6f", "dc7eb001283c901ceb6556732f3794aa1539fea45788820c74e9bd47f7f74d5d"],
  ["static/portal/portal-i18n.js", "9853fe987fcab5ef39c38933e72aab339bf0a49a2984786da0803f19eccc4478", "a7786e2c5b4a960132f56ccc71f5b66eb5ccacedbc6b56828bd3a1fa636635c2"],
  ["copyfast_pages.py", "93382a7aa0d2a2a151ba6bcaa0daca9b216e43cb955393fa2d0b2c1eb701c48d", "d6d14b517d054a6b27fe1f9a369f3a5c2e22258d125d8f541b60f6b45f99e76b"],
  ["static/portal/portal-theme.css", "7b97d5dc87d0de24f19eeda580d91c4edf010e4506cd391fa8e7bdaf30a82dd9", "197b86150dce6ccec5c572c301d13cabd85094240feecb6b9891c747d2899291"],
];

const EXPECTED_RECORDS = [
  ["legal-notice-renderer", "static/portal/portal.js", "9e69afac43dfb79371268b83117736a64ce69e14b30758360b963bc37d67fd33", "33a11d27ce7e4f6ae7785021a227ee443bb1fce5aa0a60f304ff0b92a06ba9dd"],
  ["legal-privacy-catalogue", "static/portal/portal-i18n.js", "31ef1cf4e17f7716bc244adf05e9f9aecbd7e9d2d64d3e3f28900898d51ffe61", "52342e9d00627932287310d951c3320a6a833ace270d9740ff72f31c16944a46"],
  ["legal-privacy-descriptions", "copyfast_pages.py", "8dc3f7d92cfc0333296a784728ef5357f7bda4d079eea7e28670fcd8a64bc8fd", "5e8a2a6dc4134fcb9fff7345f6c6f76394984dc3493ad32783fd86c2e952c8a9"],
  ["legal-privacy-notice-styles", "static/portal/portal-theme.css", "0e827d5bd0218bfbbc5cd05527166c421402127df7cede3ba3520e66a0e08ec6", "1ed221e17764722f0bfb02ead076213186610d1ee0a51049413b5f692223b115"],
];

const PORTAL_SIGNALS = [
  "portal-legal-privacy-page",
  "const noticeTitle",
  "const noticeBody",
  "${noticeTitle}",
  "${noticeBody}",
  '"Chưa có nội dung chính thức"',
  '"Chính sách riêng tư chưa được công bố tại đây."',
  '"Điều khoản sử dụng chưa được công bố tại đây."',
];

const I18N_SIGNALS = [
  '"Thông tin về điều khoản sử dụng của TOAN AAS."',
  '"Thông tin về quyền riêng tư khi sử dụng TOAN AAS."',
  '"Chưa có nội dung chính thức"',
  '"Điều khoản sử dụng chưa được công bố tại đây."',
  '"Chính sách riêng tư chưa được công bố tại đây."',
  '"Information about the TOAN AAS Terms of Use."',
  '"Information about privacy when using TOAN AAS."',
  '"No official content yet"',
  '"The Terms of Use have not been published here yet."',
  '"The Privacy Policy has not been published here yet."',
  '"关于 TOAN AAS 使用条款的信息。"',
  '"关于使用 TOAN AAS 时隐私方面的信息。"',
  '"暂无正式内容"',
  '"使用条款尚未在此发布。"',
  '"隐私政策尚未在此发布。"',
];

const PAGES_LEGAL_SIGNALS = [
  '"Thông tin về điều khoản sử dụng của TOAN AAS."',
  '"Information about the TOAN AAS Terms of Use."',
  '"关于 TOAN AAS 使用条款的信息。"',
];

const PAGES_PRIVACY_SIGNALS = [
  '"Thông tin về quyền riêng tư khi sử dụng TOAN AAS."',
  '"Information about privacy when using TOAN AAS."',
  '"关于使用 TOAN AAS 时隐私方面的信息。"',
];

const CSS_SIGNALS = [
  "/* PUBLIC-LEGAL-PRIVACY-CLARITY-6B",
  ":root .portal-page.portal-legal-privacy-page",
  ".portal-page.portal-legal-privacy-page .portal-notice--info",
  ".portal-legal-privacy-page .portal-notice--info",
];

function failHistory() {
  throw new Error(FAILURE_IDENTITY);
}

function sha256Hex(text) {
  return crypto.createHash("sha256").update(text, "utf8").digest("hex");
}

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function hasExactKeys(obj, expectedKeys) {
  const keys = Object.keys(obj);
  return keys.length === expectedKeys.length && keys.every((key, i) => key === expectedKeys[i]);
}

function escapeRegExp(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function buildOperations() {
  let parsed;
  try {
    const normalizedRaw = fs.readFileSync(FIXTURE_PATH, "utf8").replace(/\r\n/g, "\n");
    if (sha256Hex(normalizedRaw) !== EXPECTED_FIXTURE_SHA256) failHistory();
    parsed = JSON.parse(normalizedRaw);
  } catch {
    failHistory();
  }
  if (
    !isPlainObject(parsed) ||
    !hasExactKeys(parsed, ["spec_id", "base_sha", "files", "records"]) ||
    parsed.spec_id !== EXPECTED_SPEC_ID ||
    parsed.base_sha !== EXPECTED_BASE_SHA ||
    !isPlainObject(parsed.files) ||
    !hasExactKeys(parsed.files, EXPECTED_FILES.map(([file]) => file)) ||
    !Array.isArray(parsed.records) ||
    parsed.records.length !== EXPECTED_RECORDS.length
  ) {
    failHistory();
  }
  for (const [file, beforeSha, afterSha] of EXPECTED_FILES) {
    const meta = parsed.files[file];
    if (
      !isPlainObject(meta) ||
      !hasExactKeys(meta, ["before_lf_sha256", "after_lf_sha256"]) ||
      meta.before_lf_sha256 !== beforeSha ||
      meta.after_lf_sha256 !== afterSha
    ) {
      failHistory();
    }
  }
  const ops = new Map();
  for (let i = 0; i < EXPECTED_RECORDS.length; i += 1) {
    const [id, file, beforeSha, afterSha] = EXPECTED_RECORDS[i];
    const rec = parsed.records[i];
    if (
      !isPlainObject(rec) ||
      !hasExactKeys(rec, ["id", "file", "before", "after", "before_sha256", "after_sha256"]) ||
      rec.id !== id || rec.file !== file ||
      typeof rec.before !== "string" || typeof rec.after !== "string" ||
      rec.before_sha256 !== beforeSha || rec.after_sha256 !== afterSha ||
      sha256Hex(rec.before) !== beforeSha || sha256Hex(rec.after) !== afterSha
    ) {
      failHistory();
    }
    if (file === CSS_FILE && (!rec.after.startsWith(rec.before) || rec.after.length <= rec.before.length)) {
      failHistory();
    }
    const opBefore = file === CSS_FILE ? "" : rec.before;
    const opAfter = file === CSS_FILE ? rec.after.slice(rec.before.length) : rec.after;
    const lines = opAfter.split("\n");
    const guard = lines[0] === "" ? "(?<!\\r)" : "";
    const pattern = new RegExp(guard + lines.map(escapeRegExp).join("(\\r+\\n|\\r|\\n)"), "g");
    ops.set(file, {
      opBeforeLf: opBefore,
      opBeforeCrlf: opBefore.replace(/\n/g, "\r\n"),
      sepCount: lines.length - 1,
      pattern,
    });
  }
  return ops;
}

function hasScopedSignal(source, startRe, endSuffix, maxChars, tokens) {
  for (const match of source.matchAll(startRe)) {
    const start = match.index + match[0].length;
    const rest = source.slice(start, start + maxChars);
    const endRe = new RegExp(`\\r?\\n${escapeRegExp(match[1])}${endSuffix}`);
    const endMatch = endRe.exec(rest);
    const body = endMatch ? rest.slice(0, endMatch.index) : rest;
    if (tokens.some((token) => body.includes(token))) return true;
  }
  return false;
}

function hasOwned6bSignal(file, source) {
  if (file === "static/portal/portal.js") {
    return (
      source.includes('<article class="portal-page portal-legal-privacy-page">${renderHero(') ||
      hasScopedSignal(source, /(?:^|[\r\n])([ \t]*)function\s+renderLegal\b[^\r\n{]*\{/g, "(?:\\}|function\\b)", 3000, PORTAL_SIGNALS)
    );
  }
  if (file === "static/portal/portal-i18n.js") {
    return hasScopedSignal(source, /(?:^|[\r\n])([ \t]*)(?:Object\.assign\(\s*)?LEGAL_PRIVACY_MESSAGES\.(?:vi|en|zh)\b/g, "\\}", 2500, I18N_SIGNALS);
  }
  if (file === "copyfast_pages.py") {
    return (
      hasScopedSignal(source, /(?:^|[\r\n])([ \t]*)["']\/legal["']\s*:\s*\{/g, "\\}", 800, PAGES_LEGAL_SIGNALS) ||
      hasScopedSignal(source, /(?:^|[\r\n])([ \t]*)["']\/privacy["']\s*:\s*\{/g, "\\}", 800, PAGES_PRIVACY_SIGNALS)
    );
  }
  if (file === CSS_FILE) return CSS_SIGNALS.some((token) => source.includes(token));
  return false;
}

const OPERATIONS = buildOperations();

/** Invert reviewed PUBLIC-LEGAL-PRIVACY-CLARITY-6B UI deltas for a known file path. */
export function publicLegalPrivacyClarity6bHistoricalSource(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError("source and file must be strings");
  }
  if (source.length === 0) return source;
  if (file === "static/portal/portal-motion.js") return applyStep6ClosureHistorical(source, file);
  const op = OPERATIONS.get(file);
  if (!op) return source;
  source = applyStep6ClosureHistorical(source, file);
  source = applyVoiceScriptHistoryHistorical(source, file);
  source = applyWorkspaceDraftResumeCopyHistorical(source, file);
  source = shellMetadataNaturalCopy6c1HistoricalSource(source, file);

  const matches = Array.from(source.matchAll(op.pattern));
  if (matches.length > 1) failHistory();
  if (matches.length === 0) {
    if (hasOwned6bSignal(file, source)) failHistory();
    return source;
  }

  const match = matches[0];
  const eol = match[1];
  if (eol !== "\n" && eol !== "\r\n") failHistory();
  for (let i = 2; i <= op.sepCount; i += 1) {
    if (match[i] !== eol) failHistory();
  }

  const replacement = eol === "\r\n" ? op.opBeforeCrlf : op.opBeforeLf;
  const inverted = source.slice(0, match.index) + replacement + source.slice(match.index + match[0].length);
  if (hasOwned6bSignal(file, inverted)) failHistory();
  return inverted;
}
