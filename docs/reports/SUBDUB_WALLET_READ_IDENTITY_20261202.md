# SubDub wallet read identity — pre-push review and live verification contract

SPEC_ID=RT-ADMISSION-PREFIX
REPO=manhtoangreensky-wq/toan-aas-standalone
BRANCH=codex/subdub-wallet-read-identity-20261202
ORIGINAL_BASE_SHA=01566a7e26dd866db9dbf4ac54d90ca4d245b12c
MAIN_INTEGRATED=c06f6376c220a6b174c6f22d4e910ad97c32d530
INTEGRATED_SOURCE_SHA=41a60e8929fc1c4b09883cb78376249c3de3ea97
TRACKING_ISSUE=675
TESTER_PROJECT_ID=TESTER-RT-ADMISSION-PREFIX-20261202
TESTER_PROJECT_STATUS=READY
PUSH_GATE=READY

## Problem and resulting behavior

A legitimate linked Web account stores a supported `telegram-` alias. Web
signed that actor on wallet/history reads, while Bot normalized it before
verifying HMAC. Normal signed-in Chrome returned CORE_BRIDGE_UNAUTHORIZED;
the Studio Start failed closed before a session was created.

The eight added runtime lines canonicalize only matching prefixed actor and
target on GET `/internal/v1/wallet` and `/internal/v1/wallet/history`, and only
when the suffix passes the existing positive numeric Telegram-ID regex.
The params dict is copied. This matches the Bot's existing identity contract.

The wire controls preserve mismatched targets, malformed aliases, bare
identities, unrelated routes, POST bodies, signing, nonce/retries and all
wallet-write semantics. No public symbol signature changes.

## Empirical evidence

- Actual browser, 02/12/2026 09:03:09 UTC: one Start, zero create-session
  POSTs and zero WebSockets; wallet envelope ok=false/CORE_BRIDGE_UNAUTHORIZED.
- Exact owner-visible current session matched one active DB row using SQLite
  mode=ro/query_only. No identity, credential or balance is published.
- Read-only loopback at 09:12:03 UTC: current wire401/SIGNATURE_INVALID;
  same normalized canonical identity200/ok=true. Runtime token/HMAC values match.
- Existing physical baseline:96passed,3dependency warnings,exit0.
- New physical RED:2failed,6passed,2warnings,exit1, both prefixed read cases.
- Applied runtime source:104passed,3warnings,exit0 in6.67s.
- Historical new tests before helper update:4failed,exit1.
- Historical JavaScript after finite inverse:21passed,0failed,exit0.
- Historical Python:15passed,13subtests passed,2warnings,exit0.
- Python compile and git diff whitespace checks pass.
- Removing exactly the approved eight lines restores every byte and complete
  AST of the original bridge file. Seven protected source paths are unchanged.

The runtime edit is exactly8added/0removed lines. Owner explicitly allowed
the narrow legacy-file exception from507to515physical lines. This does not
authorize unrelated refactoring.

## Historical source protection

The immutable151-source pin and existing fixtures/assertions are retained.
New fixture SHA256:
`293a7c99a89380afc238cf3fa783e55aed61b42c2a1ae58d09c0957fcfa5de8f`.
Both language helpers accept only the exact reviewed new chunk once and
invert it to the old chunk. Nine mutation classes cover method/path, actor
binding, numeric validation, query target, duplication, missing assignments
and detached anchors. Unrelated bytes and filenames remain protected.

## Current operations and original-feature comparison

Updated current operations: `TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`, top SubDub
wallet-identity section. Updated original/current comparison:
`TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`, matching top section.
Original feature requirements exist in
`docs/superpowers/plans/2026-11-30-subdub-realtime-recovery-handoff.md`,
RT-02/RT-03 and acceptance sections6–9; they remain unchanged.

The older operations text called stop diagnostics undeployed; PR849 now
proves delivery only. The next live attempt exposed admission, not ASR/TTS.
No250ms/quality/latency claim is inferred from a nonempty response or CI.

Tester session: `KIEM-THU/PHIEN-SUBDUB-WALLET-READ-IDENTITY-20261202.md`.
Its scope contains the eight wire contracts, historical guards and real
authenticated wallet/history/Start flow. Existing tester labels and issue
templates remain available; Issue675 is the single product tracker.

## Ordered delivery gates

1. Integrate already-deployed main c06f6376 and preserve all unrelated Voice
   source exactly. Resolve only documentation/CI overlaps, if any.
2. Verify the merged source, refresh measured Web provenance, verify it,
   and require complete CI on the pushed exact head.
3. Normal merge, exact-SHA Web-only deploy, independent runtime/source/service
   checks. Bot and worker remain6ee5eda3/917155b1.
4. Reopen normal authenticated Studio: verify wallet/history responses and
   displayed readiness. Do not publish identifiers or balance values.
5. Continue the same bounded NASA stop-diagnostics run only if admission
   actually succeeds. If another failure appears, preserve its first evidence
   and reopen the exact relevant spec; no blind provider retries.

## Status at this report

Main Voice release c06f6376 was integrated at41a60e89. Both documentation
sections were retained; all unrelated Voice/application runtime source is
byte-identical to current main. Fresh integrated checks:121Python cases,
13subtests,3dependency warnings,exit0;47Node cases,0failed/skip,exit0.
Measured Web provenance refreshed and verified ok=true; its exact critical
test passed. LF normalization avoided a spurious metadata-wide newline diff.
The final evidence commit records only the generated measured deltas.

Source/test support and pre-push documents are ready. No new PR, merge or
deploy has happened for this fix at this checkpoint.
LIVE_PASS=NO: the actual unpatched browser remains blocked at wallet readiness.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0 for this continuation.
Complete realtime quality/latency/controls/export/stability acceptance remains
open under the original goal.

