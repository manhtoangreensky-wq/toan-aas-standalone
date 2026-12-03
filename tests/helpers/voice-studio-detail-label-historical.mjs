// Finite historical compatibility adapter for VOICE-STUDIO-DETAIL-LABEL-HISTORY-06B. Never loaded by the app.
import assert from "node:assert/strict";

const FAIL = "Unreviewed voice studio detail label history", PORTAL_FILE = "static/portal/portal.js";
const DETAIL_FN = "renderVoiceStudioDetail", CARD_FN = "renderVoiceScriptCard";
const REGEX_KW = new Set(["return", "case", "throw", "typeof", "void", "delete", "in", "of", "instanceof", "new", "else", "do", "yield", "await"]);
const WORD_RE = /[A-Za-z0-9_$]+/y;
const LINE_CMT_RE = /'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\/\*.*?\*\/|(\/\/|\/\*)/g;
const RECORDS = [
  [DETAIL_FN, "renderFields(voiceStudioVaultFields(context), canUpdate, context, voiceStudioVaultValues(vault))", 'renderFields(voiceStudioVaultFields(context), canUpdate, context, voiceStudioVaultValues(vault), "voice-vault-" + String(vault.id))'],
  [DETAIL_FN, 'renderFields(voiceStudioScriptFields(), canScriptCreate, context, { script_kind: "narration", language: String(vault.language || "vi"), pace_wpm: "145" })', 'renderFields(voiceStudioScriptFields(), canScriptCreate, context, { script_kind: "narration", language: String(vault.language || "vi"), pace_wpm: "145" }, "voice-script-create-" + String(vault.id))'],
  [CARD_FN, "renderFields(voiceStudioScriptFields(), canUpdate, context, voiceStudioScriptValues(script))", 'renderFields(voiceStudioScriptFields(), canUpdate, context, voiceStudioScriptValues(script), "voice-script-" + scriptId)'],
];
const SIGNAL_RES = RECORDS.map(([, oldExpr]) => new RegExp(oldExpr.slice(0, -1).replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\s*,", "g"));

function skipString(s, i, q) { while (++i < s.length) if (s[i] === "\\") i += 1; else if (s[i] === q) return i + 1; return s.length; }
function skipComment(s, i) { const t = s[i + 1] === "/", p = s.indexOf(t ? "\n" : "*/", i + 2); return p === -1 ? s.length : p + (t ? 1 : 2); }
function skipRegex(s, i) {
  for (let cls = false; ++i < s.length; ) {
    if (s[i] === "\\") i += 1; else if (s[i] === "/" && !cls) return i + 1;
    else if (s[i] === "\n" || s[i] === "\r") return i; else if (s[i] === "[" || s[i] === "]") cls = s[i] === "[";
  }
  return s.length;
}
function hasLineComment(text) {
  LINE_CMT_RE.lastIndex = 0;
  for (let m; (m = LINE_CMT_RE.exec(text)) !== null; ) if (m[1]) return true;
  return false;
}
function findMatchingEnd(s, openIdx) {
  const stack = [s[openIdx]];
  for (let i = openIdx + 1, canRegex = true, wm; i < s.length; ) {
    const ch = s[i];
    if (stack[stack.length - 1] === "tpl") {
      if (ch === "\\") i += 2; else if (ch === "`") { stack.pop(); canRegex = false; i += 1; }
      else if (ch === "$" && s[i + 1] === "{") { stack.push("expr"); canRegex = true; i += 2; } else i += 1;
    } else if (" \t\r\n".includes(ch)) i += 1;
    else if (ch === "/" && (s[i + 1] === "/" || s[i + 1] === "*")) i = skipComment(s, i);
    else if (ch === "'" || ch === '"') { i = skipString(s, i, ch); canRegex = false; }
    else if (ch === "`") { stack.push("tpl"); i += 1; }
    else if (ch === "/" && canRegex) { i = skipRegex(s, i); canRegex = false; }
    else if ("([{".includes(ch)) { stack.push(ch); canRegex = true; i += 1; }
    else if (")]}".includes(ch)) {
      const p = stack.pop();
      if (p !== (ch === ")" ? "(" : ch === "]" ? "[" : p === "expr" ? "expr" : "{")) return -1;
      if (!stack.length) return i;
      canRegex = p === "{" || p === "expr"; i += 1;
    } else if ((ch === "+" || ch === "-") && s[i + 1] === ch) { canRegex = false; i += 2; }
    else if ((WORD_RE.lastIndex = i, wm = WORD_RE.exec(s))) {
      canRegex = (i === 0 || s[i - 1] !== ".") && REGEX_KW.has(wm[0]); i = WORD_RE.lastIndex;
    } else { canRegex = ch !== "."; i += 1; }
  }
  return -1;
}
function findOwnerSpan(s, fnName) {
  const re = new RegExp(`(?<![A-Za-z0-9_$])(?:async[ \\t]+)?function[ \\t]+${fnName}[ \\t]*\\(`, "g");
  const spans = [];
  for (let m; (m = re.exec(s)) !== null; ) {
    if (hasLineComment(s.slice(s.lastIndexOf("\n", m.index) + 1, m.index))) continue;
    const closeParen = findMatchingEnd(s, m.index + m[0].length - 1);
    if (closeParen === -1) continue;
    let openBrace = closeParen + 1;
    while (openBrace < s.length) {
      if (" \t\r\n".includes(s[openBrace])) openBrace += 1;
      else if (s[openBrace] === "/" && (s[openBrace + 1] === "/" || s[openBrace + 1] === "*")) openBrace = skipComment(s, openBrace);
      else break;
    }
    if (s[openBrace] !== "{") continue;
    const closeBrace = findMatchingEnd(s, openBrace);
    assert.notEqual(closeBrace, -1, `${FAIL}: unterminated ${fnName}`);
    spans.push([openBrace, closeBrace + 1]);
  }
  assert.equal(spans.length, 1, `${FAIL}: expected single ${fnName}`);
  return spans[0];
}
export function voiceStudioDetailLabelHistoricalSource(source, file) {
  assert.equal(typeof source, "string", `${FAIL}: source must be a string`);
  assert.equal(typeof file, "string", `${FAIL}: file must be a string`);
  if (file !== PORTAL_FILE) return source;
  if (!SIGNAL_RES.some((re) => { re.lastIndex = 0; return re.test(source); })) return source;
  const spans = { [DETAIL_FN]: findOwnerSpan(source, DETAIL_FN), [CARD_FN]: findOwnerSpan(source, CARD_FN) };
  const edits = RECORDS.map(([owner, oldExpr, newExpr], idx) => {
    const sigCount = (source.match(SIGNAL_RES[idx]) || []).length;
    const pos = source.indexOf(newExpr);
    assert.ok(sigCount === 1 && pos !== -1 && source.indexOf(newExpr, pos + newExpr.length) === -1, `${FAIL}: expected single approved call ${idx}`);
    const [s, e] = spans[owner], [os, oe] = spans[owner === DETAIL_FN ? CARD_FN : DETAIL_FN];
    const inOwner = pos >= s && pos + newExpr.length <= e, inOther = pos >= os && pos + newExpr.length <= oe;
    assert.ok(inOwner && ((s >= os && e <= oe) || !inOther), `${FAIL}: wrong owner for call ${idx}`);
    return [pos, newExpr.length, oldExpr];
  });
  return edits.sort((a, b) => b[0] - a[0]).reduce((acc, [pos, len, oldExpr]) => acc.slice(0, pos) + oldExpr + acc.slice(pos + len), source);
}
