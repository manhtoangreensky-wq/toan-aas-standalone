import test from "node:test";
import assert from "node:assert/strict";
import { createRenderHarness } from "./helpers/voice-script-history-render-runtime.mjs";

const VAULT_A = "11111111-1111-4111-8111-111111111111";
const VAULT_B = "22222222-2222-4222-9222-222222222222";
const SCRIPT_A = "aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa";
const SCRIPT_B = "bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb";
const ROUTE_A = `/voice-studio/${VAULT_A}`;

const EXPECTED_LOCALE_TEXTS = {
  vi: {
    view: "Xem các phiên bản", region: "Các phiên bản đã lưu", heading: "Lịch sử phiên bản",
    loading: "Đang tải các phiên bản…", failed: "Chưa tải được các phiên bản. Hãy thử lại.",
    retry: "Thử lại", empty: "Chưa có phiên bản đã lưu.", prev: "Trước", next: "Sau",
    range1: "1–50 trong 100 phiên bản", range2: "51–100 trong 100 phiên bản",
    restore: "Khôi phục phiên bản", active: "Đang hoạt động"
  },
  en: {
    view: "View versions", region: "Saved versions", heading: "Version history",
    loading: "Loading versions…", failed: "Couldn't load versions. Please try again.",
    retry: "Try again", empty: "No saved versions yet.", prev: "Previous", next: "Next",
    range1: "1–50 of 100 versions", range2: "51–100 of 100 versions",
    restore: "Restore version", active: "Active"
  },
  zh: {
    view: "查看版本", region: "已保存的版本", heading: "版本历史",
    loading: "正在加载版本…", failed: "暂时无法加载版本，请重试。",
    retry: "重试", empty: "暂无已保存的版本。", prev: "上一页", next: "下一页",
    range1: "第 1–50 个，共 100 个版本", range2: "第 51–100 个，共 100 个版本",
    restore: "恢复版本", active: "使用中"
  }
};

function makeVersions(count) {
  return Array.from({ length: count }, (_, idx) => {
    const revision = count - idx;
    return {
      revision, title: `Title ${revision}`, script_kind: "narration", state: "active",
      script_excerpt: `Excerpt ${revision}`, metrics: { words: 12, estimated_seconds: 6 }, created_at: "2026-12-13T10:00:00Z"
    };
  });
}

function escapeExpectedHtml(value) {
  return String(value).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function makeHarness(overrides = {}) {
  const vault = { id: VAULT_A, revision: 1, state: "active", vault_kind: "personal", consent_status: "granted", ...overrides.vault };
  const scriptA = { id: SCRIPT_A, vault_id: VAULT_A, revision: 1, state: "active", ...overrides.scriptA };
  const scriptB = { id: SCRIPT_B, vault_id: VAULT_A, revision: 1, state: "active" };
  const portalState = {
    path: overrides.portalPath ?? ROUTE_A,
    voiceStudioEnabled: overrides.voiceStudioEnabled ?? true,
    session: { authenticated: overrides.authenticated ?? true },
    capabilities: overrides.capabilities ?? { "voice-studio-view": true, "voice-script-restore-version": true },
    voiceVaultDetail: { vault, scripts: overrides.scripts ?? [scriptA, scriptB] },
    voiceScriptHistory: { vaultId: "", scriptId: "", vaultRevision: 0, scriptRevision: 0, state: "idle", versions: [], offset: 0 }
  };
  return createRenderHarness({
    locale: overrides.locale || "vi",
    path: overrides.path ?? ROUTE_A,
    portalState,
    dom: {
      hasMain: overrides.hasMain ?? true,
      slot0: { "data-portal-route": ROUTE_A, "data-voice-vault-id": VAULT_A, "data-voice-script-id": SCRIPT_A, ...(overrides.slot0 || {}) },
      slot1: { "data-portal-route": ROUTE_A, "data-voice-vault-id": VAULT_A, "data-voice-script-id": SCRIPT_B, ...(overrides.slot1 || {}) }
    }
  });
}

for (const [id, locale] of [["R01", "vi"], ["R02", "en"], ["R03", "zh"]]) {
  test(`${id}: renders ${locale.toUpperCase()} idle/loading/failed/empty/ready/range and button names`, () => {
    const exp = EXPECTED_LOCALE_TEXTS[locale];
    const h = makeHarness({ locale });
    const slot = h.dom.slots[0];
    assert.equal(h.refreshVoiceScriptHistory({ state: "idle" }), true);
    assert.match(slot.innerHTML, new RegExp(exp.view));
    h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "loading", versions: [], offset: 0 });
    assert.ok(slot.innerHTML.includes(`aria-label="${exp.region}"`) && slot.innerHTML.includes('aria-busy="true"') && slot.innerHTML.includes(exp.loading));
    h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "failed", versions: [], offset: 0 });
    assert.ok(slot.innerHTML.includes(escapeExpectedHtml(exp.failed)) && slot.innerHTML.includes(exp.retry));
    if (locale === "en") assert.equal(slot.innerHTML.includes(exp.failed), false);
    h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: [], offset: 0 });
    assert.ok(slot.innerHTML.includes(exp.empty));
    const v100 = makeVersions(100);
    h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: v100, offset: 0 });
    const page1Revs = slot.buttons.filter((b) => b.getAttribute("data-portal-action") === "voice-script-restore-version").map((b) => b.getAttribute("data-voice-script-version"));
    assert.equal(page1Revs.length, 50);
    assert.ok(slot.innerHTML.includes(exp.heading) && slot.innerHTML.includes(exp.range1) && slot.innerHTML.includes(exp.prev) && slot.innerHTML.includes(exp.next) && slot.innerHTML.includes(`${exp.restore} v100`) && slot.innerHTML.includes(`${exp.restore} v51`));
    assert.equal(slot.innerHTML.includes(`<em>${exp.active}</em>`), false);
    assert.equal(page1Revs.includes("1"), false);
    h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: v100, offset: 50 });
    const page2Revs = slot.buttons.filter((b) => b.getAttribute("data-portal-action") === "voice-script-restore-version").map((b) => b.getAttribute("data-voice-script-version"));
    assert.equal(page2Revs.length, 49);
    assert.ok(slot.innerHTML.includes(exp.range2) && slot.innerHTML.includes(`${exp.restore} v50`) && slot.innerHTML.includes(`${exp.restore} v2`) && slot.innerHTML.includes(`<em>${exp.active}</em>`));
    assert.equal(page2Revs.includes("1"), false);
  });
}

