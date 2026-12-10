import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PORTAL_JS = fs.readFileSync(path.join(ROOT, "static/portal/portal.js"), "utf8");
const I18N_JS = fs.readFileSync(path.join(ROOT, "static/portal/portal-i18n.js"), "utf8");
const INTEGRATION_JS = fs.readFileSync(path.join(ROOT, "static/portal/integration.js"), "utf8");

function extractPortalContext(locale = "vi") {
  const noop = () => {};
  const createEl = () => ({
    id: "",
    value: "",
    style: {},
    classList: { add: noop, remove: noop, toggle: noop },
    setAttribute: noop,
    getAttribute: () => null,
    contains: () => false,
    querySelector: () => null,
    querySelectorAll: () => [],
    focus: noop,
    select: noop,
    remove: noop,
    appendChild: noop,
  });
  const doc = {
    readyState: "loading",
    title: "",
    documentElement: { lang: locale, setAttribute: noop, getAttribute: () => null, classList: { add: noop, remove: noop } },
    body: { classList: { add: noop, remove: noop, toggle: noop }, setAttribute: noop, appendChild: noop },
    activeElement: null,
    querySelector: () => null,
    querySelectorAll: () => [],
    getElementById: () => null,
    addEventListener: noop,
    removeEventListener: noop,
    createElement: createEl,
    execCommand: () => true,
  };
  const sandbox = {
    URL,
    URLSearchParams,
    Intl,
    Math,
    Date,
    RegExp,
    JSON,
    Map,
    Set,
    Array,
    Object,
    String,
    Number,
    Boolean,
    Error,
    console,
    navigator: { language: locale, userAgent: "QA", clipboard: { writeText: async () => {} } },
    location: { pathname: "/dashboard", search: "", hash: "", origin: "https://app.toanaas.vn", href: "https://app.toanaas.vn/dashboard", assign: noop },
    history: { replaceState: noop, pushState: noop },
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    CustomEvent: function CustomEvent(name, init) { this.type = name; this.detail = init?.detail; },
    setTimeout: (fn) => {
      if (typeof fn === "function") fn();
      return 1;
    },
    clearTimeout: noop,
    addEventListener: noop,
    removeEventListener: noop,
    dispatchEvent: noop,
    document: doc,
    isSecureContext: true,
    matchMedia: () => ({ matches: false, addEventListener: noop }),
    requestAnimationFrame: noop,
    TOANAASPortalTheme: { toggle: noop },
    __TOAN_AAS_PORTAL__: { interfaceLocale: locale, profile: { locale }, session: { authenticated: true } },
  };
  sandbox.window = sandbox;
  sandbox.globalThis = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(I18N_JS, sandbox);
  sandbox.TOANAASI18n.setLocale(locale, { emit: false });

  const exportPatch = [
    "  window.__Qa3ABC = {",
    "    uiText, safeText, stateLabel, badge, RESULT_LABELS, ALLOWED_STATES, manifest,",
    "    statusMessage, renderStatusCard, renderSummary, renderFormCard, renderWorkspace,",
    "    resultLabel, renderCanonicalValue, renderCanonicalSuggestions, renderCanonicalFlow,",
    "    canonicalDraftActions, safeFeatureTracking, renderFeatureTracking, renderFeatureBotHandoff,",
    "    copyCanonicalDraftText, applyCanonicalDraftToForm,",
    "    transientFormDrafts, toasts: []",
    "  };",
    "  const __origShowToast = showToast;",
    "  showToast = function(msg, type) { window.__Qa3ABC.toasts.push({ msg, type: type || 'info' }); return __origShowToast(msg, type); };",
  ].join("\n");

  const marker = "  window.TOANAASPortal = Object.freeze({";
  assert.ok(PORTAL_JS.includes(marker), "Missing TOANAASPortal export block");
  const patchedPortal = PORTAL_JS.replace(marker, `${exportPatch}\n${marker}`);
  vm.runInContext(patchedPortal, sandbox);
  const exports = sandbox.__Qa3ABC;
  exports.toastsRef = exports.toasts;
  exports.sandbox = sandbox;
  return exports;
}

const JARGON_RE = /\b(canonical|core\s*bridge|adapter|payload|staging|capability|bot\s*companion|backend|mux)\b/i;
const VI_CHAR_RE = /[À-ỹĐđ]/;

