// Finite historical compatibility adapter for STEP6-FINAL-LOCALE-AX/C12-RESUME-COPY dictionary snapshots. Never loaded by the app.
const FAIL = "Unreviewed workspace draft resume copy";
const PREFIX = "workspaceDrafts.resume.";

const COPY_ROWS = Object.freeze([
  Object.freeze({
    key: `${PREFIX}invalidId`,
    vi: "Không tìm thấy bản nháp hợp lệ. Vui lòng mở lại bản nháp và thử lại.",
    en: "Unable to find a valid draft. Please reopen the draft and try again.",
    zh: "未找到有效的草稿。请重新打开草稿后再试。",
  }),
  Object.freeze({
    key: `${PREFIX}featureMismatch`,
    vi: "Không thể mở bản nháp này bằng công cụ hiện tại.",
    en: "This draft cannot be opened with the current tool.",
    zh: "无法使用当前工具打开此草稿。",
  }),
  Object.freeze({
    key: `${PREFIX}restoreEmpty`,
    vi: "Bản nháp này không có nội dung phù hợp để mở lại.",
    en: "This draft has no suitable content to reopen.",
    zh: "此草稿没有适合重新打开的内容。",
  }),
  Object.freeze({
    key: `${PREFIX}resumed`,
    vi: "Đã mở lại bản nháp. Vui lòng chọn lại tệp, xem lại báo giá và kiểm tra lại các lựa chọn trước khi tiếp tục. Việc xử lý chưa tự động bắt đầu.",
    en: "This draft has been reopened. Please select your files again, review the pricing, and check your choices before continuing. Processing has not started automatically.",
    zh: "草稿已重新打开。继续前请重新选择文件、查看报价并检查各项选择。处理尚未自动开始。",
  }),
]);

const EXPECTED_KEYS = new Set(COPY_ROWS.map((row) => row.key));

function isSupportedLocale(locale) {
  return locale === "vi" || locale === "en" || locale === "zh";
}

function ownedObjectSignal(entry) {
  if (entry instanceof String && entry.valueOf().startsWith(PREFIX)) return entry.valueOf();
  if (typeof entry.key === "string" && entry.key.startsWith(PREFIX)) return entry.key;
  if (typeof entry[0] === "string" && entry[0].startsWith(PREFIX)) return entry[0];
  return Object.keys(entry).find((key) => key.startsWith(PREFIX)) || "";
}

/** Strip reviewed C12 workspaceDrafts.resume.* dictionary rows from a historical snapshot tuple list. */
export function workspaceDraftResumeCopyHistoricalSnapshot(entries, locale) {
  if (!Array.isArray(entries)) throw new TypeError(`${FAIL}: entries must be an array`);
  if (typeof locale !== "string") throw new TypeError(`${FAIL}: locale must be a string`);
  if (!isSupportedLocale(locale)) throw new RangeError(`${FAIL}: unsupported locale ${locale}`);

  const ownedHits = [];
  for (let i = 0; i < entries.length; i += 1) {
    const entry = entries[i];
    if (typeof entry === "string") {
      if (entry.startsWith(PREFIX)) throw new Error(`${FAIL}: invalid non-tuple snapshot entry ${entry}`);
      continue;
    }
    if (!Array.isArray(entry)) {
      if (entry && typeof entry === "object") {
        const ownedKey = ownedObjectSignal(entry);
        if (ownedKey) throw new Error(`${FAIL}: invalid non-tuple snapshot entry ${ownedKey}`);
      }
      continue;
    }
    const key = typeof entry[0] === "string" ? entry[0] : "";
    if (!key.startsWith(PREFIX)) continue;
    if (entry.length !== 2 || typeof entry[1] !== "string") {
      throw new Error(`${FAIL}: malformed snapshot entry for ${key}`);
    }
    if (!EXPECTED_KEYS.has(key)) {
      throw new Error(`${FAIL}: unexpected owned snapshot key ${key}`);
    }
    ownedHits.push({ index: i, key, value: entry[1] });
  }

  if (ownedHits.length === 0) return entries;
  if (ownedHits.length !== COPY_ROWS.length) {
    throw new Error(`${FAIL}: incomplete or duplicate snapshot group (${ownedHits.length}/${COPY_ROWS.length})`);
  }

  const startIndex = ownedHits[0].index;
  for (let i = 0; i < COPY_ROWS.length; i += 1) {
    const hit = ownedHits[i];
    const expected = COPY_ROWS[i];
    if (hit.index !== startIndex + i) {
      throw new Error(`${FAIL}: non-contiguous snapshot group at index ${hit.index}`);
    }
    if (hit.key !== expected.key) {
      throw new Error(`${FAIL}: unexpected snapshot order or duplicate key ${hit.key}`);
    }
    if (hit.value !== expected[locale]) {
      throw new Error(`${FAIL}: mismatched snapshot value for ${expected.key} (${locale})`);
    }
  }

  return entries.slice(0, startIndex).concat(entries.slice(startIndex + COPY_ROWS.length));
}
