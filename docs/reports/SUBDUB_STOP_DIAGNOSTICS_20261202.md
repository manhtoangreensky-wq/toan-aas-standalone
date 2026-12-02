# SubDub finite stop diagnostics — source checkpoint, 02/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

## Contract

- BASE_SHA `fe0ec622acbfb02f67fea0ab04378de8ead46402`.
- Branch `codex/subdub-stop-diagnostics-20261202`.
- Only product files: `copyfast_realtime_pipeline.py` and
  `copyfast_realtime_stream_gateway.py`.
- No behavioral fix before the actual stopping cause is established.
- Support files: one focused test, existing CI test registration, current
  operational/original-comparison/tester docs and measured provenance.
- Protected: outputs/events, failure/close/persist, cancellation, order and
  concurrency limits, providers/engines, account/auth, wallet/settlement, Bot,
  worker, extension and other chat changes.

## Actual failure prompting diagnostics

On deployed Webfe0ec622/Bot6ee5eda3, Owner returned capture control.
Create20020:32:48.960625Z; acceptedWSS20:32:49.002748Z, December1 UTC
(December2 +07). One real NASA Play20:34:33.511Z, unmuted.
At source14.540969s the UI showed the English black-hole question and its
Vietnamese translation. Disconnect20:35:02.840842Z; StopREST20020:35:02.906031Z.
Source was still playing when Studio had stopped, then paused at54.775536s.

Exact unique timestamp, SQLiteRO/query_only: ended,input133400ms including
preroll,lastseq640,bridge_ok32,segments6,settledblocks2/Xu0.
Owned ordinary signed-in export API showed SRT6cues/538characters matching
the saved segments. UI download observer timed out; not a verified UI download.
SegmentsSHA256:
`a710d4ee9c99f7488bd73766b277ba8ad25559db2f9fceb8de3f807b1176ca73`.
No session/actor/user locator or audio is published.

Two fragments split official “black holes” as “black.”/“Goals” and translate
the wrong meaning. Audibility remains unconfirmed, asked once.
Owned statusAPI zeros contradict DB/export; separate finding, not stop proof.
Earlier500/502/504 markers precede session creation and are not attributed.

## Minimal logging contract

1. Processing exception logs `realtime_pipeline_failure`: allowlisted cause
   or UNCLASSIFIED, last media-event enum, complete0/1, pending bounded to4.
2. Terminal gateway logs `realtime_session_failure`: finite public code or
   UNCLASSIFIED and bounded pending count before unchanged cleanup.
3. Unknown exception text/code, IDs, payload/text/audio, URLs/tokens/balances
   and traceback never enter these logs.
4. Successful output and explicit cancellation do not log processing failure.
5. Do not retry/recover, change provider/voice policy, or alter existing events,
   failure handling, claims, accounting, concurrency or admission.

## Empirical source verification

Fresh exact-baseline focused run:
`python -m pytest -q -p no:cacheprovider tests/test_realtime_stop_diagnostics.py`
→ exit1,8 expected missing-diagnostic failures,2 success/cancel passes.

After minimal implementation, the same10 cases plus the existing64 realtime
cases → exit0,74passed,4subtestspassed,3 dependency deprecation warnings,
4.74seconds. Tests execute actual pipeline/gateway with in-memory external
doubles; no provider request or database mutation.

Full command:

```text
python -m pytest -q -p no:cacheprovider tests/test_realtime_stop_diagnostics.py tests/test_realtime_stream_transport.py tests/test_realtime_ordered_pipeline.py tests/test_realtime_stream_socket.py tests/test_realtime_early_events_history.py tests/test_realtime_wallet_readiness.py tests/test_realtime_e2e_fixes_and_chrome_direct.py tests/test_realtime_wallet_readiness_history.py
```

`python -m py_compile copyfast_realtime_pipeline.py
copyfast_realtime_stream_gateway.py` and `git diff --check` exit0.
Independent exact-addition removal restores the baseline AST of both product
files; all other product source is unchanged. This checks behavior-bearing
statements, method signatures and control flow beyond the passing tests.
Baseline modules loaded from immutable Git into memory pass the existing64
cases/4subtests, exit0,4.07s. The first comparison harness lacked ModuleSpec
and produced6harness failures; corrected before accepting baseline, with no
product/test change. Branch has0new regression failures.

Current tester labels were checked on GitHub: all12 required labels present,
both issue templates present, existing Issue675 remainsOPEN. No duplicate
issue/Project created or authorization expanded.
The first two exact-head CI attempts were cancelled by the workflow's
35-minute whole-job budget while the presentation matrix was still running;
the completed output had no assertion failure. The focused PR now adds one
measured CI-only correction from 35 to 45 minutes, retaining every test and
gate; no per-test timeout or selection changes. Exact-head merge/Web-only
deploy remain unclaimed until the full run completes.

## Ordered completion ledger

- [x] Actual source Play, output/export and ended record inspected.
- [x] First stop cause classified UNKNOWN, not guessed as provider/TTS fault.
- [x] Focused RED and minimal finite privacy-safe warnings.
- [x] GREEN10 and existing64 realtime cases;4subtests preserved.
- [x] Complete diff/privacy/semantic protected comparators and current metadata.
- [ ] Exacthead CI, normal merge/tree match and scoped Web-only deploy.
- [ ] Runtime/source/services/health independently verified.
- [ ] One bounded authorized live test identifies actual stop classification.
- [ ] Fix proven cause first; quality/status and full acceptance stay separate.

`PROVIDER_CALLS=0; WALLET_MUTATIONS=0` for this diagnostic source work.
Historical live-test provider call count is positive UNKNOWN.
`DEPLOY=NOT_YET; LIVE_PASS=FAIL/INCOMPLETE; GOAL=ACTIVE`.
