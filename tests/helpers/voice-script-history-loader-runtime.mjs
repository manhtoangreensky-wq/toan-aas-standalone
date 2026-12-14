import vm from "node:vm";
import { extractFunction, resolveVerifiedSources } from "./voice-script-history-source.mjs";

const STABLE_INTEGRATION_FUNCTIONS = [
  "base",
  "currentPortalPath",
  "validProjectId",
  "validMemoryRevision",
  "validVoiceStudioVaultId",
  "validVoiceStudioScriptId",
  "validVoiceStudioRevision",
  "voiceVaultIdFromPath",
  "isNativeVoiceDirectionComposerPath",
  "isNativeVoiceStudioPath"
];

const NEW_INTEGRATION_FUNCTIONS = [
  "emptyVoiceScriptHistoryProjection",
  "invalidateVoiceScriptHistoryState",
  "voiceScriptHistoryCurrentContext",
  "voiceScriptHistoryIsCurrent",
  "parseVoiceScriptHistoryPayload",
  "loadVoiceScriptHistory",
  "pageVoiceScriptHistory"
];

function extractEpochBlock(integrationSource) {
  const startMarker = "  let voiceStudioSessionEpoch = 0;";
  const endMarker = "  let voiceScriptHistoryLoadedDetailEpoch = 0;";
  const startIdx = integrationSource.indexOf(startMarker);
  if (startIdx === -1) throw new Error("Missing voiceStudioSessionEpoch declaration.");
  const endAnchor = integrationSource.indexOf(endMarker, startIdx);
  if (endAnchor === -1) throw new Error("Missing voiceScriptHistoryLoadedDetailEpoch declaration.");
  return integrationSource.slice(startIdx, integrationSource.indexOf(";", endAnchor) + 1);
}

export function extractLoaderSources(sourcesByFile) {
  const sources = resolveVerifiedSources(sourcesByFile);
  const integrationSrc = sources["static/portal/integration.js"];
  const epochBlock = extractEpochBlock(integrationSrc);
  const allNames = [...STABLE_INTEGRATION_FUNCTIONS, ...NEW_INTEGRATION_FUNCTIONS];
  const functionsSource = allNames.map((name) => extractFunction(integrationSrc, name)).join("\n\n");
  return Object.freeze({ epochBlock, functionsSource, extractedFunctions: Object.freeze(allNames) });
}

