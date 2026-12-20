import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { adminCustomerCreateDialogHistoricalSource } from "./helpers/admin-customer-create-dialog-historical.mjs";
import { adminCustomerDialogVisualHistoricalSource } from "./helpers/admin-customer-dialog-visual-historical.mjs";
import { publicAuthCaptionHistoricalSource } from "./helpers/public-auth-caption-historical.mjs";
import { recoveryNaturalHistoricalSource } from "./helpers/recovery-natural-historical.mjs";
import { voiceStudioDefaultLabelHistoricalSource } from "./helpers/voice-studio-default-label-historical.mjs";
import { renderPlainLanguage } from "./helpers/account-plain-language-render.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_SHA = "94a52616168455a9463e8b9815f9855c761eef16";
const I18N_FILE = "static/portal/portal-i18n.js";
const PORTAL_FILE = "static/portal/portal.js";
const PORTAL_AUTH_FILE = "static/portal/portal-auth.js";
const EDITS = [
  { file: I18N_FILE, old: '"access.brand.subtitle": "Không gian AI",', new: '"access.brand.subtitle": "Không gian làm việc",' },
  { file: I18N_FILE, old: '"access.brand.subtitle": "AI workspace",', new: '"access.brand.subtitle": "Workspace",' },
  { file: I18N_FILE, old: '"access.brand.subtitle": "AI 工作空间",', new: '"access.brand.subtitle": "工作空间",' },
  { file: PORTAL_FILE, old: 'safeText(accessText("brand.subtitle", "Không gian AI"))', new: 'safeText(accessText("brand.subtitle", "Không gian làm việc"))' },
];
const PINS = {
  [I18N_FILE]: {
    before_lf_sha256: "9ae7b436d42a05d4514e7f0d0df474d7da15e6f7b6706fb0560c4676ccc60e96",
    after_lf_sha256: "ea226b5e794c0970542ed24b66e8749396d72c0a64a4dcc48c46db12dcd0b79f",
    before_bytes: 2891379,
    after_bytes: 2891382,
    records: 3,
  },
  [PORTAL_FILE]: {
    before_lf_sha256: "3b0fb181867bf42ec87daac154fc3683bed6b08143fd0f0a2cefc91b1ba6cc2b",
    after_lf_sha256: "fd7c3cb0e2c316d7a72db066027a1c0a8552bd70efd8aa07e42decd2c2febfd3",
    before_bytes: 4620844,
    after_bytes: 4620853,
    records: 1,
  },
};
const AUTH_PIN = { sha256: "4691616acfc75da4d416f01f780882203090bee9482069cb1108cd27e38069e1", bytes: 54730 };
const OLD_CAPTION = { vi: "Không gian AI", en: "AI workspace", zh: "AI 工作空间" };
const TARGET_CAPTION = { vi: "Không gian làm việc", en: "Workspace", zh: "工作空间" };
const ADMIN_CAPTION = { vi: "Trung tâm quản trị", en: "Administration center", zh: "管理中心" };
const GENERIC_ROUTES = [["/password-recovery", "auth-password-recovery-start"], ["/login", "auth-login"], ["/register", "auth-register"]];
const gitOut = (args) => execFileSync("git", args, { cwd: root, encoding: "utf8", maxBuffer: 16e6 }).replace(/\r\n/g, "\n");
const gitShowLf = (rel) => gitOut(["show", `${BASE_SHA}:${rel}`]);
const readRaw = (rel) => voiceStudioDefaultLabelHistoricalSource(adminCustomerCreateDialogHistoricalSource(fs.readFileSync(path.join(root, rel), "utf8"), rel), rel);
const toLf = (text) => text.replace(/\r\n/g, "\n");
const sha256Hex = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");
const byteLen = (text) => Buffer.byteLength(text, "utf8");
const NON_APP_RELEASE_DOCS = new Set(["TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md", "TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md", "KIEM-THU/DANH-SACH-CASE.md", "reports/migration/preflight.json", "reports/migration/p0-05d-tester-workspace.json", "reports/migration/web_inventory.json", "PROGRESS.md"]);
const isNonAppPath = (rel) => rel.startsWith("tests/") || rel.startsWith("docs/") || rel === "MAP.md" || NON_APP_RELEASE_DOCS.has(rel);
const routePerms = (route, action) => [
  { session: { authenticated: false }, capabilities: { [action]: false, [route]: false }, telegramConnection: { ready: false } },
  { session: { authenticated: false }, capabilities: { [action]: false, [route]: false }, telegramConnection: {} },
  { session: { authenticated: false }, capabilities: { [action]: true, [route]: false }, telegramConnection: { ready: false } },
  { session: { authenticated: false }, capabilities: { [action]: false, [route]: true }, telegramConnection: { ready: true } },
];
function applyExpectedEdits(baseLf, edits) {
  let out = baseLf;
  for (const edit of edits) {
    const parts = out.split(edit.old);
    assert.equal(parts.length, 2, `expected unique BASE anchor in ${edit.file}: ${edit.old}`);
    out = parts.join(edit.new);
  }
  return out;
}
function swapOnce(source, a, b) {
  const token = "__CAPTION_SWAP_TOKEN__";
  assert.equal(source.includes(token), false);
  return source.replace(a, token).replace(b, a).replace(token, b);
}
function loadMessagesFromSource(source) {
  const document = { title: "", documentElement: { lang: "", setAttribute() {} } };
  const window = { document, navigator: { language: "vi" }, dispatchEvent() {}, CustomEvent: function CustomEvent() {} };
  vm.runInContext(source, vm.createContext({ window, document, Intl, Date, Number, String, Object, Array, Set, Map, Math, RegExp }), { filename: "portal-i18n.js" });
  return JSON.parse(JSON.stringify(window.TOANAASI18n.messages));
}
function makeMaskedSubtitleI18n(source) {
  return `${source}\n;(function(){const k="access.brand.subtitle",o=window.TOANAASI18n,w={};` +
    `for(const p of Object.keys(o)){if(typeof o[p]==="function"){w[p]=(...a)=>(a[0]===k)?"":o[p].apply(o,a);}` +
    `else if(p==="messages"){const m={};for(const[l,d]of Object.entries(o.messages)){const c={...d};if(k in c)c[k]="";m[l]=Object.freeze(c);}w.messages=Object.freeze(m);}` +
    `else{w[p]=o[p];}}Object.defineProperty(window,"TOANAASI18n",{value:Object.freeze(w),configurable:true,enumerable:true});})();\n`;
}
function extractBrandCaption(html) {
  const match = html.match(/<div class="portal-auth-brand">[\s\S]*?<strong>TOAN AAS<\/strong><small>([\s\S]*?)<\/small>/);
  assert.ok(match, "missing .portal-auth-brand caption");
  return match[1];
}
function replaceSingleBrandCaption(baseHtml, oldCaption, newCaption) {
  const target = `<strong>TOAN AAS</strong><small>${oldCaption}</small>`;
  const replacement = `<strong>TOAN AAS</strong><small>${newCaption}</small>`;
  const parts = baseHtml.split(target);
  assert.equal(parts.length, 2, `expected unique brand caption anchor: ${target}`);
  return parts.join(replacement);
}
function measureNoIo(fn) {
  const origRead = fs.readFileSync;
  const origHash = crypto.createHash;
  const origExec = RegExp.prototype.exec;
  const counts = { reads: 0, hashes: 0, execs: 0 };
  fs.readFileSync = (...args) => { counts.reads += 1; return origRead.apply(fs, args); };
  crypto.createHash = (...args) => { counts.hashes += 1; return origHash.apply(crypto, args); };
  RegExp.prototype.exec = function (...args) { counts.execs += 1; return origExec.apply(this, args); };
  try {
    return { out: fn(), counts };
  } finally {
    fs.readFileSync = origRead;
    crypto.createHash = origHash;
    RegExp.prototype.exec = origExec;
  }
}
test("raw physical source matches independent 4-record BASE oracle, pins, portal-auth.js, and 2-file app scope", () => {
  const baseI18nLf = gitShowLf(I18N_FILE);
  const basePortalLf = gitShowLf(PORTAL_FILE);
  const physI18nLf = toLf(readRaw(I18N_FILE));
  const physPortalLf = toLf(readRaw(PORTAL_FILE));
  const i18nEdits = EDITS.slice(0, 3);
  const portalEdits = EDITS.slice(3);
  assert.equal(i18nEdits.length, PINS[I18N_FILE].records);
  assert.equal(portalEdits.length, PINS[PORTAL_FILE].records);
  const expectedI18nLf = applyExpectedEdits(baseI18nLf, i18nEdits);
  const expectedPortalLf = applyExpectedEdits(basePortalLf, portalEdits);
  assert.equal(sha256Hex(baseI18nLf), PINS[I18N_FILE].before_lf_sha256);
  assert.equal(byteLen(baseI18nLf), PINS[I18N_FILE].before_bytes);
  assert.equal(sha256Hex(basePortalLf), PINS[PORTAL_FILE].before_lf_sha256);
  assert.equal(byteLen(basePortalLf), PINS[PORTAL_FILE].before_bytes);
  assert.equal(sha256Hex(expectedI18nLf), PINS[I18N_FILE].after_lf_sha256);
  assert.equal(byteLen(expectedI18nLf), PINS[I18N_FILE].after_bytes);
  assert.equal(sha256Hex(expectedPortalLf), PINS[PORTAL_FILE].after_lf_sha256);
  assert.equal(byteLen(expectedPortalLf), PINS[PORTAL_FILE].after_bytes);
  assert.equal(physI18nLf, expectedI18nLf);
  assert.equal(physPortalLf, expectedPortalLf);
  assert.equal(sha256Hex(physI18nLf), PINS[I18N_FILE].after_lf_sha256);
  assert.equal(sha256Hex(physPortalLf), PINS[PORTAL_FILE].after_lf_sha256);
  const baseAuthLf = gitShowLf(PORTAL_AUTH_FILE);
  const physAuthLf = toLf(readRaw(PORTAL_AUTH_FILE));
  assert.equal(sha256Hex(baseAuthLf), AUTH_PIN.sha256);
  assert.equal(sha256Hex(physAuthLf), AUTH_PIN.sha256);
  assert.equal(byteLen(physAuthLf), AUTH_PIN.bytes);
  assert.equal(physAuthLf, baseAuthLf);
  const visualCssFile = "static/portal/portal-theme.css";
  const visualBaseSha = "379e8a6b662048c9d180cdf4f800929bb137501f";
  const rawAppChanged = gitOut(["diff", "--name-only", BASE_SHA]).split("\n").map((s) => s.trim()).filter((p) => p && !isNonAppPath(p)).sort();
  const appChanged = rawAppChanged.filter((p) => {
    if (p !== visualCssFile) return true;
    const physCssRaw = new TextDecoder("utf-8", { fatal: true }).decode(fs.readFileSync(path.join(root, visualCssFile)));
    const visualBaseCss = gitOut(["show", `${visualBaseSha}:${visualCssFile}`]);
    const invertedCss = toLf(adminCustomerDialogVisualHistoricalSource(physCssRaw, visualCssFile));
    assert.equal(invertedCss, visualBaseCss);
    return toLf(physCssRaw) === visualBaseCss;
  });
  assert.deepEqual(appChanged, [I18N_FILE, PORTAL_FILE].sort());
  const untrackedApp = gitOut(["ls-files", "--others", "--exclude-standard"]).split("\n").map((s) => s.trim()).filter((p) => p && !isNonAppPath(p));
  assert.deepEqual(untrackedApp, []);
  const currMsg = loadMessagesFromSource(physI18nLf);
  const baseMsg = loadMessagesFromSource(baseI18nLf);
  assert.deepEqual(Object.keys(currMsg), ["vi", "en", "zh"]);
  const diffs = [];
  for (const loc of ["vi", "en", "zh"]) {
    const baseKeys = Object.keys(baseMsg[loc]);
    assert.deepEqual(Object.keys(currMsg[loc]), baseKeys, `${loc} key order mismatch`);
    assert.equal(currMsg[loc]["access.admin.brandSubtitle"], ADMIN_CAPTION[loc]);
    assert.equal(baseMsg[loc]["access.admin.brandSubtitle"], ADMIN_CAPTION[loc]);
    for (const key of baseKeys) {
      if (currMsg[loc][key] !== baseMsg[loc][key]) {
        diffs.push({ locale: loc, key, old: baseMsg[loc][key], new: currMsg[loc][key] });
      }
    }
  }
  assert.deepEqual(diffs, [
    { locale: "vi", key: "access.brand.subtitle", old: OLD_CAPTION.vi, new: TARGET_CAPTION.vi },
    { locale: "en", key: "access.brand.subtitle", old: OLD_CAPTION.en, new: TARGET_CAPTION.en },
    { locale: "zh", key: "access.brand.subtitle", old: OLD_CAPTION.zh, new: TARGET_CAPTION.zh },
  ]);
});
test("raw rendered VI/EN/ZH generic captions match canonical wording and Admin HTML stays byte-equal BASE", () => {
  const actualBundles = { i18n: readRaw(I18N_FILE), portal: readRaw(PORTAL_FILE) };
  const baseBundles = { i18n: gitShowLf(I18N_FILE), portal: gitShowLf(PORTAL_FILE) };
  for (const locale of ["vi", "en", "zh"]) {
    for (const [route, action] of GENERIC_ROUTES) {
      for (const raw of routePerms(route, action)) {
        const actual = renderPlainLanguage(locale, route, raw, "", actualBundles);
        const base = renderPlainLanguage(locale, route, raw, "", baseBundles);
        assert.equal(JSON.stringify(actual.context.capabilities), JSON.stringify(base.context.capabilities));
        assert.equal(JSON.stringify(actual.context.telegramConnection), JSON.stringify(base.context.telegramConnection));
        assert.equal(JSON.stringify(actual.context.session), JSON.stringify(base.context.session));
        assert.equal(extractBrandCaption(actual.html), TARGET_CAPTION[locale], `${locale} ${route} caption`);
        assert.equal(actual.html, replaceSingleBrandCaption(base.html, OLD_CAPTION[locale], TARGET_CAPTION[locale]), `${locale} ${route} single-caption delta`);
      }
    }
    for (const raw of routePerms("/admin/login", "auth-login")) {
      const actual = renderPlainLanguage(locale, "/admin/login", raw, "", actualBundles);
      const base = renderPlainLanguage(locale, "/admin/login", raw, "", baseBundles);
      assert.equal(extractBrandCaption(actual.html), ADMIN_CAPTION[locale], `${locale} admin caption`);
      assert.equal(actual.html, base.html, `${locale} /admin/login must stay byte-equal BASE`);
    }
  }
});
test("VI missing access.brand.subtitle fallback renders natural caption with all other HTML held", () => {
  const maskedActual = { i18n: makeMaskedSubtitleI18n(readRaw(I18N_FILE)), portal: readRaw(PORTAL_FILE) };
  const maskedBase = { i18n: makeMaskedSubtitleI18n(gitShowLf(I18N_FILE)), portal: gitShowLf(PORTAL_FILE) };
  for (const [route, action] of GENERIC_ROUTES) {
    for (const raw of routePerms(route, action)) {
      const actual = renderPlainLanguage("vi", route, raw, "", maskedActual);
      const base = renderPlainLanguage("vi", route, raw, "", maskedBase);
      assert.equal(actual.messages["access.brand.subtitle"], "");
      assert.equal(base.messages["access.brand.subtitle"], "");
      assert.equal(extractBrandCaption(actual.html), TARGET_CAPTION.vi, `VI fallback ${route}`);
      assert.equal(extractBrandCaption(base.html), OLD_CAPTION.vi, `VI BASE fallback ${route}`);
      assert.equal(actual.html, replaceSingleBrandCaption(base.html, OLD_CAPTION.vi, TARGET_CAPTION.vi));
    }
  }
  for (const raw of routePerms("/admin/login", "auth-login")) {
    const actual = renderPlainLanguage("vi", "/admin/login", raw, "", maskedActual);
    const base = renderPlainLanguage("vi", "/admin/login", raw, "", maskedBase);
    assert.equal(extractBrandCaption(actual.html), ADMIN_CAPTION.vi);
    assert.equal(actual.html, base.html);
  }
});
test("finite caption adapter handles LF/CRLF, idempotence, foreign bytes, generic prose, strict types, and zero I/O", () => {
  const baseI18nLf = gitShowLf(I18N_FILE);
  const basePortalLf = gitShowLf(PORTAL_FILE);
  const postI18nLf = applyExpectedEdits(baseI18nLf, EDITS.slice(0, 3));
  const postPortalLf = applyExpectedEdits(basePortalLf, EDITS.slice(3));
  const zero = { reads: 0, hashes: 0, execs: 0 };
  let m = measureNoIo(() => publicAuthCaptionHistoricalSource(postI18nLf, I18N_FILE));
  assert.equal(m.out, baseI18nLf); assert.deepEqual(m.counts, zero);
  m = measureNoIo(() => publicAuthCaptionHistoricalSource(postPortalLf, PORTAL_FILE));
  assert.equal(m.out, basePortalLf); assert.deepEqual(m.counts, zero);
  assert.equal(publicAuthCaptionHistoricalSource(postI18nLf.replace(/\n/g, "\r\n"), I18N_FILE), baseI18nLf.replace(/\n/g, "\r\n"));
  assert.equal(publicAuthCaptionHistoricalSource(postPortalLf.replace(/\n/g, "\r\n"), PORTAL_FILE), basePortalLf.replace(/\n/g, "\r\n"));
  m = measureNoIo(() => publicAuthCaptionHistoricalSource(baseI18nLf, I18N_FILE));
  assert.equal(m.out, baseI18nLf); assert.deepEqual(m.counts, zero);
  assert.equal(publicAuthCaptionHistoricalSource(basePortalLf, PORTAL_FILE), basePortalLf);
  assert.equal(publicAuthCaptionHistoricalSource(publicAuthCaptionHistoricalSource(postI18nLf, I18N_FILE), I18N_FILE), baseI18nLf);
  assert.equal(publicAuthCaptionHistoricalSource(publicAuthCaptionHistoricalSource(postPortalLf, PORTAL_FILE), PORTAL_FILE), basePortalLf);
  const fPrefix = "/* foreign crlf */\r\n/* foreign lf */\n";
  const fSuffix = "\n/* foreign tail crlf */\r\n";
  const outsideOld = '"landing.hero.title": "Biến ý tưởng thành quy trình nội dung rõ ràng.",';
  const outsideNew = '"landing.hero.title": "FOREIGN-STAGE",';
  const wrappedI18n = fPrefix + postI18nLf.replace(outsideOld, outsideNew) + fSuffix;
  assert.equal(publicAuthCaptionHistoricalSource(wrappedI18n, I18N_FILE), fPrefix + baseI18nLf.replace(outsideOld, outsideNew) + fSuffix);
  assert.equal(publicAuthCaptionHistoricalSource(fPrefix + postI18nLf.replace(/\n/g, "\r\n") + fSuffix, I18N_FILE), fPrefix + baseI18nLf.replace(/\n/g, "\r\n") + fSuffix);
  assert.equal(publicAuthCaptionHistoricalSource(fPrefix + postPortalLf.replace(/\n/g, "\r\n") + fSuffix, PORTAL_FILE), fPrefix + basePortalLf.replace(/\n/g, "\r\n") + fSuffix);
  assert.equal(publicAuthCaptionHistoricalSource(EDITS.slice(0, 3).map((e) => e.new).join("\n"), I18N_FILE), EDITS.slice(0, 3).map((e) => e.old).join("\n"));
  for (const foreign of [PORTAL_AUTH_FILE, "static/portal/integration.js", "static/portal/portal-theme.css"]) {
    assert.equal(publicAuthCaptionHistoricalSource(postI18nLf, foreign), postI18nLf);
    assert.equal(publicAuthCaptionHistoricalSource(postPortalLf, foreign), postPortalLf);
  }
  assert.equal(publicAuthCaptionHistoricalSource("", I18N_FILE), "");
  assert.equal(publicAuthCaptionHistoricalSource("", PORTAL_FILE), "");
  for (const prose of ['  "other.key": "Không gian làm việc",\n', '  "access.context.kicker": "Không gian làm việc",\n', '  "other.en": "Workspace",\n', '  "other.zh": "工作空间",\n']) {
    m = measureNoIo(() => publicAuthCaptionHistoricalSource(prose, I18N_FILE));
    assert.equal(m.out, prose); assert.deepEqual(m.counts, zero);
  }
  assert.equal(publicAuthCaptionHistoricalSource('safeText(accessText("other.subtitle", "Không gian làm việc"))', PORTAL_FILE), 'safeText(accessText("other.subtitle", "Không gian làm việc"))');
  for (const bad of [null, undefined, 42, true, Buffer.from("x"), ["x"], {}, new String("x")]) {
    assert.throws(() => publicAuthCaptionHistoricalSource(bad, I18N_FILE), { name: "TypeError", message: /^FAIL:/ });
    assert.throws(() => publicAuthCaptionHistoricalSource("x", bad), { name: "TypeError", message: /^FAIL:/ });
  }
});
test("finite caption adapter rejects partial, altered, duplicate, reordered, malformed EOL, and seam bypass", () => {
  const baseI18nLf = gitShowLf(I18N_FILE);
  const basePortalLf = gitShowLf(PORTAL_FILE);
  const [e0, e1, e2, p0] = EDITS;
  const postI18nLf = applyExpectedEdits(baseI18nLf, [e0, e1, e2]);
  const postPortalLf = applyExpectedEdits(basePortalLf, [p0]);
  const failRe = { message: /^FAIL:/ };
  for (const subset of [[e0], [e1], [e2], [e0, e1], [e0, e2], [e1, e2]]) {
    const partial = applyExpectedEdits(baseI18nLf, subset);
    assert.notEqual(partial, postI18nLf);
    assert.throws(() => publicAuthCaptionHistoricalSource(partial, I18N_FILE), failRe);
  }
  const i18nNegatives = [
    postI18nLf.replace(`${e0.new}\n`, ""),
    postI18nLf.replace(e0.new, '"access.brand.subtitle": "Không gian khác",'),
    postI18nLf.replace(e1.new, '"access.brand.subtitle": "AI Workspace",'),
    postI18nLf.replace(e2.new, '"access.brand.subtitle": "我的工作空间",'),
    postI18nLf.replace(e0.new, '"access.brand.subtitle": "Không gian làm việc"'),
    postI18nLf.replace(e1.new, '"access.brand.subtitle":  "Workspace",'),
    postI18nLf.replace(e2.new, `${e2.new} // edited`),
    postI18nLf.replace(e0.new, `// ${e0.new}`),
    `${e0.new}\n`,
    '"access.brand.subtitle": "Không gian mới",\n',
    postI18nLf.replace(e0.new, `${e0.new}\n${e0.new}`),
    `${postI18nLf}\n// ${e0.new}\n`,
    `${baseI18nLf}\n// ${e0.new}\n`,
    `${baseI18nLf}\n// ${e0.old}\n`,
    swapOnce(postI18nLf, e0.new, e1.new),
    swapOnce(postI18nLf, e1.new, e2.new),
    swapOnce(baseI18nLf, e0.old, e1.old),
    postI18nLf.replace(`${e0.new}\n`, `${e0.new}\r\n`),
    postI18nLf.replace(`${e0.new}\n`, `${e0.new}\r`),
    postI18nLf.replace(e0.new, `\r${e0.new}`),
    postI18nLf.replace(`      ${e0.new}`, `\r      ${e0.new}`),
    postI18nLf.replace(`${e0.new}\n`, `${e0.new}\r\r\n`),
  ];
  for (const vec of i18nNegatives) {
    assert.notEqual(vec, postI18nLf);
    assert.throws(() => publicAuthCaptionHistoricalSource(vec, I18N_FILE), failRe);
  }
  const portalNegatives = [
    postPortalLf.replace(p0.new, 'safeText(accessText("brand.subtitle", "Không gian khác"))'),
    postPortalLf.replace(p0.new, 'safeText(accessText("brand.subtitle",  "Không gian làm việc"))'),
    postPortalLf.replace(p0.new, 'otherFn(accessText("brand.subtitle", "Không gian làm việc"))'),
    postPortalLf.replace(p0.new, 'accessText("brand.subtitle", "Không gian làm việc")'),
    postPortalLf.replace(p0.new, `${p0.new}${p0.new}`),
    basePortalLf.replace(p0.old, `${p0.old}${p0.old}`),
    `${postPortalLf}\n${p0.old}\n`,
    postPortalLf.replace(p0.new, `\r${p0.new}`),
    postPortalLf.replace(p0.new, `${p0.new}\r`),
    postPortalLf.replace(p0.new + "}</small>", p0.new + "}</small>\r\r\n"),
  ];
  for (const vec of portalNegatives) {
    assert.notEqual(vec, postPortalLf);
    assert.throws(() => publicAuthCaptionHistoricalSource(vec, PORTAL_FILE), failRe);
  }
  assert.throws(() => recoveryNaturalHistoricalSource(`${e0.new}\n`, I18N_FILE), failRe);
  assert.throws(() => recoveryNaturalHistoricalSource('safeText(accessText("brand.subtitle", "Không gian khác"))', PORTAL_FILE), failRe);
});
