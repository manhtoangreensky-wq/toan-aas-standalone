import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const INTEGRATION_JS_PATH = fileURLToPath(new URL("../../static/portal/integration.js", import.meta.url));
const CONSTANT_NAMES = [
  "WORKSPACE_DRAFT_LIST_STATES",
  "WORKSPACE_DRAFT_LIST_LIMIT",
  "WORKSPACE_DRAFT_DASHBOARD_LIST_LIMIT",
  "WORKSPACE_DRAFT_MAX_LIST_OFFSET"
];
const SOURCE_BOUNDARIES = [
  ["  function workspaceDraftFilterPayload(", "  function projectCenterRequestIsCurrent("],
  ["  function validWorkspaceDraftId(", "  function validMemoryId("],
  ["  function publicAuthInterfaceLocale(", "  function telegramChallengePending("],
  ["  function workspaceDraftRequestIsCurrent(", "  async function hydrateAccountActivity("],
  ["  async function hydrateWorkspaceDrafts(", "  function canonicalRequestIsCurrent("]
];

const clonePlain = (value) => (value === undefined ? undefined : JSON.parse(JSON.stringify(value)));
const abortError = () => Object.assign(new Error("The operation was aborted."), { name: "AbortError" });
const escapeRegExp = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function extractUniqueConstant(source, name) {
  const matches = [...source.matchAll(new RegExp(`^[ \\t]*const ${name} = [^;\\n]+;`, "gm"))];
  if (matches.length !== 1) throw new Error(`Expected unique constant '${name}', found ${matches.length}`);
  return matches[0][0];
}

function findUniqueLinePrefixOffset(source, prefix) {
  const matches = [...source.matchAll(new RegExp(`^${escapeRegExp(prefix)}`, "gm"))];
  if (matches.length !== 1) throw new Error(`Expected unique boundary '${prefix}', found ${matches.length}`);
  return matches[0].index;
}

function extractBoundarySlice(source, startPrefix, endPrefix) {
  const start = findUniqueLinePrefixOffset(source, startPrefix);
  const end = findUniqueLinePrefixOffset(source, endPrefix);
  if (!(start < end)) throw new Error(`Expected '${startPrefix}' before '${endPrefix}' (${start} >= ${end})`);
  return source.slice(start, end).trimEnd();
}

let cachedExtractedBundle = null;

function getExtractedBundle() {
  if (cachedExtractedBundle !== null) return cachedExtractedBundle;
  const raw = readFileSync(INTEGRATION_JS_PATH, "utf8").replace(/\r\n/g, "\n");
  cachedExtractedBundle = [
    ...CONSTANT_NAMES.map((name) => extractUniqueConstant(raw, name)),
    ...SOURCE_BOUNDARIES.map(([startPrefix, endPrefix]) => extractBoundarySlice(raw, startPrefix, endPrefix))
  ].join("\n\n");
  return cachedExtractedBundle;
}

export function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

export function httpStatusError(status, message = `HTTP ${status}`) {
  return Object.assign(new Error(message), { status });
}

export function createAuthResponse(status, payload = null) {
  let bodyReadCount = 0;
  const read = (value) => { bodyReadCount += 1; return value; };
  return {
    status,
    ok: status >= 200 && status < 300,
    bodyUsed: false,
    get bodyReadCount() { return bodyReadCount; },
    json: async () => read(payload),
    text: async () => read(payload === null ? "" : JSON.stringify(payload)),
    arrayBuffer: async () => read(new ArrayBuffer(0)),
    blob: async () => read(null)
  };
}

export async function flushMicrotasks(turns = 16) {
  for (let i = 0; i < turns; i += 1) await Promise.resolve();
}

