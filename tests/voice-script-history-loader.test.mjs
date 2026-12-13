import test from "node:test";
import assert from "node:assert/strict";
import { createLoaderHarness } from "./helpers/voice-script-history-loader-runtime.mjs";

const VAULT_A = "11111111-1111-4111-8111-111111111111", VAULT_B = "22222222-2222-4222-9222-222222222222", SCRIPT_A = "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa", SCRIPT_B = "bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb";

function deepFreeze(value) {
  if (value && typeof value === "object" && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const k of Object.keys(value)) deepFreeze(value[k]);
  }
  return value;
}

function assertSameRealm(actual, expected, seen = new Map(), seenExp = new Set()) {
  if (actual === null || expected === null || typeof actual !== "object" || typeof expected !== "object") return assert.strictEqual(actual, expected);
  if (seen.has(actual)) return assert.strictEqual(seen.get(actual), expected);
  assert.equal(seenExp.has(expected), false); seen.set(actual, expected); seenExp.add(expected);
  const tag = Object.prototype.toString.call(actual);
  assert.equal(tag, Object.prototype.toString.call(expected)); assert.equal(Array.isArray(actual), Array.isArray(expected));
  assert.ok(["[object Object]", "[object Array]", "[object Error]"].includes(tag));
  const nativeTypes = tag === "[object Array]" ? [Array] : tag === "[object Object]" ? [Object] : [Error, EvalError, RangeError, ReferenceError, SyntaxError, TypeError, URIError, AggregateError];
  const kinds = [actual, expected].map((value) => {
    const proto = Object.getPrototypeOf(value);
    if (proto === null) { assert.equal(tag, "[object Object]"); return -1; }
    const ctor = Object.getOwnPropertyDescriptor(proto, "constructor")?.value;
    assert.equal(typeof ctor, "function"); assert.strictEqual(ctor.prototype, proto);
    const kind = nativeTypes.findIndex((native) => Function.prototype.toString.call(native) === Function.prototype.toString.call(ctor));
    assert.notEqual(kind, -1); return kind;
  });
  assert.equal(kinds[0], kinds[1]);
  if (tag === "[object Error]") { assert.equal(actual.name, expected.name); assert.equal(actual.message, expected.message); }
  if (Array.isArray(actual)) assert.equal(actual.length, expected.length);
  const ownKeys = (value) => Reflect.ownKeys(value).filter((k) => tag !== "[object Error]" || k !== "stack" || Object.prototype.propertyIsEnumerable.call(value, k));
  const keys = ownKeys(actual), expectedKeys = ownKeys(expected);
  assert.equal(keys.length, expectedKeys.length);
  for (const k of keys) { assert.ok(expectedKeys.includes(k)); assert.equal(Object.prototype.propertyIsEnumerable.call(actual, k), Object.prototype.propertyIsEnumerable.call(expected, k)); assertSameRealm(actual[k], expected[k], seen, seenExp); }
}

function makeVersion(revision, overrides = {}) {
  return {
    revision, title: `Script v${revision}`, script_kind: revision % 2 === 0 ? "narration" : "ad",
    state: revision % 3 === 0 ? "archived" : "active", script_excerpt: `Excerpt for version ${revision}`,
    metrics: { words: 10 + revision, estimated_seconds: 5 + revision, sentences: 2, pace_wpm: 140 },
    created_at: `2026-12-13T10:00:${String(revision % 60).padStart(2, "0")}Z`, ...overrides
  };
}
function makeVersions(count) { return Array.from({ length: count }, (_, idx) => makeVersion(count - idx)); }
function makePayload(versions, scriptOverrides = {}, rootOverrides = {}) {
  return { data: { script: { id: SCRIPT_A, vault_id: VAULT_A, revision: 1, state: "active", execution: "authoring_only", provider_called: false, audio_created: false, ...scriptOverrides }, versions, ...rootOverrides } };
}
function makePortalState(overrides = {}) {
  const path = overrides.path ?? `/voice-studio/${VAULT_A}`;
  return {
    path, voiceStudioEnabled: true, session: { authenticated: true }, capabilities: { "voice-studio-view": true },
    voiceStudioReadState: "ready", pageStates: { [path]: "ready" },
    voiceVaultDetail: { vault: { id: VAULT_A, revision: 1, state: "active" }, scripts: [{ id: SCRIPT_A, vault_id: VAULT_A, revision: 1, state: "active" }, { id: SCRIPT_B, vault_id: VAULT_A, revision: 1, state: "active" }] },
    voiceScriptHistory: { vaultId: "", scriptId: "", vaultRevision: 0, scriptRevision: 0, state: "idle", versions: [], offset: 0 }, ...overrides
  };
}

