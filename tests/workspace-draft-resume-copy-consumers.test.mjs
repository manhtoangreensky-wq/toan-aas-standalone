import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { publicLegalPrivacyClarity6bHistoricalSource as invert6B } from "./helpers/public-legal-privacy-clarity-6b-historical.mjs";
import { genericFlowSuggestionsConfirmHistoricalSnapshot as snapshotGeneric } from "./helpers/generic-flow-suggestions-confirm-historical.mjs";
import { workspaceDraftResumeCopyHistoricalSnapshot as snapshotC12 } from "./helpers/workspace-draft-resume-copy-snapshot.mjs";
import {
  applyWorkspaceDraftResumeCopyHistorical as applyC12,
  RECORDS as C12_RECORDS,
} from "./helpers/workspace-draft-resume-copy-historical.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const I18N_FILE = "static/portal/portal-i18n.js";
const INTEGRATION_FILE = "static/portal/integration.js";
const GENERIC_FIXTURE_PATH = path.join(REPO_ROOT, "tests/fixtures/generic-flow-suggestions-confirm-history.json");
const C12_FAIL = "Unreviewed workspace draft resume copy";
const GENERIC_FAIL = "Unreviewed Generic flow, suggestions & confirm history";
const TYPE_ERR_6B = "source and file must be strings";
const LOCALES = ["vi", "en", "zh"];

const toCrlf = (text) => text.replace(/\n/g, "\r\n");

function loadAuthorityRows(locale) {
  const MESSAGES = { vi: {}, en: {}, zh: {} };
  vm.runInNewContext(C12_RECORDS[6].after, {
    MESSAGES,
    verifyEqualKeysets() {},
  });
  return Object.entries(MESSAGES[locale]);
}

function freezePairs(rows) {
  return Object.freeze(rows.map((row) => Object.freeze([...row])));
}

function assertThrowsExact(fn, ErrorCtor, expectedPart) {
  assert.throws(
    fn,
    (err) => err instanceof ErrorCtor && err.constructor === ErrorCtor && err.message.includes(expectedPart),
  );
}

test("6B source seam peels C12 on portal-i18n.js (raw, LF, CRLF) and preserves outside bytes", () => {
  const rawI18n = fs.readFileSync(path.join(REPO_ROOT, I18N_FILE), "utf8");
  const rawI18nLf = rawI18n.replace(/\r\n/g, "\n");
  const dictRec = C12_RECORDS[6];
  assert.equal(dictRec.id, "C12-resume-dictionary");
  assert.equal(rawI18nLf.includes(dictRec.after), true);

  assert.equal(invert6B(rawI18n, I18N_FILE), invert6B(applyC12(rawI18n, I18N_FILE), I18N_FILE));

  const outLf = invert6B(rawI18nLf, I18N_FILE);
  assert.equal(outLf, invert6B(applyC12(rawI18nLf, I18N_FILE), I18N_FILE));
  assert.equal(outLf.includes("WORKSPACE_DRAFT_RESUME_COPY_ROWS"), false);

  const rawI18nCrlf = toCrlf(rawI18nLf);
  const outCrlf = invert6B(rawI18nCrlf, I18N_FILE);
  assert.equal(outCrlf, invert6B(applyC12(rawI18nCrlf, I18N_FILE), I18N_FILE));
  assert.equal(outCrlf, toCrlf(outLf));

  const prefix = "/* outside-prefix $$ $& */\r\n";
  const suffix = "\r\n/* outside-suffix $$ $1 */\n";
  assert.equal(invert6B(prefix + rawI18nLf + suffix, I18N_FILE), prefix + outLf + suffix);
});

