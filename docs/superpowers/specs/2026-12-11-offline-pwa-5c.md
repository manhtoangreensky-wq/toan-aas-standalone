# Offline and update continuity — 5c

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=OFFLINE-PWA-CONTINUITY-5C
STATUS=DEPLOYED_NOTICE_UI_PASS; FULL_OFFLINE_PRODUCTION=BLOCKED_FLAG_FALSE
DEPENDENCY=5b source/CI/release verified; signed-live AC7 retained in step6
BASE_SHA=ad6bccf3a5982854bf8a546fb71885428c959a55; TRACKER=standalone Issue689
BRANCH=codex/offline-pwa-5c
REFERENCE_MERGE_SHA=ad6bccf3a5982854bf8a546fb71885428c959a55
WORKER_DISPATCH=4_TERMINAL_PROPOSALS; APPLICATION_FILES_CHANGED=2

## Current release checkpoint — 11 December 2026

PR882 merged at2026-12-11T12:09:12Z. TestedHEAD
`6e100b3412cb0973fce439a50bbc797718623c6c`; merge/runtime
`318c29a9115217ad5db4c8ff7db5ef3cb6940a39`; both trees
`892b0fef104c5299dbb65d5e4f205029c72ccbe1`.
PRCI48770825445 and mainCI48779674694 SUCCESS4/4; Web-only
deploy48779736077 SUCCESS. Issue689/comment7620347008 is the canonical
release receipt. SSH confirmed clean tracked runtime,10source hashes,
health and active Web/Bot/nginx; the workflow restarted only Web.

Current CI artefacts:18browser pages/0errors and456authenticated cases/
0failures;474current PNG decoded,96historical PNG kept separate.
Three public asset hashes matched the merge. Direct notice rendering
passed4checkpoints/6PNG,VI/EN/ZH×390/1440,44px and5.4733:1.
This proves the deployed notice, NOT an installed production offline flow.

Public status explicitly reports `data.flags.pwa_enabled=false`.
The existing integration guard therefore retires this app's worker/cache.
Do not change `WEBAPP_PWA_ENABLED`, registration/retirement policy or ENV
to force acceptance. 5C-03/06/07 production flows remain blocked;5C-09
release provenance is complete but its full offline-live component is not.
Local real-worker proof remains valid only for its localhost fixture scope.
5bAC7 signed production remains NOT_TESTED in step6;7a/7b are not accepted.
The pre-release observations and original hashes below are historical BASE
evidence, not current deployed bytes.

## Dependency checkpoint — 11 December 2026

Owner resumed on11December: “tiếp tục xử lý triệt để, tự duyệt hết đi”.
The dependency is explicitly amended BEFORE BUILD: independent public
offline work can start after the verified5b source/CI/release. PR881 is
merged, PR CI48656848492 and main CI48665348183 both SUCCESS4/4, and
Web-only deployment48665624099/runtime match the reference merge.
This amendment DOES NOT accept5b signed production list/detail/dialog
AC7. That gate remains NOT_TESTED and mandatory in step6 before whole-goal
completion. No login/session/credential is fabricated to close the gate.
The earlier DRAFT requirement “5b fully accepted” is superseded only for
starting independent public5c; it is not removed from the completion ledger.

At the pre-BUILD checkpoint, the three offline-policy files compared unchanged
with that merge. Historical measured SHA256:

| File | SHA256 |
|---|---|
| `static/portal/offline.js` | `d0331b96714695166148631a83389c8e989eaea7623c80ad8ac05f51e0512de5` |
| `static/portal/offline.html` | `eaac0a9fbc77a05fa346c44e2c398d234f263fc0b8bb824bfe532bcc8b475072` |
| `static/portal/service-worker.js` | `79fb7b6b676c8aaa277f5aed1165f815368161085063c9daa84f77a112ea0664` |

Earlier read-only probe `_giao-viec/probe-offline-5c-preflight.cjs`
executed actual `offline.js` in a DOM VM, without source writes:

| Requested public context | Browser language | Observed notice / retry | Required result |
|---|---|---|---|
| `/legal?lang=en` | `vi-VN` | Vietnamese / `/welcome` | English / same public context |
| `/privacy?lang=zh` | `en-US` | English / `/welcome` | Chinese / same public context |
| `/login?lang=en&next=%2Fvideo%2Fproduct%3Flang%3Den` | `vi-VN` | Vietnamese / `/welcome` | English / preserve public login continuation |
| `/register?lang=zh&next=%2Fprojects` | `en-US` | English / `/welcome` | Chinese / preserve public register continuation |

