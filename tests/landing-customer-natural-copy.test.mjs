import assert from "node:assert/strict";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import {
  LANDING_NATURAL_AFTER_BLOCK_LF_SHA256,
  LANDING_NATURAL_AFTER_LF_SHA256,
  LANDING_NATURAL_BASE_SHA,
  LANDING_NATURAL_BEFORE_BLOCK_LF_SHA256,
  LANDING_NATURAL_BEFORE_LF_SHA256,
  LANDING_NATURAL_FAILURE_PREFIX,
  LANDING_NATURAL_FIXTURE_LF_SHA256,
  LANDING_NATURAL_TARGET_FILE,
  applyLandingCustomerNaturalHistorical,
  validateLandingNaturalFixture,
} from "./helpers/landing-customer-natural-historical.mjs";
import { recoveryNaturalHistoricalSource } from "./helpers/recovery-natural-historical.mjs";
import { applyStep6ClosureHistorical } from "./helpers/step6-closure-historical.mjs";
import "./landing-customer-natural-history-pressure.test.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixturePath = path.join(root, "tests", "fixtures", "landing-customer-natural-copy.json");
const rawFixtureBytes = fs.readFileSync(fixturePath);
const fixture = JSON.parse(rawFixtureBytes.toString("utf8").replace(/\r\n/g, "\n"));
const gitBaseLf = execFileSync("git", ["show", `${LANDING_NATURAL_BASE_SHA}:${LANDING_NATURAL_TARGET_FILE}`], {
  cwd: root,
  encoding: "utf8",
  maxBuffer: 12e6,
}).replace(/\r\n/g, "\n");
// LNC historical-after input after peeling the later RECOVERY-NATURAL-COPY stage.
const physicalRaw = recoveryNaturalHistoricalSource(
  fs.readFileSync(path.join(root, "static", "portal", "portal-i18n.js"), "utf8"),
  LANDING_NATURAL_TARGET_FILE
);
const physicalLf = physicalRaw.replace(/\r\n/g, "\n");

const sha256Hex = (text) => crypto.createHash("sha256").update(text, "utf8").digest("hex");

function loadMessagesFromSource(source) {
  const document = { title: "", documentElement: { lang: "", setAttribute() {} } };
  const window = { document, navigator: { language: "vi" }, dispatchEvent() {}, CustomEvent: function CustomEvent() {} };
  const context = vm.createContext({ window, document, Intl, Date, Number, String, Object, Array, Set, Map, Math, RegExp });
  vm.runInContext(source, context, { filename: "portal-i18n.js" });
  return window.TOANAASI18n.messages;
}

function parseLocaleLineRanges(lines) {
  const ranges = Object.create(null);
  let inLanding = false;
  let active = null;
  let start = -1;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (!inLanding) {
      if (/^\s*const\s+LANDING_MESSAGES\s*=\s*\{\s*$/.test(line)) inLanding = true;
      continue;
    }
    if (line === "  };") break;
    const open = line.match(/^    (vi|en|zh):\s*\{\s*$/);
    if (open) {
      active = open[1];
      start = i;
      continue;
    }
    if (active && /^    \},?\s*$/.test(line)) {
      ranges[active] = { start, end: i };
      active = null;
    }
  }
  return ranges;
}

function buildPostimageLf(baseLf, rows) {
  const lines = baseLf.split("\n");
  const ranges = parseLocaleLineRanges(lines);
  for (const row of rows) {
    const oldLine = `      ${JSON.stringify(row.key)}: ${JSON.stringify(row.old)},`;
    const newLine = `      ${JSON.stringify(row.key)}: ${JSON.stringify(row.new)},`;
    const { start, end } = ranges[row.locale];
    let hit = -1;
    for (let i = start + 1; i < end; i += 1) {
      if (lines[i] === oldLine) {
        assert.equal(hit, -1, `duplicate old line for ${row.locale}.${row.key}`);
        hit = i;
      }
    }
    assert.notEqual(hit, -1, `missing old line for ${row.locale}.${row.key}`);
    lines[hit] = newLine;
  }
  return lines.join("\n");
}

