// Finite historical compatibility adapter for STEP6-FINAL-LOCALE-AX/C12-RESUME-COPY. Never loaded by the app.
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { applyVoiceVaultDuplicateDestinationHistorical } from "./voice-vault-duplicate-destination-historical.mjs";
import { applyVoiceScriptHistoryHistorical } from "./voice-script-history-historical.mjs";
export const SCHEMA_VERSION = "c12-resume-copy-history.v1";
export const SPEC_ID = "STEP6-FINAL-LOCALE-AX/C12-RESUME-COPY";
export const BASE_SHA = "d9675fdf93977195a7caecf765d4cec6de1c8975";
export const APPLICATION_PROPOSAL_SHA256 = "0804cee7c5dcf421d84946fffd94d827a5b792fd5a4bc019c9c951681ba0d403";
export const FIXTURE_FILE = "tests/fixtures/workspace-draft-resume-copy-history.json";
export const FIXTURE_SHA256 = "0ffb3ef45219c838cb523a3a2757e00dde00e90637fa4f49edb009e4478850ef";
export const FAIL = "Unreviewed workspace draft resume copy";

const INTEGRATION_FILE = "static/portal/integration.js";
const I18N_FILE = "static/portal/portal-i18n.js";

const HELPER_BEFORE = [
  "  function workspaceDraftText(key, fallback) {",
  "    const i18n = window.TOANAASI18n;",
  "    const fullKey = `workspaceDrafts.save.${key}`;",
  '    return i18n && typeof i18n.t === "function" && typeof i18n.has === "function" && i18n.has(fullKey)',
  "      ? i18n.t(fullKey) : fallback;",
  "  }",
].join("\n") + "\n";

const HELPER_AFTER = HELPER_BEFORE + "\n" + [
  "  function workspaceDraftResumeText(key, fallback) {",
  "    const i18n = window.TOANAASI18n;",
  "    const fullKey = `workspaceDrafts.resume.${key}`;",
  '    return i18n && typeof i18n.t === "function" && typeof i18n.has === "function" && i18n.has(fullKey)',
  "      ? i18n.t(fullKey) : fallback;",
  "  }",
].join("\n") + "\n";

const INVALID_ID_HEAD = [
  '      if (action === "workspace-draft-resume") {',
  "        const resumeEpoch = ++workspaceDraftResumeRequestEpoch;",
  '        const draftId = String((detail && detail.workspaceDraftId) || "").trim();',
].join("\n") + "\n";

const COPY_VI = Object.freeze([
  "Không tìm thấy bản nháp hợp lệ. Vui lòng mở lại bản nháp và thử lại.",
  "Không thể mở bản nháp này bằng công cụ hiện tại.",
  "Bản nháp này không có nội dung phù hợp để mở lại.",
  "Đã mở lại bản nháp. Vui lòng chọn lại tệp, xem lại báo giá và kiểm tra lại các lựa chọn trước khi tiếp tục. Việc xử lý chưa tự động bắt đầu.",
]);

const DICTIONARY_AFTER = [
  "  const WORKSPACE_DRAFT_RESUME_COPY_ROWS = [",
  `    ["invalidId", "${COPY_VI[0]}", "Unable to find a valid draft. Please reopen the draft and try again.", "未找到有效的草稿。请重新打开草稿后再试。"],`,
  `    ["featureMismatch", "${COPY_VI[1]}", "This draft cannot be opened with the current tool.", "无法使用当前工具打开此草稿。"],`,
  `    ["restoreEmpty", "${COPY_VI[2]}", "This draft has no suitable content to reopen.", "此草稿没有适合重新打开的内容。"],`,
  `    ["resumed", "${COPY_VI[3]}", "This draft has been reopened. Please select your files again, review the pricing, and check your choices before continuing. Processing has not started automatically.", "草稿已重新打开。继续前请重新选择文件、查看报价并检查各项选择。处理尚未自动开始。"]`,
  "  ];",
  '  ["vi", "en", "zh"].forEach((locale, index) => {',
  "    WORKSPACE_DRAFT_RESUME_COPY_ROWS.forEach((row) => { MESSAGES[locale][`workspaceDrafts.resume.${row[0]}`] = row[index + 1]; });",
  "  });",
  "",
  "  verifyEqualKeysets();",
].join("\n") + "\n";

