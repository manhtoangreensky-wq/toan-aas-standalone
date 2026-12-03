import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import {setImmediate as flush} from 'node:timers/promises';

const sourcePath = process.env.RT_STUDIO_SOURCE ||
  new URL('../static/portal/live-translate-studio.js', import.meta.url);
const source = process.env.RT_STUDIO_SOURCE_TEXT || fs.readFileSync(sourcePath, 'utf8');
const response = data => ({ok: true, status: 200, json: async () => data});

function fixture() {
  const elements = new Map(), dom = [], contexts = [], sockets = [], decodes = [], starts = [], requests = [];
  let sessions = 0;
  const ui = {querySelector(selector) {
    if (!elements.has(selector)) {
      let text = '';
      elements.set(selector, {
        get textContent() { return text; },
        set textContent(value) { text = value; dom.push({selector, value}); },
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
      return {buffer: null, connect() {}, start(at) { starts.push({ctx: owner, at, buffer: this.buffer}); }};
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
  const context = vm.createContext({
    console, URLSearchParams, Uint8Array, Int16Array, Float32Array, ArrayBuffer, DataView,
    atob: value => Buffer.from(value, 'base64').toString('binary'),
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
        assert.equal(options.method, 'POST');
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
  });
  const hook = source.replace(/\}\)\(\);\s*$/,
    'globalThis.actualStudio={STATE,startStudioSession,stopStudioSession};\n})();');
  assert.notEqual(hook, source);
  vm.runInContext(hook, context);
  const api = context.actualStudio;
  return {
    api, ui, dom, contexts, sockets, decodes, starts, requests,
    async start() { await api.startStudioSession(ui); const ws = sockets.at(-1); ws.onopen(); return ws; },
    stop() { return api.stopStudioSession(ui); },
    emit(ws, data) { ws.onmessage({data: JSON.stringify(data)}); },
    audio(ws) { this.emit(ws, {type: 'tts.audio', audio_b64: 'AQIDBA=='}); },
    decode(index = 0) { decodes[index].callback({fixture: true, duration: 1.2}); },
  };
}

test('actual processor/socket/DOM/audio seams run without provider or browser', async () => {
  const f = fixture(), ws = await f.start();
  const capture = f.api.STATE.audioCtx;
  capture.processor.onaudioprocess({inputBuffer: {getChannelData: () => new Float32Array(19200)}});
  assert.equal(ws.sent.length, 2);
  assert.equal(new DataView(ws.sent[0]).getUint32(0, true), 1);
  f.emit(ws, {type: 'stt.final', source_text: 'synthetic source'});
  f.emit(ws, {type: 'translation.final', translated_text: 'synthetic target'});
  assert.equal(f.ui.querySelector('[data-lt-trans]').textContent, 'synthetic target');
  f.audio(ws);
  assert.equal(f.starts.length, 0);
  f.decode();
  assert.equal(f.starts.length, 1);
  assert.equal(f.starts[0].at, 10.02);
  await f.stop();
});

test('Stop closes and detaches playback and clears the old schedule', async () => {
  const f = fixture(), ws = await f.start();
  f.audio(ws); f.decode();
  const oldContext = f.api.STATE.playbackCtx;
  await f.stop();
  assert.equal(oldContext.closes, 1);
  assert.equal(f.api.STATE.playbackCtx, null);
  assert.equal(f.api.STATE.nextPlaybackTime, 0);
});

test('pending decode cannot schedule sound after Stop', async () => {
  const f = fixture(), ws = await f.start();
  f.audio(ws);
  await f.stop();
  f.decode();
  assert.equal(f.starts.length, 0);
});

test('pending decode from an ended run cannot use its successor context', async () => {
  const f = fixture(), oldSocket = await f.start();
  f.audio(oldSocket);
  await f.stop();
  const newSocket = await f.start();
  f.audio(newSocket);
  f.decode(0);
  assert.equal(f.starts.length, 0);
  f.decode(1);
  assert.equal(f.starts.length, 1);
  assert.equal(f.starts[0].ctx, f.api.STATE.playbackCtx);
});

test('late TTS on an old socket cannot enter successor playback', async () => {
  const f = fixture(), oldSocket = await f.start();
  await f.stop();
  const newSocket = await f.start();
  f.audio(oldSocket);
  assert.equal(f.decodes.length, 0);
  f.audio(newSocket);
  f.decode();
  assert.equal(f.starts.length, 1);
  await f.stop();
});

test('failed context close still detaches pending decode from a stopped run', async () => {
  const f = fixture(), ws = await f.start();
  f.audio(ws);
  const oldContext = f.api.STATE.playbackCtx;
  oldContext.close = async () => { throw new Error('fixture device close failure'); };
  await f.stop();
  f.decode();
  assert.equal(f.starts.length, 0);
  assert.equal(f.api.STATE.playbackCtx, null);
  assert.equal(f.api.STATE.nextPlaybackTime, 0);
});

test('mute changed during decode prevents that playback without blocking later audio', async () => {
  const f = fixture(), ws = await f.start();
  f.audio(ws);
  f.api.STATE.dubMuted = true;
  f.decode();
  assert.equal(f.starts.length, 0);
  f.api.STATE.dubMuted = false;
  f.audio(ws);
  f.decode(1);
  assert.equal(f.starts.length, 1);
  await f.stop();
});

test('late settlement remains visible after Stop while late audio is rejected', async () => {
  const f = fixture(), ws = await f.start();
  await f.stop();
  f.audio(ws);
  assert.equal(f.decodes.length, 0);
  f.emit(ws, {type: 'settlement.updated', total_xu_consumed: 3});
  assert.equal(f.api.STATE.spentXu, 3);
  assert.equal(f.ui.querySelector('[data-lt-fee]').textContent, 'Đã khấu trừ phiên này: 3 Xu');
});

test('overlapping Stop cannot finish early and expose a successor to old teardown', async () => {
  const f = fixture(), ws = await f.start();
  f.audio(ws);
  let releaseClose;
  f.api.STATE.playbackCtx.close = () => new Promise(resolve => { releaseClose = resolve; });
  const firstStop = f.stop();
  let secondFinished = false;
  const secondStop = f.stop().then(() => { secondFinished = true; });
  await flush();
  const finishedBeforeClose = secondFinished;
  if (releaseClose) releaseClose();
  await Promise.all([firstStop, secondStop]);
  assert.equal(typeof releaseClose, 'function', 'Stop must own playback shutdown');
  assert.equal(finishedBeforeClose, false);
  assert.equal(f.requests.filter(row => row.url.endsWith('/stop')).length, 1);
});

test('Start while Stop is closing audio cannot create a successor prematurely', async () => {
  const f = fixture(), ws = await f.start();
  f.audio(ws);
  let releaseClose;
  f.api.STATE.playbackCtx.close = () => new Promise(resolve => { releaseClose = resolve; });
  const stopping = f.stop();
  const prematureStart = f.api.startStudioSession(f.ui);
  await flush();
  const sessionsBeforeClose = f.requests.filter(row => row.url.endsWith('/sessions')).length;
  if (releaseClose) releaseClose();
  await Promise.all([stopping, prematureStart]);
  assert.equal(typeof releaseClose, 'function', 'Stop must own playback shutdown');
  assert.equal(sessionsBeforeClose, 1);
  const successor = await f.start();
  f.audio(successor); f.decode(1);
  assert.equal(f.api.STATE.active, true);
  await f.stop();
});

for (const code of [1000, 1001, 1006, 1011, 4001]) {
  test(`current socket close ${code} clears capture and exposes disconnection`, async () => {
    const f = fixture(), ws = await f.start();
    const track = f.api.STATE.mediaStream.getAudioTracks()[0];
    const capture = f.api.STATE.audioCtx;
    const playback = f.api.STATE.playbackCtx;
    ws.readyState = 3;
    await ws.onclose({code, reason: 'synthetic-private-close-reason'});
    assert.equal(f.api.STATE.active, false);
    assert.equal(track.readyState, 'ended');
    assert.equal(capture.state, 'closed');
    assert.equal(playback.state, 'closed');
    assert.equal(f.ui.querySelector('[data-lt-start]').hidden, false);
    assert.equal(f.ui.querySelector('[data-lt-start]').disabled, false);
    assert.equal(f.requests.filter(row => row.url.endsWith('/stop')).length, 1);
    assert.match(f.api.STATE.lastStatus, new RegExp(String(code)));
    assert.doesNotMatch(f.api.STATE.lastStatus, /synthetic-private-close-reason/);
  });
}

test('old socket close cannot stop or rewrite an active successor', async () => {
  const f = fixture(), oldSocket = await f.start();
  await f.stop();
  const successor = await f.start();
  const track = f.api.STATE.mediaStream.getAudioTracks()[0];
  const oldStatus = f.api.STATE.lastStatus;
  const priorStops = f.requests.filter(row => row.url.endsWith('/stop')).length;
  oldSocket.readyState = 3;
  await oldSocket.onclose({code: 4001, reason: 'old'});
  assert.equal(f.api.STATE.ws, successor);
  assert.equal(f.api.STATE.active, true);
  assert.equal(track.readyState, 'live');
  assert.equal(f.api.STATE.audioCtx.state, 'running');
  assert.equal(f.api.STATE.lastStatus, oldStatus);
  assert.equal(f.requests.filter(row => row.url.endsWith('/stop')).length, priorStops);
  await f.stop();
});

test('late close after user Stop does not duplicate Stop or replace its status', async () => {
  const f = fixture(), ws = await f.start();
  await f.stop();
  const status = f.api.STATE.lastStatus;
  ws.readyState = 3;
  await ws.onclose({code: 1006, reason: 'late'});
  assert.equal(f.api.STATE.lastStatus, status);
  assert.equal(f.requests.filter(row => row.url.endsWith('/stop')).length, 1);
});
