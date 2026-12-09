import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { voiceUploadSelectionHistoricalSource as inverse } from "./helpers/voice-upload-selection-historical.mjs";
import { musicUploadCopilotHistoricalSource } from "./helpers/music-upload-copilot-historical.mjs";
import { voiceMusicUiHistoricalSource } from "./helpers/voice-music-ui-historical.mjs";
import { voiceStudioDetailClarityHistoricalSource } from "./helpers/voice-studio-detail-clarity-historical.mjs";
import { voiceStudioDetailLabelHistoricalSource } from "./helpers/voice-studio-detail-label-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_SHA = "ebd5a96712529995b062655d31f922529fc7e8a2";
const PORTAL_FILE = "static/portal/portal.js";
const I18N_FILE = "static/portal/portal-i18n.js";
const FAIL_RE = /Unreviewed voice upload selection history/;
const sha = value => createHash("sha256").update(value, "utf8").digest("hex");
const SUBDUB_FALLBACK_MARKER = "    const extensionBalanceFallback = {";
const SUBDUB_BANNER_MARKER = "    const extensionBannerHtml = `";
const SUBDUB_BALANCE_NEW = '<span>${safeText(extensionBalanceFallback)}</span>';
const SUBDUB_BALANCE_OLD = '<span>${safeText(uiText("subdubExtensionUi.balanceBody", "Cần tài khoản đã nạp Xu để sử dụng dịch trực tiếp."))}</span>';
const stripSubdubFallback = source => {
  if (!source.includes(SUBDUB_FALLBACK_MARKER)) return source;
  const start = source.indexOf(SUBDUB_FALLBACK_MARKER);
  const banner = source.indexOf(SUBDUB_BANNER_MARKER, start);
  assert.ok(banner > start);
  const suffix = source.slice(banner).replace(SUBDUB_BALANCE_NEW, SUBDUB_BALANCE_OLD);
  assert.notEqual(suffix, source.slice(banner));
  return source.slice(0, start) + suffix;
};
const readRaw = file => stripSubdubFallback(voiceMusicUiHistoricalSource(voiceStudioDetailLabelHistoricalSource(voiceStudioDetailClarityHistoricalSource(musicUploadCopilotHistoricalSource(fs.readFileSync(path.join(ROOT, file), "utf8"), file), file), file), file));
const readBaseLF = file => execFileSync("git", ["show", `${BASE_SHA}:${file}`], {
  cwd: ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024,
}).replace(/\r\n/g, "\n");
const assertSame = (actual, expected, label = "source") => {
  assert.equal(sha(actual), sha(expected), `${label} sha256 mismatch`);
  assert.ok(actual === expected, `${label} equality mismatch`);
};

const rawPortal = readRaw(PORTAL_FILE);
const rawI18n = readRaw(I18N_FILE);
const currPortalLF = rawPortal.replace(/\r\n/g, "\n");
const currI18nLF = rawI18n.replace(/\r\n/g, "\n");
const basePortalLF = readBaseLF(PORTAL_FILE);
const baseI18nLF = readBaseLF(I18N_FILE);
const currPortalCRLF = currPortalLF.replace(/\n/g, "\r\n");
const basePortalCRLF = basePortalLF.replace(/\n/g, "\r\n");
const currI18nCRLF = currI18nLF.replace(/\n/g, "\r\n");
const baseI18nCRLF = baseI18nLF.replace(/\n/g, "\r\n");

const PORTAL_PREV = "        helpKey: field.help ? `voiceUi.field.${field.name}.help` : undefined,\n";
const PORTAL_INS = '        stagedHelpKey: field.type === "file" ? "voiceUi.form.staged" : undefined,\n';
const PORTAL_NEXT = '        checkboxLabelKey: field.type === "checkbox" ? "voiceUi.field.consent.confirm" : undefined,\n';
const I18N_INS = '    ["form.staged","Đã chọn {count} tệp. Bạn không cần chọn lại khi tiếp tục.","Files selected: {count}. You do not need to select them again to continue.","已选择 {count} 个文件。继续时无需重新选择。"],\n';
const I18N_NEXT = '    ["form.textCount","{words} từ · {characters} ký tự","{words} words · {characters} characters","{words} 个词段 · {characters} 个字符"],\n';

