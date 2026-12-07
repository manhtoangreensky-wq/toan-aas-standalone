import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const FIXTURE_SHA256 = "d4b95cc0cd06ad3dc096cd66ae6a610310ab61444158a73339e77bf6c1400015";
const FIXTURE_BYTES = 39052;
const BASE_SHA = "28f3f346046bcf038932d024758581d7c5c43c0d";
const NS_BASE = "customerVoiceStudio.feedback.action";
const NS_PREFIX = `${NS_BASE}.`;
const INTEGRATION_FILE = "static/portal/integration.js";
const I18N_FILE = "static/portal/portal-i18n.js";
const LOCALES = new Set(["vi", "en", "zh"]);
const INTEGRATION_SIGNALS = ["VOICE_STUDIO_FEEDBACK_ACTIONS", "VOICE_STUDIO_ACTION_FEEDBACK", "voiceStudioActionFeedbackText"];
const I18N_ARRAY_SIGNAL = "VOICE_STUDIO_ACTION_FEEDBACK_COPY_ROWS";
const SUBDUB_COPY_OLD = [
  "Cần tài khoản đã nạp Xu. Cước dịch trực tiếp bằng hai lần cước Phụ đề & Lồng tiếng thông thường.",
  "An account topped up with Xu is required. Live translation costs twice the standard Subtitles & Dubbing rate.",
  "需要已充值 Xu 的账户。实时翻译费用为常规字幕与配音费用的两倍。",
];
const SUBDUB_COPY_NEW = [
  "Cần tài khoản đã nạp Xu để sử dụng dịch trực tiếp.",
  "An account topped up with Xu is required to use live translation.",
  "需要已充值 Xu 的账户才能使用实时翻译。",
];
const INTEGRATION_OWNERS = [
  "helper", "mutation", "vaultCreate", "vaultUpdate", "vaultOperations",
  "vaultOperations", "vaultCompose", "scriptCreate", "scriptUpdate", "scriptOperations", "catch",
];
const OWNER_ANCHORS = {
  helper: ["  function voiceStudioFeedbackText(", "  function validVoiceStudioScriptId("],
  mutation: ["  async function voiceStudioMutation(", "\n  }"],
  vaultCreate: ['      if (action === "voice-vault-create") {', '      if (action === "voice-vault-update") {'],
  vaultUpdate: ['      if (action === "voice-vault-update") {', '      if (["voice-vault-archive"'],
  vaultOperations: ['      if (["voice-vault-archive"', '      if (action === "voice-vault-compose") {'],
  vaultCompose: ['      if (action === "voice-vault-compose") {', '      if (action === "voice-script-create") {'],
  scriptCreate: ['      if (action === "voice-script-create") {', '      if (action === "voice-script-update") {'],
  scriptUpdate: ['      if (action === "voice-script-update") {', '      if (["voice-script-archive"'],
  scriptOperations: ['      if (["voice-script-archive"', '      if (action === "voice-script-cue-sheet") {'],
  catch: ["      const editorialError =", "    } finally {\n      if (featureSubmission) {"],
  catalogue: ["    VOICE_STUDIO_UI_COPY_ROWS.forEach", "  const VOICE_UI_COPY_ROWS = ["],
};

