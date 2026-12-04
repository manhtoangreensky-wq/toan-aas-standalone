import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { VOICE_LANE_READABILITY_RECORDS, voiceLaneReadabilityHistoricalSource } from "./helpers/voice-lane-readability-historical.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OWNED_FILE = "static/portal/portal.css";
const BASE_COMMIT = "97671de94ba1fbb0977be3c9e70679e2bd1ece19";

const A1 = ".portal-voice-lane-heading p { margin: 0; color: #b7cedd; font-size: 12px; line-height: 1.65; }";
const R1 = ":root .portal-page.portal-voice-studio .portal-voice-lane-rail .portal-voice-lane-heading .portal-section-kicker { color: var(--portal-rail-text); font-size: 12px; }";
const A2 = ".portal-voice-lane-action { grid-column: 2; align-self: end; color: #83c5ff; font-size: 10px; font-weight: 760; }";
const R2 = ":root .portal-page.portal-voice-studio .portal-voice-lane-card :is(.portal-voice-lane-copy strong, .portal-voice-lane-copy > span, .portal-voice-lane-copy em, .portal-voice-lane-action, .portal-voice-lane-icon) { color: var(--portal-ink); }";
const R3 = ":root .portal-page.portal-voice-studio :is(.portal-voice-lane-copy > span, .portal-voice-lane-action) { font-size: 12px; }";

const EXPECTED_RECORDS = [
  { file: OWNED_FILE, old: A1, new: `${A1}\n${R1}` },
  { file: OWNED_FILE, old: A2, new: `${A2}\n${R2}\n${R3}` },
];

function applyRecords(css, eol = "\n") {
  let out = css;
  for (const rec of EXPECTED_RECORDS) {
    const oldPart = rec.old.replace(/\n/g, eol);
    const newPart = rec.new.replace(/\n/g, eol);
    const idx = out.indexOf(oldPart);
    assert.notEqual(idx, -1);
    assert.equal(out.indexOf(oldPart, idx + 1), -1);
    out = out.slice(0, idx) + newPart + out.slice(idx + oldPart.length);
  }
  return out;
}

function makeFixture({ b0 = `${A1}\n${R1}`, b1 = `${A2}\n${R2}\n${R3}`, pre = "/* pre */\n.u1 { color: #111; }", mid = ".portal-voice-lane-rail { display: grid; }\n.portal-voice-lane-copy > span { color: #b7cedd; }", post = ".u2 { opacity: 0.9; }" } = {}) {
  return [pre, b0, mid, b1, post].filter((p) => p !== "").join("\n");
}

function assertFailsClosed(input) {
  assert.throws(() => voiceLaneReadabilityHistoricalSource(input, OWNED_FILE), assert.AssertionError);
}

test("immutable BASE round-trip, frozen records, current physical CSS, and idempotence", () => {
  assert.equal(Object.isFrozen(VOICE_LANE_READABILITY_RECORDS), true);
  assert.deepEqual(VOICE_LANE_READABILITY_RECORDS, EXPECTED_RECORDS);
  for (const rec of VOICE_LANE_READABILITY_RECORDS) assert.equal(Object.isFrozen(rec), true);
  const baseBlob = execFileSync("git", ["-C", REPO_ROOT, "show", `${BASE_COMMIT}:${OWNED_FILE}`], { encoding: "utf8", maxBuffer: 16 * 1024 * 1024 });
  const baseEol = baseBlob.includes("\r\n") && !baseBlob.replace(/\r\n/g, "").includes("\n") ? "\r\n" : "\n";
  const candidate = applyRecords(baseBlob, baseEol);
  assert.equal(voiceLaneReadabilityHistoricalSource(candidate, OWNED_FILE), baseBlob);
  assert.equal(voiceLaneReadabilityHistoricalSource(baseBlob, OWNED_FILE), baseBlob);
  assert.equal(voiceLaneReadabilityHistoricalSource(voiceLaneReadabilityHistoricalSource(candidate, OWNED_FILE), OWNED_FILE), baseBlob);
  const currentPhysical = readFileSync(path.join(REPO_ROOT, OWNED_FILE), "utf8");
  const physicalCrlf = currentPhysical.includes("\r\n") && !currentPhysical.replace(/\r\n/g, "").includes("\n");
  const expectedBasePhysical = physicalCrlf && baseEol === "\n" ? baseBlob.replace(/\n/g, "\r\n") : baseBlob;
  const expectedCandidatePhysical = physicalCrlf && baseEol === "\n" ? applyRecords(expectedBasePhysical, "\r\n") : candidate;
  assert.equal(currentPhysical, expectedCandidatePhysical);
  assert.equal(voiceLaneReadabilityHistoricalSource(currentPhysical, OWNED_FILE), expectedBasePhysical);
  assert.notEqual(currentPhysical, expectedBasePhysical);
  for (const rule of [R1, R2, R3]) assert.equal(currentPhysical.includes(rule), true);
});

