import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = fs.readFileSync('static/portal/portal.js', 'utf8');
const catalog = fs.readFileSync('static/portal/portal-i18n.js', 'utf8');

function section(start, end) {
  const a = source.indexOf(start), b = source.indexOf(end, a + start.length);
  assert.ok(a >= 0 && b > a, start);
  return source.slice(a, b);
}

function fn(name) {
  const a = source.indexOf(`  function ${name}(`), b = source.indexOf('\n  }', a) + 4;
  assert.ok(a >= 0 && b > a, name);
  return source.slice(a, b);
}

const uuidStart = source.indexOf('    if (/^\\/voice-studio\\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(normalized)) {');
const uuidEnd = source.indexOf('    if (/^\\/video-studio\\/', uuidStart);
assert.ok(uuidStart >= 0 && uuidEnd > uuidStart, 'resolvePage UUID branch');
const uuidBranch = source.slice(uuidStart, uuidEnd);

const id = '00000000-0000-4000-8000-000000000001';
const sid1 = '00000000-0000-4000-8000-000000000010';
const sid2 = '00000000-0000-4000-8000-000000000011';
const text = (html) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();

const EXPECTED_COPY = {
  vi: {
    editor: 'Mỗi lần lưu sẽ tạo một phiên bản mới.',
    composerDesc: 'Soạn khung lời thoại để chỉnh sửa; không tạo âm thanh.',
    composerNote: 'Bạn có thể chỉnh sửa khung lời thoại sau khi tạo.',
    scriptNote: 'Lời thoại được lưu riêng tư để bạn tiếp tục chỉnh sửa.'
  },
  en: {
    editor: 'Each save creates a new version.',
    composerDesc: 'Draft a script outline to edit; no audio is generated.',
    composerNote: 'You can edit the script outline after creating it.',
    scriptNote: 'Scripts are saved privately so you can keep editing.'
  },
  zh: {
    editor: '每次保存都会创建一个新版本。',
    composerDesc: '编写可编辑的台词提纲；不会生成音频。',
    composerNote: '创建后可以编辑台词提纲。',
    scriptNote: '台词会私密保存，方便继续编辑。'
  }
};

function createLocaleCtx(locale) {
  const ctx = {
    ICONS: { voice: 'voice' },
    renderHero: () => '',
    renderEmpty: (title, description) => `<h2>${title}</h2><p>${description}</p>`,
    ALLOWED_STATES: new Set(['empty', 'ready', 'guarded', 'read_only']),
    STATE_I18N_KEYS: { empty: 'states.empty' },
    STATE_LABELS: { empty: 'Empty' }
  };
  vm.createContext(ctx);
  vm.runInContext(catalog, ctx);
  ctx.uiText = (k, f, p) => (ctx.TOANAASI18n.has(k) ? ctx.TOANAASI18n.t(k, p, locale) : f);
  vm.runInContext(
    fn('safeText') + '\n' +
    fn('stateLabel') + '\n' +
    fn('badge') + '\n' +
    fn('validProjectId') + '\n' +
    section('  function renderFields(', '  function statusMessage(') + '\n' +
    section('  // Voice Studio is intentionally distinct', '  // Video Production Studio') + '\n' +
    `function resolveVoiceStudioDetailPage(normalized) {\n${uuidBranch}\n  return null;\n}`,
    ctx
  );
  return ctx;
}

