import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { musicPlanningCopyHistoricalSource, musicPlanningCopyHistoricalSnapshot } from './helpers/music-planning-copy-historical.mjs';
import { voiceStudioActionFeedbackHistoricalSource, voiceStudioActionFeedbackHistoricalSnapshot } from './helpers/voice-studio-action-feedback-historical.mjs';

const portalJs = fs.readFileSync('static/portal/portal.js', 'utf8').replace(/\r\n/g, '\n');
const i18nJs = fs.readFileSync('static/portal/portal-i18n.js', 'utf8');
const css = fs.readFileSync('static/portal/portal-theme.css', 'utf8');
const locales = ['vi', 'en', 'zh'];
const expectedRows = [
  ['musicDirectionUi.page.workspaceTitle', 'Hướng âm nhạc', 'Music directions', '音乐方向'],
  ['musicDirectionUi.form.body', 'Chọn phong cách và mô tả cảnh, người nghe, cảm xúc bạn muốn truyền tải.', 'Choose a style and describe the scene, audience and mood.', '选择风格，并描述场景、受众和情绪。'],
  ['musicDirectionUi.form.note', 'Nhận ba hướng âm nhạc bằng văn bản để biên tập; không tạo tệp nhạc.', 'Get three music directions as text for editing; no audio file is created.', '获取三个供编辑的文字音乐方向；不会生成音频文件。'],
  ['sfxCueSheetUi.page.workspaceTitle', 'Gợi ý hiệu ứng âm thanh', 'Sound effect planning', '音效规划'],
  ['sfxCueSheetUi.form.title', 'Bảng gợi ý hiệu ứng', 'SFX cue sheet', '音效提示表'],
  ['sfxCueSheetUi.form.body', 'Chọn loại hiệu ứng và mô tả những điểm cần nhấn trong video.', 'Choose an effect type and describe the video moments to emphasize.', '选择音效类型，并描述视频中需要突出的时刻。'],
  ['sfxCueSheetUi.form.note', 'Nhận một bảng gồm ba gợi ý hiệu ứng bằng văn bản; không tạo tệp âm thanh.', 'Get one cue sheet with three text-based effect suggestions; no audio file is created.', '获取一张包含三个文字音效建议的提示表；不会生成音频文件。'],
  ['sfxCueSheetUi.form.submit', 'Lập bảng gợi ý hiệu ứng', 'Create SFX cue sheet', '创建音效提示表']
];
const staleCopy = {
  music: ['Nội dung đã thay đổi. Các hướng bên dưới thuộc nội dung trước; lập lại hướng âm nhạc để cập nhật.', 'The brief has changed. The directions below use the previous brief; create music directions again to update them.', '摘要已更改。下方方向仍基于先前内容，请重新创建音乐方向以更新。'],
  sfx: ['Nội dung đã thay đổi. Bảng hiệu ứng bên dưới thuộc nội dung trước; lập lại bảng để cập nhật.', 'The brief has changed. The cue sheet below uses the previous brief; create the cue sheet again to update it.', '摘要已更改。下方音效提示表仍基于先前内容，请重新创建提示表以更新。']
};

function extract(name) {
  const start = portalJs.indexOf(`  function ${name}(`);
  assert.notEqual(start, -1, `real function ${name} exists`);
  const end = portalJs.indexOf('\n  }', start);
  assert.notEqual(end, -1, `real function ${name} has a top-level close`);
  return portalJs.slice(start, end + 4);
}

function extractPresets(name) {
  const start = portalJs.indexOf(`  const ${name} = Object.freeze([`);
  assert.notEqual(start, -1, `real presets ${name} exist`);
  const end = portalJs.indexOf(']);', start);
  assert.notEqual(end, -1);
  return portalJs.slice(start, end + 3);
}

function harness(locale) {
  const catalogue = vm.createContext({});
  vm.runInContext(i18nJs, catalogue);
  const i18n = catalogue.TOANAASI18n;
  const sandbox = {
    uiText: (key, fallback, params) => i18n.t(key, params, locale) || fallback,
    // Presentation-only doubles: no normalizer, input, provider or native-engine claims.
    normalizeMusicDirectionPresetState: value => value || {},
    normalizeSfxCueSheetState: value => value || {},
    musicDirectionPresetFormValues: () => ({ description: 'Brief', language: 'vi', web_preset_id: 'commercial_bright' }),
    sfxCueSheetFormValues: () => ({ description: 'Brief', language: 'vi', web_sfx_preset_id: 'motion_transition' }),
    renderFields: () => '', renderHero: () => '', renderNotes: () => '', badge: () => '',
    transientFormDrafts: new Map(), SFX_CUE_SHEET_ROUTE: '/media-workspace/sfx-cue-sheet',
    transientFormValues: () => sandbox.transientFormDrafts.get(sandbox.SFX_CUE_SHEET_ROUTE),
    sfxCueSheetTransientFormValues: value => value
  };
  vm.createContext(sandbox);
  const functions = ['safeText', 'musicDirectionUiText', 'sfxCueSheetUiText',
    'musicDirectionPresetText', 'sfxCueSheetPresetText', 'sfxCueSheetPlacementLabel',
    'musicDirectionPresetFields', 'sfxCueSheetFields', 'renderMusicDirectionPresets',
    'renderSfxCueSheet', 'renderMusicDirectionPresetResult', 'renderSfxCueSheetResult'];
  vm.runInContext([
    extractPresets('MUSIC_DIRECTION_PRESETS'), extractPresets('SFX_CUE_SHEET_PRESETS'),
    'const MUSIC_DIRECTION_PRESET_IDS = new Set(MUSIC_DIRECTION_PRESETS.map(p => p.id));',
    'const SFX_CUE_SHEET_PRESET_IDS = new Set(SFX_CUE_SHEET_PRESETS.map(p => p.id));',
    ...functions.map(extract)
  ].join('\n'), sandbox);
  return { sandbox, i18n };
}

