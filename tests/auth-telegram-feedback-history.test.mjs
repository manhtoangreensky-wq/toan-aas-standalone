import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {authTelegramFeedbackHistoricalSource as inverse} from "./helpers/auth-telegram-feedback-historical.mjs";
import {authNativeValidationHistoricalSource} from "./helpers/auth-native-validation-historical.mjs";
const file = "static/portal/portal-auth.js", base = "ace841722e7618420bdd4a063762f35789bb620f";
const fixture = JSON.parse(fs.readFileSync(new URL("./fixtures/auth-telegram-feedback-history.json", import.meta.url), "utf8"));
const before = execFileSync("git", ["show", base + ":" + file], {encoding: "utf8"}).replace(/\r\n/g, "\n");
const after = authNativeValidationHistoricalSource(fs.readFileSync(new URL("../" + file, import.meta.url), "utf8").replace(/\r\n/g, "\n"), file);
const fail = /Unreviewed auth Telegram feedback history/;
test("nine records reconstruct actual committed BASE and preserve idempotence", () => {
  assert.equal(fixture.base_sha, base);assert.equal(fixture.records.length, 9);assert.equal(fixture.markers.length, 9);
  let expected = before;
  for (const row of fixture.records) {
    assert.equal(expected.split(row.before).length - 1, 1);
    expected = expected.replace(row.before, () => row.after);
  }
  assert.equal(after, expected);assert.equal(inverse(after, file), before);
  assert.equal(inverse(before, file), before);assert.equal(inverse(inverse(after, file), file), before);
});
for (const ending of ["\n", "\r\n"]) {
  const eol = value => value.replace(/\n/g, ending), source = eol(after), previous = eol(before);
  test(JSON.stringify(ending) + ": unknown prefix, suffix and interior bytes stay exact", () => {
    const prefix = "/* CUSTOMER 自由 α25% */\r\n", suffix = "\n/* <b>& 客户 */";
    assert.equal(inverse(prefix + source + suffix, file), prefix + previous + suffix);
    const anchor = "  function randomKey() {", delta = "\r\n    /* CUSTOMER interior */";
    assert.equal(inverse(source.replace(anchor, () => anchor + delta), file), previous.replace(anchor, () => anchor + delta));
  });
  for (const [index, row] of fixture.records.entries()) {
    const owned = eol(row.after);
    const malformed = {
      missing: source.replace(owned, () => eol(row.before)),
      changed: source.replace(owned, () => "X" + owned.slice(1)),
      duplicate: source + ending + owned,
      partial: source.replace(owned, () => owned.slice(0, owned.length / 2)),
      duplicateOtherEncoding: source + ending + row.after.replace(/\n/g, ending === "\n" ? "\r\n" : "\n")
    };
    for (const [kind, value] of Object.entries(malformed)) {
      test(JSON.stringify(ending) + ": reject " + kind + " owned record " + index, () => {
        assert.notEqual(value, source);assert.throws(() => inverse(value, file), fail);
      });
    }
  }
}
for (const [index, marker] of fixture.markers.entries()) {
  test("partial epoch marker " + index + " fails closed", () => {
    assert(!before.includes(marker));assert.throws(() => inverse(before + "\n" + marker, file), fail);
  });
}
test("foreign targets and non-owned inputs are untouched; invalid types fail", () => {
  assert.equal(inverse(after, "static/portal/integration.js"), after);
  const unknown = "/* CUSTOMER source */\r\n";
  assert.equal(inverse(unknown, file), unknown);assert.throws(() => inverse(null, file), fail);
});
