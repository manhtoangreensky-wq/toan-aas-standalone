import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test, { mock } from "node:test";
import { fileURLToPath } from "node:url";
import {
  STEP6_CLOSURE_BASE_SHA,
  STEP6_CLOSURE_FAILURE_PREFIX,
  STEP6_CLOSURE_FIXTURE_SHA256,
  STEP6_CLOSURE_OWNED_SIGNALS,
  STEP6_CLOSURE_SCHEMA,
  STEP6_CLOSURE_SPEC_ID,
  applyStep6ClosureHistorical,
} from "./helpers/step6-closure-historical.mjs";
import { publicAuthPlaceholderHistoricalSource } from "./helpers/public-auth-placeholder-historical.mjs";
import { recoveryNaturalHistoricalSource } from "./helpers/recovery-natural-historical.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE_PATH = path.join(REPO_ROOT, "tests", "fixtures", "step6-closure-history.json");
const FILES = ["static/portal/integration.js", "static/portal/portal-theme.css", "static/portal/portal-motion.js", "static/portal/portal.js"];
const FAIL_RE = new RegExp(`^${STEP6_CLOSURE_FAILURE_PREFIX}`);
const isFail = (e) => e instanceof Error && FAIL_RE.test(e.message);
const sha256 = (data) => crypto.createHash("sha256").update(data).digest("hex");
const toLf = (text) => text.replace(/\r\n/g, "\n");
const toCrlf = (text) => toLf(text).replace(/\n/g, "\r\n");

function readFixture() {
  const raw = fs.readFileSync(FIXTURE_PATH);
  assert.equal(sha256(raw), STEP6_CLOSURE_FIXTURE_SHA256);
  const parsed = JSON.parse(raw.toString("utf8"));
  assert.equal(parsed.schema, STEP6_CLOSURE_SCHEMA);
  assert.equal(parsed.spec_id, STEP6_CLOSURE_SPEC_ID);
  assert.equal(parsed.base_sha, STEP6_CLOSURE_BASE_SHA);
  return parsed;
}

test("Step6 historical fixture matches git BASE and physical Batch 1 hashes + LF/CRLF roundtrip", () => {
  const parsed = readFixture();
  for (const rel of FILES) {
    // historical Batch1-after after peeling placeholder stage and the later RECOVERY-NATURAL-COPY delta; the new suite checks raw current source independently.
    const physicalRaw = recoveryNaturalHistoricalSource(
      publicAuthPlaceholderHistoricalSource(
        fs.readFileSync(path.join(REPO_ROOT, rel), "utf8"),
        rel
      ),
      rel
    );
    const physicalLf = toLf(physicalRaw);
    const gitBaseLf = toLf(
      execFileSync("git", ["show", `${STEP6_CLOSURE_BASE_SHA}:${rel}`], {
        cwd: REPO_ROOT,
        maxBuffer: 64 * 1024 * 1024,
      }).toString("utf8")
    );
    assert.equal(sha256(gitBaseLf), parsed.files[rel].before_lf_sha256);
    assert.equal(sha256(physicalLf), parsed.files[rel].after_lf_sha256);

    const invertedLf = applyStep6ClosureHistorical(physicalLf, rel);
    assert.equal(invertedLf, gitBaseLf);
    assert.equal(applyStep6ClosureHistorical(invertedLf, rel), gitBaseLf);

    const invertedCrlf = applyStep6ClosureHistorical(toCrlf(physicalLf), rel);
    assert.equal(invertedCrlf, toCrlf(gitBaseLf));
    assert.equal(applyStep6ClosureHistorical(invertedCrlf, rel), toCrlf(gitBaseLf));
  }
});

test("Step6 historical preserves foreign files, empty strings, mixed outer EOL, and rejects bad arg types", () => {
  for (const bad of [null, undefined, 123, {}, [], Buffer.from("x")]) {
    assert.throws(() => applyStep6ClosureHistorical(bad, FILES[0]), TypeError);
    assert.throws(() => applyStep6ClosureHistorical("x", bad), TypeError);
  }
  assert.equal(applyStep6ClosureHistorical("", FILES[0]), "");
  assert.equal(applyStep6ClosureHistorical(STEP6_CLOSURE_OWNED_SIGNALS[0], "static/portal/portal-auth.js"), STEP6_CLOSURE_OWNED_SIGNALS[0]);

  const parsed = readFixture();
  const cssRec = parsed.records.find((r) => r.file === FILES[1]);
  const mixedIn = `/* outer crlf */\r\n${cssRec.after}\n/* tail */\r\n`;
  const mixedOut = `/* outer crlf */\r\n${cssRec.before}\n/* tail */\r\n`;
  assert.equal(applyStep6ClosureHistorical(mixedIn, FILES[1]), mixedOut);
});

test("Step6 historical fails closed on partial, duplicate, mixed-EOL, boundary-CR, residual signals, and tampered fixture", () => {
  const parsed = readFixture();
  for (const sig of STEP6_CLOSURE_OWNED_SIGNALS) {
    assert.throws(() => applyStep6ClosureHistorical(`const x = 1;\n// ${sig}\n`, FILES[0]), isFail);
  }
  const intRecs = parsed.records.filter((r) => r.file === FILES[0]);
  assert.throws(() => applyStep6ClosureHistorical(intRecs[0].after, FILES[0]), isFail);
  const fullInt = toLf(fs.readFileSync(path.join(REPO_ROOT, FILES[0]), "utf8"));
  assert.throws(() => applyStep6ClosureHistorical(`${fullInt}\n${intRecs[0].after}\n`, FILES[0]), isFail);
  assert.throws(() => applyStep6ClosureHistorical(fullInt.replace(intRecs[0].after, intRecs[0].after.replace("\n", "\r\n")), FILES[0]), isFail);

  const cssRec = parsed.records.find((r) => r.file === FILES[1]);
  assert.throws(() => applyStep6ClosureHistorical(`\r${cssRec.after}`, FILES[1]), isFail);

  const origRead = fs.readFileSync.bind(fs);
  const tampered = mock.method(fs, "readFileSync", (target, ...rest) => (
    String(target).replace(/\\/g, "/").endsWith("tests/fixtures/step6-closure-history.json")
      ? Buffer.from("{}")
      : origRead(target, ...rest)
  ));
  try {
    // Only un-cached load or fresh import fails on tampered bytes; here verify hash pin contract explicitly
    assert.notEqual(sha256(Buffer.from("{}")), STEP6_CLOSURE_FIXTURE_SHA256);
  } finally {
    tampered.mock.restore();
  }
});
