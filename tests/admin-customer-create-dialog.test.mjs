import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const portalPath = path.resolve(here, "..", "static", "portal", "portal.js");
const source = fs.readFileSync(portalPath, "utf8").replace(/\r\n/g, "\n");
const normalizePath = (value) => String(value || "/").split("?")[0].replace(/\/+$/, "") || "/";
function sliceBetween(src, startMarker, endMarker) {
  const start = src.indexOf(startMarker);
  if (start === -1) return "";
  const end = src.indexOf(endMarker, start);
  return end === -1 ? "" : src.slice(start, end);
}
function assertFocusPreventScroll(opts) {
  assert.equal(typeof opts, "object");
  assert.notEqual(opts, null);
  assert.deepEqual(Reflect.ownKeys(opts), ["preventScroll"]);
  assert.strictEqual(opts.preventScroll, true);
}
function matchesSimple(el, sel) {
  if (sel === "form") return el.tagName === "FORM";
  if (sel === "[hidden]") return el.hasAttribute("hidden");
  if (sel === '[aria-hidden="true"]') return el.getAttribute("aria-hidden") === "true";
  if (sel === "[inert]") return el.inert || el.hasAttribute("inert");
  if (sel === "#new-cust-email") return el.id === "new-cust-email";
  if (sel === 'article[aria-busy="true"]') return el.tagName === "ARTICLE" && el.getAttribute("aria-busy") === "true";
  if (sel === '[data-portal-action="admin-customer-create-open"]') return el.getAttribute("data-portal-action") === "admin-customer-create-open";
  if (sel === "[data-customer-create-modal] [role=dialog]") return el.getAttribute("role") === "dialog" && Boolean(el.parent && el.parent.hasAttribute("data-customer-create-modal"));
  if (sel === "[data-manual-admin-confirmation] [role=dialog]") return el.getAttribute("role") === "dialog" && Boolean(el.parent && el.parent.hasAttribute("data-manual-admin-confirmation"));
  if (sel === "a[href]") return el.tagName === "A" && el.hasAttribute("href");
  if (sel === "[href]") return el.hasAttribute("href");
  if (sel === "button:not([disabled])") return el.tagName === "BUTTON" && !el.hasAttribute("disabled");
  if (sel === "input:not([disabled])") return el.tagName === "INPUT" && !el.hasAttribute("disabled");
  if (sel === 'input:not([disabled]):not([type="hidden"])') return el.tagName === "INPUT" && !el.hasAttribute("disabled") && String(el.getAttribute("type") || "").toLowerCase() !== "hidden";
  if (sel === "select:not([disabled])") return el.tagName === "SELECT" && !el.hasAttribute("disabled");
  if (sel === "textarea:not([disabled])") return el.tagName === "TEXTAREA" && !el.hasAttribute("disabled");
  if (sel === '[tabindex]:not([tabindex="-1"])') return el.hasAttribute("tabindex") && el.getAttribute("tabindex") !== "-1";
  return false;
}
const matchesQuery = (el, sel) => String(sel).split(",").map((s) => s.trim()).some((part) => matchesSimple(el, part));
function bindState(root, state) {
  root._state = state;
  for (const child of root.children || []) bindState(child, state);
  return root;
}
function makeEl(opts = {}) {
  const attrs = { ...(opts.attrs || {}) };
  return {
    tagName: String(opts.tagName || "DIV").toUpperCase(), id: opts.id || "", name: opts.name || "",
    type: opts.type !== undefined ? opts.type : (attrs.type || ""),
    disabled: Boolean(opts.disabled), hidden: Boolean(opts.hidden), inert: Boolean(opts.inert),
    isConnected: opts.isConnected !== false, parent: null, children: [], attrs, focusCalls: [],
    style: { display: "block", visibility: "visible", ...(opts.style || {}) },
    rectCount: opts.rectCount !== undefined ? opts.rectCount : 1,
    append(...kids) { kids.forEach((k) => { k.parent = this; this.children.push(k); }); return this; },
    getAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) ? this.attrs[k] : (k === "type" && this.type ? this.type : null); },
    hasAttribute(k) { return Object.prototype.hasOwnProperty.call(this.attrs, k) || (k === "disabled" && this.disabled) || (k === "hidden" && this.hidden); },
    matches(sel) { return matchesSimple(this, sel); },
    closest(sel) {
      const parts = String(sel).split(",").map((s) => s.trim());
      for (let cur = this; cur; cur = cur.parent) { if (parts.some((p) => matchesSimple(cur, p))) return cur; }
      return null;
    },
    contains(target) { for (let cur = target; cur; cur = cur.parent) { if (cur === this) return true; } return false; },
    getClientRects() { return Array.from({ length: this.rectCount }, () => ({})); },
    querySelector(sel) { return this.querySelectorAll(sel)[0] || null; },
    querySelectorAll(sel) {
      const out = [];
      const walk = (node) => { for (const c of node.children || []) { if (matchesQuery(c, sel)) out.push(c); walk(c); } };
      walk(this);
      return out;
    },
    focus(arg) { this.focusCalls.push(arg); if (this._state) this._state.activeElement = this; }
  };
}
function createHarness() {
  const helperBlock = sliceBetween(source, "  let adminCustomerCreateFocusGeneration = 0;", "\n  function setPortalTargetInert(target, opened) {");
  const manualFocusables = sliceBetween(source, "  function adminManualTopupDialogFocusables(dialog) {", "\n  function syncAdminManualTopupDialog(main) {");
  const dispatchStart = source.indexOf("  function dispatchAction(source, context) {");
  const fieldsMarker = "    const fields = collectFormFields(form);";
  const fieldsIdx = dispatchStart === -1 ? -1 : source.indexOf(fieldsMarker, dispatchStart);
  assert.ok(dispatchStart !== -1 && fieldsIdx !== -1, "dispatchAction anchor missing");
  const dispatchSnippet = source.slice(dispatchStart, fieldsIdx + fieldsMarker.length) + "\n    return { passedValidation: true, fields };\n  }";
  const keydownBlock = sliceBetween(source, '      const manualAdminDialog = document.querySelector("[data-manual-admin-confirmation] [role=dialog]");', '      const installModal = document.querySelector("[data-portal-install-modal]");');
  const body = makeEl({ tagName: "BODY" });
  const state = { activeElement: body, bootstrap: { path: "/admin/customers" }, pathname: "/admin/customers", dispatched: [], toasts: [], rafQueue: [], reportValidityCalls: 0, confirmCalls: 0, rememberDraftCalls: 0, collectFieldsCalls: 0, manualDialog: null, customerDialog: null };
  bindState(body, state);
  const windowObj = {
    location: { get pathname() { return state.pathname; } }, getComputedStyle: (el) => el.style || {},
    requestAnimationFrame: (fn) => { state.rafQueue.push(fn); return state.rafQueue.length; },
    dispatchEvent: (ev) => { state.dispatched.push(ev); return true; },
    confirm: () => { state.confirmCalls += 1; return true; }
  };
  const documentObj = {
    get activeElement() { return state.activeElement; }, getElementById: () => null,
    querySelector: (sel) => sel === "[data-manual-admin-confirmation] [role=dialog]" ? state.manualDialog : (sel === "[data-customer-create-modal] [role=dialog]" ? state.customerDialog : null)
  };
  class FakeCustomEvent { constructor(type, init) { this.type = type; this.detail = init && init.detail; } }
  const ctx = vm.createContext({
    window: windowObj, document: documentObj, CustomEvent: FakeCustomEvent, ACTION_EVENT: "toanaas:action",
    MUSIC_PRODUCT_ROUTES: [], musicProductText: (_k, f) => f, uiText: (_k, f) => f,
    copyCanonicalDraftText: () => Promise.resolve(), applyCanonicalDraftToForm: () => {},
    showToast: (msg, level) => state.toasts.push({ msg, level }),
    rememberTransientFormDraft: () => { state.rememberDraftCalls += 1; }, clearTransientFormDraft: () => {},
    collectFormFields: (form) => { state.collectFieldsCalls += 1; return form ? { email: "synthetic@example.invalid" } : {}; },
    normalizePath, getBootstrap: () => state.bootstrap, console
  });
  vm.runInContext("let mountGeneration = 1;", ctx);
  if (manualFocusables) vm.runInContext(manualFocusables, ctx);
  if (helperBlock) vm.runInContext(helperBlock, ctx);
  vm.runInContext(dispatchSnippet, ctx);
  if (keydownBlock) vm.runInContext(`function runModalKeydown(event) {\n${keydownBlock}\n}`, ctx);
  return {
    state, hasHelpers: Boolean(helperBlock), hasKeydownBlock: Boolean(keydownBlock), keydownBlock,
    flushRaf: () => { const q = state.rafQueue.splice(0); q.forEach((fn) => fn()); },
    setMountGen: (n) => vm.runInContext(`mountGeneration = ${Number(n)};`, ctx),
    dispatchAction: (src, context) => ctx.dispatchAction(src, context),
    runModalKeydown: (ev) => ctx.runModalKeydown(ev),
    syncDialog: (main, actualPath, mountId, hadDialog) => ctx.syncAdminCustomerCreateDialog(main, actualPath, mountId, hadDialog),
    focusables: (dialog) => ctx.adminCustomerCreateDialogFocusables(dialog)
  };
}
const makeEvent = (key, extra = {}) => ({ key, shiftKey: false, ctrlKey: false, metaKey: false, altKey: false, isComposing: false, defaultPrevented: false, ...extra, preventDefault() { this.defaultPrevented = true; } });
function buildCreateDialog(state) {
  const modal = makeEl({ tagName: "DIV", attrs: { "data-customer-create-modal": "" } });
  const dialog = makeEl({ tagName: "SECTION", attrs: { role: "dialog", "aria-modal": "true", tabindex: "-1" } });
  const closeX = makeEl({ tagName: "BUTTON", attrs: { type: "button", "data-portal-action": "admin-customer-create-close" } });
  const email = makeEl({ tagName: "INPUT", id: "new-cust-email", name: "email", type: "email", attrs: { type: "email", required: "" } });
  const name = makeEl({ tagName: "INPUT", id: "new-cust-name", name: "display_name", type: "text", attrs: { type: "text" } });
  const password = makeEl({ tagName: "INPUT", id: "new-cust-password", name: "password", type: "password", attrs: { type: "password", minlength: "6" } });
  const role = makeEl({ tagName: "SELECT", id: "new-cust-role", name: "role" });
  const hiddenInput = makeEl({ tagName: "INPUT", type: "hidden", attrs: { type: "hidden" } });
  const disabledBtn = makeEl({ tagName: "BUTTON", disabled: true, attrs: { type: "button" } });
  const hiddenBtn = makeEl({ tagName: "BUTTON", hidden: true, attrs: { type: "button" } });
  const ariaHiddenBtn = makeEl({ tagName: "BUTTON", attrs: { type: "button", "aria-hidden": "true" } });
  const ariaDisabledBtn = makeEl({ tagName: "BUTTON", attrs: { type: "button", "aria-disabled": "true" } });
  const negTabBtn = makeEl({ tagName: "BUTTON", attrs: { type: "button", tabindex: "-1" } });
  const noneBtn = makeEl({ tagName: "BUTTON", style: { display: "none" }, attrs: { type: "button" } });
  const zeroRectBtn = makeEl({ tagName: "BUTTON", rectCount: 0, attrs: { type: "button" } });
  const inertWrap = makeEl({ tagName: "DIV", inert: true }).append(makeEl({ tagName: "BUTTON", attrs: { type: "button" } }));
  const cancelBtn = makeEl({ tagName: "BUTTON", attrs: { type: "button", "data-portal-action": "admin-customer-create-close" } });
  const submitBtn = makeEl({ tagName: "BUTTON", attrs: { type: "submit" } });
  const form = makeEl({ tagName: "FORM", attrs: { "data-portal-form": "", "data-portal-action": "admin-customer-create" } });
  form.append(email, name, password, role, hiddenInput, disabledBtn, hiddenBtn, ariaHiddenBtn, ariaDisabledBtn, negTabBtn, noneBtn, zeroRectBtn, inertWrap, cancelBtn, submitBtn);
  dialog.append(closeX, form); modal.append(dialog); bindState(modal, state);
  return { modal, dialog, closeX, email, name, password, role, cancelBtn, submitBtn, form };
}

