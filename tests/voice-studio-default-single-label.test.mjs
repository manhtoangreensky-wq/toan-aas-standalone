import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import "./voice-studio-default-label-pressure.test.mjs";
import { adminCustomerCreateDialogHistoricalSource } from "./helpers/admin-customer-create-dialog-historical.mjs";
import { adminCustomerDialogVisualHistoricalSource } from "./helpers/admin-customer-dialog-visual-historical.mjs";
import { recoveryNaturalHistoricalSource } from "./helpers/recovery-natural-historical.mjs";
import { voiceStudioDefaultLabelHistoricalSource } from "./helpers/voice-studio-default-label-historical.mjs";
import {
  VAULT_ID, replaceOnce, applyExpectedEdits, swapOnce, loadPortalHarness,
  splitFieldBlocks, extractLabelsFor, extractFieldBlockById, makeRouteRaw,
  measureNoIo, baseBlocksInner, isNonAppPath, gitOut, readRaw, toLf, sha256Hex, byteLen, PUBLISHED_POSTIMAGES,
} from "./helpers/voice-studio-default-single-label-subject.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const BASE_SHA = "382155fba311069f344975661cc7b73627f70578";
const PORTAL_FILE = "static/portal/portal.js";
const I18N_FILE = "static/portal/portal-i18n.js";
const PORTAL_PIN = {
  before_lf_sha256: "fd7c3cb0e2c316d7a72db066027a1c0a8552bd70efd8aa07e42decd2c2febfd3",
  published_lf_sha256: "2707b89eed9756eaa62a80fff8f796b3ba5a5fcdce66605088500c749ff964da",
  after_lf_sha256: "01a31bec47cd6c5019efe81c0de715e8690eeccdac7eabf26060c92fe86157b9",
  before_bytes: 4620853,
  published_bytes: 4621030,
  after_bytes: 4621142,
  records: 3,
};
const I18N_PIN_SHA256 = "ea226b5e794c0970542ed24b66e8749396d72c0a64a4dcc48c46db12dcd0b79f";
const EDITS = [
  {
    file: PORTAL_FILE,
    old:
      '        const checkboxLabel = field.checkboxLabelKey\n' +
      '          ? uiText(field.checkboxLabelKey, field.checkboxLabel || "Tôi xác nhận")\n' +
      '          : (field.checkboxLabel || "Tôi xác nhận");',
    new:
      '        const checkboxLabel = field.singleCheckboxLabel === true && !hasRequiredIndicator\n' +
      '          ? fieldLabel\n' +
      '          : field.checkboxLabelKey\n' +
      '            ? uiText(field.checkboxLabelKey, field.checkboxLabel || "Tôi xác nhận")\n' +
      '            : (field.checkboxLabel || "Tôi xác nhận");',
  },
  {
    file: PORTAL_FILE,
    old:
      '      return `<div class="portal-field${wide ? " portal-field--wide" : ""}"${wrapperData}><label for="${id}">${safeText(fieldLabel)}${requiredMark}</label>${control}${help}${staged}${referencePicker}</div>`;',
    new:
      '      return `<div class="portal-field${wide ? " portal-field--wide" : ""}"${wrapperData}>${field.type === "checkbox" && field.singleCheckboxLabel === true && !hasRequiredIndicator && field.control !== "textarea" && field.control !== "select" ? "" : `<label for="${id}">${safeText(fieldLabel)}${requiredMark}</label>`}${control}${help}${staged}${referencePicker}</div>`;',
  },
  {
    file: PORTAL_FILE,
    old:
      '      { name: "is_default", label: voiceStudioText("field.isDefault.label", "Ưu tiên hồ sơ này"), type: "checkbox", checkboxLabelKey: "customerVoiceStudio.field.isDefault.confirm", help: voiceStudioText("field.isDefault.help", "") },',
    new:
      '      { name: "is_default", label: voiceStudioText("field.isDefault.label", "Ưu tiên hồ sơ này"), type: "checkbox", singleCheckboxLabel: true, checkboxLabelKey: "customerVoiceStudio.field.isDefault.confirm", help: voiceStudioText("field.isDefault.help", "") },',
  },
];
const CANONICAL_LABEL = {
  vi: "Ưu tiên hồ sơ này trong phòng thu",
  en: "Prefer this profile in Voice Studio",
  zh: "在语音工作室优先使用此档案",
};
const OLD_CONFIRM = {
  vi: "Ưu tiên hồ sơ này",
  en: "Prefer this profile",
  zh: "优先使用此档案",
};
const HELP_TEXT = {
  vi: "Tùy chọn này chỉ áp dụng trong không gian làm việc này, không làm thay đổi cài đặt ở các công cụ hoặc dịch vụ khác.",
  en: "This preference applies only in this workspace and does not update settings in other tools or services.",
  zh: "此偏好设置仅适用于当前工作区，不会更改其他工具或服务中的设置。",
};
const gitShowLf = (rel) => gitOut(root, ["show", `${BASE_SHA}:${rel}`]);
const buildPublishedPortalLf = (basePortalLf) => {
  assert.equal(EDITS.length, PORTAL_PIN.records);
  assert.equal(PUBLISHED_POSTIMAGES.length, PORTAL_PIN.records);
  return applyExpectedEdits(basePortalLf, EDITS.map((edit, idx) => ({ file: edit.file, old: edit.old, new: PUBLISHED_POSTIMAGES[idx] })));
};
const readLocal = (rel) => readRaw(root, rel);

