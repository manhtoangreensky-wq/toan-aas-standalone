import test from "node:test";
import assert from "node:assert/strict";
import { DRAFT_A, DRAFT_B, makeDraftEnvelope, toHostPlain, withRuntime } from "./helpers/workspace-draft-stable-resume-runtime.mjs";

const VOICE_A_INPUT = { script: "Nháp A\nDòng cũ", default_voice_gender: "male", speed: "0.8", volume_percent: "0" };
const VOICE_B_INPUT = { script: "Xin chào\nDòng hai", default_voice_gender: "female", speed: "1.1", volume_percent: "20" };
const SENTINEL_B_INPUT = { brief: "Sentinel B\nGiữ nguyên", lyrics: "Câu B1\nCâu B2", tier: "standard", mode: "lyrics", vocal_mode: "solo", song_length_mode: "seconds", duration_seconds: "60" };
const VOICE_A_ENV = makeDraftEnvelope({ id: DRAFT_A, featureKey: "voice_tts", route: "/voice/create", input: VOICE_A_INPUT });
const VOICE_B_ENV = makeDraftEnvelope({ id: DRAFT_B, featureKey: "voice_tts", route: "/voice/create", input: VOICE_B_INPUT });

test("C06 ownership: final-mount error after second restore uses outer catch with cleanup", async () => {
  let injected = 0;
  await withRuntime({
    onMount: (_next, _prev, rt) => {
      if (rt.obs.restoreCalls === 2 && injected === 0) {
        injected += 1;
        throw new Error("fixture-final-mount-failure");
      }
    },
  }, async (rt) => {
    rt.setDraft(DRAFT_B, VOICE_B_ENV);
    await rt.resume(DRAFT_B);
    await rt.drainTransport();
    assert.equal(injected, 1);
    assert.equal(rt.obs.restoreCalls, 2);
    assert.deepStrictEqual(rt.errorToasts(), ["fixture-final-mount-failure"]);
    assert.equal(rt.successToasts().length, 0);
    assert.equal(rt.docListenerCount(), rt.initialDocListenerCount);
    assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/voice/tts")), VOICE_B_INPUT);
    assert.equal(rt.portal.ids.get("/voice/tts"), DRAFT_B);
    assert.equal(rt.portal.workspaceDraftIdForRoute("/voice/tts"), DRAFT_B);
    assert.deepStrictEqual(rt.epochs(), { portal: 1, canonical: 1, workspace: 1, resume: 1 });
  });
});

test("C06 ownership: competing resume during own hydrate on same route /voice/tts", async (t) => {
  await t.test("C06 ownership order1: bootstrapA settles while detailB pending", async () => {
    let unhandled = 0;
    const onUnhandled = () => { unhandled += 1; };
    process.on("unhandledRejection", onUnhandled);
    try {
      await withRuntime({}, async (rt) => {
        rt.setDraft(DRAFT_A, VOICE_A_ENV);
        const dBootA = rt.deferNextBootstrap();
        const pA = rt.resume(DRAFT_A);
        await dBootA.started;
        assert.equal(rt.obs.clearAllCalls, 1);
        assert.equal(rt.obs.restoreCalls, 1);
        assert.deepStrictEqual(rt.epochs(), { portal: 1, canonical: 1, workspace: 1, resume: 1 });

        const dDetailB = rt.deferDraft(DRAFT_B);
        const pB = rt.resume(DRAFT_B);
        await dDetailB.started;
        assert.deepStrictEqual(rt.epochs(), { portal: 1, canonical: 1, workspace: 1, resume: 2 });

        dBootA.resolve();
        await pA;
        await rt.drainTransport();
        assert.equal(dDetailB.settled, false);
        assert.equal(rt.obs.restoreCalls, 1);
        assert.equal(rt.portal.values.size, 0);
        assert.equal(rt.portal.ids.size, 0);
        assert.equal(rt.portal.values.get("/voice/tts"), undefined);
        assert.equal(rt.portal.ids.get("/voice/tts"), undefined);
        assert.equal(rt.successToasts().length, 0);
        assert.equal(rt.errorToasts().length, 0);

        dDetailB.resolve(VOICE_B_ENV);
        await pB;
        await rt.drainTransport();
        assert.equal(rt.requestCount(`/api/v1/workspace/drafts/${DRAFT_A}`), 1);
        assert.equal(rt.requestCount(`/api/v1/workspace/drafts/${DRAFT_B}`), 1);
        assert.equal(rt.requests.filter((r) => r.path.startsWith("/api/v1/workspace/drafts/")).length, 2);
        assert.deepStrictEqual(rt.pushStateCalls.map((c) => c[2]), ["/voice/tts", "/voice/tts"]);
        assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/voice/tts")), VOICE_B_INPUT);
        assert.equal(rt.portal.ids.get("/voice/tts"), DRAFT_B);
        assert.equal(rt.portal.workspaceDraftIdForRoute("/voice/tts"), DRAFT_B);
        assert.equal(rt.obs.restoreCalls, 3);
        assert.equal(rt.obs.clearAllCalls, 2);
        assert.equal(rt.successToasts().length, 1);
        assert.equal(rt.errorToasts().length, 0);
        assert.equal(unhandled, 0);
      });
    } finally {
      process.off("unhandledRejection", onUnhandled);
    }
  });

  await t.test("C06 ownership order2: detailB and hydrateB complete before bootstrapA settles", async () => {
    let unhandled = 0;
    const onUnhandled = () => { unhandled += 1; };
    process.on("unhandledRejection", onUnhandled);
    try {
      await withRuntime({}, async (rt) => {
        rt.setDraft(DRAFT_A, VOICE_A_ENV);
        const dBootA = rt.deferNextBootstrap();
        const pA = rt.resume(DRAFT_A);
        await dBootA.started;

        const dDetailB = rt.deferDraft(DRAFT_B);
        const pB = rt.resume(DRAFT_B);
        await dDetailB.started;
        assert.deepStrictEqual(rt.epochs(), { portal: 1, canonical: 1, workspace: 1, resume: 2 });

        dDetailB.resolve(VOICE_B_ENV);
        await pB;
        await rt.drainTransport();
        assert.equal(dBootA.settled, false);
        assert.deepStrictEqual(rt.pushStateCalls.map((c) => c[2]), ["/voice/tts", "/voice/tts"]);
        assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/voice/tts")), VOICE_B_INPUT);
        assert.equal(rt.portal.ids.get("/voice/tts"), DRAFT_B);
        assert.equal(rt.obs.restoreCalls, 3);
        assert.equal(rt.obs.clearAllCalls, 2);
        assert.equal(rt.successToasts().length, 1);
        assert.equal(rt.errorToasts().length, 0);

        dBootA.resolve();
        await pA;
        await rt.drainTransport();
        assert.equal(rt.requestCount(`/api/v1/workspace/drafts/${DRAFT_A}`), 1);
        assert.equal(rt.requestCount(`/api/v1/workspace/drafts/${DRAFT_B}`), 1);
        assert.equal(rt.requests.filter((r) => r.path.startsWith("/api/v1/workspace/drafts/")).length, 2);
        assert.deepStrictEqual(rt.pushStateCalls.map((c) => c[2]), ["/voice/tts", "/voice/tts"]);
        assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/voice/tts")), VOICE_B_INPUT);
        assert.equal(rt.portal.ids.get("/voice/tts"), DRAFT_B);
        assert.equal(rt.portal.workspaceDraftIdForRoute("/voice/tts"), DRAFT_B);
        assert.equal(rt.obs.restoreCalls, 3);
        assert.equal(rt.obs.clearAllCalls, 2);
        assert.equal(rt.successToasts().length, 1);
        assert.equal(rt.errorToasts().length, 0);
        assert.deepStrictEqual(rt.epochs(), { portal: 2, canonical: 2, workspace: 2, resume: 2 });
        assert.equal(unhandled, 0);
      });
    } finally {
      process.off("unhandledRejection", onUnhandled);
    }
  });
});

