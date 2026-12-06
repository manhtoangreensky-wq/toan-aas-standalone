const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// Execute the actual capture program. Only browser/device/socket I/O is doubled.
function fixture() {
  const listeners = [], gains = [], processors = [], sources = [], frames = [];
  const destination = { kind: "destination" };
  const context = {
    state: "running", currentTime: 10, sampleRate: 16000, destination,
    createGain() {
      const node = {
        values: [], target: null, disconnected: 0,
        gain: {
          cancelScheduledValues() {},
          setValueAtTime(value) { node.values.push(value); },
        },
        connect(target) { node.target = target; },
        disconnect() { node.disconnected++; },
      };
      gains.push(node);
      return node;
    },
    createMediaStreamSource() { return { connect() {} }; },
    createScriptProcessor() {
      const node = { connect() {}, disconnect() {}, onaudioprocess: null };
      processors.push(node);
      return node;
    },
    async decodeAudioData() { return { duration: 2 }; },
    createBufferSource() {
      const source = {
        target: null, starts: [], stops: 0, onended: null,
        connect(target) { source.target = target; },
        start(at) { source.starts.push(at); },
        stop() { source.stops++; },
        disconnect() {},
      };
      sources.push(source);
      return source;
    },
    async close() { context.state = "closed"; },
  };
  const sandbox = {
    module: { exports: {} }, Buffer, URL, Uint8Array, Int16Array, DataView,
    setTimeout, clearTimeout,
    console: { log() {}, warn() {}, error() {} },
    chrome: { runtime: {
      onMessage: { addListener(fn) { listeners.push(fn); } },
      sendMessage() {},
    } },
    window: { AudioContext: function () { return context; } },
    navigator: { mediaDevices: { async getUserMedia() {
      return { getTracks() { return [{ stop() {} }]; } };
    } } },
    WebSocket: class {
      static OPEN = 1;
      constructor() { this.readyState = 1; }
      send(frame) { frames.push(frame); }
      close() { this.readyState = 3; }
    },
  };
  const source = process.env.RT_OFFSCREEN_SOURCE_TEXT ||
    fs.readFileSync(path.join(__dirname, "../extensions/chrome-live-translate/offscreen.js"), "utf8");
  vm.runInNewContext(source, sandbox);
  const api = sandbox.module.exports;
  const control = (type, volume) => listeners[0]({ type, volume }, {}, () => {});
  const mute = value => listeners[0]({ type: "SET_DUB_MUTED", muted: value }, {}, () => {});
  const start = () => api.startCapture("synthetic-no-device", {
    websocketUrl: "wss://unit.invalid/no-network",
  });
  const audio = () => api.handleDownstreamEvent(JSON.stringify({
    type: "tts.audio", audio_b64: "AQI=", format: "mp3",
  }));
  return { api, gains, processors, sources, frames, context, control, mute, start, audio };
}

test("capture creates independent original/dub playback gains and routes TTS through dub gain", async () => {
  const f = fixture();
  await f.start();
  assert.equal(f.gains.length, 2);
  assert.notEqual(f.gains[0], f.gains[1]);
  f.control("SET_ORIGINAL_VOLUME", 0.4);
  f.control("SET_DUB_VOLUME", 0.7);
  await f.audio();
  assert.equal(f.sources[0].target, f.gains[1]);
  assert.equal(f.gains[0].values.at(-1), 0.1);
  assert.equal(f.gains[1].values.at(-1), 0.7);
  f.sources[0].onended();
  assert.equal(f.gains[0].values.at(-1), 0.4);
  await f.api.stopCapture({ force: true });
});

test("mute then adjust dub volume then unmute restores the selected gain for new audio", async () => {
  const f = fixture();
  await f.start();
  f.mute(true);
  f.control("SET_DUB_VOLUME", 0.6);
  f.mute(false);
  await f.audio();
  assert.equal(f.sources.length, 1);
  assert.equal(f.sources[0].target.values.at(-1), 0.6);
  await f.api.stopCapture({ force: true });
});

test("muting original playback never mutes the PCM sent for recognition", async () => {
  const f = fixture();
  await f.start();
  f.control("SET_ORIGINAL_VOLUME", 0);
  f.processors[0].onaudioprocess({
    inputBuffer: { getChannelData() { return new Float32Array([0.5, -0.5]); } },
  });
  assert.equal(f.frames.length, 1);
  const frame = new DataView(f.frames[0]);
  assert.equal(frame.getUint32(0, true), 1);
  assert.equal(frame.getInt16(4, true), 16383);
  assert.equal(frame.getInt16(6, true), -16384);
  assert.equal(f.gains[0].values.at(-1), 0);
  await f.api.stopCapture({ force: true });
});

test("controls before capture are honored at graph creation and values remain bounded", async () => {
  const f = fixture();
  f.control("SET_ORIGINAL_VOLUME", 0.3);
  f.control("SET_DUB_VOLUME", 0.8);
  await f.start();
  assert.equal(f.gains[0].values.at(-1), 0.3);
  assert.equal(f.gains[1].values.at(-1), 0.8);
  f.control("SET_ORIGINAL_VOLUME", -1);
  f.control("SET_DUB_VOLUME", 4);
  assert.equal(f.gains[0].values.at(-1), 0);
  assert.equal(f.gains[1].values.at(-1), 1);
  await f.api.stopCapture({ force: true });
});

test("forced teardown disconnects both local playback gain nodes", async () => {
  const f = fixture();
  await f.start();
  await f.api.stopCapture({ force: true });
  assert.equal(f.gains[0].disconnected, 1);
  assert.equal(f.gains[1].disconnected, 1);
  assert.equal(f.context.state, "closed");
});
