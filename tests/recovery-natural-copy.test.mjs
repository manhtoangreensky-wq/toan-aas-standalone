import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  RECOVERY_NATURAL_BASE_SHA,
  RECOVERY_NATURAL_FAILURE_PREFIX,
  RECOVERY_NATURAL_FILES,
  RECOVERY_NATURAL_FIXTURE_LF_SHA256,
  recoveryNaturalHistoricalSource,
  validateRecoveryNaturalFixture,
} from "./helpers/recovery-natural-historical.mjs";
import { adminCustomerCreateDialogHistoricalSource } from "./helpers/admin-customer-create-dialog-historical.mjs";
import { publicAuthCaptionHistoricalSource } from "./helpers/public-auth-caption-historical.mjs";
import { voiceStudioDefaultLabelHistoricalSource } from "./helpers/voice-studio-default-label-historical.mjs";
import { applyStep6ClosureHistorical } from "./helpers/step6-closure-historical.mjs";
import { renderPlainLanguage } from "./helpers/account-plain-language-render.mjs";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const I18N_FILE = "static/portal/portal-i18n.js";
const PORTAL_FILE = "static/portal/portal.js";
const fixtureUrl = new URL("./fixtures/recovery-natural-copy-source.json", import.meta.url);
const rawFixtureBytes = fs.readFileSync(fixtureUrl);
const rawFixtureLf = rawFixtureBytes.toString("utf8").replace(/\r\n/g, "\n");
const fixture = JSON.parse(rawFixtureLf);
const gitShow = (rel) => execFileSync("git", ["show", `${RECOVERY_NATURAL_BASE_SHA}:${rel}`], { cwd: root, encoding: "utf8", maxBuffer: 12e6 }).replace(/\r\n/g, "\n");
const gitBaseI18nLf = gitShow(I18N_FILE);
const gitBasePortalLf = gitShow(PORTAL_FILE);
const physicalI18nRaw = publicAuthCaptionHistoricalSource(fs.readFileSync(path.join(root, I18N_FILE), "utf8"), I18N_FILE);
const physicalI18nLf = physicalI18nRaw.replace(/\r\n/g, "\n");
const physicalPortalRaw = publicAuthCaptionHistoricalSource(voiceStudioDefaultLabelHistoricalSource(adminCustomerCreateDialogHistoricalSource(fs.readFileSync(path.join(root, PORTAL_FILE), "utf8"), PORTAL_FILE), PORTAL_FILE), PORTAL_FILE);
const physicalPortalLf = physicalPortalRaw.replace(/\r\n/g, "\n");
const sha256Hex = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const stripTags = (text) => text.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
const TARGET_COPY = {
  vi: { description: "Nhập địa chỉ thư điện tử đã dùng để tạo tài khoản.", label: "Địa chỉ thư điện tử", help: "Sau khi gửi yêu cầu, hãy kiểm tra hộp thư đến và mục thư rác.", tgTitle: "Mở Telegram @toanaasbot để đăng nhập", tgLabel: "Đăng nhập bằng Telegram" },
  en: { description: "Enter the email address you used to create your account.", label: "Email address", help: "After sending your request, check your inbox and spam folder.", tgTitle: "Open Telegram @toanaasbot to sign in", tgLabel: "Sign in with Telegram" },
  zh: { description: "请输入创建账户时使用的邮箱地址。", label: "邮箱地址", help: "提交请求后，请查看收件箱和垃圾邮件文件夹。", tgTitle: "打开 Telegram @toanaasbot 登录", tgLabel: "使用 Telegram 登录" },
};
const FORBIDDEN_OLD = {
  vi: ["Nhập email để nhận hướng dẫn an toàn.", "Email tài khoản", "Hệ thống sẽ gửi hướng dẫn khôi phục mật khẩu về email của bạn.", "Phản hồi luôn giống nhau để không tiết lộ tài khoản có tồn tại hay không.", "Tạo mã bảo mật và mở Bot Telegram @toanaasbot", "Đăng nhập với Telegram Bot"],
  en: ["Enter your email to receive safe instructions.", "Account email", "The response is always the same and does not reveal whether an account exists."],
  zh: ["输入邮箱以接收安全说明。", "账户邮箱", "响应始终相同，不会透露该账户是否存在。"],
};
const MASKED_KEYS = ["access.primary.recoveryDescription", "access.field.recoveryEmail", "access.help.recoveryEmail", "access.recoveryTelegramTitle", "access.recoveryTelegramLabel"];
const PUBLIC_ROUTES = [["/login", "auth-login"], ["/register", "auth-register"], ["/admin/login", "auth-login"]];
const RECOVERY_PERMS = [
  { raw: { session: { authenticated: false }, capabilities: { "auth-password-recovery-start": false, "/password-recovery": false }, telegramConnection: { ready: false } }, expectSubmitDisabled: true, expectTgBlocked: true },
  { raw: { session: { authenticated: false }, capabilities: { "auth-password-recovery-start": false, "/password-recovery": false }, telegramConnection: {} }, expectSubmitDisabled: true, expectTgBlocked: false },
  { raw: { session: { authenticated: false }, capabilities: { "auth-password-recovery-start": true, "/password-recovery": false }, telegramConnection: { ready: false } }, expectSubmitDisabled: false, expectTgBlocked: true },
  { raw: { session: { authenticated: false }, capabilities: { "auth-password-recovery-start": false, "/password-recovery": true }, telegramConnection: { ready: true } }, expectSubmitDisabled: false, expectTgBlocked: false },
];
function loadMessagesFromSource(source) {
  const document = { title: "", documentElement: { lang: "", setAttribute() {} } };
  const window = { document, navigator: { language: "vi" }, dispatchEvent() {}, CustomEvent: function CustomEvent() {} };
  vm.runInContext(source, vm.createContext({ window, document, Intl, Date, Number, String, Object, Array, Set, Map, Math, RegExp }), { filename: "portal-i18n.js" });
  return JSON.parse(JSON.stringify(window.TOANAASI18n.messages));
}
function buildPostimageLf(baseLf, records) {
  let out = baseLf;
  for (const rec of records) {
    const parts = out.split(rec.before);
    assert.equal(parts.length, 2, `expected unique anchor in ${rec.file}`);
    out = parts.join(rec.after);
  }
  return out;
}
function makeMaskedI18n(source) {
  return `${source}\n;(function(){const k=new Set(${JSON.stringify(MASKED_KEYS)}),o=window.TOANAASI18n,w={};` +
    `for(const p of Object.keys(o)){if(typeof o[p]==="function"){w[p]=(...a)=>(typeof a[0]==="string"&&k.has(a[0]))?"":o[p].apply(o,a);}` +
    `else if(p==="messages"){const m={};for(const[l,d]of Object.entries(o.messages)){const c={...d};for(const r of k)if(r in c)c[r]="";m[l]=Object.freeze(c);}w.messages=Object.freeze(m);}` +
    `else{w[p]=o[p];}}Object.defineProperty(window,"TOANAASI18n",{value:Object.freeze(w),configurable:true,enumerable:true});})();\n`;
}
function extractRecoveryForm(html) {
  const forms = [...html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/g)];
  return forms.find((m) => m[1].includes('data-portal-action="auth-password-recovery-start"') && m[2].includes('name="email"'));
}
function assertRecoveryHtml(actualHtml, baseHtml, locale, expected, expectSubmitDisabled, expectTgBlocked) {
  const sub = actualHtml.match(/<div class="portal-card-header portal-auth-card-header">[\s\S]*?<p class="portal-card-subtitle">([\s\S]*?)<\/p>/);
  assert.ok(sub && sub[1] === expected.description, `${locale} description mismatch`);
  const tg = actualHtml.match(/<button\b([^>]*data-portal-action="start-telegram-login"[^>]*)>([\s\S]*?)<\/button>/);
  const baseTg = baseHtml.match(/<button\b([^>]*data-portal-action="start-telegram-login"[^>]*)>([\s\S]*?)<\/button>/);
  assert.ok(tg && baseTg, `${locale} Telegram button missing`);
  assert.match(tg[1], /\bdata-portal-route="\/login"/);
  const tgTitle = tg[1].match(/\btitle="([^"]*)"/), tgSpan = tg[2].match(/<span>([\s\S]*?)<\/span>/);
  assert.ok(tgTitle && tgTitle[1] === expected.tgTitle && tgSpan && tgSpan[1] === expected.tgLabel, `${locale} Telegram copy mismatch`);
  assert.equal(/\bdisabled\b/.test(baseTg[1]), expectTgBlocked, `${locale} BASE Telegram disabled state`);
  assert.equal(/\baria-disabled="true"/.test(baseTg[1]), expectTgBlocked, `${locale} BASE Telegram aria-disabled state`);
  assert.equal(/\bdisabled\b/.test(tg[1]), expectTgBlocked, `${locale} actual Telegram disabled state`);
  assert.equal(/\baria-disabled="true"/.test(tg[1]), expectTgBlocked, `${locale} actual Telegram aria-disabled state`);
  const form = extractRecoveryForm(actualHtml), baseForm = extractRecoveryForm(baseHtml);
  assert.ok(form && baseForm, `${locale} recovery form missing`);
  assert.equal(form[1], baseForm[1], `${locale} recovery form attrs must match BASE`);
  assert.match(form[1], /\bdata-portal-no-transient\b/);
  assert.ok(form[1].includes('data-portal-action="auth-password-recovery-start"'));
  const inp = form[2].match(/<input\b([^>]*\bname="email"[^>]*)>/), baseInp = baseForm[2].match(/<input\b([^>]*\bname="email"[^>]*)>/);
  assert.ok(inp && baseInp, `${locale} email input missing`);
  for (const re of [/\btype="email"/, /\bplaceholder="you@example\.com"/, /\bautocomplete="email"/, /\brequired\b/, /\bmaxlength="254"/i]) assert.match(inp[1], re);
  assert.equal(/\bdisabled\b/.test(inp[1]), /\bdisabled\b/.test(baseInp[1]), `${locale} input disabled parity`);
  const labels = [...form[2].matchAll(/<label\b([^>]*)>([\s\S]*?)<\/label>/g)];
  const idMatch = inp[1].match(/\bid="([^"]*)"/);
  const explicit = idMatch ? labels.find((m) => new RegExp(`\\bfor="${escapeRegex(idMatch[1])}"`).test(m[1])) : null;
  const containing = labels.filter((m) => m[2].includes(inp[0]));
  assert.ok(explicit || containing.length === 1, `${locale} label must explicitly or implicitly own email input`);
  const labelCaption = stripTags(explicit ? explicit[2] : containing[0][2].slice(0, containing[0][2].indexOf(inp[0])));
  const afterInpInLbl = !explicit ? containing[0][2].slice(containing[0][2].indexOf(inp[0]) + inp[0].length) : "";
  const helpSource = stripTags(afterInpInLbl) ? afterInpInLbl : form[2].slice(form[2].indexOf(inp[0]) + inp[0].length, form[2].search(/<button\b/));
  const helpCaption = stripTags(helpSource);
  assert.ok(labelCaption.includes(expected.label), `${locale} email label caption mismatch`);
  assert.ok(helpCaption.includes(expected.help), `${locale} email help caption mismatch`);
  const submit = form[2].match(/<button\b([^>]*(?:\btype="submit"|data-portal-action="auth-password-recovery-start")[^>]*)>/);
  const baseSubmit = baseForm[2].match(/<button\b([^>]*(?:\btype="submit"|data-portal-action="auth-password-recovery-start")[^>]*)>/);
  assert.ok(submit && baseSubmit, `${locale} submit button missing`);
  assert.equal(submit[1].match(/\bdata-portal-route="[^"]*"/)?.[0] ?? "", baseSubmit[1].match(/\bdata-portal-route="[^"]*"/)?.[0] ?? "");
  assert.equal(/\bdisabled\b/.test(baseSubmit[1]), expectSubmitDisabled, `${locale} BASE submit disabled state`);
  assert.equal(/\bdisabled\b/.test(submit[1]), expectSubmitDisabled, `${locale} actual submit disabled state`);

  for (const frag of [sub[1], labelCaption, helpCaption, tgTitle[1], tgSpan[1]]) {
    for (const oldText of FORBIDDEN_OLD[locale]) assert.equal(frag.includes(oldText), false, `${locale} target fragment must not retain ${oldText}`);
    if (locale === "vi") assert.doesNotMatch(frag, /\b(?:Email|Bot)\b/);
  }
  if (locale === "vi") assert.ok(tgTitle[1].includes("Telegram") && tgTitle[1].includes("@toanaasbot") && tgSpan[1].includes("Telegram"));
}

