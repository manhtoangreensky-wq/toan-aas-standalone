# Tester RT-PLAYBACK-CATCHUP-20261205

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY.
BASE_SHA=3cbbf38cd745e9f203fdf02c52b4f69fec672f11.
Branch=`codex/subdub-playback-catchup-20261205`.
Status=VERIFIED_OFFLINE; not LIVE/ACCEPTED.

## Scope

The Web client previously chained each TTS clip at
`STATE.nextPlaybackTime`, producing measured waits up to `9454.67ms`.
Only `static/portal/live-translate-studio.js` and playback tests are in
scope. Bot/provider/model/route/ENV/wallet/extension/other engines remain
protected.

## Independent verification

BASE RED was reproduced by loading `origin/main:static/portal/live-translate-studio.js`
directly into the test process:

```text
node -e "...git show origin/main:static/portal/live-translate-studio.js..."
5 failed, 0 passed, exit 1
```

The failures are the intended missing media queue/catch-up behavior, not a
fixture import error.

```text
node --test tests/live-translate-playback-catchup.test.mjs
5 passed, 0 failed, exit 0, 140.305ms

node --test tests/live-translate-playback-lifecycle.test.mjs tests/live-translate-latency-trace.test.mjs
22 passed, 0 failed, exit 0, 178.663ms

node --check static/portal/live-translate-studio.js
exit 0

git diff --check
exit 0
```

Focused fixture assertions:

- Durations `[6.24, 6.576, 3.144]` remain serial; no overlapping starts.
- Backlog catch-up uses `playbackRate=1.5` and native `preservesPitch` (or
  `mozPreservesPitch`) for delayed clips; normal backlog stays `1`.
- Stop/mute/stale generation pauses and revokes every Blob URL.
- Missing pitch-preserving media falls back to the existing AudioBuffer path
  at rate `1`; no AudioBuffer rate above `1`.
- Five TTS inputs produce three ordered media items; no fixture duplication.

## Limits

These are provider-free VM tests. They prove queue policy and cleanup, not
human intelligibility, network latency, browser codec support for every
provider byte format, or real foreign-video output. Live gate remains open.

PROVIDER_CALLS=0; WALLET_MUTATIONS=0; DEPLOY=NO; LIVE_PASS=NOT_TESTED.