export const FILE_PINS = Object.freeze([
  Object.freeze({
    file: INTEGRATION_FILE,
    base_source_lf_sha256: "8b3a27303ef97830654b8e26d05fb136a40733fb6033316843219db8b0756e56",
    candidate_source_lf_sha256: "756dca6bc2f2c0cbe9552320024c490c7d7b3d5f81a8867f5b252e1a0e0b47fd",
    record_ids: Object.freeze([
      "C12-resume-helper",
      "C12-resume-invalid-id",
      "C12-resume-feature-mismatch",
      "C12-resume-restore-first",
      "C12-resume-restore-final",
      "C12-resume-success",
    ]),
  }),
  Object.freeze({
    file: I18N_FILE,
    base_source_lf_sha256: "a7786e2c5b4a960132f56ccc71f5b66eb5ccacedbc6b56828bd3a1fa636635c2",
    candidate_source_lf_sha256: "5255288ce281581c7d246efb8a8912913a25dac37d6b25622eaa300ff5b35197",
    record_ids: Object.freeze(["C12-resume-dictionary"]),
  }),
]);

export const RECORDS = Object.freeze([
  Object.freeze({
    id: "C12-resume-helper",
    file: INTEGRATION_FILE,
    before: HELPER_BEFORE,
    after: HELPER_AFTER,
    before_sha256: "a1abe5a1c26635a095359bbb379e3094841f2fca217929c9fada15ffd8017b98",
    after_sha256: "e92a1c96c79f6df64cbb92345029ce19f777056465cb281d2aebebff9832896f",
  }),
  Object.freeze({
    id: "C12-resume-invalid-id",
    file: INTEGRATION_FILE,
    before: INVALID_ID_HEAD + '        if (!validWorkspaceDraftId(draftId)) throw new Error("Mã bản nháp không hợp lệ.");\n',
    after: INVALID_ID_HEAD + `        if (!validWorkspaceDraftId(draftId)) throw new Error(workspaceDraftResumeText("invalidId", "${COPY_VI[0]}"));\n`,
    before_sha256: "352608d1afcb2f75d5a066f8d7a0c2cb8518d79dfd255365eada8df71cfebb6b",
    after_sha256: "17012d78542b88c84ce62bc1caa15ce98db16f258b3e8be337abdfe1f893182a",
  }),
  Object.freeze({
    id: "C12-resume-feature-mismatch",
    file: INTEGRATION_FILE,
    before: '            throw new Error("Bản nháp không còn khớp workflow Web đã đăng ký.");\n',
    after: `            throw new Error(workspaceDraftResumeText("featureMismatch", "${COPY_VI[1]}"));\n`,
    before_sha256: "1e497176b0ed68152a16daef05bd6b05e52d06a0cf9799d5551a20fa11ef29e1",
    after_sha256: "daf1bae677179c96545c5730fe965e1466c0a0439d366fc48f6b087a674f32a7",
  }),
  Object.freeze({
    id: "C12-resume-restore-first",
    file: INTEGRATION_FILE,
    before: '          if (!restored) throw new Error("Bản nháp không có trường an toàn để đưa trở lại form.");\n',
    after: `          if (!restored) throw new Error(workspaceDraftResumeText("restoreEmpty", "${COPY_VI[2]}"));\n`,
    before_sha256: "95e1ace015f1bd685459e606eecb835236763e05282ed737353db839ab2064d4",
    after_sha256: "e82d571203e8a84ab09d3c0d7b4f7c7756ed49ef3603254e9ddc6210ce687c6a",
  }),
  Object.freeze({
    id: "C12-resume-restore-final",
    file: INTEGRATION_FILE,
    before: '          if (!reapplied) throw new Error("Bản nháp không có trường an toàn để đưa trở lại form.");\n',
    after: `          if (!reapplied) throw new Error(workspaceDraftResumeText("restoreEmpty", "${COPY_VI[2]}"));\n`,
    before_sha256: "7426b3c3036ba5f98e208fe837042e0dbacc9c1c4400a9532baeea142a4ea59d",
    after_sha256: "99ef945801732133763632fdd235b7805c8a24c66d03ddb6de6724a6f33e07b7",
  }),
  Object.freeze({
    id: "C12-resume-success",
    file: INTEGRATION_FILE,
    before: '          toast("Đã đưa brief Web trở lại form. Tệp, upload, quote và lựa chọn canonical cần được chọn/kiểm tra lại.");\n',
    after: `          toast(workspaceDraftResumeText("resumed", "${COPY_VI[3]}"));\n`,
    before_sha256: "7fc548b065ec34975594c0d31b8fbd2f6b6d3a122f96831cc56fbb52480979c3",
    after_sha256: "15de386e4f857fc609661377a82c86532b45352fca2fb82c9e6e0dbbdcbadf9e",
  }),
  Object.freeze({
    id: "C12-resume-dictionary",
    file: I18N_FILE,
    before: "  verifyEqualKeysets();\n",
    after: DICTIONARY_AFTER,
    before_sha256: "56ac8d9aec78a68e02530522fdfe05e7a4f1830560fc6e7236827a9338f31018",
    after_sha256: "7cb2a630f0087ed7d895633338705d7d2cfd5905bf163ee4f9265cc1f22efad7",
  }),
]);

