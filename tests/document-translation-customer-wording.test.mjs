import test from "node:test";
import assert from "node:assert/strict";
import {
  documentTranslationRuntime as runtime, documentTranslationRoute as route,
  customerDocumentText as customer, plainDocumentText as plain,
  documentEscape as escape, documentTranslationControls as controls
} from "./helpers/document-translation-runtime.mjs";

// Catches wrong-language instructions and leaked implementation explanations,
// while checking the actual physical renderer's controls and data against BASE.
const feature = "documents_translate";
const draftId = "11111111-1111-4111-8111-111111111111";
const trackingId = "DOC-20261129-SYNTHETIC";
const clone = value => structuredClone(value);
const enabled = () => ({
  session: {authenticated: true, csrfReady: true, csrfToken: "synthetic-only"},
  bridge: {available: true, csrfReady: true, featureExecutionAvailable: true, featureExecutionFeatures: [feature]},
  capabilities: {"feature-draft": true, "feature-confirm": true, "workspace-draft-save": true},
  workspaceDraftFeatures: [feature], catalog: [{key: feature, route}]
});
const draftOnly = () => ({...enabled(), bridge: {available: false, csrfReady: false,
  featureExecutionAvailable: false, featureExecutionFeatures: []}});
const input = () => ({target_language: "en", notes: customer, upload_ids: ["synthetic-upload"]});
const draftFlow = () => ({feature, phase: "draft", status: "draft", input: input(), data: {
  draft: {available: true, source: customer, content: {title: customer, target_language: customer,
    notes: customer, ready: true, missing: [], choices: [customer], unknown_customer_field: customer,
    nested: {note: customer, ready: false}}}
}});
const estimateFlow = () => ({feature, phase: "estimate", status: "awaiting_confirm", input: input(),
  estimateFingerprint: "synthetic-fingerprint", webQuoteReceipt: "synthetic_receipt_".repeat(3),
  data: {estimate: {available: true, content: {estimated_xu: 12, cost_xu: 12, output_format: "PDF", notes: customer}}}});
