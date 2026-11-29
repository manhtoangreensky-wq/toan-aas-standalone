import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

// Catch customer-visible implementation vocabulary in the actual public renderer.
const filename = process.env.PUBLIC_AUTH_SOURCE || new URL("../static/portal/portal-auth.js", import.meta.url);
const source = fs.readFileSync(filename, "utf8").replace(/\r\n/g, "\n");
const start = source.indexOf("  const text = {"), end = source.indexOf("  const state = { providers:", start);
assert(start > 0 && end > start);
const dictionary = locale => vm.runInNewContext(source.slice(start, end) + "\ntext", {locale});
function functionSource(name) {
  const begin = source.indexOf("  function " + name + "(");
  const finish = source.indexOf("\n  }\n", begin) + 5;
  assert(begin >= 0 && finish > begin);
  return source.slice(begin, finish);
}
const renderer = functionSource("safe") + "\n" + functionSource("queryNotice");
const technical = /\b(?:OAuth|canonical|signed session|Web|Bot|provider|server|token)\b|规范数据|会话|访问令牌|máy chủ|nhà cung cấp/i;
const plain = value => value.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
function notice(locale, search, route = "/login") {
  return vm.runInNewContext(renderer + "\nqueryNotice()", {
    path: route, text: dictionary(locale), URLSearchParams, window: {location: {search}}
  });
}
for (const locale of ["vi", "en", "zh"]) {
  test(locale + ": all fixed public-entry copy is natural customer language", () => {
    const values = Object.values(dictionary(locale));
    assert(values.every(value => typeof value === "string" && value.length > 0));
    assert.doesNotMatch(values.join("\n"), technical);
    if (locale === "vi") assert.doesNotMatch(values.join("\n"), /\b(?:Email|Workspace|Media|Studio)\b/i);
  });
  for (const reason of ["cancelled", "failed", "state", "session", "link-required"]) {
    test(locale + ": " + reason + " renders meaningful localized help, not a protocol heading", () => {
      const html = notice(locale, "?oauth=" + reason);
      assert(html.includes('class="portal-notice"') && html.includes("<p>"));
      assert(html.match(/<p>([\s\S]+)<\/p>/)?.[1]?.trim(), "Notice body must not be empty");
      assert.doesNotMatch(plain(html), technical);
      assert.equal(html.match(/<strong>(.*?)<\/strong>/)?.[1], dictionary(locale).login);
    });
  }
  test(locale + ": registration notice keeps conditional account wording without internal jargon", () => {
    const html = notice(locale, "?registered=1");
    assert(html.includes("portal-notice--info"));
    assert.match(plain(html), {vi: /Nếu.*chưa/, en: /If.*not registered/, zh: /如果.*尚未注册/}[locale]);
    assert.doesNotMatch(plain(html), technical);
    assert.equal(notice(locale, "?registered=1", "/register"), "");
  });
  test(locale + ": query policy and precedence remain the actual finite notice behavior", () => {
    assert.equal(notice(locale, "?oauth=unknown"), "");
    assert.equal(notice(locale, "?oauth=FAILED"), "");
    assert.equal(notice(locale, "?oauth=%3Cscript%3E"), "");
    assert.equal(notice(locale, "?registered=0"), "");
    assert.equal(notice(locale, "?registered=1&oauth=failed"), notice(locale, "?registered=1"));
  });
  test(locale + ": named services, account-linking guidance and security warning remain useful", () => {
    const text = dictionary(locale), all = Object.values(text).join("\n");
    for (const name of ["Google", "Apple ID", "Gmail", "Telegram", "@toanaasbot", "TOAN AAS"]) assert(all.includes(name));
    assert(text.telegramButtonTitle.includes("@toanaasbot"));
    assert(text.telegramButtonLabel.includes("Telegram"));
    assert(text.telegramUnavailable.includes("Telegram") && text.telegramWaiting.includes("Telegram"));
    assert.match(text.oauthFailed, {vi: /không chia sẻ.*mã xác minh/, en: /never share verification codes/, zh: /不要.*分享验证码/}[locale]);
    assert.match(text.oauthLinkRequired, {vi: /đăng nhập.*Tài khoản/, en: /Sign in.*Account/, zh: /登录.*账户/}[locale]);
  });
}
