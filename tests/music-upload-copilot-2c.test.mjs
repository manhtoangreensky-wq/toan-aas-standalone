import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import vm from "node:vm";

const portal = fs.readFileSync("static/portal/portal.js", "utf8");
const i18nSource = fs.readFileSync("static/portal/portal-i18n.js", "utf8");

function makeRuntime(locale = "vi", extraCtx = {}) {
  let root = null;
  const toasts = [];
  const noop = () => {};
  const document = {
    readyState: "loading",
    title: "",
    addEventListener: noop,
    querySelector: () => null,
    querySelectorAll: () => [],
    activeElement: null,
    documentElement: { lang: locale, setAttribute: noop, getAttribute: () => null, classList: { add: noop, remove: noop } },
    body: { classList: { add: noop, remove: noop, toggle: noop }, setAttribute: noop, appendChild(el) { root = el; } },
    getElementById(id) { return id === "portal-copilot-root" ? root : null; },
    createElement() {
      const container = {
        id: "",
        remove() { root = null; },
        contains: () => false,
        querySelector: () => null,
        querySelectorAll: () => [],
      };
      Object.defineProperty(container, "innerHTML", {
        get() { return this._html || ""; },
        set(html) { this._html = html; },
      });
      return container;
    },
  };
  let themeToggled = 0;
  let lastNavHref = "";
  const window = {
    document,
    navigator: { language: locale, userAgent: "QA" },
    location: {
      pathname: "/dashboard",
      search: "",
      href: "http://127.0.0.1:4178/dashboard",
      assign(v) { lastNavHref = v; },
    },
    addEventListener: noop,
    dispatchEvent: noop,
    CustomEvent: function () {},
    matchMedia: () => ({ matches: false, addEventListener: noop }),
    localStorage: { getItem: () => null, setItem: noop },
    TOANAASPortalTheme: { toggle() { themeToggled++; } },
  };
  const timeouts = [];
  window.setTimeout = (fn, ms) => { timeouts.push({ fn, ms }); return timeouts.length; };
  window.clearTimeout = noop;
  const sandbox = vm.createContext({
    window,
    document,
    navigator: window.navigator,
    URL,
    URLSearchParams,
    Intl,
    console,
    setTimeout: window.setTimeout,
    clearTimeout: noop,
  });
  vm.runInContext(i18nSource, sandbox);
  window.TOANAASI18n.setLocale(locale, { emit: false });
  const instrumented = portal.replace(
    "  window.TOANAASPortal = Object.freeze({",
    [
      "  showToast = (m, k) => { window.__QaToasts.push({ m, k }); };",
      "  window.__Qa2C = { copilotState, executeCopilotQuery, renderCopilotHtml, mountPortalAiCopilot, resolvePage, localizedPageTitle, localizedPageDescription, renderWorkspace, renderFormCard, renderFeatureBotHandoff, normalizeBootstrap, manifest };",
      "  window.TOANAASPortal = Object.freeze({",
    ].join("\n")
  );
  sandbox.window.__QaToasts = toasts;
  vm.runInContext(instrumented, sandbox);
  const api = sandbox.window.__Qa2C;
  const context = api.normalizeBootstrap({
    path: extraCtx.path || "/dashboard",
    title: extraCtx.title || "TOAN AAS 工作台",
    profile: { locale },
    session: { authenticated: true, csrfToken: "qa-2c-csrf", csrfReady: true },
    wallet: extraCtx.wallet || null,
    pricingCatalog: extraCtx.pricingCatalog || {},
    ...extraCtx,
  });
  return {
    api,
    context,
    timeouts,
    toasts,
    getThemeToggled: () => themeToggled,
    getLastNavHref: () => lastNavHref,
    renderUploadPage() {
      const page = api.resolvePage("/music/upload");
      return api.renderWorkspace(page, { ...context, path: "/music/upload" });
    },
    ask(query) {
      api.mountPortalAiCopilot(context);
      api.copilotState.open = true;
      api.executeCopilotQuery(query, context);
      return api.copilotState.messages[api.copilotState.messages.length - 1];
    },
  };
}

const stripHtml = (html) => String(html || "").replace(/<svg\b[\s\S]*?<\/svg>/g, " ").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

for (const locale of ["vi", "en", "zh"]) {
  test(`music/upload renders localized title, subtitle, natural fields and clean boundary (${locale})`, () => {
    const rt = makeRuntime(locale, {
      path: "/music/upload",
      title: "TOAN AAS 工作台",
      workspaceDraftFeatures: ["music_upload"],
    });
    const html = rt.renderUploadPage();
    const text = stripHtml(html);

    assert.doesNotMatch(text, /TOAN AAS 工作台/, "/music/upload must never display generic zh fallback title");
    assert.doesNotMatch(text, /bot-owned staging|\bMIME\b|server-side|planning|\bcanonical\b|\bFastAPI\b|custom event|scalar|Bot companion|Tích hợp an toàn|Chuẩn bị yêu cầu|Lưu bản nháp Web/i);

    const expectedTitle = { vi: "Nhạc của tôi", en: "My music", zh: "我的音乐" }[locale];
    const h1 = html.match(/<h1 class="portal-title">([^<]*)<\/h1>/)?.[1] || "";
    assert.equal(h1, expectedTitle);

    if (locale === "en") {
      assert.doesNotMatch(text, /[À-ỹĐđ]/, "EN /music/upload must not leak Vietnamese text");
    }
    if (locale === "zh") {
      assert.match(text, /\p{Script=Han}/u);
      assert.doesNotMatch(text, /[À-ỹĐđ]/, "ZH /music/upload must not leak Vietnamese text");
    }
    if (locale === "vi") {
      assert.doesNotMatch(text, /\b(upload|render|loop|workflow|provider|backend|adapter|staging|engine|output)\b/i);
    }
  });
}