/** Create a fresh isolated VM executing real integration.js draft-loader functions. */
export function createWorkspaceDraftHarness({
  route = "/workspace",
  locale = "vi",
  csrfToken = "csrf-token-alpha",
  email = "member-alpha@example.test",
  authenticated = true,
  initialDrafts = [{ id: "11111111-1111-4111-8111-111111111111", title: "Draft 0" }],
  initialReadState = "ready",
  requestEpoch = 0,
  sessionEpoch = 1
} = {}) {
  let portalPath = route;
  const initialSession = { authenticated, csrfToken, email };
  const initialProfile = { plan: "trial", displayName: "Synthetic Member" };
  const initialCapabilities = { canCreateDraft: true, voiceEnabled: true };
  let state = {
    interfaceLocale: locale,
    session: clonePlain(initialSession),
    profile: clonePlain(initialProfile),
    capabilities: clonePlain(initialCapabilities),
    workspaceDrafts: clonePlain(initialDrafts),
    workspaceDraftListing: {
      filters: { q: "", state: "all", feature_key: "" },
      pagination: { limit: 30, offset: 0, returned: initialDrafts.length, has_more: false, next_offset: null, previous_offset: null },
      summary: { active: initialDrafts.length, archived: 0 }
    },
    workspaceDraftReadState: initialReadState,
    pageStates: { [route]: "read_only" }
  };
  const mergeHistory = [], apiCalls = [], fetchCalls = [], locationAssignCalls = [], hydrateCalls = [];
  const apiQueue = [], fetchQueue = [], scheduledTimers = [], clearedTimerIds = [];
  const activeTimers = new Map();
  let nextTimerId = 1;
  const dispatchQueued = (queue, calls, key, label) => (target, options) => {
    calls.push({ [key]: String(target), options });
    if (queue.length === 0) return Promise.reject(new Error(`Unexpected ${label}() call: ${target}`));
    try { return Promise.resolve(queue.shift()(target, options)); } catch (err) { return Promise.reject(err); }
  };
  const sandbox = {
    URLSearchParams, URL, AbortController, Headers: globalThis.Headers, DOMException: globalThis.DOMException,
    workspaceDraftHydrationEpoch: requestEpoch, workspaceDraftSessionEpoch: sessionEpoch,
    currentPortalPath: () => portalPath, base: () => state,
    merge(patch) {
      const safePatch = clonePlain(patch);
      state = { ...state, ...safePatch };
      mergeHistory.push({ patch: safePatch, state: clonePlain(state) });
    },
    hydrate: (...args) => { hydrateCalls.push(args); return Promise.resolve(); },
    api: dispatchQueued(apiQueue, apiCalls, "path", "api"),
    fetch: dispatchQueued(fetchQueue, fetchCalls, "url", "fetch"),
    setTimeout(fn, delay, ...args) {
      const id = nextTimerId++;
      activeTimers.set(id, { id, fn, delay, args });
      scheduledTimers.push({ id, delay });
      return id;
    },
    clearTimeout(id) { if (id !== undefined && id !== null) clearedTimerIds.push(id); activeTimers.delete(id); },
    location: {
      origin: "https://portal.example.test",
      get pathname() { return portalPath; },
      search: "?next=https://evil.example&utm=leak",
      hash: "#fragment",
      get href() { return `https://portal.example.test${portalPath}?next=https://evil.example&utm=leak#fragment`; },
      assign(target) {
        locationAssignCalls.push({
          url: String(target),
          readState: state.workspaceDraftReadState,
          draftsLength: state.workspaceDrafts.length,
          pageState: state.pageStates[portalPath]
        });
      }
    }
  };
  const context = vm.createContext(sandbox);
  vm.runInContext(
    `globalThis.window = globalThis;\nglobalThis.self = globalThis;\nconst API = "/api/v1";\nconst INTERFACE_LOCALES = new Set(["vi", "en", "zh"]);\n${getExtractedBundle()}`,
    context
  );
  return {
    get state() { return state; },
    initialSession: clonePlain(initialSession),
    initialProfile: clonePlain(initialProfile),
    initialCapabilities: clonePlain(initialCapabilities),
    mergeHistory, apiCalls, fetchCalls, locationAssignCalls, hydrateCalls, scheduledTimers, clearedTimerIds,
    activeTimerCount: () => activeTimers.size,
    fireNextTimer() {
      const first = activeTimers.values().next();
      assert.equal(first.done, false, "Expected an active timer to fire");
      activeTimers.delete(first.value.id);
      first.value.fn(...first.value.args);
    },
    queueApiResolve: (value) => apiQueue.push(() => value),
    queueApiReject: (err) => apiQueue.push(() => Promise.reject(err)),
    queueApiDeferred: () => { const d = createDeferred(); apiQueue.push(() => d.promise); return d; },
    queueFetchStatus: (status, payload = null) => { const res = createAuthResponse(status, payload); fetchQueue.push(() => res); return res; },
    queueFetchReject: (err) => fetchQueue.push(() => Promise.reject(err)),
    queueFetchDeferred() {
      const d = createDeferred();
      fetchQueue.push((_url, options) => {
        const signal = options && options.signal;
        if (signal && signal.aborted) return Promise.reject(abortError());
        if (signal && typeof signal.addEventListener === "function") {
          const onAbort = () => { signal.removeEventListener("abort", onAbort); d.reject(abortError()); };
          signal.addEventListener("abort", onAbort, { once: true });
          return d.promise.finally(() => signal.removeEventListener("abort", onAbort));
        }
        return d.promise;
      });
      return d;
    },
    setPortalPath: (nextPath) => { portalPath = nextPath; },
    bumpRequestEpoch: () => { context.workspaceDraftHydrationEpoch += 1; },
    bumpSessionEpoch: () => { context.workspaceDraftSessionEpoch += 1; },
    updateSession: (patch) => { state = { ...state, session: { ...state.session, ...patch } }; },
    hydrateWorkspaceDrafts: (filterValue, offsetValue) => context.hydrateWorkspaceDrafts(filterValue, offsetValue)
  };
}

