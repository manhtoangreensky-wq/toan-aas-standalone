import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
export const DRAFT_A = "11111111-2222-4333-8444-555555555555";
export const DRAFT_B = "22222222-3333-4444-8555-666666666666";
const BOOTSTRAP_URLS = new Set([
  "/api/v1/catalog", "/api/v1/core/status", "/api/v1/auth/me",
  "/api/v1/auth/providers", "/api/v1/auth/telegram/connection/status",
]);
const STATIC_GET_ROUTES = {
  "/api/v1/admin/navigation": { ok: true, status: "read_only", data: { navigation: { groups: [] } } },
  "/api/v1/projects?limit=50&offset=0": { ok: true, status: "read_only", data: { items: [], has_more: false } },
  "/api/v1/workspace/drafts?state=all&limit=30&offset=0": { ok: true, status: "read_only", data: { items: [], has_more: false, summary: { active: 0, archived: 0 } } },
  "/api/v1/auth/telegram/link/status": { ok: true, status: "read_only", data: { linked: false, pending: false, ready_to_complete: false } },
};
const DEFAULT_CATALOG = [
  { key: "voice_tts", title: "Voice TTS", route: "/voice/create", web_workspace_draft_supported: true },
  { key: "voice_saved_tts", title: "Saved Voices", route: "/voice/saved", web_workspace_draft_supported: true },
  { key: "music_song", title: "AI Song", route: "/music/song", web_workspace_draft_supported: true },
];
const MANIFEST = {
  "/voice/tts": { type: "feature", fields: [{ name: "script", type: "text" }, { name: "default_voice_gender", type: "select" }, { name: "speed", type: "number" }, { name: "volume_percent", type: "number" }] },
  "/voice/saved": { type: "feature", fields: [{ name: "script", type: "text" }, { name: "speed", type: "number" }, { name: "volume_percent", type: "number" }, { name: "voice_profile_id", type: "select" }] },
  "/music/song": { type: "feature", fields: [{ name: "brief", type: "text" }, { name: "lyrics", type: "text" }, { name: "tier", type: "select" }, { name: "mode", type: "select" }, { name: "vocal_mode", type: "select" }, { name: "song_length_mode", type: "select" }, { name: "duration_seconds", type: "number" }] },
};

export function makeDefaultCatalog() { return DEFAULT_CATALOG.map((item) => ({ ...item })); }
export function makeJsonResponse(body, status = 200) { return { ok: status >= 200 && status < 300, status, json: async () => body }; }
export function toHostPlain(value) {
  if (value === undefined) return undefined;
  assert.ok(value !== null && typeof value === "object" && !Array.isArray(value), "Expected plain scalar draft object");
  return Object.fromEntries(Object.entries(value));
}

export function makeDraftEnvelope(spec) {
  if (spec === null) return { ok: true, status: "draft", message: "", data: { item: null } };
  if (Array.isArray(spec)) return { ok: true, status: "draft", message: "", data: { item: spec } };
  const { id = DRAFT_B, featureKey = "voice_tts", route = "/voice/create", input = {} } = spec;
  return {
    ok: true, status: "draft", message: "",
    data: { item: { id, feature_key: featureKey, feature_title: "Fixture Feature", title: "Fixture Draft", route, state: "active", created_at: "2026-11-30T00:00:00Z", updated_at: "2026-11-30T00:00:00Z", input } },
  };
}

export function makeFixtureForm(route, fieldsObj) {
  const form = {
    getAttribute: (name) => (name === "data-portal-route" ? route : ""),
    hasAttribute: () => false,
    querySelectorAll: () => Object.entries(fieldsObj).map(([name, value]) => ({ name, type: "textarea", value, checked: false })),
  };
  return { form, target: { closest: (sel) => (sel === "form" ? form : null) } };
}

export async function withRuntime(options, fn) {
  const rt = createWorkspaceDraftResumeRuntime(options);
  try {
    await fn(rt);
    assert.equal(rt.unexpectedRequests.length, 0, `Unexpected requests: ${JSON.stringify(rt.unexpectedRequests)}`);
    assert.equal(rt.docListenerCount(), rt.initialDocListenerCount, "Document listeners must be cleaned up");
  } finally {
    await rt.dispose();
  }
}

