# SubDub capture/admission — source verification checkpoint, 02/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

This is the pre-push source checkpoint. Subsequent exact-head CI, rollout and
live evidence belong to the linked PR and existing Issue675, not an inferred
PASS from this document.

## Contract and demonstrated cause

- BASE_SHA: `ff511cfe6db40f0e8ba250b958cd21567489f3c6`.
- One product file: `static/portal/live-translate-studio.js`.
- Server token TTL remains 300 seconds. Previously Studio POSTed the session,
  received the token, then awaited native display-capture consent.
- A deterministic test delays consent by 601 seconds: the baseline passes a
  token aged 601000ms into the socket URL; the candidate issues it after consent,
  so its age at socket construction is 0ms.
- This proves a lifecycle defect. It does not prove that the pending production
  test actually sent an expired token: its bounded journal scan recorded one
  create200 and no accepted stream.

## Narrow implementation

1. Preserve account/wallet readiness before proceeding.
2. Check capture support, show the capture instruction and await audio consent.
3. Unsupported, cancelled and audio-less capture return without creating a session.
4. Only after audio is granted, send the unchanged authenticated/CSRF create body.
5. Release granted capture tracks on failed HTTP, transport or JSON admission.
6. If capture ended during admission, stop that new session without opening a
   socket. Otherwise the existing PCM, socket, rendering and TTS paths remain.

Two existing wallet-readiness fixtures now supply valid capture when they
intend to assert successful admission. Unsupported capture has a separate
zero-session regression. No wallet expectation or gate is weakened.

## Empirical verification

| Command / method | Observed result |
|---|---|
| New11 tests with `LIVE_CAPTURE_STUDIO_SOURCE_TEXT` loaded by `git show BASE_SHA:static/portal/live-translate-studio.js` | exit1;10 expected failures,1 canonical-body preservation pass |
| `node --test tests/live-translate-capture-admission.test.mjs tests/live-translate-wallet-readiness.test.mjs` | exit0;23 pass,0 fail,0 skipped |
| `node --test tests/document-convert-customer-copy-source.test.mjs tests/realtime-wallet-readiness-history.test.mjs tests/realtime-early-events-history.test.mjs` | exit0;22 pass,0 fail;151-source authority and immutable fixtures retained |
| `node --check static/portal/live-translate-studio.js` | exit0 |
| `python -m pytest -q tests/test_p0_05d_tester_workspace.py::test_readiness_json_has_explicit_truth_and_file_metadata` | exit0;1 pass; two dependency deprecations and one Windows pytest-cache permission warning |
| `python -m pytest -q -p no:cacheprovider tests/test_realtime_wallet_readiness.py tests/test_realtime_e2e_fixes_and_chrome_direct.py tests/test_realtime_wallet_readiness_history.py tests/test_realtime_stream_transport.py tests/test_realtime_ordered_pipeline.py tests/test_realtime_stream_socket.py tests/test_realtime_early_events_history.py` | exit0;64 pass,4 subtests pass,3 dependency warnings |
| Isolated Chrome headless component over HTTP localhost | Four cases passed: waiting consent, cancellation, admission refusal, no-audio |

The component QA uses the actual client source with simulated consent and
local fixture APIs. Waiting/cancellation/no-audio send zero new session POSTs;
the deliberately denied admission sends one. A real browser MediaStreamTrack
is ended by cleanup. Page errors0, external requests0. One console HTTP403 is
the intentional local admission refusal. Browser and local server shut down.
This does not control the Owner's Chrome profile or pending native picker.

Read-only independent review re-ran the23 client tests with exit0 and found no
new scoped blocker. Review classified parseable-but-invalid session envelopes
as a pre-existing gap, not fixed by this patch; only JSON parse failure cleanup
is covered here. Known pending-picker/CONNECTING Stop races remain separate.

Current client physical SHA256 at the component run:
`239d779c555079831aedac06bc515aac9a51aaad9ebdea8066e313844751f91b`.
Local detailed evidence and four screenshots:
`outputs/subdub-live-20261201/capture-admission-ui-qa/evidence.json`
in the task workspace, not a production artifact.

## Runtime checkpoint, not this candidate's deployment

Read-only SSH at `2026-12-01T18:09:44.220503Z`:

- Web `ff511cfe6db40f0e8ba250b958cd21567489f3c6`.
- Bot `6ee5eda3d786bc7e9ce28f3950d55967921e8b1a`.
- Worker `917155b1a80f6271592c28bc7d2848b7a73f58d3`.
- All tracked diffs empty; Web/Bot/nginx active/running, NRestarts0.
- Both health responses valid. This is deployment/health evidence only.

## Protected scope and remaining acceptance

No server token/auth policy, wallet/PayOS/pricing/settlement, provider/model/voice,
Bot, extension, worker or locked engine source is changed by this patch.
New diagnostic/provider calls0; wallet mutations0. Earlier real sessions used
providers with positive count UNKNOWN; this report does not rewrite that history.

Stop during an unanswered picker and Stop during a CONNECTING socket remain
separate lifecycle specs. They are not silently reported fixed here.
JSON export, audible Vietnamese output, quality, render/playback latency,
LIVE-A/B/C/D and the original completion ledger remain open.

Owner returned browser control during source verification. Fresh observation
of the existing signed-in Studio confirmed the old server-initializing message
and disabled Start. A normal page reload abandoned that stale client attempt;
the page now shows ready status and enabled Start. No additional Start was
clicked, session created or paid processing invoked. The old server record was
not deleted or manually changed. Next: deliver this patch, then run the bounded
visible test with fresh capture and inspect actual audio/artifacts.

`DEPLOY=NOT_YET_FOR_THIS_CANDIDATE; LIVE_PASS=NOT_TESTED; GOAL=ACTIVE_NOT_COMPLETE`.

## Upstream synchronization

PR848 was created at candidate76a173e5. Concurrent main PR847 then advanced to
`ebd5a96712529995b062655d31f922529fc7e8a2` (Voice guidance copy/test/docs).
One rebase preserved both chats' insertions in the three operational/tester
documents. Only the four affected file metadata rows were remeasured.
The old evidence-only commit was discarded as stale and regenerated; it did
not contain source changes. The capture client bytes still match the reviewed
SHA256 above. All Voice dictionary/test/helper additions remain exactly as
upstream; server/engine/extension diff against this new main is empty.

Post-sync rerun: the five Node files listed above together45PASS/0FAIL,
Python realtime+metadata65PASS/4subtestsPASS with3dependencywarnings.
Independent SSH at `2026-12-01T18:28:41.686518Z` confirms PR847 already deployed:
Webebd5a967, clean tree, Web active/running/NRestarts0; Bot/worker and all four
realtime Python blobs unchanged. No competing Web deploy remains in progress.
