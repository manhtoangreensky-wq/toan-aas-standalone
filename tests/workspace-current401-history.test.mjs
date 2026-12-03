import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {workspaceCurrent401HistoricalSource} from "./helpers/workspace-current401-historical.mjs";
import {workspaceDraftNativeAliasHistoricalSource} from "./helpers/workspace-draft-native-alias-historical.mjs";
import {voiceStudioCueIntegrationHistoricalSource} from "./helpers/voice-studio-cue-integration-historical.mjs";

const TESTS_DIR = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(TESTS_DIR, "..");
const TARGET_FILE = "static/portal/integration.js";
const SPEC_ID = "AUTH-WORKSPACE-STALE-SESSION-01";
const BASE_SHA = "d987a9f8817bdf77991a1fa06f10d710b433ae4f";
const SOURCE_AFTER_SHA256 = "534f18e483bb57402ad6e528ca17d9be23eededbe42c60fddb11ed6f5b2593bd";
const FIXTURE_SHA256 = "af4d492e1851952ae8c54a16324adb5eb5a835e125282dc19c84b8330951cf92";
const ERROR_PREFIX = /^Unreviewed workspace current401 history/;

const fixtureRaw = fs.readFileSync(
  path.join(TESTS_DIR, "fixtures", "workspace-current401-history.json"),
  "utf8"
).replace(/\r\n/g, "\n");
const fixture = JSON.parse(fixtureRaw);

function sha256(text) {
  return createHash("sha256").update(text).digest("hex");
}

function countOccurrences(text, needle) {
  let count = 0;
  let index = 0;
  while ((index = text.indexOf(needle, index)) !== -1) {
    count += 1;
    index += needle.length;
  }
  return count;
}

function applyEol(lfText, eol) {
  if (eol === "\n") return lfText;
  if (eol === "\r\n") return lfText.replace(/\n/g, "\r\n");
  const lines = lfText.split("\n");
  return lines.map((line, index) => (index === lines.length - 1 ? line : line + (index % 2 === 0 ? "\r\n" : "\n"))).join("");
}

function mixFirstEol(lfText, firstEol) {
  const otherEol = firstEol === "\r\n" ? "\n" : "\r\n";
  const index = lfText.indexOf("\n");
  assert.ok(index > -1, "expected multi-line fixture snippet");
  return lfText.slice(0, index) + firstEol + lfText.slice(index + 1).replace(/\n/g, otherEol);
}

function applyFixtureForward(baseLf) {
  let current = baseLf;
  for (const row of fixture.records) {
    assert.equal(countOccurrences(current, row.before), 1);
    current = current.replace(row.before, () => row.after);
  }
  return current;
}

function buildDoc(outerEol, part0, part1, extra = "") {
  const prefix = applyEol(
    [
      "// Prefix Tiếng Việt — 漢字 — 🔐 %20%3C%2Fscript%3E $& $1 $` $'",
      'function publishReviewPack() { const expectedCsrfToken = "unrelated"; return `<div data-raw="&amp;\'">${expectedCsrfToken}</div>`; }',
      ""
    ].join("\n"),
    outerEol
  );
  const interior = applyEol(
    [
      "",
      "// Interior drift: %2Fapi%2Fv1%2Fworkspace%2Fdrafts <span title=\"&quot;ok&quot;\">✓</span>",
      ""
    ].join("\n"),
    outerEol
  );
  const suffix = applyEol(
    [
      "",
      extra,
      "// Suffix unrelated code kept intact — 🏁 %25 HTML: <!-- safe -->"
    ].join("\n"),
    outerEol
  );
  return `${prefix}${part0}${interior}${part1}${suffix}`;
}

function assertCurrent401Error(fn) {
  assert.throws(fn, err => err instanceof assert.AssertionError && ERROR_PREFIX.test(err.message));
}

test("fixture matches expected SHA256, schema, and immutable record invariants", () => {
  assert.equal(sha256(fixtureRaw), FIXTURE_SHA256);
  assert.equal(fixture.spec_id, SPEC_ID);
  assert.equal(fixture.base_sha, BASE_SHA);
  assert.equal(fixture.source_after_sha256, SOURCE_AFTER_SHA256);
  assert.equal(fixture.records.length, 2);
  for (const row of fixture.records) {
    assert.equal(row.path, TARGET_FILE);
    assert.ok(typeof row.before === "string" && row.before.length > 0);
    assert.ok(typeof row.after === "string" && row.after.length > 0);
    assert.notEqual(row.before, row.after);
  }
});

