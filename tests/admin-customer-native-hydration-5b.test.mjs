import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const relPath = path.resolve(__dirname, "..", "static", "portal", "integration.js");
const cwdPath = path.resolve(process.cwd(), "static", "portal", "integration.js");
const integrationPath = fs.existsSync(relPath) ? relPath : cwdPath;
const source = fs.readFileSync(integrationPath, "utf8").replace(/\r\n/g, "\n");

const LIST_ROUTE = "/admin/customers";
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const isUuid = (val) => typeof val === "string" && UUID_RE.test(val.trim());

function isRoute(routePath) {
  const raw = String(routePath || "").split("?")[0].replace(/\/+$/, "") || "/";
  if (raw === LIST_ROUTE) return true;
  if (raw.startsWith(LIST_ROUTE + "/")) return isUuid(raw.slice(LIST_ROUTE.length + 1));
  return false;
}

function extractFunction(src, signature) {
  const start = src.indexOf(signature);
  assert.notEqual(start, -1, `Missing helper: ${signature}`);
  const open = src.indexOf("{", start);
  assert.notEqual(open, -1, `Missing body: ${signature}`);
  let depth = 0, quote = "", escaped = false;
  for (let i = open; i < src.length; i += 1) {
    const ch = src[i];
    if (escaped) { escaped = false; continue; }
    if (quote) {
      if (ch === "\\") escaped = true;
      else if (ch === quote) quote = "";
      continue;
    }
    if (ch === "'" || ch === '"' || ch === "`") quote = ch;
    else if (ch === "{") depth += 1;
    else if (ch === "}") {
      depth -= 1;
      if (depth === 0) return src.slice(start, i + 1);
    }
  }
  throw new Error(`Unclosed helper: ${signature}`);
}

function extractHydrateConditions(src) {
  const helperSource = extractFunction(src, "function isNativeAdminCustomerDirectoryPath(");
  const boundaryIdx = src.indexOf("// Native Support Desk routes have their own narrow API boundary.");
  assert.notEqual(boundaryIdx, -1, "Missing hydrate canonical boundary comment");
  const canonicalStart = src.indexOf("if (bridgeAvailable &&", boundaryIdx);
  assert.notEqual(canonicalStart, -1, "Missing canonical hydration guard");
  const canonicalEndToken = "await hydrateCanonicalData();";
  const canonicalEnd = src.indexOf(canonicalEndToken, canonicalStart);
  assert.notEqual(canonicalEnd, -1, "Missing hydrateCanonicalData call");
  const canonicalStmt = src.slice(canonicalStart, canonicalEnd + canonicalEndToken.length);
  const pendingIdx = src.lastIndexOf('if (account && account.role === "admin") {', boundaryIdx);
  assert.notEqual(pendingIdx, -1, "Missing pending-count block before boundary");
  const prePending = src.slice(Math.max(0, pendingIdx - 400), pendingIdx);
  const preLines = prePending.split("\n").map((l) => l.trim()).filter((l) => l && !l.startsWith("//") && !l.startsWith("/*") && !l.startsWith("*"));
  const dedicatedStmt = preLines.slice(-6).find((l) => l.includes("hydrateAdminCustomerDirectory")) || "";
  return { helperSource, dedicatedStmt, canonicalStmt };
}

const extracted = extractHydrateConditions(source);
const unrelatedPredicates = new Set(extracted.canonicalStmt.match(/\bisNative[A-Za-z0-9_]+Path\b/g) || []);
unrelatedPredicates.delete("isNativeAdminCustomerDirectoryPath");

async function runHydrateEntry({ account, bridgeAvailable, currentPath }) {
  const nativeCalls = [];
  const canonicalCalls = [];
  const sandbox = {
    window: { TOANAASAdminCustomerDirectory: { isRoute } },
    account,
    bridgeAvailable,
    currentPath,
    hydrateAdminCustomerDirectory: async (p) => { nativeCalls.push(p); },
    hydrateCanonicalData: async () => { canonicalCalls.push(currentPath); },
  };
  for (const fnName of unrelatedPredicates) sandbox[fnName] = () => false;
  const script = `${extracted.helperSource}\n;(async () => {\n${extracted.dedicatedStmt}\n${extracted.canonicalStmt}\nreturn isNativeAdminCustomerDirectoryPath(currentPath);\n})();`;
  const isNative = await vm.runInNewContext(script, sandbox, { timeout: 1000 });
  return { nativeCalls, canonicalCalls, isNative };
}

const SIGNED_ADMIN = Object.freeze({ id: "admin-1", role: "admin" });
const VALID_UUID = "11111111-1111-4111-8111-111111111111";

test("signed list and valid detail hydrate native directory once regardless of bridge", async () => {
  const routes = ["/admin/customers", "/admin/customers?lang=en&theme=dark", `/admin/customers/${VALID_UUID}`, `/admin/customers/${VALID_UUID}?lang=en&theme=dark`];
  for (const currentPath of routes) {
    for (const bridgeAvailable of [false, true]) {
      const res = await runHydrateEntry({ account: SIGNED_ADMIN, bridgeAvailable, currentPath });
      assert.equal(res.isNative, true);
      assert.deepEqual(res.nativeCalls, [currentPath]);
      assert.deepEqual(res.canonicalCalls, []);
    }
  }
});

test("unsigned sessions and sibling routes never invoke native directory or fall through", async () => {
  for (const currentPath of ["/admin/customers?lang=en&theme=dark", `/admin/customers/${VALID_UUID}`]) {
    for (const bridgeAvailable of [false, true]) {
      const res = await runHydrateEntry({ account: null, bridgeAvailable, currentPath });
      assert.deepEqual(res.nativeCalls, []);
      assert.deepEqual(res.canonicalCalls, []);
    }
  }
  for (const currentPath of ["/admin/topups", "/account/data-controls", "/admin/customers-archive", "/dashboard"]) {
    for (const bridgeAvailable of [false, true]) {
      const res = await runHydrateEntry({ account: SIGNED_ADMIN, bridgeAvailable, currentPath });
      assert.equal(res.isNative, false);
      assert.deepEqual(res.nativeCalls, []);
    }
  }
});

test("unrelated canonical route preserves bridge guard and invalid detail IDs stay non-native", async () => {
  const on = await runHydrateEntry({ account: SIGNED_ADMIN, bridgeAvailable: true, currentPath: "/dashboard" });
  assert.deepEqual(on.nativeCalls, []);
  assert.deepEqual(on.canonicalCalls, ["/dashboard"]);
  const off = await runHydrateEntry({ account: SIGNED_ADMIN, bridgeAvailable: false, currentPath: "/dashboard" });
  assert.deepEqual(off.nativeCalls, []);
  assert.deepEqual(off.canonicalCalls, []);
  for (const currentPath of ["/admin/customers/not-a-uuid", "/admin/customers/123", "/admin/customers/00000000-0000-0000-0000-000000000000", `/admin/customers/${VALID_UUID}/extra`]) {
    for (const bridgeAvailable of [false, true]) {
      const res = await runHydrateEntry({ account: SIGNED_ADMIN, bridgeAvailable, currentPath });
      assert.equal(res.isNative, false);
      assert.deepEqual(res.nativeCalls, []);
    }
  }
});
