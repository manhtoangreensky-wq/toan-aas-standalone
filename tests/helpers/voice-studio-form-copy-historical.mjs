import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import {
  voiceStudioActionFeedbackHistoricalSource,
  voiceStudioActionFeedbackHistoricalSnapshot,
} from './voice-studio-action-feedback-historical.mjs';

const FIXTURE_URL = new URL('../fixtures/voice-studio-form-copy-history.json', import.meta.url);
const SPEC_ID = 'VOICE-STUDIO-FORM-COPY-20261204';
const BASE_SHA = '7307323b5e92f6457ebed209b96af6b6ecd23989';
const LF_SHA256 = '6a725828052800e263db15303a11b8712d92ef8bf7ed5f0c353982ba6278c788';
const LF_BYTES = 35230;
const RECORD_IDS = ['validation-integration', 'validation-catalogue', 'lane-0', 'lane-1'];
const INTEGRATION_FILE = 'static/portal/integration.js';
const I18N_FILE = 'static/portal/portal-i18n.js';
const LOCALES = ['vi', 'en', 'zh'];
const CVS = 'customerVoiceStudio.';

const isObj = (v) => Boolean(v) && typeof v === 'object' && !Array.isArray(v);
const isNonEmpty = (v) => typeof v === 'string' && v.length > 0;
function deepFreeze(v) {
  if (v && typeof v === 'object' && !Object.isFrozen(v)) {
    Object.freeze(v);
    for (const c of Array.isArray(v) ? v : Object.values(v)) deepFreeze(c);
  }
  return v;
}