function loadAuthority() {
  const fixturePath = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../fixtures/voice-studio-action-feedback-history.json");
  const raw = Buffer.from(fs.readFileSync(fixturePath).toString("latin1").replace(/\r\n/g, "\n"), "latin1");
  if (raw.length !== FIXTURE_BYTES || crypto.createHash("sha256").update(raw).digest("hex") !== FIXTURE_SHA256) {
    throw new Error("Fixture integrity check failed");
  }
  const data = JSON.parse(raw.toString("utf8"));
  if (!data || typeof data.spec_id !== "string" || !data.spec_id || data.base_sha !== BASE_SHA ||
      typeof data.namespace !== "string" || data.namespace.replace(/\.$/, "") !== NS_BASE ||
      !Array.isArray(data.actions) || data.actions.length !== 18 ||
      !Array.isArray(data.records) || data.records.length !== 12 ||
      !Array.isArray(data.added_rows) || data.added_rows.length !== 44) {
    throw new Error("Fixture schema check failed");
  }
  const integrationRecords = [];
  const i18nRecords = [];
  data.records.forEach((rec, i) => {
    const isInt = i < 11;
    const expectedId = isInt ? `integration-${String(i).padStart(2, "0")}` : "i18n-00";
    if (!rec || rec.id !== expectedId || rec.file !== (isInt ? INTEGRATION_FILE : I18N_FILE) ||
        typeof rec.before !== "string" || typeof rec.after !== "string" || !rec.before || !rec.after) {
      throw new Error(`Invalid fixture record at index ${i}`);
    }
    (isInt ? integrationRecords : i18nRecords).push({
      id: rec.id, owner: isInt ? INTEGRATION_OWNERS[i] : "catalogue",
      beforeLF: rec.before, beforeCRLF: rec.before.replace(/\n/g, "\r\n"),
      afterLF: rec.after, afterCRLF: rec.after.replace(/\n/g, "\r\n"),
      multiline: rec.after.includes("\n"),
    });
  });
  const rowMap = new Map();
  const shortKeys = [];
  const tripleSet = new Set();
  const valueTriples = [];
  for (const row of data.added_rows) {
    if (!row || typeof row.key !== "string" || !row.key.startsWith(NS_PREFIX) ||
        typeof row.vi !== "string" || typeof row.en !== "string" || typeof row.zh !== "string") {
      throw new Error("Invalid added_rows entry");
    }
    const shortKey = row.key.slice(NS_PREFIX.length);
    if (!shortKey || rowMap.has(row.key)) throw new Error(`Invalid/duplicate added_rows key: ${row.key}`);
    rowMap.set(row.key, row);
    shortKeys.push(shortKey);
    tripleSet.add(`${row.vi}\0${row.en}\0${row.zh}`);
    valueTriples.push([JSON.stringify(row.vi), JSON.stringify(row.en), JSON.stringify(row.zh)]);
  }
  const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const shortKeySet = new Set(shortKeys);
  const quotedShortKeys = shortKeys.flatMap((k) => [`"${k}"`, `'${k}'`]);
  const shortKeyTokenRe = new RegExp(shortKeys.map(escapeRe).join("|"));
  const tripleLeadRe = new RegExp([...new Set(valueTriples.map((v) => v[0]))].map(escapeRe).join("|"));
  return { integrationRecords, i18nRecords, rowMap, shortKeySet, quotedShortKeys, shortKeyTokenRe, tripleSet, valueTriples, tripleLeadRe };
}

const AUTHORITY = loadAuthority();
const hasIntegrationSignal = (source) => INTEGRATION_SIGNALS.some((token) => source.includes(token));

const hasValueTripleWitness = (line, auth) => auth.tripleLeadRe.test(line) &&
  auth.valueTriples.some(([vi, en, zh]) => line.includes(vi) && line.includes(en) && line.includes(zh));