test("raw portal.js matches independent 3-record BASE oracle, pins, unchanged i18n, and 1-file app scope", () => {
  const basePortalLf = gitShowLf(PORTAL_FILE);
  const publishedPortalLf = buildPublishedPortalLf(basePortalLf);
  const physPortalLf = toLf(adminCustomerCreateDialogHistoricalSource(readLocal(PORTAL_FILE), PORTAL_FILE));
  const baseI18nLf = gitShowLf(I18N_FILE);
  const physI18nLf = toLf(readLocal(I18N_FILE));
  assert.equal(EDITS.length, PORTAL_PIN.records);
  const expectedPortalLf = applyExpectedEdits(basePortalLf, EDITS);
  assert.equal(sha256Hex(basePortalLf), PORTAL_PIN.before_lf_sha256);
  assert.equal(byteLen(basePortalLf), PORTAL_PIN.before_bytes);
  assert.equal(sha256Hex(publishedPortalLf), PORTAL_PIN.published_lf_sha256);
  assert.equal(byteLen(publishedPortalLf), PORTAL_PIN.published_bytes);
  assert.equal(sha256Hex(expectedPortalLf), PORTAL_PIN.after_lf_sha256);
  assert.equal(byteLen(expectedPortalLf), PORTAL_PIN.after_bytes);
  assert.equal(physPortalLf, expectedPortalLf);
  assert.equal(sha256Hex(physPortalLf), PORTAL_PIN.after_lf_sha256);
  assert.equal(physI18nLf, baseI18nLf);
  assert.equal(sha256Hex(physI18nLf), I18N_PIN_SHA256);
  const themeFile = "static/portal/portal-theme.css";
  const rawAppChanged = gitOut(root, ["diff", "--name-only", BASE_SHA]).split("\n").map((s) => s.trim()).filter((p) => p && !isNonAppPath(p)).sort();
  const appChanged = rawAppChanged.filter((p) => {
    if (p !== themeFile) return true;
    const baseThemeLf = gitShowLf(themeFile);
    const physThemeRaw = readLocal(themeFile);
    const invertedThemeLf = toLf(adminCustomerDialogVisualHistoricalSource(physThemeRaw, themeFile));
    assert.equal(invertedThemeLf, baseThemeLf);
    return toLf(physThemeRaw) === baseThemeLf;
  });
  assert.deepEqual(appChanged, [PORTAL_FILE]);
  const untrackedApp = gitOut(root, ["ls-files", "--others", "--exclude-standard"]).split("\n").map((s) => s.trim()).filter((p) => p && !isNonAppPath(p));
  assert.deepEqual(untrackedApp, []);
});

