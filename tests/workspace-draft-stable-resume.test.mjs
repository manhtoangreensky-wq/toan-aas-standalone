import test from "node:test";
import assert from "node:assert/strict";
import { DRAFT_A, DRAFT_B, makeDefaultCatalog, makeDraftEnvelope, makeFixtureForm, makeJsonResponse, toHostPlain, withRuntime } from "./helpers/workspace-draft-stable-resume-runtime.mjs";

const VOICE_B_INPUT = { script: "Xin chào\nDòng hai", default_voice_gender: "female", speed: "1.1", volume_percent: "20" };
const SAVED_INPUT = { script: "  Giữ khoảng trắng\nVà xuống dòng  ", speed: "0.9", volume_percent: "0" };
const MUSIC_INPUT = { brief: "Nhạc nền\nDòng hai", lyrics: "Câu 1\nCâu 2", tier: "pro", mode: "lyrics", vocal_mode: "duet", song_length_mode: "seconds", duration_seconds: "90" };
const VOICE_B_ENV = makeDraftEnvelope({ id: DRAFT_B, featureKey: "voice_tts", route: "/voice/create", input: VOICE_B_INPUT });
const SAVED_A_ENV = makeDraftEnvelope({ id: DRAFT_A, featureKey: "voice_saved_tts", route: "/voice/saved", input: SAVED_INPUT });
const MUSIC_B_ENV = makeDraftEnvelope({ id: DRAFT_B, featureKey: "music_song", route: "/music/song", input: MUSIC_INPUT });

function assertCleanSilent(rt) {
  assert.equal(rt.portal.values.size, 0);
  assert.equal(rt.portal.ids.size, 0);
  assert.equal(rt.successToasts().length, 0);
  assert.equal(rt.errorToasts().length, 0);
}

test("R01/R02: stable Resume B clears Maps during hydrate, restores snapshot/ID once, reads detail once", async () => {
  await withRuntime({}, async (rt) => {
    rt.setDraft(DRAFT_B, VOICE_B_ENV);
    const dBoot = rt.deferNextBootstrap(), resumeP = rt.resume(DRAFT_B);
    await dBoot.started;
    assert.equal(rt.obs.clearAllCalls, 1); assert.equal(rt.obs.restoreCalls, 1);
    assert.equal(rt.portal.values.size, 0); assert.equal(rt.portal.ids.size, 0);
    assert.equal(rt.win.location.pathname, "/voice/tts");
    dBoot.resolve(); await resumeP; await rt.drainTransport();
    assert.equal(rt.requestCount(`/api/v1/workspace/drafts/${DRAFT_B}`), 1);
    assert.equal(rt.requests.filter((r) => r.path.startsWith("/api/v1/workspace/drafts/")).length, 1);
    assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/voice/tts")), VOICE_B_INPUT);
    assert.equal(rt.portal.ids.get("/voice/tts"), DRAFT_B);
    assert.equal(rt.portal.workspaceDraftIdForRoute("/voice/tts"), DRAFT_B);
    assert.equal(rt.obs.restoreCalls, 2);
    assert.equal(rt.successToasts().length, 1); assert.equal(rt.errorToasts().length, 0);
    assert.equal(rt.requestCount("/api/v1/admin/navigation"), 1);
  });
});

test("R03/R04: competing A->B in both response orders only restores, pushes, and toasts B", async (t) => {
  for (const order of ["B-first", "A-first"]) {
    await t.test(order, async () => withRuntime({}, async (rt) => {
      const dA = rt.deferDraft(DRAFT_A), dB = rt.deferDraft(DRAFT_B);
      const pA = rt.resume(DRAFT_A); await dA.started;
      const pB = rt.resume(DRAFT_B); await dB.started;
      if (order === "B-first") { dB.resolve(MUSIC_B_ENV); await pB; await rt.drainTransport(); dA.resolve(SAVED_A_ENV); await pA; }
      else { dA.resolve(SAVED_A_ENV); await pA; dB.resolve(MUSIC_B_ENV); await pB; await rt.drainTransport(); }
      assert.deepStrictEqual(rt.pushStateCalls.map((c) => c[2]), ["/music/song"]);
      assert.equal(rt.portal.values.get("/voice/saved"), undefined); assert.equal(rt.portal.ids.get("/voice/saved"), undefined);
      assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/music/song")), MUSIC_INPUT);
      assert.equal(rt.portal.ids.get("/music/song"), DRAFT_B);
      assert.equal(rt.successToasts().length, 1); assert.equal(rt.errorToasts().length, 0);
    }));
  }
});

