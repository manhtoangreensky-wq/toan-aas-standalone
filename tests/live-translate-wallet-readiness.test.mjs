import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const studioSource = fs.readFileSync(new URL('static/portal/live-translate-studio.js', root), 'utf8');
const popupSource = fs.readFileSync(new URL('extensions/chrome-live-translate/popup.js', root), 'utf8');
const unavailable = {ok: false, error_code: 'CORE_BRIDGE_UNAUTHORIZED', data: {}};
const reply = (body, ok = true) => ({ok, json: async () => body});

function element() {
  return {
    textContent: '', innerHTML: '', disabled: false, hidden: false, value: '', options: [], style: {},
    classList: {add() {}, toggle() {}}, appendChild(option) { this.options.push(option); },
  };
}

function studio(wallet, {admin = false, walletHttpOk = true, capture = false} = {}) {
  const elements = new Map();
  const ui = {querySelector(selector) {
    if (!elements.has(selector)) elements.set(selector, element());
    return elements.get(selector);
  }};
  const calls = [];
  const fetch = async (url, options) => {
    calls.push({url, method: options?.method || 'GET'});
    if (url.endsWith('/auth/me')) return reply({data: {account: {
      id: 'isolated-account', display_name: 'Test account', telegram_linked: true, role: admin ? 'admin' : 'user',
    }}});
    if (url.endsWith('/core/status')) return reply({ok: true, data: {bridge_configured: true}});
    if (url.endsWith('/wallet')) return reply(typeof wallet === 'function' ? wallet() : wallet, walletHttpOk);
    if (url.endsWith('/voice/profiles')) return reply({ok: true, data: {items: []}});
    if (url.endsWith('/live-translate/sessions')) return reply({ok: true, session_id: 'isolated-session', stream_token: 'test-token', websocket_url: '/test/stream'});
    throw new Error(`Unexpected isolated request: ${url}`);
  };
  const audio = class {
    state = 'running'; destination = {}; sampleRate = 48000;
    createBuffer() { return {}; }
    createBufferSource() { return {connect() {}, start() {}}; }
    resume() { return Promise.resolve(); }
  };
  const track = {stop() {}};
  const mediaStream = {getTracks: () => [track], getAudioTracks: () => [track]};
  const timers = [];
  const context = vm.createContext({
    console, fetch, URLSearchParams,
    navigator: capture ? {mediaDevices: {getDisplayMedia: async () => mediaStream}} : {},
    WebSocket: class {
      static OPEN = 1;
      readyState = 1;
      send() {}
      close() { this.readyState = 3; }
    },
    setTimeout(callback) { timers.push(callback); },
    window: {addEventListener() {}, location: {pathname: '/subdub', search: ''}, AudioContext: audio},
    document: {readyState: 'loading', addEventListener() {}, createElement: element},
    MutationObserver: class {observe() {}},
  });
  // Export private functions inside this isolated VM only; application bytes and
  // browser globals are never modified by the test harness.
  const hooked = studioSource.replace(/\}\)\(\);\s*$/, 'globalThis.studioTest = {STATE, loadAccountAndWalletOnce, applyAccountStateToStudio, startStudioSession, stopStudioSession};\n})();');
  assert.notEqual(hooked, studioSource);
  vm.runInContext(hooked, context);
  return {api: context.studioTest, ui, calls, timers};
}

async function popup(wallet, {admin = false, walletHttpOk = true} = {}) {
  const context = vm.createContext({
    module: {exports: {}}, console,
    fetch: async (url) => url.endsWith('/auth/me')
      ? reply({data: {account: {role: admin ? 'admin' : 'user', display_name: 'Test account'}}})
      : reply(wallet, walletHttpOk),
  });
  vm.runInContext(popupSource, context);
  return await context.checkAccountAuth('https://web.invalid');
}

test('studio keeps an unauthorized wallet unknown instead of displaying a zero balance', async () => {
  const {api, ui} = studio(unavailable);
  await api.loadAccountAndWalletOnce();
  assert.equal(api.STATE.balanceXu, null);
  api.applyAccountStateToStudio(ui);
  assert.match(ui.querySelector('[data-lt-balance-pill]').textContent, /Chưa kiểm tra được/);
  assert.doesNotMatch(ui.querySelector('[data-lt-auth-notice]').innerHTML, /Nạp Xu|nạp Xu/);
});

test('studio keeps an HTTP wallet failure unknown', async () => {
  const {api} = studio(unavailable, {walletHttpOk: false});
  await api.loadAccountAndWalletOnce();
  assert.equal(api.STATE.balanceXu, null);
});

