import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  voiceStudioActionFeedbackHistoricalSource,
  voiceStudioActionFeedbackHistoricalSnapshot,
} from "./helpers/voice-studio-action-feedback-historical.mjs";

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const FIXTURE_REL = "tests/fixtures/voice-studio-action-feedback-history.json";
const FIXTURE_SHA256 = "d4b95cc0cd06ad3dc096cd66ae6a610310ab61444158a73339e77bf6c1400015";
const FIXTURE_BYTES = 39052;
const BASE_SHA = "28f3f346046bcf038932d024758581d7c5c43c0d";
const NS_PREFIX = "customerVoiceStudio.feedback.action.";
const INT_FILE = "static/portal/integration.js";
const I18N_FILE = "static/portal/portal-i18n.js";
const SUBDUB_COPY_OLD = [
  "Cần tài khoản đã nạp Xu. Cước dịch trực tiếp bằng hai lần cước Phụ đề & Lồng tiếng thông thường.",
  "An account topped up with Xu is required. Live translation costs twice the standard Subtitles & Dubbing rate.",
  "需要已充值 Xu 的账户。实时翻译费用为常规字幕与配音费用的两倍。",
];
const SUBDUB_COPY_NEW = [
  "Cần tài khoản đã nạp Xu để sử dụng dịch trực tiếp.",
  "An account topped up with Xu is required to use live translation.",
  "需要已充值 Xu 的账户才能使用实时翻译。",
];

function gitShowBase(relPath) {
  return execFileSync("git", ["show", `${BASE_SHA}:${relPath}`], {
    cwd: REPO_ROOT,
    maxBuffer: 32 * 1024 * 1024,
  }).toString("utf8");
}

function applyForward(baseText, records) {
  let out = "";
  let pos = 0;
  for (const rec of records) {
    const idx = baseText.indexOf(rec.before, pos);
    assert.notEqual(idx, -1, `Missing BASE anchor for ${rec.id}`);
    assert.equal(baseText.indexOf(rec.before, idx + 1), -1, `Duplicate BASE anchor for ${rec.id}`);
    out += baseText.slice(pos, idx) + rec.after;
    pos = idx + rec.before.length;
  }
  return out + baseText.slice(pos);
}

const canonicalFixtureBytes = (buf) => Buffer.from(buf.toString("latin1").replace(/\r\n/g, "\n"), "latin1");

function detectUniformEol(text) {
  const rest = text.replace(/\r\n/g, "");
  assert.equal(rest.includes("\r"), false, "Unexpected lone CR");
  const hasCrlf = text.includes("\r\n");
  assert.ok(!(hasCrlf && rest.includes("\n")), "Unexpected mixed LF/CRLF");
  return hasCrlf ? "CRLF" : "LF";
}

function toMatchingEol(lfText, eol) {
  assert.equal(detectUniformEol(lfText), "LF");
  return eol === "CRLF" ? lfText.replace(/\n/g, "\r\n") : lfText;
}

const rawFixture = canonicalFixtureBytes(fs.readFileSync(path.join(REPO_ROOT, FIXTURE_REL)));
const fixtureSha = crypto.createHash("sha256").update(rawFixture).digest("hex");
const fixture = JSON.parse(rawFixture.toString("utf8"));
const intRecords = fixture.records.slice(0, 11);
const i18nRecords = fixture.records.slice(11);
const baseIntegration = gitShowBase(INT_FILE);
const baseI18n = gitShowBase(I18N_FILE);
const candidateIntegration = applyForward(baseIntegration, intRecords);
const candidateI18n = SUBDUB_COPY_NEW.reduce(
  (source, replacement, index) => source.replace(SUBDUB_COPY_OLD[index], replacement),
  applyForward(baseI18n, i18nRecords),
);
const physicalIntegration = fs.readFileSync(path.join(REPO_ROOT, INT_FILE), "utf8");
const physicalI18n = fs.readFileSync(path.join(REPO_ROOT, I18N_FILE), "utf8");

function swapAfterBlocks(source, recA, recB) {
  const idxA = source.indexOf(recA.after);
  const idxB = source.indexOf(recB.after);
  assert.ok(idxA !== -1 && idxB !== -1 && idxA < idxB);
  return source.slice(0, idxA) + recB.after + source.slice(idxA + recA.after.length, idxB) + recA.after + source.slice(idxB + recB.after.length);
}

