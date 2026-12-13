import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createVoiceActionHarness, FINITE_ACTIONS, loadCopyFixture, NEW_SCRIPT_UUID, NEW_VAULT_UUID, SCRIPT_IDS, SCRIPT_UUID, VAULT_UUID } from "./helpers/voice-studio-action-feedback-runtime.mjs";

const LOCALES = ["vi", "en", "zh"];
const { rows, byKey } = loadCopyFixture();
const REV_ACTIONS = new Set([
  "voice-vault-update", "voice-vault-archive", "voice-vault-restore", "voice-vault-restore-version",
  "voice-script-update", "voice-script-archive", "voice-script-restore", "voice-script-restore-version"
]);
const TARGET_REV_ACTIONS = new Set(["voice-vault-restore-version", "voice-script-restore-version"]);
const WRITE_ACTIONS = [
  { action: "voice-vault-create", method: "POST", path: "/voice-studio/vaults", key: "profileCreated", fb: "profileCreated", bad: "profileCreateConfirmInvalid", detail: { route: "/voice-studio" }, envelope: () => ({ vault: { id: VAULT_UUID, revision: 2 } }) },
  { action: "voice-vault-update", method: "PATCH", path: `/voice-studio/vaults/${VAULT_UUID}`, key: "profileVersionSaved", fb: "profileVersionSaved", bad: "profileVersionSafeStateUnconfirmed", detail: { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }, envelope: () => ({ vault: { id: VAULT_UUID, revision: 2 } }) },
  { action: "voice-vault-archive", method: "POST", path: `/voice-studio/vaults/${VAULT_UUID}/archive`, key: "profileStatusUpdated", fb: "profileUpdated", bad: "profileStatusSafeStateUnconfirmed", detail: { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }, envelope: () => ({ vault: { id: VAULT_UUID, revision: 2, status: "archived" } }) },
  { action: "voice-vault-restore", method: "POST", path: `/voice-studio/vaults/${VAULT_UUID}/restore`, key: "profileStatusUpdated", fb: "profileUpdated", bad: "profileStatusSafeStateUnconfirmed", detail: { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }, envelope: () => ({ vault: { id: VAULT_UUID, revision: 2, status: "active" } }) },
  { action: "voice-vault-duplicate", method: "POST", path: `/voice-studio/vaults/${VAULT_UUID}/duplicate`, key: "profileDuplicated", fb: "profileDuplicated", bad: "profileStatusSafeStateUnconfirmed", detail: { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }, envelope: () => ({ vault: { id: NEW_VAULT_UUID, revision: 2 } }) },
  { action: "voice-vault-restore-version", method: "POST", path: `/voice-studio/vaults/${VAULT_UUID}/restore-version`, key: "profileVersionSaved", fb: "profileUpdated", bad: "profileStatusSafeStateUnconfirmed", detail: { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1, version: 1, targetVersion: 1, targetRevision: 1 }, envelope: () => ({ vault: { id: VAULT_UUID, revision: 2 } }) },
  { action: "voice-vault-compose", method: "POST", path: `/voice-studio/vaults/${VAULT_UUID}/compose`, key: "dialogueTemplatesCreated", fb: "dialogueTemplatesCreated", bad: "dialogueTemplatesInvalid", detail: { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }, envelope: () => ({ vault: { id: VAULT_UUID, revision: 2 }, script_ids: [...SCRIPT_IDS] }) },
  { action: "voice-script-create", method: "POST", path: `/voice-studio/vaults/${VAULT_UUID}/scripts`, key: "dialogueAdded", fb: "dialogueAdded", bad: "dialogueCreateConfirmInvalid", detail: { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }, envelope: () => ({ script: { id: SCRIPT_UUID, vault_id: VAULT_UUID, source_kind: "manual", revision: 2 } }) },
  { action: "voice-script-update", method: "PATCH", path: `/voice-studio/vaults/${VAULT_UUID}/scripts/${SCRIPT_UUID}`, key: "dialogueVersionSaved", fb: "dialogueVersionSaved", bad: "dialogueVersionSafeStateUnconfirmed", detail: { vaultId: VAULT_UUID, scriptId: SCRIPT_UUID, revision: 1, expectedRevision: 1 }, envelope: () => ({ script: { id: SCRIPT_UUID, vault_id: VAULT_UUID, source_kind: "manual", revision: 2 } }) },
  { action: "voice-script-archive", method: "POST", path: `/voice-studio/vaults/${VAULT_UUID}/scripts/${SCRIPT_UUID}/archive`, key: "dialogueStatusUpdated", fb: "dialogueUpdated", bad: "dialogueStatusSafeStateUnconfirmed", detail: { vaultId: VAULT_UUID, scriptId: SCRIPT_UUID, revision: 1, expectedRevision: 1 }, envelope: () => ({ script: { id: SCRIPT_UUID, vault_id: VAULT_UUID, source_kind: "manual", revision: 2, status: "archived" } }) },
  { action: "voice-script-restore", method: "POST", path: `/voice-studio/vaults/${VAULT_UUID}/scripts/${SCRIPT_UUID}/restore`, key: "dialogueStatusUpdated", fb: "dialogueUpdated", bad: "dialogueStatusSafeStateUnconfirmed", detail: { vaultId: VAULT_UUID, scriptId: SCRIPT_UUID, revision: 1, expectedRevision: 1 }, envelope: () => ({ script: { id: SCRIPT_UUID, vault_id: VAULT_UUID, source_kind: "manual", revision: 2, status: "active" } }) },
  { action: "voice-script-duplicate", method: "POST", path: `/voice-studio/vaults/${VAULT_UUID}/scripts/${SCRIPT_UUID}/duplicate`, key: "dialogueDuplicated", fb: "dialogueUpdated", bad: "dialogueStatusSafeStateUnconfirmed", detail: { vaultId: VAULT_UUID, scriptId: SCRIPT_UUID, revision: 1, expectedRevision: 1 }, envelope: () => ({ script: { id: NEW_SCRIPT_UUID, vault_id: VAULT_UUID, source_kind: "manual", revision: 2 } }) },
  { action: "voice-script-restore-version", method: "POST", path: `/voice-studio/vaults/${VAULT_UUID}/scripts/${SCRIPT_UUID}/restore-version`, key: "dialogueVersionSaved", fb: "dialogueUpdated", bad: "dialogueStatusSafeStateUnconfirmed", detail: { vaultId: VAULT_UUID, scriptId: SCRIPT_UUID, revision: 1, expectedRevision: 1, version: 1, targetVersion: 1, targetRevision: 1 }, envelope: () => ({ script: { id: SCRIPT_UUID, vault_id: VAULT_UUID, source_kind: "manual", revision: 2 } }) }
];
const BACKEND_ERROR_CASES = [
  ["profileNotFound", "voice-vault-update", { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }],
  ["dialogueNotFound", "voice-script-update", { vaultId: VAULT_UUID, scriptId: SCRIPT_UUID, revision: 1, expectedRevision: 1 }],
  ["profileArchivedReadOnly", "voice-vault-update", { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }],
  ["dialogueArchivedReadOnly", "voice-script-update", { vaultId: VAULT_UUID, scriptId: SCRIPT_UUID, revision: 1, expectedRevision: 1 }],
  ["profileActiveLimitReached", "voice-vault-create", { route: "/voice-studio" }],
  ["studioPrivateStorageLimitReached", "voice-vault-create", { route: "/voice-studio" }],
  ["defaultDirectionVersionLimitReached", "voice-vault-update", { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }],
  ["profileVersionLimitReached", "voice-vault-update", { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }],
  ["profileAlreadyActive", "voice-vault-restore", { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }],
  ["profileRestoreVersionNotFound", "voice-vault-restore-version", { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1, version: 1, targetVersion: 1, targetRevision: 1 }],
  ["profileVersionInvalid", "voice-vault-restore-version", { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1, version: 1, targetVersion: 1, targetRevision: 1 }],
  ["dialogueTemplatesQuotaInsufficient", "voice-vault-compose", { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }],
  ["dialoguePrivateLimitReached", "voice-script-create", { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }],
  ["dialogueVersionLimitReached", "voice-script-update", { vaultId: VAULT_UUID, scriptId: SCRIPT_UUID, revision: 1, expectedRevision: 1 }],
  ["dialogueAlreadyActive", "voice-script-restore", { vaultId: VAULT_UUID, scriptId: SCRIPT_UUID, revision: 1, expectedRevision: 1 }],
  ["profileActiveDialogueLimitReached", "voice-script-create", { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 }],
  ["dialogueRestoreVersionNotFound", "voice-script-restore-version", { vaultId: VAULT_UUID, scriptId: SCRIPT_UUID, revision: 1, expectedRevision: 1, version: 1, targetVersion: 1, targetRevision: 1 }],
  ["dialogueVersionInvalid", "voice-script-restore-version", { vaultId: VAULT_UUID, scriptId: SCRIPT_UUID, revision: 1, expectedRevision: 1, version: 1, targetVersion: 1, targetRevision: 1 }]
];

