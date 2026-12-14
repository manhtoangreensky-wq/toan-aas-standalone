import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs.readFileSync("static/portal/integration.js", "utf8").replace(/\r\n/g, "\n");
const helperStart = source.indexOf("  function publicAuthInterfaceLocale() {");
const helperEnd = source.indexOf("\n  }\n", helperStart) + 5;
const start = source.indexOf('      if (action === "auth-logout") {');
const end = source.indexOf('      if (action === "start-telegram-link") {', start);
assert(helperStart >= 0 && helperEnd > helperStart && start >= 0 && end > start);
const helper = source.slice(helperStart, helperEnd), handler = source.slice(start, end);
function extractHistoryFunction(startMarker, endMarker, label) {
  const a = source.indexOf(startMarker);
  assert.notEqual(a, -1, `Missing history helper: ${label}`);
  assert.equal(source.indexOf(startMarker, a + startMarker.length), -1, `Ambiguous history helper: ${label}`);
  const b = source.indexOf(endMarker, a + startMarker.length);
  assert.notEqual(b, -1, `Missing history helper end: ${label}`);
  return source.slice(a, b + endMarker.length);
}
const historyEmpty = extractHistoryFunction(
  "  function emptyVoiceScriptHistoryProjection() {",
  '    return { vaultId: "", scriptId: "", vaultRevision: 0, scriptRevision: 0, state: "idle", versions: [], offset: 0 };\n  }',
  "emptyVoiceScriptHistoryProjection"
);
const historyInvalidate = extractHistoryFunction(
  "  function invalidateVoiceScriptHistoryState(refreshDom) {",
  "      window.__TOAN_AAS_PORTAL__ = { ...window.__TOAN_AAS_PORTAL__, voiceScriptHistory: empty };\n    }\n  }",
  "invalidateVoiceScriptHistoryState"
);
const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;

// Catches losing the chosen UI language at the actual logout handler boundary.
// All session/private-state effects and the exact POST remain observable.
async function logout(locale, {duringReply, reject = false, destinations = []} = {}) {
  const state = {interfaceLocale: locale, profile: {displayName: "CUSTOMER"}, path: "/subdub"};
  const snapshot = structuredClone(state), calls = [];
  const execute = new AsyncFunction("base", "INTERFACE_LOCALES", "clearSessionScopedTransientDrafts",
    "emptyAdminManualTopupState", "musicLibraryListingProjection", "merge", "api", "toast", "window", `
      let canonicalSessionEpoch=7,adminManualTopupHydrationEpoch=8,adminManualTopupDetailEpoch=9,
        adminManualTopupWriteEpoch=10,mediaWorkspaceSessionEpoch=11,musicLibraryHydrationEpoch=12,
        voiceStudioSessionEpoch=40;
      let voiceScriptHistoryRequestEpoch=0,voiceScriptHistoryLoadedEpoch=7,
        voiceScriptHistoryLoadedSessionEpoch=8,voiceScriptHistoryLoadedDetailEpoch=9;
      let adminManualTopupState={private:"CUSTOMER"};
      ${helper}
      ${historyEmpty}
      ${historyInvalidate}
      await (async()=>{const action="auth-logout";${handler}})();
      return {value:{canonicalSessionEpoch,adminManualTopupHydrationEpoch,adminManualTopupDetailEpoch,
        adminManualTopupWriteEpoch,mediaWorkspaceSessionEpoch,musicLibraryHydrationEpoch,
        voiceStudioSessionEpoch,adminManualTopupState},
        historyState:{voiceScriptHistoryRequestEpoch,voiceScriptHistoryLoadedEpoch,
          voiceScriptHistoryLoadedSessionEpoch,voiceScriptHistoryLoadedDetailEpoch}};
    `);
  const {value, historyState} = await execute(() => state, new Set(["vi", "en", "zh"]),
    () => calls.push("clear"),
    status => ({status}),
    (...args) => ({args}),
    data => calls.push({merge: data}),
    async (path, options) => {
      calls.push({path, options});
      if (duringReply) state.interfaceLocale = duringReply;
      if (reject) throw new Error("SYNTHETIC_LOGOUT_REJECTED");
      return {message: "CUSTOMER_MESSAGE"};
    },
    message => calls.push({toast: message}),
    {location: {assign: value => destinations.push(value)}});
  return {value, historyState, calls, destinations, state, snapshot};
}
for (const [input, expected] of [["vi", "vi"], ["en", "en"], ["zh", "zh"], ["", "vi"], ["unknown", "vi"], [" EN ", "en"]]) {
  test(`logout ${JSON.stringify(input)} preserves only the reviewed locale and every cleanup/POST effect`, async () => {
    const actual = await logout(input);
    assert.deepEqual(actual.destinations, ["/login?lang=" + expected]);
    assert.equal(actual.calls[0], "clear");
    assert.deepEqual(actual.calls[2], {path: "/auth/logout", options: {
      method: "POST", headers: {"Content-Type": "application/json"}, body: "{}"
    }});
    assert.deepEqual(actual.calls[3], {toast: "CUSTOMER_MESSAGE"});
    assert.deepEqual(actual.value, {canonicalSessionEpoch: 8, adminManualTopupHydrationEpoch: 9,
      adminManualTopupDetailEpoch: 10, adminManualTopupWriteEpoch: 11, mediaWorkspaceSessionEpoch: 12,
      musicLibraryHydrationEpoch: 13, voiceStudioSessionEpoch: 41, adminManualTopupState: {status: "guarded"}});
    assert.deepEqual(actual.calls[1].merge.musicLibraryItems, []);
    assert.deepEqual(actual.calls[1].merge.musicLibraryFilter, {q: ""});
    assert.equal(actual.calls[1].merge.musicLibraryReadState, "guarded");
    assert.deepEqual(actual.historyState, {voiceScriptHistoryRequestEpoch: 1,
      voiceScriptHistoryLoadedEpoch: 0, voiceScriptHistoryLoadedSessionEpoch: 0,
      voiceScriptHistoryLoadedDetailEpoch: 0});
    assert.deepEqual(actual.calls[1].merge.voiceScriptHistory, {vaultId: "", scriptId: "",
      vaultRevision: 0, scriptRevision: 0, state: "idle", versions: [], offset: 0});
    assert.deepEqual(actual.state, actual.snapshot, "Logout presentation must not rewrite profile or locale");
  });
}
for (const locale of ["en", "zh"]) {
  test(locale + ": locale is captured before the logout response changes page state", async () => {
    const actual = await logout(locale, {duringReply: "vi"});
    assert.deepEqual(actual.destinations, ["/login?lang=" + locale]);
  });
}
test("a rejected logout never navigates as if sign-out succeeded", async () => {
  const destinations = [];
  await assert.rejects(logout("en", {reject: true, destinations}), /SYNTHETIC_LOGOUT_REJECTED/);
  assert.deepEqual(destinations, []);
});
