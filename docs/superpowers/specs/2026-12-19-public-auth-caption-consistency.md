# Public access caption consistency — 19 December 2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=PUBLIC-AUTH-CAPTION-CONSISTENCY-20261219
BASE_SHA=94a52616168455a9463e8b9815f9855c761eef16
Branch codex/public-auth-caption-20261219; sole tracker Issue689,
comment7809959498. FullC01-C14 remains ACTIVE; motion7a->7b LAST.

## Measured problem / chosen result

Actual public desktop recovery caption differed from login/register in all three
languages. Use the already-natural login/register wording:
VI “Không gian làm việc”, EN “Workspace”, ZH “工作空间”.
At390px the caption is hidden, so no visible mobile defect is claimed.

Exactly four application records: three `access.brand.subtitle` values in
portal-i18n.js and the generic public header's Vietnamese fallback in portal.js.
Admin caption/ternary, markup, actions, fields, permissions, lightweight auth,
recovery notices, backend, CSS and motion stay unchanged.

## Scope / protected comparators

Two application files, four new test/helper files and input/import/
registration seams across seven old tests/helpers (source/test total13 after CI-registration amendment). Old fixtures, pins, assertions
and negative controls remain. Finite inverse adapters have no I/O or hashing.
Current raw tests construct expectations from GitBASE + four literal records,
not the inverse under test. Generic VI/EN/ZH HTML differs only in caption;
Admin HTML byte-equal BASE; VI missing-translation fallback also tested.

Necessary operating docs, case index, plan, Tester report/project and Web-only
provenance metadata may be updated. New Node test cap340 lines is a recorded
Root amendment; other new files<=300. No new dependency/CI/config changes.
No Bot/SubDub/engine/provider/wallet/PayOS/ENV/secrets/customer-data changes.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.

## Checklist / evidence levels

- [x] Actual visible caption discrepancy measured before build.
- [x] Helium Extra exact app/test proposal; Root transfers, does not self-repair.
- [x] RawRED Node2P3F / Python2P1F, expected old-caption failures only.
- [x] Exact four records -> Node5/5 / Python3/3 GREEN.
- [x] Consumer Node22/22 bothBASE/candidate.
- [x] Python31P1F bothBASE/candidate, same ID/cause; no new finite failure.
- [x] Protected app comparators, diffcheck and two app syntax checks unchanged/pass.
- [x] Independent source review eligible; two IMPORTANT findings closed with actual393Node/16PythonCIcollector evidence. Original review/final-source distinction retained.
- [ ] Prepush provenance sealed; source/metadata commits and exactHEAD verification.
- [ ] PR CI / main CI / one Web deploy / expected runtime separately verified.
- [ ] Actual live recovery captions VI/EN/ZH and held login/register/Admin scope.

Baseline failure retained:
`test_public_auth_locale_copy_is_complete_without_new_browser_authority` expects
an already-removed `notice.defaultProfileTitle` fallback. Do not restore unused
technical UI text or weaken the old test in this caption task.

## Handoff history / honest limits

Helium Extra is `gemini-helium-xhigh`, effortxhigh, confirmed by CLI inventory.
R1 source proposal had a test-only size miss. R2 blank-only size demand was
Root's impossible condition, not a second worker failure. Root amended cap340.
ActualRED then exposed a no-op malformed-EOL vector in two new tests; Helium's
first correction of that AC added the missing template interpolation brace.
All other proposal bytes stayed held. Direct Root functional repairs0.

This scope does not prove signed production functions, email delivery, fullWCAG,
hardware, PWA offline,24h idle or motion completion. Historical PR902 placeholder
and PR901 recovery releases are already delivered and not rerun by this spec.
