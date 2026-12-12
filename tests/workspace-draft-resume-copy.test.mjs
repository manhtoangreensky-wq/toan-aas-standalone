import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { DRAFT_A, DRAFT_B, makeDraftEnvelope, toHostPlain, withRuntime } from "./helpers/workspace-draft-stable-resume-runtime.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const I18N_SOURCE = fs.readFileSync(path.join(ROOT, "static/portal/portal-i18n.js"), "utf8").replace(/\r\n/g, "\n");
const VOICE_B_INPUT = {
  script: "Xin chào media Studio\nDòng hai giữ nguyên",
  default_voice_gender: "female",
  speed: "1.1",
  volume_percent: "20",
};
const VOICE_B_ENV = makeDraftEnvelope({ id: DRAFT_B, featureKey: "voice_tts", route: "/voice/create", input: VOICE_B_INPUT });
const MISMATCH_B_ENV = makeDraftEnvelope({ id: DRAFT_B, featureKey: "music_song", route: "/voice/create", input: VOICE_B_INPUT });
const MISMATCH_A_ENV = makeDraftEnvelope({
  id: DRAFT_A,
  featureKey: "music_song",
  route: "/voice/saved",
  input: { script: "Bản cũ media Studio\nDòng A", speed: "0.9", volume_percent: "0" },
});
const COPY = {
  vi: {
    invalidId: "Không tìm thấy bản nháp hợp lệ. Vui lòng mở lại bản nháp và thử lại.",
    featureMismatch: "Không thể mở bản nháp này bằng công cụ hiện tại.",
    restoreEmpty: "Bản nháp này không có nội dung phù hợp để mở lại.",
    resumed: "Đã mở lại bản nháp. Vui lòng chọn lại tệp, xem lại báo giá và kiểm tra lại các lựa chọn trước khi tiếp tục. Việc xử lý chưa tự động bắt đầu.",
  },
  en: {
    invalidId: "Unable to find a valid draft. Please reopen the draft and try again.",
    featureMismatch: "This draft cannot be opened with the current tool.",
    restoreEmpty: "This draft has no suitable content to reopen.",
    resumed: "This draft has been reopened. Please select your files again, review the pricing, and check your choices before continuing. Processing has not started automatically.",
  },
  zh: {
    invalidId: "未找到有效的草稿。请重新打开草稿后再试。",
    featureMismatch: "无法使用当前工具打开此草稿。",
    restoreEmpty: "此草稿没有适合重新打开的内容。",
    resumed: "草稿已重新打开。继续前请重新选择文件、查看报价并检查各项选择。处理尚未自动开始。",
  },
};

function installPhysicalI18n(rt, locale) {
  const store = new Map();
  const storage = {
    getItem: (k) => (store.has(String(k)) ? store.get(String(k)) : null),
    setItem: (k, v) => { store.set(String(k), String(v)); },
    removeItem: (k) => { store.delete(String(k)); },
  };
  const sandbox = {
    window: rt.win,
    self: rt.win,
    document: rt.doc,
    navigator: rt.win.navigator,
    location: rt.win.location,
    console,
    URL,
    URLSearchParams,
    Intl,
    crypto: rt.win.crypto,
    HTMLElement: class {},
    HTMLInputElement: class {},
    HTMLSelectElement: class {},
    HTMLButtonElement: class {},
    HTMLFormElement: class {},
    Event: class Event { constructor(type, init = {}) { this.type = type; Object.assign(this, init); } },
    CustomEvent: class CustomEvent { constructor(type, init = {}) { this.type = type; this.detail = init.detail; } },
    FormData: class {},
    AbortController,
    TextEncoder,
    TextDecoder,
    localStorage: storage,
    sessionStorage: storage,
    setTimeout: rt.win.setTimeout,
    clearTimeout: rt.win.clearTimeout,
    setInterval: rt.win.setInterval,
    clearInterval: rt.win.clearInterval,
  };
  sandbox.globalThis = sandbox;
  vm.runInNewContext(I18N_SOURCE, sandbox, { filename: "physical-i18n.vm.js" });
  if (!rt.win.TOANAASI18n && sandbox.TOANAASI18n) rt.win.TOANAASI18n = sandbox.TOANAASI18n;
  const i18n = rt.win.TOANAASI18n;
  assert.ok(i18n && typeof i18n.t === "function" && typeof i18n.has === "function" && typeof i18n.setLocale === "function");
  i18n.setLocale(locale, { emit: false });
}

