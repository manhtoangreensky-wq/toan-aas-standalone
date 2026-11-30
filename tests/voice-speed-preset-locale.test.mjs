import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const EXPECTED_CAPTIONS = {
  vi: ["0,85× — chậm hơn", "1,0× — mức chuẩn", "1,2× — nhanh hơn"],
  en: ["0.85× — slower", "1.0× — standard", "1.2× — faster"],
  zh: ["0.85× — 较慢", "1.0× — 标准", "1.2× — 较快"],
};
const EXPECTED_ARIA = { vi: "Tốc độ đọc gợi ý", en: "Suggested reading speed", zh: "建议语速" };
const EXPECTED_NAMES = {
  voice: ["script", "default_voice_gender", "speed", "volume_percent"],
  voiceSaved: ["script", "voice_profile_id", "speed", "volume_percent"],
};
const TEST_CONTEXT = {
  voiceProfiles: [{ id: "vp-ready", display_name: "Studio", tts_ready: true, is_default: true }],
};
const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&#39;": "'", "&quot;": '"' };
const decodeHtml = (s) => s.replace(/&(?:amp|lt|gt|#39|quot);/g, (m) => ENTITIES[m]);
const normalize = (v) => JSON.parse(JSON.stringify(v));

function sliceBetween(source, startMarker, endMarker, fromIndex = 0) {
  const start = source.indexOf(startMarker, fromIndex);
  assert.notEqual(start, -1, `Missing start marker: ${startMarker}`);
  const end = source.indexOf(endMarker, start + startMarker.length);
  assert.notEqual(end, -1, `Missing end marker: ${endMarker}`);
  return source.slice(start, end);
}

function loadSubject() {
  const i18nSource = fs.readFileSync(new URL("../static/portal/portal-i18n.js", import.meta.url), "utf8");
  const portalSource = fs.readFileSync(new URL("../static/portal/portal.js", import.meta.url), "utf8");
  const i18nSandbox = { console };
  Object.assign(i18nSandbox, { window: i18nSandbox, globalThis: i18nSandbox, self: i18nSandbox });
  vm.runInNewContext(i18nSource, i18nSandbox);
  const i18n = i18nSandbox.TOANAASI18n;
  assert.ok(i18n && typeof i18n.setLocale === "function" && typeof i18n.t === "function");

  const voiceCloneIdx = portalSource.indexOf("    voiceClone:");
  assert.notEqual(voiceCloneIdx, -1, "Missing voiceClone marker");
  const voiceStartIdx = portalSource.lastIndexOf("    voice: [", voiceCloneIdx);
  assert.notEqual(voiceStartIdx, -1, "Missing voice marker");
  const voiceDefsSlice = portalSource.slice(voiceStartIdx, voiceCloneIdx);

  const i18nHelpers = sliceBetween(portalSource, "  function portalI18n() {", "  // Public access copy is fixed presentation chrome.");
  const safeTextSlice = sliceBetween(portalSource, "  function safeText(", "  function normalizePath(");
  const voiceUiSlice = sliceBetween(portalSource, "  function voiceUiText(", "  function synchronizeVoiceWorkspaceDraftSession(");
  const renderFieldsSlice = sliceBetween(portalSource, "  function renderFields(", "  function statusMessage(");

  const formCardIdx = portalSource.indexOf("  function renderFormCard(");
  assert.notEqual(formCardIdx, -1, "Missing renderFormCard");
  const branchIdx = portalSource.indexOf("    if (voiceTask) {", formCardIdx);
  assert.notEqual(branchIdx, -1, "Missing voiceTask branch");
  const orderedIdx = portalSource.indexOf("      const orderedFields =", branchIdx);
  assert.notEqual(orderedIdx, -1, "Missing orderedFields marker");
  const mapperStart = portalSource.indexOf("      const fields = page.fields.map(", branchIdx);
  assert.ok(mapperStart !== -1 && mapperStart < orderedIdx, "Missing Voice mapper slice");
  const voiceMapperSlice = portalSource.slice(mapperStart, orderedIdx);

  const sandbox = { console, window: { TOANAASI18n: i18n } };
  vm.createContext(sandbox);
  const voiceDefs = vm.runInContext(`({\n${voiceDefsSlice}\n})`, sandbox);
  const mapperFn = `function mapVoiceFields(page, context = {}, enabled = true) {\n${voiceMapperSlice}\n  return fields;\n}`;
  vm.runInContext([i18nHelpers, safeTextSlice, voiceUiSlice, renderFieldsSlice, mapperFn].join("\n\n"), sandbox);
  return { i18n, voiceDefs, map: sandbox.mapVoiceFields, render: sandbox.renderFields, safeText: sandbox.safeText };
}

function getAttr(attrs, name) {
  const m = attrs.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
  return m ? decodeHtml(m[1]) : null;
}

const hasFlag = (attrs, flag) => new RegExp(`(?:^|\\s)${flag}(?=\\s|$)`).test(attrs);

function findNamed(html, targetName) {
  const out = [];
  for (const [, tag, attrs] of html.matchAll(/<([a-z]+)\b([^>]*)>/g)) {
    const name = getAttr(attrs, "name");
    if (targetName === undefined ? name !== null : name === targetName) out.push({ tag, attrs, name });
  }
  return out;
}

function findPresetSelect(html, fieldName) {
  const found = [];
  for (const [, attrs, body] of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/g)) {
    if (getAttr(attrs, "data-portal-field-preset") !== fieldName) continue;
    const options = [...body.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/g)].map((opt) => ({
      value: getAttr(opt[1], "value"),
      selected: hasFlag(opt[1], "selected"),
      label: decodeHtml(opt[2]),
    }));
    found.push({ attrs, options });
  }
  assert.equal(found.length, 1, `Expected 1 preset select for ${fieldName}, found ${found.length}`);
  return found[0];
}

