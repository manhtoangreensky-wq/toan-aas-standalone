import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const VAULT_ID = "vault-synthetic-01";
const SCRIPT_ID = "script-synthetic-01";
const EXPECTED_ROUTE = `/voice-studio/${encodeURIComponent(VAULT_ID)}`;
const EXPECTED_CUE_URL = `/voice-studio/vaults/${encodeURIComponent(VAULT_ID)}/scripts/${encodeURIComponent(SCRIPT_ID)}/cue-sheet`;
const CUE_READY_TOAST = "Đã hiển thị bảng nhịp đọc.";
const LOGOUT_TOAST = "Đã đăng xuất.";

function extractBetween(source, startMarker, endMarker, label) {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1, `Missing start marker for ${label}`);
  assert.equal(source.indexOf(startMarker, start + 1), -1, `Ambiguous start marker for ${label}`);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, `Missing end marker for ${label}`);
  return source.slice(start, end + endMarker.length);
}

const integrationSource = fs
  .readFileSync(new URL("../static/portal/integration.js", import.meta.url), "utf8")
  .replace(/\r\n/g, "\n");
const GUARD_SOURCE = extractBetween(
  integrationSource,
  "  function voiceStudioRequestIsCurrent(requestEpoch, currentEpoch, sessionEpoch, expectedPath) {",
  "      && Boolean(base().session && base().session.authenticated === true);\n  }",
  "voiceStudioRequestIsCurrent"
);
const LOADER_SOURCE = extractBetween(
  integrationSource,
  "  async function hydrateVoiceCueSheet(vaultId, scriptId) {",
  "      merge({ voiceCueSheet: {} });\n      throw error;\n    }\n  }",
  "hydrateVoiceCueSheet"
);
const CUE_CALLER_SOURCE = extractBetween(
  integrationSource,
  '      if (action === "voice-script-cue-sheet") {',
  '          toast(voiceStudioFeedbackText("cueReady", "Đã hiển thị bảng nhịp đọc."));\n        } finally {\n          setActionBusy(action, route, false);\n        }\n        return;\n      }',
  "voice-script-cue-sheet"
);
const LOGOUT_SOURCE = extractBetween(
  integrationSource,
  '      if (action === "auth-logout") {\n        const logoutLocale = publicAuthInterfaceLocale();',
  '        toast(result.message || "Đã đăng xuất.");\n        window.location.assign(`/login?lang=${logoutLocale}`);\n        return;\n      }',
  "auth-logout"
);
const EMPTY_HISTORY_PROJECTION_SOURCE = extractBetween(
  integrationSource,
  "  function emptyVoiceScriptHistoryProjection() {",
  '    return { vaultId: "", scriptId: "", vaultRevision: 0, scriptRevision: 0, state: "idle", versions: [], offset: 0 };\n  }',
  "emptyVoiceScriptHistoryProjection"
);
const INVALIDATE_HISTORY_STATE_SOURCE = extractBetween(
  integrationSource,
  "  function invalidateVoiceScriptHistoryState(refreshDom) {",
  "      window.__TOAN_AAS_PORTAL__ = { ...window.__TOAN_AAS_PORTAL__, voiceScriptHistory: empty };\n    }\n  }",
  "invalidateVoiceScriptHistoryState"
);

function createDeferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

const toHostValue = (v) => Array.isArray(v)
  ? Array.from(v, toHostValue)
  : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, toHostValue(x)])) : v;

const validCueReceipt = () => ({
  data: { script_id: SCRIPT_ID, execution: "local_deterministic_writing_aid", provider_called: false, audio_created: false, metrics: {}, items: [] }
});

