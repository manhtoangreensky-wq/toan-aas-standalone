import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { createVoiceFlowGuidanceRuntime } from "./helpers/voice-flow-natural-guidance-runtime.mjs";

const LOCALES = ["vi", "en", "zh"];
const FUTURE_ISO = "2099-01-01T00:00:00.000Z";
const PAST_ISO = "2020-01-01T00:00:00.000Z";
const FINGERPRINT = "0123456789abcdef0123456789abcdef";
const RECEIPT_48 = "a".repeat(48);
const RAW_CUSTOMER_TEXT = "Facebook TikTok <script>&中文";
const RAW_CUSTOMER_ESCAPED = "Facebook TikTok &lt;script&gt;&amp;中文";
const RAW_REASON_TEXT = "CUSTOMER_REASON <script>&中文";
const RAW_REASON_ESCAPED = "CUSTOMER_REASON &lt;script&gt;&amp;中文";

const COPY_ROWS = [
  ["tool.clone.description", "Xác nhận quyền sử dụng mẫu giọng, chọn tệp và đặt tên giọng; chỉ tiếp tục khi được phép và tính năng sẵn sàng.", "Confirm rights to the sample, choose a file, and name the voice; you can continue only when permitted and the feature is available.", "确认样本使用权，选择文件并为声音命名；仅在有权限且功能可用时才能继续。"],
  ["tool.preview.description", "Xem các giọng đã lưu và thông tin nghe thử.", "View saved voices and preview information.", "查看已保存的声音和试听信息。"],
  ["stt.form.guarded", "Hiện chưa thể gửi tệp để chép lời. Hãy kiểm tra đăng nhập và quyền sử dụng.", "Files cannot be submitted for transcription right now. Check your sign-in and access.", "暂时无法提交文件进行转写，请检查登录状态和使用权限。"],
  ["stt.form.processingNote", "Chỉ tạo bản chép lời sau khi tệp được kiểm tra và bạn xác nhận báo giá.", "A transcript is created only after the file is checked and you accept the quote.", "只有在文件经过检查且你确认报价后，才会生成转写。"],
  ["clone.form.guarded", "Hiện chưa thể gửi mẫu giọng. Hãy kiểm tra đăng nhập và quyền sử dụng.", "Voice samples cannot be submitted right now. Check your sign-in and access.", "暂时无法提交声音样本，请检查登录状态和使用权限。"],
  ["flow.state.guarded", "Hiện chưa thể tiếp tục", "Cannot continue right now", "暂时无法继续"],
  ["flow.note.awaiting_confirm", "Kiểm tra giá và cài đặt trước khi gửi. Chỉ xác nhận được khi tài khoản được phép.", "Check the price and settings before submitting. You can confirm only if your account has permission.", "提交前请检查价格与设置。仅在账户有权限时才能确认。"],
  ["flow.note.processing", "Yêu cầu đang được xử lý. Vui lòng kiểm tra lại trạng thái sau.", "Your request is being processed. Please check the status again later.", "请求正在处理中，请稍后查看状态。"],
  ["flow.note.completed", "Quá trình xử lý đã xong. Mở công việc để xem trạng thái hiện tại.", "Processing is complete. Open the task to view its current status.", "处理已完成，请打开任务查看当前状态。"],
  ["flow.note.failed_no_charge", "Bạn không bị trừ Xu cho lần thử này.", "No Xu was charged for this attempt.", "本次尝试未扣除 Xu。"],
  ["flow.note.guarded", "Hiện chưa thể gửi yêu cầu xử lý. Bạn vẫn có thể lưu bản nháp nếu tài khoản được phép.", "Requests cannot be submitted right now. You can still save a draft if your account has permission.", "当前无法提交处理请求。账户有权限时仍可保存草稿。"],
  ["flow.note.ready", "Xem lại hoặc chỉnh sửa yêu cầu hiện tại khi cần.", "Review or edit your current request as needed.", "请根据需要查看或修改当前请求。"],
  ["flow.quoteNote", "Đây là báo giá, chưa phải xác nhận đã trừ Xu.", "This is a price quote, not confirmation that Xu has been charged.", "这是报价，并不代表已扣除 Xu。"],
  ["flow.trackingPending", "Yêu cầu này hiện chưa hiển thị mã công việc. Bạn có thể kiểm tra thêm ở trang công việc.", "No task reference is shown for this request yet. You can also check the jobs page.", "此请求暂未显示任务编号，您也可以前往任务页面查看。"],
  ["flow.report.note", "Trạng thái hiện tại của yêu cầu này, kèm các chi tiết khác nếu đã có.", "Current status for this request, along with any other details recorded so far.", "此请求的当前状态；如有其他信息也会一并显示。"],
  ["flow.report.outputReady", "Đã có tệp kết quả", "A result file exists", "已有结果文件"],
  ["flow.report.outputPending", "Chưa có tệp kết quả", "No result file so far", "暂无结果文件"],
  ["flow.report.reason", "Lý do", "Reason", "原因"],
  ["flow.note.error", "Không thể kiểm tra lúc này. Hãy xem thông báo hoặc kiểm tra lại công việc.", "Unable to check right now. See the notice or check the task again.", "当前无法检查。请查看提示或重新检查任务。"],
  ["flow.quoteNeedsRefreshNote", "Báo giá cần được cập nhật. Hãy lấy báo giá mới trước khi gửi.", "Your quote needs to be refreshed. Get a new quote before submitting.", "报价需要更新，提交前请重新获取。"],
  ["flow.priceUnknown", "Hiện chưa có mức giá cụ thể.", "No confirmed price yet.", "暂无已确认价格。"],
  ["flow.trackingReady", "Đã có mã công việc cho yêu cầu này.", "This request has a task reference.", "此请求已有任务编号。"],
  ["flow.note.empty", "Hiện chưa có kết quả cho yêu cầu này.", "There is no result for this request right now.", "此请求目前暂无结果。"],
  ["library.state.guarded", "Tạm chưa dùng được", "Temporarily unavailable", "暂不可用"],
];

