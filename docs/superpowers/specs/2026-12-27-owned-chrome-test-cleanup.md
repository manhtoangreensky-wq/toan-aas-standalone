# Owned Chrome test cleanup — scoped verification PR

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=CI-PUBLIC-AUTH-PLACEHOLDER-CHROME-CLEANUP.
COLLECTION_SPEC=CI-CLEANUP-COLLECTION-BINDING.
BASE_SHA=286af6b21320bb486cc6b0f1e9612a6892b7188c.
STATUS=LOCAL_UNIT_COLLECTION_PASS_REAL_LINUX_OPEN.
Issue689 evidence comment8120018628; canonical tracker7996886144 unchanged.

## Problem and unchanged scope

PR907 docs/metadata-only passed6PR jobs, then mainCI52104357143 failed:
b1Step6 pytest1failed35passed, TemporaryDirectory cleanup OSError39 Default
in test_public_auth_placeholder_contrast_matrix;3otherpresentationSUCCESS,
Verify/AuthSKIP. Final contrast assertions after cleanup did not complete.
Keep original failure; no retry or production deployment.

Only3test files change: placeholder contrast test, new fake cleanup units,
and existing Step6 aggregator importing ten names. Application, workflow/
command/shard/budget, source pins, matrices, CSS/JS/ROUTES/_probe, Popen
flags/profile isolation, external-request checks and assertions stay fixed.
No ignore_errors/ignore_cleanup_errors/rmtree retry/sleep/broad process kill.
No auth/ENV/Bot/route-engine/provider/wallet/payment/data/profile changes.

## Behavior and AC

1. Owned live loopback DevTools URL only; exited process never connects or
   receives a signal. Reject wrong scheme/host/port/path before transport.
2. Send Browser.close; bounded open/send/receive/close, finite message count.
   If sent but ACK lost, wait8before terminate. Exit means no signal; timeout
   uses bounded terminate/wait8/kill/wait5; final nonexit remains failure.
3. Caller initializes ws_url before try and always invokes cleanup.
4. 49fake cases cover success, failures/timeouts, URL guards, ACK loss and
   caller errors. Existing CI entry exposes all49without workflow changes.
5. Whole-source inverse/worker postimages/AST/protected diff pass; portable
   metadata and Web provenance match actual final source/HEAD.
6. Real Linux exact failed test/group must finish final contrast assertions
   and clean owned profile. Six existing CI gates/archives remain required.

## Retained handoff history

HeliumExtra/xhigh R1: helper/unit inverse/AST pass,36fakePASS;3initial Root
extraction BASE_SHA errors were not worker failures. Failed-only3 then
showed worker fake namespace missing DEVNULL: one genuine AC05failure.
New sent-close/lost-ACK wait criterion was a Root spec omission, not a
second worker failure. R2 fixed both;49fakePASS/0FAIL and counterexample
green. No Root source repair; only verbatim worker code applied.

Separate fresh Helium turn proposed one collection import and reviewed R2
read-only, not cleanup repair round3. It returned READY_FOR_LINUX_CI with
1important residual process-tree risk,4minor notes and1evidence gap.
Codex separately checked collection AST/inverse/ten names.

## Gate boundary

Local actual-module49PASS/1.26s and entry collect-only52=3old+49new do not
prove Linux cleanup, contrast, descendant exit or customer UI. No actual
local Chrome/server/provider launched by this repair validation.

One DRAFT verification PR is allowed after pre-push docs/Tester/provenance
gates, to obtain real Linux evidence. Important residual risk stays
OPEN_VERIFY_LINUX; merge needs real failed-test/group outcome and recorded
disposition, not just green fakes or static verdict. No guaranteed OS
process-tree claim; no workflow retry, guard relaxation or production deploy.
Full WebApp goal/L23/C/locale/motion-last and held app proposals stay OPEN.
