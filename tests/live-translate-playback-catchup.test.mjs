import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import {setImmediate as flush} from 'node:timers/promises';

const sourcePath = process.env.RT_STUDIO_SOURCE ||
  new URL('../static/portal/live-translate-studio.js', import.meta.url);
const source = process.env.RT_STUDIO_SOURCE_TEXT || fs.readFileSync(sourcePath, 'utf8');
const response = data => ({ok: true, status: 200, json: async () => data});

function createCatchupFixture({
  pitchProp = 'preservesPitch',
  exposeAudio = true,
  durations = [6.24, 6.576, 3.144],
  rejectPlayIndices = new Set(),
} = {}) {
  const elements = new Map(), contexts = [], sockets = [], decodes = [], starts = [], requests = [];
  const createdMedia = [], playEvents = [], createdUrls = [], revokedUrls = [];
  let sessions = 0, nowMs = 10000, urlCounter = 0;

  const ui = {querySelector(selector) {
    if (!elements.has(selector)) {
      let text = '';
      elements.set(selector, {
        get textContent() { return text; },
        set textContent(value) { text = value; },
        innerHTML: '', value: '', options: [], hidden: false, disabled: false,
        classList: {add() {}, toggle() {}}, appendChild(item) { this.options.push(item); },
      });
    }
    return elements.get(selector);
  }};

  class AudioContext {
    state = 'running'; currentTime = 10; sampleRate = 48000; destination = {}; closes = 0;
    constructor() { contexts.push(this); }
    createMediaStreamSource() { return {connect() {}}; }
    createGain() { return {gain: {value: 0}, connect() {}}; }
    createScriptProcessor() { this.processor = {connect() {}}; return this.processor; }
    createBufferSource() {
      const owner = this;
      return {
        buffer: null, playbackRate: {value: 1},
        connect() {},
        start(at) { starts.push({ctx: owner, at, buffer: this.buffer, rate: this.playbackRate.value}); },
      };
    }
    decodeAudioData(bytes, callback) { decodes.push({ctx: this, bytes, callback}); }
    close() { this.closes++; this.state = 'closed'; return Promise.resolve(); }
    resume() { this.state = 'running'; return Promise.resolve(); }
  }

  class Socket {
    static OPEN = 1; readyState = 1; sent = [];
    constructor(url) { this.url = url; sockets.push(this); }
    send(value) { this.sent.push(value); }
    close() { this.readyState = 3; }
  }

  class FakeBlob {
    constructor(parts, options = {}) {
      this.parts = parts;
      this.type = options.type || '';
    }
  }

  const FakeURL = {
    createObjectURL(blob) {
      urlCounter += 1;
      const url = `blob:fixture/${urlCounter}`;
      createdUrls.push({url, blob});
      return url;
    },
    revokeObjectURL(url) {
      revokedUrls.push(url);
    },
  };

  class FakeAudio {
    playbackRate = 1;
    src = '';
    onended = null;
    onerror = null;
    paused = false;
    playing = false;
    pauseCount = 0;
    constructor() {
      const index = createdMedia.length;
      this.index = index;
      this.duration = durations[index] ?? 1.0;
      if (pitchProp) {
        this[pitchProp] = false;
      }
      createdMedia.push(this);
    }
    play() {
      if (rejectPlayIndices.has(this.index)) {
        return Promise.reject(new Error('fixture play failure'));
      }
      this.paused = false;
      this.playing = true;
      playEvents.push({
        index: this.index,
        atMs: nowMs,
        rate: this.playbackRate,
        pitchPreserved: pitchProp ? this[pitchProp] : undefined,
        src: this.src,
      });
      return Promise.resolve();
    }
    pause() {
      this.paused = true;
      this.playing = false;
      this.pauseCount += 1;
    }
  }

  const globals = {
    console, URLSearchParams, Uint8Array, Int16Array, Float32Array, ArrayBuffer, DataView,
    performance: {now: () => nowMs},
    atob: value => Buffer.from(value, 'base64').toString('binary'),
    Blob: FakeBlob,
    URL: FakeURL,
    MediaStream: class {constructor(tracks) { this.tracks = tracks; }},
    WebSocket: Socket, setTimeout() {},
    navigator: {mediaDevices: {getDisplayMedia: async () => {
      const track = {kind: 'audio', readyState: 'live', stop() { this.readyState = 'ended'; }};
      return {getTracks: () => [track], getAudioTracks: () => [track]};
    }}},
    fetch: async (url, options) => {
      requests.push({url, method: options?.method || 'GET'});
      if (url.endsWith('/auth/me')) return response({data: {csrf_token: 'fixture', account: {
        id: 'fixture-owner', role: 'user', telegram_linked: true,
      }}});
      if (url.endsWith('/core/status')) return response({ok: true, data: {bridge_configured: true}});
      if (url.endsWith('/wallet')) return response({ok: true, data: {balance_xu: 25}});
      if (url.endsWith('/voice/profiles')) return response({ok: true, data: {items: []}});
      if (url.endsWith('/sessions')) {
        sessions++;
        return response({ok: true, session_id: `fixture-${sessions}`, stream_token: 'fixture',
          websocket_url: '/fixture-stream'});
      }
      if (url.endsWith('/stop')) return response({ok: true, state: 'ended'});
      throw new Error(`Unexpected fixture URL ${url}`);
    },
    window: {addEventListener() {}, AudioContext,
      location: {pathname: '/subdub', search: '', protocol: 'https:', host: 'fixture.invalid'}},
    document: {readyState: 'loading', addEventListener() {}},
    MutationObserver: class {observe() {}},
  };
  if (exposeAudio) {
    globals.Audio = FakeAudio;
    globals.window.Audio = FakeAudio;
  }

  const context = vm.createContext(globals);
  const hook = source.replace(/\}\)\(\);\s*$/,
    'globalThis.actualStudio={STATE,startStudioSession,stopStudioSession};\n})();');
  assert.notEqual(hook, source);
  vm.runInContext(hook, context);
  const api = context.actualStudio;

  return {
    api, ui, contexts, sockets, decodes, starts, requests,
    createdMedia, playEvents, createdUrls, revokedUrls,
    setNow(ms) { nowMs = ms; },
    advance(ms) { nowMs += ms; },
    async start() { await api.startStudioSession(ui); const ws = sockets.at(-1); ws.onopen(); return ws; },
    stop() { return api.stopStudioSession(ui); },
    emit(ws, data) { ws.onmessage({data: JSON.stringify(data)}); },
    audio(ws, seq = 1) { this.emit(ws, {type: 'tts.audio', sequence: seq, audio_b64: 'AQIDBA=='}); },
    endMedia(index) {
      const media = createdMedia[index];
      assert(media, `media[${index}] must exist`);
      media.playing = false;
      if (typeof media.onended === 'function') media.onended();
    },
  };
}

