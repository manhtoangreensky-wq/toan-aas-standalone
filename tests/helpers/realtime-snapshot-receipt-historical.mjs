import assert from "node:assert/strict";
import fs from "node:fs";
import {createHash} from "node:crypto";
import {execFileSync} from "node:child_process";

const root = new URL("../../", import.meta.url);
const raw = fs.readFileSync(new URL("tests/fixtures/realtime-snapshot-receipt-history.json", root), "utf8").replace(/\r\n/g, "\n");
assert.equal(createHash("sha256").update(raw).digest("hex"), "fe18521f01863a0094f4bf2cdd5b9925354b74d450d55dfd9ccb42cf4a05ce7d");
const review = JSON.parse(raw);
assert.equal(review.base, "baed92da19ddf663e7f0fb226e0c25cd17265864");
assert.equal(review.records.length, 4);
let original;
const baseline = () => original ??= execFileSync("git", ["show", review.base + ":" + review.file],
  {cwd: root, encoding: "utf8"}).replace(/\r\n/g, "\n");

function block(source, record) {
  assert.equal(source.split(record.start).length - 1, 1, "Unreviewed/duplicate realtime storage seam");
  assert.equal(source.split(record.end).length - 1, 1, "Missing/duplicate realtime storage boundary");
  const start = source.indexOf(record.start);
  const end = source.indexOf(record.end, start) + (record.includeEnd ? record.end.length : 0);
  return source.slice(start, end);
}

export function realtimeSnapshotReceiptHistoricalSource(source, file) {
  if (file !== review.file || !review.markers.some(marker => source.includes(marker))) return source;
  for (const record of review.records) {
    const approved = block(source, record);
    assert.equal(createHash("sha256").update(approved).digest("hex"), record.sha256,
      "Unreviewed realtime storage/receipt source");
    source = source.replace(approved, () => block(baseline(), record));
  }
  return source;
}
