import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import {
  voiceStudioFormCopyHistoricalSource,
  voiceStudioFormCopyHistoricalSnapshot,
} from './helpers/voice-studio-form-copy-historical.mjs';
import {
  voiceStudioActionFeedbackHistoricalSource,
} from './helpers/voice-studio-action-feedback-historical.mjs';

const REPO_ROOT = fileURLToPath(new URL('..', import.meta.url));
const FIXTURE_PATH = fileURLToPath(new URL('./fixtures/voice-studio-form-copy-history.json', import.meta.url));
const HELPER_PATH = fileURLToPath(new URL('./helpers/voice-studio-form-copy-historical.mjs', import.meta.url));
const LEAF_HELPER_PATH = fileURLToPath(new URL('./helpers/voice-studio-action-feedback-historical.mjs', import.meta.url));
const TEST_PATH = fileURLToPath(import.meta.url);
const EXPECTED_LF_SHA256 = '6a725828052800e263db15303a11b8712d92ef8bf7ed5f0c353982ba6278c788';
const BASE_SHA = '7307323b5e92f6457ebed209b96af6b6ecd23989';
const INT_FILE = 'static/portal/integration.js';
const I18N_FILE = 'static/portal/portal-i18n.js';

const toCrlf = (s) => s.replace(/\n/g, '\r\n');
function gitShowBase(relPath) {
  return execFileSync('git', ['show', `${BASE_SHA}:${relPath}`], {
    cwd: REPO_ROOT,
    encoding: 'utf8',
    maxBuffer: 32 * 1024 * 1024,
  });
}

function replaceOnce(src, target, replacement) {
  const idx = src.indexOf(target);
  assert.ok(idx !== -1, 'Target block missing');
  assert.equal(src.indexOf(target, idx + 1), -1, 'Target block not unique');
  return src.slice(0, idx) + replacement + src.slice(idx + target.length);
}

function applyRec(src, rec, replacement = rec.after) {
  const oStart = src.indexOf(rec.owner_start);
  const oEnd = src.indexOf(rec.owner_end);
  assert.ok(oStart !== -1 && oEnd > oStart, `Missing owner bounds for ${rec.id}`);
  assert.equal(src.indexOf(rec.owner_start, oStart + 1), -1);
  const idx = src.indexOf(rec.before, oStart);
  assert.ok(idx !== -1 && idx + rec.before.length <= oEnd, `Missing before block for ${rec.id}`);
  assert.equal(src.indexOf(rec.before, idx + 1), -1);
  return src.slice(0, idx) + replacement + src.slice(idx + rec.before.length);
}

function loadFixtureAndCandidate() {
  const lf = readFileSync(FIXTURE_PATH, 'utf8').replace(/\r\n/g, '\n');
  assert.equal(createHash('sha256').update(lf, 'utf8').digest('hex'), EXPECTED_LF_SHA256);
  const fixture = JSON.parse(lf);
  assert.equal(fixture.base_sha, BASE_SHA);
  const byId = new Map(fixture.records.map((r) => [r.id, r]));
  const baseInt = gitShowBase(INT_FILE);
  const baseI18n = gitShowBase(I18N_FILE);
  const candInt = applyRec(baseInt, byId.get('validation-integration'));
  let candI18n = applyRec(baseI18n, byId.get('validation-catalogue'));
  candI18n = applyRec(candI18n, byId.get('lane-0'));
  candI18n = applyRec(candI18n, byId.get('lane-1'));
  return { fixture, byId, baseInt, baseI18n, candInt, candI18n };
}

const DATA = loadFixtureAndCandidate();

function assertPhysicalMatches(relPath, base, cand) {
  const rawPhysical = readFileSync(path.join(REPO_ROOT, relPath), 'utf8');
  const raw = voiceStudioActionFeedbackHistoricalSource(rawPhysical, relPath);
  const isLf = !raw.includes('\r');
  const stripped = raw.replace(/\r\n/g, '');
  assert.ok(isLf || (!stripped.includes('\r') && !stripped.includes('\n')), `${relPath} mixed EOL`);
  const expBase = isLf ? base : toCrlf(base);
  const expCand = isLf ? cand : toCrlf(cand);
  assert.ok(raw === expBase || raw === expCand, `${relPath} must equal BASE or full candidate`);
  return { raw, expBase };
}

