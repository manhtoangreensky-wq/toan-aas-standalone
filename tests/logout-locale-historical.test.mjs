import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {logoutLocaleHistoricalSource as inverse} from "./helpers/logout-locale-historical.mjs";
import {workspaceDraftFeedbackHistoricalSource} from "./helpers/workspace-draft-feedback-historical.mjs";

// Catch an inverse that hides any change beyond the two reviewed logout edits.
const file = "static/portal/integration.js";
const base = "65a58a9292ffed64729e3005c480aa2a991f6397";
const raw = fs.readFileSync(new URL("./fixtures/logout-locale-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fixture = JSON.parse(raw);
const before = execFileSync("git", ["show", base + ":" + file], {encoding: "utf8", maxBuffer: 12e6}).replace(/\r\n/g, "\n");
const after = workspaceDraftFeedbackHistoricalSource(
  fs.readFileSync(new URL("../" + file, import.meta.url), "utf8").replace(/\r\n/g, "\n"),
  file
);
const fail = /Unreviewed logout locale history/;

test("immutable fixture binds exactly the two reviewed logout edits", () => {
  assert.equal(createHash("sha256").update(raw).digest("hex"), "c919d97db108ca4190d9db3acdce615ba859583300340023249e55c1472a6c2d");
  assert.equal(fixture.base_sha, base);
  assert.deepEqual(fixture.records.map(row => row.file), [file, file]);
  for (const row of fixture.records) {
    for (const part of ["before", "after"]) {
      assert.equal(createHash("sha256").update(row[part]).digest("hex"), row[part + "_sha256"]);
    }
  }
});

test("only the two approved edits reconstruct the independently read complete BASE", () => {
  let expected = before;
  for (const row of fixture.records) {
    assert.equal(expected.split(row.before).length - 1, 1);
    expected = expected.replace(row.before, () => row.after);
  }
  assert.equal(after, expected);
  assert.equal(inverse(after, file), before);
  assert.equal(inverse(before, file), before);
  assert.equal(inverse(inverse(after, file), file), before);
});

for (const ending of ["\n", "\r\n"]) {
  const eol = value => value.replace(/\n/g, ending);
  const source = eol(after);
  test(JSON.stringify(ending) + ": preserves unrelated customer bytes and checkout encoding", () => {
    const prefix = "/* 客户 α 25% */" + ending, suffix = ending + "/* CUSTOMER <b>& literal */";
    assert.equal(inverse(prefix + source + suffix, file), prefix + eol(before) + suffix);
  });
  for (const [index, row] of fixture.records.entries()) {
    const postimage = eol(row.after);
    const variants = {
      missing: source.replace(postimage, () => eol(row.before)),
      altered: source.replace(postimage, () => postimage.replace("logoutLocale", "logoutOther")),
      duplicate: source + ending + postimage
    };
    for (const [kind, changed] of Object.entries(variants)) {
      test(JSON.stringify(ending) + ": refuses " + kind + " record " + index, () => {
        assert.notEqual(changed, source);
        assert.throws(() => inverse(changed, file), fail);
      });
    }
  }
}

test("foreign and no-signal inputs retain identity; invalid input fails closed", () => {
  assert.equal(inverse(after, "static/portal/portal.js"), after);
  assert.equal(inverse("/* unrelated 自由 */\r\n", file), "/* unrelated 自由 */\r\n");
  assert.throws(() => inverse(null, file), fail);
});
