import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const file = process.env.LOGIN_ERROR_SOURCE || new URL("../static/portal/portal-auth.js", import.meta.url);
const source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const start = source.indexOf("  const text = {"), end = source.indexOf("  const state = { providers:", start);
const apiStart = source.indexOf("  async function api("), apiEnd = source.indexOf("\n  }\n", apiStart) + 5;
assert(start > 0 && end > start && apiStart > 0 && apiEnd > apiStart);
const body = source.slice(apiStart, apiEnd), dictionary = locale => vm.runInNewContext(source.slice(start, end) + "\ntext", {locale});
const wanted = {vi: "Địa chỉ thư điện tử hoặc mật khẩu không đúng.", en: "The email address or password is incorrect.", zh: "邮箱或密码不正确。"};
function apiFor(locale, payload, responseOk = true) {
  const calls = [], text = dictionary(locale);
  const api = vm.runInNewContext(body + "\napi", {
    API: "/api/v1", text, Headers, randomKey: () => "LOCAL-TEST-REQUEST",
    fetch: async (url, options) => { calls.push({url, options});return {ok: responseOk, json: async () => payload}; }
  });
  return {api, calls, text};
}
for (const locale of ["vi", "en", "zh"]) {
  test(locale + ": the actual login-denied branch displays one natural localized non-enumerating error", async () => {
    const payload = {ok: false, error_code: "LOGIN_DENIED", message: "Email hoặc mật khẩu không đúng"};
    const {api, calls} = apiFor(locale, payload);
    await assert.rejects(api("/auth/login", {method: "POST", body: '{"email":"LOCAL"}'}), error => {
      assert.equal(error.message, wanted[locale]);assert.equal(error.payload, payload);return true;
    });
    assert.equal(calls.length, 1);assert.equal(calls[0].url, "/api/v1/auth/login");
    assert.equal(calls[0].options.method, "POST");assert.equal(calls[0].options.body, '{"email":"LOCAL"}');
    assert.equal(calls[0].options.credentials, "same-origin");assert.equal(calls[0].options.cache, "no-store");
  });
  test(locale + ": unknown codes and other endpoints retain their original error, not a guessed translation", async () => {
    for (const [endpoint, code] of [["/auth/login", "UNREVIEWED"], ["/auth/register", "LOGIN_DENIED"]]) {
      const payload = {ok: false, error_code: code, message: "CUSTOMER_UNREVIEWED_RESPONSE"};
      const {api} = apiFor(locale, payload);
      await assert.rejects(api(endpoint), error => error.message === payload.message && error.payload === payload);
    }
  });
  test(locale + ": successes, generic fallback and HTTP failure keep the actual API contract", async () => {
    const success = {ok: true, error_code: "LOGIN_DENIED", data: {sentinel: "CUSTOMER"}};
    assert.equal(await apiFor(locale, success).api("/auth/login"), success);
    const fallback = {ok: false};
    const current = apiFor(locale, fallback);
    await assert.rejects(current.api("/auth/login"), error => error.message === current.text.genericError && error.payload === fallback);
    const denied = {ok: false, error_code: "LOGIN_DENIED", message: "Email hoặc mật khẩu không đúng"};
    await assert.rejects(apiFor(locale, denied, false).api("/auth/login"), error => error.message === wanted[locale] && error.payload === denied);
  });
}
