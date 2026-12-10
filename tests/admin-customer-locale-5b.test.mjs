import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
import test from "node:test";

const MODULE_URL = new URL("../static/portal/admin-customer-directory.js", import.meta.url);
const MODULE_SOURCE = fs.readFileSync(MODULE_URL, "utf8");
const UUID_1 = "11111111-2222-4333-8444-555555555555";
const UUID_2 = "22222222-3333-4444-9555-666666666666";
const UUID_3 = "33333333-4444-4555-a666-777777777777";
const RAW_ERR = 'Server <script>alert("err")</script> & fail';
const LIST_PAGE = { layout: "admin-customer-directory", title: "TOAN AAS" };
const DETAIL_PAGE = { layout: "admin-customer-directory-detail", title: "TOAN AAS" };
const PAG_MID = { limit: 25, offset: 25, returned: 3, has_more: true, next_offset: 50 };

const esc = (v) => String(v == null ? "" : v)
  .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

const stripTags = (html) => String(html || "").replace(/<[^>]+>/g, " ")
  .replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<")
  .replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'")
  .replace(/\s+/g, " ").trim();

function loadDirectoryModule(initialLocale = "vi", includeI18n = true) {
  let locale = initialLocale;
  const windowObj = includeI18n ? { TOANAASI18n: { getLocale: () => locale, setLocale: (n) => { locale = n; } } } : {};
  const sandbox = vm.createContext({ window: windowObj, URLSearchParams });
  vm.runInContext(MODULE_SOURCE, sandbox, { filename: "admin-customer-directory.js" });
  return { mod: sandbox.window.TOANAASAdminCustomerDirectory, windowObj, setLocale: (n) => { locale = n; } };
}

const helpers = {
  safeText: esc,
  badge: (s) => `<span class="portal-badge portal-badge--success">${esc(s)}</span>`,
  renderHero: (p) => `<header class="portal-hero"><h1>${esc((p && p.title) || "TOAN AAS")}</h1></header>`,
  renderEmpty: (t, m) => `<div class="portal-empty"><h2>${esc(t)}</h2><p>${esc(m)}</p></div>`
};

const baseState = (over = {}) => ({
  items: [], customer: null, filters: { q: "", status: "all" },
  pagination: { limit: 25, offset: 0, returned: 0, has_more: false, next_offset: null },
  readState: "ready", error: "", ...over
});

function makeRawList() {
  return {
    source: "web_accounts_redacted", returned: 3, limit: 25, offset: 25, has_more: true, next_offset: 50,
    filters: { q: 'q" onclick="x()<tag>', status: "active" },
    customers: [
      { id: UUID_1, display_name: "Minh <img src=x onerror=alert(1)>", email: "minh+one@example.com",
        account_type: "standard", role: "admin", role_label: "admin", status: "active",
        password_login_enabled: true, telegram_linked: false,
        profile: { locale: "vi", timezone: "Asia/Ho_Chi_Minh<tag>", avatar_style: "clean-ring&<svg>" },
        created_at: "2026-01-10T08:00:00Z", updated_at: "2026-01-11T09:30:00Z" },
      { id: UUID_2, display_name: "Lan & Co", email: "", account_type: "telegram",
        role: "support_operator", role_label: 'Lead <script>alert("role")</script>', status: "locked",
        password_login_enabled: false, telegram_linked: true,
        profile: { locale: "en", timezone: "UTC", avatar_style: "mono-01" },
        created_at: "2026-02-01T10:00:00Z", updated_at: "2026-02-02T11:00:00Z" },
      { id: UUID_3, display_name: "Chen", email: "chen<tag>@example.com", account_type: "oauth_only",
        role: "other", role_label: "VIP Partner", status: "active",
        password_login_enabled: false, telegram_linked: false,
        profile: { locale: "zh", timezone: "Asia/Shanghai", avatar_style: "mono-02" },
        created_at: "2026-03-05T12:00:00Z", updated_at: "2026-03-06T13:00:00Z" }
    ]
  };
}

function assertLocaleOutput(html, locale, mode) {
  const visible = stripTags(html);
  assert.ok(visible.length > 10, `${mode}/${locale} rendered empty text`);
  assert.doesNotMatch(visible, /\b(redaction|alias|uuid)\b/i, `${mode}/${locale} leaked technical term`);
  if (locale === "vi" || locale === "zh") assert.doesNotMatch(visible, /\bavatar\b/i, `${mode}/${locale} leaked technical term`);
  if (locale === "vi") {
    if (mode !== "detail") assert.match(visible, /khách hàng/i);
    return;
  }
  assert.doesNotMatch(visible, /khách hàng|Đang nạp|Không thể nạp|Không tìm thấy|Tài khoản|Quay lại danh sách|Làm mới/i);
  if (locale === "en") {
    if (mode === "loading") assert.match(visible, /loading/i);
    else if (mode !== "detail") assert.match(visible, /customers?/i);
  } else if (locale === "zh") {
    assert.match(visible, /[\u4e00-\u9fff]/);
    if (mode !== "detail") assert.match(visible, /客户/);
  }
}