test("R04: escapes HTML in title/excerpt/date/IDs while leaving user text unchanged", () => {
  const h = makeHarness({ locale: "en" });
  const xss = '<img src=x onerror="alert(\'x\')"><button data-portal-action="evil">x</button> & y';
  const versions = [{ revision: 2, title: xss, script_kind: "narration", state: "active", script_excerpt: xss, metrics: { words: 1, estimated_seconds: 1 }, created_at: xss }];
  h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions, offset: 0 });
  const html = h.dom.slots[0].innerHTML;
  assert.equal(html.includes("<img"), false);
  assert.equal(html.includes('data-portal-action="evil"'), false);
  assert.ok(html.includes("&lt;img src=x onerror=&quot;alert(&#39;x&#39;)&quot;&gt;") && html.includes("&amp; y"));
  assert.equal(h.getPortalState().voiceScriptHistory.versions[0].title, xss);
  const direct = h.renderVoiceScriptHistorySlot({ id: 's"<>', revision: 1, state: "active" }, { id: 'v"<>', revision: 1, state: "active" }, { capabilities: { "voice-studio-view": true } }, '/r"<>');
  assert.ok(direct.includes("s&quot;&lt;&gt;") && direct.includes("v&quot;&lt;&gt;") && direct.includes("/r&quot;&lt;&gt;"));
});

for (const [id, label, cfg] of [
  ["R05", "revoked consent disables restore", { vault: { vault_kind: "consented_reference", consent_status: "revoked" } }],
  ["R06", "archived vault disables restore", { vault: { state: "archived" } }],
  ["R07", "archived script disables restore", { scriptA: { state: "archived" } }],
  ["R08", "missing restore capability disables restore", { capabilities: { "voice-studio-view": true, "voice-script-restore-version": false } }],
  ["R10", "view-only context cannot enable restore", { capabilities: { "voice-studio-view": true } }]
]) {
  test(`${id}: ${label}`, () => {
    const h = makeHarness(cfg);
    h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: makeVersions(2), offset: 0 });
    const restoreBtn = h.dom.slots[0].buttons.find((b) => b.getAttribute("data-portal-action") === "voice-script-restore-version");
    assert.ok(restoreBtn && restoreBtn.hasAttribute("disabled"));
  });
}

test("R09: current revision renders active status without restore button", () => {
  const h = makeHarness();
  h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: makeVersions(2), offset: 0 });
  const restoreVersions = h.dom.slots[0].buttons
    .filter((b) => b.getAttribute("data-portal-action") === "voice-script-restore-version")
    .map((b) => b.getAttribute("data-voice-script-version"));
  assert.deepEqual(restoreVersions, ["2"]);
  assert.ok(h.dom.slots[0].innerHTML.includes("<em>Đang hoạt động</em>"));
});

