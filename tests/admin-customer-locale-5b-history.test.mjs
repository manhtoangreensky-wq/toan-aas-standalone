import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  ADMIN_CUSTOMER_DIRECTORY_FILE, INTEGRATION_FILE, PORTAL_FILE, adminCustomerLocale5bHistoricalSource,
} from "./helpers/admin-customer-locale-5b-historical.mjs";
import { authLifecycle4abcHistoricalSource } from "./helpers/auth-lifecycle-4abc-historical.mjs";
import { publicLegalPrivacyClarity6bHistoricalSource } from "./helpers/public-legal-privacy-clarity-6b-historical.mjs";
import { voiceStudioLogoutFenceHistoricalSource } from "./helpers/voice-studio-logout-fence-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixture = JSON.parse(fs.readFileSync(new URL("./fixtures/admin-customer-locale-5b-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n"));
const BASE_SHA = fixture.base_sha;
const TARGET_FILES = [ADMIN_CUSTOMER_DIRECTORY_FILE, PORTAL_FILE, INTEGRATION_FILE];
const SIGNALS = new Map([
  [ADMIN_CUSTOMER_DIRECTORY_FILE, "  function text(vi, en, zh) {"],
  [PORTAL_FILE, "  function adminCustomerDirectoryText(vi, en, zh) {"],
  [INTEGRATION_FILE, "  function adminCustomerDirectoryFeedback(vi, en, zh) {"],
]);
const FAIL_RE = { name: "Error", message: /^Unreviewed Admin customer locale 5b/ };
const TYPE_RE = { name: "TypeError", message: /^Unreviewed Admin customer locale 5b/ };
const lf = (s) => s.replace(/\r\n/g, "\n");
const crlf = (s) => lf(s).replace(/\n/g, "\r\n");
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");
const gitBase = (f) => lf(execFileSync("git", ["show", `${BASE_SHA}:${f}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }));
const readCur = (f) => lf(publicLegalPrivacyClarity6bHistoricalSource(voiceStudioLogoutFenceHistoricalSource(fs.readFileSync(path.join(ROOT, f), "utf8"), f), f));

const byFile = new Map(TARGET_FILES.map((f) => [f, []]));
for (const rec of fixture.records) if (byFile.has(rec.file)) byFile.get(rec.file).push(rec);
const BASE_BY_FILE = new Map(TARGET_FILES.map((f) => [f, gitBase(f)]));
const CUR_BY_FILE = new Map(TARGET_FILES.map((f) => [f, readCur(f)]));

function locateAll(text, recs, field) {
  const out = recs.map((rec) => {
    const sub = rec[field];
    const idx = text.indexOf(sub);
    assert.notEqual(idx, -1, `missing ${field} ${rec.id}`);
    assert.equal(text.indexOf(sub, idx + 1), -1, `duplicate ${field} ${rec.id}`);
    return { rec, start: idx, end: idx + sub.length };
  });
  out.sort((a, b) => a.start - b.start || a.end - b.end);
  for (let i = 1; i < out.length; i += 1) assert.ok(out[i].start >= out[i - 1].end, `overlap ${field} ${out[i].rec.id}`);
  return out;
}

function applySteps(text, steps, field) {
  let out = "";
  let cursor = 0;
  for (const step of steps) {
    out += text.slice(cursor, step.start) + step.rec[field];
    cursor = step.end;
  }
  return out + text.slice(cursor);
}

function replaceOnce(text, needle, repl) {
  const idx = text.indexOf(needle);
  assert.notEqual(idx, -1, "missing target needle");
  return text.slice(0, idx) + repl + text.slice(idx + needle.length);
}

function alterMid(text) {
  const mid = Math.floor(text.length / 2);
  return text.slice(0, mid) + (text[mid] === "X" ? "Y" : "X") + text.slice(mid + 1);
}

test("fixture metadata and per-record sha256 match spec", () => {
  assert.equal(fixture.spec_id, "ADMIN-CUSTOMER-LOCALE-5B");
  assert.equal(BASE_SHA, "bf23f517bf8010f868a49b5581174c6be7c9ec68");
  assert.equal(fixture.records.length, 25);
  assert.equal(new Set(fixture.records.map((r) => r.id)).size, 25);
  for (const rec of fixture.records) {
    assert.ok(byFile.has(rec.file));
    assert.equal(sha(rec.before), rec.before_sha256);
    assert.equal(sha(rec.after), rec.after_sha256);
  }
});

test("forward candidate from git BASE matches physical current and inverse restores BASE", () => {
  for (const file of TARGET_FILES) {
    const base = BASE_BY_FILE.get(file);
    const cur = CUR_BY_FILE.get(file);
    const forward = applySteps(base, locateAll(base, byFile.get(file), "before"), "after");
    assert.equal(sha(forward), sha(cur));
    assert.equal(forward, cur);
    assert.notEqual(cur, base);
    const inverted = adminCustomerLocale5bHistoricalSource(cur, file);
    assert.equal(sha(inverted), sha(base));
    assert.equal(inverted, base);
  }
});

test("base identity, idempotence, LF/CRLF, and unknown prefix/suffix/interior preservation", () => {
  const interior = "/* unknown-interior-5b */";
  for (const file of TARGET_FILES) {
    const base = BASE_BY_FILE.get(file);
    const cur = CUR_BY_FILE.get(file);
    assert.equal(adminCustomerLocale5bHistoricalSource(base, file), base);
    assert.equal(adminCustomerLocale5bHistoricalSource(crlf(base), file), crlf(base));
    assert.equal(adminCustomerLocale5bHistoricalSource("", file), "");
    assert.equal(adminCustomerLocale5bHistoricalSource("const unrelated = 1;\n", file), "const unrelated = 1;\n");
    const once = adminCustomerLocale5bHistoricalSource(cur, file);
    assert.equal(adminCustomerLocale5bHistoricalSource(once, file), once);
    assert.equal(adminCustomerLocale5bHistoricalSource(crlf(cur), file), crlf(base));
    const prefix = "// unknown-prefix-crlf\r\n";
    const suffix = "\n// unknown-suffix\n";
    assert.equal(adminCustomerLocale5bHistoricalSource(prefix + cur + suffix, file), prefix + base + suffix);
    const steps = locateAll(cur, byFile.get(file), "after");
    const invInterior = adminCustomerLocale5bHistoricalSource(cur.slice(0, steps[0].end) + interior + cur.slice(steps[0].end), file);
    assert.ok(invInterior.includes(interior));
    assert.equal(replaceOnce(invInterior, interior, ""), base);
  }
});

test("type guards and foreign path exact identity without normalization", () => {
  for (const file of TARGET_FILES) {
    const cur = CUR_BY_FILE.get(file);
    assert.throws(() => adminCustomerLocale5bHistoricalSource(null, file), TYPE_RE);
    assert.throws(() => adminCustomerLocale5bHistoricalSource(123, file), TYPE_RE);
    assert.throws(() => adminCustomerLocale5bHistoricalSource(cur, null), TYPE_RE);
    assert.throws(() => adminCustomerLocale5bHistoricalSource(cur, 42), TYPE_RE);
    const otherSig = TARGET_FILES.find((f) => f !== file);
    const crossSignal = `${BASE_BY_FILE.get(file)}\n${SIGNALS.get(otherSig)}\n`;
    assert.equal(adminCustomerLocale5bHistoricalSource(crossSignal, file), crossSignal);
    for (const foreign of ["app.py", "static/portal/portal-auth.js", `./${file}`, file.replace(/\//g, "\\"), file.toUpperCase(), `${file} `]) {
      assert.equal(adminCustomerLocale5bHistoricalSource(cur, foreign), cur);
    }
  }
});

test("altered, missing, partial, duplicate, and mixed EOL image states fail for each file", () => {
  for (const file of TARGET_FILES) {
    const base = BASE_BY_FILE.get(file);
    const cur = CUR_BY_FILE.get(file);
    const recs = byFile.get(file);
    assert.throws(() => adminCustomerLocale5bHistoricalSource(`${base}\n${SIGNALS.get(file)}\n`, file), FAIL_RE);
    for (const rec of recs) {
      assert.throws(() => adminCustomerLocale5bHistoricalSource(replaceOnce(cur, rec.after, alterMid(rec.after)), file), FAIL_RE);
      assert.throws(() => adminCustomerLocale5bHistoricalSource(replaceOnce(cur, rec.after, rec.before), file), FAIL_RE);
      assert.throws(() => adminCustomerLocale5bHistoricalSource(replaceOnce(base, rec.before, rec.after), file), FAIL_RE);
      assert.throws(() => adminCustomerLocale5bHistoricalSource(`${cur}\n${rec.after}`, file), FAIL_RE);
    }
    const multi = recs.filter((r) => r.after.includes("\n"));
    if (multi.length >= 2) assert.throws(() => adminCustomerLocale5bHistoricalSource(replaceOnce(cur, multi[0].after, crlf(multi[0].after)), file), FAIL_RE);
    const twoNl = multi.find((r) => r.after.indexOf("\n", r.after.indexOf("\n") + 1) !== -1);
    if (twoNl) assert.throws(() => adminCustomerLocale5bHistoricalSource(replaceOnce(cur, twoNl.after, replaceOnce(twoNl.after, "\n", "\r\n")), file), FAIL_RE);
  }
});

test("positive and negative compatibility through old helper for all three 5b files", () => {
  for (const file of TARGET_FILES) {
    const base = BASE_BY_FILE.get(file);
    const cur = CUR_BY_FILE.get(file);
    const recs = byFile.get(file);
    const expectedFromBase = authLifecycle4abcHistoricalSource(base, file);
    const throughOld = authLifecycle4abcHistoricalSource(cur, file);
    assert.equal(throughOld, expectedFromBase);
    assert.equal(authLifecycle4abcHistoricalSource(crlf(cur), file), crlf(expectedFromBase));
    assert.ok(!throughOld.includes(SIGNALS.get(file)));
    assert.equal(adminCustomerLocale5bHistoricalSource(throughOld, file), throughOld);
    assert.equal(authLifecycle4abcHistoricalSource(throughOld, file), throughOld);
    assert.throws(() => authLifecycle4abcHistoricalSource(replaceOnce(cur, recs[0].after, recs[0].before), file), FAIL_RE);
    assert.throws(() => authLifecycle4abcHistoricalSource(replaceOnce(cur, recs[0].after, alterMid(recs[0].after)), file), FAIL_RE);
  }
});