test('physical files match BASE or candidate and full inverse restores BASE (LF/CRLF/idempotence)', () => {
  const pInt = assertPhysicalMatches(INT_FILE, DATA.baseInt, DATA.candInt);
  const pI18n = assertPhysicalMatches(I18N_FILE, DATA.baseI18n, DATA.candI18n);
  assert.equal(voiceStudioFormCopyHistoricalSource(pInt.raw, INT_FILE), pInt.expBase);
  assert.equal(voiceStudioFormCopyHistoricalSource(pI18n.raw, I18N_FILE), pI18n.expBase);
  const revInt = voiceStudioFormCopyHistoricalSource(DATA.candInt, INT_FILE);
  const revI18n = voiceStudioFormCopyHistoricalSource(DATA.candI18n, I18N_FILE);
  assert.equal(revInt, DATA.baseInt);
  assert.equal(revI18n, DATA.baseI18n);
  assert.equal(voiceStudioFormCopyHistoricalSource(revInt, INT_FILE), DATA.baseInt);
  assert.equal(voiceStudioFormCopyHistoricalSource(revI18n, I18N_FILE), DATA.baseI18n);
  assert.equal(voiceStudioFormCopyHistoricalSource(toCrlf(DATA.candInt), INT_FILE), toCrlf(DATA.baseInt));
  assert.equal(voiceStudioFormCopyHistoricalSource(toCrlf(DATA.candI18n), I18N_FILE), toCrlf(DATA.baseI18n));
  assert.equal(voiceStudioFormCopyHistoricalSource(toCrlf(DATA.baseInt), INT_FILE), toCrlf(DATA.baseInt));
  assert.equal(voiceStudioFormCopyHistoricalSource(toCrlf(DATA.baseI18n), I18N_FILE), toCrlf(DATA.baseI18n));
});

test('portal-i18n reverses 33 catalogue tuples and 2 lane rows independently and keeps old lane subset', () => {
  const cat = DATA.byId.get('validation-catalogue'), l0 = DATA.byId.get('lane-0'), l1 = DATA.byId.get('lane-1');
  const revI18n = voiceStudioFormCopyHistoricalSource(DATA.candI18n, I18N_FILE);
  for (const row of DATA.fixture.added_rows) {
    assert.equal(revI18n.includes(row.key.slice('customerVoiceStudio.'.length)), false);
  }
  for (const sig of [...l0.signals, ...l1.signals]) assert.equal(revI18n.includes(sig), false);
  assert.ok(revI18n.includes(l0.before) && revI18n.includes(l1.before));
  assert.equal(voiceStudioFormCopyHistoricalSource(applyRec(DATA.baseI18n, cat), I18N_FILE), DATA.baseI18n);
  const onlyLanes = applyRec(applyRec(DATA.baseI18n, l0), l1);
  assert.equal(voiceStudioFormCopyHistoricalSource(onlyLanes, I18N_FILE), DATA.baseI18n);
  const wrap = (body) => `${cat.owner_start}\n${body}\n  ];\n${cat.owner_end}(() => {});\n`;
  const sub0 = wrap(l0.before), sub1 = wrap(l1.before);
  assert.equal(voiceStudioFormCopyHistoricalSource(sub0, I18N_FILE), sub0);
  assert.equal(voiceStudioFormCopyHistoricalSource(sub1, I18N_FILE), sub1);
  assert.equal(voiceStudioFormCopyHistoricalSource(wrap(`${l0.before}\n${cat.after}`), I18N_FILE), wrap(`${l0.before}\n${cat.before}`));
});

