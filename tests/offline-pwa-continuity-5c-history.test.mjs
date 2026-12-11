import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import { adminCustomerLocale5bHistoricalSource } from "./helpers/admin-customer-locale-5b-historical.mjs";
import {
  OFFLINE_HTML_FILE,
  OFFLINE_JS_FILE,
  offlinePwaContinuity5cHistoricalSource,
} from "./helpers/offline-pwa-continuity-5c-historical.mjs";

const FAIL_5C = "Unreviewed Offline PWA continuity 5c";
const FAIL_5B = "Unreviewed Admin customer locale 5b";
const SPEC_ID = "OFFLINE-PWA-CONTINUITY-5C";
const BASE_SHA = "ad6bccf3a5982854bf8a546fb71885428c959a55";
const FIXTURE_LF_SHA256 = "08ffc8f0fdd03ad17c89abde355192ab85be0406906ebcd4f786170d20119c16";

const EXPECTED_FILE_HASHES = {
  [OFFLINE_JS_FILE]: {
    beforeLfSha256: "94c197bfb52199d41ab35dbdcf43995aa6839c4f90a28c071ddecaf2f57159d6",
    afterLfSha256: "07907d0b54f4f2c3eb4af98a9beeaefdca60e666bf22d57bf224ea01b17c0bd2",
  },
  [OFFLINE_HTML_FILE]: {
    beforeLfSha256: "cc8a54608aee86826d9cfec05cde52959877a6ba1b806631ea297ef1bc5c066c",
    afterLfSha256: "0ae3e0038565c4ceafd53e8260ec876f50a80b3b0543407f89d100a0753a9a35",
  },
};

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(TEST_DIR, "..");

function normalizeLf(text) {
  return text.replace(/\r\n/g, "\n");
}

function toCrlf(text) {
  return normalizeLf(text).replace(/\n/g, "\r\n");
}

function sha256Hex(text) {
  return createHash("sha256").update(text, "utf8").digest("hex");
}

function readFixtureVerified() {
  const fixturePath = path.join(ROOT, "tests", "fixtures", "offline-pwa-continuity-5c-history.json");
  const rawLf = normalizeLf(fs.readFileSync(fixturePath, "utf8"));
  assert.equal(sha256Hex(rawLf), FIXTURE_LF_SHA256);
  const fixture = JSON.parse(rawLf);
  assert.equal(fixture.spec_id, SPEC_ID);
  assert.equal(fixture.base_sha, BASE_SHA);
  assert.equal(fixture.records.length, 2);
  assert.equal(fixture.files.length, 2);
  return fixture;
}

function loadActualAndGitBase(relPath, fixture) {
  const diskPath = path.join(ROOT, ...relPath.split("/"));
  const currentLf = normalizeLf(fs.readFileSync(diskPath, "utf8"));
  const baseLf = normalizeLf(
    execFileSync("git", ["show", `${BASE_SHA}:${relPath}`], { cwd: ROOT, encoding: "utf8" }),
  );
  const fixtureFile = fixture.files.find((entry) => entry.file === relPath);
  const expected = EXPECTED_FILE_HASHES[relPath];
  assert.ok(fixtureFile, `missing fixture file entry for ${relPath}`);
  assert.equal(fixtureFile.before_lf_sha256, expected.beforeLfSha256);
  assert.equal(fixtureFile.after_lf_sha256, expected.afterLfSha256);
  assert.equal(sha256Hex(baseLf), expected.beforeLfSha256);
  assert.equal(sha256Hex(currentLf), expected.afterLfSha256);
  assert.notEqual(currentLf, baseLf);
  const record = fixture.records.find((entry) => entry.file === relPath);
  assert.ok(record, `missing fixture record for ${relPath}`);
  return { currentLf, baseLf, record };
}

function assert5cError(fn) {
  assert.throws(
    fn,
    (err) => err instanceof Error && !(err instanceof TypeError) && err.message.startsWith(FAIL_5C),
  );
}