test("Copilot initial welcome actions all target real existing manifest routes (never /music/direction)", () => {
  const rt = makeRuntime("vi");
  rt.api.mountPortalAiCopilot(rt.context);
  const welcomeActions = rt.api.copilotState.messages[0].actions;
  for (const act of welcomeActions) {
    const resolved = rt.api.resolvePage(act.route);
    assert.notEqual(resolved.path, "/not-found", `Welcome route ${act.route} must resolve cleanly`);
  }
});

const chipExpectations = [
  ["Nạp tiền vào tài khoản", "/wallet/topup"],
  ["Tạo video quảng cáo", "/video/product"],
  ["Tạo ảnh sản phẩm", "/image/create"],
  ["Lồng tiếng đọc văn bản", "/voice/tts"],
  ["Bóc tách phụ đề video", "/subdub"],
  ["Tạo nhạc Suno AI", "/music"],
  ["Viết kịch bản video", "/video-studio/script-to-screen-planner"],
  ["Xem gói và quyền lợi thành viên", "/membership"],
  ["Bảng giá các dịch vụ", "/pricing"],
  ["Kiểm tra số dư Xu hiện tại", "/wallet/topup"],
];

for (const locale of ["vi", "en", "zh"]) {
  test(`Copilot chip queries route to intended live destinations with no dead links or fabricated claims (${locale})`, () => {
    const rt = makeRuntime(locale, {
      wallet: { balance_xu: 450, is_vip: false },
    });
    for (const [query, expectedRoute] of chipExpectations) {
      const reply = rt.ask(query);
      const plainReply = stripHtml(reply.text);
      const routes = (reply.actions || []).map((a) => a.route).filter(Boolean);
      assert.ok(routes.length > 0, `${query} should return navigation actions`);
      for (const route of routes) {
        const cleanRoute = route.split("?")[0];
        const page = rt.api.resolvePage(cleanRoute);
        assert.notEqual(page.path, "/not-found", `Copilot action route ${route} is dead (/not-found)`);
        assert.ok(!["/music/direction", "/sfx", "/scripts/planner", "/creative/concept", "/video/single"].includes(cleanRoute), `Legacy dead route leaked: ${route}`);
      }
      assert.ok(routes.some((r) => r.split("?")[0] === expectedRoute), `${locale} "${query}" expected route ${expectedRoute}, got ${JSON.stringify(routes)}`);
      assert.doesNotMatch(plainReply, /Veo 3\.1|Kling 2\.1|MiniMax Hailuo|Wan 2\.1|Luma Ray 2|Flux Ultra|SDXL|Suno AI v4|Whisper AI|\+5%|\+10%|\+20%|tối đa 3 ảnh|@toanaas_support|4K|8k resolution|100 thứ tiếng|không watermark|Newbie|Hạng Tân Thủ/i);
      if (locale === "en") assert.doesNotMatch(plainReply, /[À-ỹĐđ]/, `EN reply for "${query}" leaked Vietnamese: ${plainReply}`);
      if (locale === "zh") assert.doesNotMatch(plainReply, /[À-ỹĐđ]/, `ZH reply for "${query}" leaked Vietnamese: ${plainReply}`);
    }

    // Theme chip must toggle theme cleanly instead of hitting Pricing
    const beforeTheme = rt.getThemeToggled();
    const themeReply = rt.ask("Đổi giao diện sáng tối");
    assert.equal(rt.getThemeToggled(), beforeTheme + 1, "Theme query must toggle theme");
    if (locale !== "vi") assert.doesNotMatch(stripHtml(themeReply.text), /[À-ỹĐđ]/);
    assert.equal(rt.timeouts.length, 0, "Copilot must not forcibly redirect page and wipe drawer conversation");
  });
}

test("Copilot balance check reflects canonical wallet state accurately across unlinked and verified states", () => {
  const unlinked = makeRuntime("en", { wallet: { status_name: "unlinked" } });
  const r1 = unlinked.ask("Kiểm tra số dư Xu hiện tại");
  assert.doesNotMatch(stripHtml(r1.text), /[À-ỹĐđ]/);
  assert.match(stripHtml(r1.text), /Telegram/i);

  const verified = makeRuntime("zh", { wallet: { balance_xu: 1234, total_spent_xu: 0, is_vip: false } });
  const r2 = verified.ask("balance");
  assert.doesNotMatch(stripHtml(r2.text), /[À-ỹĐđ]/);
  assert.match(stripHtml(r2.text), /1,?234 Xu/);
});