test("1. current app files and independent git BASE hashes match reviewed 06 insertions", () => {
  assert.equal(sha(basePortalLF), "3505df3b9e2cf991f97a2380364ceebab7f624795f2305fe085d62a6769a4b44");
  assert.equal(sha(currPortalLF), "94a8d5c8fee91dffe238eb15e192926ca2a808280eddb9c33e63ca0d360f5e64");
  assert.equal(sha(baseI18nLF), "9cc0380c5b82ca003255951eb0c1312fe936abcef04489b17bdbd2701f52f72a");
  assert.equal(sha(currI18nLF), "06c57f7ed40931c4ad6dabb0d282d2961a18a17df0c412434396e073f7c70fc4");
  assert.equal(currPortalLF.split(PORTAL_PREV + PORTAL_INS + PORTAL_NEXT).length - 1, 1);
  assert.equal(basePortalLF.split(PORTAL_PREV + PORTAL_NEXT).length - 1, 1);
  assert.equal(basePortalLF.includes(PORTAL_INS), false);
  assert.equal(currI18nLF.split(I18N_INS + I18N_NEXT).length - 1, 1);
  assert.equal(baseI18nLF.split(I18N_NEXT).length - 1, 1);
  assert.equal(baseI18nLF.includes(I18N_INS), false);
});

test("2. complete current portal.js and portal-i18n.js invert cleanly to git BASE in raw, LF, and CRLF", () => {
  assertSame(inverse(rawPortal, PORTAL_FILE), rawPortal.includes("\r\n") ? basePortalCRLF : basePortalLF, "raw portal");
  assertSame(inverse(currPortalLF, PORTAL_FILE), basePortalLF, "LF portal");
  assertSame(inverse(currPortalCRLF, PORTAL_FILE), basePortalCRLF, "CRLF portal");
  assertSame(inverse(rawI18n, I18N_FILE), rawI18n.includes("\r\n") ? baseI18nCRLF : baseI18nLF, "raw i18n");
  assertSame(inverse(currI18nLF, I18N_FILE), baseI18nLF, "LF i18n");
  assertSame(inverse(currI18nCRLF, I18N_FILE), baseI18nCRLF, "CRLF i18n");
});

test("3. old BASE, pre-epoch, unrelated short-key comments, and foreign rows stay exact identity", () => {
  const foreignRows = '  const OTHER_COPY_ROWS = [\n    ["form.staged__FOREIGN__","EN","ZH"],\n  ];\n';
  for (const input of [
    basePortalLF, basePortalCRLF, "", "const older = true;\n", "const older = true;\r\n",
    basePortalLF + "\r\n// MIXED\r\n", basePortalCRLF + "\n// MIXED\n", basePortalLF + "\r",
    "// stagedHelpKey\n" + basePortalLF, basePortalLF + "\n// voiceUi.form.staged\n",
    basePortalLF.replace("\n    }\n    if (videoTask) {", () => "\n    }\n    if (voiceTask) {\n      const oldOnly = true;\n    }\n    if (videoTask) {"),
  ]) assertSame(inverse(input, PORTAL_FILE), input, "portal identity");
  for (const input of [
    baseI18nLF, baseI18nCRLF, "", "const older = true;\n",
    baseI18nLF + "\r\n// MIXED\r\n", baseI18nCRLF + "\n// MIXED\n", baseI18nLF + "\r",
    "// form.staged\n" + baseI18nLF, baseI18nLF + "\n// voiceUi.form.staged\n",
    foreignRows, foreignRows + baseI18nLF, baseI18nLF + "\n  const VOICE_UI_COPY_ROWS = [",
  ]) assertSame(inverse(input, I18N_FILE), input, "i18n identity");
});

test("4. non-string source guard fails closed and foreign files preserve exact identity", () => {
  for (const bad of [null, undefined, 42, true, {}, [], Buffer.from(currPortalLF), new String(currPortalLF)]) {
    assert.throws(() => inverse(bad, PORTAL_FILE), FAIL_RE);
    assert.throws(() => inverse(bad, I18N_FILE), FAIL_RE);
    assert.throws(() => inverse(bad, "static/portal/integration.js"), FAIL_RE);
  }
  const brokenPortal = currPortalLF.replace(PORTAL_INS, () => "        stagedHelpKey: broken\n");
  const brokenI18n = currI18nLF.replace(I18N_INS, () => '    ["form.staged","broken"],\n');
  for (const foreignFile of [
    "static/portal/integration.js", "./static/portal/portal.js", "static\\portal\\portal.js",
    "./static/portal/portal-i18n.js", "static\\portal\\portal-i18n.js", "static/portal/portal.js.bak", "",
  ]) {
    assertSame(inverse(currPortalLF, foreignFile), currPortalLF, foreignFile);
    assertSame(inverse(brokenPortal, foreignFile), brokenPortal, foreignFile);
    assertSame(inverse(currI18nLF, foreignFile), currI18nLF, foreignFile);
    assertSame(inverse(brokenI18n, foreignFile), brokenI18n, foreignFile);
  }
});

