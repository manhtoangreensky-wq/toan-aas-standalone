import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { voiceStudioDetailLabelHistoricalSource } from "./helpers/voice-studio-detail-label-historical.mjs";
import { voiceUploadSelectionHistoricalSource } from "./helpers/voice-upload-selection-historical.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORTAL_FILE = "static/portal/portal.js";
const PORTAL_PATH = path.join(ROOT, "static", "portal", "portal.js");
const OLD_CALLS = [
  "renderFields(voiceStudioVaultFields(context), canUpdate, context, voiceStudioVaultValues(vault))",
  'renderFields(voiceStudioScriptFields(), canScriptCreate, context, { script_kind: "narration", language: String(vault.language || "vi"), pace_wpm: "145" })',
  "renderFields(voiceStudioScriptFields(), canUpdate, context, voiceStudioScriptValues(script))",
];
const NEW_CALLS = [
  'renderFields(voiceStudioVaultFields(context), canUpdate, context, voiceStudioVaultValues(vault), "voice-vault-" + String(vault.id))',
  'renderFields(voiceStudioScriptFields(), canScriptCreate, context, { script_kind: "narration", language: String(vault.language || "vi"), pace_wpm: "145" }, "voice-script-create-" + String(vault.id))',
  'renderFields(voiceStudioScriptFields(), canUpdate, context, voiceStudioScriptValues(script), "voice-script-" + scriptId)',
];
const PREFIX = '/* hdr */ const marker = "http://keep"; ';
const SUFFIX = " /* tail */ const keepEnd = 1;";

function makeFixture(detailLines, cardLines, eol = "\n", extra = "") {
  return [
    PREFIX + "function renderVoiceStudioDetail(vault, context) {",
    '  const tpl = `<span class="${context ? `{ok}` : \'x\'}"></span>`;',
    "  const re = /['\"{}\\/]/g; const ratio = 10 / 2; // inline comment",
    ...detailLines.map((line) => "  " + line + ";"),
    "}",
    "function renderVoiceScriptCard(script, context) {",
    "  const scriptId = String(script.id);",
    ...cardLines.map((line) => "  " + line + ";"),
    "}",
    extra,
  ].filter(Boolean).join(eol) + SUFFIX;
}

test("rejects non-string source or file", () => {
  assert.throws(() => voiceStudioDetailLabelHistoricalSource(null, PORTAL_FILE));
  assert.throws(() => voiceStudioDetailLabelHistoricalSource(123, PORTAL_FILE));
  assert.throws(() => voiceStudioDetailLabelHistoricalSource("ok", null));
  assert.throws(() => voiceStudioDetailLabelHistoricalSource("ok", undefined));
});

test("peels current portal.js to c9 with exact 3-call delta and idempotence", () => {
  const current = fs.readFileSync(PORTAL_PATH, "utf8");
  let expected = current;
  let expectedDeltaBytes = 0;
  for (let i = 0; i < NEW_CALLS.length; i += 1) {
    const first = expected.indexOf(NEW_CALLS[i]);
    assert.notEqual(first, -1, "expected approved new call in current portal.js");
    assert.equal(expected.indexOf(NEW_CALLS[i], first + NEW_CALLS[i].length), -1);
    expected = expected.slice(0, first) + OLD_CALLS[i] + expected.slice(first + NEW_CALLS[i].length);
    expectedDeltaBytes += Buffer.byteLength(NEW_CALLS[i], "utf8") - Buffer.byteLength(OLD_CALLS[i], "utf8");
  }
  const peeled = voiceStudioDetailLabelHistoricalSource(current, PORTAL_FILE);
  assert.equal(peeled, expected);
  assert.equal(Buffer.byteLength(current, "utf8") - Buffer.byteLength(peeled, "utf8"), expectedDeltaBytes);
  assert.equal(voiceStudioDetailLabelHistoricalSource(peeled, PORTAL_FILE), peeled);
  assert.equal(voiceStudioDetailLabelHistoricalSource(current, "static/portal/portal-i18n.js"), current);
});

