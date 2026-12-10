# Admin Customer Directory — natural language (`5b`)

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=ADMIN-CUSTOMER-LOCALE-5B
BASE_SHA=bf23f517bf8010f868a49b5581174c6be7c9ec68
BRANCH=codex/admin-locale-5b
TRACKER=manhtoangreensky-wq/toan-aas-standalone#689
STATUS=BLOCKED_RELEASE_GATES_OPEN; LOCAL_CHECKS_PASSED
DEPENDENCY=5a PR880; CI48558056630/48566846644; deploy48576311700

## Observable result

The customer list and detail pages, create and account-access dialogs,
and their fixed action feedback use the selected Vietnamese, English or
Chinese language. Vietnamese copy uses familiar words. Customer names,
emails, IDs, search text, dates, reasons, audit details and arbitrary
server messages remain exact and escaped.

## Evidence before implementation

- `admin-customer-directory.js:151–275`: fixed filter, table, pagination,
  loading, error and detail copy is Vietnamese; visible internal terms
  include redaction, Alias, UUID and Avatar.
- `portal.js`: detail title/description, create dialog and missing-module
  state are Vietnamese. Customer360 already has translations but still
  presents implementation terms in its fixed explanations.
- `integration.js`: customer-only fixed errors and feedback are Vietnamese.
- The module is 293 lines; preserve the existing 300-line gate. Prefer a
  small local trilingual text selector and inline fixed text, keeping the
  frozen module export and validator behavior intact.
- No application changes have been made for this spec at contract time.

## Scope and execution

Application allowlist: `static/portal/admin-customer-directory.js`,
`static/portal/portal.js`, `static/portal/integration.js`.
`portal-i18n.js` is unchanged; reuse its active locale and existing
translations where appropriate. Add only bounded tests/helpers/fixtures
required by actual dependencies, plus this spec, parent checklist,
Tester/operations/prepush/release evidence and measured metadata.

Three independent Antigravity proposal sessions may prepare the module,
portal chrome and action feedback. Every packet includes exact source
windows, this contract and the full MAP. Root integrates serially and
reviews a stable version once. Each same-criterion code failure is counted;
only two substantive failures permit Root to repair that exact part.
Transport, missing context and coordinator errors are not code failures.

No permission, auth, validation, route, payload, endpoint, timing,
financial calculation or business-action change. In particular preserve
the consequences of account locking: current sessions are revoked,
unlocking does not restore them, and Telegram access is independent.
Do not send tests, customer data, API/login responses or secrets to workers.
Workers cannot run tools, mutate the checkout, Git or VPS.

## Acceptance and checklist

- [x] AC0: recover current GitHub/main/PR/deploy evidence and verify VPS
  HEAD, CSS hash and active Web/Bot/nginx services.
- [x] AC1-preflight: inventory real directory consumers and dependencies;
  preserve pre-existing ten untracked state files.
- [x] AC1: list/detail/loading/empty/error fixed copy is correct in VI/EN/ZH,
  including labels, accessible names, known account-type labels and paging.
- [x] AC2: detail hero, create dialog, existing Customer360 warnings and
  missing-module state are natural and translated; inputs/actions unchanged.
- [x] AC3: only fixed customer feedback is translated; arbitrary response
  messages are retained; success/error branches and busy cleanup unchanged.
- [x] AC4: meaningful renderer/action regression checks pass; validators,
  route/ID/payload/permission fields and all unrelated application bytes
  compare with BASE. Module stays at most 300 lines.
- [x] AC5: real rendered list/detail/dialog/state views at 390 and 1440,
  light/dark, VI/EN/ZH show readable text, keyboard access and no overflow.
  Use only isolated synthetic data; no production customer-data writes.
- [ ] AC6: review, operating docs, original-feature comparison and Tester
  evidence ready before push; one PR; required CI and artifacts inspected.
- [ ] AC7: merge/deploy/runtime/source/service and scoped live evidence
  recorded independently on Issue689 and read back.

## Amendment — mounted page prerequisite

