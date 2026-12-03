// One approved CSS inverse for old tests only; current native tests read raw CSS.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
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
const countMatches = (text, re) => (text.match(re) || []).length;
export function authToggleContrastHistoricalSource(source, file) {
  assert.equal(typeof source, "string", fail);
  if (file !== fixture.file) return source;
  let result = source;
  let voiceEnding = null;
  if (countMatches(result, voiceMarker) > 0) {
    assert.equal(countMatches(result, voiceMarker), 1, fail + " voice marker");
    const voiceVersions = [voiceAfter, voiceAfter.replace(/\n/g, "\r\n")];
    assert.equal(voiceVersions.reduce((count, version) => count + result.split(version).length - 1, 0), 1, fail + " voice");
    const matchedVoice = voiceVersions.find(version => result.includes(version));
    voiceEnding = matchedVoice.includes("\r\n") ? "\r\n" : "\n";
    result = result.replace(matchedVoice, () => voiceBefore);
    assert.equal(countMatches(result, voiceMarker), 0, fail + " voice residual");
  }
  if (!result.includes(fixture.marker)) return result;
  const versions = [fixture.after, fixture.after.replace(/\n/g, "\r\n")];
  assert.equal(versions.reduce((count, version) => count + result.split(version).length - 1, 0), 1, fail);
  assert.equal(result.split(fixture.marker).length - 1, 1, fail + " marker");
  const after = versions.find(version => result.includes(version));
  if (voiceEnding !== null) assert.equal(after.includes("\r\n") ? "\r\n" : "\n", voiceEnding, fail + " mixed eol");
  return result.replace(after, () => fixture.before.replace(/\n/g, after.includes("\r\n") ? "\r\n" : "\n"));
}
