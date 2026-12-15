import test from "node:test";
import assert from "node:assert/strict";
import { findNamed, findPresetSelect, findPresetSelects, getAttr, hasFlag, loadVoiceSpeedSubject, normalize } from "./helpers/voice-speed-display-subject.mjs";

const LOCALES = ["vi", "en", "zh"];
const GROUPS = ["voice", "voiceSaved"];
const MOUNT_VALUES = ["0.85", "1.0", "1", "1.2", "1.1", "2.0"];
const FIXED_MAP = { "0.85": "0.85", "1.0": "1.0", "1": "1.0", "1.2": "1.2" };
const FIXED_VALUES = ["0.85", "1.0", "1.2"];
const COPY = {
  vi: { captions: ["0,85× — chậm hơn", "1,0× — mức chuẩn", "1,2× — nhanh hơn"], aria: "Tốc độ đọc gợi ý", custom: "Tùy chỉnh: {value}×", invalid: "Nhập tốc độ hợp lệ" },
  en: { captions: ["0.85× — slower", "1.0× — standard", "1.2× — faster"], aria: "Suggested reading speed", custom: "Custom: {value}×", invalid: "Enter a valid speed" },
  zh: { captions: ["0.85× — 较慢", "1.0× — 标准", "1.2× — 较快"], aria: "建议语速", custom: "自定义：{value}×", invalid: "请输入有效语速" },
};
const EXPECTED_NAMES = { voice: ["script", "default_voice_gender", "speed", "volume_percent"], voiceSaved: ["script", "voice_profile_id", "speed", "volume_percent"] };
const TEST_CONTEXT = { voiceProfiles: [{ id: "vp-ready", display_name: "Studio", tts_ready: true, is_default: true }] };
const CUSTOM_KEY = "voiceUi.field.speed.presetCustomLabel";
const INVALID_KEY = "voiceUi.field.speed.presetInvalidLabel";

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);
const customCaption = (locale, value) => COPY[locale].custom.replace("{value}", () => value);

function renderMappedGroup(locale, group, fieldValues, enabled = true, idNs = group) {
  const subject = loadVoiceSpeedSubject();
  subject.i18n.setLocale(locale, { emit: false });
  const mapped = subject.map({ fields: subject.voiceDefs[group] }, TEST_CONTEXT, enabled);
  return { subject, mapped, html: subject.render(mapped, enabled, TEST_CONTEXT, fieldValues, idNs) };
}

function assertSpeedNumericAttrs(html, expectedValue, expectDisabled = false) {
  const controls = findNamed(html, "speed");
  assert.equal(controls.length, 1);
  assert.equal(controls[0].tag, "input");
  assert.deepStrictEqual(["type", "min", "max", "step", "value"].map((a) => getAttr(controls[0].attrs, a)), ["number", "0.1", "2", "0.05", expectedValue]);
  assert.equal(hasFlag(controls[0].attrs, "disabled"), expectDisabled);
}

function assertSingleSelected(select, { value, label, dynamic = null, disabled = false }) {
  const selected = select.options.filter((opt) => opt.selected);
  assert.equal(selected.length, 1);
  assert.deepStrictEqual([selected[0].value, selected[0].label, selected[0].dynamic, selected[0].disabled], [value, label, dynamic, disabled]);
}

for (const locale of LOCALES) {
  for (const group of GROUPS) {
    for (const value of MOUNT_VALUES) {
      test(`mount/${locale}/${group}/${value}`, () => {
        const { html } = renderMappedGroup(locale, group, { speed: value });
        assertSpeedNumericAttrs(html, value, false);
        const select = findPresetSelect(html, "speed");
        assert.equal(getAttr(select.attrs, "name"), null);
        assert.equal(hasFlag(select.attrs, "disabled"), false);
        const dynamic = select.options.filter((opt) => opt.dynamic !== null);
        const fixed = select.options.filter((opt) => opt.dynamic === null);
        assert.deepStrictEqual(fixed.map((opt) => opt.value), FIXED_VALUES);
        assert.deepStrictEqual(fixed.map((opt) => opt.label), COPY[locale].captions);
        if (hasOwn(FIXED_MAP, value)) {
          const fixedVal = FIXED_MAP[value];
          assert.equal(dynamic.length, 0);
          assertSingleSelected(select, { value: fixedVal, label: COPY[locale].captions[FIXED_VALUES.indexOf(fixedVal)] });
        } else {
          assert.equal(dynamic.length, 1);
          assert.equal(select.options.length, 4);
          assertSingleSelected(select, { value, label: customCaption(locale, value), dynamic: "custom" });
        }
      });
    }
  }
}

