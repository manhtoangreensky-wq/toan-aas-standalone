import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test, { mock } from "node:test";
import { fileURLToPath } from "node:url";
import {
  VOICE_SPEED_PRESET_DISPLAY_BASE_SHA, VOICE_SPEED_PRESET_DISPLAY_CANONICAL_ORDER,
  VOICE_SPEED_PRESET_DISPLAY_FAILURE_PREFIX, VOICE_SPEED_PRESET_DISPLAY_FILE_PINS,
  VOICE_SPEED_PRESET_DISPLAY_FIXTURE_SHA256, VOICE_SPEED_PRESET_DISPLAY_NORMALIZATION,
  VOICE_SPEED_PRESET_DISPLAY_OWNED_SIGNALS, VOICE_SPEED_PRESET_DISPLAY_RECORD_COUNT,
  VOICE_SPEED_PRESET_DISPLAY_SCHEMA, VOICE_SPEED_PRESET_DISPLAY_TREE_SHA,
  applyVoiceSpeedPresetDisplayHistorical, parsePinnedVoiceSpeedPresetDisplayFixture,
  verifyVoiceSpeedPresetPhysicalSource,
} from "./helpers/voice-speed-preset-display-historical.mjs";
import {
  VOICE_SCRIPT_HISTORY_BASE_SHA, VOICE_SCRIPT_HISTORY_FILE_PINS,
  VOICE_SCRIPT_HISTORY_FIXTURE_SHA256, VOICE_SCRIPT_HISTORY_RECORD_COUNT,
  VOICE_SCRIPT_HISTORY_SCHEMA, applyVoiceScriptHistoryHistorical,
} from "./helpers/voice-script-history-historical.mjs";
import { verifyCandidateSources } from "./helpers/voice-script-history-source.mjs";
import { applyStep6ClosureHistorical } from "./helpers/step6-closure-historical.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE_PATH = path.join(REPO_ROOT, "tests", "fixtures", "voice-speed-preset-display-source.json");
const NEW_HELPER_PATH = path.join(REPO_ROOT, "tests", "helpers", "voice-speed-preset-display-historical.mjs");
const NEW_TEST_PATH = fileURLToPath(import.meta.url);
const C04_HELPER_PATH = path.join(REPO_ROOT, "tests", "helpers", "voice-script-history-historical.mjs");
const C04_TEST_PATH = path.join(REPO_ROOT, "tests", "voice-script-history-historical.test.mjs");
const FAIL_RE = new RegExp(`^${VOICE_SPEED_PRESET_DISPLAY_FAILURE_PREFIX}`);
const isFailError = (err) => err instanceof Error && err.constructor === Error && typeof err.message === "string" && FAIL_RE.test(err.message);
const isFailTypeError = (err) => err instanceof TypeError && typeof err.message === "string" && FAIL_RE.test(err.message);
const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");
const toCrlf = (text) => text.replace(/\n/g, "\r\n");
const toLf = (text) => text.replace(/\r\n/g, "\n");
const readRawFixture = () => fs.readFileSync(FIXTURE_PATH);
const loadParsed = () => parsePinnedVoiceSpeedPresetDisplayFixture(readRawFixture().toString("utf8"));
const readGitFile = (rev, relPath) => execFileSync("git", ["show", `${rev}:${relPath}`], { cwd: REPO_ROOT, maxBuffer: 64 * 1024 * 1024 });
const ALL_SLOTS = Object.entries(VOICE_SPEED_PRESET_DISPLAY_CANONICAL_ORDER).flatMap(([file, order]) => order.map((recIdx, pos) => ({ file, pos, recIdx })));
const assertFrozenDeep = (value) => { if (value !== null && typeof value === "object") { assert.equal(Object.isFrozen(value), true); for (const key of Object.keys(value)) assertFrozenDeep(value[key]); } };
const mutateOneByte = (text, fromIndex = 0) => {
  for (let i = fromIndex; i < text.length; i += 1) {
    if (text.charCodeAt(i) < 128 && text[i] !== "\r" && text[i] !== "\n") return text.slice(0, i) + (text[i] === "x" ? "y" : "x") + text.slice(i + 1);
  }
  throw new Error("no ASCII byte found to mutate");
};
function buildBundle(records, opts = {}) {
  const { useCrlf = false, sep = "\n/* sep $& $1 $$ $' $` ` */\n", prefix = "/* head */\r\n$& $1\n", suffix = "\n$$ $' $` `tail`\r\n", omitPos = -1, dupPos = -1, mutatePos = -1, mutateFn = null, eolOverrides = null, useOld = false } = opts;
  const chunks = [];
  for (let i = 0; i < records.length; i += 1) {
    if (i === omitPos) continue;
    let text = useOld ? records[i].old : records[i].new;
    if (eolOverrides && eolOverrides.has(i) ? eolOverrides.get(i) : useCrlf) text = toCrlf(text);
    if (i === mutatePos && mutateFn) text = mutateFn(text);
    chunks.push(text);
    if (i === dupPos) chunks.push(text);
  }
  return prefix + chunks.join(sep) + suffix;
}