const OLD_KEYS = [
  ["feedback.cueReady", "Đã hiển thị bảng nhịp đọc.", "Reading timing guide is ready.", "已显示朗读节奏指南。"],
  ["feedback.cueUnavailable", "Chưa tải được bảng nhịp đọc. Hãy thử lại.", "Couldn't load the reading timing guide. Please try again.", "未能加载朗读节奏指南，请重试。"],
  ["feedback.cueSelectionInvalid", "Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.", "The profile or script is invalid. Please reload the page.", "档案或台词无效，请刷新页面。"],
  ["feedback.filtered", "Đã áp dụng bộ lọc.", "Filters applied.", "已应用筛选条件。"],
  ["feedback.all", "Đã hiển thị tất cả hồ sơ.", "Showing all profiles.", "已显示全部档案。"],
  ["feedback.page", "Đã tải trang hồ sơ.", "Profile page loaded.", "档案页已加载。"],
  ["feedback.refreshed", "Đã làm mới hồ sơ.", "Profiles refreshed.", "档案已刷新。"]
];
function validEnvelope(entry, msg) { return { message: msg, data: { ...entry.envelope(), provider_called: false, audio_created: false, execution: "local_deterministic_draft_only" } }; }
let baseSrc;
const getBaseSource = () => (baseSrc ??= execFileSync("git", ["show", "28f3f346046bcf038932d024758581d7c5c43c0d:static/portal/integration.js"], { cwd: fileURLToPath(new URL("..", import.meta.url)), encoding: "utf8", maxBuffer: 32 * 1024 * 1024 }));
const normHeaders = (hdr) => (hdr && typeof hdr.entries === "function" ? Object.fromEntries(hdr.entries()) : hdr ?? null);
const scrubKeys = (v, ks) => (typeof v === "string" ? (ks.has(v) ? "<IDEM_KEY>" : v) : Array.isArray(v) ? v.map((x) => scrubKeys(x, ks)) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, scrubKeys(x, ks)])) : v);
function nontextTrace(h) {
  const ks = new Set(h.acquires.map((a) => a?.key).filter((k) => typeof k === "string" && k.length > 0));
  if (h.apiCalls.length && h.acquires.length) assert.equal(h.apiCalls[0].body?.idempotency_key, h.acquires[0].key);
  return { apiCalls: h.apiCalls.map((c) => ({ method: c.method, path: c.path, headers: scrubKeys(normHeaders(c.headers), ks), body: scrubKeys(c.body, ks) })), busy: h.busy, hydrations: h.hydrations, redirects: h.redirects, pushStates: h.pushStates, merges: h.merges, acquires: scrubKeys(h.acquires, ks), releases: scrubKeys(h.releases, ks), discards: scrubKeys(h.discards, ks), events: h.events, toastKinds: h.toasts.map((t) => t.kind) };
}