function setupLocale(rt, locale) {
  if (locale) {
    installPhysicalI18n(rt, locale);
    return COPY[locale];
  }
  assert.equal(rt.win.TOANAASI18n, undefined);
  return COPY.vi;
}

function assertI18nKeyIfInstalled(rt, locale, key) {
  if (locale) assert.equal(rt.win.TOANAASI18n.has(`workspaceDrafts.resume.${key}`), true);
}

function runSuccess(locale) {
  return withRuntime(locale ? { locale } : {}, async (rt) => {
    const copy = setupLocale(rt, locale);
    rt.setDraft(DRAFT_B, VOICE_B_ENV);
    await rt.resume(DRAFT_B);
    await rt.drainTransport();
    assert.equal(rt.requestCount(`/api/v1/workspace/drafts/${DRAFT_B}`), 1);
    assert.equal(rt.requestCount("/api/v1/catalog"), 1);
    assert.equal(rt.requestCount("/api/v1/auth/me"), 1);
    assert.equal(rt.obs.clearAllCalls, 1);
    assert.equal(rt.obs.restoreCalls, 2);
    assert.deepStrictEqual(rt.pushStateCalls.map((c) => c[2]), ["/voice/tts"]);
    assert.equal(rt.win.location.pathname, "/voice/tts");
    assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/voice/tts")), VOICE_B_INPUT);
    assert.equal(rt.portal.ids.get("/voice/tts"), DRAFT_B);
    assert.equal(rt.portal.workspaceDraftIdForRoute("/voice/tts"), DRAFT_B);
    assert.equal(rt.successToasts().length, 1);
    assert.deepStrictEqual(rt.successToasts(), [copy.resumed]);
    assert.equal(rt.errorToasts().length, 0);
    assertI18nKeyIfInstalled(rt, locale, "resumed");
  });
}

function runInvalidId(locale) {
  return withRuntime(locale ? { locale } : {}, async (rt) => {
    const copy = setupLocale(rt, locale);
    await rt.resume("bad-draft-id");
    await rt.drainTransport();
    assert.equal(rt.requests.length, 0);
    assert.equal(rt.obs.restoreCalls, 0);
    assert.equal(rt.pushStateCalls.length, 0);
    assert.equal(rt.portal.values.size, 0);
    assert.equal(rt.portal.ids.size, 0);
    assert.equal(rt.errorToasts().length, 1);
    assert.deepStrictEqual(rt.errorToasts(), [copy.invalidId]);
    assert.equal(rt.successToasts().length, 0);
    assertI18nKeyIfInstalled(rt, locale, "invalidId");
  });
}

function runFeatureMismatch(locale) {
  return withRuntime(locale ? { locale } : {}, async (rt) => {
    const copy = setupLocale(rt, locale);
    rt.setDraft(DRAFT_B, MISMATCH_B_ENV);
    await rt.resume(DRAFT_B);
    await rt.drainTransport();
    assert.equal(rt.requestCount(`/api/v1/workspace/drafts/${DRAFT_B}`), 1);
    assert.equal(rt.requests.length, 1);
    assert.equal(rt.obs.restoreCalls, 0);
    assert.equal(rt.pushStateCalls.length, 0);
    assert.equal(rt.portal.values.size, 0);
    assert.equal(rt.portal.ids.size, 0);
    assert.equal(rt.errorToasts().length, 1);
    assert.deepStrictEqual(rt.errorToasts(), [copy.featureMismatch]);
    assert.equal(rt.successToasts().length, 0);
    assertI18nKeyIfInstalled(rt, locale, "featureMismatch");
  });
}