test('unrelated customerVoiceStudio rows, escaped strings, customer text, options and bytes are preserved', () => {
  const cat = DATA.byId.get('validation-catalogue'), l0 = DATA.byId.get('lane-0'), l1 = DATA.byId.get('lane-1');
  const ir = DATA.byId.get('validation-integration');
  const custom1 = '    ["customerVoiceStudio.header.title", "Phòng thu", "Voice Studio", "语音工作室"],';
  const custom2 = '    ["customerVoiceStudio.escaped.demo", "Giọng \\"mẫu\\" \\u00e9", "Sample \\"voice\\" \\u00e9", "示例\\"语音\\""],';
  const outer = '  const OTHER_ROWS = [\n    ["validation.other_scope", "Ngoài phạm vi", "Outside scope", "范围外"],\n  ];\n  // customer note: {options}\n';
  const i18nBefore = `${outer}${cat.owner_start}\n${custom1}\n${l0.before}\n${custom2}\n${l1.before}\n${cat.before}\n  ];\n${cat.owner_end}(() => {});\n`;
  const i18nAfter = `${outer}${cat.owner_start}\n${custom1}\n${l0.after}\n${custom2}\n${l1.after}\n${cat.after}\n  ];\n${cat.owner_end}(() => {});\n`;
  assert.equal(voiceStudioFormCopyHistoricalSource(i18nAfter, I18N_FILE), i18nBefore);
  const pre = '// customer options: ["k1"]\n', mid = '\n  // keep bytes\n', post = '\n  return { ok: true };\n';
  const intBefore = `${pre}${ir.owner_start}) {}\n${ir.before}${mid}${ir.owner_end}) {}\n${post}`;
  const intAfter = `${pre}${ir.owner_start}) {}\n${ir.after}${mid}${ir.owner_end}) {}\n${post}`;
  assert.equal(voiceStudioFormCopyHistoricalSource(intAfter, INT_FILE), intBefore);
});

test('integration fail-closed guards reject partial, changed fallback, duplicate, wrong-owner, outside-signal, and wrong-EOL', () => {
  const ir = DATA.byId.get('validation-integration');
  const lastCall = ir.after.lastIndexOf('voiceStudioValidationText(');
  const changedCall = ir.after.slice(0, lastCall) + 'voiceStudioValidationX(' + ir.after.slice(lastCall + 25);
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.candInt, ir.after, ir.after.replace('VOICE_STUDIO_VALIDATION_LABELS', 'VOICE_STUDIO_VALIDATION_CHANGED')), INT_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.candInt, ir.after, changedCall), INT_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.candInt, ir.after, ir.after.slice(0, Math.floor(ir.after.length / 2))), INT_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(`${DATA.candInt}\n// VOICE_STUDIO_VALIDATION_LABELS`, INT_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(`${DATA.candInt}\n// voiceStudioValidationText()`, INT_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(`${DATA.candInt}\n// customerVoiceStudio.validation.label_01`, INT_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(`${replaceOnce(DATA.candInt, ir.owner_start, '// moved\n')}\n${ir.owner_start}) {}`, INT_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(`${DATA.candInt}\n${ir.owner_start}) {}`, INT_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(`${DATA.baseInt}\n${ir.after}`, INT_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(toCrlf(DATA.baseInt), toCrlf(ir.before), ir.after), INT_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.baseInt, ir.before, toCrlf(ir.after)), INT_FILE));
});

test('portal-i18n fail-closed guards reject partial, mixed, duplicate, wrong-owner, unknown-row, escaped/spaced/renamed, and wrong-EOL', () => {
  const cat = DATA.byId.get('validation-catalogue'), l0 = DATA.byId.get('lane-0'), l1 = DATA.byId.get('lane-1');
  const catLines = cat.after.split('\n');
  const partialCat = [catLines[0], ...catLines.slice(2)].join('\n');
  assert.throws(() => voiceStudioFormCopyHistoricalSource(applyRec(DATA.baseI18n, cat, partialCat), I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(applyRec(DATA.baseI18n, l0), I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(applyRec(DATA.baseI18n, l1), I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.candI18n, cat.owner_start, `${cat.owner_start}\n    ["validation.unknown", "a", "b", "c"],`), I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.candI18n, cat.after, replaceOnce(cat.after, '"Từ khóa"', '"Từ khóa khác"')), I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.candI18n, cat.owner_start, `${cat.owner_start}\n    ["renamed.key", "Từ khóa", "Keyword", "关键词"],`), I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.candI18n, cat.owner_start, `${cat.owner_start}\n    ["\\u0076alidation.label_01", "Từ khóa", "Keyword", "关键词"],`), I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.candI18n, cat.owner_start, `${cat.owner_start}\n    ["renamed.esc", "\\u0054ừ khóa", "Keyword", "关键词"],`), I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.candI18n, cat.owner_start, `${cat.owner_start}\n    [ "validation.label_01" , "Từ khóa" , "Keyword" , "关键词" ],`), I18N_FILE));
  const l0After = DATA.fixture.changed_rows[0].after;
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.candI18n, cat.owner_start, `${cat.owner_start}\n    ["renamed.lane", ${JSON.stringify(l0After.vi)}, ${JSON.stringify(l0After.en)}, ${JSON.stringify(l0After.zh)}],`), I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(`${DATA.candI18n}\n${catLines[1]}`, I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.candI18n, cat.owner_start, `${cat.owner_start}\n${l0.before}`), I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(`${DATA.baseI18n}\nconst OTHER_ROWS = [\n${cat.after}\n];`, I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(`${DATA.baseI18n}\nconst OTHER_LANES = [\n${l0.after}\n${l1.after}\n];`, I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(`${DATA.candI18n}\n${cat.owner_start}`, I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(toCrlf(DATA.baseI18n), toCrlf(cat.before), cat.after), I18N_FILE));
  assert.throws(() => voiceStudioFormCopyHistoricalSource(replaceOnce(DATA.candI18n, l0.after + '\n', l0.after + '\r\n'), I18N_FILE));
});