for (const locale of ["vi", "en", "zh"]) {
  test(`physical portal-i18n.js ${locale} matches all 26 approved natural landing values`, () => {
    const currentMessages = loadMessagesFromSource(physicalLf);
    const baseMessages = loadMessagesFromSource(gitBaseLf);
    const currentLandingKeys = Object.keys(currentMessages[locale]).filter((k) => k.startsWith("landing."));
    const baseLandingKeys = Object.keys(baseMessages[locale]).filter((k) => k.startsWith("landing."));
    assert.equal(currentLandingKeys.length, 92);
    assert.deepEqual(currentLandingKeys, baseLandingKeys);

    const localeRows = fixture.rows.filter((row) => row.locale === locale);
    assert.equal(localeRows.length, 26);
    for (const row of localeRows) {
      const actual = currentMessages[locale][row.key];
      assert.equal(actual, row.new, `${locale}.${row.key} must match approved natural copy`);
      assert.notEqual(actual, row.old, `${locale}.${row.key} must differ from BASE`);
      if (locale === "vi") {
        assert.doesNotMatch(actual, /\b(?:signed|session|ownership|browser|provider|webhook|payos|adapter|engine|capability|fabricated|ledger)\b|phiên đăng nhập|quyền sở hữu|trình duyệt|hệ thống xử lý|nhà cung cấp|sổ ghi Xu|gọi lại từ PayOS|đường dẫn tạm thời đã ký|trạng thái hoàn tất giả|dựng giả|chuyển cảnh/i);
      } else if (locale === "en") {
        assert.doesNotMatch(actual, /[\u00C0-\u024F]/u);
        assert.doesNotMatch(actual, /signed session|ownership check|payos|xu ledgers|provider secrets|signed url|fabricated|web-app-owned|web authoring|web audit|replay motion|adapter|guarded connection/i);
      } else {
        assert.doesNotMatch(actual, /已验证|所有权|操作记录|服务商密钥|回调通知|账本|伪造|限时安全链接|重播动效|受保护的连接/);
      }
    }
  });
}

test("physical portal-i18n.js diff against git BASE touches only the 78 accepted rows and preserves protected copy", () => {
  assert.equal(sha256Hex(gitBaseLf), LANDING_NATURAL_BEFORE_LF_SHA256);
  assert.equal(sha256Hex(physicalLf), LANDING_NATURAL_AFTER_LF_SHA256);
  const baseBlock = gitBaseLf.match(/  const LANDING_MESSAGES = \{[\s\S]*?\n  \};/);
  const physBlock = physicalLf.match(/  const LANDING_MESSAGES = \{[\s\S]*?\n  \};/);
  assert.ok(baseBlock && physBlock);
  assert.equal(sha256Hex(baseBlock[0]), LANDING_NATURAL_BEFORE_BLOCK_LF_SHA256);
  assert.equal(sha256Hex(physBlock[0]), LANDING_NATURAL_AFTER_BLOCK_LF_SHA256);

  const currentMessages = loadMessagesFromSource(physicalLf);
  const baseMessages = loadMessagesFromSource(gitBaseLf);
  assert.deepEqual(Object.keys(currentMessages), Object.keys(baseMessages));

  const diffs = [];
  for (const loc of Object.keys(baseMessages)) {
    const baseKeys = Object.keys(baseMessages[loc]);
    const currKeys = Object.keys(currentMessages[loc]);
    assert.deepEqual(currKeys, baseKeys, `key order mismatch in locale ${loc}`);
    for (const key of baseKeys) {
      if (currentMessages[loc][key] !== baseMessages[loc][key]) {
        diffs.push({ locale: loc, key, old: baseMessages[loc][key], new: currentMessages[loc][key] });
      }
    }
  }
  assert.equal(diffs.length, 78);
  assert.deepEqual(
    new Map(diffs.map((d) => [`${d.locale}:${d.key}`, d])),
    new Map(fixture.rows.map((r) => [`${r.locale}:${r.key}`, { locale: r.locale, key: r.key, old: r.old, new: r.new }]))
  );

  for (const loc of ["vi", "en", "zh"]) {
    for (const protectedKey of ["landing.hero.title", "landing.hero.titleEmphasis", "landing.workflow.body", "landing.proof.companionOptional"]) {
      assert.equal(currentMessages[loc][protectedKey], baseMessages[loc][protectedKey], `${loc}.${protectedKey} must stay unchanged`);
    }
    assert.ok(currentMessages[loc]["landing.trust.body"].includes("Telegram"));
    assert.ok(currentMessages[loc]["landing.trust.workspace.body"].includes("Telegram"));
  }

  assert.equal(applyLandingCustomerNaturalHistorical(physicalLf, LANDING_NATURAL_TARGET_FILE), gitBaseLf);
  assert.equal(applyStep6ClosureHistorical(physicalLf, LANDING_NATURAL_TARGET_FILE), gitBaseLf);
  const gitBaseExpectedRaw = physicalRaw.includes("\r\n") ? gitBaseLf.replace(/\n/g, "\r\n") : gitBaseLf;
  assert.equal(applyLandingCustomerNaturalHistorical(physicalRaw, LANDING_NATURAL_TARGET_FILE), gitBaseExpectedRaw);
});

