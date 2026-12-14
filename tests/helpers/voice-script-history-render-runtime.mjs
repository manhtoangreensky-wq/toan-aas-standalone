import vm from "node:vm";
import {
  extractConstStatement,
  extractFunction,
  extractStatementAfter,
  resolveVerifiedSources
} from "./voice-script-history-source.mjs";

const PORTAL_RENDER_FUNCTIONS = [
  "portalI18n",
  "uiText",
  "safeText",
  "normalizePath",
  "validProjectId",
  "voiceStudioText",
  "validVoiceVaultId",
  "voiceStudioScriptKindLabel",
  "validVoiceHistoryRevision",
  "normalizeVoiceScriptHistory",
  "renderVoiceScriptHistorySlotInner",
  "renderVoiceScriptHistorySlot",
  "refreshVoiceScriptHistory"
];

const ALLOWED_BUTTON_SELECTOR = /^button((?:\[(?:data-portal-action|data-voice-script-history-offset)="[^"]*"\])*)(:not\(\[disabled\]\))?$/;

export function extractRenderSources(sourcesByFile) {
  const sources = resolveVerifiedSources(sourcesByFile);
  const i18nSrc = sources["static/portal/portal-i18n.js"];
  const portalSrc = sources["static/portal/portal.js"];
  const copyRowsDecl = extractConstStatement(i18nSrc, "VOICE_STUDIO_UI_COPY_ROWS");
  let regStart = i18nSrc.indexOf(copyRowsDecl) + copyRowsDecl.length;
  while (regStart < i18nSrc.length && /\s/.test(i18nSrc[regStart])) regStart += 1;
  const copyRegisterStmt = extractStatementAfter(i18nSrc, regStart);
  if (!copyRegisterStmt.startsWith('["vi", "en", "zh"].forEach(')) {
    throw new Error("Unexpected VOICE_STUDIO_UI_COPY_ROWS registration statement in portal-i18n.js");
  }
  const scriptKindsDecl = extractConstStatement(portalSrc, "VOICE_STUDIO_SCRIPT_KINDS");
  const functionsSource = PORTAL_RENDER_FUNCTIONS.map((name) => extractFunction(portalSrc, name)).join("\n\n");
  return Object.freeze({
    copyRowsDecl,
    copyRegisterStmt,
    scriptKindsDecl,
    functionsSource,
    extractedFunctions: Object.freeze([...PORTAL_RENDER_FUNCTIONS])
  });
}

function decodeEntities(value) {
  return String(value)
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function parseButtonAttributes(rawAttrs) {
  const attrs = {};
  const quotedRx = /([a-zA-Z0-9_-]+)="([^"]*)"/g;
  let m;
  while ((m = quotedRx.exec(rawAttrs)) !== null) {
    attrs[m[1]] = decodeEntities(m[2]);
  }
  const unquoted = rawAttrs.replace(quotedRx, " ");
  if (/\bdisabled\b/.test(unquoted)) attrs.disabled = "";
  return attrs;
}

export function createUnitDom(options = {}) {
  const writes = { html: [], focus: [], editor: [], scroll: [] };
  let activeElement = null;
  let hasMain = options.hasMain !== false;

  function parseButtons(html, ownerSlot) {
    const nodes = [];
    const rx = /<button\b([^>]*)>([\s\S]*?)<\/button>/g;
    let match;
    while ((match = rx.exec(html)) !== null) {
      const attrs = parseButtonAttributes(match[1]);
      const btn = {
        nodeType: 1,
        tagName: "button",
        textContent: decodeEntities(match[2]),
        getAttribute: (name) => (Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null),
        hasAttribute: (name) => Object.prototype.hasOwnProperty.call(attrs, name),
        focus(focusOpts) {
          activeElement = btn;
          writes.focus.push({
            slotId: ownerSlot.slotId,
            action: attrs["data-portal-action"] || "",
            offset: attrs["data-voice-script-history-offset"] || "",
            preventScroll: Boolean(focusOpts && focusOpts.preventScroll)
          });
        }
      };
      nodes.push(btn);
    }
    return nodes;
  }

  function createSlot(slotId, initAttrs = {}) {
    const attrs = { ...initAttrs, "data-voice-script-history-slot": initAttrs["data-voice-script-history-slot"] ?? initAttrs["data-voice-script-id"] ?? "" };
    let html = "";
    let buttons = [];
    const slot = {
      slotId,
      get buttons() { return buttons; },
      getAttribute: (name) => (Object.prototype.hasOwnProperty.call(attrs, name) ? attrs[name] : null),
      setAttributes(patch) { Object.assign(attrs, patch); },
      setInitialHtml(val) { html = String(val); buttons = parseButtons(html, slot); },
      get innerHTML() { return html; },
      set innerHTML(val) {
        html = String(val);
        buttons = parseButtons(html, slot);
        writes.html.push({ slotId, html });
      },
      contains: (node) => Boolean(node && (node === slot || buttons.includes(node))),
      querySelector(selector) {
        const parsed = ALLOWED_BUTTON_SELECTOR.exec(selector);
        if (!parsed) throw new Error(`Unsupported UNIT_ONLY slot selector: ${selector}`);
        const predicates = [];
        const predRx = /\[(data-portal-action|data-voice-script-history-offset)="([^"]*)"\]/g;
        let pm;
        while ((pm = predRx.exec(parsed[1])) !== null) predicates.push([pm[1], pm[2]]);
        const requireEnabled = Boolean(parsed[2]);
        return buttons.find((btn) =>
          predicates.every(([k, v]) => btn.getAttribute(k) === v) && (!requireEnabled || !btn.hasAttribute("disabled"))
        ) || null;
      }
    };
    return slot;
  }

  function createEditor(editorId) {
    let formHtml = "";
    let value = "";
    let selectionStart = 0;
    let selectionEnd = 0;
    let scrollTop = 0;
    const form = {
      id: `${editorId}-form`,
      get innerHTML() { return formHtml; },
      set innerHTML(v) { formHtml = String(v); writes.editor.push({ editorId, prop: "form.innerHTML", value: formHtml }); }
    };
    const input = {
      id: `${editorId}-input`,
      get value() { return value; },
      set value(v) { value = v; writes.editor.push({ editorId, prop: "value", value }); },
      get selectionStart() { return selectionStart; },
      set selectionStart(v) { selectionStart = v; writes.editor.push({ editorId, prop: "selectionStart", value: v }); },
      get selectionEnd() { return selectionEnd; },
      set selectionEnd(v) { selectionEnd = v; writes.editor.push({ editorId, prop: "selectionEnd", value: v }); },
      get scrollTop() { return scrollTop; },
      set scrollTop(v) { scrollTop = v; writes.scroll.push({ editorId, prop: "scrollTop", value: v }); },
      seed(init) {
        if ("value" in init) value = init.value;
        if ("selectionStart" in init) selectionStart = init.selectionStart;
        if ("selectionEnd" in init) selectionEnd = init.selectionEnd;
        if ("scrollTop" in init) scrollTop = init.scrollTop;
      },
      focus(focusOpts) {
        activeElement = input;
        writes.focus.push({ slotId: editorId, action: "editor-focus", preventScroll: Boolean(focusOpts && focusOpts.preventScroll) });
      }
    };
    return { form, input };
  }

  const slots = [createSlot("slot-0", options.slot0 || {}), createSlot("slot-1", options.slot1 || {})];
  const editors = [createEditor("editor-0"), createEditor("editor-1")];
  const main = {
    querySelectorAll(selector) {
      if (selector !== "[data-voice-script-history-slot]") {
        throw new Error(`Unsupported UNIT_ONLY main selector: ${selector}`);
      }
      return slots;
    }
  };
  const documentObj = {
    get activeElement() { return activeElement; },
    querySelector(selector) {
      if (selector !== "[data-portal-main]") throw new Error(`Unsupported UNIT_ONLY document selector: ${selector}`);
      return hasMain ? main : null;
    },
    createElement(tag) {
      if (tag !== "template") throw new Error(`Unsupported UNIT_ONLY createElement tag: ${tag}`);
      let tplHtml = "";
      return { get innerHTML() { return tplHtml; }, set innerHTML(v) { tplHtml = String(v); } };
    }
  };
  return {
    model: "UNIT_ONLY",
    document: documentObj,
    slots,
    editors,
    writes,
    get activeElement() { return activeElement; },
    setHasMain: (flag) => { hasMain = Boolean(flag); },
    resetWrites: () => { writes.html.length = 0; writes.focus.length = 0; writes.editor.length = 0; writes.scroll.length = 0; }
  };
}