test("controls/fixed-labels-and-three-options", () => {
  for (const locale of LOCALES) {
    for (const group of GROUPS) {
      const { html } = renderMappedGroup(locale, group, { volume_percent: 0 });
      assert.deepStrictEqual(findNamed(html).map((control) => control.name), EXPECTED_NAMES[group]);
      assertSpeedNumericAttrs(html, "1.0", false);
      assert.equal(getAttr(findNamed(html, "volume_percent")[0].attrs, "value"), "0");
      const select = findPresetSelect(html, "speed");
      assert.equal(getAttr(select.attrs, "name"), null);
      assert.equal(getAttr(select.attrs, "aria-label"), COPY[locale].aria);
      assert.equal(select.options.length, 3);
      assert.deepStrictEqual(select.options.map((opt) => opt.value), FIXED_VALUES);
      assert.deepStrictEqual(select.options.map((opt) => opt.label), COPY[locale].captions);
      assertSingleSelected(select, { value: "1.0", label: COPY[locale].captions[1] });
      assert.equal(select.options.filter((opt) => opt.dynamic !== null).length, 0);
    }
  }
});

test("controls/unrelated-pitch-and-no-opt-in", () => {
  const { i18n, map, render } = loadVoiceSpeedSubject();
  i18n.setLocale("en", { emit: false });
  const pitch = { name: "pitch_offset", label: "Pitch", type: "number", defaultValue: "0", min: -5, max: 5, step: 1, presets: [{ value: "-1", label: "Lower", labelKey: "custom.pitch.lower" }, ["0", "Neutral"], "1", 2] };
  const unopted = { name: "speed", label: "Speed", type: "number", defaultValue: "1.0", min: 0.1, max: 2, step: 0.05, presets: [{ value: "1.0", label: "Normal" }] };
  const partial = { ...unopted, name: "speed_partial", presetCustomLabelKey: CUSTOM_KEY };
  const ranged = { ...unopted, name: "speed_range", range: true, presetCustomLabelKey: CUSTOM_KEY, presetInvalidLabelKey: INVALID_KEY };

  const pitchZero = findPresetSelect(render([pitch], true, TEST_CONTEXT, { pitch_offset: "0.0" }, "p0"), "pitch_offset");
  assert.equal(getAttr(pitchZero.attrs, "aria-label"), "Pitch gợi ý");
  assert.equal(getAttr(pitchZero.attrs, "data-portal-preset-custom-label"), null);
  assert.equal(getAttr(pitchZero.attrs, "data-portal-preset-invalid-label"), null);
  assert.deepStrictEqual(pitchZero.options.map((o) => [o.value, o.label]), [["-1", "Lower"], ["0", "Neutral"], ["1", "1"], ["2", "2"]]);
  assert.equal(pitchZero.options.filter((o) => o.selected || o.dynamic !== null).length, 0);

  const mixedHtml = render([pitch, unopted, partial, ranged], true, TEST_CONTEXT, { pitch_offset: "0", speed: "1", speed_partial: "1.1", speed_range: "1.0" }, "p1");
  assertSingleSelected(findPresetSelect(mixedHtml, "pitch_offset"), { value: "0", label: "Neutral" });
  for (const name of ["speed", "speed_partial"]) {
    const sel = findPresetSelect(mixedHtml, name);
    assert.equal(getAttr(sel.attrs, "data-portal-preset-custom-label"), null);
    assert.equal(getAttr(sel.attrs, "data-portal-preset-invalid-label"), null);
    assert.equal(sel.options.length, 1);
    assert.equal(sel.options.filter((o) => o.selected || o.dynamic !== null).length, 0);
  }
  assert.equal(findPresetSelects(mixedHtml, "speed_range").length, 0);
  assert.ok(/data-portal-range-sync="speed_range"/.test(mixedHtml));

  const mappedPitch = map({ fields: [pitch] }, TEST_CONTEXT, true);
  assert.equal(hasOwn(mappedPitch[0], "presetCustomLabelKey") || hasOwn(mappedPitch[0], "presetInvalidLabelKey"), false);
  const mappedSel = findPresetSelect(render(mappedPitch, true, TEST_CONTEXT, { pitch_offset: "0.0" }, "p2"), "pitch_offset");
  assert.equal(getAttr(mappedSel.attrs, "data-portal-preset-custom-label"), null);
  assert.equal(mappedSel.options.filter((o) => o.selected).length, 0);
});

