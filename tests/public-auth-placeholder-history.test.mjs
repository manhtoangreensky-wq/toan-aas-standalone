import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test, { mock } from "node:test";
import { fileURLToPath } from "node:url";
import {
  PUBLIC_AUTH_PLACEHOLDER_AFTER_BYTES,
  PUBLIC_AUTH_PLACEHOLDER_AFTER_LF_SHA256,
  PUBLIC_AUTH_PLACEHOLDER_BASE_SHA,
  PUBLIC_AUTH_PLACEHOLDER_BEFORE_BYTES,
  PUBLIC_AUTH_PLACEHOLDER_BEFORE_LF_SHA256,
  PUBLIC_AUTH_PLACEHOLDER_FAILURE_PREFIX,
  PUBLIC_AUTH_PLACEHOLDER_FIXTURE_LF_SHA256,
  PUBLIC_AUTH_PLACEHOLDER_MAX_MEMO,
  PUBLIC_AUTH_PLACEHOLDER_SCHEMA,
  PUBLIC_AUTH_PLACEHOLDER_SPEC_ID,
  PUBLIC_AUTH_PLACEHOLDER_TARGET_FILE,
  getPublicAuthPlaceholderMemoSize,
  publicAuthPlaceholderHistoricalSource,
} from "./helpers/public-auth-placeholder-historical.mjs";
import { adminCustomerDialogVisualHistoricalSource } from "./helpers/admin-customer-dialog-visual-historical.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_SHA = "e896afbb0a5a90edef75f96564a49f4de42e8eaf";
const CSS_FILE = "static/portal/portal-theme.css";
const BEFORE_LF_SHA256 = "a15009992d79e7ba83146975a88671fd3e4678af18b3631eaec576a8e9090171";
const AFTER_LF_SHA256 = "178c43c9d4c52e23c3ea9767c8f2b34cb874ec4901859d058faf993e84ff27a5";
const BEFORE_BYTES = 890815;
const AFTER_BYTES = 891053;
const FIXTURE_LF_SHA256 = "5adff7c6daa9e882d849dc7a802bf9a38cff91b4481db486796d62407c681b57";
const FIXTURE_PATH = path.join(REPO_ROOT, "tests", "fixtures", "public-auth-placeholder-source.json");
const FAIL_RE = new RegExp(`^${PUBLIC_AUTH_PLACEHOLDER_FAILURE_PREFIX}`);
const isFail = (err) => err instanceof Error && FAIL_RE.test(err.message);
const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");
const toLf = (text) => text.replace(/\r\n/g, "\n");
const toCrlf = (text) => toLf(text).replace(/\n/g, "\r\n");

function readValidatedFixture() {
  const raw = fs.readFileSync(FIXTURE_PATH, "utf8");
  assert.equal(/\r(?!\n)/.test(raw), false);
  const lf = toLf(raw);
  assert.equal(sha256(Buffer.from(lf, "utf8")), FIXTURE_LF_SHA256);
  const parsed = JSON.parse(lf);
  assert.equal(parsed.schema, PUBLIC_AUTH_PLACEHOLDER_SCHEMA);
  assert.equal(parsed.spec_id, PUBLIC_AUTH_PLACEHOLDER_SPEC_ID);
  assert.equal(parsed.base_sha, PUBLIC_AUTH_PLACEHOLDER_BASE_SHA);
  assert.equal(parsed.file, CSS_FILE);
  assert.equal(parsed.before_lf_sha256, BEFORE_LF_SHA256);
  assert.equal(parsed.after_lf_sha256, AFTER_LF_SHA256);
  assert.equal(parsed.before_bytes, BEFORE_BYTES);
  assert.equal(parsed.after_bytes, AFTER_BYTES);
  assert.equal(parsed.records.length, 1);
  return parsed;
}

