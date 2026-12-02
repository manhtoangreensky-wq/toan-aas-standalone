# SubDub canonical wallet read identity — implementation plan

> Execution: Codex coordinates the already-authorized Antigravity work, independently reviews/tests it, then performs the Owner-authorized sequential PR, merge, deploy and live verification. No extra parallel worker.

**Goal:** The actual signed-in SubDub account can read its canonical wallet through the existing authenticated bridge, so the original realtime acceptance can continue.

**Architecture:** Normalize only the supported numeric `telegram-` alias on matching-identity GET wallet/history requests before HMAC construction. Keep request targets mismatched when they were mismatched, preserve caller params, and leave writes and other routes unchanged.

**Stack:** Existing FastAPI/Python, httpx bridge, pytest, normal Chrome via already-installed Playwright Core. No package installation.

**Spec:** Existing Issue675 and the RT-ADMISSION-PREFIX scope amendment, comment7340750119. Original realtime acceptance remains in `2026-11-30-subdub-realtime-recovery-handoff.md`.

## Source and empirical baseline

- Product/repo: TOAN AAS realtime SubDub / `manhtoangreensky-wq/toan-aas-standalone`.
- Branch: `codex/subdub-wallet-read-identity-20261202`.
- BASE: `01566a7e26dd866db9dbf4ac54d90ca4d245b12c`.
- Normal browser Start at09:03:09Z: wallet CORE_BRIDGE_UNAUTHORIZED; zero create-session POSTs and WebSockets.
- Exact-account read-only loopback at09:12:03Z: prefixed actor401/SIGNATURE_INVALID; normalized same identity200/oktrue. No credentials, identifiers or amounts published.
- Existing bridge/wallet checks:96passed,3dependency warnings, exit0.
- New wire-contract checks on unchanged production source:2failed,6passed,2dependency warnings, exit1. Failures are the two prefixed wallet/history cases.
- `copyfast_bridge.py` is507 physical lines before this task. Existing500-line rule is a gate: prepare the exact minimal patch for review before any exception request; no production source edit has occurred.

## Constraints

- No ENV, credential, account linkage, role, ledger, pricing, wallet-write, Bot, worker or engine changes.
- One actual defect, no unrelated refactor or source-layout compression to game line limits.
- Preserve HMAC verification, actor/target binding, per-attempt nonce, retries and sanitization.
- No paid/provider job until real admission succeeds; native capture consent remains a distinct browser permission step.
- PR849 remains delivered but its full live stop-path behavior is unaccepted.

## Ordered steps

- [x] Observe normal browser failure and fail-closed Start, save screenshot and request counts.
- [x] Match the current session read-only and isolate its representation mismatch.
- [x] Establish clean exact BASE and preserve previous work.
- [x] Run existing96-case baseline.
- [x] Obtain Antigravity's new tests and observe the intended two RED failures.
- [x] Tighten the mismatch preservation control; exact unchanged actor/query and ACTOR_ID_MISMATCH are required.
- [x] Obtain Antigravity's eight-line exact source proposal.
- [x] Independently verify the in-memory proposal:104passed,4warnings,exit0; source hash unchanged. This is proposal evidence, not applied-file or live proof.
- [x] Owner resolved the narrow507→515line exception: “xử lý trong goal miễn xử lý đúng trọng tâm là được”.
- [x] Apply only the accepted eight-line source patch; physical group104passed/3warnings, exit0. Protected source remains otherwise unchanged.
- [x] Finite historical inverse and nine mutation classes accepted in both languages; immutable151-source assertion/fixture unchanged. JavaScript21passed; Python15passed/13subtests.
- [x] Register the new tests in CI, refresh/verify measured provenance, update operations/feature comparison and make the Tester session READY.
- [x] Integrate main c06f6376 at41a60e89; preserve unrelated runtime source. Fresh121Python/13subtests and47Node cases pass; migration critical test passes.
- [ ] Commit/push the exact accepted change, open one PR and require complete CI on its actual head.
- [ ] Normal merge and exact-SHA Web-only deploy; independently check revision, source, services and health.
- [ ] In the same normal signed-in browser, verify wallet GET, wallet/history and Start behavior. Record actual request responses and UI; a200 response alone does not prove translation output.
- [ ] Resume the bounded NASA stop-diagnosis run only after this admission prerequisite is accepted.
- [ ] Publish final evidence on Issue675; original complete realtime acceptance stays open until its own requirements pass.

## Verification commands

```powershell
& 'D:\TOANAAS\standalone-tmp-venv\Scripts\python.exe' -m pytest -q tests/test_bridge_wallet_read_identity.py
& 'D:\TOANAAS\standalone-tmp-venv\Scripts\python.exe' -m pytest -q tests/test_copyfast_bridge.py tests/test_copyfast_bridge_loopback_base_url.py tests/test_bridge_runtime_hardening.py tests/test_realtime_wallet_readiness.py
git diff --check
```

Expected after accepted implementation:8new cases and the96-case group pass with zero failures. Dependency warnings remain separately reported. The exact-head CI and live browser gate are additional requirements.

