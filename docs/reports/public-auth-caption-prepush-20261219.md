# Caption consistency — prepush source snapshot, 19 December 2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=PUBLIC-AUTH-CAPTION-CONSISTENCY-20261219
BASE_SHA=94a52616168455a9463e8b9815f9855c761eef16
HEAD_SHA=NOT_COMMITTED; two after-source pins below identify candidate.
FILES_CHANGED=2appfiles/4records +11testfiles; required docs/provenance separate.

## Application source identity

| File | Before LF SHA256 / bytes | After LF SHA256 / bytes |
|---|---|---|
| portal-i18n.js | 9ae7b436d42a05d4514e7f0d0df474d7da15e6f7b6706fb0560c4676ccc60e96 /2891379 | ea226b5e794c0970542ed24b66e8749396d72c0a64a4dcc48c46db12dcd0b79f /2891382 |
| portal.js | 3b0fb181867bf42ec87daac154fc3683bed6b08143fd0f0a2cefc91b1ba6cc2b /4620844 | fd7c3cb0e2c316d7a72db066027a1c0a8552bd70efd8aa07e42decd2c2febfd3 /4620853 |

No app file other than these two differs. Lightweight auth, CSS, integration,
motion, app.py, copyfast_auth.py and .github tracked diffs are empty.

## Actual terminal tests

- `node --test --test-reporter=tap tests/public-auth-caption-consistency.test.mjs`:
  before2P3F exit1; after5P0F exit0,10402.6161ms.
- `python -B -m pytest --noconftest -o addopts= -p no:cacheprovider --tb=short -q tests/test_public_auth_caption_consistency.py`:
  before2P1F exit1; after3P0F exit0,1.63s.
- Node consumers: recovery-natural-copy, landing-customer-natural-copy,
  landing-customer-natural-history-pressure, step6-closure-historical:
  BASE22P0F exit0,9461.3577ms; branch22P0F exit0,9736.4294ms.
- Python consumers: recovery-natural-history, landing-customer-natural-copy,
  step6-closure-historical, public-auth-locale-contracts,
  auth-responsive-layout-contracts, excluding imported new TestCase to avoid
  counting the separately-executed target twice:
  BASE31P1F/3deselected exit1,25.44s; branch31P1F/3deselected exit1,24.78s.
  Same failing ID and missingoldnotice.defaultProfileTitle cause.
- `git diff --check`, `node --check static/portal/portal.js` and
  `node --check static/portal/portal-i18n.js`: exit0.

BASELINE_FAILURES=1; BRANCH_FAILURES=1; NEW_FAILURES=0 for declared consumer set.
This is not fullpytestPASS. No old assertion/pin/fixture changed or skipped.
Actual logs retained in the scoped QA packet; no fabricated terminal transcript.

## Prepush three-part gate

1. Current operating behavior updated in TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md.
2. Existing feature comparison in TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md.
   INITIAL_FEATURE_DOC=NOT_FOUND inherits earlier documented10-doc search.
   No fresh initial-document discovery or invented feature list.
3. Independent Tester project:
   docs/testing/PUBLIC-AUTH-CAPTION-CONSISTENCY-20261219.md.
   Reviewer is a fresh Helium Extra CLI session with source-bound packet,
   no commands/writes/production access. SOURCE_ELIGIBLE review readonce; twoIMPORTANT asks closed by Root actualCIentry393Node/16Python, no appchanges.
   Report docs/reports/public-auth-caption-tester-20261219.md retains originalfindings and Rootclosure.

PUSH_GATE=BLOCKED_PENDING_PROVENANCE (precommit snapshot; finalmetadata governs later gate).
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
DEPLOY=NO; LIVE_PASS=NOT_TESTED_FOR_CANDIDATE; WHOLE_GOAL_COMPLETE=false.

## Held production evidence, not candidate acceptance

PR902/main94a is delivered for public placeholder contrast; exact CSS runtime/
HTTPS parity held. Subsequent anonymous browser observations on that runtime:
G1 12VIstates/170forward+170reverse stops, no hidden/missingfocus/sub44/clipping
candidates. G2 12EN/ZHlightstates and62mobilebutton-link observations, correct
locale/nooverflow; hiddenfooter/optionalproviders not counted as bugs.
Toggle12states/18controls/72observations: Enter/Space visibility/label/focus
restored, mincontrast5.33245, nooverflow/sub44; inputvaluesread/entered0,
forms/social/installsubmissions0. Not72tests/fullWCAG/networkproof.
G3querynoticefunction has no action side effect, but shared startup can resume
Telegram; zeroauthPOST trace remains unproven. Never infer it from empty logs.