const HISTORY_TARGET_FILE = 'static/portal/portal-i18n.js';
const HISTORY_BASE_SHA = '3cbbf38cd745e9f203fdf02c52b4f69fec672f11';
const HISTORY_RECORDS = [
  ['MUSIC_DIRECTION_COPY_ROWS', 'musicDirectionUi', 'form.presetLegend', '    ["form.presetLegend","Mẫu âm nhạc","Web preset","Web 预设"],', '    ["form.presetLegend","Mẫu âm nhạc","Music preset","音乐风格"],'],
  ['MUSIC_DIRECTION_COPY_ROWS', 'musicDirectionUi', 'form.presetHelp', '    ["form.presetHelp","Chỉ chọn một mẫu. Đổi lựa chọn không gửi yêu cầu, điều hướng hoặc tự gửi biểu mẫu.","Choose one preset. Changing it sends no request, navigation or automatic submission.","只能选择一个预设。更改选择不会发送请求、导航或自动提交。"],', '    ["form.presetHelp","Chọn một mẫu để bắt đầu. Bạn có thể đổi trước khi lập hướng.","Choose a preset to start. You can change it before creating the directions.","选择一种风格开始。生成方向前可以更改。"],'],
  ['MUSIC_DIRECTION_COPY_ROWS', 'musicDirectionUi', 'result.kicker', '    ["result.kicker", "Biên nhận hướng · chỉ trong phiên", "Direction receipt · session only", "方向回执 · 仅限会话"],', '    ["result.kicker", "Ba hướng âm nhạc", "Three music directions", "三个音乐方向"],'],
  ['MUSIC_DIRECTION_COPY_ROWS', 'musicDirectionUi', 'result.selected', '    ["result.selected","Hướng {choice} được máy chủ chọn theo mẫu","Direction {choice} selected by the server from the preset","服务器根据预设选择了方向 {choice}"],', '    ["result.selected","Hướng {choice} theo mẫu đã chọn","Direction {choice} for your selected preset","所选风格对应的方向 {choice}"],'],
  ['MUSIC_DIRECTION_COPY_ROWS', 'musicDirectionUi', 'field.languageHelp', '    ["field.languageHelp", "Ngôn ngữ để máy chủ dựng ba văn bản hướng dẫn; không phải lựa chọn giọng hát hoặc ngôn ngữ âm thanh.", "Language used for the three direction texts; it is not a voice or audio language choice.", "用于三个方向文本的语言；不是声音或音频语言选择。"],', '    ["field.languageHelp", "Ngôn ngữ của ba hướng âm nhạc bằng văn bản; không phải ngôn ngữ giọng hát.", "Language of the three written music directions, not the vocal language.", "三个文字音乐方向使用的语言，不是演唱语言。"],'],
  ['SFX_CUE_SHEET_COPY_ROWS', 'sfxCueSheetUi', 'form.presetLegend', '    ["form.presetLegend","Mẫu hiệu ứng âm thanh","Web SFX preset","Web 音效预设"],', '    ["form.presetLegend","Mẫu hiệu ứng âm thanh","Sound effect preset","音效风格"],'],
  ['SFX_CUE_SHEET_COPY_ROWS', 'sfxCueSheetUi', 'form.presetHelp', '    ["form.presetHelp","Chỉ chọn một mẫu. Đổi lựa chọn không gửi yêu cầu, điều hướng hoặc tự gửi biểu mẫu.","Choose one preset. Changing it sends no request, navigation or automatic submission.","只能选择一个预设。更改选择不会发送请求、导航或自动提交。"],', '    ["form.presetHelp","Chọn một mẫu để bắt đầu. Bạn có thể đổi trước khi lập bảng gợi ý.","Choose a preset to start. You can change it before creating the suggestions.","选择一种风格开始。生成建议前可以更改。"],'],
  ['SFX_CUE_SHEET_COPY_ROWS', 'sfxCueSheetUi', 'result.kicker', '    ["result.kicker","Bảng gợi ý · chỉ trong phiên","Cue sheet · session only","提示表 · 仅限会话"],', '    ["result.kicker","Gợi ý hiệu ứng âm thanh","Sound effect suggestions","音效建议"],'],
  ['SFX_CUE_SHEET_COPY_ROWS', 'sfxCueSheetUi', 'result.positions', '    ["result.positions","3 vị trí biên tập · không có mốc thời gian phương tiện","3 editorial positions · no media timecodes","3 个编辑位置 · 没有媒体时间码"],', '    ["result.positions","Ba vị trí gợi ý; chưa gắn mốc thời gian","Three suggested placements, without timestamps","三个建议位置，尚未标注时间"],'],
  ['SFX_CUE_SHEET_COPY_ROWS', 'sfxCueSheetUi', 'field.languageHelp', '    ["field.languageHelp", "Ngôn ngữ để máy chủ dựng ba chỉ dẫn biên tập; không phải lựa chọn giọng đọc hoặc tệp âm thanh.", "Language used for the three editorial cues; it is not a voice or audio file choice.", "用于三个编辑提示的语言；不是声音或音频文件选择。"],', '    ["field.languageHelp", "Ngôn ngữ của ba gợi ý hiệu ứng bằng văn bản; không phải ngôn ngữ giọng đọc.", "Language of the three written effect suggestions, not the narration language.", "三个文字音效建议使用的语言，不是旁白语言。"],'],
  ['SFX_CUE_SHEET_COPY_ROWS', 'sfxCueSheetUi', 'preset.reveal_impact.label', '    ["preset.reveal_impact.label", "Điểm nhấn mở lộ", "Reveal impact", "揭示强调"],', '    ["preset.reveal_impact.label", "Nhấn khi hé lộ", "Reveal impact", "揭示强调"],'],
  ['SFX_CUE_SHEET_COPY_ROWS', 'sfxCueSheetUi', 'preset.reveal_impact.detail', '    ["preset.reveal_impact.detail", "Nhấn vừa phải cho khoảnh khắc mở lộ hoặc kết luận.", "A measured accent for a reveal or conclusion.", "用于揭示或结论时的适度强调。"],', '    ["preset.reveal_impact.detail", "Nhấn vừa phải ở khoảnh khắc hé lộ thông tin hoặc kết luận.", "A measured accent for a reveal or conclusion.", "用于揭示或结论时的适度强调。"],'],
  ['SFX_CUE_SHEET_COPY_ROWS', 'sfxCueSheetUi', 'preset.reveal_impact.cue', '    ["preset.reveal_impact.cue", "Mở lộ", "Reveal", "揭示"],', '    ["preset.reveal_impact.cue", "Hé lộ", "Reveal", "揭示"],'],
  ['SFX_CUE_SHEET_COPY_ROWS', 'sfxCueSheetUi', 'preset.caption_emphasis.cue', '    ["preset.caption_emphasis.cue", "Chú thích / CTA", "Caption / CTA", "字幕 / CTA"]', '    ["preset.caption_emphasis.cue", "Chú thích / lời kêu gọi", "Caption / call to action", "字幕 / 行动号召"]'],
];
const parseHistoryTuple = (line) => { const [, vi, en, zh] = JSON.parse(line.trim().replace(/,$/, '')); return { vi, en, zh }; };
const buildOwnerWindow = (owner, rowLines, eol = '\n', interior = '', prefix = '', suffix = '') =>
  `${prefix}  const ${owner} = [${eol}${rowLines.join(eol)}${eol}${interior}  ];${suffix}`;
