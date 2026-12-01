import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const TEST_DIR = path.dirname(fileURLToPath(import.meta.url));
const INTEGRATION_PATH = path.resolve(TEST_DIR, "../static/portal/integration.js");
const INTEGRATION_SOURCE = fs.readFileSync(INTEGRATION_PATH, "utf8");

const MARKERS = {
  guardStart: "  function workspaceDraftRequestIsCurrent(",
  guardEnd: "  async function hydrateAccountActivity(",
  filterStart: '      if (action === "workspace-drafts-filter" || action === "workspace-drafts-filter-clear") {',
  pageStart: '      if (action === "workspace-drafts-page") {',
  saveStart: '      if (action === "workspace-draft-save" || action === "workspace-draft-update") {',
  refreshStart: '      if (action === "workspace-drafts-refresh") {',
  authRegisterStart: '      if (action === "auth-register") {',
};

/** Count non-overlapping occurrences of a marker in source text. */
function countOccurrences(haystack, needle) {
  let count = 0;
  let offset = 0;
  while ((offset = haystack.indexOf(needle, offset)) !== -1) {
    count += 1;
    offset += needle.length;
  }
  return count;
}

/** Extract source strictly between unique start and end markers, failing loudly if missing or ambiguous. */
function extractUniqueBetween(source, startMarker, endMarker, label) {
  const startCount = countOccurrences(source, startMarker);
  const endCount = countOccurrences(source, endMarker);
  assert.equal(startCount, 1, `${label}: expected 1 start marker, found ${startCount}`);
  assert.equal(endCount, 1, `${label}: expected 1 end marker, found ${endCount}`);
  const startIndex = source.indexOf(startMarker);
  const endIndex = source.indexOf(endMarker);
  assert.ok(startIndex >= 0 && endIndex > startIndex, `${label}: invalid marker boundary order`);
  const slice = source.slice(startIndex, endIndex);
  assert.ok(slice.trim().length > 0, `${label}: extracted slice is empty`);
  return slice;
}

const GUARD_SOURCE = extractUniqueBetween(
  INTEGRATION_SOURCE,
  MARKERS.guardStart,
  MARKERS.guardEnd,
  "workspaceDraftRequestIsCurrent"
);

const ACTION_SOURCES = {
  filter: extractUniqueBetween(INTEGRATION_SOURCE, MARKERS.filterStart, MARKERS.pageStart, "filter-action"),
  page: extractUniqueBetween(INTEGRATION_SOURCE, MARKERS.pageStart, MARKERS.saveStart, "page-action"),
  refresh: extractUniqueBetween(INTEGRATION_SOURCE, MARKERS.refreshStart, MARKERS.authRegisterStart, "refresh-action"),
};

/** Execute the extracted guard and caller block in a fresh VM context with a stubbed hydrator boundary. */
async function runCallerCase({ action, block, fields, initialPath = "/workspace", mutateOutcome }) {
  const actionSource = ACTION_SOURCES[block];
  assert.ok(actionSource, `Missing extracted action source for block: ${block}`);
  const toasts = [];
  const context = vm.createContext({
    __recordToast: (message) => {
      toasts.push(message);
    },
    __applyOutcome: (controls) => {
      mutateOutcome(controls);
    },
  });
  const harnessScript = [
    "(() => {",
    "  let workspaceDraftHydrationEpoch = 1;",
    "  let workspaceDraftSessionEpoch = 1;",
    `  let currentPath = ${JSON.stringify(initialPath)};`,
    "  const state = {",
    '    capabilities: { "workspace-drafts-refresh": true },',
    "    session: { authenticated: true },",
    '    workspaceDraftReadState: "ready",',
    "  };",
    "  const base = () => state;",
    "  const currentPortalPath = () => currentPath;",
    "  const toast = (message) => __recordToast(message);",
    "  const workspaceDraftFilterPayload = (input = {}) => ({",
    '    q: typeof input.q === "string" ? input.q.trim() : "",',
    '    state: typeof input.state === "string" && input.state ? input.state : "all",',
    '    feature_key: typeof input.feature_key === "string" ? input.feature_key.trim() : "",',
    "  });",
    "  const workspaceDraftListOffset = (value) => {",
    "    const parsed = Number.parseInt(value, 10);",
    "    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;",
    "  };",
    "  async function hydrateWorkspaceDrafts() {",
    "    workspaceDraftHydrationEpoch += 1;",
    '    state.workspaceDraftReadState = "loading";',
    "    await Promise.resolve();",
    "    __applyOutcome({",
    "      setReadState: (next) => { state.workspaceDraftReadState = next; },",
    "      advanceRequestEpoch: () => { workspaceDraftHydrationEpoch += 1; },",
    "      advanceSessionEpoch: () => { workspaceDraftSessionEpoch += 1; },",
    "      setPath: (nextPath) => { currentPath = nextPath; },",
    "      setAuthenticated: (authenticated) => { state.session.authenticated = authenticated; },",
    "    });",
    "    return [];",
    "  }",
    GUARD_SOURCE,
    "  return async function executePortalAction(action, fields) {",
    actionSource,
    "  };",
    "})()",
  ].join("\n");

  const executePortalAction = vm.runInContext(harnessScript, context, { timeout: 1000 });
  const vmFields = vm.runInContext(`(${JSON.stringify(fields)})`, context, { timeout: 1000 });
  await executePortalAction(action, vmFields);
  return toasts;
}

