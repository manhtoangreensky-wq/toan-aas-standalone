import test from "node:test";
import { strict as assert } from "node:assert";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { webcrypto } from "node:crypto";

const ROOT = process.cwd();
const BASE = "d136e7f1b900167ae0f482cfc6e1a64a05c85af1";
const LOCALES = ["vi", "en", "zh"];
const I18N_REL = "static/portal/portal-i18n.js";
const INTEGRATION_REL = "static/portal/integration.js";
const ANCHOR = '  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", startInitialHydration, { once: true });';
const EXPORT_INJECT = "window.__voiceValidation={voiceStudioSafetyError,voiceStudioLine,voiceStudioBody,voiceStudioTags,voiceStudioReference,voiceVaultPayload,voiceScriptPayload,voiceStudioFilterPayload};\n";
const UUID_1 = "11111111-1111-4111-8111-111111111111";
const UUID_2 = "22222222-2222-4222-8222-222222222222";

function readSource(rel, fromBase) {
  if (!fromBase) return fs.readFileSync(path.join(ROOT, rel), "utf8");
  return execFileSync("git", ["show", `${BASE}:${rel}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 });
}

function loadRuntime(fromBase, locale = "vi") {
  const noop = () => {};
  let networkCalls = 0;
  const document = {
    readyState: "loading", visibilityState: "visible", addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null,
    documentElement: { lang: locale, setAttribute: noop, getAttribute: () => null, classList: { add: noop, remove: noop } },
    body: { classList: { add: noop, remove: noop, toggle: noop }, setAttribute: noop },
  };
  const ctx = {
    document, navigator: { language: locale, userAgent: "Voice validation check" },
    location: { pathname: "/voice-studio", search: "", href: "https://unit.invalid/voice-studio", origin: "https://unit.invalid" },
    addEventListener: noop, dispatchEvent: noop, CustomEvent: function CustomEvent() {}, matchMedia: () => ({ matches: false, addEventListener: noop }),
    setTimeout: () => 0, clearTimeout: noop, crypto: webcrypto, localStorage: { getItem: () => null }, sessionStorage: { getItem: () => null },
    __TOAN_AAS_PORTAL__: { path: "/voice-studio", session: { authenticated: true, csrfToken: "synthetic-only" } },
    URL, URLSearchParams, Headers, FormData, Blob, AbortController, Intl, console,
    fetch: () => { networkCalls += 1; throw new Error("Network disabled in unit test"); },
  };
  ctx.window = ctx; ctx.self = ctx;
  vm.createContext(ctx);
  vm.runInContext(readSource(I18N_REL, fromBase), ctx, { filename: I18N_REL });
  const parts = readSource(INTEGRATION_REL, fromBase).split(ANCHOR);
  assert.equal(parts.length, 2, `Expected exact DOMContentLoaded anchor once (${fromBase ? "BASE" : "current"})`);
  vm.runInContext(parts[0] + EXPORT_INJECT + ANCHOR + parts[1], ctx, { filename: INTEGRATION_REL });
  const VmError = vm.runInContext("Error", ctx);
  assert.ok(ctx.TOANAASI18n && typeof ctx.TOANAASI18n.setLocale === "function", "Expected readonly TOANAASI18n.setLocale");
  const api = ctx.__voiceValidation;
  assert.ok(api && Object.keys(api).length === 8, "Expected 8 exposed voice validation functions");
  assert.equal(networkCalls, 0, "Expected zero network calls on bundle load");
  return { api, VmError, setLocale: (loc) => { ctx.TOANAASI18n.setLocale(loc, { emit: false }); }, getNetworkCalls: () => networkCalls };
}

function deepFreeze(value) {
  if (!value || typeof value !== "object") return value;
  Object.freeze(value);
  for (const child of Object.values(value)) deepFreeze(child);
  return value;
}

const toPlain = (value) => JSON.parse(JSON.stringify(value));
function captureError(fn, VmError) {
  try { fn(); } catch (err) { assert.equal(err?.constructor, VmError, "Expected Error instance"); return err; }
  assert.fail("Expected function to throw");
}
function classify(fn, VmError) {
  try { return { ok: true, value: toPlain(fn()) }; } catch (err) { assert.equal(err?.constructor, VmError, "Expected Error instance"); return { ok: false }; }
}

const VALID_VAULT = deepFreeze({
  title: "  Giọng   đọc <b>Studio</b> Warm\tMix  ", vault_kind: "  DELIVERY_STYLE ", language: "  vi-VN  ",
  style_notes: "  Warm pacing.\r\nClear tone\rSecond line.  ", use_context: "\r\n  Podcast intro & English guide \r\n",
  consent_status: "  NOT_REQUIRED ", consent_note: "", is_default: true,
  tags: ["  Ấm   áp ", "ấm áp", "Studio <b>EN</b>", "studio <b>en</b>", "   ", "Đọc\tTin"], project_id: ` ${UUID_1} `, content_brief_id: ` ${UUID_2} `,
});
const VALID_VAULT_NULL = deepFreeze({
  title: "  Minimal   Profile  ", style_notes: "", use_context: " ", consent_note: "", is_default: false,
  tags: " TagOne, tagone,  TagTwo , ", project_id: "   ", content_brief_id: "",
});
const VALID_SCRIPT = deepFreeze({
  title: "  Kịch   bản <i>English</i> Intro  ", script_kind: " NARRATION ", language: " en-US ", audience: "  Khán giả  trẻ & global learners  ",
  script_text: "  Xin chào.\r\nWelcome to <em>Voice Studio</em>.\rLine three.  ", delivery_notes: "  Steady breath\r\nSmile on chorus  ",
  pronunciation_notes: "  Antigravity -> an-ti-gra-vi-ti  ", tags: ["  Narrator ", "narrator", "Việt\nNam"],
});
const VALID_FILTER = deepFreeze({ q: "  Giọng  <b>ấm</b> English ", tag: "  Studio  Mix ", state: " ALL " });
const BASE_VAULT = deepFreeze({ title: "Ab", style_notes: "", use_context: "", consent_note: "", tags: [] });
const BASE_SCRIPT = deepFreeze({ title: "Ab", script_text: "x", audience: "", delivery_notes: "", pronunciation_notes: "", tags: [] });
const vCase = (patch) => (a) => a.voiceVaultPayload({ ...BASE_VAULT, ...patch });
const sCase = (patch) => (a) => a.voiceScriptPayload({ ...BASE_SCRIPT, ...patch });
const cRef = (consent_status, len, extra = {}) => vCase({ vault_kind: "consented_reference", consent_status, consent_note: "c".repeat(len), ...extra });
const rangeCases = (label, min, max, make) => [
  [`${label} ${min - 1}`, false, make(min - 1)], [`${label} ${min}`, true, make(min)],
  [`${label} ${max}`, true, make(max)], [`${label} ${max + 1}`, false, make(max + 1)],
];

const ACCEPTANCE_CASES = [
  ...rangeCases("vault title", 2, 180, (n) => vCase({ title: "a".repeat(n) })),
  ...rangeCases("script title", 2, 180, (n) => sCase({ title: "a".repeat(n) })),
  ...rangeCases("script text", 1, 24000, (n) => sCase({ script_text: "s".repeat(n) })),
  ...rangeCases("pace", 80, 240, (n) => sCase({ pace_wpm: n })),
  ["style empty", true, vCase({ style_notes: "" })], ["style 1600", true, vCase({ style_notes: "s".repeat(1600) })],
  ["style 1601", false, vCase({ style_notes: "s".repeat(1601) })], ["audience empty", true, sCase({ audience: "" })],
  ["audience 500", true, sCase({ audience: "a".repeat(500) })], ["audience 501", false, sCase({ audience: "a".repeat(501) })],
  ["tag 0 line", false, (a) => a.voiceStudioLine("", "Tag", 1, 48, false)], ["tag 1", true, (a) => a.voiceStudioTags(["a"])],
  ["tag 48", true, (a) => a.voiceStudioTags(["t".repeat(48)])], ["tag 49", false, (a) => a.voiceStudioTags(["t".repeat(49)])],
  ["tags 20+dup", true, (a) => a.voiceStudioTags([...Array.from({ length: 20 }, (_, i) => `k${i}`), "K0"])],
  ["tags 21", false, (a) => a.voiceStudioTags(Array.from({ length: 21 }, (_, i) => `k${i}`))],
  ["consent 11", false, cRef("self_attested", 11)], ["consent 12", true, cRef("self_attested", 12)],
  ["consent revoked ok", true, cRef("revoked", 12, { is_default: false })], ["consent revoked default", false, cRef("revoked", 12, { is_default: true })],
  ["consent non-ref", false, vCase({ vault_kind: "delivery_style", consent_status: "self_attested", consent_note: "c".repeat(12) })],
  ["pace default", true, sCase({})], ["pace fraction", false, sCase({ pace_wpm: 145.5 })],
  ["script whitespace", false, sCase({ script_text: "   \n " })], ["filter empty", true, (a) => a.voiceStudioFilterPayload({})],
  ["bad state", false, (a) => a.voiceStudioFilterPayload({ state: "bogus" })], ["bad vault_kind", false, vCase({ vault_kind: "bogus" })],
  ["bad consent_status", false, vCase({ consent_status: "bogus" })], ["bad script_kind", false, sCase({ script_kind: "bogus" })],
  ["bad project_id", false, vCase({ project_id: "invalid-id" })], ["bad brief_id", false, vCase({ content_brief_id: "invalid-id" })],
  ["valid project_id", true, vCase({ project_id: UUID_1 })], ["control char", false, vCase({ title: "ab\u0001c" })],
];

const COPY = {
  vi: {
    lineOld: "Tên hồ sơ cần từ 2 đến 180 ký tự.", refOld: "Dự án liên kết không hợp lệ.", lineUnknown: "Customer <b>qa studio</b> cần từ 2 đến 5 ký tự.",
    bodyMax: "Cách thể hiện tối đa 1.600 ký tự.", tagsLimit: "Mỗi hồ sơ hoặc lời thoại được thêm tối đa 20 từ khóa.",
    safetyCtrl: "Nội dung có ký tự không được hỗ trợ. Hãy xóa ký tự lạ rồi thử lại.",
  },
  en: {
    lineOld: "Profile name must be between 2 and 180 characters.", refOld: "Linked project is invalid.", lineUnknown: "Customer <b>qa studio</b> must be between 2 and 5 characters.",
    bodyMax: "Delivery style must be at most 1,600 characters.", tagsLimit: "Each profile or script can have up to 20 keywords.",
    safetyCtrl: "This text contains unsupported characters. Remove unusual characters and try again.",
  },
  zh: {
    lineOld: "档案名称长度须在 2 至 180 个字符之间。", refOld: "关联项目无效。", lineUnknown: "Customer <b>qa studio</b>长度须在 2 至 5 个字符之间。",
    bodyMax: "表达方式不能超过 1,600 个字符。", tagsLimit: "每个档案或台词最多可添加20个关键词。",
    safetyCtrl: "内容中含有不支持的字符，请删除异常字符后重试。",
  },
};

const cur = loadRuntime(false);
const base = loadRuntime(true);

test("1. valid payload equality vs BASE in VI/EN/ZH", () => {
  assert.ok(Object.isFrozen(VALID_VAULT) && Object.isFrozen(VALID_VAULT.tags));
  for (const locale of LOCALES) {
    cur.setLocale(locale); base.setLocale(locale);
    for (const [fnName, input] of [["voiceVaultPayload", VALID_VAULT], ["voiceVaultPayload", VALID_VAULT_NULL], ["voiceScriptPayload", VALID_SCRIPT], ["voiceStudioFilterPayload", VALID_FILTER]]) {
      assert.equal(JSON.stringify(cur.api[fnName](input)), JSON.stringify(base.api[fnName](input)), `${fnName} ${locale}`);
    }
    const v = cur.api.voiceVaultPayload(VALID_VAULT), vn = cur.api.voiceVaultPayload(VALID_VAULT_NULL);
    assert.deepEqual(toPlain(v.tags), ["Ấm áp", "Studio <b>EN</b>", "Đọc Tin"]);
    assert.equal(v.style_notes, "Warm pacing.\nClear tone\nSecond line.");
    assert.deepEqual([v.project_id, v.content_brief_id, vn.project_id, vn.content_brief_id, cur.api.voiceScriptPayload(VALID_SCRIPT).pace_wpm], [UUID_1, UUID_2, null, null, 145]);
  }
  assert.equal(cur.getNetworkCalls() + base.getNetworkCalls(), 0);
});

test("2. validation acceptance equivalence vs BASE", () => {
  for (const locale of LOCALES) {
    cur.setLocale(locale); base.setLocale(locale);
    for (const [name, expectOk, invoke] of ACCEPTANCE_CASES) {
      const gotCur = classify(() => invoke(cur.api), cur.VmError), gotBase = classify(() => invoke(base.api), base.VmError);
      assert.equal(gotBase.ok, expectOk, `BASE ${locale} ${name}`);
      assert.equal(gotCur.ok, gotBase.ok, `current ${locale} ${name}`);
      if (gotBase.ok) assert.deepEqual(gotCur.value, gotBase.value, `return ${locale} ${name}`);
    }
  }
  assert.equal(cur.getNetworkCalls() + base.getNetworkCalls(), 0);
});

function checkTemplates(rt, locale) {
  assert.equal(captureError(() => rt.api.voiceStudioLine("x", "Tên voice direction", 2, 180, false), rt.VmError).message, COPY[locale].lineOld);
  assert.equal(captureError(() => rt.api.voiceStudioReference("invalid", "Project liên kết"), rt.VmError).message, COPY[locale].refOld);
  assert.equal(captureError(() => rt.api.voiceStudioLine("x", "Customer <b>qa studio</b>", 2, 5, false), rt.VmError).message, COPY[locale].lineUnknown);
}
const checkBody = (rt, locale) => assert.equal(captureError(() => rt.api.voiceStudioBody("x".repeat(1601), "Mô tả cách thể hiện", 1600, true), rt.VmError).message, COPY[locale].bodyMax);
const checkTags = (rt, locale) => assert.equal(captureError(() => rt.api.voiceStudioTags(Array.from({ length: 21 }, (_, i) => `tag-${i + 1}`)), rt.VmError).message, COPY[locale].tagsLimit);
const checkSafety = (rt, locale) => assert.equal(rt.api.voiceStudioSafetyError("x\u0001y"), COPY[locale].safetyCtrl);

for (const [title, checkFn] of [
  ["3. natural exact error templates with old and customer labels", checkTemplates],
  ["4. body length formatting at max 1600", checkBody],
  ["5. tag limit error on 21 distinct keywords", checkTags],
  ["6. safety control character message", checkSafety],
]) {
  test(title, async (t) => {
    for (const locale of LOCALES) await t.test(locale, () => { cur.setLocale(locale); checkFn(cur, locale); assert.equal(cur.getNetworkCalls(), 0); });
  });
}

test("7. locale switch vi->en->zh->vi in same VM keeps valid payloads and 0 network", async (t) => {
  const enScript = deepFreeze({ title: "English Studio Warmth", script_text: "Hello world customer narration.", audience: "English learners", tags: ["English", "Podcast"] });
  const baseValid = JSON.stringify([base.api.voiceVaultPayload(VALID_VAULT), base.api.voiceScriptPayload(enScript), base.api.voiceStudioFilterPayload(VALID_FILTER)]);
  for (const [idx, locale] of ["vi", "en", "zh", "vi"].entries()) {
    await t.test(`step-${idx}-${locale}`, () => {
      cur.setLocale(locale);
      assert.equal(JSON.stringify([cur.api.voiceVaultPayload(VALID_VAULT), cur.api.voiceScriptPayload(enScript), cur.api.voiceStudioFilterPayload(VALID_FILTER)]), baseValid);
      checkTemplates(cur, locale); checkBody(cur, locale); checkTags(cur, locale); checkSafety(cur, locale);
      assert.equal(cur.getNetworkCalls(), 0);
    });
  }
});

test("8. missing safety branches and precedence match VI/EN/ZH copy with 0 network", () => {
  const sec = "password=" + "synthetic-validation-only";
  const cases = [
    ["payment", "bill", "payment"],
    ["secret", sec, "secret"],
    ["privateKey", "-----BEGIN PRIVATE KEY-----", "secret"],
    ["imitation", "imitate voice", "imitation"],
    ["precCtrl", `\u0001bill ${sec} imitate voice`, "ctrl"],
    ["precPayment", `bill ${sec} imitate voice`, "payment"],
    ["precSecret", `${sec} imitate voice`, "secret"],
  ];
  const copy = {
    vi: { payment: "Không nhập thông tin hoặc giấy tờ thanh toán tại đây.", secret: "Không nhập mật khẩu, mã xác minh, thông tin thẻ hoặc thông tin truy cập riêng tư tại đây.", imitation: "Không nhập yêu cầu bắt chước giọng của một người cụ thể." },
    en: { payment: "Don't enter payment details or payment documents here.", secret: "Don't enter passwords, verification codes, card details or private access information here.", imitation: "Don't request imitation of a specific person's voice." },
    zh: { payment: "请勿在此输入付款信息或提交付款凭证。", secret: "请勿在此输入密码、验证码、银行卡信息或私密访问信息。", imitation: "请勿要求模仿特定人物的声音。" },
  };
  const baseErr = base.VmError, curErr = cur.VmError;
  const mismatches = [];
  for (const locale of LOCALES) {
    base.setLocale(locale); cur.setLocale(locale);
    const msgs = { ...copy[locale], ctrl: COPY[locale].safetyCtrl };
    for (const [id, vec, kind] of cases) {
      const want = msgs[kind];
      const baseMsg = base.api.voiceStudioSafetyError(vec);
      assert.ok(typeof baseMsg === "string" && baseMsg.length > 0, `${locale}/${id} base helper`);
      assert.equal(classify(() => vCase({ title: vec })(base.api), baseErr).ok, false, `${locale}/${id} base vault`);
      assert.equal(classify(() => sCase({ title: vec })(base.api), baseErr).ok, false, `${locale}/${id} base script`);
      const curMsg = cur.api.voiceStudioSafetyError(vec);
      assert.ok(typeof curMsg === "string" && curMsg.length > 0, `${locale}/${id} cur helper`);
      const curV = captureError(() => vCase({ title: vec })(cur.api), curErr);
      const curS = captureError(() => sCase({ title: vec })(cur.api), curErr);
      assert.equal(classify(() => vCase({ title: vec })(cur.api), curErr).ok, false, `${locale}/${id} cur vault classify`);
      assert.equal(classify(() => sCase({ title: vec })(cur.api), curErr).ok, false, `${locale}/${id} cur script classify`);
      assert.equal(curV.message, curMsg, `${locale}/${id} cur vault msg`);
      assert.equal(curS.message, curMsg, `${locale}/${id} cur script msg`);
      if (curMsg !== want) mismatches.push(`${locale}/${id}: got=${JSON.stringify(curMsg)} want=${JSON.stringify(want)}`);
    }
    assert.equal(base.getNetworkCalls(), 0); assert.equal(cur.getNetworkCalls(), 0);
  }
  assert.equal(mismatches.length, 0, mismatches.join(" | "));
});
