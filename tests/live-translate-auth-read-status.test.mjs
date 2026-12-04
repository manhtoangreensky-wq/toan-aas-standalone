import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import url from 'node:url';

const rawRoot = process.argv[2] || url.fileURLToPath(new URL('../', import.meta.url));
if (!rawRoot || !rawRoot.trim()) throw new Error('Missing repository or snapshot root argument');
const repoRoot = path.resolve(rawRoot);
if (!fs.existsSync(repoRoot) || !fs.statSync(repoRoot).isDirectory()) throw new Error('Invalid repository or snapshot root directory');
const rootUrl = url.pathToFileURL(repoRoot).href.replace(/\/?$/, '/');

const HASH_FILES = [
  'tests/live-translate-wallet-readiness.test.mjs',
  'static/portal/live-translate-studio.js',
  'extensions/chrome-live-translate/popup.js',
];

function hashFiles() {
  const out = {};
  for (const rel of HASH_FILES) {
    const data = fs.readFileSync(path.join(repoRoot, rel));
    out[rel] = crypto.createHash('sha256').update(data).digest('hex');
  }
  return out;
}

const beforeHashes = hashFiles();

async function loadStudioHarness() {
  const harnessPath = path.join(repoRoot, 'tests/live-translate-wallet-readiness.test.mjs');
  const source = fs.readFileSync(harnessPath, 'utf8');
  const cut = source.indexOf("test('studio ");
  assert.ok(cut > 0, 'Harness prefix marker not found');
  let prefix = source.slice(0, cut);
  assert.equal(/\btest\s*\(/.test(prefix), false, 'Unexpected test() call in harness prefix');

  const rootDecl = "const root = new URL('../', import.meta.url);";
  assert.equal(prefix.split(rootDecl).length - 1, 1, 'Expected exactly 1 root declaration');
  prefix = prefix.replace(rootDecl, `const root = new URL(${JSON.stringify(rootUrl)});`);

  const retStmt = 'return {api: context.studioTest, ui, calls, timers};';
  assert.equal(prefix.split(retStmt).length - 1, 1, 'Expected exactly 1 studio() return');
  prefix = prefix.replace(retStmt, 'return {api: context.studioTest, ui, calls, timers, context};');

  prefix += '\nexport { studio };\n';
  const modUrl = `data:text/javascript;base64,${Buffer.from(prefix, 'utf8').toString('base64')}`;
  const mod = await import(modUrl);
  assert.equal(typeof mod.studio, 'function', 'studio() export missing');
  return mod.studio;
}

const studio = await loadStudioHarness();

const AUTH_OK_BODY = {
  data: {
    account: { id: 'isolated', display_name: 'Fixture', role: 'user', telegram_linked: true },
    csrf_token: 'synthetic-csrf',
  },
};
const CORE_OK_BODY = { ok: true, data: { bridge_configured: true } };
const WALLET_OK_BODY = { ok: true, data: { balance_xu: 25 } };
const VOICE_OK_BODY = { ok: true, data: { items: [] } };

function makeRes(status, ok, body) {
  return { status, ok, json: async () => structuredClone(body), text: async () => JSON.stringify(body) };
}

function loginHref(fx) {
  return String(fx.context.window?.location?.href || '');
}

async function createFx({ warm = false, authMode = 'ok', walletFail = false } = {}) {
  const fx = studio({ ok: true, data: { balance_xu: 25 } });
  if (warm) await fx.api.loadAccountAndWalletOnce();
  const state = { authMode, walletFail };
  const counts = { auth: 0, coreStatus: 0, wallet: 0, voiceProfiles: 0, session: 0, capture: 0, unexpectedUrls: 0 };

  const fakeFetch = async (input) => {
    const pathname = new URL(String(input), 'https://fixture.invalid').pathname;
    if (pathname.includes('/sessions')) {
      counts.session += 1;
      counts.unexpectedUrls += 1;
      throw new Error('Blocked session endpoint');
    }
    if (pathname.endsWith('/core/status')) {
      counts.coreStatus += 1;
      return makeRes(200, true, CORE_OK_BODY);
    }
    if (pathname.endsWith('/voice/profiles')) {
      counts.voiceProfiles += 1;
      return makeRes(200, true, VOICE_OK_BODY);
    }
    if (pathname.endsWith('/wallet')) {
      counts.wallet += 1;
      if (state.walletFail) throw new Error('Synthetic wallet network failure');
      return makeRes(200, true, WALLET_OK_BODY);
    }
    if (pathname.endsWith('/auth/me')) {
      counts.auth += 1;
      if (state.authMode === 'ok') return makeRes(200, true, AUTH_OK_BODY);
      if (state.authMode === 'jsonnull') return makeRes(200, true, null);
      if (state.authMode === 'emptyenvelope') return makeRes(200, true, { data: {} });
      if (state.authMode === 'network') throw new Error('Synthetic auth network failure');
      if (state.authMode === 'jsonthrow') {
        return { status: 200, ok: true, json: async () => { throw new SyntaxError('Synthetic invalid JSON'); }, text: async () => '{invalid' };
      }
      if (typeof state.authMode === 'number') return makeRes(state.authMode, false, {});
      throw new Error('Invalid authMode');
    }
    counts.unexpectedUrls += 1;
    throw new Error('Unsupported URL');
  };

  fx.context.fetch = fakeFetch;
  if (fx.context.window) fx.context.window.fetch = fakeFetch;
  const fakeDisplay = async () => {
    counts.capture += 1;
    const err = new Error('Synthetic capture cancelled');
    err.name = 'NotAllowedError';
    throw err;
  };
  fx.context.navigator = { mediaDevices: { getDisplayMedia: fakeDisplay } };
  if (fx.context.window) fx.context.window.navigator = fx.context.navigator;

  return { fx, counts, state };
}

function assertUnknownAuthUi(fx, counts) {
  assert.equal(counts.unexpectedUrls, 0);
  assert.equal(counts.auth, 1);
  assert.equal(counts.capture, 0);
  assert.equal(counts.session, 0);
  assert.equal(loginHref(fx), '');
  const expected = 'Chưa thể kiểm tra phiên đăng nhập. Vui lòng thử lại kết nối.';
  const notice = fx.ui.querySelector('[data-lt-auth-notice]');
  assert.ok(notice, 'Unknown-auth notice element missing');
  assert.equal(notice.hidden, false);
  assert.equal(notice.textContent, expected);
  const accountBadge = fx.ui.querySelector('[data-lt-account-pill]');
  assert.equal(accountBadge?.textContent, 'Chưa kiểm tra được tài khoản');
  const startButton = fx.ui.querySelector('[data-lt-start]');
  assert.ok(startButton, 'Start button element missing');
  assert.equal(Boolean(startButton.disabled), false);
}

for (const [name, opts] of [
  ['1. cold 503', { warm: false, authMode: 503 }],
  ['2. warm 503', { warm: true, authMode: 503 }],
  ['3. cold network throw', { warm: false, authMode: 'network' }],
  ['4. warm network throw', { warm: true, authMode: 'network' }],
  ['5. cold 429', { warm: false, authMode: 429 }],
  ['6. cold auth 200 json throw', { warm: false, authMode: 'jsonthrow' }],
]) {
  test(name, async () => {
    const { fx, counts } = await createFx(opts);
    await fx.api.startStudioSession(fx.ui);
    assertUnknownAuthUi(fx, counts);
  });
}

for (const [name, status] of [
  ['7. genuine 401 warm', 401],
  ['8. genuine 403 warm', 403],
]) {
  test(name, async () => {
    const { fx, counts } = await createFx({ warm: true, authMode: status });
    await fx.api.startStudioSession(fx.ui);
    assert.equal(counts.unexpectedUrls, 0);
    assert.equal(counts.auth, 1);
    assert.equal(counts.capture, 0);
    assert.equal(counts.session, 0);
    assert.ok(loginHref(fx).startsWith('/login'));
    assert.equal(fx.api.STATE.account, null);
    assert.equal(fx.api.STATE.csrfToken || '', '');
  });
}

test('9. definite signed-out bootstrap after transient 503', async () => {
  const { fx, counts } = await createFx({ warm: false, authMode: 503 });
  await fx.api.startStudioSession(fx.ui);
  assertUnknownAuthUi(fx, counts);

  if (!fx.context.window) fx.context.window = fx.context;
  fx.context.window.__TOAN_AAS_PORTAL__ = { session: { authenticated: false } };
  await fx.api.startStudioSession(fx.ui);
  assert.equal(counts.unexpectedUrls, 0);
  assert.equal(counts.auth, 1);
  assert.equal(counts.capture, 0);
  assert.equal(counts.session, 0);
  assert.ok(loginHref(fx).startsWith('/login'));
});

test('10. wallet-only network failure after positive auth', async () => {
  const { fx, counts } = await createFx({ warm: false, authMode: 'ok', walletFail: true });
  await fx.api.startStudioSession(fx.ui);
  assert.equal(counts.unexpectedUrls, 0);
  assert.equal(counts.auth, 1);
  assert.equal(counts.wallet, 1);
  assert.equal(counts.capture, 0);
  assert.equal(counts.session, 0);
  assert.equal(loginHref(fx), '');
  assert.equal(fx.api.STATE.account?.id, 'isolated');
  const statusEl = fx.ui.querySelector('[data-lt-status]');
  const notice = fx.ui.querySelector('[data-lt-auth-notice]');
  const accountBadge = fx.ui.querySelector('[data-lt-account-pill]');
  const statusText = String(statusEl?.textContent || '');
  assert.match(statusText, /số dư/i);
  assert.notEqual(statusText, 'Chưa thể kiểm tra phiên đăng nhập. Vui lòng thử lại kết nối.');
  assert.notEqual(String(notice?.textContent || ''), 'Chưa thể kiểm tra phiên đăng nhập. Vui lòng thử lại kết nối.');
  assert.notEqual(String(accountBadge?.textContent || ''), 'Chưa kiểm tra được tài khoản');
});

for (const [name, authMode] of [
  ['11. recovery after 503 without reload', 503],
  ['12. recovery after network failure without reload', 'network'],
]) {
  test(name, async () => {
    const { fx, counts, state } = await createFx({ warm: false, authMode });
    await fx.api.startStudioSession(fx.ui);
    assertUnknownAuthUi(fx, counts);

    state.authMode = 'ok';
    await fx.api.startStudioSession(fx.ui);
    assert.equal(counts.unexpectedUrls, 0);
    assert.equal(counts.auth, 2);
    assert.equal(counts.wallet, 1);
    assert.equal(counts.capture, 1);
    assert.equal(counts.session, 0);
    assert.equal(loginHref(fx), '');
    const startButton = fx.ui.querySelector('[data-lt-start]');
    assert.ok(startButton, 'Start button element missing');
    assert.equal(Boolean(startButton.disabled), false);
  });
}

test('13. cold HTTP 200 JSON null', async () => {
  const { fx, counts } = await createFx({ warm: false, authMode: 'jsonnull' });
  await fx.api.startStudioSession(fx.ui);
  assertUnknownAuthUi(fx, counts);
});

test('14. cold HTTP 200 missing account', async () => {
  const { fx, counts } = await createFx({ warm: false, authMode: 'emptyenvelope' });
  await fx.api.startStudioSession(fx.ui);
  assertUnknownAuthUi(fx, counts);
});

test.after(() => {
  assert.deepEqual(hashFiles(), beforeHashes, 'Read-only source hashes changed');
});