test("R05/R06/R07: route-away, away-back, and same-path hydrate invalidate stale Resume in both pending phases", async (t) => {
  for (const phase of ["detail-pending", "bootstrap-pending"]) {
    for (const mode of ["route-away", "away-back", "same-path-hydrate"]) {
      await t.test(`${phase}:${mode}`, async () => withRuntime({}, async (rt) => {
        const dPending = phase === "detail-pending" ? rt.deferDraft(DRAFT_B) : (rt.setDraft(DRAFT_B, VOICE_B_ENV), rt.deferNextBootstrap());
        const pResume = rt.resume(DRAFT_B);
        await dPending.started;
        if (mode === "route-away") { rt.navigate("/account"); await rt.drainTransport(); }
        else if (mode === "away-back") {
          rt.navigate("/account"); await rt.drainTransport();
          rt.navigate(phase === "detail-pending" ? "/workspace" : "/voice/tts"); await rt.drainTransport();
        } else { await rt.hydrate(); await rt.drainTransport(); }
        dPending.resolve(phase === "detail-pending" ? VOICE_B_ENV : undefined);
        await pResume; await rt.drainTransport();
        assert.equal(rt.pushStateCalls.length, phase === "detail-pending" ? 0 : 1);
        assert.equal(rt.obs.restoreCalls, phase === "detail-pending" ? 0 : 1);
        assertCleanSilent(rt);
      }));
    }
  }
});

test("R08/R09: identity swap and pending native auth-logout silence stale Resume at both boundaries", async (t) => {
  for (const patch of [{ email: "other@example.invalid" }, { csrfToken: "csrf-fixture-2" }, { authenticated: false }]) {
    await t.test(`detail-pending:${Object.keys(patch)[0]}`, async () => withRuntime({}, async (rt) => {
      const dDetail = rt.deferDraft(DRAFT_B), p = rt.resume(DRAFT_B);
      await dDetail.started; rt.setSessionAccount(patch); dDetail.resolve(VOICE_B_ENV);
      await p; await rt.drainTransport();
      assert.equal(rt.pushStateCalls.length, 0); assert.equal(rt.obs.restoreCalls, 0); assertCleanSilent(rt);
    }));
  }
  for (const patch of [{ email: "other@example.invalid" }, { csrfToken: "csrf-fixture-2" }]) {
    await t.test(`bootstrap-pending:${Object.keys(patch)[0]}`, async () => withRuntime({}, async (rt) => {
      rt.setDraft(DRAFT_B, VOICE_B_ENV);
      const dBoot = rt.deferNextBootstrap(), p = rt.resume(DRAFT_B);
      await dBoot.started; dBoot.resolve(patch); await p; await rt.drainTransport();
      assert.equal(rt.obs.restoreCalls, 1); assertCleanSilent(rt);
    }));
  }
  for (const phase of ["detail-pending", "bootstrap-pending"]) {
    await t.test(`native-logout:${phase}`, async () => withRuntime({}, async (rt) => {
      const dLogout = rt.deferLogout();
      const dPending = phase === "detail-pending" ? rt.deferDraft(DRAFT_B) : (rt.setDraft(DRAFT_B, VOICE_B_ENV), rt.deferNextBootstrap());
      const pResume = rt.resume(DRAFT_B);
      await dPending.started; rt.handleAction("auth-logout"); await dLogout.started;
      dPending.resolve(phase === "detail-pending" ? VOICE_B_ENV : undefined);
      await pResume; await rt.drainTransport();
      assert.equal(rt.requestCount("/api/v1/auth/logout", "POST"), 1); assert.equal(dLogout.settled, false);
      assert.equal(rt.obs.restoreCalls, phase === "detail-pending" ? 0 : 1); assertCleanSilent(rt);
    }));
  }
});

