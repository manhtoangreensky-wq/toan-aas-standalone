const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// The real offscreen script executes unchanged. Only browser audio/extension I/O
// boundaries are doubled; observable source scheduling/cancellation is asserted.
function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
function fixture() {
  const listeners = [], notices = [];
  const sandbox = {
    module: { exports: {} }, Buffer, URL, Uint8Array, Int16Array, DataView,
    setTimeout, clearTimeout,
    console: { log() {}, warn() {}, error() {} },
    chrome: { runtime: {
      onMessage: { addListener(fn) { listeners.push(fn); } },
      sendMessage(event) { notices.push(event); },
    } },
  };
  vm.runInNewContext(fs.readFileSync(path.join(
    __dirname, "../extensions/chrome-live-translate/offscreen.js"), "utf8"), sandbox);
  const api = sandbox.module.exports;
  const makeContext = (decodes = []) => {
    const sources = [], gains = [];
    let gainCalls = 0, ttsGain = null;
    const context = {
      state: "running", currentTime: 10, destination: { kind: "destination" },
      async decodeAudioData(bytes) {
        assert.deepEqual(Array.from(new Uint8Array(bytes)), [1, 2]);
        const next = decodes.shift();
        return next ? next.promise : { duration: 2, id: "default" };
      },
      createBufferSource() {
        const source = {
          buffer: null, started: [], stopped: 0, disconnected: 0,
          connect(target) { assert.equal(target, ttsGain || context.destination); },
          start(at) { this.started.push(at); },
          stop() { this.stopped++; },
          disconnect() { this.disconnected++; },
          onended: null,
        };
        sources.push(source);
        return source;
      },
      close() { this.state = "closed"; return Promise.resolve(); },
      sampleRate: 48000,
      createGain() {
        gainCalls += 1;
        if (gainCalls === 1) return gain;
        if (gainCalls === 2) return (ttsGain = makeGain());
        return makeGain();
      },
      createMediaStreamSource() { return { connect() {} }; },
      createScriptProcessor() { return { connect() {}, disconnect() {} }; },
    };
    const makeGain = (values) => ({ gain: {
      cancelScheduledValues(at) { assert.equal(at, context.currentTime); },
      setValueAtTime(value, at) {
        assert.equal(at, context.currentTime);
        if (values) values.push(value);
      },
    }, connect(target) { assert.equal(target, context.destination); }, disconnect() {} });
    const gain = makeGain(gains);
    return { context, gain, sources, gains };
  };
  const use = graph => {
    api.setAudioContext(graph.context);
    api.setOriginalGainNode(graph.gain);
    api.setIsCapturing(true);
  };
  const mute = value => listeners[0]({ type: "SET_DUB_MUTED", muted: value }, {}, () => {});
  const audio = () => api.handleDownstreamEvent(JSON.stringify({
    type: "tts.audio", audio_b64: "AQI=", format: "mp3",
  }));
  const restart = async graph => {
    sandbox.window = { AudioContext: function () { return graph.context; } };
    sandbox.navigator = { mediaDevices: { async getUserMedia() {
      return { getTracks() { return [{ stop() {} }]; } };
    } } };
    sandbox.WebSocket = class {
      static OPEN = 1;
      constructor() { this.readyState = 1; }
      close() { this.readyState = 3; }
      send() {}
    };
    await api.startCapture("synthetic-capture-id", {
      websocketUrl: "wss://unit.invalid/no-network",
    });
  };
  const socket = () => {
    const ws = { readyState: 1, send() {}, close() { this.readyState = 3; } };
    api.attachWebSocketHandlers(ws);
    api.setWebSocket(ws);
    return ws;
  };
  return { api, makeContext, use, mute, audio, notices, restart, socket };
}
const tick = () => new Promise(resolve => setImmediate(resolve));

test("valid TTS schedules once and restores original source after completion", async () => {
  const f = fixture(), graph = f.makeContext();
  f.use(graph);
  await f.audio();
  assert.equal(graph.sources.length, 1);
  assert.deepEqual(graph.sources[0].started, [10]);
  assert.equal(graph.gains.at(-1), 0.25);
  graph.sources[0].onended();
  assert.equal(graph.gains.at(-1), 1);
});

test("mute during delayed decode prevents its later scheduling", async () => {
  const f = fixture(), decode = deferred(), graph = f.makeContext([decode]);
  f.use(graph);
  const pending = f.audio();
  await tick();
  f.mute(true);
  decode.resolve({ duration: 2 });
  await pending;
  assert.equal(graph.sources.length, 0, "muted pending audio must not start");
  assert.notEqual(graph.gains.at(-1), 0.25, "no phantom duck after mute");
});

