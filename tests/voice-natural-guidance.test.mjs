import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const LOCALES = ["vi", "en", "zh"];
const GROUP_SPEC = {
  voice: { helpers: ["default_voice_gender", "speed", "volume_percent"], names: ["script", "default_voice_gender", "speed", "volume_percent"] },
  voiceSaved: { helpers: ["voice_profile_id", "speed", "volume_percent"], names: ["script", "voice_profile_id", "speed", "volume_percent"] },
  voiceClone: { helpers: ["display_name", "sample"], names: ["display_name", "sample", "consent"] },
  voiceStt: { helpers: ["source", "source_language"], names: ["source", "source_language", "output_format"] },
};
const GROUPS = Object.keys(GROUP_SPEC);
const EXPECTED_GUIDANCE = {
  default_voice_gender: { vi: "Chọn giọng nam hoặc nữ có sẵn.", en: "Choose an available male or female voice.", zh: "选择可用的男声或女声。" },
  voice_profile_id: { vi: "Chỉ hiện những giọng bạn được dùng.", en: "Only voices available for you to use are shown.", zh: "只显示你可以使用的声音。" },
  speed: { vi: "Chọn tốc độ nghe thoải mái, phù hợp với bạn.", en: "Choose a comfortable listening pace.", zh: "选择听起来舒适的语速。" },
  volume_percent: { vi: "Chọn từ 0% (tắt tiếng) đến 200%; 100% là mức bình thường.", en: "Choose from 0% (silent) to 200%; 100% is normal.", zh: "可在 0%（静音）到 200% 之间调节，100% 为正常音量。" },
  display_name: { vi: "Đặt tên dễ nhận biết, hoặc để trống nếu muốn dùng tên mặc định.", en: "Choose a recognizable name, or leave blank to use a default name.", zh: "取一个容易辨认的名称，也可以留空使用默认名称。" },
  sample: { vi: "Bạn chỉ tải được mẫu lên khi mục này đang mở, và cần có quyền hoặc được đồng ý sử dụng mẫu đó.", en: "You can upload a sample only when this option is open, and you must have the right or consent to use it.", zh: "只有在开放上传时才能上传样本，且你必须有权或已获得同意使用该样本。" },
  source: { vi: "Chọn tệp đúng định dạng, kích thước cho phép và là nội dung bạn có quyền hoặc được đồng ý dùng để chép lời.", en: "Choose a file in an allowed format and size that you have the right or consent to use for transcription.", zh: "请选择符合格式和大小要求的文件，并确保你有权或已获得同意用来转写。" },
  source_language: { vi: "Nếu chưa biết ngôn ngữ, hãy chọn Tự nhận diện.", en: "If you are not sure of the language, use automatic detection.", zh: "如果不确定语言，请选择自动识别。" },
};
const EXPECTED_ACCEPT = {
  sample: "audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/ogg",
  source: "audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/ogg,video/mp4,video/quicktime,video/webm",
};
const EXPECTED_OUTPUT_FORMATS = ["txt", "srt", "vtt"];
const TEST_CONTEXT = { voiceProfiles: [{ id: "vp-ready", display_name: "Studio", tts_ready: true, is_default: true }] };
const READY_PROFILE_NAME = "Giọng Hà Nội & Studio <1> — 语音";
const PROTECTION_CONTEXT = {
  voiceProfiles: [
    { id: "vp-ready", display_name: READY_PROFILE_NAME, tts_ready: true, is_default: true },
    { id: "vp-pending", display_name: "Pending Voice", tts_ready: false, is_default: false },
    { id: "vp-unready", display_name: "Missing Ready Flag" },
  ],
};
const SUPPLIED_DISPLAY_NAME = "Giọng Minh Anh & Studio <2> — 语音";
const RAW_SCRIPT = "<script>alert(1)</script> & Tiếng Việt — 中文";
const ESCAPED_SCRIPT = "&lt;script&gt;alert(1)&lt;/script&gt; &amp; Tiếng Việt — 中文";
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
  const languageOptionsSlice = sliceBetween(portalSource, "  const LANGUAGE_OPTIONS = Object.freeze([", "  // Interface locale intentionally remains separate");
  const voiceCloneIdx = portalSource.indexOf("    voiceClone:");
  const voiceStartIdx = voiceCloneIdx === -1 ? -1 : portalSource.lastIndexOf("    voice: [", voiceCloneIdx);
  const musicIdx = voiceCloneIdx === -1 ? -1 : portalSource.indexOf("    music: [", voiceCloneIdx);
  assert.ok(voiceCloneIdx !== -1 && voiceStartIdx !== -1 && musicIdx !== -1, "Missing voice definitions markers");
  const voiceDefsSlice = portalSource.slice(voiceStartIdx, musicIdx);
  const i18nHelpers = sliceBetween(portalSource, "  function portalI18n() {", "  // Public access copy is fixed presentation chrome.");
  const safeTextSlice = sliceBetween(portalSource, "  function safeText(", "  function normalizePath(");
  const voiceUiSlice = sliceBetween(portalSource, "  function voiceUiText(", "  function synchronizeVoiceWorkspaceDraftSession(");
  const renderFieldsSlice = sliceBetween(portalSource, "  function renderFields(", "  function statusMessage(");
  const formCardIdx = portalSource.indexOf("  function renderFormCard(");
  const branchIdx = formCardIdx === -1 ? -1 : portalSource.indexOf("    if (voiceTask) {", formCardIdx);
  const orderedIdx = branchIdx === -1 ? -1 : portalSource.indexOf("      const orderedFields =", branchIdx);
  const mapperStart = branchIdx === -1 ? -1 : portalSource.indexOf("      const fields = page.fields.map(", branchIdx);
  assert.ok(formCardIdx !== -1 && branchIdx !== -1 && orderedIdx !== -1 && mapperStart !== -1 && mapperStart < orderedIdx, "Missing Voice mapper slice");
  const voiceMapperSlice = portalSource.slice(mapperStart, orderedIdx);
  const sandbox = { console, window: { TOANAASI18n: i18n } };
  vm.createContext(sandbox);
  const languageOptions = vm.runInContext(`${languageOptionsSlice}\nLANGUAGE_OPTIONS;`, sandbox);
  assert.ok(Array.isArray(languageOptions) && languageOptions.length > 0, "Missing LANGUAGE_OPTIONS");
  const voiceDefs = vm.runInContext(`({\n${voiceDefsSlice}\n})`, sandbox);
  const mapperFn = `function mapVoiceFields(page, context = {}, enabled = true) {\n${voiceMapperSlice}\n  return fields;\n}`;
  vm.runInContext([i18nHelpers, safeTextSlice, voiceUiSlice, renderFieldsSlice, mapperFn].join("\n\n"), sandbox);
  return { i18n, languageOptions, voiceDefs, map: sandbox.mapVoiceFields, render: sandbox.renderFields };
}

