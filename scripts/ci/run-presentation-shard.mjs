import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CANONICAL_SOURCES = {
  a: { file: 'presentation-a.sh', count: 90, sha256: '81aeb6b1ca71441942f7efd4cdea7caa8d7b3dac170597886d542dfee131bc04' },
  b: { file: 'presentation-b.sh', count: 82, sha256: '0188cdc74c25021f4793cecf52cb57ad89a41618b9874fedbc950620756ebba5' },
};
const SHARDS = new Map([
  ['a1', { source: 'a', remainder: 0 }],
  ['a2', { source: 'a', remainder: 1 }],
  ['b1', { source: 'b', remainder: 0 }],
  ['b2', { source: 'b', remainder: 1 }],
]);
const NODE_CMD_RE = /^node --test(?: tests\/[a-z0-9][a-z0-9*-]*\.test\.mjs)+$/;
const PYTEST_CMD_RE = /^python -m pytest --noconftest(?: -o addopts= -p no:cacheprovider)? -q(?: tests\/[a-z0-9_]+\.py)+$/;

function parseCanonicalSource(label, raw, expected) {
  if (typeof raw !== 'string') throw new TypeError(`Canonical source ${label} must be a string.`);
  if (raw.includes('\r')) throw new Error(`Canonical source ${label} must use LF line endings.`);
  if (!raw.endsWith('\n')) throw new Error(`Canonical source ${label} must end with LF.`);
  const lines = raw.slice(0, -1).split('\n');
  if (lines[0] !== '#!/usr/bin/env bash' || lines[1] !== 'set -euo pipefail' || lines[2] !== '') {
    throw new Error(`Canonical source ${label} has an invalid header.`);
  }
  const commands = lines.slice(3);
  if (commands.length !== expected.count) {
    throw new Error(`Canonical source ${label} expected ${expected.count} commands, got ${commands.length}.`);
  }
  for (let i = 0; i < commands.length; i += 1) {
    if (!NODE_CMD_RE.test(commands[i]) && !PYTEST_CMD_RE.test(commands[i])) {
      throw new Error(`Canonical source ${label} invalid command at ${i + 1}: ${commands[i]}`);
    }
  }
  const digest = crypto.createHash('sha256').update(raw, 'utf8').digest('hex');
  if (digest !== expected.sha256) throw new Error(`Canonical source ${label} SHA-256 mismatch: ${digest}`);
  return commands;
}

/** Validate both canonical scripts and return a fresh command array for shardId. */
export function selectShardCommands(shardId, rawA, rawB) {
  const spec = typeof shardId === 'string' ? SHARDS.get(shardId) : undefined;
  if (!spec) throw new Error(`Unknown presentation shard id: ${String(shardId)}`);
  const commandsA = parseCanonicalSource('a', rawA, CANONICAL_SOURCES.a);
  const commandsB = parseCanonicalSource('b', rawB, CANONICAL_SOURCES.b);
  if (new Set([...commandsA, ...commandsB]).size !== CANONICAL_SOURCES.a.count + CANONICAL_SOURCES.b.count) {
    throw new Error('Canonical commands must be unique across both sources.');
  }
  const selectedSource = spec.source === 'a' ? commandsA : commandsB;
  return selectedSource.filter((_, index) => index % 2 === spec.remainder);
}

/** Execute commands sequentially in real Bash (-euo pipefail), failing closed on first error. */
export function runCommands(commands) {
  if (!Array.isArray(commands) || commands.some((cmd) => typeof cmd !== 'string' || cmd.length === 0)) {
    throw new TypeError('commands must be an array of non-empty strings.');
  }
  const bashProgram = process.platform === 'win32' ? 'C:/Program Files/Git/bin/bash.exe' : 'bash';
  for (let i = 0; i < commands.length; i += 1) {
    const cmd = commands[i];
    console.log(`[${i + 1}/${commands.length}] ${cmd}`);
    const result = spawnSync(bashProgram, ['-euo', 'pipefail', '-c', cmd], { stdio: 'inherit' });
    if (result.error) {
      console.error(`Failed to execute command ${i + 1}: ${result.error.message}`);
      return 1;
    }
    if (result.signal || result.status !== 0) {
      return Number.isInteger(result.status) && result.status > 0 ? result.status : 1;
    }
  }
  return 0;
}

function main(argv) {
  if (argv.length < 1 || argv.length > 2) {
    console.error('Usage: node scripts/ci/run-presentation-shard.mjs <a1|a2|b1|b2> [--list]');
    return 1;
  }
  const [shardId, flag] = argv;
  if (!SHARDS.has(shardId) || (argv.length === 2 && flag !== '--list')) {
    console.error(`Invalid arguments: ${argv.join(' ')}`);
    return 1;
  }
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const rawA = fs.readFileSync(path.join(scriptDir, CANONICAL_SOURCES.a.file), 'utf8');
  const rawB = fs.readFileSync(path.join(scriptDir, CANONICAL_SOURCES.b.file), 'utf8');
  const commands = selectShardCommands(shardId, rawA, rawB);
  if (flag === '--list') {
    process.stdout.write(`${JSON.stringify(commands)}\n`);
    return 0;
  }
  return runCommands(commands);
}

let entryPath = process.argv[1] ? path.resolve(process.argv[1]) : '';
if (entryPath && fs.existsSync(entryPath)) entryPath = fs.realpathSync(entryPath);
const selfPath = fs.realpathSync(fileURLToPath(import.meta.url));
const isMain = process.platform === 'win32' ? entryPath.toLowerCase() === selfPath.toLowerCase() : entryPath === selfPath;
if (isMain) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
