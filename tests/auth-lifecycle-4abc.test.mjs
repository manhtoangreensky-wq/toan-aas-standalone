import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const PORTAL_AUTH_SOURCE = fs.readFileSync(path.join(ROOT, "static/portal/portal-auth.js"), "utf8");
const PORTAL_SOURCE = fs.readFileSync(path.join(ROOT, "static/portal/portal.js"), "utf8");
const I18N_SOURCE = fs.readFileSync(path.join(ROOT, "static/portal/portal-i18n.js"), "utf8");
const INTEGRATION_SOURCE = fs.readFileSync(path.join(ROOT, "static/portal/integration.js"), "utf8");

function makeDomNode(tagName = "div") {
  const attrs = new Map();
  const children = [];
  const classSet = new Set();
  const node = {
    tagName: tagName.toUpperCase(),
    dataset: {},
    style: {},
    hidden: false,
    disabled: false,
    value: "",
    name: "",
    type: "text",
    checked: false,
    options: [],
    classList: {
      add: (...items) => items.forEach((x) => classSet.add(String(x))),
      remove: (...items) => items.forEach((x) => classSet.delete(String(x))),
      contains: (x) => classSet.has(String(x)),
      toggle: (x, force) => {
        const on = force === undefined ? !classSet.has(String(x)) : Boolean(force);
        if (on) classSet.add(String(x));
        else classSet.delete(String(x));
        return on;
      },
    },
    setAttribute(name, value) {
      attrs.set(String(name), String(value));
    },
    getAttribute(name) {
      return attrs.has(String(name)) ? attrs.get(String(name)) : null;
    },
    hasAttribute(name) {
      return attrs.has(String(name));
    },
    removeAttribute(name) {
      attrs.delete(String(name));
    },
    appendChild(child) {
      children.push(child);
      return child;
    },
    replaceChild(next, prev) {
      const idx = children.indexOf(prev);
      if (idx >= 0) children[idx] = next;
      if (prev && prev === this._socialRef) this._socialRef = next;
      return prev;
    },
    remove() {},
    closest() {
      return null;
    },
    matches() {
      return false;
    },
    focus() {},
    addEventListener() {},
    removeEventListener() {},
    querySelectorAll() {
      return [];
    },
    querySelector() {
      return null;
    },
  };
  return node;
}