test('three ordered tts.audio clips use pitch-preserving serial catch-up without overlap', async () => {
  const f = createCatchupFixture({durations: [6.24, 6.576, 3.144]});
  const ws = await f.start();

  f.setNow(10000);
  f.audio(ws, 1);
  assert.equal(f.createdMedia.length, 1);
  assert.equal(f.playEvents.length, 1);
  assert.equal(f.playEvents[0].index, 0);
  assert.equal(f.playEvents[0].rate, 1);
  assert.equal(f.starts.length, 0);
  assert.equal(f.decodes.length, 0);

  f.setNow(13290);
  f.audio(ws, 2);
  assert.equal(f.playEvents.length, 1, 'clip 2 must not overlap clip 1');

  f.setNow(13360);
  f.audio(ws, 3);
  assert.equal(f.createdMedia.length, 3);
  assert.equal(f.playEvents.length, 1, 'clip 3 must wait in serial queue');

  f.setNow(16240);
  f.endMedia(0);
  assert.equal(f.createdMedia[0].paused, true);
  assert.deepEqual(f.revokedUrls, [f.createdUrls[0].url]);
  assert.equal(f.playEvents.length, 2);
  assert.equal(f.playEvents[1].index, 1);
  assert.equal(f.playEvents[1].rate, 1.5);
  assert.equal(f.playEvents[1].pitchPreserved, true);

  f.setNow(20624);
  f.endMedia(1);
  assert.equal(f.createdMedia[1].paused, true);
  assert.deepEqual(f.revokedUrls, [f.createdUrls[0].url, f.createdUrls[1].url]);
  assert.equal(f.playEvents.length, 3);
  assert.equal(f.playEvents[2].index, 2);
  assert.equal(f.playEvents[2].rate, 1.5);
  assert.equal(f.playEvents[2].pitchPreserved, true);

  f.setNow(22720);
  f.endMedia(2);
  assert.equal(f.createdMedia[2].paused, true);
  assert.deepEqual(f.revokedUrls, f.createdUrls.map(row => row.url));
  await f.stop();
});