test("actual VI/EN/ZH recovery HTML renders exact 5 fragments, form invariants, and capability/Telegram permutations", () => {
  const actualBundles = { i18n: physicalI18nRaw, portal: physicalPortalRaw }, baseBundles = { i18n: gitBaseI18nLf, portal: gitBasePortalLf };
  for (const locale of ["vi", "en", "zh"]) {
    for (const { raw, expectSubmitDisabled, expectTgBlocked } of RECOVERY_PERMS) {
      const actual = renderPlainLanguage(locale, "/password-recovery", raw, "", actualBundles);
      const base = renderPlainLanguage(locale, "/password-recovery", raw, "", baseBundles);
      assert.equal(JSON.stringify(actual.context.capabilities), JSON.stringify(base.context.capabilities));
      assert.equal(JSON.stringify(actual.context.telegramConnection), JSON.stringify(base.context.telegramConnection));
      assert.equal(JSON.stringify(actual.context.session), JSON.stringify(base.context.session));
      assertRecoveryHtml(actual.html, base.html, locale, TARGET_COPY[locale], expectSubmitDisabled, expectTgBlocked);
    }
  }
});

test("non-recovery /login, /register, and /admin/login equal BASE across capability/Telegram permutations", () => {
  const actualBundles = { i18n: physicalI18nRaw, portal: physicalPortalRaw }, baseBundles = { i18n: gitBaseI18nLf, portal: gitBasePortalLf };
  for (const [route, action] of PUBLIC_ROUTES) {
    const perms = [
      { session: { authenticated: false }, capabilities: { [action]: false, [route]: false }, telegramConnection: { ready: false } },
      { session: { authenticated: false }, capabilities: { [action]: false, [route]: false }, telegramConnection: {} },
      { session: { authenticated: false }, capabilities: { [action]: true, [route]: false }, telegramConnection: { ready: false } },
      { session: { authenticated: false }, capabilities: { [action]: false, [route]: true }, telegramConnection: { ready: true } },
    ];
    for (const locale of ["vi", "en", "zh"]) {
      for (const raw of perms) {
        const actual = renderPlainLanguage(locale, route, raw, "", actualBundles);
        const base = renderPlainLanguage(locale, route, raw, "", baseBundles);
        assert.equal(JSON.stringify(actual.context.capabilities), JSON.stringify(base.context.capabilities));
        assert.ok(actual.html.includes("<") && actual.html === base.html, `${locale} ${route} output must equal BASE`);
      }
    }
  }
});