/** Verify collected toast effects using primitive assertions against literal want 0/1. */
function assertToastCount(toasts, want) {
  assert.equal(toasts.length, want, `Expected ${want} toast(s), got ${toasts.length}`);
  if (want === 1) {
    assert.equal(typeof toasts[0], "string");
    assert.ok(toasts[0].trim().length > 0, "Expected non-empty success toast string");
  }
}

const ACTIONS = [
  { action: "workspace-drafts-filter", block: "filter", fields: { q: "draft", state: "all", feature_key: "" } },
  { action: "workspace-drafts-filter-clear", block: "filter", fields: {} },
  { action: "workspace-drafts-page", block: "page", fields: { __workspaceDraftOffset: 10 } },
  { action: "workspace-drafts-refresh", block: "refresh", fields: {} },
];

const WORKSPACE_SCENARIOS = [
  { label: "ready empty[]", want: 1, mutateOutcome: (ctl) => ctl.setReadState("ready") },
  { label: "current failed read", want: 0, mutateOutcome: (ctl) => ctl.setReadState("failed") },
  {
    label: "newer request advances request epoch while ready",
    want: 0,
    mutateOutcome: (ctl) => {
      ctl.advanceRequestEpoch();
      ctl.setReadState("ready");
    },
  },
  {
    label: "session epoch changes while ready",
    want: 0,
    mutateOutcome: (ctl) => {
      ctl.advanceSessionEpoch();
      ctl.setReadState("ready");
    },
  },
  {
    label: "route departs to /account while ready",
    want: 0,
    mutateOutcome: (ctl) => {
      ctl.setPath("/account");
      ctl.setReadState("ready");
    },
  },
  {
    label: "authentication becomes false while ready",
    want: 0,
    mutateOutcome: (ctl) => {
      ctl.setAuthenticated(false);
      ctl.setReadState("ready");
    },
  },
];

const CASES = [
  ...ACTIONS.flatMap((entry) =>
    WORKSPACE_SCENARIOS.map((scenario) => ({
      name: `${entry.action} on /workspace (${scenario.label})`,
      action: entry.action,
      block: entry.block,
      fields: entry.fields,
      initialPath: "/workspace",
      want: scenario.want,
      mutateOutcome: scenario.mutateOutcome,
    }))
  ),
  {
    name: "workspace-drafts-refresh on /dashboard (ready empty[])",
    action: "workspace-drafts-refresh",
    block: "refresh",
    fields: {},
    initialPath: "/dashboard",
    want: 1,
    mutateOutcome: (ctl) => ctl.setReadState("ready"),
  },
  {
    name: "workspace-drafts-refresh on /dashboard (current failed read)",
    action: "workspace-drafts-refresh",
    block: "refresh",
    fields: {},
    initialPath: "/dashboard",
    want: 0,
    mutateOutcome: (ctl) => ctl.setReadState("failed"),
  },
];

for (const testCase of CASES) {
  test(testCase.name, async () => {
    const toasts = await runCallerCase(testCase);
    assertToastCount(toasts, testCase.want);
  });
}