for (const locale of ["vi", "en", "zh"]) {
  for (const group of ["voice", "voiceSaved"]) {
    test(`${locale} ${group} renders localized speed preset captions`, () => {
      const { i18n, voiceDefs, map, render } = loadSubject();
      i18n.setLocale(locale, { emit: false });
      const html = render(map({ fields: voiceDefs[group] }, TEST_CONTEXT, true), true, TEST_CONTEXT, {}, group);
      const speedControls = findNamed(html, "speed");
      assert.equal(speedControls.length, 1);
      assert.equal(speedControls[0].tag, "input");
      const select = findPresetSelect(html, "speed");
      assert.equal(getAttr(select.attrs, "name"), null);
      assert.deepStrictEqual(select.options.map((o) => o.value), ["0.85", "1.0", "1.2"]);
      assert.deepStrictEqual(select.options.map((o) => o.label), EXPECTED_CAPTIONS[locale]);
    });
  }
}

test("protection 1: preserves selected speed, numeric attrs, disabled states, aria-label, volume0 and field names", () => {
  const { i18n, voiceDefs, map, render } = loadSubject();
  for (const locale of ["vi", "en", "zh"]) {
    i18n.setLocale(locale, { emit: false });
    for (const group of ["voice", "voiceSaved"]) {
      for (const speedValue of ["0.85", "1.0", "1.2"]) {
        const mapped = map({ fields: voiceDefs[group] }, TEST_CONTEXT, true);
        const html = render(mapped, true, TEST_CONTEXT, { speed: speedValue, volume_percent: 0 }, group);
        assert.deepStrictEqual(findNamed(html).map((c) => c.name), EXPECTED_NAMES[group]);
        const [speedInput] = findNamed(html, "speed");
        assert.equal(getAttr(speedInput.attrs, "type"), "number");
        assert.equal(getAttr(speedInput.attrs, "min"), "0.1");
        assert.equal(getAttr(speedInput.attrs, "max"), "2");
        assert.equal(getAttr(speedInput.attrs, "step"), "0.05");
        assert.equal(getAttr(speedInput.attrs, "value"), speedValue);
        assert.equal(hasFlag(speedInput.attrs, "disabled"), false);

        const select = findPresetSelect(html, "speed");
        assert.equal(getAttr(select.attrs, "aria-label"), EXPECTED_ARIA[locale]);
        assert.equal(hasFlag(select.attrs, "disabled"), false);
        assert.deepStrictEqual(select.options.filter((o) => o.selected).map((o) => o.value), [speedValue]);

        assert.equal(getAttr(findNamed(html, "volume_percent")[0].attrs, "value"), "0");
        const rangeMatch = html.match(/<input\b([^>]*data-portal-range-sync="volume_percent"[^>]*)>/);
        assert.ok(rangeMatch && getAttr(rangeMatch[1], "value") === "0");
        const outMatch = html.match(/<output\b[^>]*data-portal-range-output="volume_percent"[^>]*>([^<]*)<\/output>/);
        assert.ok(outMatch && outMatch[1] === "0");
      }
    }
  }

  i18n.setLocale("en", { emit: false });
  const formOff = render(map({ fields: voiceDefs.voice }, TEST_CONTEXT, false), false, TEST_CONTEXT, { speed: "1.0" }, "f0");
  assert.equal(hasFlag(findNamed(formOff, "speed")[0].attrs, "disabled"), true);
  assert.equal(hasFlag(findPresetSelect(formOff, "speed").attrs, "disabled"), true);

  const disabledDefs = normalize(voiceDefs.voice).map((f) => (f.name === "speed" ? { ...f, disabled: true } : f));
  const fieldOff = render(map({ fields: disabledDefs }, TEST_CONTEXT, true), true, TEST_CONTEXT, { speed: "1.0" }, "f1");
  assert.equal(hasFlag(findNamed(fieldOff, "speed")[0].attrs, "disabled"), true);
  assert.equal(hasFlag(findPresetSelect(fieldOff, "speed").attrs, "disabled"), true);
});

