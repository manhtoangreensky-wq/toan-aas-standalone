# Responsive and accessibility 5a — release evidence

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=RESPONSIVE-A11Y-5A
BASE_SHA=3cdbb6a8a86d644961468dcb860df3de16e443b6
TESTED_HEAD=06d5f93415c560f7532762d55b817f1600d1ba63
MERGE_RUNTIME_SHA=bf23f517bf8010f868a49b5581174c6be7c9ec68

PR #880 merged at 2026-12-10T14:21:44Z. GitHub API re-read confirms
the exact tested head, merge SHA and all four required successful checks
in PR run48558056630. Main run48566846644 and deployment48576311700
also completed successfully for the merge SHA.

Canonical receipt: Issue689/comment7590606129. It records 570 decoded
PNG files, the 456/456 authenticated route matrix, browser checks and
scoped production landing/login results. Those historical observations
were read, rather than rerun on unchanged accepted code.

Fresh read-only SSH verification in the continuation:

- `/opt/toanaas/webapp` Git HEAD equals the merge SHA above.
- Web, Bot and nginx each return `active`.
- `static/portal/portal-theme.css` SHA256:
  `7b97d5dc87d0de24f19eeda580d91c4edf010e4506cd391fa8e7bdaf30a82dd9`.
- Local application/test tree compares exactly with tested HEAD.
- The receipt names `/opt/toanaas/webapp/RELEASE_SHA`, but that file is
  absent on the fresh SSH observation. Runtime revision was proved by
  Git HEAD instead; no release-marker file was created.

The release changes five measured presentation problems: dark locale
contrast, mobile brand hit area, desktop navigation wrapping, the second
right-side scrollbar and account-menu colors/touch/focus behavior.
The broader UI/UX goal remains open; the next batch is Admin locale5b.

PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
DEPLOY=SUCCESS48576311700; LIVE_PASS=SCOPED_RECEIPT_PLUS_RUNTIME_RECHECK.