test("1. 13 write actions x 3 locales localize backend literals and preserve || and untrimmed behavior", async () => {
  const h = createVoiceActionHarness();
  for (const loc of LOCALES) {
    h.setLocale(loc);
    for (const entry of WRITE_ACTIONS) {
      h.reset(); h.setApi({ response: validEnvelope(entry, byKey[entry.key].oldsource) });
      await h.run(entry.action, entry.detail);
      assert.equal(h.apiCalls.length, 1, `${entry.action} ${loc} apiCalls`);
      const call = h.apiCalls[0], hdr = normHeaders(call.headers) || {};
      assert.equal(call.method, entry.method, `${entry.action} write method`); assert.equal(call.path, entry.path, `${entry.action} path`);
      assert.equal(hdr["Content-Type"] ?? hdr["content-type"], "application/json", `${entry.action} Content-Type`);
      assert.equal(call.body.idempotency_key, h.acquires[0].key, `${entry.action} idempotency_key`);
      if (REV_ACTIONS.has(entry.action)) assert.equal(call.body.expected_revision, 1, `${entry.action} expected_revision`);
      if (TARGET_REV_ACTIONS.has(entry.action)) assert.equal(call.body.target_revision, 1, `${entry.action} target_revision`);
      if (entry.action === "voice-vault-create" || entry.action === "voice-vault-update") assert.equal(call.body.name, "Synthetic Voice Profile");
      if (entry.action === "voice-script-create" || entry.action === "voice-script-update") assert.equal(call.body.title, "Synthetic Script");
      assert.equal(h.toasts.length, 1); assert.notEqual(h.toasts[0].kind, "error");
      assert.equal(h.toasts[0].message, byKey[entry.key][loc], `${entry.action} ${loc} localized`);
      if (loc !== "vi") assert.notEqual(h.toasts[0].message, byKey[entry.key].vi, `${entry.action} ${loc} no VI leak`);
      const apiIdx = h.events.indexOf("api");
      assert.ok(apiIdx >= 0 && apiIdx < h.events.indexOf("toast"), `${entry.action} api before toast`);
      if (entry.action === "voice-vault-create") assert.ok(h.redirects.some((u) => u.includes(VAULT_UUID)), "create redirect");
      if (h.redirects.length > 0) assert.ok(apiIdx < h.events.indexOf("redirect"));
      if (h.hydrations.length > 0) assert.ok(apiIdx < h.events.indexOf(h.hydrations[0].fn));
      if (h.hydrations.length > 0 && h.redirects.length > 0) assert.ok(h.events.indexOf(h.hydrations[0].fn) < h.events.indexOf("redirect"));
      assert.deepEqual(h.busy.map((b) => b.active), [true, false], `${entry.action} busy toggle`);
    }
    for (const entry of WRITE_ACTIONS) for (const falsyMsg of [null, undefined, 0, false, ""]) {
      h.reset(); h.setApi({ response: validEnvelope(entry, falsyMsg) });
      await h.run(entry.action, entry.detail);
      assert.equal(h.toasts[0].message, byKey[entry.fb][loc], `${entry.action} ${loc} ${String(falsyMsg)} fallback`);
    }
  }
  h.setLocale("en");
  const objMsg = { toString() { return byKey.profileCreated.oldsource; } };
  for (const rawMsg of ["Custom backend msg", "   ", `  ${byKey.profileCreated.oldsource}  `]) {
    h.reset(); h.setApi({ response: validEnvelope(WRITE_ACTIONS[0], rawMsg) });
    await h.run("voice-vault-create", WRITE_ACTIONS[0].detail);
    assert.equal(h.toasts[0].message, rawMsg);
  }
  h.reset(); h.setApi({ response: validEnvelope(WRITE_ACTIONS[0], objMsg) });
  await h.run("voice-vault-create", WRITE_ACTIONS[0].detail);
  assert.notEqual(h.toasts[0].message, byKey.profileCreated.en);
  assert.equal(String(h.toasts[0].message), byKey.profileCreated.oldsource);
});

