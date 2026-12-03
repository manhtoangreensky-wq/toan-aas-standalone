# Tester RT-PLAYBACK-STOP-20261203

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS;SPEC_ID=RT-AUDIO-CLARITY retained.
STATUS=READY_FOR_PR_CI;master=manhtoangreensky-wq/toan-aas-standalone#675.
BASE_SHA=5a381a8f1e9f714483961adf9d781b5ae974b957.
Branch=codex/subdub-playback-stop-fence-20261203.
Candidate HEAD must be read from its PR,not inferred from BASE.

Scope:only Studio playback lifecycle;one production file+27/-6.
No route/provider/model/engine/voice/wallet/ENV/backend/extension change.
Actual full-IIFE fixture uses synthetic external media/fetch/socket/DOM boundaries;
all client start/Stop/processor/message/decode callbacks remain real.

```powershell
node --test tests/live-translate-playback-lifecycle.test.mjs tests/live-translate-capture-admission.test.mjs tests/live-translate-wallet-readiness.test.mjs tests/realtime-wallet-readiness-history.test.mjs tests/realtime-early-events-history.test.mjs tests/bridge-wallet-read-identity-history.test.mjs tests/realtime-export-history.test.mjs
node --check static/portal/live-translate-studio.js
git diff --check
```

Expected50passed,0failed,0skip;syntax/diffexit0.
Initialnormal1pass/4lifecycleRED;reviewdeferredclose2RED before same-scopefix.
Independent10testspass,0importantfinding. No full-repo/local live claim.

- [x] Normal actualcapture/socket/DOM/audio scheduling.
- [x] Stop closes/detaches/reset;pending decode/oldsocket excluded from successor.
- [x] Closefailure and muteduringdecode stop new scheduling;futurevalid audio works.
- [x] OverlappingStop singleflight;Start cannot create successor whileclosing.
- [x] Late settlement remains visible;request/pricing/chargingcode unchanged.
- [x] Existing23readiness/capture+17history regressions retained.
- [ ] Exact-head full CI,reviewedtree/merge/runtime/source verification.
- [ ] Authorizedvisible live physicalStop/audio and originalR0–R7/LIVE-A/B/C/D.

Do not claim physicalsoundstopped on a device that rejectsclose. Same-run
decode order is not fixed by this scope. Synthetic boundaries are not real
phrase-end/render/paint/playback measurements. No provider/production/DB call.
Use existing labels/templates/Issue675;no duplicateProjects/cards or re-login.