test("git BASE postimage matches actual integration.js, reverses cleanly, and retains unrelated drift", () => {
  const baseRaw = execFileSync("git", ["show", `${BASE_SHA}:${TARGET_FILE}`], {
    cwd: REPO_ROOT,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024
  });
  const baseLf = baseRaw.replace(/\r\n/g, "\n");
  const expectedPostimageLf = applyFixtureForward(baseLf);
  assert.equal(sha256(expectedPostimageLf), SOURCE_AFTER_SHA256);

  const actualRaw = voiceStudioCueIntegrationHistoricalSource(
    fs.readFileSync(path.join(REPO_ROOT, TARGET_FILE), "utf8"),
    TARGET_FILE
  );
  const actualLf = actualRaw.replace(/\r\n/g, "\n");
  assert.equal(actualLf, expectedPostimageLf);
  assert.equal(sha256(actualLf), SOURCE_AFTER_SHA256);

  const reversedActual = workspaceCurrent401HistoricalSource(actualRaw, TARGET_FILE);
  const actualHasCrlf = actualRaw.includes("\r\n");
  const actualHasBareLf = actualRaw.replace(/\r\n/g, "").includes("\n");
  if (actualHasCrlf && !actualHasBareLf) {
    assert.equal(reversedActual, baseLf.replace(/\n/g, "\r\n"));
  } else if (!actualHasCrlf) {
    assert.equal(reversedActual, baseLf);
  }
  assert.equal(reversedActual.replace(/\r\n/g, "\n"), baseLf);
  assert.equal(workspaceCurrent401HistoricalSource(reversedActual, TARGET_FILE), reversedActual);

  const reversedPostimage = workspaceCurrent401HistoricalSource(expectedPostimageLf, TARGET_FILE);
  assert.equal(reversedPostimage, baseLf);
  assert.equal(workspaceCurrent401HistoricalSource(reversedPostimage, TARGET_FILE), baseLf);

  assert.equal(workspaceCurrent401HistoricalSource(baseRaw, TARGET_FILE), baseRaw);
  assert.equal(workspaceCurrent401HistoricalSource(baseLf, TARGET_FILE), baseLf);
  const baseCrlf = baseLf.replace(/\n/g, "\r\n");
  assert.equal(workspaceCurrent401HistoricalSource(baseCrlf, TARGET_FILE), baseCrlf);

  const driftedBase = `// Unrelated drift header Tiếng Việt %20 <div>ok</div>\n${baseLf}\n// Tail drift`;
  const driftedPostimage = applyFixtureForward(driftedBase);
  assert.equal(workspaceCurrent401HistoricalSource(driftedPostimage, TARGET_FILE), driftedBase);
});

test("preserves per-record EOL, outer LF/CRLF/mixed bytes, and Unicode/percent/HTML content", () => {
  const [row0, row1] = fixture.records;
  for (const outerEol of ["\n", "\r\n", "mixed"]) {
    for (const eol0 of ["\n", "\r\n"]) {
      for (const eol1 of ["\n", "\r\n"]) {
        const afterDoc = buildDoc(outerEol, applyEol(row0.after, eol0), applyEol(row1.after, eol1));
        const beforeDoc = buildDoc(outerEol, applyEol(row0.before, eol0), applyEol(row1.before, eol1));
        const reversed = workspaceCurrent401HistoricalSource(afterDoc, TARGET_FILE);
        assert.equal(reversed, beforeDoc);
        assert.equal(workspaceCurrent401HistoricalSource(reversed, TARGET_FILE), beforeDoc);
        assert.equal(workspaceDraftNativeAliasHistoricalSource(afterDoc, TARGET_FILE), beforeDoc);
      }
    }
  }
});

