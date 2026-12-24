import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { recoveryNaturalHistoricalSource } from "./helpers/recovery-natural-historical.mjs";
import {
  UTILITY_CURRENT_OUTPUT_FIXTURE_SHA256,
  utilityCurrentOutputHistoricalSource,
} from "./helpers/utility-current-output-historical.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const PORTAL_FILE = "static/portal/portal.js";
const OWN_FIX_URL = new URL("./fixtures/utility-current-output-history.json", import.meta.url);
const REC_FIX_URL = new URL("./fixtures/recovery-natural-copy-source.json", import.meta.url);
const OWN_FIX_BYTES = fs.readFileSync(OWN_FIX_URL);
const FIX = JSON.parse(new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(OWN_FIX_BYTES));
const BEFORE_H = FIX.before_handler;
const AFTER_H = FIX.after_handler;
const RECS = FIX.records;
const M1 = 'status.textContent = freeToolsText("json.toast.invalid"';
const M2 = 'if (!inp) { if (out) out.value = ""; showToast(freeToolsText("codec.toast.emptyUrlDecode"';
const sha = (s) => crypto.createHash("sha256").update(s, "utf8").digest("hex");
const toLf = (s) => s.replace(/\r\n/g, "\n");
const toCrlf = (s) => s.replace(/\n/g, "\r\n");
const replaceUnique = (src, oldText, newText, label) => {
  const parts = src.split(oldText);
  assert.equal(parts.length, 2, `expected unique ${label}`);
  return parts[0] + newText + parts[1];
};
const mutRec = (idx, oldPart, newPart, label) => {
  const changed = replaceUnique(RECS[idx].new, oldPart, newPart, label);
  assert.notEqual(changed, RECS[idx].new);
  return replaceUnique(AFTER_H, RECS[idx].new, changed, `${label}:rec#${idx}`);
};
const isFail = (err) => err instanceof Error && typeof err.message === "string" && err.message.startsWith("FAIL:");
const isOwnKey = (arg) => (arg instanceof URL ? arg.href : String(arg)).includes("utility-current-output-history.json");
const isRecKey = (arg) => (arg instanceof URL ? arg.href : String(arg)).includes("recovery-natural-copy-source.json");

test("frontier JS: recovery(candidate) matches recovery(leaf(candidate)) and preserves outside bytes", () => {
  assert.equal(crypto.createHash("sha256").update(OWN_FIX_BYTES).digest("hex"), UTILITY_CURRENT_OUTPUT_FIXTURE_SHA256);
  const pre = "/* ngoại tiếng Việt 日本語 */\r\n/* lf */\n";
  const suf = "\n/* tail */\r\n";
  for (const input of [AFTER_H, toCrlf(AFTER_H), pre + AFTER_H + suf, pre + toCrlf(AFTER_H) + suf]) {
    assert.equal(
      recoveryNaturalHistoricalSource(input, PORTAL_FILE),
      recoveryNaturalHistoricalSource(utilityCurrentOutputHistoricalSource(input, PORTAL_FILE), PORTAL_FILE),
    );
  }
  const origRead = fs.readFileSync;
  let ownReads = 0;
  fs.readFileSync = function (...args) {
    if (isOwnKey(args[0])) ownReads += 1;
    return origRead.apply(fs, args);
  };
  try {
    assert.equal(
      recoveryNaturalHistoricalSource(AFTER_H, PORTAL_FILE),
      recoveryNaturalHistoricalSource(utilityCurrentOutputHistoricalSource(AFTER_H, PORTAL_FILE), PORTAL_FILE),
    );
    assert.ok(ownReads >= 1, "active candidate must invoke real leaf and read own fixture");
  } finally {
    fs.readFileSync = origRead;
  }
  const physPath = path.join(ROOT, PORTAL_FILE);
  if (fs.existsSync(physPath)) {
    const phys = fs.readFileSync(physPath, "utf8");
    const physLf = toLf(phys);
    if (sha(physLf) === FIX.before_file_sha256) {
      const proj = RECS.reduce((acc, r, i) => replaceUnique(acc, r.old, r.new, `fwd#${i}`), physLf);
      assert.equal(sha(proj), FIX.after_file_sha256);
      assert.equal(
        recoveryNaturalHistoricalSource(proj, PORTAL_FILE),
        recoveryNaturalHistoricalSource(utilityCurrentOutputHistoricalSource(proj, PORTAL_FILE), PORTAL_FILE),
      );
    } else if (sha(physLf) === FIX.after_file_sha256) {
      assert.equal(
        recoveryNaturalHistoricalSource(phys, PORTAL_FILE),
        recoveryNaturalHistoricalSource(utilityCurrentOutputHistoricalSource(phys, PORTAL_FILE), PORTAL_FILE),
      );
    }
  }
});