test("H01: frozen fixture SHA, schema, metadata pins, 4-record shape, and deep immutability", () => {
  const rawBytes = readRawFixture();
  assert.equal(rawBytes.includes(0x0d), false);
  assert.equal(sha256(rawBytes), VOICE_SPEED_PRESET_DISPLAY_FIXTURE_SHA256);
  const parsed = parsePinnedVoiceSpeedPresetDisplayFixture(rawBytes.toString("utf8"));
  assert.deepEqual([parsed.schema, parsed.base_sha, parsed.base_tree, parsed.normalization, parsed.files.length, parsed.replacements.length],
    [VOICE_SPEED_PRESET_DISPLAY_SCHEMA, VOICE_SPEED_PRESET_DISPLAY_BASE_SHA, VOICE_SPEED_PRESET_DISPLAY_TREE_SHA, VOICE_SPEED_PRESET_DISPLAY_NORMALIZATION, 2, VOICE_SPEED_PRESET_DISPLAY_RECORD_COUNT]);
  for (let i = 0; i < VOICE_SPEED_PRESET_DISPLAY_FILE_PINS.length; i += 1) assert.deepEqual(parsed.files[i], VOICE_SPEED_PRESET_DISPLAY_FILE_PINS[i]);
  for (const [file, order] of Object.entries(VOICE_SPEED_PRESET_DISPLAY_CANONICAL_ORDER)) assert.deepEqual(parsed.byFile[file], order.map((idx) => parsed.replacements[idx]));
  assert.deepEqual(ALL_SLOTS.map((s) => s.recIdx).sort((a, b) => a - b), [0, 1, 2, 3]);
  parsed.replacements.forEach((rec, idx) => {
    assert.deepEqual([rec.count, rec.new.includes("\r") || rec.old.includes("\r"), rec.new.includes("\n"), rec.new.endsWith("\n"), rec.old.endsWith("\n")], [1, false, true, idx === 0, idx === 0]);
  });
  for (const oldToken of ["presetAriaLabelKey", "field.speed.presetLabel", "data-portal-field-preset"]) assert.equal(VOICE_SPEED_PRESET_DISPLAY_OWNED_SIGNALS.includes(oldToken), false);
  for (const obj of [parsed, VOICE_SPEED_PRESET_DISPLAY_FILE_PINS, VOICE_SPEED_PRESET_DISPLAY_CANONICAL_ORDER, VOICE_SPEED_PRESET_DISPLAY_OWNED_SIGNALS]) assertFrozenDeep(obj);
  assert.throws(() => { parsed.replacements[0].new = "tamper"; }, TypeError);
  assert.throws(() => { VOICE_SPEED_PRESET_DISPLAY_OWNED_SIGNALS.push("x"); }, TypeError);
});

test("H02: physical candidate SHA verified BEFORE inverse and equals real Git BASE95 LF", () => {
  for (const pin of VOICE_SPEED_PRESET_DISPLAY_FILE_PINS) {
    const physical = applyStep6ClosureHistorical(fs.readFileSync(path.join(REPO_ROOT, pin.file), "utf8"), pin.file);
    const verified = verifyVoiceSpeedPresetPhysicalSource(physical, pin.file);
    assert.equal(verified, physical);
    assert.equal(sha256(toLf(verified)), pin.candidate_sha256_lf);
    const gitBaseBytes = readGitFile(VOICE_SPEED_PRESET_DISPLAY_BASE_SHA, pin.file);
    assert.equal(sha256(gitBaseBytes), pin.base_sha256_lf);
    const gitBase = gitBaseBytes.toString("utf8");
    const inverted = applyVoiceSpeedPresetDisplayHistorical(verified, pin.file);
    assert.equal(sha256(toLf(inverted)), pin.base_sha256_lf);
    assert.equal(toLf(inverted), gitBase);
    if (!physical.includes("\r")) assert.equal(inverted, gitBase);
  }
});

