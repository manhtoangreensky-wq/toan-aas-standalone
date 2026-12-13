import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import test from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { runCommands, selectShardCommands } from '../scripts/ci/run-presentation-shard.mjs';

const REPO_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RUNNER_PATH = path.join(REPO_ROOT, 'scripts', 'ci', 'run-presentation-shard.mjs');
const SCRIPT_A_PATH = path.join(REPO_ROOT, 'scripts', 'ci', 'presentation-a.sh');
const SCRIPT_B_PATH = path.join(REPO_ROOT, 'scripts', 'ci', 'presentation-b.sh');
const rawA = fs.readFileSync(SCRIPT_A_PATH, 'utf8');
const rawB = fs.readFileSync(SCRIPT_B_PATH, 'utf8');

function extractCanonicalCommands(raw) {
  assert.equal(raw.includes('\r'), false);
  assert.equal(raw.endsWith('\n'), true);
  return raw.slice(0, -1).split('\n').slice(3);
}

function runNode(args, options = {}) {
  return spawnSync(process.execPath, args, { cwd: REPO_ROOT, encoding: 'utf8', ...options });
}

function withTempDir(fn) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'presentation-shard-test-'));
  try {
    return fn(dir);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}

function toBashPath(filePath) {
  return `'${filePath.replaceAll('\\', '/').replaceAll("'", "'\\''")}'`;
}

test('importing runner module has no CLI side effects', () => {
  const probe = [
    `import * as mod from ${JSON.stringify(pathToFileURL(RUNNER_PATH).href)};`,
    'console.log(JSON.stringify({',
    '  hasSelect: typeof mod.selectShardCommands === "function",',
    '  hasRun: typeof mod.runCommands === "function",',
    '  exitCode: process.exitCode ?? 0,',
    '}));',
  ].join('\n');
  const res = runNode(['--input-type=module', '-e', probe]);
  assert.equal(res.status, 0, res.stderr);
  assert.equal(res.stderr, '');
  assert.deepEqual(JSON.parse(res.stdout.trim()), {
    hasSelect: true,
    hasRun: true,
    exitCode: 0,
  });
});

test('selectShardCommands partitions canonical scripts into 45/45/41/41 with 172 unique commands and canonical interleave', () => {
  const expectedA = extractCanonicalCommands(rawA);
  const expectedB = extractCanonicalCommands(rawB);
  assert.equal(expectedA.length, 90);
  assert.equal(expectedB.length, 82);

  const a1 = selectShardCommands('a1', rawA, rawB);
  const a2 = selectShardCommands('a2', rawA, rawB);
  const b1 = selectShardCommands('b1', rawA, rawB);
  const b2 = selectShardCommands('b2', rawA, rawB);

  assert.equal(a1.length, 45);
  assert.equal(a2.length, 45);
  assert.equal(b1.length, 41);
  assert.equal(b2.length, 41);
  assert.deepEqual(a1, expectedA.filter((_, i) => i % 2 === 0));
  assert.deepEqual(a2, expectedA.filter((_, i) => i % 2 === 1));
  assert.deepEqual(b1, expectedB.filter((_, i) => i % 2 === 0));
  assert.deepEqual(b2, expectedB.filter((_, i) => i % 2 === 1));

  const interleavedA = a1.flatMap((cmd, i) => [cmd, a2[i]]);
  const interleavedB = b1.flatMap((cmd, i) => [cmd, b2[i]]);
  assert.deepEqual(interleavedA, expectedA);
  assert.deepEqual(interleavedB, expectedB);

  const union = [...a1, ...a2, ...b1, ...b2];
  assert.equal(union.length, 172);
  assert.equal(new Set(union).size, 172);
});

test('CLI --list outputs exact JSON arrays for all four shards without executing commands', () => {
  const expectedCounts = { a1: 45, a2: 45, b1: 41, b2: 41 };
  for (const [shardId, expectedCount] of Object.entries(expectedCounts)) {
    const res = runNode([RUNNER_PATH, shardId, '--list']);
    assert.equal(res.status, 0, res.stderr);
    assert.equal(res.stderr, '');
    const parsed = JSON.parse(res.stdout);
    assert.equal(parsed.length, expectedCount);
    assert.deepEqual(parsed, selectShardCommands(shardId, rawA, rawB));
  }
  const altCwdRes = runNode([RUNNER_PATH, 'a1', '--list'], { cwd: os.tmpdir() });
  assert.equal(altCwdRes.status, 0, altCwdRes.stderr);
  assert.deepEqual(JSON.parse(altCwdRes.stdout), selectShardCommands('a1', rawA, rawB));
});

test('CLI and selector reject missing, unknown, case-changed IDs and extra arguments without spawning', () => {
  const badArgSets = [
    [], [''], ['a'], ['b'], ['a0'], ['a3'], ['b3'], ['c1'],
    ['A1'], ['A2'], ['B1'], ['B2'], ['toString'], ['constructor'],
    ['--list'], ['--list', 'a1'], ['a1', '--extra'], ['a1', '--list', '--extra'], ['a1', 'a2'],
  ];
  for (const args of badArgSets) {
    const res = runNode([RUNNER_PATH, ...args]);
    assert.notEqual(res.status, 0, `Expected nonzero exit for args: ${JSON.stringify(args)}`);
    assert.equal(res.stdout, '');
    assert.ok(res.stderr.length > 0);
  }
  for (const badId of ['', 'a', 'A1', 'a3', 'b3', 'toString', null, undefined]) {
    assert.throws(() => selectShardCommands(badId, rawA, rawB));
  }
});

