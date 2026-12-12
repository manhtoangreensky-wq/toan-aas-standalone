import test from "node:test";
import assert from "node:assert";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
const INTEGRATION_PATH = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "static", "portal", "integration.js");
const ANCHORS = {
  featureMap: ["  const FEATURE_BY_PATH = {", "  const ADMIN_DIRECT_ENDPOINTS = Object.freeze({"],
  helper: ["  function workspaceDraftFeatureForRoute(route) {", "  function workspaceDraftText("],
  resumeText: ["  function workspaceDraftResumeText(", "  function workspaceDraftInput("],
  validId: ["  function validWorkspaceDraftId(value) {", "  function validMemoryId("],
  resume: ['      if (action === "workspace-draft-resume") {', '      if (action === "workspace-draft-attach") {'],
};

const DRAFT_ID = "11111111-2222-4333-8444-555555555555";

function makePublicCatalog() {
  const voiceTts = { key: "voice_tts", title: "Voice TTS", route: "/voice/create", web_workspace_draft_supported: true };
  const voiceSaved = { key: "voice_saved_tts", title: "Saved Voices", route: "/voice/saved", web_workspace_draft_supported: true };
  const musicSong = { key: "music_song", title: "AI Song", route: "/music/song", web_workspace_draft_supported: true };
  return { catalog: [voiceTts, voiceSaved, musicSong], voiceTts, voiceSaved, musicSong };
}

function extractUniqueSlice(source, label, startMarker, endMarker) {
  const startIdx = source.indexOf(startMarker);
  if (startIdx === -1) throw new Error(`Missing start anchor for ${label}: ${startMarker}`);
  if (source.indexOf(startMarker, startIdx + 1) !== -1) throw new Error(`Duplicate start anchor for ${label}: ${startMarker}`);
  const endIdx = source.indexOf(endMarker);
  if (endIdx === -1) throw new Error(`Missing end anchor for ${label}: ${endMarker}`);
  if (source.indexOf(endMarker, endIdx + 1) !== -1) throw new Error(`Duplicate end anchor for ${label}: ${endMarker}`);
  if (endIdx <= startIdx) throw new Error(`Out-of-order anchors for ${label}: end precedes start`);
  return source.slice(startIdx, endIdx);
}

