# Admin customer create dialog — same-spec continuation

SPEC_ID=ADMIN-CUSTOMER-CREATE-DIALOG-20261219
BASE_SHA=379e8a6b662048c9d180cdf4f800929bb137501f
BRANCH=codex/admin-customer-create-dialog-20261219
TRACKER=Issue689/comment7869624652
PRODUCT=standalone WebApp
STATUS=LOCAL_VERIFICATION_IN_PROGRESS, RELEASE_AND_LIVE_OPEN

## Scope and owner outcome

The Owner requests a usable, readable, natural-language WebApp with every
control and useful final outcome verified. This spec closes only the observed
customer-create modal focus, cancellation and readability defect. It does not
close the full C01–C14, every-control, locale, speed or motion checklist.
Motion7a then7b remains LAST.

Codex owns planning, independent verification, reporting and release.
Antigravity Helium Extra (`gemini-helium-xhigh`, effort`xhigh`) authors application
and test proposals. Codex transfers exact proposals. Root application functional
repairs=0. Release authority does not permit data/provider/payment mutations.

## Observable failure and minimum application delta

The production dialog was transparent with low contrast; the list opener did
not establish a robust customer-specific focus/close lifecycle.
Only two application files change:

- `static/portal/portal.js`: four finite hunks, customer-close dispatch before
  form validity, customer-only focus helpers/Tab/Escape, guarded mount integration.
  Existing manual-topup keyboard priority and all submit validation stay.
- `static/portal/portal-theme.css`: exact1160-byte append scoped under
  `[data-customer-create-modal]`, opaque semantic surface/text/placeholder,
 16px editing controls, title minimum-width fix and44px square close button.

No i18n strings, routes, auth/role/security, backend/API, schema, money, engine,
Bot/SubDub, provider, ENV, customer content or production data changes.
Shared renderer/mount code is not refactored.

Application SHA256:

```text
portal.js=b7df0788974e09b6d788fd03d64c0e09ff4d29ba7fe45b3412adebd622283ea6
portal-theme.css=6f95c51db5c3e12ed82874c35be408d75e353a9338d1e9ffc3414461277da8e7
```

## Acceptance and dependencies

| AC | Required outcome | Evidence / state |
|---|---|---|
| AC01 lifecycle | Current email focus; visible/enabled Tab loop; Escape except composing; Cancel/X/backdrop close invalid form | Target5Node, related117Node held; native real keyboard/mouse |
| AC02 currentness | Rapid open/close, current remount focus, oldDOM disconnected, no route-away stalefocus |36rapidcycles,12open-remount and route-away-open |
| AC03 validity/protected | Create still requires native validity; manual-topup and other actions held | BlankvalueMissing/invalidtypeMismatch; no create dispatch; Admin28Node |
| AC04 history | Exact JS inverse4records; CSS inverse only exact append; outside bytes/oldpins/assertions unchanged | Finite helpers/independent literals and LF/CRLF/negative vectors; grouped gates |
| AC05 visual | VI/EN/ZH×light/dark×390x844/1440x900; opaque,≥4.5contrast,16px,44X, no clipping/errors | Native2pytestPASS/12states; mintext5.473/minplaceholder5.522 |
| AC06 discovery | Existing Node entry imports3new suites; Python entry imports3historical+2visual cases | New grouped entry/collector/execution gate |
| AC07 prepush | Independent Tester, operation/crosswalk, metadata and exact source provenance | ProjectREADY; review/provenance pending |
| AC08 delivery | PRCI6, artifacts, MainCI6, one Web-onlydeploy, expected runtime and signed open/close/readability | OPEN; no modal PR/deploy/LIVE yet |

Native synthetic GET/HEAD-only fixture proves its static write invariant, not
a database transaction or successful customer creation. Do not submit production
forms, upload, start jobs, mutate wallet/permissions/profile or call providers.

## Historical compatibility design

New bounded helpers/fixtures invert only owned modal postimages. Existing tests
consume a finite historical view while independent current-source tests assert
exact app deltas. Old fixtures/pins/assertions and old behavior remain protected.
No general CSS ignore, generic text replacement, weakened assertion or snapshot
rewrite is allowed.

The20December grouped Python gate exposed two additional old raw-reader seams:
placeholder expected891053bytes against physical892213; caption scope found
CSS in its historical two-file list. The first narrow Helium handoff for this
new dependency allows six existing test files only: four placeholder/caption
Node/Python readers and the two existing CI entries.

Before historical scope projection, the current CSS finite inverse must equal
the complete immutable BASE379CSS, not merely a matching suffix or digest.
Old two-file assertion/untracked checks remain. CI shell commands,172command
partition, four shards, workflows and timeouts are not changed.

## Handoff counters and bounded takeovers

- Original output acceptance: R1failed once; R2corrected. Keep receipts.
- Compatibility outside-byte acceptance: two insufficient deliveries; Root
  corrected only four expected-anchor arguments in two NEW test files.
- Visual acceptance: R1canonicalCRLF/nativecoverage failed; R2inverse fixed,
  native runner non-executable/coverage gaps. Root took only V04native-proof
  artifact after two insufficient deliveries: two test/fixture files, no app fix.
- New HISTORY_READER_CI_ENTRY: R1first delivery/failure0; ten hunks in six existing
  tests transferred for grouped verification. Do not reset other counters.
- A sandbox Chrome renderer crash was independently isolated as an environment
  failure; unchanged host startup passed. It is not a worker code failure.

## Evidence contract

Fresh visual: eight-fileNode56PASS/0FAIL; nonhistoricalAdmin28PASS/0FAIL;
native command`python -m pytest -q tests/test_admin_customer_dialog_visual.py`
exit0,2PASS/56.16s. Twelve PNGs decoded. These commands overlap other groups:
do not sum their counts into unique functionality coverage.

Earlier compatible group117NodePASS; Python63PASS1FAIL. The old public-auth
copy test was confirmed at BASE379 with identical historical input/unchanged
test. It is retained as baseline-equivalent, not silently marked PASS.
Later protected Python32PASS2FAIL1deselected remains RED history until affected
readers pass. No whole-pytest PASS is claimed.

Native receipt:
`docs/reports/admin-customer-create-dialog-native-20261220.json`.
Project:`docs/testing/ADMIN-CUSTOMER-CREATE-DIALOG-20261219.md`.
Case catalogue:`KIEM-THU/DANH-SACH-CASE.md`, ACD-01..08.

## Release and stop conditions

One final draft PR for this modal only, using real remote`github`;`origin`is a
local bundle and must never receive a push. Preserve worktrees and Owner YAML.
Stop the affected action on unexpected app delta, old assertion/pin loss,
new unclassified failure, source/provenance mismatch or sensitive data.

Source tests, independent Tester, operational docs, original-feature crosswalk,
portable file inventory and Web-only provenance must precede push.
CI/merge/deploy/runtime/live are distinct evidence. Do not rerun PR904.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
