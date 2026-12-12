import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  SHELL_METADATA_6C1_BASE_SHA,
  SHELL_METADATA_6C1_FAILURE_MESSAGE,
  SHELL_METADATA_6C1_FIXTURE_LF_SHA256,
  SHELL_METADATA_6C1_SPEC_ID,
  createShellMetadataNaturalCopy6c1HistoricalInverter as createInverter,
  shellMetadataNaturalCopy6c1HistoricalSource as invert,
} from "./helpers/shell-metadata-natural-copy-6c1-historical.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE_PATH = path.join(REPO_ROOT, "tests", "fixtures", "shell-metadata-natural-copy-6c1-history.json");
const FAIL_RE = new RegExp(`^Error: ${SHELL_METADATA_6C1_FAILURE_MESSAGE}$`);
const lf = (s) => s.replace(/\r\n/g, "\n");
const sha256 = (s) => crypto.createHash("sha256").update(s, "utf8").digest("hex");

const rawFixtureText = fs.readFileSync(FIXTURE_PATH, "utf8");
const fixture = JSON.parse(rawFixtureText);
const pyRecords = fixture.records.filter((r) => r.file === "copyfast_pages.py");
const jsRecords = fixture.records.filter((r) => r.file === "static/portal/portal.js");

const gitShowBase = (relPath) =>
  execFileSync("git", ["show", `${fixture.base_sha}:${relPath}`], {
    cwd: REPO_ROOT,
    maxBuffer: 64 * 1024 * 1024,
  }).toString("utf8");

function locateUniqueSpans(source, records, key) {
  const spans = records.map((rec) => {
    const needle = rec[key];
    const first = source.indexOf(needle);
    assert.notEqual(first, -1, `missing ${rec.id} ${key}`);
    assert.equal(source.indexOf(needle, first + 1), -1, `duplicate ${rec.id} ${key}`);
    return { rec, start: first, end: first + needle.length };
  });
  spans.sort((a, b) => a.start - b.start);
  for (let i = 1; i < spans.length; i += 1) {
    assert.ok(spans[i].start >= spans[i - 1].end, `overlap at ${spans[i].rec.id}`);
  }
  return spans;
}

function applySpans(source, spans, replacementFor) {
  let out = source;
  for (let i = spans.length - 1; i >= 0; i -= 1) {
    const { rec, start, end } = spans[i];
    out = out.slice(0, start) + replacementFor(rec, i) + out.slice(end);
  }
  return out;
}

function replaceOnce(source, needle, replacement) {
  const idx = source.indexOf(needle);
  assert.notEqual(idx, -1);
  assert.equal(source.indexOf(needle, idx + 1), -1);
  return source.slice(0, idx) + replacement + source.slice(idx + needle.length);
}

function mutateBlock(text) {
  let idx = Math.floor(text.length / 2);
  while (idx < text.length && (text[idx] === "\n" || text[idx] === "\r")) idx += 1;
  if (idx >= text.length) idx = 0;
  return text.slice(0, idx) + (text[idx] === "X" ? "Y" : "X") + text.slice(idx + 1);
}

const baselines = {
  "copyfast_pages.py": gitShowBase("copyfast_pages.py"),
  "static/portal/portal.js": gitShowBase("static/portal/portal.js"),
};
const pyBeforeSpans = locateUniqueSpans(baselines["copyfast_pages.py"], pyRecords, "before");
const jsBeforeSpans = locateUniqueSpans(baselines["static/portal/portal.js"], jsRecords, "before");
const candidates = {
  "copyfast_pages.py": applySpans(baselines["copyfast_pages.py"], pyBeforeSpans, (r) => r.after),
  "static/portal/portal.js": applySpans(baselines["static/portal/portal.js"], jsBeforeSpans, (r) => r.after),
};

