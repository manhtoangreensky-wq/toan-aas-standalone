import {
  musicUploadCopilotHistoricalSnapshot,
  musicUploadCopilotHistoricalSource,
} from "./music-upload-copilot-historical.mjs";

const TARGET_FILE = "static/portal/portal-i18n.js";
const ERROR_PREFIX = "Unreviewed music planning copy history";
const LOCALES = new Set(["vi", "en", "zh"]);

const OWNER_SPECS = [
  ["MUSIC_DIRECTION_COPY_ROWS", "musicDirectionUi", [
    ["form.presetLegend", '    ["form.presetLegend","Mẫu âm nhạc","Web preset","Web 预设"],',
      '    ["form.presetLegend","Mẫu âm nhạc","Music preset","音乐风格"],'],
    ["form.presetHelp", '    ["form.presetHelp","Chỉ chọn một mẫu. Đổi lựa chọn không gửi yêu cầu, điều hướng hoặc tự gửi biểu mẫu.","Choose one preset. Changing it sends no request, navigation or automatic submission.","只能选择一个预设。更改选择不会发送请求、导航或自动提交。"],',
      '    ["form.presetHelp","Chọn một mẫu để bắt đầu. Bạn có thể đổi trước khi lập hướng.","Choose a preset to start. You can change it before creating the directions.","选择一种风格开始。生成方向前可以更改。"],'],
    ["result.kicker", '    ["result.kicker", "Biên nhận hướng · chỉ trong phiên", "Direction receipt · session only", "方向回执 · 仅限会话"],',
      '    ["result.kicker", "Ba hướng âm nhạc", "Three music directions", "三个音乐方向"],'],
    ["result.selected", '    ["result.selected","Hướng {choice} được máy chủ chọn theo mẫu","Direction {choice} selected by the server from the preset","服务器根据预设选择了方向 {choice}"],',
      '    ["result.selected","Hướng {choice} theo mẫu đã chọn","Direction {choice} for your selected preset","所选风格对应的方向 {choice}"],'],
    ["field.languageHelp", '    ["field.languageHelp", "Ngôn ngữ để máy chủ dựng ba văn bản hướng dẫn; không phải lựa chọn giọng hát hoặc ngôn ngữ âm thanh.", "Language used for the three direction texts; it is not a voice or audio language choice.", "用于三个方向文本的语言；不是声音或音频语言选择。"],',
      '    ["field.languageHelp", "Ngôn ngữ của ba hướng âm nhạc bằng văn bản; không phải ngôn ngữ giọng hát.", "Language of the three written music directions, not the vocal language.", "三个文字音乐方向使用的语言，不是演唱语言。"],'],
  ]],
  ["SFX_CUE_SHEET_COPY_ROWS", "sfxCueSheetUi", [
    ["form.presetLegend", '    ["form.presetLegend","Mẫu hiệu ứng âm thanh","Web SFX preset","Web 音效预设"],',
      '    ["form.presetLegend","Mẫu hiệu ứng âm thanh","Sound effect preset","音效风格"],'],
    ["form.presetHelp", '    ["form.presetHelp","Chỉ chọn một mẫu. Đổi lựa chọn không gửi yêu cầu, điều hướng hoặc tự gửi biểu mẫu.","Choose one preset. Changing it sends no request, navigation or automatic submission.","只能选择一个预设。更改选择不会发送请求、导航或自动提交。"],',
      '    ["form.presetHelp","Chọn một mẫu để bắt đầu. Bạn có thể đổi trước khi lập bảng gợi ý.","Choose a preset to start. You can change it before creating the suggestions.","选择一种风格开始。生成建议前可以更改。"],'],
    ["result.kicker", '    ["result.kicker","Bảng gợi ý · chỉ trong phiên","Cue sheet · session only","提示表 · 仅限会话"],',
      '    ["result.kicker","Gợi ý hiệu ứng âm thanh","Sound effect suggestions","音效建议"],'],
    ["result.positions", '    ["result.positions","3 vị trí biên tập · không có mốc thời gian phương tiện","3 editorial positions · no media timecodes","3 个编辑位置 · 没有媒体时间码"],',
      '    ["result.positions","Ba vị trí gợi ý; chưa gắn mốc thời gian","Three suggested placements, without timestamps","三个建议位置，尚未标注时间"],'],
    ["field.languageHelp", '    ["field.languageHelp", "Ngôn ngữ để máy chủ dựng ba chỉ dẫn biên tập; không phải lựa chọn giọng đọc hoặc tệp âm thanh.", "Language used for the three editorial cues; it is not a voice or audio file choice.", "用于三个编辑提示的语言；不是声音或音频文件选择。"],',
      '    ["field.languageHelp", "Ngôn ngữ của ba gợi ý hiệu ứng bằng văn bản; không phải ngôn ngữ giọng đọc.", "Language of the three written effect suggestions, not the narration language.", "三个文字音效建议使用的语言，不是旁白语言。"],'],
    ["preset.reveal_impact.label", '    ["preset.reveal_impact.label", "Điểm nhấn mở lộ", "Reveal impact", "揭示强调"],',
      '    ["preset.reveal_impact.label", "Nhấn khi hé lộ", "Reveal impact", "揭示强调"],'],
    ["preset.reveal_impact.detail", '    ["preset.reveal_impact.detail", "Nhấn vừa phải cho khoảnh khắc mở lộ hoặc kết luận.", "A measured accent for a reveal or conclusion.", "用于揭示或结论时的适度强调。"],',
      '    ["preset.reveal_impact.detail", "Nhấn vừa phải ở khoảnh khắc hé lộ thông tin hoặc kết luận.", "A measured accent for a reveal or conclusion.", "用于揭示或结论时的适度强调。"],'],
    ["preset.reveal_impact.cue", '    ["preset.reveal_impact.cue", "Mở lộ", "Reveal", "揭示"],',
      '    ["preset.reveal_impact.cue", "Hé lộ", "Reveal", "揭示"],'],
    ["preset.caption_emphasis.cue", '    ["preset.caption_emphasis.cue", "Chú thích / CTA", "Caption / CTA", "字幕 / CTA"]',
      '    ["preset.caption_emphasis.cue", "Chú thích / lời kêu gọi", "Caption / call to action", "字幕 / 行动号召"]'],
  ]],
];

