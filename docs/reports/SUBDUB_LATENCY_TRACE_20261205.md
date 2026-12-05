# SubDub — bounded opt-in timing, prepush05/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=RT-AUDIO-CLARITY; ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS.
BASE_SHA=8a4fb3ee9850638b80521aca44a43ea1f9e54fa5.
Branch=codex/subdub-latency-optin-trace-20261205; tracker=Issue675.
SOURCE_HEAD_SHA=961a085534fb834c41b9be72b990dd3178e3cc07.

## Measured evidence and review

Owner confirmed audible Vietnamese but excessive delay. Latest actual
NASA source111.319s/17exported cues; capture186.148508s exceeds180s test cap.
Speech server17rows: ASR median1495.8ms, processing median3041.1ms;
first TTS6111.3ms, following16warmTTS mean425.5ms. These are server stages,
not synchronized original-speech-to-playback latency.

Synthetic1600ms main-thread block produced1560.467ms extra legacy callback
lag but near-full sample drain; live input/wall0.737 deficit not reproduced.
Neither worklet migration nor provider-chain rewrite has a proven cause.

Candidate adds only opt-in `lt_timing=1`, bounded512frame stamps/128rows/
180000ms, one console JSON, no extra network/storage or sensitive payload.
It observes capture/send/receipt/decode/scheduled queuewait without changing
packet/order/playback/Stop/mute/auth/engine/provider/wallet behavior.
Reviewer found0must-fix in this observation scope. Source SHA256:
`a379a90aa56d2adc4dfa1613b5faf660795c0a1eded26bb9a594ad654f0d6313`.

TESTS=baseline86pass; new actual-IIFE RED2pass/3assertionfail;
candidate99pass/0fail exit0; independent13pass/0fail exit0.
PROTECTED_COMPARATORS=strip exact telemetry restores BASE byte-for-byte;
all other product source unchanged; no workflow mutation.
PROVIDER_CALLS=0 for candidate/tests; historical live count UNKNOWN.
WALLET_MUTATIONS=0 for candidate/tests; DEPLOY=NO; LIVE_PASS=NO.
BLOCKERS=delivery gates then one bounded live trace; actual bottleneck fix
and original quality/latency/control/holdout/stability/R6 acceptance open.

## Prepush gates

Operations and initial-feature crosswalk updated in TAI-LIEU/01 and02.
Existing Issue675/tester infrastructure reused; source cases in
KIEM-THU/DANH-SACH-CASE.md and dedicated
KIEM-THU/PHIEN-RT-LATENCY-TRACE-20261205.md. No competing tracker created.
Provenance/registry must use existing measured refresh tools; do not weaken
test assertions, security, original95%meaning or median/p95 acceptance.
Scheduled start is not audible onset; a capped missing row is not evidence
that playback was absent. Instrumentation is not a latency fix.

