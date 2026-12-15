import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test, { mock } from "node:test";
import { fileURLToPath } from "node:url";
import {
  VOICE_SCRIPT_HISTORY_BASE_SHA,
  VOICE_SCRIPT_HISTORY_CANONICAL_ORDER,
  VOICE_SCRIPT_HISTORY_FAILURE_PREFIX,
  VOICE_SCRIPT_HISTORY_FILE_PINS,
  VOICE_SCRIPT_HISTORY_FIXTURE_SHA256,
  VOICE_SCRIPT_HISTORY_NORMALIZATION,
  VOICE_SCRIPT_HISTORY_OWNED_SIGNALS,
  VOICE_SCRIPT_HISTORY_PUBLIC_PROOF_SHA,
  VOICE_SCRIPT_HISTORY_RECORD_COUNT,
  VOICE_SCRIPT_HISTORY_SCHEMA,
  VOICE_SCRIPT_HISTORY_TREE_SHA,
  applyVoiceScriptHistoryHistorical,
  parsePinnedVoiceScriptHistoryFixture,
} from "./helpers/voice-script-history-historical.mjs";
import { applyVoiceSpeedPresetDisplayHistorical, verifyVoiceSpeedPresetPhysicalSource } from "./helpers/voice-speed-preset-display-historical.mjs"; import { applyStep6ClosureHistorical } from "./helpers/step6-closure-historical.mjs";
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE_PATH = path.join(REPO_ROOT, "tests", "fixtures", "voice-script-history-panel-source.json");
const HELPER_PATH = path.join(REPO_ROOT, "tests", "helpers", "voice-script-history-historical.mjs");
const TEST_PATH = fileURLToPath(import.meta.url);
const FAIL_RE = new RegExp(`^${VOICE_SCRIPT_HISTORY_FAILURE_PREFIX}`);
const isFailError = (err) => err instanceof Error && err.constructor === Error && typeof err.message === "string" && FAIL_RE.test(err.message);
const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");
const toCrlf = (text) => text.replace(/\n/g, "\r\n");
const toLf = (text) => text.replace(/\r\n/g, "\n");
const readRawFixture = () => fs.readFileSync(FIXTURE_PATH);
const loadParsed = () => parsePinnedVoiceScriptHistoryFixture(readRawFixture().toString("utf8"));
const ALL_SLOTS = Object.entries(VOICE_SCRIPT_HISTORY_CANONICAL_ORDER).flatMap(([file, order]) =>
  order.map((recIdx, pos) => ({ file, pos, recIdx }))
);

function assertFrozenDeep(value) {
  if (value === null || typeof value !== "object") return;
  assert.equal(Object.isFrozen(value), true);
  for (const key of Object.keys(value)) assertFrozenDeep(value[key]);
}

function buildBundle(records, opts = {}) {
  const {
    useCrlf = false,
    sep = "\n/* sep $& $1 $$ $' $` ` */\n",
    prefix = "/* head */\r\n$& $1\n",
    suffix = "\n$$ $' $` `tail`\r\n",
    omitPos = -1, dupPos = -1, mutatePos = -1, mutateFn = null, eolOverrides = null, useOld = false,
  } = opts;
  const chunks = [];
  for (let i = 0; i < records.length; i += 1) {
    if (i === omitPos) continue;
    let text = useOld ? records[i].old : records[i].new;
    const crlf = eolOverrides && eolOverrides.has(i) ? eolOverrides.get(i) : useCrlf;
    if (crlf) text = toCrlf(text);
    if (i === mutatePos && mutateFn) text = mutateFn(text);
    chunks.push(text);
    if (i === dupPos) chunks.push(text);
  }
  return prefix + chunks.join(sep) + suffix;
}