const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");
const toCrlf = (text) => text.replace(/\n/g, "\r\n");

for (const rec of RECORDS) {
  assert.equal(rec.before.includes("\r"), false, `${FAIL}: ${rec.id} before must use LF`);
  assert.equal(rec.before.endsWith("\n"), true, `${FAIL}: ${rec.id} before must end with LF`);
  assert.equal(rec.after.includes("\r"), false, `${FAIL}: ${rec.id} after must use LF`);
  assert.equal(rec.after.endsWith("\n"), true, `${FAIL}: ${rec.id} after must end with LF`);
  assert.equal(sha256(rec.before), rec.before_sha256, `${FAIL}: ${rec.id} before sha256 mismatch`);
  assert.equal(sha256(rec.after), rec.after_sha256, `${FAIL}: ${rec.id} after sha256 mismatch`);
}

const RECORDS_BY_FILE = new Map(
  FILE_PINS.map((pin) => [pin.file, RECORDS.filter((rec) => rec.file === pin.file)]),
);

const OWNED_SIGNALS_BY_FILE = new Map([
  [INTEGRATION_FILE, [
    "workspaceDraftResumeText", "`workspaceDrafts.resume.${key}`",
    `("invalidId", "${COPY_VI[0]}"`, `("featureMismatch", "${COPY_VI[1]}"`,
    `("restoreEmpty", "${COPY_VI[2]}"`, `("resumed", "${COPY_VI[3]}"`,
    ...COPY_VI.map((s) => `"${s}")`), ...COPY_VI.map((s) => `"${s}";`),
  ]],
  [I18N_FILE, [
    "WORKSPACE_DRAFT_RESUME_COPY_ROWS", "`workspaceDrafts.resume.${row[0]}`",
    "workspaceDrafts.resume.invalidId", "workspaceDrafts.resume.featureMismatch",
    "workspaceDrafts.resume.restoreEmpty", "workspaceDrafts.resume.resumed",
    ...COPY_VI.map((s) => `"${s}", "`),
    "Unable to find a valid draft. Please reopen the draft and try again.",
    "This draft cannot be opened with the current tool.",
    "This draft has no suitable content to reopen.",
    "This draft has been reopened. Please select your files again, review the pricing, and check your choices before continuing. Processing has not started automatically.",
    "未找到有效的草稿。请重新打开草稿后再试。", "无法使用当前工具打开此草稿。",
    "此草稿没有适合重新打开的内容。", "草稿已重新打开。继续前请重新选择文件、查看报价并检查各项选择。处理尚未自动开始。",
  ]],
]);

function findOccurrences(text, sub) {
  const hits = [];
  let pos = 0;
  while (true) {
    const idx = text.indexOf(sub, pos);
    if (idx === -1) break;
    hits.push(idx);
    pos = idx + 1;
  }
  return hits;
}

function assertNoOwnedSignals(text, file, reason) {
  for (const signal of OWNED_SIGNALS_BY_FILE.get(file) || []) {
    if (text.includes(signal)) throw new Error(`${FAIL}: ${reason} in ${file}`);
  }
}

