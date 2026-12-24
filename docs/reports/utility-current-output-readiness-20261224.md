# Utility current output — measured readiness, 24 December 2026

TASK=UTILITY-CURRENT-OUTPUT-L23-02-03.
BASE_APP=379e8a6b662048c9d180cdf4f800929bb137501f.
BASE_HEAD=21eddf1bdcfdaa155ac8e4595a608630ef70c88f (three audit docs above main).
HEAD_SHA=not yet committed for this implementation.
Branch=codex/utility-current-output-l23-20261223.
Tracker=Issue689/comment7996886144.
PUSH_GATE=BLOCKED until metadata/final source identity is sealed.

## Result for customers

Malformed JSON or an invalid/empty encoded address no longer leaves an old
successful output visible. JSON status uses the existing translated error
instead of a raw JavaScript exception. Valid Unicode output and retry after
an error remain correct. This is a local candidate, not deployed/live.

Application delta is exactly three approved Antigravity hunks in
`static/portal/portal.js`, +94UTF-8bytes/+3lines. Exact SHA256:
`1edb16c1ce19d53e7715e78aea0610df9f8c5704ee1696f6c7dd21d189163a8c`
(4621236bytes), identical to the original scoped native-tested candidate.
No other application file changes.

## Tests — distinct runs, not summed coverage

| Command/group | Actual result |
|---|---|
|RAW physical behavior on BASE|33PASS27FAIL,60tests, exit1,476.503ms; actual stale-output failures|
|Same RAW test on candidate|60PASS0FAIL, exit0,390.7068ms|
|New JS frontier R1|2PASS1FAIL, exit1,549.7185ms; contradictory original-reader assertion|
|New Python frontier R1|3PASS, exit0,4.07s|
|Only corrected JS third test R2|1PASS0FAIL, exit0,256.053ms; first2JS/Python3 held unchanged|
|Existing five-file Node reader group on BASE|41PASS0FAIL, exit0,16627.1126ms|
|Candidate same group + new collected tests|109PASS1host error,110tests, exit1,18903.9217ms|
|Only host-blocked history F, unchanged source on normal host|1PASS0FAIL, exit0,669.8769ms|
|Existing four-file Python reader group on BASE|15PASS, exit0,57.74s|
|Candidate same Python group +9collected new tests|24PASS, exit0,63.56s|
|JS syntax checks|11changed/new test modules exit0; app source separately exit0|
|Python syntax checks|8changed/new Python files parsed by AST, exit0|

The grouped Node error was `ENOENT` creating a temporary directory under a
malformed nested sandbox temp path. It happened before cold child execution.
The error is retained; no assertions, thresholds, source or ENV were altered.
Only F was executed again outside the broken isolation and passed.
This is not described as one fresh110/110green run.

New collector additions are69Node (RAW60 + history6 + frontier3) and9Python
(history6 + frontier3); the RAW target run overlaps the collector group.
Do not add their pass counts into a website/button coverage denominator.
No old1900msbenchmark, PR905CI or full-suite retry was performed.

## Review / protection

- Root read every worker hunk and all three new test files.
- A separate read-only Codex reviewer independently reconstructed22R1hunks
  and oneR2hunk against BASE and matched all15worker target files.
-3582outside tracked file hashes held before documentation additions;
  no source workflow/script/default-label helper/shared raw-subject changes.
-Five finite-leaf artifacts match their retained immutable pins.
-The R2 transfer verified3601held pins, excluding only the exact application
  delta and one-line test correction; Root functional repairs0.
-Original implementation worktree's61dirty file hashes held before dispatch;
  none are transferred or reset by this branch.

The raw suite reads physical app/i18n and executes the real extracted
branches, without historical projection, Git oracle or proposal input.
Old pins/assertions/fixtures are retained; historical projection occurs only
at declared inputs. The shared gate avoids scanning unrelated older variants.

## Native / live boundary

The exact same app bytes already have16actual isolated native utility states:
VI/EN1280×720dark and ZH390×844light. These are retained, not rerun or counted
as new browser tests. That fixture did not load integration/motion/auth/backend.
No claim for all12locale/theme/viewport combinations, production, lifecycle,
whole-site accessibility or performance is made.

DEPLOY=NO;LIVE_PASS=NOT_TESTED_FOR_THIS_RELEASE.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0.

## Pre-push dossier / outstanding gates

OPERATIONS_DOCS_UPDATED=TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md.
INITIAL_FEATURE_COMPARISON=TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md.
INITIAL_FEATURE_DOC=NOT_FOUND in the prior bounded10-source search; not a new
claim of a comprehensive search. Current source behavior is compared instead
of inventing an original feature list.
TESTER_PROJECT_ID=UTILITY-L23-02-03-20261224.
TESTER_PROJECT=docs/testing/UTILITY-CURRENT-OUTPUT-L23-02-03-20261224.md.
Independent static review is complete for app/tests; final source/provenance
binding and release evidence remain separate.

Pending: portable metadata, source commit, Web-only provenance refresh,
final-head validation, push/onePR, PR CI6jobs and real artifacts, merge/mainCI,
one Web-only deploy, runtime identity and scoped live invalid/empty/recovery.
Keep L23-02/03 release checkboxes open until that evidence exists.
Other L23 findings/C01–C14/motion7a→7b last remain OPEN.
