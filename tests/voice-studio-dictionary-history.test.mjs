import assert from "node:assert/strict";
import test from "node:test";
import { voiceMusicUiHistoricalSnapshot } from "./helpers/voice-music-ui-historical.mjs";
import { voiceStudioDictionaryHistoricalSnapshot } from "./helpers/voice-studio-dictionary-historical.mjs";

const LOCALES = ["vi", "en", "zh"];
const DETAIL_CASES = [
  {
    key: "customerVoiceStudio.composer.description",
    old: { vi: "Chỉ tạo khung văn bản có nhãn rõ ràng; không tạo âm thanh hay công việc xử lý.", en: "Creates labeled text outlines only; no audio or processing job is created.", zh: "仅创建带标签的文本提纲；不会生成音频或处理任务。" },
    new: { vi: "Soạn khung lời thoại để chỉnh sửa; không tạo âm thanh.", en: "Draft a script outline to edit; no audio is generated.", zh: "编写可编辑的台词提纲；不会生成音频。" },
  },
  {
    key: "customerVoiceStudio.composer.note",
    old: { vi: "Khung được lưu riêng tư để rà soát thủ công.", en: "Outlines are saved privately for manual review.", zh: "提纲会私密保存以供人工审核。" },
    new: { vi: "Bạn có thể chỉnh sửa khung lời thoại sau khi tạo.", en: "You can edit the script outline after creating it.", zh: "创建后可以编辑台词提纲。" },
  },
  {
    key: "customerVoiceStudio.detail.editor.description",
    old: { vi: "Mỗi lần lưu tạo một phiên bản mới. Máy chủ kiểm tra quyền sở hữu và phiên bản trước khi ghi.", en: "Each save creates a new version. The server checks ownership and revision before writing.", zh: "每次保存都会创建新版本。服务器写入前会检查所有权和版本。" },
    new: { vi: "Mỗi lần lưu sẽ tạo một phiên bản mới.", en: "Each save creates a new version.", zh: "每次保存都会创建一个新版本。" },
  },
  {
    key: "customerVoiceStudio.script.form.note",
    old: { vi: "Lưu lời thoại không gửi nội dung tới dịch vụ tạo giọng, bản nghe thử hoặc công việc xử lý.", en: "Saving a script does not send it to voice generation, preview or processing jobs.", zh: "保存台词不会将内容发送到语音生成、试听或处理任务。" },
    new: { vi: "Lời thoại được lưu riêng tư để bạn tiếp tục chỉnh sửa.", en: "Scripts are saved privately so you can keep editing.", zh: "台词会私密保存，方便继续编辑。" },
  },
];
const CUE_CASES = [
  { key: "customerVoiceStudio.feedback.cueReady", vi: "Đã hiển thị bảng nhịp đọc.", en: "Reading timing guide is ready.", zh: "已显示朗读节奏指南。" },
  { key: "customerVoiceStudio.feedback.cueUnavailable", vi: "Chưa tải được bảng nhịp đọc. Hãy thử lại.", en: "Couldn't load the reading timing guide. Please try again.", zh: "未能加载朗读节奏指南，请重试。" },
  { key: "customerVoiceStudio.feedback.cueSelectionInvalid", vi: "Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.", en: "The profile or script is invalid. Please reload the page.", zh: "档案或台词无效，请刷新页面。" },
];

const deepFreeze = v => {
  if (v && typeof v === "object") {
    Object.freeze(v);
    for (const item of Object.values(v)) deepFreeze(item);
  }
  return v;
};
const assertRefs = (arr, pairs) => pairs.forEach(([i, ref]) => assert.strictEqual(arr[i], ref));
const makeUnknowns = () => [
  ["customerVoiceStudio.alpha", "Prefix sentinel"],
  ["customerVoiceStudio.midOne", "Interior sentinel 1"],
  ["customerVoiceStudio.midTwo", "Soạn khung lời thoại để chỉnh sửa; không tạo âm thanh."],
  ["customerVoiceStudio.omega", "Suffix sentinel"],
];

