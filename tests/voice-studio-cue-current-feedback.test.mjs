import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const INTEGRATION_URL = new URL("../static/portal/integration.js", import.meta.url);
const START_MARKER = 'if (action === "voice-script-cue-sheet")';
const END_MARKER = 'if (action === "support-advisor-guide")';
const EXPECTED_TOAST = "Đã hiển thị bảng nhịp đọc.";
const INVALID_IDS_MESSAGE = "Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.";

function extractActionBlock() {
  const source = fs.readFileSync(INTEGRATION_URL, "utf8");
  const start = source.indexOf(START_MARKER);
  assert.notEqual(start, -1, `Missing start marker: ${START_MARKER}`);
  const end = source.indexOf(END_MARKER, start);
  assert.notEqual(end, -1, `Missing end marker: ${END_MARKER}`);
  return source.slice(start, end);
}

function createDeferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function createHarness({
  detail = { voiceVaultId: "vault_1", voiceScriptId: "script_1" },
  action = "voice-script-cue-sheet",
  route = "/voice-studio/vault_1",
} = {}) {
  const actionBlock = extractActionBlock();
  const busyCalls = [];
  const hydrateCalls = [];
  const toasts = [];
  const deferred = createDeferred();
  const validVaultIds = new Set(["vault_1"]);
  const validScriptIds = new Set(["script_1"]);

  const context = {
    action,
    route,
    detail,
    validVoiceStudioVaultId: (id) => validVaultIds.has(id),
    validVoiceStudioScriptId: (id) => validScriptIds.has(id),
    setActionBusy: (act, r, busy) => { busyCalls.push([act, r, busy]); },
    hydrateVoiceCueSheet: (vaultId, scriptId) => {
      hydrateCalls.push([vaultId, scriptId]);
      return deferred.promise;
    },
    toast: (message) => { toasts.push(message); },
    voiceStudioFeedbackText: (_key, fallback) => fallback,
  };

  function start() {
    return vm.runInNewContext(`(async () => {\n${actionBlock}\n})()`, context);
  }

  return { start, deferred, busyCalls, hydrateCalls, toasts, route, action };
}

test("does not toast success and resets busy when hydrateVoiceCueSheet returns null", async () => {
  const h = createHarness();
  const run = h.start();

  assert.deepEqual(h.busyCalls, [[h.action, h.route, true]]);
  assert.deepEqual(h.hydrateCalls, [["vault_1", "script_1"]]);
  assert.equal(h.toasts.length, 0);

  h.deferred.resolve(null);
  await run;

  assert.deepEqual(h.toasts, []);
  assert.deepEqual(h.busyCalls, [[h.action, h.route, true], [h.action, h.route, false]]);
});

test("rethrows loader error without toast and resets busy in finally", async () => {
  const h = createHarness();
  const run = h.start();

  assert.deepEqual(h.busyCalls, [[h.action, h.route, true]]);
  assert.deepEqual(h.hydrateCalls, [["vault_1", "script_1"]]);

  const loaderError = new Error("Máy chủ chưa trả cue-sheet cục bộ hợp lệ.");
  const rejection = assert.rejects(run, (err) => {
    assert.equal(err, loaderError);
    return true;
  });
  h.deferred.reject(loaderError);
  await rejection;

  assert.deepEqual(h.toasts, []);
  assert.deepEqual(h.busyCalls, [[h.action, h.route, true], [h.action, h.route, false]]);
});

test("toasts once and resets busy when hydrateVoiceCueSheet returns a receipt", async () => {
  const h = createHarness();
  const run = h.start();

  assert.deepEqual(h.busyCalls, [[h.action, h.route, true]]);

  h.deferred.resolve({
    script_id: "script_1",
    execution: "local_deterministic_writing_aid",
    provider_called: false,
    audio_created: false,
    metrics: { cue_count: 1 },
    items: [{ line: 1 }],
  });
  await run;

  assert.deepEqual(h.hydrateCalls, [["vault_1", "script_1"]]);
  assert.deepEqual(h.toasts, [EXPECTED_TOAST]);
  assert.deepEqual(h.busyCalls, [[h.action, h.route, true], [h.action, h.route, false]]);
});

test("throws before setting busy or requesting cue-sheet when IDs are invalid", async () => {
  for (const detail of [
    { voiceVaultId: "   ", voiceScriptId: "script_1" },
    { voiceVaultId: "vault_1", voiceScriptId: "bad/id" },
  ]) {
    const h = createHarness({ detail });
    await assert.rejects(h.start(), (err) => {
      assert.equal(err?.name, "Error");
      assert.equal(err?.message, INVALID_IDS_MESSAGE);
      return true;
    });
    assert.deepEqual(h.busyCalls, []);
    assert.deepEqual(h.hydrateCalls, []);
    assert.deepEqual(h.toasts, []);
  }
});
