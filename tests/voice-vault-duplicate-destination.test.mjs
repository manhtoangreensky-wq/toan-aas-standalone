import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const SRC_ID = "11111111-1111-4111-8111-111111111111";
const COPY_ID = "22222222-2222-4222-8222-222222222222";
const SRC_ROUTE = `/voice-studio/${SRC_ID}`;
const COPY_ROUTE = `/voice-studio/${COPY_ID}`;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const I18N_SOURCE = fs.readFileSync(new URL("../static/portal/portal-i18n.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const FIXTURE_ROWS = JSON.parse(fs.readFileSync(new URL("./fixtures/voice-studio-action-feedback-copy.json", import.meta.url), "utf8"));
const DUPLICATE_ROW = (Array.isArray(FIXTURE_ROWS) ? FIXTURE_ROWS : []).find((row) => Array.isArray(row) && row[0] === "profileDuplicated");
assert.ok(DUPLICATE_ROW, "Missing profileDuplicated row in fixture");
const [, FEEDBACK_MSG, VI_TOAST, EN_TOAST, ZH_TOAST] = DUPLICATE_ROW;
assert.equal(VI_TOAST, "Đã tạo bản sao hồ sơ giọng.");
assert.equal(EN_TOAST, "Voice profile copied.");
assert.equal(ZH_TOAST, "已复制语音档案。");
const ARCHIVE_VI_TOAST = FIXTURE_ROWS.find((row) => Array.isArray(row) && row[0] === "profileStatusUpdated")?.[2] || "Đã cập nhật trạng thái hồ sơ giọng.";

function extractBetween(source, startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, `Missing start marker for ${label}`);
  assert.equal(source.indexOf(startMarker, start + 1), -1, `Ambiguous start marker for ${label}`);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, `Missing end marker for ${label}`);
  return source.slice(start, end + endMarker.length);
}

const integrationSource = fs.readFileSync(new URL("../static/portal/integration.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const HISTORY_SOURCE = extractBetween(integrationSource, "  function emptyVoiceScriptHistoryProjection() {", '      window.__TOAN_AAS_PORTAL__ = { ...window.__TOAN_AAS_PORTAL__, voiceScriptHistory: empty };\n    }\n  }', "voiceScriptHistory invalidation");
const GUARD_SOURCE = extractBetween(integrationSource, "  function voiceStudioRequestIsCurrent(requestEpoch, currentEpoch, sessionEpoch, expectedPath) {", "      && Boolean(base().session && base().session.authenticated === true);\n  }", "voiceStudioRequestIsCurrent");
const HYDRATE_SOURCE = extractBetween(integrationSource, "  async function hydrateVoiceVault(vaultId) {", '        pageStates: { ...(base().pageStates || {}), [route]: "guarded" }\n      });\n      return null;\n    }\n  }', "hydrateVoiceVault");
const HELPER_SOURCE = extractBetween(integrationSource, "  async function showDuplicatedVoiceVault(vaultId, sourceRoute, sessionEpoch, message) {", '    toast(voiceStudioActionFeedbackText("voice-vault-duplicate", message || "Đã nhân bản Voice Vault riêng tư."));\n    return hydrated;\n  }', "showDuplicatedVoiceVault");
const MUTATION_SOURCE = extractBetween(integrationSource, "  async function voiceStudioMutation({ action, route, scope, path, method, payload, onSuccess }) {", "      setActionBusy(action, route, false);\n    }\n  }", "voiceStudioMutation");
const CALLSITE_SOURCE = extractBetween(integrationSource, '      if (["voice-vault-archive", "voice-vault-restore", "voice-vault-duplicate", "voice-vault-restore-version"].includes(action)) {', '            await hydrateVoiceVault(vaultId);\n            toast(voiceStudioActionFeedbackText(action, result.message || "Đã cập nhật Voice Vault."));\n          }\n        });\n        return;\n      }', "voice-vault-operations");
const FEEDBACK_SOURCE = extractBetween(integrationSource, "  function voiceStudioFeedbackText(key, fallback) {", '    return voiceStudioFeedbackText("action." + key, viFallback);\n  }', "voiceStudioActionFeedbackText");

function createDeferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

const toHostValue = (v) => (Array.isArray(v) ? v.map(toHostValue) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, toHostValue(x)])) : v);

