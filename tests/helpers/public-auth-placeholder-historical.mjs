import crypto from "node:crypto";
import fs from "node:fs";

export const PUBLIC_AUTH_PLACEHOLDER_FAILURE_PREFIX = "FAIL:";
export const PUBLIC_AUTH_PLACEHOLDER_SCHEMA = "public-auth-placeholder-source.v1";
export const PUBLIC_AUTH_PLACEHOLDER_SPEC_ID = "C09-PUBLIC-AUTH-PLACEHOLDER-CONTRAST";
export const PUBLIC_AUTH_PLACEHOLDER_BASE_SHA = "e896afbb0a5a90edef75f96564a49f4de42e8eaf";
export const PUBLIC_AUTH_PLACEHOLDER_TARGET_FILE = "static/portal/portal-theme.css";
export const PUBLIC_AUTH_PLACEHOLDER_BEFORE_LF_SHA256 = "a15009992d79e7ba83146975a88671fd3e4678af18b3631eaec576a8e9090171";
export const PUBLIC_AUTH_PLACEHOLDER_AFTER_LF_SHA256 = "178c43c9d4c52e23c3ea9767c8f2b34cb874ec4901859d058faf993e84ff27a5";
export const PUBLIC_AUTH_PLACEHOLDER_BEFORE_BYTES = 890815;
export const PUBLIC_AUTH_PLACEHOLDER_AFTER_BYTES = 891053;
export const PUBLIC_AUTH_PLACEHOLDER_FIXTURE_LF_SHA256 = "5adff7c6daa9e882d849dc7a802bf9a38cff91b4481db486796d62407c681b57";
export const PUBLIC_AUTH_PLACEHOLDER_MAX_MEMO = 2;
export const PUBLIC_AUTH_PLACEHOLDER_OWNED_SIGNALS = Object.freeze([
  'html:not([data-portal-theme="dark"]) .portal-auth-page--access form:is(',
  ".portal-auth-page--access form:is([data-portal-route=",
  'form:is([data-portal-route="/login"], [data-portal-route="/register"], [data-portal-route="/password-recovery"])',
]);

const FIXTURE_URL = new URL("../fixtures/public-auth-placeholder-source.json", import.meta.url);
const UTF8_DECODER = new TextDecoder("utf-8", { fatal: true });
const fail = (reason) => new Error(`${PUBLIC_AUTH_PLACEHOLDER_FAILURE_PREFIX} ${reason}`);
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasOwnedSignal = (text) => PUBLIC_AUTH_PLACEHOLDER_OWNED_SIGNALS.some((sig) => text.includes(sig));
const isPlainObject = (value) => typeof value === "object" && value !== null && !Array.isArray(value);

let cachedRawBytes = null;
let cachedCompiled = null;
const resultMemo = new Map();

function failClear(reason) {
  cachedRawBytes = null;
  cachedCompiled = null;
  resultMemo.clear();
  return fail(reason);
}