const getAttr = (attrs, name) => {
  const m = attrs.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
  return m ? decodeHtml(m[1]) : null;
};
const hasFlag = (attrs, flag) => new RegExp(`(?:^|\\s)${flag}(?=\\s|$)`).test(attrs);
const findNamed = (html, targetName) =>
  [...html.matchAll(/<([a-z]+)\b([^>]*)>/g)]
    .map(([, tag, attrs]) => ({ tag, attrs, name: getAttr(attrs, "name") }))
    .filter((c) => (targetName === undefined ? c.name !== null : c.name === targetName));
const uniqueNames = (html) => [...new Set(findNamed(html).map((c) => c.name))];
const extractOptionValues = (opts) =>
  normalize(opts || []).map((o) => (typeof o === "string" || typeof o === "number" ? String(o) : Array.isArray(o) ? String(o[0]) : o && typeof o === "object" ? String(o.value ?? o.id ?? o.code ?? "") : ""));

function findSelectBy(html, attrName, attrVal) {
  const found = [];
  for (const [, attrs, body] of html.matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/g)) {
    if (getAttr(attrs, attrName) !== attrVal) continue;
    const options = [...body.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/g)].map((opt) => ({
      value: getAttr(opt[1], "value"),
      selected: hasFlag(opt[1], "selected"),
      rawBody: opt[2],
      label: decodeHtml(opt[2]),
    }));
    found.push({ kind: "select", attrs, options });
  }
  return found;
}