async function flushUntil(pred) {
  for (let i = 0; i < 20; i += 1) {
    if (pred()) return;
    await new Promise((r) => setTimeout(r, 0));
  }
  assert.ok(pred(), "Timed out waiting for condition");
}

function createHarness(opts = {}) {
  const initialPath = opts.initialPath ?? SRC_ROUTE;
  const portalState = {
    path: initialPath, title: "Initial", voiceStudioEnabled: true, session: { authenticated: true },
    capabilities: { "voice-studio-view": true },
    voiceVaultDetail: { vault: { id: SRC_ID, revision: 1 } }, voiceCueSheet: { old: true }, pageStates: { [initialPath]: "ready" }
  };
  const locale = opts.locale === undefined ? "vi" : opts.locale;
  const events = [], mergeCalls = [], toasts = [], pushStates = [], assigns = [], busyEvents = [], apiCalls = [], historyClears = [];
  let storageCalls = 0, activeSubmission = null, discardedCount = 0, releasedCount = 0, deferredDetail = null;
  const policySafe = opts.policySafe ?? true;
  const windowObj = {
    location: { pathname: initialPath, search: "", assign: (u) => { assigns.push(String(u)); events.push(["assign", String(u)]); } }
  };
  if (!opts.noHistory) {
    windowObj.history = {
      pushState: (_s, _t, u) => {
        if (opts.pushThrows) throw new Error("push blocked");
        pushStates.push(String(u));
        windowObj.location.pathname = String(u);
        events.push(["push", String(u)]);
      }
    };
  }
  const storage = { getItem: () => (storageCalls += 1, null), setItem: () => { storageCalls += 1; }, removeItem: () => { storageCalls += 1; } };
  windowObj.window = windowObj;
  windowObj.global = windowObj;
  windowObj.self = windowObj;
  const context = vm.createContext(Object.assign(windowObj, {
    base: () => portalState,
    TOANAASPortal: { refreshVoiceScriptHistory: (state) => { historyClears.push(JSON.parse(JSON.stringify(state))); } },
    currentPortalPath: () => (portalState.path || windowObj.location.pathname || "/").split("?")[0],
    isNativeVoiceStudioPath: (p) => typeof p === "string" && p.startsWith("/voice-studio/"),
    isNativeVoiceDirectionComposerPath: (p) => typeof p === "string" && p.endsWith("/composer"),
    validVoiceStudioVaultId: (v) => UUID_RE.test(String(v || "")),
    validVoiceStudioScriptId: (v) => UUID_RE.test(String(v || "")),
    validVoiceStudioRevision: (v) => (Number.isInteger(Number(v)) && Number(v) > 0 ? Number(v) : 0),
    voiceStudioPolicyIsSafe: () => policySafe,
    voiceStudioListingProjection: (filter, total, counts, page) => ({ filter, total, counts, page }),
    acquireSubmission: (scope) => (activeSubmission ? null : (activeSubmission = { scope, key: "idem-1" })),
    releaseSubmission: (sub) => { releasedCount += 1; if (activeSubmission === sub) activeSubmission = null; },
    discardSubmission: () => { discardedCount += 1; },
    setActionBusy: (action, route, busy) => { busyEvents.push({ action, route, busy: Boolean(busy) }); },
    hydrateVoiceStudio: async () => { events.push(["hydrateList"]); if (opts.onHydrateList) await opts.onHydrateList(h); },
    merge: (patch) => { const p = toHostValue(patch); mergeCalls.push(p); Object.assign(portalState, p); events.push(["merge", p.voiceStudioReadState || "patch"]); },
    toast: (msg) => { toasts.push(String(msg)); events.push(["toast", String(msg)]); },
    window: windowObj, localStorage: storage, sessionStorage: storage,
    api: async (url, options = {}) => {
      const method = options.method || "GET";
      apiCalls.push({ url, method, body: options.body ? JSON.parse(options.body) : null });
      events.push(["api", method, url]);
      if (url === `/voice-studio/vaults/${SRC_ID}/duplicate`) {
        return { message: opts.receiptMessage === undefined ? FEEDBACK_MSG : opts.receiptMessage, data: { provider_called: false, audio_created: false, vault: { id: opts.receiptId ?? COPY_ID, revision: 1 } } };
      }
      if (url === `/voice-studio/vaults/${SRC_ID}/archive`) {
        return { message: "Đã cập nhật trạng thái Voice Vault.", data: { provider_called: false, audio_created: false, vault: { id: SRC_ID, revision: 2 } } };
      }
      if (url === `/voice-studio/vaults/${COPY_ID}`) {
        if (opts.detailError) throw opts.detailError;
        if (opts.deferDetail) { deferredDetail = createDeferred(); return deferredDetail.promise; }
        return { data: { vault: { id: opts.hydratedVaultId ?? COPY_ID, revision: 1 }, scripts: [], versions: [], events: [] } };
      }
      if (url === `/voice-studio/vaults/${SRC_ID}`) return { data: { vault: { id: SRC_ID, revision: 2 }, scripts: [], versions: [], events: [] } };
      if (url === "/voice-studio/policy") return { data: { safe: true } };
      if (url === "/voice-studio/references") return { data: {} };
      throw new Error(`Unexpected api: ${method} ${url}`);
    }
  }));
  if (locale !== null) {
    vm.runInContext(I18N_SOURCE, context);
    assert.ok(context.TOANAASI18n && typeof context.TOANAASI18n.setLocale === "function", "TOANAASI18n missing in VM");
    context.TOANAASI18n.setLocale(locale, { emit: false });
  }
  storageCalls = 0;
  vm.runInContext([
    "let voiceStudioSessionEpoch = 0, voiceStudioDetailHydrationEpoch = 0;",
    "let voiceScriptHistoryRequestEpoch = 5, voiceScriptHistoryLoadedEpoch = 6, voiceScriptHistoryLoadedSessionEpoch = 7, voiceScriptHistoryLoadedDetailEpoch = 8;",
    FEEDBACK_SOURCE, HISTORY_SOURCE, GUARD_SOURCE, HYDRATE_SOURCE, HELPER_SOURCE, MUTATION_SOURCE,
    "async function runAction(action, route, detail) {", CALLSITE_SOURCE, '  throw new Error("Unsupported: " + action);', "}",
    "function bumpSessionEpoch() { return ++voiceStudioSessionEpoch; }"
  ].join("\n"), context);

  const h = {
    context, portalState, events, mergeCalls, toasts, pushStates, assigns, busyEvents, apiCalls, historyClears,
    historyEpochs: () => Array.from(vm.runInContext("[voiceScriptHistoryRequestEpoch, voiceScriptHistoryLoadedEpoch, voiceScriptHistoryLoadedSessionEpoch, voiceScriptHistoryLoadedDetailEpoch]", context)),
    storageCalls: () => storageCalls, discardedCount: () => discardedCount, releasedCount: () => releasedCount,
    getDeferredDetail: () => deferredDetail, bumpEpoch: () => context.bumpSessionEpoch(),
    runDuplicate: (route = initialPath) => context.runAction("voice-vault-duplicate", route, { voiceVaultId: SRC_ID, voiceVaultRevision: 1 }),
    runArchive: (route = initialPath) => context.runAction("voice-vault-archive", route, { voiceVaultId: SRC_ID, voiceVaultRevision: 1 }),
    show: (id, route = initialPath, epoch = 0, msg = FEEDBACK_MSG) => context.showDuplicatedVoiceVault(id, route, epoch, msg)
  };
  return h;
}

