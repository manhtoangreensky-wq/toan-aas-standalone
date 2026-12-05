import assert from 'node:assert/strict';
import test from 'node:test';
import {setImmediate as flush} from 'node:timers/promises';
import {createCatchupFixture, PLAYBACK_ERROR} from './helpers/live-translate-playback-catchup-fixture.mjs';

test('three ordered tts.audio clips use pitch-preserving serial catch-up without overlap', async () => {
  const f = createCatchupFixture({durations: [6.24, 6.576, 3.144]});
  const ws = await f.start();

  f.setNow(10000);
  f.audio(ws, 1);
  assert.equal(f.createdMedia.length, 1);
  assert.equal(f.playEvents.length, 1);
  assert.equal(f.playEvents[0].index, 0);
  assert.equal(f.playEvents[0].rate, 1);
  assert.equal(f.starts.length, 0);
  assert.equal(f.decodes.length, 0);

  f.setNow(13290);
  f.audio(ws, 2);
  assert.equal(f.playEvents.length, 1, 'clip 2 must not overlap clip 1');

  f.setNow(13360);
  f.audio(ws, 3);
  assert.equal(f.createdMedia.length, 3);
  assert.equal(f.playEvents.length, 1, 'clip 3 must wait in serial queue');

  f.setNow(16240);
  f.endMedia(0);
  assert.equal(f.createdMedia[0].paused, true);
  assert.deepEqual(f.revokedUrls, [f.createdUrls[0].url]);
  assert.equal(f.playEvents.length, 2);
  assert.equal(f.playEvents[1].index, 1);
  assert.equal(f.playEvents[1].rate, 1.5);
  assert.equal(f.playEvents[1].pitchPreserved, true);

  f.setNow(20624);
  f.endMedia(1);
  assert.equal(f.createdMedia[1].paused, true);
  assert.deepEqual(f.revokedUrls, [f.createdUrls[0].url, f.createdUrls[1].url]);
  assert.equal(f.playEvents.length, 3);
  assert.equal(f.playEvents[2].index, 2);
  assert.equal(f.playEvents[2].rate, 1.5);
  assert.equal(f.playEvents[2].pitchPreserved, true);

  f.setNow(22720);
  f.endMedia(2);
  assert.equal(f.createdMedia[2].paused, true);
  assert.deepEqual(f.revokedUrls, f.createdUrls.map(row => row.url));
  await f.stop();
});

test('backlog under 0.75s keeps playbackRate at 1', async () => {
  const f = createCatchupFixture({durations: [1.0, 1.2]});
  const ws = await f.start();

  f.setNow(10000);
  f.audio(ws, 1);
  f.setNow(10800);
  f.audio(ws, 2);
  f.setNow(11000);
  f.endMedia(0);

  assert.equal(f.playEvents.length, 2);
  assert.equal(f.playEvents[0].rate, 1);
  assert.equal(f.playEvents[1].rate, 1);
  await f.stop();
});

test('Stop pauses active and queued media, revokes all Blob URLs, and blocks stale onended', async () => {
  const f = createCatchupFixture({durations: [6.24, 6.576, 3.144]});
  const ws = await f.start();

  f.setNow(10000);
  f.audio(ws, 1);
  f.setNow(12000);
  f.audio(ws, 2);
  f.setNow(12500);
  f.audio(ws, 3);

  await f.stop();
  assert.equal(f.createdMedia.every(item => item.paused), true);
  assert.deepEqual(f.revokedUrls, f.createdUrls.map(row => row.url));
  assert.equal(f.api.STATE.nextPlaybackTime, 0);

  f.endMedia(0);
  assert.equal(f.playEvents.length, 1);
});

test('play rejection stops owned session and retains a visible error without skipping a sentence', async () => {
  const f = createCatchupFixture({durations: [6.24, 6.576], rejectPlayIndices: new Set([0])});
  const ws = await f.start();

  f.setNow(10000);
  f.audio(ws, 1);
  f.setNow(12000);
  f.audio(ws, 2);
  await flush();

  assert.equal(f.createdMedia[0].paused, true);
  assert.equal(f.revokedUrls.includes(f.createdUrls[0].url), true);
  assert.equal(f.playEvents.length, 0, 'clip 2 must never replace failed clip 1');
  assert.equal(f.createdMedia.every(item => item.paused), true);
  assert.equal(f.api.STATE.active, false);
  assert.equal(f.requests.filter(row => row.url.endsWith('/stop')).length, 1);
  assert.equal(f.visibleStatus(), PLAYBACK_ERROR);
});

