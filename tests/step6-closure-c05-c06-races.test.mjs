import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";

const INTEGRATION_PATH = new URL("../static/portal/integration.js", import.meta.url);
const src = fs.readFileSync(INTEGRATION_PATH, "utf8").replace(/\r\n/g, "\n");

function sliceBetween(startMarker, endMarker, label) {
  const start = src.indexOf(startMarker);
  assert.notEqual(start, -1, `Missing start: ${label}`);
  const end = src.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, `Missing end: ${label}`);
  return src.slice(start, end + endMarker.length);
}

const SET_ACTION_BUSY_SRC = sliceBetween(
  "  const voiceScriptCueBusyDepth = new Map();",
  '        submit.setAttribute("aria-busy", String(Boolean(busy)));\n      }\n    });\n  }',
  "setActionBusy"
);
const WRITE_OWNERSHIP_SRC = sliceBetween(
  "  function beginWorkspaceDraftWriteOwnership(expectedRoute) {",
  "      && routeMatch\n    );\n  }",
  "writeOwnership"
);
const CUE_ACTION_SRC = sliceBetween(
  '      if (action === "voice-script-cue-sheet") {',
  "        return;\n      }",
  "voice-script-cue-sheet"
);
const DRAFT_SAVE_SRC = sliceBetween(
  '      if (action === "workspace-draft-save" || action === "workspace-draft-update") {',
  "        return;\n      }",
  "workspace-draft-save"
);
const DRAFT_ATTACH_SRC = sliceBetween(
  '      if (action === "workspace-draft-attach") {',
  "        return;\n      }",
  "workspace-draft-attach"
);
const DRAFT_ARCHIVE_SRC = sliceBetween(
  '      if (action === "workspace-draft-archive") {',
  "        return;\n      }",
  "workspace-draft-archive"
);

function deferred() {
  let resolve, reject;
  const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
  return { promise, resolve, reject };
}

function createHarness(initialPath = "/voice-studio/v1") {
  const state = {
    path: initialPath,
    title: "TOAN AAS",
    session: { authenticated: true, email: "owner@example.com", csrfToken: "csrf-1" },
    capabilities: { "workspace-draft-attach": true },
    pageStates: {}
  };
  const control = {
    disabled: false,
    attrs: new Map([["data-portal-action", "voice-script-cue-sheet"], ["data-portal-route", "/voice-studio/v1"]]),
    getAttribute(k) { return this.attrs.get(k) ?? null; },
    setAttribute(k, v) { this.attrs.set(k, String(v)); }
  };
  const toasts = [], merges = [], busyLog = [], pushRoutes = [];
  let refreshCount = 0, projectHydrates = 0, discards = 0;
  const apiQueue = [];

  const ctx = vm.createContext({
    Map, Set, Object, Array, String, Number, Boolean, Error, Promise, JSON, encodeURIComponent, busyLog,
    document: {
      querySelector: () => ({ textContent: "Studio" }),
      querySelectorAll: (sel) => (sel === "[data-portal-action]" ? [control] : [])
    },
    window: { history: { pushState: (_s, _t, u) => { pushRoutes.push(u); state.path = u; } } },
    base: () => state,
    currentPortalPath: () => state.path,
    merge: (p) => { merges.push(p); Object.assign(state, p); },
    toast: (m, kind) => { toasts.push({ m: String(m), kind: kind || "info" }); },
    acquireSubmission: (scope, body) => ({ key: `${scope}:${body.length}` }),
    releaseSubmission: () => {},
    discardSubmission: () => { discards += 1; },
    validVoiceStudioVaultId: () => true,
    validVoiceStudioScriptId: () => true,
    validWorkspaceDraftId: () => true,
    validProjectId: () => true,
    voiceStudioFeedbackText: (_k, fb) => fb,
    workspaceDraftText: (_k, fb) => fb,
    workspaceDraftFeatureForRoute: (r) => (r === "/voice/tts" ? { key: "voice_tts" } : null),
    workspaceDraftInput: (f) => ({ prompt: String(f.prompt || "").trim() }),
    hydrateVoiceCueSheet: async () => { const d = deferred(); apiQueue.push(d); return d.promise; },
    api: async () => { const d = deferred(); apiQueue.push(d); return d.promise; },
    refreshWorkspaceDraftLibraryAfterMutation: async () => { refreshCount += 1; },
    hydrateProjects: async () => { projectHydrates += 1; },
    hydrateProjectDetail: async () => {},
    hydrateStudioDocument: async () => {},
  });

  vm.runInContext([
    "let voiceStudioDetailHydrationEpoch = 1, voiceStudioCueSheetHydrationEpoch = 1, voiceStudioCueSheetActionEpoch = 0, voiceStudioSessionEpoch = 1;",
    "let portalHydrationEpoch = 1, workspaceDraftSessionEpoch = 1, canonicalSessionEpoch = 1, workspaceDraftWriteEpoch = 0;",
    SET_ACTION_BUSY_SRC.replace("function setActionBusy(action, route, busy) {", "function setActionBusy(action, route, busy) { busyLog.push([action, route, busy]);"),
    WRITE_OWNERSHIP_SRC,
    "async function run(action, route, fields, detail) {",
    CUE_ACTION_SRC,
    DRAFT_SAVE_SRC,
    DRAFT_ATTACH_SRC,
    DRAFT_ARCHIVE_SRC,
    "}"
  ].join("\n"), ctx);

  return {
    state, control, toasts, merges, pushRoutes, apiQueue, ctx,
    stats: () => ({ refreshCount, projectHydrates, discards }),
    run: (action, route, fields = {}, detail = {}) => vm.runInContext(`run(${JSON.stringify(action)}, ${JSON.stringify(route)}, ${JSON.stringify(fields)}, ${JSON.stringify(detail)})`, ctx),
    bumpDetailHydration: () => vm.runInContext("++voiceStudioDetailHydrationEpoch;", ctx),
    bumpSession: () => vm.runInContext("++voiceStudioSessionEpoch; ++workspaceDraftSessionEpoch; ++canonicalSessionEpoch;", ctx),
  };
}

