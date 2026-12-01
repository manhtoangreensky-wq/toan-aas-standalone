import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  assertAuthMeRequest,
  assertEmptyArray,
  assertFailedListState,
  assertInvariants,
  createAuthResponse,
  createWorkspaceDraftHarness,
  flushMicrotasks,
  httpStatusError
} from "./helpers/workspace-draft-stale-session-harness.mjs";

const HANDOFF_CASES = [
  { route: "/workspace", locale: "vi", expectedUrl: "/login?next=%2Fworkspace%3Flang%3Dvi&lang=vi" },
  { route: "/workspace", locale: "en", expectedUrl: "/login?next=%2Fworkspace%3Flang%3Den&lang=en" },
  { route: "/workspace", locale: "zh", expectedUrl: "/login?next=%2Fworkspace%3Flang%3Dzh&lang=zh" },
  { route: "/dashboard", locale: "vi", expectedUrl: "/login?next=%2Fdashboard%3Flang%3Dvi&lang=vi" },
  { route: "/dashboard", locale: "en", expectedUrl: "/login?next=%2Fdashboard%3Flang%3Den&lang=en" },
  { route: "/dashboard", locale: "zh", expectedUrl: "/login?next=%2Fdashboard%3Flang%3Dzh&lang=zh" }
];

const NEGATIVE_DRAFT_FAILURES = [
  { label: "drafts HTTP 403", setup: (h) => h.queueApiReject(httpStatusError(403)) },
  { label: "drafts network rejection", setup: (h) => h.queueApiReject(new TypeError("Failed to fetch")) },
  { label: "drafts invalid 200 schema", setup: (h) => h.queueApiResolve({ status: "read_only", data: { items: [{ id: "not-a-uuid" }] } }) }
];

async function startTwoCompetingDrafts401() {
  const harness = createWorkspaceDraftHarness({ route: "/workspace", locale: "en" });
  const api1 = harness.queueApiDeferred();
  const auth1 = harness.queueFetchDeferred();
  const p1 = harness.hydrateWorkspaceDrafts();
  await flushMicrotasks();
  api1.reject(httpStatusError(401));
  await flushMicrotasks();
  assert.equal(harness.fetchCalls.length, 1, "first owned drafts401 starts its auth/me read");
  const api2 = harness.queueApiDeferred();
  const auth2 = harness.queueFetchDeferred();
  const p2 = harness.hydrateWorkspaceDrafts();
  await flushMicrotasks();
  api2.reject(httpStatusError(401));
  await flushMicrotasks();
  assert.equal(harness.fetchCalls.length, 2, "second owned drafts401 starts its own single auth/me read");
  return { harness, auth1, auth2, p1, p2 };
}