test('mozPreservesPitch fallback is supported and missing pitch property falls back to AudioBuffer', async () => {
  const moz = createCatchupFixture({pitchProp: 'mozPreservesPitch', durations: [6.24, 6.576]});
  const wsMoz = await moz.start();
  moz.setNow(10000);
  moz.audio(wsMoz, 1);
  moz.setNow(12000);
  moz.audio(wsMoz, 2);
  moz.setNow(16240);
  moz.endMedia(0);
  assert.equal(moz.createdMedia[1].mozPreservesPitch, true);
  assert.equal(moz.playEvents[1].rate, 1.5);
  await moz.stop();

  const noPitch = createCatchupFixture({pitchProp: null, exposeAudio: true, durations: [6.24]});
  const wsNoPitch = await noPitch.start();
  noPitch.audio(wsNoPitch, 1);
  assert.equal(noPitch.decodes.length, 1);
  noPitch.decodes[0].callback({fixture: true, duration: 6.24});
  assert.equal(noPitch.starts.length, 1);
  assert.equal(noPitch.starts[0].rate, 1);
  await noPitch.stop();
});

for (const failure of ['throw', 'error']) {
  test(`${failure} during native playback stops once without pumping later speech`, async () => {
    const f = createCatchupFixture({throwPlayIndices: new Set(failure === 'throw' ? [1] : [])});
    const ws = await f.start();
    f.audio(ws, 1);
    f.advance(400); f.audio(ws, 2);
    f.advance(100); f.audio(ws, 3);
    const staleEnd = f.createdMedia[0].onended;
    const staleError = f.createdMedia[0].onerror;
    if (failure === 'throw') f.endMedia(0);
    else f.errorMedia(0);
    staleError(); staleEnd();
    await flush();
    assert.deepEqual(f.playEvents.map(row => row.index), [0]);
    assert.equal(f.createdMedia.every(item => item.paused), true);
    assert.deepEqual(f.revokedUrls.slice().sort(), f.createdUrls.map(row => row.url).sort());
    assert.equal(new Set(f.revokedUrls).size, f.revokedUrls.length, 'release must be idempotent');
    assert.equal(f.requests.filter(row => row.url.endsWith('/stop')).length, 1);
    assert.equal(f.api.STATE.active, false);
    assert.equal(f.visibleStatus(), PLAYBACK_ERROR);
  });
}

for (const fault of ['throwConstructorIndices', 'throwBlobIndices', 'throwUrlIndices', 'throwOnSrcIndices']) {
  test(`native ${fault} releases partial resources and visibly fails closed`, async () => {
    const f = createCatchupFixture({[fault]: new Set([0])});
    const ws = await f.start();
    f.audio(ws, 1);
    await flush();
    assert.equal(f.decodes.length, 0, 'a native setup failure cannot enter an independent scheduler');
    assert.equal(f.starts.length, 0);
    assert.equal(f.createdMedia.every(item => item.paused && item.pauseCount === 1), true);
    assert.deepEqual(f.revokedUrls, f.createdUrls.map(row => row.url));
    assert.equal(f.api.STATE.active, false);
    assert.equal(f.visibleStatus(), PLAYBACK_ERROR);
    assert.equal(f.requests.filter(row => row.url.endsWith('/stop')).length, 1);
  });
}

test('src setup failure while native clip 1 plays never starts an overlapping AudioBuffer clip 2', async () => {
  const f = createCatchupFixture({throwOnSrcIndices: new Set([1])});
  const ws = await f.start();
  f.audio(ws, 1);
  f.advance(200);
  f.audio(ws, 2);
  for (const decode of f.decodes) decode.callback({duration: 6.576});
  assert.equal(f.starts.some(row => row.nativePlaying.length > 0), false,
    'AudioBuffer source.start must not run while native clip 1 is playing');
  assert.equal(f.decodes.length, 0, 'native session must stay on its selected backend');
  await flush();
  assert.deepEqual(f.playEvents.map(row => row.index), [0]);
  assert.equal(f.createdMedia.every(item => item.paused), true);
  assert.deepEqual(f.revokedUrls.slice().sort(), f.createdUrls.map(row => row.url).sort());
  assert.equal(f.api.STATE.active, false);
  assert.equal(f.visibleStatus(), PLAYBACK_ERROR);
});

