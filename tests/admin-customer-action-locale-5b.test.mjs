import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const INTEGRATION_PATH = path.join(REPO_ROOT, "static/portal/integration.js");
const LOCALES = ["vi", "en", "zh"];

const EXPECTED = {
  listAuth: ["Vui lòng đăng nhập để xem danh sách khách hàng.", "Please sign in to view the customer list.", "请登录后查看客户列表。"],
  listNotReady: ["Danh sách khách hàng chưa sẵn sàng. Hãy thử lại.", "The customer list is not ready yet. Please try again.", "客户列表尚未就绪，请重试。"],
  listLoadFail: ["Chưa tải được thông tin khách hàng.", "Could not load customer information.", "未能加载客户信息。"],
  refreshOk: ["Đã làm mới thông tin khách hàng.", "Customer information refreshed.", "已刷新客户信息。"],
  filterOk: ["Đã áp dụng bộ lọc khách hàng.", "Customer filters applied.", "已应用客户筛选条件。"],
  clearOk: ["Đã đặt lại bộ lọc khách hàng.", "Customer filters reset.", "已重置客户筛选条件。"],
  pageOk: ["Đã tải trang danh sách khách hàng.", "Customer list page loaded.", "已加载客户列表页。"],
  createAuth: ["Vui lòng đăng nhập để thêm khách hàng.", "Please sign in to add a customer.", "请登录后添加客户。"],
  createBadEmail: ["Vui lòng nhập địa chỉ email hợp lệ.", "Please enter a valid email address.", "请输入有效的电子邮箱地址。"],
  createFail: ["Chưa thể thêm khách hàng. Hãy thử lại.", "Could not add the customer. Please try again.", "未能添加客户，请重试。"],
  createOk: ["Đã thêm khách hàng.", "Customer added.", "已添加客户。"],
  banEmpty: ["Vui lòng nhập lý do khóa tài khoản.", "Please enter a reason for locking the account.", "请输入锁定账号的原因。"],
  banFail: ["Chưa thể khóa tài khoản khách hàng.", "Could not lock the customer account.", "未能锁定客户账号。"],
  banOk: ["Đã khóa tài khoản khách hàng.", "Customer account locked.", "已锁定客户账号。"],
  unbanEmpty: ["Vui lòng nhập lý do mở khóa tài khoản.", "Please enter a reason for unlocking the account.", "请输入解锁账号的原因。"],
  unbanFail: ["Chưa thể mở khóa tài khoản khách hàng.", "Could not unlock the customer account.", "未能解锁客户账号。"],
  unbanOk: ["Đã mở khóa tài khoản khách hàng.", "Customer account unlocked.", "已解锁客户账号。"],
};

function loadActionSources() {
  const src = fs.readFileSync(INTEGRATION_PATH, "utf8").replace(/\r\n/g, "\n");
  const helperStart = src.indexOf("\n  function adminCustomerDirectoryFeedback(");
  const helperEnd = src.indexOf("\n  }", helperStart);
  const actionStart = src.indexOf('      if (action === "admin-customer-filter"');
  const actionEnd = src.indexOf('      if (action === "refresh-admin"', actionStart);
  assert.ok(helperStart !== -1 && helperEnd !== -1 && actionStart !== -1 && actionEnd !== -1, "Missing integration.js action/helper window");
  return { helperCode: src.slice(helperStart + 1, helperEnd + 4), actionCode: src.slice(actionStart, actionEnd) };
}

const SOURCES = loadActionSources();

function pickText(locale, vi, en, zh) {
  const norm = String(locale || "vi").trim().toLowerCase();
  if (norm === "en" || norm.startsWith("en-") || norm.startsWith("en_")) return en || vi;
  if (norm === "zh" || norm.startsWith("zh-") || norm.startsWith("zh_")) return zh || en || vi;
  return vi;
}

function cloneHost(val) {
  if (val === null || typeof val !== "object") return val;
  return Array.isArray(val) ? val.map(cloneHost) : Object.fromEntries(Object.entries(val).map(([k, v]) => [k, cloneHost(v)]));
}

