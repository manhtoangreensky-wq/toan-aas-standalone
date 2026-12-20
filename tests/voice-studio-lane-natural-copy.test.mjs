import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import vm from 'node:vm';
import { adminCustomerCreateDialogHistoricalSource } from './helpers/admin-customer-create-dialog-historical.mjs';
import { voiceStudioDefaultLabelHistoricalSource } from './helpers/voice-studio-default-label-historical.mjs';

const BASE_SHA = 'eebc8bbe3f39c90604b7b8496d7d0e4c44d4057f';
const PROFILE_ID = '00000000-0000-4000-8000-000000000001';
const CUSTOMER_TITLE = 'Customer media studio TikTok Facebook <b>x</b>';
const ESCAPED_TITLE = 'Customer media studio TikTok Facebook &lt;b&gt;x&lt;/b&gt;';
const EXPECTED = {
  vi: ['Chọn giọng mặc định, giọng đã lưu hoặc tìm hiểu cách thêm giọng.', 'Xem các hồ sơ giọng đã lưu trong tài khoản của bạn.'],
  en: ['Choose a default voice, reuse a saved voice, or see how to add a voice.', 'View the voice profiles saved in your account.'],
  zh: ['选择默认语音、重复使用已保存的语音，或了解如何添加语音。', '查看保存在您账户中的语音档案。'],
};