test("5. wrappers, outer mixed EOL, unchanged adjacent lines, and idempotence preserve bytes", () => {
  const preLF = "// PRE \u00e9\n", postLF = "\n// POST \u4e2d\n";
  const preCRLF = "// PRE \u00e9\r\n", postCRLF = "\r\n// POST \u4e2d\r\n";
  for (const [file, curLF, baseLF, curCRLF, baseCRLF] of [
    [PORTAL_FILE, currPortalLF, basePortalLF, currPortalCRLF, basePortalCRLF],
    [I18N_FILE, currI18nLF, baseI18nLF, currI18nCRLF, baseI18nCRLF],
  ]) {
    for (const [input, expected] of [
      [preLF + curLF + postLF, preLF + baseLF + postLF], [preCRLF + curCRLF + postCRLF, preCRLF + baseCRLF + postCRLF],
      [preCRLF + curLF + postCRLF, preCRLF + baseLF + postCRLF], [preLF + curCRLF + postLF, preLF + baseCRLF + postLF],
      [curLF + "\r\n// MIXED\r\n", baseLF + "\r\n// MIXED\r\n"], [curCRLF + "\n// MIXED\n", baseCRLF + "\n// MIXED\n"],
    ]) {
      const once = inverse(input, file);
      assertSame(once, expected, file + " wrapped");
      assertSame(inverse(once, file), once, file + " idempotent");
    }
  }
  assert.equal(inverse(currPortalLF, PORTAL_FILE).includes(PORTAL_PREV + PORTAL_NEXT), true);
  assert.equal(inverse(currI18nLF, I18N_FILE).includes(I18N_NEXT), true);
});

test("6. portal.js rejects mutated, duplicate, partial, misplaced, wrong-owner, and mixed-EOL vectors", () => {
  const voiceIdx = currPortalLF.indexOf("    if (voiceTask) {");
  const voiceClose = currPortalLF.indexOf("\n    }\n    if (videoTask) {", voiceIdx);
  const insIdx = currPortalLF.indexOf(PORTAL_INS);
  const imageHelp = "        helpKey: field.help ? `imageUi.field.${field.name}.help` : undefined,\n";
  for (const rep of [
    PORTAL_INS.replace("stagedHelpKey:", "stagedHelp:"), PORTAL_INS.replace('"voiceUi.form.staged"', '"voiceUi.form.staged!"'),
    PORTAL_INS.replace('"voiceUi.form.staged"', '"voiceUi.form.other"'), PORTAL_INS.replace('field.type === "file"', 'field.type === "audio"'),
    PORTAL_INS.replace("undefined,\n", "undefined\n"), PORTAL_INS.replace("undefined,\n", "undefined, \n"),
    PORTAL_INS.replace("        stagedHelpKey:", "        // stagedHelpKey:"), '        stagedHelpKey: field.type === "file"\n',
    PORTAL_INS + PORTAL_INS, PORTAL_INS + PORTAL_INS.replace("staged", "staged2"),
    PORTAL_INS.replace(/\n/g, "\r\n"), PORTAL_INS + "// INNER_MIXED\r\n",
  ]) assert.throws(() => inverse(currPortalLF.replace(PORTAL_INS, () => rep), PORTAL_FILE), FAIL_RE);
  for (const bad of [
    currPortalCRLF.replace(PORTAL_INS.replace(/\n/g, "\r\n"), () => PORTAL_INS),
    currPortalLF.replace(PORTAL_INS + PORTAL_NEXT, () => PORTAL_NEXT + PORTAL_INS),
    currPortalLF.slice(0, insIdx + PORTAL_INS.length), currPortalLF.slice(0, voiceClose), currPortalLF.slice(0, voiceClose + 6),
    currPortalLF + "\r", PORTAL_INS, basePortalLF + "\n" + PORTAL_INS,
    basePortalLF.replace(imageHelp, () => imageHelp + PORTAL_INS),
    basePortalLF.replace(PORTAL_PREV + PORTAL_NEXT, () => PORTAL_PREV + '        stagedHelpKey: "x",\n' + PORTAL_NEXT),
    currPortalLF.replace("\n    }\n    if (videoTask) {", () => "\n    }\n    if (voiceTask) {\n      const dup = 1;\n    }\n    if (videoTask) {"),
  ]) assert.throws(() => inverse(bad, PORTAL_FILE), FAIL_RE);
});