function loadFixture() {
  const lf = readFileSync(FIXTURE_URL, 'utf8').replace(/\r\n/g, '\n');
  if (Buffer.byteLength(lf, 'utf8') !== LF_BYTES || createHash('sha256').update(lf, 'utf8').digest('hex') !== LF_SHA256) {
    throw new Error('Fixture hash or byte length mismatch');
  }
  const raw = JSON.parse(lf);
  if (!isObj(raw) || raw.spec_id !== SPEC_ID || raw.base_sha !== BASE_SHA) throw new Error('Invalid fixture metadata');
  if (!Array.isArray(raw.records) || raw.records.length !== 4) throw new Error('Expected 4 fixture records');
  const records = new Map();
  for (const r of raw.records) {
    if (!isObj(r) || !RECORD_IDS.includes(r.id) || records.has(r.id)) throw new Error('Invalid fixture record id');
    if (r.file !== (r.id === 'validation-integration' ? INTEGRATION_FILE : I18N_FILE)) throw new Error('Invalid record file');
    if (!isNonEmpty(r.owner_start) || !isNonEmpty(r.owner_end) || typeof r.before !== 'string' || typeof r.after !== 'string' || r.before === r.after) {
      throw new Error('Invalid record bounds or blocks');
    }
    if (!Array.isArray(r.signals) || !r.signals.length || r.signals.some((s) => !isNonEmpty(s) || !r.after.includes(s) || r.before.includes(s))) {
      throw new Error('Invalid record signals');
    }
    records.set(r.id, r);
  }
  if (!Array.isArray(raw.added_rows) || raw.added_rows.length !== 33) throw new Error('Expected 33 added_rows');
  const addedFull = new Map(), addedShort = new Map(), addedTriples = new Map();
  const addedFullKeys = [], addedAnyKeys = [], newTriples = [], newZh = [];
  for (const r of raw.added_rows) {
    if (!isObj(r) || !isNonEmpty(r.key) || !r.key.startsWith(`${CVS}validation.`) || addedFull.has(r.key)) throw new Error('Invalid added key');
    if (LOCALES.some((l) => !isNonEmpty(r[l]))) throw new Error('Invalid added locale string');
    const shortKey = r.key.slice(CVS.length), tKey = `${r.vi}\0${r.en}\0${r.zh}`;
    if (addedTriples.has(tKey)) throw new Error('Duplicate added triple');
    addedFull.set(r.key, r);
    addedShort.set(shortKey, r);
    addedTriples.set(tKey, r);
    addedFullKeys.push(r.key);
    addedAnyKeys.push(r.key, shortKey);
    newTriples.push([r.vi, r.en, r.zh]);
    newZh.push(r.zh);
  }
  if (!Array.isArray(raw.changed_rows) || raw.changed_rows.length !== 2) throw new Error('Expected 2 changed_rows');
  const changedFull = new Map(), changedShort = new Map(), laneAfterTriples = new Map();
  for (const r of raw.changed_rows) {
    if (!isObj(r) || !isNonEmpty(r.key) || !r.key.startsWith(`${CVS}lane.`) || addedFull.has(r.key) || changedFull.has(r.key)) throw new Error('Invalid changed key');
    if (!isObj(r.before) || !isObj(r.after) || LOCALES.some((l) => !isNonEmpty(r.before[l]) || !isNonEmpty(r.after[l]))) throw new Error('Invalid changed row');
    if (LOCALES.every((l) => r.before[l] === r.after[l])) throw new Error('Unchanged row');
    const shortKey = r.key.slice(CVS.length), afterKey = `${r.after.vi}\0${r.after.en}\0${r.after.zh}`;
    if (addedTriples.has(afterKey) || laneAfterTriples.has(afterKey)) throw new Error('Duplicate lane triple');
    changedFull.set(r.key, r);
    changedShort.set(shortKey, r);
    laneAfterTriples.set(afterKey, { shortKey, row: r });
    newTriples.push([r.after.vi, r.after.en, r.after.zh]);
    newZh.push(r.after.zh);
  }
  const intRec = records.get('validation-integration'), catRec = records.get('validation-catalogue');
  const lane0Rec = records.get('lane-0'), lane1Rec = records.get('lane-1');
  if (catRec.owner_start !== lane0Rec.owner_start || catRec.owner_start !== lane1Rec.owner_start ||
      catRec.owner_end !== lane0Rec.owner_end || catRec.owner_end !== lane1Rec.owner_end) throw new Error('Mismatched i18n owner bounds');
  if (!changedFull.has(`${CVS}lane.description`) || !changedFull.has(`${CVS}lane.saved.description`) ||
      !lane0Rec.after.includes(changedFull.get(`${CVS}lane.description`).after.vi) ||
      !lane1Rec.after.includes(changedFull.get(`${CVS}lane.saved.description`).after.vi)) throw new Error('Lane mismatch');
  return {
    raw: deepFreeze(raw), intRec, catRec, lane0Rec, lane1Rec,
    addedFull, addedShort, addedTriples, changedFull, changedShort, laneAfterTriples,
    addedFullKeys: deepFreeze(addedFullKeys),
    addedAnyKeys: deepFreeze(addedAnyKeys),
    newTriples: deepFreeze(newTriples),
    newZhRegex: new RegExp(newZh.map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')),
  };
}

const F = loadFixture();
const ALIAS_TO_SHORT = new Map(Object.entries({
  'filter.tag.label': '01', 'field.title.label': '02', 'field.kind.label': '03',
  'field.languageLabel': '04', 'field.language.label': '04', 'script.field.language': '04',
  'vaultKind.deliveryStyle': '05', 'field.style.label': '05', 'field.context.label': '06',
  'field.consent.label': '07', 'field.consentNote.label': '08', 'script.field.title': '11',
  'script.field.kind': '12', 'script.field.audience': '13', 'script.field.text': '14',
  'script.field.pronunciation': '16', 'filter.q.label': '17',
}).map(([k, n]) => [k, `validation.label_${n}`]));
const qLit = (s) => [JSON.stringify(s), `'${s.replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n').replace(/\r/g, '\\r').replace(/\t/g, '\\t')}'`];
const LANE_AFTER_LIST = [...F.changedShort.values()].map((c) => [c.after.vi, c.after.en, c.after.zh]);
const QUOTED_TRIPLES = [...F.newTriples, ...LANE_AFTER_LIST].map((t) => t.map(qLit));
const hasQT = (s) => QUOTED_TRIPLES.some((t) => t.every(([d, q]) => s.includes(d) || s.includes(q)));
const decodeU = (s) => s.replace(/\\u([0-9a-fA-F]{4})/g, (_, h) => String.fromCharCode(parseInt(h, 16)));
const hasRawCore = (s, inOwner) => F.addedAnyKeys.some((k) => s.includes(k)) || hasQT(s) ||
  /["']customerVoiceStudio\.validation\.\w/.test(s) || (inOwner && /["']validation\.\w/.test(s));
const hasRawWitness = (s, inOwner) => hasRawCore(s, inOwner) || (s.includes('\\u') && hasRawCore(decodeU(s), inOwner));
const HINT_RE = ((esc) => {
  const dEn = [...new Set(QUOTED_TRIPLES.map((t) => esc(t[1][0].slice(1, -1))))];
  const sEn = [...new Set(QUOTED_TRIPLES.map((t) => esc(t[1][1].slice(1, -1))))];
  return new RegExp([
    '\\\\u', 'lane\\.(?:saved\\.)?description',
    `"(?:(?:customerVoiceStudio\\.)?validation\\.\\w|(?:${dEn.join('|')})")`,
    `'(?:(?:customerVoiceStudio\\.)?validation\\.\\w|(?:${sEn.join('|')})')`,
    ...[...new Set(F.addedAnyKeys)].map(esc),
  ].join('|'), 'g');
})((s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\//g, '\\\\?/'));
const analyzeEol = (s) => !s.includes('\r') ? { eol: '\n', mixed: false }
  : !/[\r\n]/.test(s.replace(/\r\n/g, '')) ? { eol: '\r\n', mixed: false } : { eol: '\n', mixed: true };
const toEol = (text, eol) => (eol === '\n' ? text : text.replace(/\n/g, eol));
function findOffsets(h, n, from = 0, limit = h.length) {
  const out = [];
  for (let i = h.indexOf(n, from); i !== -1 && i <= limit - n.length; i = h.indexOf(n, i + 1)) out.push(i);
  return out;
}
function lineBoundsForMatch(source, start, len, eol) {
  const end = source.slice(start, start + len).endsWith(eol) ? start + len - eol.length : start + len;
  const nl = source.indexOf('\n', Math.max(start, end - 1));
  let lastEnd = nl === -1 ? source.length : nl;
  if (lastEnd > 0 && source[lastEnd - 1] === '\r') lastEnd--;
  return [start === 0 ? 0 : source.lastIndexOf('\n', start - 1) + 1, lastEnd];
}
function findArrayEnd(s) {
  for (let i = 0, d = 0, str = false, esc = false; i < s.length; i++) {
    const c = s[i];
    if (str) { if (esc) esc = false; else if (c === '\\') esc = true; else if (c === '"') str = false; }
    else if (c === '"') str = true;
    else if (c === '[') d++;
    else if (c === ']' && --d === 0) return i;
  }
  return -1;
}
function reverseIntegration(source) {
  const rec = F.intRec, { eol, mixed } = analyzeEol(source);
  const after = toEol(rec.after, eol), before = toEol(rec.before, eol);
  const hasSig = (s) => rec.signals.some((k) => s.includes(k)) || F.addedFullKeys.some((k) => s.includes(k));
  if (!hasSig(source) && !source.includes(after) && !source.includes(toEol(rec.after, '\r\n'))) return source;
  if (mixed) throw new Error('Mixed or invalid EOL in integration source');
  const starts = findOffsets(source, rec.owner_start), ends = findOffsets(source, rec.owner_end);
  if (starts.length !== 1 || ends.length !== 1 || starts[0] >= ends[0]) throw new Error('Invalid integration owner bounds');
  const m = findOffsets(source, after, starts[0], ends[0]);
  if (m.length !== 1 || findOffsets(source, after).length !== 1) throw new Error('Integration block must match once inside owner');
  const pre = source.slice(0, m[0]), post = source.slice(m[0] + after.length);
  if (hasSig(pre) || hasSig(post)) throw new Error('Integration signal outside exact block');
  return pre + before + post;
}
function classifyParsedRow(parsed, lineStart, lineEnd, inOwner, st) {
  for (const item of parsed) if (Array.isArray(item)) classifyParsedRow(item, lineStart, lineEnd, inOwner, st);
  if (!parsed.length || typeof parsed[0] !== 'string') return;
  const key = parsed[0], is4 = parsed.length === 4 && parsed.slice(1).every((v) => typeof v === 'string');
  if (F.addedShort.has(key) || F.addedFull.has(key) || key.startsWith(`${CVS}validation.`) || (inOwner && key.startsWith('validation.'))) {
    if (!is4) { st.badCat = true; return; }
    const spec = F.addedShort.get(key);
    st.catKeys.push({ lineStart, lineEnd, key });
    if (!spec || !key.startsWith('validation.') || parsed[1] !== spec.vi || parsed[2] !== spec.en || parsed[3] !== spec.zh) st.badCat = true;
  }
  if (is4) {
    const tKey = `${parsed[1]}\0${parsed[2]}\0${parsed[3]}`, catByT = F.addedTriples.get(tKey), laneByT = F.laneAfterTriples.get(tKey);
    if (catByT && ALIAS_TO_SHORT.get(key) !== catByT.key.slice(CVS.length)) {
      st.catTriples.push({ lineStart, lineEnd, key });
      if (key !== catByT.key.slice(CVS.length)) st.badCat = true;
    }
    if (laneByT) {
      st.laneNew.push({ lineStart, lineEnd, shortKey: laneByT.shortKey });
      if (key !== laneByT.shortKey) st.badLane = true;
    }
  }
  const short = key.startsWith(CVS) ? key.slice(CVS.length) : key;
  if ((short === 'lane.description' || short === 'lane.saved.description') && (inOwner || key.startsWith(CVS))) {
    if (!is4 || !inOwner || key !== short) { st.badLane = true; return; }
    const spec = F.changedShort.get(short), eq = (p) => parsed[1] === p.vi && parsed[2] === p.en && parsed[3] === p.zh;
    if (short === 'lane.description') st.lane0Count++; else st.lane1Count++;
    if (!eq(spec.before) && !eq(spec.after)) st.badLane = true;
  }
}
function nextLineBreak(source, pos, mixed) {
  const nl = source.indexOf('\n', pos), cr = mixed ? source.indexOf('\r', pos) : -1;
  if (!mixed) return nl === -1 ? [source.length, source.length] : [nl > pos && source[nl - 1] === '\r' ? nl - 1 : nl, nl + 1];
  if (nl === -1 && cr === -1) return [source.length, source.length];
  return cr !== -1 && (nl === -1 || cr < nl) ? [cr, source[cr + 1] === '\n' ? cr + 2 : cr + 1] : [nl, nl + 1];
}
function scanI18nWitnesses(source, mixed, hasOwner, ownerStart, ownerEnd) {
  const st = { catKeys: [], catTriples: [], laneNew: [], badCat: false, badLane: false, lane0Count: 0, lane1Count: 0 };
  HINT_RE.lastIndex = 0;
  for (let m; (m = HINT_RE.exec(source)) !== null;) {
    const pos = (mixed ? Math.max(source.lastIndexOf('\n', m.index), source.lastIndexOf('\r', m.index)) : source.lastIndexOf('\n', m.index)) + 1;
    const [lineEnd, nextPos] = nextLineBreak(source, pos, mixed);
    const inOwner = hasOwner && pos >= ownerStart && lineEnd <= ownerEnd, trimmed = source.slice(pos, lineEnd).trim();
    const cand = trimmed.startsWith(',') ? trimmed.slice(1).trimStart() : trimmed;
    const closeIdx = cand.startsWith('[') ? findArrayEnd(cand) : -1;
    if (closeIdx > 0 && /^[,;]?\s*(?:\/\/.*)?$/.test(cand.slice(closeIdx + 1))) {
      const likely = cand.includes('\\') || cand.includes('validation.') || cand.includes('lane.description') ||
        cand.includes('lane.saved.description') || F.newZhRegex.test(cand) || LANE_AFTER_LIST.some((t) => cand.includes(t[2]));
      if (likely) {
        let parsed = null;
        try { parsed = JSON.parse(cand.slice(0, closeIdx + 1)); } catch {}
        if (Array.isArray(parsed)) classifyParsedRow(parsed, pos, lineEnd, inOwner, st);
        else if (hasRawWitness(trimmed, inOwner)) throw new Error('Malformed JSON witness row');
      }
    } else if (hasRawWitness(trimmed, inOwner)) throw new Error('Witness outside JSON array row');
    HINT_RE.lastIndex = nextPos;
  }
  return st;
}
function reverseI18n(source) {
  const { eol, mixed } = analyzeEol(source);
  const starts = findOffsets(source, F.catRec.owner_start), ends = findOffsets(source, F.catRec.owner_end);
  const hasOwner = starts.length === 1 && ends.length === 1 && starts[0] < ends[0];
  const ownerStart = hasOwner ? starts[0] : -1, ownerEnd = hasOwner ? ends[0] : -1;
  const st = scanI18nWitnesses(source, mixed, hasOwner, ownerStart, ownerEnd), edits = [];
  const checkBlock = (rec, label) => {
    const after = toEol(rec.after, eol), before = toEol(rec.before, eol), m = findOffsets(source, after, ownerStart, ownerEnd);
    if (m.length !== 1 || findOffsets(source, after).length !== 1) throw new Error(`${label} must appear once inside owner`);
    edits.push({ start: m[0], end: m[0] + after.length, rep: before });
    return lineBoundsForMatch(source, m[0], after.length, eol);
  };
  if (st.badCat || st.catKeys.length || st.catTriples.length) {
    if (mixed || st.badCat || !hasOwner) throw new Error('Invalid validation catalogue state');
    const [bStart, bEnd] = checkBlock(F.catRec, 'Catalogue block');
    const inBlock = (w) => w.lineStart >= bStart && w.lineEnd <= bEnd;
    if (st.catKeys.length !== 33 || st.catTriples.length !== 33 || new Set(st.catKeys.map((w) => w.key)).size !== 33 ||
        !st.catKeys.every(inBlock) || !st.catTriples.every(inBlock)) throw new Error('Invalid or duplicate validation catalogue rows');
  }
  if (st.badLane || st.laneNew.length) {
    if (mixed || st.badLane || !hasOwner) throw new Error('Invalid lane state');
    const [s0, e0] = checkBlock(F.lane0Rec, 'Lane blocks'), [s1, e1] = checkBlock(F.lane1Rec, 'Lane blocks');
    const ok0 = st.laneNew.some((w) => w.shortKey === 'lane.description' && w.lineStart >= s0 && w.lineEnd <= e0);
    const ok1 = st.laneNew.some((w) => w.shortKey === 'lane.saved.description' && w.lineStart >= s1 && w.lineEnd <= e1);
    if (st.laneNew.length !== 2 || st.lane0Count !== 1 || st.lane1Count !== 1 || !ok0 || !ok1) throw new Error('Invalid or duplicate lane rows');
  }
  if (!edits.length) return source;
  edits.sort((a, b) => a.start - b.start);
  let out = '', cursor = 0;
  for (const e of edits) { if (e.start < cursor) throw new Error('Overlapping historical edits'); out += source.slice(cursor, e.start) + e.rep; cursor = e.end; }
  return out + source.slice(cursor);
}
export function voiceStudioFormCopyHistoricalSource(source, file) {
  if (typeof source !== 'string') throw new TypeError('source must be a string');
  if (typeof file !== 'string') throw new TypeError('file must be a string');
  const norm = file.replace(/\\/g, '/');
  source = voiceStudioActionFeedbackHistoricalSource(source, norm);
  if (norm === INTEGRATION_FILE) return reverseIntegration(source);
  return norm === I18N_FILE ? reverseI18n(source) : source;
}
export function voiceStudioFormCopyHistoricalSnapshot(entries, locale) {
  if (!Array.isArray(entries)) throw new TypeError('entries must be an array');
  if (typeof locale !== 'string') throw new TypeError('locale must be a string');
  if (!LOCALES.includes(locale)) throw new RangeError(`Unsupported locale: ${locale}`);
  entries = voiceStudioActionFeedbackHistoricalSnapshot(entries, locale);
  const seenAdded = new Set(), seenChanged = new Map();
  let laneAfterCount = 0;
  for (let i = 0; i < entries.length; i++) {
    const row = entries[i];
    if (!Array.isArray(row) || typeof row[0] !== 'string') throw new TypeError(`Invalid entry at ${i}`);
    const key = row[0], addedSpec = F.addedFull.get(key), changedSpec = F.changedFull.get(key);
    if ((addedSpec || changedSpec) && (row.length !== 2 || typeof row[1] !== 'string')) throw new TypeError(`Invalid owned shape: ${key}`);
    if (addedSpec) {
      if (seenAdded.has(key) || row[1] !== addedSpec[locale]) throw new Error(`Invalid or duplicate added key: ${key}`);
      seenAdded.add(key);
    } else if (changedSpec) {
      if (seenChanged.has(key)) throw new Error(`Duplicate changed key: ${key}`);
      if (row[1] === changedSpec.after[locale]) { laneAfterCount++; seenChanged.set(key, changedSpec.before[locale]); }
      else if (row[1] === changedSpec.before[locale]) seenChanged.set(key, null);
      else throw new Error(`Invalid changed value or locale: ${key}`);
    }
  }
  if (seenAdded.size > 0 && seenAdded.size !== 33) throw new Error('Partial added snapshot group');
  if (laneAfterCount > 0 && (laneAfterCount !== 2 || seenChanged.size !== 2)) throw new Error('Partial or mixed lane snapshot group');
  if (!seenAdded.size && !laneAfterCount) return entries;
  return entries.reduce((out, row) => {
    if (!seenAdded.has(row[0])) { const rep = seenChanged.get(row[0]); out.push(typeof rep === 'string' ? [row[0], rep] : row); }
    return out;
  }, []);
}