test("6B source seam keeps foreign canonical integration & aliases identical, keeps TypeError, fails closed on malformed C12", () => {
  const rawI18n = fs.readFileSync(path.join(REPO_ROOT, I18N_FILE), "utf8");
  const rawIntegration = fs.readFileSync(path.join(REPO_ROOT, INTEGRATION_FILE), "utf8");
  const foreignPaths = [
    INTEGRATION_FILE,
    "./static/portal/portal-i18n.js",
    "static\\portal\\portal-i18n.js",
    "static/portal/PORTAL-i18n.js",
    "other.js",
    "",
  ];
  for (const foreignPath of foreignPaths) {
    assert.strictEqual(invert6B(rawI18n, foreignPath), rawI18n);
    assert.strictEqual(invert6B(rawIntegration, foreignPath), rawIntegration);
  }

  for (const bad of [null, undefined, 123, {}]) {
    assert.throws(
      () => invert6B(bad, I18N_FILE),
      (err) => err instanceof TypeError && err.message === TYPE_ERR_6B,
    );
    assert.throws(
      () => invert6B(rawI18n, bad),
      (err) => err instanceof TypeError && err.message === TYPE_ERR_6B,
    );
  }
  assert.strictEqual(invert6B("", I18N_FILE), "");

  const rawI18nLf = rawI18n.replace(/\r\n/g, "\n");
  const dictAfter = C12_RECORDS[6].after;
  const mutatedC12 = rawI18nLf.replace(
    "Unable to find a valid draft. Please reopen the draft and try again.",
    "Mutated draft copy.",
  );
  assert.notEqual(mutatedC12, rawI18nLf);
  assertThrowsExact(() => invert6B(mutatedC12, I18N_FILE), Error, C12_FAIL);

  const duplicateC12 = rawI18nLf.replace(dictAfter, dictAfter + dictAfter);
  assertThrowsExact(() => invert6B(duplicateC12, I18N_FILE), Error, C12_FAIL);

  const partialC12 = rawI18nLf.replace(dictAfter, dictAfter.replace("  verifyEqualKeysets();\n", ""));
  assertThrowsExact(() => invert6B(partialC12, I18N_FILE), Error, C12_FAIL);
});

test("C12 snapshot leaf positive VI/EN/ZH against RECORDS[6] authority, frozen inputs, foreign identity & no-signal identity", () => {
  for (const locale of LOCALES) {
    const rows = loadAuthorityRows(locale);
    assert.deepEqual(rows.map(([k]) => k), [
      "workspaceDrafts.resume.invalidId",
      "workspaceDrafts.resume.featureMismatch",
      "workspaceDrafts.resume.restoreEmpty",
      "workspaceDrafts.resume.resumed",
    ]);

    const foreignPre = Object.freeze(["foreign.prefix", "keep-pre"]);
    const foreignSave = Object.freeze(["workspaceDrafts.save.title", "keep-save"]);
    const foreignPost = Object.freeze(["foreign.suffix", "keep-post"]);
    const input = Object.freeze([foreignPre, foreignSave, ...freezePairs(rows), foreignPost]);

    const out = snapshotC12(input, locale);
    assert.equal(out.length, 3);
    assert.strictEqual(out[0], foreignPre);
    assert.strictEqual(out[1], foreignSave);
    assert.strictEqual(out[2], foreignPost);
    assert.deepEqual(snapshotC12(freezePairs(rows), locale), []);
  }

  const foreignOnly = freezePairs([["foreign.alpha", "a"], ["workspaceDrafts.save.x", "b"]]);
  assert.strictEqual(snapshotC12(foreignOnly, "vi"), foreignOnly);
  const empty = Object.freeze([]);
  assert.strictEqual(snapshotC12(empty, "zh"), empty);
});

