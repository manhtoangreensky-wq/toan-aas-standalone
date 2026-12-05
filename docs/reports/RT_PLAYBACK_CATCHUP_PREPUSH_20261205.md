# Pre-push report — RT-PLAYBACK-CATCHUP-20261205

PUSH_GATE=READY
ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS
SPEC_ID=RT-PLAYBACK-CATCHUP-20261205
BASE_SHA=3cbbf38cd745e9f203fdf02c52b4f69fec672f11
BRANCH=codex/subdub-playback-catchup-20261205
HEAD_SHA=NOT_COMMITTED_YET
REPAIR_BASE_SHA=3dfa0243f597af12d05a52e9867acca6bfde924c
FINAL_HEAD_LOCATION=PR exact-head checkpoint after source/evidence commits; no self-referential SHA in audited prose

## Code review

Allowed runtime change: `static/portal/live-translate-studio.js` only.
Added test: `tests/live-translate-playback-catchup.test.mjs`.
Fixture extraction: `tests/helpers/live-translate-playback-catchup-fixture.mjs`.
Protected comparators: lifecycle/timing suites, capture/admission/cancel
43-test suite, executable extension offscreen suite. No diff in Bot,
services, routes, provider/model, ENV, wallet, extension or other engines.

Provenance procedure: freeze runtime/tests/eligible docs, refresh measured
Tester metadata, commit that source, run the official Web-only auditor,
then commit only its excluded generated evidence and verify the final head.
Editing this audited Markdown after computing its fingerprint caused the
earlier churn; it was not unexplained branch/merge drift. Never bypass or
change the verifier to make the report pass.

Root behavior: supported native media is serial at rate1 below0.75s and
rate1.5 above; unsupported clients retain the AudioBuffer fallback.
Round1's failed-play test incorrectly accepted a skipped sentence and
native timing misreported decode. Corrected round2 enforces visible
fail-closed errors, truthful playing observations, complete generation/URL
cleanup and a session backend pin preventing mixed-scheduler overlap.
Independent final artifact review found no new must-fix. This is a repair
in the same spec, not a new engine. CI/deploy/live gates remain separate.

## Operations documentation

Updated:

- `TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`
- `TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`
- `KIEM-THU/PHIEN-RT-PLAYBACK-CATCHUP-20261205.md`
- `docs/reports/RT_PLAYBACK_CATCHUP_20261205.md`

The documents state measured thresholds and explicitly distinguish offline
proof from live human audibility/meaning acceptance.

## Initial feature documentation

INITIAL_FEATURE_DOC=FOUND_CURRENT_CROSSWALK_ONLY
INITIAL_FEATURE_COMPARISON=`TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`
The original feature list for this playback seam is not a separate source
file; current crosswalk documents the old serial scheduler and this narrow
client correction. No original product feature was removed.

## Tester readiness

TESTER_PROJECT_ID=`KIEM-THU/PHIEN-RT-PLAYBACK-CATCHUP-20261205.md`
TESTER_PROJECT_STATUS=READY_OFFLINE_CHECKED_LIVE_PENDING
TESTER_SCOPE=AC-01..AC-06; playback catch-up, lifecycle, timing, capture/
admission/cancel and protected extension comparators.
TESTER_EVIDENCE_DIR=`docs/reports/RT_PLAYBACK_CATCHUP_20261205.md`

## Fresh evidence

- Historical BASE focused: `5 failed / 0 passed`, exit1; mixed missing-media
  assertions/downstream fixture errors, not five independent behavioral REDs.
- Candidate focused: `5 passed / 0 failed`, exit0, 140.305ms.
- Lifecycle + timing: `22 passed / 0 failed`, exit0, 178.663ms.
- Capture/admission/cancel: `43 passed / 0 failed`, exit0, 228.028ms.
- Executable extension protected suite: exit0, all named checks PASS.
- JS syntax and `git diff --check`: exit0.
- Provider calls=0; wallet mutations=0; deploy=NO; live pass=NOT_TESTED.

Fresh CI47524817738: both presentation jobs SUCCESS; critical contracts
1failed/295passed due stale measured document lines5353!=5371.
The focused catch-up suite is added to the existing SubDub cancellation
workflow, including paths for its fixture and all50client cases.
`webapp-quality.yml` and its frozen protected verify steps remain byte-exact;
the first attempted wiring inside that block was rejected by its contract
and reverted. All prior checks remain. Regenerate local_files after final
docs freeze; retain remote historical dates and safety facts unchanged.

Corrected-source primary verification: repair baseline20tests4pass/16fail
exit1 (all behavioral assertions,0cancelled); corrected50tests50pass,
0fail/0cancelled408.7486ms. Capture/admission/cancel43pass398.2386ms;
extension executable/syntax/diff exit0. Test353lines/helper204lines.
Native error cancellation is visible, never called successful delivery.
See `RT_PLAYBACK_CATCHUP_20261205.md` for commands and measured boundaries.

Final readiness metadata check:1pass1.01s; only measured lines/bytes/hash
of the two updated operations documents differ, historical remote facts
unchanged. CI partition contract6/6pass743.5998ms using normal host Git Bash;
sandbox Bash startup failure3221225794 was environmental, not suppressed.
The full local Tester workspace file returned32pass/1fail1.80s: unchanged
`test_owner_authorized_write_uses_private_temp_file_and_cleans_it` observes
Windows mode0666 vs POSIX0600. Its test and implementation are byte-identical
to BASE. Do not alter permissions/test expectations or remove the Linux CI
case; complete Ubuntu CI remains mandatory before merge.