test('backlog under 0.75s keeps playbackRate at 1', async () => {
  const f = createCatchupFixture({durations: [1.0, 1.2]});
  const ws = await f.start();

  f.setNow(10000);
  f.audio(ws, 1);
  f.setNow(10800);
  f.audio(ws, 2);
  f.setNow(11000);
  f.endMedia(0);

  assert.equal(f.playEvents.length, 2);
  assert.equal(f.playEvents[0].rate, 1);
  assert.equal(f.playEvents[1].rate, 1);
  await f.stop();
});

test('Stop pauses active and queued media, revokes all Blob URLs, and blocks stale onended', async () => {
  const f = createCatchupFixture({durations: [6.24, 6.576, 3.144]});
  const ws = await f.start();

  f.setNow(10000);
  f.audio(ws, 1);
  f.setNow(12000);
  f.audio(ws, 2);
  f.setNow(12500);
  f.audio(ws, 3);

  await f.stop();
  assert.equal(f.createdMedia.every(item => item.paused), true);
  assert.deepEqual(f.revokedUrls, f.createdUrls.map(row => row.url));
  assert.equal(f.api.STATE.nextPlaybackTime, 0);

  f.endMedia(0);
  assert.equal(f.playEvents.length, 1);
});

test('play failure releases failed item and advances to the next queued clip', async () => {
  const f = createCatchupFixture({durations: [6.24, 6.576], rejectPlayIndices: new Set([0])});
  const ws = await f.start();

  f.setNow(10000);
  f.audio(ws, 1);
  f.setNow(12000);
  f.audio(ws, 2);
  await flush();

  assert.equal(f.createdMedia[0].paused, true);
  assert.equal(f.revokedUrls.includes(f.createdUrls[0].url), true);
  assert.equal(f.playEvents.length, 1);
  assert.equal(f.playEvents[0].index, 1);
  await f.stop();
});

test('mozPreservesPitch fallback is supported and missing pitch property falls back to AudioBuffer', async () => {
  const moz = createCatchupFixture({pitchProp: 'mozPreservesPitch', durations: [6.24, 6.576]});
  const wsMoz = await moz.start();
  moz.setNow(10000);
  moz.audio(wsMoz, 1);
  moz.setNow(12000);
  moz.audio(wsMoz, 2);
  moz.setNow(16240);
  moz.endMedia(0);
  assert.equal(moz.createdMedia[1].mozPreservesPitch, true);
  assert.equal(moz.playEvents[1].rate, 1.5);
  await moz.stop();

  const noPitch = createCatchupFixture({pitchProp: null, exposeAudio: true, durations: [6.24]});
  const wsNoPitch = await noPitch.start();
  noPitch.audio(wsNoPitch, 1);
  assert.equal(noPitch.decodes.length, 1);
  noPitch.decodes[0].callback({fixture: true, duration: 6.24});
  assert.equal(noPitch.starts.length, 1);
  assert.equal(noPitch.starts[0].rate, 1);
  await noPitch.stop();
});