function parseRowTuple(line) {
  const [key, vi, en, zh] = JSON.parse(line.trim().replace(/,$/, ""));
  return { key, vi, en, zh };
}

const OWNERS = OWNER_SPECS.map(([owner, namespace, rows]) => {
  const records = rows.map(([key, beforeLine, afterLine], index) => ({
    owner, namespace, key, fullKey: `${namespace}.${key}`, ordinal: index + 1,
    beforeLine, afterLine, before: parseRowTuple(beforeLine), after: parseRowTuple(afterLine),
  }));
  return {
    owner, namespace, records,
    byBeforeLine: new Map(records.map((r) => [r.beforeLine, r])),
    byAfterLine: new Map(records.map((r) => [r.afterLine, r])),
    keySet: new Set(records.map((r) => r.key)),
  };
});

const SNAPSHOT_GROUPS = OWNERS.map((o) => ({ namespace: o.namespace, size: o.records.length }));
const SNAPSHOT_MAP = new Map(OWNERS.flatMap((o) => o.records.map((r) => [r.fullKey, r])));
const SIMPLE_ESCAPES = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", v: "\v", "0": "\0" };

function splitLinesWithEol(source) {
  const lines = [];
  let start = 0;
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (ch !== "\r" && ch !== "\n") continue;
    const eol = ch === "\r" && source[i + 1] === "\n" ? "\r\n" : ch;
    lines.push({ text: source.slice(start, i), eol });
    if (eol.length === 2) i++;
    start = i + 1;
  }
  if (start < source.length) lines.push({ text: source.slice(start), eol: "" });
  return lines;
}

