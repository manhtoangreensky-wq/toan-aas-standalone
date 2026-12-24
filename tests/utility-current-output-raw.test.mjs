import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const PORTAL_FILE = "static/portal/portal.js";
const I18N_FILE = "static/portal/portal-i18n.js";
const toLf = (s) => s.replace(/\r\n/g, "\n");
const sliceBetween = (src, start, end, label) => {
  const parts = src.split(start);
  assert.equal(parts.length, 2, `expected unique ${label}:start`);
  const s = parts[0].length;
  const e = src.indexOf(end, s + start.length);
  assert.notEqual(e, -1, `missing ${label}:end`);
  return src.slice(s, e);
};
const EXPECTED = {
  vi: {
    "json.status.valid": "✅ Cú pháp JSON hợp lệ",
    "json.status.invalidPrefix": "❌ Lỗi cú pháp: ",
    "json.status.minified": "✅ Đã thu gọn JSON",
    "json.toast.empty": "Vui lòng nhập chuỗi JSON cần định dạng.",
    "json.toast.formatted": "Đã định dạng JSON thành công!",
    "json.toast.invalid": "Cú pháp JSON không hợp lệ.",
    "json.toast.minified": "Đã thu gọn JSON!",
    "codec.toast.emptyUrlDecode": "Vui lòng nhập chuỗi cần giải mã URL.",
    "codec.toast.urlDecoded": "Đã giải mã URL thành công!",
    "codec.toast.urlInvalid": "Chuỗi URL không hợp lệ.",
  },
  en: {
    "json.status.valid": "✅ Valid JSON syntax",
    "json.status.invalidPrefix": "❌ Syntax error: ",
    "json.status.minified": "✅ JSON minified",
    "json.toast.empty": "Enter JSON to format.",
    "json.toast.formatted": "JSON formatted successfully!",
    "json.toast.invalid": "Invalid JSON syntax.",
    "json.toast.minified": "JSON minified!",
    "codec.toast.emptyUrlDecode": "Enter a URL-encoded string to decode.",
    "codec.toast.urlDecoded": "URL decoded successfully!",
    "codec.toast.urlInvalid": "Invalid URL-encoded string.",
  },
  zh: {
    "json.status.valid": "✅ JSON 语法有效",
    "json.status.invalidPrefix": "❌ 语法错误：",
    "json.status.minified": "✅ JSON 已压缩",
    "json.toast.empty": "请输入要格式化的 JSON。",
    "json.toast.formatted": "JSON 已成功格式化！",
    "json.toast.invalid": "JSON 语法无效。",
    "json.toast.minified": "JSON 已压缩！",
    "codec.toast.emptyUrlDecode": "请输入要解码的 URL 编码字符串。",
    "codec.toast.urlDecoded": "URL 解码成功！",
    "codec.toast.urlInvalid": "URL 编码字符串无效。",
  },
};

const portalSrc = toLf(fs.readFileSync(path.join(ROOT, PORTAL_FILE), "utf8"));
const i18nSrc = toLf(fs.readFileSync(path.join(ROOT, I18N_FILE), "utf8"));
const handler = sliceBetween(portalSrc, "  function handleFreeToolAction(actionEl, event) {\n", "\n  function guideCenterCatalogState(context) {", "handleFreeToolAction");
const bFormat = sliceBetween(handler, '    if (action === "format-json-2" || action === "format-json-4") {\n', '    if (action === "minify-json") {\n', "format-json");
const bMinify = sliceBetween(handler, '    if (action === "minify-json") {\n', '    if (action === "sample-json") {\n', "minify-json");
const bDecode = sliceBetween(handler, '    if (action === "url-decode") {\n', '    if (action === "copy-codec") {\n', "url-decode");
for (const [name, blk] of [["format-json", bFormat], ["minify-json", bMinify], ["url-decode", bDecode]]) {
  assert.equal(blk.endsWith("      return;\n    }\n\n"), true, `${name} branch end mismatch`);
}

function loadMessages(src) {
  const document = { title: "", documentElement: { lang: "", setAttribute() {} } };
  const window = { document, navigator: { language: "vi" }, dispatchEvent() {}, CustomEvent: function CustomEvent() {} };
  vm.runInContext(src, vm.createContext({ window, document, Intl, Date, Number, String, Object, Array, Set, Map, Math, RegExp }), { filename: "portal-i18n.js" });
  return JSON.parse(JSON.stringify(window.TOANAASI18n.messages));
}
const allMsgs = loadMessages(i18nSrc);
const keyHits = Object.keys(allMsgs.vi).filter((k) => k === "json.toast.invalid" || k.endsWith(".json.toast.invalid"));
assert.equal(keyHits.length, 1, `expected unique json.toast.invalid key, got ${keyHits.join(",")}`);
const keyPrefix = keyHits[0].slice(0, keyHits[0].length - "json.toast.invalid".length);
for (const loc of ["vi", "en", "zh"]) {
  for (const [k, exp] of Object.entries(EXPECTED[loc])) {
    assert.equal(allMsgs[loc][keyPrefix + k], exp, `${loc}.${k} dictionary mismatch`);
  }
}