function runFalseFirst(locale) {
  return withRuntime(locale ? { locale, restoreMode: "falseFirst" } : { restoreMode: "falseFirst" }, async (rt) => {
    const copy = setupLocale(rt, locale);
    rt.setDraft(DRAFT_B, VOICE_B_ENV);
    await rt.resume(DRAFT_B);
    await rt.drainTransport();
    assert.equal(rt.requestCount(`/api/v1/workspace/drafts/${DRAFT_B}`), 1);
    assert.equal(rt.requestCount("/api/v1/catalog"), 0);
    assert.equal(rt.obs.restoreCalls, 1);
    assert.equal(rt.pushStateCalls.length, 0);
    assert.equal(rt.portal.values.size, 0);
    assert.equal(rt.portal.ids.size, 0);
    assert.equal(rt.errorToasts().length, 1);
    assert.deepStrictEqual(rt.errorToasts(), [copy.restoreEmpty]);
    assert.equal(rt.successToasts().length, 0);
    assertI18nKeyIfInstalled(rt, locale, "restoreEmpty");
  });
}

function runFalseFinal(locale) {
  return withRuntime(locale ? { locale, restoreMode: "falseFinal" } : { restoreMode: "falseFinal" }, async (rt) => {
    const copy = setupLocale(rt, locale);
    rt.setDraft(DRAFT_B, VOICE_B_ENV);
    const dBoot = rt.deferNextBootstrap();
    const p = rt.resume(DRAFT_B);
    await dBoot.started;
    assert.equal(rt.obs.clearAllCalls, 1);
    assert.equal(rt.obs.restoreCalls, 1);
    assert.equal(rt.portal.values.size, 0);
    assert.equal(rt.portal.ids.size, 0);
    assert.equal(rt.win.location.pathname, "/voice/tts");
    dBoot.resolve();
    await p;
    await rt.drainTransport();
    assert.equal(rt.requestCount(`/api/v1/workspace/drafts/${DRAFT_B}`), 1);
    assert.equal(rt.requestCount("/api/v1/catalog"), 1);
    assert.equal(rt.requestCount("/api/v1/auth/me"), 1);
    assert.equal(rt.requestCount("/api/v1/admin/navigation"), 1);
    assert.equal(rt.obs.restoreCalls, 2);
    assert.equal(rt.pushStateCalls.length, 1);
    assert.equal(rt.portal.values.size, 0);
    assert.equal(rt.portal.ids.size, 0);
    assert.equal(rt.errorToasts().length, 1);
    assert.deepStrictEqual(rt.errorToasts(), [copy.restoreEmpty]);
    assert.equal(rt.successToasts().length, 0);
    assertI18nKeyIfInstalled(rt, locale, "restoreEmpty");
  });
}

function runCompetingLateMismatch(locale) {
  return withRuntime({ locale }, async (rt) => {
    const copy = setupLocale(rt, locale);
    const dA = rt.deferDraft(DRAFT_A);
    rt.setDraft(DRAFT_B, VOICE_B_ENV);
    const pA = rt.resume(DRAFT_A);
    await dA.started;
    const pB = rt.resume(DRAFT_B);
    await pB;
    await rt.drainTransport();
    dA.resolve(MISMATCH_A_ENV);
    await pA;
    await rt.drainTransport();
    assert.equal(rt.requestCount(`/api/v1/workspace/drafts/${DRAFT_A}`), 1);
    assert.equal(rt.requestCount(`/api/v1/workspace/drafts/${DRAFT_B}`), 1);
    assert.equal(rt.obs.restoreCalls, 2);
    assert.deepStrictEqual(rt.pushStateCalls.map((c) => c[2]), ["/voice/tts"]);
    assert.equal(rt.win.location.pathname, "/voice/tts");
    assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/voice/tts")), VOICE_B_INPUT);
    assert.equal(rt.portal.ids.get("/voice/tts"), DRAFT_B);
    assert.equal(rt.portal.workspaceDraftIdForRoute("/voice/tts"), DRAFT_B);
    assert.equal(rt.portal.values.get("/voice/saved"), undefined);
    assert.equal(rt.portal.ids.get("/voice/saved"), undefined);
    assert.equal(rt.portal.values.size, 1);
    assert.equal(rt.portal.ids.size, 1);
    assert.equal(rt.successToasts().length, 1);
    assert.deepStrictEqual(rt.successToasts(), [copy.resumed]);
    assert.equal(rt.errorToasts().length, 0);
    assertI18nKeyIfInstalled(rt, locale, "resumed");
  });
}

