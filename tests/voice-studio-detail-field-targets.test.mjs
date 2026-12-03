import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

const source = fs.readFileSync('static/portal/portal.js', 'utf8');
const catalog = fs.readFileSync('static/portal/portal-i18n.js', 'utf8');
const slice = (a, b, label) => { assert.ok(a >= 0 && b > a, label); return source.slice(a, b); };
const section = (s, e) => slice(source.indexOf(s), source.indexOf(e, source.indexOf(s) + s.length), s);
const fn = (n) => { const a = source.indexOf(`  function ${n}(`); return slice(a, source.indexOf('\n  }', a) + 4, n); };

const vaultId = '00000000-0000-4000-8000-000000000001';
const sid1 = '00000000-0000-4000-8000-000000000010';
const sid2 = '00000000-0000-4000-8000-000000000020';
const capabilities = Object.fromEntries(['voice-studio-view', 'voice-vault-update', 'voice-vault-archive', 'voice-vault-restore', 'voice-vault-duplicate', 'voice-vault-restore-version', 'voice-vault-compose', 'voice-script-create', 'voice-script-update', 'voice-script-archive', 'voice-script-restore', 'voice-script-duplicate', 'voice-script-restore-version', 'voice-script-cue-sheet'].map((k) => [k, true]));
const attr = (attrs, name) => {
  const m = attrs.match(new RegExp(`(?:^|\\s)${name}=(?:"([^"]*)"|'([^']*)')`, 'i'));
  return m ? (m[1] ?? m[2] ?? '') : null;
};
const isDisabled = (attrs) => /(?:^|\s)disabled(?:\s|=|>|\/|$)/i.test(attrs);
const buttons = (html, action) => [...html.matchAll(new RegExp(`<button\\b[^>]*data-portal-action="${action}"[^>]*>`, 'gi'))].map((m) => m[0]);

function collectIds(fragment) {
  const ids = new Map();
  for (const [, tag, attrs] of fragment.matchAll(/<([a-z0-9-]+)\b([^>]*)>/gi)) {
    const val = attr(attrs, 'id');
    if (val === null) continue;
    assert.notEqual(val, '', `empty id on <${tag}>`);
    ids.set(val, [...(ids.get(val) || []), tag.toLowerCase()]);
  }
  return ids;
}

const extractControls = (fragment) => [...fragment.matchAll(/<(input|select|textarea)\b([^>]*)>/gi)]
  .map(([, tag, attrs]) => ({ tag: tag.toLowerCase(), id: attr(attrs, 'id'), name: attr(attrs, 'name'), disabled: isDisabled(attrs) }))
  .filter((c) => c.id && c.id.startsWith('portal-field-'));

function checkTargets(fragment, globalIds, formIds) {
  let labels = 0, descs = 0;
  for (const [, tag, attrs] of fragment.matchAll(/<([a-z0-9-]+)\b([^>]*)>/gi)) {
    const target = tag.toLowerCase() === 'label' ? attr(attrs, 'for') : null;
    if (target !== null) {
      labels += 1;
      assert.notEqual(target, '', 'empty label[for]');
      assert.equal((globalIds.get(target) || []).length, 1, `global label[for=${target}]`);
      if (formIds) {
        const inForm = formIds.get(target) || [];
        assert.equal(inForm.length, 1, `same-form label[for=${target}]`);
        assert.match(inForm[0], /^(input|select|textarea)$/, `label[for=${target}] control`);
      }
    }
    const describedBy = attr(attrs, 'aria-describedby');
    if (describedBy !== null) {
      const refs = describedBy.trim().split(/\s+/).filter(Boolean);
      assert.ok(refs.length > 0, `empty aria-describedby on <${tag}>`);
      descs += refs.length;
      for (const ref of refs) {
        assert.equal((globalIds.get(ref) || []).length, 1, `global aria-describedby=${ref}`);
        if (formIds) assert.equal((formIds.get(ref) || []).length, 1, `same-form aria-describedby=${ref}`);
      }
    }
  }
  return { labels, descs };
}

function assertUniqueIdsAndFormTargets(html) {
  const globalIds = collectIds(html);
  for (const [idVal, tags] of globalIds) assert.equal(tags.length, 1, `duplicate id "${idVal}"`);
  checkTargets(html, globalIds, null);
  const forms = [...html.matchAll(/<form\b[^>]*>[\s\S]*?<\/form>/gi)].map((m) => m[0]);
  let labelCount = 0, describedByCount = 0;
  for (const formHtml of forms) {
    const res = checkTargets(formHtml, globalIds, collectIds(formHtml));
    labelCount += res.labels;
    describedByCount += res.descs;
  }
  return { forms, labelCount, describedByCount };
}

const fieldSig = (html) => [...html.matchAll(/<[a-z0-9-]+\b([^>]*)>/gi)]
  .map(([, a]) => ({ id: attr(a, 'id'), forId: attr(a, 'for'), desc: attr(a, 'aria-describedby') }))
  .filter((x) => (x.id && x.id.startsWith('portal-field-')) || (x.forId && x.forId.startsWith('portal-field-')) || (x.desc && x.desc.includes('portal-field-')));
