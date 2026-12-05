# SubDub auth-read status — pre-push report05/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS;SPEC_ID=RT-AUDIO-CLARITY unchanged.
Product=WebStudio;repo=manhtoangreensky-wq/toan-aas-standalone.
BASE_SHA=e5d29572d47f328ac820634005bc07910cff8266.
Branch=codex/subdub-auth-read-status-20261205.
Source/head SHA is committed in migration provenance and exact PR readback;
no self-referential commit hash is fabricated in this source report.
PUSH_GATE=READY_DOCS_REVIEW_TESTER.
Exact-source committed provenance MUST be refreshed/verified before actual
push;this source report does not claim that later command already ran.

## Root cause and minimal scope

Actual BASE treats any non2xx auth read as signedout;network/JSON failure
with no cached account also falls into login redirect. A transient response
is not proof that a cookie expired/revoked. Previous production causeUNKNOWN.
Antigravity authored the scratch proposal and tests;coordinator reviewed and
ran actual source. First spec released unknown too early after json();
independentreview and coordinator reproduced JSONnull coldredirect.
Corrected18added lines keep unknown until a nonemptyobject account exists.
401/403/bootstrap rejection,serverauth/CSRF/expiry and wallet semantics held.

Product delta=oneStudioJS;new14testmodule plus one import in oldwalletsuite.
ExistingCI/workflow commands unchanged;the import actually includes14newtests.
No backend/engine/provider/route/requirements/extension/financial/ENV changes.
No local/global credential, permission, data or runtime mutation.

## Empirical evidence

| Check | Actual result |
|---|---|
| Original additional suite in scratch | 3PASS11behaviorFAIL30.1346ms |
| Firstcandidate additional suite | 12PASS2FAIL48.339ms,null/envelope |
| Correctedcandidate additional suite | 14PASS52.2017ms |
| Independentcandidate review | 14PASS54.8138ms,zerooffline-mustfix |
| Actual branch before UIpatch,oldCIentry | 15PASS11assertionFAIL221.854ms |
| Actual branch fourclient after UIpatch | 69PASS0FAIL375.1021ms,exit0 |
| Newtest normal node --test rootdiscovery | 14PASS0FAIL256.9506ms,exit0 |
| Studio/test byte comparison | Exact reviewed5c632bee JS/25622846 test |
| Syntax/diff/protected domains | exit0 |
| Independent integrated review | 69PASS448.0428ms;14PASS314.8107ms;zero mustfix |
| Portable Tester metadata checks | 2PASS1.50s,exit0;9measuredvalues/3existingrows |

Full reproducible scratch scripts/results are retained on Issue675
comment7422311896;original failures and setup corrections were not erased.
Earlier firsttest0P12F were missing-ui/fixture SETUPerrors,notproductRED.

## Pre-push documentation and Tester

OPERATIONS_DOCS_UPDATED=TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md/SubDub05-12.
INITIAL_FEATURE_DOC=docs/reports/SUBDUB-LIVE-20261130.md.
INITIAL_FEATURE_COMPARISON=TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md/SubDub05-12.
TESTER_PROJECT_ID=RT-AUTH-READ-STATUS-20261205;existingmasterIssue675.
TESTER_PROJECT_STATUS=OFFLINE_VERIFIED_CI_PENDING.
TESTER_SCOPE=14actual-client cases/old69suite/protectedpaths;runtimeNOT_RUN.
TESTER_EVIDENCE=KIEM-THU/PHIEN-RT-AUTH-READ-STATUS-20261205.md and PR/Issue675.
Existingcase-source/templates reused;no massnewissues/projects/authrefresh.
No wholeDB/route/product census is claimed by this boundedUI correction.
CODE_REVIEW=zero mustfix for DRAFTPR/CI;no merge/deploy/LIVE verdict.
BASELINE_FAILURES=11targetassertions;BRANCH_FAILURES=0target14/old55;
NEW_FAILURES=0in comparableold55set,not whole-repo certification.

## Runtime and open gates

ReadonlyVPS20:12:04.640371UTC04/12:WebBASEe5d29572;Bot647daeee;
worker917155b1;three servicesactive/running/NRestarts0,trackedclean.
Journal19:27:30–20:08UTC accepted0/authme200count1,exit0/stderrabsent;
not attribution to an Owner session or provider-call inventory.
Nativecapturehandoff still pending;no CUA/logout/reload/secondStart.
DRAFTPR/isolatedCI only. MERGE/DEPLOY/RESTART=NO until currentcapturegate.
LIVE_PASS=NOT_TESTED;originalgoalINCOMPLETE.
PROVIDER_CALLS=0forlocaltests;pendinglivecountNOT_ESTABLISHED.
WALLET_MUTATIONS=0;LESSON_CANDIDATE=NONE.
