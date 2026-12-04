# Tester RT-CAPTURE-CANCEL-20261204

Product=TOAN AAS Web; repo=manhtoangreensky-wq/toan-aas-standalone.
ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY retained.
Tracker=Issue675; source of cases=DANH-SACH-CASE.md, CC1..CC7.
Original BASE=895d0489478967fd27962a6e956a658f7538b27c.
Synced BASE=7307323b5e92f6457ebed209b96af6b6ecd23989 (no Studio delta).
Branch=codex/subdub-pending-capture-cancel-20261204.
HEAD=commit containing this file; exact-head CI provenance on Issue675.
TESTER_STATUS=READY_FOR_EXACT_HEAD_CI; whole goal remains incomplete.

Superseding final count:18focused+54existingclient+30history+6partition=
108pass0fail0skip1.1835091s,exit0. The18thcase catches background auth401
refresh re-enabling heldStart afterCancel (RED17pass1assertionfail before
two UI-application fences; no accountloader/notice/balance logic changed).
Initial sandbox combined107/1 failed at GitBash launch, not assertion
semantics; same suite outside sandbox108/108. Browser10cases rerun pass.

## Scope / ordered evidence

- [x] Actual immutable main IIFE17cases14 expected assertion failures,
  3preservation passes,0setup errors,exit1. Before edge correction17 had
  4fail/13pass; no old test was weakened.
- [x] Current cancel17 + existing client54:71pass/0fail/0skip,exit0.
- [x] Source-history30pass/0fail/0skip; Antigravity helper8pass.
- [x] Independent reviewer54pass/exit0,0must-fix; no edits/network/provider.
- [x] Local isolated Chrome390/1280,5scenarios each:10pass,0pageerrors,
  0externalrequests,0overflow; real synthetic WebAudio tracks all ended.
- [ ] Exact-head full CI including unchanged presentation/auth/browser.
- [ ] Merge tree equality, scoped Web deployment and runtime/source check.
- [ ] Native capture, actual Vietnamese output and original whole-goal gates.

First CI47234705351 failed partition contract4 because added command changed
the locked Verify block. Corrected with original workflow exact and separate
focused workflow; no old fixture/pin changed. Partition6pass/focused17pass
locally; corrected exact-head full CI still required, not first-run PASS.

## Reproduction

```powershell
node --test tests/live-translate-capture-cancel.test.mjs tests/live-translate-capture-admission.test.mjs tests/live-translate-wallet-readiness.test.mjs tests/live-translate-capture-signal.test.mjs tests/live-translate-playback-lifecycle.test.mjs
node --test tests/realtime-wallet-readiness-history.test.mjs tests/realtime-early-events-history.test.mjs tests/bridge-wallet-read-identity-history.test.mjs tests/realtime-export-history.test.mjs tests/realtime-snapshot-receipt-history.test.mjs
node --check static/portal/live-translate-studio.js
git diff --check
```

Expected71 and30pass,0fail/skip; syntax/diff exit0.
Coordinator browser evidence outside repo:
`outputs/subdub-live-20261201/capture-cancel-browser/evidence.json` and10PNG.
Harness runs complete production IIFE, actual portal.css/Studio.css and real
WebAudio; native/API boundary fake. Initial harness omitted portal.css causing
false hidden-control assertion; adding real stylesheet fixed harness only.
No native/security-dialog automation, capture permission or provider call.

## Fail-closed boundaries

One canceled admission slot blocks Start until ended confirmed; only known
pre-creation401/402/403/422 refusal releases without a session. 5xx can follow
persistence. Unknown/noID has no invented Stop retry target; exact known-ID
Stop retries share one promise. CSRF snapshot stays in memory, never logged.
Noncanceled transport retry behavior is pre-existing/outside this correction.
