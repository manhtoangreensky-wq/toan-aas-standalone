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
const portalWithExpose = portalSource.replace(
  PORTAL_ANCHOR,
  "  window.__voiceLibraryGuidance = { renderVoiceVault, renderWorkspace, normalizeBootstrap };\n" + PORTAL_ANCHOR
);
const i18nScript = new vm.Script(i18nSource);
const portalScript = new vm.Script(portalWithExpose);

const LOCALES = ["vi", "en", "zh"];
const AUTHORED_NAME = "Facebook TikTok <script> & Giọng Việt — 中文";
const ESCAPED_NAME = "Facebook TikTok &lt;script&gt; &amp; Giọng Việt — 中文";
const BAD_FLAGS = [false, null, undefined, 0, 1, "true", {}, []];
const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&#x27;": "'" };
const RAW_KEY_PATTERN = /voiceUi\.|library\.(?:description|empty|emptyHelp|read\.|previewMetadata|noPreview|actionsDescription)|output\.(?:waiting|help)/;

const EXPECTED = {
  vi: {
    outputWaiting: "Kết quả chỉ hiện khi có tệp âm thanh sẵn sàng cho bạn dùng.",
    outputHelp: "Mỗi công việc có kết quả riêng. Bạn chỉ có thể nghe hoặc tải tệp khi đã có kết quả và được phép sử dụng.",
    libraryDescription: "Các giọng thuộc tài khoản của bạn. Mở từng giọng để xem quyền sử dụng và thông tin nghe thử.",
    libraryEmptyHelp: "Hiện không có giọng nào hiển thị ở đây.",
    libraryLoadingBody: "Đang tải danh sách giọng của bạn, vui lòng chờ.",
    libraryGuardedBody: "Hiện chưa tải được kho giọng của bạn. Bạn có thể thử lại.",
    libraryPreviewMetadata: "Ở đây có thông tin nghe thử, nhưng chỉ phát được khi có âm thanh bạn được phép nghe.",
    libraryActionsDescription: "Mở công cụ để xem các lựa chọn giọng. Giọng bạn đang xem không được chuyển sang công cụ khác."
  },
  en: {
    outputWaiting: "Results appear only when an audio file exists and is available to you.",
    outputHelp: "Each task has its own results. You can play or download only when a result exists and is available to you.",
    libraryDescription: "Voices in your account. Open a voice to view usage rights and preview details.",
    libraryEmptyHelp: "No voices are shown here right now.",
    libraryLoadingBody: "Loading your voice list. Please wait.",
    libraryGuardedBody: "The voice library could not be loaded right now. You can try again.",
    libraryPreviewMetadata: "Preview details are shown here, though audio only plays when it is available to you.",
    libraryActionsDescription: "Open a tool to view its voice options. The voice you are viewing does not carry over to another tool."
  },
  zh: {
    outputWaiting: "只有在有音频文件且可供你使用时，才会显示结果。",
    outputHelp: "每个任务都有各自的结果。只有在已有结果且可供你使用时，才能试听或下载。",
    libraryDescription: "你账户中的声音。打开任意声音即可查看使用权和试听信息。",
    libraryEmptyHelp: "这里目前没有显示任何声音。",
    libraryLoadingBody: "正在加载你的声音列表，请稍候。",
    libraryGuardedBody: "暂时无法加载声音库，你可以重试。",
    libraryPreviewMetadata: "这里显示试听信息，但只有音频可供你收听时才能播放。",
    libraryActionsDescription: "打开工具即可查看其声音选项。你当前查看的声音不会带入其他工具。"
  }
};

const PROTECTION = {
  vi: {
    emptyTitle: "Chưa có giọng đã lưu",
    defaultLabel: "Mặc định",
    readyLabel: "Có thể dùng để đọc",
    guardedLabel: "Chưa thể dùng để đọc",
    noPreview: "Chưa có thông tin bản nghe thử.",
    readOnlyLabel: "Chỉ xem",
    unconfirmedLabel: "Chưa xác nhận"
  },
  en: {
    emptyTitle: "No saved voices",
    defaultLabel: "Default",
    readyLabel: "Available for speech",
    guardedLabel: "Not available for speech yet",
    noPreview: "No preview information yet.",
    readOnlyLabel: "View only",
    unconfirmedLabel: "Unconfirmed"
  },
  zh: {
    emptyTitle: "暂无已保存的声音",
    defaultLabel: "默认",
    readyLabel: "可用于朗读",
    guardedLabel: "暂不可用于朗读",
    noPreview: "暂无试听信息。",
    readOnlyLabel: "仅查看",
    unconfirmedLabel: "尚未确认"
  }
};

