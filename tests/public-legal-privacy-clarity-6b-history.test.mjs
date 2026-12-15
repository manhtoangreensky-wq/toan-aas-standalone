import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { publicLegalPrivacyClarity6bHistoricalSource as invert } from "./helpers/public-legal-privacy-clarity-6b-historical.mjs";
import { shellMetadataNaturalCopy6c1HistoricalSource } from "./helpers/shell-metadata-natural-copy-6c1-historical.mjs";
import { applyWorkspaceDraftResumeCopyHistorical } from "./helpers/workspace-draft-resume-copy-historical.mjs";
import { applyVoiceScriptHistoryHistorical } from "./helpers/voice-script-history-historical.mjs";
import { applyStep6ClosureHistorical } from "./helpers/step6-closure-historical.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE_PATH = path.join(REPO_ROOT, "tests/fixtures/public-legal-privacy-clarity-6b-history.json");
const FAILURE_MSG = "Unreviewed public legal/privacy clarity 6b history";
const CSS_FILE = "static/portal/portal-theme.css";

const fixture = JSON.parse(fs.readFileSync(FIXTURE_PATH, "utf8").replace(/\r\n/g, "\n"));
const FILES = Object.keys(fixture.files);
const sha256 = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");
const toCrlf = (text) => text.replace(/\n/g, "\r\n");
const gitShow = (file) =>
  execFileSync("git", ["show", `${fixture.base_sha}:${file}`], {
    cwd: REPO_ROOT,
    encoding: "utf8",
    maxBuffer: 32 * 1024 * 1024,
  });

const physicalRawByFile = new Map(FILES.map((f) => [
  f,
  shellMetadataNaturalCopy6c1HistoricalSource(
    applyWorkspaceDraftResumeCopyHistorical(applyVoiceScriptHistoryHistorical(applyStep6ClosureHistorical(fs.readFileSync(path.join(REPO_ROOT, f), "utf8"), f), f), f),
    f,
  ),
]));
const physicalLfByFile = new Map(FILES.map((f) => [f, physicalRawByFile.get(f).replace(/\r\n/g, "\n")]));
const baseLfByFile = new Map(FILES.map((f) => [f, gitShow(f).replace(/\r\n/g, "\n")]));

function opOf(rec) {
  return rec.file === CSS_FILE
    ? { before: "", after: rec.after.slice(rec.before.length) }
    : { before: rec.before, after: rec.after };
}

function replaceNth(str, needle, index, replacement) {
  let pos = -1;
  for (let i = 0; i <= index; i += 1) {
    pos = str.indexOf(needle, pos + 1);
    assert.notEqual(pos, -1, `Missing occurrence ${index} of ${JSON.stringify(needle)}`);
  }
  return str.slice(0, pos) + replacement + str.slice(pos + needle.length);
}

function assertFailClosed(source, file) {
  assert.throws(
    () => invert(source, file),
    (err) => err instanceof Error && err.constructor === Error && err.message === FAILURE_MSG,
  );
}

test("canonical hashes, LF/CRLF inversion and idempotence for all 4 physical files", () => {
  for (const file of FILES) {
    const meta = fixture.files[file];
    const physicalRaw = physicalRawByFile.get(file);
    const physicalLf = physicalLfByFile.get(file);
    const baseLf = baseLfByFile.get(file);
    assert.equal(sha256(physicalLf), meta.after_lf_sha256);
    assert.equal(sha256(baseLf), meta.before_lf_sha256);
    assert.equal(invert(physicalLf, file), baseLf);
    assert.strictEqual(invert(baseLf, file), baseLf);

    const physicalCrlf = toCrlf(physicalLf);
    const baseCrlf = toCrlf(baseLf);
    assert.equal(invert(physicalCrlf, file), baseCrlf);
    assert.strictEqual(invert(baseCrlf, file), baseCrlf);

    const invertedRaw = invert(physicalRaw, file);
    assert.equal(invertedRaw.replace(/\r\n/g, "\n"), baseLf);
    assert.strictEqual(invert(invertedRaw, file), invertedRaw);
  }
});

test("preserves prefix/suffix/interior bytes including CRLF-prefix + LF-body", () => {
  for (const rec of fixture.records) {
    const { before, after } = opOf(rec);
    const prefixCrlf = "/* head\r\n $$ $& */\r\n";
    const suffixMixed = "\r\n/* tail $$ $1 */\n";
    assert.equal(invert(prefixCrlf + after + suffixMixed, rec.file), prefixCrlf + before + suffixMixed);

    const prefixLf = "/* lf-head */\n";
    const suffixCrlf = "\n/* crlf-tail */\r\n";
    assert.equal(invert(prefixLf + toCrlf(after) + suffixCrlf, rec.file), prefixLf + toCrlf(before) + suffixCrlf);
  }
});