function alterRecordAfter(rec) {
  if (rec.id === "integration-00") return rec.after.replace("voice-studio-filter", "voice-studio-filter-bad");
  if (rec.id === "integration-10") return rec.after.replace("audio-hub-review-pack-compose", "audio-hub-review-pack-bad");
  if (rec.id === "i18n-00") return rec.after.replace("Voice profile created.", "Voice profile created bad.");
  return rec.after.replace("voiceStudioActionFeedbackText(action", 'voiceStudioActionFeedbackText("bad"');
}

function makeSnapshotRows(locale, count = fixture.added_rows.length) {
  return fixture.added_rows.slice(0, count).map((row) => [row.key, row[locale]]);
}

test("1. fixture integrity and independent candidate match physical source", () => {
  assert.equal(rawFixture.length, FIXTURE_BYTES);
  assert.equal(fixtureSha, FIXTURE_SHA256);
  assert.equal(typeof fixture.spec_id, "string");
  assert.ok(fixture.spec_id.length > 0);
  assert.equal(fixture.base_sha, BASE_SHA);
  assert.equal(fixture.namespace.replace(/\.$/, ""), "customerVoiceStudio.feedback.action");
  assert.equal(fixture.actions.length, 18);
  assert.equal(fixture.records.length, 12);
  assert.equal(fixture.added_rows.length, 44);
  assert.deepEqual(intRecords.map((r) => r.id), Array.from({ length: 11 }, (_, i) => `integration-${String(i).padStart(2, "0")}`));
  assert.deepEqual(i18nRecords.map((r) => r.id), ["i18n-00"]);
  const lfFixture = rawFixture;
  const crlfFixture = Buffer.from(rawFixture.toString("latin1").replace(/\n/g, "\r\n"), "latin1");
  assert.notEqual(crlfFixture.length, FIXTURE_BYTES);
  for (const buf of [lfFixture, crlfFixture]) {
    const norm = canonicalFixtureBytes(buf);
    assert.equal(norm.length, FIXTURE_BYTES);
    assert.deepEqual(norm, rawFixture);
    assert.equal(crypto.createHash("sha256").update(norm).digest("hex"), FIXTURE_SHA256);
  }
  const loneCr = canonicalFixtureBytes(Buffer.from(rawFixture.toString("latin1").replace(/\n/g, "\r"), "latin1"));
  assert.notEqual(crypto.createHash("sha256").update(loneCr).digest("hex"), FIXTURE_SHA256);
  assert.equal(detectUniformEol(candidateIntegration), "LF");
  assert.equal(detectUniformEol(candidateIntegration.replace(/\n/g, "\r\n")), "CRLF");
  assert.throws(() => detectUniformEol(`${candidateIntegration}\r\n// mixed`), Error);
  assert.throws(() => detectUniformEol(`${candidateIntegration}\r// lone`), Error);
  assert.equal(physicalIntegration, toMatchingEol(candidateIntegration, detectUniformEol(physicalIntegration)));
  assert.equal(physicalI18n, toMatchingEol(candidateI18n, detectUniformEol(physicalI18n)));
});

test("2. inverse restores git BASE, preserves old identity, and is idempotent", () => {
  assert.equal(voiceStudioActionFeedbackHistoricalSource(candidateIntegration, INT_FILE), baseIntegration);
  assert.equal(voiceStudioActionFeedbackHistoricalSource(candidateI18n, I18N_FILE), baseI18n);
  assert.equal(voiceStudioActionFeedbackHistoricalSource(physicalIntegration, INT_FILE), toMatchingEol(baseIntegration, detectUniformEol(physicalIntegration)));
  assert.equal(voiceStudioActionFeedbackHistoricalSource(physicalI18n, I18N_FILE), toMatchingEol(baseI18n, detectUniformEol(physicalI18n)));
  assert.equal(voiceStudioActionFeedbackHistoricalSource(baseIntegration, INT_FILE), baseIntegration);
  assert.equal(voiceStudioActionFeedbackHistoricalSource(baseI18n, I18N_FILE), baseI18n);
  const onceInt = voiceStudioActionFeedbackHistoricalSource(candidateIntegration, INT_FILE);
  const onceI18n = voiceStudioActionFeedbackHistoricalSource(candidateI18n, I18N_FILE);
  assert.equal(voiceStudioActionFeedbackHistoricalSource(onceInt, INT_FILE), baseIntegration);
  assert.equal(voiceStudioActionFeedbackHistoricalSource(onceI18n, I18N_FILE), baseI18n);
  const r0 = fixture.added_rows[0];
  const reusedGeneric = baseI18n.replace(
    "  const VOICE_UI_COPY_ROWS = [",
    `    ["legacy.reuse", ${JSON.stringify(r0.vi)}, "Other EN", "Other ZH"],\n    ["legacy.reuse2", ${JSON.stringify(r0.vi)}, ${JSON.stringify(r0.en)}, "Other ZH"],\n    ["legacy.reuseZh", "Other VI", "Other EN", ${JSON.stringify(r0.zh)}],\n    ["legacy.esc", "Other \\"VI\\"", ${JSON.stringify(r0.en)}, ${JSON.stringify(r0.zh)}],\n  const VOICE_UI_COPY_ROWS = [`
  );
  assert.equal(voiceStudioActionFeedbackHistoricalSource(reusedGeneric, I18N_FILE), reusedGeneric);
});