export function createLoaderHarness(options = {}) {
  const pieces = extractLoaderSources(options.sources);
  let portalState = options.portalState;
  let currentPath = options.path !== undefined
    ? options.path
    : (portalState && typeof portalState.path === "string" ? portalState.path : "/");
  const apiRequests = [];
  const pendingRequests = [];
  const refreshLog = [];
  const forbiddenCalls = [];
  const toastCalls = [];

  function forbidden(label) {
    forbiddenCalls.push(label);
    throw new Error(`Forbidden boundary call in loader runtime: ${label}`);
  }

  function makeStorageStub(name) {
    return Object.freeze({
      getItem: () => forbidden(`${name}.getItem`),
      setItem: () => forbidden(`${name}.setItem`),
      removeItem: () => forbidden(`${name}.removeItem`),
      clear: () => forbidden(`${name}.clear`),
      key: () => forbidden(`${name}.key`)
    });
  }

  function controlledApi(requestPath, requestOptions) {
    const method = requestOptions && requestOptions.method ? String(requestOptions.method).toUpperCase() : "GET";
    if (method !== "GET") return forbidden(`api:${method}`);
    apiRequests.push({ path: requestPath, options: requestOptions });
    let resolveFn;
    let rejectFn;
    const entry = { path: requestPath, settled: false, resolve: null, reject: null, promise: null };
    entry.promise = new Promise((res, rej) => { resolveFn = res; rejectFn = rej; });
    entry.resolve = (val) => { entry.settled = true; resolveFn(val); };
    entry.reject = (err) => { entry.settled = true; rejectFn(err); };
    pendingRequests.push(entry);
    return entry.promise;
  }

  function refreshVoiceScriptHistoryBoundarySpy(nextHistory) {
    refreshLog.push(nextHistory);
    const basePortal = portalState && typeof portalState === "object" ? portalState : {};
    portalState = { ...basePortal, voiceScriptHistory: nextHistory };
    return typeof options.refreshResult === "boolean" ? options.refreshResult : true;
  }

  const localStorageStub = makeStorageStub("localStorage");
  const sessionStorageStub = makeStorageStub("sessionStorage");
  const indexedDBStub = Object.freeze({ open: () => forbidden("indexedDB.open") });
  const fetchStub = () => forbidden("fetch");
  function XhrStub() { return forbidden("XMLHttpRequest"); }
  function WsStub() { return forbidden("WebSocket"); }
  const portalBridge = options.omitPortalBridge
    ? {}
    : { refreshVoiceScriptHistory: refreshVoiceScriptHistoryBoundarySpy, mount: () => forbidden("TOANAASPortal.mount") };
  const windowObj = {
    location: {
      get pathname() { return currentPath; },
      set pathname(next) { currentPath = next; }
    },
    get __TOAN_AAS_PORTAL__() { return portalState; },
    set __TOAN_AAS_PORTAL__(next) { portalState = next; },
    TOANAASPortal: portalBridge,
    localStorage: localStorageStub,
    sessionStorage: sessionStorageStub,
    indexedDB: indexedDBStub,
    fetch: fetchStub,
    XMLHttpRequest: XhrStub,
    WebSocket: WsStub
  };

  const sandbox = {
    window: windowObj,
    api: controlledApi,
    merge: () => forbidden("merge"),
    mount: () => forbidden("mount"),
    toast: (msg, kind) => toastCalls.push({ msg, kind }),
    showToast: (msg, kind) => toastCalls.push({ msg, kind }),
    fetch: fetchStub,
    XMLHttpRequest: XhrStub,
    WebSocket: WsStub,
    localStorage: localStorageStub,
    sessionStorage: sessionStorageStub,
    indexedDB: indexedDBStub,
    URL,
    encodeURIComponent,
    decodeURIComponent,
    Promise, Set, Map, Number, String, Boolean, Array, Object, Math, RegExp, Error, TypeError
  };
  const vmContext = vm.createContext(sandbox);
  const scriptCode = [
    '"use strict";',
    pieces.epochBlock,
    pieces.functionsSource,
    "globalThis.__loaderBridge = {",
    "  emptyVoiceScriptHistoryProjection, invalidateVoiceScriptHistoryState,",
    "  voiceScriptHistoryCurrentContext, voiceScriptHistoryIsCurrent,",
    "  parseVoiceScriptHistoryPayload, loadVoiceScriptHistory, pageVoiceScriptHistory,",
    "  bumpSessionEpoch() { return ++voiceStudioSessionEpoch; },",
    "  bumpDetailEpoch() { return ++voiceStudioDetailHydrationEpoch; },",
    "  getEpochs() { return { voiceStudioSessionEpoch, voiceStudioDetailHydrationEpoch, voiceScriptHistoryRequestEpoch, voiceScriptHistoryLoadedEpoch, voiceScriptHistoryLoadedSessionEpoch, voiceScriptHistoryLoadedDetailEpoch }; }",
    "};"
  ].join("\n");
  vm.runInContext(scriptCode, vmContext, { filename: "extracted-integration-loader.vm.js" });
  const bridge = vmContext.__loaderBridge;

  return {
    boundaryStubs: ["controlledApi", "refreshVoiceScriptHistoryBoundarySpy"],
    extractedFunctions: pieces.extractedFunctions,
    apiRequests,
    pendingRequests,
    refreshLog,
    forbiddenCalls,
    toastCalls,
    emptyVoiceScriptHistoryProjection: (...a) => bridge.emptyVoiceScriptHistoryProjection(...a),
    invalidateVoiceScriptHistoryState: (...a) => bridge.invalidateVoiceScriptHistoryState(...a),
    voiceScriptHistoryCurrentContext: (...a) => bridge.voiceScriptHistoryCurrentContext(...a),
    voiceScriptHistoryIsCurrent: (...a) => bridge.voiceScriptHistoryIsCurrent(...a),
    parseVoiceScriptHistoryPayload: (...a) => bridge.parseVoiceScriptHistoryPayload(...a),
    loadVoiceScriptHistory: (...a) => bridge.loadVoiceScriptHistory(...a),
    pageVoiceScriptHistory: (...a) => bridge.pageVoiceScriptHistory(...a),
    getPortalState: () => portalState,
    setPortalState: (next) => { portalState = next; },
    patchPortalState: (patch) => { portalState = { ...(portalState || {}), ...patch }; },
    getPath: () => currentPath,
    setPath: (next) => {
      currentPath = next;
      if (portalState && typeof portalState === "object" && "path" in portalState) {
        portalState = { ...portalState, path: next };
      }
    },
    bumpSessionEpoch: () => bridge.bumpSessionEpoch(),
    bumpDetailEpoch: () => bridge.bumpDetailEpoch(),
    getEpochs: () => bridge.getEpochs()
  };
}
