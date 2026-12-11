import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as leafModule from "./helpers/public-legal-privacy-locale-6a-historical.mjs";
import { publicLegalPrivacyLocale6aHistoricalSource } from "./helpers/public-legal-privacy-locale-6a-historical.mjs";
import { authLifecycle4abcHistoricalSource } from "./helpers/auth-lifecycle-4abc-historical.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const APP_PATH = path.join(ROOT, "app.py");
const FIXTURE_PATH = path.join(ROOT, "tests", "fixtures", "public-legal-privacy-locale-6a-history.json");

const EXPECTED_FIXTURE_LF_SHA256 = "fa4490eb5a51c58856870415b204f876d3db897c0fb36875434835a8bb944b0d";
const EXPECTED_SPEC_ID = "PUBLIC-LEGAL-PRIVACY-LOCALE-6A";
const EXPECTED_BASE_SHA = "318c29a9115217ad5db4c8ff7db5ef3cb6940a39";
const EXPECTED_BEFORE_FILE_LF_SHA256 = "76bbab99028ff420a17283a17be19571a4e7953854c4334feb06ea9a36e4970f";
const EXPECTED_AFTER_FILE_LF_SHA256 = "72585b4428cf5be27f949f4c84a174a18fb6073dab2c3c404c67126a6d57ae7b";
const EXPECTED_RECORD_PINS = [
  {
    id: "public-page-locale-docstring",
    before_sha256: "44c7299706292d879a0ecb0e7e9454b07c710541f51187599c96297bcd72ba8e",
    after_sha256: "04e25a8cad7fdca7eaa314a7a8bae86ef390056493c03d30b3b99034ee55a29f",
  },
  {
    id: "public-legal-privacy-locale-handoff",
    before_sha256: "d66d117ce44509b686260f87353ad4f4b5a17bb90bdcea95dd561e535c9ee598",
    after_sha256: "87aca58183ed2e776907f66d5fef4fff10d92216a51ca11c3757ebba215a4c66",
  },
];

const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");
const toCrlf = (text) => text.replace(/\r?\n/g, "\r\n");

function replaceExactOnce(text, search, replacement) {
  const idx = text.indexOf(search);
  assert.notEqual(idx, -1, "expected snippet to exist");
  assert.equal(text.indexOf(search, idx + 1), -1, "expected snippet to be unique");
  return text.slice(0, idx) + replacement + text.slice(idx + search.length);
}

function applyRecordsInOrder(sourceLF, records, forward) {
  let out = "";
  let cursor = 0;
  for (const rec of records) {
    const search = forward ? rec.before : rec.after;
    const replacement = forward ? rec.after : rec.before;
    const first = sourceLF.indexOf(search);
    assert.notEqual(first, -1, `missing snippet for ${rec.id}`);
    assert.equal(sourceLF.indexOf(search, first + 1), -1, `duplicate snippet for ${rec.id}`);
    assert.ok(first >= cursor, `out-of-order snippet for ${rec.id}`);
    out += sourceLF.slice(cursor, first) + replacement;
    cursor = first + search.length;
  }
  return out + sourceLF.slice(cursor);
}

let cachedState = null;
function getState() {
  if (cachedState) return cachedState;
  const fixtureRaw = fs.readFileSync(FIXTURE_PATH, "utf8").replace(/\r\n/g, "\n");
  assert.equal(sha256(fixtureRaw), EXPECTED_FIXTURE_LF_SHA256);
  const fixture = JSON.parse(fixtureRaw);

  const physicalRaw = fs.readFileSync(APP_PATH, "utf8");
  const physicalLF = physicalRaw.replace(/\r\n/g, "\n");
  const physicalHash = sha256(physicalLF);

  let beforeLF;
  let afterLF;
  let physicalIsCandidate = false;
  if (physicalHash === EXPECTED_BEFORE_FILE_LF_SHA256) {
    beforeLF = physicalLF;
    afterLF = applyRecordsInOrder(beforeLF, fixture.records, true);
    assert.equal(sha256(afterLF), EXPECTED_AFTER_FILE_LF_SHA256);
  } else if (physicalHash === EXPECTED_AFTER_FILE_LF_SHA256) {
    physicalIsCandidate = true;
    afterLF = physicalLF;
    beforeLF = applyRecordsInOrder(afterLF, fixture.records, false);
    assert.equal(sha256(beforeLF), EXPECTED_BEFORE_FILE_LF_SHA256);
  } else {
    assert.fail(`Physical app.py LF sha256 ${physicalHash} matches neither baseline nor candidate`);
  }

  cachedState = { fixture, physicalRaw, physicalIsCandidate, beforeLF, afterLF };
  return cachedState;
}

