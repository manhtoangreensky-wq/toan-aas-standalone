import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const file = new URL("../static/portal/portal-auth.js", import.meta.url);
const source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const begin = source.indexOf("  const text = {"), end = source.indexOf("  const state = { providers:", begin);
assert(begin > 0 && end > begin);
function actual(name, async = false) {
  const start = source.indexOf("  " + (async ? "async " : "") + "function " + name + "(");
  const finish = source.indexOf("\n  }\n", start) + 5;assert(start > 0 && finish > start);return source.slice(start, finish);
}
const wanted = {
  vi: {login: "Bạn đã đăng nhập thành công.", mfa: "Bạn đã đăng nhập và xác minh thành công."},
  en: {login: "You have signed in successfully.", mfa: "You have signed in and completed verification."},
  zh: {login: "您已成功登录。", mfa: "您已登录并完成验证。"}
};
for (const locale of ["vi", "en", "zh"]) for (const mode of ["required", "complete", "login"]) {
  test(locale + ": actual submitAuth " + mode + " uses localized copy and preserves state/request/cleanup", async () => {
    const text = vm.runInNewContext(source.slice(begin, end) + "\ntext", {locale}), calls = [], messages = [], routes = [], busy = [], renders = [];
    const challenge = {challenge_id: "12345678-1234-4234-8234-123456789abc", challenge_token: "LOCAL".repeat(8), expires_in_minutes: 3};
    const state = {mfa: mode === "complete" ? {challenge_id: challenge.challenge_id, challenge_token: challenge.challenge_token} : null}, button = {};
    const values = mode === "complete" ? {code: "000000"} : {email: "local@example.invalid", password: "LOCAL-ONLY-FAKE"};
    const inputs = [{value: "LOCAL-ONLY-FAKE"}];
    const form = {dataset: {portalAction: mode === "complete" ? "auth-mfa-login" : "auth-login"}, reportValidity: () => true,
      querySelector: selector => {assert.equal(selector, 'button[type="submit"]');return button;},
      querySelectorAll: selector => {assert.equal(selector, 'input[type="password"], input[data-auth-secret]');return inputs;}};
    let cleared = 0;
    const context = {text, locale, state, FormData: class {entries() {return Object.entries(values);}},
      api: async (endpoint, options) => {calls.push({endpoint, options});return mode === "required" ?
        {ok: true, message: "UNLOCALIZED_BACKEND_REQUIRED", data: {...challenge, mfa_required: true}} :
        {ok: true, message: "UNLOCALIZED_BACKEND_SUCCESS", data: {account: {sentinel: "LOCAL"}}};},
      clearEmailDraft: () => cleared++, setBusy: (control, value) => {assert.equal(control, button);busy.push(value);},
      toast: (message, type) => messages.push({message, type}), render: options => renders.push(JSON.parse(JSON.stringify(options))),
      nextRoute: () => "/dashboard?lang=" + locale, window: {location: {assign: value => routes.push(value)}}};
    const submit = vm.runInNewContext(actual("validMfa") + "\n" + actual("submitAuth", true) + "\nsubmitAuth", context);
    await submit(form);
    assert.equal(calls.length, 1);assert.equal(calls[0].options.method, "POST");
    assert.equal(calls[0].endpoint, mode === "complete" ? "/auth/login/mfa" : "/auth/login");
    const body = JSON.parse(calls[0].options.body);
    if (mode === "complete") assert.deepEqual(body, {challenge_id: challenge.challenge_id, challenge_token: challenge.challenge_token, code: "000000"});
    else assert.deepEqual(body, {email: values.email, password: values.password, admin_portal: false});
    assert.deepEqual(messages, [{message: mode === "required" ? text.mfaBody : wanted[locale][mode === "complete" ? "mfa" : "login"], type: undefined}]);
    assert.deepEqual(busy, [true, false]);assert(inputs.every(input => input.value === ""));
    if (mode === "required") {
      assert.equal(cleared, 0);assert.deepEqual(routes, []);assert.deepEqual(renders, [{primary: true}]);
      assert.equal(state.mfa.challenge_id, challenge.challenge_id);assert.equal(state.mfa.challenge_token, challenge.challenge_token);
    } else {
      assert.equal(cleared, 1);assert.deepEqual(routes, ["/dashboard?lang=" + locale]);assert.deepEqual(renders, []);
      assert.equal(state.mfa, null);
    }
  });
}