test("AC1: frozen fixture SHA, schema, metadata pins, 27-record shape, and deep immutability", () => {
  const rawBytes = readRawFixture();
  assert.equal(rawBytes.includes(0x0d), false);
  assert.equal(sha256(rawBytes), VOICE_SCRIPT_HISTORY_FIXTURE_SHA256);
  const parsed = parsePinnedVoiceScriptHistoryFixture(rawBytes.toString("utf8"));
  assert.equal(parsed.schema, VOICE_SCRIPT_HISTORY_SCHEMA);
  assert.equal(parsed.base_sha, VOICE_SCRIPT_HISTORY_BASE_SHA);
  assert.equal(parsed.public_source_proof_sha, VOICE_SCRIPT_HISTORY_PUBLIC_PROOF_SHA);
  assert.equal(parsed.base_and_public_tree, VOICE_SCRIPT_HISTORY_TREE_SHA);
  assert.equal(parsed.normalization, VOICE_SCRIPT_HISTORY_NORMALIZATION);
  assert.equal(parsed.files.length, 3);
  assert.equal(parsed.replacements.length, VOICE_SCRIPT_HISTORY_RECORD_COUNT);
  for (let i = 0; i < VOICE_SCRIPT_HISTORY_FILE_PINS.length; i += 1) {
    assert.deepEqual(parsed.files[i], VOICE_SCRIPT_HISTORY_FILE_PINS[i]);
  }
  for (const [file, order] of Object.entries(VOICE_SCRIPT_HISTORY_CANONICAL_ORDER)) {
    assert.deepEqual(parsed.byFile[file], order.map((idx) => parsed.replacements[idx]));
  }
  assert.deepEqual(ALL_SLOTS.map((s) => s.recIdx).sort((a, b) => a - b), Array.from({ length: 27 }, (_, i) => i));
  for (const rec of parsed.replacements) {
    assert.equal(rec.count, 1);
    assert.equal(rec.new.includes("\r"), false);
    assert.equal(rec.old.includes("\r"), false);
    assert.equal(rec.new.endsWith("\n"), false);
    assert.equal(rec.old.endsWith("\n"), false);
  }
  assert.equal(parsed.replacements[4].new.includes("\n"), false);
  assert.equal(parsed.replacements[4].old.includes("\n"), true);
  assertFrozenDeep(parsed);
  assertFrozenDeep(VOICE_SCRIPT_HISTORY_FILE_PINS);
  assertFrozenDeep(VOICE_SCRIPT_HISTORY_CANONICAL_ORDER);
  assertFrozenDeep(VOICE_SCRIPT_HISTORY_OWNED_SIGNALS);
  assert.throws(() => { parsed.replacements[0].new = "tamper"; }, TypeError);
  assert.throws(() => { VOICE_SCRIPT_HISTORY_OWNED_SIGNALS.push("x"); }, TypeError);
});

test("AC2: pin all 3 physical candidate hashes BEFORE invoking historical leaf", () => {
  for (const pin of VOICE_SCRIPT_HISTORY_FILE_PINS) {
    const physical = applyVoiceSpeedPresetDisplayHistorical(verifyVoiceSpeedPresetPhysicalSource(applyStep6ClosureHistorical(fs.readFileSync(path.join(REPO_ROOT, pin.file), "utf8"), pin.file), pin.file), pin.file);
    assert.equal(sha256(toLf(physical)), pin.candidate_sha256_lf, `candidate hash mismatch for ${pin.file}`);
  }
});

