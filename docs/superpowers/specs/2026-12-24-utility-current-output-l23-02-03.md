# Utility current output — L23-02 / L23-03

SPEC_ID=UTILITY-CURRENT-OUTPUT-L23-02-03.
Tracker: Issue #689, comment7996886144. One integration branch and one PR.
Application BASE=379e8a6b662048c9d180cdf4f800929bb137501f.
Integration starts at docs HEAD21eddf1bdcfdaa155ac8e4595a608630ef70c88f.

## User-visible outcome

An invalid current JSON value or URL-encoded value must not leave the previous
successful result visible as though it belongs to the current input.
JSON errors use the existing natural localized message rather than the native
JavaScript exception. Correct formatting/decoding and recovery remain intact.

Only three existing branches in `static/portal/portal.js` change:

1. `format-json-2` / `format-json-4` catch clears output and uses the existing
   `json.toast.invalid` value for visible status.
2. `minify-json` catch does the same.
3. `url-decode` clears output for empty input and decode failure.

Net application delta: three lines /94UTF-8bytes; one app file.
BASE SHA25601a31bec47cd6c5019efe81c0de715e8690eeccdac7eabf26060c92fe86157b9
/4621142bytes; candidate SHA256
1edb16c1ce19d53e7715e78aea0610df9f8c5704ee1696f6c7dd21d189163a8c/4621236bytes.
The whole candidate matches the earlier Antigravity source proposal exactly.

## Protected scope

Do not alter route registration, inputs/IDs, success behavior, dictionary,
auth, backend/API, integration, CSS/motion, Bot/SubDub, route-engine,
provider, wallet/PayOS, ENV/credentials or production data.
No paid API calls, production jobs or production mutations in verification.
The broken free-tools alias, Unicode sentence case, fixed heading locale and
other L23 findings remain separate; this spec does not claim to fix them.

## Historical test compatibility

Five new test-only finite-history artifacts invert only this exact approved
handler delta, preserve outside bytes and LF/CRLF, and reject partial, changed,
duplicated or unknown owned handler/fixture content. They are never app-loaded.

Two shared recovery entries call the inverse after primitive guards and before
earlier projections, only if either exact new JSON-status or URL-empty marker
is present. Older before-handler variants skip the utility leaf entirely.
Eight direct historical physical-reader inputs project before previous
default-label/caption/LF transforms. Default-label helper/dataURL instrumentation,
old independent oracles, assertions, pins, fixtures and performance limits stay
unchanged. No global read monkeypatch or generalized future-hunk projector.

Marker selection is not executable-context recognition; the finite leaf does
that validation. If every marker is removed, old whole-file oracles and the
separate RAW current-behavior suite remain responsible for detecting the delta.

The existing FreeTools Node/Python entries collect the new RAW/history/frontier
tests. CI scripts/workflows/command catalogue/shards/timeouts are unchanged.

## Acceptance and evidence

- [x] Three app hunks match the approved source; outside app bytes restore BASE.
- [x] RAW suite reads the physical app and actual dictionary, without Git,
  fixture or inverse: BASE33PASS27FAIL → candidate60PASS0FAIL.
- [x] Three locales/four actions: valid/invalid/empty/recovery/Unicode,
  preserved inputs and missing optional output/status nodes.
- [x] Shared and direct historical frontier reviewed and exact-transferred.
- [x] R1 JS positive-control defect corrected by the same worker in R2;
  only one line changed, Root functional repairs0.
- [ ] Final grouped collector/protected comparison recorded in readiness report.
- [ ] Final metadata/provenance/Tester pre-push gate.
- [ ] PR CI and actual artifacts, merge, main CI, Web-only deploy and runtime.
- [ ] Actual scoped production output verification.

Native evidence retained on the identical application bytes:16states,
VI/EN1280×720dark and ZH390×844light, from the original isolated utility fixture.
It did not load integration/motion/auth/backend; it is not full-app lifecycle,
all12locale/theme/viewport combinations or production LIVE evidence.

## Failures remain visible

The first frontier execution ended without a delivery; a retry used the same
existing CLI/model/payload and preserved empty logs. It is not a code failure.
R1 frontier JS2PASS1FAIL was an actual contradictory original-reader assertion.
R2 corrected it; changed test1PASS, held first2JS and3Python unchanged.
The first grouped Node run had109PASS1host-temp-error; only failing F was
rerun unchanged on the host and passed. Neither failure is erased or relabeled
as an all-green single execution.

Full C01–C14, other L23 findings and motion7a→7b last remain OPEN.