test("3. LF/CRLF handling, backslash path normalization, foreign identity, and TypeError guards", () => {
  assert.equal(voiceStudioActionFeedbackHistoricalSource(candidateIntegration, "static\\portal\\integration.js"), baseIntegration);
  assert.equal(voiceStudioActionFeedbackHistoricalSource(candidateI18n, "static\\portal\\portal-i18n.js"), baseI18n);
  const crlf = (s) => s.replace(/\n/g, "\r\n");
  assert.equal(voiceStudioActionFeedbackHistoricalSource(crlf(candidateIntegration), INT_FILE), crlf(baseIntegration));
  assert.equal(voiceStudioActionFeedbackHistoricalSource(crlf(candidateI18n), I18N_FILE), crlf(baseI18n));
  assert.equal(voiceStudioActionFeedbackHistoricalSource(crlf(baseIntegration), INT_FILE), crlf(baseIntegration));
  assert.equal(voiceStudioActionFeedbackHistoricalSource(crlf(baseI18n), I18N_FILE), crlf(baseI18n));
  for (const foreign of ["static/portal/portal.js", "other/integration.js", "app.py", "static\\portal\\portal.js"]) {
    assert.equal(voiceStudioActionFeedbackHistoricalSource(candidateIntegration, foreign), candidateIntegration);
    assert.equal(voiceStudioActionFeedbackHistoricalSource(candidateI18n, foreign), candidateI18n);
  }
  for (const bad of [null, undefined, 123, {}, [], Buffer.from("x")]) {
    assert.throws(() => voiceStudioActionFeedbackHistoricalSource(bad, INT_FILE), TypeError);
    assert.throws(() => voiceStudioActionFeedbackHistoricalSource("x", bad), TypeError);
  }
});

test("4. unknown prefix/suffix, internal unrelated comments, nested braces, and outside EOL stay byte-exact", () => {
  const injectBefore = (text, anchor, insert) => {
    const idx = text.indexOf(anchor);
    assert.notEqual(idx, -1);
    return text.slice(0, idx) + insert + text.slice(idx);
  };
  const nestedAndComment = "\r\n    if (false) {\r\n    }\r\n    // unrelated CRLF comment\r\n";
  const prefix = "// prefix CRLF\r\n";
  const suffix = "\r\n// suffix CRLF\r\n";
  const augCandInt = prefix + injectBefore(candidateIntegration, intRecords[1].after, nestedAndComment) + suffix;
  const augBaseInt = prefix + injectBefore(baseIntegration, intRecords[1].before, nestedAndComment) + suffix;
  assert.equal(voiceStudioActionFeedbackHistoricalSource(augCandInt, INT_FILE), augBaseInt);
  const i18nComment = "\r\n  // unrelated i18n CRLF comment\r\n";
  const augCandI18n = prefix + injectBefore(candidateI18n, i18nRecords[0].after, i18nComment) + suffix;
  const augBaseI18n = prefix + injectBefore(baseI18n, i18nRecords[0].before, i18nComment) + suffix;
  assert.equal(voiceStudioActionFeedbackHistoricalSource(augCandI18n, I18N_FILE), augBaseI18n);
});

