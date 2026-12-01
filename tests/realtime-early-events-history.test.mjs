import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {nativeLabelRecoveryHistoricalSource} from "./helpers/native-label-recovery-historical.mjs";

const root = new URL("../", import.meta.url);
const review = JSON.parse(fs.readFileSync(new URL("tests/fixtures/realtime-early-events-history.json", root), "utf8"));
const source = fs.readFileSync(new URL(review.file, root), "utf8").replace(/\r\n/g, "\n");
const baseline = execFileSync("git", ["show", review.base + ":" + review.file], {encoding:"utf8"}).replace(/\r\n/g, "\n");
const inverse = value => nativeLabelRecoveryHistoricalSource(value, review.file);

test("four reviewed realtime seam edits preserve the immutable original authority", () => {
  assert.equal(inverse(source), inverse(baseline));
  assert.equal(inverse(inverse(source)), inverse(baseline));
  assert.equal(inverse("# outside prefix\n" + source + "\n# outside suffix"),
    "# outside prefix\n" + inverse(baseline) + "\n# outside suffix");
  assert.equal(nativeLabelRecoveryHistoricalSource(source, "other/customer.py"), source);
});

test("partial duplicate or changed realtime seams cannot hide in historical recovery", () => {
  for (const row of review.records) {
    const approved = row.newLines.join("\n");
    assert.equal(source.split(approved).length - 1, 1);
    assert.throws(() => inverse(source.replace(approved, "")));
    assert.throws(() => inverse(source + "\n" + approved));
    assert.throws(() => inverse(source.replace(approved, approved.replace(/early_events|stop_realtime_pipeline|run_streaming_socket/,
      "unreviewed_change"))));
  }
});