test("reverts detail alone, cues alone, and both together across vi/en/zh", () => {
  for (const locale of LOCALES) {
    const [p, m1, m2, s] = makeUnknowns();
    const oldD = DETAIL_CASES.map(c => [c.key, c.old[locale]]);
    const newD = DETAIL_CASES.map(c => [c.key, c.new[locale]]);
    const cues = CUE_CASES.map(c => [c.key, c[locale]]);
    const detailIn = deepFreeze([p, newD[0], m1, newD[1], newD[2], m2, newD[3], s]);
    const detailOut = voiceStudioDictionaryHistoricalSnapshot(detailIn, locale);
    assert.deepEqual(detailOut, [p, oldD[0], m1, oldD[1], oldD[2], m2, oldD[3], s]);
    assert.notStrictEqual(detailOut, detailIn);
    assertRefs(detailOut, [[0, p], [2, m1], [5, m2], [7, s]]);
    assert.strictEqual(voiceStudioDictionaryHistoricalSnapshot(deepFreeze(detailOut), locale), detailOut);
    const cueIn = deepFreeze([p, cues[0], m1, cues[1], m2, cues[2], s]);
    const cueOut = voiceStudioDictionaryHistoricalSnapshot(cueIn, locale);
    assert.deepEqual(cueOut, [p, m1, m2, s]);
    assertRefs(cueOut, [[0, p], [1, m1], [2, m2], [3, s]]);
    assert.strictEqual(voiceStudioDictionaryHistoricalSnapshot(deepFreeze(cueOut), locale), cueOut);
    const bothIn = deepFreeze([cues[0], p, newD[0], m1, cues[1], newD[1], newD[2], m2, newD[3], s, cues[2]]);
    const bothOut = voiceStudioDictionaryHistoricalSnapshot(bothIn, locale);
    assert.deepEqual(bothOut, [p, oldD[0], m1, oldD[1], oldD[2], m2, oldD[3], s]);
    assertRefs(bothOut, [[0, p], [2, m1], [5, m2], [7, s]]);
    assert.strictEqual(voiceStudioDictionaryHistoricalSnapshot(deepFreeze(bothOut), locale), bothOut);
  }
});

test("preserves identity for absent groups and all-old subsets", () => {
  for (const locale of LOCALES) {
    const unknownOnly = deepFreeze(makeUnknowns());
    assert.strictEqual(voiceStudioDictionaryHistoricalSnapshot(unknownOnly, locale), unknownOnly);
    const oldD = DETAIL_CASES.map(c => [c.key, c.old[locale]]);
    for (let count = 1; count <= 4; count += 1) {
      const subset = deepFreeze([...makeUnknowns().slice(0, 2), ...oldD.slice(0, count), makeUnknowns()[3]]);
      assert.strictEqual(voiceStudioDictionaryHistoricalSnapshot(subset, locale), subset);
    }
    const cues = CUE_CASES.map(c => [c.key, c[locale]]);
    const [p, m1] = makeUnknowns();
    const oldPlusCues = deepFreeze([p, oldD[0], cues[0], m1, oldD[2], cues[1], cues[2]]);
    const peeled = voiceStudioDictionaryHistoricalSnapshot(oldPlusCues, locale);
    assert.deepEqual(peeled, [p, oldD[0], m1, oldD[2]]);
    assertRefs(peeled, [[0, p], [1, oldPlusCues[1]], [2, m1], [3, oldPlusCues[4]]]);
  }
});