test("1. source seams preserve voiceStudioMutation, enforce view capability, and prohibit storage/timer/opacity hacks", () => {
  assert.ok(HELPER_SOURCE.split("\n").length <= 65);
  assert.ok(HELPER_SOURCE.includes('portal.capabilities["voice-studio-view"] === true'));
  assert.equal(MUTATION_SOURCE.includes("showDuplicatedVoiceVault"), false);
  assert.equal(MUTATION_SOURCE.includes("pushState"), false);
  for (const forbidden of ["localStorage", "sessionStorage", "setTimeout", "requestAnimationFrame", "opacity"]) {
    assert.equal(HELPER_SOURCE.includes(forbidden), false);
  }
  const snapIdx = CALLSITE_SOURCE.indexOf("voiceStudioSessionEpoch");
  const mutIdx = CALLSITE_SOURCE.indexOf("await voiceStudioMutation(");
  assert.ok(snapIdx !== -1 && snapIdx < mutIdx);
  assert.equal(CALLSITE_SOURCE.includes("window.location.assign"), false);
  assert.ok(CALLSITE_SOURCE.includes("await showDuplicatedVoiceVault("));
});

test("2. VI/EN/ZH, fallback, list-route origin, and custom user message follow push->clear->hydrate->toast", async () => {
  for (const [locale, expected, initialPath] of [
    ["vi", VI_TOAST, SRC_ROUTE], ["en", EN_TOAST, SRC_ROUTE],
    ["zh", ZH_TOAST, SRC_ROUTE], [null, VI_TOAST, "/voice-studio"]
  ]) {
    const h = createHarness({ locale, initialPath, receiptMessage: locale === null ? "" : FEEDBACK_MSG });
    await h.runDuplicate(initialPath);
    assert.deepEqual(h.pushStates, [COPY_ROUTE]);
    assert.deepEqual(h.assigns, []);
    assert.deepEqual(h.toasts, [expected]);
    assert.deepEqual(h.historyClears, [{ vaultId: "", scriptId: "", vaultRevision: 0, scriptRevision: 0, state: "idle", versions: [], offset: 0 }]); assert.deepEqual(h.historyEpochs(), [6, 0, 0, 0]);
    assert.equal(h.portalState.path, COPY_ROUTE);
    assert.equal(h.portalState.title, "TOAN AAS");
    assert.equal(h.portalState.voiceVaultDetail.vault.id, COPY_ID);
    assert.equal(h.portalState.voiceStudioReadState, "ready");
    assert.equal(h.portalState.pageStates[COPY_ROUTE], "ready");
    assert.deepEqual(h.mergeCalls[0], {
      path: COPY_ROUTE, title: "TOAN AAS", voiceVaultDetail: {}, voiceCueSheet: {},
      voiceStudioReadState: "loading", pageStates: { [initialPath]: "ready", [COPY_ROUTE]: "loading" }
    });
    assert.deepEqual(h.events.slice(0, 5), [
      ["api", "POST", `/voice-studio/vaults/${SRC_ID}/duplicate`], ["hydrateList"],
      ["push", COPY_ROUTE], ["merge", "loading"], ["api", "GET", `/voice-studio/vaults/${COPY_ID}`]
    ]);
    assert.deepEqual(h.events.slice(-2), [["merge", "ready"], ["toast", expected]]);
    assert.equal(h.apiCalls.filter((c) => c.method === "POST").length, 1);
    assert.deepEqual(h.apiCalls[0].body, { expected_revision: 1, idempotency_key: "idem-1" });
    assert.equal(h.storageCalls(), 0);
  }
  const custom = createHarness({ locale: "en", receiptMessage: "Custom user note" });
  await custom.runDuplicate();
  assert.deepEqual(custom.toasts, ["Custom user note"]);
});

