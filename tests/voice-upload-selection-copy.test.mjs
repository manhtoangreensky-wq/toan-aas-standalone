import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const portalSource = fs.readFileSync(new URL("../static/portal/portal.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const i18nSource = fs.readFileSync(new URL("../static/portal/portal-i18n.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");

function sliceRequired(src, startSentinel, endSentinel, inclusive = true) {
  const start = src.indexOf(startSentinel);
  assert.notEqual(start, -1, `Missing sentinel: ${startSentinel}`);
  const end = src.indexOf(endSentinel, start + startSentinel.length);
  assert.notEqual(end, -1, `Missing end sentinel after ${startSentinel}: ${endSentinel}`);
  return src.slice(start, inclusive ? end + endSentinel.length : end);
}

function extractFn(src, name) {
  return sliceRequired(src, `\n  function ${name}(`, "\n  }");
}

const networkCalls = [];
const denyNetwork = (op) => (...args) => {
  networkCalls.push({ op, args });
  throw new Error(`Unexpected network operation: ${op}`);
};
const sandbox = {
  location: { pathname: "/" },
  navigator: { sendBeacon: denyNetwork("navigator.sendBeacon") },
  fetch: denyNetwork("fetch"),
  XMLHttpRequest: function XMLHttpRequest() { denyNetwork("XMLHttpRequest")(); },
  WebSocket: function WebSocket() { denyNetwork("WebSocket")(); },
  EventSource: function EventSource() { denyNetwork("EventSource")(); }
};
sandbox.window = sandbox.globalThis = sandbox.global = sandbox;
vm.createContext(sandbox);
vm.runInContext(i18nSource, sandbox, { filename: "static/portal/portal-i18n.js" });

const vmSource = [
  "const ICONS = Object.freeze({ voice: 'voice' });",
  "const manifest = Object.create(null);",
  "const transientFormDrafts = new Map();",
  "const transientWorkspaceDraftIds = new Map();",
  sliceRequired(portalSource, "\n  const ALLOWED_STATES = new Set([", "\n  ]);"),
  sliceRequired(portalSource, "\n  const WEB_LOCAL_ACTIONS = new Set([", "\n  ]);"),
  sliceRequired(portalSource, "\n  const LANGUAGE_OPTIONS = Object.freeze([", "\n  ]);"),
  sliceRequired(portalSource, "\n  const FEATURE_PAGE_KEY_ALIASES = Object.freeze({", "\n  });"),
  `const FIELD_SETS = Object.freeze({\n${sliceRequired(portalSource, "\n    voiceClone: [", "\n    music: [", false)}\n  });`,
  ...[
    "portalI18n", "uiText", "safeText", "normalizePath", "voiceUiText",
    "copyFields", "definePage", "featurePage", "canAct", "telegramIdentityLinked",
    "actionBlockReason", "classifyPageBoundary", "flowQuoteExpiry", "flowHasFreshEstimate",
    "voiceQuoteExpiryState", "transientFormValues", "featureKeyForPage", "featureConfirmExecutionReady",
    "voiceQuoteHasEdits", "voiceQuoteAmount", "validWorkspaceDraftId", "workspaceDraftIdForRoute", "renderFormCard"
  ].map((name) => extractFn(portalSource, name)),
  sliceRequired(portalSource, "\n  function renderFields(", "\n  function statusMessage(", false),
  sliceRequired(portalSource, '\n  featurePage("/voice/stt",', ");"),
  sliceRequired(portalSource, '\n  featurePage("/voice/clone",', ");"),
  "globalThis.__voiceTestApi = { manifest, renderFormCard, canAct, actionBlockReason };"
].join("\n");
vm.runInContext(vmSource, sandbox, { filename: "portal-voice-extracted.js" });

const { manifest, renderFormCard, canAct, actionBlockReason } = sandbox.__voiceTestApi;
const PRESCRIBED = {
  vi: { 1: "Đã chọn 1 tệp. Bạn không cần chọn lại khi tiếp tục.", 2: "Đã chọn 2 tệp. Bạn không cần chọn lại khi tiếp tục." },
  en: { 1: "Files selected: 1. You do not need to select them again to continue.", 2: "Files selected: 2. You do not need to select them again to continue." },
  zh: { 1: "已选择 1 个文件。继续时无需重新选择。", 2: "已选择 2 个文件。继续时无需重新选择。" }
};

function clonePlain(value) {
  if (Array.isArray(value)) return value.map(clonePlain);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, clonePlain(v)]));
  return value;
}