function readPhysical(rel) { return fs.readFileSync(path.join(ROOT, rel), "utf8").replace(/\r\n/g, "\n"); }
function extractUnique(source, label, startMarker, endMarker) {
  assert.equal(source.split(startMarker).length, 2, `Expected unique start anchor for ${label}`);
  assert.equal(source.split(endMarker).length, 2, `Expected unique end anchor for ${label}`);
  const start = source.indexOf(startMarker), end = source.indexOf(endMarker);
  assert.ok(start >= 0 && end > start, `Invalid anchor order for ${label}`);
  return source.slice(start, end);
}

function loadPhysicalPortal(portalSource, win) {
  const idAnchor = "  function validWorkspaceDraftId(value) {";
  assert.equal(portalSource.split(idAnchor).length, 3, "Expected two validWorkspaceDraftId declarations");
  const finalIdPos = portalSource.lastIndexOf(idAnchor);
  const restoreEndAnchor = "  function operationAssetReferenceSelections(fields) {";
  assert.equal(portalSource.split(restoreEndAnchor).length, 2, "Expected unique end anchor after restoreWorkspaceDraft");
  const restoreEnd = portalSource.indexOf(restoreEndAnchor);
  assert.ok(finalIdPos > 0 && restoreEnd > finalIdPos);
  const idAndRestore = portalSource.slice(finalIdPos, restoreEnd);
  assert.ok(idAndRestore.includes("  function workspaceDraftIdForRoute(route) {"));
  assert.ok(idAndRestore.includes("  function restoreWorkspaceDraft(route, input, draftId) {"));
  const code = [
    "const transientFormDrafts = new Map(), transientWorkspaceDraftIds = new Map();",
    extractUnique(portalSource, "normalizePath", "  function normalizePath(path) {", "  const CAPABILITY_HUB_FAMILY_KEYS"),
    extractUnique(portalSource, "clearTransient", "  function clearTransientFormDraft(route) {", "  function synchronizeCustomerTransientDraftSession(context) {"),
    extractUnique(portalSource, "rememberTransientFormDraft", "  function rememberTransientFormDraft(form) {", "  function syncPortalFieldControl(input) {"),
    idAndRestore,
    "({ normalizePath, validWorkspaceDraftId, restoreWorkspaceDraft, workspaceDraftIdForRoute, clearTransientFormDraft, clearAllTransientFormDrafts, rememberTransientFormDraft, values: transientFormDrafts, ids: transientWorkspaceDraftIds })",
  ].join("\n");
  return vm.runInNewContext(code, { window: win, manifest: MANIFEST }, { filename: "physical-portal-helpers.vm.js" });
}

class FakeHeaders {
  constructor(init) {
    this.map = new Map();
    if (init instanceof FakeHeaders) for (const [k, v] of init.map.entries()) this.map.set(k, v);
    else if (init && typeof init === "object") for (const [k, v] of Object.entries(init)) this.map.set(String(k).toLowerCase(), String(v));
  }
  set(k, v) { this.map.set(String(k).toLowerCase(), String(v)); }
  get(k) { return this.map.get(String(k).toLowerCase()) ?? null; }
  has(k) { return this.map.has(String(k).toLowerCase()); }
}

function createDeferred() {
  let resolve, markStarted, settled = false;
  const started = new Promise((r) => { markStarted = r; });
  const promise = new Promise((res) => { resolve = res; });
  return { started, promise, get settled() { return settled; }, markStarted() { markStarted(); }, resolve(v) { if (!settled) { settled = true; resolve(v); } } };
}