test("fixture metadata, BASE blobs, and constructed candidates match pinned hashes", () => {
  assert.equal(sha256(lf(rawFixtureText)), SHELL_METADATA_6C1_FIXTURE_LF_SHA256);
  assert.equal(fixture.spec_id, SHELL_METADATA_6C1_SPEC_ID);
  assert.equal(fixture.base_sha, SHELL_METADATA_6C1_BASE_SHA);
  assert.equal(fixture.records.length, 55);
  assert.equal(pyRecords.length, 54);
  assert.equal(jsRecords.length, 1);
  for (const rec of fixture.records) {
    assert.ok(!rec.before.includes("\r") && !rec.after.includes("\r"));
    assert.equal(sha256(rec.before), rec.before_sha256);
    assert.equal(sha256(rec.after), rec.after_sha256);
  }
  for (const file of ["copyfast_pages.py", "static/portal/portal.js"]) {
    assert.equal(sha256(lf(baselines[file])), fixture.files[file].before_lf_sha256);
    assert.equal(sha256(lf(candidates[file])), fixture.files[file].after_lf_sha256);
  }
});

test("inverts candidates to BASE, passes through baseline/unknown files, rejects bad types", () => {
  for (const file of ["copyfast_pages.py", "static/portal/portal.js"]) {
    const restored = invert(candidates[file], file);
    assert.equal(restored, baselines[file]);
    assert.equal(sha256(lf(restored)), fixture.files[file].before_lf_sha256);
    assert.equal(invert(baselines[file], file), baselines[file]);
  }
  for (const unknown of ["app.py", "./copyfast_pages.py", "static\\portal\\portal.js", ""]) {
    assert.equal(invert(candidates["copyfast_pages.py"], unknown), candidates["copyfast_pages.py"]);
  }
  for (const [badSrc, badFile] of [[123, "copyfast_pages.py"], [null, "static/portal/portal.js"], ["x", 9], ["x", null], [123, "other.py"]]) {
    assert.throws(() => invert(badSrc, badFile), { name: "TypeError", message: SHELL_METADATA_6C1_FAILURE_MESSAGE });
  }
});

test("fails closed on each Python partial/mutated delta and Python/JS duplicates", () => {
  const pyCand = candidates["copyfast_pages.py"];
  const pyBase = baselines["copyfast_pages.py"];
  for (const rec of pyRecords) {
    assert.throws(() => invert(replaceOnce(pyCand, rec.after, rec.before), "copyfast_pages.py"), FAIL_RE);
    assert.throws(() => invert(replaceOnce(pyBase, rec.before, rec.after), "copyfast_pages.py"), FAIL_RE);
    assert.throws(() => invert(replaceOnce(pyCand, rec.after, mutateBlock(rec.after)), "copyfast_pages.py"), FAIL_RE);
  }
  assert.throws(() => invert(`${pyCand}\n${pyRecords[0].after}`, "copyfast_pages.py"), FAIL_RE);
  assert.throws(() => invert(`${candidates["static/portal/portal.js"]}\n${jsRecords[0].after}`, "static/portal/portal.js"), FAIL_RE);
});

test("preserves JS partial mutation, outside prefix/suffix, CRLF, and mixed EOL without masking pins", () => {
  const jsCand = candidates["static/portal/portal.js"];
  const mutatedJs = replaceOnce(jsCand, jsRecords[0].after, mutateBlock(jsRecords[0].after));
  assert.equal(invert(mutatedJs, "static/portal/portal.js"), mutatedJs);
  assert.notEqual(sha256(lf(mutatedJs)), fixture.files["static/portal/portal.js"].before_lf_sha256);

  for (const file of ["copyfast_pages.py", "static/portal/portal.js"]) {
    const pre = file.endsWith(".py") ? "# pre\r\n" : "/* pre */\r\n";
    const post = file.endsWith(".py") ? "\n# post\r\n" : "\n/* post */\r\n";
    const restored = invert(pre + candidates[file] + post, file);
    assert.equal(restored, pre + baselines[file] + post);
    assert.notEqual(sha256(lf(restored)), fixture.files[file].before_lf_sha256);
    assert.equal(invert(candidates[file].replace(/\n/g, "\r\n"), file), baselines[file].replace(/\n/g, "\r\n"));
    assert.equal(invert(baselines[file].replace(/\n/g, "\r\n"), file), baselines[file].replace(/\n/g, "\r\n"));
  }

  const pyBase = baselines["copyfast_pages.py"];
  const useCrlf = (r, i) => i % 2 === 0 && r.before.includes("\n") && r.after.includes("\n");
  const mixPyCand = `# mix\r\n${applySpans(pyBase, pyBeforeSpans, (r, i) => useCrlf(r, i) ? r.after.replace(/\n/g, "\r\n") : r.after)}\n# end\n`;
  const mixPyBase = `# mix\r\n${applySpans(pyBase, pyBeforeSpans, (r, i) => useCrlf(r, i) ? r.before.replace(/\n/g, "\r\n") : r.before)}\n# end\n`;
  assert.equal(invert(mixPyCand, "copyfast_pages.py"), mixPyBase);
});

