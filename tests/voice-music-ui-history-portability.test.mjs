import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

import {
  loadVoiceMusicUiHistoryFixture,
  voiceMusicUiHistoricalSource,
} from "./helpers/voice-music-ui-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const I18N_FILE = "static/portal/portal-i18n.js";
const FIXTURE_PATH = path.join(ROOT, "tests", "fixtures", "voice-music-ui-history.json");
const FIXTURE_SHA256 = "f041f9e5e51e5146bd10182d63353064fcaa569f40fd83e2a44b86a19968089d";

function buildOldOwnerSource(records, eol = "\n") {
  const voiceRows = records.filter(r => r.owner === "VOICE_STUDIO_UI_COPY_ROWS").map(r => r.before);
  const musicRows = records.filter(r => r.owner === "MUSIC_PRODUCT_COPY_ROWS").map(r => r.before);
  return [
    "const VOICE_STUDIO_UI_COPY_ROWS = [",
    ...voiceRows,
    "];",
    "const MUSIC_PRODUCT_COPY_ROWS = [",
    ...musicRows,
    "];",
    "",
  ].join(eol);
}

test("fixture loader accepts canonical LF and CRLF copies and rejects tampered value", () => {
  const raw = fs.readFileSync(FIXTURE_PATH);
  const lfBytes = raw.includes(13) ? Buffer.from(raw.toString("latin1").replace(/\r\n/g, "\n"), "latin1") : raw;
  assert.equal(createHash("sha256").update(lfBytes).digest("hex"), FIXTURE_SHA256);
  const crlfBytes = Buffer.from(lfBytes.toString("latin1").replace(/\n/g, "\r\n"), "latin1");
  assert.notEqual(createHash("sha256").update(crlfBytes).digest("hex"), FIXTURE_SHA256);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vmui-port-"));
  try {
    const lfPath = path.join(tmpDir, "lf.json");
    const crlfPath = path.join(tmpDir, "crlf.json");
    fs.writeFileSync(lfPath, lfBytes);
    fs.writeFileSync(crlfPath, crlfBytes);
    const lfRecords = loadVoiceMusicUiHistoryFixture(lfPath);
    const crlfRecords = loadVoiceMusicUiHistoryFixture(crlfPath);
    assert.equal(lfRecords.length, 22);
    assert.equal(crlfRecords.length, 22);
    assert.deepEqual(crlfRecords, lfRecords);
    const data = JSON.parse(lfBytes.toString("utf8"));
    const row = JSON.parse(lfRecords[0].afterCore);
    row[2] = `${row[2]}-tampered`;
    data.records[0].after = `    ${JSON.stringify(row)},`;
    const tamperedLf = `${JSON.stringify(data, null, 2)}\n`;
    const badLfPath = path.join(tmpDir, "bad-lf.json");
    const badCrlfPath = path.join(tmpDir, "bad-crlf.json");
    fs.writeFileSync(badLfPath, tamperedLf, "utf8");
    fs.writeFileSync(badCrlfPath, tamperedLf.replace(/\n/g, "\r\n"), "utf8");
    assert.throws(() => loadVoiceMusicUiHistoryFixture(badLfPath), /fixture sha256 mismatch/);
    assert.throws(() => loadVoiceMusicUiHistoryFixture(badCrlfPath), /fixture sha256 mismatch/);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test("no-signal returns exact identity on duplicated empty, unclosed, and old owner blocks", () => {
  const dupEmpty = "const VOICE_STUDIO_UI_COPY_ROWS = [\n];\nconst VOICE_STUDIO_UI_COPY_ROWS = [\n];\n";
  const unclosed = 'const VOICE_STUDIO_UI_COPY_ROWS = [\n  ["legacyKey", "vi", "en", "zh"],\n';
  assert.equal(voiceMusicUiHistoricalSource(dupEmpty, I18N_FILE), dupEmpty);
  assert.equal(voiceMusicUiHistoricalSource(unclosed, I18N_FILE), unclosed);
  const records = loadVoiceMusicUiHistoryFixture();
  const oldCrlf = buildOldOwnerSource(records, "\r\n");
  const voiceBefore = records.filter(r => r.owner === "VOICE_STUDIO_UI_COPY_ROWS").map(r => r.before);
  const dupOld = ["const VOICE_STUDIO_UI_COPY_ROWS = [", ...voiceBefore, "];", "const VOICE_STUDIO_UI_COPY_ROWS = [", ...voiceBefore, "];", ""].join("\n");
  const unclosedOld = ["const VOICE_STUDIO_UI_COPY_ROWS = [", ...voiceBefore, ""].join("\n");
  assert.equal(voiceMusicUiHistoricalSource(oldCrlf, I18N_FILE), oldCrlf);
  assert.equal(voiceMusicUiHistoricalSource(dupOld, I18N_FILE), dupOld);
  assert.equal(voiceMusicUiHistoricalSource(unclosedOld, I18N_FILE), unclosedOld);
});

test("fail-closed throws when one new fixture row is in duplicate, unclosed, or detached position", () => {
  const records = loadVoiceMusicUiHistoryFixture();
  const sample = records.find(r => r.owner === "VOICE_STUDIO_UI_COPY_ROWS");
  const dupWithNew = `const VOICE_STUDIO_UI_COPY_ROWS = [\n];\nconst VOICE_STUDIO_UI_COPY_ROWS = [\n${sample.after}\n];\n`;
  const unclosedWithNew = `const VOICE_STUDIO_UI_COPY_ROWS = [\n${sample.after}\n`;
  const detachedWithNew = `const UNRELATED_COPY_ROWS = [\n${sample.after}\n];\n`;
  assert.throws(() => voiceMusicUiHistoricalSource(dupWithNew, I18N_FILE), /duplicate owner block/);
  assert.throws(() => voiceMusicUiHistoricalSource(unclosedWithNew, I18N_FILE), /unclosed owner block/);
  assert.throws(() => voiceMusicUiHistoricalSource(detachedWithNew, I18N_FILE), /detached/);
});

test("renamed escaped new-value witnesses fail inside and outside each owner", () => {
  const records = loadVoiceMusicUiHistoryFixture();
  for (const owner of ["VOICE_STUDIO_UI_COPY_ROWS", "MUSIC_PRODUCT_COPY_ROWS"]) {
    const rec = records.find(row => row.owner === owner);
    const row = JSON.stringify(["changed.key", ...["vi", "en", "zh"].map(loc => rec.afterValues[loc])])
      .replace(/[A-Za-z\u0080-\uffff]/g, ch => "\\u" + ch.charCodeAt(0).toString(16).padStart(4, "0"));
    for (const container of [owner, "UNRELATED_COPY_ROWS"]) {
      assert.throws(() => voiceMusicUiHistoricalSource(`const ${container} = [\n${row}\n];\n`, I18N_FILE), /Unreviewed voice\/music UI history/);
    }
  }
});