test("Voice Studio is_default renders one canonical label across VI/EN/ZH create and detail permutations", () => {
  const actualPortal = readLocal(PORTAL_FILE);
  const basePortal = gitShowLf(PORTAL_FILE);
  const publishedPortal = buildPublishedPortalLf(basePortal);
  const i18n = readLocal(I18N_FILE);
  for (const locale of ["vi", "en", "zh"]) {
    const actual = loadPortalHarness(locale, actualPortal, i18n);
    const base = loadPortalHarness(locale, basePortal, i18n);
    const published = loadPortalHarness(locale, publishedPortal, i18n);
    const actualFields = actual.voiceStudioVaultFields({});
    const baseFields = base.voiceStudioVaultFields({});
    const publishedFields = published.voiceStudioVaultFields({});
    const defaultIdx = actualFields.findIndex((f) => f.name === "is_default");
    assert.ok(defaultIdx >= 0);
    assert.equal(actualFields[defaultIdx].singleCheckboxLabel, true);
    assert.equal(actualFields[defaultIdx].checkboxLabelKey, "customerVoiceStudio.field.isDefault.confirm");
    assert.equal(baseFields[defaultIdx].singleCheckboxLabel, undefined);
    assert.equal(actual.voiceStudioVaultValues({ is_default: true }).is_default, true);
    assert.equal(actual.voiceStudioVaultValues({ is_default: false }).is_default, false);
    assert.equal(actual.voiceStudioVaultValues({}).is_default, false);
    for (const ns of ["", `voice-vault-${VAULT_ID}`]) {
      const id = ns ? `portal-field-${ns}-is_default` : "portal-field-is_default";
      for (const enabled of [true, false]) {
        for (const isDefault of [false, true]) {
          const vals = actual.voiceStudioVaultValues({ is_default: isDefault });
          const actualHtml = actual.renderFields(actualFields, enabled, {}, vals, ns);
          const baseHtml = base.renderFields(baseFields, enabled, {}, vals, ns);
          const publishedHtml = published.renderFields(publishedFields, enabled, {}, vals, ns);
          assert.equal(actualHtml, publishedHtml, `${locale} ${ns} published parity enabled=${enabled} default=${isDefault}`);
          const aBlocks = splitFieldBlocks(actualHtml);
          const bBlocks = splitFieldBlocks(baseHtml);
          assert.equal(aBlocks.length, 11);
          assert.equal(bBlocks.length, 11);
          for (let i = 0; i < aBlocks.length; i += 1) {
            if (i !== defaultIdx) assert.equal(aBlocks[i], bBlocks[i], `${locale} ${ns} sibling ${i}`);
          }
          const af = aBlocks[defaultIdx], bf = bBlocks[defaultIdx];
          const expected =
            `<div class="portal-field"><label class="portal-checkbox" for="${id}">` +
            `<input id="${id}" name="is_default" type="checkbox" value="true"${isDefault ? " checked" : ""}` +
            ` aria-describedby="${id}-help"${enabled ? "" : " disabled"}><span>${CANONICAL_LABEL[locale]}</span></label>` +
            `<span id="${id}-help" class="portal-field-help">${HELP_TEXT[locale]}</span></div>`;
          assert.equal(af, expected, `${locale} ${ns} enabled=${enabled} default=${isDefault}`);
          assert.equal((af.match(/<label\b/g) || []).length, 1);
          assert.doesNotMatch(af, /\baria-label(?:ledby)?=/i);
          const aLabels = extractLabelsFor(af, id);
          assert.deepEqual(aLabels.map((l) => l.text), [CANONICAL_LABEL[locale]]);
          assert.match(aLabels[0].openTag, /class="portal-checkbox"/);
          const bLabels = extractLabelsFor(bf, id);
          assert.deepEqual(bLabels.map((l) => l.text), [CANONICAL_LABEL[locale], OLD_CONFIRM[locale]]);
          assert.equal(aBlocks.map((b, i) => (i === defaultIdx ? bf : b)).join(""), baseBlocksInner(baseHtml));
        }
      }
    }
  }
});