test("mute cancels active and future scheduled sources, not only new messages", async () => {
  const f = fixture(), graph = f.makeContext();
  f.use(graph);
  await f.audio();
  await f.audio();
  assert.deepEqual(graph.sources.map(source => source.started[0]), [10, 12]);
  f.mute(true);
  assert.deepEqual(graph.sources.map(source => source.stopped), [1, 1]);
  assert.deepEqual(graph.sources.map(source => source.disconnected), [1, 1]);
  assert.equal(graph.gains.at(-1), 1);
});

test("mute then unmute never resurrects a previously pending decode", async () => {
  const f = fixture(), decode = deferred(), graph = f.makeContext([decode]);
  f.use(graph);
  const pending = f.audio();
  await tick();
  f.mute(true);
  f.mute(false);
  decode.resolve({ duration: 2 });
  await pending;
  assert.equal(graph.sources.length, 0);
  await f.audio();
  assert.equal(graph.sources.length, 1, "new unmuted audio remains enabled");
});

test("force Stop invalidates old decode before a successor context exists", async () => {
  const f = fixture(), decode = deferred(), old = f.makeContext([decode]);
  f.use(old);
  const pending = f.audio();
  await tick();
  const next = f.makeContext();
  await f.restart(next);
  decode.resolve({ duration: 2 });
  await pending;
  assert.equal(old.sources.length, 0);
  assert.equal(next.sources.length, 0, "old decoded audio must not cross sessions");
  await f.audio();
  assert.equal(next.sources.length, 1);
});

test("Stop authority failure still silences local pending playback", async () => {
  const f = fixture(), decode = deferred(), graph = f.makeContext([decode]);
  f.use(graph);
  const pending = f.audio();
  await tick();
  const result = await f.api.stopCapture();
  assert.equal(result.ok, false, "server Stop failure must remain failure");
  decode.resolve({ duration: 2 });
  await pending;
  assert.equal(graph.sources.length, 0);
  assert.equal(f.api.getAudioContext(), graph.context, "retry authority kept");
});

test("decoder failure never leaves a permanent duck and does not poison successor", async () => {
  const f = fixture(), decode = deferred(), graph = f.makeContext([decode]);
  f.use(graph);
  const pending = f.audio();
  await tick();
  decode.reject(new Error("synthetic decode error"));
  await pending;
  assert.equal(graph.sources.length, 0);
  assert.notEqual(graph.gains.at(-1), 0.25);
  await f.audio();
  assert.equal(graph.sources.length, 1);
});

test("decode completion races cannot reverse the arrival order", async () => {
  const f = fixture(), first = deferred(), second = deferred();
  const graph = f.makeContext([first, second]);
  f.use(graph);
  const a = f.audio(), b = f.audio();
  await tick();
  second.resolve({ duration: 3, id: "second" });
  first.resolve({ duration: 2, id: "first" });
  await Promise.all([a, b]);
  assert.deepEqual(graph.sources.map(source => source.buffer.id), ["first", "second"]);
  assert.deepEqual(graph.sources.map(source => source.started[0]), [10, 12]);
});

test("old onended cannot un-duck a successor session still speaking", async () => {
  const f = fixture(), old = f.makeContext();
  f.use(old);
  await f.audio();
  const staleEnded = old.sources[0].onended;
  const next = f.makeContext();
  await f.restart(next);
  await f.audio();
  assert.equal(next.gains.at(-1), 0.25);
  staleEnded();
  assert.equal(next.gains.at(-1), 0.25, "old callbacks cannot restore successor gain");
});

test("mute resets decode lane so unresolved old decode does not block new sound", async () => {
  const f = fixture(), decode = deferred(), graph = f.makeContext([decode]);
  f.use(graph);
  const old = f.audio();
  await tick();
  f.mute(true);
  f.mute(false);
  const next = f.audio();
  await tick();
  assert.equal(graph.sources.length, 1, "new lane must run before old decode resolves");
  decode.resolve({ duration: 2 });
  await Promise.all([old, next]);
  assert.equal(graph.sources.length, 1);
});

test("new late TTS after Stop failure cannot start even with retained context", async () => {
  const f = fixture(), graph = f.makeContext();
  f.use(graph);
  const result = await f.api.stopCapture();
  assert.equal(result.ok, false);
  assert.equal(f.api.getIsCapturing(), false);
  await f.audio();
  assert.equal(graph.sources.length, 0);
});

test("old socket messages cannot play or ACK inside a successor session", async () => {
  const f = fixture(), old = f.makeContext();
  f.use(old);
  const socket = f.socket();
  const next = f.makeContext();
  await f.restart(next);
  socket.onmessage({ data: JSON.stringify({ type: "tts.audio", audio_b64: "AQI=" }) });
  socket.onmessage({ data: JSON.stringify({ type: "ack", seq: 99 }) });
  await tick();
  assert.equal(next.sources.length, 0);
  assert.equal(f.api.getLastAckSeq(), 0);
  f.api.getWebSocket().onmessage({ data: JSON.stringify({ type: "ack", seq: 1 }) });
  assert.equal(f.api.getLastAckSeq(), 1, "current socket ACK is preserved");
});