for (const locale of ['vi', 'en', 'zh']) {
  const ctx = createLocaleCtx(locale);
  const page = { path: '/voice-studio/:id', routePath: `/voice-studio/${id}`, recordId: id };
  const capabilities = Object.fromEntries([
    'voice-studio-view', 'voice-vault-update', 'voice-vault-archive', 'voice-vault-restore',
    'voice-vault-duplicate', 'voice-vault-restore-version', 'voice-vault-compose',
    'voice-script-create', 'voice-script-update', 'voice-script-archive', 'voice-script-restore',
    'voice-script-duplicate', 'voice-script-restore-version', 'voice-script-cue-sheet'
  ].map((k) => [k, true]));
  const vault = { id, title: 'QA_PROFILE <script>', state: 'active', vault_kind: 'brand_narration', consent_status: 'self_attested', language: 'vi', revision: 3 };
  const script1 = { id: sid1, title: 'QA_SCRIPT_1 <img src=x>', state: 'active', script_kind: 'narration', source_kind: 'local_deterministic_draft_only', script_text: 'QA_BODY_1 <script>', revision: 2, language: 'vi', versions: [{ revision: 1 }] };
  const script2 = { id: sid2, title: 'QA_SCRIPT_2', state: 'active', script_kind: 'narration', source_kind: 'local_deterministic_draft_only', script_text: 'QA_BODY_2', revision: 4, language: 'en', versions: [{ revision: 1 }] };
  const data = { capabilities, voiceStudioReadState: 'ready', voiceVaultDetail: { vault, scripts: [script1, script2], versions: [{ revision: 1 }], events: [{ action: 'script_created' }] } };

  test(`Voice detail uses clear copy, single policy card, no boundary card (${locale})`, () => {
    const html = ctx.renderVoiceStudioDetail(page, data);
    const visible = text(html);
    assert.equal((html.match(/portal-voice-studio-boundary/g) || []).length, 0);
    assert.equal((html.match(/portal-voice-studio-guard-summary/g) || []).length, 0);
    const policies = html.match(/<aside\b[^>]*class="[^"]*\bportal-voice-studio-policy\b[^"]*"[^>]*>[\s\S]*?<\/aside>/g) || [];
    assert.equal(policies.length, 1);
    const policy = policies[0];
    assert.match(policy, /<h2\b[^>]*class="[^"]*\bportal-card-title\b[^"]*"[^>]*>/);
    assert.ok(policy.includes(ctx.safeText(ctx.voiceStudioText('policy.toggle', 'Quyền sử dụng và phạm vi của hồ sơ'))));
    assert.doesNotMatch(policy, /portal-section-kicker|portal-card-subtitle|portal-voice-studio-guard-list/);
    assert.ok(!policy.includes('portal-badge') && !policy.includes('data-status="guarded"'));
    assert.match(policy, /class="portal-notice portal-notice--info"><span class="portal-notice-icon" aria-hidden="true">i<\/span>/);
    const consentTitle = ctx.voiceStudioText('policy.consent.title', '__MISSING__');
    const consentDesc = ctx.voiceStudioText('policy.consent.description', '__MISSING__');
    assert.notEqual(consentTitle, '__MISSING__');
    assert.notEqual(consentDesc, '__MISSING__');
    assert.ok(policy.includes('<strong>' + ctx.safeText(consentTitle) + '</strong>'));
    assert.ok(policy.includes('<p>' + ctx.safeText(consentDesc) + '</p>'));
    assert.doesNotMatch(visible, /\bserver\b|máy chủ|服务器|\bfabricated\b|âm thanh giả|Consent\s*Vault/i);
    if (locale === 'en') assert.doesNotMatch(visible, /[À-ỹ]/);
    for (const copy of Object.values(EXPECTED_COPY[locale])) assert.ok(visible.includes(copy), copy);
    assert.match(html, /QA_PROFILE &lt;script&gt;/);
    assert.match(html, /QA_SCRIPT_1 &lt;img src=x&gt;/);
    assert.match(html, /QA_BODY_1 &lt;script&gt;/);
    assert.match(html, /QA_SCRIPT_2/);
    assert.match(html, /QA_BODY_2/);
    assert.doesNotMatch(html, /<script\b|<img\b|onclick=|<audio\b|<video\b/i);
    for (const action of ['voice-vault-update', 'voice-vault-compose', 'voice-script-create', 'voice-script-update', 'voice-vault-restore-version', 'voice-script-restore-version']) {
      assert.match(html, new RegExp(`data-portal-action="${action}"`));
    }
    assert.match(html, /<button[^>]*data-portal-action="voice-vault-restore-version"[^>]*>[^<]*\S[^<]*v1<\/button>/);
    for (const fieldName of ['title', 'script_kind', 'script_text', 'pace_wpm']) {
      assert.match(html, new RegExp(`name="${fieldName}"`));
    }
    assert.match(html, new RegExp(`data-voice-vault-id="${id}"`));
    assert.match(html, /data-voice-vault-revision="3"/);
    assert.match(html, new RegExp(`data-voice-script-id="${sid1}"`));
    assert.match(html, new RegExp(`data-voice-script-id="${sid2}"`));
  });

  test(`Voice detail breadcrumb, revoked/archived locks, and policy TTS states (${locale})`, () => {
    const normalized = `/voice-studio/${id}`;
    const resolved = ctx.resolveVoiceStudioDetailPage(normalized);
    const expectedSection = ctx.voiceStudioText('page.title', '__MISSING__');
    assert.notEqual(expectedSection, '__MISSING__');
    assert.equal(resolved.section, expectedSection);
    assert.doesNotMatch(resolved.section, /Consent\s*Vault/i);
    if (locale === 'en') assert.doesNotMatch(resolved.section, /[À-ỹ]/);
    assert.equal(resolved.path, '/voice-studio/:id');
    assert.equal(resolved.routePath, normalized);
    assert.equal(resolved.title, 'Voice Studio');
    assert.equal(resolved.icon, 'voice');
    assert.equal(resolved.layout, 'voice-studio-detail');
    assert.equal(resolved.access, 'member');
    assert.equal(resolved.recordId, id);
    const readyPolicy = ctx.renderVoiceStudioPolicy({ voiceStudioPolicy: { tts: 'ready', voice_clone: 'available', preview: 'enabled', output_delivery: 'ready' } });
    const guardedPolicy = ctx.renderVoiceStudioPolicy({ voiceStudioPolicy: { tts: 'guarded', voice_clone: 'guarded', preview: 'guarded', output_delivery: 'guarded' } });
    assert.equal(readyPolicy, guardedPolicy);
    assert.doesNotMatch(readyPolicy, /<audio\b|<video\b|<script\b|onclick=|portal-voice-studio-guard-summary/i);
    assert.doesNotMatch(text(readyPolicy), /\bserver\b|máy chủ|服务器|\bfabricated\b|âm thanh giả|Consent\s*Vault/i);
    const revoked = ctx.renderVoiceStudioDetail(page, { ...data, voiceVaultDetail: { ...data.voiceVaultDetail, vault: { ...vault, vault_kind: 'consented_reference', consent_status: 'revoked' } } });
    for (const action of ['voice-vault-compose', 'voice-vault-duplicate', 'voice-script-duplicate', 'voice-script-cue-sheet', 'voice-script-restore-version']) {
      assert.match(revoked, new RegExp(`<button[^>]*data-portal-action="${action}"[^>]* disabled`));
    }
    assert.match(revoked, /<button[^>]*data-portal-action="voice-vault-archive"[^>]*(?<! disabled)>/);
    const archived = ctx.renderVoiceStudioDetail(page, { ...data, voiceVaultDetail: { ...data.voiceVaultDetail, vault: { ...vault, state: 'archived' } } });
    assert.match(archived, /<button[^>]*data-portal-action="voice-vault-restore"/);
    assert.match(archived, /<button[^>]*data-portal-action="voice-vault-compose"[^>]* disabled/);
    const cue = { script_id: sid1, execution: 'local_deterministic_writing_aid', provider_called: false, audio_created: false, metrics: { words: 4, sentences: 1, estimated_seconds: 2, pace_wpm: 120 }, items: [{ index: 1, start_seconds: 0, end_seconds: 2, text: 'QA <script>', word_count: 2 }] };
    assert.match(ctx.renderVoiceCueSheet(cue, sid1), /QA &lt;script&gt;/);
    for (const invalid of [{ ...cue, script_id: id }, { ...cue, provider_called: true }, { ...cue, audio_created: true }, { ...cue, execution: 'unknown' }]) {
      assert.equal(ctx.renderVoiceCueSheet(invalid, sid1), '');
    }
  });
}

test('Voice policy card escapes localized consent title, description, and toggle heading', () => {
  const pCtx = { voiceStudioText: (k) => `${k} <script>`, badge: () => '<span class="bad">guarded</span>' };
  vm.createContext(pCtx);
  vm.runInContext(fn('safeText') + '\n' + fn('renderVoiceStudioPolicy'), pCtx);
  const out = pCtx.renderVoiceStudioPolicy({ voiceStudioPolicy: { tts: 'ready' } });
  assert.match(out, /policy\.toggle &lt;script&gt;/);
  assert.match(out, /policy\.consent\.title &lt;script&gt;/);
  assert.match(out, /policy\.consent\.description &lt;script&gt;/);
  assert.doesNotMatch(out, /<script\b|class="bad"/);
});