test("C05: overlapping cue-sheet keeps control busy until final settles and drops stale rehydrate/route toast", async () => {
  const h = createHarness("/voice-studio/v1");
  const p1 = h.run("voice-script-cue-sheet", "/voice-studio/v1", {}, { voiceVaultId: "v1", voiceScriptId: "s1" });
  const p2 = h.run("voice-script-cue-sheet", "/voice-studio/v1", {}, { voiceVaultId: "v1", voiceScriptId: "s2" });
  assert.equal(h.control.disabled, true);
  assert.equal(h.control.attrs.get("aria-busy"), "true");

  h.apiQueue[0].resolve({ script_id: "s1" });
  await p1;
  assert.equal(h.toasts.length, 0);
  assert.equal(h.control.disabled, true, "must stay busy while second cue request is active");
  assert.equal(h.control.attrs.get("aria-busy"), "true");

  h.apiQueue[1].resolve({ script_id: "s2" });
  await p2;
  assert.equal(h.toasts.length, 1);
  assert.equal(h.control.disabled, false);
  assert.equal(h.control.attrs.get("aria-busy"), "false");

  const p3 = h.run("voice-script-cue-sheet", "/voice-studio/v1", {}, { voiceVaultId: "v1", voiceScriptId: "s1" });
  h.bumpDetailHydration();
  h.apiQueue[2].resolve({ script_id: "s1" });
  await p3;
  assert.equal(h.toasts.length, 1, "rehydrate-stale cue must not toast");
  assert.equal(h.control.disabled, false);
});

test("C06 S2: draft save/update/archive/attach fence stale route, session, and competing writes", async () => {
  const h = createHarness("/voice/tts");
  // Save interrupted by route change
  const saveP = h.run("workspace-draft-save", "/voice/tts", { prompt: "hello" });
  h.state.path = "/workspace";
  h.apiQueue[0].resolve({ ok: true });
  await saveP;
  assert.equal(h.stats().refreshCount, 0);
  assert.equal(h.toasts.length, 0);

  // Overlapping update: w1 superseded by w2
  h.state.path = "/voice/tts";
  const u1 = h.run("workspace-draft-update", "/voice/tts", { prompt: "v1" }, { workspaceDraftId: "d1" });
  const u2 = h.run("workspace-draft-update", "/voice/tts", { prompt: "v2" }, { workspaceDraftId: "d1" });
  h.apiQueue[1].resolve({ ok: true });
  await u1;
  assert.equal(h.stats().refreshCount, 0);
  assert.equal(h.toasts.length, 0);
  h.apiQueue[2].resolve({ ok: true });
  await u2;
  assert.equal(h.stats().refreshCount, 1);
  assert.equal(h.toasts.length, 1);

  // Archive across session change drops error toast
  const archP = h.run("workspace-draft-archive", "/voice/tts", {}, { workspaceDraftId: "d1" });
  h.bumpSession();
  h.apiQueue[3].reject(new Error("boom"));
  await archP;
  assert.equal(h.toasts.length, 1);

  // Attach interrupted by route switch discards submission after server ack but skips navigation/toast
  h.state.path = "/workspace";
  const attP = h.run("workspace-draft-attach", "/workspace", { project_id: "p1", confirmed: true }, { workspaceDraftId: "d1" });
  h.state.path = "/dashboard";
  h.apiQueue[4].resolve({ data: { project: { id: "p1" }, document: { id: "doc1" } } });
  await attP;
  assert.equal(h.stats().discards, 1);
  assert.equal(h.stats().projectHydrates, 0);
  assert.deepEqual(h.pushRoutes, []);
  assert.equal(h.toasts.length, 1);

  // Attach failure after route drifted before pushState suppresses stale catch throw
  h.state.path = "/workspace";
  const attErrP = h.run("workspace-draft-attach", "/workspace", { project_id: "p1", confirmed: true }, { workspaceDraftId: "d1" });
  h.state.path = "/music/song";
  h.apiQueue[5].reject(new Error("attach stale err"));
  await attErrP;
});