test("VM-only masked-i18n fallback probe renders VI target copy with identical action/disabled", () => {
  const maskedActual = { i18n: makeMaskedI18n(physicalI18nRaw), portal: physicalPortalRaw };
  const maskedBase = { i18n: makeMaskedI18n(gitBaseI18nLf), portal: gitBasePortalLf };
  for (const { raw, expectSubmitDisabled, expectTgBlocked } of RECOVERY_PERMS) {
    const actual = renderPlainLanguage("vi", "/password-recovery", raw, "", maskedActual);
    const base = renderPlainLanguage("vi", "/password-recovery", raw, "", maskedBase);
    assertRecoveryHtml(actual.html, base.html, "vi", TARGET_COPY.vi, expectSubmitDisabled, expectTgBlocked);
  }
});

test("actual physical RAW hashes, 13-record delta from Git BASE, and complete i18n catalogue match pins", () => {
  assert.equal(sha256Hex(rawFixtureLf), RECOVERY_NATURAL_FIXTURE_LF_SHA256);
  assert.equal(sha256Hex(gitBaseI18nLf), RECOVERY_NATURAL_FILES[0].before_lf_sha256);
  assert.equal(sha256Hex(gitBasePortalLf), RECOVERY_NATURAL_FILES[1].before_lf_sha256);
  assert.equal(sha256Hex(physicalI18nLf), RECOVERY_NATURAL_FILES[0].after_lf_sha256);
  assert.equal(sha256Hex(physicalPortalLf), RECOVERY_NATURAL_FILES[1].after_lf_sha256);
  assert.equal(physicalI18nLf, buildPostimageLf(gitBaseI18nLf, fixture.records.slice(0, 9)));
  assert.equal(physicalPortalLf, buildPostimageLf(gitBasePortalLf, fixture.records.slice(9)));
  assert.equal(recoveryNaturalHistoricalSource(physicalI18nLf, I18N_FILE), gitBaseI18nLf);
  assert.equal(recoveryNaturalHistoricalSource(physicalPortalLf, PORTAL_FILE), gitBasePortalLf);

  const currMsg = loadMessagesFromSource(physicalI18nLf), baseMsg = loadMessagesFromSource(gitBaseI18nLf);
  assert.deepEqual(Object.keys(currMsg), ["vi", "en", "zh"]);
  for (const loc of ["vi", "en", "zh"]) {
    const baseKeys = Object.keys(baseMsg[loc]), currKeys = Object.keys(currMsg[loc]);
    assert.deepEqual(currKeys.filter((k) => k !== "access.recoveryTelegramTitle" && k !== "access.recoveryTelegramLabel"), baseKeys);
    const helpIdx = currKeys.indexOf("access.help.recoveryEmail");
    assert.deepEqual(currKeys.slice(helpIdx + 1, helpIdx + 4), ["access.recoveryTelegramTitle", "access.recoveryTelegramLabel", "access.notice.registrationHandoffTitle"]);
    for (const k of baseKeys) {
      if (!["access.primary.recoveryDescription", "access.field.recoveryEmail", "access.help.recoveryEmail"].includes(k)) {
        assert.equal(currMsg[loc][k], baseMsg[loc][k], `${loc}.${k} must stay unchanged`);
      }
    }
    const t = TARGET_COPY[loc];
    assert.deepEqual([currMsg[loc]["access.primary.recoveryDescription"], currMsg[loc]["access.field.recoveryEmail"], currMsg[loc]["access.help.recoveryEmail"], currMsg[loc]["access.recoveryTelegramTitle"], currMsg[loc]["access.recoveryTelegramLabel"]], [t.description, t.label, t.help, t.tgTitle, t.tgLabel]);
  }
});