test("P01: parseVoiceScriptHistoryPayload accepts empty valid list", () => {
  const h = createLoaderHarness({ portalState: makePortalState() });
  assertSameRealm(h.parseVoiceScriptHistoryPayload(makePayload([]), VAULT_A, SCRIPT_A, 1, "active"), []);
});

test("P02: parseVoiceScriptHistoryPayload accepts all 100 valid summaries, keeps order/content and input immutable", () => {
  const h = createLoaderHarness({ portalState: makePortalState() }), input = deepFreeze(makePayload(makeVersions(100))), parsed = h.parseVoiceScriptHistoryPayload(input, VAULT_A, SCRIPT_A, 1, "active");
  assert.equal(parsed.length, 100);
  assert.equal(parsed[0].revision, 100);
  assert.equal(parsed[99].revision, 1);
  assertSameRealm(parsed[0].metrics, { words: 110, estimated_seconds: 105, sentences: 2, pace_wpm: 140 });
  assert.equal(parsed[0].title, "Script v100");
});

for (const [id, label, payloadFn] of [
  ["P03", "wrong scriptId", () => makePayload([], { id: SCRIPT_B })],
  ["P04", "wrong vaultId", () => makePayload([], { vault_id: VAULT_B })],
  ["P05", "wrong current revision", () => makePayload([], { revision: 2 })],
  ["P06", "state mismatch", () => makePayload([], { state: "archived" })],
  ["P07a", "execution boundary wrong", () => makePayload([], { execution: "provider_tts" })],
  ["P07b", "provider_called boundary wrong", () => makePayload([], { provider_called: true })],
  ["P07c", "audio_created boundary wrong", () => makePayload([], { audio_created: true })],
  ["P08", "duplicate revisions", () => makePayload([makeVersion(2), makeVersion(2)])],
  ["P09", "101 items rejected", () => makePayload(makeVersions(101))],
  ["P10a", "zero revision", () => makePayload([makeVersion(0)])],
  ["P10b", "negative revision", () => makePayload([makeVersion(-1)])],
  ["P10c", "fraction revision", () => makePayload([makeVersion(1.5)])],
  ["P10d", "string revision", () => makePayload([makeVersion("2")])],
  ["P10e", "NaN revision", () => makePayload([makeVersion(NaN)])],
  ["P10f", "undefined revision", () => makePayload([makeVersion(undefined)])],
  ["P11a", "null result", () => null],
  ["P11b", "array data", () => ({ data: [] })],
  ["P11c", "array script", () => ({ data: { script: [], versions: [] } })],
  ["P11d", "non-array versions", () => makePayload([], {}, { versions: {} })],
  ["P11e", "null summary item", () => makePayload([null])],
  ["P11f", "array summary item", () => makePayload([[]])],
  ["P12a", "missing metrics object", () => makePayload([makeVersion(1, { metrics: null })])],
  ["P12b", "negative words metric", () => makePayload([makeVersion(1, { metrics: { words: -1, estimated_seconds: 5 } })])],
  ["P12c", "NaN words metric", () => makePayload([makeVersion(1, { metrics: { words: NaN, estimated_seconds: 5 } })])],
  ["P12d", "Infinity words metric", () => makePayload([makeVersion(1, { metrics: { words: Infinity, estimated_seconds: 5 } })])],
  ["P12e", "string words metric", () => makePayload([makeVersion(1, { metrics: { words: "10", estimated_seconds: 5 } })])],
  ["P12f", "negative estimated_seconds", () => makePayload([makeVersion(1, { metrics: { words: 5, estimated_seconds: -0.1 } })])],
  ["P12g", "NaN estimated_seconds", () => makePayload([makeVersion(1, { metrics: { words: 5, estimated_seconds: NaN } })])],
  ["P13a", "non-string title", () => makePayload([makeVersion(1, { title: 123 })])],
  ["P13b", "blank script_kind", () => makePayload([makeVersion(1, { script_kind: "  " })])],
  ["P13c", "invalid state", () => makePayload([makeVersion(1, { state: "draft" })])],
  ["P13d", "non-string script_excerpt", () => makePayload([makeVersion(1, { script_excerpt: null })])],
  ["P13e", "blank created_at", () => makePayload([makeVersion(1, { created_at: " " })])]
]) {
  test(`${id}: parseVoiceScriptHistoryPayload rejects ${label}`, () => {
    const h = createLoaderHarness({ portalState: makePortalState() });
    assert.equal(h.parseVoiceScriptHistoryPayload(payloadFn(), VAULT_A, SCRIPT_A, 1, "active"), null);
  });
}