test("preserves LF, CRLF, unknown prefix/suffix bytes, unrelated rules, and mixed outside EOL", () => {
  const baseLf = makeFixture({ b0: A1, b1: A2, pre: "/* @prefix */\n.keep-a { z-index: 2; }", post: ".keep-b { gap: 4px; }\n/* @suffix */" });
  const candLf = applyRecords(baseLf, "\n");
  assert.equal(voiceLaneReadabilityHistoricalSource(candLf, OWNED_FILE), baseLf);
  assert.equal(voiceLaneReadabilityHistoricalSource(baseLf, OWNED_FILE), baseLf);
  const baseCrlf = baseLf.replace(/\n/g, "\r\n");
  const candCrlf = candLf.replace(/\n/g, "\r\n");
  const outCrlf = voiceLaneReadabilityHistoricalSource(candCrlf, OWNED_FILE);
  assert.equal(outCrlf, baseCrlf);
  assert.equal(outCrlf.replace(/\r\n/g, "").includes("\n"), false);
  const mixedBase = `/* top */\r\n${A1}\n.unrelated { margin: 1px; }\r\n${A2}\n/* end */`;
  const mixedCand = applyRecords(mixedBase, "\n");
  assert.equal(voiceLaneReadabilityHistoricalSource(mixedCand, OWNED_FILE), mixedBase);
  const mixedBaseCrlfOwned = `/* top */\n${A1}\r\n.unrelated { margin: 1px; }\r\n${A2}\n/* end */`;
  const mixedCandCrlfOwned = `/* top */\n${A1}\r\n${R1}\r\n.unrelated { margin: 1px; }\r\n${A2}\r\n${R2}\r\n${R3}\n/* end */`;
  assert.equal(voiceLaneReadabilityHistoricalSource(mixedCandCrlfOwned, OWNED_FILE), mixedBaseCrlfOwned);
});

test("enforces string typeguard before foreign identity and retains unknown/old/comment inputs", () => {
  for (const bad of [null, undefined, 42, {}, []]) {
    assert.throws(() => voiceLaneReadabilityHistoricalSource(bad, OWNED_FILE), assert.AssertionError);
    assert.throws(() => voiceLaneReadabilityHistoricalSource(bad, "static/portal/portal.js"), assert.AssertionError);
    assert.throws(() => voiceLaneReadabilityHistoricalSource(bad, undefined), assert.AssertionError);
  }
  const cand = makeFixture();
  const partial = makeFixture({ b0: `${A1}\n${R1}`, b1: A2 });
  for (const foreign of ["static/portal/portal.js", "static/portal/portal-theme.css", "other/static/portal/portal.css", "", undefined]) {
    assert.equal(voiceLaneReadabilityHistoricalSource(cand, foreign), cand);
    assert.equal(voiceLaneReadabilityHistoricalSource(partial, foreign), partial);
  }
  const unknownDrift = ".unknown-drift-keep { color: #123456; font-size: 15px; }";
  assert.equal(voiceLaneReadabilityHistoricalSource(unknownDrift, OWNED_FILE), unknownDrift);
  assert.equal(voiceLaneReadabilityHistoricalSource(`${cand}\n${unknownDrift}`, OWNED_FILE), `${makeFixture({ b0: A1, b1: A2 })}\n${unknownDrift}`);
  const oldLaneStyles = [
    ".portal-voice-lane-rail { display: grid; gap: 10px; }",
    ".portal-voice-lane-heading .portal-section-kicker { color: #8fb0c7; font-size: 10px; }",
    ".portal-voice-lane-card { border-radius: 14px; color: var(--portal-ink); }",
    ".portal-voice-lane-copy strong { color: #eef6ff; }",
    `/* comment mentioning .portal-voice-lane-action and ${R2} */`,
    A1,
    A2,
  ].join("\n");
  assert.equal(voiceLaneReadabilityHistoricalSource(oldLaneStyles, OWNED_FILE), oldLaneStyles);
  assert.equal(voiceLaneReadabilityHistoricalSource(`${makeFixture({ b0: A1, b1: A2 })}\n${unknownDrift}`, OWNED_FILE), `${makeFixture({ b0: A1, b1: A2 })}\n${unknownDrift}`);
});

