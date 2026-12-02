import test from "node:test";
import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";
import {nativeLabelRecoveryHistoricalSource} from "./helpers/native-label-recovery-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE = "01566a7e26dd866db9dbf4ac54d90ca4d245b12c";
const TARGET = "copyfast_bridge.py";
const lf = value => value.replace(/\r\n/g, "\n");
const sha = value => createHash("sha256").update(value).digest("hex");
const fixtureRaw = lf(fs.readFileSync(new URL("./fixtures/bridge-wallet-read-identity-history.json", import.meta.url), "utf8"));
assert.equal(sha(fixtureRaw), "293a7c99a89380afc238cf3fa783e55aed61b42c2a1ae58d09c0957fcfa5de8f");
const fixture = JSON.parse(fixtureRaw);
const approvedBlock = fixture.newLines.join("\n");
const current = lf(fs.readFileSync(path.join(ROOT, TARGET), "utf8"));
const baseSource = lf(execFileSync("git", ["show", `${BASE}:${TARGET}`], {cwd: ROOT, encoding: "utf8", maxBuffer: 20e6}));

test("full physical current source inverts to exact Git BASE inverse and sha256", () => {
  assert.notEqual(current, baseSource);
  const invCurrent = nativeLabelRecoveryHistoricalSource(current, TARGET);
  const invBase = nativeLabelRecoveryHistoricalSource(baseSource, TARGET);
  assert.equal(invCurrent, invBase);
  assert.equal(sha(invCurrent), sha(invBase));
});

test("accepts marker-free legacy source and remains idempotent", () => {
  const invCurrent = nativeLabelRecoveryHistoricalSource(current, TARGET);
  const invBase = nativeLabelRecoveryHistoricalSource(baseSource, TARGET);
  assert.equal(nativeLabelRecoveryHistoricalSource(invCurrent, TARGET), invBase);
  const legacyOnly = "# legacy bridge source without new markers\n";
  assert.equal(nativeLabelRecoveryHistoricalSource(legacyOnly, TARGET), legacyOnly);
});

test("preserves unrelated prefix/suffix bytes and leaves other filenames untouched", () => {
  const prefix = "\r\n# unrelated prefix — giữ nguyên\r\n";
  const suffix = "\r\n# unrelated suffix — end\n";
  const invBase = nativeLabelRecoveryHistoricalSource(baseSource, TARGET);
  assert.equal(nativeLabelRecoveryHistoricalSource(prefix + current + suffix, TARGET), prefix + invBase + suffix);
  assert.equal(nativeLabelRecoveryHistoricalSource(prefix + baseSource + suffix, TARGET), prefix + invBase + suffix);
  const otherPayload = "# _actor_raw = 'telegram-1'\n# _bare_uid = '1'\n";
  assert.equal(nativeLabelRecoveryHistoricalSource(otherPayload, "other/unrelated.py"), otherPayload);
});

test("rejects all nine unreviewed mutations in the approved wallet-read block", () => {
  const mutations = [
    ["change_get_to_post", current.replace(approvedBlock, approvedBlock.replace('method.upper() == "GET"', 'method.upper() == "POST"'))],
    ["remove_allowed_path", current.replace(approvedBlock, approvedBlock.replace('{"/internal/v1/wallet", "/internal/v1/wallet/history"}', '{"/internal/v1/wallet"}'))],
    ["replace_actor_equality", current.replace(approvedBlock, approvedBlock.replace("_actor_raw == _query_uid", "True"))],
    ["remove_numeric_guard", current.replace(approvedBlock, approvedBlock.replace("if _TELEGRAM_OWNER_ID_RE.fullmatch(_bare_uid):", "if True:"))],
    ["change_shallow_copy_target", current.replace(approvedBlock, approvedBlock.replace('params = {**params, "user_id": _bare_uid}', 'params = {**params, "actor_id": _bare_uid}'))],
    ["duplicate_approved_block", current.replace(approvedBlock, approvedBlock + "\n" + approvedBlock)],
    ["remove_actor_raw_assign", current.replace(approvedBlock, approvedBlock.replace('            _actor_raw = str(actor_id or "").strip()\n', ""))],
    ["remove_bare_uid_assign", current.replace(approvedBlock, approvedBlock.replace("                _bare_uid = _actor_raw[9:]\n", ""))],
    ["detach_anchor_comment", current.replace(approvedBlock, approvedBlock.replace("        _ = request_id\n", "        _ = request_id\n        # detached\n"))],
  ];
  for (const [label, mutated] of mutations) {
    assert.notEqual(mutated, current, label);
    assert.throws(() => nativeLabelRecoveryHistoricalSource(mutated, TARGET), /Unreviewed bridge wallet read identity source/, label);
  }
});