for (const [id, label, setupInitial, nextState] of [
  ["R11", "loading", null, { vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "loading", versions: [], offset: 0 }],
  ["R12", "ready", null, { vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: makeVersions(2), offset: 0 }],
  ["R13", "failed", null, { vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "failed", versions: [], offset: 0 }],
  ["R14", "paging", { vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: makeVersions(100), offset: 0 }, { vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: makeVersions(100), offset: 50 }],
  ["R15", "clear", { vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: makeVersions(2), offset: 0 }, { state: "idle" }]
]) {
  test(`${id}: ${label} preserves both editors, selection [3,8], scroll, focus, and zero extra GET`, () => {
    const h = makeHarness();
    if (setupInitial) h.refreshVoiceScriptHistory(setupInitial);
    const [ed0, ed1] = h.dom.editors;
    const refs = [ed0.form, ed1.form, ed0.input, ed1.input];
    ed0.input.seed({ value: "Draft one", selectionStart: 3, selectionEnd: 8, scrollTop: 24 });
    ed1.input.seed({ value: "Draft two", selectionStart: 1, selectionEnd: 4, scrollTop: 12 });
    ed0.input.focus();
    h.dom.resetWrites();
    h.refreshVoiceScriptHistory(nextState);
    assert.deepEqual([ed0.form, ed1.form, ed0.input, ed1.input], refs);
    assert.equal(ed0.input.value, "Draft one");
    assert.equal(ed1.input.value, "Draft two");
    assert.equal(ed0.input.selectionStart, 3);
    assert.equal(ed0.input.selectionEnd, 8);
    assert.equal(ed0.input.scrollTop, 24);
    assert.equal(h.dom.activeElement, ed0.input);
    assert.deepEqual(h.dom.writes.editor, []);
    assert.deepEqual(h.dom.writes.scroll, []);
    assert.deepEqual(h.dom.writes.focus, []);
    assert.equal(h.dom.writes.html.length > 0, true);
  });
}

test("R16: wrong route, vault, or script slot is skipped", () => {
  for (const badSlot of [
    { "data-portal-route": "/voice-studio" },
    { "data-voice-vault-id": VAULT_B },
    { "data-voice-script-id": VAULT_B },
    { "data-voice-script-history-slot": VAULT_B }
  ]) {
    const h = makeHarness({ slot1: badSlot });
    h.dom.slots[1].setInitialHtml("<span>KEEP_UNTOUCHED</span>");
    h.dom.resetWrites();
    h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: makeVersions(2), offset: 0 });
    assert.deepEqual(h.dom.writes.html.map((w) => w.slotId), ["slot-0"]);
    assert.equal(h.dom.slots[1].innerHTML, "<span>KEEP_UNTOUCHED</span>");
  }
});

test("R17: missing detail or permission blocks private DOM updates and wrong selectors fail", () => {
  for (const cfg of [
    { capabilities: { "voice-studio-view": false, "voice-script-restore-version": true } },
    { authenticated: false },
    { voiceStudioEnabled: false },
    { path: "/voice-studio" },
    { portalPath: "/voice-studio" },
    { scripts: [] }
  ]) {
    const h = makeHarness(cfg);
    h.dom.resetWrites();
    const ok = h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: makeVersions(2), offset: 0 });
    assert.equal(ok, false);
    assert.deepEqual(h.dom.writes.html, []);
    assert.equal(h.getPortalState().voiceScriptHistory.state, "idle");
    assert.deepEqual(h.getPortalState().voiceScriptHistory.versions, []);
  }
  const h = makeHarness();
  assert.throws(() => h.dom.document.querySelector("[data-wrong]"), /Unsupported UNIT_ONLY/);
  assert.throws(() => h.dom.slots[0].querySelector("div.wrong"), /Unsupported UNIT_ONLY/);
  assert.equal(h.dom.slots[0].querySelector('button[data-portal-action="nonexistent"]'), null);
  assert.equal(h.normalizeVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: [{ revision: NaN }], offset: 50 }).offset, 0);
});

test("R19: window pathname divergence with unchanged bootstrap detail updates neither DOM nor RAM", () => {
  for (const [wPath, bPath] of [["/voice-studio", ROUTE_A], [`/voice-studio/${VAULT_B}`, ROUTE_A], ["", ROUTE_A], [ROUTE_A, "/voice-studio"]]) {
    const h = makeHarness({ path: wPath, portalPath: bPath });
    h.dom.slots[0].setInitialHtml("<span>KEEP_HISTORY_UNTOUCHED</span>");
    h.dom.resetWrites();
    const ok = h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: makeVersions(2), offset: 0 });
    assert.equal(ok, false);
    assert.deepEqual(h.dom.writes.html, []);
    assert.equal(h.dom.slots[0].innerHTML, "<span>KEEP_HISTORY_UNTOUCHED</span>");
    assert.equal(h.getPortalState().voiceScriptHistory.state, "idle");
    assert.deepEqual(h.getPortalState().voiceScriptHistory.versions, []);
  }
});

test("R18: page-button focus stays in valid slot controls and never steals editor focus", () => {
  const h = makeHarness();
  const v100 = makeVersions(100);
  h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: v100, offset: 0 });
  const nextBtn = h.dom.slots[0].querySelector('button[data-portal-action="voice-script-history-page"][data-voice-script-history-offset="50"]:not([disabled])');
  nextBtn.focus();
  h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: v100, offset: 50 });
  assert.equal(h.dom.slots[0].contains(h.dom.activeElement), true);
  assert.equal(h.dom.activeElement.getAttribute("data-voice-script-history-offset"), "0");
  assert.equal(h.dom.writes.focus.at(-1).preventScroll, true);

  h.dom.editors[0].input.focus();
  h.dom.resetWrites();
  h.refreshVoiceScriptHistory({ vaultId: VAULT_A, scriptId: SCRIPT_A, vaultRevision: 1, scriptRevision: 1, state: "ready", versions: v100, offset: 0 });
  assert.equal(h.dom.activeElement, h.dom.editors[0].input);
  assert.deepEqual(h.dom.writes.focus, []);
});