test('studio preserves a confirmed zero wallet and its funding message', async () => {
  const {api, ui} = studio({ok: true, data: {balance_xu: 0}});
  await api.loadAccountAndWalletOnce();
  api.applyAccountStateToStudio(ui);
  assert.equal(api.STATE.balanceXu, 0);
  assert.match(ui.querySelector('[data-lt-auth-notice]').innerHTML, /nạp Xu/);
});

test('studio preserves a confirmed funded wallet', async () => {
  const {api} = studio({ok: true, data: {balance_xu: 25}});
  await api.loadAccountAndWalletOnce();
  assert.equal(api.STATE.balanceXu, 25);
});

test('studio retries readiness and never creates a session while the wallet is unknown', async () => {
  const {api, ui, calls} = studio(unavailable);
  await api.loadAccountAndWalletOnce();
  await api.startStudioSession(ui);
  assert.equal(calls.filter(call => call.url.endsWith('/wallet')).length, 2);
  assert.equal(calls.some(call => call.url.endsWith('/live-translate/sessions')), false);
  assert.match(ui.querySelector('[data-lt-status]').textContent, /kiểm tra.*số dư/);
});

test('studio recovers from a wallet failure on the next start without a page reload', async () => {
  let reads = 0;
  const {api, ui, calls} = studio(() => ++reads === 1 ? unavailable : {ok: true, data: {balance_xu: 25}}, {capture: true});
  await api.loadAccountAndWalletOnce();
  await api.startStudioSession(ui);
  assert.equal(api.STATE.balanceXu, 25);
  assert.equal(calls.filter(call => call.url.endsWith('/live-translate/sessions')).length, 1);
});

test('rapid duplicate starts do not create two sessions', async () => {
  const {api, ui, calls} = studio({ok: true, data: {balance_xu: 25}}, {capture: true});
  await api.loadAccountAndWalletOnce();
  await Promise.all([api.startStudioSession(ui), api.startStudioSession(ui)]);
  assert.equal(calls.filter(call => call.url.endsWith('/live-translate/sessions')).length, 1);
  assert.equal(api.STATE.active, true);
  assert.equal(ui.querySelector('[data-lt-start]').hidden, true);
});

test('stopping a captured live session makes Start usable for a new session', async () => {
  const {api, ui, calls, timers} = studio({ok: true, data: {balance_xu: 25}}, {capture: true});
  await api.startStudioSession(ui);
  assert.equal(api.STATE.active, true);
  const stoppedSocket = api.STATE.ws;
  await api.stopStudioSession(ui);
  assert.equal(api.STATE.active, false);
  assert.equal(ui.querySelector('[data-lt-start]').hidden, false);
  assert.equal(ui.querySelector('[data-lt-start]').disabled, false);
  await api.startStudioSession(ui);
  assert.equal(calls.filter(call => call.url.endsWith('/live-translate/sessions')).length, 2);
  const nextSocket = api.STATE.ws;
  assert.notEqual(stoppedSocket, nextSocket);
  for (const callback of timers) callback();
  assert.equal(stoppedSocket.readyState, 3);
  assert.equal(nextSocket.readyState, 1);
});

test('extension keeps a failed wallet unknown for both user and admin accounts', async () => {
  for (const admin of [false, true]) {
    const account = await popup(unavailable, {admin});
    assert.equal(account.authenticated, true);
    assert.equal(account.balanceXu, null);
    assert.equal(account.walletOk, false);
  }
});

test('extension distinguishes confirmed zero and funded balances from failures', async () => {
  for (const balance of [0, 25]) {
    const account = await popup({ok: true, data: {balance_xu: balance}});
    assert.equal(account.balanceXu, balance);
    assert.equal(account.walletOk, true);
  }
});

test('extension keeps an HTTP wallet failure unknown', async () => {
  const account = await popup(unavailable, {walletHttpOk: false});
  assert.equal(account.balanceXu, null);
});

test('existing positive unreconciled admin balances stay available in both clients', async () => {
  const wallet = {ok: false, error_code: 'WALLET_LEDGER_UNRECONCILED', data: {balance_xu: 500}};
  const {api} = studio(wallet, {admin: true});
  await api.loadAccountAndWalletOnce();
  assert.equal(api.STATE.balanceXu, 500);
  assert.equal((await popup(wallet, {admin: true})).balanceXu, 500);
});

import './live-translate-auth-read-status.test.mjs';
import './live-translate-latency-trace.test.mjs';
import './live-translate-timing-collector.test.mjs';
