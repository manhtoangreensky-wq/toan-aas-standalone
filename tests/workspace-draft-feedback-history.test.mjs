import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {workspaceDraftFeedbackHistoricalSource as inverse} from "./helpers/workspace-draft-feedback-historical.mjs";
import {workspaceDraftNativeAliasHistoricalSource as nativeAliasInverse} from "./helpers/workspace-draft-native-alias-historical.mjs";

const file = "static/portal/integration.js";
const base = "a1f62392024f1d567c80e2e82efd778c2d27ccb8";
const candidate = "a98cd6a03a6e642861caeeff13d1ab3b1dc5f4b2";
const fixtureSha = "9d7c32e6853c482fe20ed93b1ec5ebf76cc69261de6445837390cbbb879a9747";
const raw = fs.readFileSync(new URL("./fixtures/workspace-draft-feedback-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fixture = JSON.parse(raw);
const before = execFileSync("git", ["show", base + ":" + file], {encoding: "utf8", maxBuffer: 12e6}).replace(/\r\n/g, "\n");
const after = nativeAliasInverse(fs.readFileSync(new URL("../" + file, import.meta.url), "utf8").replace(/\r\n/g, "\n"), file);
const fail = /Unreviewed workspace draft feedback history/;
const expectedError = {name: "AssertionError", message: fail};

test("immutable fixture binds exactly the three reviewed draft feedback edits", () => {
  assert.equal(createHash("sha256").update(raw).digest("hex"), fixtureSha);
  assert.equal(fixture.base_sha, base);
  assert.equal(fixture.candidate_sha, candidate);
  assert.deepEqual(fixture.records.map(row => row.path), [file, file, file]);
  for (const row of fixture.records) {
    assert.equal(typeof row.before, "string");
    assert.equal(typeof row.after, "string");
    assert.ok(row.before.length > 0 && row.after.length > 0 && row.before !== row.after);
  }
});

test("only the three approved edits reconstruct the independently read complete BASE", () => {
  let expected = before;
  for (const row of fixture.records) {
    assert.equal(expected.split(row.before).length - 1, 1);
    expected = expected.replace(row.before, () => row.after);
  }
  assert.equal(after, expected);
  assert.equal(inverse(after, file), before);
  assert.equal(inverse(before, file), before);
  assert.equal(inverse(inverse(after, file), file), before);
  const drifted = after + "\n/* unreviewed outside change */";
  const reversedDrift = inverse(drifted, file);
  assert.equal(reversedDrift, before + "\n/* unreviewed outside change */");
  assert.equal(inverse(reversedDrift, file), reversedDrift);
});

for (const ending of ["\n", "\r\n"]) {
  const eol = value => value.replace(/\n/g, ending);
  const otherEnding = ending === "\n" ? "\r\n" : "\n";
  const source = eol(after);

  test(JSON.stringify(ending) + ": preserves unknown Unicode prefix, interior, and suffix bytes", () => {
    const firstRow = fixture.records.reduce((best, row) =>
      source.indexOf(eol(row.after)) < source.indexOf(eol(best.after)) ? row : best
    );
    const prefix = "/* 客户 α 25% */" + ending;
    const interior = ending + "/* interior Tiếng Việt 中文 & Δ */";
    const suffix = ending + "/* CUSTOMER <b>& literal */";
    const withInteriorAfter = source.replace(eol(firstRow.after), () => eol(firstRow.after) + interior);
    const withInteriorBefore = eol(before).replace(eol(firstRow.before), () => eol(firstRow.before) + interior);
    assert.notEqual(withInteriorAfter, source);
    assert.equal(inverse(prefix + withInteriorAfter + suffix, file), prefix + withInteriorBefore + suffix);
  });

  for (const [index, row] of fixture.records.entries()) {
    const postimage = eol(row.after);
    const oppositePostimage = row.after.replace(/\n/g, otherEnding);
    const mixedEolPostimage = row.after.replace("\n", "\r\n");
    const cut = postimage.indexOf("await hydrateWorkspaceDrafts");
    const variants = {
      missing: source.replace(postimage, () => eol(row.before)),
      altered: source.replace(postimage, () => postimage.replace("workspaceDraftHydrationEpoch + 1", "workspaceDraftHydrationEpoch + 2")),
      duplicate: source + ending + postimage,
      duplicateOppositeEol: source + ending + oppositePostimage,
      duplicateMixedEol: source + ending + mixedEolPostimage,
      partial: source.replace(postimage, () => postimage.slice(0, cut))
    };
    for (const [kind, changed] of Object.entries(variants)) {
      test(JSON.stringify(ending) + ": refuses " + kind + " record " + index, () => {
        assert.notEqual(changed, source);
        assert.throws(() => inverse(changed, file), expectedError);
      });
    }
  }
}

test("retains unknown CRLF prefix with LF owned records and vice versa", () => {
  const crlfPrefix = "/* 客户 CRLF prefix */\r\n";
  assert.equal(inverse(crlfPrefix + after, file), crlfPrefix + before);
  const lfPrefix = "/* 客户 LF prefix */\n";
  const afterCrlf = after.replace(/\n/g, "\r\n");
  const beforeCrlf = before.replace(/\n/g, "\r\n");
  assert.equal(inverse(lfPrefix + afterCrlf, file), lfPrefix + beforeCrlf);
});

test("rejects standalone partial postimage and mixed-EOL owned record", () => {
  const onlySignal = before + "\nconst draftRequestSnapshot = Object.freeze({});";
  assert.throws(() => inverse(onlySignal, file), expectedError);
  const first = fixture.records[0].after;
  const mixedSingle = after.replace(first, () => first.replace("\n", "\r\n"));
  assert.notEqual(mixedSingle, after);
  assert.throws(() => inverse(mixedSingle, file), expectedError);
});

test("foreign and no-signal inputs retain identity; invalid inputs fail closed", () => {
  assert.equal(inverse(after, "static/portal/portal.js"), after);
  assert.equal(inverse("/* unrelated 自由 */\r\n", file), "/* unrelated 自由 */\r\n");
  assert.equal(inverse(before.replace(/\n/g, "\r\n"), file), before.replace(/\n/g, "\r\n"));
  for (const bad of [null, undefined, 42, {}, []]) {
    assert.throws(() => inverse(bad, file), expectedError);
  }
  assert.throws(() => inverse(null, "static/portal/portal.js"), expectedError);
});
