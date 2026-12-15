# Step 6 Closure Batch 1 Spec — C05, C06-S2, Light/Dark WCAG Contrast & CJK Fallbacks

- **Spec ID**: `STEP6-CLOSURE-BATCH1`
- **Base SHA**: `e03b99899ad895900444c907151c996910c1aca2`
- **Scope Owner**: Single-agent owner-governed closure against [`2026-12-03-webapp-reconciled-uiux-checklist.md`](../plans/2026-12-03-webapp-reconciled-uiux-checklist.md) and [`2026-12-12-step6-evidence-reconciliation.md`](../plans/2026-12-12-step6-evidence-reconciliation.md).

## 1. Non-Overlapping Batch 1 Scope

1. **C05 — Voice Studio Cue-Sheet Stale Race & Overlapping Busy Fencing (`static/portal/integration.js`)**
   - Declare `voiceStudioCueSheetActionEpoch`, `voiceScriptCueBusyDepth`, and `OVERLAPPING_BUSY_ACTIONS = new Set(["voice-script-cue-sheet"])`.
   - Bump `voiceStudioCueSheetHydrationEpoch` at the start of both `hydrateVoiceStudioList()` and `hydrateVoiceVault()` so any cue-sheet response resolving after a list/detail rehydrate is fenced and dropped before `merge()` or `toast()`.
   - Fence `action === "voice-script-cue-sheet"` across `cueActionEpoch`, `cueDetailEpoch`, `cueSessionEpoch`, and `currentPortalPath() === route` while preserving `finally { setActionBusy(action, route, false); }` compatibility with `voice-studio-logout-currentness.test.mjs` and VM-safe guards for isolated unit harnesses.
   - Maintain per-route reference depth for overlapping cue-sheet actions in `setActionBusy()` so an earlier settling request never clears `aria-busy`/`disabled` while a newer cue-sheet request on the same route is still in flight.

2. **C06-S2 — Workspace Draft Write Ownership Across Route/Session/Overlap (`static/portal/integration.js`)**
   - Declare `workspaceDraftWriteEpoch` plus helpers `beginWorkspaceDraftWriteOwnership(expectedRoute)` and `workspaceDraftWriteIsCurrent(snapshot, allowRouteChange)`.
   - Apply post-`await` ownership checks on `workspace-draft-save`, `workspace-draft-update`, `workspace-draft-archive`, and `workspace-draft-attach` before library/project hydration, `pushState`, `merge()`, `toast()`, stale catch throws, and `setActionBusy(action, route, false)` cleanup, without altering existing `acknowledged` / `discardSubmission` semantics.

3. **C09 / C12 / C02 — Light & Dark WCAG AA Contrast, CJK Typography Fallback & Responsive Guard (`static/portal/portal-theme.css`)**
   - Appended scoped layer `/* STEP6-CLOSURE-20261215: verified light/dark contrast and CJK font fallbacks. */`:
     - Add cross-platform CJK font fallbacks (`"Noto Sans SC"`, `"PingFang SC"`, `"Microsoft YaHei"`, `"Hiragino Sans GB"`) on `:root, body`.
     - Light customer rail badges, `.portal-button--primary` (flat `var(--portal-action)` background + `var(--portal-on-action)` text), subtitles, muted field/draft copy, and `.portal-notice--info` contrast >= 4.5:1.
     - Dark customer rail `.portal-sidebar-create`, muted tokens (`--portal-dark-muted`), start-guide/command-center copy, and hover affordance contrast >= 4.5:1.
   - Verified zero WCAG contrast failures and zero horizontal overflow across Light & Dark themes and `390px`, `700px`, `701px`, and `1440px` viewports on `/`, `/login`, `/dashboard`, `/voice/tts`, `/voice-studio`, `/music/song`, and `/workspace`.

4. **Historical Compatibility Chain (`tests/fixtures/step6-closure-history.json`, `tests/helpers/step6_closure_historical.py`, `tests/helpers/step6-closure-historical.mjs`)**
   - Deterministic fail-closed historical adapter reverting Batch 1 (`static/portal/integration.js`, `static/portal/portal-theme.css`) and Batch 2 (`static/portal/portal-motion.js`) changes across `21` hunk records back to `e03b99899ad895900444c907151c996910c1aca2` in both LF and CRLF.

5. **Out-of-Scope / Genuine Blockers**
   - **Batch 2 (separate subsequent edit in `static/portal/portal-motion.js`)**: Motion `7a` (`.portal-workspace` scroll container on `/dashboard`) and Motion `7b` telemetry.
   - **Hardware/Credential/Config Blockers**: `C08` signed Admin live AC7, `C10` real Safari/iPhone/VoiceOver/NVDA testing, `C11` offline continuity while server `pwa_enabled=false`, and `C06-E1` 24h idle expiry on VPS without server clock mutation.
