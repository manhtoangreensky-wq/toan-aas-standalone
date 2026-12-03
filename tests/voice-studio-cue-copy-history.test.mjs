import test from "node:test";
import assert from "node:assert/strict";
import { I18N_FILE, RECORDS, voiceStudioCueCopyHistoricalSource } from "./helpers/voice-studio-cue-copy-historical.mjs";

const OWNER = "  const VOICE_STUDIO_UI_COPY_ROWS = [";
const R1 = '    ["feedback.cueReady","Đã hiển thị bảng nhịp đọc.","Reading timing guide is ready.","已显示朗读节奏指南。"],';
const R2 = '    ["feedback.cueUnavailable","Chưa tải được bảng nhịp đọc. Hãy thử lại.","Couldn\'t load the reading timing guide. Please try again.","未能加载朗读节奏指南，请重试。"],';
const R3 = '    ["feedback.cueSelectionInvalid","Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.","The profile or script is invalid. Please reload the page.","档案或台词无效，请刷新页面。"],';
const FILTERED = '    ["feedback.filtered","Đã áp dụng bộ lọc.","Filters applied.","已应用筛选条件。"],';
const UNRELATED = '    ["feedback.saved","Đã lưu thay đổi.","Changes saved.","已保存更改。"],';

test("records constant exposes three frozen cue copy entries", () => {
  assert.equal(I18N_FILE, "static/portal/portal-i18n.js");
  assert.equal(Object.isFrozen(RECORDS), true);
  assert.equal(RECORDS.length, 3);
  assert.deepEqual(RECORDS.map((r) => r.key), ["feedback.cueReady", "feedback.cueUnavailable", "feedback.cueSelectionInvalid"]);
});

test("peels exact 3 new rows at owner/anchor in LF and CRLF", () => {
  const inputLf = `${OWNER}\n${R1}\n${R2}\n${R3}\n${FILTERED}\n${UNRELATED}\n  ];\n`;
  const expectedLf = `${OWNER}\n${FILTERED}\n${UNRELATED}\n  ];\n`;
  assert.equal(voiceStudioCueCopyHistoricalSource(inputLf, I18N_FILE), expectedLf);
  const inputCrlf = `${OWNER}\r\n${R1}\r\n${R2}\r\n${R3}\r\n${FILTERED}\r\n${UNRELATED}\r\n  ];\r\n`;
  const expectedCrlf = `${OWNER}\r\n${FILTERED}\r\n${UNRELATED}\r\n  ];\r\n`;
  assert.equal(voiceStudioCueCopyHistoricalSource(inputCrlf, I18N_FILE), expectedCrlf);
});

test("preserves unknown prefix/suffix and mixed EOL outside block", () => {
  const prefix = '// header\r\nconst RE = /["\']/g;\r\n';
  const suffix = `\n${UNRELATED}\r\n  ];\n// footer\r\n`;
  const input = `${prefix}${OWNER}\n${R1}\n${R2}\n${R3}\n${FILTERED}${suffix}`;
  const expected = `${prefix}${OWNER}\n${FILTERED}${suffix}`;
  assert.equal(voiceStudioCueCopyHistoricalSource(input, I18N_FILE), expected);
});

test("typeguards reject non-string source or file", () => {
  for (const bad of [null, undefined, 123, {}]) {
    assert.throws(() => voiceStudioCueCopyHistoricalSource(bad, I18N_FILE), TypeError);
    assert.throws(() => voiceStudioCueCopyHistoricalSource("", bad), TypeError);
  }
});

test("foreign file and no-signal / all-old / standalone strings return byte-exact identity", () => {
  const partialNoise = `${OWNER}\n${R1}\n${FILTERED}\n`;
  for (const foreign of ["static/portal/portal.js", "other.js", ""]) {
    assert.equal(voiceStudioCueCopyHistoricalSource(partialNoise, foreign), partialNoise);
  }
  const allOld = [
    '// note "Đã hiển thị bảng nhịp đọc."',
    'const STANDALONE_A = "Chưa tải được bảng nhịp đọc. Hãy thử lại.";',
    'const STANDALONE_B = "Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.";',
    `${OWNER}`,
    `${FILTERED}`,
    '    ["feedback.cueExtra","Đã hiển thị bảng nhịp đọc.","Other EN.","其他。"],',
    '    ["other.notice","Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.","Different EN.","不同。"],',
    `${UNRELATED}`,
    "  ];",
  ].join("\n");
  assert.equal(voiceStudioCueCopyHistoricalSource(allOld, I18N_FILE), allOld);
});