test("R10: bootstrap auth401, catalog drift, newer bootstrap, mount throws, and microtask invalidations", async (t) => {
  const patches = [
    ["auth401", { meStatus: 401 }], ["catalog-missing", { catalog: [] }],
    ["catalog-disabled", { catalog: [{ key: "voice_tts", title: "Voice TTS", route: "/voice/create", web_workspace_draft_supported: false }] }],
    ["feature-changed", { catalog: [{ key: "voice_other", title: "Other", route: "/voice/create", web_workspace_draft_supported: true }] }],
  ];
  for (const [label, patch] of patches) {
    await t.test(label, async () => withRuntime({}, async (rt) => {
      rt.setDraft(DRAFT_B, VOICE_B_ENV);
      const dBoot = rt.deferNextBootstrap(), p = rt.resume(DRAFT_B);
      await dBoot.started; dBoot.resolve(patch); await p; await rt.drainTransport();
      assert.equal(rt.obs.restoreCalls, 1); assertCleanSilent(rt);
    }));
  }
  await t.test("newer-bootstrap-void-return", async () => withRuntime({}, async (rt) => {
    rt.setDraft(DRAFT_B, VOICE_B_ENV);
    const dBoot = rt.deferNextBootstrap(), p = rt.resume(DRAFT_B);
    await dBoot.started; await rt.hydrate(); await rt.drainTransport();
    dBoot.resolve(); await p; await rt.drainTransport();
    assert.equal(rt.obs.restoreCalls, 1); assertCleanSilent(rt);
  }));
  await t.test("post-bootstrap-mount-throw", async () => {
    let injected = 0;
    await withRuntime({ onMount: (_n, _o, rt) => { if (rt.obs.clearAllCalls === 1 && rt.requestCount("/api/v1/auth/me") === 1 && injected === 0) { injected += 1; throw new Error("fixture-post-bootstrap-mount-failure"); } } }, async (rt) => {
      rt.setDraft(DRAFT_B, VOICE_B_ENV); await rt.resume(DRAFT_B); await rt.drainTransport();
      assert.equal(injected, 1); assert.deepStrictEqual(rt.errorToasts(), ["fixture-post-bootstrap-mount-failure"]); assert.equal(rt.successToasts().length, 0);
    });
  });
  for (const inv of ["", "logout", "hydrate"]) {
    await t.test(`early-voice-merge-throw:${inv || "current"}`, async () => {
      let injected = 0;
      await withRuntime({
        onMount: (next, _o, rt) => {
          if (next.voiceInventoryReadState !== "guarded" || injected !== 0) return;
          injected += 1;
          if (inv === "logout") { rt.deferLogout(); queueMicrotask(() => { void rt.handleAction("auth-logout"); }); }
          else if (inv === "hydrate") { queueMicrotask(() => { void rt.hydrate(); }); }
          throw new Error("fixture-current-hydrate-mount-failure");
        },
      }, async (rt) => {
        rt.setDraft(DRAFT_B, VOICE_B_ENV); await rt.resume(DRAFT_B); await rt.drainTransport();
        assert.equal(injected, 1); assert.equal(rt.successToasts().length, 0);
        assert.deepStrictEqual(rt.errorToasts(), inv ? [] : ["fixture-current-hydrate-mount-failure"]);
        assert.equal(rt.portal.ids.get("/voice/tts"), inv ? undefined : DRAFT_B);
        if (!inv) assert.deepStrictEqual(rt.epochs(), { portal: 1, canonical: 1, workspace: 0, resume: 1 });
      });
    });
  }
});

test("R11: missing or false restoreWorkspaceDraft on first and final calls emits single current error", async (t) => {
  for (const mode of ["missing", "falseFirst", "falseFinal", "missingFinal"]) {
    await t.test(mode, async () => withRuntime({ restoreMode: mode === "missingFinal" ? "physical" : mode }, async (rt) => {
      rt.setDraft(DRAFT_B, VOICE_B_ENV);
      const dBoot = mode === "missingFinal" ? rt.deferNextBootstrap() : null, p = rt.resume(DRAFT_B);
      if (dBoot) { await dBoot.started; delete rt.portalApi.restoreWorkspaceDraft; dBoot.resolve(); }
      await p; await rt.drainTransport();
      const isFirst = mode === "missing" || mode === "falseFirst";
      assert.equal(rt.pushStateCalls.length, isFirst ? 0 : 1);
      assert.equal(rt.requestCount("/api/v1/catalog"), isFirst ? 0 : 1);
      assert.equal(rt.errorToasts().length, 1); assert.equal(rt.successToasts().length, 0);
    }));
  }
});

