import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { adminCustomerLocale5bHistoricalSource } from "./helpers/admin-customer-locale-5b-historical.mjs";
import {
  APP_FILE,
  COPYFAST_AUTH_FILE,
  INTEGRATION_FILE,
  PORTAL_AUTH_FILE,
  PORTAL_FILE,
  authLifecycle4abcHistoricalSource,
} from "./helpers/auth-lifecycle-4abc-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtureRaw = fs.readFileSync(new URL("./fixtures/auth-lifecycle-4abc-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fixture = JSON.parse(fixtureRaw);
const BASE_SHA = fixture.base_sha;
const lf = (s) => s.replace(/\r\n/g, "\n");
const crlf = (s) => lf(s).replace(/\n/g, "\r\n");
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const gitBase = (file) => lf(execFileSync("git", ["show", `${BASE_SHA}:${file}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }));
const readCur = (file) => adminCustomerLocale5bHistoricalSource(lf(fs.readFileSync(path.join(ROOT, file), "utf8")), file);

test("4abc historical source adapter restores physical portal-auth.js, portal.js, integration.js, app.py, and copyfast_auth.py to exact 70f6fe12 BASE LF/CRLF and is idempotent", () => {
  for (const [file, baseHash, currHash] of [
    [PORTAL_AUTH_FILE, fixture.portal_auth_base_lf_sha256, fixture.portal_auth_curr_lf_sha256],
    [PORTAL_FILE, fixture.portal_base_lf_sha256, fixture.portal_curr_lf_sha256],
    [INTEGRATION_FILE, fixture.integration_base_lf_sha256, fixture.integration_curr_lf_sha256],
    [APP_FILE, fixture.app_base_lf_sha256, fixture.app_curr_lf_sha256],
    [COPYFAST_AUTH_FILE, fixture.copyfast_auth_base_lf_sha256, fixture.copyfast_auth_curr_lf_sha256],
  ]) {
    const cur = readCur(file);
    const base = gitBase(file);
    assert.equal(sha(cur), currHash);
    assert.equal(sha(base), baseHash);
    const revLf = authLifecycle4abcHistoricalSource(cur, file);
    assert.equal(sha(revLf), baseHash);
    assert.equal(revLf, base);
    assert.strictEqual(authLifecycle4abcHistoricalSource(revLf, file), revLf);
    assert.strictEqual(authLifecycle4abcHistoricalSource(base, file), base);

    const revCrlf = authLifecycle4abcHistoricalSource(crlf(cur), file);
    assert.equal(revCrlf, crlf(base));
    assert.strictEqual(authLifecycle4abcHistoricalSource(revCrlf, file), revCrlf);

    const prefix = "/* outer-crlf \u2713 */\r\n";
    const suffix = "\n/* outer-lf \u4e2d */\n";
    assert.equal(authLifecycle4abcHistoricalSource(prefix + cur + suffix, file), prefix + base + suffix);
  }
});

test("4abc historical source adapter preserves identity on foreign files/empty/non-signal and rejects partial/corrupt/duplicate/residual inputs", () => {
  const curAuth = readCur(PORTAL_AUTH_FILE);
  const curPortal = readCur(PORTAL_FILE);
  const curIntegration = readCur(INTEGRATION_FILE);
  const curApp = readCur(APP_FILE);
  const curCopyfastAuth = readCur(COPYFAST_AUTH_FILE);
  for (const foreign of ["static/portal/portal.css", "static/portal/portal-i18n.js", "./static/portal/portal.js", "other.js", ""]) {
    assert.strictEqual(authLifecycle4abcHistoricalSource(curAuth, foreign), curAuth);
    assert.strictEqual(authLifecycle4abcHistoricalSource(curPortal, foreign), curPortal);
    assert.strictEqual(authLifecycle4abcHistoricalSource(curIntegration, foreign), curIntegration);
    assert.strictEqual(authLifecycle4abcHistoricalSource(curApp, foreign), curApp);
    assert.strictEqual(authLifecycle4abcHistoricalSource(curCopyfastAuth, foreign), curCopyfastAuth);
  }
  assert.strictEqual(authLifecycle4abcHistoricalSource("", PORTAL_AUTH_FILE), "");
  assert.strictEqual(authLifecycle4abcHistoricalSource("const x = 1;\n", PORTAL_FILE), "const x = 1;\n");

  for (const bad of [null, undefined, 123, {}]) {
    assert.throws(() => authLifecycle4abcHistoricalSource(bad, PORTAL_AUTH_FILE), TypeError);
    assert.throws(() => authLifecycle4abcHistoricalSource("ok", bad), TypeError);
  }

  for (const [file, cur] of [[PORTAL_AUTH_FILE, curAuth], [PORTAL_FILE, curPortal], [INTEGRATION_FILE, curIntegration], [APP_FILE, curApp], [COPYFAST_AUTH_FILE, curCopyfastAuth]]) {
    const recs = fixture.records.filter((r) => r.file === file);
    const rec0 = recs[0];
    if (recs.length > 1) {
      assert.throws(() => authLifecycle4abcHistoricalSource(cur.replace(rec0.after, rec0.before), file), /Unreviewed Auth continuation/);
      assert.throws(() => authLifecycle4abcHistoricalSource(cur.replace(rec0.after, rec0.after.replace(/\n/g, "\r\n")), file), /Unreviewed Auth continuation/);
    } else {
      assert.throws(() => authLifecycle4abcHistoricalSource(readCur(file).replace(rec0.after, rec0.after.slice(rec0.after.indexOf("\n") + 1)), file), /Unreviewed Auth continuation/);
    }
    assert.throws(() => authLifecycle4abcHistoricalSource(cur + "\n" + rec0.after, file), /Unreviewed Auth continuation/);
    const witness = fixture.witnesses[file][0];
    assert.throws(() => authLifecycle4abcHistoricalSource(cur + `\n# ${witness}\n`, file), /Unreviewed Auth continuation/);
  }
});