test("strict opt-in negatives, non-checkboxes, required mocks, and unrelated checkboxes stay byte-equal BASE", () => {
  const actual = loadPortalHarness("vi", readLocal(PORTAL_FILE), readLocal(I18N_FILE));
  const base = loadPortalHarness("vi", gitShowLf(PORTAL_FILE), readLocal(I18N_FILE));
  for (const flag of [undefined, false, "true", 1, {}, [], null]) {
    const spec = { name: "consent_ok", label: "Full label", type: "checkbox", checkboxLabelKey: "customerVoiceStudio.field.isDefault.confirm", help: "Help" };
    if (flag !== undefined) spec.singleCheckboxLabel = flag;
    const ah = actual.renderFields([spec], true, {}, { consent_ok: true }, "neg");
    const bh = base.renderFields([spec], true, {}, { consent_ok: true }, "neg");
    assert.equal(ah, bh);
    assert.equal(extractLabelsFor(ah, "portal-field-neg-consent_ok").length, 2);
  }
  const nonCheckboxes = [
    { name: "t", label: "Text", type: "text", pattern: "[a-z]+" },
    { name: "ta", label: "Area", control: "textarea", maxLength: 100, wide: true },
    { name: "sel", label: "Sel", control: "select", emptyLabel: "Pick", options: [["a", "Alpha"], ["b", "Beta"]] },
    { name: "ta_cb", label: "Area Checkbox", control: "textarea", type: "checkbox", maxLength: 100, wide: true },
    { name: "sel_cb", label: "Sel Checkbox", control: "select", type: "checkbox", emptyLabel: "Pick", options: [["a", "Alpha"], ["b", "Beta"]] },
    { name: "num", label: "Num", type: "number", min: 1, max: 10, step: 1, inputMode: "numeric" },
    { name: "em", label: "Email", type: "email" },
    { name: "pw", label: "Pass", type: "password", autocomplete: "current-password" },
    { name: "fl", label: "File", type: "file", accept: "audio/*", multiple: true },
    { name: "dt", label: "Date", type: "datetime-local" },
  ];
  for (const spec of nonCheckboxes) {
    const optIn = { ...spec, singleCheckboxLabel: true };
    const vals = spec.type === "file" ? { upload_ids: ["id1"] } : { [spec.name]: "a" };
    const ah = actual.renderFields([optIn], true, {}, vals, "nc");
    const bh = base.renderFields([optIn], true, {}, vals, "nc");
    assert.equal(ah, bh, spec.name);
    assert.deepEqual(extractLabelsFor(ah, `portal-field-nc-${spec.name}`).map((l) => l.text), [spec.label]);
  }
  for (const required of [false, true]) {
    for (const enabled of [true, false]) {
      for (const rawVal of [true, false, "true", "false", 1, 0, "1", ""]) {
        const spec = { name: "other_cb", label: "Outer", type: "checkbox", required, checkboxLabel: "Inner", help: "Note" };
        assert.equal(actual.renderFields([spec], enabled, {}, { other_cb: rawVal }, "mock"), base.renderFields([spec], enabled, {}, { other_cb: rawVal }, "mock"));
      }
    }
  }
  const requiredCases = [
    ["required", ' required aria-required="true"', ""],
    ["requiredUpload", ' aria-required="true"', ""],
    ["dynamicRequired", ' aria-required="false"', " hidden"],
  ];
  for (const [reqKey, expectedAttrs, hiddenAttr] of requiredCases) {
    for (const enabled of [true, false]) {
      for (const checked of [false, true]) {
        const spec = { name: "opt_cb", labelKey: "customerVoiceStudio.field.isDefault.label", label: "Fallback", type: "checkbox", singleCheckboxLabel: true, [reqKey]: true, checkboxLabel: "Old", help: "H" };
        const ah = actual.renderFields([spec], enabled, {}, { opt_cb: checked }, "opt");
        const bh = base.renderFields([spec], enabled, {}, { opt_cb: checked }, "opt");
        assert.equal(ah, bh, `${reqKey} enabled=${enabled} checked=${checked}`);
        const labels = extractLabelsFor(ah, "portal-field-opt-opt_cb");
        assert.equal(labels.length, 2, `${reqKey} labels`);
        assert.ok(labels[0].text.startsWith(`${CANONICAL_LABEL.vi}*`), `${reqKey} outer label`);
        assert.equal(labels[1].text, "Old", `${reqKey} inner label`);
        assert.ok(ah.includes(`<span class="portal-required-mark" data-portal-required-mark aria-hidden="true"${hiddenAttr}>*</span>`), `${reqKey} mark`);
        assert.ok(ah.includes(`<span class="portal-sr-only" data-portal-required-message${hiddenAttr}>`), `${reqKey} sr`);
        assert.ok(ah.includes(`type="checkbox" value="true"${checked ? " checked" : ""}${expectedAttrs} aria-describedby="portal-field-opt-opt_cb-help"${enabled ? "" : " disabled"}`), `${reqKey} attrs`);
      }
    }
  }
});