const makeSnapshotEntries = (namespace, isAfter, locale) =>
  HISTORY_RECORDS.filter((r) => r[1] === namespace).map((r) => [`${r[1]}.${r[2]}`, parseHistoryTuple(isAfter ? r[4] : r[3])[locale]]);
const getGitBaseI18n = () => execFileSync('git', ['show', `${HISTORY_BASE_SHA}:${HISTORY_TARGET_FILE}`], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
const makeSyntheticFullAfterI18n = (baseI18n) => {
  let out = baseI18n;
  for (const owner of ['MUSIC_DIRECTION_COPY_ROWS', 'SFX_CUE_SHEET_COPY_ROWS']) {
    const start = out.indexOf(`  const ${owner} = [`);
    const end = out.indexOf('\n  ];', start);
    assert.ok(start !== -1 && end !== -1);
    let block = out.slice(start, end);
    for (const [recOwner, , , beforeLine, afterLine] of HISTORY_RECORDS) {
      if (recOwner === owner) { assert.ok(block.includes(beforeLine)); block = block.replace(beforeLine, afterLine); }
    }
    out = out.slice(0, start) + block + out.slice(end);
  }
  return out;
};

test('music planning copy history: git base, physical i18n, idempotence, types, foreign files, non-owned arrays', () => {
  const gitBaseI18n = getGitBaseI18n();
  assert.equal(musicPlanningCopyHistoricalSource(i18nJs, HISTORY_TARGET_FILE), gitBaseI18n);
  assert.equal(musicPlanningCopyHistoricalSource(gitBaseI18n, HISTORY_TARGET_FILE), gitBaseI18n);
  const syntheticFullAfter = makeSyntheticFullAfterI18n(gitBaseI18n);
  const reversedFull = musicPlanningCopyHistoricalSource(syntheticFullAfter, HISTORY_TARGET_FILE);
  assert.equal(reversedFull, gitBaseI18n);
  assert.equal(musicPlanningCopyHistoricalSource(reversedFull, HISTORY_TARGET_FILE), gitBaseI18n);
  assert.equal(musicPlanningCopyHistoricalSource(syntheticFullAfter, './static\\portal\\portal-i18n.js'), gitBaseI18n);
  for (const bad of [null, undefined, 123, {}]) {
    assert.throws(() => musicPlanningCopyHistoricalSource(bad, HISTORY_TARGET_FILE), TypeError);
    assert.throws(() => musicPlanningCopyHistoricalSource('ok', bad), TypeError);
  }
  const musicAfter = HISTORY_RECORDS.filter((r) => r[0] === 'MUSIC_DIRECTION_COPY_ROWS').map((r) => r[4]);
  const badWindow = buildOwnerWindow('MUSIC_DIRECTION_COPY_ROWS', musicAfter.slice(0, 4));
  for (const foreign of ['static/portal/integration.js', 'static/portal/portal.js', 'other/static/portal/portal-i18n.js', 'static/portal/portal-i18n.js.bak', '']) {
    assert.equal(musicPlanningCopyHistoricalSource(badWindow, foreign), badWindow);
  }
  const otherArray = buildOwnerWindow('OTHER_COPY_ROWS', musicAfter);
  assert.equal(musicPlanningCopyHistoricalSource(otherArray, HISTORY_TARGET_FILE), otherArray);
});

test('music planning copy history: synthetic owner windows, LF/CRLF, unknown rows, and fail-closed negatives', () => {
  for (const owner of ['MUSIC_DIRECTION_COPY_ROWS', 'SFX_CUE_SHEET_COPY_ROWS']) {
    const recs = HISTORY_RECORDS.filter((r) => r[0] === owner);
    const beforeLines = recs.map((r) => r[3]);
    const afterLines = recs.map((r) => r[4]);
    for (const eol of ['\n', '\r\n']) {
      const unknownRow = `    ["custom.keep","Giữ","Keep","保留"],${eol}`;
      const beforeWin = buildOwnerWindow(owner, beforeLines, eol, unknownRow, `// pre${eol}`, `${eol}// post${eol}`);
      const afterWin = buildOwnerWindow(owner, afterLines, eol, unknownRow, `// pre${eol}`, `${eol}// post${eol}`);
      assert.equal(musicPlanningCopyHistoricalSource(beforeWin, HISTORY_TARGET_FILE), beforeWin);
      const reversed = musicPlanningCopyHistoricalSource(afterWin, HISTORY_TARGET_FILE);
      assert.equal(reversed, beforeWin);
      assert.equal(musicPlanningCopyHistoricalSource(reversed, HISTORY_TARGET_FILE), beforeWin);
    }
    const negatives = [
      buildOwnerWindow(owner, [afterLines[0].replace('"Mẫu', '"Mẫu tampered'), ...afterLines.slice(1)]),
      buildOwnerWindow(owner, [afterLines[0].replace('form.presetLegend', 'form.presetRenamed'), ...afterLines.slice(1)]),
      buildOwnerWindow(owner, [afterLines[0].replace('form.presetLegend', 'form.preset\\u004cegend'), ...afterLines.slice(1)]),
      buildOwnerWindow(owner, [...afterLines, afterLines[0].replace('form.presetLegend', 'form.preset\\u{4c}egend')]),
      buildOwnerWindow(owner, afterLines.slice(0, -1)),
      buildOwnerWindow(owner, [afterLines[0], ...afterLines]),
      buildOwnerWindow(owner, [beforeLines[0], ...afterLines.slice(1)]),
      buildOwnerWindow(owner, [afterLines[1], afterLines[0], ...afterLines.slice(2)]),
      buildOwnerWindow(owner, afterLines) + '\n' + buildOwnerWindow(owner, afterLines),
      `  const ${owner} = [\n${afterLines.join('\n')}\n`,
      `const ${owner} = [\n${afterLines.join('\n')}\n];\n`,
    ];
    for (const bad of negatives) {
      assert.throws(() => musicPlanningCopyHistoricalSource(bad, HISTORY_TARGET_FILE), { name: 'Error', message: /^Unreviewed music planning copy history/ });
    }
  }
});

test('music planning copy history: snapshot locales, identity, non-mutation, idempotence, and negatives', () => {
  for (const locale of locales) {
    const oldMusic = makeSnapshotEntries('musicDirectionUi', false, locale);
    const newMusic = makeSnapshotEntries('musicDirectionUi', true, locale);
    const oldSfx = makeSnapshotEntries('sfxCueSheetUi', false, locale);
    const newSfx = makeSnapshotEntries('sfxCueSheetUi', true, locale);
    const foreignObj = { foreign: true };
    const foreign = [['musicDirectionUi.form.title', 'Giữ'], null, 'foreign.str', ['sfxCueSheetUi.otherKey'], { key: 'musicDirectionUi.otherKey' }, foreignObj];
    const oldWithForeign = [foreign[0], ...oldMusic, foreign[1], ...oldSfx, ...foreign.slice(2)];
    assert.equal(musicPlanningCopyHistoricalSnapshot(oldWithForeign, locale), oldWithForeign);
    const unchangedSubset = locale === 'vi' ? [oldMusic[0], oldSfx[0]] : oldSfx.slice(5, 8);
    assert.equal(musicPlanningCopyHistoricalSnapshot(unchangedSubset, locale), unchangedSubset);
    const newWithForeign = [foreign[0], ...newMusic, foreign[1], ...newSfx, ...foreign.slice(2)];
    const beforeJson = JSON.stringify(newWithForeign);
    const reversed = musicPlanningCopyHistoricalSnapshot(newWithForeign, locale);
    assert.equal(JSON.stringify(newWithForeign), beforeJson);
    assert.deepEqual(reversed, oldWithForeign);
    assert.equal(reversed[0], foreign[0]);
    assert.equal(reversed[reversed.length - 1], foreignObj);
    assert.equal(musicPlanningCopyHistoricalSnapshot(reversed, locale), reversed);
    assert.deepEqual(musicPlanningCopyHistoricalSnapshot(newMusic, locale), oldMusic);
    assert.deepEqual(musicPlanningCopyHistoricalSnapshot(newSfx, locale), oldSfx);
  }
  const enNewSfx = makeSnapshotEntries('sfxCueSheetUi', true, 'en');
  const viOldMusic = makeSnapshotEntries('musicDirectionUi', false, 'vi');
  const viNewMusic = makeSnapshotEntries('musicDirectionUi', true, 'vi');
  for (const [loc, badEntries] of [
    ['en', makeSnapshotEntries('musicDirectionUi', true, 'en').slice(0, 4)],
    ['vi', [viOldMusic[0], viNewMusic[2]]],
    ['en', [enNewSfx[5], enNewSfx[0]]],
    ['en', enNewSfx.slice(0, 8)],
    ['vi', [viOldMusic[1], viNewMusic[0], ...viNewMusic.slice(2)]],
    ['en', [makeSnapshotEntries('sfxCueSheetUi', false, 'en')[0], ...enNewSfx.slice(1)]],
    ['vi', [...viOldMusic, viOldMusic[0]]],
    ['vi', [...viNewMusic, viNewMusic[0]]],
    ['vi', [['musicDirectionUi.form.presetLegend', 'Tampered'], ...viNewMusic.slice(1)]],
    ['vi', [['musicDirectionUi.form.presetLegend']]],
    ['vi', [['musicDirectionUi.form.presetLegend', 9]]],
    ['vi', ['musicDirectionUi.form.presetLegend']],
    ['vi', [{ key: 'musicDirectionUi.form.presetLegend', value: 'x' }]],
  ]) {
    assert.throws(() => musicPlanningCopyHistoricalSnapshot(badEntries, loc));
  }
  assert.throws(() => musicPlanningCopyHistoricalSnapshot(null, 'vi'), TypeError);
  assert.throws(() => musicPlanningCopyHistoricalSnapshot([], 123), TypeError);
  assert.throws(() => musicPlanningCopyHistoricalSnapshot([], 'fr'), RangeError);
});

test('music planning copy history: old voice historical hooks keep music projection and fail closed', () => {
  const gitBaseI18n = getGitBaseI18n();
  const syntheticFullAfter = makeSyntheticFullAfterI18n(gitBaseI18n);
  assert.equal(voiceStudioActionFeedbackHistoricalSource(syntheticFullAfter, HISTORY_TARGET_FILE), voiceStudioActionFeedbackHistoricalSource(gitBaseI18n, HISTORY_TARGET_FILE));
  const musicRecs = HISTORY_RECORDS.filter((r) => r[0] === 'MUSIC_DIRECTION_COPY_ROWS');
  const beforeWin = buildOwnerWindow('MUSIC_DIRECTION_COPY_ROWS', musicRecs.map((r) => r[3]));
  const afterWin = buildOwnerWindow('MUSIC_DIRECTION_COPY_ROWS', musicRecs.map((r) => r[4]));
  assert.equal(voiceStudioActionFeedbackHistoricalSource(afterWin, HISTORY_TARGET_FILE), beforeWin);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSource(buildOwnerWindow('MUSIC_DIRECTION_COPY_ROWS', musicRecs.slice(0, 4).map((r) => r[4])), HISTORY_TARGET_FILE), { name: 'Error', message: /^Unreviewed music planning copy history/ });
  const foreignTag = { keep: 'music-only' };
  const newMusicOnly = [foreignTag, ...makeSnapshotEntries('musicDirectionUi', true, 'en')];
  const oldMusicOnly = [foreignTag, ...makeSnapshotEntries('musicDirectionUi', false, 'en')];
  const projected = voiceStudioActionFeedbackHistoricalSnapshot(newMusicOnly, 'en');
  assert.deepEqual(projected, oldMusicOnly);
  assert.equal(projected[0], foreignTag);
  assert.equal(voiceStudioActionFeedbackHistoricalSnapshot(oldMusicOnly, 'en'), oldMusicOnly);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot(newMusicOnly.slice(0, 4), 'en'));
  assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot(null, 'vi'), TypeError);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot([], 'fr'), RangeError);
});