test("3a/3b/3c: genericUi catalogue exists across vi/en/zh with balanced keys and natural copy", () => {
  const qa = extractPortalContext("vi");
  const msgs = qa.sandbox.TOANAASI18n.messages;
  const genericKeys = Object.keys(msgs.vi).filter((k) => k.startsWith("genericUi."));
  assert.ok(genericKeys.length >= 90, `Expected >= 90 genericUi.* keys, got ${genericKeys.length}`);
  for (const locale of ["vi", "en", "zh"]) {
    const localeKeys = Object.keys(msgs[locale]).filter((k) => k.startsWith("genericUi."));
    assert.deepEqual(localeKeys.sort(), [...genericKeys].sort(), `Key mismatch for ${locale}`);
    for (const key of genericKeys) {
      const val = msgs[locale][key];
      assert.equal(typeof val, "string");
      assert.ok(val.trim().length > 0, `Empty value for ${locale}:${key}`);
      assert.ok(!JARGON_RE.test(val), `Technical jargon leaked in ${locale}:${key} -> ${val}`);
      if (locale === "en" || locale === "zh") {
        assert.ok(!VI_CHAR_RE.test(val), `Vietnamese diacritic leaked in ${locale}:${key} -> ${val}`);
      }
      if (locale === "zh") {
        assert.match(val, /\p{Script=Han}/u, `Expected Han script in zh:${key} -> ${val}`);
      }
    }
  }
});

