import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {documentTranslationHistoricalSource as sourceHistory, documentTranslationHistoricalSnapshot as snapshotHistory}
  from "./helpers/document-translation-copy-historical.mjs";
import {documentTranslationRuntime} from "./helpers/document-translation-runtime.mjs";
import { adminCustomerLocale5bHistoricalSource } from "./helpers/admin-customer-locale-5b-historical.mjs";

const fixture = JSON.parse(fs.readFileSync("tests/fixtures/document-translation-copy-history.json", "utf8"));
const base = "70a8fe9fd96005e034e5923588ddc6f63961340a";
const files = ["static/portal/portal.js", "static/portal/portal-i18n.js", "static/portal/portal-theme.css"];
const current = Object.fromEntries(files.map(file => [file, adminCustomerLocale5bHistoricalSource(fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n"), file)]));
const previous = Object.fromEntries(files.map(file => [file, execFileSync("git", ["show", base + ":" + file],
  {encoding: "utf8", maxBuffer: 30e6}).replace(/\r\n/g, "\n")]));
for (const file of files) {
  test(file + ": inverse reconstructs the exact committed input, not rewritten expectations", () => {
    assert.equal(sourceHistory(current[file], file), previous[file]);
  });
  test(file + ": previous source remains unchanged", () => {
    assert.equal(sourceHistory(previous[file], file), previous[file]);
  });
  test(file + ": unrelated text is retained", () => {
    assert.equal(sourceHistory(current[file] + "\n// CUSTOMER_UNKNOWN_BYTES", file), previous[file] + "\n// CUSTOMER_UNKNOWN_BYTES");
  });
}
for (const [index, row] of fixture.records.entries()) {
  test("duplicate owned source record " + index + " is rejected", () => {
    assert.throws(() => sourceHistory(current[row.file] + "\n" + row.after, row.file), /Unreviewed document translation history/);
  });
}
for (const index of [0, 7]) {
  const row = fixture.records[index];
  test("partial source epoch with only record " + index + " is rejected", () => {
    const partial = previous[row.file].replace(row.before, () => row.after);
    assert.notEqual(partial, previous[row.file]);
    assert.throws(() => sourceHistory(partial, row.file), /Unreviewed document translation history/);
  });
  test("partial source epoch with changed record " + index + " is rejected", () => {
    const damaged = row.after.replace(index === 0 ? "field.stagedHelpKey" : "docTranslate.page.title",
      index === 0 ? "field.stagedHelpKeyChanged" : "docTranslate.page.titleChanged");
    const partial = previous[row.file].replace(row.before, () => damaged);
    assert.throws(() => sourceHistory(partial, row.file), /Unreviewed document translation history/);
  });
}
test("a missing title record in the current source is rejected", () => {
  const row = fixture.records[7];
  assert.ok(current[row.file].includes(row.after));
  assert.throws(() => sourceHistory(current[row.file].replace(row.after, () => row.before), row.file),
    /Unreviewed document translation history/);
});
for (const file of files) {
  test(file + ": an altered owned post-image is rejected", () => {
    const row = fixture.records.find(row => row.file === file && current[file].includes(row.after));
    assert.ok(row);
    const damaged = current[file].replace(row.after, () => row.after + "OWNED_RECORD_CHANGED");
    // Change inside the post-image, not just unrelated bytes after it.
    const changed = damaged.replace(row.after, () => row.after.slice(0, -1) + "X");
    assert.throws(() => sourceHistory(changed, file), /Unreviewed document translation history/);
  });
}
const messages = documentTranslationRuntime("vi").messages;
for (const locale of ["vi", "en", "zh"]) {
  const entries = Object.entries(messages[locale]);
  const expected = Object.entries(documentTranslationRuntime(locale, {baseline: true}).messages[locale]);
  test(locale + ": exactly the 158 new values are removed for the old reader", () => {
    assert.deepEqual(snapshotHistory(entries, locale), expected);
  });
  test(locale + ": unknown rows survive unchanged", () => {
    assert.deepEqual(snapshotHistory([...entries, ["CUSTOMER_UNKNOWN_KEY", "CUSTOMER_VALUE"]], locale),
      [...expected, ["CUSTOMER_UNKNOWN_KEY", "CUSTOMER_VALUE"]]);
  });
  test(locale + ": one missing new value is rejected", () => {
    assert.throws(() => snapshotHistory(entries.filter(([key]) => key !== fixture.values[0].key), locale), /incomplete values/);
  });
  test(locale + ": changed and duplicate new values are rejected", () => {
    const [key, value] = entries.find(([key]) => key === fixture.values[0].key);
    assert.throws(() => snapshotHistory(entries.map(row => row[0] === key ? [key, value + "CHANGED"] : row), locale), /changed value/);
    assert.throws(() => snapshotHistory([...entries, [key, value]], locale), /incomplete values|duplicate values/);
  });
}
