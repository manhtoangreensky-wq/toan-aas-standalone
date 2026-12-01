import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';
import {setImmediate as flush} from 'node:timers/promises';

const source = process.env.LIVE_CAPTURE_STUDIO_SOURCE_TEXT ||
  fs.readFileSync(new URL('../static/portal/live-translate-studio.js', import.meta.url), 'utf8');
const reply = (body, status = 200) => ({ok: status >= 200 && status < 300, status, json: async () => body});

function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return {promise, resolve, reject};
}

function fixture({
  supported = true, withAudio = true, createStatus = 200, createThrows = false,
  createJsonThrows = false, createPending = false,
} = {}) {
  const picker = deferred();
  const admission = deferred();
  const elements = new Map();
  const element = () => ({
    textContent: '', innerHTML: '', disabled: false, hidden: false, value: '', options: [],
    classList: {add() {}, toggle() {}}, appendChild(option) { this.options.push(option); },
  });
  const ui = {querySelector(selector) {
    if (!elements.has(selector)) elements.set(selector, element());
    return elements.get(selector);
  }};
  const calls = [];
  const issued = [];
  const sockets = [];
  const tracks = [
    {kind: 'video', readyState: 'live', stops: 0, stop() { this.stops++; this.readyState = 'ended'; }},
    {kind: 'audio', readyState: 'live', stops: 0, stop() { this.stops++; this.readyState = 'ended'; }},
  ].filter(track => withAudio || track.kind !== 'audio');
  const stream = {getTracks: () => tracks, getAudioTracks: () => tracks.filter(t => t.kind === 'audio')};
  let now = 0, captureCalls = 0;
  const fetch = async (url, options) => {
    calls.push({url, method: options?.method || 'GET', options});
    if (url.endsWith('/auth/me')) return reply({data: {csrf_token: 'fixture-csrf', account: {
      id: 'fixture-owner', display_name: 'Fixture', role: 'user', telegram_linked: true,
    }}});
    if (url.endsWith('/core/status')) return reply({ok: true, data: {bridge_configured: true}});
    if (url.endsWith('/wallet')) return reply({ok: true, data: {balance_xu: 25}});
    if (url.endsWith('/voice/profiles')) return reply({ok: true, data: {items: []}});
    if (url.endsWith('/sessions')) {
      if (createThrows) throw new Error('fixture admission transport unavailable');
      if (createStatus !== 200) return reply({detail: 'fixture admission refused'}, createStatus);
      issued.push(now);
      if (createPending) await admission.promise;
      if (createJsonThrows) return {ok: true, status: 200, json: async () => { throw new Error('fixture malformed JSON'); }};
      return reply({
        ok: true, session_id: 'fixture-session', stream_token: `issued-${now}`,
        websocket_url: `/fixture-stream?issued=${now}`,
      });
    }
    if (url.endsWith('/stop')) return reply({ok: true, state: 'ended'});
    throw new Error(`Unexpected fixture request: ${url}`);
  };
  const context = vm.createContext({
    console, fetch, URLSearchParams,
    navigator: supported ? {mediaDevices: {getDisplayMedia: () => {
      captureCalls++;
      return picker.promise;
    }}} : {},
    WebSocket: class {
      static OPEN = 1;
      readyState = 1;
      constructor(url) {
        this.url = url;
        this.tokenAgeMs = now - Number(new URL(url).searchParams.get('issued'));
        sockets.push(this);
      }
      send() {}
      close() { this.readyState = 3; }
    },
    setTimeout() {},
    window: {
      addEventListener() {},
      location: {pathname: '/subdub', search: '', protocol: 'https:', host: 'fixture.invalid'},
      AudioContext: class {state = 'running';},
    },
    document: {readyState: 'loading', addEventListener() {}, createElement: element},
    MutationObserver: class {observe() {}},
  });
  const hooked = source.replace(/\}\)\(\);\s*$/,
    'globalThis.captureTest = {STATE, startStudioSession};\n})();');
  assert.notEqual(hooked, source, 'isolated test hook must expose the actual application functions');
  vm.runInContext(hooked, context);
  return {
    api: context.captureTest, ui, calls, issued, sockets, tracks,
    setNow(value) { now = value; },
    get captureCalls() { return captureCalls; },
    share() { picker.resolve(stream); },
    cancel() { picker.reject(new Error('fixture user cancelled capture')); },
    admit() { admission.resolve(); },
    endAudio() {
      const track = tracks.find(t => t.kind === 'audio');
      track.readyState = 'ended';
      track.onended?.();
    },
  };
}

test('unanswered native capture does not mint a session or consume token lifetime', async () => {
  const f = fixture();
  const start = f.api.startStudioSession(f.ui);
  await flush();
  const issuedWhileWaiting = f.issued.length;
  const pendingStatus = f.ui.querySelector('[data-lt-status]').textContent;
  f.share();
  await start;
  assert.equal(issuedWhileWaiting, 0);
  assert.match(pendingStatus, /chọn.*tab|chia sẻ.*âm thanh/i);
});