test("actual /voice-studio/new and detail routes render single canonical label with all other HTML held", () => {
  const actualPortal = readLocal(PORTAL_FILE), basePortal = gitShowLf(PORTAL_FILE), publishedPortal = buildPublishedPortalLf(basePortal), i18n = readLocal(I18N_FILE);
  for (const locale of ["vi", "en", "zh"]) {
    const actual = loadPortalHarness(locale, actualPortal, i18n);
    const base = loadPortalHarness(locale, basePortal, i18n);
    const published = loadPortalHarness(locale, publishedPortal, i18n);
    const cases = [
      ["/voice-studio/new", "portal-field-is_default", "voice-vault-create", false, true],
      ["/voice-studio/new", "portal-field-is_default", "voice-vault-create", false, false],
      [`/voice-studio/${VAULT_ID}`, `portal-field-voice-vault-${VAULT_ID}-is_default`, "voice-vault-update", false, true],
      [`/voice-studio/${VAULT_ID}`, `portal-field-voice-vault-${VAULT_ID}-is_default`, "voice-vault-update", true, true],
      [`/voice-studio/${VAULT_ID}`, `portal-field-voice-vault-${VAULT_ID}-is_default`, "voice-vault-update", true, false],
    ];
    for (const [route, id, action, isDefault, canWrite] of cases) {
      const aCtx = actual.normalizeBootstrap(makeRouteRaw(locale, route, isDefault, canWrite));
      const bCtx = base.normalizeBootstrap(makeRouteRaw(locale, route, isDefault, canWrite));
      const pCtx = published.normalizeBootstrap(makeRouteRaw(locale, route, isDefault, canWrite));
      assert.equal(JSON.stringify(aCtx.capabilities), JSON.stringify(bCtx.capabilities));
      const aHtml = actual.renderPage(actual.window.TOANAASPortal.resolvePage(route), aCtx);
      const bHtml = base.renderPage(base.window.TOANAASPortal.resolvePage(route), bCtx);
      const pHtml = published.renderPage(published.window.TOANAASPortal.resolvePage(route), pCtx);
      assert.equal(aHtml, pHtml, `${locale} ${route} published route parity`);
      assert.ok(aHtml.includes(`data-portal-action="${action}"`), `${locale} ${route} missing ${action}`);
      const af = extractFieldBlockById(aHtml, id), bf = extractFieldBlockById(bHtml, id);
      assert.deepEqual(extractLabelsFor(af.block, id).map((l) => l.text), [CANONICAL_LABEL[locale]]);
      assert.deepEqual(extractLabelsFor(bf.block, id).map((l) => l.text), [CANONICAL_LABEL[locale], OLD_CONFIRM[locale]]);
      assert.equal(aHtml.slice(0, af.start) + bf.block + aHtml.slice(af.end), bHtml, `${locale} ${route}`);
    }
  }
});

