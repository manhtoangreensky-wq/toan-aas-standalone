import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const file = new URL("../static/portal/portal-auth.js", import.meta.url);
const source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const textStart = source.indexOf("  const text = {"), textEnd = source.indexOf("  const state = { providers:", textStart);
assert(textStart > 0 && textEnd > textStart);
function mount(locale) {
  const start = source.indexOf("  function localizeAuthValidation("), end = source.indexOf("\n  }\n", start) + 5;
  assert(start > 0 && end > start, "Locale-owned constraint feedback is absent");
  const inputStart = source.indexOf('  document.addEventListener("invalid",');
  const submitStart = source.indexOf('  document.addEventListener("submit",');
  assert(inputStart > 0 && submitStart > inputStart, "Both invalid/input event hooks must precede the unchanged submit hook");
  const events = new Map();let remembered = 0;
  const context = {locale, Number, String, document: {addEventListener(name, handler, capture) {events.set(name, {handler, capture});}},
    rememberEmailDraft: () => remembered++};
  vm.runInNewContext(source.slice(textStart, textEnd) + "\n" + source.slice(start, end) + "\n" + source.slice(inputStart, submitStart), context);
  return {events, remembered: () => remembered, text: vm.runInNewContext(source.slice(textStart, textEnd) + "\ntext", {locale})};
}
function inputFor(message = "", missing = true) {
  const writes = [], form = {dataset: {portalAction: "auth-login"}};
  const input = {name: "email", type: "email", minLength: -1, closest: () => form,
    get validationMessage() {return message;},
    get validity() {return {customError: !!message, valueMissing: missing, typeMismatch: false, tooShort: false};},
    setCustomValidity(value) {message = value;writes.push(value);}};
  return {input, writes, message: () => message};
}
for (const locale of ["vi", "en", "zh"]) {
  test(locale + ": actual invalid capture listener supplies locale feedback without submitting", () => {
    const app = mount(locale), current = inputFor();
    assert.equal(app.events.get("invalid").capture, true);
    app.events.get("invalid").handler({target: current.input});
    assert.equal(current.message(), app.text.validationRequired);assert.equal(app.remembered(), 0);
  });
  test(locale + ": actual input listener clears an owned error and retains email draft handling", () => {
    const app = mount(locale), current = inputFor(app.text.validationRequired, false);
    app.events.get("input").handler({target: current.input});
    assert.equal(current.message(), "");assert.deepEqual(current.writes, [""]);assert.equal(app.remembered(), 1);
  });
  test(locale + ": actual input listener leaves an unrelated custom error intact", () => {
    const app = mount(locale), current = inputFor("UNREVIEWED_CUSTOM_ERROR", false);
    app.events.get("input").handler({target: current.input});
    assert.equal(current.message(), "UNREVIEWED_CUSTOM_ERROR");assert.deepEqual(current.writes, []);
    assert.equal(app.remembered(), 1);
  });
}