test("preserves LF, CRLF, non-EOL prefix/suffix, identity, and idempotence on finite fixtures", () => {
  for (const eol of ["\n", "\r\n"]) {
    const current = makeFixture([NEW_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[2]], eol);
    const old = makeFixture([OLD_CALLS[0], OLD_CALLS[1]], [OLD_CALLS[2]], eol);
    const peeled = voiceStudioDetailLabelHistoricalSource(current, PORTAL_FILE);
    assert.equal(peeled, old);
    assert.ok(peeled.startsWith(PREFIX) && peeled.endsWith(SUFFIX));
    assert.equal(peeled.includes("\r\n"), eol === "\r\n");
    assert.equal(/(?<!\r)\n/.test(peeled), eol === "\n");
    assert.equal(voiceStudioDetailLabelHistoricalSource(peeled, PORTAL_FILE), peeled);
    assert.equal(voiceStudioDetailLabelHistoricalSource(old, PORTAL_FILE), old);
    assert.equal(voiceStudioDetailLabelHistoricalSource(current, "static/portal/integration.js"), current);
  }
  const unrelated = PREFIX + "const noop = 1;" + SUFFIX;
  assert.equal(voiceStudioDetailLabelHistoricalSource(unrelated, PORTAL_FILE), unrelated);
});

test("throws on partial (3 cases) and duplicate (3 cases)", () => {
  const partials = [
    makeFixture([OLD_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[2]]),
    makeFixture([NEW_CALLS[0], OLD_CALLS[1]], [NEW_CALLS[2]]),
    makeFixture([NEW_CALLS[0], NEW_CALLS[1]], [OLD_CALLS[2]]),
  ];
  for (const src of partials) assert.throws(() => voiceStudioDetailLabelHistoricalSource(src, PORTAL_FILE));
  assert.throws(() => voiceUploadSelectionHistoricalSource(partials[0], PORTAL_FILE), /Unreviewed voice studio detail label history/);
  const duplicates = [
    makeFixture([NEW_CALLS[0], NEW_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[2]]),
    makeFixture([NEW_CALLS[0], NEW_CALLS[1], NEW_CALLS[1]], [NEW_CALLS[2]]),
    makeFixture([NEW_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[2], NEW_CALLS[2]]),
  ];
  for (const src of duplicates) assert.throws(() => voiceStudioDetailLabelHistoricalSource(src, PORTAL_FILE));
});

test("throws on changed namespace, wrong owner, and detached calls", () => {
  const changed = [
    makeFixture([NEW_CALLS[0].replace("voice-vault-", "voice-vault-v2-"), NEW_CALLS[1]], [NEW_CALLS[2]]),
    makeFixture([NEW_CALLS[0], NEW_CALLS[1].replace("voice-script-create-", "other-create-")], [NEW_CALLS[2]]),
    makeFixture([NEW_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[2].replace("voice-script-", "voice-script-alt-")]),
  ];
  for (const src of changed) assert.throws(() => voiceStudioDetailLabelHistoricalSource(src, PORTAL_FILE));
  const wrongOwner = [
    makeFixture([NEW_CALLS[0], NEW_CALLS[1], NEW_CALLS[2]], [OLD_CALLS[2]]),
    makeFixture([OLD_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[0], NEW_CALLS[2]]),
    makeFixture([NEW_CALLS[0], OLD_CALLS[1]], [NEW_CALLS[1], NEW_CALLS[2]]),
  ];
  for (const src of wrongOwner) assert.throws(() => voiceStudioDetailLabelHistoricalSource(src, PORTAL_FILE));
  const detached = [
    makeFixture([NEW_CALLS[0], NEW_CALLS[1]], [OLD_CALLS[2]], "\n", "function detachedHost() {\n  " + NEW_CALLS[2] + ";\n}"),
    makeFixture([OLD_CALLS[0], NEW_CALLS[1]], [NEW_CALLS[2]], "\n", "function detachedHost() {\n  " + NEW_CALLS[0] + ";\n}"),
    PREFIX + "function otherFn() { " + NEW_CALLS.join("; ") + "; }" + SUFFIX,
  ];
  for (const src of detached) assert.throws(() => voiceStudioDetailLabelHistoricalSource(src, PORTAL_FILE));
});