test("finite history positive LF/CRLF, idempotence, foreign mixed EOL, generic prose, and strict types", () => {
  const postI18n = buildPostimageLf(gitBaseI18nLf, fixture.records.slice(0, 9)), postPortal = buildPostimageLf(gitBasePortalLf, fixture.records.slice(9));
  assert.equal(recoveryNaturalHistoricalSource(postI18n, I18N_FILE), gitBaseI18nLf);
  assert.equal(recoveryNaturalHistoricalSource(postPortal, PORTAL_FILE), gitBasePortalLf);
  assert.equal(recoveryNaturalHistoricalSource(postI18n.replace(/\n/g, "\r\n"), I18N_FILE), gitBaseI18nLf.replace(/\n/g, "\r\n"));
  assert.equal(recoveryNaturalHistoricalSource(postPortal.replace(/\n/g, "\r\n"), PORTAL_FILE), gitBasePortalLf.replace(/\n/g, "\r\n"));
  assert.equal(recoveryNaturalHistoricalSource(gitBaseI18nLf, I18N_FILE), gitBaseI18nLf);
  assert.equal(recoveryNaturalHistoricalSource(gitBasePortalLf, PORTAL_FILE), gitBasePortalLf);
  assert.equal(recoveryNaturalHistoricalSource(recoveryNaturalHistoricalSource(postI18n, I18N_FILE), I18N_FILE), gitBaseI18nLf);

  const fPrefix = "/* crlf */\r\n/* lf */\n", fSuffix = "\n/* tail */\r\n";
  const foreignI18n = fPrefix + postI18n.replace('"landing.hero.title": "Biến ý tưởng thành quy trình nội dung rõ ràng.",', '"landing.hero.title": "PRIOR-STAGE",') + fSuffix;
  const expectedForeignI18n = fPrefix + gitBaseI18nLf.replace('"landing.hero.title": "Biến ý tưởng thành quy trình nội dung rõ ràng.",', '"landing.hero.title": "PRIOR-STAGE",') + fSuffix;
  assert.equal(recoveryNaturalHistoricalSource(foreignI18n, I18N_FILE), expectedForeignI18n);
  assert.equal(recoveryNaturalHistoricalSource(fPrefix + postPortal.replace(/\n/g, "\r\n") + fSuffix, PORTAL_FILE), fPrefix + gitBasePortalLf.replace(/\n/g, "\r\n") + fSuffix);
  for (const foreign of ["static/portal/integration.js", "static/portal/portal-theme.css", "static/portal/portal-auth.js"]) assert.equal(recoveryNaturalHistoricalSource(postI18n, foreign), postI18n);
  assert.equal(recoveryNaturalHistoricalSource("", I18N_FILE), "");
  assert.equal(recoveryNaturalHistoricalSource('  "other.field": "Địa chỉ thư điện tử",\n', I18N_FILE), '  "other.field": "Địa chỉ thư điện tử",\n');
  assert.equal(recoveryNaturalHistoricalSource('  label: "Địa chỉ thư điện tử", labelKey: "other.email",\n', PORTAL_FILE), '  label: "Địa chỉ thư điện tử", labelKey: "other.email",\n');
  for (const bad of [null, undefined, 42, true, Buffer.from("x"), ["x"], {}, new String("x")]) {
    assert.throws(() => recoveryNaturalHistoricalSource(bad, I18N_FILE), TypeError);
    assert.throws(() => recoveryNaturalHistoricalSource("x", bad), TypeError);
    assert.throws(() => applyStep6ClosureHistorical(bad, PORTAL_FILE), TypeError);
  }
});