test("5. negative vectors for every record: partial, duplicate, altered, wrong owner, reorder, bad anchors", () => {
  for (const rec of fixture.records) {
    const cand = rec.file === INT_FILE ? candidateIntegration : candidateI18n;
    const partial = rec.id === "i18n-00"
      ? cand.replace(rec.after, `${rec.after.slice(0, 400)}\n  ];\n${rec.before}`)
      : cand.replace(rec.after, rec.before);
    assert.throws(() => voiceStudioActionFeedbackHistoricalSource(partial, rec.file), Error, `partial ${rec.id}`);
    const dup = cand.replace(rec.after, `${rec.after}\n${rec.after}`);
    assert.throws(() => voiceStudioActionFeedbackHistoricalSource(dup, rec.file), Error, `duplicate ${rec.id}`);
    const mutatedAfter = alterRecordAfter(rec);
    assert.notEqual(mutatedAfter, rec.after);
    assert.throws(() => voiceStudioActionFeedbackHistoricalSource(cand.replace(rec.after, mutatedAfter), rec.file), Error, `altered ${rec.id}`);
    const wrongOwner = rec.id === "i18n-00"
      ? `${rec.after}\n${cand.replace(rec.after, "")}`
      : `${rec.after}\n${cand.replace(rec.after, rec.before)}`;
    assert.throws(() => voiceStudioActionFeedbackHistoricalSource(wrongOwner, rec.file), Error, `wrong owner ${rec.id}`);
  }
  const partialHelper = candidateIntegration.replace(intRecords[0].after, `${intRecords[0].after.slice(0, 200)}\n  ]);\n${intRecords[0].before}`);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSource(partialHelper, INT_FILE), Error);
  const wrongSibling = candidateIntegration
    .replace(intRecords[2].after, intRecords[2].before)
    .replace('      if (action === "voice-vault-update") {', `      if (action === "voice-vault-update") {\n${intRecords[2].after}`);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSource(wrongSibling, INT_FILE), Error);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSource(swapAfterBlocks(candidateIntegration, intRecords[4], intRecords[5]), INT_FILE), Error);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSource(swapAfterBlocks(candidateIntegration, intRecords[2], intRecords[3]), INT_FILE), Error);
  const dupOwner = candidateIntegration.replace('      if (action === "voice-vault-create") {', '      if (action === "voice-vault-create") {\n      if (action === "voice-vault-create") {');
  assert.throws(() => voiceStudioActionFeedbackHistoricalSource(dupOwner, INT_FILE), Error);
  const earlyMutEnd = candidateIntegration.replace(intRecords[1].after, `\n  }\n${intRecords[1].after}`);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSource(earlyMutEnd, INT_FILE), Error);
  const mutStart = candidateIntegration.indexOf("  async function voiceStudioMutation(");
  const noMutEnd = candidateIntegration.slice(0, mutStart) + candidateIntegration.slice(mutStart).replace(/\n  \}/g, "\n    }");
  assert.throws(() => voiceStudioActionFeedbackHistoricalSource(noMutEnd, INT_FILE), Error);
});

test("6. negative vectors: mixed owned EOL, escaped/renamed i18n row, detached extra row/signal", () => {
  for (const rec of fixture.records.filter((r) => r.after.includes("\n"))) {
    const cand = rec.file === INT_FILE ? candidateIntegration : candidateI18n;
    const mixed = rec.after.replace("\n", "\r\n");
    assert.notEqual(mixed, rec.after);
    assert.throws(() => voiceStudioActionFeedbackHistoricalSource(cand.replace(rec.after, mixed), rec.file), Error, `mixed EOL ${rec.id}`);
    assert.throws(() => voiceStudioActionFeedbackHistoricalSource(`${cand}\n${mixed}`, rec.file), Error, `mixed EOL dup ${rec.id}`);
  }
  const row0 = fixture.added_rows[0];
  const short0 = row0.key.slice(NS_PREFIX.length);
  const escShort = `\\u0070${short0.slice(1)}`;
  const escapedRow = `    ["${escShort}", ${JSON.stringify(row0.vi)}, ${JSON.stringify(row0.en)}, ${JSON.stringify(row0.zh)}],`;
  const renamedRow = `    ["${short0}Renamed", ${JSON.stringify(row0.vi)}, ${JSON.stringify(row0.en)}, ${JSON.stringify(row0.zh)}],`;
  const escRenamedRow = `    ["\\u0072enamedRow", ${JSON.stringify(row0.vi)}, ${JSON.stringify(row0.en)}, ${JSON.stringify(row0.zh)}],`;
  const leadingCommaRow = `    , ["${escShort}", ${JSON.stringify(row0.vi)}, ${JSON.stringify(row0.en)}, ${JSON.stringify(row0.zh)}]`;
  const renamedAwayRow = JSON.stringify(["renamedAway", row0.vi, row0.en, row0.zh]);
  const leadingRenamedAway = `    , ${renamedAwayRow}`;
  assert.throws(() => voiceStudioActionFeedbackHistoricalSource(candidateI18n.replace(`"${short0}"`, `"${escShort}"`), I18N_FILE), Error);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSource(candidateI18n.replace(`"${short0}"`, `"${short0}Renamed"`), I18N_FILE), Error);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSource(candidateI18n.replace(`"${short0}"`, `"renamedAway"`), I18N_FILE), Error);
  for (const badRow of [escapedRow, renamedRow, escRenamedRow, leadingCommaRow, `    ${renamedAwayRow},`, leadingRenamedAway]) {
    const injectedBase = baseI18n.replace("  const VOICE_UI_COPY_ROWS = [", `  const VOICE_UI_COPY_ROWS = [\n${badRow}`);
    assert.throws(() => voiceStudioActionFeedbackHistoricalSource(injectedBase, I18N_FILE), Error);
  }
  const detachedFullRow = `    [${JSON.stringify(row0.key)}, ${JSON.stringify(row0.vi)}, ${JSON.stringify(row0.en)}, ${JSON.stringify(row0.zh)}],`;
  const detachedShortRow = `    [${JSON.stringify(short0)}, ${JSON.stringify(row0.vi)}, ${JSON.stringify(row0.en)}, ${JSON.stringify(row0.zh)}],`;
  for (const extra of [detachedFullRow, detachedShortRow, renamedRow, `    ${renamedAwayRow},`, leadingRenamedAway]) {
    const withExtra = candidateI18n.replace("  const VOICE_UI_COPY_ROWS = [", `  const VOICE_UI_COPY_ROWS = [\n${extra}`);
    assert.throws(() => voiceStudioActionFeedbackHistoricalSource(withExtra, I18N_FILE), Error);
  }
  for (const extra of [renamedAwayRow, leadingRenamedAway]) {
    assert.throws(() => voiceStudioActionFeedbackHistoricalSource(`${baseI18n}\n${extra}`, I18N_FILE), Error);
    assert.throws(() => voiceStudioActionFeedbackHistoricalSource(`${candidateI18n}\n${extra}`, I18N_FILE), Error);
  }
  assert.throws(() => voiceStudioActionFeedbackHistoricalSource(`${candidateIntegration}\n// voiceStudioActionFeedbackText`, INT_FILE), Error);
});