test("7. portal-i18n.js rejects mutated, duplicate, partial, misplaced, wrong-owner, and mixed-EOL vectors", () => {
  const ownerStart = currI18nLF.indexOf("\n  const VOICE_UI_COPY_ROWS = [") + 1;
  const closeAt = currI18nLF.indexOf("\n  ];", currI18nLF.indexOf(I18N_INS));
  for (const rep of [
    I18N_INS.replace('"form.staged"', '"form.staged!"'), I18N_INS.replace("tiếp tục.", "tiếp tục!"),
    I18N_INS.replace("continue.", "continue!"), I18N_INS.replace("选择。", "选择！"),
    I18N_INS.replace("],\n", "]\n"), I18N_INS.slice(0, -1), I18N_INS.slice(0, -1) + " \n", I18N_INS.slice(1),
    I18N_INS.replace("    [", "    // ["), '    ["form.s\n', I18N_INS + I18N_INS,
    I18N_INS + I18N_INS.replace("continue.", "continue!"), I18N_INS.replace(/\n/g, "\r\n"), I18N_INS + "// INNER_MIXED\r\n",
  ]) assert.throws(() => inverse(currI18nLF.replace(I18N_INS, () => rep), I18N_FILE), FAIL_RE);
  for (const bad of [
    currI18nCRLF.replace(I18N_INS.replace(/\n/g, "\r\n"), () => I18N_INS),
    currI18nLF.replace(I18N_INS + I18N_NEXT, () => I18N_NEXT + I18N_INS),
    currI18nLF.replace(I18N_NEXT, () => I18N_NEXT.replace("từ", "từ!")),
    currI18nLF.slice(0, currI18nLF.indexOf(I18N_INS) + 12), currI18nLF.slice(0, closeAt),
    currI18nLF.slice(0, closeAt) + "\r\n  ];" + currI18nLF.slice(closeAt + 5), currI18nLF + "\r",
    I18N_INS, baseI18nLF + "\n" + I18N_INS, '  const OTHER_COPY_ROWS = [\n' + I18N_INS + '  ];\n',
    '  const OTHER_COPY_ROWS = [\n' + I18N_INS.replace("tiếp tục.", "tiếp tục!") + '  ];\n',
    currI18nLF + "\n" + currI18nLF.slice(ownerStart, closeAt + 5) + "\n", currI18nLF + "\n  const VOICE_UI_COPY_ROWS = [",
    baseI18nLF.replace(I18N_NEXT, () => '    ["form.s\n' + I18N_NEXT),
    baseI18nLF.replace(I18N_NEXT, () => "    // Files selected: {count}. You do not need to select them again to continue.\n" + I18N_NEXT),
  ]) assert.throws(() => inverse(bad, I18N_FILE), FAIL_RE);
});

test("8. stateless interleaved valid inputs and repeated invalid after valid never cache", () => {
  const valid = [
    [currPortalLF, PORTAL_FILE, basePortalLF], [basePortalLF, PORTAL_FILE, basePortalLF],
    [currPortalCRLF, PORTAL_FILE, basePortalCRLF], ["// W\n" + currPortalLF, PORTAL_FILE, "// W\n" + basePortalLF],
    [currI18nLF, I18N_FILE, baseI18nLF], [baseI18nLF, I18N_FILE, baseI18nLF],
    [currI18nCRLF, I18N_FILE, baseI18nCRLF], [("x" + currI18nLF).slice(1), I18N_FILE, baseI18nLF],
  ];
  for (const idx of [0, 4, 1, 5, 2, 6, 3, 7, 0, 4, 2, 7]) {
    assertSame(inverse(valid[idx][0], valid[idx][1]), valid[idx][2], `seq-${idx}`);
  }
  const badPortal = currPortalLF.replace(PORTAL_INS, () => PORTAL_INS.replace('staged"', 'staged!"'));
  const badI18n = currI18nLF.replace(I18N_INS, () => I18N_INS.replace("continue.", "continue!"));
  for (const [bad, file, okIn, okOut] of [
    [badPortal, PORTAL_FILE, currPortalLF, basePortalLF], [badI18n, I18N_FILE, currI18nLF, baseI18nLF],
  ]) {
    assertSame(inverse(okIn, file), okOut, "before invalid");
    assert.throws(() => inverse(bad, file), FAIL_RE);
    assert.throws(() => inverse(bad, file), FAIL_RE);
    assertSame(inverse(okIn, file), okOut, "after invalid");
    assert.throws(() => inverse(bad, file), FAIL_RE);
  }
});
