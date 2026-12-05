import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import test from 'node:test';

const source = process.env.RT_STUDIO_SOURCE_TEXT || fs.readFileSync(
  new URL('../static/portal/live-translate-studio.js', import.meta.url), 'utf8');
const begin = source.indexOf('  // RT_TIMING_COLLECTOR_BEGIN');
const end = source.indexOf('  // RT_TIMING_COLLECTOR_END', begin);
assert(begin >= 0 && end > begin, 'actual production collector must exist');
const create = vm.runInNewContext(
  `${source.slice(begin, end)}\ncreateBoundedRealtimeTiming;`);

function fixture(initial = 1000, sink = null) {
  let now = initial;
  const output = [];
  const trace = create(true, () => now, summary => {
    output.push(JSON.parse(JSON.stringify(summary)));
    if (sink) sink(summary);
  });
  return {trace, output, at(value) {now = value;}};
}

function finiteTree(value) {
  if (typeof value === 'number') assert(Number.isFinite(value));
  if (value && typeof value === 'object') for (const item of Object.values(value)) finiteTree(item);
}

test('disabled collector never invokes clock or publisher', () => {
  for (const flag of [false, undefined, null, 1, 'true']) {
    assert.equal(create(flag, () => {throw Error('must not read clock');},
      () => {throw Error('must not publish');}), null);
  }
});

test('actual collector computes literal relative times and immutable receipt', () => {
  const f = fixture();
  f.trace.capture(9600, 48000, 1.5);
  f.at(1200); f.trace.capture(9600, 48000, 1.7); f.trace.sent(1, 3200, 4096);
  f.at(1500); const receipt = f.trace.event('tts.audio', 1);
  const oldReceipt = JSON.stringify(receipt);
  f.at(1550); f.trace.decoded(receipt, 10, 10.25, 1.2);
  f.at(1600); f.trace.finish('stop');
  assert.equal(JSON.stringify(receipt), oldReceipt);
  const [summary] = f.output;
  assert.equal(summary.elapsedMs, 600);
  assert.equal(summary.capture.rawSampleCount, 19200);
  assert.equal(summary.capture.captureAudioMs, 400);
  assert.equal(summary.capture.maxCallbackGapMs, 200);
  assert.equal(summary.send.sentPcmMs, 200);
  assert.equal(summary.send.maxBufferedBytes, 4096);
  assert.equal(summary.events[0].sinceFrameSentMs, 300);
  assert.equal(summary.events[1].decodeMs, 50);
  assert.equal(summary.events[1].queueWaitMs, 250);
  assert.equal(summary.events[1].durationMs, 1200);
});

test('oldest frame stamp is evicted at 513 and newest still correlates', () => {
  const f = fixture();
  for (let seq = 1; seq <= 513; seq++) {
    f.at(1000 + seq); f.trace.sent(seq, 1600, 0);
  }
  f.at(2000); f.trace.event('ack', 1); f.trace.event('ack', 513); f.trace.finish('stop');
  assert.equal(f.output[0].events[0].sinceFrameSentMs, null);
  assert.equal(f.output[0].events[1].sinceFrameSentMs, 487);
  assert.equal('seqStamps' in f.output[0], false);
});

test('row and time caps each publish once then stop collecting', () => {
  const rows = fixture();
  for (let seq = 1; seq <= 140; seq++) rows.trace.event('ack', seq);
  rows.trace.finish('stop');
  assert.equal(rows.output.length, 1);
  assert.equal(rows.output[0].events.length, 128);
  assert.equal(rows.output[0].reason, 'cap');
  const time = fixture();
  time.trace.event('ack', 1);
  time.at(181000); time.trace.sent(2, 3200, 0); time.trace.finish('stop');
  assert.equal(time.output.length, 1);
  assert.equal(time.output[0].reason, 'cap');
  assert.equal(time.output[0].send.sentFrames, 0);
});

test('all computed numeric boundaries remain finite', () => {
  for (const args of [[0, 1, Number.MAX_VALUE], [0, Number.MAX_VALUE, 1]]) {
    const f = fixture();
    const receipt = f.trace.event('tts.audio', 1);
    f.trace.decoded(receipt, ...args); f.trace.finish('stop');
    finiteTree(f.output[0]);
    assert.equal(f.output[0].events.length, 1);
  }
  const f = fixture(-Number.MAX_VALUE);
  f.at(Number.MAX_VALUE); f.trace.event('ack', 1); f.trace.finish('stop');
  finiteTree(f.output[0]);
});

test('invalid clock, throwing getter and publisher cannot escape collection', () => {
  let current = 0, getterReads = 0, publishes = 0;
  const trace = create(true, () => {
    if (current === 'throw') throw Error('fixture');
    return current;
  }, () => {publishes++; throw Error('sink');});
  assert.doesNotThrow(() => {
    trace.decoded({get receivedMs() {getterReads++; throw Error('getter');}}, 0, 1, 1);
    current = NaN; trace.capture(4800, 48000, 0);
    current = Infinity; trace.sent(1, 1600, 0);
    current = 'throw'; trace.event('ack', 1);
    trace.finish('stop'); trace.finish('stop');
  });
  assert.equal(getterReads, 1);
  assert.equal(publishes, 1);
});

test('only finite event kinds and numeric fields reach the summary', () => {
  const f = fixture();
  assert.equal(f.trace.event('private fixture content', 1), null);
  assert.equal(f.trace.event({text: 'private fixture content'}, 1), null);
  f.trace.decoded({receivedMs: 0, sequence: 1, token: 'private fixture content',
    url: 'https://private.invalid'}, 0, 0.1, 1);
  f.trace.finish('private fixture content');
  assert.equal(f.output[0].reason, 'unknown');
  assert.doesNotMatch(JSON.stringify(f.output[0]), /private fixture|https:|token|url/);
});

test('finished trace cannot mutate its output or affect a fresh trace', () => {
  const a = fixture();
  a.trace.sent(10, 1600, 512); a.at(1100); a.trace.finish('stop');
  const old = JSON.stringify(a.output);
  a.trace.capture(9600, 48000, 0); a.trace.event('ack', 1); a.trace.finish('stop');
  assert.equal(JSON.stringify(a.output), old);
  const b = fixture(1100);
  b.at(1250); b.trace.event('ack', 10); b.trace.finish('stop');
  assert.equal(b.output[0].elapsedMs, 150);
  assert.equal(b.output[0].send.sentFrames, 0);
  assert.equal(b.output[0].events[0].sinceFrameSentMs, null);
});