test("7. JS snapshot preserves unknown refs and strips strict 44 rows for vi/en/zh", () => {
  const u1 = Object.freeze(["other.alpha", "Alpha"]);
  const u2 = Object.freeze({ custom: "beta" });
  const unknownOnly = Object.freeze([u1, u2]);
  assert.equal(voiceStudioActionFeedbackHistoricalSnapshot(unknownOnly, "vi"), unknownOnly);
  for (const locale of ["vi", "en", "zh"]) {
    const rows = makeSnapshotRows(locale);
    const interleaved = Object.freeze([u1, ...rows.slice(0, 22), u2, ...rows.slice(22)]);
    const out = voiceStudioActionFeedbackHistoricalSnapshot(interleaved, locale);
    assert.notEqual(out, interleaved);
    assert.equal(out.length, 2);
    assert.equal(out[0], u1);
    assert.equal(out[1], u2);
    const ownedOnly = Object.freeze(rows);
    const emptyOut = voiceStudioActionFeedbackHistoricalSnapshot(ownedOnly, locale);
    assert.notEqual(emptyOut, ownedOnly);
    assert.deepEqual(emptyOut, []);
  }
});

test("8. JS snapshot rejects invalid types, unsupported locales, and bad owned sets/shapes", () => {
  for (const bad of [null, undefined, "str", 123, {}]) {
    assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot(bad, "vi"), TypeError);
    assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot([], bad), typeof bad === "string" ? RangeError : TypeError);
  }
  for (const badLocale of ["", "fr", "VI", "ja"]) {
    assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot([], badLocale), Error);
  }
  const viRows = makeSnapshotRows("vi");
  const enRows = makeSnapshotRows("en");
  assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot(viRows.slice(0, 43), "vi"), Error);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot([...viRows, viRows[0]], "vi"), Error);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot([...viRows.slice(0, 43), viRows[0]], "vi"), Error);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot([[viRows[0][0], "Altered"], ...viRows.slice(1)], "vi"), Error);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot(enRows, "vi"), Error);
  assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot([...viRows, [`${NS_PREFIX}extraUnknown`, "x"]], "vi"), Error);
  for (const badShape of [
    [[viRows[0][0]], ...viRows.slice(1)],
    [[viRows[0][0], viRows[0][1], "extra"], ...viRows.slice(1)],
    [[viRows[0][0], 123], ...viRows.slice(1)],
    [...viRows, viRows[0][0]],
    [...viRows, { key: viRows[0][0], value: viRows[0][1] }],
  ]) {
    assert.throws(() => voiceStudioActionFeedbackHistoricalSnapshot(badShape, "vi"), Error);
  }
});