function withFlow(flow, raw = enabled()) {return {...raw, featureFlows: {[route]: flow}};}
const cases = [
  ["default", {}],
  ["draft-new", draftOnly()],
  ["draft-update", draftOnly(), draftId],
  ["enabled", enabled()],
  ["enabled-update", enabled(), draftId],
  ["staged-draft", withFlow(draftFlow())],
  ["estimate", withFlow(estimateFlow())],
  ["estimate-waiting", withFlow(estimateFlow(), {...enabled(), bridge: {available: true, csrfReady: true}})],
  ["selection-required", withFlow({...estimateFlow(), data: {estimate: {available: true, tier_required: true, content: {choices: [customer]}}}})],
  ["unavailable-reason", withFlow({...draftFlow(), data: {draft: {available: false, reason: customer}}})],
  ["unavailable-fallback", withFlow({...draftFlow(), data: {draft: {available: false}}})],
  ["suggestions", withFlow({...draftFlow(), data: {draft: {available: true, content: {
    title: customer, suggestions: [{prompt: customer, mood: customer, tempo: customer, instrument: customer,
      duration: customer, vocal: customer, use_case: customer}, {name: customer, prompt: customer}]}}}})],
  ["tracking-valid", withFlow({feature, phase: "confirm", status: "processing", message: customer,
    input: input(), data: {tracking: {id: trackingId, status: "processing", feature}}})],
  ["tracking-missing", withFlow({feature, phase: "confirm", status: "processing", input: input(), data: {}})],
  ["tracking-invalid", withFlow({feature, phase: "confirm", status: "processing", input: input(),
    data: {tracking: {id: trackingId, status: "processing", feature: "different_feature"}}})],
  ...["ready", "empty", "error", "failed", "queued", "processing", "draft", "awaiting_confirm",
    "completed", "failed_no_charge", "cancelled", "refunded", "read_only", "disabled", "guarded"]
    .map(status => ["state-" + status, {...draftOnly(), pageStates: {[route]: status}}]),
  ["telegram", {...draftOnly(), telegramConnection: {bot_chat_url: "https://t.me/toanaas_bot"}}]
];
const technical = /\b(?:QA|CSRF|UUID|API|metadata|workflow|backend|provider|engine|integration|authoring|companion|adapter|canonical|staging|quote|idempotency|ownership|capability|FastAPI|server-side|Web-native|Web-owned|signed session|custom event|UI|job|brief)\b/i;
const viEnglish = /\b(?:media|studio|output|input|draft|planning|delivery|request|source|tempo|mood|form|text|server|browser|token|session|charge|refund|project|document)\b/i;
function fixedText(html) {
  return html.split(escape(customer)).join("CUSTOMER")
    .replace(/(<option\b[^>]*value="(?!auto")[^"]+"[^>]*>)[^<]*(<\/option>)/g, "$1LANGUAGE$2");
}
function natural(html, locale) {
  const fixed = fixedText(html);
  const text = plain(fixed) + " " + [...fixed.matchAll(/\b(?:placeholder|aria-label|title|data-portal-confirm)="([^"]*)"/g)].map(m => m[1]).join(" ");
  assert.equal(text.match(technical)?.[0] ?? null, null, "Customer guidance must not expose implementation wording");
  if (locale === "vi") assert.equal(text.match(viEnglish)?.[0] ?? null, null, "Vietnamese guidance must not mix common English words");
  if (locale === "en") assert.equal(text.match(/[À-ỹĐđ]|\p{Script=Han}/u)?.[0] ?? null, null, "English guidance must not contain Vietnamese or Chinese instructions");
  if (locale === "zh") {
    assert.match(text, /\p{Script=Han}/u);
    assert.equal(text.match(/[À-ỹĐđ]/u)?.[0] ?? null, null, "Chinese guidance must not contain Vietnamese instructions");
  }
}
function reachability(html, name) {
  const actions = [...html.matchAll(/data-portal-action="([^"]+)"/g)].map(m => m[1]);
  if (name.startsWith("draft-")) assert.ok(actions.includes(name === "draft-update" ? "workspace-draft-update" : "workspace-draft-save"));
  if (name === "enabled") assert.ok(actions.includes("feature-draft"));
  if (name === "staged-draft") {
    assert.ok(actions.includes("feature-estimate"));
    assert.match(html, /id="portal-field-document-staged"/);
  }
  if (name === "estimate") assert.ok(actions.includes("feature-confirm"));
  if (name === "estimate-waiting") {assert.ok(!actions.includes("feature-confirm")); assert.match(html, /role="status"/);}
  if (name === "selection-required") {assert.ok(actions.includes("feature-estimate")); assert.ok(!actions.includes("feature-confirm"));}
  if (name === "tracking-valid") assert.ok(html.includes('href="/jobs/' + trackingId + '"'));
  if (name === "tracking-missing" || name === "tracking-invalid") {
    assert.ok(html.includes('href="/jobs"')); assert.ok(!html.includes('href="/jobs/' + trackingId + '"'));
  }
  if (name === "telegram") {
    assert.ok(html.includes('href="https://t.me/toanaas_bot"'));
    assert.ok(html.includes('data-copy-text="/doc_tools"'));
  }
  if (name === "suggestions") assert.match(html, /portal-suggestion-card/);
}
for (const locale of ["vi", "en", "zh"]) {
  for (const [name, raw, savedId = ""] of cases) {
    test(`${locale}/${name}: natural customer wording, identical controls and untouched data`, () => {
      const oldApp = runtime(locale, {baseline: true, draftId: savedId}), nowApp = runtime(locale, {draftId: savedId});
      const before = oldApp.render(clone(raw)), after = nowApp.render(raw);
      reachability(before.html, name);
      reachability(after.html, name);
      assert.deepEqual(after.context, before.context, "Normalized business and customer data stay exact");
      assert.deepEqual(controls(after.html), controls(before.html), "Controls, rules, values, actions and destinations stay exact");
      assert.equal(after.html.split(escape(customer)).length, before.html.split(escape(customer)).length,
        "Every displayed customer value, including repeated source/reason/message/nested values, stays visible");
      if (name === "staged-draft") assert.ok(after.html.includes("unknown customer field"),
        "Unknown result keys keep their existing display fallback");
      assert.ok(!after.html.includes("<img src=x"));
      assert.deepEqual(nowApp.network, []);
      natural(after.html, locale);
      if (name === "default") assert.ok(!after.html.includes('portal-summary-key'), "Remove the non-actionable operational summary, not the form");
    });
  }
  for (const other of ["/voice/tts", "/image/create", "/music/create", "/video/create"]) {
    test(`${locale}/${other}: protected neighboring page stays byte-identical`, () => {
      const raw = {profile: {locale, displayName: "CustomerName"}};
      const before = runtime(locale, {baseline: true, route: other}).render(raw);
      const after = runtime(locale, {route: other}).render(raw);
      assert.equal(after.html, before.html);
      assert.deepEqual(after.context, before.context);
    });
  }
}
test("new dictionary is finite, complete and does not rewrite previous messages", () => {
  const old = runtime("vi", {baseline: true}).messages, now = runtime("vi").messages;
  const keys = Object.keys(now.vi).filter(key => !Object.hasOwn(old.vi, key));
  assert.ok(keys.length > 0);
  assert.ok(keys.every(key => key.startsWith("docTranslate.")));
  for (const locale of ["vi", "en", "zh"]) {
    for (const [key, value] of Object.entries(old[locale])) assert.equal(now[locale][key], value, key);
    assert.deepEqual(Object.keys(now[locale]).filter(key => !Object.hasOwn(old[locale], key)), keys);
    for (const key of keys) assert.equal(typeof now[locale][key], "string", key);
  }
});
