# Test-only Chrome cleanup — pre-push checkpoint

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=CI-OWNED-CHROME-CLEANUP-RELEASE-20261227.
BASE_SHA=286af6b21320bb486cc6b0f1e9612a6892b7188c.
HEAD_SHA=SOURCE_WORKTREE_CHECKPOINT_NOT_YET_COMMITTED.
STATUS=LOCAL_SCOPED_PASS_PENDING_METADATA_PROVENANCE_DRAFT_CI.
This is not an application release or full-goal completion report.

## Exact source and observations

Antigravity HeliumExtra/xhigh authored cleanup R2 (3finite old-source hunks
+new unit file) and a separate collection-only import. R2 source SHA
da079bf02dadac7289238844ed703aa79f0dc25e7f966392469d8154eaaed87f;
new unit66b5ba008aa25a8592fcac4ba2038b0ac14d6e4593d1d27feae40b19735f612e;
entry40e712aa8aa7bd5572e1f3dab51a4e58eabd08e206f54eb6fa46b1ffef43d32f.
All3local postimages exact. apply_patch inserted code; only EOF formatting
removed the extra final LF from new unit to match worker bytes. No Root
functional repair, new algorithm, or claim of third cleanup handoff.

TESTS (real terminal output, isolated Windows):

- R2 extracted helper/raw caller error-path group:49passed/0.18s,exit0.
  Separate original ACK-lost fake counterexample green, overlapping evidence.
- Actual installed module, no source projection:
  `python -I -B -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_public_auth_placeholder_cleanup.py`
  ->49passed/1.26s,exit0.
- Existing entry collection:
  same flags plus `--collect-only tests/test_step6_closure_chrome_gates.py`
  ->52tests collected/1.16s,exit0 (3existing +49new). No actual Chrome runs.

Do not sum the two49groups or collection count as unique product coverage.
R1/root-adapter/worker mock errors and old mainCI failure remain in Issue689
receipt8120018628. Current exact source is different; no old workflow retry.

## Review, protected domains and remaining risks

Independent read-only Helium review READY_FOR_LINUX_CI; retains1important
possible descendant-profile-writer risk,4minor notes and1evidence gap.
Full finding/disposition recorded in Tester project. Important risk is not
declared fixed; real Linux failed-test/group must complete final assertions.
No arbitrary child/process-group kill or weakened temp cleanup introduced.
One draft verification PR only; merge/production claims remain gated.

Application/workflow/CI command/locale/auth/backend/provider/payment/DB/ENV
bytes protected. Operational docs and original feature comparison updated
only for this test lifecycle; product behavior stays unchanged. Historical
docs, original48cases and all remote/history metadata are retained.
No scan of real customer/financial data was performed for this test report.

PRE_PUSH_REPORT=this file.
CODE_REVIEW=Exact worker hunks/inverse/AST; collection separately reviewed.
OPERATIONS_DOCS_UPDATED=TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md scoped27Dec note.
INITIAL_FEATURE_DOC=NOT_FOUND retained historical disposition, not new search.
INITIAL_FEATURE_COMPARISON=TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md scoped27Dec.
TESTER_PROJECT_ID=TESTER-CI-OWNED-CHROME-20261227.
TESTER_PROJECT_STATUS=READY_FOR_DRAFT_LINUX_CI_ONLY.
TESTER_EVIDENCE=docs/reports/ci-owned-chrome-cleanup-tester-20261227.md.
PUSH_GATE=PENDING_METADATA_PROVENANCE_AND_FINAL_SCOPED_COMPARATORS.

FILES_CHANGED=3tests,7docs and3metadata allowed; actual final path list must
be checked before push. Temporary QA scripts/profiles are not repository files.
BASELINE_FAILURES=MainCI52104357143 b1cleanup1FAIL35PASS,3otherpresentation
SUCCESS,Verify/AuthSKIP. No rerun.
BRANCH_FAILURES=0in49actual-module units; no real Linux verdict yet.
NEW_FAILURES=Not inferred for unrun Linux/contrast/UI paths.
PROTECTED_COMPARATORS=Final allowlist/inverse/app/workflow/non-Web checks pending.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PROFILE_SAVES=0;LOGOUTS=0.
DEPLOY=NO;LIVE_PASS=NOT_APPLICABLE_TEST_ONLY_REPAIR.
BLOCKERS=Metadata/provenance/final comparator then real Linux CI and important
risk disposition. Full WebApp/L23/C/motion/locale/source-release gates OPEN.
LESSON_CANDIDATE=NONE.
