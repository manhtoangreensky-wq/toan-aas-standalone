/*
 * Pure Web Admin Customer Directory UI Module
 * Frozen validator & semantic renderer for Web-native customer accounts.
 */
(function () {
  "use strict";

  const LIST_ROUTE = "/admin/customers";
  const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const ALLOWED_STATUSES = Object.freeze(["all", "active", "locked"]);
  const ALLOWED_ACCOUNT_TYPES = Object.freeze(["standard", "telegram", "oauth_only"]);
  const ALLOWED_ROLES = Object.freeze(["admin", "support_manager", "support_operator", "user", "other"]);

  function isUuid(val) {
    return typeof val === "string" && UUID_RE.test(val.trim());
  }

  function isRoute(path) {
    const raw = String(path || "").split("?")[0].replace(/\/+$/, "") || "/";
    if (raw === LIST_ROUTE) return true;
    if (raw.startsWith(LIST_ROUTE + "/")) {
      const seg = raw.slice(LIST_ROUTE.length + 1);
      return isUuid(seg);
    }
    return false;
  }

  function accountIdFromPath(path) {
    const raw = String(path || "").split("?")[0].replace(/\/+$/, "");
    if (raw.startsWith(LIST_ROUTE + "/")) {
      const seg = raw.slice(LIST_ROUTE.length + 1);
      if (isUuid(seg)) return seg.toLowerCase();
    }
    return "";
  }

  function emptyState() {
    return {
      items: [],
      customer: null,
      filters: { q: "", status: "all" },
      pagination: { limit: 25, offset: 0, returned: 0, has_more: false, next_offset: null },
      readState: "loading",
      error: ""
    };
  }

  function listPath(filters, offset) {
    const q = String((filters && filters.q) || "").slice(0, 120).trim();
    const st = (filters && filters.status && ALLOWED_STATUSES.includes(filters.status)) ? filters.status : "all";
    const off = Math.max(0, Math.min(10000, Number(offset) || 0));
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    params.set("status", st);
    params.set("limit", "25");
    params.set("offset", String(off));
    return `${LIST_ROUTE}?${params.toString()}`;
  }

  function detailPath(id) {
    if (!isUuid(id)) throw new Error("Mã khách hàng không hợp lệ");
    return `${LIST_ROUTE}/${id.trim().toLowerCase()}`;
  }

  function checkExactKeys(obj, allowedKeys, label) {
    if (!obj || typeof obj !== "object" || Array.isArray(obj)) throw new Error(label + " must be a plain object");
    const keys = Object.keys(obj);
    if (keys.length !== allowedKeys.length) throw new Error("Invalid keys length in " + label);
    for (let k of keys) {
      if (!allowedKeys.includes(k)) throw new Error("Extra key " + k + " in " + label);
    }
  }

  function normalizeCustomer(raw) {
    checkExactKeys(raw, ["id", "display_name", "email", "account_type", "role", "role_label", "status", "password_login_enabled", "telegram_linked", "profile", "created_at", "updated_at"], "customer");
    if (!isUuid(raw.id)) throw new Error("Invalid customer id");
    if (typeof raw.display_name !== "string") throw new Error("Invalid display_name");
    if (typeof raw.email !== "string") throw new Error("Invalid email");
    if (typeof raw.account_type !== "string" || !ALLOWED_ACCOUNT_TYPES.includes(raw.account_type)) throw new Error("Invalid account_type");
    if (typeof raw.role !== "string" || !ALLOWED_ROLES.includes(raw.role)) throw new Error("Invalid role");
    if (typeof raw.role_label !== "string") throw new Error("Invalid role_label");
    if (raw.status !== "active" && raw.status !== "locked") throw new Error("Invalid status");
    if (typeof raw.password_login_enabled !== "boolean") throw new Error("Invalid password_login_enabled");
    if (typeof raw.telegram_linked !== "boolean") throw new Error("Invalid telegram_linked");

    checkExactKeys(raw.profile, ["locale", "timezone", "avatar_style"], "profile");
    if (typeof raw.profile.locale !== "string") throw new Error("Invalid profile locale");
    if (typeof raw.profile.timezone !== "string") throw new Error("Invalid profile timezone");
    if (typeof raw.profile.avatar_style !== "string") throw new Error("Invalid profile avatar_style");

    if (typeof raw.created_at !== "string") throw new Error("Invalid created_at");
    if (typeof raw.updated_at !== "string") throw new Error("Invalid updated_at");

    return {
      id: String(raw.id).toLowerCase(),
      display_name: raw.display_name,
      email: raw.email,
      account_type: raw.account_type,
      role: raw.role,
      role_label: raw.role_label,
      status: raw.status,
      password_login_enabled: raw.password_login_enabled,
      telegram_linked: raw.telegram_linked,
      profile: {
        locale: raw.profile.locale,
        timezone: raw.profile.timezone,
        avatar_style: raw.profile.avatar_style
      },
      created_at: raw.created_at,
      updated_at: raw.updated_at
    };
  }

  function normalizeList(data) {
    checkExactKeys(data, ["source", "customers", "returned", "limit", "offset", "has_more", "next_offset", "filters"], "list envelope");
    if (data.source !== "web_accounts_redacted") throw new Error("Invalid list source");
    if (!Array.isArray(data.customers)) throw new Error("customers must be an array");

    if (!Number.isInteger(data.returned) || data.returned < 0) throw new Error("returned must be a non-negative integer");
    if (data.returned !== data.customers.length) throw new Error("returned must match customers length");
    if (!Number.isInteger(data.limit) || data.limit < 1 || data.limit > 100) throw new Error("limit must be an integer between 1 and 100");
    if (!Number.isInteger(data.offset) || data.offset < 0 || data.offset > 10000) throw new Error("offset must be an integer between 0 and 10000");
    if (typeof data.has_more !== "boolean") throw new Error("has_more must be a boolean");
    if (data.next_offset !== null && (!Number.isInteger(data.next_offset) || data.next_offset < 0 || data.next_offset > 10000)) throw new Error("next_offset must be null or an integer between 0 and 10000");

    checkExactKeys(data.filters, ["q", "status"], "filters");
    if (typeof data.filters.q !== "string" || data.filters.q.length > 120) throw new Error("filters q must be a string <= 120 chars");
    if (typeof data.filters.status !== "string" || !ALLOWED_STATUSES.includes(data.filters.status)) throw new Error("filters status invalid");

    return {
      source: data.source,
      customers: data.customers.map(normalizeCustomer),
      returned: data.returned,
      limit: data.limit,
      offset: data.offset,
      has_more: data.has_more,
      next_offset: data.next_offset,
      filters: { q: data.filters.q, status: data.filters.status }
    };
  }

  function normalizeDetail(data) {
    checkExactKeys(data, ["source", "customer"], "detail envelope");
    if (data.source !== "web_accounts_redacted") throw new Error("Invalid detail source");
    return {
      source: data.source,
      customer: normalizeCustomer(data.customer)
    };
  }

  function text(vi, en, zh) {
    const api = typeof window !== "undefined" ? window.TOANAASI18n : null;
    const loc = String((api && typeof api.getLocale === "function" ? api.getLocale() : "vi") || "vi").trim().toLowerCase().split(/[-_]/)[0];
    return loc === "en" ? (en === undefined ? vi : en) : (loc === "zh" ? (zh === undefined ? vi : zh) : vi);
  }

  const TYPE_TEXT = { standard: ["Tài khoản ứng dụng", "App account", "应用账号"], telegram: ["Telegram", "Telegram", "Telegram"], oauth_only: ["Đăng nhập liên kết", "Linked sign-in", "关联登录"] };
  const ROLE_TEXT = { "Quản trị viên": ["Quản trị viên", "Administrator", "管理员"], "Quản lý hỗ trợ": ["Quản lý hỗ trợ", "Support manager", "客服主管"], "Nhân viên hỗ trợ": ["Nhân viên hỗ trợ", "Support staff", "客服专员"], "Khách hàng": ["Khách hàng", "Customer", "客户"], "Vai trò khác": ["Vai trò khác", "Other role", "其他角色"] };
  const LOCALE_TEXT = { vi: ["Tiếng Việt", "Vietnamese", "越南语"], en: ["Tiếng Anh", "English", "英语"], zh: ["Tiếng Trung", "Chinese", "中文"] };
  const mapText = (m, v) => Object.prototype.hasOwnProperty.call(m, v) ? text(...m[v]) : String(v || "");

  function renderFilter(filters, helpers, isBusy) {
    const q = helpers.safeText((filters && filters.q) || "");
    const st = (filters && filters.status) || "all";
    const dis = isBusy ? ' disabled aria-disabled="true"' : "";
    return `<section class="portal-card portal-card-pad" aria-label="${helpers.safeText(text("Tìm kiếm khách hàng", "Search customers", "搜索客户"))}">`
      + `<form class="portal-project-filter" data-portal-action="admin-customer-filter">`
      + `<div class="portal-form-group"><label for="cust-filter-q">${text("Tìm kiếm", "Search", "搜索")}</label>`
      + `<input class="portal-input" id="cust-filter-q" name="q" type="search" maxlength="120" placeholder="${helpers.safeText(text("Tên hoặc email…", "Name or email…", "姓名或邮箱…"))}" value="${q}"${dis}></div>`
      + `<div class="portal-form-group"><label for="cust-filter-st">${text("Trạng thái", "Status", "状态")}</label>`
      + `<select class="portal-select" id="cust-filter-st" name="status"${dis}>`
      + `<option value="all"${st === "all" ? " selected" : ""}>${text("Tất cả", "All", "全部")}</option>`
      + `<option value="active"${st === "active" ? " selected" : ""}>${text("Đang hoạt động", "Active", "正常")}</option>`
      + `<option value="locked"${st === "locked" ? " selected" : ""}>${text("Bị khóa", "Locked", "已锁定")}</option>`
      + `</select></div>`
      + `<div class="portal-form-actions">`
      + `<button class="portal-button portal-button--primary" type="submit"${dis}>${text("Áp dụng", "Apply", "应用")}</button>`
      + `<button class="portal-button portal-button--quiet" type="button" data-portal-action="admin-customer-clear"${dis}>${text("Đặt lại", "Reset", "重置")}</button>`
      + `<button class="portal-button portal-button--accent" type="button" data-portal-action="admin-customer-create-open"${dis} style="margin-left:auto;">${text("+ Thêm khách hàng", "+ Add customer", "+ 添加客户")}</button>`
      + `</div></form></section>`;
  }

  function renderListTable(items, helpers) {
    const rows = items.map((c) => {
      const emailText = c.email ? helpers.safeText(c.email) : `<span class="portal-text-muted">${helpers.safeText(text("[Không công khai]", "[Not public]", "[未公开]"))}</span>`;
      const tgBadge = c.telegram_linked ? `<span class="portal-badge portal-badge--info">${text("Đã liên kết Telegram", "Telegram linked", "已绑定 Telegram")}</span>` : `<span class="portal-badge portal-badge--neutral">${text("Chưa liên kết", "Not linked", "未绑定")}</span>`;
      const statusBadge = c.status === "active" ? helpers.badge("active") : `<span class="portal-badge portal-badge--warning">${text("Bị khóa", "Locked", "已锁定")}</span>`;
      return `<tr>`
        + `<td><a class="portal-link-strong" href="${LIST_ROUTE}/${helpers.safeText(c.id)}">${helpers.safeText(c.display_name || text("Chưa đặt tên", "Unnamed", "未命名"))}</a></td>`
        + `<td>${emailText}</td>`
        + `<td data-account-type="${helpers.safeText(c.account_type || "")}">${helpers.safeText(mapText(TYPE_TEXT, c.account_type))}</td>`
        + `<td data-account-role="${helpers.safeText(c.role || "")}">${helpers.safeText(mapText(ROLE_TEXT, c.role_label))}</td>`
        + `<td>${statusBadge}</td>`
        + `<td>${tgBadge}</td>`
        + `<td><time datetime="${helpers.safeText(c.created_at)}">${helpers.safeText(c.created_at.slice(0, 10))}</time></td>`
        + `<td><a class="portal-button portal-button--quiet" href="${LIST_ROUTE}/${helpers.safeText(c.id)}">${text("Chi tiết", "Details", "详情")}</a></td>`
        + `</tr>`;
    }).join("");

    return `<div class="portal-data-table-wrap" tabindex="0" role="region" aria-label="${helpers.safeText(text("Bảng danh sách khách hàng", "Customer directory table", "客户列表"))}" data-portal-table-scroll>`
      + `<table class="portal-data-table"><thead><tr>`
      + `<th scope="col">${text("Tên hiển thị", "Display name", "显示名称")}</th><th scope="col">${text("Email", "Email", "邮箱")}</th><th scope="col">${text("Loại tài khoản", "Account type", "账号类型")}</th><th scope="col">${text("Vai trò", "Role", "角色")}</th>`
      + `<th scope="col">${text("Trạng thái", "Status", "状态")}</th><th scope="col">${text("Telegram", "Telegram", "Telegram")}</th><th scope="col">${text("Ngày tạo", "Created", "创建时间")}</th><th scope="col">${text("Thao tác", "Actions", "操作")}</th>`
      + `</tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  function renderPagination(pagination, isBusy) {
    const off = Number(pagination.offset) || 0;
    const lim = Number(pagination.limit) || 25;
    const hasMore = Boolean(pagination.has_more);
    const hasPrev = off > 0;
    const prevOff = Math.max(0, off - lim);
    const nextOff = off + lim;
    const dis = isBusy ? ' disabled aria-disabled="true"' : "";

    return `<div class="portal-form-footer"><div class="portal-pagination-group">`
      + `<button class="portal-button portal-button--quiet" type="button" data-portal-action="admin-customer-page" data-portal-offset="${prevOff}"${!hasPrev || isBusy ? " disabled" : ""}>${text("← Trang trước", "← Previous", "← 上一页")}</button>`
      + `<span class="portal-pagination-info">${text("Hiển thị", "Showing", "显示")} ${off + 1}–${off + (Number(pagination.returned) || 0)}</span>`
      + `<button class="portal-button portal-button--quiet" type="button" data-portal-action="admin-customer-page" data-portal-offset="${nextOff}"${!hasMore || isBusy ? " disabled" : ""}>${text("Trang sau →", "Next →", "下一页 →")}</button>`
      + `</div><button class="portal-button portal-button--quiet" type="button" data-portal-action="admin-customer-refresh"${dis}>${text("Làm mới", "Refresh", "刷新")}</button></div>`;
  }

  function renderList(page, state, helpers) {
    const isBusy = state.readState === "loading";
    const filterHtml = renderFilter(state.filters, helpers, isBusy);

    if (state.readState === "loading" && !state.items.length) {
      return `<article class="portal-page" aria-busy="true">${helpers.renderHero(page)}${filterHtml}<section class="portal-card portal-card-pad"><div class="portal-state" data-state="processing">`
        + `<div><h2>${text("Đang tải danh sách khách hàng…", "Loading customer list…", "正在加载客户列表…")}</h2><p>${text("Vui lòng chờ trong giây lát.", "Please wait a moment.", "请稍候。")}</p></div>`
        + `</div></section></article>`;
    }
    if (state.readState === "error") {
      return `<article class="portal-page">${helpers.renderHero(page)}${filterHtml}<section class="portal-card portal-card-pad"><div class="portal-state" data-state="guarded">`
        + `<div><h2>${text("Không thể tải danh sách khách hàng", "Unable to load customer list", "无法加载客户列表")}</h2><p>${helpers.safeText(state.error || text("Chưa tải được thông tin. Hãy thử lại.", "Unable to load information. Please try again.", "暂时无法加载信息，请重试。"))}</p></div>`
        + `</div><div class="portal-form-footer"><button class="portal-button portal-button--primary" type="button" data-portal-action="admin-customer-refresh">${text("Thử lại", "Retry", "重试")}</button></div></section></article>`;
    }
    if (!state.items.length) {
      return `<article class="portal-page">${helpers.renderHero(page)}${filterHtml}`
        + `${helpers.renderEmpty(text("Không tìm thấy khách hàng", "No customers found", "未找到客户"), text("Không có tài khoản nào khớp với điều kiện tìm kiếm hiện tại.", "No accounts match the current search filters.", "没有符合当前筛选条件的账号。"))}</article>`;
    }

    return `<article class="portal-page">${helpers.renderHero(page)}${filterHtml}<section class="portal-card portal-card-pad">`
      + `${renderListTable(state.items, helpers)}${renderPagination(state.pagination, isBusy)}</section></article>`;
  }

  function renderDetail(page, state, helpers) {
    if (state.readState === "loading" && !state.customer) {
      return `<article class="portal-page" aria-busy="true">${helpers.renderHero(page)}<section class="portal-card portal-card-pad"><div class="portal-state" data-state="processing">`
        + `<div><h2>${text("Đang tải thông tin khách hàng…", "Loading customer details…", "正在加载客户信息…")}</h2><p>${text("Vui lòng chờ trong giây lát.", "Please wait a moment.", "请稍候。")}</p></div>`
        + `</div></section></article>`;
    }
    if (state.readState === "error" || !state.customer) {
      return `<article class="portal-page">${helpers.renderHero(page)}<section class="portal-card portal-card-pad"><div class="portal-state" data-state="guarded">`
        + `<div><h2>${text("Không tìm thấy khách hàng", "Customer not found", "未找到客户")}</h2><p>${helpers.safeText(state.error || text("Tài khoản không tồn tại hoặc đã bị gỡ bỏ.", "This account does not exist or has been removed.", "该账号不存在或已被移除。"))}</p></div>`
        + `</div><div class="portal-form-footer"><a class="portal-button portal-button--quiet" href="${LIST_ROUTE}">${text("← Quay lại danh sách", "← Back to list", "← 返回列表")}</a>`
        + `<button class="portal-button portal-button--primary" type="button" data-portal-action="admin-customer-refresh">${text("Thử lại", "Retry", "重试")}</button></div></section></article>`;
    }

    const c = state.customer;
    const prof = c.profile || {};
    const emailVal = c.email ? helpers.safeText(c.email) : `<span class="portal-text-muted">${helpers.safeText(text("[Không công khai]", "[Not public]", "[未公开]"))}</span>`;
    const tgVal = c.telegram_linked ? `<span class="portal-badge portal-badge--info">${text("Đã liên kết", "Linked", "已绑定")}</span>` : `<span class="portal-badge portal-badge--neutral">${text("Chưa liên kết", "Not linked", "未绑定")}</span>`;
    const stVal = c.status === "active" ? helpers.badge("active") : `<span class="portal-badge portal-badge--warning">${text("Bị khóa", "Locked", "已锁定")}</span>`;

    return `<article class="portal-page">${helpers.renderHero(page)}<div class="portal-admin-grid">`
      + `<section class="portal-card portal-card-pad"><div class="portal-card-header"><div><h2 class="portal-card-title">${text("Tài khoản", "Account", "账号")}</h2><p class="portal-card-subtitle">${text("Thông tin tài khoản khách hàng.", "Customer account information.", "客户账号信息。")}</p></div>${stVal}</div>`
      + `<dl class="portal-summary-list">`
      + `<div class="portal-summary-item"><dt class="portal-summary-key">${text("Mã tài khoản", "Account ID", "账号 ID")}</dt><dd class="portal-summary-value"><code>${helpers.safeText(c.id)}</code></dd></div><div class="portal-summary-item"><dt class="portal-summary-key">${text("Tên hiển thị", "Display name", "显示名称")}</dt><dd class="portal-summary-value">${helpers.safeText(c.display_name || text("Chưa đặt tên", "Unnamed", "未命名"))}</dd></div><div class="portal-summary-item"><dt class="portal-summary-key">${text("Email công khai", "Public email", "公开邮箱")}</dt><dd class="portal-summary-value">${emailVal}</dd></div><div class="portal-summary-item"><dt class="portal-summary-key">${text("Loại tài khoản", "Account type", "账号类型")}</dt><dd class="portal-summary-value" data-account-type="${helpers.safeText(c.account_type || "")}">${helpers.safeText(mapText(TYPE_TEXT, c.account_type))}</dd></div><div class="portal-summary-item"><dt class="portal-summary-key">${text("Vai trò", "Role", "角色")}</dt><dd class="portal-summary-value" data-account-role="${helpers.safeText(c.role || "")}">${helpers.safeText(mapText(ROLE_TEXT, c.role_label))}</dd></div><div class="portal-summary-item"><dt class="portal-summary-key">${text("Đăng nhập mật khẩu", "Password sign-in", "密码登录")}</dt><dd class="portal-summary-value">${c.password_login_enabled ? text("Bật", "Enabled", "已开启") : text("Tắt", "Disabled", "已关闭")}</dd></div><div class="portal-summary-item"><dt class="portal-summary-key">${text("Liên kết Telegram", "Telegram link", "Telegram 绑定")}</dt><dd class="portal-summary-value">${tgVal}</dd></div>`
      + `</dl></section>`
      + `<section class="portal-card portal-card-pad"><div class="portal-card-header"><div><h2 class="portal-card-title">${text("Hồ sơ cá nhân", "Profile", "个人资料")}</h2><p class="portal-card-subtitle">${text("Tùy chọn hiển thị và thời gian.", "Display preferences and timestamps.", "显示偏好与时间记录。")}</p></div></div>`
      + `<dl class="portal-summary-list">`
      + `<div class="portal-summary-item"><dt class="portal-summary-key">${text("Ngôn ngữ giao diện", "Interface language", "界面语言")}</dt><dd class="portal-summary-value">${helpers.safeText(mapText(LOCALE_TEXT, prof.locale))}</dd></div><div class="portal-summary-item"><dt class="portal-summary-key">${text("Múi giờ", "Timezone", "时区")}</dt><dd class="portal-summary-value">${helpers.safeText(prof.timezone)}</dd></div><div class="portal-summary-item"><dt class="portal-summary-key">${text("Ảnh đại diện", "Avatar style", "头像样式")}</dt><dd class="portal-summary-value">${helpers.safeText(prof.avatar_style)}</dd></div><div class="portal-summary-item"><dt class="portal-summary-key">${text("Ngày tạo tài khoản", "Account created", "账号创建时间")}</dt><dd class="portal-summary-value"><time datetime="${helpers.safeText(c.created_at)}">${helpers.safeText(c.created_at)}</time></dd></div><div class="portal-summary-item"><dt class="portal-summary-key">${text("Cập nhật lần cuối", "Last updated", "最后更新时间")}</dt><dd class="portal-summary-value"><time datetime="${helpers.safeText(c.updated_at)}">${helpers.safeText(c.updated_at)}</time></dd></div>`
      + `</dl></section></div>`
      + `<div class="portal-form-footer"><a class="portal-button portal-button--quiet" href="${LIST_ROUTE}">${text("← Quay lại danh sách", "← Back to list", "← 返回列表")}</a>`
      + `<button class="portal-button portal-button--quiet" type="button" data-portal-action="admin-customer-refresh">${text("Làm mới", "Refresh", "刷新")}</button></div></article>`;
  }

  function render(page, context, helpers) {
    const rawState = context && context.adminCustomerDirectory;
    const state = (rawState && typeof rawState === "object") ? rawState : emptyState();
    const safeHelpers = {
      safeText: (helpers && typeof helpers.safeText === "function") ? helpers.safeText : (v) => String(v || ""),
      badge: (helpers && typeof helpers.badge === "function") ? helpers.badge : (s) => `<span>${s}</span>`,
      renderHero: (helpers && typeof helpers.renderHero === "function") ? (p) => helpers.renderHero(p, context) : (p) => `<header><h1>${(p && p.title) || ""}</h1></header>`,
      renderEmpty: (helpers && typeof helpers.renderEmpty === "function") ? helpers.renderEmpty : (t, m) => `<div><h2>${t}</h2><p>${m}</p></div>`
    };

    if (page && page.layout === "admin-customer-directory-detail") {
      return renderDetail(page, state, safeHelpers);
    }
    return renderList(page, state, safeHelpers);
  }

  window.TOANAASAdminCustomerDirectory = Object.freeze({ LIST_ROUTE, isRoute, accountIdFromPath, emptyState, listPath, detailPath, normalizeList, normalizeDetail, render, text });
})();