function readChoiceControl(html, fieldName) {
  const selects = findSelectBy(html, "name", fieldName);
  if (selects.length > 0) { assert.equal(selects.length, 1); return selects[0]; }
  const controls = findNamed(html, fieldName);
  assert.ok(controls.length >= 1, `Expected control for ${fieldName}`);
  if (getAttr(controls[0].attrs, "type") === "radio") {
    return { kind: "radio", options: controls.map((c) => ({ value: getAttr(c.attrs, "value"), selected: hasFlag(c.attrs, "checked") })) };
  }
  assert.equal(controls.length, 1);
  return { kind: "input", options: [{ value: getAttr(controls[0].attrs, "value"), selected: true }] };
}

function findSpanById(html, id) {
  const out = [];
  for (const m of html.matchAll(/<span\b([^>]*)>/g)) {
    if (getAttr(m[1], "id") !== id) continue;
    let depth = 1, tm;
    const tagRe = /<\/?span\b[^>]*>/g;
    tagRe.lastIndex = m.index + m[0].length;
    while ((tm = tagRe.exec(html))) {
      depth += tm[0].startsWith("</") ? -1 : tm[0].endsWith("/>") ? 0 : 1;
      if (depth === 0) { out.push({ attrs: m[1], text: decodeHtml(html.slice(m.index + m[0].length, tm.index)).trim() }); break; }
    }
  }
  return out;
}

function assertGroupGuidance(html, locale, group) {
  const usedIds = new Set();
  for (const fieldName of GROUP_SPEC[group].helpers) {
    const controls = findNamed(html, fieldName);
    assert.ok(controls.length >= 1, `Missing control for ${group}.${fieldName}`);
    const expected = EXPECTED_GUIDANCE[fieldName][locale];
    let matchedId = null;
    for (const control of controls) {
      const ids = (getAttr(control.attrs, "aria-describedby") ?? "").trim().split(/\s+/).filter(Boolean);
      const spans = ids.flatMap((id) => {
        const hits = findSpanById(html, id);
        assert.ok(hits.length <= 1, `Duplicate span id "${id}" in ${group}`);
        return hits.filter((s) => !hasFlag(s.attrs, "hidden") && getAttr(s.attrs, "aria-hidden") !== "true").map((s) => ({ id, ...s }));
      });
      const hit = spans.find((s) => s.text === expected);
      assert.ok(hit, `${locale} ${group}.${fieldName}: expected "${expected}", got ${JSON.stringify(spans.map((s) => s.text))}`);
      assert.equal(LOCALES.some((other) => other !== locale && hit.text === EXPECTED_GUIDANCE[fieldName][other]), false);
      if (matchedId === null) matchedId = hit.id;
      else assert.equal(hit.id, matchedId);
    }
    assert.equal(usedIds.has(matchedId), false, `Duplicate help id "${matchedId}" in ${group}`);
    usedIds.add(matchedId);
  }
}

function runAndGuard(map, render, defs, ctx, enabled, values, prefix) {
  const beforeCtx = normalize(ctx);
  const beforeVals = normalize(values);
  const mapped = map({ fields: defs }, ctx, enabled);
  const html = render(mapped, enabled, ctx, values, prefix);
  assert.deepStrictEqual(normalize(ctx), beforeCtx);
  assert.deepStrictEqual(normalize(values), beforeVals);
  return { mapped: normalize(mapped), html };
}

function assertFileControl(html, fieldName) {
  const controls = findNamed(html, fieldName);
  assert.equal(controls.length, 1, `Expected 1 control for ${fieldName}`);
  const [input] = controls;
  assert.ok(input.tag === "input" && getAttr(input.attrs, "type") === "file");
  assert.equal(getAttr(input.attrs, "accept"), EXPECTED_ACCEPT[fieldName]);
}

