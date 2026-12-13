import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {
  FROZEN_FIXTURE,
  computeFullInverse,
  countOccurrences,
  extractConstStatement,
  extractEnclosingScopes,
  extractFunction,
  getPinnedCandidateSources,
  readRealGitBase,
  scanJsDelimiter,
  sha256Hex,
  verifyCandidateSources
} from "./helpers/voice-script-history-source.mjs";
import { createLoaderHarness } from "./helpers/voice-script-history-loader-runtime.mjs";
import { createRenderHarness } from "./helpers/voice-script-history-render-runtime.mjs";

const EXPECTED_NEW_COPY_ROWS = [
  ["script.history.view", "Xem các phiên bản", "View versions", "查看版本"],
  ["script.history.loading", "Đang tải các phiên bản…", "Loading versions…", "正在加载版本…"],
  ["script.history.failed", "Chưa tải được các phiên bản. Hãy thử lại.", "Couldn't load versions. Please try again.", "暂时无法加载版本，请重试。"],
  ["script.history.retry", "Thử lại", "Try again", "重试"],
  ["script.history.empty", "Chưa có phiên bản đã lưu.", "No saved versions yet.", "暂无已保存的版本。"],
  ["script.history.previous", "Trước", "Previous", "上一页"],
  ["script.history.next", "Sau", "Next", "下一页"],
  ["script.history.range", "{start}–{end} trong {total} phiên bản", "{start}–{end} of {total} versions", "第 {start}–{end} 个，共 {total} 个版本"],
  ["script.history.region", "Các phiên bản đã lưu", "Saved versions", "已保存的版本"]
];

