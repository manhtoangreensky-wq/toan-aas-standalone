# Prepush — Admin customer create dialog,20December2026

TASK=ADMIN-CUSTOMER-CREATE-DIALOG-20261219
BASE_SHA=379e8a6b662048c9d180cdf4f800929bb137501f
HEAD_SHA=BASE_WITH_UNCOMMITTED_SCOPED_CANDIDATE
BRANCH=codex/admin-customer-create-dialog-20261219
PRODUCT=standalone WebApp
TRACKER=Issue689/comment7869624652
PRE_PUSH_REPORT=COMPLETE_SCOPED_SOURCE_REVIEW_OPERATIONS_CROSSWALK_TESTER_READY
PUSH_GATE=BLOCKED_UNTIL_GENERATED_METADATA_AND_PROVENANCE_SEAL
PUSH=NO; PR=NONE; MERGE=NO; DEPLOY=NO; LIVE_PASS=NOT_TESTED

## Review scope and existing work

Dirty source/test changes belong to this current modal task and are preserved.
No worktree reset/switch/rebase/delete is allowed. Application authorship is
Helium Extra; Root application functional repairs=0.
Exact app changes: portal.js four focus/close hunks plus portal-theme.css
customer-only1160byteappend. No generic/manual-topup dialog change, auth,
backend, i18n, Bot/SubDub, engine/provider, wallet/PayOS, ENV or productiondata.

Application pins are in spec/project/native receipt. Historical helper/tests
and read seams preserve oldpins/assertions; no old snapshot rewritten to pass.
Six new dependency seams were delivered once by Helium and transferred exactly.
Entry additions only; CI shell/workflow/timeouts/172commands/fourshards held.

## Operation and function comparison

Updated source-of-truth:

- `TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`: actual open/keyboard/close/currentness/
  validity/readability and native/local boundary.
- `TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`: existing behavior→defect→fix→evidence.
- `KIEM-THU/DANH-SACH-CASE.md`: ACD-01..08 without changing48original cases.
- `MAP.md` and canonical03Decplan: sameSpec/wholegoal/openrelease state.

INITIAL_FEATURE_DOC=NOT_FOUND, inherited bounded10-source search from C06/
17Decfollow-up. Available existing contracts are Admin visibility16Oct and
Admin locale5b10Dec, not an invented original feature list.

| Existing function | Candidate | Missing/removed | Evidence |
|---|---|---|---|
| List→customer-create dialog | Current emailfocus/keyboardloop | No new backend function | Target/native |
| Cancel/X/Escape/backdrop | Works with invalid input; returns current opener | Nothing removed | Native12states |
| Create form validation | Required/email validity retained | Real create intentionally not exercised | Blank/invalid0create |
| Customer modal theme | Opaque/readable/16px/44X | No other dialog restyle | ScopedCSS/native |
| Labels/rights/payload | Unchanged | None | Diff/protected comparators |

## Actual test evidence — overlapping groups not summed

| Command/group | Exit and actual result | Boundary |
|---|---|---|
| Prior compatibilityNode |0,117PASS0FAIL0skip/47281.9698ms | Held exactsource checkpoint |
| Prior compatibilityPython |1,63PASS1FAIL/126.38s | Oldpublicauthcopy sameBASE379 confirmed |
| Visual eight-fileNode |0,56PASS0FAIL0skip/14974.4631ms | Target/helper/consumer group |
| NonhistoricalAdminNode |0,28PASS0FAIL0skip/2035.7268ms | Sevenfiles |
| `python -m pytest -q tests/test_admin_customer_dialog_visual.py` |0,2PASS/56.16s | Real12states native localhost |
| Protected historicalPython before new seams |1,32PASS2FAIL1deselected/68.85s | Two mapped rawreader/scope dependencies |
| New6seam Nodeentry |0,55PASS0FAIL0skip/64385.2195ms | NewthreeNodefilecase names present |
| Pythoncollector |0,24collected/0.97s |3historical+2visual newcases present |
| Pythonhistory |0,23PASS1deselected/46.32s | Freshnative12PASS held, not rerun |
| Partitionhost |0,21PASS0FAIL0skip/2546.7693ms |172commands/fourshards/scripts/workflow held |

Native results:0issues/errors,12decodedPNGs, mintext5.473/minplaceholder5.522,
X44×44, input16px;36rapidcycles+12open-remount/route-away-open.
The static GET/HEADfixture write invariant is not a DB write proof.
No whole-pytest or whole-site pass claimed; baseline failures retained.

Initial partition sandbox16PASS5FAIL is retained: nestedTEMP missing and
Bash loader3221225794. Sameunchangedtests21PASS onauthorizedhost using
existingGitBash/child-onlyTEMP/TMP; no globalENV/settings/source change.
Portableverification receipt records both outcomes, not a hidden retry.

## Tester and source binding

TESTER_PROJECT_ID=ADMIN-CUSTOMER-DIALOG-TESTER-20261219-R1
TESTER_PROJECT_STATUS=READY
TESTER_SOURCE_STATUS=ELIGIBLE_FOR_PROVENANCE_AND_CI_0_UNRESOLVED_FINDINGS
TESTER_SCOPE=ACD01..08,application2files,finitehistory,CIentry,protected,docs
TESTER_REPORT=docs/reports/admin-customer-create-dialog-tester-20261220.md
NATIVE_RECEIPT=docs/reports/admin-customer-create-dialog-native-20261220.json

Before push: completed independent findings/disposition, portablelocal_files
refresh (do not alter48case/trackerhistory), clean source commit, Web-only
refresh and finalHEAD verification. Never push`origin`localbundle; use`github`.
Source commit/provenance and finalHEAD are still pending and may not be invented.
This document is the source-review checkpoint; final sourceSHA/tree and actual
seal result must be recorded in the new modal session in generated readiness
metadata and the same Issue689 contract before push. Do not rewrite old receipts.

## Delivery gates still open

DraftPR→sixPRCIjobs+actualartifacts→squashmerge→sixMainCIjobs→oneWeb-onlydeploy
→expectedruntime+assetbytes+health→signedproduction open/keyboard/close/readability.
No production customer create, upload/job, paidprovider or wallet mutation.
PR904 scopedrelease is already held; do not rerun it.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
WHOLE_GOAL_COMPLETE=false; motion7a->7bLAST.
