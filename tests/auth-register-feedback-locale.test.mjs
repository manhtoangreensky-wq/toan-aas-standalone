import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const file = process.env.REGISTER_FEEDBACK_SOURCE || new URL("../static/portal/portal-auth.js", import.meta.url);
const source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const start = source.indexOf("  const text = {"), end = source.indexOf("  const state = { providers:", start);
assert(start > 0 && end > start);
const dictionary = locale => vm.runInNewContext(source.slice(start, end) + "\ntext", {locale});
function actualFunction(name) {
  const start = source.indexOf("  async function " + name + "("), end = source.indexOf("\n  }\n", start) + 5;
  assert(start > 0 && end > start);return source.slice(start, end);
}
const expected = {vi: "Địa chỉ thư điện tử chưa hợp lệ. Vui lòng kiểm tra lại.", en: "Please enter a valid email address.", zh: "请输入有效的邮箱地址。"};
function apiFor(locale, payload, ok = true) {
  const calls = [], text = dictionary(locale);
  const api = vm.runInNewContext(actualFunction("api") + "\napi", {
    API: "/api/v1", text, Headers, randomKey: () => "LOCAL-REGISTER-TEST",
    fetch: async (url, options) => {calls.push({url, options});return {ok, json: async () => payload};}
  });
  return {api, calls, text};
}
for (const locale of ["vi", "en", "zh"]) {
  test(locale + ": INVALID_EMAIL is localized only for registration without changing the request or error payload", async () => {
    const payload = {ok: false, error_code: "INVALID_EMAIL", message: "Email không hợp lệ"};
    const {api, calls} = apiFor(locale, payload);
    await assert.rejects(api("/auth/register", {method: "POST", body: '{"email":"LOCAL"}'}), error => {
      assert.equal(error.message, expected[locale]);assert.equal(error.payload, payload);return true;
    });
    assert.equal(calls.length, 1);assert.equal(calls[0].url, "/api/v1/auth/register");
    assert.equal(calls[0].options.method, "POST");assert.equal(calls[0].options.body, '{"email":"LOCAL"}');
    assert.equal(calls[0].options.credentials, "same-origin");assert.equal(calls[0].options.cache, "no-store");
  });
  test(locale + ": unknown registration errors, same code at another endpoint and reviewed login-denied behavior stay unchanged", async () => {
    for (const [endpoint, code] of [["/auth/register", "UNREVIEWED"], ["/auth/login", "INVALID_EMAIL"]]) {
      const payload = {ok: false, error_code: code, message: "UNREVIEWED_CUSTOMER_RESPONSE"};
      await assert.rejects(apiFor(locale, payload).api(endpoint), error => error.message === payload.message && error.payload === payload);
    }
    const denied = {ok: false, error_code: "LOGIN_DENIED", message: "Email hoặc mật khẩu không đúng"};
    const current = apiFor(locale, denied);
    await assert.rejects(current.api("/auth/login"), error => error.message === current.text.loginDenied && error.payload === denied);
  });
  test(locale + ": success, generic fallback and HTTP-failure contracts remain intact", async () => {
    const success = {ok: true, error_code: "INVALID_EMAIL", data: {sentinel: "LOCAL"}};
    assert.equal(await apiFor(locale, success).api("/auth/register"), success);
    const current = apiFor(locale, {ok: false});
    await assert.rejects(current.api("/auth/register"), error => error.message === current.text.genericError);
    const denied = {ok: false, error_code: "INVALID_EMAIL", message: "Email không hợp lệ"};
    await assert.rejects(apiFor(locale, denied, false).api("/auth/register"), error => error.message === expected[locale] && error.payload === denied);
  });
  test(locale + ": successful registration uses the existing conditional localized notice and keeps handoff/cleanup", async () => {
    const text = dictionary(locale), calls = [], messages = [], busy = [], routes = [];
    const values = {name: "Local", email: "local@example.invalid", password: "LOCAL-REGISTER-ONLY", confirm_password: "LOCAL-REGISTER-ONLY"};
    const fields = [{value: values.password}, {value: values.confirm_password}], button = {};
    const form = {dataset: {portalAction: "auth-register"}, reportValidity: () => true,
      querySelector: selector => {assert.equal(selector, 'button[type="submit"]');return button;},
      querySelectorAll: selector => {assert.equal(selector, 'input[type="password"], input[data-auth-secret]');return fields;}};
    let cleared = 0;
    const submit = vm.runInNewContext(actualFunction("submitAuth") + "\nsubmitAuth", {
      text, locale, state: {mfa: null}, FormData: class {entries() {return Object.entries(values);}},
      api: async (endpoint, options) => {calls.push({endpoint, options});return {ok: true, message: "Nếu email chưa có tài khoản, yêu cầu đăng ký đã được tiếp nhận. Hãy đăng nhập để tiếp tục; sau đó bạn có thể xác minh mailbox từ Bảo mật tài khoản khi adapter email được cấu hình."};},
      clearEmailDraft: () => cleared++, setBusy: (control, value) => {assert.equal(control, button);busy.push(value);},
      toast: (message, type) => messages.push({message, type}), window: {location: {assign: route => routes.push(route)}}
    });
    await submit(form);
    assert.equal(calls.length, 1);assert.equal(calls[0].endpoint, "/auth/register");assert.equal(calls[0].options.method, "POST");
    assert.deepEqual(JSON.parse(calls[0].options.body), {email: values.email, password: values.password, display_name: values.name});
    assert.deepEqual(messages, [{message: text.registeredBody, type: undefined}]);
    assert.match(messages[0].message, {vi: /Nếu.*chưa/, en: /If.*not registered/, zh: /如果.*尚未注册/}[locale]);
    assert.equal(cleared, 1);assert.deepEqual(busy, [true, false]);assert(fields.every(field => field.value === ""));
    assert.deepEqual(routes, ["/login?registered=1&lang=" + locale]);
  });
}