function accountTypeText(html, code) {
  const re = new RegExp(`<([a-z0-9]+)\\b[^>]*\\bdata-account-type=["']${code}["'][^>]*>([\\s\\S]*?)<\\/\\1>`, "i");
  const match = html.match(re);
  assert.ok(match, `missing data-account-type="${code}"`);
  return stripTags(match[2]);
}

test("module line budget, frozen API, optional text helper, and normalizer immutability", () => {
  assert.ok(MODULE_SOURCE.trimEnd().split(/\r?\n/).length <= 300, "module exceeds 300 lines");
  const env = loadDirectoryModule("vi");
  assert.equal(Object.isFrozen(env.mod), true);
  const rawList = makeRawList();
  const normListVi = env.mod.normalizeList(rawList);
  const normDetailVi = env.mod.normalizeDetail({ source: "web_accounts_redacted", customer: rawList.customers[0] });
  env.setLocale("en");
  assert.deepStrictEqual(normListVi, env.mod.normalizeList(rawList));
  assert.deepStrictEqual(normDetailVi, env.mod.normalizeDetail({ source: "web_accounts_redacted", customer: rawList.customers[0] }));
  env.setLocale("zh");
  assert.deepStrictEqual(normListVi, env.mod.normalizeList(rawList));
  const ctx = { adminCustomerDirectory: baseState({ items: normListVi.customers, customer: normDetailVi.customer, filters: normListVi.filters, pagination: PAG_MID }) };
  const beforeCtx = JSON.stringify(ctx);
  const beforeRaw = JSON.stringify(rawList);
  for (const loc of ["vi", "en", "zh"]) {
    env.setLocale(loc);
    env.mod.render(LIST_PAGE, ctx, helpers);
    env.mod.render(DETAIL_PAGE, ctx, helpers);
  }
  assert.equal(JSON.stringify(ctx), beforeCtx);
  assert.equal(JSON.stringify(rawList), beforeRaw);
  if (typeof env.mod.text === "function") {
    env.setLocale("vi"); assert.equal(env.mod.text("V", "E", "Z"), "V");
    env.setLocale("en"); assert.equal(env.mod.text("V", "E", "Z"), "E");
    env.setLocale("zh"); assert.equal(env.mod.text("V", "E", "Z"), "Z");
    env.setLocale("fr"); assert.equal(env.mod.text("V", "E", "Z"), "V");
  }
});

test("same-module switching across 3 locales and list/detail/loading/error/empty/busy", () => {
  const env = loadDirectoryModule("vi");
  const norm = env.mod.normalizeList(makeRawList());
  const scenarios = [
    ["list", LIST_PAGE, baseState({ items: norm.customers, filters: norm.filters, pagination: PAG_MID })],
    ["detail", DETAIL_PAGE, baseState({ customer: norm.customers[1] })],
    ["loading", LIST_PAGE, baseState({ readState: "loading" })],
    ["loading", DETAIL_PAGE, baseState({ readState: "loading" })],
    ["error", LIST_PAGE, baseState({ readState: "error", error: RAW_ERR })],
    ["error", DETAIL_PAGE, baseState({ readState: "error", error: RAW_ERR })],
    ["empty", LIST_PAGE, baseState()],
    ["busy", LIST_PAGE, baseState({ items: norm.customers, filters: norm.filters, pagination: PAG_MID, readState: "loading" })]
  ];
  for (const [mode, page, dirState] of scenarios) {
    const outputs = {};
    for (const loc of ["vi", "en", "zh"]) {
      env.setLocale(loc);
      outputs[loc] = env.mod.render(page, { adminCustomerDirectory: dirState }, helpers);
      assertLocaleOutput(outputs[loc], loc, mode);
    }
    assert.notEqual(outputs.vi, outputs.en, `${mode}: vi and en matched`);
    assert.notEqual(outputs.vi, outputs.zh, `${mode}: vi and zh matched`);
    assert.notEqual(outputs.en, outputs.zh, `${mode}: en and zh matched`);
  }
});

test("missing or incomplete TOANAASI18n falls back to Vietnamese", () => {
  const bare = loadDirectoryModule("en", false);
  const viExpected = bare.mod.render(LIST_PAGE, {}, helpers);
  assertLocaleOutput(viExpected, "vi", "loading");
  const env = loadDirectoryModule("en", true);
  assertLocaleOutput(env.mod.render(LIST_PAGE, {}, helpers), "en", "loading");
  delete env.windowObj.TOANAASI18n;
  assert.equal(env.mod.render(LIST_PAGE, {}, helpers), viExpected);
  env.windowObj.TOANAASI18n = {};
  assert.equal(env.mod.render(LIST_PAGE, {}, helpers), viExpected);
  env.windowObj.TOANAASI18n = { getLocale: () => "fr" };
  assert.equal(env.mod.render(LIST_PAGE, {}, helpers), viExpected);
});