let rawParseErr = "";
try { JSON.parse("{"); } catch (err) { rawParseErr = String(err.message || ""); }
assert.ok(rawParseErr.length > 0, "expected native JSON.parse error message");

function makeHarness(loc, nodes) {
  const toasts = [];
  const locMsgs = allMsgs[loc];
  const ctx = {
    document: { getElementById: (id) => (Object.prototype.hasOwnProperty.call(nodes, id) ? nodes[id] : null) },
    freeToolsText: (k, fb) => {
      const full = keyPrefix + k;
      return Object.prototype.hasOwnProperty.call(locMsgs, full) && locMsgs[full] ? locMsgs[full] : fb;
    },
    showToast: (msg, sev) => toasts.push(sev === undefined ? [msg] : [msg, sev]),
  };
  vm.createContext(ctx);
  vm.runInContext(`function runAction(action) {\n${bFormat}${bMinify}${bDecode}  return "FALLTHROUGH";\n}`, ctx);
  return { run: (action) => ctx.runAction(action), toasts };
}

const VALID_JSON = '{"tên":"Nguyễn Văn A","msg":"Xin chào 世界"}';
const VALID_ENCODED = encodeURIComponent("✅ Xin chào 中文");
const VALID_DECODED = "✅ Xin chào 中文";
const ACCENT = "var(--portal-accent, #7beddb)";
const ERR_COLOR = "#ff6b6b";

