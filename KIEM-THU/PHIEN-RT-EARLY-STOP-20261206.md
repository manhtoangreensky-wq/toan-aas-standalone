# Tester RTEARLY-20261206

Product=Web/Chrome extension; Repo=manhtoangreensky-wq/toan-aas-standalone.
ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY.
Tracker=Issue675; source cases=DANH-SACH-CASE.md ES1–ES8.
BASE_SHA=fa859260cdad63b82a5c26aa6ccd707d486de3ff.
Branch=codex/subdub-early-stop-20261206.
HEAD=containing commit; exact SHA recorded on PR/Issue.
TESTER_STATUS=OFFLINE_VERIFIED_LIVE_PENDING.

Independent read-only Tester ran18 tests:6 terminal +12 audio, all pass.
Reconnect executable suite and two syntax checks exit0. Root initial
baseline gave4 behavioral assertion failures/2 preservation passes.

- [x] ES1 fatal server event ends capture, config/unacked retained.
- [x] ES2 terminal4410 never schedules reconnect.
- [x] ES3 stale old terminal close cannot stop successor.
- [x] ES4 nonfatal and current1006 bounded reconnect preserved.
- [x] ES5 original tab receives one SESSION_FAILED after forced teardown.
- [x] ES6 twelve protected function bodies exact against BASE.
- [ ] ES7 exact artifact/CI/runtime/download/source identified.
- [ ] ES8 installed Chrome real output, stability and authoritative Stop/export.

```powershell
node --test tests/test_extension_terminal_failure.test.cjs tests/test_extension_tts_lifecycle.test.cjs
node tests/test_extension_offscreen_reconnect.test.js
node --check extensions/chrome-live-translate/offscreen.js
node --check extensions/chrome-live-translate/background.js
git diff --check
```

Expected18pass0fail; other commands exit0. No live provider needed.
Protected exact function bodies: stopCapture/requestServerStop/startCapture/
downsampleAndConvertToPcm16/cancelTtsPlayback/recordUnackedFrame/
evictAcknowledgedFrames/replayUnackedFrames/scheduleReconnect/
handleStopCapture/performRestStop/handleStartCapture.

Unchanged limitation: forced local teardown clears background activeSession
and sends local stopped notification, not authoritative server Stop.
Do not call that financial settlement proof or quietly alter that policy.

Owner reports capture was switched off. Browser observation still returned
physical Escape stop; no browser action after that stop. Do not infer an
installed extension update or safe LIVE acceptance from these unit tests.
No secret, account/session ID, transcript or audio belongs in evidence.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; DEPLOY=NO at this checkpoint.
