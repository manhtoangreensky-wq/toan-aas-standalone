import assert from 'node:assert/strict';
import test from 'node:test';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageMetaRenderer, pageMetaSources } from './helpers/chat-page-meta-runtime.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGINAL_BASE = 'bf23f517bf8010f868a49b5581174c6be7c9ec68';
const CUSTOMER_KEYS = ['adminCustomerDirectory', 'adminCustomerCreateOpen', 'adminCustomerSafetyModal'];
const VALID_ID = '11111111-1111-4111-8111-111111111111';

let qasPromise;
function getQas() {
  if (!qasPromise) {
    qasPromise = (async () => {
      const currentSources = pageMetaSources();
      const basePortal = execFileSync(
        'git',
        ['show', `${ORIGINAL_BASE}:static/portal/portal.js`],
        { cwd: ROOT, encoding: 'utf8', maxBuffer: 30e6 }
      ).replace(/\r\n/g, '\n');
      const [currentFactory, baseFactory] = await Promise.all([
        pageMetaRenderer(currentSources),
        pageMetaRenderer({ ...currentSources, portal: basePortal }),
      ]);
      return {
        currentQa: currentFactory('vi', '/image/prompt-composer', {}).qa,
        baseQa: baseFactory('vi', '/image/prompt-composer', {}).qa,
      };
    })();
  }
  return qasPromise;
}

test('non-customer, invalid-detail, and missing-path inputs match original BASE exactly and omit customer keys', async () => {
  const { currentQa, baseQa } = await getQas();
  const cases = [
    ['image-composer', { path: '/image/prompt-composer' }],
    ['dashboard', { path: '/dashboard' }],
    ['voice-tts', { path: '/voice/tts' }],
    ['invalid-detail-non-uuid', { path: '/admin/customers/not-a-uuid' }],
    ['invalid-detail-v0-uuid', { path: '/admin/customers/00000000-0000-0000-0000-000000000000' }],
    ['invalid-detail-extra-segment', { path: `/admin/customers/${VALID_ID}/extra` }],
    ['missing-path', {}],
    ['null-path', { path: null }],
  ];
  for (const [label, baseRaw] of cases) {
    const injected = {
      ...structuredClone(baseRaw),
      adminCustomerDirectory: { readState: 'ready', items: [{ id: VALID_ID }], customer: { id: VALID_ID } },
      adminCustomerCreateOpen: true,
      adminCustomerSafetyModal: { mode: 'ban', accountId: VALID_ID },
    };
    for (const [variant, raw] of [['clean', structuredClone(baseRaw)], ['injected', injected]]) {
      const rawSnap = structuredClone(raw);
      const actual = currentQa.normalizeBootstrap(raw);
      const expected = baseQa.normalizeBootstrap(structuredClone(raw));
      assert.deepStrictEqual(raw, rawSnap, `${label} (${variant}) mutated input`);
      for (const key of CUSTOMER_KEYS) {
        assert.equal(Object.hasOwn(actual, key), false, `${label} (${variant}) leaked own key ${key}`);
      }
      assert.deepStrictEqual(Object.keys(actual), Object.keys(expected), `${label} (${variant}) own keys mismatch`);
      assert.equal(JSON.stringify(actual), JSON.stringify(expected), `${label} (${variant}) normalized JSON mismatch`);
      assert.deepStrictEqual(JSON.parse(JSON.stringify(actual)), JSON.parse(JSON.stringify(expected)), `${label} (${variant}) parsed JSON mismatch`);
    }
  }
});

test('valid admin customer list and detail routes retain scoped fields without mutating input', async () => {
  const { currentQa } = await getQas();

  const listEmpty = { path: '/admin/customers' };
  const listEmptySnap = structuredClone(listEmpty);
  const outListEmpty = currentQa.normalizeBootstrap(listEmpty);
  assert.deepStrictEqual(listEmpty, listEmptySnap);
  for (const key of CUSTOMER_KEYS) assert.equal(Object.hasOwn(outListEmpty, key), true, `listEmpty missing ${key}`);
  assert.equal(outListEmpty.adminCustomerDirectory, null);
  assert.equal(outListEmpty.adminCustomerCreateOpen, false);
  assert.equal(outListEmpty.adminCustomerSafetyModal, null);

  const listInvalid = {
    path: '/admin/customers/',
    adminCustomerDirectory: ['not-an-object'],
    adminCustomerCreateOpen: 'true',
    adminCustomerSafetyModal: { mode: 'ban', accountId: VALID_ID },
  };
  const listInvalidSnap = structuredClone(listInvalid);
  const outListInvalid = currentQa.normalizeBootstrap(listInvalid);
  assert.deepStrictEqual(listInvalid, listInvalidSnap);
  for (const key of CUSTOMER_KEYS) assert.equal(Object.hasOwn(outListInvalid, key), true, `listInvalid missing ${key}`);
  assert.equal(outListInvalid.adminCustomerDirectory, null);
  assert.equal(outListInvalid.adminCustomerCreateOpen, false);
  assert.equal(outListInvalid.adminCustomerSafetyModal, null);

  const rawDir = { readState: 'ready', items: [{ id: VALID_ID }], customer: { id: VALID_ID } };
  const detailRaw = {
    path: `/admin/customers/${VALID_ID}`,
    adminCustomerDirectory: rawDir,
    adminCustomerCreateOpen: true,
    adminCustomerSafetyModal: { mode: 'ban', accountId: VALID_ID },
  };
  const detailSnap = structuredClone(detailRaw);
  const outDetail = currentQa.normalizeBootstrap(detailRaw);
  assert.deepStrictEqual(detailRaw, detailSnap);
  for (const key of CUSTOMER_KEYS) assert.equal(Object.hasOwn(outDetail, key), true, `detailRaw missing ${key}`);
  assert.equal(outDetail.adminCustomerDirectory, rawDir);
  assert.equal(outDetail.adminCustomerCreateOpen, true);
  assert.equal(outDetail.adminCustomerSafetyModal, null);

  const detailQuery = { path: `/admin/customers/${VALID_ID}/?tab=overview`, adminCustomerCreateOpen: 1 };
  const detailQuerySnap = structuredClone(detailQuery);
  const outDetailQuery = currentQa.normalizeBootstrap(detailQuery);
  assert.deepStrictEqual(detailQuery, detailQuerySnap);
  for (const key of CUSTOMER_KEYS) assert.equal(Object.hasOwn(outDetailQuery, key), true, `detailQuery missing ${key}`);
  assert.equal(outDetailQuery.adminCustomerDirectory, null);
  assert.equal(outDetailQuery.adminCustomerCreateOpen, false);
  assert.equal(outDetailQuery.adminCustomerSafetyModal, null);
});