test("C12-VI-01: current stable success keeps scalar input, ID, path, and VI resumed toast", () => runSuccess("vi"));
test("C12-VI-02: invalid ID emits exact VI invalidId error with zero requests/restore/push", () => runInvalidId("vi"));
test("C12-VI-03: mismatched-feature DTO emits exact VI featureMismatch error with detailGET1", () => runFeatureMismatch("vi"));
test("C12-VI-04: restoreMode falseFirst emits exact VI restoreEmpty error with zero push/catalogGET", () => runFalseFirst("vi"));
test("C12-VI-05: restoreMode falseFinal runs hydrate/privacy clear, restore2, exact VI restoreEmpty error", () => runFalseFinal("vi"));
test("C12-VI-06: held A -> B success -> late mismatched A keeps B and VI toast with zero A/error", () => runCompetingLateMismatch("vi"));

test("C12-EN-01: current stable success keeps scalar input, ID, path, and EN resumed toast", () => runSuccess("en"));
test("C12-EN-02: invalid ID emits exact EN invalidId error with zero requests/restore/push", () => runInvalidId("en"));
test("C12-EN-03: mismatched-feature DTO emits exact EN featureMismatch error with detailGET1", () => runFeatureMismatch("en"));
test("C12-EN-04: restoreMode falseFirst emits exact EN restoreEmpty error with zero push/catalogGET", () => runFalseFirst("en"));
test("C12-EN-05: restoreMode falseFinal runs hydrate/privacy clear, restore2, exact EN restoreEmpty error", () => runFalseFinal("en"));
test("C12-EN-06: held A -> B success -> late mismatched A keeps B and EN toast with zero A/error", () => runCompetingLateMismatch("en"));

test("C12-ZH-01: current stable success keeps scalar input, ID, path, and ZH resumed toast", () => runSuccess("zh"));
test("C12-ZH-02: invalid ID emits exact ZH invalidId error with zero requests/restore/push", () => runInvalidId("zh"));
test("C12-ZH-03: mismatched-feature DTO emits exact ZH featureMismatch error with detailGET1", () => runFeatureMismatch("zh"));
test("C12-ZH-04: restoreMode falseFirst emits exact ZH restoreEmpty error with zero push/catalogGET", () => runFalseFirst("zh"));
test("C12-ZH-05: restoreMode falseFinal runs hydrate/privacy clear, restore2, exact ZH restoreEmpty error", () => runFalseFinal("zh"));
test("C12-ZH-06: held A -> B success -> late mismatched A keeps B and ZH toast with zero A/error", () => runCompetingLateMismatch("zh"));

test("C12-FALLBACK-01: missing i18n current stable success falls back to exact VI resumed toast", () => runSuccess(null));
test("C12-FALLBACK-02: missing i18n invalid ID falls back to exact VI invalidId error", () => runInvalidId(null));
test("C12-FALLBACK-03: missing i18n feature mismatch falls back to exact VI featureMismatch error", () => runFeatureMismatch(null));
test("C12-FALLBACK-04: missing i18n restoreMode falseFirst falls back to exact VI restoreEmpty error", () => runFalseFirst(null));
test("C12-FALLBACK-05: missing i18n restoreMode falseFinal runs hydrate and falls back to exact VI restoreEmpty error", () => runFalseFinal(null));