const unsafe = ' <script>&</script>';
const escaped = ' &lt;script&gt;&amp;&lt;/script&gt;';
function fixtures() {
  return {
    music: {
      source: { description: 'Brief', language: 'vi', web_preset_id: 'commercial_bright' },
      receipt: { composer: {
        title: `Music title${unsafe}`, description: `Music description${unsafe}`, language: 'vi',
        selected_suggestion: 2, selected_direction: { choice: 2 },
        suggestions: [1, 2, 3].map(choice => ({ choice, name: `M${choice} name${unsafe}`,
          mood: `M${choice} mood${unsafe}`, tempo: `M${choice} tempo${unsafe}`,
          duration: `M${choice} duration${unsafe}`, use_case: `M${choice} use_case${unsafe}`,
          prompt: `M${choice} prompt${unsafe}` })),
        review_before_use: [`Music review${unsafe}`]
      } }
    },
    sfx: {
      source: { description: 'Brief', language: 'vi', web_sfx_preset_id: 'motion_transition' },
      receipt: { cue_sheet: {
        title: `SFX title${unsafe}`, description: `SFX description${unsafe}`, language: 'vi',
        web_sfx_preset_id: 'motion_transition', cue_family: 'motion',
        cues: ['opening', 'transition', 'closing'].map((placement_id, index) => ({
          ordinal: index + 1, placement_id, placement: placement_id,
          cue_role: `S${index + 1} cue_role${unsafe}`, editorial_note: `S${index + 1} editorial_note${unsafe}`,
          direction: `S${index + 1} direction${unsafe}`, mix_note: `S${index + 1} mix_note${unsafe}`,
          avoid_note: `S${index + 1} avoid_note${unsafe}` })),
        placement_notice: `SFX notice${unsafe}`, cautions: [`SFX caution${unsafe}`],
        review_before_use: [`SFX review${unsafe}`]
      } }
    }
  };
}

