# Responsive & Accessibility Audit Spec (`5a`)

## 1. Scope & Empirical Basis (HEAD `3cdbb6a8a86d644961468dcb860df3de16e443b6`)
Measured in real Headless Chrome CDP across viewports `320`, `375`, `390`, `414`, `768`, `1024`, `1280`, `1440`, `light` and `dark` themes, and locales `vi`, `en`, `zh`:

1. **Dark Landing Active Locale Contrast (`< 4.5:1` WCAG AA)**:
   - `.portal-landing-locale-link[aria-current="true"]` under `html[data-portal-theme="dark"]` uses `color: var(--portal-accent-deep)` (`#14b8a6`) on `var(--portal-light-accent-soft)` (`rgba(45, 212, 191, .12)` over `#1c2541`), measuring **`4.10–4.42:1`** across `vi`/`en`/`zh`.
   - Contrast must be raised to `>= 4.5:1` using the existing `R217-01` dark locale token pair (`background: var(--portal-teal-dark-soft); color: var(--portal-teal-dark-ink);`).
2. **Mobile Landing Brand Anchor Target Height (`38px < 44px` at `<= 420px`)**:
   - Under `@media (max-width: 420px)`, `.portal-landing-brand` shrinks `.portal-brand-mark` to `38x38` and hides `<small>`, collapsing the `<a class="portal-landing-brand">` tap target to `38px`.
   - Lift `.portal-landing-brand` at `@media (max-width: 420px)` to `min-height: 44px; align-items: center;`.
3. **Desktop Landing Header Nav Link Wrapping (`1440px` `vi`)**:
   - At `>= 1241px`, `.portal-landing-nav-links` wraps all 5 Vietnamese navigation links onto 2 lines (`42px` tall) because `.portal-landing-nav` (`gap: 24px`) and `.portal-landing-nav-actions` leave only `341px` for the links column.
   - Constrain desktop `@media (min-width: 1241px)` header gaps/padding and set `white-space: nowrap` on `.portal-landing-nav-links a` so links remain single-line with `0` horizontal overflow across `vi`/`en`/`zh`.
4. **`07B1` Scrollcontainers & Mobile `/dashboard` Double Vertical Scrollbar**:
   - Desktop (`1440px`) intentionally renders one right-edge vertical scrollcontainer (`.portal-workspace`, `height: 100dvh; overflow-y: auto;`) inside `.portal-shell:not(.portal-shell--auth):not(.portal-shell--landing)` (`overflow: hidden`) while `.portal-sidebar` scrolls independently on the left.
   - However, on `/dashboard` at `320px` and `390px`, `<span class="portal-sr-only">` / `<h2 class="portal-sr-only">` (`position: absolute` without explicit insets) escapes `position: static` `.portal-workspace` to `<html>`, inflating `documentElement.scrollHeight` (`1221` vs `700` at `320px`, `1050` vs `844` at `390px`) and creating an outer `<html>` scrollbar above the workspace scrollbar on the right edge.
   - Setting `position: relative` on `.portal-shell:not(.portal-shell--auth):not(.portal-shell--landing) .portal-workspace` establishes a containing block inside `.portal-workspace`, eliminating the extra `<html>` scrollbar (`html.scrollHeight === viewportHeight`) while preserving single `.portal-workspace` scrolling.
5. **Account Dropdown Contrast (`#f87171` on `#ffffff` = `2.69:1` Light) & Touch Target (`40–41px < 44px`) + `kbd` Wrap**:
   - In light theme, `.portal-user-dropdown-logout` inherits `#f87171` on `#ffffff` (`2.69:1 < 4.5`) and measures `40–41px` height (`< 44px`); `.portal-user-dropdown-item:hover` inherits `#5eead4` on `#ffffff` (`1.45:1 < 4.5`).
   - Normalize `.portal-user-dropdown-item` and `.portal-user-dropdown-logout` inside `.portal-shell` to `min-height: 44px`, token-driven hover/focus-visible colors (`--portal-control-hover`, `--portal-ink`, `--portal-danger`), and `2px` `--portal-focus` focus ring; keep `.portal-header-actions .portal-command-trigger kbd` single-line (`white-space: nowrap; flex-shrink: 0;`).

## 2. Owned Files & Non-Regression Contract
- Runtime edit is strictly confined to `static/portal/portal-theme.css` (`R218-5A` trailing block).
- Finite historical inverse adapter (`tests/helpers/responsive-a11y-5a-historical.mjs` & `tests/helpers/responsive_a11y_5a_historical.py`) chains cleanly ahead of `musicPresetCueHistoricalSource` / `music_preset_cue_historical_source` in `tests/helpers/auth-toggle-contrast-historical.{mjs,py}`, preserving byte-exact historical baselines for all existing CSS suites without modifying any protected runtime or CI workflow files.
- Protected invariants preserved: zero changes to Bot repo, SubDub Chrome extension, wallet/PayOS/pricing, ENV/secrets, `.github/workflows/webapp-quality.yml`, `scripts/ci/presentation-{a,b}.sh`, or prior UI blocks in `portal.css` / `portal-theme.css`.