Inspection of the explicit `normalizeBootstrap()` return proved that
`adminCustomerDirectory`, `adminCustomerCreateOpen` and
`adminCustomerSafetyModal` were discarded, although the real page renderer
reads all three. Module-only views cannot prove the mounted page works.
Antigravity receives a separate bounded correction to retain the already
hydrated directory object and strict modal display state. This is the only
approved state-preservation change in 5b; no server authorization or request
behavior changes. Verify actual mounted list/detail/open/close behavior,
and preserve the existing directory reset/session/request fences.

The first portal proposal also accepted malformed UUIDs in its new
presentation route helper. That first code finding was returned to the
same worker; R2 uses the exact existing version/variant contract.
Omitted loader copy, incomplete test context and a cross-realm test issue
are recorded separately from application code defects.

Browser plugin is not listed; reuse existing Playwright/local isolated
application tooling. Run one representative case before the full matrix.
Do not rerun unchanged accepted groups without a new concern.

## Amendment — retained modal lifecycle and delayed CRM response

The mounted-state prerequisite requires its existing lifecycle fences to
remain effective. Independent review found that a retained safety dialog
could refer to customer A while customer B was displayed, and the detail
loader did not recheck currentness after its CRM await. This amendment is
bounded to those same three application files; it does not change server
authorization, endpoints, payloads or business-action consequences.

Antigravity lifecycle-r1 added the existing currentness check immediately
after the CRM await; session and directory resets now close both customer
dialogs. Modal projection requires a canonical matching detail path, ready
directory data and the same customer ID. Antigravity rolefix-r1 supplied
the fifth fixed role label `Vai trò khác`; arbitrary labels remain exact.
The focused correction review found C0/I0/M0 for these two old findings.

Fresh local evidence after those exact app replacements:

- 23 Node renderer/action/flow/history checks passed.
- 18 Python historical-source checks passed.
- The historical fixture has 24 measured records, LF SHA256
  `3772996b3b77acb0450f5ea94b2c263af1d5aede777921cea70a523e509a0583`;
  inverse reconstruction matches BASE exactly for all three app files.
  The older 4abc fixture and checksum pins remain unchanged.
- lifecycle-r1 test: 3 race checks passed; 2 checks failed on VM object
  prototype identity, not mismatched values. A test-only R2 is prepared;
  application code must not be changed to satisfy that test defect.
- Full-shell R1A has harness defects; its R2 transport returned quota429,
  not a second code failure. Representative and full-shell GREEN remain
  open. No merge, deployment or LIVE claim is made for 5b.

## Amendment — initial native load must not require the Bot bridge

The real isolated authenticated runner opened 12 route/locale/theme/
viewport combinations without errors, but its generic criterion accepted
the loading state. None of those 12 screenshots proves directory data
readiness. A stricter single EN/dark/1440 representative waited 15 seconds
for a real customer row and failed: the page still showed loading.

Source diagnosis: the initial directory hydration is reached only through
the generic canonical hydrator, whose caller and currentness fence both
require an available bridge. The directory API itself is standalone and
already enforces `require_admin`. This is a same-scope mounted prerequisite,
not permission to alter the bridge, server authorization or data.

Antigravity nativehydrate-r1 must add one native directory call in the
signed-account branch of `hydrate()` and exclude that route from the final
generic bridge invocation. Preserve all existing guards, APIs and unrelated
routes. AC4/AC5 remain open until branch-execution tests and a real
wait-for-record plus dialog-open/close representative pass, followed by
the VI/EN/ZH matrix. Generic loading-state PASS is explicitly insufficient.

## Amendment — mandatory CI registration

The workflow uses finite test lists, not automatic discovery of every new
test. Register the seven relevant Node files and the two Python historical
files as one unconditional presentation step before the unchanged 172-
command partition. The explicit tool allowlist is extended only to
`.github/workflows/webapp-quality.yml` and
`tests/webapp-presentation-partition.test.mjs` test5's exact tail assertion.
Antigravity ciregister-r1 must preserve every old command, job, dependency,
prerequisite, permission, timeout, artifact and deployment step. Test5 must
require the added step, not ignore it; all older raw-byte and split checks
remain. This does not alter application runtime or deploy authorization.

## Final rendered omission

