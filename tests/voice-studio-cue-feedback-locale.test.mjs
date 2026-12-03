import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ROUTE = "/voice-studio/vault-1";
const ACTION = "voice-script-cue-sheet";
const IDS = { voiceVaultId: "vault-1", voiceScriptId: "script-1" };
const EXPECTED = {
  vi: {
    cueReady: "Đã hiển thị bảng nhịp đọc.",
    cueUnavailable: "Chưa tải được bảng nhịp đọc. Hãy thử lại.",
    cueSelectionInvalid: "Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.",
  },
  en: {
    cueReady: "Reading timing guide is ready.",
    cueUnavailable: "Couldn't load the reading timing guide. Please try again.",
    cueSelectionInvalid: "The profile or script is invalid. Please reload the page.",
  },
  zh: {
    cueReady: "已显示朗读节奏指南。",
    cueUnavailable: "未能加载朗读节奏指南，请重试。",
    cueSelectionInvalid: "档案或台词无效，请刷新页面。",
  },
};

function extractBraceBlock(source, marker) {
  const start = source.indexOf(marker);
  assert.notEqual(start, -1, `Missing marker: ${marker}`);
  const open = source.indexOf("{", start);
  assert.notEqual(open, -1, `Missing brace for: ${marker}`);
  let depth = 0, quote = "", escaped = false;
  for (let i = open; i < source.length; i += 1) {
    const ch = source[i];
    if (escaped) { escaped = false; continue; }
    if (quote) {
      if (ch === "\\") escaped = true;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") { quote = ch; continue; }
    if (ch === "{") depth += 1;
    else if (ch === "}" && --depth === 0) return source.slice(start, i + 1);
  }
  throw new Error(`Unclosed block for: ${marker}`);
}

const noop = () => {}, nil = () => null, emptyList = () => [];
const createStorage = () => {
  const m = new Map();
  return { getItem: (k) => m.get(String(k)) ?? null, setItem: (k, v) => m.set(String(k), String(v)), removeItem: (k) => m.delete(String(k)) };
};

function createEl() {
  return {
    lang: "vi", dir: "ltr", dataset: {}, style: {},
    classList: { add: noop, remove: noop, toggle: noop, contains: () => false },
    setAttribute(k, v) { this[k] = String(v); },
    getAttribute(k) { return this[k] ?? null; },
    hasAttribute(k) { return k in this; },
    removeAttribute(k) { delete this[k]; },
    querySelector: nil, querySelectorAll: emptyList,
  };
}

function createHarness() {
  const i18nSrc = fs.readFileSync(path.join(ROOT, "static/portal/portal-i18n.js"), "utf8");
  const integrationSrc = fs.readFileSync(path.join(ROOT, "static/portal/integration.js"), "utf8");
  const state = { apiImpl: async () => { throw new Error("unexpected api call"); } };
  const reset = () => Object.assign(state, { portalPath: ROUTE, apiCalls: [], merges: [], toasts: [], busy: [] });
  reset();
  const location = { search: "", pathname: ROUTE, hash: "", href: `http://localhost${ROUTE}` };
  const ctx = {
    console, URL, URLSearchParams, setTimeout, clearTimeout, queueMicrotask, location,
    navigator: { language: "vi-VN", languages: ["vi-VN", "vi"] },
    localStorage: createStorage(), sessionStorage: createStorage(),
    CustomEvent: class CustomEvent { constructor(t, init = {}) { this.type = t; this.detail = init.detail; } },
    Event: class Event { constructor(t) { this.type = t; } },
    addEventListener: noop, removeEventListener: noop, dispatchEvent: () => true,
    matchMedia: () => ({ matches: false, addEventListener: noop, removeEventListener: noop }),
    document: {
      documentElement: createEl(), head: createEl(), body: createEl(), location,
      title: "", cookie: "", readyState: "complete", createElement: createEl,
      querySelector: nil, getElementById: nil, querySelectorAll: emptyList, getElementsByTagName: emptyList,
      addEventListener: noop, removeEventListener: noop, dispatchEvent: () => true,
    },
    voiceStudioCueSheetHydrationEpoch: 0, voiceStudioSessionEpoch: 1,
    currentPortalPath: () => state.portalPath,
    validVoiceStudioVaultId: (v) => typeof v === "string" && /^[a-z0-9_-]{3,40}$/i.test(v),
    validVoiceStudioScriptId: (v) => typeof v === "string" && /^[a-z0-9_-]{3,40}$/i.test(v),
    voiceStudioRequestIsCurrent: (r, l, s, rt) => r === l && s === ctx.voiceStudioSessionEpoch && state.portalPath === rt,
    api: async (url) => { state.apiCalls.push(url); return state.apiImpl(url); },
    merge: (patch) => state.merges.push(JSON.parse(JSON.stringify(patch))),
    toast: (msg) => state.toasts.push(msg),
    setActionBusy: (action, route, flag) => state.busy.push([action, route, flag]),
  };
  Object.assign(ctx, { window: ctx, globalThis: ctx, self: ctx });
  vm.createContext(ctx);
  vm.runInContext(i18nSrc, ctx, { filename: "static/portal/portal-i18n.js" });
  const lookup = extractBraceBlock(integrationSrc, "function voiceStudioFeedbackText(key, fallback) {");
  const hydrate = extractBraceBlock(integrationSrc, "async function hydrateVoiceCueSheet(vaultId, scriptId) {");
  const action = extractBraceBlock(integrationSrc, 'if (action === "voice-script-cue-sheet") {');
  const actionFn = `async function runVoiceCueAction(action, detail, route) {\n${action}\n}`;
  const glue = "Object.assign(globalThis, { voiceStudioFeedbackText, hydrateVoiceCueSheet, runVoiceCueAction });";
  vm.runInContext(`${lookup}\n${hydrate}\n${actionFn}\n${glue}`, ctx, { filename: "voice-cue-extracted.js" });
  return { ctx, state, reset };
}

const validPayload = (overrides = {}) => ({
  data: {
    script_id: "script-1", execution: "local_deterministic_writing_aid",
    provider_called: false, audio_created: false, metrics: { cue_count: 1 },
    items: [{ line: 1, text: "Custom raw script text" }], ...overrides,
  },
});
const assertRejectsMessage = (fn, msg) => assert.rejects(fn, (err) => err?.message === msg);

test("cue feedback follows real VI/EN/ZH catalog across action and loader flows", async () => {
  const { ctx, state, reset } = createHarness();
  for (const m of ["setLocale", "getLocale", "t"]) assert.equal(typeof ctx.TOANAASI18n?.[m], "function");
  for (const [locale, expected] of Object.entries(EXPECTED)) {
    assert.equal(ctx.TOANAASI18n.setLocale(locale, { persist: false }), locale);
    assert.equal(ctx.TOANAASI18n.getLocale(), locale);

    reset();
    state.apiImpl = async () => validPayload();
    await ctx.runVoiceCueAction(ACTION, IDS, ROUTE);
    assert.deepEqual(state.apiCalls, ["/voice-studio/vaults/vault-1/scripts/script-1/cue-sheet"]);
    assert.deepEqual(state.toasts, [expected.cueReady]);
    assert.doesNotMatch(state.toasts[0], /đã tạo âm thanh|audio|preview/i);
    assert.deepEqual(state.busy, [[ACTION, ROUTE, true], [ACTION, ROUTE, false]]);
    assert.deepEqual(state.merges.map((m) => m.voiceCueSheet.items[0].text), ["Custom raw script text"]);

    reset();
    state.apiImpl = async () => { ctx.voiceStudioCueSheetHydrationEpoch += 1; return validPayload(); };
    await ctx.runVoiceCueAction(ACTION, IDS, ROUTE);
    assert.deepEqual([state.toasts, state.merges, state.busy], [[], [], [[ACTION, ROUTE, true], [ACTION, ROUTE, false]]]);

    reset();
    await assertRejectsMessage(() => ctx.runVoiceCueAction(ACTION, { voiceVaultId: "bad id", voiceScriptId: "script-1" }, ROUTE), expected.cueSelectionInvalid);
    await assertRejectsMessage(() => ctx.hydrateVoiceCueSheet("vault-1", "bad id"), expected.cueSelectionInvalid);
    assert.deepEqual([state.apiCalls, state.busy, state.merges, state.toasts], [[], [], [], []]);

    reset();
    state.apiImpl = async () => validPayload({ provider_called: true, items: [{ text: "no-merge" }] });
    await assertRejectsMessage(() => ctx.hydrateVoiceCueSheet("vault-1", "script-1"), expected.cueUnavailable);
    assert.deepEqual(state.merges, [{ voiceCueSheet: {} }]);

    reset();
    const externalError = new Error("Custom upstream error");
    state.apiImpl = async () => { throw externalError; };
    await assert.rejects(() => ctx.runVoiceCueAction(ACTION, IDS, ROUTE), (e) => e === externalError && e.message === "Custom upstream error");
    assert.deepEqual([state.merges, state.busy, state.toasts], [[{ voiceCueSheet: {} }], [[ACTION, ROUTE, true], [ACTION, ROUTE, false]], []]);
  }
});

test("cue feedback lookup keeps pinned VI fallback when catalog is unavailable", async () => {
  const { ctx, state } = createHarness();
  delete ctx.TOANAASI18n;
  delete ctx.TOAN_AAS_I18N;
  state.apiImpl = async () => validPayload();
  await ctx.runVoiceCueAction(ACTION, IDS, ROUTE);
  assert.deepEqual(state.toasts, [EXPECTED.vi.cueReady]);
  await assertRejectsMessage(() => ctx.runVoiceCueAction(ACTION, { voiceVaultId: "bad id", voiceScriptId: "script-1" }, ROUTE), EXPECTED.vi.cueSelectionInvalid);
  state.apiImpl = async () => validPayload({ audio_created: true });
  await assertRejectsMessage(() => ctx.hydrateVoiceCueSheet("vault-1", "script-1"), EXPECTED.vi.cueUnavailable);
});
