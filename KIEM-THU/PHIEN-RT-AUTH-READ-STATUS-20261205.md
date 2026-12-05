# Tester RT-AUTH-READ-STATUS-20261205

Product=TOAN AAS Web/Studio;repo=manhtoangreensky-wq/toan-aas-standalone.
ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS;SPEC_ID=RT-AUDIO-CLARITY unchanged.
Tracker=Issue675;source cases=DANH-SACH-CASE.md/RTAR rows.
BASE_SHA=e5d29572d47f328ac820634005bc07910cff8266.
Branch=codex/subdub-auth-read-status-20261205.
Exact source/head is recorded by committed migration provenance and PR.
TESTER_STATUS=OFFLINE_VERIFIED_CI_PENDING;not LIVE acceptance.

## Contract

- [x] Actual client RED on branch: existing CI entry26tests,15PASS11FAIL;
  all failures are assertions about transient/auth UI, not setup errors.
- [x] Same14new assertions passed in reviewed isolated candidate.
- [x] Integrated Studio bytes equal reviewed candidate5c632bee…998c07.
- [x] Integrated fourclient69PASS0FAIL375.1021ms;newmodule alone14PASS
  256.9506ms without root argument. Old CI entry really registers14newtests.
- [x] Syntax/diffcheck0;existingworkflows/backend/engine/provider/route/
  auth-server/CSRF/expiry/financial/requirements/extension unchanged.
- [x] Independent integrated-source/test/docs review:69PASS448.0428ms,
  standalone14PASS314.8107ms;zero mustfix,DRAFTPR/CI only.
- [ ] Exact-head CI and provenance/portable metadata verification.
- [ ] Merge/deploy/native capture gate and original full-goal live criteria.

## Provider-free commands

```powershell
node --test tests/live-translate-auth-read-status.test.mjs
node --test tests/live-translate-wallet-readiness.test.mjs
node --test tests/live-translate-wallet-readiness.test.mjs tests/live-translate-capture-admission.test.mjs tests/live-translate-capture-cancel.test.mjs tests/live-translate-capture-signal.test.mjs
node --check static/portal/live-translate-studio.js
git diff --check
```

Expected14/26/69tests respectively,allpass;last2commands exit0.
Only VM/HTTP/capture fakes: recovery reaches a fake cancellation boundary,
not actual capture/admission. No network/provider/DB/financial operation.
Never manufacture production503/401,clear cookies or alter roles to test.
Portable metadata checked separately:2PASS1.50s,exit0;only9measured
values in3existingrows changed,no remoteverification/identity/status edits.

## Cases and limits

Six transient checks:503cold/warm,networkcold/warm,429,JSONparsefailure.
Preserved controls:401,403,signedoutbootstrap;wallet-only failure separated.
Retry503/network uses sameVM,normal successfulauth and one fakepicker.
JSONnull/missingaccount keep unknown and blockadmission.
Do not claim original production redirect was503;cause remains unproven.

Before browser/live: explicit native handoff return, inspect existing state,
no secondStart/logout/reload/close while pending. Do not restart/deploy to
make CI green. Quality/latency/controls/hotvoice/holdout/stability/extension/
R6/export/real receipts remain on original Issue675 acceptance ledger.
