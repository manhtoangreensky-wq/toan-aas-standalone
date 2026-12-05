# RT playback catch-up correction — 05 December 2026

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY.
BASE=`3cbbf38cd745e9f203fdf02c52b4f69fec672f11`.

## Finding

Post865 live trace measured client playback queue waits
`20ms / 2950.67ms / 9454.67ms` for audio durations
`6240ms / 6576ms / 3144ms`. The existing Web function
`playTtsBase64` scheduled every decoded `AudioBufferSourceNode` after
`STATE.nextPlaybackTime`, so speech could arrive faster than it drained.

## Narrow correction

`static/portal/live-translate-studio.js` now keeps a generation-aware serial
queue. It uses an HTML media element only when the browser exposes a native
pitch-preserving property and Blob URL support. Backlog below `0.75s` runs
at `1.0x`; backlog at or above `0.75s` runs at `1.5x` with
`preservesPitch`/`mozPreservesPitch`/`webkitPreservesPitch=true`. It never
uses `AudioBufferSourceNode.playbackRate > 1`, drops a queue item, or starts
two TTS clips concurrently. Unsupported media falls back to the old
AudioBuffer path at normal rate. Stop, mute, stale generation and playback
failure release media and Blob URLs.

## Verification

- Immutable BASE RED: focused suite `5 failed / 0 passed`, exit `1`, with
  failures at the intended missing media/catch-up assertions.
- Focused catch-up: `5/5` pass, `0` fail, `140.305ms`.
- Lifecycle + timing regression: `22/22` pass, `0` fail, `178.663ms`.
- JS syntax: exit `0`.
- `git diff --check`: exit `0`.
- Protected diff: only Web playback source and its new focused test.

This evidence is offline and provider-free. It does not prove real speech
quality, human audible onset, translation meaning, or the original full
live acceptance. A single bounded live foreign-video run is still required
after delivery. No Bot/provider/route/ENV/wallet/extension change is present.
