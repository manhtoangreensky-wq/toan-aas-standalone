/* Lightweight public Auth entrypoint. Server endpoints remain the only session authority. */
(() => {
  "use strict";

  const API = "/api/v1";
  const AUTH_ROUTES = new Set(["/login", "/register"]);
  const LOCALES = new Set(["vi", "en", "zh"]);
  const POLL_MS = 2500;
  const MAX_POLL_MS = 10000;
  const MAX_CHALLENGE_MINUTES = 30;
  const AUTH_MOTION_ENTRY_MS = 680;
  let bootstrap = {};
  try {
    const node = document.getElementById("portal-bootstrap");
    const parsed = node && JSON.parse(node.textContent || "{}");
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) bootstrap = parsed;
  } catch (_) { bootstrap = {}; }

  const path = AUTH_ROUTES.has(bootstrap.path) ? bootstrap.path : "";
  if (!path) return;
  const locale = LOCALES.has(bootstrap.interfaceLocale) ? bootstrap.interfaceLocale : "vi";
  const text = {
    vi: {
      brand: "Không gian làm việc", back: "Giới thiệu", language: "Ngôn ngữ giao diện",
      login: "Đăng nhập", register: "Tạo tài khoản", loginHeading: "Chào mừng trở lại",
      registerHeading: "Tạo tài khoản của bạn",
      loginIntro: "Đăng nhập để tiếp tục vào không gian làm việc.",
      registerIntro: "Tạo tài khoản. Bạn có thể liên kết Telegram sau.",
      contextLabel: "Lợi ích của không gian làm việc", context: "Không gian làm việc", loginContext: "Mọi việc bắt đầu từ một không gian rõ ràng.",
      registerContext: "Tạo không gian làm việc cho quy trình của bạn.",
      pointOne: "Dự án, tệp và tiến độ được sắp xếp cùng nhau.",
      pointTwo: "Mỗi thao tác quan trọng đều có trạng thái dễ hiểu.",
      pointThree: "Bạn luôn có đường quay lại hỗ trợ khi cần.",
      name: "Tên hiển thị", namePlaceholder: "Tên bạn muốn dùng", email: "Địa chỉ thư điện tử (có thể dùng Gmail)",
      password: "Mật khẩu", passwordPlaceholder: "Nhập mật khẩu", passwordMin: "Tối thiểu 12 ký tự",
      confirm: "Xác nhận mật khẩu", confirmPlaceholder: "Nhập lại mật khẩu", show: "Hiện", hide: "Ẩn",
      forgot: "Quên mật khẩu?", theme: "Giao diện", switchLabel: "Chọn phương thức truy cập", required: "Bắt buộc",
      googleTitle: "Đăng nhập bằng Google", appleTitle: "Đăng nhập bằng Apple ID",
      install: "Cài đặt ứng dụng TOAN AAS", installGuide: "Cách cài đặt", installed: "Ứng dụng TOAN AAS đã được cài đặt.",
      pwaFallback: "Mở trình đơn của trình duyệt để tìm cách cài đặt ứng dụng.",
      pwaInstructionsIos: "Trên iPhone hoặc iPad: mở nút Chia sẻ trong Safari, chọn “Thêm vào Màn hình chính”, rồi xác nhận.",
      pwaInstructionsAndroid: "Trên Android: mở trình đơn của trình duyệt, chọn “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”.",
      pwaInstructionsDesktop: "Trên máy tính: chọn biểu tượng cài đặt trên thanh địa chỉ hoặc mở trình đơn của trình duyệt và chọn “Cài đặt ứng dụng”.",
      pwaInstructionsGeneric: "Mở trình đơn của trình duyệt và tìm “Cài đặt ứng dụng” hoặc “Thêm vào màn hình chính”.",
      registeredTitle: "Tiếp tục đăng nhập",
      registeredBody: "Nếu địa chỉ thư điện tử chưa được đăng ký, tài khoản đã được tạo. Hãy đăng nhập để tiếp tục; bạn có thể liên kết Telegram sau.",
      oauthCancelled: "Bạn đã hủy bước xác minh. Bạn có thể thử lại hoặc chọn cách đăng nhập khác.",
      oauthFailed: "Chưa thể xác minh tài khoản. Hãy thử lại và không chia sẻ mã xác minh hoặc thông tin đăng nhập với bất kỳ ai.",
      oauthState: "Lần đăng nhập này không còn hiệu lực. Hãy bắt đầu lại từ trang đăng nhập.",
      oauthSession: "Trạng thái đăng nhập đã thay đổi trong lúc liên kết. Hãy đăng nhập lại rồi thử lại.",
      oauthLinkRequired: "Địa chỉ thư điện tử này đã có tài khoản. Hãy đăng nhập bằng cách đang dùng, sau đó liên kết cách đăng nhập mới trong mục Tài khoản.",
      mismatch: "Xác nhận mật khẩu chưa khớp.", genericError: "Chưa thể thực hiện yêu cầu. Vui lòng thử lại.",
      mfaUnavailable: "Hiện chưa thể xác minh mã. Bạn chưa được đăng nhập. Vui lòng thử lại sau.",
      mfaChallengeInvalid: "Lần xác minh này đã hết hiệu lực. Hãy đăng nhập lại.",
      mfaDenied: "Mã xác minh chưa đúng hoặc đã được dùng. Hãy thử mã mới hoặc đăng nhập lại.",
      mfaCodeReplayed: "Mã xác minh này đã được dùng. Hãy chờ mã mới.",
      mfaRecoveryReplayed: "Mã khôi phục này đã được dùng. Hãy đăng nhập lại.",
      mfaStale: "Lần xác minh đã thay đổi. Hãy đăng nhập lại.",
      mfaFailed: "Chưa thể hoàn tất xác minh. Hãy thử lại.",
      telegramButtonTitle: "Tạo mã đăng nhập và mở Telegram @toanaasbot", telegramButtonLabel: "Đăng nhập bằng Telegram",
      telegramUnavailable: "Hiện chưa thể đăng nhập bằng Telegram.",
      telegramExpired: "Yêu cầu đăng nhập Telegram đã hết hạn. Hãy bắt đầu lại.",
      telegramPending: "Mã đăng nhập Telegram đang được tạo. Vui lòng chờ phản hồi.",
      telegramWaiting: "Đang chờ bạn xác nhận trong Telegram.", mfaTitle: "Mật khẩu đã được xác minh",
      mfaBody: "Nhập mã 6 số từ ứng dụng xác thực, hoặc một mã khôi phục.",
      mfaCode: "Mã xác thực hoặc mã khôi phục", mfaSubmit: "Xác thực & đăng nhập", mfaCancel: "Hủy và đăng nhập lại",
      loginDenied: "Địa chỉ thư điện tử hoặc mật khẩu không đúng.",
      invalidEmail: "Địa chỉ thư điện tử chưa hợp lệ. Vui lòng kiểm tra lại.",
      loginSuccess: "Bạn đã đăng nhập thành công.",
      mfaSuccess: "Bạn đã đăng nhập và xác minh thành công.",
      telegramStart: "Mở Telegram để xác nhận, sau đó quay lại đây để tiếp tục đăng nhập.",
      validationRequired: "Vui lòng điền thông tin này.",
      validationShort: "Vui lòng nhập ít nhất {min} ký tự.",
      githubTitle: "Đăng nhập bằng GitHub", githubLabel: "GitHub",
      telegramOidcTitle: "Đăng nhập trực tiếp bằng tài khoản Telegram (OIDC)", telegramOidcLabel: "Telegram Login"
    },
    en: {
      brand: "Workspace", back: "Overview", language: "Interface language", login: "Sign in",
      register: "Create account", loginHeading: "Welcome back", registerHeading: "Create your account",
      loginIntro: "Sign in to continue to your workspace.",
      registerIntro: "Create your account. You can link Telegram later.",
      contextLabel: "Workspace benefits", context: "TOAN AAS Workspace", loginContext: "Every task starts in a clear workspace.", registerContext: "Create a workspace for your workflow.",
      pointOne: "Projects, files and progress stay organized together.", pointTwo: "Every important action has a clear status.",
      pointThree: "Help is always available when you need it.", name: "Display name", namePlaceholder: "The name you want to use",
      email: "Email (Gmail is supported)", password: "Password", passwordPlaceholder: "Enter password", passwordMin: "At least 12 characters",
      confirm: "Confirm password", confirmPlaceholder: "Re-enter password", show: "Show", hide: "Hide", forgot: "Forgot password?",
      theme: "Theme", switchLabel: "Choose an access method", required: "Required", install: "Install the TOAN AAS app",
      installGuide: "How to install", installed: "TOAN AAS is installed.",
      pwaFallback: "Open your browser menu and look for installation options.",
      pwaInstructionsIos: "On iPhone or iPad: tap Share in Safari, choose Add to Home Screen, then confirm.",
      pwaInstructionsAndroid: "On Android: open the browser menu and choose Install app or Add to Home screen.",
      pwaInstructionsDesktop: "On your computer: use the install icon in the address bar or choose Install app from the browser menu.",
      pwaInstructionsGeneric: "Open your browser menu and look for Install app or Add to Home screen.",
      googleTitle: "Sign in with Google", appleTitle: "Sign in with Apple ID",
      registeredTitle: "Continue by signing in",
      registeredBody: "If this email address was not registered, your account has been created. Sign in to continue. You can link Telegram later.",
      oauthCancelled: "You cancelled verification. You can try again or choose another sign-in method.",
      oauthFailed: "We couldn't verify your account. Try again, and never share verification codes or sign-in details with anyone.",
      oauthState: "This sign-in attempt is no longer valid. Start again from the sign-in page.",
      oauthSession: "Your sign-in status changed while the account was being linked. Sign in again and try again.",
      oauthLinkRequired: "This email address already has an account. Sign in with your existing method, then add the new sign-in method in Account.",
      mismatch: "Password confirmation does not match.", genericError: "We couldn't complete this request. Please try again.",
      mfaUnavailable: "We can't verify your code right now. You haven't been signed in. Please try again later.",
      mfaChallengeInvalid: "This verification is no longer valid. Please sign in again.",
      mfaDenied: "The verification code is incorrect or has already been used. Try a new code or sign in again.",
      mfaCodeReplayed: "This verification code has already been used. Please wait for a new code.",
      mfaRecoveryReplayed: "This recovery code has already been used. Please sign in again.",
      mfaStale: "This verification has changed. Please sign in again.",
      mfaFailed: "We couldn't complete verification. Please try again.",
      telegramButtonTitle: "Create a sign-in code and open Telegram @toanaasbot", telegramButtonLabel: "Sign in with Telegram",
      telegramUnavailable: "Telegram sign-in is not available right now.", telegramPending: "A Telegram sign-in code is being created.",
      telegramExpired: "This Telegram sign-in has expired. Please start again.",
      telegramWaiting: "Waiting for you to confirm in Telegram.", mfaTitle: "Password verified",
      mfaBody: "Enter the six-digit authenticator code or a recovery code.", mfaCode: "Authenticator or recovery code",
      mfaSubmit: "Verify and sign in", mfaCancel: "Cancel and sign in again",
      loginDenied: "The email address or password is incorrect.",
      invalidEmail: "Please enter a valid email address.",
      loginSuccess: "You have signed in successfully.",
      mfaSuccess: "You have signed in and completed verification.",
      telegramStart: "Open Telegram to confirm, then return here to continue signing in.",
      validationRequired: "Please fill out this field.",
      validationShort: "Please enter at least {min} characters.",
      githubTitle: "Sign in with GitHub", githubLabel: "GitHub",
      telegramOidcTitle: "Sign in directly with Telegram (OIDC)", telegramOidcLabel: "Telegram Login"
    },
    zh: {
      brand: "工作空间", back: "产品介绍", language: "界面语言", login: "登录", register: "创建账户",
      loginHeading: "欢迎回来", registerHeading: "创建您的账户", loginIntro: "登录后继续使用工作空间。",
      registerIntro: "先创建账户，之后可按需关联 Telegram。",
      contextLabel: "工作空间优势", context: "TOAN AAS 工作空间",
      loginContext: "每项工作都从清晰的工作空间开始。", registerContext: "为您的工作流程创建工作空间。",
      pointOne: "项目、文件和进度会集中有序地管理。", pointTwo: "每项重要操作都有清晰的状态。", pointThree: "需要时，您始终可以获得帮助。",
      name: "显示名称", namePlaceholder: "您想使用的名称", email: "邮箱（支持 Gmail）", password: "密码", passwordPlaceholder: "输入密码",
      passwordMin: "至少 12 个字符", confirm: "确认密码", confirmPlaceholder: "再次输入密码", show: "显示", hide: "隐藏",
      forgot: "忘记密码？", theme: "主题", switchLabel: "选择访问方式", required: "必填", install: "安装 TOAN AAS 应用",
      installGuide: "安装说明", installed: "TOAN AAS 已安装。",
      pwaFallback: "打开浏览器菜单，查找应用安装选项。",
      pwaInstructionsIos: "在 iPhone 或 iPad 上：在 Safari 中点击“分享”，选择“添加到主屏幕”，然后确认。",
      pwaInstructionsAndroid: "在 Android 上：打开浏览器菜单，选择“安装应用”或“添加到主屏幕”。",
      pwaInstructionsDesktop: "在电脑上：点击地址栏中的安装图标，或从浏览器菜单选择“安装应用”。",
      pwaInstructionsGeneric: "打开浏览器菜单，查找“安装应用”或“添加到主屏幕”。",
      googleTitle: "使用 Google 登录", appleTitle: "使用 Apple ID 登录",
      registeredTitle: "请继续登录",
      registeredBody: "如果此邮箱尚未注册，账户现已创建。请登录后继续；您可以稍后关联 Telegram。",
      oauthCancelled: "您已取消验证。可以重试或选择其他登录方式。",
      oauthFailed: "暂时无法验证账户。请重试，并且不要向任何人分享验证码或登录信息。",
      oauthState: "本次登录已失效。请从登录页面重新开始。",
      oauthSession: "关联账户时，登录状态发生了变化。请重新登录后再试。",
      oauthLinkRequired: "此邮箱已有账户。请先使用原有方式登录，再前往“账户”关联新的登录方式。", mismatch: "两次输入的密码不一致。",
      genericError: "暂时无法完成此操作，请重试。",
      mfaUnavailable: "暂时无法验证验证码，您尚未登录。请稍后重试。",
      mfaChallengeInvalid: "本次验证已失效，请重新登录。",
      mfaDenied: "验证码不正确或已使用，请尝试新验证码或重新登录。",
      mfaCodeReplayed: "此验证码已使用，请等待新验证码。",
      mfaRecoveryReplayed: "此恢复代码已使用，请重新登录。",
      mfaStale: "本次验证已发生变化，请重新登录。",
      mfaFailed: "暂时无法完成验证，请重试。",
      telegramButtonTitle: "生成登录码并打开 Telegram @toanaasbot", telegramButtonLabel: "使用 Telegram 登录",
      telegramUnavailable: "目前无法使用 Telegram 登录。",
      telegramExpired: "本次 Telegram 登录已过期，请重新开始。",
      telegramPending: "正在创建 Telegram 登录码。", telegramWaiting: "请在 Telegram 中确认登录。",
      mfaTitle: "密码已验证", mfaBody: "请输入六位身份验证器代码或恢复代码。", mfaCode: "身份验证器或恢复代码",
      mfaSubmit: "验证并登录", mfaCancel: "取消并重新登录",
      loginDenied: "邮箱或密码不正确。",
      invalidEmail: "请输入有效的邮箱地址。",
      loginSuccess: "您已成功登录。",
      mfaSuccess: "您已登录并完成验证。",
      telegramStart: "请打开 Telegram 确认，然后返回此处继续登录。",
      validationRequired: "请填写此项。",
      validationShort: "请至少输入 {min} 个字符。",
      githubTitle: "使用 GitHub 登录", githubLabel: "GitHub",
      telegramOidcTitle: "使用 Telegram 账号直连登录 (OIDC)", telegramOidcLabel: "Telegram Login"
    }
  }[locale];
  const state = { providers: {}, connection: {}, connectionLoaded: false, telegram: {}, mfa: null, pollTimer: 0, pollFailures: 0, pollDeadline: 0 };
  let pwaInstallPrompt = null;
  let pwaInstalled = false;
  let authMotionTimer = 0;

  function safe(value) {
    return typeof value === "string" ? value.replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char])) : "";
  }

  // Preserve only the non-secret email draft while switching Login/Register.
  // Passwords, MFA codes and provider tokens never enter browser storage.
  const AUTH_EMAIL_DRAFT_KEY = "toanaas.auth.email-draft";
  function authEmailStorage() {
    try {
      return window.sessionStorage && typeof window.sessionStorage.getItem === "function" ? window.sessionStorage : null;
    } catch (_) { return null; }
  }
  function rememberEmailDraft() {
    const input = document.querySelector('input[name="email"]');
    const storage = authEmailStorage();
    if (!input || !storage) return;
    const value = String(input.value || "").trim().slice(0, 254);
    try {
      if (value) storage.setItem(AUTH_EMAIL_DRAFT_KEY, value);
      else storage.removeItem(AUTH_EMAIL_DRAFT_KEY);
    } catch (_) { /* Storage can be disabled without affecting auth. */ }
  }
  function restoreEmailDraft() {
    const input = document.querySelector('input[name="email"]');
    const storage = authEmailStorage();
    if (!input || input.value || !storage) return;
    try {
      const value = storage.getItem(AUTH_EMAIL_DRAFT_KEY);
      if (value) input.value = String(value).slice(0, 254);
    } catch (_) { /* Storage can be disabled without affecting auth. */ }
  }
  function clearEmailDraft() {
    const storage = authEmailStorage();
    if (!storage) return;
    try { storage.removeItem(AUTH_EMAIL_DRAFT_KEY); } catch (_) { /* no-op */ }
  }

  const AUTH_LOCALE_LABELS = Object.freeze({
    vi: Object.freeze([["vi", "Tiếng Việt"], ["en", "Tiếng Anh"], ["zh", "Tiếng Trung"]]),
    en: Object.freeze([["vi", "Vietnamese"], ["en", "English"], ["zh", "Chinese"]]),
    zh: Object.freeze([["vi", "越南语"], ["en", "英语"], ["zh", "中文"]])
  });

  function authLocaleLabels(value) {
    return AUTH_LOCALE_LABELS[value] || AUTH_LOCALE_LABELS.vi;
  }

  function randomKey() {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return `web-${Array.from(bytes, (item) => item.toString(16).padStart(2, "0")).join("")}`;
  }

  function safeReturnPath(value) {
    if (typeof value !== "string") return "";
    const route = value.trim();
    if (!route.startsWith("/") || route.startsWith("//") || route.includes("\\") || /[\u0000-\u001f\u007f]/.test(route) || route.includes("#")) return "";
    const separator = route.indexOf("?");
    const pathname = separator >= 0 ? route.slice(0, separator) : route;
    const query = separator >= 0 ? route.slice(separator + 1) : "";
    const normalized = pathname.replace(/\/+$/, "") || "/";
    if (normalized === "/api" || normalized.startsWith("/api/")
      || normalized === "/internal" || normalized.startsWith("/internal/")
      || normalized.includes("%") || normalized.split("/").some((segment) => segment === "." || segment === "..")) return "";
    if (["/login", "/register", "/password-recovery", "/onboarding"].includes(normalized)) return "";
    if (!query) return normalized;
    const params = new URLSearchParams(query);
    const entries = Array.from(params.entries());
    if (entries.length !== 1 || entries[0][0] !== "lang" || !LOCALES.has(entries[0][1])) return "";
    return `${normalized}?lang=${encodeURIComponent(entries[0][1])}`;
  }

  function nextRoute() { return safeReturnPath(new URLSearchParams(window.location.search).get("next") || ""); }

  function safeTelegramLink(value) {
    if (typeof value !== "string" || !value) return "";
    try {
      const url = new URL(value);
      return url.protocol === "https:" && url.hostname === "t.me" && !url.port && !url.username && !url.password ? url.href : "";
    } catch (_) { return ""; }
  }

  function toast(message, type) {
    const region = document.querySelector("[data-portal-toast]");
    const text = String(message || "").trim();
    if (!region || !text) return;
    const className = `portal-toast${type === "error" ? " portal-toast--warning" : ""}`;
    const existing = typeof region.querySelectorAll === "function" ? Array.from(region.querySelectorAll(".portal-toast")) : [];
    const duplicate = existing
      .find((item) => item.textContent === text && item.className === className);
    if (duplicate) return;
    const node = document.createElement("div");
    node.className = className;
    if (typeof node.setAttribute === "function") node.setAttribute("role", type === "error" ? "alert" : "status");
    node.textContent = text;
    region.appendChild(node);
    const visible = typeof region.querySelectorAll === "function" ? region.querySelectorAll(".portal-toast") : [];
    for (let index = 0; index < visible.length - 2; index += 1) visible[index].remove();
    window.setTimeout(() => node.remove(), 6500);
  }

  async function api(endpoint, options) {
    const headers = new Headers((options && options.headers) || {});
    headers.set("Accept", "application/json");
    headers.set("X-Request-ID", randomKey());
    const response = await fetch(`${API}${endpoint}`, { credentials: "same-origin", cache: "no-store", ...options, headers });
    let payload = {};
    try { payload = await response.json(); } catch (_) { payload = {}; }
    if (!response.ok || payload.ok !== true) {
      const mfaMessages = {
        "WEB_TOTP_MFA_UNAVAILABLE": text.mfaUnavailable,
        "WEB_TOTP_MFA_LOGIN_CHALLENGE_INVALID": text.mfaChallengeInvalid,
        "WEB_TOTP_MFA_LOGIN_DENIED": text.mfaDenied,
        "WEB_TOTP_MFA_CODE_REPLAYED": text.mfaCodeReplayed,
        "WEB_TOTP_MFA_RECOVERY_REPLAYED": text.mfaRecoveryReplayed,
        "WEB_TOTP_MFA_LOGIN_STALE": text.mfaStale,
        "WEB_TOTP_MFA_LOGIN_FAILED": text.mfaFailed
      };
      const knownMfaMessage = (endpoint === "/auth/login/mfa" || (endpoint === "/auth/login" && payload.error_code === "WEB_TOTP_MFA_UNAVAILABLE"))
        && typeof payload.error_code === "string" && Object.prototype.hasOwnProperty.call(mfaMessages, payload.error_code)
        ? mfaMessages[payload.error_code] : "";
      const knownTelegramMessage = endpoint === "/auth/telegram/login/status" && payload.error_code === "TELEGRAM_LOGIN_EXPIRED"
        ? text.telegramExpired : (endpoint === "/auth/telegram/login/start" && payload.error_code === "TELEGRAM_LINK_CONFIGURATION_REQUIRED"
          ? text.telegramUnavailable : "");
      const error = new Error(endpoint === "/auth/login" && payload.error_code === "LOGIN_DENIED"
        ? text.loginDenied : (endpoint === "/auth/register" && payload.error_code === "INVALID_EMAIL"
          ? text.invalidEmail : (knownMfaMessage || knownTelegramMessage || payload.message || text.genericError)));
      error.payload = payload;
      throw error;
    }
    return payload;
  }

  async function publicData(endpoint) {
    try {
      const response = await fetch(`${API}${endpoint}`, { credentials: "same-origin", cache: "no-store", headers: { Accept: "application/json" } });
      const payload = await response.json();
      return response.ok && payload && payload.data && typeof payload.data === "object" ? payload.data : {};
    } catch (_) { return {}; }
  }

  function localeHref(code) {
    const params = new URLSearchParams(window.location.search || "");
    params.set("lang", code);
    return `${path}?${params.toString()}`;
  }

  function icon(paths) { return `<svg class="portal-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${paths}</svg>`; }
  function brandMark() { return '<img class="portal-brand-mark-image" src="/static/logo_ch%C3%ADnh_th%E1%BB%A9c.png" alt="" width="56" height="56" decoding="async">'; }
  function themeToggle() { return `<button class="portal-theme-toggle" type="button" data-portal-theme-toggle aria-label="${safe(text.theme)}" title="${safe(text.theme)}"><span class="portal-theme-toggle-icon" data-portal-theme-icon aria-hidden="true"></span><span class="portal-theme-toggle-label" data-portal-theme-label>${safe(text.theme)}</span></button>`; }

  function authMotionPhase(main) {
    if (!main) return "";
    if (typeof main.getAttribute === "function") return main.getAttribute("data-auth-motion-phase") || "";
    return main.dataset && main.dataset.authMotionPhase ? main.dataset.authMotionPhase : "";
  }

  function authMotionReduced() {
    try {
      return typeof window.matchMedia === "function"
        && window.matchMedia("(prefers-reduced-motion: reduce)").matches === true;
    } catch (_) { return false; }
  }

  function scheduleAuthMotionSettle(main) {
    if (!main || authMotionPhase(main) !== "entry") return;
    const finish = () => {
      authMotionTimer = 0;
      if (authMotionPhase(main) === "entry") main.setAttribute("data-auth-motion-phase", "settled");
    };
    if (authMotionReduced() || typeof window.requestAnimationFrame !== "function"
      || typeof window.setTimeout !== "function") {
      finish();
      return;
    }
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (authMotionTimer && typeof window.clearTimeout === "function") window.clearTimeout(authMotionTimer);
        authMotionTimer = window.setTimeout(finish, AUTH_MOTION_ENTRY_MS);
      });
    });
  }

  function field(name, label, type, placeholder, autocomplete, required, minLength, maxLength) {
    const id = `portal-field-${name}`;
    const requiredMarkup = required ? `<span class="portal-required-mark" data-portal-required-mark aria-hidden="true">*</span><span class="portal-sr-only" data-portal-required-message> ${safe(text.required)}</span>` : "";
    const input = `<input class="portal-input" id="${id}" name="${name}" type="${type}" placeholder="${safe(placeholder)}" autocomplete="${autocomplete}"${type === "password" ? " data-auth-secret" : ""}${required ? " required aria-required=\"true\"" : ""}${minLength ? ` minlength="${minLength}"` : ""} maxlength="${maxLength}">`;
    const control = type === "password" ? `<span class="portal-password-control">${input}<button class="portal-password-toggle" type="button" aria-controls="${id}" aria-label="${safe(text.show)}" aria-pressed="false" data-portal-toggle-password><span data-portal-password-toggle-label>${safe(text.show)}</span></button></span>` : input;
    return `<div class="portal-field"><label for="${id}">${safe(label)}${requiredMarkup}</label>${control}</div>`;
  }

  function primaryForm() {
    if (state.mfa) {
      return `<div class="portal-notice portal-notice--info"><span class="portal-notice-icon" aria-hidden="true">✓</span><div><strong>${safe(text.mfaTitle)}</strong><p>${safe(text.mfaBody)}</p></div></div><form class="portal-form" data-portal-form data-portal-action="auth-mfa-login" data-portal-route="/login" novalidate><div class="portal-fields">${field("code", text.mfaCode, "text", "123456 / ABCD-EFGH", "one-time-code", true, 0, 16)}</div><div class="portal-form-footer"><button class="portal-button portal-button--primary" type="submit">${safe(text.mfaSubmit)}</button><button class="portal-button portal-button--quiet" type="button" data-portal-action="auth-mfa-login-cancel">${safe(text.mfaCancel)}</button></div></form>`;
    }
    const fields = path === "/login"
      ? field("email", text.email, "email", "you@example.com", "email", true, 0, 254) + field("password", text.password, "password", text.passwordPlaceholder, "current-password", true, 0, 256)
      : field("name", text.name, "text", text.namePlaceholder, "name", false, 0, 120) + field("email", text.email, "email", "you@example.com", "email", true, 0, 254) + field("password", text.password, "password", text.passwordMin, "new-password", true, 12, 256) + field("confirm_password", text.confirm, "password", text.confirmPlaceholder, "new-password", true, 12, 256);
    const forgot = path === "/login" ? `<a class="portal-auth-forgot-link" href="/password-recovery?lang=${locale}">${safe(text.forgot)}</a>` : "";
    return `<form class="portal-form portal-auth-compact-form" data-portal-form data-portal-action="${path === "/login" ? "auth-login" : "auth-register"}" data-portal-route="${path}" novalidate><div class="portal-fields">${fields}</div><div class="portal-auth-form-actions">${forgot}<button class="portal-button portal-button--primary portal-auth-submit-btn" type="submit">${safe(path === "/login" ? text.login : text.register)}</button></div></form>`;
  }

  function socialLogin() {
    const nextTarget = nextRoute();
    const oauthHref = (provider) => {
      const target = nextTarget || "/dashboard";
      return `/api/v1/auth/oauth/${provider}/start?next=${target === "/dashboard" ? "/dashboard" : encodeURIComponent(target)}`;
    };
    const botDisabled = state.connectionLoaded && !(state.connection && state.connection.ready === true) ? ' disabled aria-disabled="true"' : "";
    const telegramOidcEnabled = state.providers.telegram && state.providers.telegram.enabled === true;
    const googleEnabled = state.providers.google && state.providers.google.enabled === true;
    const appleEnabled = state.providers.apple && state.providers.apple.enabled === true;
    const githubEnabled = state.providers.github && state.providers.github.enabled === true;
    const google = googleEnabled ? `
          <a class="portal-btn-direct-social google" href="${safe(oauthHref("google"))}" title="${safe(text.googleTitle)}">
            <svg viewBox="0 0 24 24" width="18" height="18"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/></svg>
            <span>Google</span>
          </a>` : "";
    const apple = appleEnabled ? `
          <a class="portal-btn-direct-social apple" href="${safe(oauthHref("apple"))}" title="${safe(text.appleTitle)}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.38c.62-.75 1.04-1.8 0.92-2.88-.9.04-1.99.6-2.63 1.35-.57.65-1.07 1.72-.94 2.76 1 .08 2.03-.49 2.65-1.23"/></svg>
            <span>Apple</span>
          </a>` : "";
    const github = githubEnabled ? `
          <a class="portal-btn-direct-social apple github" href="${safe(oauthHref("github"))}" title="${safe(text.githubTitle)}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.53 2.35 1.09 2.92.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.95 0-1.09.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.65 0 0 .84-.27 2.75 1.03a9.56 9.56 0 0 1 5 0c1.91-1.3 2.75-1.03 2.75-1.03.55 1.38.2 2.4.1 2.65.64.7 1.03 1.6 1.03 2.69 0 3.85-2.34 4.7-4.57 4.95.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2z"/></svg>
            <span>${safe(text.githubLabel)}</span>
          </a>` : "";
    const telegramOidc = telegramOidcEnabled ? `
          <a class="portal-btn-direct-social google telegram-oidc" href="${safe(oauthHref("telegram"))}" title="${safe(text.telegramOidcTitle)}">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="m20.665 3.717-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l-.313 4.674c.458 0 .66-.21.916-.458l2.199-2.138 4.573 3.378c.843.464 1.448.225 1.658-.783l3-14.137c.308-1.234-.471-1.794-1.289-1.423z"/></svg>
            <span>${safe(text.telegramOidcLabel)}</span>
          </a>` : "";
    const pair = google || apple || github || telegramOidc ? `
        <div class="portal-social-pair">${telegramOidc}${google}${apple}${github}
        </div>` : "";
    return `
      <div class="portal-direct-social-auth">
        <button type="button" class="portal-btn-direct-social telegram" data-portal-action="start-telegram-login" data-portal-route="/login" title="${safe(text.telegramButtonTitle)}"${botDisabled}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="m20.665 3.717-17.73 6.837c-1.21.486-1.203 1.161-.222 1.462l4.552 1.42 10.532-6.645c.498-.303.953-.14.579.192l-8.533 7.701h-.002l-.313 4.674c.458 0 .66-.21.916-.458l2.199-2.138 4.573 3.378c.843.464 1.448.225 1.658-.783l3-14.137c.308-1.234-.471-1.794-1.289-1.423z"/></svg>
          <span>${safe(text.telegramButtonLabel)}</span>
        </button>${pair}
      </div>
    `;
  }

  function queryNotice() {
    const params = new URLSearchParams(window.location.search || "");
    if (path === "/login" && params.get("registered") === "1") return `<div class="portal-notice portal-notice--info"><span class="portal-notice-icon" aria-hidden="true">i</span><div><strong>${safe(text.registeredTitle)}</strong><p>${safe(text.registeredBody)}</p></div></div>`;
    const reason = params.get("oauth") || "";
    const messages = { cancelled: text.oauthCancelled, failed: text.oauthFailed, state: text.oauthState, session: text.oauthSession, "link-required": text.oauthLinkRequired };
    return reason && messages[reason] ? `<div class="portal-notice"><span class="portal-notice-icon" aria-hidden="true">i</span><div><strong>${safe(text.login)}</strong><p>${safe(messages[reason])}</p></div></div>` : "";
  }

  function render(options = {}) {
    const main = document.getElementById("portal-main") || document.getElementById("portal-root");
    if (!main) return;
    if (main.hasAttribute("data-auth-motion-phase")) {
      if (authMotionPhase(main) !== "entry") main.setAttribute("data-auth-motion-phase", "settled");
      const card = main.querySelector(".portal-auth-card");
      if (card) {
        const primary = card.querySelector(".portal-auth-primary");
        if (primary && options.primary === true) primary.innerHTML = primaryForm();
        const oldSocial = card.querySelector(".portal-direct-social-auth");
        if (state.mfa) {
          if (oldSocial) oldSocial.remove();
        } else {
          const temp = document.createElement("div");
          temp.innerHTML = socialLogin();
          const newSocial = temp.firstElementChild;
          if (oldSocial) {
            if (newSocial) card.replaceChild(newSocial, oldSocial);
            else oldSocial.remove();
          } else if (newSocial) {
            card.appendChild(newSocial);
          }
        }
      }
      return;
    }
    main.setAttribute("data-auth-motion-mounted", "true");
    main.setAttribute("data-auth-motion-phase", "entry");
    const shell = document.querySelector("[data-portal-shell]");
    const sidebar = document.querySelector("[data-portal-sidebar]");
    const header = document.querySelector("[data-portal-header]");
    const mobile = document.querySelector("[data-portal-mobile-nav]");
    if (shell) shell.classList.add("portal-shell--auth");
    document.body.classList.add("portal-body--auth");
    if (sidebar) sidebar.hidden = true;
    if (header) header.hidden = true;
    if (mobile) mobile.hidden = true;
    main.dataset.portalMotionSkipEnter = "true";
    const isLogin = path === "/login";
    const localeMarkup = authLocaleLabels(locale).map(([code, label]) => `<a class="portal-auth-locale-link" href="${safe(localeHref(code))}"${locale === code ? ' aria-current="true"' : ""}>${safe(label)}</a>`).join("");
    const contextMarkup = `<aside class="portal-auth-context" aria-label="${safe(text.contextLabel)}">
      <div class="portal-auth-context-head">
        <span class="portal-auth-context-icon" aria-hidden="true">${icon('<path d="M12 3.5 19 6v5.8c0 4.4-2.9 7.6-7 8.7-4.1-1.1-7-4.3-7-8.7V6z"/><path d="m9 12 2 2 4-4"/>')}</span>
        <strong class="portal-auth-context-kicker">${safe(text.context)}</strong>
      </div>
      <p class="portal-auth-context-title">${safe(isLogin ? text.loginContext : text.registerContext)}</p>
      <ul class="portal-auth-context-list">
        <li><span class="portal-auth-feat-check">✓</span><span>${safe(text.pointOne)}</span></li>
        <li><span class="portal-auth-feat-check">✓</span><span>${safe(text.pointTwo)}</span></li>
        <li><span class="portal-auth-feat-check">✓</span><span>${safe(text.pointThree)}</span></li>
      </ul>
      <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.08);">
        <button type="button" class="portal-button portal-button--primary" data-portal-action="pwa-install-prompt" aria-controls="portal-pwa-install-help" aria-expanded="false" style="width:100%; display:inline-flex; align-items:center; justify-content:center; gap:8px; font-weight:700; border-radius:10px;">
          <span class="portal-auth-install-icon" aria-hidden="true">${icon('<path d="M7 3h10v18H7z"/><path d="M9.5 7h5M10 17h4"/>')}</span><span data-pwa-install-label>${safe(text.installGuide)}</span>
        </button>
        <p class="portal-field-help" id="portal-pwa-install-help" data-pwa-install-help role="status" aria-live="polite" hidden></p>
        <p class="portal-field-help" data-pwa-install-status role="status" aria-live="polite" hidden></p>
      </div>
    </aside>`;
    const nextTarget = nextRoute();
    const nextSuffix = nextTarget ? `&next=${encodeURIComponent(nextTarget)}` : "";
    const authSwitch = `<nav class="portal-auth-switch" aria-label="${safe(text.switchLabel)}"><a href="/login?lang=${locale}${nextSuffix}"${isLogin ? ' aria-current="page"' : ""}>${safe(text.login)}</a><a href="/register?lang=${locale}${nextSuffix}"${!isLogin ? ' aria-current="page"' : ""}>${safe(text.register)}</a></nav>`;
    main.innerHTML = `<article class="portal-auth-page portal-auth-page--access"><header class="portal-auth-header"><div class="portal-auth-brand"><span class="portal-brand-mark" aria-hidden="true">${brandMark()}</span><span><strong>TOAN AAS</strong><small>${safe(text.brand)}</small></span></div><nav class="portal-auth-locale-nav" aria-label="${safe(text.language)}">${localeMarkup}</nav><div class="portal-auth-header-actions">${themeToggle()}<a class="portal-auth-back" href="/welcome?lang=${locale}" aria-label="${safe(text.back)}"><span class="portal-auth-back-label">${safe(text.back)}</span><span aria-hidden="true">${icon('<path d="M5 12h14M13 6l6 6-6 6"/>')}</span></a></div></header><div class="portal-auth-shell"><section class="portal-auth-intro"><h1 class="portal-title">${safe(isLogin ? text.loginHeading : text.registerHeading)}</h1><p class="portal-description">${safe(isLogin ? text.loginIntro : text.registerIntro)}</p>${contextMarkup}</section><section class="portal-card portal-card-pad portal-auth-card"><div class="portal-auth-card-top">${authSwitch}</div>${queryNotice()}<div class="portal-auth-primary">${primaryForm()}</div>${state.mfa ? "" : socialLogin()}</section></div><footer class="portal-auth-footer" hidden><div class="portal-auth-footer-grid"></div></footer></article>`;
    scheduleAuthMotionSettle(main);
    restoreEmailDraft();
    const theme = window.TOANAASPortalTheme;
    if (theme && typeof theme.syncControls === "function") theme.syncControls();
    syncPwaInstallControl();
  }

  function setBusy(control, busy) {
    if (!control) return;
    control.disabled = busy;
    control.setAttribute("aria-busy", busy ? "true" : "false");
  }

  function isStandaloneApp() {
    const nativeStandalone = typeof navigator === "object" && navigator.standalone === true;
    let displayModeStandalone = false;
    try {
      displayModeStandalone = typeof window.matchMedia === "function"
        && window.matchMedia("(display-mode: standalone)").matches === true;
    } catch (_) { displayModeStandalone = false; }
    return pwaInstalled || nativeStandalone || displayModeStandalone;
  }

  function pwaInstallInstructions() {
    const currentNavigator = typeof navigator === "object" ? navigator : {};
    const userAgent = String(currentNavigator.userAgent || "");
    const platform = String((currentNavigator.userAgentData && currentNavigator.userAgentData.platform)
      || currentNavigator.platform || "");
    const signature = `${platform} ${userAgent}`;
    if (/iphone|ipad|ipod/i.test(signature)
      || (/macintel/i.test(platform) && Number(currentNavigator.maxTouchPoints) > 1)) return text.pwaInstructionsIos;
    if (/android/i.test(signature)) return text.pwaInstructionsAndroid;
    if (/windows|mac|linux|cros/i.test(signature)) return text.pwaInstructionsDesktop;
    return text.pwaInstructionsGeneric;
  }

  function syncPwaInstallControl() {
    const control = document.querySelector('[data-portal-action="pwa-install-prompt"]');
    if (!control) return;
    const helper = document.querySelector("[data-pwa-install-help]");
    const installedStatus = document.querySelector("[data-pwa-install-status]");
    if (isStandaloneApp()) {
      control.hidden = true;
      control.disabled = true;
      control.setAttribute("aria-hidden", "true");
      control.setAttribute("aria-expanded", "false");
      if (helper) { helper.hidden = true; helper.textContent = ""; }
      if (installedStatus) { installedStatus.hidden = false; installedStatus.textContent = text.installed; }
      return;
    }
    if (installedStatus) { installedStatus.hidden = true; installedStatus.textContent = ""; }
    const promptAvailable = Boolean(pwaInstallPrompt && typeof pwaInstallPrompt.prompt === "function");
    control.hidden = false;
    control.disabled = false;
    control.removeAttribute("aria-hidden");
    const label = control.querySelector("[data-pwa-install-label]");
    const actionLabel = promptAvailable ? text.install : text.installGuide;
    if (label) label.textContent = actionLabel;
    control.setAttribute("aria-label", actionLabel);
    if (promptAvailable && helper) { helper.hidden = true; helper.textContent = ""; }
    control.setAttribute("aria-expanded", helper && !helper.hidden ? "true" : "false");
  }

  async function requestPwaInstall(control) {
    const prompt = pwaInstallPrompt;
    if (!prompt || typeof prompt.prompt !== "function") {
      const helper = document.querySelector("[data-pwa-install-help]");
      if (!helper) { toast(text.pwaFallback); return; }
      const opening = helper.hidden;
      helper.textContent = opening ? pwaInstallInstructions() : "";
      helper.hidden = !opening;
      if (control && typeof control.setAttribute === "function") control.setAttribute("aria-expanded", opening ? "true" : "false");
      return;
    }
    setBusy(control, true);
    try {
      await prompt.prompt();
      const choice = prompt.userChoice && typeof prompt.userChoice.then === "function" ? await prompt.userChoice : null;
      if (choice && choice.outcome === "accepted") pwaInstalled = true;
    } finally {
      pwaInstallPrompt = null;
      setBusy(control, false);
      syncPwaInstallControl();
    }
  }

  function validMfa(data) {
    const challengeId = String((data && data.challenge_id) || "").trim().toLowerCase();
    const token = String((data && data.challenge_token) || "").trim();
    const minutes = Number(data && data.expires_in_minutes);
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(challengeId) && /^[A-Za-z0-9_-]{32,160}$/.test(token) && Number.isInteger(minutes) && minutes >= 1 && minutes <= 10 ? { challenge_id: challengeId, challenge_token: token } : null;
  }

  function localizeAuthValidation(input, resetOnly) {
    const form = input && typeof input.closest === "function" ? input.closest("form[data-portal-form]") : null;
    if (!form || !form.dataset || !["auth-login", "auth-register"].includes(form.dataset.portalAction)
      || !input.validity || typeof input.setCustomValidity !== "function") return;
    const minimum = Number.isInteger(input.minLength) && input.minLength > 0 ? input.minLength : 0;
    const shortMessage = minimum ? text.validationShort.replace("{min}", String(minimum)) : "";
    if (input.validity.customError && ![text.validationRequired, text.invalidEmail, shortMessage].includes(input.validationMessage)) return;
    input.setCustomValidity("");
    if (resetOnly) return;
    const message = input.validity.valueMissing ? text.validationRequired
      : (input.type === "email" && input.validity.typeMismatch ? text.invalidEmail
        : (input.validity.tooShort && minimum ? shortMessage : ""));
    if (message) input.setCustomValidity(message);
  }

  async function submitAuth(form) {
    if (!form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form).entries());
    const button = form.querySelector('button[type="submit"]');
    setBusy(button, true);
    try {
      if (form.dataset.portalAction === "auth-register") {
        if (values.password !== values.confirm_password) throw new Error(text.mismatch);
        const result = await api("/auth/register", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: values.email || "", password: values.password || "", display_name: values.name || "" }) });
        clearEmailDraft();
        toast(text.registeredBody);
        const nextTarget = typeof nextRoute === "function" ? nextRoute() : "";
        window.location.assign(nextTarget ? `/login?registered=1&lang=${locale}&next=${encodeURIComponent(nextTarget)}` : `/login?registered=1&lang=${locale}`);
      } else if (form.dataset.portalAction === "auth-mfa-login") {
        const code = String(values.code || "").trim().toUpperCase();
        if (!state.mfa || !/^(?:[0-9]{6}|[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4})$/.test(code)) throw new Error(text.genericError);
        const result = await api("/auth/login/mfa", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...state.mfa, code }) });
        state.mfa = null;
        clearEmailDraft();
        toast(text.mfaSuccess);
        window.location.assign(nextRoute() || "/dashboard");
      } else {
        const result = await api("/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email: values.email || "", password: values.password || "", admin_portal: false }) });
        if (result.data && result.data.mfa_required === true) {
          state.mfa = validMfa(result.data);
          if (!state.mfa) throw new Error(text.genericError);
          toast(text.mfaBody);
          render({ primary: true });
        } else {
          clearEmailDraft();
          toast(text.loginSuccess);
          window.location.assign(nextRoute() || "/dashboard");
        }
      }
    } catch (error) { toast(error instanceof Error ? error.message : text.genericError, "error"); }
    finally {
      values.password = "";
      values.confirm_password = "";
      form.querySelectorAll('input[type="password"], input[data-auth-secret]').forEach((input) => { input.value = ""; });
      setBusy(button, false);
    }
  }

  function stopPolling() {
    if (state.pollTimer) window.clearTimeout(state.pollTimer);
    state.pollTimer = 0;
    state.pollFailures = 0;
    state.pollDeadline = 0;
  }

  function challengePending() {
    const flow = state.telegram || {};
    const data = flow.data && typeof flow.data === "object" ? flow.data : {};
    return flow.status === "awaiting_confirm" && ((typeof data.code === "string" && /^[A-Za-z0-9_-]{12,160}$/.test(data.code)) || data.recovered === true);
  }

  function schedulePolling(delay) {
    if (!challengePending() || document.visibilityState === "hidden" || state.pollTimer) return;
    const minutes = Math.max(1, Math.min(MAX_CHALLENGE_MINUTES, Math.floor(Number(state.telegram.data && state.telegram.data.expires_in_minutes) || 10)));
    if (!state.pollDeadline) state.pollDeadline = Date.now() + minutes * 60000;
    if (Date.now() >= state.pollDeadline) return;
    state.pollTimer = window.setTimeout(async () => {
      state.pollTimer = 0;
      try { const complete = await refreshTelegram(true); state.pollFailures = 0; if (!complete) schedulePolling(); }
      catch (_) { state.pollFailures += 1; schedulePolling(Math.min(MAX_POLL_MS, POLL_MS * (2 ** Math.min(state.pollFailures, 2)))); }
    }, Number.isFinite(Number(delay)) ? Math.max(0, Number(delay)) : POLL_MS);
  }

  async function completeTelegram() {
    stopPolling();
    const result = await api("/auth/telegram/login/complete", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
    toast(text.loginSuccess);
    window.location.assign(nextRoute() || "/dashboard");
    return true;
  }

  async function refreshTelegram(silent) {
    const result = await api("/auth/telegram/login/status");
    const previous = state.telegram && state.telegram.data && typeof state.telegram.data === "object" ? state.telegram.data : {};
    state.telegram = { status: result.status || "awaiting_confirm", message: result.message, errorCode: result.error_code || "", data: { ...previous, ...(result.data || {}) } };
    if (result.data && result.data.ready === true) return completeTelegram();
    if (!silent) toast(result.message || text.telegramWaiting);
    return false;
  }

  async function resumeTelegram() {
    try {
      const result = await api("/auth/telegram/login/status");
      state.telegram = { status: result.status || "awaiting_confirm", message: result.message, errorCode: result.error_code || "", data: { ...(result.data || {}), recovered: true } };
      if (result.data && result.data.ready === true) return completeTelegram();
      schedulePolling();
    } catch (error) {
      const code = String(error && error.payload && error.payload.error_code || "");
      if (!["TELEGRAM_LOGIN_CHALLENGE_REQUIRED", "TELEGRAM_LOGIN_EXPIRED"].includes(code)) throw error;
      if (code === "TELEGRAM_LOGIN_EXPIRED") toast(error.message, "error");
    }
    return false;
  }

  async function startTelegram(control) {
    if (!(state.connection && state.connection.ready === true)) return toast(text.telegramUnavailable, "error");
    setBusy(control, true);
    let popup = null;
    try {
      stopPolling();
      try {
        popup = window.open("about:blank", "_blank");
        if (popup) popup.opener = null;
      } catch (_) { popup = null; }
      const result = await api("/auth/telegram/login/start", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" });
      state.telegram = { status: result.status || "awaiting_confirm", message: result.message, errorCode: result.error_code || "", data: result.data || {} };
      const deepLink = safeTelegramLink(result.data && result.data.deep_link);
      if (deepLink) {
        if (popup && !popup.closed) popup.location.href = deepLink;
        else window.location.assign(deepLink);
      } else if (popup && !popup.closed) popup.close();
      toast(text.telegramStart);
      schedulePolling();
    } catch (error) {
      if (popup && !popup.closed) popup.close();
      toast(error instanceof Error ? error.message : text.genericError, "error");
    }
    finally { setBusy(control, false); }
  }

  document.addEventListener("click", (event) => {
    const toggle = event.target.closest && event.target.closest("[data-portal-toggle-password]");
    if (toggle) {
      const input = document.getElementById(toggle.getAttribute("aria-controls"));
      if (!input) return;
      const reveal = input.type === "password";
      input.type = reveal ? "text" : "password";
      toggle.setAttribute("aria-pressed", reveal ? "true" : "false");
      toggle.setAttribute("aria-label", reveal ? text.hide : text.show);
      const label = toggle.querySelector("[data-portal-password-toggle-label]");
      if (label) label.textContent = reveal ? text.hide : text.show;
      return;
    }
    const authSwitchLink = event.target.closest && event.target.closest(".portal-auth-switch a");
    if (authSwitchLink) rememberEmailDraft();
    const action = event.target.closest && event.target.closest("[data-portal-action]");
    if (!action) return;
    if (action.dataset.portalAction === "pwa-install-prompt") { requestPwaInstall(action); return; }
    if (action.dataset.portalAction === "start-telegram-login") startTelegram(action);
    if (action.dataset.portalAction === "auth-mfa-login-cancel") { state.mfa = null; render({ primary: true }); }
  });
  document.addEventListener("invalid", (event) => {
    localizeAuthValidation(event.target, false);
  }, true);
  document.addEventListener("input", (event) => {
    localizeAuthValidation(event.target, true);
    if (event.target && event.target.name === "email") rememberEmailDraft();
  });
  document.addEventListener("submit", (event) => {
    const form = event.target.closest && event.target.closest("[data-portal-form]");
    if (!form) return;
    event.preventDefault();
    submitAuth(form);
  });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState !== "hidden") schedulePolling(0); });
  window.addEventListener("beforeinstallprompt", (event) => {
    if (event && typeof event.preventDefault === "function") event.preventDefault();
    pwaInstallPrompt = event && typeof event.prompt === "function" ? event : null;
    syncPwaInstallControl();
  });
  window.addEventListener("appinstalled", () => {
    pwaInstallPrompt = null;
    pwaInstalled = true;
    syncPwaInstallControl();
  });

  render();
  Promise.all([publicData("/auth/providers"), publicData("/auth/telegram/connection/status")]).then(async ([providers, connection]) => {
    state.providers = providers.providers && typeof providers.providers === "object" ? providers.providers : {};
    state.connection = connection;
    state.connectionLoaded = true;
    render();
    try { await resumeTelegram(); } catch (_) { /* Public Auth stays fail-closed. */ }
  });
})();