const FIXTURE = readFixtureVerified();
const SAMPLES = new Map([
  [OFFLINE_JS_FILE, loadActualAndGitBase(OFFLINE_JS_FILE, FIXTURE)],
  [OFFLINE_HTML_FILE, loadActualAndGitBase(OFFLINE_HTML_FILE, FIXTURE)],
]);

test("direct leaf inverts actual current offline.js and offline.html to exact Git BASE (LF and CRLF)", () => {
  for (const [file, { currentLf, baseLf }] of SAMPLES) {
    assert.equal(offlinePwaContinuity5cHistoricalSource(currentLf, file), baseLf);
    assert.equal(offlinePwaContinuity5cHistoricalSource(toCrlf(currentLf), file), toCrlf(baseLf));
  }
});

test("5b chain hook inverts actual current offline.js and offline.html to exact Git BASE (LF and CRLF)", () => {
  for (const [file, { currentLf, baseLf }] of SAMPLES) {
    assert.equal(adminCustomerLocale5bHistoricalSource(currentLf, file), baseLf);
    assert.equal(adminCustomerLocale5bHistoricalSource(toCrlf(currentLf), file), toCrlf(baseLf));
  }
});

test("direct leaf and 5b chain hook preserve legacy identity and idempotence", () => {
  for (const [file, { currentLf, baseLf }] of SAMPLES) {
    assert.equal(offlinePwaContinuity5cHistoricalSource(baseLf, file), baseLf);
    assert.equal(offlinePwaContinuity5cHistoricalSource(toCrlf(baseLf), file), toCrlf(baseLf));
    const inverted = offlinePwaContinuity5cHistoricalSource(currentLf, file);
    assert.equal(offlinePwaContinuity5cHistoricalSource(inverted, file), inverted);

    assert.equal(adminCustomerLocale5bHistoricalSource(baseLf, file), baseLf);
    const chained = adminCustomerLocale5bHistoricalSource(currentLf, file);
    assert.equal(adminCustomerLocale5bHistoricalSource(chained, file), chained);
  }
});

test("foreign files, empty inputs, and no-signal inputs (including arbitrary #0f766e) stay identical", () => {
  const jsSample = SAMPLES.get(OFFLINE_JS_FILE);
  const htmlSample = SAMPLES.get(OFFLINE_HTML_FILE);

  assert.equal(offlinePwaContinuity5cHistoricalSource(jsSample.currentLf, "static/portal/other.js"), jsSample.currentLf);
  assert.equal(offlinePwaContinuity5cHistoricalSource(htmlSample.currentLf, "./static/portal/offline.html"), htmlSample.currentLf);
  assert.equal(offlinePwaContinuity5cHistoricalSource("", OFFLINE_JS_FILE), "");
  assert.equal(offlinePwaContinuity5cHistoricalSource("", OFFLINE_HTML_FILE), "");

  const plainJs = '(() => {\n  const note = "customer text";\n})();\n';
  assert.equal(offlinePwaContinuity5cHistoricalSource(plainJs, OFFLINE_JS_FILE), plainJs);

  const customerHexHtml = `${htmlSample.baseLf}\n<!-- customer palette #0f766e -->\n`;
  assert.equal(offlinePwaContinuity5cHistoricalSource(customerHexHtml, OFFLINE_HTML_FILE), customerHexHtml);
  const customerRuleHtml = "<style>.customer-badge { background: #0f766e; }</style>\n";
  assert.equal(offlinePwaContinuity5cHistoricalSource(customerRuleHtml, OFFLINE_HTML_FILE), customerRuleHtml);
  assert.equal(adminCustomerLocale5bHistoricalSource(customerHexHtml, OFFLINE_HTML_FILE), customerHexHtml);
});