test("fails closed with AssertionError on partial, duplicate, or reordered rules", () => {
  assertFailsClosed(makeFixture({ b0: `${A1}\n${R1}`, b1: A2 }));
  assertFailsClosed(makeFixture({ b0: A1, b1: `${A2}\n${R2}` }));
  assertFailsClosed(makeFixture({ b0: A1, b1: `${A2}\n${R3}` }));
  assertFailsClosed(makeFixture({ b0: `${A1}\n${R1}`, b1: `${A2}\n${R2}` }));
  assertFailsClosed(makeFixture({ b0: `${A1}\n${R1}`, b1: `${A2}\n${R3}` }));
  assertFailsClosed(makeFixture({ b0: A1, b1: `${A2}\n${R2}\n${R3}` }));
  assertFailsClosed(makeFixture({ b0: `${A1}\n${R1}\n${R1}` }));
  assertFailsClosed(makeFixture({ b1: `${A2}\n${R2}\n${R2}\n${R3}` }));
  assertFailsClosed(makeFixture({ b1: `${A2}\n${R2}\n${R3}\n${R3}` }));
  assertFailsClosed(`${makeFixture()}\n${A1}\n${R1}`);
  assertFailsClosed(`${makeFixture()}\n${A2}\n${R2}\n${R3}`);
  assertFailsClosed(makeFixture({ b1: `${A2}\n${R3}\n${R2}` }));
  assertFailsClosed(makeFixture({ b0: `${R1}\n${A1}` }));
  assertFailsClosed(makeFixture({ b1: `${R2}\n${R3}\n${A2}` }));
  assertFailsClosed(makeFixture({ b0: `${A1}\n${R2}\n${R3}`, b1: `${A2}\n${R1}` }));
});

test("fails closed with AssertionError on changed declaration, scope, detachment, or extra owned rule", () => {
  assertFailsClosed(makeFixture({ b0: `${A1}\n${R1.replace("12px", "13px")}` }));
  assertFailsClosed(makeFixture({ b0: `${A1}\n${R1.replace("--portal-rail-text", "--portal-ink")}` }));
  assertFailsClosed(makeFixture({ b1: `${A2}\n${R2.replace("var(--portal-ink)", "#ffffff")}\n${R3}` }));
  assertFailsClosed(makeFixture({ b1: `${A2}\n${R2}\n${R3.replace("12px", "11px")}` }));
  assertFailsClosed(makeFixture({ b0: `${A1}\n${R1.replace(":root ", "")}`, b1: A2 }));
  assertFailsClosed(makeFixture({ b0: A1, b1: `${A2}\n${R2.replace(".portal-page.portal-voice-studio ", ".portal-voice-studio ")}\n${R3}` }));
  assertFailsClosed(makeFixture({ b0: A1, b1: `${A2}\n${R2.replace(":root .portal-page.portal-voice-studio ", "")}\n${R3.replace(":root .portal-page.portal-voice-studio ", "")}` }));
  assertFailsClosed(makeFixture({ b0: `${A1}\n${R1.replace(".portal-voice-lane-rail ", "")}` }));
  assertFailsClosed(makeFixture({ b1: `${A2}\n${R2.replace(", .portal-voice-lane-icon", "")}\n${R3}` }));
  assertFailsClosed(makeFixture({ b0: `${A1}\n@media (min-width: 900px) { ${R1} }`, b1: A2 }));
  assertFailsClosed(makeFixture({ b0: `${A1}\n\n${R1}` }));
  assertFailsClosed(makeFixture({ b1: `${A2}\n/* gap */\n${R2}\n${R3}` }));
  assertFailsClosed(makeFixture({ b1: `${A2}\n${R2}\n.gap { color: red; }\n${R3}` }));
  assertFailsClosed(makeFixture({ b0: `${A1.replace("1.65", "1.5")}\n${R1}` }));
  assertFailsClosed(makeFixture({ b0: R1 }));
  assertFailsClosed(`${makeFixture()}\n:root .portal-page.portal-voice-studio .portal-voice-lane-heading p { color: var(--portal-ink); }`);
  assertFailsClosed(`${makeFixture()}\n:root .portal-page.portal-voice-studio .portal-voice-lane-rail { color: var(--portal-rail-text); }`);
});

test("fails closed with AssertionError on mixed or changed EOL inside owned added blocks", () => {
  assertFailsClosed(makeFixture({ b1: `${A2}\r\n${R2}\n${R3}` }));
  assertFailsClosed(makeFixture({ b1: `${A2}\n${R2}\r\n${R3}` }));
  assertFailsClosed(makeFixture({ b0: `${A1}\r\n${R1}`, b1: `${A2}\n${R2}\n${R3}` }));
  assertFailsClosed(makeFixture({ b0: `${A1}\n${R1}`, b1: `${A2}\r\n${R2}\r\n${R3}` }));
  assertFailsClosed(`/* lf */\n${A1}\r\n${R1}\n.mid { gap: 2px; }\n${A2}\r\n${R2}\r\n${R3}\n`);
  assertFailsClosed(`/* crlf */\r\n${A1}\n${R1}\r\n.mid { gap: 2px; }\r\n${A2}\n${R2}\n${R3}\r\n`);
});