function freezeDeep(value) {
  if (Array.isArray(value)) value.forEach(freezeDeep);
  else if (value && typeof value === "object") Object.values(value).forEach(freezeDeep);
  return value && typeof value === "object" ? Object.freeze(value) : value;
}

function baseInput(route, extra = {}) {
  return route === "/voice/clone"
    ? { consent: true, display_name: "Studio Voice", ...extra }
    : { source_language: "auto", output_format: "txt", ...extra };
}

function makeContext(route, input, blocked = false) {
  const flowInput = freezeDeep(input);
  return {
    flowInput,
    context: {
      session: { authenticated: true, csrfReady: true },
      bridge: blocked
        ? { available: false, csrfReady: false, featureExecutionAvailable: false, featureExecutionFeatures: [] }
        : { available: true, csrfReady: true, featureExecutionAvailable: false, featureExecutionFeatures: ["voice_stt"] },
      linkStatus: { linked: !blocked },
      capabilities: blocked
        ? { "workspace-draft-save": true }
        : { "feature-estimate": true, "feature-draft": true, "workspace-draft-save": true },
      catalog: [{ key: "voice_stt", route: "/voice/stt" }, { key: "voice_clone", route: "/voice/clone" }],
      workspaceDraftFeatures: ["voice_stt", "voice_clone"],
      featureFlows: { [route]: { input: flowInput } }
    }
  };
}

function renderRoute(locale, route, ctx) {
  const callsBefore = networkCalls.length;
  sandbox.TOANAASI18n.setLocale(locale);
  const page = manifest[route];
  assert.ok(page, `Missing route definition: ${route}`);
  const html = renderFormCard(page, ctx);
  assert.equal(networkCalls.length, callsBefore);
  if (route === "/voice/clone") assertCloneDetails(html);
  return { page, html };
}

function inspectFileControl(html, route) {
  const fileField = route === "/voice/stt" ? "source" : "sample";
  const inputId = `portal-field-${fileField}`;
  const stagedId = `${inputId}-staged`;
  const fileInput = html.match(new RegExp(`<input\\b[^>]*\\bid="${inputId}"[^>]*>`))?.[0] || "";
  assert.ok(fileInput, `Missing file input ${inputId}`);
  assert.match(fileInput, /\btype="file"/);
  assert.match(fileInput, /\baccept="[^"]+"/);
  assert.match(fileInput, /\baria-required="true"/);
  const describedBy = (fileInput.match(/\baria-describedby="([^"]*)"/)?.[1] || "").split(/\s+/).filter(Boolean);
  const stagedSpans = [...html.matchAll(/<span\b([^>]*\bclass="[^"]*\bportal-field-staged\b[^"]*"[^>]*)>([\s\S]*?)<\/span>/g)];
  return { fileInput, stagedId, describedBy, stagedSpans };
}

function assertCloneDetails(html) {
  const c = html.indexOf('id="portal-field-consent"');
  const s = html.indexOf('id="portal-field-sample"');
  const d = html.indexOf('id="portal-field-display_name"');
  assert.ok(c !== -1 && s !== -1 && d !== -1 && c < s && s < d, "Clone field order mismatch");
  assert.match(html, /<input\b[^>]*\bid="portal-field-consent"[^>]*\btype="checkbox"/);
  assert.match(html, /<input\b[^>]*\bid="portal-field-display_name"[^>]*\bvalue="Studio Voice"/);
  const details = html.match(/<details\b[^>]*\bdata-voice-clone-steps\b[^>]*>([\s\S]*?)<\/details>/)?.[1] || "";
  assert.ok(details, "Missing Clone seven-step disclosure");
  const steps = [...details.matchAll(/<li>([\s\S]*?)<\/li>/g)];
  assert.equal(steps.length, 7);
  assert.ok(steps.every((m) => m[1].trim().length > 0));
}

