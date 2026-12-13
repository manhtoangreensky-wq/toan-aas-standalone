import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const INTEGRATION_PATH = path.join(ROOT, "static/portal/integration.js");
const I18N_PATH = path.join(ROOT, "static/portal/portal-i18n.js");
const COPY_FIXTURE_PATH = path.join(ROOT, "tests/fixtures/voice-studio-action-feedback-copy.json");

export const VAULT_UUID = "11111111-1111-4111-8111-111111111111";
export const NEW_VAULT_UUID = "22222222-2222-4222-8222-222222222222";
export const SCRIPT_UUID = "33333333-3333-4333-8333-333333333333";
export const NEW_SCRIPT_UUID = "44444444-4444-4444-8444-444444444444";
export const SCRIPT_IDS = ["55555555-5555-4555-8555-555555555555", "66666666-6666-4666-8666-666666666666", "77777777-7777-4777-8777-777777777777"];
export const FINITE_ACTIONS = [
  "voice-studio-filter", "voice-studio-filter-clear", "voice-studio-page", "voice-studio-refresh",
  "voice-vault-create", "voice-vault-update", "voice-vault-archive", "voice-vault-restore",
  "voice-vault-duplicate", "voice-vault-restore-version", "voice-vault-compose",
  "voice-script-create", "voice-script-update", "voice-script-archive", "voice-script-restore",
  "voice-script-duplicate", "voice-script-restore-version", "voice-script-cue-sheet"
];
const SMALL_FN_NAMES = [
  "validProjectId", "validMemoryRevision", "validVoiceStudioVaultId", "validVoiceStudioScriptId",
  "validVoiceStudioRevision", "voiceVaultIdFromPath", "currentPortalPath", "musicLibraryRoleForPath",
  "isNativeMusicLibraryPath", "musicLibraryFeedbackText"
];

export function loadCopyFixture() {
  const raw = JSON.parse(fs.readFileSync(COPY_FIXTURE_PATH, "utf8"));
  const list = Array.isArray(raw) ? raw : raw?.rows || raw?.entries || [];
  const rows = list.map((r) => (Array.isArray(r) ? { key: r[0], oldsource: r[1], vi: r[2], en: r[3], zh: r[4] } : { key: r.key, oldsource: r.oldsource ?? r.oldSource ?? r.old_source, vi: r.vi, en: r.en, zh: r.zh }));
  return { rows, byKey: Object.fromEntries(rows.map((r) => [r.key, r])) };
}

function extractMusicRolesBlock(src) {
  const start = src.indexOf("  const MUSIC_LIBRARY_ROLES =");
  if (start < 0) throw new Error("Missing const MUSIC_LIBRARY_ROLES");
  const paths = src.indexOf("  const MUSIC_LIBRARY_PATHS =", start);
  const end = paths < 0 ? -1 : src.indexOf("\n  });", paths);
  if (end < 0) throw new Error("Missing end marker for MUSIC_LIBRARY_PATHS");
  return src.slice(start, end + 6);
}

function extractFeedbackBlock(src) {
  const start = src.indexOf("function voiceStudioFeedbackText");
  if (start < 0) throw new Error("Missing function voiceStudioFeedbackText");
  const relEnd = src.slice(start).search(/(?:^|\n)[ \t]*(?:async\s+)?function\s+validVoiceStudioVaultId\b/);
  if (relEnd < 0) throw new Error("Missing function validVoiceStudioVaultId");
  return src.slice(start, start + relEnd);
}

function extractTwoSpaceFn(src, name) {
  const m = new RegExp(`(?:^|\\n)(  (?:async\\s+)?function\\s+${name}\\s*\\()`).exec(src);
  if (!m) throw new Error(`Missing function ${name}`);
  const start = m.index + (m[0].startsWith("\n") ? 1 : 0);
  const lineEnd = src.indexOf("\n", start);
  const firstLine = lineEnd < 0 ? src.slice(start) : src.slice(start, lineEnd);
  let pDepth = 0, bodyOpen = -1, q = null;
  for (let i = m[1].length - 1; i < firstLine.length; i += 1) {
    const ch = firstLine[i];
    if (q) { if (ch === "\\") i += 1; else if (ch === q) q = null; continue; }
    if (ch === "'" || ch === '"' || ch === "`") { q = ch; continue; }
    if (ch === "(") pDepth += 1;
    else if (ch === ")" && --pDepth === 0) { bodyOpen = firstLine.indexOf("{", i + 1); break; }
  }
  if (bodyOpen >= 0) {
    let bDepth = 0; q = null;
    for (let i = bodyOpen; i < firstLine.length; i += 1) {
      const ch = firstLine[i];
      if (q) { if (ch === "\\") i += 1; else if (ch === q) q = null; continue; }
      if (ch === "'" || ch === '"' || ch === "`") { q = ch; continue; }
      if (ch === "{") bDepth += 1;
      else if (ch === "}" && --bDepth === 0) return firstLine.slice(0, i + 1);
    }
  }
  const end = src.indexOf("\n  }", start);
  if (end < 0) throw new Error(`Missing end marker for ${name}`);
  return src.slice(start, end + 4);
}