test("Public auth placeholder raw CSS matches after pin and roundtrips against Git BASE", () => {
  const parsed = readValidatedFixture();
  const rec = parsed.records[0];
  const currentCss = fs.readFileSync(path.join(REPO_ROOT, CSS_FILE), "utf8");
  assert.equal(currentCss.includes("\r"), false, "static/portal/portal-theme.css must stay uniform LF");
  const rawCss = adminCustomerDialogVisualHistoricalSource(currentCss, CSS_FILE);
  const visualBaseCss = toLf(
    execFileSync("git", ["show", `379e8a6b662048c9d180cdf4f800929bb137501f:${CSS_FILE}`], {
      cwd: REPO_ROOT,
      maxBuffer: 16 * 1024 * 1024,
    }).toString("utf8")
  );
  assert.equal(rawCss, visualBaseCss, "inverted current CSS must equal immutable BASE 379 CSS");
  assert.equal(rawCss.includes("\r"), false, "static/portal/portal-theme.css must stay uniform LF");
  assert.equal(Buffer.byteLength(rawCss, "utf8"), AFTER_BYTES);
  assert.equal(sha256(Buffer.from(rawCss, "utf8")), AFTER_LF_SHA256);

  const gitBase = toLf(
    execFileSync("git", ["show", `${BASE_SHA}:${CSS_FILE}`], {
      cwd: REPO_ROOT,
      maxBuffer: 16 * 1024 * 1024,
    }).toString("utf8")
  );
  assert.equal(Buffer.byteLength(gitBase, "utf8"), BEFORE_BYTES);
  assert.equal(sha256(Buffer.from(gitBase, "utf8")), BEFORE_LF_SHA256);

  assert.equal(gitBase.split(rec.before).length - 1, 1, "BASE anchor rule must be unique");
  assert.equal(gitBase.replace(rec.before, rec.after), rawCss);
  assert.equal(publicAuthPlaceholderHistoricalSource(rawCss, CSS_FILE), gitBase);
  assert.equal(publicAuthPlaceholderHistoricalSource(gitBase, CSS_FILE), gitBase);

  const crlfIn = toCrlf(rawCss);
  const crlfBase = toCrlf(gitBase);
  assert.equal(publicAuthPlaceholderHistoricalSource(crlfIn, CSS_FILE), crlfBase);
  assert.equal(publicAuthPlaceholderHistoricalSource(crlfBase, CSS_FILE), crlfBase);

  assert.match(rawCss, /--portal-light-placeholder:\s*#5b7d86;/);
  assert.match(rawCss, /--portal-muted:\s*#456b77;/);
  assert.equal(rec.after.startsWith(rec.before), true);
  const insertedSuffix = rec.after.slice(rec.before.length);
  assert.equal(rawCss.includes(rec.after), true);
  assert.equal(insertedSuffix.includes("!important"), false);
});

test("Public auth placeholder helper enforces types, cheap unowned identity, CRLF fixture, mixed outer EOL, and 2-memo cap", () => {
  const parsed = readValidatedFixture();
  const rec = parsed.records[0];
  const origRead = fs.readFileSync.bind(fs);
  let fixtureReads = 0;
  const spy = mock.method(fs, "readFileSync", (target, ...rest) => {
    if (String(target).replace(/\\/g, "/").endsWith("tests/fixtures/public-auth-placeholder-source.json")) {
      fixtureReads += 1;
    }
    return origRead(target, ...rest);
  });
  try {
    for (const bad of [null, undefined, 123, {}, [], Buffer.from("x")]) {
      assert.throws(() => publicAuthPlaceholderHistoricalSource(bad, CSS_FILE), TypeError);
      assert.throws(() => publicAuthPlaceholderHistoricalSource("x", bad), TypeError);
    }
    const unowned = [
      ["", CSS_FILE],
      [rec.before, CSS_FILE],
      ['form[data-portal-route="/login"] .portal-input::placeholder { color: var(--portal-muted); }', CSS_FILE],
      ['html:not([data-portal-theme="dark"]) .portal-card { color: var(--portal-muted); }', CSS_FILE],
      [rec.after, "static/portal/portal-auth.js"],
    ];
    for (const [src, file] of unowned) {
      assert.equal(publicAuthPlaceholderHistoricalSource(src, file), src);
    }
    assert.equal(fixtureReads, 0, "Type checks and unowned inputs must not touch fixture");

    const mixedIn = `/* outer crlf */\r\n${rec.after}\n/* tail */\r\n`;
    const mixedOut = `/* outer crlf */\r\n${rec.before}\n/* tail */\r\n`;
    assert.equal(publicAuthPlaceholderHistoricalSource(mixedIn, CSS_FILE), mixedOut);

    const sample1 = `/* a */\n${rec.after}\n`;
    const sample2 = `/* b */\n${rec.after}\n`;
    const sample3 = `/* c */\n${rec.after}\n`;
    const readsBefore = fixtureReads;
    assert.equal(publicAuthPlaceholderHistoricalSource(sample1, CSS_FILE), `/* a */\n${rec.before}\n`);
    assert.equal(publicAuthPlaceholderHistoricalSource(sample1, CSS_FILE), `/* a */\n${rec.before}\n`);
    assert.equal(fixtureReads - readsBefore, 2, "Every owned call must read fixture bytes");
    assert.equal(publicAuthPlaceholderHistoricalSource(sample2, CSS_FILE), `/* b */\n${rec.before}\n`);
    assert.equal(publicAuthPlaceholderHistoricalSource(sample3, CSS_FILE), `/* c */\n${rec.before}\n`);
    assert.equal(getPublicAuthPlaceholderMemoSize(), PUBLIC_AUTH_PLACEHOLDER_MAX_MEMO);

    assert.throws(() => publicAuthPlaceholderHistoricalSource(`/* neg */\n${rec.after.replace("var(--portal-muted)", "#456b77")}`, CSS_FILE), isFail);
    assert.equal(getPublicAuthPlaceholderMemoSize(), PUBLIC_AUTH_PLACEHOLDER_MAX_MEMO);
  } finally {
    spy.mock.restore();
  }

  const rawFixture = origRead(FIXTURE_PATH, "utf8");
  const crlfSpy = mock.method(fs, "readFileSync", (target, ...rest) => (
    String(target).replace(/\\/g, "/").endsWith("tests/fixtures/public-auth-placeholder-source.json")
      ? Buffer.from(toCrlf(rawFixture), "utf8")
      : origRead(target, ...rest)
  ));
  try {
    assert.equal(publicAuthPlaceholderHistoricalSource(rec.after, CSS_FILE), rec.before);
  } finally {
    crlfSpy.mock.restore();
  }
});

test("Public auth placeholder fails closed on partial, mutations, duplicate, CR/EOL errors, and warm fixture tamper", () => {
  const rec = readValidatedFixture().records[0];
  const ruleOnly = rec.after.slice(rec.after.indexOf("html:not("));
  const negatives = [
    ruleOnly,
    rec.after.slice(0, -10),
    rec.after.replace("var(--portal-muted)", "#456b77"),
    rec.after.replace("var(--portal-muted)", "var(--portal-accent)"),
    rec.after.replace('data-portal-theme="dark"', 'data-portal-theme="light"'),
    rec.after.replace('html:not([data-portal-theme="dark"]) ', ""),
    rec.after.replace(', [data-portal-route="/password-recovery"]', ""),
    rec.after.replace('"/password-recovery"', '"/admin/login"'),
    `${rec.after}\n${rec.after}`,
    rec.after.replace("\n", "\r\n"),
    rec.after.replace("\n", "\r"),
    `\r${rec.after}`,
    `${rec.after}\r`,
  ];
  for (const bad of negatives) {
    assert.notEqual(bad, rec.after);
    assert.throws(() => publicAuthPlaceholderHistoricalSource(bad, CSS_FILE), isFail);
  }

  assert.equal(publicAuthPlaceholderHistoricalSource(rec.after, CSS_FILE), rec.before);
  const origRead = fs.readFileSync.bind(fs);
  for (const tamperedValue of [Buffer.from("{}"), Buffer.from([0xff, 0xfe]), Buffer.from('{"bad":\r"cr"}')]) {
    const m = mock.method(fs, "readFileSync", (target, ...rest) => (
      String(target).replace(/\\/g, "/").endsWith("tests/fixtures/public-auth-placeholder-source.json")
        ? tamperedValue
        : origRead(target, ...rest)
    ));
    try {
      assert.throws(() => publicAuthPlaceholderHistoricalSource(rec.after, CSS_FILE), isFail);
    } finally {
      m.mock.restore();
    }
  }
  const readFail = mock.method(fs, "readFileSync", (target, ...rest) => {
    if (String(target).replace(/\\/g, "/").endsWith("tests/fixtures/public-auth-placeholder-source.json")) {
      throw new Error("ENOENT");
    }
    return origRead(target, ...rest);
  });
  try {
    assert.throws(() => publicAuthPlaceholderHistoricalSource(rec.after, CSS_FILE), isFail);
  } finally {
    readFail.mock.restore();
  }
  assert.equal(publicAuthPlaceholderHistoricalSource(rec.after, CSS_FILE), rec.before);
});
