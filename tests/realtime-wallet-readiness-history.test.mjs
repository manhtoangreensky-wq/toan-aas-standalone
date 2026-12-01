import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {nativeLabelRecoveryHistoricalSource} from "./helpers/native-label-recovery-historical.mjs";

const root = new URL("../", import.meta.url);
const read = file => fs.readFileSync(new URL(file, root), "utf8").replace(/\r\n/g, "\n");
const contract = JSON.parse(read("tests/fixtures/native-label-recovery-contract.json"));
const review = JSON.parse(read("tests/fixtures/realtime-wallet-readiness-history.json"));
const source = read(review.file);
const approved = review.newLines.join("\n");
const legacy = contract.amendments.find(row => row.id === review.priorRecordId).new;
const prior = execFileSync("git", ["show", "88e3a6305cbf3427bf74f44ae35da65ae9d83e75:" + review.file], {encoding:"utf8", maxBuffer:30e6}).replace(/\r\n/g, "\n");
const hash = value => createHash("sha256").update(value).digest("hex");
const inverse = value => nativeLabelRecoveryHistoricalSource(value, review.file);
const expected = "0bffd102ef146a0436b9f8f783d2e035b9874bace9e6a47ec07e3befe35eb14e";

test("reviewed readiness admission reaches the original native-label source authority", () => {
  assert.equal(source.split(approved).length - 1, 1);
  assert.equal(hash(inverse(source)), expected);
  assert.equal(inverse(source), inverse(prior));
  assert.equal(inverse(source.replace(approved, () => legacy)), inverse(prior));
});

test("readiness compatibility preserves unrelated bytes and does not handle other files", () => {
  const prefix = "# unrelated prefix\n", suffix = "\n# unrelated suffix\n";
  assert.equal(inverse(prefix + source + suffix), prefix + inverse(prior) + suffix);
  assert.equal(nativeLabelRecoveryHistoricalSource(approved, "customer/other.py"), approved);
});

test("readiness compatibility rejects changed, partial and duplicated admission", () => {
  const failure = /Unreviewed (?:realtime wallet readiness|native label recovery) source/;
  for (const mutated of [
    source.replace(approved, approved.replace("math.isfinite(bal)", "True")),
    source.replace(approved, approved.replace("if not is_admin_role:", "if False:")),
    source.replace(approved, approved.replace("            ) from None", "")),
    source + "\n" + approved,
    source.replace(approved, approved.replace("    effective_account = dict(account)", "")),
  ]) assert.throws(() => inverse(mutated), failure);
});
