import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {realtimeSnapshotReceiptHistoricalSource as inverse} from "./helpers/realtime-snapshot-receipt-historical.mjs";

const root = new URL("../", import.meta.url);
const review = JSON.parse(fs.readFileSync(new URL("tests/fixtures/realtime-snapshot-receipt-history.json", root), "utf8"));
const source = fs.readFileSync(new URL(review.file, root), "utf8").replace(/\r\n/g, "\n");
const base = execFileSync("git", ["show", review.base + ":" + review.file],
  {cwd: root, encoding: "utf8"}).replace(/\r\n/g, "\n");

test("receipt inverse restores exact BASE, unknown outside bytes and idempotence", () => {
  assert.equal(inverse(source, review.file), base);
  assert.equal(inverse(base, review.file), base);
  assert.equal(inverse("# prefix\n" + source + "\n# suffix", review.file), "# prefix\n" + base + "\n# suffix");
  assert.equal(inverse(source, "other.py"), source);
});

for (const row of review.records) {
  const start = source.indexOf(row.start);
  const end = source.indexOf(row.end, start) + (row.includeEnd ? row.end.length : 0);
  const approved = source.slice(start, end);
  for (const [name, replacement] of Object.entries({
    delete: "", duplicate: approved + approved,
    change: approved.replace("session", "unreviewed_session"),
  })) test(row.start + " rejects " + name, () => {
    assert.throws(() => inverse(source.replace(approved, () => replacement), review.file));
  });
}
