import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const source = process.env.RT_STUDIO_SOURCE_TEXT || fs.readFileSync(
  new URL('../static/portal/live-translate-studio.js', import.meta.url), 'utf8');
const fixtureFile = fs.readFileSync(
  new URL('./live-translate-playback-lifecycle.test.mjs', import.meta.url), 'utf8');
const fixtureStart = fixtureFile.indexOf('function fixture() {');
const fixtureEnd = fixtureFile.indexOf('\ntest(', fixtureStart);
assert(fixtureStart >= 0 && fixtureEnd > fixtureStart, 'existing executable fixture is required');
const originalFixture = fixtureFile.slice(fixtureStart, fixtureEnd);
const clockFixture = originalFixture
  .replace('console, URLSearchParams,', 'console, performance: {now: timingNow}, URLSearchParams,')
  .replace("search: '', protocol:", 'search: timingSearch, protocol:');
assert.notEqual(clockFixture, originalFixture, 'fixture must accept explicit local timing inputs');

function setup(search = '', sinkThrows = false) {
  let now = 1000;
  const output = [];
  const console = {
    info(...args) {output.push(args); if (sinkThrows) throw Error('synthetic console sink failure');},
    log() {}, warn() {}, error() {},
  };
  const fixture = vm.runInNewContext(`${clockFixture}\nfixture;`, {
    source, vm, assert, Buffer, URLSearchParams, console,
    response: data => ({ok: true, status: 200, json: async () => data}),
    timingNow: () => now, timingSearch: search,
  });
  const f = fixture();
  return {
    ...f, output, setNow(value) {now = value;},
    frame() {
      f.api.STATE.audioCtx.processor.onaudioprocess({
        inputBuffer: {getChannelData: () => new Float32Array(9600).fill(0.5)},
      });
    },
    tts(ws, seq = 1) {f.emit(ws, {type: 'tts.audio', sequence: seq, audio_b64: 'AQIDBA=='});},
    summaries() {
      return output.map(args => {
        assert.equal(args[0], '[TOAN_AAS_RT_TIMING]');
        assert.equal(args.length, 2);
        return JSON.parse(args[1]);
      });
    },
  };
}

test('default and non-exact timing flags preserve PCM/playback and emit no diagnostic', async () => {
  for (const search of ['', '?lt_timing=true', '?lt_timing=0']) {
    const f = setup(search), ws = await f.start();
    f.frame();
    f.tts(ws); f.decode();
    await f.stop();
    const packets = ws.sent.filter(value => typeof value !== 'string');
    assert.equal(packets.length, 1);
    assert.equal(packets[0].byteLength, 6404);
    assert.equal(f.starts.length, 1);
    assert.equal(f.output.length, 0);
  }
});

test('explicit timing records actual capture/send/event/decode/queue seams once at Stop', async () => {
  const f = setup('?lt_timing=1'), ws = await f.start();
  f.setNow(1200); f.frame();
  f.setNow(1500);
  f.emit(ws, {type: 'stt.final', sequence: 1, source_text: 'private fixture source'});
  f.emit(ws, {type: 'translation.final', sequence: 1, translated_text: 'private fixture target'});
  f.tts(ws);
  f.setNow(1550); f.decode();
  assert.equal(f.output.length, 0, 'not one log per PCM frame or event');
  f.setNow(1600); await f.stop();
  const [summary] = f.summaries();
  assert.equal(f.output.length, 1);
  assert.equal(summary.elapsedMs, 600);
  assert.equal(summary.reason, 'stop');
  assert.equal(summary.capture.captureCallbackCount, 1);
  assert.equal(summary.capture.rawSampleCount, 9600);
  assert.equal(summary.capture.captureAudioMs, 200);
  assert.equal(summary.send.sentFrames, 1);
  assert.equal(summary.send.sentPcmMs, 200);
  const received = summary.events.find(row => row.kind === 'tts.audio');
  const scheduled = summary.events.find(row => row.kind === 'playback.scheduled');
  assert.equal(received.sinceFrameSentMs, 300);
  assert.equal(scheduled.decodeMs, 50);
  assert(Math.abs(scheduled.queueWaitMs - 20) < 0.001);
  assert.equal(scheduled.durationMs, 1200);
  assert.equal(f.api.STATE.timing, null);
  assert.doesNotMatch(JSON.stringify(summary), /private fixture|fixture-owner|fixture-stream|csrf|AQIDBA/);
});

test('trace failure cannot break packets, audio scheduling or authoritative Stop', async () => {
  const f = setup('?lt_timing=1', true), ws = await f.start();
  assert.doesNotThrow(() => f.frame());
  f.tts(ws); assert.doesNotThrow(() => f.decode());
  await assert.doesNotReject(() => f.stop());
  assert.equal(f.starts.length, 1);
  assert.equal(f.api.STATE.active, false);
  assert.equal(f.requests.filter(row => row.url.endsWith('/stop')).length, 1);
});

test('old socket and pending decode cannot enter successor timing or sound', async () => {
  const f = setup('?lt_timing=1'), old = await f.start();
  f.tts(old); await f.stop();
  const successor = await f.start();
  f.tts(old); f.decode(0);
  assert.equal(f.starts.length, 0);
  f.tts(successor); f.decode(1);
  await f.stop();
  const reports = f.summaries();
  assert.equal(reports.length, 2);
  assert.equal(reports[1].events.filter(row => row.kind === 'tts.audio').length, 1);
  assert.equal(reports[1].events.filter(row => row.kind === 'playback.scheduled').length, 1);
  assert.equal(f.starts.length, 1);
});

test('event cap emits once and later Stop does not duplicate bounded timing', async () => {
  const f = setup('?lt_timing=1'), ws = await f.start();
  for (let seq = 1; seq <= 140; seq++) f.emit(ws, {type: 'ack', seq, sequence: seq});
  assert.equal(f.output.length, 1);
  await f.stop();
  assert.equal(f.output.length, 1);
  assert.equal(f.summaries()[0].events.length, 128);
  assert.equal(f.summaries()[0].reason, 'cap');
});
