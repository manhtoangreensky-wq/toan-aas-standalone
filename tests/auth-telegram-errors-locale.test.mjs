import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const file = new URL("../static/portal/portal-auth.js", import.meta.url);
const source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const start = source.indexOf("  const text = {"), end = source.indexOf("  const state = { providers:", start);
assert(start > 0 && end > start);
function actual(name, async = false) {
  const begin = source.indexOf("  " + (async ? "async " : "") + "function " + name + "(");
  const finish = source.indexOf("\n  }\n", begin) + 5;assert(begin > 0 && finish > begin);
  return source.slice(begin, finish);
}
const expired = {
  vi: "Yêu cầu đăng nhập Telegram đã hết hạn. Hãy bắt đầu lại.",
  en: "This Telegram sign-in has expired. Please start again.",
  zh: "本次 Telegram 登录已过期，请重新开始。"
};
function functions(locale, payload) {
  const calls = [], messages = [], state = {telegram: {data: {sentinel: "LOCAL"}}};
  const context = {locale, state, API: "/api/v1", Headers, randomKey: () => "LOCAL-TELEGRAM-UI",
    fetch: async (url, options) => {calls.push({url, options});return {ok: true, json: async () => payload};},
    toast: (message, type) => messages.push({message, type}),
    schedulePolling: () => {throw new Error("Unexpected poll");},
    completeTelegram: () => {throw new Error("Unexpected completion");}};
  const result = vm.runInNewContext(source.slice(start, end) + "\n" + actual("api", true) + "\n" +
    actual("resumeTelegram", true) + "\n({api, resumeTelegram, text})", context);
  return {...result, calls, messages, state};
}
for (const locale of ["vi", "en", "zh"]) {
  for (const mode of ["expired", "unavailable"]) test(locale + ": known visible Telegram " + mode + " error is localized with payload/request held", async () => {
    const isExpired = mode === "expired", endpoint = isExpired ? "/auth/telegram/login/status" : "/auth/telegram/login/start";
    const payload = {ok: false, error_code: isExpired ? "TELEGRAM_LOGIN_EXPIRED" : "TELEGRAM_LINK_CONFIGURATION_REQUIRED", message: "UNLOCALIZED_SERVER_TEXT"};
    const current = functions(locale, payload), options = isExpired ? undefined : {method: "POST", body: "{}"};
    await assert.rejects(current.api(endpoint, options), error => {
      assert.equal(error.message, isExpired ? expired[locale] : current.text.telegramUnavailable);
      assert.equal(error.payload, payload);return true;
    });
    assert.equal(current.calls.length, 1);assert.equal(current.calls[0].url, "/api/v1" + endpoint);
    assert.equal(current.calls[0].options.credentials, "same-origin");assert.equal(current.calls[0].options.cache, "no-store");
    if (!isExpired) {assert.equal(current.calls[0].options.method, "POST");assert.equal(current.calls[0].options.body, "{}");}
  });
  test(locale + ": unknown, inherited-looking codes and wrong endpoints retain source messages", async () => {
    for (const [endpoint, code] of [["/auth/telegram/login/status", "UNKNOWN"], ["/auth/telegram/login/status", "constructor"],
      ["/auth/telegram/login/start", "TELEGRAM_LOGIN_EXPIRED"], ["/auth/telegram/login/complete", "TELEGRAM_LOGIN_EXPIRED"],
      ["/auth/telegram/login/status", "TELEGRAM_LINK_CONFIGURATION_REQUIRED"]]) {
      const payload = {ok: false, error_code: code, message: "CUSTOMER_UNREVIEWED_TEXT"};
      await assert.rejects(functions(locale, payload).api(endpoint), error => error.message === payload.message && error.payload === payload);
    }
  });
  test(locale + ": prior MFA/register/login messages and generic fallback remain unchanged", async () => {
    for (const [endpoint, code, key] of [["/auth/login", "LOGIN_DENIED", "loginDenied"],
      ["/auth/register", "INVALID_EMAIL", "invalidEmail"], ["/auth/login/mfa", "WEB_TOTP_MFA_UNAVAILABLE", "mfaUnavailable"]]) {
      const payload = {ok: false, error_code: code, message: "OLD_RESPONSE"}, current = functions(locale, payload);
      await assert.rejects(current.api(endpoint), error => error.message === current.text[key] && error.payload === payload);
    }
    const fallback = functions(locale, {ok: false});
    await assert.rejects(fallback.api("/auth/telegram/login/status"), error => error.message === fallback.text.genericError);
  });
  test(locale + ": actual resumeTelegram shows expired alert and does not poll or complete", async () => {
    const payload = {ok: false, error_code: "TELEGRAM_LOGIN_EXPIRED", message: "UNLOCALIZED_SERVER_TEXT"}, current = functions(locale, payload);
    assert.equal(await current.resumeTelegram(), false);
    assert.deepEqual(current.messages, [{message: expired[locale], type: "error"}]);
    assert.equal(current.calls.length, 1);assert.equal(current.calls[0].url, "/api/v1/auth/telegram/login/status");
    assert.equal(current.state.telegram.data.sentinel, "LOCAL");
  });
  test(locale + ": missing challenge stays silent on resume", async () => {
    const current = functions(locale, {ok: false, error_code: "TELEGRAM_LOGIN_CHALLENGE_REQUIRED", message: "UNREVIEWED"});
    assert.equal(await current.resumeTelegram(), false);assert.deepEqual(current.messages, []);
  });
  test(locale + ": other resume errors propagate unchanged without inventing a visible notification", async () => {
    const payload = {ok: false, error_code: "TELEGRAM_LOGIN_ACCOUNT_REQUIRED", message: "UNREVIEWED"}, current = functions(locale, payload);
    await assert.rejects(current.resumeTelegram(), error => error.message === payload.message && error.payload === payload);
    assert.deepEqual(current.messages, []);
  });
}
