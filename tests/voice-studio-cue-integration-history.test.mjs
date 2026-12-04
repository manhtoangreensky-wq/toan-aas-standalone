import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {voiceStudioCueIntegrationHistoricalSource} from "./helpers/voice-studio-cue-integration-historical.mjs";

const BASE_SHA = "e97cf6aebb06893d661ddbbeb2d60bc884670c02";
const TARGET_FILE = "static/portal/integration.js";
const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const sha256 = (value) => createHash("sha256").update(value, "utf8").digest("hex");

function assertSameText(actual, expected) {
  assert.equal(sha256(actual), sha256(expected));
  assert.equal(actual.length, expected.length);
  assert.equal(actual === expected, true);
}

function sliceBlock(text, startMarker, endMarker) {
  const start = text.indexOf(startMarker);
  assert.notEqual(start, -1, `missing start: ${startMarker}`);
  const end = text.indexOf(endMarker, start);
  assert.notEqual(end, -1, `missing end: ${endMarker}`);
  return text.slice(start, end + endMarker.length);
}

const currentRaw = fs.readFileSync(path.join(REPO_ROOT, TARGET_FILE), "utf8");
const baseRaw = execFileSync("git", ["show", `${BASE_SHA}:${TARGET_FILE}`], {
  cwd: REPO_ROOT,
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024
});
const currentLf = currentRaw.replace(/\r\n/g, "\n");
const baseLf = baseRaw.replace(/\r\n/g, "\n");
const R0_START = "  async function hydrateVoiceCueSheet(vaultId, scriptId) {";
const R0_END = "      merge({ voiceCueSheet: {} });\n      throw error;\n    }\n  }";
const R1_START = '      if (action === "voice-script-cue-sheet") {';
const R1_END = "          setActionBusy(action, route, false);\n        }\n        return;\n      }\n";
const rec0New = sliceBlock(currentLf, R0_START, R0_END);
const rec1New = sliceBlock(currentLf, R1_START, R1_END);
const rec0Old = sliceBlock(baseLf, R0_START, R0_END);
const rec1Old = sliceBlock(baseLf, R1_START, R1_END);

test("reverses real integration bundle to BASE in LF and CRLF with idempotence", () => {
  const currentCrlf = currentLf.replace(/\n/g, "\r\n");
  const baseCrlf = baseLf.replace(/\n/g, "\r\n");
  const expectedRaw = currentRaw.includes("\r\n") ? baseCrlf : baseLf;
  const revRaw = voiceStudioCueIntegrationHistoricalSource(currentRaw, TARGET_FILE);
  assertSameText(revRaw, expectedRaw);
  assertSameText(voiceStudioCueIntegrationHistoricalSource(revRaw, TARGET_FILE), expectedRaw);
  const revLf = voiceStudioCueIntegrationHistoricalSource(currentLf, TARGET_FILE);
  assertSameText(revLf, baseLf);
  assertSameText(voiceStudioCueIntegrationHistoricalSource(revLf, TARGET_FILE), baseLf);
  const revCrlf = voiceStudioCueIntegrationHistoricalSource(currentCrlf, TARGET_FILE);
  assertSameText(revCrlf, baseCrlf);
  assertSameText(voiceStudioCueIntegrationHistoricalSource(revCrlf, TARGET_FILE), baseCrlf);
  assertSameText(voiceStudioCueIntegrationHistoricalSource(baseRaw, TARGET_FILE), baseRaw);
  assertSameText(voiceStudioCueIntegrationHistoricalSource(baseCrlf, TARGET_FILE), baseCrlf);
});