function pickDefined(...vals) {
  return vals.find((v) => v !== undefined);
}

function buildActionDetail(action, route, detail = {}) {
  const voiceVaultId = pickDefined(detail.voiceVaultId, detail.vaultId);
  const voiceScriptId = pickDefined(detail.voiceScriptId, detail.scriptId);
  const rev = pickDefined(detail.expectedRevision, detail.revision);
  const voiceVaultRevision = pickDefined(detail.voiceVaultRevision, rev);
  const voiceScriptRevision = pickDefined(detail.voiceScriptRevision, rev);
  const ver = pickDefined(detail.restoreVersion, detail.targetRevision, detail.targetVersion, detail.version);
  const voiceVaultVersion = pickDefined(detail.voiceVaultVersion, ver);
  const voiceScriptVersion = pickDefined(detail.voiceScriptVersion, ver);
  const out = { ...detail, action, route, fields: detail.fields || {} };
  if (voiceVaultId !== undefined) out.voiceVaultId = voiceVaultId;
  if (voiceScriptId !== undefined) out.voiceScriptId = voiceScriptId;
  if (voiceVaultRevision !== undefined) out.voiceVaultRevision = voiceVaultRevision;
  if (voiceScriptRevision !== undefined) out.voiceScriptRevision = voiceScriptRevision;
  if (voiceVaultVersion !== undefined) out.voiceVaultVersion = voiceVaultVersion;
  if (voiceScriptVersion !== undefined) out.voiceScriptVersion = voiceScriptVersion;
  return out;
}

function makeNoopEl() {
  return {
    setAttribute() {}, getAttribute() { return null; }, removeAttribute() {},
    classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    style: {}, dataset: {}, textContent: "", innerHTML: "", value: "",
    addEventListener() {}, querySelector() { return null; }, querySelectorAll() { return []; },
    closest() { return null; }, appendChild() {}, children: []
  };
}

function hasTwoSpaceFn(src, name) {
  return new RegExp(`(?:^|\\n)  (?:async\\s+)?function\\s+${name}\\s*\\(`).test(src);
}

function cloneHost(val) {
  if (val === null || typeof val !== "object") return val;
  if (Array.isArray(val)) return val.map(cloneHost);
  const out = {};
  for (const [k, v] of Object.entries(val)) out[k] = cloneHost(v);
  return out;
}

