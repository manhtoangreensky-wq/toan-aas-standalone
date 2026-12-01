import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const i18nSource = fs.readFileSync(path.join(root, "static/portal/portal-i18n.js"), "utf8");
const portalSource = fs.readFileSync(path.join(root, "static/portal/portal.js"), "utf8");
const PORTAL_ANCHOR = "  window.TOANAASPortal = Object.freeze({";
assert.equal(portalSource.split(PORTAL_ANCHOR).length - 1, 1, "Expected unique TOANAASPortal anchor");
const portalExpose = "  window.__voiceStepsGuidance = { renderFormCard, renderVoiceFormFeedback, renderWorkspace, normalizeBootstrap, resolvePage, voiceFeedbackMetrics, LANGUAGE_OPTIONS, FIELD_SETS };\n";
const i18nScript = new vm.Script(i18nSource);
const portalScript = new vm.Script(portalSource.replace(PORTAL_ANCHOR, portalExpose + PORTAL_ANCHOR));

const LOCALES = ["vi", "en", "zh"];
const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&#x27;": "'" };
const BAD_FLAGS = [false, null, undefined, 0, 1, "true", {}, []];
const AUTHORED_NAME = "Facebook TikTok <script> & Giọng Việt — 中文";
const ESCAPED_NAME = "Facebook TikTok &lt;script&gt; &amp; Giọng Việt — 中文";
const FEEDBACK_SAMPLE = "Xin chào <script> & 中文";
const ESCAPED_FEEDBACK = "Xin chào &lt;script&gt; &amp; 中文";
const RAW_SCRIPT = "<script>alert(1)</script> & Tiếng Việt — 中文";
const ESCAPED_SCRIPT = "&lt;script&gt;alert(1)&lt;/script&gt; &amp; Tiếng Việt — 中文";
const ACCEPT = { sample: "audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/ogg", source: "audio/mpeg,audio/wav,audio/x-wav,audio/mp4,audio/ogg,video/mp4,video/quicktime,video/webm" };
const VOICE_CATALOG = [{ key: "voice_tts", route: "/voice/tts" }, { key: "voice_stt", route: "/voice/stt" }, { key: "voice_saved", route: "/voice/saved" }, { key: "voice_clone", route: "/voice/clone" }];
const RAW_KEY_RE = /voiceUi\.|(?:form|stt\.output)\.(?:draft|ready|guarded|draftNote|processingNote|textCount|textCountNote|mutedWarning|waiting|empty)|clone\.(?:stepsTitle|step\.|stepsGuarded)/;

const ROWS = [
  ["formDraft", "Bạn có thể soạn và lưu bản nháp. Hiện không thể gửi xử lý.", "You can compose and save a draft. Processing is unavailable right now.", "你可以编写并保存草稿，目前无法提交处理。"],
  ["formGuarded", "Bạn chưa thể gửi yêu cầu lúc này. Hãy kiểm tra đăng nhập và quyền sử dụng giọng.", "You cannot submit requests right now. Check your sign-in and voice access.", "暂时无法提交请求，请检查登录状态和声音使用权限。"],
  ["formDraftNote", "Bản nháp chưa tạo âm thanh hoặc trừ Xu. Tệp mẫu và quyền sử dụng cần kiểm tra lại khi gửi xử lý.", "A draft does not create audio or spend Xu. Recheck sample files and usage rights before processing.", "草稿不会生成音频或扣除 Xu，处理前需重新检查样本文件与使用权。"],
  ["formProcessingNote", "Chỉ có thể tạo âm thanh sau khi bạn xem lại lựa chọn và đồng ý báo giá.", "Audio can be created only after you review your choices and accept the quote.", "只有在你核对所选内容并同意报价后，才能生成音频。"],
  ["formTextCountNote", "Số từ và ký tự giúp bạn dễ dàng kiểm tra lại nội dung.", "Word and character counts help you review your text at a glance.", "字数和字符数方便你快速检查内容。"],
  ["cloneStepSample", "Tải mẫu giọng lên khi mục tải lên đang mở", "Upload a voice sample when upload is open", "开放上传时上传声音样本"],
  ["cloneStepName", "Đặt tên cho giọng nếu cần", "Name the voice if needed", "需要时为声音命名"],
  ["cloneStepPreview", "Nghe thử khi được phép và đã sẵn sàng", "Preview when available and ready", "可用且就绪后试听"],
  ["cloneStepSave", "Lưu giọng khi được xác nhận", "Save when the voice is confirmed", "声音确认后保存"],
  ["cloneStepBack", "Quay lại biểu mẫu với bản nháp còn nguyên", "Return to the form with the draft intact", "返回表单并保留草稿"],
  ["cloneStepsGuarded", "Các bước này chỉ chạy khi tính năng này đang mở và bạn xác nhận; khi chưa xác nhận sẽ không tạo âm thanh hay trừ Xu.", "These steps only run when this feature is open and you confirm; without your confirmation, no audio is created and no Xu is charged.", "这些步骤仅在功能开放且经你确认后才会进行；未经确认不会生成音频，也不会扣除 Xu。"],
  ["sttOutputWaiting", "Bản chép lời và tệp tải xuống chỉ hiện khi có kết quả sẵn sàng cho bạn.", "The transcript and downloads appear only when a result is ready for you.", "转写文本和下载文件只会在结果确实为你准备好时显示。"]
];
const EXPECTED = Object.fromEntries(LOCALES.map((loc, idx) => [loc, Object.fromEntries(ROWS.map(([k, ...v]) => [k, v[idx]]))]));