for (const pin of VOICE_SCRIPT_HISTORY_FILE_PINS) {
  test(`AC2: physical + CRLF inversion equals real Git BASE_SHA and is idempotent: ${pin.file}`, () => {
    const physical = applyVoiceSpeedPresetDisplayHistorical(verifyVoiceSpeedPresetPhysicalSource(applyStep6ClosureHistorical(fs.readFileSync(path.join(REPO_ROOT, pin.file), "utf8"), pin.file), pin.file), pin.file);
    const physicalLf = toLf(physical);
    assert.equal(sha256(physicalLf), pin.candidate_sha256_lf);
    const gitBaseBytes = execFileSync("git", ["show", `${VOICE_SCRIPT_HISTORY_BASE_SHA}:${pin.file}`], {
      cwd: REPO_ROOT, maxBuffer: 64 * 1024 * 1024,
    });
    assert.equal(sha256(gitBaseBytes), pin.base_sha256_lf);
    const gitBase = gitBaseBytes.toString("utf8");
    const inverted = applyVoiceScriptHistoryHistorical(physical, pin.file);
    assert.equal(sha256(toLf(inverted)), pin.base_sha256_lf);
    assert.equal(toLf(inverted), gitBase);
    if (!physical.includes("\r")) assert.equal(inverted, gitBase);
    assert.equal(applyVoiceScriptHistoryHistorical(inverted, pin.file), inverted);
    assert.equal(applyVoiceScriptHistoryHistorical(gitBase, pin.file), gitBase);
    const crlfInverted = applyVoiceScriptHistoryHistorical(toCrlf(physicalLf), pin.file);
    assert.equal(crlfInverted, toCrlf(gitBase));
    assert.equal(applyVoiceScriptHistoryHistorical(crlfInverted, pin.file), crlfInverted);
  });
}

for (const pin of VOICE_SCRIPT_HISTORY_FILE_PINS) {
  test(`AC2/AC5: synthetic canonical bundle LF/CRLF preserves outer mixed EOL & $ tokens: ${pin.file}`, () => {
    const records = loadParsed().byFile[pin.file];
    for (const useCrlf of [false, true]) {
      const input = buildBundle(records, { useCrlf });
      const expected = buildBundle(records, { useCrlf, useOld: true });
      const actual = applyVoiceScriptHistoryHistorical(input, pin.file);
      assert.equal(actual, expected);
      assert.equal(applyVoiceScriptHistoryHistorical(actual, pin.file), expected);
    }
  });
}

test("AC2/AC5: record 4 line-free restoration inherits uniform LF or CRLF and counts once", () => {
  const records = loadParsed().byFile["static/portal/portal.js"];
  const rec4Lf = applyVoiceScriptHistoryHistorical(buildBundle(records, { useCrlf: false, prefix: "", sep: "\n", suffix: "" }), "static/portal/portal.js");
  assert.equal(rec4Lf.includes("\r"), false);
  assert.equal(rec4Lf.includes(records[3].old), true);
  const rec4Crlf = applyVoiceScriptHistoryHistorical(buildBundle(records, { useCrlf: true, prefix: "", sep: "\r\n", suffix: "" }), "static/portal/portal.js");
  assert.equal(rec4Crlf.replace(/\r\n/g, "").includes("\n"), false);
  assert.equal(rec4Crlf.includes(toCrlf(records[3].old)), true);
});

test("AC3/AC5: record 4 OLD-contained identity and bounded overlap rejections", () => {
  const portal = loadParsed().byFile["static/portal/portal.js"], rec4 = portal[3], rec4OldLf = rec4.old, rec4OldCrlf = toCrlf(rec4OldLf);
  for (const ctx of [rec4OldLf, rec4OldCrlf, `/* h */\r\n$& $1\n${rec4OldLf}\n$$ $' $\` \`t\`\r\n`, `/* h */\n$& $1\r\n${rec4OldCrlf}\r\n$$ $' $\` \`t\`\n`])
    assert.equal(applyVoiceScriptHistoryHistorical(ctx, "static/portal/portal.js"), ctx);
  for (const bad of [rec4.new, `const a = 1;\n${rec4.new}\n`, `${rec4OldLf}\n${rec4.new}`, `${rec4.new}\n${rec4OldLf}`, `${rec4OldCrlf}\r\n${rec4.new}`,
    `${rec4OldLf.slice(0, -1)}?`, rec4OldLf.slice(0, -3), rec4OldLf.replace("\n", "\r"), rec4OldLf.replace("\n", "\r\r\n"), `${rec4OldLf}\r`,
    `${rec4OldLf}\n// voiceScriptHistory\n`, `${rec4OldCrlf}\r\nconst k = "script.history.view";\r\n`,
    `${buildBundle(portal)}\n${rec4OldLf}`, `${rec4OldCrlf}\r\n${buildBundle(portal, { useCrlf: true })}`,
    buildBundle(portal, { mutatePos: 3, mutateFn: () => rec4OldLf })])
    assert.throws(() => applyVoiceScriptHistoryHistorical(bad, "static/portal/portal.js"), isFailError);
});