function hasI18nSignal(source, auth) {
  if (source.includes(I18N_ARRAY_SIGNAL) || source.includes(NS_PREFIX) || auth.quotedShortKeys.some((q) => source.includes(q))) {
    return true;
  }
  for (let start = 0; start < source.length; ) {
    let nl = source.indexOf("\n", start);
    if (nl === -1) nl = source.length;
    let t = source.slice(start, nl).trim();
    start = nl + 1;
    if (t.startsWith(",")) t = t.slice(1).trimStart();
    if (t.endsWith(",")) t = t.slice(0, -1).trimEnd();
    if (!t.startsWith("[") || !t.endsWith("]") || (!t.includes("\\") && !auth.shortKeyTokenRe.test(t) && !hasValueTripleWitness(t, auth))) continue;
    let parsed;
    try { parsed = JSON.parse(t); } catch { continue; }
    if (!Array.isArray(parsed) || parsed.length < 1 || typeof parsed[0] !== "string") continue;
    const cleanKey = parsed[0].startsWith(NS_PREFIX) ? parsed[0].slice(NS_PREFIX.length) : parsed[0];
    if (auth.shortKeySet.has(cleanKey)) return true;
    if (parsed.length === 4 && parsed.every((v) => typeof v === "string") && auth.tripleSet.has(`${parsed[1]}\0${parsed[2]}\0${parsed[3]}`)) {
      return true;
    }
  }
  return false;
}

function findExactMatches(source, needle) {
  const hits = [];
  for (let pos = 0; pos <= source.length - needle.length; ) {
    const idx = source.indexOf(needle, pos);
    if (idx === -1) break;
    hits.push({ start: idx, end: idx + needle.length });
    pos = idx + 1;
  }
  return hits;
}

function countNormalizedMultiline(source, patternLF) {
  const lines = patternLF.split("\n");
  let count = 0;
  for (let searchFrom = 0; searchFrom <= source.length - lines[0].length; ) {
    const idx = source.indexOf(lines[0], searchFrom);
    if (idx === -1) break;
    searchFrom = idx + 1;
    let pos = idx + lines[0].length;
    let ok = true;
    for (let i = 1; i < lines.length; i += 1) {
      if (source[pos] === "\r" && source[pos + 1] === "\n") pos += 2;
      else if (source[pos] === "\n") pos += 1;
      else { ok = false; break; }
      if (!source.startsWith(lines[i], pos)) { ok = false; break; }
      pos += lines[i].length;
    }
    if (ok) count += 1;
  }
  return count;
}

function findUniqueAnchor(source, marker) {
  if (!marker.includes("\n")) {
    const hits = findExactMatches(source, marker);
    if (hits.length !== 1) throw new Error(`Expected unique owner anchor: ${marker}`);
    return hits[0];
  }
  const lfHits = findExactMatches(source, marker);
  const crlfHits = findExactMatches(source, marker.replace(/\n/g, "\r\n"));
  if (lfHits.length + crlfHits.length !== 1) throw new Error("Expected unique multiline owner anchor");
  return lfHits.length === 1 ? lfHits[0] : crlfHits[0];
}

function resolveOwnerInterval(source, ownerName) {
  const [startMarker, endMarker] = OWNER_ANCHORS[ownerName];
  const startHit = findUniqueAnchor(source, startMarker);
  if (ownerName === "mutation") {
    const endIdx = source.indexOf("\n  }", startHit.end);
    if (endIdx === -1) throw new Error("Missing mutation closing brace");
    const endStart = endIdx > 0 && source[endIdx - 1] === "\r" ? endIdx - 1 : endIdx;
    if (endStart < startHit.end) throw new Error("Invalid mutation owner bounds");
    return { innerStart: startHit.end, innerEnd: endStart };
  }
  const endHit = findUniqueAnchor(source, endMarker);
  if (endHit.start < startHit.end) throw new Error(`Invalid owner bounds for ${ownerName}`);
  return { innerStart: startHit.end, innerEnd: ownerName === "catalogue" ? endHit.end : endHit.start };
}

