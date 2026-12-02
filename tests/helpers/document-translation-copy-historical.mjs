// Finite, immutable old-test input only. Never loaded by the application.
import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {logoutLocaleHistoricalSource} from "./logout-locale-historical.mjs";
import {publicAuthNaturalHistoricalSource} from "./public-auth-natural-historical.mjs";
import {authToggleContrastHistoricalSource} from "./auth-toggle-contrast-historical.mjs";
import {voiceSpeedPresetLocaleHistoricalSource} from "./voice-speed-preset-locale-historical.mjs";
import {voiceNaturalGuidanceHistoricalSource, voiceNaturalGuidanceHistoricalSnapshot} from "./voice-natural-guidance-historical.mjs";
import {voiceLibraryNaturalHistoricalSource, voiceLibraryNaturalHistoricalSnapshot} from "./voice-library-natural-guidance-historical.mjs";
import {voiceStepsNaturalHistoricalSource, voiceStepsNaturalHistoricalSnapshot} from "./voice-steps-natural-guidance-historical.mjs";
import {voiceUploadSelectionHistoricalSource} from "./voice-upload-selection-historical.mjs";
import {voiceFlowNaturalHistoricalSource, voiceFlowNaturalHistoricalSnapshot} from "./voice-flow-natural-guidance-historical.mjs";

const fail = "Unreviewed document translation history";
const sha = value => createHash("sha256").update(value).digest("hex");
const raw = fs.readFileSync(new URL("../fixtures/document-translation-copy-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
assert.equal(sha(raw), "fe434bfbbad60524f1474eb453dfae5fd56072eae0e1692095c7b959eca70c03", fail + " fixture");
const fixture = JSON.parse(raw);
assert.equal(fixture.base_sha, "70a8fe9fd96005e034e5923588ddc6f63961340a");
assert.equal(fixture.records.length, 21);
assert.equal(fixture.values.length, 158);
assert.equal(new Set(fixture.values.map(row => row.key)).size, 158);
for (const row of fixture.records) {
  assert.equal(sha(row.before), row.before_sha256, fail + " before");
  assert.equal(sha(row.after), row.after_sha256, fail + " after");
}
const owned = new Map(fixture.values.map(row => [row.key, row]));
export function documentTranslationHistoricalSource(source, file) {
  assert.equal(typeof source, "string");
  source = voiceUploadSelectionHistoricalSource(source, file);
  source = voiceFlowNaturalHistoricalSource(source, file);
  source = voiceStepsNaturalHistoricalSource(source, file);
  source = voiceLibraryNaturalHistoricalSource(source, file);
  source = voiceNaturalGuidanceHistoricalSource(source, file);
  source = voiceSpeedPresetLocaleHistoricalSource(source, file);
  source = authToggleContrastHistoricalSource(source, file);
  source = publicAuthNaturalHistoricalSource(source, file);
  source = logoutLocaleHistoricalSource(source, file);
  const rows = fixture.records.filter(row => row.file === file);
  if (!rows.length) return source;
  const active = rows.some(row => source.includes(row.after)) || (file.endsWith("portal.js")
    ? /docTranslate[.(]|docTranslate(?:Task|Text|StateLabel|ResultLabel|FieldFallbacks)|renderDoc(?:ument)?Translate|portal-document-translate|field\.stagedHelpKey/.test(source)
    : file.endsWith("portal-i18n.js") ? source.includes('"docTranslate.')
      : source.includes(".portal-page.portal-document-translate"));
  if (!active) return source;
  const ending = source.includes("\r\n") ? "\r\n" : "\n";
  for (const row of [...rows].reverse()) {
    const after = row.after.replace(/\n/g, ending), before = row.before.replace(/\n/g, ending);
    assert.equal(source.split(after).length - 1, 1, fail + " missing, altered or duplicate record");
    source = source.replace(after, () => before);
  }
  return source;
}
export function documentTranslationHistoricalSnapshot(entries, locale) {
  assert(Array.isArray(entries) && ["vi", "en", "zh"].includes(locale));
  entries = voiceFlowNaturalHistoricalSnapshot(entries, locale);
  entries = voiceStepsNaturalHistoricalSnapshot(entries, locale);
  entries = voiceLibraryNaturalHistoricalSnapshot(entries, locale);
  entries = voiceNaturalGuidanceHistoricalSnapshot(entries, locale);
  const found = entries.filter(row => Array.isArray(row) && owned.has(row[0]));
  if (!found.length) return entries;
  assert.equal(found.length, 158, fail + " incomplete values");
  assert.equal(new Set(found.map(row => row[0])).size, 158, fail + " duplicate values");
  for (const [key, value] of found) assert.equal(value, owned.get(key).after[locale], fail + " changed value");
  return entries.filter(row => !owned.has(row[0]));
}