for (const { file, pos, recIdx } of ALL_SLOTS) {
  if (recIdx === 0) {
    test("AC3/AC5: rejects partial record #0 missing row in static/portal/portal-i18n.js", () => {
      const records = loadParsed().byFile[file];
      const bad = records[0].new.replace('    ,["script.history.region","Các phiên bản đã lưu","Saved versions","已保存的版本"]\n', "");
      assert.throws(() => applyVoiceScriptHistoryHistorical(bad, file), isFailError);
    });
  } else {
    test(`AC3/AC5: rejects missing record #${recIdx} in ${file}`, () => {
      const records = loadParsed().byFile[file];
      assert.throws(() => applyVoiceScriptHistoryHistorical(buildBundle(records, { omitPos: pos }), file), isFailError);
    });
  }
  test(`AC3/AC5: rejects duplicated record #${recIdx} in ${file}`, () => {
    const records = loadParsed().byFile[file];
    assert.throws(() => applyVoiceScriptHistoryHistorical(buildBundle(records, { dupPos: pos }), file), isFailError);
  });
  test(`AC3/AC5: rejects changed or truncated record #${recIdx} in ${file}`, () => {
    const records = loadParsed().byFile[file];
    assert.throws(() => applyVoiceScriptHistoryHistorical(buildBundle(records, { mutatePos: pos, mutateFn: (t) => `${t.slice(0, -1)}?` }), file), isFailError);
    assert.throws(() => applyVoiceScriptHistoryHistorical(buildBundle(records, { mutatePos: pos, mutateFn: (t) => t.slice(0, -3) }), file), isFailError);
  });
}

for (const [file, pos] of [["static/portal/portal-i18n.js", 0], ["static/portal/portal.js", 0], ["static/portal/integration.js", 13]]) {
  test(`AC3/AC5: rejects within-record bad EOL (mixed LF/CRLF, lone CR, doubled CR): ${file}`, () => {
    const records = loadParsed().byFile[file];
    for (const badEol of ["\r\n", "\r", "\r\r\n"]) {
      const src = buildBundle(records, { mutatePos: pos, mutateFn: (t) => t.replace("\n", badEol) });
      assert.throws(() => applyVoiceScriptHistoryHistorical(src, file), isFailError);
    }
  });
}

