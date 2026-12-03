# Tester RT-CAPTURE-SIGNAL-20261204

Product=TOAN AAS Web; repo=manhtoangreensky-wq/toan-aas-standalone.
ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY retained.
Tracker=Issue #675; same completion ledger, not a new goal.
BASE=e97cf6aebb06893d661ddbbeb2d60bc884670c02.
HEAD=commit containing this file; exact CI/run provenance recorded on tracker.
Branch=codex/subdub-capture-signal-20261204.
TESTER_STATUS=READY_FOR_EXACT_HEAD_CI; full LIVE remains incomplete.

## Scope and acceptance

Only runtime change: `static/portal/live-translate-studio.js`.
No backend, route, PCM bytes, capture constraints, framing, sequencing,
transport, VAD/threshold, provider/model/voice, wallet, ENV or permissions change.
Capture diagnostic keeps aggregate numbers only; no retained samples, labels,
device IDs, customer content or new network/telemetry fields.

- [x] Existing complete client IIFE: no callback vs zero distinguished;
  PCM0/16383/1 measured and original 6404-byte packet preserved.
- [x] Muted/disabled/ended track, suspended context, stale samples visible.
- [x] Stop clears resources; old timer/socket cannot replace successor.
- [x] Diagnostic UI exception cannot block packets; ACK only means received.
- [x] Independent reviewer reproduced late-open race then closed it after
  two RED cases and one-line current-socket/active guard.
- [x] Isolated Chrome with real synthetic WebAudio: 390/1280px, no errors,
  external requests or overflow; RMS0→2316.7, Stop correct.
- [ ] Exact-head full CI; merge/tree equality and Web-only deployment.
- [ ] Production source signal identified; original realtime output acceptance.

## Reproduction commands

```powershell
node --test tests/live-translate-capture-signal.test.mjs tests/live-translate-capture-admission.test.mjs tests/live-translate-playback-lifecycle.test.mjs tests/live-translate-wallet-readiness.test.mjs tests/realtime-wallet-readiness-history.test.mjs
node --test tests/realtime-early-events-history.test.mjs tests/bridge-wallet-read-identity-history.test.mjs tests/realtime-export-history.test.mjs tests/realtime-snapshot-receipt-history.test.mjs
node --check static/portal/live-translate-studio.js
git diff --check
```

Expected: 57 and 27 tests, zero failures/skips; syntax/diff exit0.
Focused 14-test BASE run: 13 expected assertion failures/1 preservation pass,
no setup errors. New race cases first failed2/pass12; candidate14/pass14.
Headless QA script/evidence retained by coordinator outside application repo:
`outputs/subdub-live-20261201/verify-capture-signal-browser.mjs`,
screenshots `capture-signal-browser/signal-390.png` and `signal-1280.png`.
No real capture permission, production session or paid provider used in QA.

## Live guard

Amplitude proves only measured samples, not speech/correct tab.
RMS0 can be digital silence; unknown/no fresh callback is not zero.
Do not change threshold/gain/provider or retry blindly.
Full original meaning/latency/volume/CC/hot-voice/LIVE-A/B/C/D/export criteria
remain on Issue #675. Diagnostic acceptance cannot close that goal.