const readCurrent = (rel) => voiceStudioDefaultLabelHistoricalSource(adminCustomerCreateDialogHistoricalSource(fs.readFileSync(path.join(process.cwd(), rel), 'utf8'), rel), rel);
const readGitBase = (rel) => execFileSync('git', ['show', `${BASE_SHA}:${rel}`], { cwd: process.cwd(), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
const fixedText = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const section = (src, start, end) => { const a = src.indexOf(start), b = src.indexOf(end, a + start.length); assert.ok(a >= 0 && b > a, start); return src.slice(a, b); };
const fn = (src, name) => { const a = src.indexOf(`  function ${name}(`), b = src.indexOf('\n  }', a) + 4; assert.ok(a >= 0 && b > a, name); return src.slice(a, b); };

function createRenderer(source, catalog, locale) {
  const ctx = {
    ICONS: { voice: 'voice', prompt: 'prompt' }, ALLOWED_STATES: new Set(['ready', 'guarded', 'read_only', 'empty']),
    renderHero: () => '', renderEmpty: (title, desc) => `<h2>${title}</h2><p>${desc}</p>`, transientFormValues: () => ({}),
    safeCatalogRoute: (v) => v, isNavCurrent: () => false, CUSTOMER_APPLICATION_ROUTE: /^\/[a-z0-9][a-z0-9._~/-]*$/i,
  };
  vm.createContext(ctx); vm.runInContext(catalog, ctx);
  ctx.uiText = (key, fallback, params) => (ctx.TOANAASI18n.has(key) ? ctx.TOANAASI18n.t(key, params, locale) : fallback);
  vm.runInContext([
    ...['safeText', 'badge', 'validProjectId', 'memoryListingPagination', 'renderMemoryPagination'].map((n) => fn(source, n)),
    section(source, '  function renderFields(', '  function statusMessage('),
    section(source, '  // Voice Studio is intentionally distinct', '  function renderVoiceCueSheet('),
    fn(source, 'currentCustomerWorkflowGroup'),
  ].join('\n'), ctx);
  return ctx.renderVoiceStudio;
}

const deepFreeze = (v) => { if (v && typeof v === 'object') { Object.freeze(v); for (const k of Object.keys(v)) deepFreeze(v[k]); } return v; };
function renderFrozen(renderVoiceStudio, routePath, overrides = {}) {
  const route = { path: routePath }, data = {
    capabilities: { 'voice-studio-view': true, 'voice-vault-create': true }, voiceStudioReadState: 'ready',
    voiceStudioListing: { pagination: { offset: 50, returned: 1, previous_offset: 0, has_more: true, next_offset: 100 } },
    voiceStudioEvents: [{ action: 'vault_created', revision: 1, created_at: '2026-10-07' }],
    voiceVaults: [{ id: PROFILE_ID, title: CUSTOMER_TITLE, state: 'active', vault_kind: 'brand_narration', consent_status: 'self_attested', is_default: true, revision: 1, policy: { status: 'guarded' } }],
    ...overrides,
  };
  const routeSnap = structuredClone(route), dataSnap = structuredClone(data);
  deepFreeze(route); deepFreeze(data);
  const html = renderVoiceStudio(route, data);
  assert.deepEqual(route, routeSnap); assert.deepEqual(data, dataSnap);
  return html;
}

function inspectAndMaskLanes(html) {
  const cards = [...html.matchAll(/<[a-z0-9]+\b[^>]*\bclass="[^"]*\bportal-voice-lane-card\b[^"]*"[^>]*>/g)];
  if (cards.length === 0) return { hasLanes: false, cards, masked: html, railText: null, savedText: null };
  assert.equal(cards.length, 3);
  const railPara = [...html.slice(0, cards[0].index).matchAll(/<p(?=[\s>])([^>]*)>([\s\S]*?)<\/p>/g)].at(-1);
  const card2Start = cards[1].index, card2Html = html.slice(card2Start, cards[2].index);
  assert.ok(railPara, 'rail heading paragraph missing'); assert.match(card2Html, /href="\/voice\/saved"/);
  const actionMatches = [...card2Html.matchAll(/<span(?=[\s>])[^>]*\sclass="[^"]*\bportal-voice-lane-action\b[^"]*"[^>]*>/g)];
  const copyOwners = [...card2Html.matchAll(/<span(?=[\s>])[^>]*\sclass="[^"]*\bportal-voice-lane-copy\b[^"]*"[^>]*>/g)];
  assert.equal(actionMatches.length, 1, 'saved card action span missing or duplicate');
  assert.equal(copyOwners.length, 1, 'saved card copy owner missing or duplicate');
  const copyMatches = [...card2Html.matchAll(/(<span(?=[\s>])[^>]*\sclass="[^"]*\bportal-voice-lane-copy\b[^"]*"[^>]*>\s*<strong(?=[\s>])[^>]*>(?:(?!<\/?strong(?=[\s>]))[\s\S])*?<\/strong>\s*<span(?=[\s>])[^>]*>)((?:(?!<\/?span(?=[\s>]))[\s\S])*?)(<\/span>\s*<\/span>)/g)];
  assert.equal(copyMatches.length, 1, 'saved card description span missing or ambiguous');
  const savedCopy = copyMatches[0], localEnd = savedCopy.index + savedCopy[1].length + savedCopy[2].length;
  assert.ok(savedCopy.index + savedCopy[0].length <= actionMatches[0].index && localEnd < actionMatches[0].index, 'saved card description must precede action span');
  const railStart = railPara.index + 2 + railPara[1].length + 1, railEnd = railStart + railPara[2].length;
  const savedStart = card2Start + savedCopy.index + savedCopy[1].length, savedEnd = savedStart + savedCopy[2].length;
  return { hasLanes: true, cards, railText: railPara[2], savedText: savedCopy[2], masked: `${html.slice(0, railStart)}__LANE_DESC__${html.slice(railEnd, savedStart)}__SAVED_DESC__${html.slice(savedEnd)}` };
}

const FILES = ['static/portal/portal.js', 'static/portal/portal-i18n.js'];
const [currentSource, currentCatalog] = FILES.map(readCurrent);
const [baseSource, baseCatalog] = FILES.map(readGitBase);

for (const locale of ['vi', 'en', 'zh']) {
  const renderCurrent = createRenderer(currentSource, currentCatalog, locale);
  const renderBase = createRenderer(baseSource, baseCatalog, locale);
  const [expectedLane, expectedSaved] = EXPECTED[locale];
  test(`Voice Studio natural lane copy visible once at real owners (${locale})`, () => {
    for (const routePath of ['/voice-studio', '/voice-studio/new']) {
      const html = renderFrozen(renderCurrent, routePath), info = inspectAndMaskLanes(html), text = fixedText(html);
      assert.equal(info.hasLanes, true);
      assert.equal(info.railText.trim(), expectedLane);
      assert.equal(info.savedText.trim(), expectedSaved);
      for (const msg of [expectedLane, expectedSaved]) assert.equal(text.split(msg).length - 1, 1);
    }
  });
  test(`Voice Studio whole HTML matches Git BASE outside masked lane paragraphs (${locale})`, () => {
    for (const routePath of ['/voice-studio', '/voice-studio/new']) {
      const cur = inspectAndMaskLanes(renderFrozen(renderCurrent, routePath));
      const base = inspectAndMaskLanes(renderFrozen(renderBase, routePath));
      assert.ok(cur.hasLanes && base.hasLanes); assert.equal(cur.masked, base.masked);
    }
  });
  test(`Voice Studio keeps escaped customer title, lane order/hrefs and safety guards (${locale})`, () => {
    for (const routePath of ['/voice-studio', '/voice-studio/new']) {
      const html = renderFrozen(renderCurrent, routePath), { hasLanes, cards } = inspectAndMaskLanes(html);
      assert.ok(hasLanes && html.includes(ESCAPED_TITLE) && html.includes(`/voice-studio/${PROFILE_ID}`));
      assert.doesNotMatch(html, /<b>x<\/b>/);
      for (const pat of [/data-voice-lane=/g, /class="portal-voice-lane-card"/g, /class="portal-voice-lane-action"/g]) assert.equal((html.match(pat) || []).length, 3);
      const idx = ['/voice/tts', '/voice/saved', '/voice/clone'].map((h, i) => html.indexOf(`href="${h}"`, cards[i].index));
      assert.ok(idx[0] > cards[0].index && idx[0] < cards[1].index && idx[1] > cards[1].index && idx[1] < cards[2].index && idx[2] > cards[2].index);
      assert.doesNotMatch(html, /<audio\b|<video\b|onclick=|type="file"/i);
      if (locale !== 'en') assert.doesNotMatch(fixedText(html), /\bprovider\b/i);
    }
  });
  test(`Voice Studio read states and missing view cap match BASE and keep controls hidden (${locale})`, () => {
    for (const overrides of ['loading', 'failed', 'guarded'].map((s) => ({ voiceStudioReadState: s })).concat({ capabilities: {} })) {
      const curHtml = renderFrozen(renderCurrent, '/voice-studio', overrides);
      const cur = inspectAndMaskLanes(curHtml), base = inspectAndMaskLanes(renderFrozen(renderBase, '/voice-studio', overrides));
      assert.equal(cur.hasLanes, base.hasLanes); assert.equal(cur.masked, base.masked);
      assert.doesNotMatch(curHtml, /Customer media studio TikTok Facebook|<b>x<\/b>|&lt;b&gt;x&lt;\/b&gt;/);
      assert.ok(!curHtml.includes(PROFILE_ID));
      if (overrides.capabilities) assert.doesNotMatch(curHtml, /data-portal-action="voice-vault-create"/);
      assert.doesNotMatch(curHtml, /<audio\b|<video\b|onclick=/i);
    }
  });
}