test("H03: physical verifier rejects Git95 BASE, empty, partial, and one-byte mutations", () => {
  const parsed = loadParsed();
  for (const pin of VOICE_SPEED_PRESET_DISPLAY_FILE_PINS) {
    const physical = applyStep6ClosureHistorical(fs.readFileSync(path.join(REPO_ROOT, pin.file), "utf8"), pin.file);
    const gitBase = readGitFile(VOICE_SPEED_PRESET_DISPLAY_BASE_SHA, pin.file).toString("utf8");
    for (const bad of [gitBase, toCrlf(gitBase), mutateOneByte(physical, 0), mutateOneByte(physical, Math.floor(physical.length / 2)), "", buildBundle(parsed.byFile[pin.file])]) {
      assert.throws(() => verifyVoiceSpeedPresetPhysicalSource(bad, pin.file), isFailError);
    }
  }
});

test("H04: strict primitive string checks on both parameters of both exports", () => {
  for (const fn of [applyVoiceSpeedPresetDisplayHistorical, verifyVoiceSpeedPresetPhysicalSource]) {
    for (const bad of [null, undefined, 123, {}, [], new String("x"), Buffer.from("x")]) {
      assert.throws(() => fn(bad, "static/portal/portal.js"), isFailTypeError);
      assert.throws(() => fn(bad, "static/portal/foreign.js"), isFailTypeError);
      assert.throws(() => fn("", bad), isFailTypeError);
      assert.throws(() => fn("x", bad), isFailTypeError);
    }
  }
});

test("H05: foreign/wrong-path/empty NOP before fixture read; unrelated/OLD/synthetic C04 identity", () => {
  const parsed = loadParsed();
  const foreignPaths = ["static/portal/integration.js", "static/portal/portal-auth.js", "./static/portal/portal.js", "static/portal/../portal/portal.js", "static/portal/Portal.js", "static\\portal\\portal.js", " static/portal/portal.js", "static/portal/portal.js ", "__proto__", "constructor", "toString", "hasOwnProperty"];
  const sample = `${buildBundle(parsed.byFile["static/portal/portal.js"])}\r\npresetCustomLabelKey\n`;
  const origRead = fs.readFileSync.bind(fs);
  let fixtureReads = 0;
  const m = mock.method(fs, "readFileSync", (target, ...rest) => {
    if (String(target).replace(/\\/g, "/").endsWith("tests/fixtures/voice-speed-preset-display-source.json")) { fixtureReads += 1; throw new Error("forbidden"); }
    return origRead(target, ...rest);
  });
  try {
    for (const fp of foreignPaths) {
      assert.equal(applyVoiceSpeedPresetDisplayHistorical(sample, fp), sample);
      assert.equal(verifyVoiceSpeedPresetPhysicalSource(sample, fp), sample);
    }
    for (const pin of VOICE_SPEED_PRESET_DISPLAY_FILE_PINS) assert.equal(applyVoiceSpeedPresetDisplayHistorical("", pin.file), "");
    assert.equal(fixtureReads, 0);
  } finally { m.mock.restore(); }
  const unrelated = "const s = 'presetAriaLabelKey field.speed.presetLabel voiceUi.field.speed.presetLabel data-portal-field-preset syncPortalFieldControl';\r\n";
  for (const pin of VOICE_SPEED_PRESET_DISPLAY_FILE_PINS) {
    assert.equal(applyVoiceSpeedPresetDisplayHistorical(unrelated, pin.file), unrelated);
    const ownOld = buildBundle(parsed.byFile[pin.file], { useOld: true });
    assert.equal(applyVoiceSpeedPresetDisplayHistorical(ownOld, pin.file), ownOld);
    for (const other of VOICE_SPEED_PRESET_DISPLAY_FILE_PINS) {
      if (other.file !== pin.file) {
        const otherOld = buildBundle(parsed.byFile[other.file], { useOld: true });
        assert.equal(applyVoiceSpeedPresetDisplayHistorical(otherOld, pin.file), otherOld);
      }
    }
  }
});