for (const loc of ["vi", "en", "zh"]) {
  const exp = EXPECTED[loc];
  for (const [action, indent, statusKey, toastKey] of [
    ["format-json-2", 2, "json.status.valid", "json.toast.formatted"],
    ["format-json-4", 4, "json.status.valid", "json.toast.formatted"],
    ["minify-json", null, "json.status.minified", "json.toast.minified"],
  ]) {
    const formatted = indent === null ? JSON.stringify(JSON.parse(VALID_JSON)) : JSON.stringify(JSON.parse(VALID_JSON), null, indent);
    test(`RAW ${action} [${loc}] valid Unicode JSON output/status/toast`, () => {
      const nodes = { "free-tools-json-input": { value: VALID_JSON }, "free-tools-json-output": { value: "old" }, "free-tools-json-status": { textContent: "old", style: { color: "" } } };
      const h = makeHarness(loc, nodes);
      assert.equal(h.run(action), undefined);
      assert.equal(nodes["free-tools-json-input"].value, VALID_JSON);
      assert.equal(nodes["free-tools-json-output"].value, formatted);
      assert.deepEqual([nodes["free-tools-json-status"].textContent, nodes["free-tools-json-status"].style.color], [exp[statusKey], ACCENT]);
      assert.deepEqual(h.toasts, [[exp[toastKey]]]);
    });
    test(`RAW ${action} [${loc}] valid -> invalid clears output and hides raw error`, () => {
      const nodes = { "free-tools-json-input": { value: "{" }, "free-tools-json-output": { value: formatted }, "free-tools-json-status": { textContent: exp[statusKey], style: { color: ACCENT } } };
      const h = makeHarness(loc, nodes);
      assert.equal(h.run(action), undefined);
      assert.equal(nodes["free-tools-json-input"].value, "{");
      assert.equal(nodes["free-tools-json-output"].value, "");
      assert.equal(nodes["free-tools-json-status"].textContent, exp["json.toast.invalid"]);
      assert.equal(nodes["free-tools-json-status"].textContent.includes(rawParseErr), false);
      assert.equal(nodes["free-tools-json-status"].textContent.includes(exp["json.status.invalidPrefix"]), false);
      assert.equal(nodes["free-tools-json-status"].style.color, ERR_COLOR);
      assert.deepEqual(h.toasts, [[exp["json.toast.invalid"], "warning"]]);
    });
    test(`RAW ${action} [${loc}] valid -> empty clears output and status`, () => {
      const nodes = { "free-tools-json-input": { value: "   " }, "free-tools-json-output": { value: formatted }, "free-tools-json-status": { textContent: exp[statusKey], style: { color: ACCENT } } };
      const h = makeHarness(loc, nodes);
      assert.equal(h.run(action), undefined);
      assert.equal(nodes["free-tools-json-input"].value, "   ");
      assert.equal(nodes["free-tools-json-output"].value, "");
      assert.equal(nodes["free-tools-json-status"].textContent, "");
      assert.deepEqual(h.toasts, indent === null ? [] : [[exp["json.toast.empty"], "warning"]]);
    });
    test(`RAW ${action} [${loc}] recovers cleanly on valid input after invalid`, () => {
      const nodes = { "free-tools-json-input": { value: formatted }, "free-tools-json-output": { value: formatted }, "free-tools-json-status": { textContent: exp[statusKey], style: { color: ACCENT } } };
      const h = makeHarness(loc, nodes);
      nodes["free-tools-json-input"].value = "{";
      assert.equal(h.run(action), undefined);
      assert.equal(nodes["free-tools-json-output"].value, "");
      nodes["free-tools-json-input"].value = VALID_JSON;
      assert.equal(h.run(action), undefined);
      assert.equal(nodes["free-tools-json-output"].value, formatted);
      assert.deepEqual([nodes["free-tools-json-status"].textContent, nodes["free-tools-json-status"].style.color], [exp[statusKey], ACCENT]);
      assert.deepEqual(h.toasts, [[exp["json.toast.invalid"], "warning"], [exp[toastKey]]]);
    });
    test(`RAW ${action} [${loc}] tolerates missing optional out/status nodes`, () => {
      for (const nodes of [
        { "free-tools-json-input": { value: VALID_JSON } },
        { "free-tools-json-input": { value: "{" } },
        { "free-tools-json-input": { value: " " }, "free-tools-json-output": { value: "old" } },
      ]) {
        const h = makeHarness(loc, nodes);
        assert.equal(h.run(action), undefined);
      }
    });
  }
  test(`RAW url-decode [${loc}] valid Unicode and whitespace decode`, () => {
    const nodes = { "free-tools-codec-input": { value: VALID_ENCODED }, "free-tools-codec-output": { value: "old" } };
    const h = makeHarness(loc, nodes);
    assert.equal(h.run("url-decode"), undefined);
    assert.deepEqual([nodes["free-tools-codec-input"].value, nodes["free-tools-codec-output"].value], [VALID_ENCODED, VALID_DECODED]);
    assert.deepEqual(h.toasts, [[exp["codec.toast.urlDecoded"]]]);
    nodes["free-tools-codec-input"].value = "   ";
    assert.equal(h.run("url-decode"), undefined);
    assert.equal(nodes["free-tools-codec-output"].value, "   ");
  });
  test(`RAW url-decode [${loc}] valid -> invalid clears stale output`, () => {
    const nodes = { "free-tools-codec-input": { value: "%E0%A4%A" }, "free-tools-codec-output": { value: VALID_DECODED } };
    const h = makeHarness(loc, nodes);
    assert.equal(h.run("url-decode"), undefined);
    assert.deepEqual([nodes["free-tools-codec-input"].value, nodes["free-tools-codec-output"].value], ["%E0%A4%A", ""]);
    assert.deepEqual(h.toasts, [[exp["codec.toast.urlInvalid"], "warning"]]);
  });
  test(`RAW url-decode [${loc}] valid -> empty clears stale output`, () => {
    const nodes = { "free-tools-codec-input": { value: "" }, "free-tools-codec-output": { value: VALID_DECODED } };
    const h = makeHarness(loc, nodes);
    assert.equal(h.run("url-decode"), undefined);
    assert.deepEqual([nodes["free-tools-codec-input"].value, nodes["free-tools-codec-output"].value], ["", ""]);
    assert.deepEqual(h.toasts, [[exp["codec.toast.emptyUrlDecode"], "warning"]]);
  });
  test(`RAW url-decode [${loc}] recovers cleanly after malformed input`, () => {
    const nodes = { "free-tools-codec-input": { value: "%E0%A4%A" }, "free-tools-codec-output": { value: VALID_DECODED } };
    const h = makeHarness(loc, nodes);
    assert.equal(h.run("url-decode"), undefined);
    assert.equal(nodes["free-tools-codec-output"].value, "");
    nodes["free-tools-codec-input"].value = VALID_ENCODED;
    assert.equal(h.run("url-decode"), undefined);
    assert.equal(nodes["free-tools-codec-output"].value, VALID_DECODED);
    assert.deepEqual(h.toasts, [[exp["codec.toast.urlInvalid"], "warning"], [exp["codec.toast.urlDecoded"]]]);
  });
  test(`RAW url-decode [${loc}] tolerates missing optional output node`, () => {
    for (const inp of [VALID_ENCODED, "%E0%A4%A", ""]) {
      const h = makeHarness(loc, { "free-tools-codec-input": { value: inp } });
      assert.equal(h.run("url-decode"), undefined);
    }
  });
}
