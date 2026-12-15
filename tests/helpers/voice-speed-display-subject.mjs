import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const PORTAL_I18N_URL = new URL("../../static/portal/portal-i18n.js", import.meta.url);
const PORTAL_JS_URL = new URL("../../static/portal/portal.js", import.meta.url);

const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&#39;": "'", "&quot;": '"' };

export const normalize = (value) => JSON.parse(JSON.stringify(value));
export const decodeHtml = (value) => value.replace(/&(?:amp|lt|gt|#39|quot);/g, (match) => ENTITIES[match]);

function sliceBetween(source, startMarker, endMarker, fromIndex = 0) {
  const start = source.indexOf(startMarker, fromIndex);
  assert.notEqual(start, -1, `Missing start marker: ${startMarker}`);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, `Missing end marker: ${endMarker}`);
  return source.slice(start, end);
}

/**
 * Load fresh VM instances of portal i18n, voice definitions, voice mapper,
 * renderFields, and safeText from the physical portal source files.
 */
export function loadVoiceSpeedSubject() {
  const i18nSource = fs.readFileSync(PORTAL_I18N_URL, "utf8");
  const portalSource = fs.readFileSync(PORTAL_JS_URL, "utf8");

  const i18nSandbox = { console };
  Object.assign(i18nSandbox, { window: i18nSandbox, globalThis: i18nSandbox, self: i18nSandbox });
  vm.runInNewContext(i18nSource, i18nSandbox);
  const i18n = i18nSandbox.TOANAASI18n;
  assert.ok(i18n && typeof i18n.setLocale === "function" && typeof i18n.t === "function");

  const voiceCloneIdx = portalSource.indexOf("    voiceClone:");
  assert.notEqual(voiceCloneIdx, -1, "Missing voiceClone marker");
  const voiceStartIdx = portalSource.lastIndexOf("    voice: [", voiceCloneIdx);
  assert.notEqual(voiceStartIdx, -1, "Missing voice marker");
  const voiceDefsSlice = portalSource.slice(voiceStartIdx, voiceCloneIdx);

  const i18nHelpers = sliceBetween(
    portalSource,
    "  function portalI18n() {",
    "  // Public access copy is fixed presentation chrome.",
  );
  const safeTextSlice = sliceBetween(portalSource, "  function safeText(", "  function normalizePath(");
  const voiceUiSlice = sliceBetween(
    portalSource,
    "  function voiceUiText(",
    "  function synchronizeVoiceWorkspaceDraftSession(",
  );
  const renderFieldsSlice = sliceBetween(portalSource, "  function renderFields(", "  function statusMessage(");

  const formCardIdx = portalSource.indexOf("  function renderFormCard(");
  assert.notEqual(formCardIdx, -1, "Missing renderFormCard");
  const branchIdx = portalSource.indexOf("    if (voiceTask) {", formCardIdx);
  assert.notEqual(branchIdx, -1, "Missing voiceTask branch");
  const orderedIdx = portalSource.indexOf("      const orderedFields =", branchIdx);
  assert.notEqual(orderedIdx, -1, "Missing orderedFields marker");
  const mapperStart = portalSource.indexOf("      const fields = page.fields.map(", branchIdx);
  assert.ok(mapperStart !== -1 && mapperStart < orderedIdx, "Missing Voice mapper slice");
  const voiceMapperSlice = portalSource.slice(mapperStart, orderedIdx);

  const sandbox = { console, window: { TOANAASI18n: i18n } };
  vm.createContext(sandbox);
  const voiceDefs = vm.runInContext(`({\n${voiceDefsSlice}\n})`, sandbox);
  const mapperFn = `function mapVoiceFields(page, context = {}, enabled = true) {\n${voiceMapperSlice}\n  return fields;\n}`;
  vm.runInContext([i18nHelpers, safeTextSlice, voiceUiSlice, renderFieldsSlice, mapperFn].join("\n\n"), sandbox);

  return {
    i18n,
    voiceDefs,
    map: sandbox.mapVoiceFields,
    render: sandbox.renderFields,
    safeText: sandbox.safeText,
  };
}

/** Read and decode a named HTML attribute from an element attribute string. */
export function getAttr(attrs, name) {
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = attrs.match(new RegExp(`(?:^|\\s)${escaped}="([^"]*)"`));
  return match ? decodeHtml(match[1]) : null;
}

/** Check whether a boolean HTML attribute flag is present outside quoted values. */
export function hasFlag(attrs, flag) {
  const bare = attrs.replace(/(?:^|\s)[a-zA-Z0-9_:-]+="[^"]*"/g, " ");
  const escaped = flag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|\\s)${escaped}(?=\\s|$)`).test(bare);
}

/** Collect all rendered elements with a `name` attribute (optionally filtered). */
export function findNamed(html, targetName) {
  const out = [];
  for (const [, tag, attrs] of html.matchAll(/<([a-z]+)\b([^>]*)>/g)) {
    const name = getAttr(attrs, "name");
    if (targetName === undefined ? name !== null : name === targetName) out.push({ tag, attrs, name });
  }
  return out;
}

/** Return all preset select elements matching `data-portal-field-preset`. */
export function findPresetSelects(html, fieldName) {
  const found = [];
  for (const [, attrs, body] of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/g)) {
    if (getAttr(attrs, "data-portal-field-preset") !== fieldName) continue;
    const options = [...body.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/g)].map((opt) => ({
      attrs: opt[1],
      value: getAttr(opt[1], "value"),
      selected: hasFlag(opt[1], "selected"),
      disabled: hasFlag(opt[1], "disabled"),
      dynamic: getAttr(opt[1], "data-portal-preset-dynamic"),
      label: decodeHtml(opt[2]),
      rawLabel: opt[2],
    }));
    found.push({ attrs, options });
  }
  return found;
}

/** Assert and return the single preset select element for `fieldName`. */
export function findPresetSelect(html, fieldName) {
  const found = findPresetSelects(html, fieldName);
  assert.equal(found.length, 1, `Expected 1 preset select for ${fieldName}, found ${found.length}`);
  return found[0];
}