for (const [column, locale] of locales.entries()) {
  const { sandbox: s, i18n } = harness(locale);
  for (const [key, ...values] of expectedRows) {
    test(`D2 ${locale}: exact catalogue copy ${key}`, () => {
      assert.equal(i18n.t(key, {}, locale), values[column]);
    });
  }
  const context = { capabilities: { 'music-direction-preset-compose': true, 'sfx-cue-sheet-compose': true } };
  const cases = [
    { kind: 'music', namespace: 'musicDirectionUi', slug: 'music-directions', renderPage: 'renderMusicDirectionPresets', renderResult: 'renderMusicDirectionPresetResult', rows: [0, 1, 2] },
    { kind: 'sfx', namespace: 'sfxCueSheetUi', slug: 'sfx-cue-sheet', renderPage: 'renderSfxCueSheet', renderResult: 'renderSfxCueSheetResult', rows: [3, 4, 5, 6, 7] }
  ];
  for (const item of cases) {
    test(`D2 ${locale} ${item.kind}: local H1, scope and concise form copy`, () => {
      const html = s[item.renderPage]({ id: item.slug, action: 'none' }, context);
      assert.equal((html.match(/<h1\b/g) || []).length, 1, 'one local H1');
      assert.ok(html.includes(`<h1 class="portal-title">${expectedRows[item.rows[0]][column + 1]}</h1>`));
      assert.ok(html.includes(`portal-${item.slug}-scope`), 'scoped section retained');
      for (const row of item.rows) assert.ok(html.includes(expectedRows[row][column + 1]), expectedRows[row][0]);
      assert.equal((html.match(/type="radio"/g) || []).length, 5, 'all five real presets retained');
    });
    test(`D2 ${locale} ${item.kind}: all three server items and escaped content remain`, () => {
      const html = s[item.renderResult](fixtures()[item.kind]);
      const list = html.match(new RegExp(`<ol class="portal-${item.slug}-list">([\\s\\S]*?)</ol>`));
      assert.ok(list, 'real item list');
      assert.equal((list[1].match(/<li(?:\s|>)/g) || []).length, 3);
      const prefix = item.kind === 'music' ? 'Music' : 'SFX';
      for (const field of ['title', 'description', 'review']) assert.ok(html.includes(`${prefix} ${field}${escaped}`), field);
      const fields = item.kind === 'music' ? ['name', 'mood', 'tempo', 'duration', 'use_case', 'prompt'] : ['cue_role', 'editorial_note', 'direction', 'mix_note', 'avoid_note'];
      for (const number of [1, 2, 3]) for (const field of fields) {
        assert.ok(html.includes(`${item.kind === 'music' ? 'M' : 'S'}${number} ${field}${escaped}`), `${number} ${field}`);
      }
      if (item.kind === 'sfx') for (const field of ['notice', 'caution']) assert.ok(html.includes(`SFX ${field}${escaped}`));
      assert.ok(!html.includes('<script>'), 'server strings are not executable markup');
      assert.ok(html.includes('<p class="portal-form-note">'), 'existing result note remains in DOM');
    });
    test(`D2 ${locale} ${item.kind}: suffix and localized stale paragraph are real result DOM`, () => {
      const html = s[item.renderResult](fixtures()[item.kind]);
      const suffix = i18n.t(`${item.namespace}.result.bodySuffix`, {}, locale);
      assert.ok(html.includes(`<span class="portal-native-output-detail">${suffix}</span>`), 'suffix wrapper');
      assert.ok(html.includes(`<p class="portal-native-stale-note">${staleCopy[item.kind][column]}</p>`), 'localized stale paragraph');
      if (item.kind === 'sfx') assert.ok(html.includes('<span data-sfx-cue-sheet-family>MOTION</span>'));
    });
    test(`D2 ${locale} ${item.kind}: empty result does not acquire valid receipt hooks`, () => {
      const html = s[item.renderResult]({});
      assert.ok(html.includes(`portal-${item.slug}-result`));
      assert.ok(!html.includes('aria-live="polite"') && !html.includes('data-sfx-cue-sheet-receipt'));
      assert.ok(!html.includes('portal-native-stale-note') && !html.includes('portal-native-output-detail'));
    });
  }
  test(`D2 ${locale} SFX: existing draft comparison survives repeated result render`, () => {
    const state = fixtures().sfx;
    assert.ok(s.renderSfxCueSheetResult(state).includes('data-stale="false"'));
    s.transientFormDrafts.set(s.SFX_CUE_SHEET_ROUTE, { ...state.source, description: 'Edited brief' });
    try {
      for (const render of [1, 2]) {
        const html = s.renderSfxCueSheetResult(state);
        assert.ok(html.includes('data-stale="true"'), `render ${render}`);
        assert.ok(html.includes(`SFX description${escaped}`), 'last server content retained');
      }
    } finally { s.transientFormDrafts.clear(); }
  });
}