function reverseGroup(source, records, checkSignal, auth) {
  if (!checkSignal(source, auth)) return source;
  const ownerCache = new Map();
  const plan = [];
  let cursor = 0;
  for (const rec of records) {
    const bounds = ownerCache.get(rec.owner) || resolveOwnerInterval(source, rec.owner);
    ownerCache.set(rec.owner, bounds);
    const lfHits = findExactMatches(source, rec.afterLF);
    let match;
    let useCRLF = false;
    if (!rec.multiline) {
      if (lfHits.length !== 1) throw new Error(`Expected 1 match for ${rec.id}`);
      match = lfHits[0];
    } else {
      const crlfHits = findExactMatches(source, rec.afterCRLF);
      if (lfHits.length + crlfHits.length !== 1 || countNormalizedMultiline(source, rec.afterLF) !== 1) {
        throw new Error(`Expected 1 exact/normalized match for ${rec.id}`);
      }
      useCRLF = crlfHits.length === 1;
      match = useCRLF ? crlfHits[0] : lfHits[0];
    }
    if (match.start < bounds.innerStart || match.end > bounds.innerEnd) throw new Error(`Record ${rec.id} outside owner ${rec.owner}`);
    if (match.start < cursor) throw new Error(`Record ${rec.id} violates physical order`);
    cursor = match.end;
    plan.push({ start: match.start, end: match.end, replacement: useCRLF ? rec.beforeCRLF : rec.beforeLF });
  }
  let out = "";
  let pos = 0;
  for (const step of plan) {
    out += source.slice(pos, step.start) + step.replacement;
    pos = step.end;
  }
  out += source.slice(pos);
  if (checkSignal(out, auth)) throw new Error("Residual owned signal remains after reverse");
  return out;
}

function peelIndependentSubdubCopy(source) {
  let out = source;
  for (let index = 0; index < SUBDUB_COPY_NEW.length; index += 1) {
    out = out.replace(SUBDUB_COPY_NEW[index], SUBDUB_COPY_OLD[index]);
  }
  return out;
}

export function voiceStudioActionFeedbackHistoricalSource(source, file) {
  if (typeof source !== "string" || typeof file !== "string") throw new TypeError("source and file must be strings");
  const normFile = file.replace(/\\/g, "/").replace(/^(?:\.\/)+/, "");
  if (normFile === INTEGRATION_FILE) return reverseGroup(source, AUTHORITY.integrationRecords, hasIntegrationSignal, AUTHORITY);
  if (normFile === I18N_FILE) {
    const historicalSource = hasI18nSignal(source, AUTHORITY) ? peelIndependentSubdubCopy(source) : source;
    return reverseGroup(historicalSource, AUTHORITY.i18nRecords, hasI18nSignal, AUTHORITY);
  }
  return source;
}

export function voiceStudioActionFeedbackHistoricalSnapshot(entries, locale) {
  if (!Array.isArray(entries)) throw new TypeError("entries must be an array");
  if (typeof locale !== "string") throw new TypeError("locale must be a string");
  if (!LOCALES.has(locale)) throw new RangeError(`Unsupported locale: ${locale}`);
  const kept = [];
  const seen = new Set();
  let hasOwned = false;
  for (const entry of entries) {
    if (Array.isArray(entry) && typeof entry[0] === "string" && entry[0].startsWith(NS_PREFIX)) {
      hasOwned = true;
      if (entry.length !== 2 || typeof entry[1] !== "string") throw new Error(`Invalid snapshot row shape for ${entry[0]}`);
      const expected = AUTHORITY.rowMap.get(entry[0]);
      if (!expected || seen.has(entry[0]) || entry[1] !== expected[locale]) {
        throw new Error(`Invalid snapshot entry for ${entry[0]} (${locale})`);
      }
      seen.add(entry[0]);
      continue;
    }
    if ((typeof entry === "string" && entry.startsWith(NS_PREFIX)) ||
        (entry && typeof entry === "object" && !Array.isArray(entry) && typeof entry.key === "string" && entry.key.startsWith(NS_PREFIX))) {
      throw new Error("Invalid owned snapshot entry shape");
    }
    kept.push(entry);
  }
  if (!hasOwned) return entries;
  if (seen.size !== AUTHORITY.rowMap.size) throw new Error(`Expected ${AUTHORITY.rowMap.size} owned rows, got ${seen.size}`);
  return kept;
}