test("C05 catch fence suppresses stale cue-sheet errors while preserving current failure & busy balance", async () => {
  const h = createHarness("/voice-studio/v1");
  const pStale = h.run("voice-script-cue-sheet", "/voice-studio/v1", {}, { voiceVaultId: "v1", voiceScriptId: "s1" });
  h.bumpDetailHydration();
  h.apiQueue[0].reject(new Error("late cue failure"));
  await pStale;
  assert.equal(h.toasts.length, 0);
  assert.equal(h.control.disabled, false);
  assert.equal(h.control.attrs.get("aria-busy"), "false");

  const pDrifted = h.run("voice-script-cue-sheet", "/voice-studio/v1", {}, { voiceVaultId: "v1", voiceScriptId: "s1" });
  h.state.path = "/voice";
  h.apiQueue[1].reject(new Error("drifted route cue failure"));
  await pDrifted;
  assert.equal(h.control.disabled, false);

  h.state.path = "/voice-studio/v1";
  const pCur = h.run("voice-script-cue-sheet", "/voice-studio/v1", {}, { voiceVaultId: "v1", voiceScriptId: "s2" });
  h.apiQueue[2].reject(new Error("active cue failure"));
  await assert.rejects(pCur, /active cue failure/);
  assert.equal(h.control.disabled, false);
  assert.equal(h.control.attrs.get("aria-busy"), "false");
});

test("C13 initial music render resolves state.songLyrics/state.songMelody (never state.song) and C13 keys in VI/EN/ZH", () => {
  const portalSrc = fs.readFileSync(new URL("../static/portal/portal.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  const i18nSrc = fs.readFileSync(new URL("../static/portal/portal-i18n.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
  assert.equal(portalSrc.includes('"state.song"'), false, 'portal.js must not reference missing "state.song" key');
  const start = portalSrc.indexOf('    const musicMode = musicTask ? musicProductRouteMode(route) : "";');
  const end = portalSrc.indexOf("    const musicCopy = (key, fallback) => musicProductText(key, fallback);", start);
  assert.ok(start !== -1 && end > start);
  const musicSnippet = portalSrc.slice(start, end);

  const i18nBox = { console };
  Object.assign(i18nBox, { window: i18nBox, globalThis: i18nBox, self: i18nBox });
  vm.runInNewContext(i18nSrc, i18nBox);
  const i18n = i18nBox.TOANAASI18n;

  for (const locale of ["vi", "en", "zh"]) {
    i18n.setLocale(locale, { emit: false });
    assert.ok(i18n.t("shellNav.sfxCueSheet") && i18n.t("shellNav.sfxCueSheet") !== "shellNav.sfxCueSheet");
    assert.ok(i18n.t("states.failedNoCharge") && i18n.t("states.failedNoCharge") !== "states.failedNoCharge");
    for (const [mode, fieldValues, expectedKey] of [
      ["song", {}, "state.songLyrics"],
      ["song", { mode: "lyrics" }, "state.songLyrics"],
      ["song", { mode: "melody" }, "state.songMelody"],
      ["background", {}, "state.background"],
    ]) {
      const seenKeys = [];
      const res = vm.runInNewContext(
        `(() => { const musicTask = true, route = "/music/${mode}", fieldValues = ${JSON.stringify(fieldValues)}; ${musicSnippet}; return { musicStateKey, musicStatus }; })()`,
        {
          String,
          safeText: (s) => String(s),
          musicProductRouteMode: () => mode,
          musicProductText: (k, fb) => {
            seenKeys.push(k);
            const fullKey = `musicProduct.${k}`;
            const val = i18n.t(fullKey);
            return val && val !== fullKey ? val : fb;
          },
        }
      );
      assert.deepEqual(seenKeys, [expectedKey]);
      assert.equal(res.musicStateKey, expectedKey);
      assert.equal(res.musicStatus.includes("Các lựa chọn chỉ nằm trong bản nháp"), false);
    }
  }
});
