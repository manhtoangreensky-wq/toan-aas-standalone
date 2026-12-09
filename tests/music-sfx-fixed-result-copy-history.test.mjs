import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { musicSfxFixedResultCopyHistoricalSource } from "./helpers/music-sfx-fixed-result-copy-historical.mjs";
import { imageStudioDetailDraftHistoricalSource } from "./helpers/image-studio-detail-draft-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtureRaw = fs.readFileSync(new URL("./fixtures/music-sfx-fixed-result-copy-history.json", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const fixture = JSON.parse(fixtureRaw);
const BASE = fixture.base;
const TARGET = fixture.target_file;
const lf = (s) => s.replace(/\r\n/g, "\n");
const crlf = (s) => lf(s).replace(/\n/g, "\r\n");
const sha256 = (s) => createHash("sha256").update(s, "utf8").digest("hex");

const baseSource = lf(execFileSync("git", ["show", `${BASE}:${TARGET}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 20e6 }));
const physicalSource = lf(fs.readFileSync(path.join(ROOT, TARGET), "utf8"));

test("2b3 historical helper reverses physical copyfast_music_media.py to exact BASE SHA-256 and is idempotent", () => {
  assert.equal(sha256(baseSource), fixture.base_lf_sha256);
  assert.equal(sha256(physicalSource), fixture.candidate_lf_sha256);

  const reversed = musicSfxFixedResultCopyHistoricalSource(physicalSource, TARGET);
  assert.equal(reversed, baseSource);
  assert.equal(sha256(reversed), fixture.base_lf_sha256);
  assert.equal(musicSfxFixedResultCopyHistoricalSource(reversed, TARGET), baseSource);
  assert.equal(musicSfxFixedResultCopyHistoricalSource(baseSource, TARGET), baseSource);
  assert.equal(imageStudioDetailDraftHistoricalSource(physicalSource, TARGET), baseSource);
});

test("2b3 historical helper preserves CRLF uniformly and ignores outside bytes and foreign files", () => {
  const reversedCrlf = musicSfxFixedResultCopyHistoricalSource(crlf(physicalSource), TARGET);
  assert.equal(reversedCrlf, crlf(baseSource));
  assert.equal(musicSfxFixedResultCopyHistoricalSource(crlf(baseSource), TARGET), crlf(baseSource));

  const prefix = "# external header\n";
  const suffix = "\n# external trailer\n";
  assert.equal(musicSfxFixedResultCopyHistoricalSource(prefix + physicalSource + suffix, TARGET), prefix + baseSource + suffix);
  assert.equal(musicSfxFixedResultCopyHistoricalSource(physicalSource, `./${TARGET}`), baseSource);
  assert.equal(musicSfxFixedResultCopyHistoricalSource(physicalSource, "static/portal/portal.js"), physicalSource);
  assert.equal(musicSfxFixedResultCopyHistoricalSource(physicalSource, "app.py"), physicalSource);
  assert.equal(musicSfxFixedResultCopyHistoricalSource("", TARGET), "");
});

test("2b3 historical helper rejects invalid types, mixed EOL, and partial/duplicate/corrupted candidate blocks", () => {
  assert.throws(() => musicSfxFixedResultCopyHistoricalSource(null, TARGET), TypeError);
  assert.throws(() => musicSfxFixedResultCopyHistoricalSource(physicalSource, 123), TypeError);

  const mixed = physicalSource.replace("\n", "\r\n");
  assert.throws(() => musicSfxFixedResultCopyHistoricalSource(mixed, TARGET), /mixed CRLF/);

  const first = fixture.records[0];
  assert.throws(() => musicSfxFixedResultCopyHistoricalSource(physicalSource.replace(first.newBlock, () => first.oldBlock), TARGET), /Unreviewed music sfx fixed result copy history/);
  assert.throws(() => musicSfxFixedResultCopyHistoricalSource(physicalSource.replace('"Gợi ý hướng âm nhạc"', '"Gợi ý SAI"'), TARGET), /Unreviewed music sfx fixed result copy history/);
  assert.throws(() => musicSfxFixedResultCopyHistoricalSource(physicalSource + "\n" + first.newBlock, TARGET), /Unreviewed music sfx fixed result copy history/);
});