test("H06: foreign prefix/suffix, outer mixed EOL, and dollar literals preserved outside 4 postimages", () => {
  const parsed = loadParsed();
  for (const pin of VOICE_SPEED_PRESET_DISPLAY_FILE_PINS) {
    for (const useCrlf of [false, true]) {
      assert.equal(applyVoiceSpeedPresetDisplayHistorical(buildBundle(parsed.byFile[pin.file], { useCrlf }), pin.file), buildBundle(parsed.byFile[pin.file], { useCrlf, useOld: true }));
    }
  }
});

test("H07: LF/CRLF inversion and idempotence on synthetic and physical sources for both files", () => {
  const parsed = loadParsed();
  for (const pin of VOICE_SPEED_PRESET_DISPLAY_FILE_PINS) {
    for (const useCrlf of [false, true]) {
      const expected = buildBundle(parsed.byFile[pin.file], { useCrlf, useOld: true });
      const actual = applyVoiceSpeedPresetDisplayHistorical(buildBundle(parsed.byFile[pin.file], { useCrlf }), pin.file);
      assert.equal(actual, expected);
      assert.equal(applyVoiceSpeedPresetDisplayHistorical(actual, pin.file), expected);
    }
    const physical = applyStep6ClosureHistorical(fs.readFileSync(path.join(REPO_ROOT, pin.file), "utf8"), pin.file);
    const gitBase = readGitFile(VOICE_SPEED_PRESET_DISPLAY_BASE_SHA, pin.file).toString("utf8");
    const inv = applyVoiceSpeedPresetDisplayHistorical(physical, pin.file);
    assert.equal(applyVoiceSpeedPresetDisplayHistorical(inv, pin.file), inv);
    const crlfInv = applyVoiceSpeedPresetDisplayHistorical(toCrlf(toLf(physical)), pin.file);
    assert.equal(crlfInv, toCrlf(gitBase));
    assert.equal(applyVoiceSpeedPresetDisplayHistorical(crlfInv, pin.file), crlfInv);
  }
});

test("H08: rejects missing or partial postimage for each of the 4 records including single missing i18n row", () => {
  const parsed = loadParsed();
  const portal = parsed.byFile["static/portal/portal.js"];
  for (let pos = 0; pos < portal.length; pos += 1) assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(buildBundle(portal, { omitPos: pos }), "static/portal/portal.js"), isFailError);
  const rows = parsed.byFile["static/portal/portal-i18n.js"][0].new.split("\n");
  for (let dropIdx = 0; dropIdx < rows.length; dropIdx += 1) assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(rows.filter((_, idx) => idx !== dropIdx).join("\n"), "static/portal/portal-i18n.js"), isFailError);
});

test("H09: rejects duplicate postimage inside bundle and extra copy outside complete bundle for all 4 records", () => {
  const parsed = loadParsed();
  for (const { file, pos } of ALL_SLOTS) {
    const records = parsed.byFile[file], complete = buildBundle(records);
    assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(buildBundle(records, { dupPos: pos }), file), isFailError);
    assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(`${complete}\n${records[pos].new}`, file), isFailError);
    assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(`${records[pos].new}\n${complete}`, file), isFailError);
  }
});

test("H10: rejects changed and truncated postimage for all 4 records", () => {
  const parsed = loadParsed();
  for (const { file, pos } of ALL_SLOTS) {
    for (const mutateFn of [(t) => `${t.slice(0, -1)}?`, (t) => (t.endsWith("\n") ? `${t.slice(0, -2)}?\n` : `${t.slice(0, -1)}?`), (t) => t.slice(0, -3), (t) => t.slice(3)]) {
      assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(buildBundle(parsed.byFile[file], { mutatePos: pos, mutateFn }), file), isFailError);
    }
  }
});

test("H11: rejects mixed LF/CRLF, lone CR, and doubled CR within owned multiline blocks", () => {
  const parsed = loadParsed();
  for (const { file, pos } of ALL_SLOTS) {
    const fns = ["\r\n", "\r", "\r\r\n"].map((bad) => (t) => t.replace("\n", bad)).concat([(t) => t.replaceAll("\n", "\r"), (t) => t.replaceAll("\n", "\r\r\n"), (t) => `\r${t}`, (t) => `${t}\rX`]);
    for (const mutateFn of fns) assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(buildBundle(parsed.byFile[file], { mutatePos: pos, mutateFn }), file), isFailError);
  }
});