Clicking Chinese from the English `/privacy` context changes the notice
to Chinese but retry remains `/welcome`; the existing draft requires
retry to use `/privacy?lang=zh`. These are VM observations, not evidence
that an installed worker has been exercised. Do not rerun the same probe
on unchanged source merely to increase test counts.

## Evidence already obtained by read-only source audit

- `static/portal/offline.js` chooses only `navigator.language`, so an
  English/Chinese public page can fall back to Vietnamese while offline.
- `static/portal/offline.html` retry link is fixed `/welcome`, losing the
  original public route, language and login/register continuation.
- `service-worker.js` has a finite public asset allowlist and public-page
  fallback list; private paths, API and non-GET requests are not cached.
- Installation uses a build-specific cache. Activation retires only caches
  owned by this application; waiting naturally is intentional. Do not add
  skipWaiting, clients.claim or forced reload to conceal update behavior.
- Existing offline tests cover source and a simulated DOM. Installed-worker
  offline/private/cache-isolation/update behavior still needs browser proof.

## Locked behavior contract

The offline notice follows a valid explicit VI/EN/ZH page language, then
the supported browser language, then Vietnamese. Switching language changes
the notice and retry destination without storage or network requests.
Retry returns to the same permitted public page and preserves its existing
continuation query; an invalid/non-public context falls back to `/welcome`.
The existing server validates any login return destination when online.
Do not broaden offline routing or cache account/customer data.

Only exact pathname `/welcome`, `/legal`, `/privacy`, `/login`, `/register`
on the current http(s) origin is eligible. Valid explicit language is
exactly `vi`, `en`, or `zh`. Invalid/missing language uses the browser's
case-insensitive base language, then `vi`. Preserve all existing query
parameters and the hash on eligible contexts, updating only `lang` via
URLSearchParams.set so duplicate language entries collapse to one.
Existing `next` is opaque; do not decode, navigate to, or validate it here.
Retry stays on the public login/register page; existing online auth is
the authority for any continuation.

Missing/malformed/non-public/cross-origin context keeps `/welcome` exactly
even when the notice language changes. No `document.referrer`, persisted
state, fetch, history mutation, forced reload, or new return-target query.
Read `window.location` defensively; old tests without location/URL globals
must still work. The static HTML href remains `/welcome` for no-JS safety.
Prefer only `offline.js`; `offline.html` is allowed only if measured5C-08
proves a local readability/accessibility defect. Keep all unrelated bytes.

## Locked verification scope for the eventual contract

Application allowlist remains `static/portal/offline.js` and
`static/portal/offline.html`. The existing service worker and its cache/
navigation policy are protected comparators, not an implementation target.
No shared renderer, auth helper, registration policy, routes, API,
storage backend, wallet, provider, Bot, CSS bundle or motion change.

The exact existing public navigation allowlist is `/welcome`, `/legal`,
`/privacy`, `/login`, `/register`. Do not add private paths to make an
offline test pass. The static offline document itself is not an arbitrary
return destination. Login/register `next` handling on the server remains
the existing authority; the offline notice cannot validate or execute
account actions. It must not add any persistent storage/network action.

Each acceptance below needs its own evidence:

| AC | Observable outcome | Required evidence |
|---|---|---|
| 5C-01 | Valid explicit VI/EN/ZH wins over a different browser language | Actual-source DOM test for each locale and differing browser locale |
| 5C-02 | Unsupported/missing explicit locale uses supported browser language, then Vietnamese | Actual-source DOM tests; no string-only source assertion as sole proof |
| 5C-03 | Retry keeps a permitted public path and continuation; a locale click updates retry language | Exact href checks and real installed-worker navigation after returning online |
| 5C-04 | Missing/invalid/non-public context keeps `/welcome` safe fallback | Negative DOM cases and a real non-public request that is not served from cache |
| 5C-05 | Offline changes neither fetch data nor persist language/account state | Network/storage sentinels in DOM tests and browser network/cache inspection |
| 5C-06 | Public fallback runs through an installed worker; private/API/non-GET are never cached | Real worker installation, offline public navigation, Cache Storage key inspection and private/API failure evidence |
| 5C-07 | An update waits while old tabs exist; activating the next generation removes only this app's obsolete caches | Two-tab real-worker test, waiting/active script URLs and unrelated cache sentinel preserved |
| 5C-08 | Language controls remain keyboard-accessible, readable and usable at390/1440 | Focus/pressed-state checks, screenshots and actual widths without altering motion |
| 5C-09 | A single reviewed release matches source/CI/VPS/public files | Current operations/Tester report, exact-head CI/artifacts, merge/deploy/runtime and separately scoped live receipt |