test('initially unsupported Audio primitive keeps rate-1 AudioBuffer for the whole session', async () => {
  const f = createCatchupFixture({exposeAudio: false});
  const ws = await f.start();
  f.audio(ws, 1); f.decodes[0].callback({duration: 6.24});
  f.exposeAudio(true);
  f.advance(200); f.audio(ws, 2);
  for (const decode of f.decodes.slice(1)) decode.callback({duration: 6.576});
  assert.equal(f.playEvents.some(row => row.bufferPlaying), false,
    'native play must not start while the chosen AudioBuffer scheduler is active');
  assert.equal(f.createdMedia.length, 0, 'backend selection is fixed until a new session');
  assert.deepEqual(f.starts.map(row => row.rate), [1, 1]);
  assert(f.starts[1].at >= f.starts[0].at + 6.24, 'fallback scheduling stays serial');
  await f.stop();
});

test('unsupported pitch releases the probe and keeps AudioBuffer even after mute', async () => {
  const f = createCatchupFixture({pitchProp: null});
  const ws = await f.start();
  f.audio(ws, 1);
  assert.equal(f.createdMedia.length, 1);
  assert.equal(f.createdMedia[0].pauseCount, 1);
  assert.equal(f.createdUrls.length, 0);
  f.decodes[0].callback({duration: 6.24});
  f.mute(); f.unmute();
  f.audio(ws, 2); f.decodes[1].callback({duration: 6.576});
  assert.equal(f.createdMedia.length, 1, 'mute must not reset the session backend');
  assert.deepEqual(f.starts.map(row => row.rate), [1, 1]);
  await f.stop();
});

test('native capability loss after selection stops instead of switching to AudioBuffer', async () => {
  const f = createCatchupFixture();
  const ws = await f.start();
  f.audio(ws, 1);
  f.exposeAudio(false);
  f.audio(ws, 2);
  assert.equal(f.decodes.length, 0);
  await flush();
  assert.equal(f.api.STATE.active, false);
  assert.equal(f.visibleStatus(), PLAYBACK_ERROR);
  assert.equal(f.createdMedia[0].paused, true);
});

test('Stop and new Start reset backend choice while stale errors cannot affect successor', async () => {
  const f = createCatchupFixture({deferredPlayIndices: new Set([0]), ltTiming: true});
  const oldWs = await f.start();
  f.audio(oldWs, 1);
  const oldPlaying = f.createdMedia[0].onplaying;
  const oldError = f.createdMedia[0].onerror;
  const oldEnd = f.createdMedia[0].onended;
  await f.stop();
  const successor = await f.start();
  f.audio(successor, 1);
  f.advance(200); f.audio(successor, 2);
  oldPlaying?.(); oldError(); oldEnd(); f.rejectDeferredPlay(0);
  await flush();
  assert.equal(f.api.STATE.active, true);
  assert.equal(f.api.STATE.ws, successor);
  assert.equal(f.createdMedia[1].paused, false);
  assert.equal(f.createdMedia[2].paused, false);
  assert.deepEqual(f.revokedUrls, [f.createdUrls[0].url]);
  f.playingMedia(1); f.endMedia(1); f.playingMedia(2); f.endMedia(2);
  await f.stop();
  assert.deepEqual(f.playEvents.map(row => row.index), [1, 2]);
  assert.equal(f.timingReports[1].events.filter(row => row.kind === 'playback.playing').length, 2);

  const bufferFirst = createCatchupFixture({exposeAudio: false});
  const ws1 = await bufferFirst.start();
  bufferFirst.audio(ws1); bufferFirst.decodes[0].callback({duration: 1});
  await bufferFirst.stop();
  bufferFirst.exposeAudio(true);
  const ws2 = await bufferFirst.start(); bufferFirst.audio(ws2);
  assert.equal(bufferFirst.playEvents.length, 1, 'new session may choose native');
  await bufferFirst.stop();
});

test('Start remains blocked by an error Stop until normal Stop serialization settles', async () => {
  const f = createCatchupFixture({deferStop: true, rejectPlayIndices: new Set([0])});
  const ws = await f.start();
  f.audio(ws);
  await flush();
  assert.equal(f.api.STATE.active, false);
  assert.equal(f.visibleStatus(), PLAYBACK_ERROR);
  let settled = false;
  const blockedStart = f.api.startStudioSession(f.ui).then(() => {settled = true;});
  await flush();
  assert.equal(settled, false);
  assert.equal(f.sockets.length, 1);
  assert.equal(f.requests.filter(row => row.url.endsWith('/sessions')).length, 1);
  await f.resolveNextStop(); await blockedStart;
  assert.equal(f.visibleStatus(), PLAYBACK_ERROR, 'normal Stop completion must retain the playback failure');
  assert.equal(f.api.STATE.active, false, 'the blocked click cannot create a successor implicitly');
  const successor = await f.start();
  assert.equal(f.api.STATE.active, true);
  assert.notEqual(f.visibleStatus(), PLAYBACK_ERROR);
  assert.equal(f.api.STATE.ws, successor);
  const stop = f.stop(); await flush(); await f.resolveNextStop(); await stop;
});

