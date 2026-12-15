# Step 6 Closure Readiness Report — 2026-12-15

- **Branch**: `codex/step6-closure-20261215` (Base `e03b99899ad895900444c907151c996910c1aca2`)
- **Owner Scope**: Batch 1 (`C05`, `C06-S2`, `C09`/`C12`/`C02` Light/Dark WCAG & CJK fallback) -> Batch 2 (`Motion 7a` & `Motion 7b`) -> Batch 3 (`C14` docs/checklist/provenance reconciliation).
- **Non-goals / Unchanged Boundaries**: Bot repo (`D:\TOANAAS\bot telegram`), SubDub extension, wallet/PayOS/pricing, route-engine, auth backend, ENV/secrets, and production DB remain untouched (`PROVIDER_CALLS=0; WALLET_MUTATIONS=0`).

## 1. Verified Code Changes & Historical Adapters

1. **Batch 1 — `static/portal/integration.js`**
   - **C05 Cue-Sheet Stale Race & Overlap**: Added `voiceStudioCueSheetActionEpoch`, `voiceScriptCueBusyDepth`, `OVERLAPPING_BUSY_ACTIONS = new Set(["voice-script-cue-sheet"])`, VM-safe rehydrate bumps in `hydrateVoiceStudio()` & `hydrateVoiceVault()`, and stale-action ownership checks inside `action === "voice-script-cue-sheet"` while preserving `voice-studio-logout-currentness.test.mjs` and `voice-studio-cue-current-feedback.test.mjs` contracts.
   - **C06 S2 Write Ownership**: Added `workspaceDraftWriteEpoch`, `beginWorkspaceDraftWriteOwnership(expectedRoute)`, `workspaceDraftWriteIsCurrent(snapshot, allowRouteChange)`, and `pushedProjectRoute` guard across `workspace-draft-save`, `workspace-draft-update`, `workspace-draft-archive`, and `workspace-draft-attach`.

2. **Batch 1 — `static/portal/portal-theme.css`**
   - Added CJK fallback font stack (`"Noto Sans SC", "PingFang SC", "Microsoft YaHei", "Hiragino Sans GB"`) on `:root, body`.
   - Fixed Light & Dark customer shell WCAG AA contrast overrides (`--portal-dark-muted`, `--portal-dark-action`, `--portal-on-action` flat CTA button, rail badges, subtitles, checkboxes, `.portal-empty`, `.portal-notice--info`, dashboard start-guide/command-center copy).

3. **Batch 1 + Batch 2 — Historical Compatibility Chain**
   - `tests/fixtures/step6-closure-history.json` (`21` hunk records across `integration.js`, `portal-theme.css`, and `portal-motion.js`, exact LF/CRLF roundtrip to `e03b99899ad895900444c907151c996910c1aca2`), `tests/helpers/step6_closure_historical.py`, `tests/helpers/step6-closure-historical.mjs`, wired across downstream historical helpers/tests (`legal-privacy-clarity-6b`, `voice-script-history`, `voice-speed-preset-display`, etc.).

4. **Batch 2 — `static/portal/portal-motion.js` (`Motion 7a` & `7b`)**
   - Added `.portal-workspace` scroll container fallback listener (`workspaceScroller.addEventListener("scroll", scheduleViewportFallback, { passive: true })` with paired cleanup) in `mountWorkspace(root)`.
   - Completed bounded reveal on remaining `pendingTargets` at `WORKSPACE_REVEAL_FALLBACK_MS` (`900ms`) so dashboard motion sections never remain stuck at `opacity: 0.12`.

## 2. Empirical Test & Telemetry Receipts (Pre-CI Local Verified)

| Suite / Check | Scope | Result |
|---|---|---|
| `node --test tests/step6-closure-historical.test.mjs tests/step6-closure-c05-c06-races.test.mjs ...` | Batch 1 VM race ownership, LF/CRLF roundtrip, CI presentation chain (`162 Node` + `648 Node explicit`) | **PASS (`0` fail)** |
| `pytest` explicit presentation (`19` suites) & Batch 1 (`tests/test_step6_closure_historical.py`, theme/portal contracts) | Historical chain + CSS/Portal contracts (`822 Py` + `207 Py`) | **PASS (`0` fail)** |
| `tests/test_step6_closure_chrome_gates.py` (Headless Chrome CDP) | Live `app:app`: `C06 P0/O2/S2`, `C05` cue-sheet stale rehydrate, Light/Dark WCAG (`0` violations), `0` overflow across `390/700/701/1440px`, CJK font fallback, `0` console exceptions | **PASS (`1 passed in 26.07s`)** |
| `tests/test_step6_motion_7a_7b.py` + Motion Node/Py suites (`29 Node`, `35 Py`) | `.portal-workspace` scroll reveal (`pendingAfterScroll=0`), settled dashboard (`dimCount=0, targetCount=3`), dynamic `prefers-reduced-motion` cleanup (`leftover=0`), rapid nav/ViewTransition (`0` errors). Telemetry: Landing `CLS=0.0001`, `LCP=1096ms`, `INP=34ms`, `FPS=62`, `longtasks=1`, micro `160ms`/`220ms`; Dashboard `CLS=0`, `LCP=328ms`, `longtasks=0` | **PASS (`35/35 Py`, `29/29 Node`)** |

## 3. Genuine Out-of-Scope / Environment Blockers (C14 Honest Disposition)

- **C08 (Signed Admin Live AC7)**: Cannot execute live production admin login/360 mutation in headless CI without admin production credentials (`BLOCKED_CREDS_NO_PROD_WRITE`).
- **C10 (Real Apple Safari / iOS / Screenreader Hardware)**: Verified in desktop/mobile Chrome CDP emulation only; physical iOS Safari, NVDA, and VoiceOver hardware remain `NOT_TESTED_HARDWARE`.
- **C11 (Production PWA Offline)**: `WEBAPP_PWA_ENABLED=false` by production safety policy; live full offline cache stays disabled by config (`BLOCKED_FLAG_FALSE`).
- **C06-E1 (24h Server Idle Expiry on VPS)**: Requires 24h idle wait on live VPS without clock tampering (`UNVERIFIED_LIVE_IDLE`).