test("protection 2: keeps qualified keys, unkeyed objects, tuples, strings, numbers and unrelated presets intact", () => {
  const { i18n, map, render } = loadSubject();
  i18n.setLocale("en", { emit: false });
  const unrelatedPresets = [{ value: "-1", label: "Lower", labelKey: "custom.pitch.lower" }, ["0", "Neutral"], "1", 2];
  const testPage = {
    fields: [
      {
        name: "speed",
        label: "Speed",
        type: "number",
        defaultValue: "1.0",
        presets: [
          { value: "0.85", label: "Fallback 0.85", labelKey: "voiceUi.option.speed.0.85" },
          { value: "0.95", label: "Unkeyed 0.95" },
          ["1.05", "Tuple 1.05"],
          "1.15",
          1.5,
          { value: "1.9", label: "Unknown Relative", labelKey: "custom.speed.1.9" },
        ],
      },
      { name: "pitch_offset", label: "Pitch", type: "number", defaultValue: "0", presets: unrelatedPresets },
    ],
  };
  const mapped = map(testPage, TEST_CONTEXT, true);
  assert.equal(mapped[0].presets[0].labelKey, "voiceUi.option.speed.0.85");
  assert.equal(mapped[0].presets[5].labelKey, "custom.speed.1.9");
  assert.deepStrictEqual(normalize(mapped[1].presets), unrelatedPresets);

  const html = render(mapped, true, TEST_CONTEXT, { speed: "1.05", pitch_offset: "0" }, "p2");
  const speedSelect = findPresetSelect(html, "speed");
  assert.deepStrictEqual(speedSelect.options.map((o) => o.value), ["0.85", "0.95", "1.05", "1.15", "1.5", "1.9"]);
  assert.deepStrictEqual(
    speedSelect.options.map((o) => o.label),
    ["0.85× — slower", "Unkeyed 0.95", "Tuple 1.05", "1.15", "1.5", "Unknown Relative"],
  );
  assert.deepStrictEqual(speedSelect.options.filter((o) => o.selected).map((o) => o.value), ["1.05"]);

  const pitchSelect = findPresetSelect(html, "pitch_offset");
  assert.deepStrictEqual(pitchSelect.options.map((o) => o.value), ["-1", "0", "1", "2"]);
  assert.deepStrictEqual(pitchSelect.options.map((o) => o.label), ["Lower", "Neutral", "1", "2"]);
});

test("protection 3: escapes customer script markup/ampersand/Unicode and leaves source metadata unmutated", () => {
  const { i18n, voiceDefs, map, render, safeText } = loadSubject();
  const rawScript = '<script>alert("a&b")</script> & Lời thoại — 语音 \'ok\'';
  const beforeVoiceDefs = normalize(voiceDefs);
  const customPage = {
    fields: [
      { name: "speed", label: "Speed", type: "number", presets: [{ value: "0.85", label: "Chậm (0,85×)", labelKey: "option.speed.0.85" }] },
      { name: "tone", control: "select", label: "Tone", options: [{ value: "warm", label: "Warm" }, ["clear", "Clear"]] },
    ],
  };
  const beforeCustomPage = normalize(customPage);

  for (const locale of ["vi", "en", "zh"]) {
    i18n.setLocale(locale, { emit: false });
    map(customPage, TEST_CONTEXT, true);
    for (const group of ["voice", "voiceSaved"]) {
      const mapped = map({ fields: voiceDefs[group] }, TEST_CONTEXT, true);
      const html = render(mapped, true, TEST_CONTEXT, { script: rawScript }, group);
      const match = html.match(/<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/);
      assert.ok(match && getAttr(match[1], "name") === "script");
      assert.equal(match[2], "&lt;script&gt;alert(&quot;a&amp;b&quot;)&lt;/script&gt; &amp; Lời thoại — 语音 &#39;ok&#39;");
      assert.equal(match[2].includes("<script>"), false);
      assert.equal(decodeHtml(match[2]), rawScript);
    }
  }

  assert.deepStrictEqual(normalize(voiceDefs), beforeVoiceDefs);
  assert.deepStrictEqual(normalize(customPage), beforeCustomPage);
});