test("AC3/AC5: rejects across-record mixed EOL, record 4 boundary CR, and reorder controls", () => {
  const parsed = loadParsed();
  const portal = parsed.byFile["static/portal/portal.js"];
  const integ = parsed.byFile["static/portal/integration.js"];
  assert.throws(() => applyVoiceScriptHistoryHistorical(buildBundle(portal, { eolOverrides: new Map([[0, true]]) }), "static/portal/portal.js"), isFailError);
  assert.throws(() => applyVoiceScriptHistoryHistorical(buildBundle(integ, { eolOverrides: new Map([[0, true]]) }), "static/portal/integration.js"), isFailError);
  const rec4 = portal[3], mixed = buildBundle(portal).replace(rec4.new + "\n", rec4.new + "\r\n"), expectedMixed = buildBundle(portal, { useOld: true }).replace(rec4.old + "\n", rec4.old + "\r\n"); assert.equal(applyVoiceScriptHistoryHistorical(mixed, "static/portal/portal.js"), expectedMixed);
  for (const fn of [(t) => `\r${t}`, (t) => `${t}\rX`, (t) => `${t}\r\r\n`]) {
    assert.throws(() => applyVoiceScriptHistoryHistorical(buildBundle(portal, { mutatePos: 3, mutateFn: fn }), "static/portal/portal.js"), isFailError);
  }
  const swappedPortal = [portal[0], portal[2], portal[1], ...portal.slice(3)];
  assert.throws(() => applyVoiceScriptHistoryHistorical(buildBundle(swappedPortal), "static/portal/portal.js"), isFailError);
  const fixtureOrderInteg = parsed.replacements.slice(8, 27);
  assert.throws(() => applyVoiceScriptHistoryHistorical(buildBundle(fixtureOrderInteg), "static/portal/integration.js"), isFailError);
  const swappedInteg = [integ[0], integ[2], integ[1], ...integ.slice(3)];
  assert.throws(() => applyVoiceScriptHistoryHistorical(buildBundle(swappedInteg), "static/portal/integration.js"), isFailError);
});

test("AC2/AC4/AC5: strict primitive args, foreign/empty/unrelated/old-BASE/cross-file identity", () => {
  const parsed = loadParsed();
  for (const bad of [null, undefined, 123, {}, [], new String("x"), Buffer.from("x")]) {
    assert.throws(() => applyVoiceScriptHistoryHistorical(bad, "static/portal/portal.js"), (e) => e instanceof TypeError && FAIL_RE.test(e.message));
    assert.throws(() => applyVoiceScriptHistoryHistorical(bad, "static/portal/foreign.js"), (e) => e instanceof TypeError && FAIL_RE.test(e.message));
    assert.throws(() => applyVoiceScriptHistoryHistorical("", bad), (e) => e instanceof TypeError && FAIL_RE.test(e.message));
    assert.throws(() => applyVoiceScriptHistoryHistorical("x", bad), (e) => e instanceof TypeError && FAIL_RE.test(e.message));
  }
  const foreignPaths = ["static/portal/portal-auth.js", "copyfast_pages.py", "./static/portal/portal.js", "static/portal/../portal/portal.js", "static/portal/Portal.js", "static\\portal\\portal.js", " static/portal/portal.js", "static/portal/portal.js ", "__proto__", "constructor", "toString", "hasOwnProperty"];
  const sample = `${buildBundle(parsed.byFile["static/portal/portal.js"])}\r\nvoiceScriptHistory\n`;
  for (const fp of foreignPaths) assert.equal(applyVoiceScriptHistoryHistorical(sample, fp), sample);
  const unrelated = "const portalVoice = 'portal-voice-script-history voice-script-restore-version script.action.restoreVersion detail.sections.history';\r\nconst x = 1;\n";
  for (const pin of VOICE_SCRIPT_HISTORY_FILE_PINS) {
    assert.equal(applyVoiceScriptHistoryHistorical("", pin.file), "");
    assert.equal(applyVoiceScriptHistoryHistorical(unrelated, pin.file), unrelated);
    for (const other of VOICE_SCRIPT_HISTORY_FILE_PINS) {
      if (other.file === pin.file) continue;
      const otherOld = buildBundle(parsed.byFile[other.file], { useOld: true });
      assert.equal(applyVoiceScriptHistoryHistorical(otherOld, pin.file), otherOld);
    }
  }
});