test("2a. BASE exposes no voiceStudioActionFeedbackText helper until app patch is applied", () => {
  const h = createVoiceActionHarness();
  assert.equal(typeof h.voiceStudioActionFeedbackText, "function", "voiceStudioActionFeedbackText must be defined");
});

test("2b. voiceStudioActionFeedbackText maps 44x3x18 finite actions and keeps identity for foreign and adversarial inputs", () => {
  const h = createVoiceActionHarness();
  assert.equal(typeof h.voiceStudioActionFeedbackText, "function");
  for (const loc of LOCALES) {
    h.setLocale(loc);
    for (const action of FINITE_ACTIONS) {
      for (const row of rows) {
        assert.equal(h.voiceStudioActionFeedbackText(action, row.oldsource), row[loc], `${action} ${loc} ${row.key}`);
      }
    }
  }
  h.setLocale("en");
  for (const foreign of ["voice-clone-submit", "voice-direction-compose", "video-studio-create", "payment-create", undefined, null, "", "tiktok-studio-create", "facebook-post-create", "media studio", " voice-vault-create", "voice-vault-create ", 0, {}, Symbol("act")]) {
    for (const row of rows) assert.equal(h.voiceStudioActionFeedbackText(foreign, row.oldsource), row.oldsource);
  }
  const objMsg = { toString() { return byKey.profileCreated.oldsource; } };
  const symMsg = Symbol("msg");
  for (const adv of ["TikTok draft saved.", "Facebook post queued.", "media studio", `prefix ${byKey.profileCreated.oldsource}`, `${byKey.profileCreated.oldsource} suffix`, ` ${byKey.profileCreated.oldsource}`, `${byKey.profileCreated.oldsource} `, byKey.profileCreated.oldsource.toLowerCase(), null, undefined, 0, 1, NaN, false, "", "   ", objMsg, symMsg]) {
    assert.ok(Object.is(h.voiceStudioActionFeedbackText("voice-vault-create", adv), adv));
  }
});