test("C06 ownership: stale detailA cleanup after account and route switch keeps /music/song sentinel intact", async () => {
  await withRuntime({}, async (rt) => {
    const dDetailA = rt.deferDraft(DRAFT_A);
    const pA = rt.resume(DRAFT_A);
    await dDetailA.started;

    rt.setSessionAccount({ email: "other@example.invalid", csrfToken: "csrf-fixture-2" });
    const dBootB = rt.deferNextBootstrap();
    rt.navigate("/account");
    await dBootB.started;
    dBootB.resolve();
    await rt.drainTransport();

    assert.equal(rt.win.location.pathname, "/account");
    assert.equal(rt.win.__TOAN_AAS_PORTAL__.session.email, "other@example.invalid");
    assert.equal(rt.win.__TOAN_AAS_PORTAL__.session.csrfToken, "csrf-fixture-2");
    assert.equal(rt.portal.values.size, 0);
    assert.equal(rt.portal.ids.size, 0);

    const clearAllBefore = rt.obs.clearAllCalls;
    const clearCallsBefore = rt.obs.clearCalls;
    const wrote = rt.portalApi.restoreWorkspaceDraft("/music/song", SENTINEL_B_INPUT, DRAFT_B);
    assert.equal(wrote, true);
    assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/music/song")), SENTINEL_B_INPUT);
    assert.equal(rt.portal.ids.get("/music/song"), DRAFT_B);
    assert.equal(rt.portal.workspaceDraftIdForRoute("/music/song"), DRAFT_B);

    dDetailA.resolve(VOICE_A_ENV);
    await pA;
    await rt.drainTransport();

    assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/music/song")), SENTINEL_B_INPUT);
    assert.equal(rt.portal.ids.get("/music/song"), DRAFT_B);
    assert.equal(rt.portal.workspaceDraftIdForRoute("/music/song"), DRAFT_B);
    assert.equal(rt.portal.values.get("/voice/tts"), undefined);
    assert.equal(rt.portal.ids.get("/voice/tts"), undefined);
    assert.equal(rt.obs.clearAllCalls, clearAllBefore);
    assert.equal(rt.obs.clearCalls, clearCallsBefore);
    assert.equal(rt.win.location.pathname, "/account");
    assert.equal(rt.pushStateCalls.length, 0);
    assert.equal(rt.requestCount(`/api/v1/workspace/drafts/${DRAFT_A}`), 1);
    assert.equal(rt.successToasts().length, 0);
    assert.equal(rt.errorToasts().length, 0);
  });
});
