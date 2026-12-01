import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const I18N_PATH = path.join(REPO_ROOT, "static", "portal", "portal-i18n.js");
const PORTAL_PATH = path.join(REPO_ROOT, "static", "portal", "portal.js");
const PORTAL_ANCHOR = "  window.TOANAASPortal = Object.freeze({";
const TEST_EXPOSURE =
  "  window.__VOICE_FLOW_GUIDANCE_TEST__ = Object.freeze({ renderVoiceHub, renderFormCard, renderVoiceFlowState, renderVoiceVault, normalizeBootstrap, resolvePage });\n";
const scriptCache = new Map();

function compileRawScript(filePath, exposePortalHelpers = false) {
  const raw = fs.readFileSync(filePath, "utf8");
  const hit = scriptCache.get(filePath);
  if (hit && hit.raw === raw) return hit.script;
  let code = raw;
  if (exposePortalHelpers) {
    const idx = raw.indexOf(PORTAL_ANCHOR);
    assert.notEqual(idx, -1, `Missing anchor in ${filePath}`);
    assert.equal(raw.indexOf(PORTAL_ANCHOR, idx + PORTAL_ANCHOR.length), -1, `Anchor not unique in ${filePath}`);
    code = raw.slice(0, idx) + TEST_EXPOSURE + raw.slice(idx);
  }
  const script = new vm.Script(code, { filename: filePath });
  scriptCache.set(filePath, { raw, script });
  return script;
}

function makeStorage() {
  const m = new Map();
  return {
    get length() { return m.size; },
    key: (i) => Array.from(m.keys())[i] ?? null,
    getItem: (k) => (m.has(String(k)) ? m.get(String(k)) : null),
    setItem: (k, v) => { m.set(String(k), String(v)); },
    removeItem: (k) => { m.delete(String(k)); },
    clear: () => { m.clear(); },
  };
}

function makeElement(tag, locale) {
  const attrs = new Map();
  return {
    tagName: String(tag || "div").toUpperCase(),
    nodeType: 1,
    lang: locale,
    dir: "ltr",
    hidden: false,
    value: "",
    textContent: "",
    innerHTML: "",
    dataset: {},
    children: [],
    style: { setProperty() {}, removeProperty() {}, getPropertyValue: () => "" },
    classList: { add() {}, remove() {}, toggle() {}, contains: () => false },
    setAttribute: (k, v) => { attrs.set(String(k), String(v)); },
    getAttribute: (k) => (attrs.has(String(k)) ? attrs.get(String(k)) : null),
    removeAttribute: (k) => { attrs.delete(String(k)); },
    hasAttribute: (k) => attrs.has(String(k)),
    appendChild: (c) => c,
    removeChild: (c) => c,
    insertBefore: (n) => n,
    replaceChildren() {},
    remove() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => true,
    querySelector: () => null,
    querySelectorAll: () => [],
    closest: () => null,
    contains: () => false,
  };
}

export function createVoiceFlowGuidanceRuntime(locale = "vi", route = "/voice") {
  const activeLocale = String(locale || "vi");
  const rawRoute = String(route || "/voice");
  const parsedUrl = new URL(rawRoute.startsWith("http") ? rawRoute : `https://portal.test${rawRoute.startsWith("/") ? rawRoute : `/${rawRoute}`}`);
  const network = [];
  const langTag = activeLocale === "zh" ? "zh-CN" : activeLocale === "en" ? "en-US" : "vi-VN";
  const document = {
    readyState: "loading",
    title: "",
    cookie: "",
    activeElement: null,
    currentScript: null,
    documentElement: makeElement("html", activeLocale),
    head: makeElement("head", activeLocale),
    body: makeElement("body", activeLocale),
    createElement: (tag) => makeElement(tag, activeLocale),
    createTextNode: (t) => ({ nodeType: 3, textContent: String(t ?? "") }),
    createDocumentFragment: () => makeElement("fragment", activeLocale),
    getElementById: () => null,
    querySelector: () => null,
    querySelectorAll: () => [],
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent: () => true,
  };
  class PortalEvent { constructor(type, init = {}) { this.type = String(type || ""); this.detail = init?.detail; } }
  class PortalCustomEvent extends PortalEvent {}
  const sandbox = {
    console, URL, URLSearchParams, Intl, TextEncoder, TextDecoder, AbortController, Headers,
    crypto: globalThis.crypto, performance: globalThis.performance,
    structuredClone: globalThis.structuredClone, queueMicrotask: globalThis.queueMicrotask,
    FormData: globalThis.FormData, Blob: globalThis.Blob,
    Event: PortalEvent, CustomEvent: PortalCustomEvent,
    Node: function Node() {}, HTMLElement: function HTMLElement() {},
    document, localStorage: makeStorage(), sessionStorage: makeStorage(),
    location: {
      href: parsedUrl.href, origin: parsedUrl.origin, protocol: parsedUrl.protocol,
      host: parsedUrl.host, hostname: parsedUrl.hostname, port: parsedUrl.port,
      pathname: parsedUrl.pathname, search: parsedUrl.search, hash: parsedUrl.hash,
      assign() {}, replace() {}, reload() {},
    },
    history: { state: null, length: 1, pushState() {}, replaceState() {}, back() {}, forward() {} },
    navigator: { language: langTag, languages: [langTag], clipboard: { writeText: async () => {} } },
    matchMedia: () => ({ matches: false, media: "", addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => false }),
    requestAnimationFrame: () => 0, cancelAnimationFrame() {},
    setTimeout: () => 0, clearTimeout() {}, setInterval: () => 0, clearInterval() {},
    getComputedStyle: () => ({ getPropertyValue: () => "" }),
    scrollTo() {}, addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true,
    fetch: async (input, init) => {
      const url = typeof input === "string" ? input : String(input?.url ?? input ?? "");
      network.push({ url, method: String(init?.method || "GET") });
      throw new Error(`Network blocked in unit runtime: ${url}`);
    },
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  const vmContext = vm.createContext(sandbox);
  compileRawScript(I18N_PATH, false).runInContext(vmContext);
  vmContext.TOANAASI18n?.setLocale?.(activeLocale);
  compileRawScript(PORTAL_PATH, true).runInContext(vmContext);
  vmContext.TOANAASI18n?.setLocale?.(activeLocale);
  const exposed = vmContext.__VOICE_FLOW_GUIDANCE_TEST__;
  assert.ok(exposed, "Portal runtime did not expose expected voice guidance helpers");
  const { renderVoiceHub, renderFormCard, renderVoiceFlowState, renderVoiceVault, normalizeBootstrap, resolvePage } = exposed;
  for (const [k, fn] of Object.entries({ renderVoiceHub, renderFormCard, renderVoiceFlowState, renderVoiceVault, normalizeBootstrap, resolvePage })) {
    assert.equal(typeof fn, "function", `Expected ${k} to be a function`);
  }
  return {
    locale: activeLocale, route: parsedUrl.pathname, network,
    window: vmContext, document, i18n: vmContext.TOANAASI18n,
    renderVoiceHub, renderFormCard, renderVoiceFlowState, renderVoiceVault, normalizeBootstrap, resolvePage,
  };
}
