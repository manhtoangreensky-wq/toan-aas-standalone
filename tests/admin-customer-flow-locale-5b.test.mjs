import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const VI_RE = /[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const CJK_RE = /[\u4e00-\u9fff]/;

function readRepoFile(relPath) {
  return fs.readFileSync(path.join(REPO_ROOT, relPath), "utf8").replace(/\r\n/g, "\n");
}

function extractFunction(source, name) {
  const start = source.indexOf(`\n  function ${name}(`);
  assert.notEqual(start, -1, `Missing function ${name} in portal.js`);
  const end = source.indexOf("\n  }", start);
  assert.notEqual(end, -1, `Missing closing brace for ${name} in portal.js`);
  return source.slice(start + 1, end + 4);
}

function extractRouteShim(source, fnName) {
  const fullFn = extractFunction(source, fnName);
  const detailIdx = fullFn.indexOf("if (isAdminCustomerDirectoryDetailPath(path))");
  assert.notEqual(detailIdx, -1, `Missing customer detail branch in ${fnName}`);
  const branchEnd = fullFn.indexOf("\n    }", detailIdx);
  assert.notEqual(branchEnd, -1, `Missing detail branch close in ${fnName}`);
  const head = fullFn.slice(0, branchEnd + 6);
  assert.ok(head.includes('"/admin/customers"'), `Missing customer list branch in ${fnName}`);
  return `${head}\n    return fallback;\n  }`;
}

function loadPortalRuntime() {
  const win = { URLSearchParams, console };
  const context = vm.createContext({ window: win, URLSearchParams, console });
  for (const mod of ["static/portal/portal-i18n.js", "static/portal/admin-customer-directory.js"]) {
    vm.runInContext(readRepoFile(mod), context, { filename: mod });
  }
  assert.ok(typeof win.TOANAASI18n?.setLocale === "function" && typeof win.TOANAASI18n?.getLocale === "function" && typeof win.TOANAASI18n?.t === "function");
  assert.equal(typeof win.TOANAASAdminCustomerDirectory?.text, "function");
  const portalSource = readRepoFile("static/portal/portal.js");
  const helpers = [
    'function safeText(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/\'/g, "&#39;"); }',
    "function uiText(k, f, p) { return window.TOANAASI18n.t(k, p, window.TOANAASI18n.getLocale()) || f; }",
    'function normalizePath(v) { return String(v || "").split("?")[0].replace(/\\/+$/, "") || "/"; }',
    'function displayPageTitle(page) { return (page && page.title) || "fallback"; }',
  ].join("\n");
  const fns = ["adminCustomerDirectoryText", "isAdminCustomerDirectoryDetailPath", "adminCustomer360Text", "renderAdminCustomerCreateModal", "renderAdminCustomerSafetyModal", "renderAdminCustomer360Sections"].map((n) => extractFunction(portalSource, n));
  fns.push(extractRouteShim(portalSource, "localizedPageTitle"), extractRouteShim(portalSource, "localizedPageDescription"));
  vm.runInContext(`${helpers}\n${fns.join("\n\n")}`, context, { filename: "portal-extracted.js" });
  return { win, fn: context };
}

function matchOne(html, regex, label) {
  const m = regex.exec(html);
  assert.ok(m && m[1], `Missing ${label}`);
  return m[1].trim();
}

test("adminCustomerDirectoryText resolves 3 locales and missing-module fallback", () => {
  const { win, fn } = loadPortalRuntime();
  for (const [locale, expected] of [["vi", "VI nhãn"], ["en", "EN label"], ["zh", "ZH 标签"]]) {
    win.TOANAASI18n.setLocale(locale);
    assert.equal(fn.adminCustomerDirectoryText("VI nhãn", "EN label", "ZH 标签"), expected);
  }
  const saved = win.TOANAASAdminCustomerDirectory;
  try {
    delete win.TOANAASAdminCustomerDirectory;
    for (const [locale, expected] of [["vi", "VI nhãn"], ["en", "EN label"], ["zh", "ZH 标签"]]) {
      win.TOANAASI18n.setLocale(locale);
      assert.equal(fn.adminCustomerDirectoryText("VI nhãn", "EN label", "ZH 标签"), expected);
    }
    win.TOANAASI18n.setLocale("en");
    assert.equal(fn.adminCustomerDirectoryText("VI gốc", null, "ZH"), "VI gốc");
    win.TOANAASI18n.setLocale("zh");
    assert.equal(fn.adminCustomerDirectoryText("VI gốc", "EN", undefined), "VI gốc");
  } finally {
    win.TOANAASAdminCustomerDirectory = saved;
    win.TOANAASI18n.setLocale("vi");
  }
});

test("isAdminCustomerDirectoryDetailPath validates UUID versions 1-5 and variants 8/9/a/b", () => {
  const { fn } = loadPortalRuntime();
  for (const p of [
    "/admin/customers/11111111-1111-1111-8111-111111111111", "/admin/customers/22222222-2222-2222-9222-222222222222",
    "/admin/customers/33333333-3333-3333-a333-333333333333", "/admin/customers/44444444-4444-4444-b444-444444444444",
    "/admin/customers/55555555-5555-5555-A555-555555555555",
  ]) assert.equal(fn.isAdminCustomerDirectoryDetailPath(p), true, p);
  for (const p of [
    "/admin/customers", "/admin/customers/", "/admin/customers/not-a-uuid",
    "/admin/customers/00000000-0000-0000-8000-000000000000", "/admin/customers/66666666-6666-6666-8666-666666666666",
    "/admin/customers/77777777-7777-7777-8777-777777777777", "/admin/customers/44444444-4444-4444-0444-444444444444",
    "/admin/customers/44444444-4444-4444-7444-444444444444", "/admin/customers/44444444-4444-4444-c444-444444444444",
    "/admin/customers/44444444-4444-4444-f444-444444444444", "/admin/customers/44444444-4444-4444-8444-444444444444/",
    "/admin/customers/44444444-4444-4444-8444-444444444444/extra", null, undefined, 123,
  ]) assert.equal(fn.isAdminCustomerDirectoryDetailPath(p), false, String(p));
});

test("localizedPageTitle and localizedPageDescription handle customer routes and preserve fallback", () => {
  const { win, fn } = loadPortalRuntime();
  const detailPath = "/admin/customers/44444444-4444-4444-8444-444444444444";
  for (const [locale, listTitle, detailTitle, listDesc, detailDesc] of [
    ["vi", "Khách hàng", "Thông tin khách hàng", "Tìm và quản lý tài khoản khách hàng.", "Xem thông tin và hoạt động của khách hàng."],
    ["en", "Customers", "Customer details", "Find and manage customer accounts.", "View customer information and activity."],
    ["zh", "客户", "客户详情", "查找并管理客户账户。", "查看客户信息和活动。"],
  ]) {
    win.TOANAASI18n.setLocale(locale);
    assert.equal(fn.localizedPageTitle({ routePath: "/admin/customers/", title: "Orig" }, {}), listTitle);
    assert.equal(fn.localizedPageTitle({ path: detailPath, title: "Orig" }, {}), detailTitle);
    assert.equal(fn.localizedPageDescription({ path: "/admin/customers?tab=1", description: "OrigDesc" }), listDesc);
    assert.equal(fn.localizedPageDescription({ routePath: detailPath, description: "OrigDesc" }), detailDesc);
    assert.equal(fn.localizedPageTitle({ path: "/admin/customers/invalid-uuid", title: "InvalidTitle" }, {}), "InvalidTitle");
    assert.equal(fn.localizedPageDescription({ path: "/admin/customers/invalid-uuid", description: "KeepDesc" }), "KeepDesc");
    assert.equal(fn.localizedPageTitle({ path: "/admin/orders", title: "Orders" }, {}), "Orders");
    assert.equal(fn.localizedPageDescription({ path: "/admin/orders", description: "OrdersDesc" }), "OrdersDesc");
  }
});

test("renderAdminCustomerCreateModal verifies 3-locale title, labels, required, names, options, and actions", () => {
  const { win, fn } = loadPortalRuntime();
  const specs = [
    ["vi", "Quản trị khách hàng", "Thêm khách hàng mới", "Đóng", "Email đăng nhập", "Tên hiển thị", "Mật khẩu ban đầu", "Vai trò hệ thống", "Mã tài khoản Telegram liên kết", " (tùy chọn)", "Hủy bỏ", "Tạo khách hàng", ["Khách hàng", "Nhân viên hỗ trợ", "Quản lý hỗ trợ", "Quản trị viên"]],
    ["en", "Customer management", "Add new customer", "Close", "Sign-in email", "Display name", "Initial password", "System role", "Linked Telegram account ID", " (optional)", "Cancel", "Create customer", ["Customer", "Support agent", "Support manager", "Administrator"]],
    ["zh", "客户管理", "添加新客户", "关闭", "登录邮箱", "显示名称", "初始密码", "系统角色", "关联的 Telegram 账户 ID", "（可选）", "取消", "创建客户", ["客户", "支持人员", "支持经理", "管理员"]],
  ];
  for (const [locale, kicker, title, close, email, name, pass, role, cid, opt, cancel, submit, opts] of specs) {
    win.TOANAASI18n.setLocale(locale);
    const html = fn.renderAdminCustomerCreateModal({});
    for (const s of [
      "data-customer-create-modal", `<span class="portal-section-kicker">${kicker}</span>`,
      `<h2 id="customer-create-title" class="portal-card-title">${title}</h2>`,
      `data-portal-action="admin-customer-create-close" aria-label="${close}"`,
      'data-portal-form data-portal-action="admin-customer-create"', `<strong>${email} <span`,
      'id="new-cust-email" name="email" type="email" required', `<strong>${name}</strong>`,
      'id="new-cust-name" name="display_name" type="text"', `<strong>${pass}</strong>${opt}</label>`,
      'id="new-cust-password" name="password" type="password" minlength="6"', `<strong>${role}</strong></label>`,
      '<select class="portal-select" id="new-cust-role" name="role">',
      `<option value="user" selected>${opts[0]}</option>`, `<option value="operator">${opts[1]}</option>`,
      `<option value="support_manager">${opts[2]}</option>`, `<option value="admin">${opts[3]}</option>`,
      `<strong>${cid}</strong>${opt}</label>`, 'id="new-cust-cid" name="canonical_user_id" type="text"',
      `data-portal-action="admin-customer-create-close">${cancel}</button>`, `type="submit">${submit}</button>`,
    ]) assert.ok(html.includes(s), `Missing ${s} in ${locale}`);
    assert.equal(/id="new-cust-(?:password|cid)"[^>]*required/.test(html), false);
  }
});

test("renderAdminCustomerSafetyModal localizes ban/unban in 3 locales, omits is_active, and states consequences", () => {
  const { win, fn } = loadPortalRuntime();
  assert.equal(fn.renderAdminCustomerSafetyModal({}), "");
  const out = { ban: {}, unban: {} };
  for (const mode of ["ban", "unban"]) {
    for (const locale of ["vi", "en", "zh"]) {
      win.TOANAASI18n.setLocale(locale);
      const html = fn.renderAdminCustomerSafetyModal({ adminCustomerSafetyModal: { mode, accountId: 'acct-"1"<&>' } });
      assert.equal(html.includes("is_active"), false, `is_active leaked in ${mode}/${locale}`);
      assert.ok(html.includes(`data-portal-action="admin-customer-${mode}-submit"`));
      assert.ok(html.includes('data-account-id="acct-&quot;1&quot;&lt;&amp;&gt;"'));
      assert.ok(html.includes('id="safety-reason" name="reason" type="text" required minlength="2" maxlength="250"'));
      assert.ok(html.includes(mode === "ban" ? "portal-button--danger" : "portal-button--accent"));
      const fields = {
        kicker: matchOne(html, /<span class="portal-section-kicker">([^<]+)<\/span>/, "kicker"),
        title: matchOne(html, /<h2 id="cust-safety-title" class="portal-card-title">([^<]+)<\/h2>/, "title"),
        close: matchOne(html, /data-portal-action="admin-customer-safety-close" aria-label="([^"]+)">/, "close"),
        warning: matchOne(html, /<div class="portal-alert portal-alert--(?:warning|info)"[^>]*><p>([^<]+)<\/p><\/div>/, "warning"),
        reason: matchOne(html, /<label for="safety-reason"><strong>([^<]+)\s*<span/, "reason"),
        placeholder: matchOne(html, /id="safety-reason"[^>]*placeholder="([^"]+)"/, "placeholder"),
        cancel: matchOne(html, /data-portal-action="admin-customer-safety-close">([^<]+)<\/button>/, "cancel"),
        submit: matchOne(html, /<button class="portal-button portal-button--(?:danger|accent)" type="submit">([^<]+)<\/button>/, "submit"),
      };
      for (const [k, v] of Object.entries(fields)) assert.ok(!/\{[a-zA-Z0-9_]+\}/.test(v), `${mode}/${locale}/${k}`);
      const joined = fields.title + fields.warning + fields.reason + fields.submit;
      if (locale === "en") assert.ok(!VI_RE.test(joined) && !CJK_RE.test(joined), joined);
      else if (locale === "zh") assert.ok(CJK_RE.test(fields.title) && CJK_RE.test(fields.warning) && !VI_RE.test(joined), joined);
      else assert.ok(!CJK_RE.test(joined), joined);
      out[mode][locale] = fields;
    }
    for (const k of Object.keys(out[mode].vi)) {
      assert.notEqual(out[mode].vi[k], out[mode].en[k]); assert.notEqual(out[mode].vi[k], out[mode].zh[k]); assert.notEqual(out[mode].en[k], out[mode].zh[k]);
    }
  }
  const expectedWarnings = {
    ban: {
      vi: "Tài khoản sẽ bị khóa và mọi phiên đăng nhập hiện tại sẽ kết thúc. Thao tác này không khóa quyền truy cập Telegram.",
      en: "The account will be locked and all current sign-in sessions will end. This does not lock Telegram access.",
      zh: "账户将被锁定，所有当前登录会话都将结束。此操作不会锁定 Telegram 访问。",
    },
    unban: {
      vi: "Tài khoản sẽ được mở khóa. Khách hàng cần đăng nhập lại; các phiên đã kết thúc sẽ không được khôi phục.",
      en: "The account will be unlocked. The customer will need to sign in again; ended sessions will not be restored.",
      zh: "账户将被解锁。客户需要重新登录；已结束的会话不会恢复。",
    },
  };
  for (const mode of ["ban", "unban"]) {
    for (const locale of ["vi", "en", "zh"]) {
      assert.equal(out[mode][locale].warning, expectedWarnings[mode][locale], `unexpected warning for ${mode}/${locale}`);
    }
  }
});