function createHarness(initialCueSheet = undefined) {
  const projection = initialCueSheet === undefined ? {} : { voiceCueSheet: initialCueSheet };
  const mergeCalls = [], toasts = [], busyEvents = [], assigns = [], cueDeferreds = [], logoutDeferreds = [];
  let draftClearedCount = 0, busyActive = false;

  const context = vm.createContext({
    base: () => ({ voiceStudioEnabled: true, session: { authenticated: true } }),
    currentPortalPath: () => EXPECTED_ROUTE,
    isNativeVoiceStudioPath: (p) => typeof p === "string" && p.startsWith("/voice-studio/"),
    isNativeVoiceDirectionComposerPath: (p) => typeof p === "string" && p.endsWith("/composer"),
    validVoiceStudioVaultId: (v) => v === VAULT_ID,
    validVoiceStudioScriptId: (s) => s === SCRIPT_ID,
    voiceStudioFeedbackText: (_key, fallback) => fallback,
    publicAuthInterfaceLocale: () => "vi",
    clearSessionScopedTransientDrafts: () => { draftClearedCount += 1; },
    emptyAdminManualTopupState: (status) => ({ status, items: [] }),
    musicLibraryListingProjection: (role, filter) => ({ role, filter, items: [], total: 0 }),
    merge: (patch) => { const p = toHostValue(patch); mergeCalls.push(p); Object.assign(projection, p); },
    toast: (message) => { toasts.push(String(message)); },
    setActionBusy: (action, route, busy) => { busyActive = Boolean(busy); busyEvents.push({ action, route, busy: busyActive }); },
    window: { location: { assign: (url) => { assigns.push(String(url)); } } },
    api: (url, options) => {
      if (url === EXPECTED_CUE_URL) { const d = createDeferred(); cueDeferreds.push(d); return d.promise; }
      if (url === "/auth/logout") { assert.equal(options?.method, "POST"); const d = createDeferred(); logoutDeferreds.push(d); return d.promise; }
      throw new Error(`Unexpected api path: ${url}`);
    }
  });

  vm.runInContext([
    "let voiceStudioSessionEpoch = 0, voiceStudioCueSheetHydrationEpoch = 0, canonicalSessionEpoch = 0;",
    "let mediaWorkspaceSessionEpoch = 0, musicLibraryHydrationEpoch = 0;",
    "let adminManualTopupHydrationEpoch = 0, adminManualTopupDetailEpoch = 0, adminManualTopupWriteEpoch = 0;",
    'let adminManualTopupState = emptyAdminManualTopupState("initial");',
    "let voiceScriptHistoryRequestEpoch = 0, voiceScriptHistoryLoadedEpoch = 7;",
    "let voiceScriptHistoryLoadedSessionEpoch = 8, voiceScriptHistoryLoadedDetailEpoch = 9;",
    EMPTY_HISTORY_PROJECTION_SOURCE,
    INVALIDATE_HISTORY_STATE_SOURCE,
    GUARD_SOURCE,
    LOADER_SOURCE,
    "async function runAction(action, route, detail) {",
    CUE_CALLER_SOURCE,
    LOGOUT_SOURCE,
    '  throw new Error("Unsupported action: " + action);',
    "}",
    "function getState() { return { voiceStudioSessionEpoch, voiceStudioCueSheetHydrationEpoch, canonicalSessionEpoch, mediaWorkspaceSessionEpoch, musicLibraryHydrationEpoch, adminManualTopupHydrationEpoch, adminManualTopupState, voiceScriptHistoryRequestEpoch, voiceScriptHistoryLoadedEpoch, voiceScriptHistoryLoadedSessionEpoch, voiceScriptHistoryLoadedDetailEpoch }; }"
  ].join("\n"), context);

  return {
    projection, mergeCalls, toasts, busyEvents, assigns, cueDeferreds, logoutDeferreds,
    cueMerges: () => mergeCalls.filter((entry) => Object.prototype.hasOwnProperty.call(entry, "voiceCueSheet")),
    busySequence: () => busyEvents.map((entry) => entry.busy),
    isBusy: () => busyActive,
    draftClearedCount: () => draftClearedCount,
    getState: () => toHostValue(context.getState()),
    runCueAction: () => context.runAction("voice-script-cue-sheet", EXPECTED_ROUTE, { voiceVaultId: VAULT_ID, voiceScriptId: SCRIPT_ID }),
    runLogoutAction: () => context.runAction("auth-logout", EXPECTED_ROUTE, {}),
    hydrateVoiceCueSheet: (vaultId, scriptId) => context.hydrateVoiceCueSheet(vaultId, scriptId)
  };
}

async function runLogoutRace(initialCueSheet, runCue, verifyPending, verifyAfterLogout) {
  const h = createHarness(initialCueSheet);
  const cuePromise = runCue(h);
  const logoutPromise = h.runLogoutAction();
  let settled = false;
  try {
    await verifyPending(h, cuePromise);
    h.logoutDeferreds[0].resolve({ message: LOGOUT_TOAST });
    await logoutPromise;
    settled = true;
    verifyAfterLogout(h);
  } finally {
    if (!settled && h.logoutDeferreds[0]) {
      h.logoutDeferreds[0].resolve({ message: LOGOUT_TOAST });
      await logoutPromise;
    }
  }
}

function assertPendingCueBlocked(h) {
  assert.equal(h.cueMerges().length, 0);
  assert.deepEqual(h.toasts, []);
  assert.equal(h.isBusy(), false);
  assert.deepEqual(h.busySequence(), [true, false]);
}