for (const locale of ["vi", "en", "zh"]) {
  test(`3a (${locale}): generic flow/payload/RESULT_LABELS localize fixed UI and preserve custom message/reason/source + escaping`, () => {
    const qa = extractPortalContext(locale);
    assert.equal(VI_CHAR_RE.test(qa.resultLabel("prompt")), locale === "vi");
    const boolYes = qa.renderCanonicalValue(true, 0);
    const emptyArr = qa.renderCanonicalValue([], 0);
    assert.ok(!VI_CHAR_RE.test(boolYes) || locale === "vi");
    assert.ok(!VI_CHAR_RE.test(emptyArr) || locale === "vi");

    const draftFlow = {
      feature: "video_product",
      phase: "draft",
      status: "draft",
      message: "CUSTOM_SERVER_FLOW_MSG",
      data: {
        draft: {
          available: true,
          source: "CustomServer & <source>",
          content: { prompt: "CUSTOM_PROMPT & <script>", recommended_first: "CUSTOM_REC" },
        },
      },
    };
    const html = qa.renderWorkspace(
      { path: "/video/product", type: "feature", title: "Video", description: "Workflow", notes: [], fields: [{ name: "brief", type: "text" }] },
      { path: "/video/product", pageStates: {}, summary: [], capabilities: {}, workspaceDraftFeatures: [], session: { authenticated: true }, bridge: {}, featureFlows: { "/video/product": draftFlow } }
    );
    assert.ok(html.includes("CUSTOM_SERVER_FLOW_MSG"), "Must preserve flow.message verbatim");
    assert.ok(html.includes("CustomServer &amp; &lt;source&gt;"), "Must preserve and escape custom payload.source");
    assert.ok(html.includes("CUSTOM_PROMPT &amp; &lt;script&gt;"), "Must preserve and escape custom payload content");
    assert.ok(!JARGON_RE.test(html.replace(/<[^>]*>/g, " ")), `Jargon in rendered ${locale} 3a flow`);
    if (locale !== "vi") {
      const visible = html.replace(/<[^>]*>/g, " ").replace(/CUSTOM_\w+/g, "");
      assert.ok(!VI_CHAR_RE.test(visible), `VI leaked in ${locale} 3a flow: ${visible.slice(0, 300)}`);
    }

    const unavailableHtml = qa.renderCanonicalFlow(
      { feature: "video_product", phase: "draft", status: "guarded", data: { draft: { available: false, reason: "KEEP_EXACT_REASON" } } },
      "/video/product"
    );
    assert.ok(unavailableHtml.includes("KEEP_EXACT_REASON"));
    assert.ok(!JARGON_RE.test(unavailableHtml.replace(/<[^>]*>/g, " ")));
    if (locale !== "vi") assert.ok(!VI_CHAR_RE.test(unavailableHtml.replace(/<[^>]*>/g, " ")));
  });

  test(`3b (${locale}): generic suggestions localize wrapper/labels/actions and preserve item data without auto-select`, async () => {
    const qa = extractPortalContext(locale);
    const items = [
      { name: "DATA_NAME_1", prompt: "DATA_PROMPT_1", mood: "Warm", tempo: "120 BPM", instrument: "Piano", duration: "15s", vocal: "None", use_case: "Ad" },
      { name: "DATA_NAME_2", prompt: "DATA_PROMPT_2" },
    ];
    const html = qa.renderCanonicalSuggestions(items, "/video/product", "brief");
    assert.ok(html.includes("DATA_NAME_1") && html.includes("DATA_PROMPT_1") && html.includes("DATA_PROMPT_2"));
    assert.ok(!JARGON_RE.test(html.replace(/<[^>]*>/g, " ")), `Jargon in ${locale} 3b suggestions`);
    if (locale !== "vi") {
      const stripped = html.replace(/<[^>]*>/g, " ").replace(/DATA_\w+/g, "").replace(/\b(Warm|120 BPM|Piano|15s|None|Ad)\b/g, "");
      assert.ok(!VI_CHAR_RE.test(stripped), `VI leaked in ${locale} 3b suggestions`);
    }

    // Apply & copy feedback should be natural and localized, and not fail on valid field
    qa.applyCanonicalDraftToForm("/video/product", "brief", "DATA_PROMPT_1");
    assert.equal(qa.transientFormDrafts.get("/video/product")?.brief, "DATA_PROMPT_1");
    const applyToast = qa.toasts[qa.toasts.length - 1]?.msg || "";
    assert.ok(!/\b(planning|canonical|form)\b/i.test(applyToast), `Jargon in ${locale} apply toast: ${applyToast}`);
    if (locale !== "vi") assert.ok(!VI_CHAR_RE.test(applyToast));

    qa.applyCanonicalDraftToForm("/video/product", "missing_field", "DATA_PROMPT_1");
    const invalidToast = qa.toasts[qa.toasts.length - 1]?.msg || "";
    assert.ok(!JARGON_RE.test(invalidToast));
    if (locale !== "vi") assert.ok(!VI_CHAR_RE.test(invalidToast));
  });

  test(`3c (${locale}): generic confirm, tracking, handoff, form, and status preserve gates and localize copy`, () => {
    const qa = extractPortalContext(locale);
    for (const status of ["ready", "empty", "error", "failed", "queued", "processing", "draft", "awaiting_confirm", "completed", "failed_no_charge", "cancelled", "refunded", "read_only", "disabled"]) {
      const msg = qa.statusMessage({ routePath: "/video/product", type: "feature", access: "member", fields: [{ name: "brief", type: "text" }] }, status, { session: { authenticated: true }, bridge: {} });
      assert.ok(!JARGON_RE.test(`${msg.title} ${msg.text}`), `Jargon in status ${status} (${locale})`);
      if (locale !== "vi") assert.ok(!VI_CHAR_RE.test(`${msg.title} ${msg.text}`), `VI leaked in status ${status} (${locale}): ${msg.title}`);
    }

    // Tracking strict identity invariant + localization
    const mismatchHtml = qa.renderFeatureTracking({ feature: "video_product", phase: "confirm", status: "queued", data: { tracking: { id: "job-1", feature: "other_feature", status: "queued" } } });
    assert.ok(!mismatchHtml.includes("/jobs/job-1") && mismatchHtml.includes('href="/jobs"'));
    assert.ok(!JARGON_RE.test(mismatchHtml));
    if (locale !== "vi") assert.ok(!VI_CHAR_RE.test(mismatchHtml));

    const matchedHtml = qa.renderFeatureTracking({ feature: "video_product", phase: "confirm", status: "processing", data: { tracking: { id: "job-77", feature: "video_product", status: "processing" } } });
    assert.ok(matchedHtml.includes('href="/jobs/job-77"'));
    assert.ok(!JARGON_RE.test(matchedHtml));
    if (locale !== "vi") assert.ok(!VI_CHAR_RE.test(matchedHtml));

    // Form card confirm prompt & estimate gate
    const formHtml = qa.renderFormCard(
      { path: "/video/product", type: "feature", action: "feature-estimate", fields: [{ name: "brief", type: "text" }] },
      {
        path: "/video/product",
        pageStates: {},
        catalog: [{ key: "video_product", route: "/video/product" }],
        session: { authenticated: true, csrfReady: true },
        bridge: { available: true, publicReady: true, featureExecutionAvailable: true, featureExecutionFeatures: ["video_product"] },
        capabilities: { "feature-estimate": true, "feature-confirm": true, "workspace-draft-save": true },
        workspaceDraftFeatures: ["video_product"],
        featureFlows: {
          "/video/product": {
            feature: "video_product",
            phase: "estimate",
            status: "awaiting_confirm",
            estimateFingerprint: "fp-ok",
            webQuoteReceipt: "R".repeat(36),
            data: { estimate: { available: true, content: { estimated_xu: 5 } } },
          },
        },
      }
    );
    assert.ok(formHtml.includes('data-portal-action="feature-confirm"'));
    const confirmAttr = formHtml.match(/data-portal-confirm="([^"]*)"/)?.[1] || "";
    assert.ok(confirmAttr.length > 0 && !JARGON_RE.test(confirmAttr), `Jargon in ${locale} confirm prompt: ${confirmAttr}`);
    assert.ok(!JARGON_RE.test(formHtml.replace(/<[^>]*>/g, " ")), `Jargon in ${locale} form card`);
    if (locale !== "vi") {
      assert.ok(!VI_CHAR_RE.test(confirmAttr), `VI leaked in ${locale} confirm prompt: ${confirmAttr}`);
      assert.ok(!VI_CHAR_RE.test(formHtml.replace(/<[^>]*>/g, " ")), `VI leaked in ${locale} form card`);
    }

    // Bot handoff keeps zero sensitive data & natural copy
    const handoffHtml = qa.renderFeatureBotHandoff(
      { path: "/video/product", type: "feature" },
      { telegramConnection: { bot_chat_url: "https://t.me/toanaasbot" }, capabilities: {} },
      null
    );
    assert.ok(handoffHtml.includes('href="/projects"'));
    assert.ok(handoffHtml.includes("https://t.me/toanaasbot"));
    assert.ok(!JARGON_RE.test(handoffHtml.replace(/<[^>]*>/g, " ").replace(/video_product/g, "")));
    if (locale !== "vi") {
      const clean = handoffHtml.replace(/<[^>]*>/g, " ").replace(/video_product|Telegram|Web/g, "");
      assert.ok(!VI_CHAR_RE.test(clean), `VI leaked in ${locale} handoff: ${clean}`);
    }
  });
}

