// Finite historical compatibility adapter for VOICE-STUDIO-DETAIL-CUSTOMER-HISTORY-06D1. Never loaded by the app.
import { voiceStudioCueCopyHistoricalSource } from "./voice-studio-cue-copy-historical.mjs";
const FAIL = "Unreviewed Voice studio detail clarity history";
export const PORTAL_FILE = "static/portal/portal.js";
export const I18N_FILE = "static/portal/portal-i18n.js";
const BRANCH_LINE = 'if (/^\\/voice-studio\\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(normalized)) {';
const POLICY_CLASS = 'class="portal-card portal-card-pad portal-voice-studio-policy"';
const DETAIL_CLASSES = ['class="portal-voice-studio-history-grid"', 'class="portal-card portal-card-pad portal-voice-studio-activity"', 'class="portal-card portal-card-pad portal-voice-studio-boundary"'];
export const PORTAL_RECORDS = Object.freeze([
  Object.freeze({ id: "resolvePageSection",
    old: 'path: "/voice-studio/:id", routePath: normalized, title: "Voice Studio", icon: ICONS.voice, section: "Voice Studio & Consent Vault",',
    new: 'path: "/voice-studio/:id", routePath: normalized, title: "Voice Studio", icon: ICONS.voice, section: voiceStudioText("page.title", "Hồ sơ giọng và lời thoại"),' }),
  Object.freeze({ id: "renderVoiceStudioPolicy",
    old: '  function renderVoiceStudioPolicy(context) {\n    const policy = context.voiceStudioPolicy && typeof context.voiceStudioPolicy === "object" ? context.voiceStudioPolicy : {};\n    const runtimeReady = [policy.tts, policy.voice_clone, policy.preview, policy.output_delivery].some((value) => ["ready", "available", "enabled"].includes(String(value || "").trim().toLowerCase()));\n    const runtimeSummary = runtimeReady\n      ? voiceStudioText("policy.runtimeReady", "Một số capability đã được máy chủ công bố; từng thao tác vẫn cần kiểm tra quyền và trạng thái riêng.")\n      : voiceStudioText("policy.runtimeGuarded", "Tạo giọng, nhân bản, nghe thử và bàn giao chỉ mở khi máy chủ công bố capability tương ứng.");\n    return `<aside class="portal-card portal-card-pad portal-voice-studio-policy"><div class="portal-card-header"><div><span class="portal-section-kicker">${safeText(voiceStudioText("policy.kicker", "GIỚI HẠN CỦA TRANG"))}</span><h2 class="portal-card-title">${safeText(voiceStudioText("policy.title", "Soạn và lưu hồ sơ, không tạo giọng nói"))}</h2><p class="portal-card-subtitle">${safeText(voiceStudioText("policy.description", "Trang chỉ giữ thông tin riêng tư và lời thoại. Không tải lên âm thanh hoặc kết nối dịch vụ tạo giọng."))}</p></div>${badge("guarded")}</div><div class="portal-voice-studio-guard-list"><p class="portal-form-note portal-voice-studio-guard-summary">${safeText(runtimeSummary)}</p></div><div class="portal-notice portal-notice--info"><span class="portal-notice-icon" aria-hidden="true">i</span><div><strong>${safeText(voiceStudioText("policy.consent.title", "Xác nhận quyền là do bạn tự khai báo"))}</strong><p>${safeText(voiceStudioText("policy.consent.description", "Hệ thống lưu lời xác nhận để tham khảo nội bộ; không xác minh danh tính, cấp quyền sử dụng hoặc mở tính năng nhân bản giọng."))}</p></div></div></aside>`;\n  }',
    new: '  function renderVoiceStudioPolicy(context) {\n    return `<aside class="portal-card portal-card-pad portal-voice-studio-policy"><div class="portal-card-header"><h2 class="portal-card-title">${safeText(voiceStudioText("policy.toggle", "Quyền sử dụng và phạm vi của hồ sơ"))}</h2></div><div class="portal-notice portal-notice--info"><span class="portal-notice-icon" aria-hidden="true">i</span><div><strong>${safeText(voiceStudioText("policy.consent.title", "Xác nhận quyền là do bạn tự khai báo"))}</strong><p>${safeText(voiceStudioText("policy.consent.description", "Hệ thống lưu lời xác nhận để tham khảo nội bộ; không xác minh danh tính, cấp quyền sử dụng hoặc mở tính năng nhân bản giọng."))}</p></div></div></aside>`;\n  }' }),
  Object.freeze({ id: "renderVoiceStudioDetailBoundary",
    old: '      <div class="portal-voice-studio-history-grid"><section class="portal-card portal-card-pad"><div class="portal-card-header"><div><span class="portal-section-kicker">${safeText(voiceStudioText("detail.sections.history", ""))}</span><h2 class="portal-card-title">${safeText(voiceStudioText("detail.sections.history", ""))}</h2><p class="portal-card-subtitle">${safeText(voiceStudioText("detail.history.description", ""))}</p></div></div>${versionMarkup}</section><section class="portal-card portal-card-pad portal-voice-studio-activity"><div class="portal-card-header"><div><span class="portal-section-kicker">${safeText(voiceStudioText("detail.sections.activity", ""))}</span><h2 class="portal-card-title">${safeText(voiceStudioText("detail.sections.activity", ""))}</h2><p class="portal-card-subtitle">${safeText(voiceStudioText("activity.description", ""))}</p></div></div>${events.length ? `<div class="portal-voice-studio-events">${events.map((item) => `<div><span aria-hidden="true">•</span><span><strong>${safeText(voiceStudioEventLabel(item.action))}</strong><small>v${safeText(String(item.revision || 1))} · ${safeText(String(item.created_at || "—"))}</small></span></div>`).join("")}</div>` : `<p class="portal-form-note">${safeText(voiceStudioText("empty.events.title", ""))}</p>`}</section></div>\n      <section class="portal-card portal-card-pad portal-voice-studio-boundary"><div class="portal-card-header"><div><span class="portal-section-kicker">${safeText(voiceStudioText("detail.sections.policy", ""))}</span><h2 class="portal-card-title">${safeText(voiceStudioText("detail.boundary.title", ""))}</h2><p class="portal-card-subtitle">${safeText(voiceStudioText("detail.boundary.description", ""))}</p></div>${badge("guarded")}</div><div class="portal-panel-list"><div class="portal-panel-row"><strong>${safeText(voiceStudioText("detail.notes.integrationTitle", ""))}</strong><span>${safeText(voiceStudioText("detail.notes.integration", ""))}</span></div><div class="portal-panel-row"><strong>${safeText(voiceStudioText("detail.notes.safetyTitle", ""))}</strong><span>${safeText(voiceStudioText("detail.notes.safety", ""))}</span></div></div></section>\n    </article>`;',
    new: '      <div class="portal-voice-studio-history-grid"><section class="portal-card portal-card-pad"><div class="portal-card-header"><div><span class="portal-section-kicker">${safeText(voiceStudioText("detail.sections.history", ""))}</span><h2 class="portal-card-title">${safeText(voiceStudioText("detail.sections.history", ""))}</h2><p class="portal-card-subtitle">${safeText(voiceStudioText("detail.history.description", ""))}</p></div></div>${versionMarkup}</section><section class="portal-card portal-card-pad portal-voice-studio-activity"><div class="portal-card-header"><div><span class="portal-section-kicker">${safeText(voiceStudioText("detail.sections.activity", ""))}</span><h2 class="portal-card-title">${safeText(voiceStudioText("detail.sections.activity", ""))}</h2><p class="portal-card-subtitle">${safeText(voiceStudioText("activity.description", ""))}</p></div></div>${events.length ? `<div class="portal-voice-studio-events">${events.map((item) => `<div><span aria-hidden="true">•</span><span><strong>${safeText(voiceStudioEventLabel(item.action))}</strong><small>v${safeText(String(item.revision || 1))} · ${safeText(String(item.created_at || "—"))}</small></span></div>`).join("")}</div>` : `<p class="portal-form-note">${safeText(voiceStudioText("empty.events.title", ""))}</p>`}</section></div>\n\n    </article>`;' }),
]);
export const I18N_RECORDS = Object.freeze([
  Object.freeze({ key: "composer.description", old: '    ,["composer.description","Chỉ tạo khung văn bản có nhãn rõ ràng; không tạo âm thanh hay công việc xử lý.","Creates labeled text outlines only; no audio or processing job is created.","仅创建带标签的文本提纲；不会生成音频或处理任务。"]', new: '    ,["composer.description","Soạn khung lời thoại để chỉnh sửa; không tạo âm thanh.","Draft a script outline to edit; no audio is generated.","编写可编辑的台词提纲；不会生成音频。"]' }),
  Object.freeze({ key: "composer.note", old: '    ,["composer.note","Khung được lưu riêng tư để rà soát thủ công.","Outlines are saved privately for manual review.","提纲会私密保存以供人工审核。"]', new: '    ,["composer.note","Bạn có thể chỉnh sửa khung lời thoại sau khi tạo.","You can edit the script outline after creating it.","创建后可以编辑台词提纲。"]' }),
  Object.freeze({ key: "detail.editor.description", old: '    ,["detail.editor.description","Mỗi lần lưu tạo một phiên bản mới. Máy chủ kiểm tra quyền sở hữu và phiên bản trước khi ghi.","Each save creates a new version. The server checks ownership and revision before writing.","每次保存都会创建新版本。服务器写入前会检查所有权和版本。"]', new: '    ,["detail.editor.description","Mỗi lần lưu sẽ tạo một phiên bản mới.","Each save creates a new version.","每次保存都会创建一个新版本。"]' }),
  Object.freeze({ key: "script.form.note", old: '    ,["script.form.note","Lưu lời thoại không gửi nội dung tới dịch vụ tạo giọng, bản nghe thử hoặc công việc xử lý.","Saving a script does not send it to voice generation, preview or processing jobs.","保存台词不会将内容发送到语音生成、试听或处理任务。"]', new: '    ,["script.form.note","Lời thoại được lưu riêng tư để bạn tiếp tục chỉnh sửa.","Scripts are saved privately so you can keep editing.","台词会私密保存，方便继续编辑。"]' }),
]);
const toCrlf = (s) => s.replace(/\n/g, "\r\n");
const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const fail = (reason) => { throw new Error(`${FAIL}: ${reason}`); };
const outsideOf = (text, r) => (r ? `${text.slice(0, r.start)}\n${text.slice(r.end)}` : text);
const assertAbsent = (text, tokens, label) => { for (const t of tokens) if (text.includes(t)) fail(label); };
function findLineHits(text, needle, allowIndent = false) {
  const hits = [];
  for (let i = text.indexOf(needle); i !== -1; i = text.indexOf(needle, i + 1)) {
    let start = i;
    while (allowIndent && start > 0 && (text[start - 1] === " " || text[start - 1] === "\t")) start -= 1;
    const end = i + needle.length;
    if ((start === 0 || text[start - 1] === "\n") && (end === text.length || text[end] === "\n" || text.slice(end, end + 2) === "\r\n")) {
      hits.push({ start: i, end, text: needle });
    }
  }
  return hits;
}
function findTopBlock(text, name, params) {
  const top = Array.from(text.matchAll(new RegExp(`^  function ${name}\\(${params}\\) \\{`, "mg")));
  if (Array.from(text.matchAll(new RegExp(`^[ \\t]*function\\s+${name}\\s*\\(`, "mg"))).length !== top.length || top.length > 1) fail(`invalid ${name}`);
  if (top.length === 0) return null;
  const start = top[0].index, eol = text.indexOf("\n", start), lineEnd = eol === -1 ? text.length : eol;
  const openLine = text.slice(start, lineEnd).replace(/\r$/, "");
  if (openLine.includes("{") && openLine.endsWith("}")) return { start, end: lineEnd, body: openLine };
  const close = text.slice(lineEnd).match(/^  \}(?=\r?\n|$)/m);
  if (!close) fail(`unclosed ${name}`);
  const end = lineEnd + close.index + close[0].length;
  return { start, end, body: text.slice(start, end) };
}
function applyEdits(source, edits) {
  let out = source;
  for (const e of [...edits].sort((a, b) => b.start - a.start)) out = out.slice(0, e.start) + e.replacement + out.slice(e.end);
  return out;
}
function peelPortal(source) {
  const vMarks = Array.from(source.matchAll(/^  const VIDEO_STUDIO_PLAN_STATE_LABELS = Object\.freeze\(\{/mg));
  if (vMarks.length > 1) fail("duplicate VIDEO_STUDIO_PLAN_STATE_LABELS");
  const owners = [findTopBlock(source, "resolvePage", "path"), findTopBlock(source, "canAct", "page, context"), findTopBlock(source, "renderVoiceStudioPolicy", "context"), findTopBlock(source, "renderVoiceVaultCards", "items, context"), findTopBlock(source, "renderVoiceStudioDetail", "page, context"), vMarks[0] ? { start: vMarks[0].index, end: vMarks[0].index } : null];
  const ordered = owners.filter(Boolean);
  for (let i = 1; i < ordered.length; i += 1) if (ordered[i - 1].end >= ordered[i].start) fail("wrong owner order");
  const [resolvePage, , policy, , detail] = owners;
  const [r1, r2, r3] = PORTAL_RECORDS;
  const edits = [];
  let branch = null, n1 = 0, o1 = 0, n2 = 0, o2 = 0, n3 = 0, o3 = 0;
  if (resolvePage) {
    const bHits = Array.from(resolvePage.body.matchAll(new RegExp(`^([ \\t]*)${escRe(BRANCH_LINE)}(?=\\r?\\n|$)`, "mg")));
    if (bHits.length > 1) fail("duplicate detail branch");
    if (bHits.length === 1) {
      const bStart = bHits[0].index, bClose = resolvePage.body.slice(bStart).match(new RegExp(`^${escRe(bHits[0][1])}\\}(?=\\r?\\n|$)`, "m"));
      if (!bClose) fail("unclosed detail branch");
      const bEnd = bStart + bClose.index + bClose[0].length, branchBody = resolvePage.body.slice(bStart, bEnd);
      branch = { start: resolvePage.start + bStart, end: resolvePage.start + bEnd };
      const hNew = findLineHits(branchBody, r1.new, true), hOld = findLineHits(branchBody, r1.old, true);
      n1 = hNew.length; o1 = hOld.length;
      if (n1 + o1 !== 1) fail("changed or missing detail route record");
      if (n1 === 1) edits.push({ start: branch.start + hNew[0].start, end: branch.start + hNew[0].end, replacement: r1.old });
    }
  }
  assertAbsent(outsideOf(source, branch), [r1.new, r1.old, 'path: "/voice-studio/:id", routePath: normalized', BRANCH_LINE], "stray resolvePage record");
  if (policy) {
    if (policy.body === r2.new || policy.body === toCrlf(r2.new)) {
      n2 = 1;
      edits.push({ start: policy.start, end: policy.end, replacement: policy.body === r2.new ? r2.old : toCrlf(r2.old) });
    } else if (policy.body === r2.old || policy.body === toCrlf(r2.old)) o2 = 1;
    else fail("changed renderVoiceStudioPolicy");
  }
  assertAbsent(outsideOf(source, policy), [r2.new, toCrlf(r2.new), r2.old, toCrlf(r2.old), POLICY_CLASS, 'voiceStudioText("policy.toggle"', 'voiceStudioText("policy.runtimeReady"', 'voiceStudioText("policy.runtimeGuarded"'], "stray policy record");
  if (detail) {
    const hNew = [...findLineHits(detail.body, r3.new), ...findLineHits(detail.body, toCrlf(r3.new))];
    const hOld = [...findLineHits(detail.body, r3.old), ...findLineHits(detail.body, toCrlf(r3.old))];
    n3 = hNew.length; o3 = hOld.length;
    if (n3 + o3 > 1) fail("duplicate detail boundary record");
    if (n3 === 1) edits.push({ start: detail.start + hNew[0].start, end: detail.start + hNew[0].end, replacement: hNew[0].text === r3.new ? r3.old : toCrlf(r3.old) });
    if (n3 + o3 === 0 && [...DETAIL_CLASSES, 'voiceStudioText("detail.sections.history"'].some((s) => detail.body.includes(s))) fail("changed detail boundary");
  }
  assertAbsent(outsideOf(source, detail), [r3.new, toCrlf(r3.new), r3.old, toCrlf(r3.old), DETAIL_CLASSES[0], DETAIL_CLASSES[2]], "stray detail boundary record");
  if (n1 + n2 + n3 === 0) return source;
  if (n1 + n2 + n3 !== 3 || o1 + o2 + o3 !== 0) fail("partial portal postimage");
  return applyEdits(source, edits);
}
function peelI18n(source) {
  const opens = Array.from(source.matchAll(/^[ \t]*const VOICE_STUDIO_UI_COPY_ROWS = \[/mg));
  if (opens.length > 1) fail("duplicate VOICE_STUDIO_UI_COPY_ROWS");
  let owner = null;
  if (opens.length === 1) {
    const start = opens[0].index, close = source.slice(start).match(/^[ \t]*\];(?=\r?\n|$)/m);
    if (!close) fail("unclosed VOICE_STUDIO_UI_COPY_ROWS");
    const end = start + close.index + close[0].length;
    owner = { start, end, body: source.slice(start, end) };
  }
  const newValues = I18N_RECORDS.map((r) => JSON.parse(r.new.trim().replace(/^,/, "")).slice(1));
  for (const line of source.matchAll(/^.*$/gm)) {
    const candidate = line[0].trim().replace(/^,/, "").replace(/,$/, "");
    if (!/^[ \t\r]*\[/.test(candidate)) continue;
    if (!candidate.includes("\\") && !newValues.some((values) => values.every((value) => candidate.includes(value)))) continue;
    let row; try { row = JSON.parse(candidate); } catch { continue; }
    if (!Array.isArray(row) || row.length !== 4) continue;
    const index = newValues.findIndex((values) => values.every((value, i) => row[i + 1] === value));
    if (index >= 0 && (!owner || line.index < owner.start || line.index >= owner.end || line[0].replace(/\r$/, "") !== I18N_RECORDS[index].new)) fail("changed or misplaced i18n tuple");
  }
  assertAbsent(outsideOf(source, owner), I18N_RECORDS.flatMap((r) => [r.new, r.old, r.new.slice(5), r.old.slice(5)]), "stray i18n record");
  if (!owner) return source;
  let newCount = 0;
  const edits = [];
  for (const r of I18N_RECORDS) {
    const hits = Array.from(owner.body.matchAll(new RegExp(`^[ \\t]*,?[ \\t]*\\["${escRe(r.key)}",[^\\r\\n]*(?=\\r?\\n|$)`, "mg")));
    if (hits.length > 1) fail(`duplicate i18n key ${r.key}`);
    if (hits.length === 1) {
      const line = hits[0][0];
      if (line === r.new) { newCount += 1; edits.push({ start: owner.start + hits[0].index, end: owner.start + hits[0].index + line.length, replacement: r.old }); }
      else if (line !== r.old) fail(`changed i18n row ${r.key}`);
    }
  }
  if (newCount === 0) return source;
  if (newCount !== I18N_RECORDS.length) fail("partial i18n postimage");
  return applyEdits(source, edits);
}
export function voiceStudioDetailClarityHistoricalSource(source, file) {
  if (typeof source !== "string") throw new TypeError(`${FAIL}: source must be a string`);
  if (typeof file !== "string") throw new TypeError(`${FAIL}: file must be a string`);
  const current = voiceStudioCueCopyHistoricalSource(source, file);
  if (file === PORTAL_FILE) return peelPortal(current);
  if (file === I18N_FILE) return peelI18n(current);
  return current;
}
