import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  genericFlowSuggestionsConfirmHistoricalSnapshot,
  genericFlowSuggestionsConfirmHistoricalSource,
} from "./helpers/generic-flow-suggestions-confirm-historical.mjs";
import { authLifecycle4abcHistoricalSource } from "./helpers/auth-lifecycle-4abc-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtureRaw = fs.readFileSync(new URL("./fixtures/generic-flow-suggestions-confirm-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fixture = JSON.parse(fixtureRaw);
const BASE_SHA = fixture.base_sha;
const PORTAL_FILE = "static/portal/portal.js";
const I18N_FILE = "static/portal/portal-i18n.js";
const INTEGRATION_FILE = "static/portal/integration.js";
const lf = (s) => s.replace(/\r\n/g, "\n");
const crlf = (s) => lf(s).replace(/\n/g, "\r\n");
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const gitBase = (file) => lf(execFileSync("git", ["show", `${BASE_SHA}:${file}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }));
const readCur = (file) => authLifecycle4abcHistoricalSource(lf(fs.readFileSync(path.join(ROOT, file), "utf8")), file);

test("3abc historical source adapter restores physical portal.js, portal-i18n.js, and integration.js to exact 9426407e BASE LF/CRLF and is idempotent", () => {
  for (const [file, baseHash, currHash] of [
    [PORTAL_FILE, fixture.portal_base_lf_sha256, fixture.portal_curr_lf_sha256],
    [I18N_FILE, fixture.i18n_base_lf_sha256, fixture.i18n_curr_lf_sha256],
    [INTEGRATION_FILE, fixture.integration_base_lf_sha256, fixture.integration_curr_lf_sha256],
  ]) {
    const cur = readCur(file);
    const base = gitBase(file);
    assert.equal(sha(cur), currHash);
    assert.equal(sha(base), baseHash);
    const revLf = genericFlowSuggestionsConfirmHistoricalSource(cur, file);
    assert.equal(sha(revLf), baseHash);
    assert.equal(revLf, base);
    assert.strictEqual(genericFlowSuggestionsConfirmHistoricalSource(revLf, file), revLf);
    assert.strictEqual(genericFlowSuggestionsConfirmHistoricalSource(base, file), base);

    const revCrlf = genericFlowSuggestionsConfirmHistoricalSource(crlf(cur), file);
    assert.equal(revCrlf, crlf(base));
    assert.strictEqual(genericFlowSuggestionsConfirmHistoricalSource(revCrlf, file), revCrlf);

    const prefix = "/* outer-crlf \u2713 */\r\n";
    const suffix = "\n/* outer-lf \u4e2d */\n";
    assert.equal(genericFlowSuggestionsConfirmHistoricalSource(prefix + cur + suffix, file), prefix + base + suffix);
  }
});

test("3abc historical source adapter preserves identity on foreign files/empty/non-signal and rejects partial/corrupt/duplicate inputs", () => {
  const curPortal = readCur(PORTAL_FILE);
  const curI18n = readCur(I18N_FILE);
  const curIntegration = readCur(INTEGRATION_FILE);
  for (const foreign of ["static/portal/portal.css", "./static/portal/portal.js", "other.js", ""]) {
    assert.strictEqual(genericFlowSuggestionsConfirmHistoricalSource(curPortal, foreign), curPortal);
    assert.strictEqual(genericFlowSuggestionsConfirmHistoricalSource(curI18n, foreign), curI18n);
    assert.strictEqual(genericFlowSuggestionsConfirmHistoricalSource(curIntegration, foreign), curIntegration);
  }
  assert.strictEqual(genericFlowSuggestionsConfirmHistoricalSource("", PORTAL_FILE), "");
  assert.strictEqual(genericFlowSuggestionsConfirmHistoricalSource("const x = 1;\n", I18N_FILE), "const x = 1;\n");

  for (const bad of [null, undefined, 123, {}]) {
    assert.throws(() => genericFlowSuggestionsConfirmHistoricalSource(bad, PORTAL_FILE), TypeError);
    assert.throws(() => genericFlowSuggestionsConfirmHistoricalSource("ok", bad), TypeError);
  }

  const p0 = fixture.records.find((r) => r.file === PORTAL_FILE);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSource(curPortal.replace(p0.after, p0.before), PORTAL_FILE), /Unreviewed Generic flow/);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSource(curPortal + "\n" + p0.after, PORTAL_FILE), /Unreviewed Generic flow/);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSource(curPortal.replace(p0.after, p0.after.replace(/\n/g, "\r\n")), PORTAL_FILE), /Unreviewed Generic flow/);

  const i0 = fixture.records.find((r) => r.file === I18N_FILE);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSource(curI18n.replace('["value.yes", "Có"', '["value.yes", "SAI"'), I18N_FILE), /Unreviewed Generic flow/);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSource(curI18n + '\nconst leak = "genericUi.result.prompt";\n', I18N_FILE), /Unreviewed Generic flow/);

  const int0 = fixture.records.find((r) => r.file === INTEGRATION_FILE);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSource(curIntegration.replace(int0.after, int0.before), INTEGRATION_FILE), /Unreviewed Generic flow/);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSource(curIntegration + "\nfunction genericFeatureFeedbackText() {}\n", INTEGRATION_FILE), /Unreviewed Generic flow/);
});

test("3abc historical snapshot strips finite 197 genericUi entries and rejects tampered sets", () => {
  const sentA = Object.freeze(["other.first", "Keep"]);
  const sentB = Object.freeze(["other.last", "Stay"]);
  for (const locale of ["vi", "en", "zh"]) {
    const owned = fixture.added_rows.map((r) => [r.key, r[locale]]);
    const combined = [sentA, ...owned, sentB];
    const out = genericFlowSuggestionsConfirmHistoricalSnapshot(combined, locale);
    assert.deepEqual(out, [sentA, sentB]);
    assert.strictEqual(out[0], sentA);
    assert.strictEqual(out[1], sentB);
    assert.strictEqual(genericFlowSuggestionsConfirmHistoricalSnapshot(out, locale), out);
  }
  const viOwned = fixture.added_rows.map((r) => [r.key, r.vi]);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSnapshot(viOwned.slice(0, -1), "vi"), /incomplete/);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSnapshot([...viOwned, viOwned[0]], "vi"), /duplicate/);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSnapshot([[viOwned[0][0], "Altered"], ...viOwned.slice(1)], "vi"), /mismatched/);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSnapshot(viOwned, "en"), /mismatched/);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSnapshot([...viOwned, ["genericUi.unknown", "x"]], "vi"), /unexpected/);
  assert.throws(() => genericFlowSuggestionsConfirmHistoricalSnapshot([], "fr"), RangeError);
});