function assertStagedCopy(html, route, locale, count, opaqueIds) {
  const { fileInput, stagedId, describedBy, stagedSpans } = inspectFileControl(html, route);
  assert.equal(stagedSpans.length, 1);
  assert.match(stagedSpans[0][1], new RegExp(`\\bid="${stagedId}"`));
  assert.ok(describedBy.includes(stagedId));
  const stagedText = stagedSpans[0][2];
  assert.doesNotMatch(stagedText, /\b(?:staging|canonical|estimate|confirm)\b/i);
  assert.equal(stagedText, PRESCRIBED[locale][count]);
  for (const id of opaqueIds) assert.equal(html.includes(id), false);
  return fileInput;
}

for (const locale of ["vi", "en", "zh"]) {
  for (const route of ["/voice/stt", "/voice/clone"]) {
    test(`${locale} ${route} shows localized staged count copy for 1, 2, and filtered IDs`, () => {
      const cases = [[["upl_one"], 1], [["upl_first", "upl_second"], 2], [[null, "", 0, "upl_first", "upl_second", false], 2]];
      for (const [uploadIds, count] of cases) {
        const raw = baseInput(route, { upload_ids: uploadIds });
        const before = clonePlain(raw);
        const { context, flowInput } = makeContext(route, raw);
        const { html } = renderRoute(locale, route, context);
        assert.deepEqual(flowInput, before);
        const fileInput = assertStagedCopy(html, route, locale, count, uploadIds.filter((v) => typeof v === "string" && v));
        assert.doesNotMatch(fileInput, /\sdisabled(?=[\s>])/);
      }
    });

    test(`${locale} ${route} omits staged span and -staged description when upload_ids absent or invalid`, () => {
      const invalids = [{}, { upload_ids: [] }, { upload_ids: ["", null, 0, false] }, { upload_ids: "upl_raw" }, { upload_ids: null }];
      for (const extra of invalids) {
        const raw = baseInput(route, extra);
        const before = clonePlain(raw);
        const hadKey = Object.hasOwn(raw, "upload_ids");
        const { context, flowInput } = makeContext(route, raw);
        const { html } = renderRoute(locale, route, context);
        assert.deepEqual(flowInput, before);
        assert.equal(Object.hasOwn(flowInput, "upload_ids"), hadKey);
        const { stagedId, describedBy, stagedSpans } = inspectFileControl(html, route);
        assert.equal(stagedSpans.length, 0);
        assert.equal(describedBy.includes(stagedId), false);
        assert.doesNotMatch(html, /portal-field-staged|-staged\b/);
        for (const descId of describedBy) assert.ok(html.includes(`id="${descId}"`));
        assert.equal(html.includes("upl_raw"), false);
      }
    });

    test(`${locale} ${route} keeps staged copy readable with disabled file input when blocked`, () => {
      const raw = baseInput(route, { upload_ids: ["upl_blocked"] });
      const before = clonePlain(raw);
      const { context, flowInput } = makeContext(route, raw, true);
      const { page, html } = renderRoute(locale, route, context);
      assert.equal(canAct(page, context), false);
      assert.ok(actionBlockReason(page, context).trim().length > 0);
      assert.deepEqual(flowInput, before);
      const fileInput = assertStagedCopy(html, route, locale, 1, ["upl_blocked"]);
      assert.match(fileInput, /\sdisabled(?=[\s>])/);
      assert.doesNotMatch(html, /\bfeature-confirm\b|<audio\b|<(?:a|button)\b[^>]*\bdownload\b/i);
      const scalars = route === "/voice/stt" ? ["source_language", "output_format"] : ["consent", "display_name"];
      for (const name of scalars) {
        const tag = html.match(new RegExp(`<(?:input|select)\\b[^>]*\\bid="portal-field-${name}"[^>]*>`))?.[0] || "";
        assert.ok(tag, `Missing scalar control ${name}`);
        assert.doesNotMatch(tag, /\sdisabled(?=[\s>])/);
      }
    });
  }
}