// Source placement only; actual visibility, computed layout and native POSTs require browser QA.
test('D2 scoped CSS declarations occur before Final Chat marker', () => {
  const marker = '/* Final light AI Chat Workspace surface */';
  assert.ok(css.includes(marker));
  const before = css.slice(0, css.indexOf(marker));
  for (const selector of ['article.portal-page:is(.portal-music-directions, .portal-sfx-cue-sheet)',
    'article.portal-page.portal-sfx-cue-sheet [data-sfx-cue-sheet-family]', '.portal-native-stale-note']) {
    assert.ok(before.includes(selector), selector);
  }
});

test('07B1 Music and SFX preset cues have one readable scoped override', () => {
  const normalized = css.replace(/\r\n/g, '\n');
  const groupedBlock = [
    '.portal-page.portal-music-directions :is(.portal-music-directions-preset-cue, .portal-music-directions-guard-list em, .portal-music-directions-meta span, .portal-music-directions-index, .portal-music-directions-list-head em),',
    '.portal-page.portal-sfx-cue-sheet :is(.portal-sfx-cue-sheet-preset-cue, .portal-sfx-cue-sheet-guard-list em, .portal-sfx-cue-sheet-meta span, .portal-sfx-cue-sheet-index, .portal-sfx-cue-sheet-list-head em) {',
    '  border-color: color-mix(in srgb, var(--portal-brand) 32%, var(--portal-border));',
    '  background: color-mix(in srgb, var(--portal-brand) 10%, var(--portal-surface-light));',
    '  color: var(--portal-action);',
    '}',
  ].join('\n');
  const groupedIdx = normalized.indexOf(groupedBlock);
  assert.notEqual(groupedIdx, -1, 'Expected unchanged grouped Music/SFX preset cue block');
  const overrideRe =
    /(?<=^|[};])\s*(?:\/\*[\s\S]*?\*\/\s*)*(:root\s+\.portal-page\.portal-music-directions\s+\.portal-music-directions-preset-cue\s*,\s*:root\s+\.portal-page\.portal-sfx-cue-sheet\s+\.portal-sfx-cue-sheet-preset-cue\s*\{([^}]*)\})|\/\*[\s\S]*?\*\//g;
  const matches = [...normalized.matchAll(overrideRe)].filter((m) => m[1]);
  assert.equal(matches.length, 1, `Expected exactly 1 scoped 07B1 preset cue override block, found ${matches.length}`);
  const match = matches[0];
  const overrideIdx = match.index + match[0].length - match[1].length;
  assert.ok(overrideIdx >= groupedIdx + groupedBlock.length, 'Expected 07B1 preset cue override after grouped cue block');
  const decls = match[2].split(';').map((d) => d.trim().replace(/\s*:\s*/, ': ')).filter(Boolean);
  assert.deepEqual(decls, ['color: var(--portal-ink)', 'font-size: 12px']);
});