Reviewing actual screenshots after native readiness GREEN exposed the
list hero section `ADMIN ERP`, inherited from shared page metadata.
Antigravity herofinish-r1 must override only the two customer-specific
hero calls with a non-mutating, render-time VI/EN/ZH section:
`Khách hàng` / `Customers` / `客户`. Do not change shared renderHero,
page metadata for siblings, layouts, actions or data. Add its bounded
behavioral regression and register that one file in the existing 5b CI
command/test expectation. This is the last observed fixed-copy omission
from the mounted views, not a broad renderer or pipeline redesign.

## CI correction — non-customer bootstrap state

PR881 at `ec3d03b41bb0e494d03feffdb133c00a34b02b21`,
run48617498161 passed the new5b step in both presentation jobs, but
partitionb exposed246 failures in the existing composer state-equality
checks. The local existing results test reproduces258total/12pass/246fail:
the three customer display fields were added as default own properties
to unrelated routes. This is a new regression; AC4 is reopened.

Antigravity bootstrapscope-R2 must include the existing three fields only
for the valid customer list/detail family. Non-customer normalized JSON
must match original5aBASE without filtering fields or changing old tests.
Keep every existing directory/modal guard and expression unchanged.
Add one bounded scope regression; adapt only the owned currentness test's
IIFE extraction for the conditional wrapper, and register the new test in
the existing CI step/test expectation. No other runtime/authority change.

Merge/deploy remain blocked until the old composer suite and new/native/
historical gates pass on the corrected source and CI is green.

R2 correction evidence: conditional wrapper only, all three expressions
and modal guards unchanged. New scope test RED1/GREEN2, exact failed
composer group506/506GREEN, expanded targets35/35, histories18/18,
partition6/6, actual native representative then12/12 flowsGREEN.
Independent R2-only reviewC0/I0/M0. Old Image tests/helpers/fixtures have
zero diff. Fixture remains25records, new LF SHA256
`1822ef6188106c35ca6059f1532846ee35e39f00309f7311b224d67c4b1d6e40`.
AC4's local gate is restored; CI/release/live are not yet accepted.

## CI correction — raw historical title reader

Run48624307441 on HEAD18a9bbe1 passed the new5b step in both jobs,
then presentation(a) failed one of156 Document Translation checks.
Local exact command reproduces155pass/1fail at
`document-translation-history-pressure.test.mjs:47`: its direct raw
`current` reader expects the old adjacent title lines before the newer
customer title override. The historical-source chain already reverses
5b correctly; this direct precondition bypasses that chain.

Allowlist amendment: only the input reader/import in
`tests/document-translation-history-pressure.test.mjs` may invoke the
existing checksum-pinned `adminCustomerLocale5bHistoricalSource`.
Keep every old assertion, test name, count, BASE, fixture, checksum and
mutation case byte-for-byte. Do not change application source or weaken
the missing/altered/duplicate record rejection. Antigravity docpressure-R1
must return the bounded exact replacements; Root verifies the same156
checks and the5b historical adapter gates before one corrective push.
AC6/AC7 stay open; no merge/deploy. This is a new compatibility-reader
finding, not a second failure of the corrected bootstrap scope criterion.

Docpressure-R1 returned two replacements and Root applied them exactly:
one helper import and wrapping the `current` reader only. The exact
two-file group now passes156/156;5b/4abc histories pass8/8.
Mechanical reversal restores the18a9bbe1 test byte-for-byte, including
every assertion/BASE/fixture/mutation case. In RAM the raw reader still
reproduces the failed precondition, the adapted reader exposes the old
title, and removing that title still throws. All application files have
zero delta versus18a9bbe1; native evidence is not redundantly rerun.
These local results do not close CI/artifact/release/live gates.

## CI correction — third-file historical chain coverage

Run48628775377 at HEAD00de3f72 passes the earlier Document Translation
group, then presentation(a) fails one of33 Document Convert checks:
the unchanged151-pin comparator sees the physical customer-module hash
`2acc41c4...` rather than its original `32d7f7a0...`.
Targeted local `--test-name-pattern='151source pins'` reproduces1fail.
The existing5b inverse restores that module correctly, but the4abc
adapter returns on its older target-file guard before reaching the
new5b inverse. The newer/older readers call through that adapter.

The initial HISTORY-R1 packet explicitly required insertion after the
old target guard and only requested old-helper coverage for portal/
integration. This omitted the third5b file: coordinator SPEC_MISSING,
not a worker code failure. Preserve the original packet as evidence.