const STATIC_ROWS = [
  ["formReady", "Rà soát lựa chọn, xem báo giá rồi xác nhận trước khi tạo giọng.", "Review your settings and quote before confirming speech generation.", "检查参数与报价，再确认生成语音。"],
  ["draftSave", "Lưu bản nháp", "Save draft", "保存草稿"],
  ["actionEstimate", "Xem báo giá", "View quote", "查看报价"],
  ["cloneStepsTitle", "Quy trình thêm giọng", "Voice clone steps", "声音克隆步骤"],
  ["cloneConsent", "Xác nhận quyền sử dụng mẫu", "Confirm sample usage rights", "确认样本使用权"],
  ["cloneQuote", "Xem báo giá và thời hạn xác nhận", "Review the quote and confirmation expiry", "查看报价和确认有效期"],
  ["sttOutputEmpty", "Chưa có bản chép lời", "No transcript yet", "暂无转写结果"],
  ["mutedWarning", "Âm lượng đang ở 0%. Kết quả sẽ không có tiếng; tăng âm lượng nếu bạn muốn nghe giọng đọc.", "Volume is set to 0%. The result will be silent; increase the volume to hear the speech.", "音量设为 0%，结果将无声。如需听到语音，请提高音量。"]
];
const STATIC = Object.fromEntries(LOCALES.map((loc, idx) => [loc, Object.fromEntries(STATIC_ROWS.map(([k, ...v]) => [k, v[idx]]))]));

