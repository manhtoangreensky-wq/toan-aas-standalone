import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
const source = fs.readFileSync(process.env.PUBLIC_AUTH_SOURCE ||
  new URL("../static/portal/portal-auth.js", import.meta.url), "utf8").replace(/\r\n/g, "\n");
const begin = source.indexOf("  const text = {"), end = source.indexOf("  const state = { providers:", begin);
assert(begin > 0 && end > begin);
const header = source.match(/<strong>TOAN AAS<\/strong><small>\$\{safe\(text\.brand\)\}<\/small>/)?.[0];
assert(header, "Actual header consumer must remain");
for (const locale of ["vi", "en", "zh"]) {
  test(locale + ": actual header does not repeat the same brand as its subtitle", () => {
    const text = vm.runInNewContext(source.slice(begin, end) + "\ntext", {locale});
    const safe = value => value.replace(/[&<>'"]/g, character =>
      ({"&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;"}[character]));
    const html = vm.runInNewContext("`" + header + "`", {text, safe});
    const title = html.match(/<strong>(.*?)<\/strong>/)?.[1], subtitle = html.match(/<small>(.*?)<\/small>/)?.[1];
    assert(subtitle && title);assert.notEqual(subtitle, title);
  });
}