test("finite history rejects per-record partial/altered/duplicate/reordered, invalid EOL, and fixture tamper", () => {
  const postI18n = buildPostimageLf(gitBaseI18nLf, fixture.records.slice(0, 9)), postPortal = buildPostimageLf(gitBasePortalLf, fixture.records.slice(9));
  const failRe = { message: new RegExp(`^${RECOVERY_NATURAL_FAILURE_PREFIX}`) };
  const mutateRec = (s) => (s.includes("\n ") ? s.replace("\n ", "\n  ") : s.replace('name: "email"', 'name:  "email"'));
  const swapRecs = (src, a, b) => src.replace(a, "__REC_SWAP__").replace(b, a).replace("__REC_SWAP__", b);
  const checkPerRecord = (baseLf, postLf, recs, file) => {
    for (let i = 0; i < recs.length; i += 1) {
      const r = recs[i], next = recs[(i + 1) % recs.length];
      for (const v of [
        buildPostimageLf(baseLf, [r]),
        buildPostimageLf(baseLf, recs.filter((_, j) => j !== i)),
        postLf.replace(r.after, mutateRec(r.after)),
        postLf.replace(r.after, `${r.after}\n${r.after}`),
        swapRecs(postLf, r.after, next.after),
      ]) {
        assert.notEqual(v, postLf, `negative mutation for ${file}#${i} must differ`);
        assert.throws(() => recoveryNaturalHistoricalSource(v, file), failRe);
      }
    }
  };
  checkPerRecord(gitBaseI18nLf, postI18n, fixture.records.slice(0, 9), I18N_FILE);
  checkPerRecord(gitBasePortalLf, postPortal, fixture.records.slice(9), PORTAL_FILE);

  const [i0, p0, p1] = [fixture.records[0], fixture.records[9], fixture.records[10]];
  for (const [file, post, extra] of [
    [I18N_FILE, postI18n, [postI18n.replace("Mở Telegram @toanaasbot để đăng nhập", "Mở Telegram khác"), `${postI18n}\n// "access.recoveryTelegramTitle": "dup"\n`, `${gitBaseI18nLf}\n// "access.recoveryTelegramTitle": "dup"\n`, postI18n.replace(i0.after, i0.after.replace("\n", "\r\n")), postI18n.replace(i0.after, i0.after.replace("\n", "\r")), postI18n.replace(`${i0.after}\n`, `${i0.after}\r`)]],
    [PORTAL_FILE, postPortal, [gitBasePortalLf.replace(p0.before, p0.before.replace("Email tài khoản", "Địa chỉ thư điện tử")), gitBasePortalLf.replace(p0.before, p0.before.replace("Hệ thống sẽ gửi hướng dẫn khôi phục mật khẩu về email của bạn.", "Sau khi gửi yêu cầu, hãy kiểm tra hộp thư đến và mục thư rác.")), postPortal.replace(p1.after, p1.after.replace("\n", "\r\n")), postPortal.replace(p1.after, p1.after.replace("\n", "\r")), postPortal.replace(p0.after, `\r${p0.after}`), postPortal.replace(p0.after, `${p0.after}\r\r`)]],
  ]) {
    for (const v of extra) { assert.notEqual(v, post); assert.throws(() => recoveryNaturalHistoricalSource(v, file), failRe); }
  }

  const origRead = fs.readFileSync;
  try {
    for (const fake of [() => { throw new Error("ENOENT"); }, () => Buffer.from("{}"), () => Buffer.from(rawFixtureLf.replace('"before"', '"before"\r'), "utf8"), () => Buffer.from(rawFixtureLf.replace("Email address", "Email address!"), "utf8")]) {
      fs.readFileSync = (f, ...r) => (String(f) === fixtureUrl.href ? fake() : origRead.call(fs, f, ...r));
      assert.throws(() => recoveryNaturalHistoricalSource(postI18n, I18N_FILE), failRe);
    }
  } finally { fs.readFileSync = origRead; }
  assert.throws(() => validateRecoveryNaturalFixture({ ...fixture, schema: "bad.v1" }), failRe);
  assert.throws(() => validateRecoveryNaturalFixture({ ...fixture, records: fixture.records.slice(0, 12) }), failRe);
  assert.throws(() => validateRecoveryNaturalFixture({ ...fixture, records: fixture.records.map((r, i) => (i === 0 ? { ...r, before: r.after } : r)) }), failRe);
  assert.throws(() => validateRecoveryNaturalFixture({ ...fixture, records: fixture.records.map((r, i) => (i === 1 ? { ...fixture.records[0] } : r)) }), failRe);
});