test("controls/mixed-speed-preset-shapes", () => {
  const { i18n, map, render } = loadVoiceSpeedSubject();
  i18n.setLocale("en", { emit: false });
  const unrelated = [{ value: "-1", label: "Lower", labelKey: "custom.pitch.lower" }, ["0", "Neutral"], "1", 2];
  const mapped = map({
    fields: [
      {
        name: "speed", label: "Speed", type: "number", defaultValue: "1.0",
        presets: [{ value: "0.85", label: "Fallback 0.85", labelKey: "voiceUi.option.speed.0.85" }, { value: "0.95", label: "Unkeyed 0.95" }, ["1.05", "Tuple 1.05"], "1.15", 1.5, { value: "1.9", label: "Unknown Relative", labelKey: "custom.speed.1.9" }],
      },
      { name: "pitch_offset", label: "Pitch", type: "number", defaultValue: "0", presets: unrelated },
    ],
  }, TEST_CONTEXT, true);
  assert.equal(mapped[0].presets[0].labelKey, "voiceUi.option.speed.0.85");
  assert.equal(mapped[0].presets[5].labelKey, "custom.speed.1.9");
  assert.deepStrictEqual(normalize(mapped[1].presets), unrelated);

  const html = render(mapped, true, TEST_CONTEXT, { speed: "1.05", pitch_offset: "0" }, "p2");
  const speedSelect = findPresetSelect(html, "speed");
  assert.deepStrictEqual(speedSelect.options.map((o) => o.value), ["0.85", "0.95", "1.05", "1.15", "1.5", "1.9"]);
  assert.deepStrictEqual(speedSelect.options.map((o) => o.label), ["0.85× — slower", "Unkeyed 0.95", "Tuple 1.05", "1.15", "1.5", "Unknown Relative"]);
  assertSingleSelected(speedSelect, { value: "1.05", label: "Tuple 1.05" });
  assert.equal(speedSelect.options.filter((o) => o.dynamic !== null).length, 0);

  const equivSelect = findPresetSelect(render(mapped, true, TEST_CONTEXT, { speed: "1.50", pitch_offset: "0" }, "p2e"), "speed");
  assertSingleSelected(equivSelect, { value: "1.5", label: "1.5" });
  assert.equal(equivSelect.options.filter((o) => o.dynamic !== null).length, 0);

  const pitchSelect = findPresetSelect(html, "pitch_offset");
  assert.deepStrictEqual(pitchSelect.options.map((o) => [o.value, o.label]), [["-1", "Lower"], ["0", "Neutral"], ["1", "1"], ["2", "2"]]);
});

