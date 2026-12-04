import assert from "node:assert/strict";

const OWNED_FILE = "static/portal/portal.css";

export const VOICE_LANE_READABILITY_RECORDS = Object.freeze([
  Object.freeze({ file: OWNED_FILE, old: ".portal-voice-lane-heading p { margin: 0; color: #b7cedd; font-size: 12px; line-height: 1.65; }", new: ".portal-voice-lane-heading p { margin: 0; color: #b7cedd; font-size: 12px; line-height: 1.65; }\n:root .portal-page.portal-voice-studio .portal-voice-lane-rail .portal-voice-lane-heading .portal-section-kicker { color: var(--portal-rail-text); font-size: 12px; }" }),
  Object.freeze({ file: OWNED_FILE, old: ".portal-voice-lane-action { grid-column: 2; align-self: end; color: #83c5ff; font-size: 10px; font-weight: 760; }", new: ".portal-voice-lane-action { grid-column: 2; align-self: end; color: #83c5ff; font-size: 10px; font-weight: 760; }\n:root .portal-page.portal-voice-studio .portal-voice-lane-card :is(.portal-voice-lane-copy strong, .portal-voice-lane-copy > span, .portal-voice-lane-copy em, .portal-voice-lane-action, .portal-voice-lane-icon) { color: var(--portal-ink); }\n:root .portal-page.portal-voice-studio :is(.portal-voice-lane-copy > span, .portal-voice-lane-action) { font-size: 12px; }" }),
]);

const stripCommentsSameLength = (css) => css.replace(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\*[\s\S]*?(?:\*\/|$)/g, (m) => (m.startsWith("/*") ? m.replace(/[^\r\n]/g, " ") : m));

function scanCss(css) {
  const rules = [], topSpans = [], stack = [];
  let stmtStart = 0, topStart = 0, quote = "";
  for (let i = 0; i < css.length; i += 1) {
    const ch = css[i];
    if (quote) {
      if (ch === "\\" && i + 1 < css.length) i += 1;
      else if (ch === quote) quote = "";
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === "{") {
      if (!stack.length) topSpans.push([topStart, i]);
      stack.push({ sel: css.slice(stmtStart, i), start: i, nested: false });
      if (stack.length > 1) stack[stack.length - 2].nested = true;
      stmtStart = i + 1;
    } else if (ch === "}") {
      if (stack.length) {
        const top = stack.pop();
        if (!top.nested) rules.push({ sel: stack.map((x) => x.sel).concat(top.sel).join(" "), body: css.slice(top.start + 1, i) });
        if (!stack.length) topStart = i + 1;
      }
      stmtStart = i + 1;
    } else if (ch === ";" && !stack.length) stmtStart = i + 1;
  }
  if (!stack.length) topSpans.push([topStart, css.length]);
  if (stack.length) rules.push({ sel: stack.map((x) => x.sel).join(" "), body: css.slice(stmtStart) });
  else if (stmtStart < css.length && css.slice(stmtStart).trim()) rules.push({ sel: css.slice(stmtStart), body: "" });
  return { rules, topSpans };
}

function findCleanBlocks(commentFree, topSpans, block) {
  const hits = [];
  for (let pos = commentFree.indexOf(block); pos !== -1; pos = commentFree.indexOf(block, pos + 1)) {
    if (!topSpans.some(([s, e]) => pos >= s && pos <= e)) continue;
    let b = pos - 1;
    while (b >= 0 && (commentFree[b] === " " || commentFree[b] === "\t")) b -= 1;
    if (b >= 0 && !"\r\n};".includes(commentFree[b])) continue;
    let f = pos + block.length;
    while (f < commentFree.length && (commentFree[f] === " " || commentFree[f] === "\t")) f += 1;
    if (f < commentFree.length && !/[\r\n;.#[:*@a-zA-Z_-]/.test(commentFree[f])) continue;
    hits.push({ start: pos, end: pos + block.length });
  }
  return hits;
}

function hasOwnedVoiceLaneSignal(rawSel, rawBody) {
  const sel = rawSel.replace(/\s+/g, " ").trim();
  if (!sel.includes(".portal-voice-lane-")) return false;
  const body = rawBody.replace(/\s+/g, " ").trim();
  const hasBareRoot = /(?:^|[\s,+~>(]):root(?![\w\-[])/.test(sel);
  const hasStudioPage = sel.includes(".portal-page.portal-voice-studio");
  const hasStudioOrPage = sel.includes(".portal-voice-studio") || sel.includes(".portal-page");
  const hasThemeVar = body.includes("--portal-rail-text") || body.includes("--portal-ink");
  const hasKicker = sel.includes(".portal-section-kicker") && (hasStudioOrPage || sel.includes(".portal-voice-lane-rail") || hasThemeVar);
  const hasLeaf = /\.(?:portal-voice-lane-copy\s*(?:>|strong\b|em\b)|portal-voice-lane-(?:action|icon)\b)/.test(sel);
  return hasBareRoot || sel.includes(":is(") || hasKicker || (hasStudioPage && (hasThemeVar || hasLeaf || body.includes("font-size:"))) || (hasStudioOrPage && (hasThemeVar || body.includes("font-size: 12px"))) || (hasLeaf && hasThemeVar);
}

export function voiceLaneReadabilityHistoricalSource(source, file) {
  assert.equal(typeof source, "string", "voiceLaneReadabilityHistoricalSource requires string source");
  const normalizedFile = typeof file === "string" ? file.replace(/\\/g, "/").replace(/^\.\//, "") : "";
  if (normalizedFile !== OWNED_FILE) return source;
  const commentFree = stripCommentsSameLength(source);
  const { rules, topSpans } = scanCss(commentFree);
  const matchRecord = (rec) => [
    ...findCleanBlocks(commentFree, topSpans, rec.new).map((h) => ({ ...h, eol: "\n", old: rec.old })),
    ...findCleanBlocks(commentFree, topSpans, rec.new.replace(/\n/g, "\r\n")).map((h) => ({ ...h, eol: "\r\n", old: rec.old })),
  ];
  const [m0, m1] = VOICE_LANE_READABILITY_RECORDS.map(matchRecord);
  let reverted = source;
  if (m0.length || m1.length) {
    assert.equal(m0.length, 1, "Expected exactly one voice lane heading readability block");
    assert.equal(m1.length, 1, "Expected exactly one voice lane action readability block");
    assert.equal(m0[0].eol, m1[0].eol, "Mixed EOL across voice lane readability blocks");
    const edits = [m0[0], m1[0]].sort((a, b) => b.start - a.start);
    assert.ok(edits[0].start >= edits[1].end, "Overlapping voice lane readability blocks");
    for (const edit of edits) reverted = reverted.slice(0, edit.start) + edit.old + reverted.slice(edit.end);
    const crlfOut = reverted.includes("\r\n"), lfOut = reverted.replace(/\r\n/g, "").includes("\n"), crOut = /\r(?!\n)/.test(reverted);
    if (crlfOut && !lfOut && !crOut) assert.equal(m0[0].eol, "\r\n", "Changed EOL in voice lane blocks");
    else if (!crlfOut && lfOut && !crOut) assert.equal(m0[0].eol, "\n", "Changed EOL in voice lane blocks");
  }
  const remainingRules = reverted === source ? rules : scanCss(stripCommentsSameLength(reverted)).rules;
  for (const rule of remainingRules) assert.equal(hasOwnedVoiceLaneSignal(rule.sel, rule.body), false, "Unexpected voice lane readability CSS rule");
  return reverted;
}