/** Assert an empty array return safely across VM and host realms. */
export function assertEmptyArray(value, message = "Expected empty array return") {
  assert.equal(Array.isArray(value), true, message);
  assert.deepEqual(Array.from(value), [], message);
}

/** Verify bounded direct GET /api/v1/auth/me options and zero RAM-secret leakage. */
export function assertAuthMeRequest(call, { csrfToken, email }) {
  assert.equal(call.url, "/api/v1/auth/me");
  assert.ok(call.options && typeof call.options === "object");
  assert.equal(String(call.options.method || "GET").toUpperCase(), "GET");
  assert.equal(call.options.credentials, "same-origin");
  assert.equal(call.options.cache, "no-store");
  assert.equal(call.options.body, undefined);
  const raw = call.options.headers;
  const pairs = Array.isArray(raw) ? raw
    : (raw && typeof raw.entries === "function" ? [...raw.entries()]
      : (raw && typeof raw === "object" ? Object.entries(raw) : []));
  const accept = pairs.find(([k]) => String(k).toLowerCase() === "accept")?.[1];
  assert.equal(accept, "application/json");
  assert.ok(call.options.signal && typeof call.options.signal.aborted === "boolean" && typeof call.options.signal.addEventListener === "function");
  const serialized = `${call.url} ${JSON.stringify(pairs)}`;
  assert.equal(serialized.includes(csrfToken), false, "csrfToken must not be sent in auth/me request");
  assert.equal(serialized.includes(email), false, "email must not be sent in auth/me request");
}

export function assertFailedListState(harness, route) {
  assert.deepEqual(harness.state.workspaceDrafts, []);
  assert.equal(harness.state.workspaceDraftReadState, "failed");
  assert.equal(harness.state.pageStates[route], "guarded");
  assert.equal(harness.state.workspaceDraftListing.pagination.returned, 0);
  assert.deepEqual(harness.state.workspaceDraftListing.summary, { active: 0, archived: 0 });
}

export function assertInvariants(harness, { expectedSession = harness.initialSession, secrets = [harness.initialSession.csrfToken, harness.initialSession.email] } = {}) {
  assert.equal(harness.hydrateCalls.length, 0, "hydrate() must not be called recursively");
  for (const call of harness.apiCalls) {
    assert.match(call.path, /^\/workspace\/drafts\?/, `Unexpected api endpoint: ${call.path}`);
    assert.doesNotMatch(call.path, /hydrate|canonical|provider|product/i);
  }
  for (const call of harness.fetchCalls) assert.equal(call.url, "/api/v1/auth/me");
  const blockedKeys = new Set(["session", "profile", "capabilities", "toast", "toasts", "notice", "feedback"]);
  for (const entry of harness.mergeHistory) {
    for (const key of Object.keys(entry.patch)) assert.equal(blockedKeys.has(key), false, `Forbidden state mutation key in merge: ${key}`);
  }
  assert.deepEqual(harness.state.profile, harness.initialProfile);
  assert.deepEqual(harness.state.capabilities, harness.initialCapabilities);
  if (expectedSession !== null) assert.deepEqual(harness.state.session, expectedSession);
  for (const assignCall of harness.locationAssignCalls) {
    assert.equal(assignCall.readState, "failed");
    assert.equal(assignCall.draftsLength, 0);
    assert.equal(assignCall.pageState, "guarded");
    for (const secret of secrets) if (secret) assert.equal(assignCall.url.includes(secret), false, "Secret must not appear in login redirect");
  }
}
