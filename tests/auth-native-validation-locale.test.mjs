import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const file = new URL("../static/portal/portal-auth.js", import.meta.url);
const source = fs.readFileSync(file, "utf8").replace(/\r\n/g, "\n");
const start = source.indexOf("  const text = {"), end = source.indexOf("  const state = { providers:", start);
assert(start > 0 && end > start);
const wanted = {
  vi: {required: "Vui lòng điền thông tin này.", short: "Vui lòng nhập ít nhất 12 ký tự.", email: "Địa chỉ thư điện tử chưa hợp lệ. Vui lòng kiểm tra lại."},
  en: {required: "Please fill out this field.", short: "Please enter at least 12 characters.", email: "Please enter a valid email address."},
  zh: {required: "请填写此项。", short: "请至少输入 12 个字符。", email: "请输入有效的邮箱地址。"}
};
function helperSource() {
  const begin = source.indexOf("  function localizeAuthValidation("), finish = source.indexOf("\n  }\n", begin) + 5;
  assert(begin > 0 && finish > begin, "Native input feedback must be owned by the selected app locale");
  return source.slice(begin, finish);
}
function inputFor(flags = {}, options = {}) {
  const form = options.foreign ? {dataset: {portalAction: "unrelated-form"}} : {dataset: {portalAction: "auth-register"}};
  let message = options.custom || "";
  const writes = [], input = {
    type: options.type || "text", minLength: options.minLength ?? 12,
    closest: selector => {assert.equal(selector, "form[data-portal-form]");return options.noForm ? null : form;},
    get validationMessage() {return message;},
    get validity() {return {valueMissing: false, typeMismatch: false, tooShort: false, ...flags, customError: !!message};},
    setCustomValidity: value => {message = value;writes.push(value);}
  };
  return {input, writes, message: () => message};
}
function helperFor(locale) {
  const text = vm.runInNewContext(source.slice(start, end) + "\ntext", {locale});
  return vm.runInNewContext(helperSource() + "\nlocalizeAuthValidation", {text, Number, String});
}
for (const locale of ["vi", "en", "zh"]) {
  for (const [kind, flags, options, expected] of [
    ["required", {valueMissing: true}, {}, wanted[locale].required],
    ["email", {typeMismatch: true}, {type: "email"}, wanted[locale].email],
    ["short", {tooShort: true}, {type: "password"}, wanted[locale].short]
  ]) test(locale + ": actual helper displays selected-locale " + kind + " feedback without changing constraints", () => {
    const current = inputFor(flags, options), before = {...current.input.validity};
    helperFor(locale)(current.input, false);assert.equal(current.message(), expected);
    for (const key of ["valueMissing", "typeMismatch", "tooShort"]) assert.equal(current.input.validity[key], before[key]);
    assert.equal(current.input.minLength, options.minLength ?? 12);
  });
  test(locale + ": corrected input clears the owned message without manufacturing a new error", () => {
    const current = inputFor({}, {custom: wanted[locale].required});
    helperFor(locale)(current.input, true);assert.equal(current.message(), "");
    assert.deepEqual(current.writes, [""]);
  });
  test(locale + ": an unrelated custom error stays exact", () => {
    const current = inputFor({valueMissing: true}, {custom: "UNREVIEWED_CUSTOM_ERROR"});
    helperFor(locale)(current.input, false);assert.equal(current.message(), "UNREVIEWED_CUSTOM_ERROR");assert.deepEqual(current.writes, []);
  });
  test(locale + ": foreign forms and detached controls remain untouched", () => {
    const helper = helperFor(locale);
    for (const options of [{foreign: true}, {noForm: true}]) {
      const current = inputFor({valueMissing: true}, options);
      helper(current.input, false);assert.equal(current.message(), "");assert.deepEqual(current.writes, []);
    }
  });
}
