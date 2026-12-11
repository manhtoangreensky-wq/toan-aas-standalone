import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(__dirname, "..");
const offlineJsPath = path.join(repoRoot, "static", "portal", "offline.js");
const offlineHtmlPath = [
  "static/portal/offline.html",
  "templates/offline.html",
  "static/offline.html",
  "templates/portal/offline.html",
  "offline.html",
]
  .map((rel) => path.join(repoRoot, rel))
  .find((candidate) => fs.existsSync(candidate));

assert.ok(fs.existsSync(offlineJsPath), `Missing script: ${offlineJsPath}`);
assert.ok(offlineHtmlPath, "Missing offline HTML in expected repo paths");

const offlineJsSource = fs.readFileSync(offlineJsPath, "utf8");
const offlineHtmlSource = fs.readFileSync(offlineHtmlPath, "utf8");
const offlineScript = new vm.Script(offlineJsSource, { filename: offlineJsPath });
const ORIGIN = "https://app.toanaas.vn";

const EXPECTED_COPY = Object.freeze({
  vi: Object.freeze({
    documentTitle: "TOAN AAS — Bạn đang ngoại tuyến",
    title: "Bạn đang ngoại tuyến",
    message: "Trang công khai này hiện không thể tải từ mạng. Hãy kết nối lại Internet rồi thử. Thông tin tài khoản và không gian riêng tư không được lưu vào bộ nhớ ngoại tuyến.",
    retry: "Thử lại",
    language: "Chọn ngôn ngữ",
  }),
  en: Object.freeze({
    documentTitle: "TOAN AAS — You’re offline",
    title: "You’re offline",
    message: "This public page is not available over the network. Reconnect to the internet and try again. Account information and private workspace data are not stored offline.",
    retry: "Try again",
    language: "Choose language",
  }),
  zh: Object.freeze({
    documentTitle: "TOAN AAS — 当前处于离线状态",
    title: "当前处于离线状态",
    message: "此公共页面目前无法通过网络加载。请重新连接网络后重试。账户信息和私人工作区数据不会保存在离线缓存中。",
    retry: "重试",
    language: "选择语言",
  }),
});

function readAttr(tagAttrs, name) {
  const m = tagAttrs.match(new RegExp(`(?:^|\\s)${name}=(["'])([^"']*)\\1`, "i"));
  return m ? m[2] : null;
}

function parseOfflineHtml(html) {
  const htmlTag = html.match(/<html\b([^>]*)>/i);
  const titleTag = html.match(/<title>([\s\S]*?)<\/title>/i);
  const navTag = html.match(/<nav\b([^>]*data-offline-language-switcher[^>]*)>/i);
  const h1Tag = html.match(/<h1\b[^>]*data-offline-title[^>]*>([\s\S]*?)<\/h1>/i);
  const msgTag = html.match(/<p\b[^>]*data-offline-message[^>]*>([\s\S]*?)<\/p>/i);
  const retryTag = html.match(/<a\b([^>]*data-offline-retry[^>]*)>([\s\S]*?)<\/a>/i);
  const buttons = Array.from(
    html.matchAll(/<button\b([^>]*data-offline-locale[^>]*)>([\s\S]*?)<\/button>/gi),
    (m) => ({
      locale: readAttr(m[1], "data-offline-locale"),
      pressed: readAttr(m[1], "aria-pressed"),
      text: m[2].trim(),
    }),
  );
  return {
    htmlLang: htmlTag ? readAttr(htmlTag[1], "lang") : "",
    docTitle: titleTag ? titleTag[1].trim() : "",
    switchLabel: navTag ? readAttr(navTag[1], "aria-label") : "",
    titleText: h1Tag ? h1Tag[1].trim() : "",
    messageText: msgTag ? msgTag[1].trim() : "",
    retryHref: retryTag ? readAttr(retryTag[1], "href") : null,
    retryText: retryTag ? retryTag[2].trim() : "",
    buttons,
  };
}