function createHarness(opts = {}) {
  const locale = opts.locale ?? "vi";
  const rec = { busy: [], toasts: [], merges: [], hydrates: [], api: [], modText: [] };
  const defaultDir = { filters: { q: "old", status: "active" }, pagination: { offset: 10 }, customer: { id: "cust-default-9" } };
  const state = {
    session: { authenticated: opts.authenticated ?? true },
    adminCustomerDirectory: opts.directoryState !== undefined ? opts.directoryState : defaultDir,
    adminCustomerSafetyModal: opts.safetyModal ?? null,
  };
  const win = {
    TOANAASI18n: opts.withoutI18n ? null : { getLocale: () => locale },
    TOANAASAdminCustomerDirectory: (opts.hasModule ?? true)
      ? {
          text: (vi, en, zh) => { rec.modText.push([vi, en, zh]); return pickText(locale, vi, en, zh); },
          emptyState: () => ({ filters: { q: "", status: "all" }, pagination: { offset: 0 } }),
        }
      : null,
  };
  const sandbox = {
    window: win,
    base: () => state,
    setActionBusy: (action, route, busy) => rec.busy.push([action, route, busy]),
    toast: (msg) => rec.toasts.push(msg),
    merge: (patch) => { const p = cloneHost(patch); rec.merges.push(p); Object.assign(state, p); },
    hydrateAdminCustomerDirectory: async (route, filter, offset) => {
      rec.hydrates.push({ route, filter: cloneHost(filter), offset });
      if (opts.hydrateError) throw new Error(opts.hydrateError);
      return opts.hydrateResult !== undefined ? opts.hydrateResult : true;
    },
    api: async (urlPath, reqOpts) => {
      const body = reqOpts && reqOpts.body ? JSON.parse(reqOpts.body) : null;
      rec.api.push({ path: urlPath, method: reqOpts?.method, headers: cloneHost(reqOpts?.headers), body });
      if (opts.apiError) throw new Error(opts.apiError);
      return opts.apiResponse !== undefined ? opts.apiResponse : { ok: true };
    },
  };
  const script = `${SOURCES.helperCode}\nasync function dispatchAction(action, fields, detail, event, route) {\n${SOURCES.actionCode}\n}\n({ dispatchAction, adminCustomerDirectoryFeedback })`;
  const exported = vm.runInNewContext(script, sandbox);
  return { dispatch: (action, fields = {}, detail = {}, event = null, route) => exported.dispatchAction(action, fields, detail, event, route), feedback: exported.adminCustomerDirectoryFeedback, ...rec };
}

function makeFormEvent(accountId, reason, includeInput = true) {
  const form = { dataset: accountId !== undefined ? { accountId } : {}, querySelector: (sel) => (sel === 'input[name="reason"]' && includeInput ? { value: reason } : null) };
  return { target: { closest: (sel) => (sel === "form" ? form : null) } };
}

function assertBusy(busyCalls, action, route) {
  assert.deepEqual(busyCalls, [[action, route, true], [action, route, false]]);
}

async function captureErrMsg(promise) {
  let caught;
  await assert.rejects(promise, (err) => { caught = err; return true; });
  return caught.message;
}

async function assertAllLocales(expectedTriple, fnPerLocale) {
  const seen = [];
  for (let i = 0; i < LOCALES.length; i += 1) {
    const got = await fnPerLocale(LOCALES[i]);
    assert.equal(got, expectedTriple[i]);
    seen.push(got);
  }
  assert.equal(new Set(seen).size, 3);
}

async function assertPrecheckRejects(expectedTriple, opts, invoke) {
  await assertAllLocales(expectedTriple, async (locale) => {
    const h = createHarness({ ...opts, locale });
    const msg = await captureErrMsg(invoke(h));
    assert.deepEqual([h.busy.length, h.api.length, h.hydrates.length], [0, 0, 0]);
    return msg;
  });
}

async function assertApiFailModes({ action, fields = {}, event = null, route, fallbackTriple, apiFailRes = { ok: false }, arbMsg, rejMsg }) {
  const arbH = createHarness({ apiResponse: { ok: false, message: arbMsg } });
  assert.equal(await captureErrMsg(arbH.dispatch(action, fields, {}, event, route)), arbMsg);
  assert.deepEqual([arbH.toasts.length, arbH.merges.length, arbH.hydrates.length], [0, 0, 0]);
  assertBusy(arbH.busy, action, route);
  await assertAllLocales(fallbackTriple, async (locale) => {
    const h = createHarness({ locale, apiResponse: apiFailRes });
    const msg = await captureErrMsg(h.dispatch(action, fields, {}, event, route));
    assertBusy(h.busy, action, route);
    return msg;
  });
  const rejH = createHarness({ apiError: rejMsg });
  assert.equal(await captureErrMsg(rejH.dispatch(action, fields, {}, event, route)), rejMsg);
  assertBusy(rejH.busy, action, route);
}

