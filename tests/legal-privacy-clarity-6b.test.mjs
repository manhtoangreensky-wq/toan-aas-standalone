import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { renderPlainLanguage } from './helpers/account-plain-language-render.mjs';
import { shellMetadataNaturalCopy6c1HistoricalSource } from './helpers/shell-metadata-natural-copy-6c1-historical.mjs';
import { applyVoiceScriptHistoryHistorical } from './helpers/voice-script-history-historical.mjs';
import { applyStep6ClosureHistorical } from './helpers/step6-closure-historical.mjs';

const BASE_SHA = 'a61bffa647d860b4ee28444ef491a49872e2db48';
const ROUTES = ['/legal', '/privacy'];
const LOCALES = ['vi', 'en', 'zh'];
const CONTROL_ROUTES = ['/onboarding', '/account/activity'];
const EXPECTED_KEYS = [
  'page.legal.title',
  'page.legal.description',
  'page.privacy.title',
  'page.privacy.description',
  'notice.title',
  'notice.legalBody',
  'notice.privacyBody',
];

const AUTHORITY = {
  vi: {
    'page.legal.title': 'Điều khoản sử dụng',
    'page.legal.description': 'Thông tin về điều khoản sử dụng của TOAN AAS.',
    'page.privacy.title': 'Chính sách riêng tư',
    'page.privacy.description': 'Thông tin về quyền riêng tư khi sử dụng TOAN AAS.',
    'notice.title': 'Chưa có nội dung chính thức',
    'notice.legalBody': 'Điều khoản sử dụng chưa được công bố tại đây.',
    'notice.privacyBody': 'Chính sách riêng tư chưa được công bố tại đây.',
  },
  en: {
    'page.legal.title': 'Terms of Use',
    'page.legal.description': 'Information about the TOAN AAS Terms of Use.',
    'page.privacy.title': 'Privacy Policy',
    'page.privacy.description': 'Information about privacy when using TOAN AAS.',
    'notice.title': 'No official content yet',
    'notice.legalBody': 'The Terms of Use have not been published here yet.',
    'notice.privacyBody': 'The Privacy Policy has not been published here yet.',
  },
  zh: {
    'page.legal.title': '使用条款',
    'page.legal.description': '关于 TOAN AAS 使用条款的信息。',
    'page.privacy.title': '隐私政策',
    'page.privacy.description': '关于使用 TOAN AAS 时隐私方面的信息。',
    'notice.title': '暂无正式内容',
    'notice.legalBody': '使用条款尚未在此发布。',
    'notice.privacyBody': '隐私政策尚未在此发布。',
  },
};

const EXACT_REQUIRED_CSS_APPEND =
  '\n/* PUBLIC-LEGAL-PRIVACY-CLARITY-6B: readable public notice only. */\n' +
  ':root .portal-page.portal-legal-privacy-page .portal-notice--info {\n' +
  '  background: var(--portal-control-surface);\n' +
  '  border-color: var(--portal-border);\n' +
  '  color: var(--portal-ink);\n' +
  '}\n' +
  ':root .portal-page.portal-legal-privacy-page .portal-notice--info strong {\n' +
  '  color: var(--portal-ink);\n' +
  '  font-size: 16px;\n' +
  '  line-height: 1.5;\n' +
  '}\n' +
  ':root .portal-page.portal-legal-privacy-page .portal-notice--info p {\n' +
  '  color: var(--portal-ink);\n' +
  '  font-size: 16px;\n' +
  '  line-height: 1.625;\n' +
  '}\n';