test("finite default-label adapter handles positives, foreign bytes, prose, types, zero I/O, and negatives", () => {
  const baseLf = gitShowLf(PORTAL_FILE);
  const [e0, e1, e2] = EDITS;
  const postLf = applyExpectedEdits(baseLf, EDITS);
  const zero = { reads: 0, hashes: 0, execs: 0 };
  let m = measureNoIo(() => voiceStudioDefaultLabelHistoricalSource(postLf, PORTAL_FILE));
  assert.equal(m.out, baseLf); assert.deepEqual(m.counts, zero);
  m = measureNoIo(() => voiceStudioDefaultLabelHistoricalSource(baseLf, PORTAL_FILE));
  assert.equal(m.out, baseLf); assert.deepEqual(m.counts, zero);
  assert.equal(voiceStudioDefaultLabelHistoricalSource(postLf.replace(/\n/g, "\r\n"), PORTAL_FILE), baseLf.replace(/\n/g, "\r\n"));
  assert.equal(voiceStudioDefaultLabelHistoricalSource(voiceStudioDefaultLabelHistoricalSource(postLf, PORTAL_FILE), PORTAL_FILE), baseLf);
  const fPre = "/* foreign crlf */\r\n/* foreign lf */\n", fSuf = "\n/* foreign tail crlf */\r\n";
  const fPreLf = "/* foreign lf */\n", fSufLf = "\n/* foreign tail lf */";
  assert.equal(voiceStudioDefaultLabelHistoricalSource(fPre + postLf + fSuf, PORTAL_FILE), fPre + baseLf + fSuf);
  assert.equal(voiceStudioDefaultLabelHistoricalSource(fPreLf + postLf.replace(/\n/g, "\r\n") + fSufLf, PORTAL_FILE), fPreLf + baseLf.replace(/\n/g, "\r\n") + fSufLf);
  assert.equal(voiceStudioDefaultLabelHistoricalSource(EDITS.map((e) => e.new).join("\n"), PORTAL_FILE), EDITS.map((e) => e.old).join("\n"));
  for (const foreign of [I18N_FILE, "static/portal/portal-auth.js", "static/portal/integration.js"]) {
    assert.equal(voiceStudioDefaultLabelHistoricalSource(postLf, foreign), postLf);
  }
  assert.equal(voiceStudioDefaultLabelHistoricalSource("", PORTAL_FILE), "");
  for (const prose of ['const n = "single checkbox label";', 'const n = "singleCheckboxLabel";', 'const x = { "other.singleCheckboxLabel": true };', 'const l = "Ưu tiên hồ sơ này trong phòng thu";', 'const c = "Tôi xác nhận";', "const y = other.singleCheckboxLabel;"]) {
    m = measureNoIo(() => voiceStudioDefaultLabelHistoricalSource(prose, PORTAL_FILE));
    assert.equal(m.out, prose); assert.deepEqual(m.counts, zero);
  }
  for (const bad of [null, undefined, 42, true, Buffer.from("x"), ["x"], {}, new String("x")]) {
    assert.throws(() => voiceStudioDefaultLabelHistoricalSource(bad, PORTAL_FILE), { name: "TypeError", message: /^FAIL:/ });
    assert.throws(() => voiceStudioDefaultLabelHistoricalSource("x", bad), { name: "TypeError", message: /^FAIL:/ });
  }
  const failRe = { message: /^FAIL:/ };
  for (const subset of [[e0], [e1], [e2], [e0, e1], [e0, e2], [e1, e2]]) {
    const partial = applyExpectedEdits(baseLf, subset);
    assert.notEqual(partial, postLf);
    assert.throws(() => voiceStudioDefaultLabelHistoricalSource(partial, PORTAL_FILE), failRe);
  }
  const boundaryNegatives = [e0.new, e1.new, e2.new].flatMap((rec) => [
    replaceOnce(postLf, rec, `//${rec}`), replaceOnce(postLf, rec, `/*${rec}`),
    replaceOnce(postLf, rec, `// ${rec}`), replaceOnce(postLf, rec, `/* ${rec}`),
    replaceOnce(postLf, rec, `${rec} // trailing`), replaceOnce(postLf, rec, `${rec} /* trailing */`),
  ]);
  const negatives = [
    ...boundaryNegatives,
    replaceOnce(postLf, e0.new, `const s = \`${e0.new}\`;`),
    replaceOnce(postLf, e1.new, `const s = '${e1.new}';`),
    replaceOnce(postLf, e2.new, `const s = \`${e2.new}\`;`),
    replaceOnce(postLf, e0.new, replaceOnce(e0.new, "field.singleCheckboxLabel === true", "field.singleCheckboxLabel === false")),
    replaceOnce(postLf, e0.new, replaceOnce(e0.new, "field.singleCheckboxLabel === true", "field.singleCheckboxLabel == true")),
    replaceOnce(postLf, e0.new, replaceOnce(e0.new, " && !hasRequiredIndicator", "")),
    replaceOnce(postLf, e0.new, replaceOnce(e0.new, "? fieldLabel", '? "Other"')),
    replaceOnce(postLf, e0.new, e0.new.slice(0, -1)),
    replaceOnce(postLf, e0.new, replaceOnce(e0.new, "= field.", "=  field.")),
    replaceOnce(postLf, e0.new, replaceOnce(e0.new, "const checkboxLabel", "// const checkboxLabel")),
    `${e0.new}\n`, `${e1.new}\n`, `${e2.new}\n`,
    replaceOnce(postLf, e1.new, replaceOnce(e1.new, "field.singleCheckboxLabel === true", "field.singleCheckboxLabel === false")),
    replaceOnce(postLf, e1.new, replaceOnce(e1.new, " && !hasRequiredIndicator", "")),
    replaceOnce(postLf, e1.new, replaceOnce(e1.new, ' && field.control !== "textarea"', "")),
    replaceOnce(postLf, e1.new, replaceOnce(e1.new, ' && field.control !== "select"', "")),
    replaceOnce(postLf, e1.new, replaceOnce(e1.new, '? "" :', '? "x" :')),
    replaceOnce(postLf, e1.new, replaceOnce(e1.new, 'field.type === "checkbox" && ', "")),
    replaceOnce(postLf, e1.new, replaceOnce(e1.new, "&& field.singleCheckboxLabel", "&&  field.singleCheckboxLabel")),
    replaceOnce(postLf, e2.new, replaceOnce(e2.new, "singleCheckboxLabel: true", "singleCheckboxLabel: false")),
    replaceOnce(postLf, e2.new, replaceOnce(e2.new, "singleCheckboxLabel: true", 'singleCheckboxLabel: "true"')),
    replaceOnce(postLf, e2.new, replaceOnce(e2.new, "singleCheckboxLabel: true", "singleCheckboxLabel: 1")),
    replaceOnce(postLf, e2.new, replaceOnce(e2.new, "singleCheckboxLabel: true", "singleCheckboxLabel : true")),
    replaceOnce(postLf, e2.new, e2.new.slice(0, -1)),
    replaceOnce(postLf, e0.new, `${e0.new}\n${e0.new}`),
    replaceOnce(postLf, e1.new, `${e1.new}\n${e1.new}`),
    replaceOnce(postLf, e2.new, `${e2.new}\n${e2.new}`),
    `${postLf}\n// field.singleCheckboxLabel === true\n`, `${postLf}\n// singleCheckboxLabel: true\n`,
    `${postLf}\n${e0.old}\n`, `${postLf}\n${e1.old}\n`, `${postLf}\n${e2.old}\n`,
    `${baseLf}\n// field.singleCheckboxLabel === true\n`, `${baseLf}\n// singleCheckboxLabel: true\n`,
    swapOnce(postLf, e0.new, e1.new), swapOnce(postLf, e1.new, e2.new), swapOnce(postLf, e0.new, e2.new),
    replaceOnce(postLf, `${e0.new}\n`, `${e0.new.replace("\n", "\r\n")}\n`),
    replaceOnce(postLf, `${e0.new}\n`, `${e0.new.replace(/\n/g, "\r")}\n`),
    replaceOnce(postLf, `${e0.new}\n`, `${e0.new.replace(/\n/g, "\r\r\n")}\n`),
    replaceOnce(postLf, e0.new, `\r${e0.new}`), replaceOnce(postLf, e1.new, `\r${e1.new}`), replaceOnce(postLf, e2.new, `\r${e2.new}`),
    replaceOnce(postLf, `${e0.new}\n`, `${e0.new}\r`), replaceOnce(postLf, `${e1.new}\n`, `${e1.new}\r`), replaceOnce(postLf, `${e2.new}\n`, `${e2.new}\r`),
    replaceOnce(postLf, `${e0.new}\n`, `${e0.new}\r\r\n`), replaceOnce(postLf, `${e1.new}\n`, `${e1.new}\r\r\n`), replaceOnce(postLf, `${e2.new}\n`, `${e2.new}\r\r\n`),
  ];
  for (const vec of negatives) {
    assert.notEqual(vec, postLf);
    assert.throws(() => voiceStudioDefaultLabelHistoricalSource(vec, PORTAL_FILE), failRe);
  }
  assert.throws(() => recoveryNaturalHistoricalSource(`${e2.new}\n`, PORTAL_FILE), failRe);
  assert.throws(() => recoveryNaturalHistoricalSource(null, PORTAL_FILE), { name: "TypeError", message: /^FAIL:/ });
});
