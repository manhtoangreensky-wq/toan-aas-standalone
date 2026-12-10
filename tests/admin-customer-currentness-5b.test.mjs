import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const integrationSrc = fs.readFileSync(path.join(ROOT, "static", "portal", "integration.js"), "utf8");
const portalSrc = fs.readFileSync(path.join(ROOT, "static", "portal", "portal.js"), "utf8");
const ID_A = "a0000001-1111-4111-8111-000000000001";
const ID_B = "b0000002-2222-4222-8222-000000000002";

function scanBracedEnd(src, openIdx) {
  let depth = 0, q = "", tpl = [];
  for (let i = openIdx; i < src.length; i += 1) {
    const ch = src[i], nx = src[i + 1];
    if (q === "//") { if (ch === "\n") q = ""; continue; }
    if (q === "/*") { if (ch === "*" && nx === "/") { q = ""; i += 1; } continue; }
    if (q) {
      if (ch === "\\") { i += 1; continue; }
      if (q === "`" && ch === "$" && nx === "{") { tpl.push(depth); q = ""; depth += 1; i += 1; continue; }
      if (ch === q) q = "";
      continue;
    }
    if (ch === "/" && (nx === "/" || nx === "*")) { q = ch + nx; i += 1; continue; }
    if (ch === "'" || ch === '"' || ch === "`") { q = ch; continue; }
    if (ch === "{") depth += 1;
    else if (ch === "}" && --depth === 0) return i + 1;
    else if (ch === "}" && tpl.length && depth === tpl[tpl.length - 1]) { tpl.pop(); q = "`"; }
  }
  throw new Error("Unclosed brace block");
}

const extractFn = (src, sig) => { const s = src.indexOf(sig); assert.ok(s >= 0, sig); return src.slice(s, scanBracedEnd(src, src.indexOf("{", s))); };

function extractSessionCleanup(src) {
  const start = src.indexOf("++adminCustomerDirectorySessionEpoch;");
  const ifIdx = src.indexOf("if (window.TOANAASAdminCustomerDirectory)", start);
  assert.ok(start >= 0 && ifIdx >= 0, "Missing session reset block");
  let end = scanBracedEnd(src, src.indexOf("{", ifIdx));
  const elseMatch = src.slice(end).match(/^\s*else\b/);
  if (elseMatch) end = scanBracedEnd(src, src.indexOf("{", end + elseMatch[0].length));
  return src.slice(start, end);
}

