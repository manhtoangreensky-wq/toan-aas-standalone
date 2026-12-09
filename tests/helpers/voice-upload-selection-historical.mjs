// Finite historical compatibility adapter for VOICE-UPLOAD-SELECTION-COPY-05. Never loaded by the app.
import assert from "node:assert/strict";
import { musicUploadCopilotHistoricalSource } from "./music-upload-copilot-historical.mjs";
import { voiceMusicUiHistoricalSource } from "./voice-music-ui-historical.mjs";
import { voiceStudioDetailClarityHistoricalSource } from "./voice-studio-detail-clarity-historical.mjs";
import { voiceStudioDetailLabelHistoricalSource } from "./voice-studio-detail-label-historical.mjs";

const FAIL = "Unreviewed voice upload selection history";
const PORTAL_FILE = "static/portal/portal.js";
const I18N_FILE = "static/portal/portal-i18n.js";

const PORTAL_FN_OPEN = "  function renderFormCard(page, context) {";
const PORTAL_FN_CLOSE = "  }";
const PORTAL_VOICE_OPEN = "    if (voiceTask) {";
const PORTAL_VOICE_CLOSE = "    }";
const PORTAL_MAP_OPEN = "      const fields = page.fields.map((field) => ({";
const PORTAL_MAP_CLOSE = "      }));";
const PORTAL_PREV_LINE = "        helpKey: field.help ? `voiceUi.field.${field.name}.help` : undefined,";
const PORTAL_INSERT_LINE = '        stagedHelpKey: field.type === "file" ? "voiceUi.form.staged" : undefined,';
const PORTAL_NEXT_LINE = '        checkboxLabelKey: field.type === "checkbox" ? "voiceUi.field.consent.confirm" : undefined,';
const PORTAL_PRICING_OLD = '        <div class="portal-subdub-extension-step"><strong>${safeText(uiText("subdubExtensionUi.balanceTitle", "3. Kiểm tra số dư"))}</strong><span>${safeText(uiText("subdubExtensionUi.balanceBody", "Cần tài khoản đã nạp Xu. Cước dịch trực tiếp bằng hai lần cước Phụ đề & Lồng tiếng thông thường."))}</span></div>';
const PORTAL_PRICING_NEW = '        <div class="portal-subdub-extension-step"><strong>${safeText(uiText("subdubExtensionUi.balanceTitle", "3. Kiểm tra số dư"))}</strong><span>${safeText(uiText("subdubExtensionUi.balanceBody", "Cần tài khoản đã nạp Xu để sử dụng dịch trực tiếp."))}</span></div>';
const SUBDUB_FALLBACK_MARKER = "    const extensionBalanceFallback = {";
const SUBDUB_BANNER_MARKER = "    const extensionBannerHtml = `";
const SUBDUB_BALANCE_NEW = '<span>${safeText(extensionBalanceFallback)}</span>';
const SUBDUB_BALANCE_OLD = '<span>${safeText(uiText("subdubExtensionUi.balanceBody", "Cần tài khoản đã nạp Xu để sử dụng dịch trực tiếp."))}</span>';
const PORTAL_INSERT_NO_COMMA = PORTAL_INSERT_LINE.trim().slice(0, -1);

const I18N_OWNER_OPEN = "  const VOICE_UI_COPY_ROWS = [";
const I18N_OWNER_CLOSE = "  ];";
const I18N_VI = "Đã chọn {count} tệp. Bạn không cần chọn lại khi tiếp tục.";
const I18N_EN = "Files selected: {count}. You do not need to select them again to continue.";
const I18N_ZH = "已选择 {count} 个文件。继续时无需重新选择。";
const I18N_INSERT_ROW = `    ["form.staged",${JSON.stringify(I18N_VI)},${JSON.stringify(I18N_EN)},${JSON.stringify(I18N_ZH)}],`;
const I18N_NEXT_ROW = '    ["form.textCount","{words} từ · {characters} ký tự","{words} words · {characters} characters","{words} 个词段 · {characters} 个字符"],';
const I18N_INSERT_NO_COMMA = I18N_INSERT_ROW.trim().slice(0, -1);
const I18N_KEY = "voiceUi.form.staged";

const COMMENT_LINE_RE = /^\s*(?:\/\/|\/\*|\*)/;
const I18N_PARTIAL_PREFIX_RE = /^[ \t]*\["form\.s(?![^"\n]*",)/m;

function hasUniformEol(text, eol) {
  if (/\r(?!\n)/.test(text)) return false;
  return eol === "\r\n" ? !/(?:^|[^\r])\n/.test(text) : !/\r/.test(text);
}

function findLineStarts(source, marker, from = 0, to = source.length) {
  const hits = [];
  let pos = from;
  while (pos < to) {
    const idx = source.indexOf(marker, pos);
    if (idx < 0 || idx >= to) break;
    const end = idx + marker.length;
    if ((idx === 0 || source[idx - 1] === "\n") && (end === source.length || source[end] === "\n" || source[end] === "\r")) {
      hits.push(idx);
    }
    pos = end;
  }
  return hits;
}