test("historical helper inverts LF/CRLF owned block with foreign mixed EOL/outside edits and preserves non-owned inputs", () => {
  assert.equal(sha256Hex(rawFixtureBytes.toString("utf8").replace(/\r\n/g, "\n")), LANDING_NATURAL_FIXTURE_LF_SHA256);
  const postLf = buildPostimageLf(gitBaseLf, fixture.rows);
  assert.equal(sha256Hex(postLf), LANDING_NATURAL_AFTER_LF_SHA256);
  assert.equal(applyLandingCustomerNaturalHistorical(postLf, LANDING_NATURAL_TARGET_FILE), gitBaseLf);
  assert.equal(applyStep6ClosureHistorical(postLf, LANDING_NATURAL_TARGET_FILE), gitBaseLf);

  const postCrlf = postLf.replace(/\n/g, "\r\n");
  const baseCrlf = gitBaseLf.replace(/\n/g, "\r\n");
  assert.equal(applyLandingCustomerNaturalHistorical(postCrlf, LANDING_NATURAL_TARGET_FILE), baseCrlf);
  assert.equal(applyStep6ClosureHistorical(postCrlf, LANDING_NATURAL_TARGET_FILE), baseCrlf);

  const mixedOuterEol = postLf.replace("\n", "\r\n");
  assert.notEqual(mixedOuterEol, postLf);
  assert.equal(applyLandingCustomerNaturalHistorical(mixedOuterEol, LANDING_NATURAL_TARGET_FILE), gitBaseLf.replace("\n", "\r\n"));

  const baseBlockMatch = gitBaseLf.match(/  const LANDING_MESSAGES = \{[\s\S]*?\n  \};/);
  const postBlockMatch = postLf.match(/  const LANDING_MESSAGES = \{[\s\S]*?\n  \};/);
  assert.ok(baseBlockMatch && postBlockMatch);
  const baseBlockLf = baseBlockMatch[0];
  const postBlockLf = postBlockMatch[0];
  const origPrefix = postLf.slice(0, postBlockMatch.index);
  const origSuffix = postLf.slice(postBlockMatch.index + postBlockLf.length);
  const mutatedSuffix = origSuffix.replace(
    '"dashboard.summary.kicker": "TOAN AAS / Không gian làm việc",',
    '"dashboard.summary.kicker": "HISTORICAL-OUTSIDE-STAGE",'
  );
  assert.notEqual(mutatedSuffix, origSuffix);
  const foreignPrefix = `/* foreign crlf */\r\n/* foreign lf */\n${origPrefix}`;
  const foreignSuffix = `${mutatedSuffix}\n/* foreign tail crlf */\r\n`;

  const wrappedLf = foreignPrefix + postBlockLf + foreignSuffix;
  const invWrappedLf = applyLandingCustomerNaturalHistorical(wrappedLf, LANDING_NATURAL_TARGET_FILE);
  assert.equal(invWrappedLf, foreignPrefix + baseBlockLf + foreignSuffix);
  assert.equal(invWrappedLf.slice(0, foreignPrefix.length), foreignPrefix);
  assert.equal(invWrappedLf.slice(invWrappedLf.length - foreignSuffix.length), foreignSuffix);
  assert.equal(invWrappedLf.slice(foreignPrefix.length, invWrappedLf.length - foreignSuffix.length), baseBlockLf);
  assert.equal(applyStep6ClosureHistorical(wrappedLf, LANDING_NATURAL_TARGET_FILE), foreignPrefix + baseBlockLf + foreignSuffix);

  const baseBlockCrlf = baseBlockLf.replace(/\n/g, "\r\n");
  const wrappedCrlf = foreignPrefix + postBlockLf.replace(/\n/g, "\r\n") + foreignSuffix;
  const invWrappedCrlf = applyLandingCustomerNaturalHistorical(wrappedCrlf, LANDING_NATURAL_TARGET_FILE);
  assert.equal(invWrappedCrlf, foreignPrefix + baseBlockCrlf + foreignSuffix);
  assert.equal(invWrappedCrlf.slice(0, foreignPrefix.length), foreignPrefix);
  assert.equal(invWrappedCrlf.slice(invWrappedCrlf.length - foreignSuffix.length), foreignSuffix);
  assert.equal(invWrappedCrlf.slice(foreignPrefix.length, invWrappedCrlf.length - foreignSuffix.length), baseBlockCrlf);

  assert.equal(applyLandingCustomerNaturalHistorical(gitBaseLf, LANDING_NATURAL_TARGET_FILE), gitBaseLf);
  assert.equal(applyLandingCustomerNaturalHistorical(baseCrlf, LANDING_NATURAL_TARGET_FILE), baseCrlf);
  assert.equal(applyLandingCustomerNaturalHistorical(applyLandingCustomerNaturalHistorical(postLf, LANDING_NATURAL_TARGET_FILE), LANDING_NATURAL_TARGET_FILE), gitBaseLf);

  for (const foreign of ["static/portal/portal.js", "static/portal/integration.js", "static/portal/portal-theme.css", "static/portal/portal-motion.js", "static/portal/portal-auth.js"]) {
    assert.equal(applyLandingCustomerNaturalHistorical(postLf, foreign), postLf);
  }
  const r0 = fixture.rows[0];
  const singleRowSnippet = `      ${JSON.stringify(r0.key)}: ${JSON.stringify(r0.new)},`;
  assert.equal(applyLandingCustomerNaturalHistorical(singleRowSnippet, "static/portal/portal-auth.js"), singleRowSnippet);
  assert.equal(applyLandingCustomerNaturalHistorical("", LANDING_NATURAL_TARGET_FILE), "");
  assert.equal(applyLandingCustomerNaturalHistorical("const unrelated = 1;\n", LANDING_NATURAL_TARGET_FILE), "const unrelated = 1;\n");
  assert.equal(applyLandingCustomerNaturalHistorical("const unrelated = 1;\r\n", LANDING_NATURAL_TARGET_FILE), "const unrelated = 1;\r\n");

  for (const bad of [null, undefined, 42, true, Buffer.from("x"), ["x"], {}, new String("x")]) {
    assert.throws(() => applyLandingCustomerNaturalHistorical(bad, LANDING_NATURAL_TARGET_FILE), TypeError);
    assert.throws(() => applyLandingCustomerNaturalHistorical("x", bad), TypeError);
    assert.throws(() => applyStep6ClosureHistorical(bad, LANDING_NATURAL_TARGET_FILE), TypeError);
    assert.throws(() => applyStep6ClosureHistorical("x", bad), TypeError);
  }
});