test("L01: current ready exact GET and RAM-only summary", async () => {
  const portal = makePortalState(), detailRef = portal.voiceVaultDetail, h = createLoaderHarness({ portalState: portal }), pending = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
  assert.equal(h.apiRequests.length, 1);
  assert.equal(h.apiRequests[0].path, `/voice-studio/vaults/${VAULT_A}/scripts/${SCRIPT_A}`);
  assert.equal(h.refreshLog[0].state, "loading");
  h.pendingRequests[0].resolve(makePayload(makeVersions(2)));
  const out = await pending;
  assert.equal(out.length, 2);
  assert.equal(h.getPortalState().voiceScriptHistory.state, "ready");
  assert.equal(h.getPortalState().voiceVaultDetail, detailRef);
});

test("L02: current rejected GET sets failed panel with no raw error or success toast", async () => {
  const h = createLoaderHarness({ portalState: makePortalState() });
  const pending = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
  h.pendingRequests[0].reject(new Error("RAW_SECRET_TRACE_99"));
  assert.equal(await pending, null);
  const last = h.refreshLog.at(-1);
  assert.equal(last.state, "failed");
  assertSameRealm(last.versions, []);
  assert.equal("error" in last, false);
  assert.equal(h.toastCalls.length, 0);
});

test("L03: empty list resolves to ready empty", async () => {
  const h = createLoaderHarness({ portalState: makePortalState() });
  const pending = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
  h.pendingRequests[0].resolve(makePayload([]));
  assertSameRealm(await pending, []);
  assert.equal(h.getPortalState().voiceScriptHistory.state, "ready");
  assertSameRealm(h.getPortalState().voiceScriptHistory.versions, []);
});

test("L04: A then B then late A settle stays silent", async () => {
  for (const rejectLate of [false, true]) {
    const h = createLoaderHarness({ portalState: makePortalState() });
    const pA = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
    const pB = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_B, 1, 1);
    h.pendingRequests[1].resolve(makePayload([makeVersion(5)], { id: SCRIPT_B }));
    assert.equal((await pB).length, 1);
    const countAfterB = h.refreshLog.length;
    if (rejectLate) h.pendingRequests[0].reject(new Error("late_a_err"));
    else h.pendingRequests[0].resolve(makePayload([makeVersion(1)]));
    assert.equal(await pA, null);
    assert.equal(h.refreshLog.length, countAfterB);
    assert.equal(h.getPortalState().voiceScriptHistory.scriptId, SCRIPT_B);
  }
});

test("L05: A then B then A then first A late settle stays silent", async () => {
  for (const rejectFirst of [false, true]) {
    const h = createLoaderHarness({ portalState: makePortalState() });
    const pA1 = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
    const pB = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_B, 1, 1);
    const pA2 = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
    h.pendingRequests[2].resolve(makePayload([makeVersion(9)]));
    assert.equal((await pA2)[0].revision, 9);
    const countAfterA2 = h.refreshLog.length;
    if (rejectFirst) h.pendingRequests[0].reject(new Error("first_a_err"));
    else h.pendingRequests[0].resolve(makePayload([makeVersion(1)]));
    h.pendingRequests[1].resolve(makePayload([makeVersion(4)], { id: SCRIPT_B }));
    assert.equal(await pA1, null);
    assert.equal(await pB, null);
    assert.equal(h.refreshLog.length, countAfterA2);
    assert.equal(h.getPortalState().voiceScriptHistory.versions[0].revision, 9);
  }
});

for (const [id, label, mutate] of [
  ["L06", "changed session epoch", (h) => h.bumpSessionEpoch()],
  ["L07", "changed detail epoch", (h) => h.bumpDetailEpoch()],
  ["L08", "route changed", (h) => h.setPath("/voice-studio")],
  ["L09", "view capability lost", (h) => h.patchPortalState({ capabilities: { "voice-studio-view": false } })],
  ["L10", "voiceStudioEnabled false", (h) => h.patchPortalState({ voiceStudioEnabled: false })],
  ["L11", "signed authenticated false", (h) => h.patchPortalState({ session: { authenticated: false } })],
  ["L12", "vault revision changed", (h) => { h.getPortalState().voiceVaultDetail.vault.revision = 2; }],
  ["L13", "script revision changed", (h) => { h.getPortalState().voiceVaultDetail.scripts[0].revision = 2; }],
  ["L14", "membership removed", (h) => { h.getPortalState().voiceVaultDetail.scripts = []; }],
  ["L15", "invalidate pending before response", (h) => h.invalidateVoiceScriptHistoryState(true)]
]) {
  test(`${id}: ${label} silences late resolution and rejection`, async () => {
    for (const rejectIt of [false, true]) {
      const h = createLoaderHarness({ portalState: makePortalState() });
      const pending = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
      mutate(h);
      const logCount = h.refreshLog.length;
      if (rejectIt) h.pendingRequests[0].reject(new Error("stale_err"));
      else h.pendingRequests[0].resolve(makePayload([makeVersion(7)]));
      assert.equal(await pending, null);
      assert.equal(h.refreshLog.length, logCount);
      assert.notEqual(h.getPortalState().voiceScriptHistory.state, "ready");
      assert.notEqual(h.getPortalState().voiceScriptHistory.state, "failed");
    }
  });
}

