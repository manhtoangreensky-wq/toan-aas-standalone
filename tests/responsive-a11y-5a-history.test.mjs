import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  RESPONSIVE_A11Y_5A_FAIL,
  RESPONSIVE_A11Y_5A_FIXTURE,
  responsiveA11y5aHistoricalSource,
} from "./helpers/responsive-a11y-5a-historical.mjs";
import { publicLegalPrivacyClarity6bHistoricalSource } from "./helpers/public-legal-privacy-clarity-6b-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FILE = RESPONSIVE_A11Y_5A_FIXTURE.file;
const BASE_SHA = RESPONSIVE_A11Y_5A_FIXTURE.base_sha;
const lf = (s) => s.replace(/\r\n/g, "\n");
const crlf = (s) => lf(s).replace(/\n/g, "\r\n");
const sha = (s) => createHash("sha256").update(s, "utf8").digest("hex");

test("exact BASE and HEAD SHA round-trip, LF/CRLF idempotence, and prefix/interior/suffix preservation", () => {
  const disk = lf(publicLegalPrivacyClarity6bHistoricalSource(fs.readFileSync(path.join(ROOT, FILE), "utf8"), FILE));
  const base = lf(execFileSync("git", ["show", `${BASE_SHA}:${FILE}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }));
  assert.equal(sha(disk), RESPONSIVE_A11Y_5A_FIXTURE.curr_lf_sha256);
  assert.equal(sha(base), RESPONSIVE_A11Y_5A_FIXTURE.base_lf_sha256);

  const reversedLf = responsiveA11y5aHistoricalSource(disk, FILE);
  assert.equal(reversedLf, base);
  assert.equal(responsiveA11y5aHistoricalSource(reversedLf, FILE), base);
  assert.equal(responsiveA11y5aHistoricalSource(base, FILE), base);

  const reversedCrlf = responsiveA11y5aHistoricalSource(crlf(disk), FILE);
  assert.equal(reversedCrlf, crlf(base));
  assert.equal(responsiveA11y5aHistoricalSource(reversedCrlf, FILE), crlf(base));

  const prefix = "/* PREFIX { brace } */\n.other { content: \"}\"; }\n";
  const suffix = "\n/* EXTRA */\n.after { color: var(--portal-ink); }\n";
  assert.equal(responsiveA11y5aHistoricalSource(prefix + disk + suffix, FILE), prefix + base + suffix);
  assert.equal(responsiveA11y5aHistoricalSource(crlf(prefix + disk + suffix), FILE), crlf(prefix + base + suffix));
});

test("foreign files, invalid types, and unreviewed/mutated/duplicate/wrapped/detached variants fail closed as contracted", () => {
  for (const badType of [null, undefined, 123, {}, []]) {
    assert.throws(() => responsiveA11y5aHistoricalSource(badType, FILE), new RegExp(RESPONSIVE_A11Y_5A_FAIL));
    assert.throws(() => responsiveA11y5aHistoricalSource(badType, "static/portal/portal.css"), new RegExp(RESPONSIVE_A11Y_5A_FAIL));
  }
  const disk = lf(publicLegalPrivacyClarity6bHistoricalSource(fs.readFileSync(path.join(ROOT, FILE), "utf8"), FILE));
  for (const foreign of ["static/portal/portal.css", "static/portal/portal.js", "", "other.css"]) {
    assert.equal(responsiveA11y5aHistoricalSource(disk, foreign), disk);
  }
  const full = RESPONSIVE_A11Y_5A_FIXTURE.anchor + RESPONSIVE_A11Y_5A_FIXTURE.addition;
  const add = RESPONSIVE_A11Y_5A_FIXTURE.addition;
  const withMutatedAddition = (nextAdd) => disk.replace(add, () => nextAdd);
  const badVariants = [
    withMutatedAddition(add.replace("--portal-teal-dark-ink", "--portal-ink")),
    withMutatedAddition(add.replace("min-height: 44px;\n    align-items: center;", "min-height: 40px;\n    align-items: center;")),
    withMutatedAddition(add.replace("min-height: 44px;\n}", "min-height: 41px;\n}")),
    withMutatedAddition(add.replace("--portal-danger", "--portal-muted")),
    disk.slice(0, -10),
    disk + "\n" + add,
    disk.replace(RESPONSIVE_A11Y_5A_FIXTURE.marker + "\n", RESPONSIVE_A11Y_5A_FIXTURE.marker + "\r\n"),
    disk.replace(full, RESPONSIVE_A11Y_5A_FIXTURE.anchor + "@media (min-width: 1px) {\n" + add + "}\n"),
    RESPONSIVE_A11Y_5A_FIXTURE.anchor.trimEnd() + "\n/* detached */\n" + add,
  ];
  for (const bad of badVariants) {
    assert.throws(() => responsiveA11y5aHistoricalSource(bad, FILE), new RegExp(RESPONSIVE_A11Y_5A_FAIL));
  }
});