function assertGroupShapeAndEnabled(group, defs, mapped, html) {
  const sourceNames = normalize(defs).map((f) => f.name);
  const mappedFields = normalize(mapped);
  const isTts = group === "voice" || group === "voiceSaved";
  if (isTts) {
    assert.deepStrictEqual(sourceNames, GROUP_SPEC[group].names);
    assert.deepStrictEqual(findNamed(html).map((c) => c.name), sourceNames);
  } else {
    assert.deepStrictEqual([...sourceNames].sort(), [...GROUP_SPEC[group].names].sort());
    assert.deepStrictEqual(uniqueNames(html), sourceNames);
  }
  assert.deepStrictEqual(mappedFields.map((f) => f.name), sourceNames);
  for (const f of mappedFields) {
    for (const c of findNamed(html, f.name)) assert.equal(hasFlag(c.attrs, "disabled"), isTts ? false : Boolean(f.disabled));
  }
}

for (const locale of LOCALES) {
  for (const group of GROUPS) {
    test(`${locale} ${group} renders localized natural guidance with aria-describedby linkage`, () => {
      const { i18n, voiceDefs, map, render } = loadSubject();
      i18n.setLocale(locale, { emit: false });
      const html = render(map({ fields: voiceDefs[group] }, TEST_CONTEXT, true), true, TEST_CONTEXT, {}, group);
      assertGroupGuidance(html, locale, group);
    });
  }
}

