import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {nativeLabelRecoveryHistoricalSource} from "./helpers/native-label-recovery-historical.mjs";
import {realtimeSnapshotReceiptHistoricalSource} from "./helpers/realtime-snapshot-receipt-historical.mjs";

const root = new URL("../", import.meta.url);
const review = JSON.parse(fs.readFileSync(new URL("tests/fixtures/realtime-export-history.json", root), "utf8"));
const source = realtimeSnapshotReceiptHistoricalSource(
  fs.readFileSync(new URL(review.file, root), "utf8").replace(/\r\n/g, "\n"), review.file);
const base = execFileSync("git", ["show", review.base + ":" + review.file], {encoding:"utf8"}).replace(/\r\n/g, "\n");
const approved = review.newLines.join("\n"), prior = review.oldLines.join("\n");
const project = value => nativeLabelRecoveryHistoricalSource(value, review.file);

test("export-only inverse restores exact BASE while preserving unknown outside bytes", () => {
  assert.equal(source.split(approved).length - 1, 1);
  assert.equal(source.replace(approved, () => prior), base);
  assert.equal(project(source), project(base));
  assert.equal(project(project(source)), project(base));
  assert.equal(project("# prefix\n" + source + "\n# suffix"), "# prefix\n" + project(base) + "\n# suffix");
  assert.equal(nativeLabelRecoveryHistoricalSource(source, "other.py"), source);
});

for (const [name, replacement] of Object.entries({
  delete: "",
  duplicate: approved + "\n" + approved,
  predicate: approved.replace(" >= ", " > "),
  owner: approved.replace("if str(row[0]) != owner_id:", "if False:"),
  query: approved.replace("WHERE session_id=?", "WHERE session_id!=?"),
  state_write: approved.replace("session = snapshot", "_ACTIVE_SESSIONS[session_id] = snapshot"),
  marker: approved.replace("# Export a detached snapshot", "# Unreviewed export"),
})) test("export inverse rejects " + name, () => {
  assert.throws(() => project(source.replace(approved, () => replacement)));
});
