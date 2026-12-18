# Independent source Tester — C09 public auth placeholder, 18/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

Project PUBLIC-AUTH-PLACEHOLDER-TESTER-20261218; BASE e896afbb0a5a90edef75f96564a49f4de42e8eaf.
Candidate CSS178c43c9d4c52e23c3ea9767c8f2b34cb874ec4901859d058faf993e84ff27a5.
Fresh Antigravity4XHigh conversation; one read-only source/evidence review,
34 capsule files/212866 bytes/fullMAP.
Result SHA-256 fc1d06ed6dba4bf7f6f005fdd7e5406ad43a99399bf76f386f38dea28863017a.

STATUS=ACCEPTABLE_SOURCE_FOR_PREPUSH_CI
VERIFICATION=NOT_RUN_BY_TESTER
FINDINGS=0blocking/0important/1minor; minor closed below, not erased.

Đang đọc và áp dụng skill owner-governed-codex cho task này. Independent read-only source review of C09-PUBLIC-AUTH-PLACEHOLDER-CONTRAST (BASE e896afbb0a5a90edef75f96564a49f4de42e8eaf, candidate CSS SHA 178c43c9d4c52e23c3ea9767c8f2b34cb874ec4901859d058faf993e84ff27a5) finds 0 blocking and 0 important defects: ACCEPTABLE_SOURCE_FOR_PREPUSH_CI (verification=NOT_RUN_BY_TESTER). PPH-01..PPH-05 source, finite historical adapters, raw/native receipts, finite consumer/BASE-rerun evidence (153 Node pass; 191P3F Python matching 3 preexisting BASE failures), and scoped docs align cleanly, with one minor CRLF-checkout test-setup fragility in tests/test_public_auth_placeholder_history.py:135. PPH-06 release/CI/deploy/live and whole-goal C01-C14 remain OPEN.

## Criteria

### PPH-01 — SOURCE_ACCEPTABLE