function loadCompiled() {
  let rawBytes;
  try {
    rawBytes = fs.readFileSync(FIXTURE_URL);
  } catch {
    throw failClear("cannot read public auth placeholder fixture");
  }
  if (!Buffer.isBuffer(rawBytes)) throw failClear("public auth placeholder fixture read did not return bytes");
  if (cachedRawBytes !== null && cachedCompiled !== null && Buffer.compare(cachedRawBytes, rawBytes) === 0) {
    return cachedCompiled;
  }
  let text;
  try {
    text = UTF8_DECODER.decode(rawBytes);
  } catch {
    throw failClear("public auth placeholder fixture invalid UTF-8");
  }
  if (/\r(?!\n)/.test(text)) throw failClear("public auth placeholder fixture contains lone CR");
  const normalizedLf = text.replace(/\r\n/g, "\n");
  if (crypto.createHash("sha256").update(normalizedLf, "utf8").digest("hex") !== PUBLIC_AUTH_PLACEHOLDER_FIXTURE_LF_SHA256) {
    throw failClear("public auth placeholder fixture LF SHA-256 mismatch");
  }
  let data;
  try {
    data = JSON.parse(normalizedLf);
  } catch {
    throw failClear("public auth placeholder fixture invalid JSON");
  }
  if (
    !isPlainObject(data) ||
    data.schema !== PUBLIC_AUTH_PLACEHOLDER_SCHEMA ||
    data.spec_id !== PUBLIC_AUTH_PLACEHOLDER_SPEC_ID ||
    data.base_sha !== PUBLIC_AUTH_PLACEHOLDER_BASE_SHA ||
    data.file !== PUBLIC_AUTH_PLACEHOLDER_TARGET_FILE ||
    data.before_lf_sha256 !== PUBLIC_AUTH_PLACEHOLDER_BEFORE_LF_SHA256 ||
    data.after_lf_sha256 !== PUBLIC_AUTH_PLACEHOLDER_AFTER_LF_SHA256 ||
    data.before_bytes !== PUBLIC_AUTH_PLACEHOLDER_BEFORE_BYTES ||
    data.after_bytes !== PUBLIC_AUTH_PLACEHOLDER_AFTER_BYTES ||
    !Array.isArray(data.records) ||
    data.records.length !== 1
  ) {
    throw failClear("public auth placeholder fixture envelope mismatch");
  }
  const rec = data.records[0];
  if (
    !isPlainObject(rec) ||
    typeof rec.before !== "string" ||
    typeof rec.after !== "string" ||
    rec.before.length === 0 ||
    rec.after.length === 0 ||
    rec.before === rec.after ||
    rec.before.includes("\r") ||
    rec.after.includes("\r") ||
    !rec.after.includes("\n")
  ) {
    throw failClear("public auth placeholder fixture record invalid");
  }
  const compiled = {
    old: rec.before,
    oldCrlf: rec.before.replace(/\n/g, "\r\n"),
    new: rec.after,
    newCrlf: rec.after.replace(/\n/g, "\r\n"),
    pattern: new RegExp(rec.after.split("\n").map(escapeRegex).join("(?:\\r\\n|\\r|\\n)"), "g"),
  };
  cachedRawBytes = Buffer.from(rawBytes);
  cachedCompiled = compiled;
  resultMemo.clear();
  return compiled;
}

function checkBoundaryCr(source, start, end) {
  if (start > 0 && source[start - 1] === "\r") throw fail("lone CR before owned block");
  if (source[end] === "\r" && source[end + 1] !== "\n") throw fail("bad CR after owned block");
}

function findMatches(source, rec) {
  const hits = [];
  rec.pattern.lastIndex = 0;
  let m;
  while ((m = rec.pattern.exec(source)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    checkBoundaryCr(source, start, end);
    const eol = m[0] === rec.new ? "\n" : m[0] === rec.newCrlf ? "\r\n" : null;
    if (eol === null) throw fail("mixed or invalid EOL inside owned block");
    hits.push({ start, end, eol });
    rec.pattern.lastIndex = start + 1;
  }
  return hits;
}

export function getPublicAuthPlaceholderMemoSize() {
  return resultMemo.size;
}

export function publicAuthPlaceholderHistoricalSource(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${PUBLIC_AUTH_PLACEHOLDER_FAILURE_PREFIX} source and file must be primitive strings`);
  }
  if (file !== PUBLIC_AUTH_PLACEHOLDER_TARGET_FILE || source === "" || !hasOwnedSignal(source)) return source;
  const rec = loadCompiled();
  if (resultMemo.has(source)) {
    const cachedOut = resultMemo.get(source);
    resultMemo.delete(source);
    resultMemo.set(source, cachedOut);
    return cachedOut;
  }
  const hits = findMatches(source, rec);
  if (hits.length === 0) throw fail("residual owned signal without complete postimage");
  if (hits.length > 1) throw fail("duplicate owned postimage");
  const { start, end, eol } = hits[0];
  const out = source.slice(0, start) + (eol === "\r\n" ? rec.oldCrlf : rec.old) + source.slice(end);
  if (hasOwnedSignal(out)) throw fail("residual owned signal after inversion");
  if (resultMemo.size >= PUBLIC_AUTH_PLACEHOLDER_MAX_MEMO) {
    resultMemo.delete(resultMemo.keys().next().value);
  }
  resultMemo.set(source, out);
  return out;
}