test("leaf helper exposes only the entry function", () => {
  assert.deepEqual(Object.keys(leafModule), ["publicLegalPrivacyLocale6aHistoricalSource"]);
  assert.equal(typeof leafModule.publicLegalPrivacyLocale6aHistoricalSource, "function");
});

test("fixture pins metadata, file hashes, and both record hashes", () => {
  const { fixture } = getState();
  assert.equal(fixture.spec_id, EXPECTED_SPEC_ID);
  assert.equal(fixture.base_sha, EXPECTED_BASE_SHA);
  assert.deepEqual(Object.keys(fixture.files), ["app.py"]);
  assert.equal(fixture.files["app.py"].before_lf_sha256, EXPECTED_BEFORE_FILE_LF_SHA256);
  assert.equal(fixture.files["app.py"].after_lf_sha256, EXPECTED_AFTER_FILE_LF_SHA256);
  assert.equal(fixture.records.length, EXPECTED_RECORD_PINS.length);

  fixture.records.forEach((rec, index) => {
    const pin = EXPECTED_RECORD_PINS[index];
    assert.equal(rec.id, pin.id);
    assert.equal(rec.file, "app.py");
    assert.equal(rec.before_sha256, pin.before_sha256);
    assert.equal(rec.after_sha256, pin.after_sha256);
    assert.equal(sha256(rec.before), rec.before_sha256);
    assert.equal(sha256(rec.after), rec.after_sha256);
  });
});

test("baseline LF/CRLF stays identical and candidate LF/CRLF inverts to baseline with EOL preserved", () => {
  const { beforeLF, afterLF } = getState();
  const beforeCRLF = toCrlf(beforeLF);
  const afterCRLF = toCrlf(afterLF);

  assert.equal(publicLegalPrivacyLocale6aHistoricalSource(beforeLF, "app.py"), beforeLF);
  assert.equal(publicLegalPrivacyLocale6aHistoricalSource(beforeCRLF, "app.py"), beforeCRLF);

  const invertedLF = publicLegalPrivacyLocale6aHistoricalSource(afterLF, "app.py");
  assert.equal(invertedLF, beforeLF);
  assert.equal(sha256(invertedLF), EXPECTED_BEFORE_FILE_LF_SHA256);
  assert.equal(invertedLF.includes("\r\n"), false);

  const invertedCRLF = publicLegalPrivacyLocale6aHistoricalSource(afterCRLF, "app.py");
  assert.equal(invertedCRLF, beforeCRLF);
  assert.equal(invertedCRLF.includes("\r\n"), true);
  assert.equal(/(?:^|[^\r])\n/.test(invertedCRLF), false);
});

test("non-target paths, empty input, and unrelated legacy text pass through unchanged", () => {
  const { fixture, afterLF } = getState();
  const [rec0, rec1] = fixture.records;

  assert.equal(publicLegalPrivacyLocale6aHistoricalSource(afterLF, "copyfast_pages.py"), afterLF);
  assert.equal(publicLegalPrivacyLocale6aHistoricalSource(afterLF, "static/portal/portal.js"), afterLF);
  assert.equal(publicLegalPrivacyLocale6aHistoricalSource(afterLF, "./app.py"), afterLF);
  assert.equal(publicLegalPrivacyLocale6aHistoricalSource("", "app.py"), "");

  const legacySnippet = `${rec0.before}\n${rec1.before}\n@app.get("/legal")\ndef legal(): pass\n`;
  assert.equal(publicLegalPrivacyLocale6aHistoricalSource(legacySnippet, "app.py"), legacySnippet);
  assert.equal(publicLegalPrivacyLocale6aHistoricalSource(toCrlf(legacySnippet), "app.py"), toCrlf(legacySnippet));
});

test("typeguards enforce string source and file before any pass-through", () => {
  const { afterLF } = getState();
  for (const bad of [null, undefined, 42, {}, ["app.py"]]) {
    assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(bad, "app.py"), TypeError);
    assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(bad, "other.py"), TypeError);
    assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource("", bad), TypeError);
    assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(afterLF, bad), TypeError);
  }
});

test("partial states (newdoconly and newbranchonly) throw", () => {
  const { fixture, beforeLF } = getState();
  const [rec0, rec1] = fixture.records;

  const newDocOnly = replaceExactOnce(beforeLF, rec0.before, rec0.after);
  assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(newDocOnly, "app.py"), /public-legal-privacy-locale-handoff/);

  const newBranchOnly = replaceExactOnce(beforeLF, rec1.before, rec1.after);
  assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(newBranchOnly, "app.py"), /public-page-locale-docstring/);
});