describe("hydrateWorkspaceDrafts stale-session revalidation and login handoff", () => {
  for (const { route, locale, expectedUrl } of HANDOFF_CASES) {
    it(`catches silent stale session on ${route} (${locale}): owned drafts401 revalidates auth/me401 and hands off to login`, async () => {
      const harness = createWorkspaceDraftHarness({ route, locale });
      harness.queueApiReject(httpStatusError(401));
      const authRes = harness.queueFetchStatus(401, { detail: "expired" });
      const result = await harness.hydrateWorkspaceDrafts();
      assertEmptyArray(result);
      assertFailedListState(harness, route);
      assert.deepEqual(harness.mergeHistory.map((m) => m.patch.workspaceDraftReadState), ["loading", "failed"]);
      assert.equal(harness.fetchCalls.length, 1, "owned drafts401 must trigger GET /api/v1/auth/me");
      assertAuthMeRequest(harness.fetchCalls[0], harness.initialSession);
      assert.equal(authRes.bodyReadCount, 0, "must not read or await auth/me 401 response body");
      assert.equal(harness.scheduledTimers.length, 1);
      assert.equal(harness.scheduledTimers[0].delay, 8000);
      assert.equal(harness.activeTimerCount(), 0);
      assert.ok(harness.clearedTimerIds.includes(harness.scheduledTimers[0].id));
      assert.equal(harness.locationAssignCalls.length, 1, "confirmed auth/me401 must call location.assign once");
      assert.equal(harness.locationAssignCalls[0].url, expectedUrl);
      assertInvariants(harness);
    });
  }

  it("catches false logout on drafts401 when auth/me returns 200: preserves failed list without redirect or session mutation", async () => {
    const harness = createWorkspaceDraftHarness({ route: "/workspace", locale: "en" });
    harness.queueApiReject(httpStatusError(401));
    harness.queueFetchStatus(200, { authenticated: true });
    const result = await harness.hydrateWorkspaceDrafts();
    assertEmptyArray(result);
    assertFailedListState(harness, "/workspace");
    assert.equal(harness.fetchCalls.length, 1, "owned drafts401 must revalidate via GET /api/v1/auth/me");
    assertAuthMeRequest(harness.fetchCalls[0], harness.initialSession);
    assert.equal(harness.scheduledTimers[0]?.delay, 8000);
    assert.equal(harness.activeTimerCount(), 0);
    assert.ok(harness.clearedTimerIds.includes(harness.scheduledTimers[0].id));
    assert.equal(harness.locationAssignCalls.length, 0, "auth/me 200 must not redirect");
    assertInvariants(harness);
  });

  for (const authStatus of [403, 503]) {
    it(`catches over-eager redirect on auth/me HTTP ${authStatus}: keeps failed list and clears timer`, async () => {
      const harness = createWorkspaceDraftHarness({ route: "/dashboard", locale: "vi" });
      harness.queueApiReject(httpStatusError(401));
      harness.queueFetchStatus(authStatus, { detail: "error" });
      const result = await harness.hydrateWorkspaceDrafts();
      assertEmptyArray(result);
      assertFailedListState(harness, "/dashboard");
      assert.equal(harness.fetchCalls.length, 1, "owned drafts401 must probe GET /api/v1/auth/me");
      assertAuthMeRequest(harness.fetchCalls[0], harness.initialSession);
      assert.equal(harness.scheduledTimers[0]?.delay, 8000);
      assert.equal(harness.activeTimerCount(), 0);
      assert.ok(harness.clearedTimerIds.includes(harness.scheduledTimers[0].id));
      assert.equal(harness.locationAssignCalls.length, 0, `auth/me ${authStatus} must not redirect`);
      assertInvariants(harness);
    });
  }

  it("catches unhandled rejection or leaked timer when auth/me fetch rejects with network error", async () => {
    const harness = createWorkspaceDraftHarness({ route: "/workspace", locale: "zh" });
    harness.queueApiReject(httpStatusError(401));
    harness.queueFetchReject(new TypeError("Failed to fetch"));
    const result = await harness.hydrateWorkspaceDrafts();
    assertEmptyArray(result);
    assertFailedListState(harness, "/workspace");
    assert.equal(harness.fetchCalls.length, 1, "owned drafts401 must probe GET /api/v1/auth/me");
    assertAuthMeRequest(harness.fetchCalls[0], harness.initialSession);
    assert.equal(harness.scheduledTimers[0]?.delay, 8000);
    assert.equal(harness.activeTimerCount(), 0);
    assert.ok(harness.clearedTimerIds.includes(harness.scheduledTimers[0].id));
    assert.equal(harness.locationAssignCalls.length, 0);
    assertInvariants(harness);
  });

  it("catches hanging auth/me read without 8000ms AbortController deadline and timer cleanup", async () => {
    const harness = createWorkspaceDraftHarness({ route: "/workspace", locale: "vi" });
    harness.queueApiReject(httpStatusError(401));
    harness.queueFetchDeferred();
    const run = harness.hydrateWorkspaceDrafts();
    await flushMicrotasks();
    assert.equal(harness.fetchCalls.length, 1, "owned drafts401 must start bounded auth/me read");
    assertAuthMeRequest(harness.fetchCalls[0], harness.initialSession);
    assert.equal(harness.fetchCalls[0].options.signal.aborted, false);
    assert.equal(harness.activeTimerCount(), 1);
    assert.equal(harness.scheduledTimers[0].delay, 8000);
    harness.fireNextTimer();
    assert.equal(harness.fetchCalls[0].options.signal.aborted, true, "8000ms deadline must abort auth/me AbortSignal");
    assertEmptyArray(await run);
    assert.equal(harness.activeTimerCount(), 0);
    assert.ok(harness.clearedTimerIds.includes(harness.scheduledTimers[0].id));
    assert.equal(harness.locationAssignCalls.length, 0);
    assertFailedListState(harness, "/workspace");
    assertInvariants(harness);
  });

  for (const { label, setup } of NEGATIVE_DRAFT_FAILURES) {
    it(`protects negative branch (${label}): keeps failed list with zero auth/me reads or redirects`, async () => {
      const harness = createWorkspaceDraftHarness({ route: "/workspace", locale: "vi" });
      setup(harness);
      const result = await harness.hydrateWorkspaceDrafts();
      assertEmptyArray(result);
      assertFailedListState(harness, "/workspace");
      assert.equal(harness.fetchCalls.length, 0);
      assert.equal(harness.locationAssignCalls.length, 0);
      assertInvariants(harness);
    });
  }

  it("protects pre-arrival staleness on drafts401 caused by newer request: no auth read or state overwrite", async () => {
    const harness = createWorkspaceDraftHarness({ route: "/workspace", locale: "vi" });
    const d1 = harness.queueApiDeferred();
    const p1 = harness.hydrateWorkspaceDrafts();
    await flushMicrotasks();
    harness.queueApiResolve({ status: "read_only", data: { items: [{ id: "22222222-2222-4222-8222-222222222222" }] } });
    const r2 = await harness.hydrateWorkspaceDrafts();
    d1.reject(httpStatusError(401));
    assertEmptyArray(await p1);
    assert.equal(Array.isArray(r2), true);
    assert.equal(r2.length, 1);
    assert.equal(harness.state.workspaceDraftReadState, "ready");
    assert.equal(harness.fetchCalls.length, 0);
    assert.equal(harness.locationAssignCalls.length, 0);
    assertInvariants(harness);
  });

  for (const [label, makeStale] of [["route change", (h) => h.setPortalPath("/dashboard")], ["session epoch change", (h) => h.bumpSessionEpoch()]]) {
    it(`protects pre-arrival staleness on drafts401 caused by ${label}: no auth read or redirect`, async () => {
      const harness = createWorkspaceDraftHarness({ route: "/workspace", locale: "vi" });
      const d1 = harness.queueApiDeferred();
      const p1 = harness.hydrateWorkspaceDrafts();
      await flushMicrotasks();
      makeStale(harness);
      d1.reject(httpStatusError(401));
      assertEmptyArray(await p1);
      assert.equal(harness.state.workspaceDraftReadState, "loading");
      assert.equal(harness.fetchCalls.length, 0);
      assert.equal(harness.locationAssignCalls.length, 0);
      assertInvariants(harness);
    });
  }

  const pendingAuthStalenessCases = [
    {
      label: "newer request",
      mutate: async (h) => { h.queueApiResolve({ status: "read_only", data: { items: [{ id: "22222222-2222-4222-8222-222222222222" }] } }); await h.hydrateWorkspaceDrafts(); },
      verifyState: (h) => { assert.equal(h.state.workspaceDraftReadState, "ready"); assert.equal(h.state.workspaceDrafts.length, 1); },
      expectedSession: (h) => h.initialSession
    },
    { label: "route change", mutate: (h) => h.setPortalPath("/dashboard"), verifyState: (h) => assert.deepEqual(h.state.workspaceDrafts, []), expectedSession: (h) => h.initialSession },
    { label: "session epoch change", mutate: (h) => h.bumpSessionEpoch(), verifyState: (h) => assert.deepEqual(h.state.workspaceDrafts, []), expectedSession: (h) => h.initialSession },
    { label: "csrfToken change", mutate: (h) => h.updateSession({ csrfToken: "csrf-token-beta" }), verifyState: (h) => assert.deepEqual(h.state.workspaceDrafts, []), expectedSession: (h) => ({ ...h.initialSession, csrfToken: "csrf-token-beta" }) },
    { label: "email change", mutate: (h) => h.updateSession({ email: "member-beta@example.test" }), verifyState: (h) => assert.deepEqual(h.state.workspaceDrafts, []), expectedSession: (h) => ({ ...h.initialSession, email: "member-beta@example.test" }) }
  ];

  for (const { label, mutate, verifyState, expectedSession } of pendingAuthStalenessCases) {
    it(`catches stale login handoff during pending auth/me read after ${label}`, async () => {
      const harness = createWorkspaceDraftHarness({ route: "/workspace", locale: "vi" });
      harness.queueApiReject(httpStatusError(401));
      const auth = harness.queueFetchDeferred();
      const p1 = harness.hydrateWorkspaceDrafts();
      await flushMicrotasks();
      assert.equal(harness.fetchCalls.length, 1, "owned drafts401 must enter pending auth/me read before mutation");
      await mutate(harness);
      auth.resolve(createAuthResponse(401));
      assertEmptyArray(await p1);
      assert.equal(harness.locationAssignCalls.length, 0, `${label} during auth/me must block stale login handoff`);
      assert.equal(harness.activeTimerCount(), 0);
      verifyState(harness);
      assertInvariants(harness, { expectedSession: expectedSession(harness), secrets: [harness.initialSession.csrfToken, harness.initialSession.email, harness.state.session.csrfToken, harness.state.session.email] });
    });
  }

  it("catches out-of-order handoff across two nearby drafts401 calls when older auth/me401 finishes first", async () => {
    const { harness, auth1, auth2, p1, p2 } = await startTwoCompetingDrafts401();
    auth1.resolve(createAuthResponse(401));
    assertEmptyArray(await p1);
    assert.equal(harness.locationAssignCalls.length, 0, "older auth1 401 must not hand off while newer p2 owns route");
    auth2.resolve(createAuthResponse(401));
    assertEmptyArray(await p2);
    assert.equal(harness.apiCalls.length, 2);
    assert.equal(harness.fetchCalls.length, 2);
    assert.equal(harness.activeTimerCount(), 0);
    assert.equal(harness.locationAssignCalls.length, 1);
    assert.equal(harness.locationAssignCalls[0].url, "/login?next=%2Fworkspace%3Flang%3Den&lang=en");
    assertFailedListState(harness, "/workspace");
    assertInvariants(harness);
  });

  it("catches delayed stale auth1 401 winning after newer auth2 200 already resolved", async () => {
    const { harness, auth1, auth2, p1, p2 } = await startTwoCompetingDrafts401();
    auth2.resolve(createAuthResponse(200, { authenticated: true }));
    assertEmptyArray(await p2);
    assert.equal(harness.locationAssignCalls.length, 0);
    auth1.resolve(createAuthResponse(401));
    assertEmptyArray(await p1);
    assert.equal(harness.apiCalls.length, 2);
    assert.equal(harness.fetchCalls.length, 2);
    assert.equal(harness.activeTimerCount(), 0);
    assert.equal(harness.locationAssignCalls.length, 0, "old auth1 401 must not hand off after auth2 200");
    assertFailedListState(harness, "/workspace");
    assertInvariants(harness);
  });

  it("protects ready 200 drafts list: renders items without auth/me read or redirect", async () => {
    const draftId = "11111111-1111-4111-8111-111111111111";
    const harness = createWorkspaceDraftHarness({ route: "/workspace", locale: "vi", initialDrafts: [] });
    harness.queueApiResolve({ status: "read_only", data: { items: [{ id: draftId, title: "Draft 1" }], summary: { active: 1, archived: 0 }, has_more: false } });
    const items = await harness.hydrateWorkspaceDrafts();
    assert.equal(Array.isArray(items), true);
    assert.equal(items.length, 1);
    assert.equal(items[0].id, draftId);
    assert.equal(harness.state.workspaceDrafts.length, 1);
    assert.equal(harness.state.workspaceDraftReadState, "ready");
    assert.equal(harness.state.pageStates["/workspace"], "read_only");
    assert.equal(harness.fetchCalls.length, 0);
    assert.equal(harness.locationAssignCalls.length, 0);
    assertInvariants(harness);
  });
});
