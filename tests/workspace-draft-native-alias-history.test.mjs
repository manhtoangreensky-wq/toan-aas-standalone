import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {workspaceDraftNativeAliasHistoricalSource as inverse} from "./helpers/workspace-draft-native-alias-historical.mjs";
import {workspaceCurrent401HistoricalSource} from "./helpers/workspace-current401-historical.mjs";

const file = "static/portal/integration.js";
const base = "0855b7ca7840a4420fd437397a00bba804092ff8";
const candidate = "3ac2577817401fa4a330437d226b4407768e18d8";
const fixtureSha = "7f92d2d645091936d243a46a4f35ea5c8e5e51fc8c3549a2efc95f0ebdb1371f";
const raw = fs.readFileSync(new URL("./fixtures/workspace-draft-native-alias-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fixture = JSON.parse(raw);
const before = execFileSync("git", ["show", base + ":" + file], {encoding: "utf8", maxBuffer: 12e6}).replace(/\r\n/g, "\n");
const after = workspaceCurrent401HistoricalSource(fs.readFileSync(new URL("../" + file, import.meta.url), "utf8").replace(/\r\n/g, "\n"), file);
const fail = /Unreviewed workspace draft native alias history/;
const expectedError = {name: "AssertionError", message: fail};
const mutations = [
  {search: "FEATURE_BY_PATH[normalized]", replace: "FEATURE_BY_PATH[route]", cut: "const item = direct ||"},
  {search: '"/voice/tts"', replace: '"/voice/other"', cut: "await hydrate();"}
];

test("immutable fixture binds exactly the two reviewed native alias edits", () => {
  assert.equal(createHash("sha256").update(raw).digest("hex"), fixtureSha);
  assert.equal(fixture.base_sha, base);
  assert.equal(fixture.candidate_sha, candidate);
  assert.equal(fixture.records.length, 2);
  assert.deepEqual(fixture.records.map(row => row.path), [file, file]);
  for (const row of fixture.records) {
    assert.equal(typeof row.before, "string");
    assert.equal(typeof row.after, "string");
    assert.ok(row.before.length > 0 && row.after.length > 0 && row.before !== row.after);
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
  const drifted = "/* outside prefix */\n" + after + "\n/* unreviewed outside change */";
  const reversedDrift = inverse(drifted, file);
  assert.equal(reversedDrift, "/* outside prefix */\n" + before + "\n/* unreviewed outside change */");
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
    const spec = mutations[index];
    const cut = postimage.indexOf(spec.cut);
    assert.ok(cut > 0);
    const variants = {
      missing: source.replace(postimage, () => eol(row.before)),
      altered: source.replace(postimage, () => postimage.replace(spec.search, spec.replace)),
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
  const second = fixture.records[1];
  const mixedRecordsAfter = after.replace(second.after, () => second.after.replace(/\n/g, "\r\n"));
  const mixedRecordsBefore = before.replace(second.before, () => second.before.replace(/\n/g, "\r\n"));
  assert.equal(inverse(mixedRecordsAfter, file), mixedRecordsBefore);
});

test("rejects standalone partial signals and mixed-EOL owned records", () => {
  for (const snippet of [
    "const aliasKey = !direct && Object.prototype.hasOwnProperty.call(FEATURE_BY_PATH, normalized);",
    'const restoreRoute = item.route === "/voice/create" && feature.key === "voice_tts" ? "/voice/tts" : item.route;',
    "window.TOANAASPortal.restoreWorkspaceDraft(restoreRoute, item.input, item.id);"
  ]) {
    assert.throws(() => inverse(before + "\n" + snippet, file), expectedError);
  }
  for (const row of fixture.records) {
    const mixedSingle = after.replace(row.after, () => row.after.replace("\n", "\r\n"));
    assert.notEqual(mixedSingle, after);
    assert.throws(() => inverse(mixedSingle, file), expectedError);
  }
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