const NEIGHBOR = {
  output: ["Tệp kết quả", "Result file", "结果文件"],
  download: ["Tải xuống", "Download", "下载"],
  downloadReady: ["Đã đủ điều kiện tải", "Download is ready", "已满足下载条件"],
  downloadPending: ["Chưa đủ điều kiện tải", "Download is not ready", "尚未满足下载条件"],
  delivery: ["Bàn giao", "Delivery", "交付"],
  deliveryReady: ["Đã sẵn sàng bàn giao", "Ready for delivery", "已准备交付"],
  deliveryPending: ["Chưa sẵn sàng bàn giao", "Not ready for delivery", "尚未准备交付"],
  quoteNeedsRefresh: ["Báo giá cần làm mới", "Quote needs a refresh", "需要重新获取报价"],
};

const ENTITY_MAP = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&nbsp;": " ", "&#39;": "'", "&#x27;": "'" };
const decodeEntities = (s) => String(s || "").replace(/&(amp|lt|gt|quot|nbsp|#39|#x27);/g, (m) => ENTITY_MAP[m] || m);
const extractText = (html) => decodeEntities(String(html || "").replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim();

function extractFormControls(html) {
  const formMatch = String(html || "").match(/<form\b[\s\S]*?<\/form>/i);
  assert.ok(formMatch, "Expected rendered form element");
  return formMatch[0].match(/<(?:input|select|textarea|button)\b[^>]*>/gi) || [];
}

function assertAllControlsDisabled(html) {
  const controls = extractFormControls(html);
  assert.ok(controls.length > 0, "Expected at least one form control");
  for (const tag of controls) assert.match(tag, /\bdisabled\b/i);
}

function pickPage(rt, ctx, routePath) {
  let page = rt.resolvePage(routePath, ctx);
  if (!page || page.path !== routePath) {
    const alt = rt.resolvePage(ctx, routePath);
    if (alt && alt.path === routePath) page = alt;
  }
  assert.equal(page?.path, routePath, `Failed to resolve page for ${routePath}`);
  return page;
}

function makeCtx(rt, opts = {}) {
  return rt.normalizeBootstrap({
    session: { authenticated: Boolean(opts.auth), csrfReady: Boolean(opts.csrf) },
    bridge: {
      available: Boolean(opts.bridge),
      csrfReady: Boolean(opts.csrf),
      featureExecutionFeatures: Array.isArray(opts.execFeatures) ? opts.execFeatures : [],
    },
    capabilities: opts.capabilities || {},
  });
}

function makeVaultCtx(rt, profiles, readState = "ready") {
  const probe = rt.normalizeBootstrap({});
  const patch = { voiceInventoryReadState: readState };
  if (Array.isArray(probe.voiceInventory)) patch.voiceInventory = profiles;
  else if (probe.voiceInventory && Array.isArray(probe.voiceInventory.profiles)) patch.voiceInventory = { ...probe.voiceInventory, profiles };
  else if (probe.voiceInventory && Array.isArray(probe.voiceInventory.items)) patch.voiceInventory = { ...probe.voiceInventory, items: profiles };
  else patch.voiceInventory = profiles;
  if (Array.isArray(probe.voiceProfiles)) patch.voiceProfiles = profiles;
  return rt.normalizeBootstrap(patch);
}

function makeFreshFlow(xu = 3) {
  const estimate = { available: true, estimated_xu: xu, quote_xu: xu, content: { estimated_xu: xu, quote_xu: xu }, expires_at: FUTURE_ISO };
  return {
    status: "awaiting_confirm",
    phase: "estimate",
    estimateFingerprint: FINGERPRINT,
    webQuoteReceipt: RECEIPT_48,
    data: { estimate, quote_expires_at: FUTURE_ISO },
  };
}

function makeReportFlow(outputAvailable) {
  return {
    status: "processing",
    phase: "confirm",
    data: {
      report: { status: "processing", output_available: outputAvailable, download_ready: false, delivery_ready: false, status_reason: RAW_REASON_TEXT },
    },
  };
}

function renderKeyCase(locale, key, expected) {
  const route =
    key.startsWith("tool.") ? "/voice"
    : key.startsWith("stt.") ? "/voice/stt"
    : key.startsWith("clone.") ? "/voice/clone"
    : key.startsWith("library.") ? "/voice/preview"
    : "/voice/tts";
  const rt = createVoiceFlowGuidanceRuntime(locale, route);
  let html = "";
  if (key === "tool.clone.description" || key === "tool.preview.description") {
    const ctx = makeCtx(rt);
    html = rt.renderVoiceHub(pickPage(rt, ctx, "/voice"), ctx);
    assert.ok(html.includes(key === "tool.clone.description" ? "/voice/clone" : "/voice/preview"));
  } else if (key === "stt.form.guarded" || key === "clone.form.guarded") {
    const ctx = makeCtx(rt);
    html = rt.renderFormCard(pickPage(rt, ctx, route), ctx);
    assertAllControlsDisabled(html);
  } else if (key === "stt.form.processingNote") {
    const ctx = makeCtx(rt, { auth: true, csrf: true, bridge: true, execFeatures: ["voice_stt"], capabilities: { "feature-estimate": true, "/voice/stt": true } });
    html = rt.renderFormCard(pickPage(rt, ctx, "/voice/stt"), ctx);
    assert.ok(extractFormControls(html).some((c) => !/\bdisabled\b/i.test(c)), "Expected enabled control on authorized STT form");
  } else if (key === "flow.state.guarded" || key === "flow.note.guarded") {
    html = rt.renderVoiceFlowState({ status: "guarded" }, "/voice/tts");
  } else if (key === "flow.note.awaiting_confirm" || key === "flow.quoteNote") {
    html = rt.renderVoiceFlowState(makeFreshFlow(3), "/voice/tts");
    assert.ok(extractText(html).includes("3 Xu"));
  } else if (key === "flow.note.processing" || key === "flow.note.completed" || key === "flow.note.failed_no_charge" || key === "flow.note.error" || key === "flow.note.empty") {
    html = rt.renderVoiceFlowState({ status: key.replace("flow.note.", "") }, "/voice/tts");
  } else if (key === "flow.note.ready") {
    html = rt.renderVoiceFlowState({ status: "ready", data: { draft: { content: { script: "Customer draft script" }, script: "Customer draft script" } } }, "/voice/tts");
  } else if (key === "flow.trackingPending") {
    html = rt.renderVoiceFlowState({ status: "processing", phase: "confirm" }, "/voice/tts");
    assert.ok(html.includes('href="/jobs"'));
  } else if (key === "flow.trackingReady") {
    html = rt.renderVoiceFlowState({ status: "processing", phase: "confirm", feature: "voice_tts", data: { tracking: { id: "unit-job-01", feature: "voice_tts", status: "processing" } } }, "/voice/tts");
    assert.ok(html.includes('href="/jobs/unit-job-01"'));
  } else if (key === "flow.report.note" || key === "flow.report.outputReady" || key === "flow.report.reason") {
    html = rt.renderVoiceFlowState(makeReportFlow(true), "/voice/tts");
    assert.doesNotMatch(html, /<script\b/i);
    assert.ok(html.includes(RAW_REASON_ESCAPED));
  } else if (key === "flow.report.outputPending") {
    html = rt.renderVoiceFlowState(makeReportFlow(false), "/voice/tts");
    assert.doesNotMatch(html, /<script\b/i);
    assert.ok(html.includes(RAW_REASON_ESCAPED));
  } else if (key === "flow.quoteNeedsRefreshNote") {
    html = rt.renderVoiceFlowState({ status: "awaiting_confirm", phase: "estimate", estimateFingerprint: FINGERPRINT, data: { quote_expires_at: FUTURE_ISO, estimate: { available: true, estimated_xu: 3, quote_xu: 3, content: { estimated_xu: 3, quote_xu: 3 }, expires_at: FUTURE_ISO } } }, "/voice/tts");
  } else if (key === "flow.priceUnknown") {
    html = rt.renderVoiceFlowState({ status: "awaiting_confirm", phase: "estimate", estimateFingerprint: FINGERPRINT, webQuoteReceipt: RECEIPT_48, data: { quote_expires_at: FUTURE_ISO, estimate: { available: true, provider_cost_xu: 77, internal_cost_xu: 88, expires_at: FUTURE_ISO } } }, "/voice/tts");
    const text = extractText(html);
    assert.ok(text.includes("—") && !text.includes("0 Xu") && !text.includes("77") && !text.includes("88"));
  } else if (key === "library.state.guarded") {
    const profile = { id: "voice-unit", display_name: RAW_CUSTOMER_TEXT, status: "guarded", tts_ready: false, consent_status: "required", preview_ready: false };
    html = rt.renderVoiceVault(makeVaultCtx(rt, [profile], "ready"));
    assert.doesNotMatch(html, /<script\b/i);
    assert.ok(html.includes(RAW_CUSTOMER_ESCAPED));
    const badge = html.match(/<span[^>]*data-status="guarded"[^>]*>([\s\S]*?)<\/span>/i);
    assert.ok(badge, "Expected guarded voice badge in rendered vault");
    const badgeText = extractText(badge[1]);
    assert.equal(badgeText, expected);
    if (locale !== "zh") assert.doesNotMatch(badgeText, /[\u4e00-\u9fff]/);
  }
  assert.equal(rt.network.length, 0, "Expected zero network calls");
  assert.ok(extractText(html).includes(expected), `[${locale}] ${key}: expected "${expected}"`);
}

function runProtectionSuite(locale, idx) {
  const hubRt = createVoiceFlowGuidanceRuntime(locale, "/voice");
  const sttRt = createVoiceFlowGuidanceRuntime(locale, "/voice/stt");
  const cloneRt = createVoiceFlowGuidanceRuntime(locale, "/voice/clone");
  const ttsRt = createVoiceFlowGuidanceRuntime(locale, "/voice/tts");
  const vaultRt = createVoiceFlowGuidanceRuntime(locale, "/voice/preview");
  // 1. Immutability across renderers
  const hubCtx = makeCtx(hubRt);
  const hubPage = pickPage(hubRt, hubCtx, "/voice");
  const sttCtxDenied = makeCtx(sttRt);
  const sttPage = pickPage(sttRt, sttCtxDenied, "/voice/stt");
  const cloneCtxDenied = makeCtx(cloneRt);
  const clonePage = pickPage(cloneRt, cloneCtxDenied, "/voice/clone");
  const immFlow = makeReportFlow(true);
  const vaultProfile = { id: "voice-unit", display_name: RAW_CUSTOMER_TEXT, status: "guarded", tts_ready: false, consent_status: "required", preview_ready: false, private_audio_url: "https://private.internal/audio.wav" };
  const vaultCtx = makeVaultCtx(vaultRt, [vaultProfile], "ready");
  const snaps = [hubPage, hubCtx, sttPage, sttCtxDenied, clonePage, cloneCtxDenied, immFlow, vaultCtx].map((v) => JSON.stringify(v));
  const sttDeniedHtml = sttRt.renderFormCard(sttPage, sttCtxDenied);
  const cloneDeniedHtml = cloneRt.renderFormCard(clonePage, cloneCtxDenied);
  hubRt.renderVoiceHub(hubPage, hubCtx);
  const escapedFlowHtml = ttsRt.renderVoiceFlowState({
    ...immFlow,
    message: RAW_CUSTOMER_TEXT,
    data: {
      ...immFlow.data,
      draft: { content: { script: RAW_CUSTOMER_TEXT }, script: RAW_CUSTOMER_TEXT },
      report: { ...immFlow.data.report, status_reason: RAW_CUSTOMER_TEXT, audio_url: "https://private.internal/r.mp3" },
    },
  }, "/voice/tts");
  ttsRt.renderVoiceFlowState(immFlow, "/voice/tts");
  const vaultHtml = vaultRt.renderVoiceVault(vaultCtx);
  assert.deepEqual([hubPage, hubCtx, sttPage, sttCtxDenied, clonePage, cloneCtxDenied, immFlow, vaultCtx].map((v) => JSON.stringify(v)), snaps);
  // 2. Price 0 vs unknown/private cost, stale/missing quote & confirm suppressed
  const zeroText = extractText(ttsRt.renderVoiceFlowState(makeFreshFlow(0), "/voice/tts"));
  assert.ok(zeroText.includes("0 Xu") && !zeroText.includes(NEIGHBOR.quoteNeedsRefresh[idx]));
  const ttsPage = pickPage(ttsRt, ttsRt.normalizeBootstrap({}), "/voice/tts");
  const baseTts = { session: { authenticated: true, csrfReady: true }, bridge: { available: true, csrfReady: true, featureExecutionFeatures: ["voice_tts"], featureExecutionAvailable: true }, capabilities: { "feature-estimate": true, "feature-confirm": true, "/voice/tts": true } };
  const privOnlyFlow = { status: "awaiting_confirm", phase: "estimate", estimateFingerprint: FINGERPRINT, webQuoteReceipt: RECEIPT_48, data: { quote_expires_at: FUTURE_ISO, estimate: { available: true, provider_cost_xu: 77, internal_cost_xu: 88, cost_xu: 55, expires_at: FUTURE_ISO } } };
  const staleFlow = { status: "awaiting_confirm", phase: "estimate", estimateFingerprint: FINGERPRINT, webQuoteReceipt: RECEIPT_48, data: { quote_expires_at: PAST_ISO, estimate: { available: true, estimated_xu: 3, quote_xu: 3, content: { estimated_xu: 3, quote_xu: 3 }, expires_at: PAST_ISO } } };
  const noRecFlow = { status: "awaiting_confirm", phase: "estimate", estimateFingerprint: FINGERPRINT, data: { quote_expires_at: FUTURE_ISO, estimate: { available: true, estimated_xu: 3, quote_xu: 3, content: { estimated_xu: 3, quote_xu: 3 }, expires_at: FUTURE_ISO } } };
  for (const f of [privOnlyFlow, staleFlow, noRecFlow]) {
    const fh = ttsRt.renderVoiceFlowState(f, "/voice/tts");
    assert.ok(extractText(fh).includes(NEIGHBOR.quoteNeedsRefresh[idx]));
    assert.equal((fh.match(/<button\b(?![^>]*\bdisabled\b)[^>]*>/gi) || []).length, 0);
    assert.ok(!ttsRt.renderFormCard(ttsPage, ttsRt.normalizeBootstrap({ ...baseTts, featureFlows: { "/voice/tts": f } })).includes('data-portal-action="feature-confirm"'));
  }
  const deniedConfirmForm = ttsRt.renderFormCard(ttsPage, ttsRt.normalizeBootstrap({ ...baseTts, capabilities: { "feature-estimate": true, "/voice/tts": true }, featureFlows: { "/voice/tts": makeFreshFlow(3) } }));
  assert.ok(!deniedConfirmForm.includes('data-portal-action="feature-confirm"'));
  const privOnlyText = extractText(ttsRt.renderVoiceFlowState(privOnlyFlow, "/voice/tts"));
  assert.ok(privOnlyText.includes("—") && !privOnlyText.includes("0 Xu") && !privOnlyText.includes("55") && !privOnlyText.includes("77") && !privOnlyText.includes("88"));
  // 3. Unknown status -> guarded parity + zero media/URL/job leaks
  const unknownData = { result: { audio_url: "https://private.internal/x.mp3", download_url: "https://private.internal/x.wav" } };
  const unknownHtml = ttsRt.renderVoiceFlowState({ status: "untrusted_status_xyz", data: unknownData }, "/voice/tts");
  assert.equal(unknownHtml, ttsRt.renderVoiceFlowState({ status: "guarded" }, "/voice/tts"));
  const unknownPhaseData = { result: { status: "processing", output_available: false, audio_url: "https://private.internal/x.mp3" } };
  const unknownPhaseHtml = ttsRt.renderVoiceFlowState({ status: "untrusted_status_xyz", phase: "confirm", message: RAW_CUSTOMER_TEXT, data: unknownPhaseData }, "/voice/tts");
  assert.equal(unknownPhaseHtml, ttsRt.renderVoiceFlowState({ status: "guarded", phase: "confirm", message: RAW_CUSTOMER_TEXT, data: unknownPhaseData }, "/voice/tts"));
  for (const h of [unknownHtml, unknownPhaseHtml, escapedFlowHtml, vaultHtml]) {
    assert.doesNotMatch(h, /<(?:audio|source|video|iframe|script)\b/i);
    assert.ok(!h.includes("private.internal") && !h.includes(".mp3") && !h.includes(".wav"));
    if (h !== unknownHtml) assert.ok(h.includes(RAW_CUSTOMER_ESCAPED));
  }
  assert.ok(!unknownHtml.includes("/jobs/") && !unknownPhaseHtml.includes("/jobs/"));
  // 4. Four independent report combos & invalid boolean / unknown field rejection
  const combos = [
    { output_available: false, download_ready: false, delivery_ready: false },
    { output_available: true, download_ready: false, delivery_ready: false },
    { output_available: false, download_ready: true, delivery_ready: false },
    { output_available: false, download_ready: false, delivery_ready: true },
  ];
  const comboHtmls = combos.map((r) => ttsRt.renderVoiceFlowState({ status: "processing", phase: "confirm", data: { report: { status: "processing", ...r } } }, "/voice/tts"));
  assert.equal(new Set(comboHtmls).size, 4, "Report flag combinations must not collapse");
  comboHtmls.forEach((h, i) => {
    const txt = extractText(h);
    assert.ok(txt.includes(NEIGHBOR.output[idx]) && txt.includes(NEIGHBOR.download[idx]) && txt.includes(NEIGHBOR.delivery[idx]));
    assert.ok(txt.includes(i === 2 ? NEIGHBOR.downloadReady[idx] : NEIGHBOR.downloadPending[idx]));
    assert.ok(!txt.includes(i === 2 ? NEIGHBOR.downloadPending[idx] : NEIGHBOR.downloadReady[idx]));
    assert.ok(txt.includes(i === 3 ? NEIGHBOR.deliveryReady[idx] : NEIGHBOR.deliveryPending[idx]));
    assert.ok(!txt.includes(i === 3 ? NEIGHBOR.deliveryPending[idx] : NEIGHBOR.deliveryReady[idx]));
  });
  const baseNoReportHtml = ttsRt.renderVoiceFlowState({ status: "processing", phase: "confirm", data: { report: { status: "processing" } } }, "/voice/tts");
  const badReportHtml = ttsRt.renderVoiceFlowState({ status: "processing", phase: "confirm", data: { report: { status: "processing", output_available: "true", download_ready: 1, delivery_ready: null, secret_flag: "LEAKED_VAL" } } }, "/voice/tts");
  assert.equal(badReportHtml, baseNoReportHtml);
  const badReportText = extractText(badReportHtml);
  for (const forbidden of [NEIGHBOR.downloadReady[idx], NEIGHBOR.downloadPending[idx], NEIGHBOR.deliveryReady[idx], NEIGHBOR.deliveryPending[idx], "LEAKED_VAL"]) {
    assert.ok(!badReportText.includes(forbidden), `Unexpected leaked/collapsed report token: ${forbidden}`);
  }
  assert.ok(!badReportHtml.includes(">false<") && !badReportHtml.includes(">0<"));
  // 5 & 6. Guarded forms, MIME accept, draft-only / STT execution feature gate, vault flags
  assertAllControlsDisabled(sttDeniedHtml);
  assertAllControlsDisabled(cloneDeniedHtml);
  const fileTags = [...(sttDeniedHtml.match(/<input\b[^>]*type=["']file["'][^>]*>/gi) || []), ...(cloneDeniedHtml.match(/<input\b[^>]*type=["']file["'][^>]*>/gi) || [])];
  assert.equal(fileTags.length, 2, "Expected audio file inputs on guarded STT and clone forms");
  for (const fileTag of fileTags) {
    assert.doesNotMatch(fileTag, /\baccept=["']\*\/\*["']/i);
    assert.match(fileTag, /\baccept=["'][^"']*audio/i);
  }
  assert.match(cloneDeniedHtml, /<input\b[^>]*name=["']consent["'][^>]*type=["']checkbox["'][^>]*\bdisabled\b/i);
  const sttNoExecCtx = makeCtx(sttRt, { auth: true, csrf: true, bridge: true, execFeatures: [], capabilities: { "feature-estimate": true, "/voice/stt": true } });
  const sttWithExecCtx = makeCtx(sttRt, { auth: true, csrf: true, bridge: true, execFeatures: ["voice_stt"], capabilities: { "feature-estimate": true, "/voice/stt": true } });
  const sttNoExecHtml = sttRt.renderFormCard(sttPage, sttNoExecCtx);
  assert.match(sttNoExecHtml, /<button\b[^>]*type=["']submit["'][^>]*\bdisabled\b/i);
  assert.notEqual(sttNoExecHtml, sttRt.renderFormCard(sttPage, sttWithExecCtx));
  const readyVaultHtml = vaultRt.renderVoiceVault(makeVaultCtx(vaultRt, [{ id: "voice-ready", display_name: "Ready Voice", status: "ready", tts_ready: true, consent_status: "verified", preview_ready: true }], "ready"));
  assert.ok(vaultHtml.includes('data-status="guarded"') && !vaultHtml.includes('data-status="ready"') && vaultHtml !== readyVaultHtml);
  for (const rt of [hubRt, sttRt, cloneRt, ttsRt, vaultRt]) assert.equal(rt.network.length, 0);
}

describe("voice-flow natural guidance contract", () => {
  LOCALES.forEach((locale, idx) => {
    for (const row of COPY_ROWS) {
      const key = row[0];
      const expected = row[idx + 1];
      test(`[${locale}] ${key}`, () => renderKeyCase(locale, key, expected));
    }
    test(`[${locale}] protection invariants`, () => runProtectionSuite(locale, idx));
  });
});