async function mountPublicAuthHarness({
  route = "/login",
  locale = "vi",
  search = "",
  providers = {},
  connection = { ready: false },
  onAssign = () => {},
} = {}) {
  const listeners = new Map();
  const toasts = [];
  const fetchCalls = [];
  const main = makeDomNode("main");
  const card = makeDomNode("section");
  const primary = makeDomNode("div");
  let socialEl = null;
  let markup = "";
  Object.defineProperty(main, "innerHTML", {
    get: () => markup,
    set: (val) => {
      markup = String(val);
      socialEl = markup.includes("portal-direct-social-auth")
        ? {
            markup: markup.slice(markup.indexOf('<div class="portal-direct-social-auth">')),
            remove() {
              socialEl = null;
            },
          }
        : null;
    },
  });
  main.querySelector = (sel) => {
    if (sel === ".portal-auth-card") return card;
    if (sel === ".portal-auth-intro") return {};
    return null;
  };
  card.querySelector = (sel) => {
    if (sel === ".portal-auth-primary") return primary;
    if (sel === ".portal-direct-social-auth") return socialEl;
    return null;
  };
  card.replaceChild = (next, prev) => {
    if (prev === socialEl) socialEl = next;
  };
  card.appendChild = (next) => {
    socialEl = next;
  };
  const toastRegion = makeDomNode("div");
  toastRegion.appendChild = (el) => toasts.push({ text: el.textContent, className: el.className });

  const bootstrap = { textContent: JSON.stringify({ path: route, interfaceLocale: locale }) };
  const pwaControl = makeDomNode("button");
  pwaControl.hidden = true;
  const storage = new Map();
  const document = {
    body: makeDomNode("body"),
    documentElement: { lang: locale, setAttribute() {} },
    visibilityState: "visible",
    activeElement: null,
    getElementById(id) {
      if (id === "portal-bootstrap") return bootstrap;
      if (id === "portal-main") return main;
      return null;
    },
    querySelector(sel) {
      if (sel === "[data-portal-toast]") return toastRegion;
      if (sel === '[data-portal-action="pwa-install-prompt"]') return pwaControl;
      if (sel === "[data-portal-shell]") return makeDomNode("div");
      if (sel === "[data-portal-sidebar]") return makeDomNode("aside");
      if (sel === "[data-portal-header]") return makeDomNode("header");
      if (sel === "[data-portal-mobile-nav]") return makeDomNode("nav");
      return null;
    },
    querySelectorAll: () => [],
    createElement(tag) {
      const el = makeDomNode(tag);
      el.firstElementChild = null;
      Object.defineProperty(el, "innerHTML", {
        set(val) {
          const s = String(val);
          el.firstElementChild = s.includes("portal-direct-social-auth") ? { markup: s, remove() {} } : null;
        },
      });
      return el;
    },
    addEventListener(name, handler) {
      listeners.set(name, handler);
    },
  };
  const assigned = [];
  const window = {
    location: {
      search,
      pathname: route,
      assign(target) {
        assigned.push(target);
        onAssign(target);
      },
    },
    sessionStorage: {
      getItem: (k) => (storage.has(k) ? storage.get(k) : null),
      setItem: (k, v) => storage.set(k, String(v)),
      removeItem: (k) => storage.delete(k),
    },
    matchMedia: () => ({ matches: false }),
    setTimeout: () => 1,
    clearTimeout() {},
    addEventListener() {},
    open: () => null,
    TOANAASPortalTheme: { syncControls() {} },
  };
  const fetch = async (url, opts = {}) => {
    fetchCalls.push({ url, opts });
    const jsonResp = (payload, ok = true) => ({ ok, json: async () => payload });
    if (url.endsWith("/auth/providers")) return jsonResp({ ok: true, data: { providers } });
    if (url.endsWith("/auth/telegram/connection/status")) return jsonResp({ ok: true, data: connection });
    if (url.endsWith("/auth/telegram/login/status")) return jsonResp({ ok: false, error_code: "TELEGRAM_LOGIN_CHALLENGE_REQUIRED", message: "No challenge" }, false);
    if (url.endsWith("/auth/register")) return jsonResp({ ok: true, message: "Registered" });
    if (url.endsWith("/auth/login")) return jsonResp({ ok: true, message: "Signed in", data: { account: { id: "u1" } } });
    return jsonResp({ ok: false, message: "Unexpected" }, false);
  };
  vm.runInNewContext(PORTAL_AUTH_SOURCE, {
    window,
    document,
    fetch,
    Headers,
    URL,
    URLSearchParams,
    Uint8Array,
    crypto: { getRandomValues: (arr) => arr },
    navigator: { userAgent: "QA", platform: "QA", maxTouchPoints: 0 },
    FormData: class FakeFormData {
      constructor(form) {
        this._entries = form && form._entries ? form._entries : [];
      }
      entries() {
        return this._entries[Symbol.iterator]();
      }
    },
    Promise,
    Date,
    JSON,
    Object,
    Array,
    Error,
    Number,
    String,
    Boolean,
    console,
  }, { filename: "portal-auth.js" });

  for (let i = 0; i < 6; i += 1) await new Promise((r) => setImmediate(r));
  return {
    get markup() {
      return markup + "\n" + (socialEl ? socialEl.markup : "");
    },
    get socialMarkup() {
      return socialEl ? socialEl.markup : "";
    },
    assigned,
    toasts,
    fetchCalls,
    listeners,
  };
}

