import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadVoiceMusicUiHistoryFixture, voiceMusicUiHistoricalSnapshot, voiceMusicUiHistoricalSource } from "./helpers/voice-music-ui-historical.mjs";
import { voiceStudioDetailClarityHistoricalSource } from "./helpers/voice-studio-detail-clarity-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_SHA = "c9e266f1c83080e1f379a3b20e5458616f868188";
const I18N_FILE = "static/portal/portal-i18n.js";
const FIXTURE_PATH = path.join(ROOT, "tests/fixtures/voice-music-ui-history.json");
const FIXTURE_SHA256 = "f041f9e5e51e5146bd10182d63353064fcaa569f40fd83e2a44b86a19968089d";
const FAIL_RE = /Unreviewed voice\/music UI history/;
const sha = value => createHash("sha256").update(value, "utf8").digest("hex");
const readRaw = file => voiceStudioDetailClarityHistoricalSource(fs.readFileSync(path.join(ROOT, file), "utf8"), file);
const readBaseLF = file => execFileSync("git", ["show", `${BASE_SHA}:${file}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }).replace(/\r\n/g, "\n");
const assertExact = (actual, expected, label = "source") => { assert.equal(sha(actual), sha(expected), `${label} sha256`); assert.ok(actual === expected, `${label} eq`); };

function buildSynth(records, opts = {}) {
  const makeBlock = (owner, mode, eol, customLines, extra = []) => {
    if (mode === "omit") return "";
    const rows = customLines ?? records.filter(r => r.owner === owner).map(r => r[mode] + eol);
    return `  const ${owner} = [${eol}${rows.join("")}${extra.join("")}  ];${eol}`;
  };
  return (opts.prefix ?? "")
    + makeBlock("VOICE_STUDIO_UI_COPY_ROWS", opts.voice ?? "after", opts.voiceEol ?? "\n", opts.voiceLines, opts.extraVoice)
    + makeBlock("MUSIC_PRODUCT_COPY_ROWS", opts.music ?? "after", opts.musicEol ?? "\n", opts.musicLines, opts.extraMusic)
    + (opts.suffix ?? "");
}

test("fixture hash and schema validation rejects bad fixture or hash", () => {
  const records = loadVoiceMusicUiHistoryFixture();
  assert.equal(records.length, 22);
  assert.equal(records.filter(r => r.owner === "VOICE_STUDIO_UI_COPY_ROWS").length, 18);
  assert.equal(records.filter(r => r.owner === "MUSIC_PRODUCT_COPY_ROWS").length, 4);
  assert.throws(() => loadVoiceMusicUiHistoryFixture(FIXTURE_PATH, "0".repeat(64)), FAIL_RE);
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "vmui-hist-"));
  try {
    const rawObj = JSON.parse(fs.readFileSync(FIXTURE_PATH, "utf8"));
    const mutatedFile = path.join(tmpDir, "mutated.json");
    fs.writeFileSync(mutatedFile, JSON.stringify({ ...rawObj, base_sha: "0".repeat(40) }), "utf8");
    assert.throws(() => loadVoiceMusicUiHistoryFixture(mutatedFile, FIXTURE_SHA256), FAIL_RE);
    const badCases = [
      "{bad json",
      JSON.stringify({ ...rawObj, spec_id: "OTHER" }),
      JSON.stringify({ ...rawObj, records: rawObj.records.slice(0, 21) }),
      JSON.stringify({ ...rawObj, records: rawObj.records.map((r, i) => (i === 0 ? { ...r, key: rawObj.records[1].key } : r)) }),
      JSON.stringify({ ...rawObj, records: rawObj.records.map((r, i) => (i === 0 ? { ...r, after: r.before } : r)) }),
      JSON.stringify({ ...rawObj, records: rawObj.records.map((r, i) => (i === 0 ? { ...r, owner: "MUSIC_PRODUCT_COPY_ROWS" } : r)) }),
    ];
    badCases.forEach((payload, i) => {
      const fp = path.join(tmpDir, `bad-${i}.json`);
      fs.writeFileSync(fp, payload, "utf8");
      assert.throws(() => loadVoiceMusicUiHistoryFixture(fp, sha(payload)));
    });
  } finally { fs.rmSync(tmpDir, { recursive: true, force: true }); }
});

test("source inverse peels actual current portal-i18n.js to BASE c9 byte-exact across LF/CRLF and idempotence", () => {
  const rawI18n = readRaw(I18N_FILE);
  const currLF = rawI18n.replace(/\r\n/g, "\n");
  const currCRLF = currLF.replace(/\n/g, "\r\n");
  const baseLF = readBaseLF(I18N_FILE);
  const baseCRLF = baseLF.replace(/\n/g, "\r\n");
  const peeledLF = voiceMusicUiHistoricalSource(currLF, I18N_FILE);
  const peeledCRLF = voiceMusicUiHistoricalSource(currCRLF, I18N_FILE);
  const peeledRaw = voiceMusicUiHistoricalSource(rawI18n, I18N_FILE);
  assertExact(peeledLF, baseLF, "BASE c9 LF");
  assertExact(peeledCRLF, baseCRLF, "BASE c9 CRLF");
  assertExact(peeledRaw.replace(/\r\n/g, "\n"), baseLF, "BASE c9 raw");
  assertExact(voiceMusicUiHistoricalSource(peeledLF, I18N_FILE), baseLF, "idempotent LF");
  assertExact(voiceMusicUiHistoricalSource(peeledCRLF, I18N_FILE), baseCRLF, "idempotent CRLF");
  assertExact(voiceMusicUiHistoricalSource(baseLF, I18N_FILE), baseLF, "already old");
});

test("source inverse respects type guards, foreign files, no-signal, mixed groups, and unknown outside bytes", () => {
  const records = loadVoiceMusicUiHistoryFixture();
  for (const bad of [null, 123, {}]) {
    assert.throws(() => voiceMusicUiHistoricalSource(bad, I18N_FILE), FAIL_RE);
    assert.throws(() => voiceMusicUiHistoricalSource("ok", bad), FAIL_RE);
  }
  const currLF = readRaw(I18N_FILE).replace(/\r\n/g, "\n");
  assert.equal(voiceMusicUiHistoricalSource(currLF, "static/portal/portal.js"), currLF);
  assert.equal(voiceMusicUiHistoricalSource(currLF, "static/portal/portal.css"), currLF);
  const noSignal = "const OTHER = [[\"a\",\"b\",\"c\",\"d\"]];\r\n";
  assert.equal(voiceMusicUiHistoricalSource(noSignal, I18N_FILE), noSignal);
  const extraV = ["    [\"unrelated.v\",\"x\",\"y\",\"z\"],\n"];
  const extraM = ["    [\"unrelated.m\", \"x\", \"y\", \"z\"],\r\n"];
  const prefix = "// crlf-prefix\r\n// unknown-bytes \u00e9\n";
  const suffix = "// tail-lf\n// tail-crlf\r\n// no-eol";
  const synthIn = buildSynth(records, { voice: "after", music: "after", voiceEol: "\n", musicEol: "\r\n", prefix, suffix, extraVoice: extraV, extraMusic: extraM });
  const synthExpected = buildSynth(records, { voice: "before", music: "before", voiceEol: "\n", musicEol: "\r\n", prefix, suffix, extraVoice: extraV, extraMusic: extraM });
  assertExact(voiceMusicUiHistoricalSource(synthIn, I18N_FILE), synthExpected, "mixed EOL & outside bytes");
  assertExact(voiceMusicUiHistoricalSource(buildSynth(records, { voice: "before", music: "after" }), I18N_FILE), buildSynth(records, { voice: "before", music: "before" }), "music-only peel");
  assertExact(voiceMusicUiHistoricalSource(buildSynth(records, { voice: "after", music: "omit" }), I18N_FILE), buildSynth(records, { voice: "before", music: "omit" }), "voice-only peel");
});

test("source inverse asserts changed/duplicate/partial/missing/wrong-owner/detached/wrong-eol for each owner", () => {
  const records = loadVoiceMusicUiHistoryFixture();
  for (const owner of ["VOICE_STUDIO_UI_COPY_ROWS", "MUSIC_PRODUCT_COPY_ROWS"]) {
    const own = records.filter(r => r.owner === owner);
    const other = records.filter(r => r.owner !== owner);
    const keyProp = owner === "VOICE_STUDIO_UI_COPY_ROWS" ? "voiceLines" : "musicLines";
    const extraProp = owner === "VOICE_STUDIO_UI_COPY_ROWS" ? "extraVoice" : "extraMusic";
    const eolProp = owner === "VOICE_STUDIO_UI_COPY_ROWS" ? "voiceEol" : "musicEol";
    const afterLines = own.map(r => r.after + "\n");
    const cases = [
      { [keyProp]: [afterLines[0].replace(own[0].afterValues.en, own[0].afterValues.en + " X"), ...afterLines.slice(1)] },
      { [extraProp]: [own[0].after + "\n"] },
      { [keyProp]: [own[0].before + "\n", ...afterLines.slice(1)] },
      { [keyProp]: afterLines.slice(1) },
      { [extraProp]: [other[0].after + "\n"] },
      { suffix: own[0].after + "\n" },
      { [keyProp]: [own[0].after + "\r\n", ...afterLines.slice(1)] },
      { [eolProp]: "\r\n", [keyProp]: [own[0].after + "\n", ...own.slice(1).map(r => r.after + "\r\n")] },
    ];
    for (const opts of cases) assert.throws(() => voiceMusicUiHistoricalSource(buildSynth(records, opts), I18N_FILE), FAIL_RE);
  }
  const dupBlock = buildSynth(records) + buildSynth(records, { music: "omit" });
  assert.throws(() => voiceMusicUiHistoricalSource(dupBlock, I18N_FILE), FAIL_RE);
});

test("snapshot inverse handles vi/en/zh, foreign order, immutability, partial old, and bad inputs", () => {
  const records = loadVoiceMusicUiHistoryFixture();
  const voiceRecs = records.filter(r => r.owner === "VOICE_STUDIO_UI_COPY_ROWS");
  const musicRecs = records.filter(r => r.owner === "MUSIC_PRODUCT_COPY_ROWS");
  for (const locale of ["vi", "en", "zh"]) {
    const foreignA = Object.freeze(["foreign.start", "S"]);
    const foreignM = Object.freeze(["foreign.mid", "M"]);
    const foreignZ = Object.freeze(["foreign.end", "Z"]);
    const afterEntries = Object.freeze([
      foreignA,
      ...voiceRecs.map(r => Object.freeze([r.key, r.afterValues[locale]])),
      foreignM,
      ...musicRecs.map(r => Object.freeze([r.key, r.afterValues[locale]])),
      foreignZ,
    ]);
    const expected = [foreignA, ...voiceRecs.map(r => [r.key, r.beforeValues[locale]]), foreignM, ...musicRecs.map(r => [r.key, r.beforeValues[locale]]), foreignZ];
    const peeled = voiceMusicUiHistoricalSnapshot(afterEntries, locale);
    assert.deepEqual(peeled, expected);
    assert.equal(peeled[0], foreignA);
    assert.equal(peeled[19], foreignM);
    assert.equal(peeled[24], foreignZ);
    assert.equal(voiceMusicUiHistoricalSnapshot(peeled, locale), peeled);
    const partialOld = Object.freeze([foreignA, ...voiceRecs.slice(0, 5).map(r => [r.key, r.beforeValues[locale]])]);
    assert.equal(voiceMusicUiHistoricalSnapshot(partialOld, locale), partialOld);
    const mixedGroup = [foreignA, ...voiceRecs.slice(0, 3).map(r => [r.key, r.beforeValues[locale]]), ...musicRecs.map(r => [r.key, r.afterValues[locale]])];
    assert.deepEqual(voiceMusicUiHistoricalSnapshot(mixedGroup, locale), [foreignA, ...voiceRecs.slice(0, 3).map(r => [r.key, r.beforeValues[locale]]), ...musicRecs.map(r => [r.key, r.beforeValues[locale]])]);
  }
  assert.throws(() => voiceMusicUiHistoricalSnapshot(null, "vi"), FAIL_RE);
  assert.throws(() => voiceMusicUiHistoricalSnapshot([], "fr"), FAIL_RE);
  for (const grp of [voiceRecs, musicRecs]) {
    const afterEn = grp.map(r => [r.key, r.afterValues.en]);
    assert.throws(() => voiceMusicUiHistoricalSnapshot([[grp[0].key, "bad value"]], "en"), FAIL_RE);
    assert.throws(() => voiceMusicUiHistoricalSnapshot([[grp[0].key, "bad value"], ...afterEn.slice(1)], "en"), FAIL_RE);
    assert.throws(() => voiceMusicUiHistoricalSnapshot([[grp[0].key, grp[0].beforeValues.en], ...afterEn.slice(1)], "en"), FAIL_RE);
    assert.throws(() => voiceMusicUiHistoricalSnapshot(afterEn.slice(1), "en"), FAIL_RE);
    assert.throws(() => voiceMusicUiHistoricalSnapshot([...afterEn, afterEn[0]], "en"), FAIL_RE);
    assert.throws(() => voiceMusicUiHistoricalSnapshot([[grp[0].key]], "en"), FAIL_RE);
  }
});