test("missing, duplicate, and out-of-order postimages throw", () => {
  const { fixture, afterLF } = getState();
  const [rec0, rec1] = fixture.records;

  const missingBranch = replaceExactOnce(afterLF, rec1.after, "");
  assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(missingBranch, "app.py"), /public-legal-privacy-locale-handoff/);

  const missingDoc = replaceExactOnce(afterLF, rec0.after, "");
  assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(missingDoc, "app.py"), /public-page-locale-docstring/);

  const dupDoc = replaceExactOnce(afterLF, rec0.after, `${rec0.after}\n${rec0.after}`);
  assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(dupDoc, "app.py"), /public-page-locale-docstring/);

  const dupBranch = replaceExactOnce(afterLF, rec1.after, `${rec1.after}\n${rec1.after}`);
  assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(dupBranch, "app.py"), /public-legal-privacy-locale-handoff/);

  const step1 = replaceExactOnce(afterLF, rec0.after, "__SWAP_REC1__");
  const step2 = replaceExactOnce(step1, rec1.after, rec0.after);
  const outOfOrder = replaceExactOnce(step2, "__SWAP_REC1__", rec1.after);
  assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(outOfOrder, "app.py"), /overlapping or out-of-order/);
});

test("meaningful corruption and mixed EOL states with active 6A signals throw", () => {
  const { fixture, beforeLF, afterLF } = getState();
  const [rec0, rec1] = fixture.records;

  const corruptedDoc = replaceExactOnce(afterLF, rec0.after, "This controls presentation for reviewed public pages only (draft).");
  assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(corruptedDoc, "app.py"), /public-page-locale-docstring/);

  const alteredBranchWithExtraRoute = replaceExactOnce(
    afterLF,
    'elif normalized in {"/legal", "/privacy"}:',
    'elif normalized in {"/legal", "/privacy", "/terms"}:',
  );
  assert.throws(
    () => publicLegalPrivacyLocale6aHistoricalSource(alteredBranchWithExtraRoute, "app.py"),
    /public-legal-privacy-locale-handoff/,
  );

  const alteredElifOnly = replaceExactOnce(
    beforeLF,
    rec1.before,
    replaceExactOnce(rec1.after, '{"/legal", "/privacy"}', "('/legal', '/privacy')"),
  );
  assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(alteredElifOnly, "app.py"), /public-page-locale-docstring/);

  assert.throws(
    () => publicLegalPrivacyLocale6aHistoricalSource(`${afterLF}\n# unreviewed extra line\n`, "app.py"),
    /post-inversion checksum mismatch/,
  );

  const mixedLfInCrlf = replaceExactOnce(toCrlf(afterLF), toCrlf(rec1.after), rec1.after);
  assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(mixedLfInCrlf, "app.py"), /mixed or unsupported EOL/);

  const mixedCrlfInLf = replaceExactOnce(afterLF, rec1.after, toCrlf(rec1.after));
  assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(mixedCrlfInLf, "app.py"), /mixed or unsupported EOL/);

  const mixedInsideBranch = replaceExactOnce(afterLF, rec1.after, rec1.after.replace("\n", "\r\n"));
  assert.throws(() => publicLegalPrivacyLocale6aHistoricalSource(mixedInsideBranch, "app.py"), /mixed or unsupported EOL/);
});

test("composition through 4abc helper matches 4abc(before) for candidate LF and CRLF", () => {
  const { physicalRaw, physicalIsCandidate, beforeLF, afterLF } = getState();
  const expectedLF = authLifecycle4abcHistoricalSource(beforeLF, "app.py");
  assert.equal(authLifecycle4abcHistoricalSource(afterLF, "app.py"), expectedLF);

  const beforeCRLF = toCrlf(beforeLF);
  const afterCRLF = toCrlf(afterLF);
  const expectedCRLF = authLifecycle4abcHistoricalSource(beforeCRLF, "app.py");
  assert.equal(authLifecycle4abcHistoricalSource(afterCRLF, "app.py"), expectedCRLF);

  if (physicalIsCandidate) {
    const physicalBaseline = physicalRaw.includes("\r\n") ? beforeCRLF : beforeLF;
    assert.equal(
      authLifecycle4abcHistoricalSource(physicalRaw, "app.py"),
      authLifecycle4abcHistoricalSource(physicalBaseline, "app.py"),
    );
  }
});
