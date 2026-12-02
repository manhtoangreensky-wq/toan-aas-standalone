import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import {fileURLToPath} from "node:url";
import {execFileSync} from "node:child_process";
import {voiceSpeedPresetLocaleHistoricalSource} from "./voice-speed-preset-locale-historical.mjs";
import {voiceNaturalGuidanceHistoricalSource} from "./voice-natural-guidance-historical.mjs";
import {voiceLibraryNaturalHistoricalSource} from "./voice-library-natural-guidance-historical.mjs";
import {voiceStepsNaturalHistoricalSource} from "./voice-steps-natural-guidance-historical.mjs";
import {voiceUploadSelectionHistoricalSource} from "./voice-upload-selection-historical.mjs";
import {voiceFlowNaturalHistoricalSource} from "./voice-flow-natural-guidance-historical.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
export const documentTranslationBase = "70a8fe9fd96005e034e5923588ddc6f63961340a";
const files = ["static/portal/portal-i18n.js", "static/portal/portal.js"];
// A proposal directory is optional only for coordinator-side pre-integration
// checks. Without this explicit test environment variable, read repo app files;
// both paths peel only the pinned Voice speed preset labelKey adapter postimage.
const candidateDirectory = process.env.DOCUMENT_TRANSLATION_SOURCE_DIR || "";
const current = files.map(file => voiceSpeedPresetLocaleHistoricalSource(
  voiceNaturalGuidanceHistoricalSource(
    voiceLibraryNaturalHistoricalSource(
      voiceStepsNaturalHistoricalSource(
        voiceFlowNaturalHistoricalSource(
          voiceUploadSelectionHistoricalSource(
            fs.readFileSync(candidateDirectory
              ? path.join(candidateDirectory, path.basename(file)) : path.join(root, file), "utf8"),
            file),
          file),
        file),
      file),
    file),
  file));
let previous;
export const documentTranslationRoute = "/documents/translate";
export const customerDocumentText = 'Khách ghi QA media studio metadata <img src=x onerror="1"> Facebook TikTok';
export const plainDocumentText = html => String(html).replace(/<svg\b[\s\S]*?<\/svg>/g, " ")
  .replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
export const documentEscape = text => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;")
  .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");

export function documentTranslationRuntime(locale, {baseline = false, route = documentTranslationRoute, draftId = ""} = {}) {
  const sources = baseline ? (previous ||= files.map(file => execFileSync("git",
    ["show", `${documentTranslationBase}:${file}`], {cwd: root, encoding: "utf8", maxBuffer: 30e6}))) : current;
  const noop = () => {}, network = [];
  const document = {readyState: "loading", addEventListener: noop, querySelector: () => null,
    querySelectorAll: () => [], getElementById: () => null,
    documentElement: {lang: locale, setAttribute: noop, getAttribute: () => null, classList: {add: noop, remove: noop}},
    body: {classList: {add: noop, remove: noop, toggle: noop}, setAttribute: noop}};
  const window = {document, navigator: {language: locale, userAgent: "Document translation check"},
    location: {pathname: route, search: "", href: "https://unit.invalid" + route, origin: "https://unit.invalid"},
    addEventListener: noop, dispatchEvent: noop, CustomEvent: function () {},
    matchMedia: () => ({matches: false, addEventListener: noop}),
    localStorage: {getItem: () => null}, sessionStorage: {getItem: () => null}};
  const box = vm.createContext({window, document, navigator: window.navigator, URL, URLSearchParams, Intl,
    console, setTimeout: () => 0, clearTimeout: noop, fetch: (...args) => {
      network.push(args); throw Error("External calls forbidden in document wording check");
    }});
  vm.runInContext(sources[0], box);
  window.TOANAASI18n.setLocale(locale, {emit: false});
  const anchor = "  window.TOANAASPortal = Object.freeze({";
  assert.equal(sources[1].split(anchor).length - 1, 1);
  vm.runInContext(sources[1].replace(anchor,
    "  window.__documentTranslation={renderPage,normalizeBootstrap,documentTitle,transientWorkspaceDraftIds};\n" + anchor), box);
  if (draftId) window.__documentTranslation.transientWorkspaceDraftIds.set(route, draftId);
  return {network, messages: window.TOANAASI18n.messages, render(raw = {}) {
    const snapshot = JSON.stringify(raw), api = window.__documentTranslation;
    const context = api.normalizeBootstrap({path: route, interfaceLocale: locale,
      profile: {locale, displayName: "CustomerName"}, session: {authenticated: true, csrfToken: "synthetic-only"}, ...raw});
    const page = window.TOANAASPortal.resolvePage(route);
    const html = api.renderPage(page, context);
    assert.equal(JSON.stringify(raw), snapshot, "Rendering must not mutate input or customer data");
    return {html, context: JSON.parse(JSON.stringify(context)), title: api.documentTitle(page, context)};
  }};
}

export function documentTranslationControls(html) {
  return [...html.matchAll(/<(?:form|button|input|textarea|select|option|a)\b[^>]*>/g)]
    .map(match => match[0].replace(/\b(?:placeholder|aria-label|title|data-portal-confirm)="[^"]*"/g, 'copy="__text__"'));
}
