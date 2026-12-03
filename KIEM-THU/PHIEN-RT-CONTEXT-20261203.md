# Tester session RT-CONTEXT-WEB-20261203

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY.
STATUS=READY_FOR_PR_CI; FULL_GOAL=INCOMPLETE.
Tracker: manhtoangreensky-wq/toan-aas-standalone#675.
Consumer tracker: manhtoangreensky-wq/bot#1479.
BASE_SHA=37dddba773efeee8ca9d68e121851630dac05415.
Branch=codex/rt-audio-mix-controls-20261203.
Candidate identity: exact PR head returned by GitHub; before commit use the
six file SHA256 values in checkpoint7363319643. Do not use BASE as changed HEAD.

## Scope, cases and repeatable commands

Case source: `DANH-SACH-CASE.md`, CTX-W1..W4. Expected source:
three existing realtime files +35/-2; three new test files, no client changes.
Reuse existing session, predecessor future, partial_text and canonical claims.

```powershell
python -m pytest -q tests/test_realtime_context_admission.py tests/test_realtime_context_snapshot.py tests/test_realtime_context_transport.py tests/test_realtime_ordered_pipeline.py tests/test_realtime_stream_transport.py tests/test_realtime_stream_socket.py tests/test_realtime_stop_diagnostics.py
python -m py_compile copyfast_realtime_pipeline.py copyfast_realtime_stream.py copyfast_realtime_stream_gateway.py tests/test_realtime_context_admission.py tests/test_realtime_context_snapshot.py tests/test_realtime_context_transport.py
git diff --check
```

Expected focused result:80passed,0failed,2existing dependency warnings.
Recorded RED16failed; follow-up bad variants10failed/4passed, then restored.
Independent review ran28new tests,0must-fix. Full repository tests NOT_RUN.
No real provider, production DB, wallet or ENV changes.

- [x] Request2 waits only for translation1; blocked TTS1 still overlaps.
- [x] Latest3 bounded ordered completed/pending turns, isolation/dedup.
- [x] Cancellation shield, unchanged Caption-only/legacy, exact int1 marker.
- [x] Protected bridge/auth/billing/translation router/frontend/extension unchanged.
- [x] Actual HMAC TCP5segments, five commits/ACKs and resource cleanup.
- [ ] Exact PR-head CI.
- [ ] Separate authorized sequential release: Bot capability before Web.
- [ ] Original LIVE-A/B/C/D, real meaning/audio/client latency/controls.

## Evidence and failure reporting

GitHub Issue675 checkpoint7363319643 contains the report and evidence JSON;
cross-repo artifact SHA256
`5657e2dcc4dd771a4f9f77c87da730313ac8ddd004e8d48a04e1bc07feb3f608`.
Its42server timestamps and synthetic TTS bytes are NOT browser or audible proof.
Keep original ≥95% meaning,20scored sentences, caption median≤2s/p95≤4s,
dub median≤4s/p95≤7s and10min stability requirements.

Use existing bug template. Report exact HEAD, command/exit, failed case,
sanitized expected/actual and evidence link. Do not include cookies/keys/audio
or raw account data. Do not create bulk issues/Projects or reauthenticate
GitHub for optional Project scope. Missing live evidence stays incomplete.
