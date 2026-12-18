# C09-PUBLIC-AUTH-PLACEHOLDER-CONTRAST — 18/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

BASE e896afbb0a5a90edef75f96564a49f4de42e8eaf; branch codex/public-auth-placeholder-20261218.
Same tracker Issue689/comment7809959498; no competing tracker.

## Contract

GOAL: readable public input placeholder text in light theme without
altering dark/admin/unrelated controls or account behavior.
Actual public Chrome finding: seven light input fields over three routes,
RGB91,125,134 on opaque white, ratio4.44677687795311<4.5.
Dark comparator ratio5.522477721172796 is already held.
The app delta is only static/portal/portal-theme.css: retain existing
generic placeholder rule, immediately append one non-dark override for
form data-portal-route /login, /register and /password-recovery,
using existing var(--portal-muted), RGB69,107,119 on white.
Exactly238 added bytes; no new!important/global tokens.
Public login MFA placeholders are visually included; no MFA behavior change.

## Allowed and protected scope

One application CSS record; frozen tests/fixtures/public-auth-placeholder-source.json;
five new helper/history/native test files, and ten import/input/registration
records in six existing Step6/landing test/helper files. R2 changes only
two new misplaced whole-file!important assertions to inserted-suffix checks.
Raw current hash and exact GitBASE forward/inverse remain independent of
the finite historical adapter. No old fixture/hash/assertion updates.
Required current documents, independent Tester report and existing
portable tester metadata/Web-only provenance may be refreshed.
Bot/SubDub/route-engine/provider/wallet/PayOS/auth logic/backend/ENV/
secrets/production data/motion are protected. No paid calls or submissions.

## Acceptance checklist

- [x] Actual production placeholder defect measured, not inferred from text nodes.
- [x] Tests first: new raw-source and actual computed native Chrome RED.
- [x] One exact AG application record, before pin a15009992d79e7ba83146975a88671fd3e4678af18b3631eaec576a8e9090171,
  after178c43c9d4c52e23c3ea9767c8f2b34cb874ec4901859d058faf993e84ff27a5.
- [x] Same targeted GREEN Node32/Python14, including real CSS-component.
- [x] Public28 and comparator16 candidate observations at390/1440,
  light/dark; normal styles/geometry/labels preserved; external=[].
- [x] Finite consumers153Node and Python191P/3unchangedBASEfailures.
- [ ] Independent Tester source/evidence review, provenance and prepush seal.
- [ ] PR six jobs, main six jobs, one Web-only deploy and exact runtime.
- [ ] Actual public live placeholder measurements and readable UI at390/1440.

Ratios are unrounded in assertions (sRGB cutoff0.04045). One native test
contains28field-state observations, not28tests. Do not claim fullWCAG,
signed account flow, real devices, provider output or whole goal complete.
Next broad queue is unchanged; motion7a->7b stays last.
