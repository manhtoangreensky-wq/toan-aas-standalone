// Optional rendered regression. Requires an existing Playwright installation.
// Never attaches to user Chrome, creates a live session or permits network I/O.
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || "playwright");
const root = path.resolve(__dirname, "../..");
const ext = path.join(root, "extensions/chrome-live-translate");
const output = process.env.EXTENSION_UI_EVIDENCE_DIR;
const base = "1eacfaf79796031723ddf88a2ecfdf0764936025";
const current = {
  js: fs.readFileSync(path.join(ext, "content.js"), "utf8"),
  css: fs.readFileSync(path.join(ext, "content.css"), "utf8"),
};
async function mount(browser, width, input, stopMode = "ok") {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  let outbound = 0;
  await context.route("**/*", route => { outbound++; return route.abort(); });
  const page = await context.newPage(), errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.setContent("<html><head><title>Controlled extension QA</title></head><body style='background:white'></body></html>");
  await page.evaluate(mode => {
    window.events = []; window.listeners = [];
    window.chrome = { runtime: {
      onMessage: { addListener(fn) { window.listeners.push(fn); } },
      sendMessage(message) {
        window.events.push(message);
        if (message.type === "STOP_CAPTURE") {
          if (mode === "pending") return new Promise((resolve, reject) => {
            window.resolveStop = resolve; window.rejectStop = reject;
          });
          if (mode === "reject") return Promise.reject(new Error("CONTROLLED_REJECTION"));
          return Promise.resolve({ ok: mode === "ok" });
        }
        return Promise.resolve({ ok: true });
      },
    } };
  }, stopMode);
  await page.addStyleTag({ content: input.css });
  await page.addScriptTag({ content: input.js });
  const send = message => page.evaluate(row => window.listeners.forEach(fn => fn(row)), message);
  await send({ type: "SESSION_STARTED", config: { mode: "LIVE_DUB_BILINGUAL" } });
  await send({ type: "SERVER_EVENT", data: { type: "translation.final", translated_text: "Đã đến lúc phải làm rồi", start_ms: 1000, end_ms: 2400 } });
  return { page, context, send, errors, outbound: () => outbound };
}
async function box(page) {
  return page.locator("#toan-aas-window").boundingBox();
}
async function contrast(page, id) {
  return page.locator(id).evaluate(element => {
    const rgba = value => { const a = value.match(/[\d.]+/g).map(Number); return [...a.slice(0, 3), a[3] ?? 1]; };
    const layers = [];
    for (let node = element; node; node = node.parentElement) layers.push(rgba(getComputedStyle(node).backgroundColor));
    let background = [255, 255, 255];
    for (const c of layers.reverse()) background = background.map((v, i) => c[i] * c[3] + v * (1 - c[3]));
    const luminance = color => color.slice(0, 3).map(v => {
      const s = v / 255; return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
    }).reduce((sum, v, i) => sum + v * [.2126, .7152, .0722][i], 0);
    const a = [luminance(rgba(getComputedStyle(element).color)), luminance(background)].sort((a, b) => b - a);
    return (a[0] + .05) / (a[1] + .05);
  });
}
(async () => {
  const browser = await chromium.launch({ headless: true }), result = {
    mode: "CONTROLLED_NOT_LIVE", providerCalls: 0, cases: [],
  };
  try {
    const baseline = {};
    for (const [key, name] of [["js", "content.js"], ["css", "content.css"]]) {
      baseline[key] = execFileSync("git", ["-C", root, "show", `${base}:extensions/chrome-live-translate/${name}`], { encoding: "utf8" });
    }
    const old = await mount(browser, 1440, baseline);
    const oldBox = await box(old.page);
    await old.context.close();
    for (const width of [1440, 768, 360]) {
      const f = await mount(browser, width, current), page = f.page;
      const measured = await box(page);
      assert.ok(measured.x >= 0 && measured.x + measured.width <= width);
      if (width === 1440) assert.ok(measured.width * measured.height / (oldBox.width * oldBox.height) <= .4);
      assert.equal(await page.locator("#toan-aas-orig-text").isVisible(), false);
      assert.equal(await page.locator("#toan-aas-btn-volume svg").count(), 1);
      await page.locator("#toan-aas-btn-volume").click();
      for (const [id, value, type] of [
        ["original-volume", "35", "SET_ORIGINAL_VOLUME"], ["dub-volume", "80", "SET_DUB_VOLUME"],
      ]) {
        await page.locator(`#toan-aas-${id}`).evaluate((element, next) => {
          element.value = next; element.dispatchEvent(new Event("input", { bubbles: true }));
        }, value);
        assert.equal(await page.evaluate(([kind, volume]) => window.events.some(row => row.type === kind && row.volume === volume), [type, Number(value) / 100]), true);
      }
      await page.locator("#toan-aas-bg-opacity").evaluate(element => {
        element.value = "35"; element.dispatchEvent(new Event("input", { bubbles: true }));
      });
      await page.locator("#toan-aas-show-original").check();
      for (const id of ["#toan-aas-trans-text", "#toan-aas-orig-text"]) {
        assert.ok(await contrast(page, id) >= 4.5);
        assert.equal(await page.locator(id).evaluate(el => getComputedStyle(el).opacity), "1");
      }
      await page.locator("#toan-aas-btn-min").click();
      await page.locator("#toan-aas-pill").focus();
      assert.equal(await page.evaluate(() => document.activeElement.id), "toan-aas-pill");
      await page.keyboard.press("Enter");
      assert.equal(await page.locator("#toan-aas-window").isVisible(), true);
      await page.setViewportSize({ width, height: 400 });
      for (let n = 0; n < 6; n++) await page.locator("#toan-aas-font-inc").click();
      const text = "Tiếng Việt có dấu và phụ đề dài. ".repeat(70);
      await f.send({ type: "SERVER_EVENT", data: { type: "translation.final", translated_text: text } });
      const longBox = await box(page);
      assert.ok(longBox.y >= 0 && longBox.y + longBox.height <= 400);
      assert.equal(await page.locator("#toan-aas-trans-text").textContent(), text);
      assert.equal(await page.locator(".toan-aas-body").evaluate(el => el.scrollHeight > el.clientHeight), true);
      if (output) {
        fs.mkdirSync(output, { recursive: true });
        await page.screenshot({ path: path.join(output, `compact-long-${width}.png`) });
      }
      assert.equal(f.outbound(), 0); assert.deepEqual(f.errors, []);
      result.cases.push({ width, measured, longBox, pass: true });
      await f.context.close();
    }
    for (const mode of ["CAPTION_ONLY", "CAPTION_TRANSLATE", "LIVE_DUB_BILINGUAL"]) {
      const f = await mount(browser, 768, current);
      await f.send({ type: "SESSION_STARTED", config: { mode } });
      await f.send({ type: "SERVER_EVENT", data: { type: "stt.final", text: "Source only" } });
      const text = await f.page.locator("#toan-aas-trans-text").innerText();
      assert.equal(text === "Source only", mode === "CAPTION_ONLY");
      await f.send({ type: "SERVER_EVENT", data: { type: "tts.audio", error: "CONTROLLED_TTS_FAILURE" } });
      assert.equal(await f.page.locator("#toan-aas-orig-text").isVisible(), true);
      assert.equal(f.outbound(), 0); assert.deepEqual(f.errors, []);
      result.cases.push({ mode, pass: true }); await f.context.close();
    }
    for (const mode of ["ok", "false", "reject", "pending"]) {
      const f = await mount(browser, 768, current, mode);
      await f.page.locator("#toan-aas-btn-close").click();
      if (mode === "pending") {
        assert.equal(await f.page.locator("#toan-aas-btn-close").isDisabled(), true);
        assert.equal(await f.page.locator("#toan-aas-window").isVisible(), true);
        await f.page.evaluate(() => window.resolveStop({ ok: true }));
      }
      if (mode === "ok" || mode === "pending") await f.page.locator("#toan-aas-live-widget-root").waitFor({ state: "hidden" });
      else {
        assert.equal(await f.page.locator("#toan-aas-window").isVisible(), true);
        assert.equal(await f.page.locator("#toan-aas-btn-close").isDisabled(), false);
      }
      assert.deepEqual(f.errors, []); assert.equal(f.outbound(), 0);
      result.cases.push({ stop: mode, pass: true }); await f.context.close();
    }
    for (const oldResult of ["ok", "false", "reject"]) {
      const f = await mount(browser, 768, current, "pending");
      await f.page.locator("#toan-aas-btn-close").click();
      await f.send({ type: "SESSION_STARTED", config: { mode: "LIVE_DUB_BILINGUAL" } });
      await f.send({ type: "SERVER_EVENT", data: { type: "translation.final", translated_text: "Successor caption" } });
      await f.page.evaluate(value => value === "reject" ? window.rejectStop(new Error("OLD_FAILURE"))
        : window.resolveStop({ ok: value === "ok" }), oldResult);
      assert.equal(await f.page.locator("#toan-aas-window").isVisible(), true);
      assert.equal(await f.page.locator("#toan-aas-trans-text").innerText(), "Successor caption");
      assert.equal(await f.page.locator("#toan-aas-btn-close").isDisabled(), false);
      assert.deepEqual(f.errors, []); assert.equal(f.outbound(), 0);
      result.cases.push({ staleStop: oldResult, pass: true }); await f.context.close();
    }
    const successor = await mount(browser, 768, current, "pending");
    await successor.page.locator("#toan-aas-btn-close").click();
    await successor.page.evaluate(() => { window.resolveOldStop = window.resolveStop; });
    await successor.send({ type: "SESSION_STARTED", config: { mode: "LIVE_DUB_BILINGUAL" } });
    assert.equal(await successor.page.locator("#toan-aas-btn-close").isDisabled(), false);
    await successor.page.locator("#toan-aas-btn-close").click();
    await successor.page.evaluate(() => window.resolveOldStop({ ok: true }));
    assert.equal(await successor.page.locator("#toan-aas-btn-close").isDisabled(), true);
    assert.equal(await successor.page.locator("#toan-aas-window").isVisible(), true);
    await successor.page.evaluate(() => window.resolveStop({ ok: true }));
    await successor.page.locator("#toan-aas-live-widget-root").waitFor({ state: "hidden" });
    assert.deepEqual(successor.errors, []);
    result.cases.push({ staleStopFinally: "does not unlock successor pending Stop", pass: true });
    await successor.context.close();
    console.log(JSON.stringify(result));
  } finally { await browser.close(); }
})().catch(error => { console.error(error.stack); process.exitCode = 1; });