function findClosedBlock(source, start, closeMarker, limit = source.length) {
  const firstNl = source.indexOf("\n", start);
  if (firstNl < 0 || firstNl >= limit) return { closed: false, eol: null, start, end: limit };
  const eol = firstNl > start && source[firstNl - 1] === "\r" ? "\r\n" : "\n";
  const needle = "\n" + closeMarker;
  let pos = firstNl;
  while (pos < limit) {
    const idx = source.indexOf(needle, pos);
    if (idx < 0 || idx >= limit) break;
    const after = idx + needle.length;
    if (after === source.length || source[after] === "\n" || source[after] === "\r") {
      const end = source[after] === "\r" && source[after + 1] === "\n"
        ? after + 2
        : source[after] === "\n" ? after + 1 : after;
      return { closed: true, eol, start, end };
    }
    pos = after;
  }
  return { closed: false, eol, start, end: limit };
}

function hasInsidePortalWitness(block) {
  return block.includes("stagedHelpKey") || block.includes("form.staged");
}

function hasOutsidePortalSignal(text) {
  if (text.includes(PORTAL_INSERT_NO_COMMA)) return true;
  if (text.includes(I18N_KEY)) {
    for (const line of text.split(/\r?\n/)) {
      if (!line.includes(I18N_KEY)) continue;
      if (!COMMENT_LINE_RE.test(line) || line.includes("stagedHelpKey:") || line.includes('field.type === "file"')) return true;
    }
  }
  return findLineStarts(text, PORTAL_VOICE_OPEN).some((start) => {
    const block = findClosedBlock(text, start, PORTAL_VOICE_CLOSE);
    return hasInsidePortalWitness(text.slice(block.start, block.end));
  });
}

function peelPortal(source) {
  const fallbackHits = source.split(SUBDUB_FALLBACK_MARKER).length - 1;
  if (fallbackHits > 1) assert.fail(`${FAIL}: duplicate SubDub customer fallback`);
  if (fallbackHits === 1) {
    const start = source.indexOf(SUBDUB_FALLBACK_MARKER);
    const banner = source.indexOf(SUBDUB_BANNER_MARKER, start);
    assert.ok(banner > start, `${FAIL}: malformed SubDub customer fallback`);
    const suffix = source.slice(banner).replace(SUBDUB_BALANCE_NEW, SUBDUB_BALANCE_OLD);
    assert.notEqual(suffix, source.slice(banner), `${FAIL}: malformed SubDub customer fallback`);
    source = source.slice(0, start) + suffix;
  }
  const pricingHits = source.split(PORTAL_PRICING_NEW).length - 1;
  if (pricingHits > 1) assert.fail(`${FAIL}: duplicate customer pricing copy`);
  const pricingPeeled = pricingHits === 1 ? source.replace(PORTAL_PRICING_NEW, PORTAL_PRICING_OLD) : source;
  const fnStarts = findLineStarts(source, PORTAL_FN_OPEN);
  if (fnStarts.length !== 1) {
    assert.ok(!hasOutsidePortalSignal(source), `${FAIL}: missing or duplicate renderFormCard owner with owned signal`);
    return pricingPeeled;
  }
  const fnBlock = findClosedBlock(source, fnStarts[0], PORTAL_FN_CLOSE);
  const voiceStarts = findLineStarts(source, PORTAL_VOICE_OPEN, fnBlock.start, fnBlock.end);
  if (!fnBlock.closed || voiceStarts.length !== 1) {
    assert.ok(!hasOutsidePortalSignal(source), `${FAIL}: missing, duplicate, or truncated voiceTask owner`);
    return pricingPeeled;
  }
  const voiceBlock = findClosedBlock(source, voiceStarts[0], PORTAL_VOICE_CLOSE, fnBlock.end);
  const outside = source.slice(0, voiceBlock.start) + "\n" + source.slice(voiceBlock.end);
  const blockText = source.slice(voiceBlock.start, voiceBlock.end);
  if (!voiceBlock.closed) {
    assert.ok(!hasOutsidePortalSignal(outside) && !hasInsidePortalWitness(blockText), `${FAIL}: truncated voiceTask owner`);
    return pricingPeeled;
  }
  if (!hasInsidePortalWitness(blockText)) {
    assert.ok(!hasOutsidePortalSignal(outside), `${FAIL}: misplaced portal postimage or signal outside owner`);
    return source;
  }
  assert.ok(!/\r(?!\n)/.test(source) && hasUniformEol(blockText, voiceBlock.eol), `${FAIL}: invalid EOL in portal owner`);
  assert.ok(!hasOutsidePortalSignal(outside), `${FAIL}: misplaced portal postimage or signal outside owner`);
  const eol = voiceBlock.eol;
  const mapStart = blockText.indexOf(PORTAL_MAP_OPEN + eol);
  const mapEnd = mapStart >= 0 ? blockText.indexOf(eol + PORTAL_MAP_CLOSE + eol, mapStart) : -1;
  assert.ok(mapStart >= 0 && mapEnd > mapStart, `${FAIL}: missing page.fields.map owner`);
  const mapBody = blockText.slice(mapStart, mapEnd + eol.length + PORTAL_MAP_CLOSE.length);
  const target = PORTAL_PREV_LINE + eol + PORTAL_INSERT_LINE + eol + PORTAL_NEXT_LINE + eol;
  const restoredSeq = PORTAL_PREV_LINE + eol + PORTAL_NEXT_LINE + eol;
  assert.equal(mapBody.split(target).length - 1, 1, `${FAIL}: missing, altered, or duplicate portal postimage`);
  const peeledBlock = blockText.replace(target, () => restoredSeq);
  assert.ok(!hasInsidePortalWitness(peeledBlock), `${FAIL}: extra owned portal witness inside owner`);
    return pricingPeeled.slice(0, voiceBlock.start) + peeledBlock + pricingPeeled.slice(voiceBlock.end);
}