Worker proposals will receive full MAP and only the source windows named
in the eventual contract. Root owns regression tests and real browser
verification. No private/API/login response, test credential or production
data is included in the proposal packet.

## Acceptance queue

- [x] Pin main after5b release: fresh GitHub/main and mainCI readback
  `ad6bccf3`; preserved ten pre-existing YAML and the5c draft.
- [x] URL-language/retry RED established on unchanged source by the
  actual-source four-context preflight above; this is not installed-worker proof.
- [x] Antigravity proposal with complete source/MAP, measured scope and
  explicit expected VI/EN/ZH/click/unsafe/missing-context behavior.
- [x] Root source review and meaningful offline DOM regression; unknown page context
  fails safely; no storage/network introduced.
- [x] Local real installed-worker browser test: public page offline fallback;
  private/API remain unavailable and absent from Cache Storage.
- [x] Local cache generation/update waiting/two-tab behavior and unrelated cache
  preservation; return online and retry to the correct page.
- [x] Current source, CI, artifacts, merge, Webdeploy/runtime and scoped
  direct-notice evidence; same Issue689/comment7620347008.
- [ ] Installed production offline/online and update evidence: BLOCKED_FLAG_FALSE.
- [ ] Full5c acceptance; no substitution of direct notice, hashes or local fixtures.

Local result11December:61Node/17Python,0applicablefail;native11checkpoints/
6PNG,0pageerror/overflow,button44px and5.4732500812:1. Nativeonlinepages
are localhost no-store fixtures, not signed app/LIVE. Two tooling-only
CI files and exact one-HTML-color5C-08 amendments were posted before edits
(Issue689/comments7616203725/7616243247). Independent review, metadata,
provenance and release later completed as recorded above; full offline
production acceptance remains open. No fullgoal claim.

CI amendment/history prerequisite after firstPR:48761370353(a)FAIL at
old151sourcepin,(b)SUCCESS,Verify/AuthSKIPPED. SameIssue689/7617558628
allows2finitehistoryhelpers+2newtests+1new2recordfixture, import/call-only
hooks in2existing5bhelpers andextensionofexisting5cCIcommand/partition.
Application/oldfixtures/pins/assertions unchanged. NewJSchainRED3→17/17,
PychainRED3→46/46, originalDocumentConvert33/33,partition6/6; independent
reviewC0/I0/M0. Nativeacceptedsourceunchanged; do notrerunforcounts.
CorrectedCI/artifacts/release were later verified separately above;
these local results alone did not waive those gates.

Existing starting commands, to be run only after relevant changes:

```text
node --test tests/pwa-offline-locale.test.mjs tests/auth-pwa-install-control.test.mjs tests/pwa-landing-install-placement.test.mjs
python -m pytest -q tests/test_portal_service_worker_lifecycle.py tests/test_pwa_rollout_versioning.py tests/test_pwa_scope_offline_contracts.py
```

Keep the old `/welcome` safe fallback assertion; amend only the exact
expectation that previously required it for every valid public page.
No provider, wallet, payment, Bot, engine, ENV or production data mutation.
Next after 5c: release/live reconciliation6, navigation7a, performance7b.

## Ordered execution and protected comparators

| Step | Outcome / unlock | Evidence |
|---|---|---|
| 5c.1 | Antigravity app proposal and separate DOM-test proposal, immutable capsules; Root integrates serially | exact model/HEAD, source windows/fullMAP, terminal transport and OLD/NEW |
| 5c.2 | Actual-source tests RED onBASE then GREEN on exact proposal | commands/exitcounts; independent literal expectations |
| 5c.3 | Installed-worker offline/online, two tabs/update waiting, private/API/cache isolation and keyboard/mobile | real Chrome + localhost owned server, screenshots/cache/request records |
| 5c.4 | OnePR/release after review/Tester/provenance/CI; exact runtime plus scoped public live | separate source/CI/deploy/runtime/live receipts |
| 6 | Reconcile all open release/live items including5b AC7 | signed production output, never only HTTP/hash/loading image |
| 7a | Current navigation/focus/scroll/motion correctness | reproduce first, normal/reduced evidence |
| 7b | Performance LAST | device-bound measured traces, retain spikes |

Protected comparison: byte hashes of service-worker.js and manifest;
`git diff BASE --` for auth/backend/Bot/integration/portal/CSS/motion/workflows
must be empty unless a separate tooling-only CI registration amendment is
published. No ENV/secret/data/provider/payment changes; zero external jobs.
Root-owned tests/tooling/docs may be added for theseACs, never weaken old
assertions or rewrite historical fixtures. Ten old untracked YAML excluded.