function gitShowBase(relPath) {
  return execFileSync('git', ['show', `${BASE_SHA}:${relPath}`], {
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
}

const currentI18n = fs.readFileSync('static/portal/portal-i18n.js', 'utf8');
const currentPortal = fs.readFileSync('static/portal/portal.js', 'utf8');
const baseI18n = gitShowBase('static/portal/portal-i18n.js');
const basePortal = gitShowBase('static/portal/portal.js');

function extractFirstArticle(html) {
  const match = /<article\b[^>]*>/i.exec(html);
  assert.ok(match, 'Rendered HTML must include <article>');
  const start = match.index;
  let depth = 0;
  for (const tag of html.slice(start).matchAll(/<\/?article\b[^>]*>/gi)) {
    depth += tag[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return html.slice(start, start + tag.index + tag[0].length);
  }
  throw new Error('Rendered <article> has no closing tag');
}

function extractCardRegion(article) {
  const heroIdx = article.indexOf('<section class="portal-hero"');
  assert.ok(heroIdx >= 0, 'Article must contain portal-hero section');
  let depth = 0;
  for (const tag of article.slice(heroIdx).matchAll(/<\/?section\b[^>]*>/gi)) {
    depth += tag[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return article.slice(heroIdx + tag.index + tag[0].length).replace(/<\/article>\s*$/i, '');
  }
  throw new Error('portal-hero section has no closing tag');
}

function collectClasses(html) {
  const tokens = [];
  for (const m of html.matchAll(/\bclass="([^"]*)"/gi)) {
    for (const token of m[1].split(/\s+/)) {
      if (token) tokens.push(token);
    }
  }
  return tokens;
}

function stripTags(html) {
  return html.replace(/<[^>]*>/g, '').trim();
}

for (const locale of LOCALES) {
  for (const route of ROUTES) {
    test(`target ${locale} ${route} renders readable single notice without panels or actions`, () => {
      const keyPrefix = route === '/privacy' ? 'privacy' : 'legal';
      const auth = AUTHORITY[locale];
      const raw = { session: { authenticated: false }, profile: {} };
      const { html, messages } = renderPlainLanguage(locale, route, raw, '', {
        i18n: currentI18n,
        portal: currentPortal,
      });
      const article = extractFirstArticle(html);
      const openTag = article.match(/^<article\b([^>]*)>/i);
      assert.ok(openTag);
      const articleClasses = collectClasses(openTag[0]);
      assert.ok(articleClasses.includes('portal-page'));
      assert.ok(articleClasses.includes('portal-legal-privacy-page'));

      const h1 = article.match(/<h1\b[^>]*class="[^"]*\bportal-title\b[^"]*"[^>]*>([\s\S]*?)<\/h1>/i);
      const desc = article.match(/<p\b[^>]*class="[^"]*\bportal-description\b[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
      assert.ok(h1 && desc);
      assert.equal(stripTags(h1[1]), auth[`page.${keyPrefix}.title`]);
      assert.equal(stripTags(desc[1]), auth[`page.${keyPrefix}.description`]);

      const card = extractCardRegion(article);
      const classes = collectClasses(card);
      assert.equal(classes.filter((c) => c === 'portal-card').length, 1);
      assert.equal(classes.filter((c) => c === 'portal-notice').length, 1);
      assert.deepEqual(classes.filter((c) => c.startsWith('portal-notice--')), ['portal-notice--info']);
      assert.equal(classes.filter((c) => c === 'portal-panel-list' || c === 'portal-panel-row').length, 0);
      assert.ok(card.includes('aria-hidden'));
      assert.doesNotMatch(card, /<form\b|<button\b|<h[1-6]\b|<li\b|\bdata-portal-action\s*=|\bhref\s*=/i);

      const strongs = [...card.matchAll(/<strong\b[^>]*>([\s\S]*?)<\/strong>/gi)].map((m) => stripTags(m[1]));
      const paragraphs = [...card.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi)].map((m) => stripTags(m[1]));
      assert.deepEqual(strongs, [auth['notice.title']]);
      assert.deepEqual(paragraphs, [auth[`notice.${keyPrefix}Body`]]);

      const activeKeys = Object.keys(messages)
        .filter((k) => k.startsWith('legalPrivacy.'))
        .map((k) => k.slice('legalPrivacy.'.length))
        .sort();
      assert.deepEqual(activeKeys, [...EXPECTED_KEYS].sort());
      for (const bad of ['Khung hiển thị', 'reviewed shell', '已审核框架', 'phiên bản và ngày hiệu lực', 'version and effective date', '版本和生效日期']) {
        assert.ok(!article.includes(bad), `Unexpected old copy: ${bad}`);
      }
    });
  }
}

for (const locale of LOCALES) {
  for (const route of ROUTES) {
    test(`escaping ${locale} ${route} escapes injected HTML in legalPrivacy.notice.title`, () => {
      const payload = '<img src=x onerror=alert(1)>';
      let count = 0;
      const mutatedI18n = currentI18n.replace(
        /("legalPrivacy\.notice\.title"\s*:\s*)"(?:\\.|[^"\\])*"/g,
        (_m, prefix) => {
          count += 1;
          return `${prefix}${JSON.stringify(payload)}`;
        }
      );
      assert.equal(count, 3);
      const raw = { session: { authenticated: false }, profile: {} };
      const snapshot = JSON.stringify(raw);
      const { html } = renderPlainLanguage(locale, route, raw, '', {
        i18n: mutatedI18n,
        portal: currentPortal,
      });
      assert.equal(JSON.stringify(raw), snapshot);
      const article = extractFirstArticle(html);
      assert.doesNotMatch(article, /<img\b/i);
      assert.ok(!article.includes(payload));
      assert.ok(article.includes('&lt;img src=x onerror=alert(1)&gt;'));
    });
  }
}

for (const locale of LOCALES) {
  for (const route of CONTROL_ROUTES) {
    test(`control ${locale} ${route} matches frozen BASE output byte-for-byte`, () => {
      const rawCur = {};
      const rawBase = {};
      const cur = renderPlainLanguage(locale, route, rawCur, '', { i18n: currentI18n, portal: currentPortal });
      const base = renderPlainLanguage(locale, route, rawBase, '', { i18n: baseI18n, portal: basePortal });
      assert.deepEqual(rawCur, {});
      assert.deepEqual(rawBase, {});
      assert.ok(cur.html.length > 0);
      assert.equal(cur.html, base.html);
    });
  }
}

test('catalogue has exact 7 active legalPrivacy keys in VI/EN/ZH with no row.* or duplicates', () => {
  assert.ok(currentI18n.includes('const LEGAL_PRIVACY_MESSAGES = { vi: {}, en: {}, zh: {} };'));
  const sets = {};
  for (const locale of LOCALES) {
    const match = currentI18n.match(
      new RegExp(`Object\\.assign\\(LEGAL_PRIVACY_MESSAGES\\.${locale}, \\{([\\s\\S]*?)\\n  \\}\\);`)
    );
    assert.ok(match, `Missing LEGAL_PRIVACY_MESSAGES block for ${locale}`);
    const block = match[1];
    const rawKeys = [...block.matchAll(/^\s*"legalPrivacy\.([^"]+)"\s*:/gm)].map((m) => m[1]);
    const allKeys = [...block.matchAll(/^\s*"([^"]+)"\s*:/gm)].map((m) => m[1]);
    assert.deepEqual(allKeys, rawKeys.map((k) => `legalPrivacy.${k}`));
    assert.equal(rawKeys.length, new Set(rawKeys).size);
    assert.ok(!rawKeys.some((k) => k.startsWith('row.')));
    assert.deepEqual([...rawKeys].sort(), [...EXPECTED_KEYS].sort());

    const pairs = [...block.matchAll(/^\s*"legalPrivacy\.([^"]+)"\s*:\s*("(?:\\.|[^"\\])*")/gm)];
    assert.equal(pairs.length, EXPECTED_KEYS.length);
    const dict = Object.fromEntries(pairs.map(([, k, v]) => [k, JSON.parse(v)]));
    assert.deepEqual(dict, AUTHORITY[locale]);
    sets[locale] = new Set(rawKeys);
  }
  assert.deepEqual([...sets.vi].sort(), [...sets.en].sort());
  assert.deepEqual([...sets.vi].sort(), [...sets.zh].sort());
});

