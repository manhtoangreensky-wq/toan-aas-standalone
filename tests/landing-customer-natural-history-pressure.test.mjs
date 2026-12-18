import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { applyStep6ClosureHistorical } from "./helpers/step6-closure-historical.mjs";

const TARGET_FILE = "static/portal/portal-i18n.js";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtureUrl = new URL("./fixtures/landing-customer-natural-copy.json", import.meta.url);
const fixtureLf = fs.readFileSync(fixtureUrl).toString("utf8").replace(/\r\n/g, "\n");
const fixture = JSON.parse(fixtureLf);
const gitBaseLf = execFileSync("git", ["show", `${fixture.base_sha}:${TARGET_FILE}`], { cwd: root, encoding: "utf8", maxBuffer: 12e6 }).replace(/\r\n/g, "\n");

function buildPostimageLf(baseLf, rows) {
  const lines = baseLf.split("\n");
  const ranges = Object.create(null);
  let inLanding = false;
  let active = null;
  let start = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!inLanding) {
      if (/^\s*const\s+LANDING_MESSAGES\s*=\s*\{\s*$/.test(line)) inLanding = true;
      continue;
    }
    if (line === "  };") break;
    const open = line.match(/^    (vi|en|zh):\s*\{\s*$/);
    if (open) { active = open[1]; start = i; continue; }
    if (active && /^    \},?\s*$/.test(line)) { ranges[active] = { start, end: i }; active = null; }
  }
  for (const row of rows) {
    const oldLine = `      ${JSON.stringify(row.key)}: ${JSON.stringify(row.old)},`;
    const newLine = `      ${JSON.stringify(row.key)}: ${JSON.stringify(row.new)},`;
    const { start: s, end: e } = ranges[row.locale];
    const hit = lines.findIndex((l, idx) => idx > s && idx < e && l === oldLine);
    assert.notEqual(hit, -1);
    lines[hit] = newLine;
  }
  return lines.join("\n");
}

const postLf = buildPostimageLf(gitBaseLf, fixture.rows);
const baseMatch = gitBaseLf.match(/  const LANDING_MESSAGES = \{[\s\S]*?\n  \};/);
const postMatch = postLf.match(/  const LANDING_MESSAGES = \{[\s\S]*?\n  \};/);
assert.ok(baseMatch && postMatch);
const baseBlockCrlf = baseMatch[0].replace(/\n/g, "\r\n");
const origSuffix = postLf.slice(postMatch.index + postMatch[0].length);
const foreignPrefix = `/* pressure crlf */\r\n/* pressure lf */\n${postLf.slice(0, postMatch.index)}`;
const foreignSuffix = `${origSuffix}\n/* tail crlf */\r\n`;
const wrappedCrlf = foreignPrefix + postMatch[0].replace(/\n/g, "\r\n") + foreignSuffix;
const wrappedCrlfExpected = foreignPrefix + baseBlockCrlf + foreignSuffix;

function withObservedIo(fn) {
  const origHash = crypto.createHash;
  const origRead = fs.readFileSync;
  const counts = { hashes: 0, reads: 0 };
  crypto.createHash = function wrappedHash(...args) { counts.hashes += 1; return origHash.apply(this, args); };
  fs.readFileSync = function wrappedRead(file, ...rest) {
    if (String(file) === fixtureUrl.href) counts.reads += 1;
    return origRead.call(this, file, ...rest);
  };
  return Promise.resolve().then(() => fn(counts)).finally(() => {
    crypto.createHash = origHash;
    fs.readFileSync = origRead;
  });
}

test("memoizes up to two exact successful sources across LF/CRLF/no-signal while reading fixture each call", async () => {
  const { applyLandingCustomerNaturalHistorical: apply } = await import("./helpers/landing-customer-natural-historical.mjs?pressure=pair");
  await withObservedIo((counts) => {
    assert.equal(apply(wrappedCrlf, TARGET_FILE), wrappedCrlfExpected);
    assert.equal(counts.reads, 1);
    assert.equal(counts.hashes, 4);
    assert.equal(apply(postLf, TARGET_FILE), gitBaseLf);
    assert.equal(counts.reads, 2);
    assert.equal(counts.hashes, 7);
    for (let i = 0; i < 5; i += 1) {
      assert.equal(apply(postLf, TARGET_FILE), gitBaseLf);
      assert.equal(apply(wrappedCrlf, TARGET_FILE), wrappedCrlfExpected);
    }
    assert.equal(counts.reads, 12);
    assert.equal(counts.hashes, 7);
    assert.equal(apply(gitBaseLf, TARGET_FILE), gitBaseLf);
    assert.equal(counts.reads, 13);
    assert.equal(counts.hashes, 7);
    assert.equal(apply(wrappedCrlf, TARGET_FILE), wrappedCrlfExpected);
    assert.equal(counts.reads, 14);
    assert.equal(counts.hashes, 7);
    assert.equal(apply(postLf, TARGET_FILE), gitBaseLf);
    assert.equal(counts.reads, 15);
    assert.equal(counts.hashes, 10);
  });
});