test("AC3/AC5: global owned-signal guard rejects pre-inversion and post-inversion residuals", () => {
  const parsed = loadParsed();
  const alteredSignals = [
    "function normalizeVoiceScriptHistoryAlt() {}",
    "function loadVoiceScriptHistoryV2() {}",
    'const state = { voiceScriptHistory: { state: "ready" } };',
    "let voiceScriptHistoryRequestEpoch = 1;",
    'const label = "script.history.custom";',
    'const key = "script.history.view";',
    '<button data-portal-action="voice-script-history">v</button>',
    'if (action === "voice-script-history-page") {}',
  ];
  for (const pin of VOICE_SCRIPT_HISTORY_FILE_PINS) {
    for (const sig of alteredSignals) {
      assert.throws(() => applyVoiceScriptHistoryHistorical(`const a = 1;\n${sig}\n`, pin.file), isFailError);
    }
    for (const sig of [alteredSignals[0], alteredSignals[2], alteredSignals[4]]) {
      const withTrailing = `${buildBundle(parsed.byFile[pin.file])}\n// ${sig}\n`;
      assert.throws(() => applyVoiceScriptHistoryHistorical(withTrailing, pin.file), isFailError);
    }
  }
  const portalCand = buildBundle(parsed.byFile["static/portal/portal.js"]);
  assert.throws(() => applyVoiceScriptHistoryHistorical(portalCand, "static/portal/integration.js"), isFailError);
});

test("AC1/AC5: rejects fixture tamper/missing/CRLF/extra-byte, caller hash, and verifies scope/imports", () => {
  const rawBytes = readRawFixture();
  const rawText = rawBytes.toString("utf8");
  for (const bad of [null, undefined, 42, {}, new String(rawText), rawBytes]) {
    assert.throws(() => parsePinnedVoiceScriptHistoryFixture(bad), (e) => e instanceof TypeError && FAIL_RE.test(e.message));
  }
  const badTexts = [toCrlf(rawText), `${rawText}\n`, `${rawText} `, `\uFEFF${rawText}`, `${rawText.slice(0, -2)}x}`, "{}"];
  for (const bad of badTexts) {
    assert.throws(() => parsePinnedVoiceScriptHistoryFixture(bad), isFailError);
    assert.throws(() => parsePinnedVoiceScriptHistoryFixture(bad, sha256(Buffer.from(bad, "utf8"))), isFailError);
  }
  assert.equal(applyVoiceScriptHistoryHistorical("unrelated", "static/portal/portal.js"), "unrelated");
  const origRead = fs.readFileSync.bind(fs);
  const fixtureBodies = [() => { throw new Error("ENOENT"); }, () => Buffer.from(toCrlf(rawText), "utf8"), () => Buffer.concat([rawBytes, Buffer.from("\n")]), () => Buffer.from(`${rawText.slice(0, -2)}x}`, "utf8")];
  for (const produce of fixtureBodies) {
    const m = mock.method(fs, "readFileSync", (target, ...rest) => (
      String(target).replace(/\\/g, "/").endsWith("tests/fixtures/voice-script-history-panel-source.json") ? produce() : origRead(target, ...rest)
    ));
    try {
      assert.throws(() => applyVoiceScriptHistoryHistorical("unrelated", "static/portal/portal.js"), isFailError);
    } finally {
      m.mock.restore();
    }
  }
  const dynRe = new RegExp("\\b(require|" + "import)\\s*\\(");
  for (const [filePath, allowed] of [[HELPER_PATH, new Set(["./voice-speed-preset-display-historical.mjs", "./step6-closure-historical.mjs"])], [TEST_PATH, new Set(["./helpers/voice-script-history-historical.mjs", "./helpers/voice-speed-preset-display-historical.mjs", "./helpers/step6-closure-historical.mjs"])]]) {
    const src = origRead(filePath, "utf8");
    assert.equal(toLf(src).split("\n").length <= 300, true, `${filePath} exceeds 300 lines`);
    assert.equal(dynRe.test(src), false);
    for (const match of src.matchAll(/^\s*(?:import|export)\s+(?:[^;]*?\bfrom\s+)?["']([^"']+)["']/gm)) {
      const spec = match[1];
      assert.equal(spec.startsWith("node:") || allowed.has(spec), true, `disallowed import ${spec} in ${filePath}`);
    }
  }
});