test('snapshot reverses added and changed groups independently across locales and fails closed', () => {
  const unkA = Object.freeze(['customerVoiceStudio.header.title', 'Voice Studio']);
  const unkB = Object.freeze(['other.escaped', 'Line "1" \\u00e9']);
  for (const loc of ['vi', 'en', 'zh']) {
    const addedEntries = DATA.fixture.added_rows.map((r) => Object.freeze([r.key, r[loc]]));
    const laneAfter = DATA.fixture.changed_rows.map((r) => Object.freeze([r.key, r.after[loc]]));
    const laneBefore = DATA.fixture.changed_rows.map((r) => [r.key, r.before[loc]]);
    const full = Object.freeze([unkA, ...addedEntries, laneAfter[0], unkB, laneAfter[1]]);
    const out = voiceStudioFormCopyHistoricalSnapshot(full, loc);
    assert.deepEqual(out, [unkA, laneBefore[0], unkB, laneBefore[1]]);
    assert.strictEqual(out[0], unkA);
    assert.strictEqual(out[2], unkB);
    assert.deepEqual(voiceStudioFormCopyHistoricalSnapshot([unkA, ...addedEntries, laneBefore[0], unkB], loc), [unkA, laneBefore[0], unkB]);
    assert.deepEqual(voiceStudioFormCopyHistoricalSnapshot([unkA, laneAfter[0], laneAfter[1]], loc), [unkA, laneBefore[0], laneBefore[1]]);
    const oldSub = [unkA, laneBefore[0], unkB];
    assert.strictEqual(voiceStudioFormCopyHistoricalSnapshot(oldSub, loc), oldSub);
    assert.throws(() => voiceStudioFormCopyHistoricalSnapshot([unkA, ...addedEntries.slice(0, 32)], loc));
    assert.throws(() => voiceStudioFormCopyHistoricalSnapshot([laneAfter[0]], loc));
    assert.throws(() => voiceStudioFormCopyHistoricalSnapshot([laneAfter[0], laneBefore[1]], loc));
    assert.throws(() => voiceStudioFormCopyHistoricalSnapshot([laneAfter[0], laneAfter[1], laneAfter[0]], loc));
    assert.throws(() => voiceStudioFormCopyHistoricalSnapshot([[addedEntries[0][0]]], loc));
    assert.throws(() => voiceStudioFormCopyHistoricalSnapshot([[addedEntries[0][0], 123]], loc));
  }
  const viAdded = DATA.fixture.added_rows.map((r) => [r.key, r.vi]);
  assert.throws(() => voiceStudioFormCopyHistoricalSnapshot(viAdded, 'en'));
  assert.throws(() => voiceStudioFormCopyHistoricalSnapshot(viAdded, 'fr'));
  assert.throws(() => voiceStudioFormCopyHistoricalSnapshot('bad', 'vi'), TypeError);
  assert.throws(() => voiceStudioFormCopyHistoricalSnapshot([], 123), TypeError);
});