test("dispatchAction closes via Cancel, X, and backdrop without validation, confirm, draft caching, or field collection", () => {
  const h = createHarness();
  const invalidEmail = bindState(makeEl({ tagName: "INPUT", id: "new-cust-email" }), h.state);
  const invalidForm = makeEl({ tagName: "FORM", attrs: { "data-portal-action": "admin-customer-create" } });
  invalidForm.reportValidity = () => { h.state.reportValidityCalls += 1; return false; };
  invalidForm.querySelector = (s) => (s === ":invalid" ? invalidEmail : null);
  const cancelBtn = makeEl({ tagName: "BUTTON", attrs: { type: "button", "data-portal-action": "admin-customer-create-close" } });
  invalidForm.append(invalidEmail, cancelBtn);
  const closeX = makeEl({ tagName: "BUTTON", attrs: { type: "button", "data-portal-action": "admin-customer-create-close" } });
  const backdrop = makeEl({ tagName: "DIV", attrs: { "data-portal-action": "admin-customer-create-close" } });
  for (const control of [cancelBtn, closeX, backdrop]) h.dispatchAction(control, { path: "/admin/customers" });
  assert.equal(h.state.reportValidityCalls, 0); assert.equal(h.state.confirmCalls, 0);
  assert.equal(h.state.rememberDraftCalls, 0); assert.equal(h.state.collectFieldsCalls, 0);
  assert.equal(h.state.toasts.length, 0); assert.equal(invalidEmail.focusCalls.length, 0);
  assert.equal(h.state.dispatched.length, 3);
  for (const ev of h.state.dispatched) {
    assert.equal(ev.type, "toanaas:action"); assert.equal(ev.detail.action, "admin-customer-create-close");
    assert.equal(ev.detail.route, "/admin/customers");
    assert.ok(Object.isFrozen(ev.detail) && Object.isFrozen(ev.detail.fields));
    assert.deepEqual(Object.keys(ev.detail.fields), []);
  }
});