test("3a. portal-i18n.js catalogue has 44 exact keys across 3 locales and preserves 4 feedback + 3 cue keys", () => {
  assert.equal(rows.length, 44); assert.equal(new Set(rows.map((r) => r.key)).size, 44); assert.equal(new Set(rows.map((r) => r.oldsource)).size, 44);
  const expectedActionKeys = rows.map((r) => `customerVoiceStudio.feedback.action.${r.key}`).sort();
  const h = createVoiceActionHarness();
  for (const loc of LOCALES) {
    h.setLocale(loc);
    const locMsgs = h.i18n.messages?.[loc] || {};
    assert.deepEqual(Object.keys(locMsgs).filter((k) => k.startsWith("customerVoiceStudio.feedback.action.")).sort(), expectedActionKeys, `${loc} exact 44 keys`);
    for (const row of rows) {
      const k = `customerVoiceStudio.feedback.action.${row.key}`;
      assert.equal(locMsgs[k], row[loc]); assert.equal(h.i18n.has(k), true); assert.equal(h.i18n.t(k), row[loc]);
    }
    for (const [subKey, vi, en, zh] of OLD_KEYS) {
      const k = `customerVoiceStudio.${subKey}`, exp = loc === "vi" ? vi : loc === "en" ? en : zh;
      assert.equal(locMsgs[k], exp); assert.equal(h.i18n.has(k), true); assert.equal(h.i18n.t(k), exp);
    }
  }
  for (const site of h.feedbackCallSites) for (const loc of LOCALES) {
    h.setLocale(loc);
    const k = `customerVoiceStudio.feedback.${site.key}`, val = h.i18n.t(k);
    assert.equal(h.i18n.has(k), true); assert.ok(typeof val === "string" && val.length > 0 && val !== k);
  }
});

test("3b. voiceStudioFeedbackText falls back to VI fallback when i18n or t is missing or returns invalid values", () => {
  const h = createVoiceActionHarness();
  assert.equal(typeof h.voiceStudioActionFeedbackText, "function");
  const desc = Object.getOwnPropertyDescriptor(h.window, "TOANAASI18n");
  const fallback = "VI fallback text";
  try {
    h.setLocale("en");
    assert.equal(h.voiceStudioFeedbackText("action.missingKey", fallback), fallback);
    for (const broken of [undefined, {}, { t: (k) => k }, { t: () => "" }, { t: () => null }, { t: () => 42 }]) {
      Object.defineProperty(h.window, "TOANAASI18n", { value: broken, configurable: true, writable: true });
      assert.equal(h.voiceStudioFeedbackText("action.profileCreated", fallback), fallback);
      for (const row of rows) assert.equal(h.voiceStudioActionFeedbackText("voice-vault-create", row.oldsource), row.vi);
    }
  } finally {
    if (desc) Object.defineProperty(h.window, "TOANAASI18n", desc); else delete h.window.TOANAASI18n;
  }
});

test("4a. handleAction catch payload priority localizes 18 backend errors + sessionRequired and local guards before api", async () => {
  const h = createVoiceActionHarness();
  for (const loc of LOCALES) {
    h.setLocale(loc);
    h.reset();
    const sessErr = Object.assign(new Error("Ignored message"), { status: 401, payload: { message: byKey.sessionRequiredForProfiles.oldsource } });
    h.setApi({ error: sessErr }); h.setHydrateError(sessErr);
    await h.run("voice-studio-refresh", { route: "/voice-studio" });
    assert.equal(h.toasts[0]?.kind, "error");
    assert.equal(h.toasts[0]?.message, byKey.sessionRequiredForProfiles[loc]);
    h.setHydrateError(null);
    for (const [key, action, detail] of BACKEND_ERROR_CASES) {
      h.reset();
      h.setApi({ error: Object.assign(new Error("Ignored Error.message"), { status: 409, payload: { message: byKey[key].oldsource } }) });
      await h.run(action, detail);
      assert.equal(h.hydrations.length, 0); assert.equal(h.redirects.length, 0);
      assert.equal(h.toasts.length, 1); assert.equal(h.toasts[0].kind, "error");
      assert.equal(h.toasts[0].message, byKey[key][loc], `${key} ${loc}`);
      assert.equal(h.busy.at(-1)?.active, false);
    }
    const guards = [
      ["profileIdOrVersionInvalid", "voice-vault-update", { route: "/voice-studio", vaultId: "bad-id", revision: 0, expectedRevision: 0 }],
      ["profileRestoreVersionInvalid", "voice-vault-restore-version", { vaultId: VAULT_UUID, revision: 2, expectedRevision: 2, version: 0, targetVersion: 0, targetRevision: 0, restoreVersion: 0 }],
      ["dialogueIdOrVersionInvalid", "voice-script-update", { vaultId: VAULT_UUID, scriptId: "bad-script", revision: 0, expectedRevision: 0 }],
      ["dialogueRestoreVersionInvalid", "voice-script-restore-version", { vaultId: VAULT_UUID, scriptId: SCRIPT_UUID, revision: 2, expectedRevision: 2, version: 0, targetVersion: 0, targetRevision: 0, restoreVersion: 0 }]
    ];
    for (const [key, action, detail] of guards) {
      h.reset(); h.setApi({ response: {} });
      await h.run(action, detail);
      assert.equal(h.apiCalls.length, 0, `${key} no api`);
      assert.equal(h.toasts[0]?.kind, "error");
      assert.equal(h.toasts[0]?.message, byKey[key][loc], `${key} ${loc}`);
    }
  }
  h.setLocale("en");
  h.reset();
  h.setApi({ error: Object.assign(new Error("fallback err"), { status: 400, payload: { message: "Raw payload msg" } }) });
  await h.run("voice-vault-create", { route: "/voice-studio" });
  assert.equal(h.toasts[0].message, "Raw payload msg");
  h.reset();
  h.setApi({ error: Object.assign(new Error(byKey.profileNotFound.oldsource), { status: 404, payload: {} }) });
  await h.run("voice-vault-update", { vaultId: VAULT_UUID, revision: 1, expectedRevision: 1 });
  assert.equal(h.toasts[0].message, byKey.profileNotFound.en);
});