test("historical helper fails closed on partial, mutated, duplicate, swapped, out-of-scope, invalid EOL, and malformed fixture", () => {
  const postLf = buildPostimageLf(gitBaseLf, fixture.rows);
  const r0 = fixture.rows[0];
  const r1 = fixture.rows[1];
  const r0Line = `      ${JSON.stringify(r0.key)}: ${JSON.stringify(r0.new)},`;
  const r1Line = `      ${JSON.stringify(r1.key)}: ${JSON.stringify(r1.new)},`;
  const failRe = { message: new RegExp(`^${LANDING_NATURAL_FAILURE_PREFIX}`) };

  const partial1 = buildPostimageLf(gitBaseLf, [r0]);
  const partial77 = buildPostimageLf(gitBaseLf, fixture.rows.slice(0, 77));
  const deleted = postLf.replace(`${r0Line}\n`, "");
  const mutated = postLf.replace(JSON.stringify(r0.new), JSON.stringify(`${r0.new} (edited)`));
  const dupInline = postLf.replace(r0Line, `${r0Line}\n${r0Line}`);
  const dupComment = `${postLf}\n// ${JSON.stringify(r0.key)}: ${JSON.stringify(r0.new)}\n`;
  const preimageWithOutsideSig = `${gitBaseLf}\n// ${JSON.stringify(r0.key)}: ${JSON.stringify(r0.new)}\n`;
  const blockMatch = postLf.match(/  const LANDING_MESSAGES = \{[\s\S]*?\n  \};/);
  assert.ok(blockMatch);
  const dupBlock = `${postLf}\n${blockMatch[0]}\n`;
  const swappedOrder = postLf.replace(r0Line, "__ROW_SWAP__").replace(r1Line, r0Line).replace("__ROW_SWAP__", r1Line);
  const swappedLandingBlock = blockMatch[0].replace("    vi: {", "    __LOC_SWAP__: {").replace("    en: {", "    vi: {").replace("    __LOC_SWAP__: {", "    en: {");
  const swappedLocale = postLf.slice(0, blockMatch.index) + swappedLandingBlock + postLf.slice(blockMatch.index + blockMatch[0].length);
  const outsideTitle = postLf.replace('"landing.hero.title": "Biến ý tưởng thành quy trình nội dung rõ ràng.",', '"landing.hero.title": "Biến ý tưởng thành quy trình nội dung mới.",');
  const outsideWorkflow = postLf.replace('"landing.workflow.body": "Chọn công cụ, chuẩn bị nội dung, rồi xem lại và lưu khi sẵn sàng.",', '"landing.workflow.body": "Edited.",');
  const mixedOwnedEol = postLf.replace(`${r0Line}\n`, `${r0Line}\r\n`);
  const bareCr = postLf.replace(`${r0Line}\n`, `${r0Line}\r`);

  for (const badSource of [r0Line, partial1, partial77, deleted, mutated, dupInline, dupComment, preimageWithOutsideSig, dupBlock, swappedOrder, swappedLocale, outsideTitle, outsideWorkflow, mixedOwnedEol, bareCr]) {
    assert.notEqual(badSource, postLf, "negative mutation must not be a no-op");
    assert.throws(() => applyLandingCustomerNaturalHistorical(badSource, LANDING_NATURAL_TARGET_FILE), failRe);
  }

  const origReadFileSync = fs.readFileSync;
  try {
    fs.readFileSync = () => Buffer.from("{}");
    assert.throws(() => applyLandingCustomerNaturalHistorical(postLf, LANDING_NATURAL_TARGET_FILE), failRe);
    const bareCrFixture = rawFixtureBytes.toString("utf8").replace(/\r\n/g, "\n").replace('"landing.hero.body"', '"landing.hero.body"\r');
    fs.readFileSync = () => Buffer.from(bareCrFixture, "utf8");
    assert.throws(() => applyLandingCustomerNaturalHistorical(postLf, LANDING_NATURAL_TARGET_FILE), failRe);
  } finally {
    fs.readFileSync = origReadFileSync;
  }

  assert.throws(() => validateLandingNaturalFixture({ ...fixture, schema: "bad.v1" }), failRe);
  assert.throws(() => validateLandingNaturalFixture({ ...fixture, rows: fixture.rows.slice(0, 77) }), failRe);
  const noopRows = fixture.rows.map((r, i) => (i === 0 ? { ...r, old: r.new } : r));
  assert.throws(() => validateLandingNaturalFixture({ ...fixture, rows: noopRows }), failRe);
  const dupRows = fixture.rows.map((r, i) => (i === 1 ? { ...r, key: r0.key } : r));
  assert.throws(() => validateLandingNaturalFixture({ ...fixture, rows: dupRows }), failRe);
  const reorderedEn = fixture.rows.map((r, i) => (i === 26 ? { ...fixture.rows[27], locale: "en" } : i === 27 ? { ...fixture.rows[26], locale: "en" } : r));
  assert.throws(() => validateLandingNaturalFixture({ ...fixture, rows: reorderedEn }), failRe);
});