function evalCopyRowsArray(constStmt) {
  const ctx = vm.createContext({});
  vm.runInContext(`${constStmt}\nglobalThis.__rows = VOICE_STUDIO_UI_COPY_ROWS;`, ctx);
  return ctx.__rows;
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

test("S01: physical candidate sources match exact three pinned hashes", () => {
  const pinned = getPinnedCandidateSources();
  assert.equal(FROZEN_FIXTURE.files.length, 3);
  assert.equal(FROZEN_FIXTURE.replacements.length, 27);
  assert.equal(FROZEN_FIXTURE.replacements.every((r) => r.count === 1), true);
  assert.equal(FROZEN_FIXTURE.base_sha, "c0b3f324f4c2262817f1bed6f2fd8f009ee41a99");
  for (const entry of FROZEN_FIXTURE.files) {
    assert.equal(pinned.hashes[entry.file], entry.candidate_sha256_lf);
    assert.equal(sha256Hex(pinned.sources[entry.file]), entry.candidate_sha256_lf);
  }
});

for (const entry of FROZEN_FIXTURE.files) {
  test(`S02: rejects original Git BASE ${entry.file} before extraction or VM`, () => {
    const pinned = getPinnedCandidateSources();
    const badSources = { ...pinned.sources, [entry.file]: readRealGitBase(entry.file) };
    assert.throws(() => verifyCandidateSources(badSources), /Rejected baseline source/);
    assert.throws(() => computeFullInverse(badSources), /Rejected baseline source/);
    assert.throws(() => createLoaderHarness({ sources: badSources }), /Rejected baseline source/);
    assert.throws(() => createRenderHarness({ sources: badSources }), /Rejected baseline source/);
  });

  test(`S03: rejects one-byte mutated candidate ${entry.file} before extraction or VM`, () => {
    const pinned = getPinnedCandidateSources();
    const orig = pinned.sources[entry.file];
    const mutated = orig.slice(0, -1) + (orig.endsWith("\n") ? " " : "\n");
    const badSources = { ...pinned.sources, [entry.file]: mutated };
    assert.throws(() => verifyCandidateSources(badSources), /Rejected non-candidate source/);
    assert.throws(() => computeFullInverse(badSources), /Rejected non-candidate source/);
    assert.throws(() => createLoaderHarness({ sources: badSources }), /Rejected non-candidate source/);
    assert.throws(() => createRenderHarness({ sources: badSources }), /Rejected non-candidate source/);
  });
}

test("S04: full 27-record inverse of all three sources equals real Git base", () => {
  const inverted = computeFullInverse();
  for (const entry of FROZEN_FIXTURE.files) {
    const gitBase = readRealGitBase(entry.file);
    assert.equal(sha256Hex(gitBase), entry.base_sha256_lf);
    assert.equal(inverted[entry.file], gitBase);
  }
});

test("S05: candidate dictionary adds exactly 9 new keys / 27 values and preserves old rows", () => {
  const { sources } = getPinnedCandidateSources();
  const inverted = computeFullInverse();
  const candRows = evalCopyRowsArray(extractConstStatement(sources["static/portal/portal-i18n.js"], "VOICE_STUDIO_UI_COPY_ROWS"));
  const baseRows = evalCopyRowsArray(extractConstStatement(inverted["static/portal/portal-i18n.js"], "VOICE_STUDIO_UI_COPY_ROWS"));
  assert.equal(candRows.length, baseRows.length + 9);
  assertSameRealm(candRows.slice(0, baseRows.length), baseRows);
  const added = candRows.slice(baseRows.length);
  assert.equal(added.reduce((acc, row) => acc + row.slice(1).length, 0), 27);
  assertSameRealm(added, EXPECTED_NEW_COPY_ROWS);
});

test("S06: clear hooks sit before existing awaits/resets across bootstrap/list/detail/logout/route with counter invalidation", () => {
  const integration = getPinnedCandidateSources().sources["static/portal/integration.js"];
  const invFn = extractFunction(integration, "invalidateVoiceScriptHistoryState");
  for (const token of ["++voiceScriptHistoryRequestEpoch;", "voiceScriptHistoryLoadedEpoch = 0;", "voiceScriptHistoryLoadedSessionEpoch = 0;", "voiceScriptHistoryLoadedDetailEpoch = 0;"]) {
    assert.ok(invFn.includes(token));
  }
  const hydrateFn = extractFunction(integration, "hydrate");
  assert.ok(hydrateFn.includes("invalidateVoiceScriptHistoryState(false);"));
  assert.ok(hydrateFn.indexOf("invalidateVoiceScriptHistoryState(false);") < hydrateFn.indexOf("Promise.all(["));
  assert.ok(hydrateFn.includes("voiceScriptHistory: emptyVoiceScriptHistoryProjection()"));
  assert.ok(hydrateFn.indexOf("++voiceScriptHistoryRequestEpoch;") > hydrateFn.indexOf("++voiceStudioSessionEpoch;"));
  assert.ok(hydrateFn.indexOf("++voiceScriptHistoryRequestEpoch;") < hydrateFn.indexOf("Promise.all(["));

  for (const name of ["hydrateVoiceStudio", "hydrateVoiceVault"]) {
    const fn = extractFunction(integration, name);
    assert.ok(fn.indexOf("invalidateVoiceScriptHistoryState(true);") < fn.indexOf("await Promise.all(["));
    assert.equal(countOccurrences(fn, "voiceScriptHistory: emptyVoiceScriptHistoryProjection()"), 2);
  }
  const routeScopes = extractEnclosingScopes(integration, 'const route = String(window.location.pathname || "/").split("?")[0] || "/";');
  assert.ok(routeScopes.some((s) => s.includes("invalidateVoiceScriptHistoryState(false);") && s.includes("voiceScriptHistory: emptyVoiceScriptHistoryProjection()")));
  const logoutScopes = extractEnclosingScopes(integration, "clearSessionScopedTransientDrafts();");
  assert.ok(logoutScopes.some((s) => s.includes("++voiceStudioSessionEpoch;") && s.includes("invalidateVoiceScriptHistoryState(false);")));
  const resetScopes = extractEnclosingScopes(integration, "++voiceStudioCueSheetHydrationEpoch;");
  assert.ok(resetScopes.some((s) => s.includes("invalidateVoiceScriptHistoryState(false);")));
  const guardedScopes = extractEnclosingScopes(integration, 'musicLibraryReadState: "guarded"');
  assert.ok(guardedScopes.some((s) => s.includes("voiceScriptHistory: emptyVoiceScriptHistoryProjection()")));
  const policyResetScopes = extractEnclosingScopes(integration, "voiceStudioPolicy: {},");
  assert.ok(policyResetScopes.some((s) => s.includes("voiceScriptHistory: emptyVoiceScriptHistoryProjection()")));
});

test("S07: offset read is restricted strictly to voice-script-history-page action", () => {
  const { sources } = getPinnedCandidateSources();
  const portal = sources["static/portal/portal.js"];
  const integration = sources["static/portal/integration.js"];
  const dispatchFn = extractFunction(portal, "dispatchAction");
  assert.equal(countOccurrences(portal, "__voiceScriptHistoryOffset"), 1);
  assert.equal(countOccurrences(dispatchFn, 'if (action === "voice-script-history-page")'), 1);
  assert.ok(dispatchFn.includes("data-voice-script-history-offset") && dispatchFn.includes("__voiceScriptHistoryOffset"));
  assert.equal(countOccurrences(integration, "__voiceScriptHistoryOffset"), 1);
  const actionScopes = extractEnclosingScopes(integration, "hydrateVoiceCueSheet(vaultId, scriptId)");
  assert.ok(actionScopes.some((s) =>
    s.includes('if (action === "voice-script-history")')
    && s.includes('if (action === "voice-script-history-page")')
    && s.includes("fields.__voiceScriptHistoryOffset")
    && s.includes("validVoiceStudioVaultId(vaultId)")
  ));
});

test("S08: slot sits outside editor forms, export addition is narrow, and generic mount/draft code is unchanged", () => {
  const { sources } = getPinnedCandidateSources();
  const inverted = computeFullInverse();
  const portal = sources["static/portal/portal.js"];
  const basePortal = inverted["static/portal/portal.js"];
  const cardFn = extractFunction(portal, "renderVoiceScriptCard");
  assert.equal(cardFn.includes("scriptVersions"), false);
  assert.ok(cardFn.includes("const versionMarkup = renderVoiceScriptHistorySlot(script, vault, context, route);"));
  assert.ok(cardFn.indexOf("</form>") < cardFn.indexOf("${versionMarkup}"));

  const exportAnchor = "window.TOANAASPortal = Object.freeze({";
  const candExpIdx = portal.indexOf(exportAnchor);
  const candExport = portal.slice(candExpIdx, scanJsDelimiter(portal, candExpIdx, "({[", ")}]", true));
  const baseExpIdx = basePortal.indexOf(exportAnchor);
  const baseExport = basePortal.slice(baseExpIdx, scanJsDelimiter(basePortal, baseExpIdx, "({[", ")}]", true));
  assert.equal(countOccurrences(candExport, "refreshVoiceScriptHistory"), 1);
  assert.equal(candExport.replace(/\n[ \t]*refreshVoiceScriptHistory,/, ""), baseExport);
  assert.equal(inverted["static/portal/portal.js"], basePortal);
});