test('portal-theme.css matches frozen BASE plus exact scoped 6B append only', () => {
  const physicalCss = applyStep6ClosureHistorical(fs.readFileSync('static/portal/portal-theme.css', 'utf8'), 'static/portal/portal-theme.css').replace(/\r\n/g, '\n');
  const baseCss = gitShowBase('static/portal/portal-theme.css').replace(/\r\n/g, '\n');
  assert.ok(!EXACT_REQUIRED_CSS_APPEND.includes('!important'));
  assert.ok(!EXACT_REQUIRED_CSS_APPEND.includes('#'));
  assert.equal(physicalCss, baseCss + EXACT_REQUIRED_CSS_APPEND);
});

test('portal.js outside renderLegal is identical to frozen BASE', () => {
  const startMarker = 'function renderLegal(page, context)';
  const endMarker = 'function safeTelegramLink';
  const curNorm = shellMetadataNaturalCopy6c1HistoricalSource(applyVoiceScriptHistoryHistorical(currentPortal, 'static/portal/portal.js'), 'static/portal/portal.js').replace(/\r\n/g, '\n');
  const baseNorm = basePortal.replace(/\r\n/g, '\n');
  const curStart = curNorm.indexOf(startMarker);
  const curEnd = curNorm.indexOf(endMarker, curStart + startMarker.length);
  const baseStart = baseNorm.indexOf(startMarker);
  const baseEnd = baseNorm.indexOf(endMarker, baseStart + startMarker.length);
  assert.ok(curStart >= 0 && curEnd > curStart);
  assert.ok(baseStart >= 0 && baseEnd > baseStart);
  assert.equal(curNorm.slice(0, curStart), baseNorm.slice(0, baseStart));
  assert.equal(curNorm.slice(curEnd), baseNorm.slice(baseEnd));
});