export function parsePinnedWorkspaceDraftResumeCopyFixture(raw) {
  if (typeof raw !== "string") throw new TypeError(`${FAIL}: fixture must be a string`);
  if (raw.includes("\r") || !raw.endsWith("\n")) throw new Error(`${FAIL}: fixture must use LF with trailing LF`);
  if (sha256(raw) !== FIXTURE_SHA256) throw new Error(`${FAIL}: fixture sha256 mismatch`);
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`${FAIL}: invalid fixture JSON`);
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error(`${FAIL}: fixture root must be an object`);
  }
  if (
    parsed.schema_version !== SCHEMA_VERSION ||
    parsed.spec_id !== SPEC_ID ||
    parsed.base_sha !== BASE_SHA ||
    parsed.application_proposal_sha256 !== APPLICATION_PROPOSAL_SHA256
  ) {
    throw new Error(`${FAIL}: fixture metadata mismatch`);
  }
  if (!Array.isArray(parsed.files) || parsed.files.length !== FILE_PINS.length) {
    throw new Error(`${FAIL}: fixture files length mismatch`);
  }
  for (let i = 0; i < FILE_PINS.length; i += 1) {
    const actual = parsed.files[i];
    const expected = FILE_PINS[i];
    if (
      !actual || typeof actual !== "object" ||
      actual.file !== expected.file ||
      actual.base_source_lf_sha256 !== expected.base_source_lf_sha256 ||
      actual.candidate_source_lf_sha256 !== expected.candidate_source_lf_sha256 ||
      !Array.isArray(actual.record_ids) ||
      actual.record_ids.length !== expected.record_ids.length ||
      actual.record_ids.some((id, j) => id !== expected.record_ids[j])
    ) {
      throw new Error(`${FAIL}: fixture file pin mismatch`);
    }
  }
  if (!Array.isArray(parsed.records) || parsed.records.length !== RECORDS.length) {
    throw new Error(`${FAIL}: fixture records length mismatch`);
  }
  for (let i = 0; i < RECORDS.length; i += 1) {
    const actual = parsed.records[i];
    const expected = RECORDS[i];
    if (
      !actual || typeof actual !== "object" ||
      actual.id !== expected.id || actual.file !== expected.file ||
      actual.before !== expected.before || actual.after !== expected.after ||
      actual.before_sha256 !== expected.before_sha256 ||
      actual.after_sha256 !== expected.after_sha256 ||
      sha256(actual.before) !== expected.before_sha256 ||
      sha256(actual.after) !== expected.after_sha256
    ) {
      throw new Error(`${FAIL}: fixture record pin mismatch`);
    }
  }
  return RECORDS;
}
export function applyWorkspaceDraftResumeCopyHistorical(source, file) {
  if (typeof source !== "string") throw new TypeError(`${FAIL}: source must be a string`);
  if (typeof file !== "string") throw new TypeError(`${FAIL}: file must be a string`);
  const records = RECORDS_BY_FILE.get(file);
  if (!records || source.length === 0) return source;
  source = applyVoiceScriptHistoryHistorical(source, file);
  source = applyVoiceVaultDuplicateDestinationHistorical(source, file);

  const hits = [];
  for (const rec of records) {
    const afterCrlf = toCrlf(rec.after);
    const lfHits = findOccurrences(source, rec.after);
    const crlfHits = findOccurrences(source, afterCrlf);
    const total = lfHits.length + crlfHits.length;
    if (total > 1) throw new Error(`${FAIL}: duplicate postimage for ${rec.id} in ${file}`);
    if (total === 1) {
      const isCrlf = crlfHits.length === 1;
      const afterStr = isCrlf ? afterCrlf : rec.after;
      const beforeStr = isCrlf ? toCrlf(rec.before) : rec.before;
      const start = isCrlf ? crlfHits[0] : lfHits[0];
      hits.push({ start, end: start + afterStr.length, before: beforeStr, isCrlf });
    }
  }

  if (hits.length === 0) {
    assertNoOwnedSignals(source, file, "unreviewed C12 delta");
    return source;
  }
  if (hits.length !== records.length) throw new Error(`${FAIL}: partial postimage in ${file}`);
  for (let i = 1; i < hits.length; i += 1) {
    if (hits[i].isCrlf !== hits[0].isCrlf) throw new Error(`${FAIL}: mixed EOL across owned records in ${file}`);
    if (hits[i - 1].end > hits[i].start) throw new Error(`${FAIL}: reordered or overlapping owned records in ${file}`);
  }

  let reverted = "";
  let cursor = 0;
  for (const hit of hits) {
    reverted += source.slice(cursor, hit.start) + hit.before;
    cursor = hit.end;
  }
  reverted += source.slice(cursor);
  assertNoOwnedSignals(reverted, file, "stray C12 delta");
  return reverted;
}