test("warm-cache fixture read errors, malformed JSON, bare CR, and tampered fixture still reject", async () => {
  const { applyLandingCustomerNaturalHistorical: apply } = await import("./helpers/landing-customer-natural-historical.mjs?pressure=fixture");
  assert.equal(apply(postLf, TARGET_FILE), gitBaseLf);
  assert.equal(apply(gitBaseLf, TARGET_FILE), gitBaseLf);
  const origRead = fs.readFileSync;
  const failRe = { message: /^FAIL:/ };
  const setFixtureReader = (reader) => {
    fs.readFileSync = function mockFixtureRead(file, ...rest) {
      if (String(file) === fixtureUrl.href) return reader();
      return origRead.call(this, file, ...rest);
    };
  };
  try {
    setFixtureReader(() => { throw Object.assign(new Error("ENOENT"), { code: "ENOENT" }); });
    assert.throws(() => apply(postLf, TARGET_FILE), failRe);
    assert.throws(() => apply(gitBaseLf, TARGET_FILE), failRe);
    setFixtureReader(() => Buffer.from("{bad-json", "utf8"));
    assert.throws(() => apply(postLf, TARGET_FILE), failRe);
    const tampered = fixtureLf.replace(fixture.rows[0].new, `${fixture.rows[0].new}!`);
    assert.notEqual(tampered, fixtureLf);
    setFixtureReader(() => Buffer.from(tampered, "utf8"));
    assert.throws(() => apply(postLf, TARGET_FILE), failRe);
    assert.throws(() => apply(gitBaseLf, TARGET_FILE), failRe);
    const bareCr = fixtureLf.replace('"landing.hero.body"', '"landing.hero.body"\r');
    setFixtureReader(() => Buffer.from(bareCr, "utf8"));
    assert.throws(() => apply(postLf, TARGET_FILE), failRe);
  } finally {
    fs.readFileSync = origRead;
  }
  assert.equal(apply(postLf, TARGET_FILE), gitBaseLf);
  assert.equal(apply(gitBaseLf, TARGET_FILE), gitBaseLf);
});

test("warm-cache rejects mutated/partial owned sources, preserves foreign byte changes, and stays unpoisoned", async () => {
  const { applyLandingCustomerNaturalHistorical: apply } = await import("./helpers/landing-customer-natural-historical.mjs?pressure=neg");
  assert.equal(apply(postLf, TARGET_FILE), gitBaseLf);
  assert.equal(apply(wrappedCrlf, TARGET_FILE), wrappedCrlfExpected);
  const r0 = fixture.rows[0];
  const r0Line = `      ${JSON.stringify(r0.key)}: ${JSON.stringify(r0.new)},`;
  const failRe = { message: /^FAIL:/ };
  const swappedBlock = postMatch[0].replace("    vi: {", "    __S__: {").replace("    en: {", "    vi: {").replace("    __S__: {", "    en: {");
  const badVariants = [
    buildPostimageLf(gitBaseLf, [r0]),
    postLf.replace(JSON.stringify(r0.new), JSON.stringify(`${r0.new} (edited)`)),
    postLf.replace(r0Line, `${r0Line}\n${r0Line}`),
    postLf.slice(0, postMatch.index) + swappedBlock + origSuffix,
    postLf.replace('"landing.hero.title": "Biến ý tưởng thành quy trình nội dung rõ ràng.",', '"landing.hero.title": "Changed title.",'),
  ];
  for (const bad of badVariants) {
    assert.notEqual(bad, postLf);
    assert.throws(() => apply(bad, TARGET_FILE), failRe);
  }
  await withObservedIo((counts) => {
    assert.equal(apply(postLf, TARGET_FILE), gitBaseLf);
    assert.equal(apply(wrappedCrlf, TARGET_FILE), wrappedCrlfExpected);
    assert.equal(counts.hashes, 0);
    assert.equal(counts.reads, 2);
  });
  const altPrefix = `/* alt prefix */\r\n${postLf.slice(0, postMatch.index)}`;
  const altSuffix = `${origSuffix.replace('"dashboard.summary.kicker": "TOAN AAS / Không gian làm việc",', '"dashboard.summary.kicker": "ALT-OUTSIDE-STAGE",')}// alt suffix\n`;
  assert.notEqual(altSuffix, origSuffix);
  assert.equal(apply(altPrefix + postMatch[0] + altSuffix, TARGET_FILE), altPrefix + baseMatch[0] + altSuffix);
  assert.equal(applyStep6ClosureHistorical(postLf, TARGET_FILE), gitBaseLf);
  await withObservedIo((counts) => {
    assert.equal(applyStep6ClosureHistorical(postLf, TARGET_FILE), gitBaseLf);
    assert.equal(counts.hashes, 0);
    assert.equal(counts.reads, 1);
  });
});
