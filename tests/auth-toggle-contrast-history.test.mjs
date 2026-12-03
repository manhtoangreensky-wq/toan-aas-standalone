import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {authToggleContrastHistoricalSource as inverse} from "./helpers/auth-toggle-contrast-historical.mjs";
const fixture = JSON.parse(fs.readFileSync(new URL("./fixtures/auth-toggle-contrast-history.json", import.meta.url), "utf8"));
const file = "static/portal/portal-theme.css", fail = /Unreviewed auth toggle contrast history/;
const before = execFileSync("git", ["show", "04ff62e27584239eb1e9d527f36f9bf825607f7e:" + file],
  {encoding: "utf8", maxBuffer: 8e6}).replace(/\r\n/g, "\n");
const after = fs.readFileSync(new URL("../" + file, import.meta.url), "utf8").replace(/\r\n/g, "\n");
const voiceBefore = ":root .portal-feature-workspace--voice-task :is(.portal-field-help, .portal-form-note) { color: var(--portal-muted); }";
const voiceBlock = [
  ':root .portal-feature-workspace--voice-task form:is([data-portal-route="/voice/stt"], [data-portal-route="/voice/clone"]) .portal-field-staged {',
  "  color: var(--portal-ink);",
  "  font-size: 14px;",
  "  line-height: 1.6;",
  "}"
].join("\n");
const voiceAfter = voiceBefore + "\n" + voiceBlock;
const mobileBefore = ".portal-voice-studio :is(input, textarea)::placeholder { color: var(--portal-muted); opacity: 1; }";
const mobileBlock = [
  "@media (max-width: 700px) {",
  "  .portal-page:is(.portal-voice-studio, .portal-voice-studio-detail) :is(.portal-input, .portal-select, .portal-textarea) {",
  "    font-size: 16px;",
  "  }",
  "}"
].join("\n");
const mobileAfter = mobileBefore + "\n" + mobileBlock;
test("only the approved pair and Voice staged notice reconstruct actual committed CSS and remain idempotent", () => {
  assert.equal(before.split(fixture.before).length - 1, 1);
  assert.equal(before.split(voiceBefore).length - 1, 1);
  assert.equal(before.includes(voiceBlock), false);
  assert.equal(before.split(mobileBefore).length - 1, 1);
  assert.equal(before.includes(mobileBlock), false);
  const css05A = before.replace(fixture.before, () => fixture.after).replace(voiceBefore, () => voiceAfter);
  assert.equal(after, css05A.replace(mobileBefore, () => mobileAfter));
  assert.equal(inverse(after, file), before);
  assert.equal(inverse(css05A, file), before);
  assert.equal(inverse(before.replace(mobileBefore, () => mobileAfter), file), before);
  assert.equal(inverse(before, file), before);
  assert.equal(inverse(inverse(after, file), file), before);
});
for (const ending of ["\n", "\r\n"]) {
  const eol = value => value.replace(/\n/g, ending), otherEnding = ending === "\n" ? "\r\n" : "\n";
  const source = eol(after), previous = eol(before), owned = eol(fixture.after);
  const voiceOwned = eol(voiceBlock), voiceOwnedAfter = eol(voiceAfter), voiceAnchor = eol(voiceBefore);
  const mobileOwned = eol(mobileBlock), mobileOwnedAfter = eol(mobileAfter), mobileAnchor = eol(mobileBefore);
  test(JSON.stringify(ending) + ": retain unknown prefix, suffix and interior bytes", () => {
    const prefix = "/* CUSTOMER α 客户 */\r\n", suffix = "\n/* EXTRA */";
    assert.equal(inverse(prefix + source + suffix, file), prefix + previous + suffix);
    const anchor = "/* U01.A:", inserted = "/* CUSTOMER */\r\n";
    assert.equal(inverse(source.replace(anchor, inserted + anchor), file), previous.replace(anchor, inserted + anchor));
    const unrelatedMobile = eol("@media (max-width: 700px) {\n  .portal-page.portal-document-translate :is(.portal-input, .portal-select, .portal-textarea) {\n    font-size: 16px;\n  }\n}");
    assert.equal(inverse(source.replace(mobileOwnedAfter, () => mobileOwnedAfter + ending + unrelatedMobile), file), previous.replace(mobileAnchor, () => mobileAnchor + ending + unrelatedMobile));
  });
  for (const [kind, damaged] of Object.entries({
    changed: source.replace(owned, () => owned.replace("--portal-ink", "--unapproved-ink")),
    duplicate: source + ending + owned,
    partial: source.replace(owned, () => owned.slice(0, -8)),
    mixedDuplicate: source + ending + fixture.after.replace(/\n/g, otherEnding),
    voiceChanged: source.replace(voiceOwned, () => voiceOwned.replace("--portal-ink", "--unapproved-ink")),
    voiceChangedRoute: source.replace(voiceOwned, () => voiceOwned.replace("/voice/stt", "/voice/other")),
    voiceDuplicate: source + ending + voiceOwned,
    voicePartial: source.replace(voiceOwned, () => voiceOwned.slice(0, -8)),
    voiceMixedDuplicate: source + ending + voiceBlock.replace(/\n/g, otherEnding),
    voiceMixedEol: source.replace(voiceOwned, () => voiceBlock.replace(/\n/g, otherEnding)),
    voiceWholeBlockMixedEol: source.replace(voiceOwnedAfter, () => voiceAfter.replace(/\n/g, otherEnding)),
    voiceDetached: source.replace(voiceOwnedAfter, () => voiceAnchor) + ending + voiceOwned,
    mobileChangedFont: source.replace(mobileOwned, () => mobileOwned.replace("16px", "15px")),
    mobileChangedRoute: source.replace(mobileOwned, () => mobileOwned.replace(".portal-voice-studio", '.portal-voice-studio[data-portal-route="/voice/other"]')),
    mobileRouteOnly: source.replace(mobileOwned, () => mobileOwned.replace(".portal-page:is(.portal-voice-studio, .portal-voice-studio-detail)", '.portal-page[data-portal-route="/voice/other"]')),
    mobileMissingDetail: source.replace(mobileOwned, () => mobileOwned.replace(", .portal-voice-studio-detail", "")),
    mobileExtraClass: source.replace(mobileOwned, () => mobileOwned.replace(".portal-voice-studio-detail", ".portal-voice-studio-detail, .portal-extra")),
    mobileChangedScopePage: source.replace(mobileOwned, () => mobileOwned.replace(".portal-page:is(.portal-voice-studio, .portal-voice-studio-detail)", ":is(.portal-voice-studio, .portal-voice-studio-detail)")),
    mobileChangedScopeGlobal: source.replace(mobileOwned, () => mobileOwned.replace(".portal-page:is(.portal-voice-studio, .portal-voice-studio-detail)", ".portal-page")),
    mobileChangedScopeFields: source.replace(mobileOwned, () => mobileOwned.replace(", .portal-select", "")),
    mobileChangedMedia: source.replace(mobileOwned, () => mobileOwned.replace("700px", "768px")),
    mobileUnwrappedMedia: source.replace(mobileOwned, () => eol("  .portal-page:is(.portal-voice-studio, .portal-voice-studio-detail) :is(.portal-input, .portal-select, .portal-textarea) {\n    font-size: 16px;\n  }")),
    mobileDuplicate: source + ending + mobileOwned,
    mobilePartial: source.replace(mobileOwned, () => mobileOwned.slice(0, -8)),
    mobileMixedDuplicate: source + ending + mobileBlock.replace(/\n/g, otherEnding),
    mobileMixedEol: source.replace(mobileOwned, () => mobileBlock.replace(/\n/g, otherEnding)),
    mobileWholeBlockMixedEol: source.replace(mobileOwnedAfter, () => mobileAfter.replace(/\n/g, otherEnding)),
    mobileDetached: source.replace(mobileOwnedAfter, () => mobileAnchor) + ending + mobileOwned
  })) {
    test(JSON.stringify(ending) + ": reject " + kind + " owned CSS", () => {
      assert.notEqual(damaged, source); assert.throws(() => inverse(damaged, file), fail);
    });
  }
}
test("foreign targets and non-owned inputs remain exact; invalid types fail", () => {
  assert.equal(inverse(after, "static/portal/portal.css"), after);
  const unknown = "/* CUSTOMER */\r\n";
  assert.equal(inverse(unknown, file), unknown);
  const unrelatedStaged = ".portal-page.portal-document-translate .portal-field-staged { color: var(--portal-text); }\r\n";
  assert.equal(inverse(unrelatedStaged, file), unrelatedStaged);
  const unrelatedMobile = "@media (max-width: 700px) {\r\n  .portal-page.portal-document-translate :is(.portal-input, .portal-select, .portal-textarea) {\r\n    font-size: 16px;\r\n  }\r\n}\r\n";
  assert.equal(inverse(unrelatedMobile, file), unrelatedMobile);
  const unrelatedVoiceMedia = "@media (max-width: 700px) {\r\n  .portal-voice-studio-grid {\r\n    grid-template-columns: 1fr;\r\n  }\r\n}\r\n";
  assert.equal(inverse(unrelatedVoiceMedia, file), unrelatedVoiceMedia);
  assert.equal(inverse(mobileBefore + "\r\n", file), mobileBefore + "\r\n");
  assert.throws(() => inverse(null, file), fail);
});