for (const locale of LOCALES) {
  test(`protection (${locale}): preserves fields, attrs, filters, choices, disabled states and escaping across all groups`, () => {
    const { i18n, languageOptions, voiceDefs, map, render } = loadSubject();
    const beforeVoiceDefs = normalize(voiceDefs);
    const beforeLanguageOptions = normalize(languageOptions);
    i18n.setLocale(locale, { emit: false });
    for (const group of ["voice", "voiceSaved"]) {
      const vals = { script: RAW_SCRIPT, speed: "0.85", volume_percent: 0, ...(group === "voiceSaved" ? { voice_profile_id: "vp-ready" } : {}) };
      const { mapped, html } = runAndGuard(map, render, voiceDefs[group], PROTECTION_CONTEXT, true, vals, `${locale}-${group}`);
      assertGroupShapeAndEnabled(group, voiceDefs[group], mapped, html);
      const [speedInput] = findNamed(html, "speed");
      assert.ok(speedInput.tag === "input" && getAttr(speedInput.attrs, "type") === "number");
      assert.deepStrictEqual(["min", "max", "step", "value"].map((k) => getAttr(speedInput.attrs, k)), ["0.1", "2", "0.05", "0.85"]);
      const [speedSelect] = findSelectBy(html, "data-portal-field-preset", "speed");
      assert.ok(speedSelect && !hasFlag(speedSelect.attrs, "disabled"));
      assert.deepStrictEqual(speedSelect.options.filter((o) => o.selected).map((o) => o.value), ["0.85"]);
      assert.equal(getAttr(findNamed(html, "volume_percent")[0].attrs, "value"), "0");
      const rangeMatch = html.match(/<input\b([^>]*data-portal-range-sync="volume_percent"[^>]*)>/);
      const outMatch = html.match(/<output\b[^>]*data-portal-range-output="volume_percent"[^>]*>([^<]*)<\/output>/);
      assert.ok(rangeMatch && getAttr(rangeMatch[1], "value") === "0" && outMatch && outMatch[1] === "0");
      const scriptMatch = html.match(/<textarea\b([^>]*)>([\s\S]*?)<\/textarea>/);
      assert.ok(scriptMatch && getAttr(scriptMatch[1], "name") === "script" && scriptMatch[2] === ESCAPED_SCRIPT);
      assert.ok(!scriptMatch[2].includes("<script>") && decodeHtml(scriptMatch[2]) === RAW_SCRIPT);
      if (group === "voiceSaved") {
        const vp = readChoiceControl(html, "voice_profile_id");
        const vpVals = vp.options.map((o) => o.value);
        assert.ok(vpVals.includes("vp-ready") && !vpVals.includes("vp-pending") && !vpVals.includes("vp-unready"));
        assert.equal(html.includes("Pending Voice") || html.includes("Missing Ready Flag"), false);
        const readyOpt = vp.options.find((o) => o.value === "vp-ready");
        assert.ok(readyOpt && readyOpt.selected);
        if (vp.kind === "select") assert.ok(readyOpt.label.includes(READY_PROFILE_NAME) && !readyOpt.rawBody.includes("<1>") && readyOpt.rawBody.includes("&lt;1&gt;") && readyOpt.rawBody.includes("&amp;"));
      }
    }
    const cloneOn = runAndGuard(map, render, voiceDefs.voiceClone, PROTECTION_CONTEXT, true, { display_name: SUPPLIED_DISPLAY_NAME, consent: true }, `${locale}-clone`);
    assertGroupShapeAndEnabled("voiceClone", voiceDefs.voiceClone, cloneOn.mapped, cloneOn.html);
    const [displayInput] = findNamed(cloneOn.html, "display_name");
    assert.ok(displayInput.tag === "input" && !hasFlag(displayInput.attrs, "required"));
    assert.equal(getAttr(displayInput.attrs, "maxlength") ?? getAttr(displayInput.attrs, "maxLength"), "120");
    assert.equal(getAttr(displayInput.attrs, "value"), SUPPLIED_DISPLAY_NAME);
    assert.ok(!displayInput.attrs.includes("<2>") && displayInput.attrs.includes("&lt;2&gt;") && displayInput.attrs.includes("&amp;"));
    assertFileControl(cloneOn.html, "sample");
    const [consentOn] = findNamed(cloneOn.html, "consent");
    assert.ok(consentOn.tag === "input" && getAttr(consentOn.attrs, "type") === "checkbox" && hasFlag(consentOn.attrs, "required") && hasFlag(consentOn.attrs, "checked"));
    const cloneOff = runAndGuard(map, render, voiceDefs.voiceClone, PROTECTION_CONTEXT, true, { consent: false }, `${locale}-clone-off`);
    const [consentOff] = findNamed(cloneOff.html, "consent");
    assert.ok(hasFlag(consentOff.attrs, "required") && !hasFlag(consentOff.attrs, "checked"));
    const sttRes = runAndGuard(map, render, voiceDefs.voiceStt, PROTECTION_CONTEXT, true, { source_language: "auto", output_format: "srt" }, `${locale}-stt`);
    assertGroupShapeAndEnabled("voiceStt", voiceDefs.voiceStt, sttRes.mapped, sttRes.html);
    assertFileControl(sttRes.html, "source");
    const langChoice = readChoiceControl(sttRes.html, "source_language");
    const langRendered = langChoice.options.map((o) => o.value);
    for (const optVal of extractOptionValues(languageOptions)) assert.ok(langRendered.includes(optVal));
    assert.ok(langRendered.includes("auto"));
    assert.deepStrictEqual(langChoice.options.filter((o) => o.selected).map((o) => o.value), ["auto"]);
    const outChoice = readChoiceControl(sttRes.html, "output_format");
    assert.deepStrictEqual(outChoice.options.map((o) => o.value), EXPECTED_OUTPUT_FORMATS);
    assert.deepStrictEqual(outChoice.options.filter((o) => o.selected).map((o) => o.value), ["srt"]);
    const sttAlt = runAndGuard(map, render, voiceDefs.voiceStt, PROTECTION_CONTEXT, true, { source_language: "auto", output_format: "vtt" }, `${locale}-stt-alt`);
    const outAlt = readChoiceControl(sttAlt.html, "output_format");
    assert.deepStrictEqual(outAlt.options.map((o) => o.value), EXPECTED_OUTPUT_FORMATS);
    assert.deepStrictEqual(outAlt.options.filter((o) => o.selected).map((o) => o.value), ["vtt"]);
    for (const group of GROUPS) {
      for (const [tag, defs, formEnabled] of [["off", voiceDefs[group], false], ["foff", normalize(voiceDefs[group]).map((f) => ({ ...f, disabled: true })), true]]) {
        const offRes = runAndGuard(map, render, defs, PROTECTION_CONTEXT, formEnabled, {}, `${locale}-${group}-${tag}`);
        for (const ctrl of findNamed(offRes.html)) assert.equal(hasFlag(ctrl.attrs, "disabled"), true);
        if (group === "voice" || group === "voiceSaved") assert.equal(hasFlag(findSelectBy(offRes.html, "data-portal-field-preset", "speed")[0].attrs, "disabled"), true);
      }
    }
    assert.deepStrictEqual(normalize(voiceDefs), beforeVoiceDefs);
    assert.deepStrictEqual(normalize(languageOptions), beforeLanguageOptions);
  });
}