test("preserves no-signal, foreign file, invalid source types, and Unicode prefix/interior/suffix", () => {
  assert.equal(rec0New !== rec0Old && rec1New !== rec1Old, true);
  for (const text of ["", "// plain\nconsole.log(1);\n", 'voiceStudioFeedbackText("vaultReady", "ok");']) {
    assert.equal(voiceStudioCueIntegrationHistoricalSource(text, TARGET_FILE), text);
  }
  for (const foreign of ["static/portal/portal.js", "static/portal/portal-i18n.js", ""]) {
    assertSameText(voiceStudioCueIntegrationHistoricalSource(currentLf, foreign), currentLf);
    const broken = 'voiceStudioFeedbackText("cueReady", "x");';
    assert.equal(voiceStudioCueIntegrationHistoricalSource(broken, foreign), broken);
  }
  for (const bad of [null, undefined, 123, {}, [], Buffer.from("x")]) {
    assert.throws(() => voiceStudioCueIntegrationHistoricalSource(bad, TARGET_FILE), assert.AssertionError);
    assert.throws(() => voiceStudioCueIntegrationHistoricalSource(bad, "static/portal/portal.js"), assert.AssertionError);
  }
  const prefix = '// Tiếng Việt — 日本語 — 🎙️ <div data-x="%20$&$$"></div>\n';
  const interior = "\n/* %E2%82%AC interior — € $' $1 */\n";
  const suffix = "\n// hậu tố 中文 %25 &amp;\n";
  assert.equal(
    voiceStudioCueIntegrationHistoricalSource(prefix + rec0New + interior + rec1New + suffix, TARGET_FILE),
    prefix + rec0Old + interior + rec1Old + suffix
  );
  const mixed01In = prefix + rec0New + interior + rec1New.replace(/\n/g, "\r\n") + suffix;
  const mixed01Out = prefix + rec0Old + interior + rec1Old.replace(/\n/g, "\r\n") + suffix;
  assert.equal(voiceStudioCueIntegrationHistoricalSource(mixed01In, TARGET_FILE), mixed01Out);
  const mixed10In = prefix + rec0New.replace(/\n/g, "\r\n") + interior + rec1New + suffix;
  const mixed10Out = prefix + rec0Old.replace(/\n/g, "\r\n") + interior + rec1Old + suffix;
  assert.equal(voiceStudioCueIntegrationHistoricalSource(mixed10In, TARGET_FILE), mixed10Out);
});

test("rejects missing, out-of-order, changed, duplicate, opposite-EOL, and mixed-EOL records", () => {
  const cases = [
    rec1New,
    rec0New,
    rec1New + "\n" + rec0New,
    currentLf.replace(rec0New, () => rec0New.replace("voiceStudioCueSheetHydrationEpoch", "otherEpoch")),
    currentLf.replace(rec1New, () => rec1New.replace("setActionBusy(action, route, true);", "setOtherBusy(action, route, true);")),
    rec0New + "\n" + currentLf,
    currentLf + "\n" + rec1New,
    rec0New.replace(/\n/g, "\r\n") + "\n" + currentLf,
    currentLf + "\n" + rec1New.replace(/\n/g, "\r\n"),
    currentLf.replace(rec0New, () => rec0New.replace("\n", "\r\n")),
    currentLf.replace(rec1New, () => rec1New.replace("\n", "\r\n"))
  ];
  for (const sample of cases) {
    assert.throws(() => voiceStudioCueIntegrationHistoricalSource(sample, TARGET_FILE), assert.AssertionError);
  }
});

test("rejects detached owned cue calls, changed keys, changed fallbacks, and altered null guard", () => {
  const cases = [
    currentLf + '\nvoiceStudioFeedbackText("cueSelectionInvalid", "Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.");\n',
    currentLf + '\nvoiceStudioFeedbackText("cueUnavailable", "Chưa tải được bảng nhịp đọc. Hãy thử lại.");\n',
    currentLf + '\nvoiceStudioFeedbackText("cueReady", "Đã hiển thị bảng nhịp đọc.");\n',
    currentLf + "\nconst result = await hydrateVoiceCueSheet(vaultId, scriptId);\n",
    currentLf.replace(rec0New, () => rec0New.replace('"cueSelectionInvalid"', '"cueSelectionInvalidX"')),
    currentLf.replace(rec0New, () => rec0New.replace('"cueUnavailable"', '"cueUnavailableX"')),
    currentLf.replace(rec1New, () => rec1New.replace('"cueReady"', '"cueReadyX"')),
    currentLf.replace(rec0New, () => rec0New.replace("Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.", "Khác 1")),
    currentLf.replace(rec0New, () => rec0New.replace("Chưa tải được bảng nhịp đọc. Hãy thử lại.", "Khác 2")),
    currentLf.replace(rec1New, () => rec1New.replace("Đã hiển thị bảng nhịp đọc.", "Khác 3")),
    currentLf.replace(rec1New, () => rec1New.replace("if (!result) return;", "if (result === null) return;")),
    currentLf.replace(rec1New, () => rec1New.replace("if (!result) return;\n", "")),
    currentLf.replace(rec1New, () =>
      rec1New
        .replace("const result = await hydrateVoiceCueSheet(vaultId, scriptId);", "const cue = await hydrateVoiceCueSheet(vaultId, scriptId);")
        .replace("if (!result) return;", "if (!cue) return;")
    )
  ];
  for (const sample of cases) {
    assert.throws(() => voiceStudioCueIntegrationHistoricalSource(sample, TARGET_FILE), assert.AssertionError);
  }
});