test('foreign files, no-signal inputs, invalid types, and zero app/provider/network imports', () => {
  assert.strictEqual(voiceStudioFormCopyHistoricalSource(DATA.candInt, 'static/portal/portal.js'), DATA.candInt);
  assert.strictEqual(voiceStudioFormCopyHistoricalSource(DATA.candI18n, 'app.py'), DATA.candI18n);
  assert.strictEqual(voiceStudioFormCopyHistoricalSource(DATA.candInt, I18N_FILE), DATA.candInt);
  assert.strictEqual(voiceStudioFormCopyHistoricalSource(DATA.candI18n, INT_FILE), DATA.candI18n);
  assert.strictEqual(voiceStudioFormCopyHistoricalSource('', INT_FILE), '');
  assert.strictEqual(voiceStudioFormCopyHistoricalSource('console.log(1);', I18N_FILE), 'console.log(1);');
  assert.throws(() => voiceStudioFormCopyHistoricalSource(null, INT_FILE), TypeError);
  assert.throws(() => voiceStudioFormCopyHistoricalSource('x', 42), TypeError);
  const allowed = new Set([
    'node:test',
    'node:assert/strict',
    'node:fs',
    'node:path',
    'node:child_process',
    'node:crypto',
    'node:url',
    './helpers/voice-studio-form-copy-historical.mjs',
    './helpers/voice-studio-action-feedback-historical.mjs',
    './voice-studio-action-feedback-historical.mjs',
    './music-planning-copy-historical.mjs',
  ]);
  for (const filePath of [HELPER_PATH, LEAF_HELPER_PATH, TEST_PATH]) {
    const src = readFileSync(filePath, 'utf8');
    for (const m of src.matchAll(/^\s*import\b[^;]*\bfrom\s+['"]([^'"]+)['"]|\bimport\s*\(\s*['"]([^'"]+)['"]\s*\)|\brequire\s*\(\s*['"]([^'"]+)['"]\s*\)/gm)) {
      const spec = m[1] || m[2] || m[3];
      assert.ok(allowed.has(spec), `Unexpected import specifier ${spec} in ${filePath}`);
    }
    assert.equal(/\bfetch\s*\(|https?:\/\//.test(src), false, `Unexpected network usage in ${filePath}`);
  }
});
test('baseline aliases, leading commas, longer substrings, and full-escape adversarial tuples', () => {
  const recs = [...DATA.byId.values()], j = JSON.stringify;
  const i18nFile = recs.find((r) => r.file?.endsWith('portal-i18n.js'))?.file || 'static/portal/portal-i18n.js';
  const intFile = recs.find((r) => r.file?.endsWith('integration.js'))?.file || 'static/portal/integration.js';
  const ownerRec = recs.find((r) => r.file === i18nFile && r.after?.includes('validation.')) || recs.find((r) => r.file === i18nFile && r.owner_start);
  const put = (src, mark, line) => { const p = src.indexOf(mark) + mark.length; return `${src.slice(0, p)}\n${line}\n${src.slice(p)}`; };
  const raw = DATA.fixture.added_rows;
  const rows = (Array.isArray(raw) ? raw.map((r) => (Array.isArray(r) ? { key: r[0], vi: r[1], en: r[2], zh: r[3] } : r))
    : Object.entries(raw).map(([key, r]) => (Array.isArray(r) ? { key, vi: r[0], en: r[1], zh: r[2] } : { key, ...r }))
  ).map((r) => ({ id: (r.key || r.id).replace(/^(?:customerVoiceStudio\.)?validation\./, ''), vi: r.vi, en: r.en, zh: r.zh }));
  const byIdRow = new Map(rows.map((r) => [r.id, r]));
  const aliases = [
    ['label_01', 'filter.tag.label'], ['label_02', 'field.title.label'], ['label_03', 'field.kind.label'],
    ['label_04', 'field.languageLabel'], ['label_04', 'field.language.label'], ['label_04', 'script.field.language'],
    ['label_05', 'vaultKind.deliveryStyle'], ['label_05', 'field.style.label'], ['label_06', 'field.context.label'],
    ['label_07', 'field.consent.label'], ['label_08', 'field.consentNote.label'], ['label_11', 'script.field.title'],
    ['label_12', 'script.field.kind'], ['label_13', 'script.field.audience'], ['label_14', 'script.field.text'],
    ['label_16', 'script.field.pronunciation'], ['label_17', 'filter.q.label'],
  ];
  for (const [id, key] of aliases) for (const pfx of ['', ',', ', ']) {
    const t = byIdRow.get(id), s = put(DATA.baseI18n, ownerRec.owner_start, `    ${pfx}${j([key, t.vi, t.en, t.zh])}`);
    assert.equal(voiceStudioFormCopyHistoricalSource(s, i18nFile), s);
  }
  const l1 = byIdRow.get('label_01'), l2 = byIdRow.get('label_02');
  const oldSub = `,${j(['field.brandKeywords', `${l1.vi} phụ`, `${l1.en} list`, `品牌${l1.zh}`])}\n,${j(['detail.editor.title', `${l2.vi} chi tiết`, `Detail ${l2.en}`, `详情${l2.zh}`])}\n// ${l1.vi} ${l1.en} ${l1.zh}`;
  const mixEol = (s) => s.replace(/\r?\n/, (m) => (m === '\n' ? '\r\n' : '\n'));
  for (const s of [
    put(DATA.baseI18n, ownerRec.owner_start, oldSub),
    `${mixEol(DATA.baseI18n.replace(ownerRec.owner_start, ''))}\n${oldSub}`,
    `${mixEol(put(DATA.baseI18n, ownerRec.owner_start, ownerRec.owner_start))}\n${oldSub}`,
  ]) assert.equal(voiceStudioFormCopyHistoricalSource(s, i18nFile), s);
  const oldInt = `${mixEol(DATA.baseInt)}\n// validation word only`;
  assert.equal(voiceStudioFormCopyHistoricalSource(oldInt, intFile), oldInt);
  const escAll = (s) => Array.from({ length: s.length }, (_, i) => `\\u${s.charCodeAt(i).toString(16).padStart(4, '0')}`).join('');
  const uniqueRows = rows.filter((r) => !aliases.some(([id]) => id === r.id)).slice(0, 3);
  const sharedRows = [...new Set(aliases.map(([id]) => id))].map((id) => byIdRow.get(id));
  assert.equal(sharedRows.length, 14);
  for (const t of [...sharedRows, ...uniqueRows]) {
    const plain = `,${j(['renamed.unknown', t.vi, t.en, t.zh])}`, fullEsc = `,["${escAll('renamed.unknown')}","${escAll(t.vi)}","${escAll(t.en)}","${escAll(t.zh)}"]`;
    for (const mark of [ownerRec.owner_start, ownerRec.owner_end]) for (const row of [plain, fullEsc, fullEsc.slice(1)])
      assert.throws(() => voiceStudioFormCopyHistoricalSource(put(DATA.baseI18n, mark, row), i18nFile), Error);
  }
  for (const [mark, row] of [
    [ownerRec.owner_start, `,${j(['field.title.label', l1.vi, l1.en, l1.zh])}`],
    [ownerRec.owner_start, `,["${escAll('validation.bad')}","a","b","c"]`],
    [ownerRec.owner_end, `,["${escAll('customerVoiceStudio.validation.bad')}","a","b","c"]`],
    [ownerRec.owner_start, ',["validation.label_01","a","b"]'],
  ]) assert.throws(() => voiceStudioFormCopyHistoricalSource(put(DATA.baseI18n, mark, row), i18nFile), Error);
  assert.throws(() => voiceStudioFormCopyHistoricalSource(put(DATA.candI18n, ownerRec.owner_start, `,${j(['validation.label_01', l1.vi, l1.en, l1.zh])}`), i18nFile), Error);
  assert.throws(() => voiceStudioFormCopyHistoricalSource(DATA.candI18n.replace('validation.label_01', 'filter.tag.label'), i18nFile), Error);
  assert.notEqual(voiceStudioFormCopyHistoricalSource(put(DATA.candI18n, ownerRec.owner_end, `,${j(['filter.tag.label', l1.vi, l1.en, l1.zh])}`), i18nFile), DATA.baseI18n);
  assert.throws(() => voiceStudioFormCopyHistoricalSource(mixEol(DATA.candI18n), i18nFile), Error);
  assert.throws(() => voiceStudioFormCopyHistoricalSource(mixEol(DATA.candInt), intFile), Error);
});