export function createWorkspaceDraftResumeRuntime({
  integrationSource = readPhysical("static/portal/integration.js"),
  portalSource = readPhysical("static/portal/portal.js"),
  initialPath = "/workspace",
  initialCatalog = makeDefaultCatalog(),
  email = "user1@example.invalid",
  csrfToken = "csrf-fixture-1",
  locale = "vi",
  restoreMode = "physical",
  onMount = null,
} = {}) {
  const docListeners = [], winListeners = [], visibleToasts = [], emittedToasts = [], pushStateCalls = [], assignCalls = [], requests = [], unexpectedRequests = [];
  const timers = new Map(), inFlight = new Set(), deferreds = new Set(), trackedPromises = new Set(), draftQueue = new Map(), deferredBootstraps = [];
  const bootState = { catalog: initialCatalog, catalogOk: true, meStatus: 200, email, csrfToken };
  let timerId = 0, activeBootGate = null, logoutDeferred = null, disposed = false;
  const makeNode = (tag = "div") => ({
    tagName: String(tag).toUpperCase(), textContent: "", className: "", style: {}, children: [], attrs: new Map(),
    setAttribute(k, v) { this.attrs.set(k, String(v)); }, getAttribute(k) { return this.attrs.get(k) ?? ""; },
    appendChild(n) { this.children.push(n); }, querySelector() { return null; }, querySelectorAll() { return []; }, remove() {}, focus() {},
  });
  const toastRegion = {
    appendChild(node) {
      node.remove = () => { const i = visibleToasts.indexOf(node); if (i >= 0) visibleToasts.splice(i, 1); };
      visibleToasts.push(node);
      emittedToasts.push({ text: node.textContent, type: node.className.includes("portal-toast--warning") ? "error" : "success", className: node.className });
    },
    querySelectorAll: (sel) => (sel === ".portal-toast" ? [...visibleToasts] : []),
  };
  const doc = {
    readyState: "loading", visibilityState: "hidden",
    addEventListener(type, fn, capture) { docListeners.push({ type, fn, capture: Boolean(capture) }); },
    removeEventListener(type, fn, capture) {
      const cap = Boolean(capture), i = docListeners.findIndex((r) => r.type === type && r.fn === fn && r.capture === cap);
      assert.ok(i >= 0, `removeEventListener mismatch for ${type}`); docListeners.splice(i, 1);
    },
    querySelector: (sel) => (sel === "[data-portal-toast]" ? toastRegion : null),
    querySelectorAll: () => [], getElementById: () => null, createElement: makeNode,
    body: makeNode("body"), documentElement: { dataset: {}, classList: { contains: () => false }, setAttribute() {} },
  };
  const win = {
    __TOAN_AAS_PORTAL__: {
      path: initialPath, catalog: initialCatalog,
      session: { authenticated: true, csrfReady: true, csrfToken, displayName: "Fixture User", email },
      profile: { displayName: "Fixture User", email, locale },
      capabilities: { "workspace-draft-resume": true, "auth-logout": true },
      bridge: { available: false, csrfReady: true, configured: false, copyfastEnabled: false, featureExecutionAvailable: false, featureExecutionFeatures: [] },
      voiceInventoryReadState: "ready", interfaceLocale: locale,
    },
    addEventListener(type, fn, opts) { winListeners.push({ type, fn, capture: Boolean(opts) }); },
    removeEventListener(type, fn, opts) { const i = winListeners.findIndex((r) => r.type === type && r.fn === fn && r.capture === Boolean(opts)); if (i >= 0) winListeners.splice(i, 1); },
    dispatchEvent() {}, setTimeout(fn) { timers.set(++timerId, fn); return timerId; }, clearTimeout(id) { timers.delete(id); },
    setInterval(fn) { timers.set(++timerId, fn); return timerId; }, clearInterval(id) { timers.delete(id); },
    location: { origin: "https://fixture.invalid", pathname: initialPath, search: "", assign(u) { assignCalls.push(u); }, replace() {} },
    history: { pushState(state, unused, url) { pushStateCalls.push([state, unused, url]); win.location.pathname = String(url).split("?")[0]; } },
    crypto: { getRandomValues: (bytes) => bytes.fill(1) }, navigator: {}, document: doc, isSecureContext: true,
  };
  const physicalPortal = loadPhysicalPortal(portalSource, win);
  const obs = { restoreCalls: 0, clearCalls: 0, clearAllCalls: 0, rememberCalls: 0, mountCalls: 0 };
  const portalApi = {
    clearTransientFormDraft: (route) => { obs.clearCalls += 1; return physicalPortal.clearTransientFormDraft(route); },
    clearAllTransientFormDrafts: () => { obs.clearAllCalls += 1; return physicalPortal.clearAllTransientFormDrafts(); },
    rememberTransientFormDraft: (form) => { obs.rememberCalls += 1; return physicalPortal.rememberTransientFormDraft(form); },
    mount: (next, opts) => { obs.mountCalls += 1; if (onMount) onMount(next, opts, rt); },
  };
  if (restoreMode !== "missing") {
    portalApi.restoreWorkspaceDraft = (route, input, draftId) => {
      obs.restoreCalls += 1;
      if (restoreMode === "falseFirst" && obs.restoreCalls === 1) return false;
      if (restoreMode === "falseFinal" && obs.restoreCalls === 2) return false;
      return physicalPortal.restoreWorkspaceDraft(route, input, draftId);
    };
  }
  win.TOANAASPortal = portalApi;
  const trackInFlight = (p) => { inFlight.add(p); p.finally(() => inFlight.delete(p)); return p; };
  const buildBootstrapResp = (urlPath, cfg) => {
    if (urlPath === "/api/v1/catalog") return cfg.catalogOk
      ? makeJsonResponse({ ok: true, status: "read_only", data: { features: cfg.catalog, menu_capabilities: [], capability_hub: {}, route_engine: {} } })
      : makeJsonResponse({ ok: false, status: "guarded" }, 400);
    if (urlPath === "/api/v1/core/status") return makeJsonResponse({ ok: true, status: "read_only", data: { bridge_configured: false, web_feature_execution_available: false, web_feature_execution_features: [], flags: {} } });
    if (urlPath === "/api/v1/auth/me") return cfg.meStatus === 200
      ? makeJsonResponse({ ok: true, status: "read_only", data: { account: { id: "acct-1", email: cfg.email, display_name: "Fixture User", account_type: "standard", role: "user", telegram_linked: false, profile: { locale }, login_methods: { email: true, telegram: false } }, csrf_token: cfg.csrfToken } })
      : makeJsonResponse({ ok: false, status: "unauthenticated", message: "Auth required" }, cfg.meStatus);
    if (urlPath === "/api/v1/auth/providers") return makeJsonResponse({ ok: true, status: "read_only", data: { providers: {} } });
    if (urlPath === "/api/v1/auth/telegram/connection/status") return makeJsonResponse({ ok: true, status: "read_only", data: { ready: false } });
    return null;
  };
  const fetchImpl = (url, options = {}) => {
    const method = String(options.method || "GET").toUpperCase(), urlPath = String(url);
    requests.push({ method, path: urlPath });
    if (method === "GET" && BOOTSTRAP_URLS.has(urlPath)) {
      if (urlPath === "/api/v1/catalog") {
        activeBootGate = deferredBootstraps.length ? deferredBootstraps.shift() : null;
        if (activeBootGate) queueMicrotask(() => { activeBootGate = null; });
      }
      const gate = activeBootGate;
      if (gate) {
        if (urlPath === "/api/v1/catalog") gate.markStarted();
        const p = gate.promise.then((patch = {}) => (patch.__disposed ? makeJsonResponse({ ok: false }, 400) : buildBootstrapResp(urlPath, { ...bootState, ...patch })));
        gate.promise.then(() => trackInFlight(p));
        return p;
      }
      return trackInFlight(Promise.resolve(buildBootstrapResp(urlPath, bootState)));
    }
    if (method === "GET" && Object.prototype.hasOwnProperty.call(STATIC_GET_ROUTES, urlPath)) {
      return trackInFlight(Promise.resolve(makeJsonResponse(STATIC_GET_ROUTES[urlPath])));
    }
    if (method === "GET" && draftQueue.has(urlPath)) {
      const queue = draftQueue.get(urlPath);
      const entry = queue.length > 1 ? queue.shift() : queue[0];
      if (entry && entry.promise) {
        entry.markStarted();
        const p = entry.promise.then((v) => (v && v.__disposed ? makeJsonResponse({ ok: false }, 400) : (v && typeof v.status === "number" && typeof v.json === "function" ? v : makeJsonResponse(v))));
        entry.promise.then(() => trackInFlight(p));
        return p;
      }
      const res = typeof entry === "function" ? entry({ method, path: urlPath }) : entry;
      return trackInFlight(Promise.resolve(res && typeof res.status === "number" && typeof res.json === "function" ? res : makeJsonResponse(res)));
    }
    if (method === "POST" && urlPath === "/api/v1/auth/logout" && logoutDeferred) {
      logoutDeferred.markStarted();
      const p = logoutDeferred.promise.then((v) => makeJsonResponse(v && !v.__disposed ? v : { ok: true, status: "logged_out", message: "Đã đăng xuất." }));
      logoutDeferred.promise.then(() => trackInFlight(p));
      return p;
    }
    unexpectedRequests.push({ method, path: urlPath });
    return trackInFlight(Promise.resolve(makeJsonResponse({ ok: false, message: `Unexpected fixture route: ${method} ${urlPath}` }, 400)));
  };
  const sandbox = {
    window: win, document: doc, console, URL, URLSearchParams, Headers: FakeHeaders, crypto: win.crypto,
    HTMLElement: class {}, HTMLInputElement: class {}, HTMLSelectElement: class {}, HTMLButtonElement: class {}, HTMLFormElement: class {},
    Event: class {}, CustomEvent: class {}, FormData: class {}, AbortController, TextEncoder, TextDecoder,
    setTimeout: win.setTimeout, clearTimeout: win.clearTimeout, setInterval: win.setInterval, clearInterval: win.clearInterval,
    fetch: fetchImpl,
  };
  const closing = "}());", pos = integrationSource.lastIndexOf(closing);
  assert.ok(pos >= 0 && integrationSource.slice(pos + closing.length).trim() === "", "Expected exact outer closure tail");
  const instrumented = `${integrationSource.slice(0, pos)}\nglobalThis.__c06 = { handleAction, hydrate, synchronizePortalHistoryNavigation, epochs: () => ({ portal: portalHydrationEpoch, canonical: canonicalSessionEpoch, workspace: workspaceDraftSessionEpoch, resume: typeof workspaceDraftResumeRequestEpoch === "number" ? workspaceDraftResumeRequestEpoch : null }) };\n${integrationSource.slice(pos)}`;
  sandbox.globalThis = sandbox;
  vm.runInNewContext(instrumented, sandbox, { filename: "physical-integration.vm.js" });
  const exported = sandbox.__c06;
  const initialDocListenerCount = docListeners.length;
  const trackPromise = (p) => { const wrapped = Promise.resolve(p); trackedPromises.add(wrapped); wrapped.finally(() => trackedPromises.delete(wrapped)); return wrapped; };
  const rt = {
    win, doc, portal: { ...physicalPortal, rememberTransientFormDraft: portalApi.rememberTransientFormDraft }, portalApi, obs, requests, unexpectedRequests, pushStateCalls, assignCalls, emittedToasts, timers, initialDocListenerCount,
    docListenerCount: () => docListeners.length,
    successToasts: () => emittedToasts.filter((t) => t.type === "success").map((t) => t.text),
    errorToasts: () => emittedToasts.filter((t) => t.type === "error").map((t) => t.text),
    requestCount: (p, m = "GET") => requests.filter((r) => r.path === p && r.method === m).length,
    epochs: () => { const e = exported.epochs(); return { portal: e.portal, canonical: e.canonical, workspace: e.workspace, resume: e.resume }; },
    trackPromise,
    handleAction: (action, detail = {}) => trackPromise(exported.handleAction({ detail: { action, ...detail } })),
    resume: (workspaceDraftId) => rt.handleAction("workspace-draft-resume", { workspaceDraftId }),
    hydrate: () => trackPromise(exported.hydrate()),
    navigate: (route) => { win.location.pathname = route; exported.synchronizePortalHistoryNavigation(); },
    setDraft: (id, specOrResp) => { draftQueue.set(`/api/v1/workspace/drafts/${encodeURIComponent(id)}`, [specOrResp]); },
    deferDraft: (id) => { const d = createDeferred(); deferreds.add(d); draftQueue.set(`/api/v1/workspace/drafts/${encodeURIComponent(id)}`, [d]); return d; },
    deferNextBootstrap: () => { const d = createDeferred(); deferreds.add(d); deferredBootstraps.push(d); return d; },
    deferLogout: () => { const d = createDeferred(); deferreds.add(d); logoutDeferred = d; return d; },
    setSessionAccount: ({ email: nextEmail, csrfToken: nextCsrf, authenticated } = {}) => {
      const s = win.__TOAN_AAS_PORTAL__.session;
      if (nextEmail !== undefined) { s.email = nextEmail; win.__TOAN_AAS_PORTAL__.profile.email = nextEmail; bootState.email = nextEmail; }
      if (nextCsrf !== undefined) { s.csrfToken = nextCsrf; bootState.csrfToken = nextCsrf; }
      if (authenticated !== undefined) { s.authenticated = authenticated; if (!authenticated) bootState.meStatus = 401; }
    },
    dispatchDocEvent: (type, event) => {
      for (const cap of [true, false]) for (const l of [...docListeners]) if (l.type === type && l.capture === cap) l.fn(event);
    },
    drainTransport: async () => {
      for (let pass = 0; pass < 8; pass += 1) {
        for (let i = 0; i < 4; i += 1) await Promise.resolve();
        if (inFlight.size) await Promise.allSettled([...inFlight]);
      }
    },
    dispose: async () => {
      if (disposed) return; disposed = true;
      for (const d of deferreds) d.resolve({ __disposed: true });
      await Promise.allSettled([...trackedPromises, ...inFlight]);
      timers.clear();
    },
  };
  return rt;
}
