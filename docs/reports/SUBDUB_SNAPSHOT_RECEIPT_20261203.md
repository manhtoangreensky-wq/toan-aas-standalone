# SubDub snapshot/receipt — pre-push review

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY unchanged.
BASE_SHA=baed92da19ddf663e7f0fb226e0c25cd17265864.
SOURCE_HEAD_SHA=5e960baf7f598785f9fabce26fb7133d9acd2343.
One batch/PR. This report does not claim deployment or full LIVE acceptance.

## Defect and correction

Actual stale Stop could overwrite seq4/audio4000 with seq0/audio0. A proposed
blanket stale-ignore guard was rejected before shipping because it lost a
successful fake canonical receipt7. Explicit covered usage/receipt intent is
required, not scalar subtraction or financial maxima.

One additive Web coordination table holds baseline/usage/frozen receipt intent.
Detached successful snapshot and usage commit atomically before live RAM ACK.
Requests persist before network; receipt ACK applies once and preserves newer
usage. Stale/late snapshots cannot erase progress or resurrect terminal state.
Finalization handles one prior intent plus one distinct tail, preserves block
debt, and prevents outer-finalizer automatic retry; pending remains explicit.

Antigravity rounds15/16 used synthetic source only, terminalEXIT0; coordinator
found incomplete spec, corrected JSON type conflict after RED, and ported the
verified helper. No private app/audio/credential egress was used for these
rounds. Canonical Bot charging/pricing/engine/provider/wallet remain protected.

## Verification and review

- Immutable actual BASE virtual modules: 19failed/109passed/0setup, 10.03s
  before adding two finalizer cases. Nine original stale-snapshot failures;
  ten missing-coordination/failure-path cases. Later outer-finalizer RED2fail.
- Current behavioral regression at that stage: 133passed/3existingwarnings.
- Current storage/history group: 70passed/4subtests/1existingwarning, 5.77s.
- Node source-history group: 26passed/0failed, 676.674ms.
- Final combined Python regression: 176passed/13subtests/3existingwarnings,
  exit0,13.09s. Final Node historical/protected group46passed,0failed,8.174s.
- P0 acceptance matrix in a separate process21passed; portable metadata
  assertions2passed. Full tester-workspace suite has one unchanged Windows
  POSIX-mode assumption failure; no product/config/test-policy change made.
- Python compile and git diff-check exit0.
- Static comparators: 10 protected definitions unchanged; auth/bridge/DB/billing
  exact; 7 route registrations unchanged; gateway outside complete unchanged.
- New exact-hash inverse restores full immutable BASE bytes and rejects
  deleted/duplicated/mutated seams. Old fixtures/pins/assertions retained.
- Independent review reproduced two receipt/commit hazards, then outer-finalizer
  third-call hazard. All were corrected and targeted rechecked; final
  outer-finalizer independent run2passed/1existingwarning1.94s.

Mixed collection with the P0 Bot-source matrix produced two config-import
errors from that suite's sys.path mutation; Web e2e passes in its own process.
This is not silently counted as product PASS or repaired by changing config.

## Pre-push checklist

Operations and original/current comparison updated in `TAI-LIEU/`.
Initial document found: `docs/reports/SUBDUB-LIVE-20261130.md`.
Tester workspace `RTRECEIPT-20261203` is source-controlled and linked from case
source. Existing Issue675 is the only GitHub tracker. Migration/runbook in
`docs/migration/REALTIME_SNAPSHOT_RECEIPT_CONTRACT.md`.

PUSH_GATE remains held until final source SHA/secret/provenance checks are
resolved. CI adds only two regression commands; no old gate is removed, no
timeout/deploy behavior changed.
SOURCE_GATE=READY: reviewed runtime/test source committed at the exact SHA
above. TESTER_PROJECT=RTRECEIPT-20261203, ready for CI. Final clean-worktree
provenance generation/readback is the remaining pre-push evidence operation;
it may not modify runtime source.

Whole-file secret scanner found three unchanged baseline literals: one runtime
variable expression and two existing documentation Bearer-shaped phrases.
All three exact lines are present on BASE. New files scanner11filesPASS;
no introduced secret finding. These baseline false positives were not removed
by weakening the scanner or editing unrelated records.

Fresh preflight: GitHub main and VPS Web both exact BASE baed92da; latest
Web deployment47146914436 success; Web/Bot/nginx active/running, NRestarts0.
No need to include another chat's undeployed delta for this candidate.

PROVIDER_CALLS=0; WALLET_MUTATIONS=0; ENV_CHANGES=0.
DEPLOY=NO_THIS_PATCH; LIVE_PASS=NOT_TESTED_THIS_PATCH.
Full original quality/latency/voice/controls/export/stability goal remains open.
