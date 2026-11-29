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
const wanted = {
  vi: "Mở Telegram để xác nhận, sau đó quay lại đây để tiếp tục đăng nhập.",
  en: "Open Telegram to confirm, then return here to continue signing in.",
  zh: "请打开 Telegram 确认，然后返回此处继续登录。"
};
function functions(locale, mode) {
  const calls = [], messages = [], routes = [], busy = [], opened = [], control = {}, popup = {closed: false, opener: "LOCAL", location: {}, close() {this.closed = true;}};
  const state = {connection: {ready: mode !== "not-ready"}, telegram: {sentinel: "OLD"}, pollTimer: 1, pollFailures: 3, pollDeadline: 99};
  let stops = 0, polls = 0;
  const text = vm.runInNewContext(source.slice(start, end) + "\ntext", {locale});
  const context = {locale, text, state, Error, URL,
    api: async (endpoint, options) => {calls.push({endpoint, options});if (mode.endsWith("error")) throw new Error("ORIGINAL_FAILURE");
      return {ok: true, status: "awaiting_confirm", message: "UNLOCALIZED_SERVER_TEXT",
        data: {deep_link: mode === "invalid-link" ? "https://invalid.example/" : "https://t.me/toanaasbot?start=LOCAL", sentinel: "LOCAL"}};},
    toast: (message, type) => messages.push({message, type}),
    setBusy: (button, value) => {assert.equal(button, control);busy.push(value);},
    stopPolling: () => {stops++;}, schedulePolling: () => {polls++;},
    nextRoute: () => "/dashboard?lang=" + locale,
    window: {open: (...args) => {opened.push(args);return mode === "no-popup" ? null : popup;},
      location: {assign: route => routes.push(route)}}};
  const result = vm.runInNewContext(actual("safeTelegramLink") + "\n" + actual("startTelegram", true) + "\n" +
    actual("completeTelegram", true) + "\n({startTelegram, completeTelegram})", context);
  return {...result, text, state, calls, messages, routes, busy, opened, control, popup, stops: () => stops, polls: () => polls};
}
for (const locale of ["vi", "en", "zh"]) {
  for (const mode of ["popup", "no-popup", "invalid-link"]) test(locale + ": actual startTelegram " + mode + " keeps link/popup/state and uses localized instruction", async () => {
    const current = functions(locale, mode);await current.startTelegram(current.control);
    assert.equal(current.calls.length, 1);assert.equal(current.calls[0].endpoint, "/auth/telegram/login/start");
    assert.equal(current.calls[0].options.method, "POST");assert.equal(current.calls[0].options.body, "{}");
    assert.equal(current.calls[0].options.headers["Content-Type"], "application/json");
    assert.deepEqual(current.messages, [{message: wanted[locale], type: undefined}]);
    assert.deepEqual(current.busy, [true, false]);assert.equal(current.stops(), 1);assert.equal(current.polls(), 1);
    assert.deepEqual(current.opened, [["about:blank", "_blank"]]);
    assert.equal(current.state.telegram.status, "awaiting_confirm");assert.equal(current.state.telegram.message, "UNLOCALIZED_SERVER_TEXT");
    assert.equal(current.state.telegram.data.sentinel, "LOCAL");
    if (mode === "popup") {assert.equal(current.popup.opener, null);assert.equal(current.popup.location.href, "https://t.me/toanaasbot?start=LOCAL");assert.deepEqual(current.routes, []);}
    if (mode === "no-popup") assert.deepEqual(current.routes, ["https://t.me/toanaasbot?start=LOCAL"]);
    if (mode === "invalid-link") {assert.equal(current.popup.closed, true);assert.deepEqual(current.routes, []);}
  });
  test(locale + ": connection-not-ready guard is unchanged and makes no request or popup", async () => {
    const current = functions(locale, "not-ready");await current.startTelegram(current.control);
    assert.deepEqual(current.messages, [{message: current.text.telegramUnavailable, type: "error"}]);
    assert.deepEqual(current.calls, []);assert.deepEqual(current.opened, []);assert.deepEqual(current.busy, []);
  });
  test(locale + ": start failure closes popup, releases button and retains original error", async () => {
    const current = functions(locale, "start-error");await current.startTelegram(current.control);
    assert.equal(current.popup.closed, true);assert.deepEqual(current.busy, [true, false]);
    assert.deepEqual(current.messages, [{message: "ORIGINAL_FAILURE", type: "error"}]);assert.equal(current.polls(), 0);
  });
  test(locale + ": actual completeTelegram keeps request and navigation, reusing reviewed login-success wording", async () => {
    const current = functions(locale, "complete");assert.equal(await current.completeTelegram(), true);
    assert.equal(current.calls.length, 1);assert.equal(current.calls[0].endpoint, "/auth/telegram/login/complete");
    assert.equal(current.calls[0].options.method, "POST");assert.equal(current.calls[0].options.body, "{}");
    assert.equal(current.calls[0].options.headers["Content-Type"], "application/json");
    assert.deepEqual(current.messages, [{message: current.text.loginSuccess, type: undefined}]);
    assert.deepEqual(current.routes, ["/dashboard?lang=" + locale]);assert.equal(current.stops(), 1);
  });
  test(locale + ": completion error still propagates without success toast or navigation", async () => {
    const current = functions(locale, "complete-error");
    await assert.rejects(current.completeTelegram(), error => error.message === "ORIGINAL_FAILURE");
    assert.deepEqual(current.messages, []);assert.deepEqual(current.routes, []);assert.equal(current.stops(), 1);
  });
}
