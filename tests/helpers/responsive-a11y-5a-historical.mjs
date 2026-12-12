// Exact finite Responsive & Accessibility 5a inverse for historical CSS checks; never runtime code.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import { publicLegalPrivacyClarity6bHistoricalSource } from "./public-legal-privacy-clarity-6b-historical.mjs";

export const RESPONSIVE_A11Y_5A_FAIL = "Unreviewed responsive-a11y-5a history";
const FIXTURE_RAW = fs.readFileSync(
  new URL("../fixtures/responsive-a11y-5a-history.json", import.meta.url),
  "utf8"
).replace(/\r\n/g, "\n");
assert.equal(
  createHash("sha256").update(FIXTURE_RAW, "utf8").digest("hex"),
  "7dab60126c0a4a5054b268c90d1749b842bc856fda511edcc10fd43086a3dae0",
  `${RESPONSIVE_A11Y_5A_FAIL} fixture`
);
export const RESPONSIVE_A11Y_5A_FIXTURE = Object.freeze(JSON.parse(FIXTURE_RAW));
assert.equal(RESPONSIVE_A11Y_5A_FIXTURE.file, "static/portal/portal-theme.css");
assert.equal(RESPONSIVE_A11Y_5A_FIXTURE.base_sha, "3cdbb6a8a86d644961468dcb860df3de16e443b6");

const MARKER_RE = new RegExp(
  "(?:" +
    "/\\*\\s*R218-5A:" +
    "|\\.portal-landing-locale-link:is\\(:hover,\\s*:focus-visible,\\s*\\[aria-current=[\"']true[\"']\\]\\)" +
    "|\\.portal-landing-locale-link[^{};]*\\{[^{}]*(?:--portal-teal-dark-soft|--portal-teal-dark-ink)" +
    "|\\.portal-landing-brand[^{};]*\\{[^{}]*min-height:\\s*44px" +
    "|gap:\\s*clamp\\(8px,\\s*1vw,\\s*18px\\)" +
    "|\\.portal-shell:not\\(\\.portal-shell--auth\\):not\\(\\.portal-shell--landing\\)\\s+\\.portal-workspace\\s*\\{\\s*position:\\s*relative;?" +
    "|:is\\(\\.portal-user-dropdown-item,\\s*\\.portal-user-dropdown-logout\\)" +
    "|\\.portal-user-dropdown-item:is\\(:hover,\\s*:focus-visible\\)" +
    "|\\.portal-user-dropdown-logout[^{};]*\\{[^{}]*--portal-danger" +
    "|\\.portal-header-actions\\s+\\.portal-command-trigger\\s+kbd\\s*\\{[^{}]*white-space:\\s*nowrap" +
  ")",
  "g"
);

function hasZeroCssBraceDepth(source, limit) {
  let depth = 0;
  let quote = "";
  for (let i = 0; i < limit; i++) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = "";
    } else if (ch === "\\") {
      if (i + 1 >= limit) return false;
      i++;
    } else if (ch === "/" && source[i + 1] === "*") {
      const end = source.indexOf("*/", i + 2);
      if (end === -1 || end + 1 >= limit) return false;
      i = end + 1;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      if (depth === 0) return false;
      depth--;
    }
  }
  return depth === 0 && !quote;
}

const FULL_LF = RESPONSIVE_A11Y_5A_FIXTURE.anchor + RESPONSIVE_A11Y_5A_FIXTURE.addition;
const ANCHOR_LF = RESPONSIVE_A11Y_5A_FIXTURE.anchor;
const ADD_LF = RESPONSIVE_A11Y_5A_FIXTURE.addition;
const ANCHOR_HEAD_LF = ANCHOR_LF.slice(0, -2); // ends right before "}\n"
const UPSTREAM_DAMAGED_TAILS = ["}", "X", "XOWNED_RECORD_CHANGED"];

function findAnchorAndAddition(source, eol) {
  const head = ANCHOR_HEAD_LF.replace(/\n/g, eol);
  const add = ADD_LF.replace(/\n/g, eol);
  const hits = [];
  for (const tail of UPSTREAM_DAMAGED_TAILS) {
    const pre = head + tail + eol;
    const seq = pre + add;
    let pos = 0;
    while ((pos = source.indexOf(seq, pos)) !== -1) {
      hits.push({ idx: pos, pre, seq });
      pos += seq.length;
    }
  }
  return hits;
}

export function responsiveA11y5aHistoricalSource(source, file) {
  assert.equal(typeof source, "string", RESPONSIVE_A11Y_5A_FAIL);
  if (file !== RESPONSIVE_A11Y_5A_FIXTURE.file) return source;
  source = publicLegalPrivacyClarity6bHistoricalSource(source, file);
  const markerHits = source.match(MARKER_RE) || [];
  if (markerHits.length === 0) return source;
  const candidates = [
    ...findAnchorAndAddition(source, "\n"),
    ...findAnchorAndAddition(source, "\r\n"),
  ];
  assert.equal(candidates.length, 1, `${RESPONSIVE_A11Y_5A_FAIL} block`);
  const { idx, pre, seq } = candidates[0];
  assert.equal(hasZeroCssBraceDepth(source, idx), true, `${RESPONSIVE_A11Y_5A_FAIL} scope`);
  const result = source.slice(0, idx) + pre + source.slice(idx + seq.length);
  assert.equal((result.match(MARKER_RE) || []).length, 0, `${RESPONSIVE_A11Y_5A_FAIL} residual`);
  return result;
}