test("renderAdminCustomer360Sections preserves raw role attr, localizes role labels/actions, and escapes XSS", () => {
  const { win, fn } = loadPortalRuntime();
  const headings = {}, banBtns = {}, unbanBtns = {};
  for (const [locale, mgrLabel, opLabel, reqFallback] of [
    ["vi", "Quản lý hỗ trợ", "Nhân viên hỗ trợ", "Yêu cầu hỗ trợ"],
    ["en", "Support manager", "Support agent", "Support request"],
    ["zh", "支持主管", "支持专员", "支持请求"],
  ]) {
    win.TOANAASI18n.setLocale(locale);
    const activeHtml = fn.renderAdminCustomer360Sections({ adminCustomerDirectory: {
      customer: { id: "cust-mgr", role: "support_manager", role_label: "Quản lý hỗ trợ", status: "active" },
      crm: { support: { recent_cases: [{ id: "c0", subject: "", state: "open", created_at: "2026-12-10" }] } },
    } });
    assert.ok(activeHtml.includes(`<dd class="portal-summary-value" data-account-role="support_manager">${mgrLabel}</dd>`));
    assert.ok(activeHtml.includes(`<strong>${reqFallback}</strong>`));
    banBtns[locale] = matchOne(activeHtml, /data-portal-action="admin-customer-ban-open" data-account-id="cust-mgr">([^<]+)<\/button>/, "banBtn");
    headings[locale] = [...activeHtml.matchAll(/<h2 class="portal-card-title">([^<]+)<\/h2>/g)].map((m) => m[1]);
    assert.equal(headings[locale].length, 5);
    const lockedHtml = fn.renderAdminCustomer360Sections({ adminCustomerDirectory: { customer: { id: "cust-op", role: "operator", role_label: "Nhân viên hỗ trợ", status: "locked" }, crm: {} } });
    assert.ok(lockedHtml.includes(`<dd class="portal-summary-value" data-account-role="operator">${opLabel}</dd>`));
    unbanBtns[locale] = matchOne(lockedHtml, /data-portal-action="admin-customer-unban-open" data-account-id="cust-op">([^<]+)<\/button>/, "unbanBtn");
  }
  for (let i = 0; i < 5; i += 1) { assert.notEqual(headings.vi[i], headings.en[i]); assert.notEqual(headings.vi[i], headings.zh[i]); assert.notEqual(headings.en[i], headings.zh[i]); }
  for (const m of [banBtns, unbanBtns]) { assert.notEqual(m.vi, m.en); assert.notEqual(m.vi, m.zh); assert.notEqual(m.en, m.zh); }
  win.TOANAASI18n.setLocale("en");
  const adminHtml = fn.renderAdminCustomer360Sections({ adminCustomerDirectory: { customer: { id: "cust-adm", role: "admin", role_label: "Quản trị viên", status: "active" }, crm: {} } });
  assert.ok(adminHtml.includes('<dd class="portal-summary-value" data-account-role="admin">Administrator</dd>'));
  assert.equal(adminHtml.includes("admin-customer-ban-open"), false);
  const selfHtml = fn.renderAdminCustomer360Sections({ adminCustomerDirectory: { customer: { id: "cust-self", role: "user", role_label: "Khách hàng", status: "active" }, crm: { account_safety: { is_self: true } } } });
  assert.equal(selfHtml.includes("admin-customer-ban-open"), false);
  const xssHtml = fn.renderAdminCustomer360Sections({ adminCustomerDirectory: {
    customer: { id: "cust-xss", role: 'custom_role"<img src=x>&', role_label: '<script>alert("role")</script> & \'x\'', status: "active" },
    crm: {
      support: { recent_cases: [{ id: "case-1", subject: '<svg onload="alert(1)"> & \'subj\'', state: "open", created_at: "2026-12-10T01:02:03Z" }] },
      audit_trail: { recent_events: [{ action: "ban", outcome: "ok", detail: '<b>bad</b> "quote" & \'aud\'', created_at: "2026-12-10T01:02:03Z" }] },
    },
  } });
  assert.ok(xssHtml.includes('data-account-role="custom_role&quot;&lt;img src=x&gt;&amp;"'));
  assert.ok(xssHtml.includes("&lt;script&gt;alert(&quot;role&quot;)&lt;/script&gt; &amp; &#39;x&#39;"));
  assert.ok(xssHtml.includes("<strong>&lt;svg onload=&quot;alert(1)&quot;&gt; &amp; &#39;subj&#39;</strong>"));
  assert.ok(xssHtml.includes("&lt;b&gt;bad&lt;/b&gt; &quot;quote&quot; &amp; &#39;aud&#39;"));
  assert.equal(xssHtml.includes("<script>") || xssHtml.includes("<svg ") || xssHtml.includes("<b>bad</b>"), false);
});
