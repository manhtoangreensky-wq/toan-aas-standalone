# Tester RT-PLAYBACK-CATCHUP-20261205

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY.
BASE_SHA=3cbbf38cd745e9f203fdf02c52b4f69fec672f11.
Branch=`codex/subdub-playback-catchup-20261205`.
Status=READY_OFFLINE_CHECKED; PR868 DRAFT, not LIVE/ACCEPTED.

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

The historical five failures mixed missing media assertions and downstream
fixture errors. They are not five independent behavioral REDs.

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
- The successful serial scenario has three TTS inputs and three ordered
  media starts, not five inputs.

## Review reopening

The failed-play test explicitly expected skipping a failed first sentence.
It must instead assert visible fail-closed and no later playback. Native
timing was emitted before actual play with NaN duration reported as zero;
new tests must begin with unknown metadata and trigger actual playing.
Partial Blob/src cleanup, stale rejected play after restart, and mute
cleanup also require explicit behavioral coverage. Historical passes above
do not accept the corrected implementation.

## Corrected candidate — primary terminal evidence

- Immutable repair HEAD3dfa: same20tests4pass/16assertionfail,0cancelled,
  exit1. Both mixed-scheduler overlap paths are actual RED assertions.
- Current candidate:20focused+30unchanged regressions=50pass,0fail,
  0cancelled,408.7486ms,exit0.
- Capture/admission/cancel43pass,398.2386ms,exit0; executable extension,
  JS syntax and diff checks exit0.
- Final independent diff review: no new must-fix; tests not rerun by that
  reviewer. Primary independently executed all results above.
- Helper204lines/focused353lines. No dropped successful native sentence,
  no mixed backends, and failed playback visibly stops/cancels the owned
  session rather than pretending delivery. Unsupported initial capability
  retains the original AudioBuffer1x path for that entire session.
- Native `playback.playing` only records actual onplaying; original content
  duration or null, never synthetic decode or proof of speaker audibility.

The original owner goals, CI, exact-SHA Web-only rollout, real video
latency/meaning/controls/holdout/stability/extension/R6/export/receipts are
not replaced by these offline results. Run the bounded live checklist after
delivery; do not ask the Owner to repeat prior login/audibility confirmation.

## Limits

These are provider-free VM tests. They prove queue policy and cleanup, not
human intelligibility, network latency, browser codec support for every
provider byte format, or real foreign-video output. Live gate remains open.

PROVIDER_CALLS=0; WALLET_MUTATIONS=0; DEPLOY=NO; LIVE_PASS=NOT_TESTED.