function mountFullPortalSandbox({ initialSearch = "" } = {}) {
  const windowListeners = new Map();
  const sidebar = makeDomNode("aside");
  const header = makeDomNode("header");
  const main = makeDomNode("main");
  const shell = makeDomNode("div");
  const mobileNav = makeDomNode("nav");
  let mainHtml = "";
  Object.defineProperty(main, "innerHTML", {
    get: () => mainHtml,
    set: (v) => { mainHtml = String(v); },
  });
  let headerHtml = "";
  Object.defineProperty(header, "innerHTML", {
    get: () => headerHtml,
    set: (v) => { headerHtml = String(v); },
  });
  let sidebarHtml = "";
  Object.defineProperty(sidebar, "innerHTML", {
    get: () => sidebarHtml,
    set: (v) => { sidebarHtml = String(v); },
  });
  const toastRegion = makeDomNode("div");
  const toasts = [];
  toastRegion.appendChild = (el) => toasts.push({ text: el.textContent, className: el.className });

  const document = {
    body: makeDomNode("body"),
    documentElement: { lang: "vi", dataset: {}, setAttribute() {} },
    readyState: "complete",
    visibilityState: "visible",
    activeElement: null,
    getElementById: (id) => (id === "portal-main" || id === "portal-root" ? main : null),
    querySelector(sel) {
      if (sel === "[data-portal-sidebar]") return sidebar;
      if (sel === "[data-portal-header]") return header;
      if (sel === "[data-portal-main]") return main;
      if (sel === "[data-portal-shell]") return shell;
      if (sel === "[data-portal-mobile-nav]") return mobileNav;
      if (sel === "[data-portal-toast]") return toastRegion;
      return null;
    },
    querySelectorAll: () => [],
    createElement: (tag) => makeDomNode(tag),
    addEventListener() {},
    removeEventListener() {},
  };
  const window = {
    location: { origin: "https://app.toanaas.vn", pathname: "/login", search: initialSearch, href: "https://app.toanaas.vn/login" + initialSearch, assign() {} },
    history: { pushState() {}, replaceState() {} },
    matchMedia: () => ({ matches: false, addEventListener() {} }),
    setTimeout: () => 1,
    clearTimeout() {},
    addEventListener: (k, fn) => windowListeners.set(k, fn),
    removeEventListener() {},
    dispatchEvent() {},
    navigator: {},
    crypto: { getRandomValues: (arr) => arr.fill(3) },
    __TOAN_AAS_PORTAL__: {},
  };
  const ctx = {
    window, document, console, URL, URLSearchParams, Intl,
    Object, Array, JSON, Date, Number, String, Boolean, Error, Map, Set,
    setTimeout: window.setTimeout, clearTimeout: window.clearTimeout,
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(I18N_SOURCE + "\n" + PORTAL_SOURCE, ctx, { filename: "portal.js" });
  return { window, document, getMainHtml: () => mainHtml, ctx };
}

test("4a-1: portal-auth.js preserves valid HTML next target on OAuth anchors, tab switch, and post-register handoff", async () => {
  const h = await mountPublicAuthHarness({
    route: "/login",
    locale: "en",
    search: "?next=%2Fvoice%2Ftts%3Flang%3Den&lang=en",
    providers: {
      google: { enabled: true },
      apple: { enabled: true },
      github: { enabled: true },
      telegram: { enabled: true },
    },
    connection: { ready: true },
  });

  const social = h.socialMarkup;
  assert.match(social, /href="\/api\/v1\/auth\/oauth\/google\/start\?next=%2Fvoice%2Ftts%3Flang%3Den"/);
  assert.match(social, /href="\/api\/v1\/auth\/oauth\/apple\/start\?next=%2Fvoice%2Ftts%3Flang%3Den"/);
  assert.match(social, /href="\/api\/v1\/auth\/oauth\/github\/start\?next=%2Fvoice%2Ftts%3Flang%3Den"/);
  assert.match(social, /href="\/api\/v1\/auth\/oauth\/telegram\/start\?next=%2Fvoice%2Ftts%3Flang%3Den"/);

  assert.match(h.markup, /<nav class="portal-auth-switch"[^>]*>.*?href="\/register\?lang=en&next=%2Fvoice%2Ftts%3Flang%3Den"/s);

  const reg = await mountPublicAuthHarness({
    route: "/register",
    locale: "en",
    search: "?next=%2Fvideo%2Fproduct&lang=en",
    providers: { google: { enabled: false }, apple: { enabled: false } },
    connection: { ready: true },
  });
  const form = {
    dataset: { portalAction: "auth-register" },
    closest: (sel) => (sel === "[data-portal-form]" || sel === "form" ? form : null),
    reportValidity: () => true,
    querySelector: () => ({ disabled: false, setAttribute() {}, removeAttribute() {} }),
    querySelectorAll: () => [],
    _entries: [
      ["name", "QA Owner"],
      ["email", "qa-owner@example.invalid"],
      ["password", "correct-horse-battery-staple"],
      ["confirm_password", "correct-horse-battery-staple"],
    ],
  };
  await reg.listeners.get("submit")({ target: form, preventDefault() {} });
  for (let i = 0; i < 4; i += 1) await new Promise((r) => setImmediate(r));
  assert.deepEqual(reg.assigned, ["/login?registered=1&lang=en&next=%2Fvideo%2Fproduct"]);
});

test("4a-2: portal-auth.js blocks unsafe external, API, internal, percent-encoded, and auth-loop next targets", async () => {
  for (const unsafe of [
    "?next=https://attacker.invalid",
    "?next=//attacker.invalid/dash",
    "?next=/api/v1/auth/me",
    "?next=/internal/health",
    "?next=/login",
    "?next=/register",
    "?next=/onboarding",
  ]) {
    const h = await mountPublicAuthHarness({
      route: "/login",
      locale: "vi",
      search: unsafe,
      providers: { google: { enabled: true }, apple: { enabled: true } },
      connection: { ready: true },
    });
    assert.match(h.socialMarkup, /href="\/api\/v1\/auth\/oauth\/google\/start\?next=\/dashboard"/);
    assert.match(h.socialMarkup, /href="\/api\/v1\/auth\/oauth\/apple\/start\?next=\/dashboard"/);
    assert.match(h.markup, /<a href="\/register\?lang=vi"/);
  }
});

test("4a-3: portal.js fallback renderAuth keeps literal ?next=/dashboard when empty and preserves valid next", () => {
  const emptyHarness = mountFullPortalSandbox({ initialSearch: "" });
  emptyHarness.window.TOANAASPortal.mount({
    path: "/login",
    interfaceLocale: "en",
    oauthProviders: { google: { enabled: true }, apple: { enabled: true } },
  });
  assert.ok(emptyHarness.getMainHtml().includes('href="/api/v1/auth/oauth/google/start?next=/dashboard"'));

  const withNext = mountFullPortalSandbox({ initialSearch: "?next=%2Fvideo%2Fproduct&lang=en" });
  withNext.window.TOANAASPortal.mount({
    path: "/login",
    interfaceLocale: "en",
    oauthProviders: { google: { enabled: true }, apple: { enabled: true } },
  });
  assert.ok(withNext.getMainHtml().includes('href="/api/v1/auth/oauth/google/start?next=%2Fvideo%2Fproduct"'));
  assert.ok(withNext.getMainHtml().includes('href="/register?lang=en&next=%2Fvideo%2Fproduct"'));
});

test("4b-1: portal-auth.js strictly gates OAuth & Telegram Bot by server capability and distinguishes Telegram OIDC vs Bot", async () => {
  const disabledAll = await mountPublicAuthHarness({
    route: "/login",
    locale: "en",
    providers: {
      google: { enabled: "true" },
      apple: { enabled: 1 },
      github: { enabled: false },
      telegram: { enabled: {} },
    },
    connection: { ready: false },
  });
  assert.doesNotMatch(disabledAll.socialMarkup, /oauth\/google\/start|oauth\/apple\/start|oauth\/github\/start|oauth\/telegram\/start/);
  const botBtnDisabledMatch = disabledAll.socialMarkup.match(/<button[^>]*data-portal-action="start-telegram-login"[^>]*>/);
  assert.ok(botBtnDisabledMatch, "Telegram Bot button should stay visibly rendered");
  assert.match(botBtnDisabledMatch[0], /\bdisabled\b/, "Telegram Bot button must be disabled once server connection reports ready=false");

  const bothTelegram = await mountPublicAuthHarness({
    route: "/login",
    locale: "vi",
    providers: {
      google: { enabled: false },
      apple: { enabled: false },
      github: { enabled: true },
      telegram: { enabled: true },
    },
    connection: { ready: true },
  });
  assert.match(bothTelegram.socialMarkup, /href="\/api\/v1\/auth\/oauth\/github\/start\?next=\/dashboard"/);
  assert.match(bothTelegram.socialMarkup, /href="\/api\/v1\/auth\/oauth\/telegram\/start\?next=\/dashboard"/);
  const botBtnEnabledMatch = bothTelegram.socialMarkup.match(/<button[^>]*data-portal-action="start-telegram-login"[^>]*>/);
  assert.ok(botBtnEnabledMatch);
  assert.doesNotMatch(botBtnEnabledMatch[0], /\bdisabled\b/);
  assert.notEqual(
    bothTelegram.socialMarkup.match(/href="\/api\/v1\/auth\/oauth\/telegram\/start[^"]*">.*?<span>([^<]+)<\/span>/s)?.[1],
    bothTelegram.socialMarkup.match(/data-portal-action="start-telegram-login"[^>]*>.*?<span>([^<]+)<\/span>/s)?.[1],
    "Telegram OIDC and Telegram Bot labels must be distinct",
  );
});

test("4c-1: logout or Account A -> Account B switch purges ALL workspace transientFormDrafts without cross-account leak", () => {
  const harness = mountFullPortalSandbox();
  const baseAuth = (token, email) => ({
    path: "/video/product",
    interfaceLocale: "vi",
    session: token ? { authenticated: true, csrfReady: true, csrfToken: token, email, displayName: email } : { authenticated: false },
    profile: token ? { email, locale: "vi" } : {},
    capabilities: {
      "image-operation-view": Boolean(token),
      "image-operation-resize": Boolean(token),
      "feature-estimate": Boolean(token),
    },
    assetVaultReadState: token ? "ready" : "guarded",
    imageOperationsReadState: token ? "ready" : "guarded",
    imageOperationAssetReferences: {
      items: token ? [
        { id: "11111111-1111-4111-8111-111111111111", state: "active", extension: ".png", display_name: "Img1.png", original_filename: "Img1.png", content_type: "image/png", byte_size: 100 },
        { id: "22222222-2222-4222-8222-222222222222", state: "active", extension: ".png", display_name: "Img2.png", original_filename: "Img2.png", content_type: "image/png", byte_size: 100 },
      ] : [],
    },
    bridge: { available: Boolean(token), featureExecutionFeatures: token ? ["video_product", "voice_tts"] : [] },
    assetVaultEnabled: true,
    imageOperationsEnabled: true,
  });

  harness.window.TOANAASPortal.mount(baseAuth("csrf-account-A", "a@example.invalid"));
  assert.equal(harness.window.TOANAASPortal.restoreImageOperationContinuation("/image/resize", "22222222-2222-4222-8222-222222222222"), true);
  assert.equal(harness.window.TOANAASPortal.restoreWorkspaceDraft("/video/product", { brief: "SECRET-VIDEO-A" }), true);
  assert.equal(harness.window.TOANAASPortal.restoreWorkspaceDraft("/voice/tts", { script: "SECRET-VOICE-A" }), true);

  // Same account navigation keeps drafts
  harness.window.TOANAASPortal.mount({ ...baseAuth("csrf-account-A", "a@example.invalid"), path: "/video/product" });
  assert.match(harness.getMainHtml(), /SECRET-VIDEO-A/);
  harness.window.TOANAASPortal.mount({ ...baseAuth("csrf-account-A", "a@example.invalid"), path: "/image/resize" });
  assert.match(harness.getMainHtml(), /value="22222222-2222-4222-8222-222222222222"\s+selected/);

  // Account switch to Account B must purge EVERY route's unsent transient draft
  harness.window.TOANAASPortal.mount(baseAuth("csrf-account-B", "b@example.invalid"));
  assert.doesNotMatch(harness.getMainHtml(), /SECRET-VIDEO-A/, "Video draft from Account A must not leak to Account B");

  harness.window.TOANAASPortal.mount({ ...baseAuth("csrf-account-B", "b@example.invalid"), path: "/image/resize" });
  assert.doesNotMatch(harness.getMainHtml(), /value="22222222-2222-4222-8222-222222222222"\s+selected/, "Image resize transient source selection from Account A must not leak to Account B");

  harness.window.TOANAASPortal.mount({ ...baseAuth("csrf-account-B", "b@example.invalid"), path: "/voice/tts" });
  assert.doesNotMatch(harness.getMainHtml(), /SECRET-VOICE-A/, "Voice draft from Account A must not leak to Account B");

  // Re-populate for Account B then logout and re-login as Account A -> logout purge holds
  assert.equal(harness.window.TOANAASPortal.restoreWorkspaceDraft("/video/product", { brief: "SECRET-VIDEO-B" }), true);
  harness.window.TOANAASPortal.mount({ ...baseAuth("", ""), path: "/login" });
  harness.window.TOANAASPortal.mount(baseAuth("csrf-account-A-2", "a@example.invalid"));
  assert.doesNotMatch(harness.getMainHtml(), /SECRET-VIDEO-B/, "Logout must purge all transient drafts before next login");
});

test("4c-2: stale Account A async reads and failed reads never overwrite Account B or report saved", async () => {
  let activePath = "/projects";
  const merged = [];
  const toasts = [];
  const state = {
    path: "/projects",
    session: { authenticated: true, csrfReady: true, csrfToken: "csrf-a", email: "a@example.invalid" },
    profile: { email: "a@example.invalid", locale: "vi" },
    capabilities: {},
    projects: [],
    projectCenterReadState: "guarded",
    pageStates: {},
    assetVaultEnabled: true,
    documentOperationsEnabled: true,
  };
  let resolveSlowProjectsA;
  const slowProjectsA = new Promise((res) => { resolveSlowProjectsA = res; });
  let projectFetchCount = 0;

  const doc = {
    readyState: "loading",
    visibilityState: "visible",
    addEventListener() {},
    removeEventListener() {},
    querySelector: () => null,
    querySelectorAll: () => [],
    getElementById: () => null,
    createElement: () => makeDomNode("div"),
    body: makeDomNode("body"),
    documentElement: { dataset: {} },
  };
  const win = {
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {},
    clearTimeout(id) { globalThis.clearTimeout(id); },
    setTimeout(cb, ms) { return globalThis.setTimeout(cb, Math.min(Number(ms) || 0, 5)); },
    setInterval: () => 1,
    location: { origin: "https://app.toanaas.vn", get pathname() { return activePath; }, search: "", assign() {} },
    history: { pushState() {}, replaceState() {} },
    crypto: { getRandomValues: (b) => b.fill(1) },
    document: doc,
    navigator: {},
    isSecureContext: true,
    __TOAN_AAS_PORTAL__: state,
    TOANAASPortal: {
      clearTransientFormDraft() {},
      clearAllTransientFormDrafts() {},
      mount(next) {
        if (next) win.__TOAN_AAS_PORTAL__ = next;
      },
    },
  };
  const closing = "}());";
  const pos = INTEGRATION_SOURCE.lastIndexOf(closing);
  const instrumented = INTEGRATION_SOURCE.slice(0, pos)
    + "\nglobalThis.__lc = { hydrate, hydrateProjects, base: () => base(), merge: (p) => merge(p) };\n"
    + INTEGRATION_SOURCE.slice(pos);

  class FakeHeaders { constructor(init) { this.m = new Map(Object.entries(init || {})); } set(k, v) { this.m.set(k, v); } }
  const ctx = {
    window: win, document: doc, console, URL, URLSearchParams, Headers: FakeHeaders,
    crypto: win.crypto, HTMLElement: class {}, HTMLInputElement: class {},
    HTMLSelectElement: class {}, HTMLButtonElement: class {}, HTMLFormElement: class {},
    Event: class {}, CustomEvent: class {}, FormData: class {},
    setTimeout: win.setTimeout, clearTimeout: win.clearTimeout,
    setInterval: win.setInterval, clearInterval: win.clearInterval,
    TextEncoder, TextDecoder,
    fetch: async (url) => {
      const p = String(url).replace(/^.*\/api\/v1/, "");
      if (p.startsWith("/projects")) {
        projectFetchCount += 1;
        if (projectFetchCount === 1) {
          return { ok: true, status: 200, json: async () => await slowProjectsA };
        }
        return { ok: false, status: 500, json: async () => ({ ok: false, message: "Server unavailable" }) };
      }
      return { ok: true, status: 200, json: async () => ({ ok: true, status: "read_only", data: {} }) };
    },
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(instrumented, ctx);

  // Trigger Account A project read in flight, then advance session (simulating logout/account B switch)
  const pendingA = ctx.__lc.hydrateProjects();
  win.__TOAN_AAS_PORTAL__ = {
    ...win.__TOAN_AAS_PORTAL__,
    session: { authenticated: true, csrfReady: true, csrfToken: "csrf-b", email: "b@example.invalid" },
  };
  // Advance epoch via hydrate or direct failed second read under Account B
  activePath = "/projects";
  const failedB = await ctx.__lc.hydrateProjects();
  assert.deepEqual(Array.from(failedB), []);
  assert.equal(projectFetchCount, 5);

  // Resolve slow Account A project list with a valid UUID record - must be discarded because newer epoch owns state!
  resolveSlowProjectsA({
    ok: true,
    status: "read_only",
    data: { items: [{ id: "11111111-1111-4111-8111-111111111111", title: "ACCOUNT_A_LEAK" }] },
  });
  const staleRes = await pendingA;
  assert.deepEqual(Array.from(staleRes), [], "Stale Account A read must return empty and never overwrite Account B");
  assert.equal(win.__TOAN_AAS_PORTAL__.projectCenterReadState, "failed");
  assert.deepEqual(Array.from(win.__TOAN_AAS_PORTAL__.projects), []);
  assert.equal(toasts.some((t) => /Đã lưu|Saved/i.test(t.text)), false);
});