export function createVoiceActionHarness(options = {}) {
  const integrationSrc = (typeof options.integrationSource === "string" ? options.integrationSource : fs.readFileSync(INTEGRATION_PATH, "utf8")).replace(/\r\n/g, "\n");
  const i18nSrc = fs.readFileSync(I18N_PATH, "utf8").replace(/\r\n/g, "\n");
  const hasNewDuplicateHelper = hasTwoSpaceFn(integrationSrc, "showDuplicatedVoiceVault");
  const defaultRoute = options.route || "/voice-studio";
  let currentLocale = options.locale || "vi", currentPath = defaultRoute, seq = 0;
  const makePortalState = (routePath) => (hasNewDuplicateHelper
    ? { path: routePath, voiceStudioEnabled: true, capabilities: { "voice-studio-page": true, "voice-studio-view": true, "music-library-view": false }, session: { authenticated: true }, voiceVaultDetail: {}, voiceCueSheet: {}, voiceStudioReadState: "ready", pageStates: {} }
    : { path: routePath, capabilities: { "voice-studio-page": true, "music-library-view": false }, voiceStudioReadState: "ready" });
  let portalState = makePortalState(currentPath);
  let acquireNull = Boolean(options.acquireNull), apiConfig = { response: options.apiResponse, handler: options.apiHandler, error: options.apiError }, hydrateError = options.hydrateError || null;
  const storage = new Map(), readStorageKeys = new Set();
  const toasts = [], apiCalls = [], busy = [], hydrations = [], redirects = [], pushStates = [], merges = [], acquires = [], releases = [], discards = [], events = [], clipboardWrites = [], mapperCalls = [];
  const localStorage = { getItem(k) { readStorageKeys.add(k); return storage.has(k) ? storage.get(k) : null; }, setItem(k, v) { storage.set(k, String(v)); }, removeItem(k) { storage.delete(k); } };
  const location = {
    get pathname() { return currentPath; }, set pathname(v) { currentPath = v; portalState.path = v; },
    search: "", hash: "", origin: "https://example.test",
    get href() { return `https://example.test${currentPath}`; },
    set href(u) { redirects.push(u); events.push("redirect"); },
    assign(u) { redirects.push(u); events.push("redirect"); },
    replace(u) { redirects.push(u); events.push("redirect"); }
  };
  const document = {
    documentElement: { lang: currentLocale, dataset: {}, setAttribute(k, v) { if (k === "lang") this.lang = v; }, getAttribute(k) { return k === "lang" ? this.lang : null; } },
    head: makeNoopEl(), body: makeNoopEl(), title: "", cookie: "", readyState: "complete",
    querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, createElement: makeNoopEl,
    addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true
  };
  const navigator = { get language() { return currentLocale; }, get languages() { return [currentLocale]; }, clipboard: { async writeText(t) { clipboardWrites.push(t); } } };
  const ctx = {
    console, URL, URLSearchParams,
    CustomEvent: class { constructor(t, i) { this.type = t; this.detail = i?.detail; } },
    Event: class { constructor(t) { this.type = t; } },
    localStorage, sessionStorage: localStorage, navigator, location, document,
    history: {
      replaceState() {},
      pushState(state, title, url) {
        const nextPath = url !== undefined && url !== null && url !== "" ? new URL(String(url), "https://example.test").pathname : currentPath;
        currentPath = nextPath;
        portalState.path = nextPath;
        pushStates.push({ state: cloneHost(state), title: title === undefined ? "" : String(title), url: url === undefined ? undefined : String(url), path: nextPath });
        events.push("pushState");
      }
    }, confirm: () => true, alert: () => {},
    addEventListener() {}, removeEventListener() {}, dispatchEvent: () => true,
    matchMedia: () => ({ matches: false, addEventListener() {} }), setTimeout, clearTimeout, queueMicrotask,
    state: { voiceStudio: { filters: {}, page: 1 }, voiceVault: {} }
  };
  ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(i18nSrc, ctx);
  const setLocale = (loc) => {
    currentLocale = loc; document.documentElement.lang = loc;
    for (const k of readStorageKeys) storage.set(k, loc);
    const i18nApi = ctx.window.TOANAASI18n;
    if (!i18nApi) return;
    const setter = ["setLocale", "setLanguage", "setLang", "applyLocale", "useLocale", "changeLocale"].find((n) => typeof i18nApi[n] === "function");
    if (setter) { i18nApi[setter](loc); return; }
    for (const prop of ["locale", "lang"]) {
      const desc = Object.getOwnPropertyDescriptor(i18nApi, prop);
      if (typeof i18nApi[prop] === "string" && desc && (desc.writable || desc.set)) { i18nApi[prop] = loc; return; }
    }
  };
  setLocale(currentLocale);
  const i18n = ctx.window.TOANAASI18n;
  const catalogue = i18n?.messages || {};
  Object.assign(ctx, {
    base: () => cloneHost(portalState),
    ...(hasNewDuplicateHelper ? {
      voiceStudioSessionEpoch: options.sessionEpoch ?? 1,
      merge: (patch) => {
        if (!patch || typeof patch !== "object") return cloneHost(portalState);
        const snap = cloneHost(patch);
        Object.assign(portalState, cloneHost(snap));
        if (typeof snap.path === "string") currentPath = snap.path;
        merges.push(snap);
        events.push("merge");
        return cloneHost(portalState);
      }
    } : {}),
    api: async (reqPath, opts = {}) => {
      const o = opts || {}, rawBody = o.body;
      const body = rawBody !== undefined && rawBody !== null && rawBody !== "" ? (typeof rawBody === "string" ? JSON.parse(rawBody) : rawBody) : null;
      apiCalls.push({ path: reqPath, method: o.method || "GET", headers: o.headers, body });
      events.push("api");
      const err = apiConfig.error || apiConfig.apiError;
      if (err) throw err;
      const handler = apiConfig.handler || apiConfig.apiHandler;
      if (typeof handler === "function") return handler(reqPath, o, body);
      return apiConfig.response !== undefined ? apiConfig.response : apiConfig.apiResponse;
    },
    hydrateVoiceStudio: async (...args) => { if (hydrateError) throw hydrateError; hydrations.push({ fn: "hydrateVoiceStudio", args }); events.push("hydrateVoiceStudio"); },
    hydrateVoiceVault: async (...args) => {
      if (hydrateError) throw hydrateError;
      hydrations.push({ fn: "hydrateVoiceVault", args });
      events.push("hydrateVoiceVault");
      if (!hasNewDuplicateHelper) return undefined;
      const vaultId = typeof args[0] === "string" && args[0] ? args[0] : null;
      if (!vaultId) return null;
      const vault = { id: vaultId };
      const detailRoute = `/voice-studio/${encodeURIComponent(vaultId)}`;
      portalState.voiceVaultDetail = { vault };
      portalState.voiceStudioReadState = "ready";
      portalState.pageStates = { ...(portalState.pageStates || {}), [detailRoute]: "ready" };
      return { vault: { ...vault } };
    },
    acquireSubmission: (scope, fp) => { if (acquireNull) return null; const sub = { key: `idem-${++seq}`, scope, fp }; acquires.push(sub); return sub; },
    releaseSubmission: (sub) => releases.push(sub),
    discardSubmission: (scope, sub) => discards.push({ scope, sub }),
    setActionBusy: (action, route, active) => busy.push({ action, route, active }),
    toast: (message, kind) => { toasts.push({ message, kind: kind || "success" }); events.push("toast"); },
    voiceVaultPayload: () => options.vaultPayload || { name: "Synthetic Voice Profile", title: "Synthetic Voice Profile", display_name: "Synthetic Voice Profile", tone: "calm", language: "vi", notes: "synthetic" },
    voiceScriptPayload: () => options.scriptPayload || { title: "Synthetic Script", script_text: "Synthetic line", text: "Synthetic line", content: "Synthetic line", language: "vi" }
  });
  const musicRolesBlock = extractMusicRolesBlock(integrationSrc);
  const smallFns = SMALL_FN_NAMES.map((name) => extractTwoSpaceFn(integrationSrc, name));
  const candidateRouteFns = hasNewDuplicateHelper
    ? ["isNativeVoiceDirectionComposerPath", "isNativeVoiceStudioPath"].map((name) => extractTwoSpaceFn(integrationSrc, name))
    : [];
  const feedbackBlock = extractFeedbackBlock(integrationSrc);
  const candidateHelperFns = hasNewDuplicateHelper ? [extractTwoSpaceFn(integrationSrc, "showDuplicatedVoiceVault")] : [];
  const mutationBlock = extractTwoSpaceFn(integrationSrc, "voiceStudioMutation");
  const actionBlock = extractTwoSpaceFn(integrationSrc, "handleAction");
  for (const snippet of [musicRolesBlock, ...smallFns, ...candidateRouteFns, feedbackBlock, ...candidateHelperFns, mutationBlock, actionBlock]) vm.runInContext(snippet, ctx);
  const realMapper = ctx.voiceStudioActionFeedbackText;
  if (typeof realMapper === "function") ctx.voiceStudioActionFeedbackText = (...args) => { mapperCalls.push(args); return realMapper(...args); };
  const withoutNewMapper = /(?:^|\n)  (?:async\s+)?function\s+voiceStudioActionFeedbackText\s*\(/.test(integrationSrc)
    ? integrationSrc.replace(extractTwoSpaceFn(integrationSrc, "voiceStudioActionFeedbackText"), "")
    : integrationSrc;
  const feedbackCallSites = [...withoutNewMapper.matchAll(/voiceStudioFeedbackText\(\s*["']([^"']+)["']\s*,\s*["']([^"']+)["']\s*\)/g)].map((m) => ({ key: m[1], fallback: m[2] }));
  return {
    async run(action, detail = {}) {
      const d = detail || {};
      const vaultRouteId = pickDefined(d.voiceVaultId, d.vaultId, VAULT_UUID);
      currentPath = d.route !== undefined ? d.route : (action === "voice-vault-create" || String(action || "").startsWith("voice-studio-") ? "/voice-studio" : `/voice-studio/${vaultRouteId}`);
      portalState.path = currentPath;
      return ctx.handleAction({ detail: buildActionDetail(action, currentPath, d) });
    },
    setLocale,
    setApi(next) { apiConfig = next || {}; },
    setAcquireNull(flag) { acquireNull = Boolean(flag); },
    setHydrateError(err) { hydrateError = err || null; },
    reset() {
      for (const a of [toasts, apiCalls, busy, hydrations, redirects, pushStates, merges, acquires, releases, discards, events, clipboardWrites, mapperCalls]) a.length = 0;
      currentPath = defaultRoute;
      portalState = makePortalState(currentPath);
      if (hasNewDuplicateHelper) ctx.voiceStudioSessionEpoch = options.sessionEpoch ?? 1;
    },
    toasts, apiCalls, busy, hydrations, redirects, pushStates, merges, acquires, releases, discards, events, clipboardWrites, mapperCalls, base: ctx.base,
    window: ctx.window, i18n, catalogue, feedbackCallSites, handleActionSrc: actionBlock,
    voiceStudioFeedbackText: ctx.voiceStudioFeedbackText, voiceStudioActionFeedbackText: realMapper,
    voiceStudioMutation: ctx.voiceStudioMutation, handleAction: ctx.handleAction
  };
}
