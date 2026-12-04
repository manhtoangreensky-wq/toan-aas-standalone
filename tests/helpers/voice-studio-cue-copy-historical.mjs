// Finite historical compatibility adapter for VOICE-STUDIO-CUE-NATURAL-FEEDBACK-HISTORY-06D2A. Never loaded by the app.
import { voiceStudioFormCopyHistoricalSource } from "./voice-studio-form-copy-historical.mjs";

const FAIL = "Unreviewed Voice studio cue copy history";
export const I18N_FILE = "static/portal/portal-i18n.js";
const OWNER_LINE = "  const VOICE_STUDIO_UI_COPY_ROWS = [";
const FOLLOWING_LINE = '    ["feedback.filtered","Đã áp dụng bộ lọc.","Filters applied.","已应用筛选条件。"],';
const rec = (key, vi, en, zh) => Object.freeze({ key, vi, en, zh, row: `    ${JSON.stringify([key, vi, en, zh])},` });
export const RECORDS = Object.freeze([
  rec("feedback.cueReady", "Đã hiển thị bảng nhịp đọc.", "Reading timing guide is ready.", "已显示朗读节奏指南。"),
  rec("feedback.cueUnavailable", "Chưa tải được bảng nhịp đọc. Hãy thử lại.", "Couldn't load the reading timing guide. Please try again.", "未能加载朗读节奏指南，请重试。"),
  rec("feedback.cueSelectionInvalid", "Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.", "The profile or script is invalid. Please reload the page.", "档案或台词无效，请刷新页面。"),
]);
const KEYS = new Set(RECORDS.map((r) => r.key));
const ESC = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", v: "\v" };
const RE_KW = new Set(["return", "case", "throw", "else", "do", "typeof", "void", "delete", "in", "instanceof", "new", "await", "yield", "export", "default", "of"]);
const ID0 = /[A-Za-z_$]/, ID = /[A-Za-z0-9_$]/;
const readHex = (s, i, n) => (i + n <= s.length && /^[0-9a-fA-F]+$/.test(s.slice(i, i + n)) ? Number.parseInt(s.slice(i, i + n), 16) : -1);
function hasTriple(elems) {
  for (let i = 0; i + 2 < elems.length; i += 1) {
    if (elems[i] !== null && elems[i + 1] !== null && elems[i + 2] !== null && RECORDS.some((r) => r.vi === elems[i] && r.en === elems[i + 1] && r.zh === elems[i + 2])) return true;
  }
  return false;
}
function decodeString(src, start, isTpl) {
  const q = isTpl ? "`" : src[start];
  let out = "", i = start + 1;
  while (i < src.length) {
    const ch = src[i];
    if (ch === q) return { text: out, next: i + 1, interp: false };
    if (isTpl && ch === "$" && src[i + 1] === "{") return { text: null, next: i + 2, interp: true };
    if (!isTpl && (ch === "\n" || ch === "\r")) return { text: null, next: i, interp: false };
    if (ch !== "\\") { out += ch; i += 1; continue; }
    if (++i >= src.length) break;
    const e = src[i];
    if (e === "\r" || e === "\n") { i += e === "\r" && src[i + 1] === "\n" ? 2 : 1; continue; }
    if (Object.prototype.hasOwnProperty.call(ESC, e)) { out += ESC[e]; i += 1; continue; }
    if (e === "u" && src[i + 1] === "{") {
      const end = src.indexOf("}", i + 2), cp = end > i + 2 && end - i <= 12 ? readHex(src, i + 2, end - i - 2) : -1;
      if (cp >= 0 && cp <= 0x10ffff) { out += String.fromCodePoint(cp); i = end + 1; continue; }
    } else if (e === "x" || e === "u") {
      const n = e === "x" ? 2 : 4, cp = readHex(src, i + 1, n);
      if (cp >= 0) { out += String.fromCharCode(cp); i += n + 1; continue; }
    }
    out += e === "0" && !(src[i + 1] >= "0" && src[i + 1] <= "9") ? "\0" : e;
    i += 1;
  }
  return { text: null, next: i, interp: false };
}
function skipRegex(src, start) {
  for (let i = start + 1, inClass = false; i < src.length; i += 1) {
    const ch = src[i];
    if (ch === "\n" || ch === "\r") return start + 1;
    if (ch === "\\") { if (src[i + 1] === "\n" || src[i + 1] === "\r") return start + 1; i += 1; continue; }
    if (ch === "[") inClass = true;
    else if (ch === "]" && inClass) inClass = false;
    else if (ch === "/" && !inClass) return i + 1;
  }
  return start + 1;
}
function scanCode(src, matchStart, skipStart, skipEnd) {
  const arrays = [], braces = [], pushNull = () => { if (arrays.length) arrays[arrays.length - 1].push(null); };
  let i = 0, canRegex = true, afterDot = false, sawMatch = matchStart < 0;
  while (i < src.length) {
    if (i === matchStart) sawMatch = true;
    if (skipStart >= 0 && i >= skipStart && i < skipEnd) { i = skipEnd; canRegex = true; afterDot = false; continue; }
    const ch = src[i];
    if (ch === " " || ch === "\t" || ch === "\r" || ch === "\n") { i += 1; continue; }
    if (ch === "/" && src[i + 1] === "/") { const nl = src.indexOf("\n", i + 2); i = nl < 0 ? src.length : nl + 1; continue; }
    if (ch === "/" && src[i + 1] === "*") { const end = src.indexOf("*/", i + 2); i = end < 0 ? src.length : end + 2; continue; }
    const wasDot = afterDot; afterDot = false;
    if (ch === "/" && canRegex) { i = skipRegex(src, i); canRegex = false; continue; }
    if (ch === '"' || ch === "'" || ch === "`") {
      const tok = decodeString(src, i, ch === "`");
      if (tok.text !== null) { if (KEYS.has(tok.text)) return { signal: true, sawMatch }; if (arrays.length) arrays[arrays.length - 1].push(tok.text); }
      else pushNull();
      if (tok.interp) braces.push("tpl");
      canRegex = tok.interp; i = tok.next; continue;
    }
    if (ch === "[") { pushNull(); arrays.push([]); canRegex = true; i += 1; continue; }
    if (ch === "]") { if (arrays.length && hasTriple(arrays.pop())) return { signal: true, sawMatch }; canRegex = false; i += 1; continue; }
    if (ch === "{") { pushNull(); braces.push("b"); canRegex = true; i += 1; continue; }
    if (ch === "}") {
      if (braces.pop() === "tpl") { const tok = decodeString(src, i, true); if (tok.interp) braces.push("tpl"); canRegex = tok.interp; i = tok.next; continue; }
      canRegex = true; i += 1; continue;
    }
    if (ID0.test(ch)) { let j = i + 1; while (j < src.length && ID.test(src[j])) j += 1; canRegex = !wasDot && RE_KW.has(src.slice(i, j)); pushNull(); i = j; continue; }
    if (ch === ")" || (ch === "+" && src[i + 1] === "+") || (ch === "-" && src[i + 1] === "-")) { canRegex = false; i += ch === ")" ? 1 : 2; continue; }
    if (ch >= "0" && ch <= "9") { let j = i + 1; while (j < src.length && (ID.test(src[j]) || src[j] === ".")) j += 1; pushNull(); canRegex = false; i = j; continue; }
    if (ch !== ",") pushNull();
    afterDot = ch === "."; canRegex = !afterDot; i += 1;
  }
  while (arrays.length) { if (hasTriple(arrays.pop())) return { signal: true, sawMatch }; }
  return { signal: false, sawMatch };
}
function findExactMatches(src) {
  const hits = [];
  for (const eol of ["\r\n", "\n"]) {
    const block = [OWNER_LINE, ...RECORDS.map((r) => r.row), FOLLOWING_LINE].join(eol);
    for (let from = 0, idx; (idx = src.indexOf(block, from)) >= 0; from = idx + 1) {
      const end = idx + block.length;
      if ((idx === 0 || src[idx - 1] === "\n") && (end === src.length || src[end] === "\n" || src.startsWith("\r\n", end))) hits.push({ matchStart: idx, skipStart: idx + OWNER_LINE.length + eol.length, skipEnd: end - FOLLOWING_LINE.length });
    }
  }
  return hits;
}
export function voiceStudioCueCopyHistoricalSource(source, file) {
  if (typeof source !== "string") throw new TypeError(`${FAIL}: source must be a string`);
  if (typeof file !== "string") throw new TypeError(`${FAIL}: file must be a string`);
  if (file !== I18N_FILE) return source;
  source = voiceStudioFormCopyHistoricalSource(source, file);
  const hits = findExactMatches(source);
  if (hits.length > 1) throw new Error(`${FAIL}: duplicate cue copy block`);
  const hit = hits[0] || { matchStart: -1, skipStart: -1, skipEnd: -1 };
  const res = scanCode(source, hit.matchStart, hit.skipStart, hit.skipEnd);
  if (!res.sawMatch || res.signal) throw new Error(`${FAIL}: invalid cue copy history`);
  return hits.length ? source.slice(0, hit.skipStart) + source.slice(hit.skipEnd) : source;
}