test("3. no early toast before hydrate settles, and archive branch remains unchanged", async () => {
  const h = createHarness({ deferDetail: true });
  const pending = h.runDuplicate();
  await flushUntil(() => Boolean(h.getDeferredDetail()));
  assert.deepEqual(h.pushStates, [COPY_ROUTE]);
  assert.deepEqual(h.toasts, []);
  assert.deepEqual(h.portalState.voiceVaultDetail, {});
  assert.equal(h.portalState.voiceStudioReadState, "loading");
  h.getDeferredDetail().resolve({ data: { vault: { id: COPY_ID, revision: 1 }, scripts: [], versions: [], events: [] } });
  await pending;
  assert.deepEqual(h.toasts, [VI_TOAST]);

  const arch = createHarness();
  await arch.runArchive();
  assert.deepEqual(arch.pushStates, []);
  assert.deepEqual(arch.assigns, []);
  assert.deepEqual(arch.toasts, [ARCHIVE_VI_TOAST]);
  assert.equal(arch.portalState.voiceVaultDetail.vault.id, SRC_ID);
});

test("4. invalid IDs and hydrate failures (null, rejected, guarded policy, wrong ID, unready state) emit no toast", async () => {
  for (const badId of ["", "../admin", "vault?x=1", "not-uuid", null]) {
    const h = createHarness();
    assert.equal(await h.show(badId), null);
    assert.deepEqual([...h.pushStates, ...h.assigns, ...h.mergeCalls, ...h.toasts, ...h.apiCalls], []);
  }
  for (const opts of [{ detailError: new Error("404") }, { policySafe: false }, { hydratedVaultId: SRC_ID }]) {
    const h = createHarness(opts);
    await h.runDuplicate();
    assert.deepEqual(h.toasts, []);
    assert.equal(h.portalState.voiceStudioReadState, "failed");
    assert.equal(h.portalState.pageStates[COPY_ROUTE], "guarded");
    assert.equal(h.apiCalls.filter((c) => c.method === "POST").length, 1);
    assert.equal(h.storageCalls(), 0);
  }
  const stubNull = createHarness();
  stubNull.context.hydrateVoiceVault = async () => null;
  assert.equal(await stubNull.show(COPY_ID), null);
  assert.deepEqual(stubNull.toasts, []);

  const stubUnready = createHarness();
  stubUnready.context.hydrateVoiceVault = async () => ({ vault: { id: COPY_ID, revision: 1 }, scripts: [], versions: [] });
  assert.equal(await stubUnready.show(COPY_ID), null);
  assert.deepEqual(stubUnready.toasts, []);
});