test("adminCustomerDirectoryFeedback uses module.text and falls back to active i18n locale", async () => {
  await assertAllLocales(["VI", "EN", "ZH"], async (locale) => {
    const h = createHarness({ locale });
    const out = h.feedback("VI", "EN", "ZH");
    assert.equal(h.modText.length, 1);
    return out;
  });
  for (const [locale, expected] of [["vi", "VI"], ["en-US", "EN"], ["zh_TW", "ZH"]]) {
    assert.equal(createHarness({ locale, hasModule: false }).feedback("VI", "EN", "ZH"), expected);
  }
  assert.equal(createHarness({ hasModule: false, withoutI18n: true }).feedback("VI", "EN", "ZH"), "VI");
  await assertPrecheckRejects(EXPECTED.listNotReady, { hasModule: false }, (h) => h.dispatch("admin-customer-refresh", {}, {}, null, "/admin/customers"));
});

test("list filter/clear/page/refresh enforce auth, transmit state, manage busy/finally, and localize feedback", async () => {
  await assertPrecheckRejects(EXPECTED.listAuth, { authenticated: false }, (h) => h.dispatch("admin-customer-filter", { q: "x" }, {}, null, "/admin/customers"));
  const specs = [
    ["admin-customer-filter", { q: "a".repeat(130), status: "banned" }, {}, undefined, { q: "a".repeat(120), status: "banned" }, 0, EXPECTED.filterOk],
    ["admin-customer-clear", { q: "x", status: "banned" }, {}, undefined, { q: "", status: "all" }, 0, EXPECTED.clearOk],
    ["admin-customer-page", {}, { portalOffset: 40 }, undefined, { q: "old", status: "active" }, 40, EXPECTED.pageOk],
    ["admin-customer-page", { __offset: 20 }, {}, null, { q: "", status: "all" }, 20, EXPECTED.pageOk],
    ["admin-customer-refresh", {}, {}, undefined, { q: "old", status: "active" }, 10, EXPECTED.refreshOk],
  ];
  for (const [action, fields, detail, directoryState, expFilter, expOffset, expToast] of specs) {
    await assertAllLocales(expToast, async (locale) => {
      const h = createHarness({ locale, directoryState });
      await h.dispatch(action, fields, detail, null, "/admin/customers");
      assert.deepEqual(h.hydrates, [{ route: "/admin/customers", filter: expFilter, offset: expOffset }]);
      assertBusy(h.busy, action, "/admin/customers");
      return h.toasts[0];
    });
  }
  await assertAllLocales(EXPECTED.listLoadFail, async (locale) => {
    const h = createHarness({ locale, hydrateResult: false });
    const msg = await captureErrMsg(h.dispatch("admin-customer-refresh", {}, {}, null, "/admin/customers"));
    assertBusy(h.busy, "admin-customer-refresh", "/admin/customers");
    assert.equal(h.toasts.length, 0);
    return msg;
  });
  const hErr = createHarness({ hydrateError: "Hydrate failed 500" });
  assert.equal(await captureErrMsg(hErr.dispatch("admin-customer-filter", {}, {}, null, "/admin/customers")), "Hydrate failed 500");
  assertBusy(hErr.busy, "admin-customer-filter", "/admin/customers");
});