test("partial cue copy sets fail in all three 2-of-3 combinations", () => {
  const cases = [
    `${OWNER}\n${R2}\n${R3}\n${FILTERED}\n`,
    `${OWNER}\n${R1}\n${R3}\n${FILTERED}\n`,
    `${OWNER}\n${R1}\n${R2}\n${FILTERED}\n`,
  ];
  for (const sample of cases) {
    assert.throws(() => voiceStudioCueCopyHistoricalSource(sample, I18N_FILE));
  }
});

test("duplicate cue copy rows fail in all three cases", () => {
  const cases = [
    `${OWNER}\n${R1}\n${R2}\n${R3}\n${FILTERED}\n${R1}\n`,
    `${OWNER}\n${R1}\n${R2}\n${R3}\n${FILTERED}\n${R2}\n`,
    `${OWNER}\n${R1}\n${R2}\n${R3}\n${FILTERED}\n${R3}\n`,
  ];
  for (const sample of cases) {
    assert.throws(() => voiceStudioCueCopyHistoricalSource(sample, I18N_FILE));
  }
});

test("changed row, wrong owner, and detached placements fail", () => {
  const changed = `${OWNER}\n    ["feedback.cueReady","Đã hiển thị bảng nhịp đọc!","Reading timing guide is ready.","已显示朗读节奏指南。"],\n${R2}\n${R3}\n${FILTERED}\n`;
  const wrongOwner = `  const OTHER_UI_COPY_ROWS = [\n${R1}\n${R2}\n${R3}\n${FILTERED}\n`;
  const detachedAfter = `${OWNER}\n${FILTERED}\n${R1}\n${R2}\n${R3}\n`;
  const detachedSplit = `${OWNER}\n${R1}\n${R2}\n${UNRELATED}\n${R3}\n${FILTERED}\n`;
  const detachedNoAnchor = `${OWNER}\n${R1}\n${R2}\n${R3}\n${UNRELATED}\n`;
  for (const sample of [changed, wrongOwner, detachedAfter, detachedSplit, detachedNoAnchor]) {
    assert.throws(() => voiceStudioCueCopyHistoricalSource(sample, I18N_FILE));
  }
});

test("tuples with changed key, spacing, or JSON unicode escapes keeping 3 new values fail", () => {
  const changedKey = `${OWNER}\n    ["feedback.cueReadyAlt","Đã hiển thị bảng nhịp đọc.","Reading timing guide is ready.","已显示朗读节奏指南。"],\n${R2}\n${R3}\n${FILTERED}\n`;
  const changedSpace = `${OWNER}\n    [ "feedback.cueReady", "Đã hiển thị bảng nhịp đọc.", "Reading timing guide is ready.", "已显示朗读节奏指南。" ],\n${R2}\n${R3}\n${FILTERED}\n`;
  const unicodeEscaped = `${OWNER}\n    ["feedback.cueReady","\\u0110\\u00e3 hi\\u1ec3n th\\u1ecb b\\u1ea3ng nh\\u1ecbp \\u0111\\u1ecdc.","Reading timing guide is ready.","\\u5df2\\u663e\\u793a\\u6717\\u8bfb\\u8282\\u594f\\u6307\\u5357\\u3002"],\n${R2}\n${R3}\n${FILTERED}\n`;
  const keyAndEscapeOutside = `${OWNER}\n${FILTERED}\n  [ "custom.cue", "\\u0110\\u00e3 hi\\u1ec3n th\\u1ecb b\\u1ea3ng nh\\u1ecbp \\u0111\\u1ecdc.", "Reading timing guide is ready.", "\\u5df2\\u663e\\u793a\\u6717\\u8bfb\\u8282\\u594f\\u6307\\u5357\\u3002" ],\n`;
  for (const sample of [changedKey, changedSpace, unicodeEscaped, keyAndEscapeOutside]) {
    assert.throws(() => voiceStudioCueCopyHistoricalSource(sample, I18N_FILE));
  }
});