Scope amendment, test-only:
`tests/helpers/auth-lifecycle-4abc-historical.mjs`,
`tests/helpers/auth_lifecycle_4abc_historical.py`,
`tests/admin-customer-locale-5b-history.test.mjs`,
`tests/test_admin_customer_locale_5b_historical.py`.
Move the existing5b inverse immediately after existing type guards and
before the old target/empty guard; retain old type-error precedence and
all old guards/fixture/pins/logic. Extend only the new5b compatibility
loop/parameter list to include the customer module. No application,
old assertion, legacy fixture or expected SHA changes.

Impact scan: JS symbol7files/37occurrences; Python7files/31occurrences.
Independent proposal-only JS/Python capsules may run together; Root
integrates serially. Prove the expanded own tests RED before helper
transfer, then GREEN; run the original33check group, affected151-pin
comparators and existing4abc/generic/native-validation histories.
CI/artifact/release/live gates remain open;5c stays locked.

Both R1A workers returned TERMINAL0/PATCH_READY. Root first transferred
only the expanded own test cases: JS1fail; Python1fail/2pass specifically
on the thirdmodule. Exact helper call moves then yield70Node historical
passes,81Python historical passes,33/33in the original failed group.
Other12source-pin files:14actual selected checks passed; one file had
no matching filtered test name and was rerun fully,2/2passed, so no
vacuous file-level PASS counts as a source-pin check. Older six Python
pressure files pass129/129. Every old151-pin SHA/assertion is unchanged.
Mechanical replay matches worker proposals; reverse restores exact
00de3f72 contents for all four files. Application/workflow/fixture delta0.
Metadata/provenance/newCI/release/live remain separate gates.

## CI correction — current-source snippet dependency closure

Run48637078722/HEAD57ddf220: presentation(b)SUCCESS; presentation(a)
reaches the FBC135 group then fails6of435 checks. Three Documents
descriptions and three non-catalog fallbacks throw ReferenceError:
`isAdminCustomerDirectoryDetailPath is not defined`. The actual portal
defines that helper and `adminCustomerDirectoryText`; the FBC test VM
extracts title/description source without extracting those dependencies.

Test-only allowlist amendment:
`tests/helpers/feature-catalog-full-bundle135-render.mjs`.
Antigravity snippet-deps-R1 must add one existing `block(...)` extraction
for the contiguous real-source region from `function adminCustomerDirectoryText(`
up to the next `function adminCustomer360Text(`. It includes the real
locale selector and strict detail-path predicate. No false stub, no5b
historical projection of current-source acceptance, no app/assertion/
fixture/pin/workflow change. Existing helper export signatures stay exact.
Direct consumer scan:3files/7matches for fullBundleConsumer, same helper
and two caller tests. Other metadata helpers use full-bundle execution.

Reproduce exact435group before transfer, then same groupGREEN; execute
the remaining unchanged presentation(a) tail groups locally before the
samePR corrective push. CI/artifact/release/live still remain open.

## Earlier local gate evidence — not a CI PASS

All exact worker proposals were integrated serially. The final target
group has 33 Node passes; histories have 18 Python passes. Existing module/
API/Customer360 has 33 Python passes; downstream Node has 24 passes.
The partition contract has six passes and preserves all old commands.
Final fixture25 LF SHA256 is
`853ce0c14c7a04d13e650af72254115dcab81b619bfa5961eb275e6b6b3c5bf3`.
The final independent correction review returned C0/I0/M0.

Actual isolated browser verification: representative GREEN followed by
12 locale/theme/viewport combinations with loaded rows, real detail
navigation, create open/close and correct-target safety open/focus/close.
All final detail theme/locale values were explicitly checked, including
six dark detail views; 24 PNG files were decoded and representative images
opened. Shell R2 separately covered representative1+full60 states and two
focus/Tab/action-emission cases. Its missing integration is not used to
claim actual close; that evidence comes from the native run.

AC6/AC7 remain open for publication, CI, artifacts, merge, deployment and
scoped live proof. Code/local evidence does not close the whole goal.

PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
WHOLE_GOAL_COMPLETE=false. Next order: 5c, 6, 7a, 7b.