test("create modal and create action validate auth/email, capture payload, handle rejections, and update state", async () => {
  const modalH = createHarness();
  await modalH.dispatch("admin-customer-create-open");
  await modalH.dispatch("admin-customer-create-close");
  assert.deepEqual(modalH.merges, [{ adminCustomerCreateOpen: true }, { adminCustomerCreateOpen: false }]);

  await assertPrecheckRejects(EXPECTED.createAuth, { authenticated: false }, (h) => h.dispatch("admin-customer-create", { email: "a@b.co" }));
  for (const badEmail of ["", "missing-at-domain"]) {
    await assertPrecheckRejects(EXPECTED.createBadEmail, {}, (h) => h.dispatch("admin-customer-create", { email: badEmail }));
  }
  const fullH = createHarness();
  await fullH.dispatch("admin-customer-create", { email: "  Alice.Admin@Example.COM ", display_name: "  Nguyễn Văn A  ", role: "  staff  ", password: "  Secr3t!  ", canonical_user_id: "  canon-77  " });
  assert.deepEqual(fullH.api, [{
    path: "/api/v1/admin/customers", method: "POST", headers: { "Content-Type": "application/json" },
    body: { email: "alice.admin@example.com", display_name: "Nguyễn Văn A", role: "staff", is_active: true, password: "Secr3t!", canonical_user_id: "canon-77" },
  }]);
  assert.deepEqual(fullH.merges, [{ adminCustomerCreateOpen: false }]);
  assert.deepEqual(fullH.hydrates, [{ route: "/admin/customers", filter: { q: "old", status: "active" }, offset: 0 }]);
  assertBusy(fullH.busy, "admin-customer-create", undefined);

  await assertAllLocales(EXPECTED.createOk, async (locale) => {
    const h = createHarness({ locale });
    await h.dispatch("admin-customer-create", { email: "min@example.com", display_name: "Min" }, {}, null, "/admin/customers");
    assert.deepEqual(h.api[0].body, { email: "min@example.com", display_name: "Min", role: "user", is_active: true });
    assertBusy(h.busy, "admin-customer-create", "/admin/customers");
    return h.toasts[0];
  });
  await assertApiFailModes({ action: "admin-customer-create", fields: { email: "x@y.com" }, route: "/admin/customers", fallbackTriple: EXPECTED.createFail, arbMsg: "Arbitrary create error: dup_409", rejMsg: "POST socket dropped" });
});

test("ban and unban modals/submits validate reason, transmit exact PATCH payload, preserve arbitrary messages, and clear busy", async () => {
  const modalH = createHarness();
  await modalH.dispatch("admin-customer-ban-open", {}, { accountId: "  acct-7  " });
  await modalH.dispatch("admin-customer-unban-open", {}, {});
  await modalH.dispatch("admin-customer-safety-close");
  assert.deepEqual(modalH.merges, [{ adminCustomerSafetyModal: { mode: "ban", accountId: "acct-7" } }, { adminCustomerSafetyModal: { mode: "unban", accountId: "cust-default-9" } }, { adminCustomerSafetyModal: null }]);
  const safetySpecs = [
    { kind: "ban", submit: "admin-customer-ban-submit", empty: EXPECTED.banEmpty, fail: EXPECTED.banFail, ok: EXPECTED.banOk, res: { ok: false } },
    { kind: "unban", submit: "admin-customer-unban-submit", empty: EXPECTED.unbanEmpty, fail: EXPECTED.unbanFail, ok: EXPECTED.unbanOk, res: null },
  ];
  for (const spec of safetySpecs) {
    for (const [reason, hasInput] of [["   ", true], ["", false]]) {
      await assertPrecheckRejects(spec.empty, {}, (h) => h.dispatch(spec.submit, {}, {}, makeFormEvent("acct-1", reason, hasInput), "/admin/customers/acct-1"));
    }
    await assertAllLocales(spec.ok, async (locale) => {
      const h = createHarness({ locale });
      await h.dispatch(spec.submit, {}, {}, makeFormEvent("cust/42?x=1", "  Policy reason #9  "));
      assert.deepEqual(h.api, [{ path: "/admin/customers/cust%2F42%3Fx%3D1", method: "PATCH", headers: { "Content-Type": "application/json" }, body: { action: spec.kind, reason: "Policy reason #9" } }]);
      assert.deepEqual(h.merges, [{ adminCustomerSafetyModal: null }]);
      assert.deepEqual(h.hydrates, [{ route: "/admin/customers/cust/42?x=1", filter: undefined, offset: undefined }]);
      assertBusy(h.busy, spec.submit, undefined);
      return h.toasts[0];
    });
    const arbOkH = createHarness({ safetyModal: { mode: spec.kind, accountId: "modal-acct-8" }, apiResponse: { ok: true, message: `Arbitrary ${spec.kind} ok: ref-88` } });
    await arbOkH.dispatch(spec.submit, {}, {}, makeFormEvent(undefined, "Review passed"), "/admin/customers/modal-acct-8");
    assert.equal(arbOkH.api[0].path, "/admin/customers/modal-acct-8");
    assert.deepEqual(arbOkH.toasts, [`Arbitrary ${spec.kind} ok: ref-88`]);
    assertBusy(arbOkH.busy, spec.submit, "/admin/customers/modal-acct-8");
    await assertApiFailModes({ action: spec.submit, event: makeFormEvent("acct-2", "Need action"), route: "/admin/customers/acct-2", fallbackTriple: spec.fail, apiFailRes: spec.res, arbMsg: `Arbitrary ${spec.kind} fail: immutable`, rejMsg: `PATCH ${spec.kind} 502` });
  }
});