test("4b. voiceStudioMutation standalone preserves error identity and BASE ack/discard role", async () => {
  const h = createVoiceActionHarness();
  const statusErr = Object.assign(new Error("http err"), { status: 422, payload: { message: byKey.profileActiveLimitReached.oldsource } });
  h.setApi({ error: statusErr });
  await assert.rejects(() => h.voiceStudioMutation({ action: "voice-vault-create", route: "/voice-studio", scope: "s1", path: "/voice-studio/vaults", payload: {} }), (e) => e === statusErr);
  assert.equal(h.toasts.length, 0); assert.equal(h.releases.length, 1); assert.equal(h.discards.length, 1); assert.deepEqual(h.busy.map((b) => b.active), [true, false]);
  for (const err of [new Error("plain net error"), Object.assign(new Error("zero status"), { status: 0 })]) {
    h.reset(); h.setApi({ error: err });
    await assert.rejects(() => h.voiceStudioMutation({ action: "voice-vault-create", route: "/voice-studio", scope: "s2", path: "/voice-studio/vaults", payload: {} }), (e) => e === err);
    assert.equal(h.discards.length, 0); assert.equal(h.releases.length, 1); assert.deepEqual(h.busy.map((b) => b.active), [true, false]);
  }
  h.reset(); h.setApi({ response: { data: {} } });
  const localErr = new Error("invalid receipt");
  await assert.rejects(() => h.voiceStudioMutation({ action: "voice-vault-create", route: "/voice-studio", scope: "s3", path: "/voice-studio/vaults", payload: {}, onSuccess: () => { throw localErr; } }), (e) => e === localErr);
  assert.equal(h.discards.length, 0, "catch resets ack from error.status");
  assert.equal(h.releases.length, 1); assert.deepEqual(h.busy.map((b) => b.active), [true, false]);
});