function decodeEscape(line, pos) {
  const esc = line[pos];
  if (esc === "x" && /^[0-9a-fA-F]{2}/.test(line.slice(pos + 1))) {
    return [String.fromCharCode(parseInt(line.slice(pos + 1, pos + 3), 16)), pos + 2];
  }
  if (esc === "u" && line[pos + 1] === "{") {
    const end = line.indexOf("}", pos + 2);
    const hex = end === -1 ? "" : line.slice(pos + 2, end);
    const cp = /^[0-9a-fA-F]+$/.test(hex) ? parseInt(hex, 16) : -1;
    return cp >= 0 && cp <= 0x10ffff ? [String.fromCodePoint(cp), end] : null;
  }
  if (esc === "u" && /^[0-9a-fA-F]{4}/.test(line.slice(pos + 1))) {
    return [String.fromCharCode(parseInt(line.slice(pos + 1, pos + 5), 16)), pos + 4];
  }
  if (esc === "x" || esc === "u") return null;
  return [Object.prototype.hasOwnProperty.call(SIMPLE_ESCAPES, esc) ? SIMPLE_ESCAPES[esc] : esc, pos];
}

function extractRowKey(line) {
  const match = /^\s*\[\s*(["'`])/.exec(line);
  if (!match) return null;
  const quote = match[1];
  let out = "";
  for (let i = match[0].length; i < line.length; i++) {
    const ch = line[i];
    if (ch === quote) return out;
    if (ch !== "\\") { out += ch; continue; }
    if (++i >= line.length) return null;
    const decoded = decodeEscape(line, i);
    if (!decoded) return null;
    out += decoded[0];
    i = decoded[1];
  }
  return null;
}

function findOwnerBlock(lines, owner) {
  const declExact = `  const ${owner} = [`;
  const declRegex = new RegExp(`^\\s*(?:const|let|var)\\s+${owner}\\b`);
  const declIndices = [];
  for (let i = 0; i < lines.length; i++) {
    if (declRegex.test(lines[i].text)) declIndices.push(i);
  }
  if (declIndices.length === 0) return null;
  if (declIndices.length !== 1 || lines[declIndices[0]].text !== declExact) {
    throw new Error(`${ERROR_PREFIX}: invalid or duplicate declaration for ${owner}`);
  }
  const startIdx = declIndices[0];
  const anyDeclRegex = /^\s*(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=/;
  for (let i = startIdx + 1; i < lines.length; i++) {
    if (lines[i].text === "  ];") return { startIdx, endIdx: i };
    if (anyDeclRegex.test(lines[i].text)) break;
  }
  throw new Error(`${ERROR_PREFIX}: missing closing bracket for ${owner}`);
}

function collectOwnerEdits(lines, spec) {
  const block = findOwnerBlock(lines, spec.owner);
  if (!block) return null;
  let beforeCount = 0;
  let afterCount = 0;
  const seenKeys = new Set();
  const matchedOrdinals = [];
  const edits = [];
  for (let i = block.startIdx + 1; i < block.endIdx; i++) {
    const line = lines[i].text;
    const rec = spec.byBeforeLine.get(line) || spec.byAfterLine.get(line);
    if (rec) {
      if (seenKeys.has(rec.key)) throw new Error(`${ERROR_PREFIX}: duplicate key ${rec.key} in ${spec.owner}`);
      seenKeys.add(rec.key);
      matchedOrdinals.push(rec.ordinal);
      if (spec.byBeforeLine.has(line)) beforeCount++;
      else { afterCount++; edits.push({ lineIdx: i, beforeLine: rec.beforeLine }); }
      continue;
    }
    const rowKey = extractRowKey(line);
    if (rowKey !== null && spec.keySet.has(rowKey)) {
      throw new Error(`${ERROR_PREFIX}: unreviewed row for ${rowKey} in ${spec.owner}`);
    }
  }
  if ((beforeCount > 0 && afterCount > 0) || seenKeys.size !== spec.records.length) {
    throw new Error(`${ERROR_PREFIX}: mixed or incomplete rows in ${spec.owner}`);
  }
  for (let i = 0; i < matchedOrdinals.length; i++) {
    if (matchedOrdinals[i] !== i + 1) throw new Error(`${ERROR_PREFIX}: out-of-order rows in ${spec.owner}`);
  }
  return afterCount === spec.records.length ? edits : [];
}

export function musicPlanningCopyHistoricalSource(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError("source and file must be strings");
  }
  const normFile = file.replace(/\\/g, "/").replace(/^(?:\.\/)+/, "");
  if (normFile !== TARGET_FILE) return source;
  source = musicUploadCopilotHistoricalSource(source, normFile);
  const lines = splitLinesWithEol(source);
  const allEdits = [];
  for (const spec of OWNERS) {
    const edits = collectOwnerEdits(lines, spec);
    if (edits && edits.length > 0) allEdits.push(...edits);
  }
  if (allEdits.length === 0) return source;
  for (const edit of allEdits) lines[edit.lineIdx].text = edit.beforeLine;
  return lines.map((l) => l.text + l.eol).join("");
}

export function musicPlanningCopyHistoricalSnapshot(entries, locale) {
  if (!Array.isArray(entries)) throw new TypeError("entries must be an array");
  if (typeof locale !== "string") throw new TypeError("locale must be a string");
  if (!LOCALES.has(locale)) throw new RangeError(`Unsupported locale: ${locale}`);
  entries = musicUploadCopilotHistoricalSnapshot(entries, locale);
  const groupState = new Map(
    SNAPSHOT_GROUPS.map((g) => [g.namespace, { size: g.size, seen: new Set(), newWitness: false, oldWitness: false }])
  );
  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    if (Array.isArray(entry) && typeof entry[0] === "string") {
      const rec = SNAPSHOT_MAP.get(entry[0]);
      if (!rec) continue;
      if (entry.length !== 2 || typeof entry[1] !== "string") throw new Error(`Invalid snapshot row shape for ${entry[0]}`);
      const state = groupState.get(rec.namespace);
      if (state.seen.has(rec.key)) throw new Error(`Duplicate snapshot entry for ${entry[0]}`);
      state.seen.add(rec.key);
      const isOld = entry[1] === rec.before[locale];
      const isNew = entry[1] === rec.after[locale];
      if (!isOld && !isNew) throw new Error(`Invalid snapshot value for ${entry[0]} (${locale})`);
      if (isNew && !isOld) state.newWitness = true;
      if (isOld && !isNew) state.oldWitness = true;
      continue;
    }
    const isOwnedKeyObj = entry && typeof entry === "object" && !Array.isArray(entry) && typeof entry.key === "string" && SNAPSHOT_MAP.has(entry.key);
    if ((typeof entry === "string" && SNAPSHOT_MAP.has(entry)) || isOwnedKeyObj) {
      throw new Error("Invalid owned snapshot entry shape");
    }
  }
  const reversingNamespaces = new Set();
  for (const [namespace, state] of groupState) {
    if (!state.newWitness) continue;
    if (state.oldWitness || state.seen.size !== state.size) throw new Error(`Mixed or incomplete new snapshot rows in ${namespace} (${locale})`);
    reversingNamespaces.add(namespace);
  }
  if (reversingNamespaces.size === 0) return entries;
  return entries.map((entry) => {
    if (!Array.isArray(entry) || typeof entry[0] !== "string") return entry;
    const rec = SNAPSHOT_MAP.get(entry[0]);
    if (!rec || !reversingNamespaces.has(rec.namespace)) return entry;
    const oldVal = rec.before[locale];
    return entry[1] === oldVal ? entry : [entry[0], oldVal];
  });
}