test("invalid source and file types throw TypeError with preserved prefixes", () => {
  for (const bad of [null, undefined, 42, {}, []]) {
    assert.throws(
      () => offlinePwaContinuity5cHistoricalSource(bad, OFFLINE_JS_FILE),
      (err) => err instanceof TypeError && err.message.startsWith(FAIL_5C),
    );
    assert.throws(
      () => offlinePwaContinuity5cHistoricalSource("ok", bad),
      (err) => err instanceof TypeError && err.message.startsWith(FAIL_5C),
    );
    assert.throws(
      () => adminCustomerLocale5bHistoricalSource(bad, OFFLINE_JS_FILE),
      (err) => err instanceof TypeError && err.message.startsWith(FAIL_5B),
    );
    assert.throws(
      () => adminCustomerLocale5bHistoricalSource("ok", bad),
      (err) => err instanceof TypeError && err.message.startsWith(FAIL_5B),
    );
  }
});

test("outside prefix, suffix, and customer text including #0f766e are preserved byte-for-byte", () => {
  const jsPrefix = "// customer prefix\n";
  const jsSuffix = "\n// customer suffix\n";
  const jsSample = SAMPLES.get(OFFLINE_JS_FILE);
  assert.equal(
    offlinePwaContinuity5cHistoricalSource(`${jsPrefix}${jsSample.currentLf}${jsSuffix}`, OFFLINE_JS_FILE),
    `${jsPrefix}${jsSample.baseLf}${jsSuffix}`,
  );
  assert.equal(
    offlinePwaContinuity5cHistoricalSource(toCrlf(`${jsPrefix}${jsSample.currentLf}${jsSuffix}`), OFFLINE_JS_FILE),
    toCrlf(`${jsPrefix}${jsSample.baseLf}${jsSuffix}`),
  );

  const htmlPrefix = "<!-- customer #0f766e banner -->\n";
  const htmlSuffix = "\n<!-- customer footer #0f766e -->\n";
  const htmlSample = SAMPLES.get(OFFLINE_HTML_FILE);
  assert.equal(
    offlinePwaContinuity5cHistoricalSource(`${htmlPrefix}${htmlSample.currentLf}${htmlSuffix}`, OFFLINE_HTML_FILE),
    `${htmlPrefix}${htmlSample.baseLf}${htmlSuffix}`,
  );
  assert.equal(
    adminCustomerLocale5bHistoricalSource(`${htmlPrefix}${htmlSample.currentLf}${htmlSuffix}`, OFFLINE_HTML_FILE),
    `${htmlPrefix}${htmlSample.baseLf}${htmlSuffix}`,
  );
});

test("altered, duplicate, old+new mixed, mixed EOL, and residual postimages are rejected", () => {
  const js = SAMPLES.get(OFFLINE_JS_FILE);
  const html = SAMPLES.get(OFFLINE_HTML_FILE);

  assert5cError(() => offlinePwaContinuity5cHistoricalSource(js.currentLf.replace('"/welcome"', '"/home"'), OFFLINE_JS_FILE));
  assert5cError(() => adminCustomerLocale5bHistoricalSource(js.currentLf.replace('"/welcome"', '"/home"'), OFFLINE_JS_FILE));
  assert5cError(() => offlinePwaContinuity5cHistoricalSource(html.currentLf.replace("#5eead4", "#999999"), OFFLINE_HTML_FILE));
  assert5cError(() => adminCustomerLocale5bHistoricalSource(html.currentLf.replace("#5eead4", "#999999"), OFFLINE_HTML_FILE));

  assert5cError(() => offlinePwaContinuity5cHistoricalSource(`${js.currentLf}\n${js.record.after}`, OFFLINE_JS_FILE));
  assert5cError(() => offlinePwaContinuity5cHistoricalSource(`${html.currentLf}\n${html.record.after}`, OFFLINE_HTML_FILE));

  assert5cError(() => offlinePwaContinuity5cHistoricalSource(`${js.baseLf}\n${js.record.after}`, OFFLINE_JS_FILE));
  assert5cError(() => offlinePwaContinuity5cHistoricalSource(`${html.baseLf}\n${html.record.after}`, OFFLINE_HTML_FILE));

  assert5cError(() => offlinePwaContinuity5cHistoricalSource(toCrlf(js.currentLf).replace("\r\n", "\n"), OFFLINE_JS_FILE));
  assert5cError(() => offlinePwaContinuity5cHistoricalSource(toCrlf(html.currentLf).replace("\r\n", "\n"), OFFLINE_HTML_FILE));
  assert5cError(() => offlinePwaContinuity5cHistoricalSource(`${js.currentLf}\r`, OFFLINE_JS_FILE));

  assert5cError(() => offlinePwaContinuity5cHistoricalSource(`function getSafeContext() {}\n${js.currentLf}`, OFFLINE_JS_FILE));
  assert5cError(() => offlinePwaContinuity5cHistoricalSource(
    html.currentLf.replace("</style>", '  .offline-language-switcher button[aria-pressed="true"] { background: #0f766e; }\n  </style>'),
    OFFLINE_HTML_FILE,
  ));
});