const targetRows07B2 = [
  ['musicDirectionUi', 'form.presetLegend', 'Mẫu âm nhạc', 'Music preset', '音乐风格'],
  ['musicDirectionUi', 'form.presetHelp', 'Chọn một mẫu để bắt đầu. Bạn có thể đổi trước khi lập hướng.', 'Choose a preset to start. You can change it before creating the directions.', '选择一种风格开始。生成方向前可以更改。'],
  ['musicDirectionUi', 'field.languageHelp', 'Ngôn ngữ của ba hướng âm nhạc bằng văn bản; không phải ngôn ngữ giọng hát.', 'Language of the three written music directions, not the vocal language.', '三个文字音乐方向使用的语言，不是演唱语言。'],
  ['musicDirectionUi', 'result.kicker', 'Ba hướng âm nhạc', 'Three music directions', '三个音乐方向'],
  ['musicDirectionUi', 'result.selected', 'Hướng {choice} theo mẫu đã chọn', 'Direction {choice} for your selected preset', '所选风格对应的方向 {choice}'],
  ['sfxCueSheetUi', 'form.presetLegend', 'Mẫu hiệu ứng âm thanh', 'Sound effect preset', '音效风格'],
  ['sfxCueSheetUi', 'form.presetHelp', 'Chọn một mẫu để bắt đầu. Bạn có thể đổi trước khi lập bảng gợi ý.', 'Choose a preset to start. You can change it before creating the suggestions.', '选择一种风格开始。生成建议前可以更改。'],
  ['sfxCueSheetUi', 'field.languageHelp', 'Ngôn ngữ của ba gợi ý hiệu ứng bằng văn bản; không phải ngôn ngữ giọng đọc.', 'Language of the three written effect suggestions, not the narration language.', '三个文字音效建议使用的语言，不是旁白语言。'],
  ['sfxCueSheetUi', 'result.kicker', 'Gợi ý hiệu ứng âm thanh', 'Sound effect suggestions', '音效建议'],
  ['sfxCueSheetUi', 'result.positions', 'Ba vị trí gợi ý; chưa gắn mốc thời gian', 'Three suggested placements, without timestamps', '三个建议位置，尚未标注时间'],
  ['sfxCueSheetUi', 'preset.reveal_impact.label', 'Nhấn khi hé lộ', 'Reveal impact', '揭示强调'],
  ['sfxCueSheetUi', 'preset.reveal_impact.detail', 'Nhấn vừa phải ở khoảnh khắc hé lộ thông tin hoặc kết luận.', 'A measured accent for a reveal or conclusion.', '用于揭示或结论时的适度强调。'],
  ['sfxCueSheetUi', 'preset.reveal_impact.cue', 'Hé lộ', 'Reveal', '揭示'],
  ['sfxCueSheetUi', 'preset.caption_emphasis.cue', 'Chú thích / lời kêu gọi', 'Caption / call to action', '字幕 / 行动号召']
];

