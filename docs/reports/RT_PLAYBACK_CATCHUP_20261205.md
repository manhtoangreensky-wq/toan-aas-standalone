# RT playback catch-up correction — 05 December 2026

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY.
BASE=`3cbbf38cd745e9f203fdf02c52b4f69fec672f11`.
Release status: PR868 DRAFT, corrected source verified offline; no merge,
deploy or live acceptance. Runtime remains Web3cbbf38c as observed14:57:02Z.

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
uses `AudioBufferSourceNode.playbackRate > 1`. Unsupported media falls back
to the old AudioBuffer path at normal rate. The first candidate silently
advanced on media/play failure; that is a release blocker, not no-drop proof.

## Verification

- Historical BASE run: focused suite `5 failed / 0 passed`, exit `1`.
  Missing media assertions and downstream fixture errors were mixed;
  do not label this as five independent behavioral REDs.
- Focused catch-up: `5/5` pass, `0` fail, `140.305ms`.
- Lifecycle + timing regression: `22/22` pass, `0` fail, `178.663ms`.
- JS syntax: exit `0`.
- `git diff --check`: exit `0`.
- Protected diff: only Web playback source and its new focused test.

The five-test GREEN did not satisfy the corrected no-silent-drop contract.
Both Antigravity rounds and the source/fixture errors are retained in the
task record; no third Antigravity worker or reset spec was used.

## Corrected round2 — independent primary verification

Repair baseline is immutable HEAD3dfa0243f597af12d05a52e9867acca6bfde924c;
the overall PR BASE remains3cbbf38c. The same20focused tests execute the
real Studio source through the VM fixture, not source-text assertions.

- Primary baseline replay:4pass/16behavioral assertion failures/0cancelled,
  exit1,81.8722ms. This is a repair-baseline comparison, not a claim about
  all original-main failures.
- The Antigravity runtime proposal was applied only in memory by the
  verifier (7/7unique hunk anchors, syntax valid):11pass/9fail/0cancelled.
  Both native→AudioBuffer and AudioBuffer→native overlap were reproduced.
- Codex conditional takeover preserved the spec and added a session backend
  pin. Native setup/play errors fail closed visibly using existing Stop.
  Unsupported primitive/pitch initially retains AudioBuffer1x for the
  whole session. No sentence after a failed native item is played as if
  delivery succeeded.
- Stale callbacks release only their own resources; a late successful play
  promise re-pauses its already-released element. Constructor/Blob/URL/src
  failures clean partial resources. Normal Stop serialization is unchanged.
- Native timing emits numeric-only `playback.playing` once on actual
  `onplaying`, not on promise resolution. `durationMs` is original content
  duration or null if unknown. Bounds remain128rows/180seconds; no content,
  IDs, URL, token or audio bytes are logged.

Primary fresh commands:

```powershell
node --test tests/live-translate-playback-catchup.test.mjs tests/live-translate-playback-lifecycle.test.mjs tests/live-translate-latency-trace.test.mjs tests/live-translate-timing-collector.test.mjs
node --test tests/live-translate-capture-admission.test.mjs tests/live-translate-capture-cancel.test.mjs tests/live-translate-capture-signal.test.mjs
node tests/test_extension_offscreen_reconnect.test.js
node --check static/portal/live-translate-studio.js
git diff --check
```

Results:50/50pass,0fail/0cancelled,408.7486ms;43/43pass,0fail,
398.2386ms; executable extension comparator PASS/exit0; syntax/diff exit0.
Focused module353lines; extracted fixture204lines. No test file exceeds500.

Independent final diff review found no new must-fix in the supplied
runtime/test/helper artifacts; reviewer did not execute tests or claim LIVE.
Primary reviewed source hashes (working bytes): Studio
f55b13580073b174ea475b7ee6e4b1f8bb1c7ad3af009ff43e0a1978ffe86fc2;
test A33C82EF89A2E7EBE866CEEAEEBE2C69C6F7058090D29C3CCB511EFDF950A1C4; helper
5c6295a2c669315fb4fc24173cf67adbd6efbaf21e281f0cdbdd8733adbc5b5c.

Protected source comparison: Stop/settlement/teardown, AudioBuffer scheduling,
admission/CSRF, PCM/capture/mute, ACK/settlement/socket-close and mount/export
remain unchanged from repair baseline. Python/services/provider/auth/wallet,
extensions/templates/shared portal/integration/packages diff from PR BASE
is empty. The existing realtime CI invocation now includes the focused test.

CI wiring is in `.github/workflows/subdub-capture-cancel.yml`, with source,
four test modules and helper paths. The main Web quality workflow remains
unchanged. CI partition contract6/6passes743.5998ms; final readiness
metadata1pass1.01s. The broader local Tester file has32pass/1Windows-mode
failure (0666 vs POSIX0600), on an unchanged test/implementation; no test,
permission or Linux gate was weakened. Ubuntu CI must execute it normally.

This evidence is offline and provider-free. It does not prove real speech
quality, human audible onset, translation meaning, or the original full
live acceptance. A single bounded live foreign-video run is still required
after delivery. No Bot/provider/route/ENV/wallet/extension change is present.