function assertLogoutCompletedCleanly(h) {
  assert.equal(h.toasts.includes(CUE_READY_TOAST), false);
  assert.deepEqual(h.toasts, [LOGOUT_TOAST]);
  assert.deepEqual(h.assigns, ["/login?lang=vi"]);
  assert.equal(h.cueMerges().length, 0);
  const state = h.getState();
  assert.equal(state.voiceScriptHistoryRequestEpoch, 1);
  assert.equal(state.voiceScriptHistoryLoadedEpoch, 0);
  assert.equal(state.voiceScriptHistoryLoadedSessionEpoch, 0);
  assert.equal(state.voiceScriptHistoryLoadedDetailEpoch, 0);
  assert.deepEqual(h.projection.voiceScriptHistory, {
    vaultId: "",
    scriptId: "",
    vaultRevision: 0,
    scriptRevision: 0,
    state: "idle",
    versions: [],
    offset: 0
  });
}

test("1. current cue valid success with no logout merges cue, shows success toast, and cleans busy", async () => {
  const h = createHarness();
  const cuePromise = h.runCueAction();
  assert.equal(h.cueDeferreds.length, 1);
  assert.deepEqual(h.busySequence(), [true]);
  h.cueDeferreds[0].resolve(validCueReceipt());
  await cuePromise;
  assert.equal(h.cueMerges().length, 1);
  assert.deepEqual(h.projection.voiceCueSheet, { ...validCueReceipt().data, vault_id: VAULT_ID, script_id: SCRIPT_ID });
  assert.deepEqual(h.toasts, [CUE_READY_TOAST]);
  assert.deepEqual(h.busySequence(), [true, false]);
  assert.equal(h.isBusy(), false);
  assert.equal(h.logoutDeferreds.length, 0);
});

test("2. current cue error with no logout rethrows exact error identity, clears cue, and cleans busy", async () => {
  const h = createHarness({ stale: true });
  const boom = new Error("cue fetch failed");
  const cuePromise = h.runCueAction();
  assert.deepEqual(h.busySequence(), [true]);
  const rejection = assert.rejects(cuePromise, (err) => { assert.equal(err, boom); return true; });
  h.cueDeferreds[0].reject(boom);
  await rejection;
  assert.deepEqual(h.toasts, []);
  assert.equal(h.cueMerges().length, 1);
  assert.deepEqual(h.cueMerges()[0], { voiceCueSheet: {} });
  assert.deepEqual(h.projection.voiceCueSheet, {});
  assert.deepEqual(h.busySequence(), [true, false]);
  assert.equal(h.isBusy(), false);
});

test("3. valid cue resolving while logout is pending returns null, drops stale merge/toast, and finishes busy + logout cleanup", async () => {
  await runLogoutRace(undefined, (h) => h.runCueAction(), async (h, cuePromise) => {
    assert.deepEqual(h.busySequence(), [true]);
    h.cueDeferreds[0].resolve(validCueReceipt());
    await cuePromise;
    assertPendingCueBlocked(h);
  }, (h) => {
    assert.equal(h.draftClearedCount(), 1);
    assert.equal(h.getState().voiceStudioSessionEpoch, 1);
    assert.equal(h.getState().canonicalSessionEpoch, 1);
    assert.equal(h.getState().adminManualTopupHydrationEpoch, 1);
    assert.equal(h.getState().mediaWorkspaceSessionEpoch, 1);
    assert.deepEqual(h.getState().adminManualTopupState, { status: "guarded", items: [] });
    assertLogoutCompletedCleanly(h);
  });
  await runLogoutRace(undefined, (h) => h.hydrateVoiceCueSheet(VAULT_ID, SCRIPT_ID), async (h, loaderPromise) => {
    h.cueDeferreds[0].resolve(validCueReceipt());
    assert.equal(await loaderPromise, null);
    assert.equal(h.cueMerges().length, 0);
  }, assertLogoutCompletedCleanly);
});

test("4. rejected old cue while logout is pending returns null, emits no error/success/cue toast or merge, and finishes busy + logout cleanup", async () => {
  const callerBoom = new Error("stale cue error");
  await runLogoutRace({ preserved: true }, (h) => h.runCueAction(), async (h, cuePromise) => {
    assert.deepEqual(h.busySequence(), [true]);
    h.cueDeferreds[0].reject(callerBoom);
    await cuePromise;
    assertPendingCueBlocked(h);
    assert.deepEqual(h.projection.voiceCueSheet, { preserved: true });
  }, assertLogoutCompletedCleanly);
  const loaderBoom = new Error("stale cue loader error");
  await runLogoutRace({ preserved: true }, (h) => h.hydrateVoiceCueSheet(VAULT_ID, SCRIPT_ID), async (h, loaderPromise) => {
    h.cueDeferreds[0].reject(loaderBoom);
    assert.equal(await loaderPromise, null);
    assert.equal(h.cueMerges().length, 0);
    assert.deepEqual(h.projection.voiceCueSheet, { preserved: true });
    assert.deepEqual(h.toasts, []);
  }, assertLogoutCompletedCleanly);
});
