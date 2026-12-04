# Voice history verification — bounded performance correction

Đang đọc và áp dụng skill owner-governed-codex cho task này.

BASE_SHA=d136e7f1b900167ae0f482cfc6e1a64a05c85af1
SPEC_ID=VOICE-HISTORY-PERFORMANCE-06D2A
DEPLOY=NO
LIVE_PASS=NOT_TESTED

## Why this correction exists

CI47196166189 hit the45-minute job limit after45minutes16seconds.
The81completedNodeTAPgroups all reported0failures; browser and
authenticated evidence gates did not run. The matching81groups took
1116.091s in successfulrun47136753441 and1939.593s in the timed-out run.
This is timing evidence, not proof that one helper explains all variation.

Direct measurements found repeated full-dictionary parsing in the new
Voice detail history helper, including already-historical inputs.
Only the candidate filter before parsing was changed in the JS and
Python helpers. Existing tuple, ownership, ordering, byte, type and
failure checks remain; escaped array candidates still undergo parsing.
No cache, memo, application code, workflow, timeout or fixture changed.

## Same-host measurements

Nodev24.14.0, three calls per helper/input, median milliseconds.
The current and historical input hashes are identical across measurements.

| Call | Before | After | Output evidence |
|---|---:|---:|---|
| Detail clarity, current dictionary |454.4965|115.4809|Exact historical output hash, not identity |
| Detail clarity, old dictionary |406.4287|95.3854|Exact old input identity |
| Full selection history chain, current |464.7964|157.9302|Exact same chain output hash |
| Full selection history chain, old |455.0589|148.0778|Exact same chain output hash |

The two clarity measurements meet the declared target of at most50%
of their prior medians. Python3.14.5 on the same standard-input text
measured767.0651→647.1399ms, with matching before/after output hashes.
That text includes the shell pipeline's final newline; it is not used
as the independent Git byte-equality proof. Local absolute timings do
not prove the runtime or speed of a Linux CI runner.

## Semantic evidence and limits

- Existing and new JS history group:33passed; one fixture-directory
  case encountered the known sandbox temporary-path failure. The exact
  unmodified fixture case passed separately on the host,1/1.
- Python history group:33passed in185.71s.
- Expanded four-record escape/owner/noise witnesses:1JS and1Python
  test passed after the test-only expansion.
- Representative Image Edit consumer group:28passed in168.2496s.
- Four files match the worker proposal chain exactly. Nonblank line
  counts are150/154forhelpers and155/158fortests, all within160.
- App, workflow, fixtures, old assertions, hash and BASE identities
  remain unchanged. All prior user-facing evidence is for unchanged app code.

No suite overlap is added into a misleading grand total. A complete
new CI run, its artifacts, merge, Web-only deploy and live verification
are still required; this report does not close those gates.

## Completed corrective CI and next bounded scheduling contract

CI47211501090 on eebc8bbe3f39c90604b7b8496d7d0e4c44d4057f completed
all172presentationcommands successfully:128NodeTAPgroups/9512tests and
44pytestgroups/1853tests, with no observed assertion-failure lines.
The exact command inventory matches the committed workflow.
Presentation took42m21s; the whole45-minute job then cancelled critical
contracts after56seconds, before their own12-minute process timeout.
Browser and authenticated evidence did not run. Optimization therefore
does not establish a successful release, regardless of local speed gains.

The next contract splits the unchanged commands after command90:
90commands64Node/26Python and82commands64Node/18Python. Timestamped
halves measured21m15.186s/21m06.051s excluding new-runner setup.
They share no observed generated-fixture dependency. Two isolated
presentation runners will gate Verify; authenticatedQA still needs Verify.
No command, timeout, assertion, fixture, app source or final gate is removed.
Spec: `docs/superpowers/specs/2026-12-04-webapp-presentation-partition.md`;
Issue689/comment7394730325 readback matches the4574-character contract.
Implementation and new CI remain open at this point.

PROVIDER_CALLS=0
WALLET_MUTATIONS=0
PRODUCTION_DATA_MUTATIONS=0
WHOLE_GOAL_COMPLETE=false