test("R12: strict alias and validator reject invalid DTO/inputs and sanitize mixed fields", async (t) => {
  const bad = (n, r, f, i, id = DRAFT_B) => [n, makeDraftEnvelope({ id, featureKey: f, route: r, input: i })];
  const badRoutes = ["/", "/voice/tts/", "/voice/../tts", "/voice/tts?a=1", "//evil.invalid/voice/tts"].map((r) => bad(`route:${r}`, r, "voice_tts", VOICE_B_INPUT));
  const cases = [
    ["missing-item", makeDraftEnvelope(null)], ["array-item", makeDraftEnvelope([])],
    bad("mismatched-id", "/voice/create", "voice_tts", VOICE_B_INPUT, DRAFT_A),
    bad("mismatched-feature", "/voice/create", "music_song", VOICE_B_INPUT),
    bad("empty-feature", "/voice/create", "", VOICE_B_INPUT),
    bad("unsupported-route", "/voice/not-a-tool", "voice_tts", VOICE_B_INPUT), ...badRoutes,
    bad("non-object-input", "/voice/create", "voice_tts", ["x"]),
    bad("forbidden-only", "/voice/create", "voice_tts", { upload_id: "u", upload_ids: "u2", voice_profile_id: "vp", web_quote_receipt: "q", quote_receipt: "q2", idempotency_key: "k", consent: "1", file: "f" }),
    bad("oversized-only", "/voice/create", "voice_tts", { script: "a".repeat(4001) }),
    bad("empty-only", "/voice/create", "voice_tts", { script: " \n\t " }),
    bad("non-string-only", "/voice/create", "voice_tts", { script: 123, speed: 1.1 }),
  ];
  await t.test("invalid-draft-id", async () => withRuntime({}, async (rt) => {
    await rt.resume("bad-id"); assert.equal(rt.requests.length, 0); assert.equal(rt.errorToasts().length, 1);
  }));
  for (const [name, env] of cases) {
    await t.test(name, async () => withRuntime({}, async (rt) => {
      rt.setDraft(DRAFT_B, env); await rt.resume(DRAFT_B);
      assert.equal(rt.pushStateCalls.length, 0); assert.equal(rt.errorToasts().length, 1); assert.equal(rt.successToasts().length, 0); assert.equal(rt.portal.values.size, 0);
    }));
  }
  for (const [label, cat, itemRoute] of [
    ["strict-alias-disabled", [{ key: "voice_tts", title: "Disabled", route: "/voice/tts", web_workspace_draft_supported: false }, { key: "voice_tts", title: "Enabled", route: "/voice/create", web_workspace_draft_supported: true }], "/voice/tts"],
    ["strict-alias-malformed-key", [{ key: "BAD KEY", title: "Bad", route: "/voice/create", web_workspace_draft_supported: true }, ...makeDefaultCatalog().slice(1)], "/voice/create"],
  ]) {
    await t.test(label, async () => withRuntime({ initialCatalog: cat }, async (rt) => {
      rt.setDraft(DRAFT_B, makeDraftEnvelope({ id: DRAFT_B, featureKey: "voice_tts", route: itemRoute, input: VOICE_B_INPUT }));
      await rt.resume(DRAFT_B); assert.equal(rt.pushStateCalls.length, 0); assert.equal(rt.errorToasts().length, 1);
    }));
  }
  await t.test("mixed-input-strips-forbidden-oversized-empty-nonstring", async () => withRuntime({}, async (rt) => {
    rt.setDraft(DRAFT_A, makeDraftEnvelope({ id: DRAFT_A, featureKey: "voice_saved_tts", route: "/voice/saved", input: { ...SAVED_INPUT, voice_profile_id: "vp-1", upload_id: "u1", file: "f1", empty: "  ", big: "x".repeat(4001), bad: 9, extra: "x" } }));
    await rt.resume(DRAFT_A); await rt.drainTransport();
    assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/voice/saved")), SAVED_INPUT);
    assert.equal(rt.portal.ids.get("/voice/saved"), DRAFT_A); assert.equal(rt.successToasts().length, 1);
  }));
});