test("rejects missing-key positions, duplicates, mixed old/new, wrong locale/value/shape, bad inputs", () => {
  const newVi = DETAIL_CASES.map(c => [c.key, c.new.vi]);
  const oldVi = DETAIL_CASES.map(c => [c.key, c.old.vi]);
  const cueEn = CUE_CASES.map(c => [c.key, c.en]);
  for (let i = 0; i < 4; i += 1) {
    assert.throws(() => voiceStudioDictionaryHistoricalSnapshot(deepFreeze(newVi.filter((_, idx) => idx !== i)), "vi"));
    assert.throws(() => voiceStudioDictionaryHistoricalSnapshot(deepFreeze(newVi.map((r, idx) => (idx === i ? oldVi[i] : r))), "vi"));
    assert.throws(() => voiceStudioDictionaryHistoricalSnapshot(deepFreeze(oldVi.map((r, idx) => (idx === i ? newVi[i] : r))), "vi"));
  }
  for (let i = 0; i < 3; i += 1) {
    assert.throws(() => voiceStudioDictionaryHistoricalSnapshot(deepFreeze(cueEn.filter((_, idx) => idx !== i)), "en"));
  }
  const badCases = [
    [[newVi[0]], "vi"], [[cueEn[0]], "en"], [[oldVi[0], newVi[1]], "vi"], [[oldVi[0], oldVi[0]], "vi"],
    [[newVi[0], newVi[0], ...newVi.slice(1)], "vi"], [[cueEn[0], cueEn[0], cueEn[1]], "en"], [[...cueEn, cueEn[0]], "en"],
    [[[DETAIL_CASES[0].key, DETAIL_CASES[0].new.en], ...newVi.slice(1)], "vi"],
    [[[DETAIL_CASES[0].key, DETAIL_CASES[0].old.en]], "vi"],
    [[[DETAIL_CASES[0].key, "wrong"], ...newVi.slice(1)], "vi"],
    [[[DETAIL_CASES[0].key, 123], ...newVi.slice(1)], "vi"],
    [[[CUE_CASES[0].key, CUE_CASES[0].vi], ...cueEn.slice(1)], "en"],
    [[[CUE_CASES[0].key, "wrong"], ...cueEn.slice(1)], "en"],
    [[[CUE_CASES[0].key, null], ...cueEn.slice(1)], "en"],
    [[[DETAIL_CASES[0].key]], "vi"], [[[DETAIL_CASES[0].key, DETAIL_CASES[0].new.vi, "extra"]], "vi"],
    [[[CUE_CASES[0].key]], "en"], [[[CUE_CASES[0].key, CUE_CASES[0].en, "extra"]], "en"],
    [[null], "vi"], [["bad-entry"], "vi"], [null, "vi"], [{}, "vi"], [[], "fr"], [[], ""], [[], null],
  ];
  for (const [entries, locale] of badCases) {
    assert.throws(() => voiceStudioDictionaryHistoricalSnapshot(deepFreeze(entries), locale));
  }
});

test("integrates with voiceMusicUiHistoricalSnapshot and keeps upstream guard prefix", () => {
  for (const locale of LOCALES) {
    const [p, , , s] = makeUnknowns();
    const input = deepFreeze([
      p, [CUE_CASES[0].key, CUE_CASES[0][locale]], ...DETAIL_CASES.map(c => [c.key, c.new[locale]]),
      [CUE_CASES[1].key, CUE_CASES[1][locale]], [CUE_CASES[2].key, CUE_CASES[2][locale]], s,
    ]);
    const res = voiceMusicUiHistoricalSnapshot(input, locale);
    assert.deepEqual(res, [p, ...DETAIL_CASES.map(c => [c.key, c.old[locale]]), s]);
    assertRefs(res, [[0, p], [5, s]]);
    assert.strictEqual(voiceMusicUiHistoricalSnapshot(deepFreeze(res), locale), res);
  }
  for (const [badEntries, badLocale] of [[null, "vi"], [[], "fr"]]) {
    assert.throws(
      () => voiceMusicUiHistoricalSnapshot(badEntries, badLocale),
      err => err instanceof Error && !err.message.startsWith("VOICE-STUDIO-DICTIONARY-HISTORY-06D2A:")
    );
  }
});