class MockElement {
  constructor(attrs = {}, textContent = "") {
    this._attrs = new Map(Object.entries(attrs));
    this.textContent = textContent;
    this.dataset = {};
    for (const [key, value] of this._attrs) {
      if (key.startsWith("data-")) {
        const camel = key.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        this.dataset[camel] = value;
      }
    }
    this._listeners = new Map();
    this._children = [];
  }
  getAttribute(name) { return this._attrs.has(name) ? this._attrs.get(name) : null; }
  setAttribute(name, value) { this._attrs.set(name, String(value)); }
  removeAttribute(name) { this._attrs.delete(name); }
  addEventListener(type, fn) {
    if (!this._listeners.has(type)) this._listeners.set(type, []);
    this._listeners.get(type).push(fn);
  }
  click() {
    for (const fn of this._listeners.get("click") || []) {
      fn({ type: "click", currentTarget: this, target: this });
    }
  }
  querySelectorAll(selector) { return selector === "[data-offline-locale]" ? [...this._children] : []; }
}

function mountOfflineDom(options = {}) {
  const html = parseOfflineHtml(offlineHtmlSource);
  const sentinelCalls = [];
  const forbid = (label) => function forbidden() {
    sentinelCalls.push(label);
    throw new Error(`Forbidden sentinel: ${label}`);
  };
  const trap = (name) => new Proxy({}, {
    get(_, p) { sentinelCalls.push(`${name}.${String(p)}`); throw new Error(`Forbidden: ${name}.${String(p)}`); },
    set(_, p) { sentinelCalls.push(`${name}.${String(p)}=`); throw new Error(`Forbidden: ${name}.${String(p)}=`); },
    has(_, p) { sentinelCalls.push(`${name}:in:${String(p)}`); throw new Error(`Forbidden: ${name}:${String(p)}`); },
    deleteProperty(_, p) { sentinelCalls.push(`${name}:del:${String(p)}`); throw new Error(`Forbidden: ${name}:${String(p)}`); },
  });

  const buttons = html.buttons.map((b) => new MockElement({ "data-offline-locale": b.locale, "aria-pressed": b.pressed }, b.text));
  const languageSwitch = new MockElement({ "data-offline-language-switcher": "", "aria-label": html.switchLabel });
  languageSwitch._children = buttons;
  const titleEl = new MockElement({ "data-offline-title": "" }, html.titleText);
  const messageEl = new MockElement({ "data-offline-message": "" }, html.messageText);
  const retryEl = options.minimalRetry
    ? { textContent: "" }
    : new MockElement({ "data-offline-retry": "", href: html.retryHref }, html.retryText);
  if (!options.minimalRetry) {
    Object.defineProperty(retryEl, "href", {
      enumerable: true, configurable: true,
      get: () => retryEl.getAttribute("href") ?? "",
      set: (value) => retryEl.setAttribute("href", value),
    });
  }

  const document = {
    documentElement: { lang: html.htmlLang },
    title: html.docTitle,
    querySelector(selector) {
      if (selector === "[data-offline-language-switcher]") return languageSwitch;
      if (selector === "[data-offline-title]") return titleEl;
      if (selector === "[data-offline-message]") return messageEl;
      if (selector === "[data-offline-retry]") return retryEl;
      return null;
    },
  };
  Object.defineProperty(document, "referrer", { enumerable: true, get: forbid("document.referrer") });
  Object.defineProperty(document, "cookie", { enumerable: true, get: forbid("document.cookie:get"), set: forbid("document.cookie:set") });

  const hasNav = Object.prototype.hasOwnProperty.call(options, "navigator");
  const navigatorObj = hasNav ? options.navigator : { language: options.browser ?? "vi-VN" };
  if (navigatorObj && typeof navigatorObj === "object") {
    Object.defineProperty(navigatorObj, "sendBeacon", { value: forbid("navigator.sendBeacon"), configurable: true });
  }

  const sandbox = {
    document, navigator: navigatorObj,
    fetch: forbid("fetch"), XMLHttpRequest: forbid("XMLHttpRequest"),
    WebSocket: forbid("WebSocket"), EventSource: forbid("EventSource"),
    localStorage: trap("localStorage"), sessionStorage: trap("sessionStorage"), history: trap("history"),
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  if (options.hasURL !== false) {
    sandbox.URL = globalThis.URL;
    sandbox.URLSearchParams = globalThis.URLSearchParams;
  }
  if (options.location !== undefined) {
    const spec = options.location;
    const loc = {};
    if (Object.prototype.hasOwnProperty.call(spec, "href")) {
      Object.defineProperty(loc, "href", { enumerable: true, get: () => spec.href, set: forbid("location.href=") });
    }
    if (Object.prototype.hasOwnProperty.call(spec, "origin")) {
      Object.defineProperty(loc, "origin", { enumerable: true, get: () => spec.origin, set: forbid("location.origin=") });
    }
    for (const k of ["search", "pathname", "hash"]) Object.defineProperty(loc, k, { set: forbid(`location.${k}=`) });
    for (const m of ["assign", "replace", "reload"]) loc[m] = forbid(`location.${m}`);
    Object.defineProperty(sandbox, "location", { enumerable: true, configurable: true, get: () => loc, set: forbid("window.location=") });
  }

  offlineScript.runInNewContext(sandbox);
  return { document, languageSwitch, buttons, titleEl, messageEl, retryEl, sentinelCalls };
}

function assertDomState(mounted, expectedLocale, expectedRetryHref, options = {}) {
  const strings = EXPECTED_COPY[expectedLocale];
  assert.equal(mounted.document.documentElement.lang, expectedLocale);
  assert.equal(mounted.document.title, strings.documentTitle);
  assert.equal(mounted.titleEl.textContent, strings.title);
  assert.equal(mounted.messageEl.textContent, strings.message);
  assert.equal(mounted.retryEl.textContent, strings.retry);
  assert.equal(mounted.languageSwitch.getAttribute("aria-label"), strings.language);
  const pressedTrue = mounted.buttons.filter((b) => b.getAttribute("aria-pressed") === "true");
  const pressedFalse = mounted.buttons.filter((b) => b.getAttribute("aria-pressed") === "false");
  assert.equal(pressedTrue.length, 1);
  assert.equal(pressedFalse.length, 2);
  assert.equal(pressedTrue[0].dataset.offlineLocale, expectedLocale);
  if (!options.minimalRetry) {
    assert.equal(mounted.retryEl.getAttribute("href"), expectedRetryHref);
    assert.equal(mounted.retryEl.href, expectedRetryHref);
  }
  assert.deepEqual(mounted.sentinelCalls, []);
}

const CASES = [
  { id: "01-explicit-en-on-vi-legal", location: { href: `${ORIGIN}/legal?lang=en`, origin: ORIGIN }, browser: "vi-VN", expectedLocale: "en", expectedRetry: "/legal?lang=en", clicks: [["zh", "zh", "/legal?lang=zh"], ["vi", "vi", "/legal?lang=vi"]] },
  { id: "02-explicit-zh-on-en-privacy", location: { href: `${ORIGIN}/privacy?lang=zh`, origin: ORIGIN }, browser: "en-US", expectedLocale: "zh", expectedRetry: "/privacy?lang=zh", clicks: [["vi", "vi", "/privacy?lang=vi"]] },
  { id: "03-explicit-vi-on-zh-welcome", location: { href: `${ORIGIN}/welcome?lang=vi`, origin: ORIGIN }, browser: "zh-CN", expectedLocale: "vi", expectedRetry: "/welcome?lang=vi", clicks: [["en", "en", "/welcome?lang=en"]] },
  { id: "04-http-localhost-port-allowed", location: { href: "http://localhost:8000/welcome?lang=zh#top", origin: "http://localhost:8000" }, browser: "en-US", expectedLocale: "zh", expectedRetry: "/welcome?lang=zh#top", clicks: [["en", "en", "/welcome?lang=en#top"]] },
  { id: "05-missing-lang-uses-browser-en", location: { href: `${ORIGIN}/legal`, origin: ORIGIN }, browser: "en-US", expectedLocale: "en", expectedRetry: "/legal?lang=en" },
  { id: "06-unsupported-lang-uses-underscore-browser-zh", location: { href: `${ORIGIN}/privacy?lang=fr`, origin: ORIGIN }, browser: "ZH_TW", expectedLocale: "zh", expectedRetry: "/privacy?lang=zh" },
  { id: "07-empty-lang-unsupported-browser-defaults-vi", location: { href: `${ORIGIN}/welcome?lang=`, origin: ORIGIN }, browser: "fr-FR", expectedLocale: "vi", expectedRetry: "/welcome?lang=vi" },
  { id: "08-missing-navigator-language-defaults-vi", location: { href: `${ORIGIN}/legal`, origin: ORIGIN }, navigator: {}, expectedLocale: "vi", expectedRetry: "/legal?lang=vi" },
  { id: "09-missing-navigator-object-defaults-vi", location: { href: `${ORIGIN}/privacy`, origin: ORIGIN }, navigator: undefined, expectedLocale: "vi", expectedRetry: "/privacy?lang=vi" },
  { id: "10-empty-navigator-language-defaults-vi", location: { href: `${ORIGIN}/welcome`, origin: ORIGIN }, navigator: { language: "" }, expectedLocale: "vi", expectedRetry: "/welcome?lang=vi" },
  { id: "11-uppercase-EN-query-invalid-uses-browser", location: { href: `${ORIGIN}/legal?lang=EN`, origin: ORIGIN }, browser: "vi-VN", expectedLocale: "vi", expectedRetry: "/legal?lang=vi" },
  { id: "12-region-en-US-query-invalid-uses-browser", location: { href: `${ORIGIN}/privacy?lang=en-US`, origin: ORIGIN }, browser: "zh-CN", expectedLocale: "zh", expectedRetry: "/privacy?lang=zh" },
  { id: "13-uppercase-ZH-query-invalid-uses-browser", location: { href: `${ORIGIN}/welcome?lang=ZH`, origin: ORIGIN }, browser: "en_GB", expectedLocale: "en", expectedRetry: "/welcome?lang=en" },
  { id: "14-public-login-opaque-next-with-inner-lang", location: { href: `${ORIGIN}/login?lang=en&next=%2Fvideo%2Fproduct%3Flang%3Den#auth`, origin: ORIGIN }, browser: "vi-VN", expectedLocale: "en", expectedRetry: "/login?lang=en&next=%2Fvideo%2Fproduct%3Flang%3Den#auth", clicks: [["zh", "zh", "/login?lang=zh&next=%2Fvideo%2Fproduct%3Flang%3Den#auth"], ["vi", "vi", "/login?lang=vi&next=%2Fvideo%2Fproduct%3Flang%3Den#auth"]] },
  { id: "15-public-register-opaque-next-duplicates-hash", location: { href: `${ORIGIN}/register?lang=zh&next=%2Fprojects&utm=pwa&utm=offline#signup`, origin: ORIGIN }, browser: "en-US", expectedLocale: "zh", expectedRetry: "/register?lang=zh&next=%2Fprojects&utm=pwa&utm=offline#signup", clicks: [["en", "en", "/register?lang=en&next=%2Fprojects&utm=pwa&utm=offline#signup"]] },
  { id: "16-public-login-external-opaque-next-kept", location: { href: `${ORIGIN}/login?next=%2F%2Fevil.example%2Fsteal&lang=en`, origin: ORIGIN }, browser: "vi-VN", expectedLocale: "en", expectedRetry: "/login?next=%2F%2Fevil.example%2Fsteal&lang=en", clicks: [["zh", "zh", "/login?next=%2F%2Fevil.example%2Fsteal&lang=zh"]] },
  { id: "17-public-duplicate-lang-collapsed-other-dupes-kept", location: { href: `${ORIGIN}/legal?tag=alpha&tag=beta&lang=en&lang=en#notes`, origin: ORIGIN }, browser: "vi-VN", expectedLocale: "en", expectedRetry: "/legal?tag=alpha&tag=beta&lang=en#notes", clicks: [["zh", "zh", "/legal?tag=alpha&tag=beta&lang=zh#notes"]] },
  { id: "18-private-path-valid-lang-retry-welcome", location: { href: `${ORIGIN}/dashboard?lang=zh&returnTo=%2Flegal`, origin: ORIGIN }, browser: "en-US", expectedLocale: "zh", expectedRetry: "/welcome", clicks: [["en", "en", "/welcome"]] },
  { id: "19-api-path-lookalike-retry-welcome", location: { href: `${ORIGIN}/api/welcome?lang=en`, origin: ORIGIN }, browser: "vi-VN", expectedLocale: "en", expectedRetry: "/welcome" },
  { id: "20-static-offline-lookalike-retry-welcome", location: { href: `${ORIGIN}/static/offline?lang=zh`, origin: ORIGIN }, browser: "en-US", expectedLocale: "zh", expectedRetry: "/welcome", clicks: [["vi", "vi", "/welcome"]] },
  { id: "21-trailing-slash-lookalike-retry-welcome", location: { href: `${ORIGIN}/legal/?lang=en`, origin: ORIGIN }, browser: "vi-VN", expectedLocale: "en", expectedRetry: "/welcome" },
  { id: "22-prefix-suffix-lookalike-retry-welcome", location: { href: `${ORIGIN}/welcome-back?lang=en`, origin: ORIGIN }, browser: "vi-VN", expectedLocale: "en", expectedRetry: "/welcome" },
  { id: "23-nested-login-callback-lookalike-retry-welcome", location: { href: `${ORIGIN}/login/callback?lang=zh`, origin: ORIGIN }, browser: "en-US", expectedLocale: "zh", expectedRetry: "/welcome" },
  { id: "24-uppercase-path-lookalike-retry-welcome", location: { href: `${ORIGIN}/Login?lang=en`, origin: ORIGIN }, browser: "vi-VN", expectedLocale: "en", expectedRetry: "/welcome" },
  { id: "25-root-path-nonallowlisted-retry-welcome", location: { href: `${ORIGIN}/?lang=en`, origin: ORIGIN }, browser: "vi-VN", expectedLocale: "en", expectedRetry: "/welcome" },
  { id: "26-non-http-file-protocol-no-locale-query", location: { href: "file:///legal?lang=zh", origin: "null" }, browser: "en-US", expectedLocale: "en", expectedRetry: "/welcome", clicks: [["zh", "zh", "/welcome"]] },
  { id: "27-non-http-javascript-protocol-no-locale-query", location: { href: "javascript:alert(1)?lang=zh", origin: ORIGIN }, browser: "vi-VN", expectedLocale: "vi", expectedRetry: "/welcome" },
  { id: "28-malformed-href-no-throw-no-locale-query", location: { href: "://bad url?lang=zh", origin: ORIGIN }, browser: "en-US", expectedLocale: "en", expectedRetry: "/welcome", clicks: [["vi", "vi", "/welcome"]] },
  { id: "29-cross-origin-href-no-locale-query", location: { href: "https://evil.example/login?lang=zh&next=%2Fprojects", origin: ORIGIN }, browser: "en-US", expectedLocale: "en", expectedRetry: "/welcome", clicks: [["vi", "vi", "/welcome"]] },
  { id: "30-cross-port-origin-mismatch-no-locale-query", location: { href: "https://app.toanaas.vn:9443/legal?lang=zh", origin: "https://app.toanaas.vn:8443" }, browser: "en-US", expectedLocale: "en", expectedRetry: "/welcome" },
  { id: "31-missing-location-origin-unsafe-no-locale-query", location: { href: `${ORIGIN}/legal?lang=zh` }, browser: "en-US", expectedLocale: "en", expectedRetry: "/welcome", clicks: [["zh", "zh", "/welcome"]] },
  { id: "32-missing-location-object-no-locale-query", location: undefined, browser: "zh-CN", expectedLocale: "zh", expectedRetry: "/welcome", clicks: [["en", "en", "/welcome"]] },
  { id: "33-missing-URL-global-no-locale-query", location: { href: `${ORIGIN}/legal?lang=zh`, origin: ORIGIN }, hasURL: false, browser: "en-US", expectedLocale: "en", expectedRetry: "/welcome", clicks: [["zh", "zh", "/welcome"]] },
];

test("static offline HTML preserves /welcome anchor fallback and locale controls", () => {
  const parsed = parseOfflineHtml(offlineHtmlSource);
  assert.equal(parsed.retryHref, "/welcome");
  assert.equal(parsed.htmlLang, "vi");
  assert.deepEqual(
    parsed.buttons.map((b) => [b.locale, b.pressed]),
    [["vi", "true"], ["en", "false"], ["zh", "false"]],
  );
});

test("old minimal mount without location/URL and minimal retry object keeps working", () => {
  const mounted = mountOfflineDom({ hasURL: false, navigator: { language: "zh-CN" }, minimalRetry: true });
  assertDomState(mounted, "zh", null, { minimalRetry: true });
  mounted.buttons.find((b) => b.dataset.offlineLocale === "en").click();
  assertDomState(mounted, "en", null, { minimalRetry: true });
});

test("offline continuity matrix", async (t) => {
  for (const item of CASES) {
    await t.test(item.id, () => {
      const mounted = mountOfflineDom(item);
      assertDomState(mounted, item.expectedLocale, item.expectedRetry);
      for (const [clickLocale, nextLocale, nextRetry] of item.clicks || []) {
        const btn = mounted.buttons.find((b) => b.dataset.offlineLocale === clickLocale);
        assert.ok(btn, `Missing button for locale ${clickLocale}`);
        btn.click();
        assertDomState(mounted, nextLocale, nextRetry);
      }
    });
  }
});