const textNodes07B2 = (html) => html.replace(/<[^>]+>/g, '\n').split('\n').map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
const rowText07B2 = (ns, key, col) => targetRows07B2.find(([n, k]) => n === ns && k === key)[col + 2];
const langField07B2 = (fields) => (Array.isArray(fields) ? fields.find((f) => f && f.name === 'language') : null);

test('07B2: 42 raw catalogue values equal 14 target rows across all locales', () => {
  assert.equal(targetRows07B2.length, 14);
  for (const [column, locale] of locales.entries()) {
    const { i18n } = harness(locale);
    for (const [namespace, key, ...values] of targetRows07B2) {
      const actual = i18n.t(`${namespace}.${key}`, {}, locale);
      assert.equal(actual, values[column], `${locale} ${namespace}.${key}`);
      if (key === 'result.selected') assert.ok(actual.includes('{choice}'), `${locale} preserves {choice}`);
    }
  }
});

test('07B2: actual form renderers and language field builders show target copy in all locales', () => {
  const context = { capabilities: { 'music-direction-preset-compose': true, 'sfx-cue-sheet-compose': true } };
  for (const [column, locale] of locales.entries()) {
    const { sandbox: s } = harness(locale);
    const musicNodes = new Set(textNodes07B2(s.renderMusicDirectionPresets({ id: 'music-directions', action: 'none' }, context)));
    for (const key of ['form.presetLegend', 'form.presetHelp']) {
      assert.ok(musicNodes.has(rowText07B2('musicDirectionUi', key, column)), `${locale} music ${key}`);
    }
    const musicLang = langField07B2(s.musicDirectionPresetFields(s.musicDirectionPresetFormValues()));
    assert.ok(musicLang, `${locale} music language field`);
    assert.equal(musicLang.help, rowText07B2('musicDirectionUi', 'field.languageHelp', column), `${locale} music field.languageHelp`);
    const sfxNodes = new Set(textNodes07B2(s.renderSfxCueSheet({ id: 'sfx-cue-sheet', action: 'none' }, context)));
    for (const key of ['form.presetLegend', 'form.presetHelp', 'preset.reveal_impact.label', 'preset.reveal_impact.detail', 'preset.reveal_impact.cue', 'preset.caption_emphasis.cue']) {
      assert.ok(sfxNodes.has(rowText07B2('sfxCueSheetUi', key, column)), `${locale} sfx ${key}`);
    }
    const sfxLang = langField07B2(s.sfxCueSheetFields(s.sfxCueSheetFormValues()));
    assert.ok(sfxLang, `${locale} sfx language field`);
    assert.equal(sfxLang.help, rowText07B2('sfxCueSheetUi', 'field.languageHelp', column), `${locale} sfx field.languageHelp`);
  }
});

test('07B2: actual result renderers show kickers, choice 2, positions and escaped text in all locales', () => {
  for (const [column, locale] of locales.entries()) {
    const { sandbox: s } = harness(locale);
    const musicHtml = s.renderMusicDirectionPresetResult(fixtures().music);
    const musicNodes = new Set(textNodes07B2(musicHtml));
    assert.ok(musicNodes.has(rowText07B2('musicDirectionUi', 'result.kicker', column)), `${locale} music result.kicker`);
    assert.ok(musicNodes.has(rowText07B2('musicDirectionUi', 'result.selected', column).replace('{choice}', '2')), `${locale} music result.selected`);
    assert.ok(!musicHtml.includes('<script>') && musicHtml.includes(`Music title${escaped}`), `${locale} music escaping`);
    const sfxHtml = s.renderSfxCueSheetResult(fixtures().sfx);
    const sfxNodes = new Set(textNodes07B2(sfxHtml));
    assert.ok(sfxNodes.has(rowText07B2('sfxCueSheetUi', 'result.kicker', column)), `${locale} sfx result.kicker`);
    assert.ok(sfxNodes.has(rowText07B2('sfxCueSheetUi', 'result.positions', column)), `${locale} sfx result.positions`);
    assert.ok(!sfxHtml.includes('<script>') && sfxHtml.includes(`SFX title${escaped}`), `${locale} sfx escaping`);
  }
});