test("H12: rejects mixed EOL across portal records while preserving valid outer mixed EOL", () => {
  const portal = loadParsed().byFile["static/portal/portal.js"];
  for (const pos of [0, 1, 2]) assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(buildBundle(portal, { eolOverrides: new Map([[pos, true]]) }), "static/portal/portal.js"), isFailError);
  const outerMixed = buildBundle(portal, { prefix: "/* a */\r\n/* b */\n", sep: "\n/* s */\r\n", suffix: "\n/* end */\r\n" });
  assert.equal(applyVoiceSpeedPresetDisplayHistorical(outerMixed, "static/portal/portal.js"), buildBundle(portal, { useOld: true, prefix: "/* a */\r\n/* b */\n", sep: "\n/* s */\r\n", suffix: "\n/* end */\r\n" }));
});

test("H13: rejects all non-canonical reorderings of portal postimages", () => {
  const portal = loadParsed().byFile["static/portal/portal.js"];
  for (const order of [[0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) {
    assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(buildBundle(order.map((i) => portal[i])), "static/portal/portal.js"), isFailError);
  }
});

test("H14: rejects detached and cross-file owned markers before and after inversion", () => {
  const parsed = loadParsed();
  for (const pin of VOICE_SPEED_PRESET_DISPLAY_FILE_PINS) {
    const bundle = buildBundle(parsed.byFile[pin.file]);
    for (const sig of VOICE_SPEED_PRESET_DISPLAY_OWNED_SIGNALS) {
      assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(`const a = 1;\n// ${sig}\n`, pin.file), isFailError);
      assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(`${bundle}\n// ${sig}\n`, pin.file), isFailError);
    }
  }
  assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(buildBundle(parsed.byFile["static/portal/portal.js"]), "static/portal/portal-i18n.js"), isFailError);
  assert.throws(() => applyVoiceSpeedPresetDisplayHistorical(buildBundle(parsed.byFile["static/portal/portal-i18n.js"]), "static/portal/portal.js"), isFailError);
});

test("H15: rejects fixture tamper/missing/CRLF/BOM/extra-byte without cache bypass", () => {
  const rawBytes = readRawFixture(), rawText = rawBytes.toString("utf8");
  for (const bad of [null, undefined, 42, {}, new String(rawText), rawBytes]) assert.throws(() => parsePinnedVoiceSpeedPresetDisplayFixture(bad), isFailTypeError);
  for (const bad of [toCrlf(rawText), `${rawText}\n`, `${rawText} `, `\uFEFF${rawText}`, `${rawText.slice(0, -2)}x}`, "{}"]) {
    assert.throws(() => parsePinnedVoiceSpeedPresetDisplayFixture(bad), isFailError);
    assert.throws(() => parsePinnedVoiceSpeedPresetDisplayFixture(bad, sha256(Buffer.from(bad, "utf8"))), isFailError);
  }
  assert.equal(applyVoiceSpeedPresetDisplayHistorical("unrelated", "static/portal/portal.js"), "unrelated");
  const origRead = fs.readFileSync.bind(fs);
  const bodies = [() => { throw new Error("ENOENT"); }, () => Buffer.from(toCrlf(rawText), "utf8"), () => Buffer.from(`\uFEFF${rawText}`, "utf8"), () => Buffer.concat([rawBytes, Buffer.from("\n")]), () => Buffer.from(`${rawText.slice(0, -2)}x}`, "utf8")];
  for (const produce of bodies) {
    const m = mock.method(fs, "readFileSync", (target, ...rest) => (String(target).replace(/\\/g, "/").endsWith("tests/fixtures/voice-speed-preset-display-source.json") ? produce() : origRead(target, ...rest)));
    try {
      assert.throws(() => applyVoiceSpeedPresetDisplayHistorical("unrelated", "static/portal/portal.js"), isFailError);
      assert.throws(() => verifyVoiceSpeedPresetPhysicalSource("x", "static/portal/portal.js"), isFailError);
    } finally { m.mock.restore(); }
  }
  assert.equal(sha256(readRawFixture()), VOICE_SPEED_PRESET_DISPLAY_FIXTURE_SHA256);
});