test('selectShardCommands rejects CRLF, missing final LF, header edits, changed flags, wrong sources, missing/extra/duplicate commands', () => {
  const badCases = [
    ['a1', rawA.replaceAll('\n', '\r\n'), rawB],
    ['a1', rawA, rawB.replaceAll('\n', '\r\n')],
    ['b1', rawA, rawB.replaceAll('\n', '\r\n')],
    ['a1', rawA.slice(0, -1), rawB],
    ['b1', rawA, rawB.slice(0, -1)],
    ['a1', rawA.replace('#!/usr/bin/env bash', '#!/bin/bash'), rawB],
    ['a1', rawA.replace('set -euo pipefail', 'set -eo pipefail'), rawB],
    ['a1', rawA.replace('node --test ', 'node --watch '), rawB],
    ['b1', rawA, rawB.replace('node --test ', 'node --check ')],
    ['a1', rawA.replace('-p no:cacheprovider ', ''), rawB],
    ['b1', rawA, rawB.replace('--noconftest -q ', '--noconftest -v ')],
    ['a1', rawB, rawA],
    ['b1', rawB, rawA],
    ['a1', rawA, rawA],
    ['b1', rawB, rawB],
    ['a1', `${rawA.slice(0, -1).split('\n').slice(0, -1).join('\n')}\n`, rawB],
    ['b1', rawA, `${rawB.slice(0, -1).split('\n').slice(0, -1).join('\n')}\n`],
    ['a1', `${rawA}node --test tests/extra-synthetic.test.mjs\n`, rawB],
    ['b1', rawA, `${rawB}node --test tests/extra-synthetic.test.mjs\n`],
    ['a1', rawA.replace(extractCanonicalCommands(rawA)[1], extractCanonicalCommands(rawA)[0]), rawB],
  ];
  for (const [shardId, testA, testB] of badCases) {
    assert.throws(() => selectShardCommands(shardId, testA, testB));
  }
});

test('selectShardCommands returns fresh arrays across repeat calls without mutating inputs', () => {
  const originalA = rawA;
  const originalB = rawB;
  const first = selectShardCommands('a2', rawA, rawB);
  const second = selectShardCommands('a2', rawA, rawB);
  assert.notStrictEqual(first, second);
  assert.deepEqual(first, second);

  first[0] = 'mutated';
  first.push('node --test tests/fake.test.mjs');

  const third = selectShardCommands('a2', rawA, rawB);
  assert.equal(third.length, 45);
  assert.deepEqual(third, second);
  assert.equal(rawA, originalA);
  assert.equal(rawB, originalB);
});

test('runCommands executes normal fixture commands sequentially in real Bash preserving env and cwd', () => {
  withTempDir((dir) => {
    const orderFile = path.join(dir, 'order.log');
    const probeFile = path.join(dir, 'probe.txt');
    const cmds = [
      `printf 'one\\n' >> ${toBashPath(orderFile)} && test "$SHARD_ENV_PROBE" = 'ok-123'`,
      `printf 'two\\n' >> ${toBashPath(orderFile)} && printf '%s' "$SHARD_ENV_PROBE" > probe.txt`,
    ];
    const runnerScript = [
      `import { runCommands } from ${JSON.stringify(pathToFileURL(RUNNER_PATH).href)};`,
      `process.exitCode = runCommands(${JSON.stringify(cmds)});`,
    ].join('\n');
    const res = runNode(['--input-type=module', '-e', runnerScript], {
      cwd: dir,
      env: { ...process.env, SHARD_ENV_PROBE: 'ok-123' },
    });
    assert.equal(res.status, 0, res.stderr);
    assert.match(res.stdout, /\[1\/2\]/);
    assert.match(res.stdout, /\[2\/2\]/);
    assert.equal(fs.readFileSync(orderFile, 'utf8'), 'one\ntwo\n');
    assert.equal(fs.readFileSync(probeFile, 'utf8'), 'ok-123');
  });
});

test('runCommands stops on first nonzero exit code and never creates later marker', () => {
  withTempDir((dir) => {
    const firstMarker = path.join(dir, 'first.marker');
    const laterMarker = path.join(dir, 'later.marker');
    const status = runCommands([
      `: > ${toBashPath(firstMarker)}`,
      'exit 7',
      `: > ${toBashPath(laterMarker)}`,
    ]);
    assert.equal(status, 7);
    assert.equal(fs.existsSync(firstMarker), true);
    assert.equal(fs.existsSync(laterMarker), false);
  });
});

test('runCommands fails closed on real Bash false, pipefail, and unset variable without creating sentinel', () => {
  withTempDir((dir) => {
    const afterFalse = path.join(dir, 'after-false.marker');
    assert.notEqual(runCommands(['false', `: > ${toBashPath(afterFalse)}`]), 0);
    assert.equal(fs.existsSync(afterFalse), false);

    const afterPipe = path.join(dir, 'after-pipe.marker');
    assert.notEqual(runCommands(['false | true', `: > ${toBashPath(afterPipe)}`]), 0);
    assert.equal(fs.existsSync(afterPipe), false);

    const afterUnset = path.join(dir, 'after-unset.marker');
    const envCopy = { ...process.env };
    delete envCopy.SHARD_TEST_UNSET_VAR;
    const unsetCmds = ['echo "$SHARD_TEST_UNSET_VAR"', `: > ${toBashPath(afterUnset)}`];
    const unsetScript = [
      `import { runCommands } from ${JSON.stringify(pathToFileURL(RUNNER_PATH).href)};`,
      `process.exitCode = runCommands(${JSON.stringify(unsetCmds)});`,
    ].join('\n');
    const res = runNode(['--input-type=module', '-e', unsetScript], { env: envCopy });
    assert.notEqual(res.status, 0);
    assert.equal(fs.existsSync(afterUnset), false);
  });
  assert.throws(() => runCommands('not-an-array'), TypeError);
  assert.throws(() => runCommands(['']), TypeError);
});