test("controls/disabled-and-source-immutability", () => {
  const { i18n, voiceDefs, map, render } = loadVoiceSpeedSubject();
  const [beforeDefs, beforeCtx] = [normalize(voiceDefs), normalize(TEST_CONTEXT)];
  const customPage = { fields: [{ name: "speed", label: "Speed", type: "number", presets: [{ value: "0.85", label: "Chậm (0,85×)", labelKey: "option.speed.0.85" }] }, { name: "tone", control: "select", label: "Tone", options: [{ value: "warm", label: "Warm" }, ["clear", "Clear"]] }] };
  const disabledDefs = normalize(voiceDefs.voice).map((f) => (f.name === "speed" ? { ...f, disabled: true } : f));
  const [beforeCustom, beforeDisabled] = [normalize(customPage), normalize(disabledDefs)];

  for (const locale of LOCALES) {
    i18n.setLocale(locale, { emit: false });
    map(customPage, TEST_CONTEXT, true);
    for (const group of GROUPS) render(map({ fields: voiceDefs[group] }, TEST_CONTEXT, true), true, TEST_CONTEXT, { speed: "1.1" }, group);
    for (const [fields, enabled, val, ns] of [[voiceDefs.voice, false, "1.1", "f0"], [disabledDefs, true, "1.0", "f1"]]) {
      const html = render(map({ fields }, TEST_CONTEXT, enabled), enabled, TEST_CONTEXT, { speed: val }, ns);
      assertSpeedNumericAttrs(html, val, true);
      const sel = findPresetSelect(html, "speed");
      assert.equal(hasFlag(sel.attrs, "disabled"), true);
      assert.equal(getAttr(sel.attrs, "aria-label"), COPY[locale].aria);
    }
  }
  assert.deepStrictEqual([normalize(voiceDefs), normalize(TEST_CONTEXT), normalize(customPage), normalize(disabledDefs)], [beforeDefs, beforeCtx, beforeCustom, beforeDisabled]);
});

test("controls/escaping", () => {
  const { i18n, voiceDefs, map, render, safeText } = loadVoiceSpeedSubject();
  const rawScript = '<script>alert("a&b")</script> & Lời thoại — 语音 \'ok\'';
  const maliciousSpeed = '"><script>alert(1)</script>&\'1.1';
  assert.equal(safeText(rawScript), "&lt;script&gt;alert(&quot;a&amp;b&quot;)&lt;/script&gt; &amp; Lời thoại — 语音 &#39;ok&#39;");

  for (const locale of LOCALES) {
    i18n.setLocale(locale, { emit: false });
    for (const group of GROUPS) {
      const html = render(map({ fields: voiceDefs[group] }, TEST_CONTEXT, true), true, TEST_CONTEXT, { script: rawScript, speed: maliciousSpeed }, group);
      assert.equal(html.includes("<script>") || html.includes("</script>"), false);
      const textarea = html.match(/<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/);
      assert.ok(textarea && getAttr(textarea[1], "name") === "script");
      assert.equal(textarea[2], safeText(rawScript));
      assertSpeedNumericAttrs(html, maliciousSpeed, false);
      assertSingleSelected(findPresetSelect(html, "speed"), { value: "", label: COPY[locale].invalid, dynamic: "invalid", disabled: true });
    }
  }

  i18n.setLocale("en", { emit: false });
  const toneGuard = { name: "tone_guard", label: 'Tone & <img src=x> \'x\'', type: "number", presets: [{ value: "1", label: 'One & "1"' }] };
  const customHtml = render(map({ fields: [{ name: "speed", label: "Speed", type: "number", presets: [{ value: '0.9"&<b>', label: 'Fast & <script>s</script> "0.9"' }] }, toneGuard] }, TEST_CONTEXT, true), true, TEST_CONTEXT, { speed: "1.1", tone_guard: "1" }, "esc");
  const unmappedHtml = render([toneGuard], true, TEST_CONTEXT, { tone_guard: "1" }, "esu");
  assert.equal(customHtml.includes("<script>") || customHtml.includes("<img") || unmappedHtml.includes("<img"), false);
  const customSel = findPresetSelect(customHtml, "speed");
  assert.deepStrictEqual([customSel.options[0].value, customSel.options[0].label, customSel.options[0].rawLabel], ['0.9"&<b>', 'Fast & <script>s</script> "0.9"', 'Fast &amp; &lt;script&gt;s&lt;/script&gt; &quot;0.9&quot;']);
  assert.ok(customHtml.includes('<label for="portal-field-esc-tone_guard">Tone &amp; &lt;img src=x&gt; &#39;x&#39;</label>'));
  assert.equal(getAttr(findPresetSelect(unmappedHtml, "tone_guard").attrs, "aria-label"), 'Tone & <img src=x> \'x\' gợi ý');
});