test("3c: integration.js feature-confirm treats non-success statuses as errors and localizes client feedback", () => {
  assert.match(INTEGRATION_JS, /function genericFeatureFeedbackText\(/, "Expected genericFeatureFeedbackText helper in integration.js");
  const idx = INTEGRATION_JS.indexOf('if (action === "feature-draft" || action === "feature-estimate" || action === "feature-confirm")');
  assert.ok(idx > 0);
  const block = INTEGRATION_JS.slice(idx, idx + 3200);
  assert.match(block, /failed_no_charge/, "Confirm handler must inspect failed_no_charge/failed/error status");
  assert.match(block, /"error"/, "Non-success confirm status must toast with error severity");

  const start = INTEGRATION_JS.indexOf("  const GENERIC_FEATURE_FEEDBACK_KEYS = Object.freeze({");
  const end = INTEGRATION_JS.indexOf("  function synchronizeScriptToScreenEpisodeFields(", start);
  assert.ok(start > 0 && end > start, "Expected GENERIC_FEATURE_FEEDBACK_KEYS block in integration.js");
  const helperCode = INTEGRATION_JS.slice(start, end);
  for (const locale of ["vi", "en", "zh"]) {
    const qa = extractPortalContext(locale);
    vm.runInContext(`${helperCode}\nwindow.__genericFeatureFeedbackText = genericFeatureFeedbackText;`, qa.sandbox);
    const fn = qa.sandbox.__genericFeatureFeedbackText;
    const translated = fn("Thông tin đã thay đổi hoặc chưa có estimate canonical hợp lệ. Hãy ước tính lại trước khi xác nhận.");
    assert.ok(translated && !JARGON_RE.test(translated), `Expected clean localized message in ${locale}: ${translated}`);
    if (locale !== "vi") assert.ok(!VI_CHAR_RE.test(translated), `VI leaked in ${locale}: ${translated}`);
    assert.equal(fn("CUSTOM_SERVER_ERROR & keep"), "CUSTOM_SERVER_ERROR & keep");
  }
});