export function createRenderHarness(options = {}) {
  const pieces = extractRenderSources(options.sources);
  const dom = createUnitDom(options.dom || {});
  let portalState = options.portalState;
  let locale = options.locale || "vi";
  let currentPath = options.path !== undefined
    ? options.path
    : (portalState && typeof portalState.path === "string" ? portalState.path : "/");

  const windowObj = {
    location: {
      get pathname() { return currentPath; },
      set pathname(next) { currentPath = next; }
    },
    get __TOAN_AAS_PORTAL__() { return portalState; },
    set __TOAN_AAS_PORTAL__(next) { portalState = next; }
  };
  const sandbox = {
    window: windowObj,
    document: dom.document,
    __getLocale: () => locale,
    encodeURIComponent, decodeURIComponent, Number, String, Boolean, Array, Object, Set, Map, RegExp, Math, Error
  };
  const vmContext = vm.createContext(sandbox);
  const scriptCode = [
    '"use strict";',
    "const MESSAGES = { vi: {}, en: {}, zh: {} };",
    pieces.copyRowsDecl,
    pieces.copyRegisterStmt,
    "const portalI18nHostStub = {",
    "  t(key, params) {",
    "    const table = MESSAGES[__getLocale()] || {};",
    "    const tpl = Object.prototype.hasOwnProperty.call(table, key) ? table[key] : '';",
    "    if (typeof tpl !== 'string' || !tpl) return '';",
    "    if (!params || typeof params !== 'object') return tpl;",
    "    return tpl.replace(/\\{(\\w+)\\}/g, (_, k) => Object.prototype.hasOwnProperty.call(params, k) ? String(params[k]) : '{' + k + '}');",
    "  }",
    "};",
    "window.TOANAASI18n = portalI18nHostStub;",
    pieces.scriptKindsDecl,
    pieces.functionsSource,
    "function getBootstrapHostStub() {",
    "  const raw = window.__TOAN_AAS_PORTAL__ && typeof window.__TOAN_AAS_PORTAL__ === 'object' ? window.__TOAN_AAS_PORTAL__ : {};",
    "  return { ...raw, voiceScriptHistory: normalizeVoiceScriptHistory(raw.voiceScriptHistory) };",
    "}",
    "function resolvePageHostStub(rawPath) {",
    "  const p = normalizePath(rawPath);",
    "  const m = /^\\/voice-studio\\/([^/]+)$/.exec(p);",
    "  const id = m && p !== '/voice-studio/new' && p !== '/voice-studio/direction-composer' && validVoiceVaultId(m[1]) ? m[1] : '';",
    "  return { path: p, routePath: p, recordId: id };",
    "}",
    "const getBootstrap = getBootstrapHostStub;",
    "const resolvePage = resolvePageHostStub;",
    "globalThis.__renderBridge = { normalizeVoiceScriptHistory, renderVoiceScriptHistorySlotInner, renderVoiceScriptHistorySlot, refreshVoiceScriptHistory, voiceStudioText, safeText };"
  ].join("\n");
  vm.runInContext(scriptCode, vmContext, { filename: "extracted-portal-render.vm.js" });
  const bridge = vmContext.__renderBridge;

  return {
    domModel: "UNIT_ONLY",
    stubBoundaries: Object.freeze(["getBootstrapHostStub", "resolvePageHostStub", "portalI18nHostStub"]),
    extractedFunctions: pieces.extractedFunctions,
    dom,
    normalizeVoiceScriptHistory: (...a) => bridge.normalizeVoiceScriptHistory(...a),
    renderVoiceScriptHistorySlotInner: (...a) => bridge.renderVoiceScriptHistorySlotInner(...a),
    renderVoiceScriptHistorySlot: (...a) => bridge.renderVoiceScriptHistorySlot(...a),
    refreshVoiceScriptHistory: (...a) => bridge.refreshVoiceScriptHistory(...a),
    voiceStudioText: (...a) => bridge.voiceStudioText(...a),
    safeText: (...a) => bridge.safeText(...a),
    getLocale: () => locale,
    setLocale: (next) => { locale = next; },
    getPortalState: () => portalState,
    setPortalState: (next) => { portalState = next; },
    setPath: (next) => {
      currentPath = next;
      if (portalState && typeof portalState === "object" && "path" in portalState) {
        portalState = { ...portalState, path: next };
      }
    }
  };
}