function createRuntime({
  catalog,
  apiEnvelope = null,
  restoreReturn = true,
  session = { authenticated: true, email: "alias-user@example.com", csrfToken: "alias-csrf-token" },
  initialPath = "/",
}) {
  const source = fs.readFileSync(INTEGRATION_PATH, "utf8");
  const featureMapBlock = extractUniqueSlice(source, "FEATURE_BY_PATH", ...ANCHORS.featureMap);
  const helperBlock = extractUniqueSlice(source, "workspaceDraftFeatureForRoute", ...ANCHORS.helper);
  const resumeTextBlock = extractUniqueSlice(source, "workspaceDraftResumeText", ...ANCHORS.resumeText);
  const validIdBlock = extractUniqueSlice(source, "validWorkspaceDraftId", ...ANCHORS.validId);
  const resumeBlock = extractUniqueSlice(source, "workspace-draft-resume", ...ANCHORS.resume);

  const apiCalls = [];
  const restoreCalls = [];
  const pushStateCalls = [];
  const mergeCalls = [];
  const toastCalls = [];
  let hydrateCalls = 0;
  let currentPath = initialPath;
  const currentSession = { ...session };
  const location = { pathname: initialPath };

  const sandbox = {
    workspaceDraftResumeRequestEpoch: 0,
    portalHydrationEpoch: 0,
    workspaceDraftSessionEpoch: 0,
    canonicalSessionEpoch: 0,
    base: () => ({ catalog, session: { ...currentSession }, path: currentPath }),
    api: async (requestPath) => {
      apiCalls.push(requestPath);
      return apiEnvelope;
    },
    window: {
      location,
      history: {
        pushState(state, unused, url) {
          pushStateCalls.push([state, unused, url]);
          location.pathname = typeof url === "string" ? url.split(/[?#]/)[0] : "";
        },
      },
      TOANAASPortal: {
        restoreWorkspaceDraft(route, input, id) {
          restoreCalls.push({ route, input, id });
          return restoreReturn;
        },
      },
    },
    merge: (patch) => {
      mergeCalls.push(patch);
      if (patch && typeof patch.path === "string") currentPath = patch.path;
    },
    // Focused alias fixture stub only; real physical hydrate proof comes from separate 72 checks.
    hydrate: async () => {
      hydrateCalls += 1;
      sandbox.portalHydrationEpoch += 1;
      sandbox.workspaceDraftSessionEpoch += 1;
      sandbox.canonicalSessionEpoch += 1;
    },
    toast: (message) => { toastCalls.push(message); },
  };

  const context = vm.createContext(sandbox);
  const script = [
    featureMapBlock,
    helperBlock,
    resumeTextBlock,
    validIdBlock,
    "async function __runResumeAction(action, detail) {",
    resumeBlock,
    '  throw new Error("Resume action did not execute");',
    "}",
    "({ helper: workspaceDraftFeatureForRoute, runResume: __runResumeAction });",
  ].join("\n");

  const exported = vm.runInContext(script, context, { filename: "integration-sut.vm.js" });
  return {
    helper: exported.helper,
    runResume: exported.runResume,
    apiCalls,
    restoreCalls,
    pushStateCalls,
    mergeCalls,
    toastCalls,
    getHydrateCalls: () => hydrateCalls,
  };
}

function assertFrozenInputExact(actual, expected) {
  assert.ok(actual !== null && typeof actual === "object" && !Array.isArray(actual));
  assert.ok(Object.isFrozen(actual));
  assert.notStrictEqual(actual, expected);
  assert.deepStrictEqual(Object.getOwnPropertySymbols(actual), []);
  const expectedKeys = Object.keys(expected);
  assert.deepStrictEqual(Object.getOwnPropertyNames(actual), expectedKeys);
  assert.deepStrictEqual(Object.keys(actual), expectedKeys);
  const plainCopy = {};
  for (const key of expectedKeys) {
    assert.strictEqual(actual[key], expected[key]);
    Object.defineProperty(plainCopy, key, { value: actual[key], enumerable: true, writable: true, configurable: true });
  }
  assert.deepStrictEqual(plainCopy, expected);
}

function assertResumeSuccess(rt, expectedRoute, expectedInput) {
  assert.deepStrictEqual(rt.apiCalls, [`/workspace/drafts/${DRAFT_ID}`]);
  assert.strictEqual(rt.restoreCalls.length, 2);
  for (const call of rt.restoreCalls) {
    assert.strictEqual(call.route, expectedRoute);
    assertFrozenInputExact(call.input, expectedInput);
    assert.strictEqual(call.id, DRAFT_ID);
  }
  assert.strictEqual(rt.pushStateCalls.length, 1);
  assert.ok(rt.pushStateCalls[0][0] && typeof rt.pushStateCalls[0][0] === "object" && !Array.isArray(rt.pushStateCalls[0][0]));
  assert.strictEqual(Object.keys(rt.pushStateCalls[0][0]).length, 0);
  assert.strictEqual(rt.pushStateCalls[0][1], "");
  assert.strictEqual(rt.pushStateCalls[0][2], expectedRoute);
  assert.strictEqual(rt.mergeCalls.length, 2);
  for (const patch of rt.mergeCalls) {
    assert.strictEqual(patch.path, expectedRoute);
    assert.strictEqual(patch.title, "TOAN AAS");
    assert.strictEqual(Object.keys(patch).length, 2);
  }
  assert.strictEqual(rt.getHydrateCalls(), 1);
  assert.strictEqual(rt.toastCalls.length, 1);
  assert.strictEqual(typeof rt.toastCalls[0], "string");
  assert.ok(rt.toastCalls[0].length > 0);
}

function assertNoResumeSideEffects(rt, expectedRestoreCount) {
  assert.deepStrictEqual(rt.apiCalls, [`/workspace/drafts/${DRAFT_ID}`]);
  assert.strictEqual(rt.restoreCalls.length, expectedRestoreCount);
  assert.strictEqual(rt.pushStateCalls.length, 0);
  assert.strictEqual(rt.mergeCalls.length, 0);
  assert.strictEqual(rt.getHydrateCalls(), 0);
  assert.strictEqual(rt.toastCalls.length, 0);
}

function makeDraftEnvelope(spec) {
  if (spec === null) return { ok: true, status: "draft", message: "", data: { item: null } };
  const { id, featureKey, route, input } = spec;
  return {
    ok: true, status: "draft", message: "",
    data: { item: { id, feature_key: featureKey, feature_title: "Test Feature", title: "Test Draft", route, state: "active", created_at: "2026-11-30T00:00:00Z", updated_at: "2026-11-30T00:00:00Z", input } },
  };
}

async function runResumeSuccessCase(featureKey, itemRoute, input, expectedRoute) {
  const originalInput = { ...input };
  const { catalog } = makePublicCatalog();
  const rt = createRuntime({
    catalog,
    apiEnvelope: makeDraftEnvelope({ id: DRAFT_ID, featureKey, route: itemRoute, input }),
  });
  await rt.runResume("workspace-draft-resume", { workspaceDraftId: DRAFT_ID });
  assertResumeSuccess(rt, expectedRoute, originalInput);
  assert.deepStrictEqual(input, originalInput);
  assert.strictEqual(Object.isFrozen(input), false);
}

const isVmError = (err) =>
  err !== null && typeof err === "object" && err.name === "Error" && typeof err.message === "string" && err.message.length > 0;

test("1. native /voice/tts resolves voice_tts canonical entry /voice/create", () => {
  const { catalog, voiceTts } = makePublicCatalog();
  const { helper } = createRuntime({ catalog });
  const matched = helper("/voice/tts");
  assert.strictEqual(matched, voiceTts);
  assert.strictEqual(matched.key, "voice_tts");
  assert.strictEqual(matched.route, "/voice/create");
  assert.strictEqual(helper("/voice/tts/?lang=vi"), voiceTts);
  assert.strictEqual(helper("/voice/tts///?tab=main"), voiceTts);
});

test("2. canonical /voice/create resolves voice_tts entry and prefers direct row", () => {
  const { catalog, voiceTts } = makePublicCatalog();
  const { helper } = createRuntime({ catalog });
  const matched = helper("/voice/create");
  assert.strictEqual(matched, voiceTts);
  assert.strictEqual(matched.key, "voice_tts");
  assert.strictEqual(matched.route, "/voice/create");
  assert.strictEqual(helper("/voice/create/?draft=1"), voiceTts);
  assert.strictEqual(helper("/voice/create///"), voiceTts);

  const aliasedRow = { key: "voice_tts", title: "TTS Aliased Entry", route: "/voice/tts", web_workspace_draft_supported: true };
  const directRow = { key: "voice_tts", title: "TTS Direct Entry", route: "/voice/create", web_workspace_draft_supported: true };
  const prioritized = createRuntime({ catalog: [aliasedRow, directRow] }).helper("/voice/create");
  assert.strictEqual(prioritized, directRow);
  assert.strictEqual(prioritized.title, "TTS Direct Entry");
});

test("3. native Saved /voice/saved resolves voice_saved_tts entry unchanged", () => {
  const { catalog, voiceSaved } = makePublicCatalog();
  const { helper } = createRuntime({ catalog });
  const matched = helper("/voice/saved");
  assert.strictEqual(matched, voiceSaved);
  assert.strictEqual(matched.key, "voice_saved_tts");
  assert.strictEqual(matched.route, "/voice/saved");
});

test("4. declared legacy /voice/vault resolves voice_saved_tts entry /voice/saved", () => {
  const { catalog, voiceSaved } = makePublicCatalog();
  const { helper } = createRuntime({ catalog });
  const matched = helper("/voice/vault");
  assert.strictEqual(matched, voiceSaved);
  assert.strictEqual(matched.key, "voice_saved_tts");
  assert.strictEqual(matched.route, "/voice/saved");
});

test("5. Music /music/song resolves direct music_song entry unchanged", () => {
  const { catalog, musicSong } = makePublicCatalog();
  const { helper } = createRuntime({ catalog });
  const matched = helper("/music/song");
  assert.strictEqual(matched, musicSong);
  assert.strictEqual(matched.key, "music_song");
  assert.strictEqual(matched.route, "/music/song");
});

test("6. unknown route /voice/not-a-tool returns null", () => {
  const { catalog } = makePublicCatalog();
  const { helper } = createRuntime({ catalog });
  assert.strictEqual(helper("/voice/not-a-tool"), null);
});

test("7. exact row with web_workspace_draft_supported false returns null without fallback bypass", () => {
  const disabledCreate = { key: "voice_tts", title: "Disabled Create", route: "/voice/create", web_workspace_draft_supported: false };
  const enabledAlt = { key: "voice_tts", title: "Enabled Alt", route: "/voice/other", web_workspace_draft_supported: true };
  assert.strictEqual(createRuntime({ catalog: [disabledCreate, enabledAlt] }).helper("/voice/create"), null);
  assert.strictEqual(createRuntime({ catalog: [disabledCreate] }).helper("/voice/tts"), null);

  const disabledTts = { key: "voice_tts", title: "Disabled TTS", route: "/voice/tts", web_workspace_draft_supported: false };
  const enabledCreate = { key: "voice_tts", title: "Enabled Create", route: "/voice/create", web_workspace_draft_supported: true };
  assert.strictEqual(createRuntime({ catalog: [disabledTts, enabledCreate] }).helper("/voice/tts"), null);
});

test("8. exact row with malformed key BAD KEY returns null without fallback bypass", () => {
  const malformedCreate = { key: "BAD KEY", title: "Malformed Create", route: "/voice/create", web_workspace_draft_supported: true };
  const validAlt = { key: "voice_tts", title: "Valid Alt", route: "/voice/other", web_workspace_draft_supported: true };
  assert.strictEqual(createRuntime({ catalog: [malformedCreate, validAlt] }).helper("/voice/create"), null);

  const malformedTts = { key: "BAD KEY", title: "Malformed TTS", route: "/voice/tts", web_workspace_draft_supported: true };
  const validCreate = { key: "voice_tts", title: "Valid Create", route: "/voice/create", web_workspace_draft_supported: true };
  assert.strictEqual(createRuntime({ catalog: [malformedTts, validCreate] }).helper("/voice/tts"), null);
});

test("9. resume DTO voice_tts route /voice/create restores/navigates/merges to /voice/tts", async () => {
  await runResumeSuccessCase("voice_tts", "/voice/create", { script: "Xin chào\n中文", default_voice_gender: "male", speed: "0.85", volume_percent: "0" }, "/voice/tts");
});

test("10. resume DTO voice_saved_tts route /voice/saved preserves /voice/saved", async () => {
  await runResumeSuccessCase("voice_saved_tts", "/voice/saved", { script: "Giới thiệu", speed: "1.0", volume_percent: "100" }, "/voice/saved");
});

test("11. resume DTO voice_tts legacy-shaped route /voice/tts restores/navigates/merges to /voice/tts", async () => {
  await runResumeSuccessCase("voice_tts", "/voice/tts", { script: "Nháp cũ", speed: "1.0", volume_percent: "0" }, "/voice/tts");
});

test("12. resume DTO music_song route /music/song preserves /music/song", async () => {
  await runResumeSuccessCase("music_song", "/music/song", {
    brief: "Nhạc nhẹ", lyrics: "Dòng một\n第二行", tier: "standard", mode: "lyrics",
    vocal_mode: "duet", song_length_mode: "seconds", duration_seconds: "45",
  }, "/music/song");
});

test("13. resume rejects mismatched item.feature_key before restore/history/merge/hydrate/toast", async () => {
  const { catalog } = makePublicCatalog();
  const rt = createRuntime({
    catalog,
    apiEnvelope: makeDraftEnvelope({ id: DRAFT_ID, featureKey: "music_song", route: "/voice/create", input: { script: "Không khớp" } }),
  });
  await assert.rejects(() => rt.runResume("workspace-draft-resume", { workspaceDraftId: DRAFT_ID }), isVmError);
  assertNoResumeSideEffects(rt, 0);
});

test("14. resume rejects missing item with no restore/navigation/hydration", async () => {
  const { catalog } = makePublicCatalog();
  const rt = createRuntime({ catalog, apiEnvelope: makeDraftEnvelope(null) });
  await assert.rejects(() => rt.runResume("workspace-draft-resume", { workspaceDraftId: DRAFT_ID }), isVmError);
  assertNoResumeSideEffects(rt, 0);
});

test("15. resume rejects when restore boundary returns false before history/merge/hydrate/toast", async () => {
  const { catalog } = makePublicCatalog();
  const input = { script: "Không khôi phục" };
  const originalInput = { ...input };
  const rt = createRuntime({
    catalog,
    apiEnvelope: makeDraftEnvelope({ id: DRAFT_ID, featureKey: "voice_tts", route: "/voice/create", input }),
    restoreReturn: false,
  });
  await assert.rejects(() => rt.runResume("workspace-draft-resume", { workspaceDraftId: DRAFT_ID }), isVmError);
  assertNoResumeSideEffects(rt, 1);
  assertFrozenInputExact(rt.restoreCalls[0].input, originalInput);
  assert.strictEqual(rt.restoreCalls[0].id, DRAFT_ID);
  assert.deepStrictEqual(input, originalInput);
  assert.strictEqual(Object.isFrozen(input), false);
});
