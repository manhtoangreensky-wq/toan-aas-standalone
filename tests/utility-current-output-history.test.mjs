import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  UTILITY_CURRENT_OUTPUT_FAILURE_PREFIX,
  UTILITY_CURRENT_OUTPUT_FIXTURE_SHA256,
  utilityCurrentOutputHistoricalSource,
  validateUtilityCurrentOutputFixture,
} from "./helpers/utility-current-output-historical.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const JS_HELPER_PATH = path.resolve(HERE, "./helpers/utility-current-output-historical.mjs");
const PY_HELPER_PATH = path.resolve(HERE, "./helpers/utility_current_output_historical.py");
const JS_TEST_PATH = path.resolve(HERE, "./utility-current-output-history.test.mjs");
const PY_TEST_PATH = path.resolve(HERE, "./test_utility_current_output_history.py");
const FIXTURE_PATH = path.resolve(HERE, "./fixtures/utility-current-output-history.json");
const FIXTURE_BYTES = fs.readFileSync(FIXTURE_PATH);
const FIXTURE_RAW = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(FIXTURE_BYTES);
const FIX = JSON.parse(FIXTURE_RAW);
const TARGET_FILE = "static/portal/portal.js";
const BASE_SHA = "379e8a6b662048c9d180cdf4f800929bb137501f";
const BEFORE_H = FIX.before_handler;
const AFTER_H = FIX.after_handler;
const RECS = FIX.records;
const sha = (s) => crypto.createHash("sha256").update(s, "utf8").digest("hex");
const rawSha = (b) => crypto.createHash("sha256").update(b).digest("hex");
const toCrlf = (s) => s.replace(/\n/g, "\r\n");
const lineCount = (s) => { const n = s.replace(/\r\n/g, "\n").replace(/\n$/, ""); return n ? n.split("\n").length : 0; };
const assertFail = (fn) => assert.throws(fn, (err) => err instanceof Error && typeof err.message === "string" && err.message.startsWith(UTILITY_CURRENT_OUTPUT_FAILURE_PREFIX));
const replaceUnique = (src, oldText, newText, label) => {
  const parts = src.split(oldText);
  assert.equal(parts.length, 2, `expected unique ${label}`);
  return parts[0] + newText + parts[1];
};
const applyForward = (src) => RECS.reduce((acc, r, i) => replaceUnique(acc, r.old, r.new, `fwd#${i}`), src);
const swapOnce = (src, a, b) => {
  const tok = "__UTILITY_SWAP_TOKEN__";
  assert.equal(src.includes(tok), false);
  return replaceUnique(replaceUnique(replaceUnique(src, a, tok, "swap-a"), b, a, "swap-b"), tok, b, "swap-tok");
};
const cloneFix = () => JSON.parse(FIXTURE_RAW);

test("A: fixture raw SHA/schema/pins, row caps <=300, and complete before/after inverse", () => {
  assert.equal(UTILITY_CURRENT_OUTPUT_FAILURE_PREFIX, "FAIL:");
  assert.equal(rawSha(FIXTURE_BYTES), UTILITY_CURRENT_OUTPUT_FIXTURE_SHA256);
  assert.equal(FIXTURE_BYTES.includes(13), false);
  assert.equal(FIXTURE_BYTES.subarray(0, 3).equals(Buffer.from([0xef, 0xbb, 0xbf])), false);
  assert.equal(validateUtilityCurrentOutputFixture(cloneFix()).schema, "utility-current-output-history.v1");
  assert.equal(RECS.length, 3);
  for (const p of [JS_HELPER_PATH, PY_HELPER_PATH, JS_TEST_PATH, PY_TEST_PATH]) {
    assert.ok(lineCount(fs.readFileSync(p, "utf8")) <= 300, `${path.basename(p)} exceeded 300 lines`);
  }
  assert.equal(sha(BEFORE_H), FIX.before_handler_sha256);
  assert.equal(sha(AFTER_H), FIX.after_handler_sha256);
  assert.equal(utilityCurrentOutputHistoricalSource(BEFORE_H, TARGET_FILE), BEFORE_H);
  assert.equal(utilityCurrentOutputHistoricalSource(AFTER_H, TARGET_FILE), BEFORE_H);
  assert.equal(utilityCurrentOutputHistoricalSource(utilityCurrentOutputHistoricalSource(AFTER_H, TARGET_FILE), TARGET_FILE), BEFORE_H);
  assert.notEqual(AFTER_H, BEFORE_H);
});