test("pressure control proves bounded 2-source memo, zero legacy I/O, warm fixture read, and tamper reject", async () => {
  const { recoveryNaturalHistoricalSource: apply } = await import("./helpers/recovery-natural-historical.mjs?pressure=1");
  const postI18n = buildPostimageLf(gitBaseI18nLf, fixture.records.slice(0, 9)), postPortal = buildPostimageLf(gitBasePortalLf, fixture.records.slice(9)), postI18nCrlf = postI18n.replace(/\n/g, "\r\n");
  const measure = (fn) => {
    const origRead = fs.readFileSync, origHash = crypto.createHash, origExec = RegExp.prototype.exec;
    const c = { reads: 0, hashes: 0, execs: 0 };
    fs.readFileSync = (f, ...r) => { if (String(f) === fixtureUrl.href) c.reads += 1; return origRead.call(fs, f, ...r); };
    crypto.createHash = (...a) => { c.hashes += 1; return origHash.apply(crypto, a); };
    RegExp.prototype.exec = function (...a) { c.execs += 1; return origExec.apply(this, a); };
    try { return { out: fn(), c }; } finally { fs.readFileSync = origRead; crypto.createHash = origHash; RegExp.prototype.exec = origExec; }
  };
  assert.deepEqual(measure(() => apply(gitBaseI18nLf, I18N_FILE)).c, { reads: 0, hashes: 0, execs: 0 });
  assert.equal(measure(() => applyStep6ClosureHistorical(gitBaseI18nLf, I18N_FILE)).c.reads, 0);
  let m = measure(() => apply(postI18n, I18N_FILE));
  assert.equal(m.out, gitBaseI18nLf); assert.equal(m.c.reads, 1); assert.equal(m.c.hashes, 1); assert.ok(m.c.execs > 0);
  m = measure(() => apply(postPortal, PORTAL_FILE));
  assert.equal(m.out, gitBasePortalLf); assert.equal(m.c.reads, 1); assert.equal(m.c.hashes, 0); assert.ok(m.c.execs > 0);
  for (let i = 0; i < 4; i += 1) {
    assert.deepEqual(measure(() => apply(postI18n, I18N_FILE)).c, { reads: 1, hashes: 0, execs: 0 });
    assert.deepEqual(measure(() => apply(postPortal, PORTAL_FILE)).c, { reads: 1, hashes: 0, execs: 0 });
  }
  m = measure(() => apply(postI18nCrlf, I18N_FILE));
  assert.equal(m.c.reads, 1); assert.equal(m.c.hashes, 0); assert.ok(m.c.execs > 0);
  assert.deepEqual(measure(() => apply(postPortal, PORTAL_FILE)).c, { reads: 1, hashes: 0, execs: 0 });
  assert.ok(measure(() => apply(postI18n, I18N_FILE)).c.execs > 0);
  assert.throws(() => apply(postI18n.replace(fixture.records[0].after, "mutated"), I18N_FILE), { message: /^FAIL:/ });
  assert.deepEqual(measure(() => apply(postI18n, I18N_FILE)).c, { reads: 1, hashes: 0, execs: 0 });
  const origRead = fs.readFileSync;
  try {
    fs.readFileSync = (f, ...r) => (String(f) === fixtureUrl.href ? Buffer.from("{bad") : origRead.call(fs, f, ...r));
    assert.throws(() => apply(postI18n, I18N_FILE), { message: /^FAIL:/ });
  } finally { fs.readFileSync = origRead; }
});
