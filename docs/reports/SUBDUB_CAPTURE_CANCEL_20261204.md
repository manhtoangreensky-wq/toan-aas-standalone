# SubDub pending-Start cancellation — pre-push review

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY retained.
Original BASE895d0489478967fd27962a6e956a658f7538b27c.
Synced BASE7307323b5e92f6457ebed209b96af6b6ecd23989. PR859 had no Studio
delta; fast-forward preserved both task-owned dirty files and Music stash.
Branch=codex/subdub-pending-capture-cancel-20261204.

## Reproduced defect and narrow correction

Owner reports no visible chooser; this is not proof of server/engine failure.
Actual current IIFE allowed Start→pending picker→Stop→late grant to admit.
Cancel now retires one attempt/releases caller; stale readiness/native/error/
finalizer cannot mutate successor. Late grant closes own tracks once, no
session/socket. Normal capture stays unchanged.

Dispatched POST holds one pending-admission slot. Returned local session ID
and snapshot CSRF are used for cleanup, not globals. Require JSON
`ok=true/state=ended`, not HTTP200 alone. Failed known-ID cleanup stays visible
for explicit singleflight Stop retry. Unknown transport/JSON/missingID/5xx
stays fail-closed without fake target. Only401/402/403/422 known refusal
releases without ID. Noncanceled network retry is pre-existing/outside scope.
No backend/engine/provider/model/voice/VAD/route/wallet/ENV/extension changes.

## Empirical evidence

- Original10-case RED9assertionfail/1preservationpass,0setup errors.
- Final17 on immutable main14assertionfail/3preservationpass,0setup errors,
  exit1,215.1397ms; intermediate edgeRED13pass/4fail185.5005ms.
- Branch client71pass0fail0skip325.1344ms; source-history30pass814.1298ms;
  Node syntax/diff-check exit0. Fresh post-sync run required before commit.
- Independent reviewer54pass0fail0skip,exit0,0must-fix; read-only.
- Antigravity18 terminal0/helper8pass208.7116ms; no duplicate worker/private
  code/audio/credential egress. Inline equivalent identity, no new framework.
- Local browser10cases/390+1280px: late grant/explicit successor/cleanup503
  retry/known refusal/unknownID/200-nonended. All synthetic tracks ended;
  pageerrors0/externalrequests0/overflow0. Screenshots inspected.
- Harness first lacked portal.css hidden rule: harness-only correction.
  Sandbox launch initially failed on missing TEMP before any test; authorized
  isolated run succeeded. Neither failure was misreported as product bug.

## Pre-push and release

Current operations/initial-current comparison updated in TAI-LIEU; Tester
session RT-CAPTURE-CANCEL-20261204 and case source/guide updated. Reuse
Issue675/templates/labels/Project; no duplicate tracker. One added focused
CI command; existing gates/timeouts/deploy untouched.
Protected comparators/portable metadata/provenance and fresh post-sync
verification recorded before push. CI/runtime/LIVE remain separate gates.

Fresh post-sync combined run:101pass0fail0skip1.1443706s,exit0.
Protected11definitions/3fragments/12paths exact. Portable five existing
measured rows refreshed mechanically;2tests pass1.21s. Deploy-governance
19tests pass1.00s. Provenance is generated after clean source commit; do not
infer a completed provenance/CI/release from this pre-commit report.

Secret scanner emitted3 COOKIE_OR_SESSION findings, all independently
inspected: unchanged `STATE.sessionId = sess.session_id` present on BASE,
synthetic fixture parameter and dynamic response mapping. No credential
literal/customer data. Do not weaken scanner or rewrite source to evade it.
Contract/checkpoint/worker evaluation scan3files PASS. Pre-push docs, source/
test review and Tester READY gates satisfied; exact CI/release still pending.

## Exact-head CI correction, same PR861

Head5d754dcc CI47234705351 failed both presentation jobs at partition
contract4: our added Verify command violated immutable workflow byte equality.
Both source-provenance checks passed; Verify/auth skipped, not passed.
Restore original webapp-quality.yml exactly vs synced7307323b and use
separate `subdub-capture-cancel.yml` to run17focused cases. Existing tests,
172presentation commands, timeouts/deploy/release chain stay unchanged.
After fetching the exact baseline object required by test6, unchanged
partition6pass724.516ms and focused17pass163.8104ms; new workflow parsed
with one fail-closed job/no continue-on-error. No product source changed.
Require all four original jobs plus new focused gate on corrected exacthead.

## Final pending-control ownership edge

ActualIIFE exposed background account refresh after Cancel with auth401
re-enabling Start while canceled POST unresolved:18cases17pass1assertionfail,
0setup errors,exit1,211.2492ms. Two UI-application fences now skip unowned
background refresh while startAttempt/pendingAdmission owns controls.
Auth loader/account notice/balance computation byte-exact; no auth policy edit.
Fresh combined108pass0fail0skip1183.5091ms,exit0 (18focused+54client+
30history+6partition). Earlier sandbox107pass1fail was GitBash launch failure
3221225794; no test change, identical suite outside sandbox passed.
Browser10cases rerun0errors/outbound/overflow;11definitions/3fragments/
12protected paths exact. No production Start/provider calls.
Independent follow-up reviewed the two guards, explicitly checked current
Start and initial mount preservation, ran18focused/18pass/0skip/exit0;
0must-fix. First focused CI47235687721 at predecessor195057cd SUCCESS,
but final corrected head must rerun all gates; no premature release claim.

Full goal remains open: native source/actualVI, meaning/common-clock latency,
independent volumes/CC/hot-voice/stability/export/demo. Cancel proof is not
native capture or live translation. No rollback/unapproved protected delta.

PROVIDER_CALLS=0; WALLET_MUTATIONS=0; ENV_CHANGES=0;
DEPLOY=NO_THIS_PATCH; LIVE_PASS=NOT_TESTED_THIS_PATCH;
NATIVE_CHOOSER=OWNER_REPORT_ABSENT; NATIVE_CAUSE=UNKNOWN.