test("B: LF/CRLF roundtrip, mixed outside EOL, Unicode prose, and optional full BASE 379 portal.js", (t) => {
  const pre = "/* ngoại tiếng Việt 日本語 */\r\n/* lf */\nconst r = /[\"'`]/g;\n";
  const suf = "\n  function guideCenterCatalogState(context) { return context; }\r\n";
  assert.equal(utilityCurrentOutputHistoricalSource(toCrlf(AFTER_H), TARGET_FILE), toCrlf(BEFORE_H));
  assert.equal(utilityCurrentOutputHistoricalSource(toCrlf(BEFORE_H), TARGET_FILE), toCrlf(BEFORE_H));
  assert.equal(utilityCurrentOutputHistoricalSource(pre + AFTER_H + suf, TARGET_FILE), pre + BEFORE_H + suf);
  assert.equal(utilityCurrentOutputHistoricalSource(pre + toCrlf(AFTER_H) + suf, TARGET_FILE), pre + toCrlf(BEFORE_H) + suf);
  assert.equal(utilityCurrentOutputHistoricalSource(pre + BEFORE_H + suf, TARGET_FILE), pre + BEFORE_H + suf);
  if (fs.existsSync(path.join(ROOT, ".git"))) {
    const basePortalLf = execFileSync("git", ["show", `${BASE_SHA}:${TARGET_FILE}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 16e6 }).replace(/\r\n/g, "\n");
    assert.equal(sha(basePortalLf), FIX.before_file_sha256);
    const projPortalLf = applyForward(basePortalLf);
    assert.equal(sha(projPortalLf), FIX.after_file_sha256);
    assert.equal(utilityCurrentOutputHistoricalSource(basePortalLf, TARGET_FILE), basePortalLf);
    assert.equal(utilityCurrentOutputHistoricalSource(projPortalLf, TARGET_FILE), basePortalLf);
    assert.equal(utilityCurrentOutputHistoricalSource(toCrlf(projPortalLf), TARGET_FILE), toCrlf(basePortalLf));
    t.diagnostic("verified full BASE 379e8a6b portal.js and projected candidate");
  } else {
    t.diagnostic("isolated layout has no .git; full BASE 379e8a6b check skipped");
  }
});

test("C: primitive type checks, foreign/empty/no-op/comment/string/template zero I/O/hash/regex", () => {
  for (const bad of [null, undefined, 42, true, {}, [], Buffer.from("x"), new String("x")]) {
    assert.throws(() => utilityCurrentOutputHistoricalSource(bad, TARGET_FILE), (e) => e instanceof TypeError && e.message.startsWith("FAIL:"));
    assert.throws(() => utilityCurrentOutputHistoricalSource("x", bad), (e) => e instanceof TypeError && e.message.startsWith("FAIL:"));
  }
  const origRead = fs.readFileSync, origHash = crypto.createHash, origExec = RegExp.prototype.exec;
  let reads = 0, hashes = 0, execs = 0;
  fs.readFileSync = (...a) => { reads += 1; return origRead.apply(fs, a); };
  crypto.createHash = (...a) => { hashes += 1; return origHash.apply(crypto, a); };
  RegExp.prototype.exec = function (...a) { execs += 1; return origExec.apply(this, a); };
  try {
    origRead.call(fs, FIXTURE_PATH, "utf8");
    fs.readFileSync(FIXTURE_PATH, "utf8");
    crypto.createHash("sha256").update("ctrl").digest("hex");
    /ctrl/.exec("ctrl");
    assert.deepEqual([reads, hashes, execs], [1, 1, 1], "positive control spies must trigger");
    reads = 0; hashes = 0; execs = 0;
    const inert = [
      [AFTER_H, "static/portal/other.js"],
      ["", TARGET_FILE],
      ["const ok = true;\n", TARGET_FILE],
      [`// ${FIX.start}\nconst ok = true;\n`, TARGET_FILE],
      [`/*\n${AFTER_H}\n*/\n`, TARGET_FILE],
      [`const s = \`\n${AFTER_H}\n\`;\n`, TARGET_FILE],
      [`const s = '${FIX.start}';\n`, TARGET_FILE],
      [`const s = "line\\\n${FIX.start}";\n`, TARGET_FILE],
      [`const re = /${NEEDLE_ESC()}/;\n`, TARGET_FILE],
    ];
    for (const [src, file] of inert) assert.equal(utilityCurrentOutputHistoricalSource(src, file), src);
    assert.deepEqual([reads, hashes, execs], [0, 0, 0], "no-op/foreign/context-inert calls must do zero I/O/hash/regex");
    assert.equal(utilityCurrentOutputHistoricalSource(AFTER_H, TARGET_FILE), BEFORE_H);
    assert.ok(reads >= 1 && hashes >= 1, "active candidate call must read and hash fixture");
  } finally {
    fs.readFileSync = origRead; crypto.createHash = origHash; RegExp.prototype.exec = origExec;
  }
});
function NEEDLE_ESC() { return "function handleFreeToolAction\\(actionEl, event\\) \\{"; }

test("D: context disambiguation preserves comments/strings/templates and inverts real handler", () => {
  const realAfter = utilityCurrentOutputHistoricalSource;
  const lineBacktick = `// backtick \` does not open template\n${AFTER_H}`;
  assert.equal(realAfter(lineBacktick, TARGET_FILE), `// backtick \` does not open template\n${BEFORE_H}`);
  const blockBacktick = `/* backtick \` in block */\n${AFTER_H}`;
  assert.equal(realAfter(blockBacktick, TARGET_FILE), `/* backtick \` in block */\n${BEFORE_H}`);
  const quoteInRegex = `const r = /["'\`]/;\n${AFTER_H}`;
  assert.equal(realAfter(quoteInRegex, TARGET_FILE), `const r = /["'\`]/;\n${BEFORE_H}`);
  const objReturnDiv = `const x = obj.return / 2;\n${AFTER_H}`;
  assert.equal(realAfter(objReturnDiv, TARGET_FILE), `const x = obj.return / 2;\n${BEFORE_H}`);
  const strComment = `const s = "/*";\n${AFTER_H}`;
  assert.equal(realAfter(strComment, TARGET_FILE), `const s = "/*";\n${BEFORE_H}`);
  const fakeCommentPlusReal = `/*\n${AFTER_H}\n*/\n${AFTER_H}`;
  assert.equal(realAfter(fakeCommentPlusReal, TARGET_FILE), `/*\n${AFTER_H}\n*/\n${BEFORE_H}`);
  const nestedTpl = "const t = `${({ a: `\"` }).a}`;\n" + AFTER_H;
  assert.equal(realAfter(nestedTpl, TARGET_FILE), "const t = `${({ a: `\"` }).a}`;\n" + BEFORE_H);
});

test("E: missing, partial, mutated, duplicate, reordered, unknown-byte, bad-EOL, and boundary failures", () => {
  const mutRec = (idx, oldPart, newPart, label) => {
    const changed = replaceUnique(RECS[idx].new, oldPart, newPart, label);
    assert.notEqual(changed, RECS[idx].new, `${label} must mutate record #${idx}`);
    return replaceUnique(AFTER_H, RECS[idx].new, changed, `${label}:rec#${idx}`);
  };
  for (let i = 0; i < RECS.length; i += 1) {
    const miss = replaceUnique(AFTER_H, RECS[i].new, RECS[i].old, `miss#${i}`);
    assert.notEqual(miss, AFTER_H);
    assert.notEqual(miss, BEFORE_H);
    assertFail(() => utilityCurrentOutputHistoricalSource(miss, TARGET_FILE));
    const dup = replaceUnique(AFTER_H, RECS[i].new, RECS[i].new + RECS[i].new, `dup#${i}`);
    assert.notEqual(dup, AFTER_H);
    assert.notEqual(dup, BEFORE_H);
    assertFail(() => utilityCurrentOutputHistoricalSource(dup, TARGET_FILE));
  }
  const outLine = '        if (out) out.value = "";\n';
  const stNew = 'status.textContent = freeToolsText("json.toast.invalid", "Cú pháp JSON không hợp lệ.");';
  const stOld = 'status.textContent = `${freeToolsText("json.status.invalidPrefix", "❌ Lỗi cú pháp: ")} ${err.message}`;';
  const badVariants = [
    ...[0, 1].map((idx) => mutRec(idx, `${outLine}        if (status) {\n          ${stNew}`, `        if (status) {\n          ${stNew}`, `partial-${idx}a`)),
    ...[0, 1].map((idx) => mutRec(idx, stNew, stOld, `partial-${idx}b`)),
    ...[0, 1].map((idx) => mutRec(idx, "#ff6b6b", "#ff6b6c", `mut-color-${idx}`)),
    mutRec(2, 'if (!inp) { if (out) out.value = ""; showToast(freeToolsText("codec.toast.emptyUrlDecode"', 'if (!inp) { showToast(freeToolsText("codec.toast.emptyUrlDecode"', "partial-2a"),
    mutRec(2, '      } catch (err) {\n        if (out) out.value = "";\n        showToast(freeToolsText("codec.toast.urlInvalid"', '      } catch (err) {\n        showToast(freeToolsText("codec.toast.urlInvalid"', "partial-2b"),
    replaceUnique(AFTER_H, "if (!action) return;", "if (!action) return; /* unknown */", "unknown-byte"),
    swapOnce(AFTER_H, RECS[0].new, RECS[1].new),
    swapOnce(AFTER_H, RECS[1].new, RECS[2].new),
    AFTER_H.replace("\n", "\r\n"),
    AFTER_H.replace("\n", "\r"),
    AFTER_H.replace("  }\n", "  }\r"),
    AFTER_H.replace("  }\n", "  }\r\r\n"),
    AFTER_H.slice(0, -1),
    BEFORE_H.replace("\n", "\r\n"),
    `${AFTER_H}\n${AFTER_H}`,
    `${BEFORE_H}\n${BEFORE_H}`,
    AFTER_H.slice(0, -2),
    `/*x*/${AFTER_H}`,
  ];
  for (const vec of badVariants) {
    assert.notEqual(vec, AFTER_H);
    assert.notEqual(vec, BEFORE_H);
    assertFail(() => utilityCurrentOutputHistoricalSource(vec, TARGET_FILE));
  }
});

test("F: validator rejects schema/key/pin/dup/order tampers and cold subprocess rejects raw fixture tampers", () => {
  const muts = [
    null, [],
    { ...cloneFix(), schema: "wrong.v1" },
    { ...cloneFix(), base: "0".repeat(40) },
    { ...cloneFix(), file: "static/portal/other.js" },
    { ...cloneFix(), extra: 1 },
    { ...cloneFix(), before_handler_bytes: 1 },
    { ...cloneFix(), after_handler_bytes: 1 },
    { ...cloneFix(), records: RECS.slice(0, 2) },
    { ...cloneFix(), records: [RECS[0], RECS[0], RECS[2]] },
    { ...cloneFix(), records: [RECS[1], RECS[0], RECS[2]] },
    { ...cloneFix(), records: [{ ...RECS[0], extra: 1 }, RECS[1], RECS[2]] },
    { ...cloneFix(), records: [{ ...RECS[0], new: `${RECS[0].new}x` }, RECS[1], RECS[2]] },
    { ...cloneFix(), records: [{ ...RECS[0], old: 123 }, RECS[1], RECS[2]] },
    { ...cloneFix(), records: [{ ...RECS[0], old: RECS[0].new }, RECS[1], RECS[2]] },
  ];
  for (const m of muts) assertFail(() => validateUtilityCurrentOutputFixture(m));

  const tmpRoot = path.resolve(os.tmpdir());
  const tmp = fs.mkdtempSync(path.join(tmpRoot, "uco-leaf-node-"));
  try {
    const hDir = path.join(tmp, "tests", "helpers"), fDir = path.join(tmp, "tests", "fixtures");
    fs.mkdirSync(hDir, { recursive: true }); fs.mkdirSync(fDir, { recursive: true });
    const hCopy = path.join(hDir, "utility-current-output-historical.mjs"), fCopy = path.join(fDir, "utility-current-output-history.json");
    const afterPath = path.join(tmp, "after.js"), beforePath = path.join(tmp, "before.js"), scriptPath = path.join(tmp, "run_cold.mjs");
    fs.copyFileSync(JS_HELPER_PATH, hCopy);
    fs.writeFileSync(afterPath, AFTER_H, "utf8");
    fs.writeFileSync(beforePath, BEFORE_H, "utf8");
    const script = [
      'import assert from "node:assert/strict";',
      'import fs from "node:fs";',
      `import { utilityCurrentOutputHistoricalSource } from ${JSON.stringify(pathToFileURL(hCopy).href)};`,
      `const afterH = fs.readFileSync(${JSON.stringify(afterPath)}, "utf8");`,
      `const beforeH = fs.readFileSync(${JSON.stringify(beforePath)}, "utf8");`,
      `assert.equal(utilityCurrentOutputHistoricalSource(afterH, ${JSON.stringify(TARGET_FILE)}), beforeH);`,
      'process.stdout.write("CALLED_HELPER_OK");',
    ].join("\n") + "\n";
    fs.writeFileSync(scriptPath, script, "utf8");
    const run = () => spawnSync(process.execPath, [scriptPath], { encoding: "utf8" });
    fs.writeFileSync(fCopy, FIXTURE_BYTES);
    const ok = run();
    assert.equal(ok.error, undefined, `cold spawn error: ${ok.error}`);
    assert.equal(ok.status === 0 && ok.stderr === "" && ok.stdout === "CALLED_HELPER_OK", true, `cold valid failed: status=${ok.status} stderr=${ok.stderr}`);
    for (const [label, bytes] of [
      ["missing", null],
      ["invalid-json", Buffer.from("{broken", "utf8")],
      ["altered-byte", Buffer.concat([FIXTURE_BYTES, Buffer.from(" ")])],
      ["crlf", Buffer.from(FIXTURE_RAW.replace(/\n/g, "\r\n"), "utf8")],
      ["bom", Buffer.concat([Buffer.from([0xef, 0xbb, 0xbf]), FIXTURE_BYTES])],
    ]) {
      if (bytes === null) fs.rmSync(fCopy, { force: true });
      else fs.writeFileSync(fCopy, bytes);
      const res = run();
      assert.equal(res.error, undefined, `cold tamper ${label} spawn error: ${res.error}`);
      assert.equal(res.status !== 0 && res.status !== null && res.stdout === "" && res.stderr.includes("FAIL:"), true, `cold tamper ${label} must fail with FAIL:`);
    }
  } finally {
    const resolved = path.resolve(tmp);
    assert.ok(resolved.startsWith(tmpRoot + path.sep) && path.basename(resolved).startsWith("uco-leaf-node-"));
    fs.rmSync(resolved, { recursive: true, force: true });
  }
});