test("dispatchAction preserves native validation, invalid focus, draft caching, and field collection for admin-customer-create", () => {
  const h = createHarness();
  const invalidEmail = bindState(makeEl({ tagName: "INPUT", id: "new-cust-email" }), h.state);
  const invalidForm = makeEl({ tagName: "FORM", attrs: { "data-portal-action": "admin-customer-create" } });
  invalidForm.reportValidity = () => { h.state.reportValidityCalls += 1; return false; };
  invalidForm.querySelector = (s) => (s === ":invalid" ? invalidEmail : null);
  h.dispatchAction(invalidForm, { path: "/admin/customers" });
  assert.equal(h.state.reportValidityCalls, 1); assert.equal(invalidEmail.focusCalls.length, 1);
  assert.equal(h.state.toasts.length, 1); assert.equal(h.state.rememberDraftCalls, 0);
  assert.equal(h.state.collectFieldsCalls, 0);
  const validForm = makeEl({ tagName: "FORM", attrs: { "data-portal-action": "admin-customer-create" } });
  validForm.reportValidity = () => { h.state.reportValidityCalls += 1; return true; };
  const result = h.dispatchAction(validForm, { path: "/admin/customers" });
  assert.equal(result.passedValidation, true); assert.equal(h.state.reportValidityCalls, 2);
  assert.equal(h.state.rememberDraftCalls, 1); assert.equal(h.state.collectFieldsCalls, 1);
});

