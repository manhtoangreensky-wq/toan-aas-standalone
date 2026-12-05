const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Real extension programs; only Chrome/network/timer boundaries are synthetic.
function fixture(file) {
  const listeners = [], notices = [], tabNotices = [], timers = new Set();
  const sandbox = {
    module: { exports: {} }, Buffer, URL, Uint8Array, Int16Array, DataView,
    console: { log() {}, warn() {}, error() {} },
    setTimeout(fn) { const item = { fn }; timers.add(item); return item; },
    clearTimeout(item) { timers.delete(item); },
    chrome: {
      runtime: {
        onMessage: { addListener(fn) { listeners.push(fn); } },
        lastError: null,
        sendMessage(event, cb) {
          notices.push(event);
          if (cb) cb({ ok: true, via: "local_forced" });
          return Promise.resolve();
        },
      },
      tabs: {
        async sendMessage(tabId, event) { tabNotices.push({ tabId, event }); },
      },
    },
  };
  vm.runInNewContext(fs.readFileSync(path.join(
    __dirname, "../extensions/chrome-live-translate", file), "utf8"), sandbox);
  return { api: sandbox.module.exports, notices, tabNotices, timers, listeners };
}
function socket(f) {
  const ws = {
    readyState: 1, send() {},
    close() { this.readyState = 3; this.onclose?.({ code: 1000, reason: "" }); },
  };
  f.api.attachWebSocketHandlers(ws);
  f.api.setWebSocket(ws);
  return ws;
}
const tick = () => new Promise(resolve => setImmediate(resolve));

test("fatal server event stops capture immediately instead of capturing into a dead session", async () => {
  const f = fixture("offscreen.js");
  f.api.setIsCapturing(true);
  const config = { websocketUrl: "wss://unit.invalid/stream?token=synthetic" };
  f.api.setCurrentConfig(config);
  f.api.recordUnackedFrame(1, new Uint8Array([1, 0, 0, 0]));
  socket(f);
  await f.api.handleDownstreamEvent(JSON.stringify({
    type: "session.error", error_code: "REALTIME_PROCESSING_FAILED",
    message: "Phiên dịch đã dừng.", fatal: true,
  }));
  assert.equal(f.api.getIsCapturing(), false);
  assert.equal(f.api.getReconnectTimer(), null);
  assert.equal(f.notices.filter(e => e.type === "OFFSCREEN_ERROR").length, 1);
  assert.equal(f.api.getCurrentConfig(), config, "do not invent authoritative Stop");
  assert.equal(f.api.unackedFrames.size, 1, "do not falsely ACK or discard unfinished audio");
});

test("server processing close4410 never reconnects the permanently failed session", () => {
  const f = fixture("offscreen.js");
  f.api.setIsCapturing(true);
  const ws = socket(f);
  ws.onclose({ code: 4410, reason: "Realtime processing stopped" });
  assert.equal(f.api.getIsCapturing(), false);
  assert.equal(f.timers.size, 0);
  assert.equal(f.api.getReconnectAttempts(), 0);
  assert.equal(f.notices.filter(e => e.type === "OFFSCREEN_ERROR").length, 1);
});

test("nonfatal error is displayed without stopping an otherwise usable capture", async () => {
  const f = fixture("offscreen.js");
  f.api.setIsCapturing(true);
  socket(f);
  await f.api.handleDownstreamEvent(JSON.stringify({
    type: "session.error", error_code: "SYNTHETIC_WARNING",
    message: "Thông báo tổng hợp", fatal: false,
  }));
  assert.equal(f.api.getIsCapturing(), true);
  assert.equal(f.notices.some(e => e.type === "OFFSCREEN_ERROR"), false);
  assert.equal(f.notices.some(e => e.type === "SERVER_EVENT"), true);
});

test("late terminal close on an old socket cannot stop the successor capture", () => {
  const f = fixture("offscreen.js");
  f.api.setIsCapturing(true);
  const old = socket(f), current = socket(f);
  old.onclose({ code: 4410, reason: "old session ended" });
  assert.equal(f.api.getIsCapturing(), true);
  assert.equal(f.api.getWebSocket(), current);
  assert.equal(f.notices.some(e => e.type === "OFFSCREEN_ERROR"), false);
  assert.equal(f.timers.size, 0);
});

test("ordinary current-socket disconnection retains bounded reconnect behavior", () => {
  const f = fixture("offscreen.js");
  f.api.setIsCapturing(true);
  const ws = socket(f);
  ws.onclose({ code: 1006, reason: "synthetic transient disconnect" });
  assert.equal(f.api.getIsCapturing(), true);
  assert.equal(f.api.getReconnectAttempts(), 1);
  assert.equal(f.timers.size, 1);
});

test("background delivers failure to the original tab after forced teardown clears activeSession", async () => {
  const f = fixture("background.js");
  f.api.setActiveSession({
    active: true, tabId: 17, sessionId: "synthetic", streamToken: "synthetic",
    websocketUrl: "wss://unit.invalid/stream",
  });
  f.listeners[0]({ type: "OFFSCREEN_ERROR", error: "Lỗi tổng hợp" }, {}, () => {});
  await tick();
  assert.equal(f.api.getActiveSession(), null);
  const failures = f.tabNotices.filter(e => e.event.type === "SESSION_FAILED");
  assert.equal(failures.length, 1);
  assert.equal(failures[0].tabId, 17);
  assert.equal(failures[0].event.error, "Lỗi tổng hợp");
});