test("5. pre-navigation guards block push/hydrate/toast on route, epoch, logout, disabled, guarded, or missing/false capability", async () => {
  for (const mutate of [
    (h) => { h.portalState.path = "/projects"; },
    (h) => { h.bumpEpoch(); },
    (h) => { h.portalState.session = { authenticated: false }; },
    (h) => { h.portalState.voiceStudioEnabled = false; },
    (h) => { h.portalState.pageStates[SRC_ROUTE] = "guarded"; },
    (h) => { h.portalState.capabilities["voice-studio-view"] = false; },
    (h) => { delete h.portalState.capabilities["voice-studio-view"]; },
    (h) => { h.portalState.capabilities = null; }
  ]) {
    const h = createHarness({ onHydrateList: mutate });
    await h.runDuplicate();
    assert.deepEqual([...h.pushStates, ...h.assigns, ...h.mergeCalls, ...h.toasts], []);
    assert.equal(h.apiCalls.length, 1);
    assert.equal(h.discardedCount(), 1);
    assert.equal(h.releasedCount(), 1);
    assert.equal(h.storageCalls(), 0);
  }
});

test("6. mid-await guards suppress toast if route, epoch, session, enabled, or view capability changes during hydrate", async () => {
  for (const mutate of [
    (h) => { h.portalState.path = "/voice-studio"; },
    (h) => { h.bumpEpoch(); },
    (h) => { h.portalState.session = null; },
    (h) => { h.portalState.voiceStudioEnabled = false; },
    (h) => { h.portalState.capabilities["voice-studio-view"] = false; },
    (h) => { delete h.portalState.capabilities["voice-studio-view"]; },
    (h) => { h.portalState.capabilities = undefined; }
  ]) {
    const h = createHarness({ deferDetail: true });
    const pending = h.runDuplicate();
    await flushUntil(() => Boolean(h.getDeferredDetail()));
    mutate(h);
    h.getDeferredDetail().resolve({ data: { vault: { id: COPY_ID, revision: 1 }, scripts: [], versions: [], events: [] } });
    await pending;
    assert.deepEqual(h.toasts, []);
    assert.equal(h.apiCalls.filter((c) => c.method === "POST").length, 1);
    assert.equal(h.storageCalls(), 0);
  }
});

test("7. History fallback (missing or throwing pushState) uses location.assign cleanly with no toast, storage, or idempotency leak", async () => {
  for (const opts of [{ noHistory: true }, { pushThrows: true }]) {
    const h = createHarness(opts);
    await h.runDuplicate();
    assert.deepEqual(h.assigns, [COPY_ROUTE]);
    assert.deepEqual([...h.pushStates, ...h.mergeCalls, ...h.toasts], []);
    assert.equal(h.apiCalls.length, 1);
    assert.equal(h.discardedCount(), 1);
    assert.equal(h.releasedCount(), 1);
    assert.deepEqual(h.busyEvents.map((e) => e.busy), [true, false]);
    assert.equal(h.storageCalls(), 0);
  }
});