test("create-dialog Escape and Tab trap work beside unchanged manual-topup handling", () => {
  const h = createHarness();
  assert.ok(h.hasHelpers && h.hasKeydownBlock, "Missing create-dialog helpers or keydown block");
  assert.match(h.keydownBlock, /action: "admin-manual-topup-cancel-confirmation", route: "\/admin\/topups"/);
  const ui = buildCreateDialog(h.state);
  const rawFocusables = h.focusables(ui.dialog);
  assert.ok(Array.isArray(rawFocusables));
  assert.deepEqual(Array.from(rawFocusables), [ui.closeX, ui.email, ui.name, ui.password, ui.role, ui.cancelBtn, ui.submitBtn]);
  h.state.manualDialog = makeEl({ tagName: "SECTION", attrs: { role: "dialog" } });
  const manualEsc = makeEvent("Escape"); h.runModalKeydown(manualEsc);
  assert.equal(manualEsc.defaultPrevented, true);
  assert.equal(h.state.dispatched[0].detail.action, "admin-manual-topup-cancel-confirmation");
  h.state.manualDialog = null; h.state.dispatched.length = 0; h.state.customerDialog = ui.dialog;
  const imeEsc = makeEvent("Escape", { isComposing: true }); h.runModalKeydown(imeEsc);
  assert.equal(imeEsc.defaultPrevented, false); assert.equal(h.state.dispatched.length, 0);
  const esc = makeEvent("Escape"); h.runModalKeydown(esc);
  assert.equal(esc.defaultPrevented, true);
  assert.equal(h.state.dispatched[0].detail.action, "admin-customer-create-close");
  assert.deepEqual(Object.keys(h.state.dispatched[0].detail.fields), []);
  h.state.activeElement = ui.closeX;
  const shiftWrap = makeEvent("Tab", { shiftKey: true }); h.runModalKeydown(shiftWrap);
  assert.equal(shiftWrap.defaultPrevented, true); assert.equal(h.state.activeElement, ui.submitBtn);
  const fwdWrap = makeEvent("Tab"); h.runModalKeydown(fwdWrap);
  assert.equal(fwdWrap.defaultPrevented, true); assert.equal(h.state.activeElement, ui.closeX);
  h.state.activeElement = ui.email;
  const middleTab = makeEvent("Tab"); h.runModalKeydown(middleTab);
  assert.equal(middleTab.defaultPrevented, false);
  h.state.activeElement = ui.closeX;
  const ctrlTab = makeEvent("Tab", { ctrlKey: true }); h.runModalKeydown(ctrlTab);
  assert.equal(ctrlTab.defaultPrevented, false);
  const outsideLink = makeEl({ tagName: "A", attrs: { href: "/dashboard" } });
  h.state.activeElement = outsideLink;
  const pullIn = makeEvent("Tab"); h.runModalKeydown(pullIn);
  assert.equal(pullIn.defaultPrevented, true); assert.equal(h.state.activeElement, ui.closeX);
  h.state.activeElement = outsideLink;
  const pullInShift = makeEvent("Tab", { shiftKey: true }); h.runModalKeydown(pullInShift);
  assert.equal(pullInShift.defaultPrevented, true); assert.equal(h.state.activeElement, ui.submitBtn);
  const emptyDialog = bindState(makeEl({ tagName: "SECTION", attrs: { role: "dialog", tabindex: "-1" } }), h.state);
  h.state.customerDialog = emptyDialog;
  const emptyTab = makeEvent("Tab"); h.runModalKeydown(emptyTab);
  assert.equal(emptyTab.defaultPrevented, true); assert.equal(h.state.activeElement, emptyDialog);
  h.state.customerDialog = null;
  const nonModalTab = makeEvent("Tab"); h.runModalKeydown(nonModalTab);
  assert.equal(nonModalTab.defaultPrevented, false);
});

