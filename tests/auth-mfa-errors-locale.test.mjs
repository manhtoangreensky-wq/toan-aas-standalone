import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const file = new URL("../static/portal/portal-auth.js", import.meta.url);
const source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const start = source.indexOf("  const text = {"), end = source.indexOf("  const state = { providers:", start);
const begin = source.indexOf("  async function api("), finish = source.indexOf("\n  }\n", begin) + 5;
assert(start > 0 && end > start && begin > 0 && finish > begin);
const codes = ["WEB_TOTP_MFA_UNAVAILABLE", "WEB_TOTP_MFA_LOGIN_CHALLENGE_INVALID", "WEB_TOTP_MFA_LOGIN_DENIED",
  "WEB_TOTP_MFA_CODE_REPLAYED", "WEB_TOTP_MFA_RECOVERY_REPLAYED", "WEB_TOTP_MFA_LOGIN_STALE", "WEB_TOTP_MFA_LOGIN_FAILED"];
const wanted = {
  vi: ["Hiện chưa thể xác minh mã. Bạn chưa được đăng nhập. Vui lòng thử lại sau.",
    "Lần xác minh này đã hết hiệu lực. Hãy đăng nhập lại.",
    "Mã xác minh chưa đúng hoặc đã được dùng. Hãy thử mã mới hoặc đăng nhập lại.",
    "Mã xác minh này đã được dùng. Hãy chờ mã mới.", "Mã khôi phục này đã được dùng. Hãy đăng nhập lại.",
    "Lần xác minh đã thay đổi. Hãy đăng nhập lại.", "Chưa thể hoàn tất xác minh. Hãy thử lại."],
  en: ["We can't verify your code right now. You haven't been signed in. Please try again later.",
    "This verification is no longer valid. Please sign in again.",
    "The verification code is incorrect or has already been used. Try a new code or sign in again.",
    "This verification code has already been used. Please wait for a new code.",
    "This recovery code has already been used. Please sign in again.",
    "This verification has changed. Please sign in again.", "We couldn't complete verification. Please try again."],
  zh: ["暂时无法验证验证码，您尚未登录。请稍后重试。", "本次验证已失效，请重新登录。",
    "验证码不正确或已使用，请尝试新验证码或重新登录。", "此验证码已使用，请等待新验证码。",
    "此恢复代码已使用，请重新登录。", "本次验证已发生变化，请重新登录。", "暂时无法完成验证，请重试。"]
};
function apiFor(locale, payload, ok = true) {
  const calls = [], text = vm.runInNewContext(source.slice(start, end) + "\ntext", {locale});
  const api = vm.runInNewContext(source.slice(begin, finish) + "\napi", {
    API: "/api/v1", text, Headers, randomKey: () => "LOCAL-MFA-ERROR",
    fetch: async (url, options) => {calls.push({url, options});return {ok, json: async () => payload};}
  });
  return {api, calls, text};
}
for (const locale of ["vi", "en", "zh"]) {
  for (const [index, code] of codes.entries()) {
    test(locale + ": known completion error " + code + " is localized without changing request/payload", async () => {
      const payload = {ok: false, error_code: code, message: "UNLOCALIZED_BACKEND_TEXT"};
      const {api, calls} = apiFor(locale, payload);
      await assert.rejects(api("/auth/login/mfa", {method: "POST", body: '{"code":"LOCAL"}'}), error => {
        assert.equal(error.message, wanted[locale][index]);assert.equal(error.payload, payload);return true;
      });
      assert.equal(calls.length, 1);assert.equal(calls[0].url, "/api/v1/auth/login/mfa");
      assert.equal(calls[0].options.body, '{"code":"LOCAL"}');assert.equal(calls[0].options.method, "POST");
      assert.equal(calls[0].options.credentials, "same-origin");assert.equal(calls[0].options.cache, "no-store");
    });
  }
  test(locale + ": unavailable second step on password login has the same localized no-sign-in warning", async () => {
    const payload = {ok: false, error_code: codes[0], message: "UNLOCALIZED_BACKEND_TEXT"};
    await assert.rejects(apiFor(locale, payload).api("/auth/login"), error => error.message === wanted[locale][0] && error.payload === payload);
  });
  test(locale + ": unknown codes, inherited property names and wrong endpoints keep their original messages", async () => {
    for (const [endpoint, code] of [["/auth/login/mfa", "UNKNOWN"], ["/auth/login/mfa", "toString"],
      ["/auth/login/mfa", "constructor"], ["/auth/register", codes[0]], ["/auth/login", codes[2]]]) {
      const payload = {ok: false, error_code: code, message: "UNREVIEWED_CUSTOMER_TEXT"};
      await assert.rejects(apiFor(locale, payload).api(endpoint), error => error.message === payload.message && error.payload === payload);
    }
  });
  test(locale + ": successes, fallback and already-reviewed login/register errors remain unchanged", async () => {
    const success = {ok: true, error_code: codes[0], data: {sentinel: "LOCAL"}};
    assert.equal(await apiFor(locale, success).api("/auth/login/mfa"), success);
    const fallback = apiFor(locale, {ok: false});
    await assert.rejects(fallback.api("/auth/login/mfa"), error => error.message === fallback.text.genericError);
    for (const [endpoint, code, key] of [["/auth/login", "LOGIN_DENIED", "loginDenied"], ["/auth/register", "INVALID_EMAIL", "invalidEmail"]]) {
      const payload = {ok: false, error_code: code, message: "OLD_RESPONSE"}, current = apiFor(locale, payload);
      await assert.rejects(current.api(endpoint), error => error.message === current.text[key] && error.payload === payload);
    }
  });
}