test("controls/invalid-neutral-without-coercion", () => {
  for (const locale of LOCALES) {
    for (const group of GROUPS) {
      for (const rawSpeed of ["", " ", "NaN", "Infinity", "0.05", "2.05", "1.01"]) {
        const { html } = renderMappedGroup(locale, group, { speed: rawSpeed }, true, `${group}-inv`);
        assertSpeedNumericAttrs(html, rawSpeed, false);
        const select = findPresetSelect(html, "speed");
        assert.equal(select.options.length, 4);
        assertSingleSelected(select, { value: "", label: COPY[locale].invalid, dynamic: "invalid", disabled: true });
        assert.equal(select.options.filter((o) => o.dynamic === "custom").length, 0);
        const fixed = select.options.filter((o) => o.dynamic === null);
        assert.deepStrictEqual(fixed.map((o) => o.value), FIXED_VALUES);
        assert.equal(fixed.some((o) => o.selected), false);
      }
    }
  }
});

test("controls/equivalent-representations", () => {
  for (const locale of LOCALES) {
    for (const group of GROUPS) {
      for (const rawSpeed of ["1", "1.00", "1e0"]) {
        const { html } = renderMappedGroup(locale, group, { speed: rawSpeed }, true, `${group}-eq`);
        assertSpeedNumericAttrs(html, rawSpeed, false);
        const select = findPresetSelect(html, "speed");
        assert.equal(select.options.length, 3);
        assert.equal(select.options.filter((o) => o.dynamic !== null).length, 0);
        assertSingleSelected(select, { value: "1.0", label: COPY[locale].captions[1] });
      }
    }
  }
});

test("controls/custom-copy-and-locale", () => {
  for (const locale of LOCALES) {
    const subject = loadVoiceSpeedSubject();
    subject.i18n.setLocale(locale, { emit: false });
    assert.equal(subject.i18n.t(CUSTOM_KEY), COPY[locale].custom);
    assert.equal(subject.i18n.t(INVALID_KEY), COPY[locale].invalid);
    assert.equal(subject.i18n.t("voiceUi.field.speed.presetLabel"), COPY[locale].aria);
    for (const group of GROUPS) {
      const mapped = subject.map({ fields: subject.voiceDefs[group] }, TEST_CONTEXT, true);
      for (const field of mapped) {
        assert.equal(hasOwn(field, "presetCustomLabelKey"), field.name === "speed");
        assert.equal(hasOwn(field, "presetInvalidLabelKey"), field.name === "speed");
        if (field.name === "speed") assert.deepStrictEqual([field.presetCustomLabelKey, field.presetInvalidLabelKey], [CUSTOM_KEY, INVALID_KEY]);
      }
      const select = findPresetSelect(subject.render(mapped, true, TEST_CONTEXT, { speed: "1.1" }, group), "speed");
      assert.equal(getAttr(select.attrs, "aria-label"), COPY[locale].aria);
      assert.equal(getAttr(select.attrs, "data-portal-preset-custom-label"), COPY[locale].custom);
      assert.equal(getAttr(select.attrs, "data-portal-preset-invalid-label"), COPY[locale].invalid);
      assertSingleSelected(select, { value: "1.1", label: customCaption(locale, "1.1"), dynamic: "custom" });
    }
    for (const field of subject.map({ fields: [{ name: "speed", label: "Speed", type: "number", presets: null }, { name: "pitch_offset", label: "Pitch", type: "number", presets: ["0", "1"] }] }, TEST_CONTEXT, true)) {
      assert.equal(hasOwn(field, "presetCustomLabelKey") || hasOwn(field, "presetInvalidLabelKey"), false);
    }
  }
});