test("R13/R14: current detail error emits one toast; stale detail error stays silent without unhandled rejection", async (t) => {
  await t.test("current-detail-400", async () => withRuntime({}, async (rt) => {
    rt.setDraft(DRAFT_A, makeJsonResponse({ ok: false, message: "Fixture detail 400" }, 400));
    await rt.resume(DRAFT_A);
    assert.deepStrictEqual(rt.errorToasts(), ["Fixture detail 400"]);
    assert.equal(rt.successToasts().length, 0); assert.equal(rt.pushStateCalls.length, 0);
  }));
  for (const via of ["competing-B", "route-away", "logout"]) {
    await t.test(`stale-detail-400:${via}`, async () => {
      let unhandled = 0; const onUnhandled = () => { unhandled += 1; }; process.on("unhandledRejection", onUnhandled);
      try { await withRuntime({}, async (rt) => {
        const dA = rt.deferDraft(DRAFT_A), pA = rt.resume(DRAFT_A); await dA.started;
        if (via === "competing-B") { rt.setDraft(DRAFT_B, MUSIC_B_ENV); await rt.resume(DRAFT_B); await rt.drainTransport(); }
        else if (via === "route-away") { rt.navigate("/account"); await rt.drainTransport(); }
        else { const dLogout = rt.deferLogout(); rt.handleAction("auth-logout"); await dLogout.started; }
        dA.resolve(makeJsonResponse({ ok: false, message: "Stale detail 400" }, 400));
        await pA; await rt.drainTransport();
        assert.equal(rt.errorToasts().length, 0); assert.equal(rt.successToasts().length, via === "competing-B" ? 1 : 0); assert.equal(unhandled, 0);
      }); } finally { process.off("unhandledRejection", onUnhandled); }
    });
  }
});

test("R15: voice_saved and music_song routes preserve zero volume and newlines verbatim", async (t) => {
  for (const [id, env, route, expected] of [[DRAFT_A, SAVED_A_ENV, "/voice/saved", SAVED_INPUT], [DRAFT_B, MUSIC_B_ENV, "/music/song", MUSIC_INPUT]]) {
    await t.test(route, async () => withRuntime({}, async (rt) => {
      rt.setDraft(id, env); await rt.resume(id); await rt.drainTransport();
      assert.deepStrictEqual(toHostPlain(rt.portal.values.get(route)), expected);
      assert.equal(rt.portal.ids.get(route), id); assert.equal(rt.successToasts().length, 1);
    }));
  }
});

test("R16: destination input/change during bootstrap pending keeps edited values, clears ID; unrelated input does not cancel", async (t) => {
  const edited = { script: "Đã chỉnh sửa\nDòng mới", default_voice_gender: "male", speed: "1.25", volume_percent: "0" };
  for (const evType of ["input", "change"]) {
    await t.test(`destination-${evType}`, async () => withRuntime({}, async (rt) => {
      rt.setDraft(DRAFT_B, VOICE_B_ENV);
      const dBoot = rt.deferNextBootstrap(), p = rt.resume(DRAFT_B); await dBoot.started;
      const fx = makeFixtureForm("/voice/tts", edited);
      rt.dispatchDocEvent(evType, { target: fx.target }); rt.portal.rememberTransientFormDraft(fx.form);
      dBoot.resolve(); await p; await rt.drainTransport();
      assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/voice/tts")), edited);
      assert.equal(rt.portal.ids.get("/voice/tts"), undefined); assert.equal(rt.portal.workspaceDraftIdForRoute("/voice/tts"), "");
      assert.equal(rt.obs.restoreCalls, 1); assert.equal(rt.obs.rememberCalls, 1);
      assert.equal(rt.successToasts().length, 0); assert.equal(rt.errorToasts().length, 0);
    }));
  }
  await t.test("unrelated-input-does-not-cancel", async () => withRuntime({}, async (rt) => {
    rt.setDraft(DRAFT_B, VOICE_B_ENV);
    const dBoot = rt.deferNextBootstrap(), p = rt.resume(DRAFT_B); await dBoot.started;
    rt.dispatchDocEvent("input", { target: { closest: () => null } });
    rt.dispatchDocEvent("change", { target: makeFixtureForm("/music/song", MUSIC_INPUT).target });
    dBoot.resolve(); await p; await rt.drainTransport();
    assert.deepStrictEqual(toHostPlain(rt.portal.values.get("/voice/tts")), VOICE_B_INPUT);
    assert.equal(rt.portal.ids.get("/voice/tts"), DRAFT_B); assert.equal(rt.obs.restoreCalls, 2); assert.equal(rt.successToasts().length, 1);
  }));
});