test("C12 snapshot leaf rejects missing, duplicate, reordered, non-contiguous, changed, wrong-locale, extra-prefix, malformed, non-tuple & invalid args", () => {
  for (const badEntries of [null, undefined, "str", {}]) {
    assertThrowsExact(() => snapshotC12(badEntries, "vi"), TypeError, C12_FAIL);
  }
  for (const badLocale of [null, undefined, 123, {}]) {
    assertThrowsExact(() => snapshotC12([], badLocale), TypeError, C12_FAIL);
  }
  for (const badLocale of ["fr", "", "__proto__"]) {
    assertThrowsExact(() => snapshotC12([], badLocale), RangeError, C12_FAIL);
  }

  const viRows = loadAuthorityRows("vi");
  const enRows = loadAuthorityRows("en");
  const badCases = [
    [viRows.slice(0, 3), "vi"],
    [[viRows[0]], "vi"],
    [[...viRows, viRows[0]], "vi"],
    [[viRows[0], viRows[0], viRows[1], viRows[2]], "vi"],
    [[viRows[1], viRows[0], viRows[2], viRows[3]], "vi"],
    [[viRows[0], ["foreign.mid", "x"], viRows[1], viRows[2], viRows[3]], "vi"],
    [[[viRows[0][0], `${viRows[0][1]}!`], ...viRows.slice(1)], "vi"],
    [enRows, "vi"],
    [viRows, "zh"],
    [[...viRows, ["workspaceDrafts.resume.extra", "x"]], "vi"],
    [[["workspaceDrafts.resume.extra", "x"]], "vi"],
    [[["workspaceDrafts.resume.invalidId"]], "vi"],
    [[["workspaceDrafts.resume.invalidId", viRows[0][1], "extra"]], "vi"],
    [[["workspaceDrafts.resume.invalidId", 42]], "vi"],
    [["workspaceDrafts.resume.invalidId"], "vi"],
    [[{ key: "workspaceDrafts.resume.invalidId", value: viRows[0][1] }], "vi"],
    [[{ "workspaceDrafts.resume.invalidId": viRows[0][1] }], "vi"],
  ];
  for (const [entries, locale] of badCases) {
    assertThrowsExact(() => snapshotC12(entries, locale), Error, C12_FAIL);
  }
});

test("composed generic snapshot peels C12 rows with/without generic rows and keeps generic & C12 guards exact", () => {
  const genericFixture = JSON.parse(fs.readFileSync(GENERIC_FIXTURE_PATH, "utf8"));
  const viC12 = freezePairs(loadAuthorityRows("vi"));
  const foreignPre = Object.freeze(["foreign.pre", "1"]);
  const foreignPost = Object.freeze(["foreign.post", "2"]);

  const c12OnlyOut = snapshotGeneric(Object.freeze([foreignPre, ...viC12, foreignPost]), "vi");
  assert.equal(c12OnlyOut.length, 2);
  assert.strictEqual(c12OnlyOut[0], foreignPre);
  assert.strictEqual(c12OnlyOut[1], foreignPost);

  const foreignOnly = freezePairs([["foreign.keep", "v"]]);
  assert.strictEqual(snapshotGeneric(foreignOnly, "en"), foreignOnly);

  const genericVi = freezePairs(genericFixture.added_rows.map((r) => [r.key, r.vi]));
  const composedOut = snapshotGeneric(Object.freeze([foreignPre, ...genericVi, ...viC12, foreignPost]), "vi");
  assert.equal(composedOut.length, 2);
  assert.strictEqual(composedOut[0], foreignPre);
  assert.strictEqual(composedOut[1], foreignPost);

  assertThrowsExact(() => snapshotGeneric(null, "vi"), TypeError, GENERIC_FAIL);
  assertThrowsExact(() => snapshotGeneric([], 123), TypeError, GENERIC_FAIL);
  assertThrowsExact(() => snapshotGeneric([], "fr"), RangeError, GENERIC_FAIL);

  const genericUiRow = genericFixture.added_rows.find((r) => r.key.startsWith("genericUi."));
  assert.ok(genericUiRow);
  const corruptedGeneric = genericFixture.added_rows.map((r) => [
    r.key,
    r.key === genericUiRow.key ? `${r.vi}-corrupted` : r.vi,
  ]);
  assertThrowsExact(() => snapshotGeneric([...corruptedGeneric, ...viC12], "vi"), Error, GENERIC_FAIL);
  assertThrowsExact(() => snapshotGeneric([...genericVi, viC12[0]], "vi"), Error, C12_FAIL);
});