test("table labels, ARIA, data-actions, offsets, disabled states, and links", () => {
  const env = loadDirectoryModule("vi");
  const norm = env.mod.normalizeList(makeRawList());
  const thByLoc = {}; const ariaByLoc = {}; const optByLoc = {};
  for (const loc of ["vi", "en", "zh"]) {
    env.setLocale(loc);
    const html = env.mod.render(LIST_PAGE, { adminCustomerDirectory: baseState({ items: norm.customers, filters: norm.filters, pagination: PAG_MID }) }, helpers);
    const secAria = html.match(/<section\b[^>]*\baria-label="([^"]+)"[^>]*>/);
    const divAria = html.match(/<div\b(?=[^>]*\brole="region")(?=[^>]*\baria-label="([^"]+)")[^>]*>/);
    assert.ok(secAria && divAria);
    ariaByLoc[loc] = [secAria[1], divAria[1]];
    assert.match(html, /<label\b[^>]*\bfor="cust-filter-q"[^>]*>[\s\S]*?<\/label>[\s\S]*<input[^>]*id="cust-filter-q"/);
    assert.match(html, /<label\b[^>]*\bfor="cust-filter-st"[^>]*>[\s\S]*?<\/label>[\s\S]*<select[^>]*id="cust-filter-st"/);
    assert.match(html, /<option\b(?=[^>]*\bvalue="active")(?=[^>]*\bselected)[^>]*>/);
    optByLoc[loc] = [...html.matchAll(/<option\b[^>]*>([\s\S]*?)<\/option>/g)].map((m) => stripTags(m[1]));
    for (const act of ["admin-customer-filter", "admin-customer-clear", "admin-customer-create-open", "admin-customer-page", "admin-customer-refresh"]) {
      assert.match(html, new RegExp(`data-portal-action="${act}"`));
    }
    assert.match(html, /<button\b(?=[^>]*\bdata-portal-action="admin-customer-page")(?=[^>]*\bdata-portal-offset="0")(?![^>]*\bdisabled\b)[^>]*>/);
    assert.match(html, /<button\b(?=[^>]*\bdata-portal-action="admin-customer-page")(?=[^>]*\bdata-portal-offset="50")(?![^>]*\bdisabled\b)[^>]*>/);
    assert.match(html, new RegExp(`href="/admin/customers/${UUID_1}"`));
    thByLoc[loc] = [...html.matchAll(/<th\b[^>]*\bscope="col"[^>]*>([\s\S]*?)<\/th>/g)].map((m) => stripTags(m[1]));
    assert.equal(thByLoc[loc].length, 8);
  }
  assert.notDeepEqual(thByLoc.vi, thByLoc.en); assert.notDeepEqual(thByLoc.en, thByLoc.zh);
  assert.notDeepEqual(ariaByLoc.vi, ariaByLoc.en); assert.notDeepEqual(ariaByLoc.en, ariaByLoc.zh);
  assert.notDeepEqual(optByLoc.vi, optByLoc.en); assert.notDeepEqual(optByLoc.en, optByLoc.zh);
  const edgeHtml = env.mod.render(LIST_PAGE, { adminCustomerDirectory: baseState({ items: norm.customers }) }, helpers);
  assert.match(edgeHtml, /<button\b(?=[^>]*\bdata-portal-offset="0")(?=[^>]*\bdisabled\b)[^>]*>/);
  assert.match(edgeHtml, /<button\b(?=[^>]*\bdata-portal-offset="25")(?=[^>]*\bdisabled\b)[^>]*>/);
  const busyHtml = env.mod.render(LIST_PAGE, { adminCustomerDirectory: baseState({ items: norm.customers, pagination: PAG_MID, readState: "loading" }) }, helpers);
  for (const pat of [/id="cust-filter-q"/, /id="cust-filter-st"/, /type="submit"/, /data-portal-action="admin-customer-clear"/, /data-portal-action="admin-customer-create-open"/, /data-portal-action="admin-customer-refresh"/, /data-portal-offset="0"/, /data-portal-offset="50"/]) {
    assert.match(busyHtml, new RegExp(`<[a-z]+\\b(?=[^>]*${pat.source})(?=[^>]*\\bdisabled\\b)[^>]*>`));
  }
  assert.match(env.mod.render(DETAIL_PAGE, { adminCustomerDirectory: baseState({ customer: norm.customers[0] }) }, helpers), /href="\/admin\/customers"/);
  assert.match(env.mod.render(DETAIL_PAGE, { adminCustomerDirectory: baseState({ readState: "loading" }) }, helpers), /aria-busy="true"/);
});

