# SubDub capture signal — pre-push review

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY retained.
BASE=e97cf6aebb06893d661ddbbeb2d60bc884670c02.
Branch=codex/subdub-capture-signal-20261204.
One diagnostic batch; not a no-output/engine fix or full goal completion.

## Proven boundary

After PR858 delivery, NASA15065 played24.362667s. The stopped record retained
138200ms capture (includes preroll),seq680,bridge34,cues0,two receipt ACKs.
Finite Bot window34stages/ASR0/total0.1–0.3ms is consistent with silence noop,
not per-session proof of raw zero input or provider failure. Actual181.094225s
exceeded the180s QA cap1.094225s; that run is not a bounded/full LIVE pass.

Client previously showed no PCM/context/track signal and called every ACK
“processed”. Candidate measures the existing3200sample Int16 slice locally,
shows aggregate RMS/peak/nonzero and finite state every500ms, freshness1500ms,
and says received. No audio/ID/content telemetry. Stop detaches the meter.
Review found late socket-open allocates graph/timer after Stop or successor;
two actual-client RED cases justify one active/current-socket guard.

## Fresh evidence

- Complete-IIFE immutable BASE:13 expected assertion failures/1 preservation
  pass,exit1,264.8967ms; no setup errors.
- New race RED before guard:2fail/12pass,exit1,207.9548ms.
- Focused candidate14pass/0fail,exit0,188.4673ms; independent14pass/exit0.
- Client/readiness/lifecycle/history group57pass/0fail/0skip,exit0,750.1604ms.
- Separate protected source-history27pass/0fail/0skip,exit0,654.7044ms.
- Node syntax and git diff-check exit0.
- Isolated Chrome localhost/real oscillator:390/1280px, each RMS0→2316.7,
  peak3276,nonzero3135/3200,seven packets/one session,Stop succeeds;
  zero page errors/external requests/overflow. Images inspected.
- Antigravity synthetic lane17 terminalexit0; coordinator8helper tests pass.
  No duplicate worker and no private app/audio/credential egress.

Fixture correction retained honestly: start primes a separate playback context;
race tests compare context count immediately before/after late onopen, rather
than asserting absolute0/1. The real late allocation still fails on BASE.
No production resampler changed for Float32→Int16 rounding.

## Pre-push gates

Current operations and initial/current comparison updated in `TAI-LIEU/`.
Initial docs found:30/11 realtime handoff/recovery report. Original quality,
latency/control/export/stability gates retained, not replaced by diagnostics.
Tester session `RT-CAPTURE-SIGNAL-20261204` and case source/guide updated.
Reuse existing Issue675/templates/labels; no bulk duplicate issues/projects.
CI appends one focused Node command; all old gates/timeouts/deploy unchanged.

Protected comparator removed only eight approved client seams and restored the
entire immutable BASE byte-for-byte. Client SHA256=d953178a4704f4e10d5f2e77270ffb24d7f89996501ebd5816e44254909fc2d2.
Backend/extensions/deploy/requirements delta0; packet/admission/capture/
resample unchanged. Portable metadata: five existing measured rows refreshed,
two assertions pass1.28s. Deploy-governance19pass1.25s; no policy changed.

A broader mixed Python invocation completed19dots then stalled for over
five minutes in unchanged HTTP/readiness tests. It was stopped by validating
and terminating only its owned PID; no complete result and no PASS claimed
for that mixed run. Exact-head CI keeps the unchanged full Python gates.
The separate source-only governance19 and metadata2 completed normally.

Whole-file secret scan reported two non-secret expressions: the client
assignment from response ID is exact on BASE; the new test uses a synthetic
generated fixture session identifier. Both inspected; no real
credential. New docs/checkpoint scan passes; scanner was not weakened and
source was not rewritten to evade it.

PUSH_GATE=READY_AFTER_CLEAN_SOURCE_COMMIT_AND_PROVENANCE.
Final combined Node run:84pass/0fail/0skip,exit0,1008.2094ms.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; ENV_CHANGES=0; DEPLOY=NO_THIS_PATCH;
LIVE_PASS=NOT_TESTED_THIS_PATCH; LIVE_CAUSE=UNKNOWN.