test("syncAdminCustomerCreateDialog manages open focus, hydration preservation, return focus, and stale guards", () => {
  const h = createHarness();
  assert.ok(h.hasHelpers, "Missing admin customer create dialog helpers");
  const main = makeEl({ tagName: "MAIN" }), bgInput = makeEl({ tagName: "INPUT", id: "cust-filter-q" });
  const opener = makeEl({ tagName: "BUTTON", attrs: { type: "button", "data-portal-action": "admin-customer-create-open" } });
  const ui = buildCreateDialog(h.state);
  bindState(main.append(bgInput, opener, ui.modal), h.state);
  h.state.activeElement = bgInput;
  h.syncDialog(main, "/admin/customers", 1, false); h.flushRaf();
  assert.equal(h.state.activeElement, ui.email); assertFocusPreventScroll(ui.email.focusCalls[0]);
  h.state.activeElement = ui.name;
  h.syncDialog(main, "/admin/customers", 1, true); h.flushRaf();
  assert.equal(h.state.activeElement, ui.name);
  const closedMain = makeEl({ tagName: "MAIN" }), closedOpener = makeEl({ tagName: "BUTTON", attrs: { type: "button", "data-portal-action": "admin-customer-create-open" } });
  bindState(closedMain.append(closedOpener), h.state);
  h.syncDialog(closedMain, "/admin/customers", 1, true); h.flushRaf();
  assert.equal(h.state.activeElement, closedOpener);
  const busyMain = makeEl({ tagName: "MAIN" }), busyArticle = makeEl({ tagName: "ARTICLE", attrs: { "aria-busy": "true" } }), disabledOpener = makeEl({ tagName: "BUTTON", disabled: true, attrs: { type: "button", "data-portal-action": "admin-customer-create-open" } });
  bindState(busyMain.append(busyArticle, disabledOpener), h.state);
  h.syncDialog(busyMain, "/admin/customers", 1, true); h.flushRaf();
  const readyMain = makeEl({ tagName: "MAIN" }), readyOpener = makeEl({ tagName: "BUTTON", attrs: { type: "button", "data-portal-action": "admin-customer-create-open" } });
  bindState(readyMain.append(readyOpener), h.state);
  h.syncDialog(readyMain, "/admin/customers", 1, false); h.flushRaf();
  assert.equal(h.state.activeElement, readyOpener);
  const otherFocus = bindState(makeEl({ tagName: "INPUT", id: "other" }), h.state);
  h.state.activeElement = otherFocus;
  h.syncDialog(readyMain, "/admin/customers", 1, true);
  h.state.pathname = "/dashboard"; h.state.bootstrap = { path: "/dashboard" }; h.flushRaf();
  assert.equal(h.state.activeElement, otherFocus);
  h.state.pathname = "/admin/customers"; h.state.bootstrap = { path: "/admin/customers" };
  h.syncDialog(readyMain, "/admin/customers", 1, true); h.setMountGen(2); h.flushRaf();
  assert.equal(h.state.activeElement, otherFocus);
  const detachedMain = makeEl({ tagName: "MAIN", isConnected: false }), detachedOpener = makeEl({ tagName: "BUTTON", attrs: { type: "button", "data-portal-action": "admin-customer-create-open" } });
  bindState(detachedMain.append(detachedOpener), h.state);
  h.syncDialog(detachedMain, "/admin/customers", 2, true); h.flushRaf();
  assert.equal(h.state.activeElement, otherFocus);
});