test("partial JS keeping strong new signals and partial HTML keeping selector+background are rejected", () => {
  const js = SAMPLES.get(OFFLINE_JS_FILE);
  const html = SAMPLES.get(OFFLINE_HTML_FILE);

  const partialJsNoSetRetry = js.currentLf.replace(/\n  function setRetryHref[\s\S]*?\n  \}\n/, "\n");
  assert5cError(() => offlinePwaContinuity5cHistoricalSource(partialJsNoSetRetry, OFFLINE_JS_FILE));
  for (const snippet of [
    'const publicPaths = new Set(["/welcome"]);',
    "function getSafeContext() { return null; }",
    'function buildRetryHref() { return "/welcome"; }',
    "function setRetryHref() {}",
  ]) {
    assert5cError(() => offlinePwaContinuity5cHistoricalSource(snippet, OFFLINE_JS_FILE));
  }

  const partialHtmlNoColor = html.currentLf.replace(" background: #0f766e; color: #ffffff;", " background: #0f766e;");
  assert5cError(() => offlinePwaContinuity5cHistoricalSource(partialHtmlNoColor, OFFLINE_HTML_FILE));
  assert5cError(() => offlinePwaContinuity5cHistoricalSource(
    '.offline-language-switcher button[aria-pressed="true"] { background: #0f766e; }',
    OFFLINE_HTML_FILE,
  ));
  assert5cError(() => offlinePwaContinuity5cHistoricalSource(
    '.offline-language-switcher button[aria-pressed="true"] { border-color: #5eead4; background: #0f766e;',
    OFFLINE_HTML_FILE,
  ));
});

test("raw corruption outside or inside owned blocks is still detected against Git BASE", () => {
  const js = SAMPLES.get(OFFLINE_JS_FILE);
  const html = SAMPLES.get(OFFLINE_HTML_FILE);

  const corruptedOutsideJs = js.currentLf.replace("Bạn đang ngoại tuyến", "Bạn đang ngoại tuyến!");
  const invertedCorruptedJs = offlinePwaContinuity5cHistoricalSource(corruptedOutsideJs, OFFLINE_JS_FILE);
  assert.notEqual(invertedCorruptedJs, js.baseLf);
  assert.notEqual(sha256Hex(invertedCorruptedJs), EXPECTED_FILE_HASHES[OFFLINE_JS_FILE].beforeLfSha256);

  const corruptedOutsideHtml = html.currentLf.replace("TOAN AAS — Ngoại tuyến", "TOAN AAS — Corrupted");
  const invertedCorruptedHtml = offlinePwaContinuity5cHistoricalSource(corruptedOutsideHtml, OFFLINE_HTML_FILE);
  assert.notEqual(invertedCorruptedHtml, html.baseLf);
  assert.notEqual(sha256Hex(invertedCorruptedHtml), EXPECTED_FILE_HASHES[OFFLINE_HTML_FILE].beforeLfSha256);

  assert5cError(() => offlinePwaContinuity5cHistoricalSource(js.currentLf.replace("parseUrl(rawHref)", "parseUrl(hrefInput)"), OFFLINE_JS_FILE));
  assert5cError(() => offlinePwaContinuity5cHistoricalSource(html.currentLf.replace("color: #ffffff;", "color: #fefefe;"), OFFLINE_HTML_FILE));
});