test('a capture choice delayed beyond the 300-second server TTL connects with a fresh token', async () => {
  const f = fixture();
  const start = f.api.startStudioSession(f.ui);
  await flush();
  f.setNow(601000);
  f.share();
  await start;
  assert.equal(f.sockets.length, 1);
  assert.equal(f.sockets[0].tokenAgeMs, 0);
  assert.equal(f.api.STATE.active, true);
});

test('unsupported capture never creates a server session', async () => {
  const f = fixture({supported: false});
  await f.api.startStudioSession(f.ui);
  assert.equal(f.issued.length, 0);
  assert.equal(f.sockets.length, 0);
  assert.equal(f.ui.querySelector('[data-lt-start]').disabled, false);
});

test('cancelling capture creates no session and preserves the actionable capture error', async () => {
  const f = fixture();
  const start = f.api.startStudioSession(f.ui);
  await flush();
  f.cancel();
  await start;
  assert.equal(f.issued.length, 0);
  assert.equal(f.sockets.length, 0);
  assert.match(f.ui.querySelector('[data-lt-status]').textContent, /đóng|hủy/i);
  assert.equal(f.ui.querySelector('[data-lt-start]').disabled, false);
});

test('capture without audio stops its tracks and creates no session', async () => {
  const f = fixture({withAudio: false});
  const start = f.api.startStudioSession(f.ui);
  await flush();
  f.share();
  await start;
  assert.equal(f.issued.length, 0);
  assert.equal(f.tracks[0].stops, 1);
  assert.equal(f.sockets.length, 0);
  assert.match(f.ui.querySelector('[data-lt-status]').textContent, /âm thanh/i);
});

for (const createThrows of [false, true]) {
  test(`failed admission releases granted capture (${createThrows ? 'transport failure' : 'HTTP rejection'})`, async () => {
    const f = fixture({createStatus: 403, createThrows});
    const start = f.api.startStudioSession(f.ui);
    await flush();
    f.share();
    await start;
    assert.equal(f.captureCalls, 1);
    for (const track of f.tracks) assert.equal(track.stops, 1);
    assert.equal(f.api.STATE.active, false);
    assert.equal(f.api.STATE.mediaStream, null);
    assert.equal(f.sockets.length, 0);
    assert.equal(f.ui.querySelector('[data-lt-start]').disabled, false);
  });
}

test('capture admission preserves canonical request fields and CSRF', async () => {
  const f = fixture();
  const start = f.api.startStudioSession(f.ui);
  await flush();
  f.share();
  await start;
  const request = f.calls.find(call => call.url.endsWith('/sessions'));
  assert.deepEqual(JSON.parse(request.options.body), {
    source_language: 'auto', target_language: 'vi', mode: 'LIVE_DUB_BILINGUAL',
    voice_profile_id: null, gender_preference: 'male', device_id: 'web-tab-studio',
  });
  assert.equal(request.options.credentials, 'include');
  assert.equal(request.options.headers['X-CSRF-Token'], 'fixture-csrf');
});

test('malformed admission JSON releases the granted capture', async () => {
  const f = fixture({createJsonThrows: true});
  const start = f.api.startStudioSession(f.ui);
  await flush();
  f.share();
  await start;
  for (const track of f.tracks) assert.equal(track.stops, 1);
  assert.equal(f.api.STATE.active, false);
  assert.equal(f.sockets.length, 0);
  assert.equal(f.ui.querySelector('[data-lt-start]').disabled, false);
});

test('capture ending during admission never activates a socket and closes its own new session', async () => {
  const f = fixture({createPending: true});
  const start = f.api.startStudioSession(f.ui);
  await flush();
  f.share();
  await flush();
  const captureWasRequested = f.captureCalls;
  f.endAudio();
  f.admit();
  await start;
  assert.equal(captureWasRequested, 1);
  assert.equal(f.api.STATE.active, false);
  assert.equal(f.sockets.length, 0);
  assert.equal(f.calls.filter(call => call.url.endsWith('/fixture-session/stop')).length, 1);
  for (const track of f.tracks) assert.equal(track.stops, 1);
  assert.match(f.ui.querySelector('[data-lt-status]').textContent, /âm thanh|chia sẻ/i);
});

test('duplicate Starts while choosing capture share one picker and one admission', async () => {
  const f = fixture();
  const first = f.api.startStudioSession(f.ui);
  const second = f.api.startStudioSession(f.ui);
  await flush();
  const pendingAdmissions = f.issued.length;
  assert.equal(f.captureCalls, 1);
  f.share();
  await Promise.all([first, second]);
  assert.equal(pendingAdmissions, 0);
  assert.equal(f.issued.length, 1);
  assert.equal(f.sockets.length, 1);
});