const checkBtns = (html, action, disabled) => {
  const list = buttons(html, action);
  assert.ok(list.length > 0, `expected ${action}`);
  if (disabled !== null) for (const b of list) assert.equal(isDisabled(b), disabled, `${action} disabled=${disabled}`);
};
function createCtx(locale) {
  const ctx = { ICONS: { voice: 'voice' }, renderHero: () => '', renderEmpty: (t, d) => `<h2>${t}</h2><p>${d}</p>`, ALLOWED_STATES: new Set(['empty', 'ready', 'guarded', 'read_only']), STATE_I18N_KEYS: { empty: 'states.empty' }, STATE_LABELS: { empty: 'Empty' } };
  vm.createContext(ctx);
  vm.runInContext(catalog, ctx);
  ctx.uiText = (k, f, p) => (ctx.TOANAASI18n.has(k) ? ctx.TOANAASI18n.t(k, p, locale) : f);
  vm.runInContext(`${fn('safeText')}\n${fn('stateLabel')}\n${fn('badge')}\n${fn('validProjectId')}\n${section('  function renderFields(', '  function statusMessage(')}\n${section('  // Voice Studio is intentionally distinct', '  // Video Production Studio')}`, ctx);
  return ctx;
}
const mkScript = (id, title, revision) => ({ id, title, state: 'active', script_kind: 'narration', source_kind: 'local_deterministic_draft_only', script_text: 'QA_BODY', revision, language: 'vi', versions: [{ revision: 1 }] });

for (const locale of ['vi', 'en', 'zh']) {
  const ctx = createCtx(locale);
  const page = { path: '/voice-studio/:id', routePath: `/voice-studio/${vaultId}`, recordId: vaultId };
  const vault = { id: vaultId, title: 'QA_PROFILE <script>', state: 'active', vault_kind: 'brand_narration', consent_status: 'self_attested', language: 'vi', revision: 3 };
  const s1 = mkScript(sid1, 'QA_SCRIPT_1', 2), s2 = mkScript(sid2, 'QA_SCRIPT_2', 4);
  const data = { capabilities, voiceStudioReadState: 'ready', voiceVaultDetail: { vault, scripts: [s1, s2], versions: [{ revision: 1 }], events: [{ action: 'script_created' }] } };

  test(`Voice detail namespaces IDs and resolves form label/help targets (${locale})`, () => {
    const html = ctx.renderVoiceStudioDetail(page, data);
    const { forms, labelCount, describedByCount } = assertUniqueIdsAndFormTargets(html);
    assert.ok(labelCount > 0);
    if (html.includes('portal-field-help')) assert.ok(describedByCount > 0);
    const vaultForms = forms.filter((f) => f.includes('voice-vault-update'));
    const createForms = forms.filter((f) => f.includes('voice-script-create'));
    const scriptForms = forms.filter((f) => f.includes('voice-script-update'));
    assert.deepEqual([vaultForms.length, createForms.length, scriptForms.length], [1, 1, 2]);
    const vControls = extractControls(vaultForms[0]);
    assert.ok(vControls.some((c) => c.name === 'title'));
    for (const c of vControls) { assert.ok(c.name); assert.equal(c.id, `portal-field-voice-vault-${vaultId}-${c.name.replace(/[^a-zA-Z0-9_-]/g, '-')}`); }
    const scriptNames = Array.from(ctx.voiceStudioScriptFields(), (f) => f.name);
    assert.deepEqual(extractControls(createForms[0]).map((c) => [c.name, c.id]), scriptNames.map((n) => [n, `portal-field-voice-script-create-${vaultId}-${n}`]));
    for (const sid of [sid1, sid2]) {
      const sf = scriptForms.find((f) => f.includes(`id="portal-field-voice-script-${sid}-title"`));
      assert.ok(sf, `missing script form for ${sid}`);
      assert.deepEqual(extractControls(sf).map((c) => [c.name, c.id]), scriptNames.map((n) => [n, `portal-field-voice-script-${sid}-${n}`]));
    }
    for (const re of [new RegExp(`data-voice-vault-id="${vaultId}"`), /data-voice-vault-revision="3"/, new RegExp(`data-voice-script-id="${sid1}"`), new RegExp(`data-voice-script-id="${sid2}"`)]) assert.match(html, re);
  });

  test(`Voice detail preserves stable IDs across revision updates and disabled guards (${locale})`, () => {
    const html1 = ctx.renderVoiceStudioDetail(page, data);
    assert.deepEqual(fieldSig(ctx.renderVoiceStudioDetail(page, data)), fieldSig(html1));
    const revHtml = ctx.renderVoiceStudioDetail(page, { ...data, voiceVaultDetail: { ...data.voiceVaultDetail, vault: { ...vault, revision: 9, title: 'QA_REV9' }, scripts: [{ ...s1, revision: 7 }, { ...s2, revision: 8 }] } });
    assert.match(revHtml, /data-voice-vault-revision="9"/);
    assertUniqueIdsAndFormTargets(revHtml);
    assert.deepEqual(fieldSig(revHtml), fieldSig(html1));
    const revoked = ctx.renderVoiceStudioDetail(page, { ...data, voiceVaultDetail: { ...data.voiceVaultDetail, vault: { ...vault, vault_kind: 'consented_reference', consent_status: 'revoked' } } });
    assertUniqueIdsAndFormTargets(revoked);
    for (const action of ['voice-vault-compose', 'voice-vault-duplicate', 'voice-script-duplicate', 'voice-script-cue-sheet', 'voice-script-restore-version']) checkBtns(revoked, action, true);
    checkBtns(revoked, 'voice-vault-archive', false);
    const archived = ctx.renderVoiceStudioDetail(page, { ...data, voiceVaultDetail: { ...data.voiceVaultDetail, vault: { ...vault, state: 'archived' } } });
    assertUniqueIdsAndFormTargets(archived);
    checkBtns(archived, 'voice-vault-restore', null);
    checkBtns(archived, 'voice-vault-compose', true);
    const readOnly = ctx.renderVoiceStudioDetail(page, { ...data, capabilities: { 'voice-studio-view': true } });
    assertUniqueIdsAndFormTargets(readOnly);
    for (const c of extractControls(readOnly)) assert.equal(c.disabled, true);
  });
}