test("account_type translations preserve data-account-type and arbitrary fields remain exact escaped", () => {
  const env = loadDirectoryModule("vi");
  const norm = env.mod.normalizeList(makeRawList());
  const stdLabels = {}; const oauthLabels = {};
  for (const loc of ["vi", "en", "zh"]) {
    env.setLocale(loc);
    const listHtml = env.mod.render(LIST_PAGE, { adminCustomerDirectory: baseState({ items: norm.customers, filters: norm.filters, pagination: PAG_MID }) }, helpers);
    stdLabels[loc] = accountTypeText(listHtml, "standard");
    assert.ok(accountTypeText(listHtml, "telegram").length > 0);
    oauthLabels[loc] = accountTypeText(listHtml, "oauth_only");
    assert.doesNotMatch(stripTags(listHtml), /\boauth_only\b/i);
    assert.ok(listHtml.includes(esc(norm.customers[0].display_name)) && listHtml.includes(esc(norm.customers[2].email)));
    assert.ok(listHtml.includes(esc(norm.customers[1].role_label)) && listHtml.includes(esc(norm.filters.q)));
    const detHtml = env.mod.render(DETAIL_PAGE, { adminCustomerDirectory: baseState({ customer: norm.customers[0] }) }, helpers);
    assert.match(detHtml, /data-account-type="standard"/);
    assert.ok(detHtml.includes(UUID_1) && detHtml.includes(esc(norm.customers[0].profile.timezone)) && detHtml.includes(esc(norm.customers[0].profile.avatar_style)));
    const detOauthHtml = env.mod.render(DETAIL_PAGE, { adminCustomerDirectory: baseState({ customer: norm.customers[2] }) }, helpers);
    assert.match(detOauthHtml, /data-account-type="oauth_only"/);
    assert.doesNotMatch(stripTags(detOauthHtml), /\boauth_only\b/i);
    const errHtml = env.mod.render(DETAIL_PAGE, { adminCustomerDirectory: baseState({ readState: "error", error: RAW_ERR }) }, helpers);
    assert.ok(errHtml.includes(esc(RAW_ERR)));
    assert.doesNotMatch(listHtml + detHtml + detOauthHtml + errHtml, /<script>|<img src=x/i);
  }
  assert.notEqual(stdLabels.vi, stdLabels.en); assert.notEqual(stdLabels.vi, stdLabels.zh); assert.notEqual(stdLabels.en, stdLabels.zh);
  assert.notEqual(oauthLabels.vi, oauthLabels.zh); assert.notEqual(oauthLabels.en, oauthLabels.zh);
  const xssIdHtml = env.mod.render(DETAIL_PAGE, { adminCustomerDirectory: baseState({ customer: { ...norm.customers[0], id: 'id"<script>x</script>' } }) }, helpers);
  assert.ok(xssIdHtml.includes(esc('id"<script>x</script>')));
  assert.doesNotMatch(xssIdHtml, /<script>/i);
});

test("translates fixed other role label in en/zh and escapes arbitrary labels", () => {
  const xssRole = 'Ops <script>x</script> & "vip"';
  for (const [loc, expected] of [["en", "Other role"], ["zh", "其他角色"]]) {
    const env = loadDirectoryModule(loc), raw = makeRawList();
    Object.assign(raw.customers[0], { role: "other", role_label: "Vai trò khác" });
    raw.customers[2].role_label = xssRole;
    const norm = env.mod.normalizeList(raw);
    assert.equal(norm.customers[0].role_label, "Vai trò khác");
    const listHtml = env.mod.render(LIST_PAGE, { adminCustomerDirectory: baseState({ items: norm.customers, pagination: PAG_MID }) }, helpers);
    const detailHtml = env.mod.render(DETAIL_PAGE, { adminCustomerDirectory: baseState({ customer: norm.customers[0] }) }, helpers);
    const xssDetail = env.mod.render(DETAIL_PAGE, { adminCustomerDirectory: baseState({ customer: norm.customers[2] }) }, helpers);
    assert.ok(stripTags(listHtml).includes(expected) && !stripTags(listHtml).includes("Vai trò khác"));
    assert.ok(stripTags(detailHtml).includes(expected) && !stripTags(detailHtml).includes("Vai trò khác"));
    assert.ok((listHtml.includes('data-account-role="other"') || detailHtml.includes('data-account-role="other"')) && !/data-account-role="(?:Other role|其他角色|Vai trò khác)"/.test(listHtml + detailHtml));
    assert.ok(listHtml.includes(esc(xssRole)) && xssDetail.includes(esc(xssRole)) && !/<script>/i.test(listHtml + detailHtml + xssDetail));
  }
});