const decodeHtml = (s) => String(s).replace(/&(amp|lt|gt|quot|#39|#x27);/g, (m) => ENTITIES[m]);
const plainText = (html) => decodeHtml(String(html).replace(/<svg\b[\s\S]*?<\/svg>/gi, " ").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
const normalize = (v) => JSON.parse(JSON.stringify(v));
const getAttr = (attrs, name) => { const m = String(attrs || "").match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`)); return m ? decodeHtml(m[1]) : null; };
const hasFlag = (attrs, flag) => new RegExp(`(?:^|\\s)${flag}(?=\\s|$)`).test(String(attrs || ""));
const findNamed = (html, target) => [...String(html).matchAll(/<([a-z]+)\b([^>]*)>/g)].map(([, tag, attrs]) => ({ tag, attrs, name: getAttr(attrs, "name") })).filter((c) => (target === undefined ? c.name !== null : c.name === target));
const findSelectBy = (html, attr, val) => [...String(html).matchAll(/<select\b([^>]*)>([\s\S]*?)<\/select>/g)].filter(([, a]) => getAttr(a, attr) === val).map(([, a, body]) => ({
  attrs: a,
  options: [...body.matchAll(/<option\b([^>]*)>([\s\S]*?)<\/option>/g)].map((o) => ({ value: getAttr(o[1], "value"), selected: hasFlag(o[1], "selected"), label: decodeHtml(o[2]) }))
}));

function assertLocaleValue(actual, table, locale, key) {
  assert.equal(actual, table[locale][key], `Expected ${locale} ${key}`);
  for (const other of LOCALES) if (other !== locale) assert.notEqual(actual, table[other][key], `Unexpected ${other} ${key} in ${locale}`);
}

function assertLocaleContains(text, table, locale, key) {
  assert.ok(text.includes(table[locale][key]), `Expected ${locale} ${key}`);
  for (const other of LOCALES) if (other !== locale) assert.ok(!text.includes(table[other][key]), `Unexpected ${other} ${key} in ${locale}`);
}

function createRuntime(locale, route) {
  const noop = () => {};
  const network = [];
  const failFetch = (...args) => { network.push(args); throw new Error("External calls forbidden in voice steps guidance check"); };
  const document = { readyState: "loading", addEventListener: noop, querySelector: () => null, querySelectorAll: () => [], getElementById: () => null, documentElement: { lang: locale, setAttribute: noop, getAttribute: () => null, classList: { add: noop, remove: noop } }, body: { classList: { add: noop, remove: noop, toggle: noop }, setAttribute: noop } };
  const window = { document, navigator: { language: locale, userAgent: "Voice steps guidance check" }, location: { pathname: route, search: "", href: `https://unit.invalid${route}`, origin: "https://unit.invalid" }, addEventListener: noop, dispatchEvent: noop, CustomEvent: function () {}, matchMedia: () => ({ matches: false, addEventListener: noop }), localStorage: { getItem: () => null, setItem: noop, removeItem: noop }, sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop }, fetch: failFetch };
  const box = vm.createContext({ window, document, navigator: window.navigator, URL, URLSearchParams, Intl, console, setTimeout: () => 0, clearTimeout: noop, fetch: failFetch });
  i18nScript.runInContext(box);
  window.TOANAASI18n.setLocale(locale, { emit: false });
  portalScript.runInContext(box);
  const api = window.__voiceStepsGuidance;
  assert.ok(api && typeof api.renderFormCard === "function" && typeof api.renderVoiceFormFeedback === "function");
  return { network, ...api };
}

function buildBoot(locale, route, mode, extra = {}) {
  const { executionFeatures, ...bootExtra } = extra;
  const isEnabled = mode === "enabled";
  const isDraft = mode === "draft";
  return {
    path: route, interfaceLocale: locale, catalog: VOICE_CATALOG, profile: { locale, displayName: "CustomerName" },
    session: { authenticated: isEnabled || isDraft, csrfReady: isEnabled || isDraft },
    bridge: isEnabled ? { available: true, featureExecutionAvailable: true, featureExecutionFeatures: executionFeatures ?? ["voice_tts", "voice_saved", "voice_clone", "voice_stt"] } : { available: false, featureExecutionAvailable: false, featureExecutionFeatures: [] },
    capabilities: isEnabled ? { "feature-estimate": true, "feature-draft": true, "feature-confirm": true, "workspace-draft-save": true } : isDraft ? { "workspace-draft-save": true } : {},
    workspaceDraftFeatures: isEnabled || isDraft ? ["voice_tts", "voice_saved", "voice_clone", "voice_stt"] : [],
    ...bootExtra
  };
}

function renderRoute(locale, route, mode, { extra = {}, workspace = false } = {}) {
  const rt = createRuntime(locale, route);
  const rawBoot = buildBoot(locale, route, mode, extra);
  const page = rt.resolvePage(route);
  const snaps = [JSON.stringify(rawBoot), JSON.stringify(page), JSON.stringify(rt.LANGUAGE_OPTIONS), JSON.stringify(rt.FIELD_SETS)];
  const context = rt.normalizeBootstrap(rawBoot);
  const ctxSnap = JSON.stringify(context);
  const html = workspace ? rt.renderWorkspace(page, context) : rt.renderFormCard(page, context);
  assert.deepStrictEqual([JSON.stringify(rawBoot), JSON.stringify(page), JSON.stringify(rt.LANGUAGE_OPTIONS), JSON.stringify(rt.FIELD_SETS)], snaps);
  assert.equal(JSON.stringify(context), ctxSnap);
  assert.equal(rt.network.length, 0);
  return { html, rt };
}

function parseFormHtml(html) {
  const formMatch = html.match(/<form\b([^>]*)>([\s\S]*?)<\/form>/);
  const submitMatch = html.match(/<button class="portal-button portal-button--primary" type="submit"([^>]*)>([\s\S]*?)<\/button>/);
  const quoteMatch = html.match(/<p\b([^>]*data-voice-quote-edited[^>]*)>([\s\S]*?)<\/p>/);
  return {
    subtitle: decodeHtml(html.match(/<p class="portal-card-subtitle">([\s\S]*?)<\/p>/)?.[1] || ""),
    footerNote: decodeHtml(html.match(/<div class="portal-form-footer"><span class="portal-form-note">([\s\S]*?)<\/span>/)?.[1] || ""),
    formAttrs: formMatch?.[1] || "", formBody: formMatch?.[2] || "",
    submitDisabled: submitMatch ? hasFlag(submitMatch[1], "disabled") : null, submitLabel: submitMatch ? decodeHtml(submitMatch[2]) : "",
    quoteHidden: quoteMatch ? hasFlag(quoteMatch[1], "hidden") : null, quoteText: quoteMatch ? decodeHtml(quoteMatch[2]) : ""
  };
}

function parseCloneDetails(html) {
  const m = html.match(/<details\b[^>]*data-voice-clone-steps[^>]*>([\s\S]*?)<\/details>/);
  assert.ok(m, "Expected voice clone steps details");
  const ol = m[1].match(/<ol>([\s\S]*?)<\/ol>/)?.[1] || "";
  return { raw: m[0], summary: decodeHtml(m[1].match(/<summary>([\s\S]*?)<\/summary>/)?.[1] || ""), steps: [...ol.matchAll(/<li>([\s\S]*?)<\/li>/g)].map((li) => decodeHtml(li[1])), note: decodeHtml(m[1].match(/<p class="portal-form-note" role="status">([\s\S]*?)<\/p>/)?.[1] || "") };
}

function parseFeedback(html) {
  const muted = html.match(/<p\b([^>]*data-voice-muted-warning[^>]*)>([\s\S]*?)<\/p>/);
  assert.ok(muted, "Expected muted warning notice");
  return { countOut: decodeHtml(html.match(/<output data-voice-text-count[^>]*>([\s\S]*?)<\/output>/)?.[1] || ""), countNote: decodeHtml(html.match(/<output data-voice-text-count[\s\S]*?<\/output><br>([\s\S]*?)<\/p>/)?.[1] || ""), mutedHidden: hasFlag(muted[1], "hidden"), mutedText: decodeHtml(muted[2]) };
}

for (const locale of LOCALES) {
  test(`TTS draft-only renders natural draft subtitle and draft note (${locale})`, () => {
    const { html } = renderRoute(locale, "/voice/tts", "draft");
    const f = parseFormHtml(html);
    assertLocaleValue(f.subtitle, EXPECTED, locale, "formDraft");
    assertLocaleValue(f.footerNote, EXPECTED, locale, "formDraftNote");
    assert.equal(getAttr(f.formAttrs, "data-portal-action"), "workspace-draft-save");
    assert.equal(f.submitDisabled, false);
    assertLocaleValue(f.submitLabel, STATIC, locale, "draftSave");
    assert.doesNotMatch(html, RAW_KEY_RE);
  });

  test(`TTS guarded renders natural guarded subtitle and processing note (${locale})`, () => {
    const { html } = renderRoute(locale, "/voice/tts", "disabled");
    const f = parseFormHtml(html);
    assertLocaleValue(f.subtitle, EXPECTED, locale, "formGuarded");
    assertLocaleValue(f.footerNote, EXPECTED, locale, "formProcessingNote");
    assert.equal(getAttr(f.formAttrs, "data-portal-action"), "feature-estimate");
    assert.equal(f.submitDisabled, true);
    assert.doesNotMatch(html, RAW_KEY_RE);
  });

  test(`TTS and saved enabled render natural processing note (${locale})`, () => {
    for (const route of ["/voice/tts", "/voice/saved"]) {
      const { html } = renderRoute(locale, route, "enabled");
      const f = parseFormHtml(html);
      assertLocaleValue(f.subtitle, STATIC, locale, "formReady");
      assertLocaleValue(f.footerNote, EXPECTED, locale, "formProcessingNote");
      assert.equal(getAttr(f.formAttrs, "data-portal-action"), "feature-estimate");
      assert.equal(f.submitDisabled, false);
      assertLocaleValue(f.submitLabel, STATIC, locale, "actionEstimate");
      assert.doesNotMatch(html, RAW_KEY_RE);
    }
  });

  test(`TTS and saved counter feedback render natural text count note (${locale})`, () => {
    const rt = createRuntime(locale, "/voice/tts");
    assert.deepStrictEqual(normalize(rt.voiceFeedbackMetrics({ script: FEEDBACK_SAMPLE, volume_percent: 0 })), { words: 5, characters: 22, muted: true });
    const standalone = parseFeedback(rt.renderVoiceFormFeedback({ script: FEEDBACK_SAMPLE, volume_percent: 0 }));
    assert.match(standalone.countOut, /5\D+22/);
    assertLocaleValue(standalone.countNote, EXPECTED, locale, "formTextCountNote");
    assert.equal(standalone.mutedHidden, false);
    assert.equal(standalone.mutedText, STATIC[locale].mutedWarning);
    assert.equal(parseFeedback(rt.renderVoiceFormFeedback({ script: FEEDBACK_SAMPLE, volume_percent: 100 })).mutedHidden, true);
    assert.equal(rt.network.length, 0);
    for (const route of ["/voice/tts", "/voice/saved"]) {
      const { html } = renderRoute(locale, route, "enabled", { extra: { featureFlows: { [route]: { phase: "draft", status: "draft", input: { script: FEEDBACK_SAMPLE, volume_percent: 0 } } } } });
      const fb = parseFeedback(html);
      assert.match(fb.countOut, /5\D+22/);
      assertLocaleValue(fb.countNote, EXPECTED, locale, "formTextCountNote");
      assert.ok(html.includes(ESCAPED_FEEDBACK) && !html.includes(FEEDBACK_SAMPLE));
      assert.doesNotMatch(html, RAW_KEY_RE);
    }
  });

  test(`Voice clone steps render natural guidance and neutral disclosure across states (${locale})`, () => {
    const snapshots = [];
    for (const state of ["enabled", "draft", "disabled"]) {
      const { html } = renderRoute(locale, "/voice/clone", state);
      const d = parseCloneDetails(html);
      snapshots.push(d.raw);
      assertLocaleValue(d.summary, STATIC, locale, "cloneStepsTitle");
      assert.equal(d.steps.length, 7);
      assertLocaleValue(d.steps[0], STATIC, locale, "cloneConsent");
      assertLocaleValue(d.steps[1], EXPECTED, locale, "cloneStepSample");
      assertLocaleValue(d.steps[2], EXPECTED, locale, "cloneStepName");
      assertLocaleValue(d.steps[3], STATIC, locale, "cloneQuote");
      assertLocaleValue(d.steps[4], EXPECTED, locale, "cloneStepPreview");
      assertLocaleValue(d.steps[5], EXPECTED, locale, "cloneStepSave");
      assertLocaleValue(d.steps[6], EXPECTED, locale, "cloneStepBack");
      assertLocaleValue(d.note, EXPECTED, locale, "cloneStepsGuarded");
      assert.doesNotMatch(d.raw, RAW_KEY_RE);
    }
    assert.ok(snapshots[1] === snapshots[0] && snapshots[2] === snapshots[0]);
  });

  test(`Voice STT no-flow renders natural waiting guidance without outputs (${locale})`, () => {
    for (const state of ["enabled", "disabled"]) {
      const { html } = renderRoute(locale, "/voice/stt", state, { workspace: true });
      const text = plainText(html);
      assertLocaleContains(text, STATIC, locale, "sttOutputEmpty");
      assertLocaleContains(text, EXPECTED, locale, "sttOutputWaiting");
      assert.doesNotMatch(html, /<audio\b|<(?:a|button)[^>]*\bdownload\b|data-feature-bot-handoff|data-voice-operation|data-voice-handoff|data-portal-action="feature-confirm"|data-state="(?:queued|processing|completed)"/i);
      assert.doesNotMatch(html, RAW_KEY_RE);
    }
  });

  test(`Protection (${locale}): preserves draftNote, controls, routes, states, escaping, filters, quotes and immutability`, () => {
    for (const route of ["/voice/tts", "/voice/saved"]) {
      const draftForm = parseFormHtml(renderRoute(locale, route, "draft").html);
      assertLocaleValue(draftForm.footerNote, EXPECTED, locale, "formDraftNote");
      assert.equal(getAttr(draftForm.formAttrs, "data-portal-action"), "workspace-draft-save");
      assert.equal(draftForm.submitDisabled, false);
      const offForm = parseFormHtml(renderRoute(locale, route, "disabled").html);
      assert.equal(offForm.submitDisabled, true);
      for (const ctrl of findNamed(offForm.formBody)) assert.equal(hasFlag(ctrl.attrs, "disabled"), true);
    }
    const ttsOn = renderRoute(locale, "/voice/tts", "enabled", { extra: { featureFlows: { "/voice/tts": { phase: "draft", status: "draft", input: { script: RAW_SCRIPT, default_voice_gender: "female", speed: "0.85", volume_percent: 0 } } } } });
    const tf = parseFormHtml(ttsOn.html);
    assert.deepStrictEqual(findNamed(tf.formBody).map((c) => c.name), ["script", "default_voice_gender", "speed", "volume_percent"]);
    const ta = ttsOn.html.match(/<textarea\b[^>]*>([\s\S]*?)<\/textarea>/);
    assert.ok(ta && ta[1] === ESCAPED_SCRIPT && !ta[1].includes("<script>") && decodeHtml(ta[1]) === RAW_SCRIPT);
    const [speedCtrl] = findNamed(tf.formBody, "speed");
    assert.deepStrictEqual(["min", "max", "step", "value"].map((k) => getAttr(speedCtrl.attrs, k)), ["0.1", "2", "0.05", "0.85"]);
    assert.deepStrictEqual(findSelectBy(tf.formBody, "data-portal-field-preset", "speed")[0].options.filter((o) => o.selected).map((o) => o.value), ["0.85"]);
    const rangeIn = tf.formBody.match(/<input\b([^>]*data-portal-range-sync="volume_percent"[^>]*)>/);
    const rangeOut = tf.formBody.match(/<output\b[^>]*data-portal-range-output="volume_percent"[^>]*>([^<]*)<\/output>/);
    assert.ok(rangeIn && getAttr(rangeIn[1], "value") === "0" && rangeOut && rangeOut[1] === "0");
    assert.equal(parseFeedback(ttsOn.html).mutedHidden, false);
    assert.equal(tf.quoteHidden, true);
    assert.deepStrictEqual(normalize(ttsOn.rt.voiceFeedbackMetrics({ script: "" })), { words: 0, characters: 0, muted: false });
    assert.deepStrictEqual(normalize(ttsOn.rt.voiceFeedbackMetrics({ script: "a b\n中", volume_percent: 0 })), { words: 3, characters: 5, muted: true });
    for (const bad of BAD_FLAGS) assert.equal(normalize(ttsOn.rt.voiceFeedbackMetrics({ script: "ok", volume_percent: bad })).muted, bad === 0);
    const expiredTts = renderRoute(locale, "/voice/tts", "enabled", { extra: { featureFlows: { "/voice/tts": { phase: "estimate", status: "awaiting_confirm", estimateFingerprint: "fp-1", webQuoteReceipt: "r".repeat(40), data: { estimate: { available: true }, quote_expires_at: "2020-01-01T00:00:00Z" }, input: { script: "Quote" } } } } });
    assert.equal(parseFormHtml(expiredTts.html).quoteHidden, false);
    assert.doesNotMatch(expiredTts.html, /data-portal-action="feature-confirm"/);
    const badProfiles = [{ id: "vp-ready", display_name: AUTHORED_NAME, tts_ready: true, is_default: true }, ...BAD_FLAGS.map((b, i) => ({ id: `vp-bad-${i}`, display_name: `BAD_${i}`, tts_ready: b, is_default: b }))];
    const savedReady = renderRoute(locale, "/voice/saved", "enabled", { extra: { voiceInventoryReadState: "ready", voiceProfiles: badProfiles } });
    assert.deepStrictEqual(findSelectBy(savedReady.html, "name", "voice_profile_id")[0].options.filter((o) => o.value).map((o) => o.value), ["vp-ready"]);
    assert.ok(savedReady.html.includes(ESCAPED_NAME) && !savedReady.html.includes("BAD_") && !/<script\b/.test(savedReady.html));
    const savedGuarded = renderRoute(locale, "/voice/saved", "enabled", { extra: { voiceInventoryReadState: "guarded", voiceProfiles: [{ id: "vp-stale", display_name: "STALE_VOICE", tts_ready: true }] } });
    assert.ok(!savedGuarded.html.includes("vp-stale") && !savedGuarded.html.includes("STALE_VOICE"));
    const cloneSnap = [];
    for (const st of ["enabled", "draft", "disabled"]) {
      const res = renderRoute(locale, "/voice/clone", st, { extra: { featureFlows: { "/voice/clone": { phase: "draft", input: { display_name: AUTHORED_NAME, consent: true } } } } });
      const pf = parseFormHtml(res.html);
      const cd = parseCloneDetails(res.html);
      cloneSnap.push(cd.raw);
      assert.ok(cd.steps.length === 7 && cd.note.length > 0 && !res.html.includes("data-voice-input-feedback"));
      assert.deepStrictEqual(findNamed(pf.formBody).map((c) => c.name), ["consent", "sample", "display_name"]);
      const [[sample], [consent], [disp]] = ["sample", "consent", "display_name"].map((n) => findNamed(pf.formBody, n));
      assert.ok(getAttr(sample.attrs, "accept") === ACCEPT.sample && hasFlag(sample.attrs, "disabled") === (st !== "enabled"));
      assert.ok(hasFlag(consent.attrs, "required") && hasFlag(consent.attrs, "checked") && hasFlag(consent.attrs, "disabled") === (st === "disabled"));
      assert.ok(!hasFlag(disp.attrs, "required") && (getAttr(disp.attrs, "maxlength") ?? getAttr(disp.attrs, "maxLength")) === "120" && disp.attrs.includes(ESCAPED_NAME) && hasFlag(disp.attrs, "disabled") === (st === "disabled"));
    }
    assert.ok(cloneSnap[1] === cloneSnap[0] && cloneSnap[2] === cloneSnap[0]);
    const cloneUnchecked = renderRoute(locale, "/voice/clone", "enabled");
    assert.ok(!hasFlag(findNamed(cloneUnchecked.html, "consent")[0].attrs, "checked") && hasFlag(findNamed(cloneUnchecked.html, "consent")[0].attrs, "required"));
    const sttOn = renderRoute(locale, "/voice/stt", "enabled");
    assert.ok(getAttr(findNamed(sttOn.html, "source")[0].attrs, "accept") === ACCEPT.source && !hasFlag(findNamed(sttOn.html, "source")[0].attrs, "disabled"));
    const [langSel] = findSelectBy(sttOn.html, "name", "source_language");
    assert.ok(langSel.options.some((o) => o.value === "auto") && sttOn.rt.LANGUAGE_OPTIONS.every((o) => langSel.options.some((opt) => opt.value === String(Array.isArray(o) ? o[0] : (o && typeof o === "object" ? o.value : o)))));
    assert.deepStrictEqual(findSelectBy(sttOn.html, "name", "output_format")[0].options.map((o) => o.value), ["txt", "srt", "vtt"]);
    const sttNoExec = renderRoute(locale, "/voice/stt", "enabled", { extra: { executionFeatures: ["voice_tts"] } });
    const sttDraft = renderRoute(locale, "/voice/stt", "draft");
    for (const sttRes of [sttNoExec, sttDraft]) {
      const sf = parseFormHtml(sttRes.html);
      assert.equal(hasFlag(findNamed(sttRes.html, "source")[0].attrs, "disabled"), true);
      assert.equal(getAttr(sf.formAttrs, "data-portal-action"), "workspace-draft-save");
      assert.equal(sf.submitDisabled, false);
      assertLocaleValue(sf.submitLabel, STATIC, locale, "draftSave");
      assert.doesNotMatch(sttRes.html, /data-portal-action="feature-confirm"|data-feature-bot-handoff|<audio\b|<(?:a|button)[^>]*\bdownload\b/i);
    }
    const ttsWs = renderRoute(locale, "/voice/tts", "disabled", { workspace: true });
    assert.doesNotMatch(ttsWs.html, /data-feature-bot-handoff|<audio\b|<(?:a|button)[^>]*\bdownload\b/i);
    assert.doesNotMatch(ttsWs.html, RAW_KEY_RE);
  });
}
