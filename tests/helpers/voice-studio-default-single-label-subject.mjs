import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import vm from "node:vm";

const VAULT_ID = "00000000-0000-4000-8000-000000000001";

function replaceOnce(text, search, replacement) {
  const idx = text.indexOf(search);
  assert.notEqual(idx, -1, `missing anchor: ${search.slice(0, 60)}`);
  assert.equal(text.indexOf(search, idx + search.length), -1, `duplicate anchor: ${search.slice(0, 60)}`);
  return text.slice(0, idx) + replacement + text.slice(idx + search.length);
}
function applyExpectedEdits(baseLf, edits) {
  return edits.reduce((acc, edit) => replaceOnce(acc, edit.old, edit.new), baseLf);
}
function swapOnce(source, a, b) {
  const token = "__C02_DEFAULT_LABEL_SWAP_TOKEN__";
  assert.equal(source.includes(token), false);
  return replaceOnce(replaceOnce(replaceOnce(source, a, token), b, a), token, b);
}
function loadPortalHarness(locale, portalSource, i18nSource) {
  const noop = () => {};
  const document = {
    readyState: "loading", title: "", addEventListener: noop, querySelector: () => null,
    querySelectorAll: () => [], getElementById: () => null,
    documentElement: { lang: locale, setAttribute: noop, getAttribute: () => null, classList: { add: noop, remove: noop } },
    body: { classList: { add: noop, remove: noop, toggle: noop }, setAttribute: noop },
  };
  const window = {
    document, navigator: { language: locale, userAgent: "Owned C02 label QA" },
    location: { pathname: "/voice-studio/new", search: "", href: "https://unit.invalid/voice-studio/new", origin: "https://unit.invalid" },
    addEventListener: noop, dispatchEvent: noop, CustomEvent: function CustomEvent() {},
    matchMedia: () => ({ matches: false, addEventListener: noop }), localStorage: { getItem: () => null, setItem: noop },
  };
  const sandbox = vm.createContext({
    window, document, navigator: window.navigator, URL, URLSearchParams, Intl, console,
    setTimeout: noop, clearTimeout: noop, fetch: () => { throw new Error("No network in renderer tests"); },
  });
  vm.runInContext(i18nSource, sandbox, { filename: "portal-i18n.js" });
  const anchor = "  window.TOANAASPortal = Object.freeze({";
  assert.equal(portalSource.split(anchor).length, 2);
  const injected = "  window.__c02Harness = { renderPage, normalizeBootstrap, renderFields, voiceStudioVaultFields, voiceStudioVaultValues };\n";
  vm.runInContext(replaceOnce(portalSource, anchor, injected + anchor), sandbox, { filename: "portal.js" });
  window.TOANAASI18n.setLocale(locale, { emit: false });
  return { window, ...window.__c02Harness };
}
function splitFieldBlocks(html) {
  const prefix = '<div class="portal-fields">';
  assert.ok(html.startsWith(prefix) && html.endsWith("</div>"), "expected portal-fields wrapper");
  const inner = html.slice(prefix.length, -"</div>".length);
  const blocks = [];
  let depth = 0, start = 0, cursor = 0;
  for (const m of inner.matchAll(/<\/?div\b[^>]*>/g)) {
    if (depth === 0) {
      assert.equal(inner.slice(cursor, m.index), "", "unexpected content between field blocks");
      start = m.index;
    }
    depth += m[0].startsWith("</") ? -1 : 1;
    if (depth === 0) {
      blocks.push(inner.slice(start, m.index + m[0].length));
      cursor = m.index + m[0].length;
    }
  }
  assert.ok(depth === 0 && cursor === inner.length, "unbalanced field blocks");
  return blocks;
}
function extractLabelsFor(html, id) {
  const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`<label\\b[^>]*\\bfor="${escaped}"[^>]*>([\\s\\S]*?)</label>`, "g");
  return [...html.matchAll(re)].map((m) => ({
    openTag: m[0].slice(0, m[0].indexOf(">") + 1),
    text: m[1].replace(/<[^>]*>/g, ""),
  }));
}
function extractFieldBlockById(html, id) {
  const marker = `id="${id}"`;
  const idx = html.indexOf(marker);
  assert.ok(idx >= 0, `missing ${marker}`);
  assert.equal(html.indexOf(marker, idx + marker.length), -1, `duplicate ${marker}`);
  const start = html.lastIndexOf('<div class="portal-field', idx);
  assert.ok(start >= 0, `missing wrapper for ${id}`);
  let depth = 0;
  for (const m of html.slice(start).matchAll(/<\/?div\b[^>]*>/g)) {
    depth += m[0].startsWith("</") ? -1 : 1;
    if (depth === 0) {
      const end = start + m.index + m[0].length;
      return { start, end, block: html.slice(start, end) };
    }
  }
  throw new Error(`unclosed wrapper for ${id}`);
}
function makeRouteRaw(locale, route, isDefault, canWrite) {
  const vault = {
    id: VAULT_ID, title: "SYNTHETIC_C02_VAULT", vault_kind: "delivery_style", language: "vi",
    style_notes: "Synthetic direction note", style_excerpt: "Synthetic direction note",
    use_context: "Synthetic context", use_context_excerpt: "Synthetic context",
    consent_status: "not_required", consent_note: "", is_default: isDefault, tags: ["demo"],
    project_id: "", content_brief_id: "", state: "active", revision: 1,
    policy: { status: "ready" }, created_at: "2026-10-07",
  };
  return {
    path: route, interfaceLocale: locale,
    profile: { locale, displayName: "OWNED_PROFILE" },
    session: { authenticated: true, csrfToken: "synthetic-local-only" },
    voiceStudioEnabled: true, voiceStudioReadState: "ready",
    capabilities: { "voice-studio-view": true, "voice-vault-create": canWrite, "voice-vault-update": canWrite },
    voiceVaults: [vault],
    voiceVaultDetail: { vault, scripts: [], versions: [], events: [], references: {}, script_count: 0, script_limit: 250 },
  };
}
function measureNoIo(fn) {
  const origRead = fs.readFileSync, origHash = crypto.createHash, origExec = RegExp.prototype.exec;
  const counts = { reads: 0, hashes: 0, execs: 0 };
  fs.readFileSync = (...a) => { counts.reads += 1; return origRead.apply(fs, a); };
  crypto.createHash = (...a) => { counts.hashes += 1; return origHash.apply(crypto, a); };
  RegExp.prototype.exec = function (...a) { counts.execs += 1; return origExec.apply(this, a); };
  try { return { out: fn(), counts }; } finally {
    fs.readFileSync = origRead; crypto.createHash = origHash; RegExp.prototype.exec = origExec;
  }
}

const baseBlocksInner = (html) => html.slice('<div class="portal-fields">'.length, -"</div>".length);

export {
  VAULT_ID,
  replaceOnce,
  applyExpectedEdits,
  swapOnce,
  loadPortalHarness,
  splitFieldBlocks,
  extractLabelsFor,
  extractFieldBlockById,
  makeRouteRaw,
  measureNoIo,
  baseBlocksInner,
};