test("5a. invalid receipt and safety flags in 13 writes and busy acquire false localize and abort cleanly", async () => {
  const h = createVoiceActionHarness();
  for (const loc of LOCALES) {
    h.setLocale(loc);
    for (const entry of WRITE_ACTIONS) for (const badEnv of [
      { message: byKey[entry.key].oldsource, data: { ...entry.envelope(), provider_called: true, audio_created: false, execution: "local_deterministic_draft_only" } },
      { message: byKey[entry.key].oldsource, data: { ...entry.envelope(), provider_called: false, audio_created: true, execution: "local_deterministic_draft_only" } },
      ...(["voice-vault-update", "voice-script-update"].includes(entry.action) ? [] : [{ message: byKey[entry.key].oldsource, data: { provider_called: false, audio_created: false, execution: "local_deterministic_draft_only" } }]),
      {}
    ]) {
      h.reset(); h.setApi({ response: badEnv });
      await h.run(entry.action, entry.detail);
      assert.equal(h.apiCalls.length, 1); assert.equal(h.hydrations.length, 0); assert.equal(h.redirects.length, 0);
      assert.equal(h.discards.length, 0); assert.equal(h.releases.length, 1); assert.equal(h.busy.at(-1)?.active, false);
      assert.equal(h.toasts.length, 1); assert.equal(h.toasts[0].kind, "error");
      assert.equal(h.toasts[0].message, byKey[entry.bad][loc], `${entry.action} ${loc} invalid receipt`);
    }
    for (const [action, key, receipt] of [["voice-vault-duplicate", "profileDuplicateInvalid", { vault: { id: "invalid" } }], ["voice-script-duplicate", "dialogueDuplicateInvalid", { script: { id: "invalid", vault_id: VAULT_UUID } }]]) {
      const entry = WRITE_ACTIONS.find((item) => item.action === action);
      h.reset(); h.setApi({ response: { data: { ...receipt, provider_called: false, audio_created: false } } });
      await h.run(action, entry.detail);
      assert.equal(h.apiCalls.length, 1); assert.equal(h.hydrations.length, 0); assert.equal(h.redirects.length, 0);
      assert.deepEqual(h.toasts, [{ message: byKey[key][loc], kind: "error" }]);
    }
    h.setAcquireNull(true);
    for (const entry of WRITE_ACTIONS) {
      h.reset(); await h.run(entry.action, entry.detail);
      assert.equal(h.apiCalls.length, 0); assert.equal(h.busy.length, 0); assert.equal(h.hydrations.length, 0); assert.equal(h.redirects.length, 0);
      assert.equal(h.toasts.length, 1); assert.equal(h.toasts[0].kind, "error");
      assert.equal(h.toasts[0].message, byKey.actionPendingConfirmation[loc], `${entry.action} ${loc} busy`);
    }
    h.setAcquireNull(false);
  }
});

test("5b. foreign actions bypass Voice mapper, unknown shows error toast, music catch localizes permission error, and catch guards 18 actions", async () => {
  const h = createVoiceActionHarness(), baseH = createVoiceActionHarness({ integrationSource: getBaseSource() }), musicMsgs = {};
  await h.run("unknown-foreign-action", { route: "/music" });
  assert.equal(h.apiCalls.length, 0); assert.equal(h.hydrations.length, 0); assert.equal(h.redirects.length, 0); assert.equal(h.mapperCalls.length, 0);
  assert.equal(h.toasts.length, 1); assert.equal(h.toasts[0].kind, "error"); assert.ok(typeof h.toasts[0].message === "string" && h.toasts[0].message.length > 0);
  for (const loc of LOCALES) {
    h.setLocale(loc); baseH.setLocale(loc); h.reset(); baseH.reset();
    await h.run("music-library-refresh", { route: "/music/library" }); await baseH.run("music-library-refresh", { route: "/music/library" });
    assert.equal(h.apiCalls.length, 0); assert.equal(h.mapperCalls.length, 0); assert.equal(h.hydrations.length, 0); assert.equal(h.redirects.length, 0);
    assert.equal(h.toasts.length, 1); assert.equal(h.toasts[0].kind, "error");
    const msg = h.toasts[0].message;
    assert.ok(typeof msg === "string" && msg.length > 0 && !/^[a-zA-Z0-9_]+\.[a-zA-Z0-9_.]+$/.test(msg));
    assert.equal(msg, baseH.toasts[0]?.message, `${loc} music catch matches BASE`);
    musicMsgs[loc] = msg;
  }
  assert.notEqual(musicMsgs.en, musicMsgs.vi); assert.notEqual(musicMsgs.zh, musicMsgs.vi);
  const catchPart = h.handleActionSrc.slice(h.handleActionSrc.lastIndexOf("catch"));
  const m = /\[\s*([^\]]+)\s*\]\.includes\(\s*action\s*\)\s*\?\s*voiceStudioActionFeedbackText\(\s*action\s*,\s*errorMessage\s*\)/.exec(catchPart);
  assert.ok(m, "catch must guard voiceStudioActionFeedbackText with 18-action array literal");
  const guarded = [...m[1].matchAll(/["']([^"']+)["']/g)].map((x) => x[1]).sort();
  assert.deepEqual(guarded, [...FINITE_ACTIONS].sort());
});

