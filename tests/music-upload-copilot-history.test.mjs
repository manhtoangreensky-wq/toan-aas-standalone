import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  musicUploadCopilotHistoricalSnapshot,
  musicUploadCopilotHistoricalSource,
} from "./helpers/music-upload-copilot-historical.mjs";
import { genericFlowSuggestionsConfirmHistoricalSource } from "./helpers/generic-flow-suggestions-confirm-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtureRaw = fs.readFileSync(new URL("./fixtures/music-upload-copilot-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fixture = JSON.parse(fixtureRaw);
const BASE_SHA = fixture.base_sha;
const PORTAL_FILE = "static/portal/portal.js";
const I18N_FILE = "static/portal/portal-i18n.js";
const lf = (s) => s.replace(/\r\n/g, "\n");
const crlf = (s) => lf(s).replace(/\n/g, "\r\n");
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const gitBase = (file) => lf(execFileSync("git", ["show", `${BASE_SHA}:${file}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }));
const readCur = (file) => genericFlowSuggestionsConfirmHistoricalSource(lf(fs.readFileSync(path.join(ROOT, file), "utf8")), file);

test("2c historical source adapter restores physical portal.js and portal-i18n.js to exact 282d00e4 BASE LF/CRLF and is idempotent", () => {
  for (const [file, baseHash, currHash] of [
    [PORTAL_FILE, fixture.portal_base_lf_sha256, fixture.portal_curr_lf_sha256],
    [I18N_FILE, fixture.i18n_base_lf_sha256, fixture.i18n_curr_lf_sha256],
  ]) {
    const cur = readCur(file);
    const base = gitBase(file);
    assert.equal(sha(cur), currHash);
    assert.equal(sha(base), baseHash);
    const revLf = musicUploadCopilotHistoricalSource(cur, file);
    assert.equal(sha(revLf), baseHash);
    assert.equal(revLf, base);
    assert.strictEqual(musicUploadCopilotHistoricalSource(revLf, file), revLf);
    assert.strictEqual(musicUploadCopilotHistoricalSource(base, file), base);

    const revCrlf = musicUploadCopilotHistoricalSource(crlf(cur), file);
    assert.equal(revCrlf, crlf(base));
    assert.strictEqual(musicUploadCopilotHistoricalSource(revCrlf, file), revCrlf);

    const prefix = "/* outer-crlf \u2713 */\r\n";
    const suffix = "\n/* outer-lf \u4e2d */\n";
    assert.equal(musicUploadCopilotHistoricalSource(prefix + cur + suffix, file), prefix + base + suffix);
  }
});

test("2c historical source adapter preserves identity on foreign files/empty/non-signal and rejects partial/corrupt/duplicate inputs", () => {
  const curPortal = readCur(PORTAL_FILE);
  const curI18n = readCur(I18N_FILE);
  for (const foreign of ["static/portal/integration.js", "./static/portal/portal.js", "other.js", ""]) {
    assert.strictEqual(musicUploadCopilotHistoricalSource(curPortal, foreign), curPortal);
    assert.strictEqual(musicUploadCopilotHistoricalSource(curI18n, foreign), curI18n);
  }
  assert.strictEqual(musicUploadCopilotHistoricalSource("", PORTAL_FILE), "");
  assert.strictEqual(musicUploadCopilotHistoricalSource("const x = 1;\n", I18N_FILE), "const x = 1;\n");

  for (const bad of [null, undefined, 123, {}]) {
    assert.throws(() => musicUploadCopilotHistoricalSource(bad, PORTAL_FILE), TypeError);
    assert.throws(() => musicUploadCopilotHistoricalSource("ok", bad), TypeError);
  }

  const p0 = fixture.records.find((r) => r.file === PORTAL_FILE);
  assert.throws(() => musicUploadCopilotHistoricalSource(curPortal.replace(p0.after, p0.before), PORTAL_FILE), /Unreviewed Music upload & Copilot history/);
  assert.throws(() => musicUploadCopilotHistoricalSource(curPortal.replace("Tệp nhạc của bạn", "Tệp nhạc SAI"), PORTAL_FILE), /Unreviewed Music upload & Copilot history/);
  assert.throws(() => musicUploadCopilotHistoricalSource(curPortal + "\n" + p0.after, PORTAL_FILE), /Unreviewed Music upload & Copilot history/);
  assert.throws(() => musicUploadCopilotHistoricalSource(curPortal.replace(p0.after, p0.after.replace(/\n/g, "\r\n")), PORTAL_FILE), /Unreviewed Music upload & Copilot history/);

  const i0 = fixture.records.find((r) => r.file === I18N_FILE);
  assert.throws(() => musicUploadCopilotHistoricalSource(curI18n.replace(i0.after, i0.before), I18N_FILE), /Unreviewed Music upload & Copilot history/);
  assert.throws(() => musicUploadCopilotHistoricalSource(curI18n + '\nconst leak = "assistantReply.topup.title";\n', I18N_FILE), /Unreviewed Music upload & Copilot history/);
});

test("2c historical snapshot strips finite 154 musicUploadUi and assistantReply entries and rejects tampered sets", () => {
  const sentA = Object.freeze(["other.first", "Keep"]);
  const sentB = Object.freeze(["other.last", "Stay"]);
  for (const locale of ["vi", "en", "zh"]) {
    const owned = fixture.added_rows.map((r) => [r.key, r[locale]]);
    const combined = [sentA, ...owned, sentB];
    const out = musicUploadCopilotHistoricalSnapshot(combined, locale);
    assert.deepEqual(out, [sentA, sentB]);
    assert.strictEqual(out[0], sentA);
    assert.strictEqual(out[1], sentB);
    assert.strictEqual(musicUploadCopilotHistoricalSnapshot(out, locale), out);
  }
  const viOwned = fixture.added_rows.map((r) => [r.key, r.vi]);
  assert.throws(() => musicUploadCopilotHistoricalSnapshot(viOwned.slice(0, -1), "vi"), /incomplete/);
  assert.throws(() => musicUploadCopilotHistoricalSnapshot([...viOwned, viOwned[0]], "vi"), /duplicate/);
  assert.throws(() => musicUploadCopilotHistoricalSnapshot([[viOwned[0][0], "Altered"], ...viOwned.slice(1)], "vi"), /mismatched/);
  assert.throws(() => musicUploadCopilotHistoricalSnapshot(viOwned, "en"), /mismatched/);
  assert.throws(() => musicUploadCopilotHistoricalSnapshot([...viOwned, ["musicUploadUi.unknown", "x"]], "vi"), /unexpected/);
  assert.throws(() => musicUploadCopilotHistoricalSnapshot([], "fr"), RangeError);
});
