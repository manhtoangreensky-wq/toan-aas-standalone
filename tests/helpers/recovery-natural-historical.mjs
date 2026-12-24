import crypto from "node:crypto";
import fs from "node:fs";
import { publicAuthCaptionHistoricalSource } from "./public-auth-caption-historical.mjs";
import { utilityCurrentOutputHistoricalSource } from "./utility-current-output-historical.mjs";
import { voiceStudioDefaultLabelHistoricalSource } from "./voice-studio-default-label-historical.mjs";
export const RECOVERY_NATURAL_FAILURE_PREFIX = "FAIL:";
export const RECOVERY_NATURAL_SCHEMA = "recovery-natural-copy-source.v1";
export const RECOVERY_NATURAL_SPEC_ID = "RECOVERY-NATURAL-COPY";
export const RECOVERY_NATURAL_BASE_SHA = "bd2cddbd9c02577a63a77140c3992cf935c6e9c2";
export const RECOVERY_NATURAL_FIXTURE_LF_SHA256 = "2b61dd7ce4d267742ec3dc6a8f8ce4edd4cffc5485aefa6ec35155614531ee0e";
export const RECOVERY_NATURAL_FILES = Object.freeze([
  Object.freeze({
    file: "static/portal/portal-i18n.js",
    before_lf_sha256: "25fdd0a2501e3a928b60b51e52519d140045f3179a45465b819b46260296f4a1",
    after_lf_sha256: "9ae7b436d42a05d4514e7f0d0df474d7da15e6f7b6706fb0560c4676ccc60e96",
    before_bytes: 2890910,
    after_bytes: 2891379,
    record_count: 9,
  }),
  Object.freeze({
    file: "static/portal/portal.js",
    before_lf_sha256: "7dfdb35d3454470799d6ed447c34287c141b4563f0d81ecec886ee7ebb09a4b9",
    after_lf_sha256: "3b0fb181867bf42ec87daac154fc3683bed6b08143fd0f0a2cefc91b1ba6cc2b",
    before_bytes: 4620602,
    after_bytes: 4620844,
    record_count: 4,
  }),
]);
const FIXTURE_URL = new URL("../fixtures/recovery-natural-copy-source.json", import.meta.url);
const KNOWN_FILES = new Set(RECOVERY_NATURAL_FILES.map((entry) => entry.file));
const OWNED_SIGNALS = Object.freeze({
  "static/portal/portal-i18n.js": Object.freeze([
    '"access.recoveryTelegramTitle":',
    '"access.recoveryTelegramLabel":',
    '"access.primary.recoveryDescription": "Nhập địa chỉ thư điện tử đã dùng để tạo tài khoản."',
    '"access.field.recoveryEmail": "Địa chỉ thư điện tử"',
    '"access.help.recoveryEmail": "Sau khi gửi yêu cầu, hãy kiểm tra hộp thư đến và mục thư rác."',
    '"access.primary.recoveryDescription": "Enter the email address you used to create your account."',
    '"access.field.recoveryEmail": "Email address"',
    '"access.help.recoveryEmail": "After sending your request, check your inbox and spam folder."',
    '"access.primary.recoveryDescription": "请输入创建账户时使用的邮箱地址。"',
    '"access.field.recoveryEmail": "邮箱地址"',
    '"access.help.recoveryEmail": "提交请求后，请查看收件箱和垃圾邮件文件夹。"',
  ]),
  "static/portal/portal.js": Object.freeze([
    'accessText("recoveryTelegramTitle"',
    'accessText("recoveryTelegramLabel"',
    'accessText("primary.recoveryDescription", "Nhập địa chỉ thư điện tử đã dùng để tạo tài khoản.")',
    'label: "Địa chỉ thư điện tử", labelKey: "access.field.recoveryEmail"',
    'help: "Sau khi gửi yêu cầu, hãy kiểm tra hộp thư đến và mục thư rác.", helpKey: "access.help.recoveryEmail"',
  ]),
});
const fail = (reason) => new Error(`${RECOVERY_NATURAL_FAILURE_PREFIX} ${reason}`);
const sha256Hex = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const hasOwnedSignal = (source, file) => OWNED_SIGNALS[file].some((sig) => source.includes(sig));
let cachedRaw = null;
let cachedCompiled = null;
let recentSuccesses = [];
function rememberSuccess(file, source, compiled, result) {
  const kept = recentSuccesses.filter(
    (entry) => entry.compiled === compiled && !(entry.file === file && entry.source === source)
  );
  recentSuccesses = [{ file, source, compiled, result }, ...kept].slice(0, 2);
}
export function validateRecoveryNaturalFixture(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    throw fail("recovery natural copy fixture must be an object");
  }
  if (
    data.schema !== RECOVERY_NATURAL_SCHEMA ||
    data.spec_id !== RECOVERY_NATURAL_SPEC_ID ||
    data.base_sha !== RECOVERY_NATURAL_BASE_SHA
  ) {
    throw fail("recovery natural copy fixture envelope mismatch");
  }
  if (!Array.isArray(data.files) || data.files.length !== RECOVERY_NATURAL_FILES.length) {
    throw fail("recovery natural copy fixture files metadata mismatch");
  }
  for (let i = 0; i < RECOVERY_NATURAL_FILES.length; i += 1) {
    const exp = RECOVERY_NATURAL_FILES[i];
    const got = data.files[i];
    if (
      !got || typeof got !== "object" || Array.isArray(got) ||
      got.file !== exp.file ||
      got.before_lf_sha256 !== exp.before_lf_sha256 ||
      got.after_lf_sha256 !== exp.after_lf_sha256 ||
      got.before_bytes !== exp.before_bytes ||
      got.after_bytes !== exp.after_bytes ||
      got.record_count !== exp.record_count
    ) {
      throw fail(`recovery natural copy fixture file pin mismatch at index ${i}`);
    }
  }
  if (!Array.isArray(data.records) || data.records.length !== 13) {
    throw fail("recovery natural copy fixture must contain exactly 13 records");
  }
  const byFile = { "static/portal/portal-i18n.js": [], "static/portal/portal.js": [] };
  const seenBefore = new Set();
  const seenAfter = new Set();
  for (let i = 0; i < data.records.length; i += 1) {
    const rec = data.records[i];
    if (!rec || typeof rec !== "object" || Array.isArray(rec)) {
      throw fail(`invalid recovery fixture record at index ${i}`);
    }
    const { file, before, after } = rec;
    const expectedFile = i < 9 ? RECOVERY_NATURAL_FILES[0].file : RECOVERY_NATURAL_FILES[1].file;
    if (typeof file !== "string" || typeof before !== "string" || typeof after !== "string") {
      throw fail(`recovery fixture record ${i} fields must be primitive strings`);
    }
    if (file !== expectedFile) throw fail(`recovery fixture record ${i} file order mismatch`);
    if (!before.trim() || !after.trim() || before === after) {
      throw fail(`recovery fixture record ${i} must be nonempty and non-noop`);
    }
    if (before.includes("\r") || after.includes("\r")) {
      throw fail(`recovery fixture record ${i} must not contain CR`);
    }
    const beforeKey = `${file}\0${before}`;
    const afterKey = `${file}\0${after}`;
    if (seenBefore.has(beforeKey) || seenAfter.has(afterKey)) {
      throw fail(`duplicate recovery fixture record at index ${i}`);
    }
    seenBefore.add(beforeKey);
    seenAfter.add(afterKey);
    const hasNewNl = after.includes("\n");
    byFile[file].push({
      old: before,
      oldCrlf: before.replace(/\n/g, "\r\n"),
      new: after,
      newCrlf: after.replace(/\n/g, "\r\n"),
      hasNewNl,
      pattern: hasNewNl ? new RegExp(after.split("\n").map(escapeRegex).join("(?:\\r+\\n?|\\n)"), "g") : null,
    });
  }
  return byFile;
}
function loadCompiled() {
  let rawBytes;
  try { rawBytes = fs.readFileSync(FIXTURE_URL); } catch { throw fail("cannot read recovery natural copy fixture"); }
  if (!(rawBytes instanceof Uint8Array)) throw fail("recovery natural copy fixture read must return bytes");
  if (cachedRaw && Buffer.compare(cachedRaw, rawBytes) === 0 && cachedCompiled) return cachedCompiled;
  let rawText;
  try { rawText = new TextDecoder("utf-8", { fatal: true }).decode(rawBytes); } catch { throw fail("recovery natural copy fixture is not valid UTF-8"); }
  if (/\r(?!\n)/.test(rawText)) throw fail("recovery natural copy fixture contains bare CR");
  const normalizedLf = rawText.replace(/\r\n/g, "\n");
  if (sha256Hex(normalizedLf) !== RECOVERY_NATURAL_FIXTURE_LF_SHA256) {
    throw fail("recovery natural copy fixture normalized-LF SHA-256 mismatch");
  }
  let data;
  try { data = JSON.parse(normalizedLf); } catch { throw fail("recovery natural copy fixture invalid JSON"); }
  const compiled = validateRecoveryNaturalFixture(data);
  cachedRaw = rawBytes;
  cachedCompiled = compiled;
  return compiled;
}
function checkBoundaryCr(source, start, end) {
  if (start > 0 && source[start - 1] === "\r") throw fail("lone CR before owned recovery block");
  if (source[end] === "\r" && source[end + 1] !== "\n") throw fail("bad CR after owned recovery block");
}
function findMatches(source, rec) {
  const hits = [];
  if (!rec.hasNewNl) {
    let idx = 0;
    while ((idx = source.indexOf(rec.new, idx)) !== -1) {
      const end = idx + rec.new.length;
      checkBoundaryCr(source, idx, end);
      hits.push({ start: idx, end, eol: null });
      idx += 1;
    }
    return hits;
  }
  rec.pattern.lastIndex = 0;
  let m;
  while ((m = rec.pattern.exec(source)) !== null) {
    const start = m.index;
    const end = start + m[0].length;
    checkBoundaryCr(source, start, end);
    const eol = m[0] === rec.new ? "\n" : m[0] === rec.newCrlf ? "\r\n" : null;
    if (eol === null) throw fail("mixed or invalid EOL inside owned recovery block");
    hits.push({ start, end, eol });
    rec.pattern.lastIndex = start + 1;
  }
  return hits;
}
export function recoveryNaturalHistoricalSource(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${RECOVERY_NATURAL_FAILURE_PREFIX} source and file must be primitive strings`);
  }
  if (file === "static/portal/portal.js" && (source.includes('status.textContent = freeToolsText("json.toast.invalid"') || source.includes('if (!inp) { if (out) out.value = ""; showToast(freeToolsText("codec.toast.emptyUrlDecode"'))) {
    source = utilityCurrentOutputHistoricalSource(source, file);
  }
  source = voiceStudioDefaultLabelHistoricalSource(source, file);
  source = publicAuthCaptionHistoricalSource(source, file);
  if (!KNOWN_FILES.has(file) || source === "" || !hasOwnedSignal(source, file)) {
    return source;
  }
  const compiled = loadCompiled();
  for (let i = 0; i < recentSuccesses.length; i += 1) {
    const entry = recentSuccesses[i];
    if (entry.file === file && entry.source === source && entry.compiled === compiled) {
      if (i !== 0) {
        recentSuccesses.splice(i, 1);
        recentSuccesses.unshift(entry);
      }
      return entry.result;
    }
  }
  const records = compiled[file];
  const recordHits = records.map((rec) => findMatches(source, rec));
  const totalHits = recordHits.reduce((n, h) => n + h.length, 0);
  const chosen = [];
  for (let i = 0; i < records.length; i += 1) {
    if (recordHits[i].length === 1) chosen.push({ rec: records[i], ...recordHits[i][0] });
  }
  if (chosen.length !== records.length || totalHits !== records.length) {
    throw fail("partial, missing, or duplicate owned recovery postimages");
  }
  const eols = new Set(chosen.map((c) => c.eol).filter((e) => e !== null));
  if (records.some((r) => r.hasNewNl) && eols.size !== 1) {
    throw fail("mixed EOL across owned multiline recovery records");
  }
  for (let i = 1; i < chosen.length; i += 1) {
    if (chosen[i].start < chosen[i - 1].end) {
      throw fail("out-of-order or overlapping owned recovery postimages");
    }
  }
  const chosenEol = eols.size ? [...eols][0] : "\n";
  let out = source;
  for (let i = chosen.length - 1; i >= 0; i -= 1) {
    const { rec, start, end } = chosen[i];
    out = out.slice(0, start) + (chosenEol === "\r\n" ? rec.oldCrlf : rec.old) + out.slice(end);
  }
  if (hasOwnedSignal(out, file)) {
    throw fail("residual owned recovery signal after inversion");
  }
  rememberSuccess(file, source, compiled, out);
  return out;
}