test("6. git BASE vs physical integration nontext trace parity across 13 writes x 4 scenarios", async () => {
  const h = createVoiceActionHarness(), baseH = createVoiceActionHarness({ integrationSource: getBaseSource() });
  for (const loc of LOCALES) {
    h.setLocale(loc); baseH.setLocale(loc);
    for (const entry of WRITE_ACTIONS) {
      const errCase = BACKEND_ERROR_CASES.find(([, a]) => a === entry.action), errKey = errCase ? errCase[0] : "profileNotFound";
      const rejErr = Object.assign(new Error("Ignored"), { status: 409, payload: { message: byKey[errKey].oldsource } });
      const badResp = { message: byKey[entry.key].oldsource, data: { ...entry.envelope(), provider_called: true, audio_created: false, execution: "local_deterministic_draft_only" } };
      for (const [label, expectedMsg, setup] of [
        ["success", byKey[entry.key][loc], () => { const r = validEnvelope(entry, byKey[entry.key].oldsource); h.setApi({ response: r }); baseH.setApi({ response: r }); }],
        ["invalid", byKey[entry.bad][loc], () => { h.setApi({ response: badResp }); baseH.setApi({ response: badResp }); }],
        ["reject", byKey[errKey][loc], () => { h.setApi({ error: rejErr }); baseH.setApi({ error: rejErr }); }],
        ["busy", byKey.actionPendingConfirmation[loc], () => { h.setAcquireNull(true); baseH.setAcquireNull(true); }]
      ]) {
        h.reset(); baseH.reset(); h.setAcquireNull(false); baseH.setAcquireNull(false); setup();
        await h.run(entry.action, entry.detail); await baseH.run(entry.action, entry.detail);
        const candTrace = nontextTrace(h), baseTrace = nontextTrace(baseH);
        if (entry.action === "voice-vault-duplicate" && label === "success") {
          const targetRoute = `/voice-studio/${NEW_VAULT_UUID}`;
          for (const k of ["apiCalls", "busy", "acquires", "releases", "discards", "toastKinds"]) {
            assert.deepEqual(candTrace[k], baseTrace[k], `${entry.action} ${loc} ${label} ${k}`);
          }
          assert.deepEqual(candTrace.redirects, [], `${entry.action} ${loc} ${label} no assign`);
          assert.deepEqual(candTrace.hydrations, [{ fn: "hydrateVoiceStudio", args: [] }, { fn: "hydrateVoiceVault", args: [NEW_VAULT_UUID] }], `${entry.action} ${loc} ${label} hydrations`);
          assert.deepEqual(candTrace.pushStates, [{ state: {}, title: "", url: targetRoute, path: targetRoute }], `${entry.action} ${loc} ${label} pushStates`);
          assert.deepEqual(candTrace.merges, [{ path: targetRoute, title: "TOAN AAS", voiceVaultDetail: {}, voiceCueSheet: {}, voiceStudioReadState: "loading", pageStates: { [targetRoute]: "loading" } }], `${entry.action} ${loc} ${label} merges`);
          assert.deepEqual(candTrace.events, ["api", "hydrateVoiceStudio", "pushState", "merge", "hydrateVoiceVault", "toast"], `${entry.action} ${loc} ${label} events`);
          const after = h.base();
          assert.equal(h.window.location.pathname, targetRoute, `${entry.action} ${loc} ${label} pathname`);
          assert.equal(after.path, targetRoute, `${entry.action} ${loc} ${label} base path`);
          assert.equal(after.voiceStudioEnabled, true, `${entry.action} ${loc} ${label} voiceStudioEnabled`);
          assert.equal(after.capabilities?.["voice-studio-view"], true, `${entry.action} ${loc} ${label} view cap`);
          assert.equal(after.session?.authenticated, true, `${entry.action} ${loc} ${label} signed session`);
          assert.equal(after.voiceStudioReadState, "ready", `${entry.action} ${loc} ${label} ready`);
          assert.equal(after.voiceVaultDetail?.vault?.id, NEW_VAULT_UUID, `${entry.action} ${loc} ${label} detail vault id`);
          assert.equal(after.pageStates?.[targetRoute], "ready", `${entry.action} ${loc} ${label} route ready`);
          assert.deepEqual(baseTrace.redirects, [targetRoute], `${entry.action} ${loc} ${label} base redirect`);
          assert.deepEqual(baseTrace.pushStates, [], `${entry.action} ${loc} ${label} base pushStates`);
          assert.deepEqual(baseTrace.merges, [], `${entry.action} ${loc} ${label} base merges`);
          assert.ok(baseTrace.events.includes("redirect") && !baseTrace.events.includes("pushState") && !baseTrace.events.includes("merge") && !baseTrace.events.includes("hydrateVoiceVault"), `${entry.action} ${loc} ${label} base events`);
          assert.notDeepEqual(candTrace.events, baseTrace.events, `${entry.action} ${loc} ${label} old/new distinct`);
        } else {
          assert.deepEqual(candTrace, baseTrace, `${entry.action} ${loc} ${label} trace`);
        }
        assert.equal(h.toasts[0]?.message, expectedMsg, `${entry.action} ${loc} ${label} message`);
      }
      h.setAcquireNull(false); baseH.setAcquireNull(false);
    }
  }
});