test("rejects tampered/malformed synthetic fixtures, refreshes cache on byte changes, and enforces overlap/LF-in-CRLF", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "6c1-hist-"));
  try {
    const p = path.join(dir, "fixture.json");
    const jsCand = candidates["static/portal/portal.js"];
    const canonical = JSON.stringify(fixture);
    fs.writeFileSync(p, lf(rawFixtureText).replace(/\n/g, "\r\n"), "utf8");
    const inv = createInverter(p);
    assert.equal(inv(jsCand, "static/portal/portal.js"), baselines["static/portal/portal.js"]);
    fs.writeFileSync(p, lf(rawFixtureText).replace(/\n/g, "\r\n").replace("SHELL-METADATA", "XHELL-METADATA"), "utf8");
    assert.throws(() => inv(jsCand, "static/portal/portal.js"), FAIL_RE);
    assert.throws(() => createInverter(p, "bad"), FAIL_RE);

    const checkRejected = (text) => {
      fs.writeFileSync(p, text, "utf8");
      assert.throws(() => createInverter(p, sha256(lf(text)))(jsCand, "static/portal/portal.js"), FAIL_RE);
    };
    checkRejected(canonical.replace('"spec_id":', '"spec_id":"DUP","spec_id":'));
    checkRejected(canonical.replace('"records":[{"id":', '"records":[{"\\u0069d":"DUP","id":'));
    const mutations = [
      (d) => { d.spec_id = "WRONG"; },
      (d) => { d.base_sha = "0".repeat(40); },
      (d) => { d.files["copyfast_pages.py"].after_lf_sha256 = "0".repeat(64); },
      (d) => { [d.records[0].id, d.records[1].id] = [d.records[1].id, d.records[0].id]; },
      (d) => { d.records[0].file = "static/portal/portal.js"; },
      (d) => { d.records[0].after += "\r"; d.records[0].after_sha256 = sha256(d.records[0].after); },
      (d) => { d.records[0].before_sha256 = (d.records[0].before_sha256[0] === "0" ? "1" : "0") + d.records[0].before_sha256.slice(1); },
    ];
    for (const mutate of mutations) {
      const copy = JSON.parse(canonical);
      mutate(copy);
      checkRejected(JSON.stringify(copy));
    }

    const ovl = JSON.parse(canonical);
    ovl.records[0].after = "__OVL_AB__";
    ovl.records[0].after_sha256 = sha256(ovl.records[0].after);
    ovl.records[1].after = "OVL_AB__C";
    ovl.records[1].after_sha256 = sha256(ovl.records[1].after);
    const ovlText = JSON.stringify(ovl);
    fs.writeFileSync(p, ovlText, "utf8");
    const ovlSrc = replaceOnce(replaceOnce(candidates["copyfast_pages.py"], pyRecords[0].after, "__OVL_AB__C"), pyRecords[1].after, "");
    assert.throws(() => createInverter(p, sha256(ovlText))(ovlSrc, "copyfast_pages.py"), FAIL_RE);

    const crlf = JSON.parse(canonical);
    const jsRec = crlf.records.find((r) => r.file === "static/portal/portal.js");
    jsRec.before = "\nOLD_HDR";
    jsRec.before_sha256 = sha256("\nOLD_HDR");
    jsRec.after = "\nNEW_HDR";
    jsRec.after_sha256 = sha256("\nNEW_HDR");
    const crlfText = JSON.stringify(crlf);
    fs.writeFileSync(p, crlfText, "utf8");
    assert.equal(createInverter(p, sha256(crlfText))("lead\r\nNEW_HDR\r\ntail", "static/portal/portal.js"), "lead\r\nOLD_HDR\r\ntail");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