test("H16: dependency/import/linecap/no-cycle, C04 seam metadata, and runtime generic C04 verifier", () => {
  const dynRe = new RegExp("\\b(requ" + "ire|imp" + "ort)\\s*\\("), evalRe = new RegExp("\\b(ev" + "al|Func" + "tion)\\s*\\(");
  const skipRe = new RegExp("\\b(?:test|it|describe)\\.(?:sk" + "ip|on" + "ly|to" + "do)\\b|\\{\\s*(?:sk" + "ip|on" + "ly|to" + "do)\\s*:");
  const policy = [
    [NEW_HELPER_PATH, new Set()],
    [NEW_TEST_PATH, new Set(["./helpers/voice-speed-preset-display-historical.mjs", "./helpers/voice-script-history-historical.mjs", "./helpers/voice-script-history-source.mjs", "./helpers/step6-closure-historical.mjs"])],
    [C04_HELPER_PATH, new Set(["./voice-speed-preset-display-historical.mjs", "./step6-closure-historical.mjs"])],
    [C04_TEST_PATH, new Set(["./helpers/voice-script-history-historical.mjs", "./helpers/voice-speed-preset-display-historical.mjs", "./helpers/step6-closure-historical.mjs"])],
  ];
  for (const [filePath, allowed] of policy) {
    const src = fs.readFileSync(filePath, "utf8");
    assert.equal(toLf(src).split("\n").length <= 300, true);
    assert.equal(dynRe.test(src) || evalRe.test(src) || skipRe.test(src), false);
    for (const match of src.matchAll(/^\s*(?:import|export)\s+(?:[^;]*?\bfrom\s+)?["']([^"']+)["']/gm)) {
      assert.equal(match[1].startsWith("node:") || allowed.has(match[1]), true, `disallowed import ${match[1]}`);
    }
  }
  const newTestSrc = fs.readFileSync(NEW_TEST_PATH, "utf8");
  assert.equal(newTestSrc.endsWith("\n") && fs.readFileSync(NEW_HELPER_PATH, "utf8").endsWith("\n"), true);
  assert.deepEqual(Array.from(newTestSrc.matchAll(/^test\("([^"]+)"/gm), (m) => m[1].slice(0, 4)), Array.from({ length: 16 }, (_, i) => `H${String(i + 1).padStart(2, "0")}:`));
  assert.deepEqual([VOICE_SCRIPT_HISTORY_SCHEMA, VOICE_SCRIPT_HISTORY_RECORD_COUNT, VOICE_SCRIPT_HISTORY_FILE_PINS.length], ["voice-script-history-panel-source.v1", 27, 3]);
  assert.equal(VOICE_SCRIPT_HISTORY_BASE_SHA, "c0b3f324f4c2262817f1bed6f2fd8f009ee41a99");
  assert.equal(VOICE_SCRIPT_HISTORY_FIXTURE_SHA256, "f5078cd146765b4c432e65ec9400a0aa59cf6de4ab997cd9127f9d5c96f1d93b");
  const rawByFile = Object.fromEntries(VOICE_SCRIPT_HISTORY_FILE_PINS.map((pin) => [pin.file, fs.readFileSync(path.join(REPO_ROOT, pin.file), "utf8")]));
  assert.throws(() => verifyCandidateSources(rawByFile), /Rejected non-candidate source/);
  const c04ByFile = Object.fromEntries(Object.entries(rawByFile).map(([file, raw]) => [file, applyVoiceSpeedPresetDisplayHistorical(verifyVoiceSpeedPresetPhysicalSource(applyStep6ClosureHistorical(raw, file), file), file)]));
  assert.equal(verifyCandidateSources(c04ByFile).hashes["static/portal/portal.js"], VOICE_SCRIPT_HISTORY_FILE_PINS[0].candidate_sha256_lf);
  assert.throws(() => verifyCandidateSources({ "static/portal/portal.js": c04ByFile["static/portal/portal.js"] }), /Expected exact 3 candidate files/);
  assert.throws(() => verifyCandidateSources({ ...c04ByFile, "static/portal/portal.js": mutateOneByte(c04ByFile["static/portal/portal.js"], 0) }), /Rejected non-candidate source/);
  assert.throws(() => verifyCandidateSources({ ...c04ByFile, "static/portal/portal.js": readGitFile(VOICE_SCRIPT_HISTORY_BASE_SHA, "static/portal/portal.js").toString("utf8") }), /Rejected baseline source/);
  assert.throws(() => applyVoiceScriptHistoryHistorical(null, "static/portal/portal.js"), isFailTypeError);
  for (const pin of VOICE_SCRIPT_HISTORY_FILE_PINS) {
    assert.equal(toLf(applyVoiceScriptHistoryHistorical(rawByFile[pin.file], pin.file)), readGitFile(VOICE_SCRIPT_HISTORY_BASE_SHA, pin.file).toString("utf8"));
  }
});
