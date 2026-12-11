(() => {
  "use strict";

  const copy = Object.freeze({
    vi: Object.freeze({
      title: "Bạn đang ngoại tuyến",
      message: "Trang công khai này hiện không thể tải từ mạng. Hãy kết nối lại Internet rồi thử. Thông tin tài khoản và không gian riêng tư không được lưu vào bộ nhớ ngoại tuyến.",
      retry: "Thử lại",
      language: "Chọn ngôn ngữ",
    }),
    en: Object.freeze({
      title: "You’re offline",
      message: "This public page is not available over the network. Reconnect to the internet and try again. Account information and private workspace data are not stored offline.",
      retry: "Try again",
      language: "Choose language",
    }),
    zh: Object.freeze({
      title: "当前处于离线状态",
      message: "此公共页面目前无法通过网络加载。请重新连接网络后重试。账户信息和私人工作区数据不会保存在离线缓存中。",
      retry: "重试",
      language: "选择语言",
    }),
  });

  const languageSwitch = document.querySelector("[data-offline-language-switcher]");
  const title = document.querySelector("[data-offline-title]");
  const message = document.querySelector("[data-offline-message]");
  const retry = document.querySelector("[data-offline-retry]");
  if (!languageSwitch || !title || !message || !retry) return;

  const publicPaths = new Set(["/welcome", "/legal", "/privacy", "/login", "/register"]);

  function normalizeLocale(value) {
    return typeof value === "string" && Object.prototype.hasOwnProperty.call(copy, value) ? value : "";
  }

  function parseUrl(rawHref) {
    try {
      return new URL(rawHref);
    } catch {
      return null;
    }
  }

  function getSafeContext() {
    if (typeof URL !== "function" || !window || !window.location) return null;
    const { href, origin } = window.location;
    if (typeof href !== "string" || !href || typeof origin !== "string" || !origin || origin === "null") {
      return null;
    }
    const parsed = parseUrl(href);
    if (!parsed || (parsed.protocol !== "http:" && parsed.protocol !== "https:")) return null;
    if (parsed.origin === "null" || parsed.origin !== origin) return null;
    return parsed;
  }

  function buildRetryHref(contextHref, locale) {
    if (!contextHref) return "/welcome";
    const retryUrl = parseUrl(contextHref);
    if (!retryUrl) return "/welcome";
    retryUrl.searchParams.set("lang", locale);
    return `${retryUrl.pathname}${retryUrl.search}${retryUrl.hash}`;
  }

  function setRetryHref(href) {
    if (typeof retry.setAttribute === "function") {
      retry.setAttribute("href", href);
    }
    let target = retry;
    let descriptor;
    while (target && !(descriptor = Object.getOwnPropertyDescriptor(target, "href"))) {
      target = Object.getPrototypeOf(target);
    }
    if (!descriptor || descriptor.writable || typeof descriptor.set === "function") {
      retry.href = href;
    }
  }

  const context = getSafeContext();
  const eligibleContextHref = context && publicPaths.has(context.pathname) ? context.href : null;

  const buttons = Array.from(languageSwitch.querySelectorAll("[data-offline-locale]"));
  function setLocale(value) {
    const locale = normalizeLocale(value) || "vi";
    const strings = copy[locale];
    document.documentElement.lang = locale;
    document.title = `TOAN AAS — ${strings.title}`;
    title.textContent = strings.title;
    message.textContent = strings.message;
    retry.textContent = strings.retry;
    setRetryHref(buildRetryHref(eligibleContextHref, locale));
    languageSwitch.setAttribute("aria-label", strings.language);
    buttons.forEach((button) => {
      button.setAttribute("aria-pressed", button.dataset.offlineLocale === locale ? "true" : "false");
    });
  }

  buttons.forEach((button) => {
    button.addEventListener("click", () => setLocale(button.dataset.offlineLocale));
  });

  const urlLocale = context ? normalizeLocale(context.searchParams.get("lang")) : "";
  const browserLocale = String(window.navigator && window.navigator.language || "vi")
    .split(/[-_]/, 1)[0]
    .toLowerCase();
  setLocale(urlLocale || normalizeLocale(browserLocale) || "vi");
})();
