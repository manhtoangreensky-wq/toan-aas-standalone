// One approved CSS inverse for old tests only; current native tests read raw CSS.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {responsiveA11y5aHistoricalSource} from "./responsive-a11y-5a-historical.mjs";
const fail = "Unreviewed auth toggle contrast history";
const raw = fs.readFileSync(new URL("../fixtures/auth-toggle-contrast-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(createHash("sha256").update(raw).digest("hex"), "9fdc2800e70bbbb4038ee4a1234f7897a062463d3664f7023bfae96daa365ea5", fail + " fixture");
const fixture = JSON.parse(raw);
assert.equal(fixture.base_sha, "04ff62e27584239eb1e9d527f36f9bf825607f7e");
assert.equal(fixture.file, "static/portal/portal-theme.css");
const voiceBefore = ":root .portal-feature-workspace--voice-task :is(.portal-field-help, .portal-form-note) { color: var(--portal-muted); }";
const voiceBlock = [
  ':root .portal-feature-workspace--voice-task form:is([data-portal-route="/voice/stt"], [data-portal-route="/voice/clone"]) .portal-field-staged {',
  "  color: var(--portal-ink);",
  "  font-size: 14px;",
  "  line-height: 1.6;",
  "}"
].join("\n");
const voiceAfter = voiceBefore + "\n" + voiceBlock;
const voiceMarker = /(?:\.portal-feature-workspace--voice-task[^\n{}]*(?:form:is\(|\.portal-field-staged)|form:is\(\[data-portal-route="\/voice\/stt"\],\s*\[data-portal-route="\/voice\/clone"\]\)[^\n{}]*\.portal-field-staged)/g;
const mobileBefore = ".portal-voice-studio :is(input, textarea)::placeholder { color: var(--portal-muted); opacity: 1; }";
const mobileBlock = [
  "@media (max-width: 700px) {",
  "  .portal-page:is(.portal-voice-studio, .portal-voice-studio-detail) :is(.portal-input, .portal-select, .portal-textarea) {",
  "    font-size: 16px;",
  "  }",
  "}"
].join("\n");
const mobileAfter = mobileBefore + "\n" + mobileBlock;
const mobileMarker = new RegExp(
  "(?:" +
    "@media[^{};]*\\{(?:" +
      '[^{};]*(?:\\.portal-voice(?:-(?:studio(?:-detail)?|list|new|other|task))?(?![A-Za-z0-9_-])|data-portal-route=["\']?/voice/)[^{};]*(?:\\.portal-(?:input|select|textarea)(?![A-Za-z0-9_-])|:is\\([^{};]*(?:\\binput\\b|\\bselect\\b|\\btextarea\\b)[^{};]*\\)(?!::placeholder))' +
      "|[^{};]*\\.portal-page[^\\s{};]*(?:\\.portal-voice-studio(?:-detail)?(?![A-Za-z0-9_-])|:(?:is|where)\\([^{};]*\\.portal-voice-studio(?:-detail)?(?![A-Za-z0-9_-])[^{};]*\\))[^{};]*\\{[^}]*font-size\\s*:\\s*16px\\b" +
      "|\\s*(?:\\.portal-page\\s+|:root\\s+(?:\\.portal-page\\s+)?)?:is\\([^{};]*\\.portal-(?:input|select|textarea)(?![A-Za-z0-9_-])[^{};]*\\)[^{};]*\\{[^}]*font-size\\s*:\\s*16px\\b" +
    ")" +
    "|\\.portal-voice-studio :is\\(input, textarea\\)::placeholder \\{ color: var\\(--portal-muted\\); opacity: 1; \\}\\r?\\n[ \\t]*(?:\\.portal-page[^\\s\\r\\n{};]*\\s*)?(?:\\.portal-voice-studio(?:-detail)?(?![A-Za-z0-9_-])|:(?:is|where)\\([^\\r\\n{}]*\\.portal-voice-studio(?:-detail)?(?![A-Za-z0-9_-])[^\\r\\n{}]*\\))[^\\r\\n{}]*:is\\([^\\r\\n{}]*(?:\\.portal-(?:input|select|textarea)(?![A-Za-z0-9_-])|\\b(?:input|select|textarea)\\b)[^\\r\\n{}]*\\)(?!::placeholder)[^{};]*\\{[^}]*font-size\\s*:" +
    "|(?:\\.portal-page[^\\s\\r\\n{};]*\\s*)?(?:\\.portal-voice-studio(?:-detail)?(?![A-Za-z0-9_-])|:(?:is|where)\\([^\\r\\n{}]*\\.portal-voice-studio(?:-detail)?(?![A-Za-z0-9_-])[^\\r\\n{}]*\\))[^\\r\\n{}]*:is\\([^\\r\\n{}]*(?:\\.portal-(?:input|select|textarea)(?![A-Za-z0-9_-])|\\b(?:input|select|textarea)\\b)[^\\r\\n{}]*\\)(?!::placeholder)[^{};]*\\{[^}]*font-size\\s*:\\s*16px\\b" +
  ")",
  "g"
);
const countMatches = (text, re) => (text.match(re) || []).length;
const musicBefore = [
  ".portal-page.portal-music-directions :is(.portal-music-directions-preset-cue, .portal-music-directions-guard-list em, .portal-music-directions-meta span, .portal-music-directions-index, .portal-music-directions-list-head em),",
  ".portal-page.portal-sfx-cue-sheet :is(.portal-sfx-cue-sheet-preset-cue, .portal-sfx-cue-sheet-guard-list em, .portal-sfx-cue-sheet-meta span, .portal-sfx-cue-sheet-index, .portal-sfx-cue-sheet-list-head em) {",
  "  border-color: color-mix(in srgb, var(--portal-brand) 32%, var(--portal-border));",
  "  background: color-mix(in srgb, var(--portal-brand) 10%, var(--portal-surface-light));",
  "  color: var(--portal-action);",
  "}"
].join("\n");
const musicBlock = [
  ":root .portal-page.portal-music-directions .portal-music-directions-preset-cue,",
  ":root .portal-page.portal-sfx-cue-sheet .portal-sfx-cue-sheet-preset-cue {",
  "  color: var(--portal-ink);",
  "  font-size: 12px;",
  "}"
].join("\n");
const musicAfter = musicBefore + "\n\n" + musicBlock;
const musicMarker = /(?:(?<!:is\()\.portal-(?:music-directions|sfx-cue-sheet)-preset-cue(?![A-Za-z0-9_-])|:is\(\.portal-(?:music-directions|sfx-cue-sheet)-preset-cue(?![A-Za-z0-9_-])(?!\s*,\s*\.portal-(?:music-directions|sfx-cue-sheet)-guard-list(?![A-Za-z0-9_-])))/g;
function hasZeroCssBraceDepth(source, limit) {
  let depth = 0;
  let quote = "";
  for (let i = 0; i < limit; i++) {
    const ch = source[i];
    if (quote) {
      if (ch === "\\") i++;
      else if (ch === quote) quote = "";
    } else if (ch === "\\") {
      if (i + 1 >= limit) return false;
      i++;
    } else if (ch === "/" && source[i + 1] === "*") {
      const end = source.indexOf("*/", i + 2);
      if (end === -1 || end + 1 >= limit) return false;
      i = end + 1;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === "{") {
      depth++;
    } else if (ch === "}") {
      if (depth === 0) return false;
      depth--;
    }
  }
  return depth === 0 && !quote;
}
export function musicPresetCueHistoricalSource(source, file) {
  assert.equal(typeof source, "string", fail);
  if (file !== fixture.file) return source;
  source = responsiveA11y5aHistoricalSource(source, file);
  if (countMatches(source, musicMarker) === 0) return source;
  const musicVersions = [musicAfter, musicAfter.replace(/\n/g, "\r\n")];
  assert.equal(musicVersions.reduce((count, version) => count + source.split(version).length - 1, 0), 1, fail + " music");
  const matchedMusic = musicVersions.find(version => source.includes(version));
  assert.equal(hasZeroCssBraceDepth(source, source.indexOf(matchedMusic)), true, fail + " music scope");
  const result = source.replace(matchedMusic, () => matchedMusic.includes("\r\n") ? musicBefore.replace(/\n/g, "\r\n") : musicBefore);
  assert.equal(countMatches(result, musicMarker), 0, fail + " music residual");
  return result;
}
export function authToggleContrastHistoricalSource(source, file) {
  assert.equal(typeof source, "string", fail);
  if (file !== fixture.file) return source;
  let result = musicPresetCueHistoricalSource(source, file);
  let mobileEnding = null;
  if (countMatches(result, mobileMarker) > 0) {
    assert.equal(countMatches(result, mobileMarker), 1, fail + " mobile marker");
    const mobileVersions = [mobileAfter, mobileAfter.replace(/\n/g, "\r\n")];
    assert.equal(mobileVersions.reduce((count, version) => count + result.split(version).length - 1, 0), 1, fail + " mobile");
    const matchedMobile = mobileVersions.find(version => result.includes(version));
    mobileEnding = matchedMobile.includes("\r\n") ? "\r\n" : "\n";
    result = result.replace(matchedMobile, () => mobileBefore);
    assert.equal(countMatches(result, mobileMarker), 0, fail + " mobile residual");
  }
  let voiceEnding = null;
  if (countMatches(result, voiceMarker) > 0) {
    assert.equal(countMatches(result, voiceMarker), 1, fail + " voice marker");
    const voiceVersions = [voiceAfter, voiceAfter.replace(/\n/g, "\r\n")];
    assert.equal(voiceVersions.reduce((count, version) => count + result.split(version).length - 1, 0), 1, fail + " voice");
    const matchedVoice = voiceVersions.find(version => result.includes(version));
    voiceEnding = matchedVoice.includes("\r\n") ? "\r\n" : "\n";
    if (mobileEnding !== null) assert.equal(voiceEnding, mobileEnding, fail + " mixed eol");
    result = result.replace(matchedVoice, () => voiceBefore);
    assert.equal(countMatches(result, voiceMarker), 0, fail + " voice residual");
  }
  if (!result.includes(fixture.marker)) return result;
  const versions = [fixture.after, fixture.after.replace(/\n/g, "\r\n")];
  assert.equal(versions.reduce((count, version) => count + result.split(version).length - 1, 0), 1, fail);
  assert.equal(result.split(fixture.marker).length - 1, 1, fail + " marker");
  const after = versions.find(version => result.includes(version));
  const priorEnding = voiceEnding ?? mobileEnding;
  if (priorEnding !== null) assert.equal(after.includes("\r\n") ? "\r\n" : "\n", priorEnding, fail + " mixed eol");
  return result.replace(after, () => fixture.before.replace(/\n/g, after.includes("\r\n") ? "\r\n" : "\n"));
}