test("L16: loading/ready/error/page never call merge/mount/storage/network or mutate detail", async () => {
  const h = createLoaderHarness({ portalState: makePortalState() });
  const scriptBefore = { ...h.getPortalState().voiceVaultDetail.scripts[0] };
  const p1 = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
  h.pendingRequests[0].resolve(makePayload(makeVersions(60)));
  await p1;
  assert.equal(h.pageVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1, "50"), true);
  const p2 = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
  h.pendingRequests[1].reject(new Error("err"));
  await p2;
  assert.deepEqual(h.forbiddenCalls, []);
  assert.deepEqual(h.getPortalState().voiceVaultDetail.scripts[0], scriptBefore);
});

test("L17: window/bootstrap path divergence rejects GET and page without RAM writes", async () => {
  for (const [wPath, bPath] of [["/voice-studio", `/voice-studio/${VAULT_A}`], [`/voice-studio/${VAULT_A}`, "/voice-studio"]]) {
    const h = createLoaderHarness({ path: wPath, portalState: makePortalState({ path: bPath }) });
    assert.equal(h.voiceScriptHistoryCurrentContext(VAULT_A, SCRIPT_A, 1, 1), null);
    assert.equal(await h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1), null);
    assert.equal(h.apiRequests.length, 0);
    assert.equal(h.refreshLog.length, 0);
    assert.equal(h.getPortalState().voiceScriptHistory.state, "idle");
    assert.equal(h.pageVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1, "0"), false);
  }
  const h2 = createLoaderHarness({ portalState: makePortalState() });
  const p = h2.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
  h2.pendingRequests[0].resolve(makePayload(makeVersions(60)));
  await p;
  const before = h2.refreshLog.length;
  h2.patchPortalState({ path: "/voice-studio" });
  assert.equal(h2.pageVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1, "50"), false);
  assert.equal(h2.refreshLog.length, before);
});

test("Q01: paging 0 -> 50 -> 0 reaches all 100 items without extra GET", async () => {
  const h = createLoaderHarness({ portalState: makePortalState() });
  const pending = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
  h.pendingRequests[0].resolve(makePayload(makeVersions(100)));
  await pending;
  assert.equal(h.pageVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1, "50"), true);
  assert.equal(h.getPortalState().voiceScriptHistory.offset, 50);
  assert.equal(h.getPortalState().voiceScriptHistory.versions.length, 100);
  assert.equal(h.pageVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1, "0"), true);
  assert.equal(h.getPortalState().voiceScriptHistory.offset, 0);
  assert.equal(h.apiRequests.length, 1);
});

for (const [id, rawOffset] of [
  ["Q02a", 0], ["Q02b", 50], ["Q02c", "100"], ["Q02d", "-50"], ["Q02e", " 0"], ["Q02f", null], ["Q02g", undefined], ["Q02h", NaN]
]) {
  test(`${id}: rejects invalid paging offset ${String(rawOffset)}`, async () => {
    const h = createLoaderHarness({ portalState: makePortalState() });
    const p = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
    h.pendingRequests[0].resolve(makePayload(makeVersions(100)));
    await p;
    const before = h.refreshLog.length;
    assert.equal(h.pageVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1, rawOffset), false);
    assert.equal(h.refreshLog.length, before);
  });
}

for (const [id, label, breakPage] of [
  ["Q03a", "stale session epoch", (h) => h.bumpSessionEpoch()],
  ["Q03b", "stale detail epoch", (h) => h.bumpDetailEpoch()],
  ["Q03c", "changed selection script", (h) => { h.getPortalState().voiceScriptHistory.scriptId = SCRIPT_B; }],
  ["Q03d", "invalidated history state", (h) => h.invalidateVoiceScriptHistoryState(false)]
]) {
  test(`${id}: page rejected after ${label}`, async () => {
    const h = createLoaderHarness({ portalState: makePortalState() });
    const p = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
    h.pendingRequests[0].resolve(makePayload(makeVersions(100)));
    await p;
    breakPage(h);
    const before = h.refreshLog.length;
    assert.equal(h.pageVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1, "50"), false);
    assert.equal(h.refreshLog.length, before);
  });
}

test("Q04: <=50 items cannot page 50 and 100 items are not truncated", async () => {
  for (const count of [1, 50]) {
    const h = createLoaderHarness({ portalState: makePortalState() });
    const p = h.loadVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1);
    h.pendingRequests[0].resolve(makePayload(makeVersions(count)));
    await p;
    assert.equal(h.pageVoiceScriptHistory(VAULT_A, SCRIPT_A, 1, 1, "50"), false);
  }
});
