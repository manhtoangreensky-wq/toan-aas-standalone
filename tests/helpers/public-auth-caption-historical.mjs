const I18N_FILE = "static/portal/portal-i18n.js";
const PORTAL_FILE = "static/portal/portal.js";
const FAILURE_PREFIX = "FAIL:";
const I18N_KEY = '"access.brand.subtitle":';
const I18N_RECORDS = Object.freeze([
  Object.freeze({
    old: '"access.brand.subtitle": "Không gian AI",',
    new: '"access.brand.subtitle": "Không gian làm việc",',
  }),
  Object.freeze({
    old: '"access.brand.subtitle": "AI workspace",',
    new: '"access.brand.subtitle": "Workspace",',
  }),
  Object.freeze({
    old: '"access.brand.subtitle": "AI 工作空间",',
    new: '"access.brand.subtitle": "工作空间",',
  }),
]);
const PORTAL_PREFIX = "safeText(";
const PORTAL_SIGNAL = 'accessText("brand.subtitle"';
const PORTAL_OLD = 'safeText(accessText("brand.subtitle", "Không gian AI"))';
const PORTAL_NEW = 'safeText(accessText("brand.subtitle", "Không gian làm việc"))';

const fail = (reason) => new Error(`${FAILURE_PREFIX} ${reason}`);

function findAllPositions(source, needle) {
  const positions = [];
  let idx = 0;
  while ((idx = source.indexOf(needle, idx)) !== -1) {
    positions.push(idx);
    idx += needle.length;
  }
  return positions;
}

function checkI18nOwnedLine(source, start, end) {
  for (let i = start - 1; i >= 0; i -= 1) {
    const ch = source[i];
    if (ch === "\n") break;
    if (ch === "\r") throw fail("bare CR before owned caption line");
    if (ch !== " " && ch !== "\t") throw fail("unexpected prefix on owned caption line");
  }
  if (end === source.length) return null;
  const next = source[end];
  if (next === "\n") return "\n";
  if (next === "\r") {
    if (source[end + 1] === "\n") return "\r\n";
    throw fail("malformed EOL after owned caption line");
  }
  throw fail("unexpected trailing text on owned caption line");
}

function checkPortalOwnedLine(source, start, end) {
  for (let i = start - 1; i >= 0; i -= 1) {
    const ch = source[i];
    if (ch === "\n") break;
    if (ch === "\r") throw fail("bare CR before owned caption call");
  }
  for (let i = end; i < source.length; i += 1) {
    const ch = source[i];
    if (ch === "\n") break;
    if (ch === "\r") {
      if (source[i + 1] === "\n") break;
      throw fail("malformed EOL after owned caption call");
    }
  }
}

function invertI18n(source) {
  const positions = findAllPositions(source, I18N_KEY);
  if (positions.length === 0) return source;
  if (positions.length !== I18N_RECORDS.length) {
    throw fail("incomplete or duplicate owned caption keys");
  }
  const hits = [];
  const eols = new Set();
  for (const pos of positions) {
    let matched = null;
    for (let index = 0; index < I18N_RECORDS.length; index += 1) {
      const rec = I18N_RECORDS[index];
      if (source.startsWith(rec.new, pos)) {
        matched = { index, state: "new", start: pos, end: pos + rec.new.length, old: rec.old };
        break;
      }
      if (source.startsWith(rec.old, pos)) {
        matched = { index, state: "old", start: pos, end: pos + rec.old.length, old: rec.old };
        break;
      }
    }
    if (!matched) throw fail("altered owned caption entry");
    const eol = checkI18nOwnedLine(source, matched.start, matched.end);
    if (eol !== null) eols.add(eol);
    hits.push(matched);
  }
  if (eols.size > 1) throw fail("mixed EOL across owned caption records");
  for (let i = 0; i < hits.length; i += 1) {
    if (hits[i].index !== i) throw fail("reordered owned caption records");
  }
  const states = new Set(hits.map((hit) => hit.state));
  if (states.size !== 1) throw fail("partial or mixed owned caption records");
  if (hits[0].state === "old") return source;
  let out = source;
  for (let i = hits.length - 1; i >= 0; i -= 1) {
    const hit = hits[i];
    out = out.slice(0, hit.start) + hit.old + out.slice(hit.end);
  }
  return out;
}

function invertPortal(source) {
  const positions = findAllPositions(source, PORTAL_SIGNAL);
  if (positions.length === 0) return source;
  if (positions.length !== 1) {
    throw fail("duplicate owned caption call");
  }
  const pos = positions[0];
  if (pos < PORTAL_PREFIX.length || source.slice(pos - PORTAL_PREFIX.length, pos) !== PORTAL_PREFIX) {
    throw fail("altered owned caption wrapper");
  }
  const start = pos - PORTAL_PREFIX.length;
  if (source.startsWith(PORTAL_OLD, start)) {
    checkPortalOwnedLine(source, start, start + PORTAL_OLD.length);
    return source;
  }
  if (source.startsWith(PORTAL_NEW, start)) {
    const end = start + PORTAL_NEW.length;
    checkPortalOwnedLine(source, start, end);
    return source.slice(0, start) + PORTAL_OLD + source.slice(end);
  }
  throw fail("altered owned caption call");
}

export function publicAuthCaptionHistoricalSource(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${FAILURE_PREFIX} source and file must be primitive strings`);
  }
  if (source === "") return source;
  if (file === I18N_FILE) return invertI18n(source);
  if (file === PORTAL_FILE) return invertPortal(source);
  return source;
}