function hasInsideI18nWitness(block) {
  return block.includes("form.stag") || block.includes(I18N_VI) || block.includes(I18N_EN) || block.includes(I18N_ZH)
    || block.includes(I18N_KEY) || I18N_PARTIAL_PREFIX_RE.test(block);
}

function hasOutsideI18nSignal(text) {
  if (text.includes(I18N_INSERT_NO_COMMA)) return true;
  for (const line of text.split(/\r?\n/)) {
    if (COMMENT_LINE_RE.test(line)) continue;
    if (line.includes(I18N_KEY)) return true;
    const hits = Number(line.includes(I18N_VI)) + Number(line.includes(I18N_EN)) + Number(line.includes(I18N_ZH));
    if (hits >= 2) return true;
  }
  return false;
}

function peelI18n(source) {
  const ownerStarts = findLineStarts(source, I18N_OWNER_OPEN);
  if (ownerStarts.length !== 1) {
    const anyInside = ownerStarts.some((start) => {
      const b = findClosedBlock(source, start, I18N_OWNER_CLOSE);
      return hasInsideI18nWitness(source.slice(b.start, b.end));
    });
    assert.ok(!anyInside && !hasOutsideI18nSignal(source), `${FAIL}: missing or duplicate VOICE_UI_COPY_ROWS owner`);
    return source;
  }
  const ownerBlock = findClosedBlock(source, ownerStarts[0], I18N_OWNER_CLOSE);
  const outside = source.slice(0, ownerBlock.start) + "\n" + source.slice(ownerBlock.end);
  const blockText = source.slice(ownerBlock.start, ownerBlock.end);
  if (!ownerBlock.closed) {
    assert.ok(!hasInsideI18nWitness(blockText) && !hasOutsideI18nSignal(outside), `${FAIL}: truncated VOICE_UI_COPY_ROWS owner`);
    return source;
  }
  if (!hasInsideI18nWitness(blockText)) {
    assert.ok(!hasOutsideI18nSignal(outside), `${FAIL}: misplaced i18n postimage or signal outside owner`);
    return source;
  }
  assert.ok(!/\r(?!\n)/.test(source) && hasUniformEol(blockText, ownerBlock.eol), `${FAIL}: invalid EOL in i18n owner`);
  assert.ok(!hasOutsideI18nSignal(outside), `${FAIL}: misplaced i18n postimage or signal outside owner`);
  const eol = ownerBlock.eol;
  const target = I18N_INSERT_ROW + eol + I18N_NEXT_ROW + eol;
  const restoredSeq = I18N_NEXT_ROW + eol;
  assert.equal(blockText.split(target).length - 1, 1, `${FAIL}: missing, altered, or duplicate i18n postimage`);
  const peeledBlock = blockText.replace(target, () => restoredSeq);
  assert.ok(!hasInsideI18nWitness(peeledBlock), `${FAIL}: extra owned i18n witness inside owner`);
  return source.slice(0, ownerBlock.start) + peeledBlock + source.slice(ownerBlock.end);
}

export function voiceUploadSelectionHistoricalSource(source, file) {
  assert.equal(typeof source, "string", `${FAIL}: source must be a string`);
  if (file === PORTAL_FILE || file === I18N_FILE) {
    source = musicUploadCopilotHistoricalSource(source, file);
  }
  const base = typeof file === "string" ? voiceMusicUiHistoricalSource(voiceStudioDetailLabelHistoricalSource(voiceStudioDetailClarityHistoricalSource(source, file), file), file) : source;
  if (file === PORTAL_FILE) return peelPortal(base);
  if (file === I18N_FILE) return peelI18n(base);
  return base;
}
