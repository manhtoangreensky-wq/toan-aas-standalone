import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {publicAuthNaturalHistoricalSource as inverse} from "./helpers/public-auth-natural-historical.mjs";
import {authLoginErrorHistoricalSource} from "./helpers/auth-login-error-historical.mjs";
const file = "static/portal/portal-auth.js", base = "ce312020d8bd90b69a215b9d060bbef2297b95bd";
const raw = fs.readFileSync(new URL("./fixtures/public-auth-natural-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fixture = JSON.parse(raw);
const before = execFileSync("git", ["show", base + ":" + file], {encoding: "utf8"}).replace(/\r\n/g, "\n");
const after = authLoginErrorHistoricalSource(fs.readFileSync(new URL("../" + file, import.meta.url), "utf8").replace(/\r\n/g, "\n"), file);
const fail = /Unreviewed public auth natural history/;

test("pinned records reconstruct the complete independently read BASE, not a permissive copy mask", () => {
  assert.equal(createHash("sha256").update(raw).digest("hex"), "9726482724e3c2a48c5439f3d29b0af2ab588f6d9c59af14fa4760d53bd683fe");
  assert.equal(fixture.base_sha, base);assert.equal(fixture.records.length, 2);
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
  test(JSON.stringify(ending) + ": preserve unknown outside bytes, including mixed prefix line endings", () => {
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
        assert.notEqual(value, source);
        assert.throws(() => inverse(value, file), fail);
      });
    }
  }
}
for (const [index, marker] of fixture.markers.entries()) {
  test("single changed dictionary slot " + index + " cannot disguise a partial epoch", () => {
    assert(!before.includes(marker));
    assert.throws(() => inverse(before + "\n" + marker, file), fail);
  });
}
test("wrong targets, previous input and arbitrary non-owned source retain exact identity", () => {
  assert.equal(inverse(after, "static/portal/integration.js"), after);
  const unknown = "/* CUSTOMER source */\r\n";
  assert.equal(inverse(unknown, file), unknown);
  assert.throws(() => inverse(null, file), fail);
});