test('mute releases URLs and delayed successful play cannot resume or clear successor queue', async () => {
  const f = createCatchupFixture({deferredPlayIndices: new Set([0])});
  const ws = await f.start();
  f.audio(ws, 1); f.audio(ws, 2);
  f.mute(); f.unmute();
  f.audio(ws, 3);
  f.resolveDeferredPlay(0); await flush();
  assert.equal(f.createdMedia[0].paused, true, 'delayed play fulfillment must re-pause its own released element');
  assert.equal(f.createdMedia[1].paused, true);
  assert.equal(f.createdMedia[2].paused, false);
  assert.deepEqual(f.revokedUrls, f.createdUrls.slice(0, 2).map(row => row.url));
  assert.equal(f.api.STATE.active, true);
  assert.equal(f.requests.filter(row => row.url.endsWith('/stop')).length, 0);
  f.endMedia(2);
  await f.stop();
});

test('native timing reports actual onplaying once, original duration, and null unknown metadata', async () => {
  const unplayed = createCatchupFixture({ltTiming: true, initialNaNDurations: new Set([0])});
  const ws0 = await unplayed.start();
  unplayed.audio(ws0); await flush(); await unplayed.stop();
  assert.deepEqual(unplayed.timingReports[0].events.map(row => row.kind), ['tts.audio']);

  const f = createCatchupFixture({ltTiming: true, initialNaNDurations: new Set([0, 1, 2])});
  const ws = await f.start();
  f.audio(ws, 1);
  f.setNow(10025); f.loadMetadata(0, 6.24); f.playingMedia(0);
  f.setNow(10035); f.playingMedia(0);
  f.setNow(13290); f.audio(ws, 2);
  f.setNow(13360); f.audio(ws, 3);
  f.setNow(16240); f.endMedia(0);
  f.setNow(16280); f.playingMedia(1);
  f.setNow(16500); f.loadMetadata(1, 6.576);
  f.setNow(20624); f.endMedia(1);
  f.setNow(20635); f.loadMetadata(2, 3.144); f.playingMedia(2);
  f.endMedia(2); await f.stop();
  assert.deepEqual(f.playEvents.map(row => row.rate), [1, 1.5, 1.5]);
  const events = f.timingReports[0].events;
  assert.equal(events.filter(row => row.kind === 'playback.scheduled').length, 0);
  assert.deepEqual(events.filter(row => row.kind === 'playback.playing'), [
    {kind: 'playback.playing', sequence: 1, playingMs: 25, enqueueToPlayingMs: 25, playbackRate: 1, durationMs: 6240},
    {kind: 'playback.playing', sequence: 2, playingMs: 6280, enqueueToPlayingMs: 2990, playbackRate: 1.5, durationMs: null},
    {kind: 'playback.playing', sequence: 3, playingMs: 10635, enqueueToPlayingMs: 7275, playbackRate: 1.5, durationMs: 3144},
  ]);
});

test('native timing stays numeric and bounded at 128 rows or 180 seconds', async () => {
  for (const timeCap of [false, true]) {
    const f = createCatchupFixture({ltTiming: true, durations: Array(80).fill(1)});
    const ws = await f.start();
    if (timeCap) f.advance(180000);
    for (let seq = 1; seq <= 80; seq++) {
      f.audio(ws, seq); f.playingMedia(seq - 1); f.endMedia(seq - 1);
    }
    await f.stop();
    assert.equal(f.timingReports.length, 1);
    const report = f.timingReports[0];
    assert.equal(report.reason, 'cap');
    assert.equal(report.events.length, timeCap ? 0 : 128);
    if (!timeCap) assert.equal(report.events.filter(row => row.kind === 'playback.playing').length, 64);
    for (const row of report.events) for (const [key, value] of Object.entries(row)) {
      if (key !== 'kind') assert(value === null || (typeof value === 'number' && Number.isFinite(value)));
    }
    assert.doesNotMatch(JSON.stringify(report), /fixture-owner|fixture-stream|AQIDBA|csrf|blob:/);
  }
});