test("invalid types, empty strings, unknown paths, no-signal legacy and shared copy", () => {
  for (const bad of [null, undefined, 123, {}, [], true, new String("x")]) {
    assert.throws(() => invert(bad, FILES[0]), TypeError);
    assert.throws(() => invert("", bad), TypeError);
    assert.throws(() => invert(fixture.records[0].after, bad), TypeError);
  }
  for (const file of [...FILES, "unknown.js"]) {
    assert.strictEqual(invert("", file), "");
  }
  const unknownPaths = [
    "unknown.js",
    "static/portal/portal-features.js",
    "STATIC/portal/portal.js",
    "./static/portal/portal.js",
    "static\\portal\\portal.js",
    "static/portal/portal.js ",
    "__proto__",
    "constructor",
  ];
  for (const badPath of unknownPaths) {
    const sample = fixture.records[0].after;
    assert.strictEqual(invert(sample, badPath), sample);
    assert.strictEqual(invert("plain", badPath), "plain");
  }
  const legacyNoSignal = [
    ["static/portal/portal.js", 'const s = "Chưa có nội dung chính thức";\nfunction renderLegal(p) { return "legacy"; }\n'],
    ["static/portal/portal-i18n.js", 'const OTHER = { "legalPrivacy.notice.title": "Chưa có nội dung chính thức" };\n'],
    ["copyfast_pages.py", 'OTHER = { "/legal": "Thông tin về điều khoản sử dụng của TOAN AAS." }\n'],
    [CSS_FILE, ".legacy-notice { color: #111; }\n"],
  ];
  for (const [file, source] of legacyNoSignal) {
    assert.strictEqual(invert(source, file), source);
  }
});

test("4-source x 4-declared-file cross-file identity matrix", () => {
  for (const srcFile of FILES) {
    const srcText = physicalLfByFile.get(srcFile);
    for (const declaredFile of FILES) {
      if (srcFile === declaredFile) {
        assert.equal(invert(srcText, declaredFile), baseLfByFile.get(declaredFile));
      } else {
        assert.strictEqual(invert(srcText, declaredFile), srcText);
      }
    }
  }
});

test("own negatives per file: altered, truncated, duplicate, mixed EOL, lone CR, CRCRLF, residual", () => {
  const mutators = new Map([
    ["static/portal/portal.js", ["Chưa có nội dung chính thức", "Mutated", "noticeBody"]],
    ["static/portal/portal-i18n.js", ["No official content yet", "Mutated", "LEGAL_PRIVACY_MESSAGES.en"]],
    ["copyfast_pages.py", ["Information about privacy when using TOAN AAS.", "Mutated", '"/privacy"']],
    [CSS_FILE, ["1.625", "1.75", "strong"]],
  ]);
  for (const rec of fixture.records) {
    const { after } = opOf(rec);
    const afterCrlf = toCrlf(after);
    const [oldTok, newTok, truncTok] = mutators.get(rec.file);
    const mutated = after.replace(oldTok, newTok);
    assert.notEqual(mutated, after);
    assertFailClosed(mutated, rec.file);
    assertFailClosed(after.slice(0, after.indexOf(truncTok)), rec.file);
    assertFailClosed(after + "\n" + after, rec.file);
    assertFailClosed(after + "\n" + afterCrlf, rec.file);
    assertFailClosed(afterCrlf + "\n" + after, rec.file);
    assertFailClosed(replaceNth(after, "\n", 0, "\r\n"), rec.file);
    assertFailClosed(replaceNth(afterCrlf, "\r\n", 0, "\n"), rec.file);
    assertFailClosed(replaceNth(after, "\n", 2, "\r\n"), rec.file);
    assertFailClosed(replaceNth(afterCrlf, "\r\n", 2, "\n"), rec.file);
    assertFailClosed(replaceNth(after, "\n", 1, "\r"), rec.file);
    assertFailClosed(replaceNth(after, "\n", 1, "\r\r\n"), rec.file);
    assertFailClosed(after + "\n" + mutated, rec.file);
    assertFailClosed(mutated + "\n" + after, rec.file);
  }
});

test("special CSS positive (mutated anchor) and boundary negatives (leading CRLF/CR/CRCRLF)", () => {
  const cssRec = fixture.records[3];
  const cssAppend = opOf(cssRec).after;
  const mutatedAnchor = ".portal-header-actions .portal-command-trigger kbd { color: #fff; }\n";
  assert.equal(invert(mutatedAnchor + cssAppend, CSS_FILE), mutatedAnchor);
  const brokenAnchor = ".unrelated { display: block;\r\n";
  assert.equal(invert(brokenAnchor + cssAppend, CSS_FILE), brokenAnchor);
  assert.equal(invert("/* no anchor */\n" + toCrlf(cssAppend), CSS_FILE), "/* no anchor */\n");

  assertFailClosed(cssRec.before + "\r\n" + cssAppend.slice(1), CSS_FILE);
  assertFailClosed(toCrlf(cssRec.before) + "\r\n" + cssAppend.slice(1), CSS_FILE);
  assertFailClosed(".a {}\r\n" + cssAppend.slice(1), CSS_FILE);
  assertFailClosed(".a {}\r" + cssAppend, CSS_FILE);
  assertFailClosed(cssRec.before + "\r\r\n" + cssAppend.slice(1), CSS_FILE);
  assertFailClosed(cssRec.before + cssAppend + cssAppend, CSS_FILE);
});