test("fails closed on missing, altered, duplicate, opposite-EOL, mixed-EOL duplicate, and partial records", () => {
  const [row0, row1] = fixture.records;
  const partials = [
    row0.after.split("\n").slice(0, 6).join("\n"),
    row1.after.split("\n").slice(0, 16).join("\n")
  ];
  const alterations = [
    row0.after.replace('expectedSession.email || ""', 'expectedSession.email || "x"'),
    row1.after.replace("8000", "9000")
  ];

  for (const eol of ["\n", "\r\n"]) {
    const otherEol = eol === "\n" ? "\r\n" : "\n";
    for (const idx of [0, 1]) {
      const intactOther = applyEol(fixture.records[1 - idx].after, eol);
      const targetAfter = applyEol(fixture.records[idx].after, eol);
      const targetOpposite = applyEol(fixture.records[idx].after, otherEol);
      const targetMixed = mixFirstEol(fixture.records[idx].after, eol);
      const targetAltered = applyEol(alterations[idx], eol);
      const targetPartial = applyEol(partials[idx], eol);

      const cases = [
        idx === 0 ? buildDoc(eol, "", intactOther) : buildDoc(eol, intactOther, ""),
        idx === 0 ? buildDoc(eol, targetAltered, intactOther) : buildDoc(eol, intactOther, targetAltered),
        idx === 0 ? buildDoc(eol, `${targetAfter}${eol}${targetAfter}`, intactOther) : buildDoc(eol, intactOther, `${targetAfter}${eol}${targetAfter}`),
        idx === 0 ? buildDoc(eol, `${targetAfter}${eol}${targetOpposite}`, intactOther) : buildDoc(eol, intactOther, `${targetAfter}${eol}${targetOpposite}`),
        idx === 0 ? buildDoc(eol, `${targetAfter}${eol}${targetMixed}`, intactOther) : buildDoc(eol, intactOther, `${targetAfter}${eol}${targetMixed}`),
        idx === 0 ? buildDoc(eol, targetPartial, intactOther) : buildDoc(eol, intactOther, targetPartial),
        buildDoc(eol, targetPartial, "")
      ];

      for (const badDoc of cases) {
        assertCurrent401Error(() => workspaceCurrent401HistoricalSource(badDoc, TARGET_FILE));
      }
    }
  }
});

test("fails closed on standalone partial signals, extra remaining slice, and within-record mixed EOL", () => {
  const [row0, row1] = fixture.records;
  const signals = [
    'const expectedCsrfToken = String(expectedSession.csrfToken || "");',
    'const expectedEmail = String(expectedSession.email || "");',
    "const sessionMatches = () => {",
    "if (!workspaceDraftRequestIsCurrent(requestEpoch, sessionEpoch, expectedPath) || !sessionMatches()) return [];"
  ];

  for (const eol of ["\n", "\r\n"]) {
    for (const signal of signals) {
      const doc = buildDoc(eol, signal, "");
      assertCurrent401Error(() => workspaceCurrent401HistoricalSource(doc, TARGET_FILE));
      assertCurrent401Error(() => workspaceDraftNativeAliasHistoricalSource(doc, TARGET_FILE));

      const remainingDoc = buildDoc(eol, applyEol(row0.after, eol), applyEol(row1.after, eol), signal);
      assertCurrent401Error(() => workspaceCurrent401HistoricalSource(remainingDoc, TARGET_FILE));
    }

    for (const firstEol of ["\r\n", "\n"]) {
      const mixed0 = buildDoc(eol, mixFirstEol(row0.after, firstEol), applyEol(row1.after, eol));
      const mixed1 = buildDoc(eol, applyEol(row0.after, eol), mixFirstEol(row1.after, firstEol));
      assertCurrent401Error(() => workspaceCurrent401HistoricalSource(mixed0, TARGET_FILE));
      assertCurrent401Error(() => workspaceCurrent401HistoricalSource(mixed1, TARGET_FILE));
    }
  }
});

test("foreign file and no-signal target return exact identity; non-string source throws AssertionError", () => {
  const [row0, row1] = fixture.records;
  const postimage = buildDoc("\n", row0.after, row1.after);
  const malformed = buildDoc("\n", row0.after, "const sessionMatches = () => {");

  for (const foreignFile of ["static/portal/portal.js", "static/portal/integration.js.bak", "", null, undefined]) {
    assert.strictEqual(workspaceCurrent401HistoricalSource(postimage, foreignFile), postimage);
    assert.strictEqual(workspaceCurrent401HistoricalSource(malformed, foreignFile), malformed);
  }

  const noSignal = [
    "// Không tín hiệu %20 <div>ok</div>",
    "function publishReviewPack() { const expectedCsrfToken = String(obj.token || ''); return expectedCsrfToken; }",
    'const expectedSession = base().session && typeof base().session === "object" ? base().session : {};',
    "async function hydrate() { return fetch(`${API}/auth/me`, { credentials: 'same-origin' }); }"
  ].join("\r\n") + "\n// mixed line ending";
  assert.strictEqual(workspaceCurrent401HistoricalSource("", TARGET_FILE), "");
  assert.strictEqual(workspaceCurrent401HistoricalSource(noSignal, TARGET_FILE), noSignal);

  for (const badSource of [null, undefined, 123, {}, ["x"], Buffer.from("abc")]) {
    for (const fileArg of [TARGET_FILE, "static/portal/portal.js"]) {
      assertCurrent401Error(() => workspaceCurrent401HistoricalSource(badSource, fileArg));
    }
  }
});
