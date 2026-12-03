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
test("only the approved pair and Voice staged notice reconstruct actual committed CSS and remain idempotent", () => {
  assert.equal(before.split(fixture.before).length - 1, 1);
  assert.equal(before.split(voiceBefore).length - 1, 1);
  assert.equal(before.includes(voiceBlock), false);
  assert.equal(after, before.replace(fixture.before, () => fixture.after).replace(voiceBefore, () => voiceAfter));
  assert.equal(inverse(after, file), before);
  assert.equal(inverse(before, file), before);
  assert.equal(inverse(inverse(after, file), file), before);
});
for (const ending of ["\n", "\r\n"]) {
  const eol = value => value.replace(/\n/g, ending), otherEnding = ending === "\n" ? "\r\n" : "\n";
  const source = eol(after), previous = eol(before), owned = eol(fixture.after);
  const voiceOwned = eol(voiceBlock), voiceOwnedAfter = eol(voiceAfter), voiceAnchor = eol(voiceBefore);
  test(JSON.stringify(ending) + ": retain unknown prefix, suffix and interior bytes", () => {
    const prefix = "/* CUSTOMER α 客户 */\r\n", suffix = "\n/* EXTRA */";
    assert.equal(inverse(prefix + source + suffix, file), prefix + previous + suffix);
    const anchor = "/* U01.A:", inserted = "/* CUSTOMER */\r\n";
    assert.equal(inverse(source.replace(anchor, inserted + anchor), file), previous.replace(anchor, inserted + anchor));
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
    voiceDetached: source.replace(voiceOwnedAfter, () => voiceAnchor) + ending + voiceOwned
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
  assert.throws(() => inverse(null, file), fail);
});