function plainText(html) {
  return String(html)
    .replace(/<svg\b[\s\S]*?<\/svg>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&(amp|lt|gt|quot|#39|#x27);/g, match => ENTITIES[match])
    .replace(/\s+/g, " ")
    .trim();
}

function createRuntime(locale, route) {
  const noop = () => {};
  const network = [];
  const failFetch = (...args) => {
    network.push(args);
    throw new Error("External calls forbidden in voice library guidance check");
  };
  const document = {
    readyState: "loading",
    addEventListener: noop,
    querySelector: () => null,
    querySelectorAll: () => [],
    getElementById: () => null,
    documentElement: { lang: locale, setAttribute: noop, getAttribute: () => null, classList: { add: noop, remove: noop } },
    body: { classList: { add: noop, remove: noop, toggle: noop }, setAttribute: noop }
  };
  const window = {
    document,
    navigator: { language: locale, userAgent: "Voice library guidance check" },
    location: { pathname: route, search: "", href: `https://unit.invalid${route}`, origin: "https://unit.invalid" },
    addEventListener: noop,
    dispatchEvent: noop,
    CustomEvent: function () {},
    matchMedia: () => ({ matches: false, addEventListener: noop }),
    localStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    sessionStorage: { getItem: () => null, setItem: noop, removeItem: noop },
    fetch: failFetch
  };
  const box = vm.createContext({
    window,
    document,
    navigator: window.navigator,
    URL,
    URLSearchParams,
    Intl,
    console,
    setTimeout: () => 0,
    clearTimeout: noop,
    fetch: failFetch
  });
  i18nScript.runInContext(box);
  window.TOANAASI18n.setLocale(locale, { emit: false });
  portalScript.runInContext(box);
  const api = window.__voiceLibraryGuidance;
  assert.ok(api && typeof api.renderVoiceVault === "function");
  assert.ok(typeof api.renderWorkspace === "function");
  assert.ok(typeof api.normalizeBootstrap === "function");
  return { network, ...api };
}

function renderVault(locale, state, profiles = []) {
  const rt = createRuntime(locale, "/voice/vault");
  const rawBoot = { path: "/voice/vault", interfaceLocale: locale, profile: { locale, displayName: "CustomerName" }, session: { authenticated: true, csrfToken: "synthetic-only" } };
  const bootSnap = JSON.stringify(rawBoot);
  const profilesSnap = JSON.stringify(profiles);
  const normalized = JSON.parse(JSON.stringify(rt.normalizeBootstrap(rawBoot)));
  assert.equal(JSON.stringify(rawBoot), bootSnap);
  const html = rt.renderVoiceVault({ ...normalized, voiceInventoryReadState: state, voiceProfiles: profiles });
  assert.equal(JSON.stringify(profiles), profilesSnap);
  assert.equal(rt.network.length, 0);
  return html;
}

function renderOutputsNoFlow(locale) {
  const rt = createRuntime(locale, "/voice/outputs");
  const page = { path: "/voice/outputs", routePath: "/voice/outputs", type: "feature" };
  const rawBoot = { path: "/voice/outputs", interfaceLocale: locale, profile: { locale, displayName: "CustomerName" }, session: { authenticated: true, csrfToken: "synthetic-only" } };
  const pageSnap = JSON.stringify(page);
  const bootSnap = JSON.stringify(rawBoot);
  const context = rt.normalizeBootstrap(rawBoot);
  const normalized = JSON.parse(JSON.stringify(context));
  assert.ok(normalized && typeof normalized === "object" && !Array.isArray(normalized));
  const html = rt.renderWorkspace(page, context);
  assert.equal(JSON.stringify(page), pageSnap);
  assert.equal(JSON.stringify(rawBoot), bootSnap);
  assert.equal(rt.network.length, 0);
  return html;
}

function assertLocaleText(text, locale, keys) {
  for (const key of keys) {
    assert.ok(text.includes(EXPECTED[locale][key]), `Expected ${locale} ${key}`);
    for (const other of LOCALES) {
      if (other !== locale) assert.ok(!text.includes(EXPECTED[other][key]), `Unexpected ${other} ${key} in ${locale}`);
    }
  }
}

function assertFixedVoiceNav(html) {
  assert.match(html, /data-voice-library-actions/);
  assert.match(html, /href="\/subdub\?mode=dubbing_only"/);
  assert.match(html, /href="\/video\/product"/);
  assert.doesNotMatch(html, /data-voice-handoff|data-voice-operation|data-voice-profile-actions|<audio\b/i);
}

function assertOutputsContainer(html) {
  assert.match(html, /<a\b[^>]*href="\/jobs"/);
  assert.doesNotMatch(html, /href="\/jobs[?\/]/);
  assert.doesNotMatch(html, /<audio\b|data-voice-handoff|data-voice-operation|data-voice-profile-actions/i);
  assert.doesNotMatch(html, /<(?:a|button)[^>]*\bdownload\b/i);
  assert.doesNotMatch(html, /href="(?:blob:|data:audio|[^"]*\b(?:download|playback)\b[^"]*)"/i);
  assert.doesNotMatch(html, RAW_KEY_PATTERN);
}

for (const locale of LOCALES) {
  const prot = PROTECTION[locale];

  test(`Voice library loading state renders natural description and loading body (${locale})`, () => {
    const html = renderVault(locale, "loading");
    assert.match(html, /data-voice-inventory-state="loading"/);
    assert.match(html, /role="status"/);
    assert.match(html, /aria-live="polite"/);
    assert.doesNotMatch(html, /data-portal-action="refresh-voice-inventory"/);
    assert.doesNotMatch(html, RAW_KEY_PATTERN);
    assertLocaleText(plainText(html), locale, ["libraryDescription", "libraryLoadingBody"]);
  });

  test(`Voice library guarded state renders natural description and guarded body (${locale})`, () => {
    const html = renderVault(locale, "guarded");
    assert.match(html, /data-voice-inventory-state="guarded"/);
    assert.match(html, /role="status"/);
    assert.match(html, /aria-live="polite"/);
    assert.match(html, /data-portal-action="refresh-voice-inventory"/);
    assert.doesNotMatch(html, RAW_KEY_PATTERN);
    assertLocaleText(plainText(html), locale, ["libraryDescription", "libraryGuardedBody"]);
  });

  test(`Voice library ready empty state renders natural empty help and actions guidance (${locale})`, () => {
    const html = renderVault(locale, "ready", []);
    assertFixedVoiceNav(html);
    assert.doesNotMatch(html, /<details\b/);
    assert.ok(html.includes(prot.emptyTitle));
    assert.doesNotMatch(html, RAW_KEY_PATTERN);
    assertLocaleText(plainText(html), locale, ["libraryDescription", "libraryEmptyHelp", "libraryActionsDescription"]);
  });

  test(`Voice library ready preview profile renders natural preview metadata and actions guidance (${locale})`, () => {
    const profile = { id: "qa-preview", display_name: "Studio Preview", is_default: false, status: "read_only", tts_ready: true, preview_ready: true, consent_status: "confirmed", updated_at: "2026-10-07" };
    const html = renderVault(locale, "ready", [profile]);
    assertFixedVoiceNav(html);
    assert.equal((html.match(/<details class="portal-voice-inventory-card">/g) || []).length, 1);
    assert.ok(!html.includes(prot.noPreview));
    assert.doesNotMatch(html, RAW_KEY_PATTERN);
    assertLocaleText(plainText(html), locale, ["libraryDescription", "libraryPreviewMetadata", "libraryActionsDescription"]);
  });

  test(`Voice outputs no-flow renders natural waiting guidance (${locale})`, () => {
    const html = renderOutputsNoFlow(locale);
    assertOutputsContainer(html);
    assertLocaleText(plainText(html), locale, ["outputWaiting"]);
  });

  test(`Voice outputs no-flow renders natural help guidance next to jobs link (${locale})`, () => {
    const html = renderOutputsNoFlow(locale);
    assertOutputsContainer(html);
    assertLocaleText(plainText(html), locale, ["outputHelp"]);
  });

  test(`Voice library and outputs preserve state, boolean, escaping, cap, and route protections (${locale})`, () => {
    const stale = [{ id: 17, display_name: "PRIVATE_PRIOR_ACCOUNT", status: "active", tts_ready: true, is_default: true, preview_ready: true }];
    for (const [inputState, expectedState] of [["loading", "loading"], ["failed", "failed"], ["guarded", "guarded"], ["unknown_state", "guarded"]]) {
      const html = renderVault(locale, inputState, stale);
      assert.doesNotMatch(html, /PRIVATE_PRIOR_ACCOUNT|<details\b|data-voice-vault-management="ready"/);
      assert.doesNotMatch(html, /No saved voices|Chưa có giọng đã lưu|暂无已保存的声音/);
      assert.match(html, new RegExp(`data-voice-inventory-state="${expectedState}"`));
      assert.match(html, /role="status"/);
      assert.match(html, /aria-live="polite"/);
      assert.doesNotMatch(html, RAW_KEY_PATTERN);
      if (expectedState === "loading") assert.doesNotMatch(html, /data-portal-action="refresh-voice-inventory"/);
      else assert.match(html, /data-portal-action="refresh-voice-inventory"/);
    }

    for (const bad of BAD_FLAGS) {
      const html = renderVault(locale, "ready", [{ id: "qa-bad", display_name: AUTHORED_NAME, is_default: bad, status: "read_only", tts_ready: bad, preview_ready: bad, consent_status: "confirmed", updated_at: "2026-10-07" }]);
      assert.ok(html.includes(ESCAPED_NAME));
      assert.doesNotMatch(html, /<script\b|onclick=|href="https?:\/\//i);
      assertFixedVoiceNav(html);
      const summary = html.match(/<summary>([\s\S]*?)<\/summary>/)?.[1] || "";
      assert.ok(summary.length > 0 && !summary.includes(prot.defaultLabel));
      assert.equal(summary.match(/<span>([^<]*)<\/span>/)?.[1], prot.guardedLabel);
      assert.ok(html.includes(prot.noPreview));
      assert.match(html, /data-status="read_only"/);
      assert.ok(html.includes(prot.readOnlyLabel));
    }

    const defaultOnlyHtml = renderVault(locale, "ready", [{ id: "qa-def-only", display_name: AUTHORED_NAME, is_default: true, status: "read_only", tts_ready: false, preview_ready: false }]);
    const defaultOnlySummary = defaultOnlyHtml.match(/<summary>([\s\S]*?)<\/summary>/)?.[1] || "";
    assert.ok(defaultOnlySummary.includes(prot.defaultLabel));
    assert.equal(defaultOnlySummary.match(/<span>([^<]*)<\/span>/)?.[1], prot.guardedLabel);
    assert.ok(defaultOnlyHtml.includes(prot.noPreview));

    const unknownStatusHtml = renderVault(locale, "ready", [{ id: "qa-unk", display_name: AUTHORED_NAME, status: "unknown_state", tts_ready: false }]);
    assert.ok(unknownStatusHtml.includes(prot.unconfirmedLabel));
    assert.ok(!unknownStatusHtml.includes(`<span>${prot.readyLabel}</span>`));
    assert.ok(!plainText(unknownStatusHtml).includes("unknown_state"));

    const trueHtml = renderVault(locale, "ready", [{ id: "qa-true", display_name: AUTHORED_NAME, is_default: true, status: "read_only", tts_ready: true, preview_ready: true, consent_status: "confirmed", updated_at: "2026-10-07" }]);
    assert.ok(trueHtml.includes(ESCAPED_NAME));
    assert.doesNotMatch(trueHtml, /<script\b|onclick=|href="https?:\/\//i);
    assertFixedVoiceNav(trueHtml);
    const trueSummary = trueHtml.match(/<summary>([\s\S]*?)<\/summary>/)?.[1] || "";
    assert.ok(trueSummary.includes(prot.defaultLabel));
    assert.equal(trueSummary.match(/<span>([^<]*)<\/span>/)?.[1], prot.readyLabel);
    assert.ok(!trueHtml.includes(prot.noPreview));

    const emptyHtml = renderVault(locale, "ready", []);
    assertFixedVoiceNav(emptyHtml);
    assert.doesNotMatch(emptyHtml, /<details\b/);
    assert.ok(emptyHtml.includes(prot.emptyTitle));

    const many = Array.from({ length: 51 }, (_, i) => ({ id: `p-${i + 1}`, display_name: `Voice ${i + 1}`, is_default: i === 0, tts_ready: true, preview_ready: false, status: "read_only", consent_status: "confirmed", updated_at: "2026-10-07" }));
    const manyHtml = renderVault(locale, "ready", many);
    assert.equal((manyHtml.match(/<details class="portal-voice-inventory-card">/g) || []).length, 50);
    assert.ok(!manyHtml.includes("Voice 51"));

    assertOutputsContainer(renderOutputsNoFlow(locale));
  });
}