function loadActualDirectoryModule() {
  const dir = path.join(ROOT, "static", "portal");
  for (const name of fs.readdirSync(dir).sort()) {
    if (!name.endsWith(".js") || name === "portal.js" || name === "integration.js") continue;
    const src = fs.readFileSync(path.join(dir, name), "utf8");
    if (!/TOANAASAdminCustomerDirectory["']?\s*[:=]/.test(src)) continue;
    const box = { console, URL, URLSearchParams };
    box.window = box; box.globalThis = box; box.self = box;
    try { vm.runInNewContext(src, box, { filename: name }); } catch (_) {}
    if (box.TOANAASAdminCustomerDirectory?.accountIdFromPath) return box.TOANAASAdminCustomerDirectory;
  }
  return null;
}

const actualMod = loadActualDirectoryModule();
const makeIntegrationMod = () => ({
  emptyState: () => (actualMod?.emptyState ? actualMod.emptyState() : { items: [], customer: null, crm: null, filters: { q: "", status: "all" }, pagination: { limit: 25, offset: 0, returned: 0, has_more: false, next_offset: null }, readState: "idle", error: "" }),
  accountIdFromPath: (p) => (actualMod?.accountIdFromPath ? actualMod.accountIdFromPath(p) : (String(p || "").split(/[?#]/)[0].match(/^\/admin\/customers\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/?$/i)?.[1]?.toLowerCase() || null)),
  normalizeDetail: (d) => (d?.customer && typeof d.customer.id === "string" ? { customer: { ...d.customer, id: d.customer.id.toLowerCase() } } : null)
});

function createHarness({ modObj, initialPath = `/admin/customers/${ID_A}`, initialState = {} } = {}) {
  const state = { session: { authenticated: true }, adminCustomerDirectory: modObj ? modObj.emptyState() : null, adminCustomerCreateOpen: false, adminCustomerSafetyModal: null, pageStates: {}, ...initialState };
  let currentPath = initialPath;
  const mergeCalls = [], pending = new Map();
  const ctx = {
    window: modObj ? { TOANAASAdminCustomerDirectory: modObj } : {}, base: () => state,
    merge: (patch) => { mergeCalls.push(patch); Object.assign(state, patch); }, currentPortalPath: () => currentPath,
    isNativeAdminCustomerDirectoryPath: (p) => p === "/admin/customers" || p.startsWith("/admin/customers/"),
    adminCustomerDirectoryFeedback: (_vi, en) => en,
    api: (reqPath) => new Promise((resolve, reject) => { const q = pending.get(reqPath) || []; q.push({ resolve, reject }); pending.set(reqPath, q); })
  };
  vm.runInNewContext([
    "let adminCustomerDirectorySessionEpoch = 1, adminCustomerDirectoryListHydrationEpoch = 2, adminCustomerDirectoryDetailHydrationEpoch = 3;",
    extractFn(integrationSrc, "function resetAdminCustomerDirectoryProjection("),
    extractFn(integrationSrc, "function adminCustomerDirectoryRequestIsCurrent("),
    extractFn(integrationSrc, "async function hydrateAdminCustomerDirectory("),
    "function __runSessionCleanup() {", extractSessionCleanup(integrationSrc), "}",
    "function __epochs() { return { session: adminCustomerDirectorySessionEpoch, list: adminCustomerDirectoryListHydrationEpoch, detail: adminCustomerDirectoryDetailHydrationEpoch }; }"
  ].join("\n"), ctx, { filename: "integration-harness.js" });
  const settle = async (reqPath, ok, val) => {
    const q = pending.get(reqPath);
    assert.ok(q?.length, `Missing pending api(${reqPath})`);
    (ok ? q.shift().resolve : q.shift().reject)(val);
    await new Promise((r) => setImmediate(r));
  };
  return { state, mergeCalls, setPath: (p) => { currentPath = p; }, epochs: () => ctx.__epochs(), runSessionCleanup: () => ctx.__runSessionCleanup(), hydrate: (p) => ctx.hydrateAdminCustomerDirectory(p), resolveApi: (p, v) => settle(p, true, v), rejectApi: (p, e) => settle(p, false, e) };
}

function compileModalProjection(modObj) {
  const nb = portalSrc.indexOf("function normalizeBootstrap");
  const start = portalSrc.indexOf("adminCustomerSafetyModal:", nb);
  const pricing = portalSrc.indexOf("pricingCatalog:", start);
  assert.ok(nb >= 0 && start >= 0 && pricing > start, "Missing adminCustomerSafetyModal..pricingCatalog anchor");
  const iifeStart = portalSrc.indexOf("(() =>", start);
  const bodyOpen = portalSrc.indexOf("{", iifeStart);
  assert.ok(iifeStart > start && bodyOpen > iifeStart && bodyOpen < pricing, "Missing adminCustomerSafetyModal IIFE anchor");
  assert.match(portalSrc.slice(start + "adminCustomerSafetyModal:".length, bodyOpen), /^\s*\(\(\)\s*=>\s*$/, "Unexpected adminCustomerSafetyModal IIFE header");
  const bodyEnd = scanBracedEnd(portalSrc, bodyOpen);
  assert.equal(portalSrc.slice(bodyEnd, bodyEnd + 3), ")()", "Missing adminCustomerSafetyModal closing )()");
  assert.ok(bodyEnd + 3 < pricing, "Unexpected adminCustomerSafetyModal trailing anchor");
  const iife = portalSrc.slice(iifeStart, bodyEnd + 3);
  const normalizePath = (p) => { const c = String(p || "/").split(/[?#]/)[0].trim() || "/"; const s = c.startsWith("/") ? c : `/${c}`; return s.length > 1 ? s.replace(/\/+$/, "") : "/"; };
  return vm.runInNewContext(`(function (source) { return ${iife}; })`, { normalizePath, window: modObj ? { TOANAASAdminCustomerDirectory: modObj } : {} }, { filename: "portal-modal-projection.js" });
}

test("detail race: session invalidation before CRM resolves returns null and 0 old merges", async () => {
  const h = createHarness({ modObj: makeIntegrationMod(), initialState: { adminCustomerCreateOpen: true, adminCustomerSafetyModal: { mode: "ban", accountId: ID_A } } });
  const pOld = h.hydrate(`/admin/customers/${ID_A}`);
  assert.equal(h.state.adminCustomerCreateOpen, false); assert.equal(h.state.adminCustomerSafetyModal, null);
  await h.resolveApi(`/admin/customers/${ID_A}`, { status: "read_only", data: { customer: { id: ID_A, name: "Customer A" } } });
  h.runSessionCleanup();
  const mergesAfterCleanup = h.mergeCalls.length;
  await h.resolveApi(`/admin/customers/${ID_A}/crm`, { data: { tier: "stale-gold" } });
  assert.equal(await pOld, null);
  assert.equal(h.mergeCalls.length, mergesAfterCleanup);
  assert.equal(h.state.adminCustomerDirectory.customer, null);
});

test("detail race: route change before CRM rejects returns null and 0 old merges", async () => {
  const h = createHarness({ modObj: makeIntegrationMod() });
  const pOld = h.hydrate(`/admin/customers/${ID_A}`);
  await h.resolveApi(`/admin/customers/${ID_A}`, { status: "read_only", data: { customer: { id: ID_A, name: "Customer A" } } });
  const mergesBefore = h.mergeCalls.length;
  h.setPath("/admin/customers");
  await h.rejectApi(`/admin/customers/${ID_A}/crm`, new Error("crm network error"));
  assert.equal(await pOld, null);
  assert.equal(h.mergeCalls.length, mergesBefore);
});

test("detail race: successor before old CRM resolves/rejects drops old merges while current B merges exact customer/crm", async () => {
  const h = createHarness({ modObj: makeIntegrationMod() });
  const pOldResolve = h.hydrate(`/admin/customers/${ID_A}`);
  await h.resolveApi(`/admin/customers/${ID_A}`, { status: "read_only", data: { customer: { id: ID_A, name: "Customer A" } } });
  h.setPath(`/admin/customers/${ID_B}`);
  const pOldReject = h.hydrate(`/admin/customers/${ID_B}`);
  await h.resolveApi(`/admin/customers/${ID_B}`, { status: "read_only", data: { customer: { id: ID_B, name: "Customer B Old" } } });
  const pCurr = h.hydrate(`/admin/customers/${ID_B}`);
  const mergesAfterLoading = h.mergeCalls.length;
  await h.resolveApi(`/admin/customers/${ID_A}/crm`, { data: { note: "stale-a" } });
  await h.rejectApi(`/admin/customers/${ID_B}/crm`, new Error("stale-b-crm-fail"));
  assert.equal(await pOldResolve, null); assert.equal(await pOldReject, null);
  assert.equal(h.mergeCalls.length, mergesAfterLoading);
  await h.resolveApi(`/admin/customers/${ID_B}`, { status: "read_only", data: { customer: { id: ID_B, name: "Customer B Current" } } });
  await h.resolveApi(`/admin/customers/${ID_B}/crm`, { data: { notes: ["fresh-b"], count: 3 } });
  assert.deepEqual(await pCurr, { customer: { id: ID_B, name: "Customer B Current" } });
  assert.deepEqual(h.state.adminCustomerDirectory.customer, { id: ID_B, name: "Customer B Current" });
  assert.deepEqual(h.state.adminCustomerDirectory.crm, { notes: ["fresh-b"], count: 3 });
  assert.equal(h.state.adminCustomerDirectory.readState, "ready");
  assert.equal(h.state.pageStates[`/admin/customers/${ID_B}`], "read_only");
});

test("session cleanup increments 3 counters, empties data/closes modals with module, closes flags without fabricating data when absent", () => {
  const mod = makeIntegrationMod();
  const h1 = createHarness({ modObj: mod, initialState: { adminCustomerDirectory: { items: [{ id: ID_A }], customer: { id: ID_A }, readState: "ready", error: "" }, adminCustomerCreateOpen: true, adminCustomerSafetyModal: { mode: "ban", accountId: ID_A }, unrelatedDomain: "keep" } });
  h1.runSessionCleanup();
  assert.deepEqual({ ...h1.epochs() }, { session: 2, list: 3, detail: 4 });
  assert.deepEqual(h1.state.adminCustomerDirectory, mod.emptyState());
  assert.equal(h1.state.adminCustomerCreateOpen, false); assert.equal(h1.state.adminCustomerSafetyModal, null);
  assert.equal(h1.state.unrelatedDomain, "keep");
  const h2 = createHarness({ modObj: null, initialState: { adminCustomerDirectory: { sentinel: "preserved" }, adminCustomerCreateOpen: true, adminCustomerSafetyModal: { mode: "unban", accountId: ID_A } } });
  h2.runSessionCleanup();
  assert.deepEqual({ ...h2.epochs() }, { session: 2, list: 3, detail: 4 });
  assert.equal(h2.state.adminCustomerCreateOpen, false); assert.equal(h2.state.adminCustomerSafetyModal, null);
  assert.deepEqual(h2.state.adminCustomerDirectory, { sentinel: "preserved" });
  assert.deepEqual(Object.keys(h2.mergeCalls.at(-1)).sort(), ["adminCustomerCreateOpen", "adminCustomerSafetyModal"]);
});

test("portal.js adminCustomerSafetyModal projection keeps valid current A and rejects mismatched/loading/invalid/missing module", () => {
  const project = compileModalProjection(makeIntegrationMod());
  assert.deepEqual({ ...project({ path: `/admin/customers/${ID_A}`, adminCustomerSafetyModal: { mode: "ban", accountId: ID_A }, adminCustomerDirectory: { readState: "ready", customer: { id: ID_A.toUpperCase() } } }) }, { mode: "ban", accountId: ID_A });
  assert.equal(project({ path: `/admin/customers/${ID_A}`, adminCustomerSafetyModal: { mode: "ban", accountId: ID_A }, adminCustomerDirectory: { readState: "ready", customer: { id: ID_B } } }), null);
  assert.equal(project({ path: `/admin/customers/${ID_B}`, adminCustomerSafetyModal: { mode: "ban", accountId: ID_A }, adminCustomerDirectory: { readState: "ready", customer: { id: ID_A } } }), null);
  assert.equal(project({ path: `/admin/customers/${ID_A}`, adminCustomerSafetyModal: { mode: "unban", accountId: ID_A }, adminCustomerDirectory: { readState: "loading", customer: { id: ID_A } } }), null);
  assert.equal(project({ path: `/admin/customers/${ID_A}`, adminCustomerSafetyModal: { mode: "unban", accountId: ID_A }, adminCustomerDirectory: { readState: "ready", customer: null } }), null);
  assert.equal(project({ path: "/admin/customers/not-a-uuid", adminCustomerSafetyModal: { mode: "ban", accountId: "not-a-uuid" }, adminCustomerDirectory: { readState: "ready", customer: { id: "not-a-uuid" } } }), null);
  assert.equal(compileModalProjection(null)({ path: `/admin/customers/${ID_A}`, adminCustomerSafetyModal: { mode: "ban", accountId: ID_A }, adminCustomerDirectory: { readState: "ready", customer: { id: ID_A } } }), null);
});