test("frontier JS: recovery rejects partial one-record old and unknown handler bytes via real leaf", () => {
  const outLine = '        if (out) out.value = "";\n';
  const stNew = 'status.textContent = freeToolsText("json.toast.invalid", "Cú pháp JSON không hợp lệ.");';
  const stOld = 'status.textContent = `${freeToolsText("json.status.invalidPrefix", "❌ Lỗi cú pháp: ")} ${err.message}`;';
  const bad = [
    ...RECS.map((r, i) => replaceUnique(AFTER_H, r.new, r.old, `miss#${i}`)),
    mutRec(0, stNew, stOld, "partial-0b"),
    mutRec(1, `${outLine}        if (status) {\n          ${stNew}`, `        if (status) {\n          ${stNew}`, "partial-1a"),
    mutRec(2, '      } catch (err) {\n        if (out) out.value = "";\n        showToast(freeToolsText("codec.toast.urlInvalid"', '      } catch (err) {\n        showToast(freeToolsText("codec.toast.urlInvalid"', "partial-2b"),
    replaceUnique(AFTER_H, "if (!action) return;", "if (!action) return; /* unknown */", "unknown-byte"),
  ];
  for (const vec of bad) {
    assert.notEqual(vec, AFTER_H);
    assert.notEqual(vec, BEFORE_H);
    assert.throws(() => recoveryNaturalHistoricalSource(vec, PORTAL_FILE), isFail);
  }
  const helperSrc = toLf(fs.readFileSync(path.join(HERE, "helpers/recovery-natural-historical.mjs"), "utf8"));
  assert.equal(helperSrc.includes(M1) && helperSrc.includes(M2), true);
  assert.ok(helperSrc.indexOf('if (typeof source !== "string" || typeof file !== "string")') < helperSrc.indexOf("utilityCurrentOutputHistoricalSource(source, file)"));
  assert.ok(helperSrc.indexOf("utilityCurrentOutputHistoricalSource(source, file)") < helperSrc.indexOf("voiceStudioDefaultLabelHistoricalSource(source, file)"));
});

test("frontier JS: before/older/foreign inputs skip leaf with own fixture read denied and spy positive controls", () => {
  const origRead = fs.readFileSync;
  let ownReads = 0, recReads = 0;
  fs.readFileSync = function (...args) {
    if (isOwnKey(args[0])) { ownReads += 1; throw new Error("DENIED_OWN_FIXTURE"); }
    if (isRecKey(args[0])) recReads += 1;
    return origRead.apply(fs, args);
  };
  try {
    assert.equal(origRead.call(fs, OWN_FIX_URL).equals(OWN_FIX_BYTES), true, "original reader must return exact own fixture bytes");
    assert.throws(() => fs.readFileSync(OWN_FIX_URL), /DENIED_OWN_FIXTURE/);
    assert.ok(fs.readFileSync(REC_FIX_URL).length > 0);
    assert.deepEqual([ownReads, recReads], [1, 1], "positive controls must distinguish own vs recovery fixture");
    ownReads = 0; recReads = 0;
    assert.throws(() => recoveryNaturalHistoricalSource(AFTER_H, PORTAL_FILE), /DENIED_OWN_FIXTURE/);
    assert.equal(ownReads, 1, "active candidate must reach leaf fixture read");

    ownReads = 0; recReads = 0;
    for (const [src, file] of [
      [BEFORE_H, PORTAL_FILE],
      [toCrlf(BEFORE_H), PORTAL_FILE],
      ["/* older untouched */\nconst ok = true;\n", PORTAL_FILE],
      [AFTER_H, "static/portal/other.js"],
      ["", PORTAL_FILE],
    ]) {
      assert.equal(recoveryNaturalHistoricalSource(src, file), src);
    }
    assert.deepEqual([ownReads, recReads], [0, 0], "before/older/foreign/empty must skip both fixtures");
    const physPath = path.join(ROOT, PORTAL_FILE);
    if (fs.existsSync(physPath)) {
      const phys = origRead.call(fs, physPath, "utf8");
      const physSha = sha(toLf(phys));
      if (physSha === FIX.before_file_sha256) {
        ownReads = 0;
        recoveryNaturalHistoricalSource(phys, PORTAL_FILE);
        assert.equal(ownReads, 0, "BASE physical portal.js must skip utility leaf");
      } else if (physSha === FIX.after_file_sha256) {
        ownReads = 0;
        assert.throws(() => recoveryNaturalHistoricalSource(phys, PORTAL_FILE), /DENIED_OWN_FIXTURE/);
        assert.equal(ownReads, 1, "candidate physical portal.js must hit utility leaf");
      }
    }
  } finally {
    fs.readFileSync = origRead;
  }
});