application.diff and actual-css-context.md show 1 CSS append in static/portal/portal-theme.css (+238B, 890815->891053B, LF SHA a1500999...->178c43c9...) matching public-auth-placeholder-source.json and application-exact-transfer.json. Existing generic rule (--portal-light-placeholder #5b7d86), :root tokens (--portal-muted #456b77), dark/admin/textarea/normal rules remain intact. Selector scopes html:not([data-portal-theme='dark']) .portal-auth-page--access form:is(/login,/register,/password-recovery) .portal-input::placeholder without !important or hex literals; public /login MFA placeholders are visually included without auth/logic edits.

Limit: Full static/portal/portal-theme.css bundle is omitted from inputs; untouched scope is bound only by full-file LF hashes, forward/inverse checks, and CSS-component measurement, not full-app audit or live MFA runtime execution.

### PPH-02 — SOURCE_ACCEPTABLE

public-auth-placeholder-history.test.mjs and test_public_auth_placeholder_history.py gate raw CSS bytes/SHA-256 and Git BASE roundtrip independently of the finite Step6 adapter. Both helpers enforce primitive string guards and cheap unowned identity before reading/validating fixture UTF-8, no lone CR, LF SHA-256 (5adff7c6...), and envelope ahead of the <=2-entry LRU success memo; partial/mutated/duplicate/bad-EOL/boundary-CR/tampered-fixture inputs fail closed and clear cache/memo. old-test-seams.diff adds 10 import/wrap/registration records across 6 files without altering Step6 pins/assertions; R2 fixes only 2 !important checks to inserted suffix.

Limit: Tester did not execute tests; one minor CRLF-checkout test-setup fragility exists at tests/test_public_auth_placeholder_history.py:135 (currently unmasked on 1073B LF fixture).

### PPH-03 — EVIDENCE_ACCEPTABLE

tests/test_public_auth_placeholder_contrast.py runs 1 test in owned headless Chrome (external=[], Network.setBlockedURLs active) resolving raw candidate and Git BASE CSS across 28 public candidate observations (7 fields x 2 themes x 2 widths) and 16 comparator observations (/admin/login, /dashboard incl. textarea). Baseline placeholder-raw-evidence.json and RED-RECEIPT.md record light placeholder failure at RGB(91,125,134)/white (4.44677687795311 < 4.5); Root-summarized post-transfer GREEN passes 14P0F asserting light RGB(69,107,119)/white >=4.5 (WCAG formula 5.797098734025966), dark RGB(131,165,173)/(10,45,53) unchanged, comparators matchesNewRule=False, and preserved inpColor/inpBg/fontSize/border/dimensions.

Limit: Controlled synthetic HTML CSS-component check only (body uses data-portal-app-kind='customer' even on /admin/login comparator; 28 observations in 1 test, not 28 tests). Does not validate full app rendering, signed UI, real devices, or full WCAG.

### PPH-04 — EVIDENCE_ACCEPTABLE

Root-summarized target receipts show tests-first RED (Node 31P1F 36226.5597ms, Py 12P2F 19.66s) turning GREEN after app transfer + R2 (Node 32P0F 32846.3535ms, Py 14P0F 17.80s); no raw target stdout captured. Finite consumer logs show consumers-node.log 153P0F (5602.1697ms) and consumers-python.log/.xml 191P3F (34.94s). baseline-theme-python.log/.xml reran those exact 3 failing test_teal_sky_product_redesign_contracts.py IDs on clean same-tree BASE (3F in 1.90s) with identical causes: existing 981px admin media rule, screen-reader clip rule, and portal_shell.html theme-color meta check (NEW_FAILURES=0 in finite set).

Limit: Target stdout receipts are Root summaries rather than raw logs; finite consumer sets are not summed and do not constitute full pytest PASS; baseline rerun covered only the 3 failing IDs; 3 preexisting BASE theme contract failures remain out of scope.

### PPH-05 — SOURCE_ACCEPTABLE

MAP.md, 2026-12-18-public-auth-placeholder-contrast.md, public-auth-placeholder-prepush-20261218.md, PHIEN-PUBLIC-AUTH-PLACEHOLDER-20261218.md, scoped doc-sections (01-NGHIEP-VU-VAN-HANH.md, 02-CHUC-NANG-GOC-VA-HIEN-TAI.md, DANH-SACH-CASE.md, 2026-12-03-webapp-reconciled-uiux-checklist.md), RED-RECEIPT.md, and LOCAL-GATES.md align on BASE e896afbb, branch codex/public-auth-placeholder-20261218, Issue689/comment7809959498, CSS SHA pins, 28/16 observation framing, inherited INITIAL_FEATURE_DOC=NOT_FOUND (10-doc search, no fresh search), recoveryPR901 held delivered without rerun, and PUSH_GATE=BLOCKED_PENDING_TESTER_AND_PROVENANCE.

Limit: Bounded source capsule only; only scoped excerpts under doc-sections/ and actual-css-context.md were supplied rather than full repository history or full TAI-LIEU/KIEM-THU files.

### PPH-06 — OPEN_RELEASE

Prepush report, spec, case list, MAP.md, and LOCAL-GATES.md consistently state candidate is precommit/unpushed (PUSH=NO, DEPLOY=NO, LIVE_PASS=NOT_TESTED). Six PR CI jobs, six main CI jobs, one Web-only VPS deploy, runtime SHA verification, and post-deploy live public UI checks at 390/1440 remain open; broader goal C01-C14 and motion 7a->7b stay ACTIVE.

Limit: Source review cannot verify CI execution, GitHub/VPS deploy, runtime parity, live auth/MFA flows, real mobile devices, or provider/wallet behavior.

## Original finding

Line 135 builds crlf_fixture via orig_read_bytes(FIXTURE_PATH).decode('utf-8').replace('\n', '\r\n') without normalizing '\r\n' to '\n' first (unlike line 36 and tests/public-auth-placeholder-history.test.mjs:144). The current fixture is 1073-byte LF (SHA 5adff7c6...), so current LF runs pass, and the helper itself handles CRLF fixtures; however, a Windows core.autocrlf=true CRLF checkout of the JSON fixture would turn '\r\n' into '\r\r\n' and trigger FAIL: lone CR in _load_compiled().

## Root closure after independent review

Antigravity returned exactly one test setup line: normalize existingCRLF toLF
before constructingCRLF. Exact before/after test hashes 804d6c8269f0596a845b065b3cafc6d97cb3dbab62beaa278884d607fa6caa15 -> b6853a043588e3a014586df1f4eba9aaf1a50df2413c8eb69f772ae70712ffa6.
Controlled virtualCRLF read reached the real loneCR error before correction
(1ERROR, not app failure). After correction the exact affected test passed
once under realLF and once under virtualCRLF; immutable fixture/application/
helper bytes unchanged. Earlier Root wrapper autospec error was corrected only
in the QA harness; it is not counted as a worker failure. Retain the original
14-test Python GREEN as before this one-line test-only correction plus focused
1LF/1CRLF passes; do not call this a fresh14-test final-source run.
No full review/test matrix repeated for a one-line test setup correction.

## Limits

- Verification NOT_RUN_BY_TESTER: zero commands, tests, writes, Git, browser, network, VPS, ENV, or live data accesses were executed by Tester.
- Full static/portal/portal-theme.css and full repository files are not in the packet; untouched app scope relies on exact delta/context, SHA-256 pins, forward/inverse checks, and Root evidence.
- Target Node (31P1F->32P0F) and Python (12P2F->14P0F) outputs are Root-summarized receipts without raw target stdout capture.
- Consumer Node (153P0F) and Python (191P3F with 3 matching BASE failures) cover finite protected sets only and cannot be summed or claimed as full pytest PASS.
- Native Chrome check uses controlled HTML CSS components (28 public + 16 comparator observations in 1 test, not 28 tests) and does not prove full-app DOM, signed auth/MFA, or full WCAG compliance.
- Release/live gate PPH-06 remains OPEN: PR 6-job CI, main 6-job CI, one Web-only deploy, exact runtime SHA, and actual public UI checks at 390/1440 have not run; C01-C14 and motion 7a->7b remain ACTIVE.

Root disposition: independent source/evidence gate acceptable for source commit,
portable metadata/provenance and prepushCI only. No Tester commands/tests/browser
were run; Root terminal receipts remain attributed to Root. Application/helper
and other reviewed files held; only the reported test line was corrected after
review and verified separately. No repeated tests because docs/commitSHA changed.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
DEPLOY=NO; LIVE_PASS=NOT_TESTED; WHOLE_GOAL_COMPLETE=false.
