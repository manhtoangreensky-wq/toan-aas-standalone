# Tester workspace RTRECEIPT-20261203 — Issue675

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY.
BASE_SHA=baed92da19ddf663e7f0fb226e0c25cd17265864.
BRANCH=codex/subdub-stop-snapshot-guard-20261203.
STATUS=OFFLINE_REVIEW_PASSED_READY_FOR_EXACT_HEAD_CI.
SOURCE_HEAD=5e960baf7f598785f9fabce26fb7133d9acd2343.

Use the existing Issue675 tracker, labels/templates and case source
`KIEM-THU/DANH-SACH-CASE.md`; no parallel tracker or paid job.
Evidence folder local: `outputs/subdub-live-20261201`.

- [x] RS1 stale/terminal snapshot preservation and actual HTTP Stop regression.
- [x] RS2 pre-POST usage/progress durable; separate writer locks during await.
- [x] RS3 failed usage write cannot leak live seq/cue via failure finalizer.
- [x] RS4 ack rollback/restart retains canonical request bytes.
- [x] RS5 two worker duplicate success applies one receipt.
- [x] RS6 legacy coverage and range/body conflicts.
- [x] RS7 pending replay, distinct final tail/debt and incomplete flag.
- [x] RS8 actual legacy and early-events WebSocket outer finalizer no retry.
- [x] RS9 ensure/usage/prepare/ack roll back with caller; second writer locks.
- [x] RS10 exact four-block inverse/old pins and protected comparators.
- [ ] Exact final HEAD CI.
- [ ] Scoped merge/deploy/runtime source/services/health.
- [ ] Original live translation/dubbing acceptance (not covered by SQLite).

Independent reviewer reproduced must-fix branches before corrections; final
targeted outer-finalizer review: 2passed/10deselected/1existingwarning, exit0.
Primary storage/history group: 70passed/4subtests, Node26passed. No real
provider calls, production DB operations, wallet/ENV changes or live capture.
Final combined regression176passed/13subtests13.09s; Node46passed8.174s.
Subsequent commits may update only delivery/provenance evidence; runtime
source must remain byte-identical to this reviewed source commit.

Commands:

```powershell
python -B -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_realtime_receipt_coordination.py tests/test_realtime_projection.py tests/test_realtime_export_multiworker.py tests/test_realtime_snapshot_receipt_history.py tests/test_realtime_export_history.py tests/test_realtime_early_events_history.py tests/test_realtime_wallet_readiness_history.py
node --test tests/realtime-snapshot-receipt-history.test.mjs tests/realtime-export-history.test.mjs tests/realtime-early-events-history.test.mjs tests/realtime-wallet-readiness-history.test.mjs
```

Windows sandbox may block asyncio's internal socketpair before the coroutine
runs. The confirmed remedy is the authorized external test execution context,
not product changes or provider/network retries.
