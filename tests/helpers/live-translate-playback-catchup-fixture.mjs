import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import {setImmediate as flush} from 'node:timers/promises';

const sourcePath = process.env.RT_STUDIO_SOURCE ||
  new URL('../../static/portal/live-translate-studio.js', import.meta.url);
const source = process.env.RT_STUDIO_SOURCE_TEXT || fs.readFileSync(sourcePath, 'utf8');
const response = data => ({ok: true, status: 200, json: async () => data});
export const PLAYBACK_ERROR = 'Không phát được âm thanh lồng tiếng. Phiên đã dừng; vui lòng thử lại.';

export function createCatchupFixture({
  pitchProp = 'preservesPitch', exposeAudio = true,
  durations = [6.24, 6.576, 3.144],
  rejectPlayIndices = new Set(), throwPlayIndices = new Set(),
  throwOnSrcIndices = new Set(), deferredPlayIndices = new Set(),
  initialNaNDurations = new Set(), throwConstructorIndices = new Set(),
  throwBlobIndices = new Set(), throwUrlIndices = new Set(),
  ltTiming = false, deferStop = false,
} = {}) {
  const elements = new Map(), contexts = [], sockets = [], decodes = [], starts = [], requests = [];
  const createdMedia = [], playEvents = [], createdUrls = [], revokedUrls = [];
  const deferredPlays = new Map(), timingReports = [], pendingStops = [];
  let sessions = 0, nowMs = 10000, urlCounter = 0, constructors = 0, blobs = 0, urls = 0;
  let bufferEndsAt = 0;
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
        buffer: null, playbackRate: {value: 1}, connect() {},
        start(at) {
          starts.push({ctx: owner, at, buffer: this.buffer, rate: this.playbackRate.value,
            nativePlaying: createdMedia.filter(el => el.playing).map(el => el.index)});
          bufferEndsAt = Math.max(bufferEndsAt, nowMs + (at - owner.currentTime + this.buffer.duration) * 1000);
        },
      };
    }
    decodeAudioData(bytes, callback) { decodes.push({ctx: this, bytes, callback}); }
    close() { this.closes++; this.state = 'closed'; bufferEndsAt = 0; return Promise.resolve(); }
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
      if (throwBlobIndices.has(blobs++)) throw new Error('fixture Blob construction failure');
      this.parts = parts; this.type = options.type || '';
    }
  }
  const FakeURL = {
    createObjectURL(blob) {
      if (throwUrlIndices.has(urls++)) throw new Error('fixture object URL failure');
      const url = `blob:fixture/${++urlCounter}`;
      createdUrls.push({url, blob});
      return url;
    },
    revokeObjectURL(url) { revokedUrls.push(url); },
  };
  class FakeAudio {
    playbackRate = 1; _src = ''; onended = null; onerror = null;
    onplaying = null; onloadedmetadata = null; paused = false; playing = false; pauseCount = 0;
    constructor() {
      const index = constructors++;
      if (throwConstructorIndices.has(index)) throw new Error('fixture Audio construction failure');
      this.index = index;
      this.duration = initialNaNDurations.has(index) ? NaN : (durations[index] ?? 1);
      if (pitchProp) this[pitchProp] = false;
      createdMedia.push(this);
    }
    get src() { return this._src; }
    set src(value) {
      if (value && throwOnSrcIndices.has(this.index)) throw new Error('fixture src setter failure');
      this._src = value;
    }
    recordPlay() {
      this.paused = false; this.playing = true;
      playEvents.push({index: this.index, atMs: nowMs, rate: this.playbackRate,
        pitchPreserved: pitchProp ? this[pitchProp] : undefined, src: this.src,
        nativePlaying: createdMedia.filter(el => el !== this && el.playing).map(el => el.index),
        bufferPlaying: bufferEndsAt > nowMs});
    }
    play() {
      if (throwPlayIndices.has(this.index)) throw new Error('fixture synchronous play throw');
      if (rejectPlayIndices.has(this.index)) return Promise.reject(new Error('fixture play rejection'));
      if (deferredPlayIndices.has(this.index)) {
        return new Promise((resolve, reject) => {
          deferredPlays.set(this.index, {resolve: () => {this.recordPlay(); resolve();}, reject});
        });
      }
      this.recordPlay();
      return Promise.resolve();
    }
    pause() { this.paused = true; this.playing = false; this.pauseCount++; }
  }
  const globals = {
    console: {info(label, json) {
      assert.equal(label, '[TOAN_AAS_RT_TIMING]');
      timingReports.push(JSON.parse(json));
    }},
    URLSearchParams, Uint8Array, Int16Array, Float32Array, ArrayBuffer, DataView,
    performance: {now: () => nowMs},
    atob: value => Buffer.from(value, 'base64').toString('binary'),
    Blob: FakeBlob, URL: FakeURL,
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
      if (url.endsWith('/sessions')) return response({ok: true, session_id: `fixture-${++sessions}`,
        stream_token: 'fixture', websocket_url: '/fixture-stream'});
      if (url.endsWith('/stop')) {
        if (deferStop) return new Promise(resolve => {
          pendingStops.push(() => resolve(response({ok: true, state: 'ended'})));
        });
        return response({ok: true, state: 'ended'});
      }
      throw new Error(`Unexpected fixture URL ${url}`);
    },
    window: {addEventListener() {}, AudioContext,
      location: {pathname: '/subdub', search: ltTiming ? '?lt_timing=1' : '',
        protocol: 'https:', host: 'fixture.invalid'}},
    document: {readyState: 'loading', addEventListener() {}},
    MutationObserver: class {observe() {}},
  };
  function expose(enabled) {
    globals.Audio = globals.window.Audio = enabled ? FakeAudio : undefined;
  }
  expose(exposeAudio);
  const context = vm.createContext(globals);
  const hook = source.replace(/\}\)\(\);\s*$/,
    'globalThis.actualStudio={STATE,startStudioSession,stopStudioSession,clearPlaybackQueue};\n})();');
  assert.notEqual(hook, source);
  vm.runInContext(hook, context);
  const api = context.actualStudio;
  return {
    api, ui, contexts, sockets, decodes, starts, requests, timingReports,
    createdMedia, playEvents, createdUrls, revokedUrls, exposeAudio: expose,
    setNow(ms) { nowMs = ms; }, advance(ms) { nowMs += ms; },
    async start() { await api.startStudioSession(ui); const ws = sockets.at(-1); ws.onopen(); return ws; },
    stop() { return api.stopStudioSession(ui); },
    emit(ws, data) { ws.onmessage({data: JSON.stringify(data)}); },
    audio(ws, seq = 1) { this.emit(ws, {type: 'tts.audio', sequence: seq, audio_b64: 'AQIDBA=='}); },
    endMedia(index) {
      const media = createdMedia[index];
      assert(media, `media[${index}] must exist`);
      media.playing = false;
      media.onended?.();
    },
    errorMedia(index) { createdMedia[index].playing = false; createdMedia[index].onerror?.(); },
    playingMedia(index) { createdMedia[index].onplaying?.(); },
    loadMetadata(index, duration) {
      createdMedia[index].duration = duration;
      createdMedia[index].onloadedmetadata?.();
    },
    resolveDeferredPlay(index) {
      const pending = deferredPlays.get(index);
      assert(pending, `deferred play[${index}] must exist`);
      deferredPlays.delete(index); pending.resolve();
    },
    rejectDeferredPlay(index) {
      const pending = deferredPlays.get(index);
      assert(pending, `deferred play[${index}] must exist`);
      deferredPlays.delete(index); pending.reject(new Error('fixture delayed play rejection'));
    },
    async resolveNextStop() {
      const resolve = pendingStops.shift();
      assert(resolve, 'pending /stop request must exist');
      resolve(); await flush();
    },
    mute() { api.STATE.dubMuted = true; api.clearPlaybackQueue(); },
    unmute() { api.STATE.dubMuted = false; },
    visibleStatus() { return ui.querySelector('[data-lt-status]').textContent; },
  };
}