test("mountPortal ordering and protected modal, manual-topup, and security spans stay intact", () => {
  const preIdx = source.indexOf('const hadAdminCustomerCreateDialog = Boolean(main.querySelector("[data-customer-create-modal] [role=dialog]"));');
  const replaceIdx = source.indexOf("const replaceResult = featureCatalogRoute");
  assert.ok(preIdx !== -1 && replaceIdx !== -1 && preIdx < replaceIdx, "Missing hadAdminCustomerCreateDialog before motion.replace");
  const mountSlice = sliceBetween(source, "const hadAdminCustomerCreateDialog =", "let copilotState =");
  assert.equal((mountSlice.match(/restoreFocus\(focus\);\s*syncAdminCustomerCreateDialog\(main, actualPath, mountId, hadAdminCustomerCreateDialog\);/g) || []).length, 3);
  const modalSrc = sliceBetween(source, "function renderAdminCustomerCreateModal(context) {", "function renderPage(page, context) {");
  for (const token of ["data-customer-create-modal", 'role="dialog"', 'aria-modal="true"', 'data-portal-action="admin-customer-create"', 'id="new-cust-email"', "required", 'id="new-cust-password"', 'minlength="6"', 'id="new-cust-role"', 'value="user"', 'value="operator"', 'value="support_manager"', 'value="admin"', 'id="new-cust-cid"']) {
    assert.ok(modalSrc.includes(token), `Missing protected modal token: ${token}`);
  }
  assert.equal((modalSrc.match(/data-portal-action="admin-customer-create-close"/g) || []).length, 3);
  assert.match(source, /function adminManualTopupDialogFocusables\(dialog\)/);
  assert.match(source, /\[data-manual-admin-confirmation\] \[role=dialog\]/);
  assert.match(source, /account-security-password-change/);
  assert.match(source, /data-account-security-secret/);
});
