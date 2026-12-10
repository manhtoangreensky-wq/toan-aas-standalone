# SPEC `AUTH-LIFECYCLE-4ABC` — Auth Continuation (`4a`), Provider Surface (`4b`), Lifecycle (`4c`)

Đang đọc và áp dụng skill `owner-governed-codex` cho task này.

- **BASE SHA / Runtime**: `70f6fe1293c958c48142959b5ba65cac3254c198` (PR #878)
- **Branch**: `codex/auth-lifecycle-4abc`
- **Checklist targets**: `4a / Auth continuation`, `4b / Auth provider surface`, `4c / Lifecycle`

## 1. Confirmed Defects & Gaps Found on `70f6fe12`

### `4a / Auth continuation`
1. `static/portal/portal-auth.js` (the production bundle served exclusively on `/login` and `/register`):
   - `socialLogin()` hardcodes `href="/api/v1/auth/oauth/google/start?next=/dashboard"` and `href="/api/v1/auth/oauth/apple/start?next=/dashboard"`, dropping valid `?next=...` continuation targets.
   - `authSwitch` hardcodes `/login?lang=${locale}` and `/register?lang=${locale}`, dropping valid `?next=...` when switching tabs.
   - `submitAuth()` (`action === "auth-register"`) redirects to `/login?registered=1&lang=${locale}`, dropping valid `?next=...`.
2. `static/portal/portal.js` & `static/portal/integration.js` (secondary/fallback auth surface):
   - `renderAuth` `authSwitch` and `directSocialLogin` anchors drop valid `?next=...`.
   - `integration.js` `auth-register` drops valid `?next=...` (must retain exact fallback `\`/login?registered=1&lang=${publicAuthInterfaceLocale()}\`` when empty to preserve `test_portal_safety_contracts.py` & `test_public_auth_locale_contracts.py`).
3. `copyfast_auth.py` & `app.py`:
   - `_safe_oauth_return_path()` validates `/api/`, `/internal/`, `%`, scheme/netloc/fragment, and query locales, but does not explicitly reject auth/onboarding loop paths (`/login`, `/register`, `/password-recovery`, `/onboarding`, `/admin/login`), control characters, or `.` / `..` path segments.
   - `app.py` authenticated `GET /login?next=...` / `/register?next=...` always redirects to `/dashboard`, dropping valid `?next=...`.

### `4b / Auth provider surface`
1. `static/portal/portal-auth.js` fetches `/api/v1/auth/providers` (`apple`, `github`, `google`, `telegram` OIDC) and `/api/v1/auth/telegram/connection/status` (Bot 1-time code flow):
   - `socialLogin()` ignores server-enabled `github` and `telegram` (Telegram OIDC) providers and has no visual/label distinction between Telegram OIDC (`Telegram Login`) and Telegram Bot 1-time code login (`start-telegram-login`).
   - When `/auth/telegram/connection/status` resolves with `ready !== true`, the Telegram Bot button remains visually enabled until clicked rather than disabling truthfully (`disabled aria-disabled="true"`).
2. `static/portal/portal.js` `directSocialLogin` leaves the quick Telegram Bot button active even when `context.telegramConnection` explicitly reports `ready === false`.

### `4c / Lifecycle`
1. `static/portal/portal.js` `transientFormDrafts` & `transientWorkspaceDraftIds`:
   - `mountPortal()` clears session drafts on CSRF token change ONLY for Voice, Music, SubDub, and Image (`synchronize*WorkspaceDraftSession`), and `integration.js` `clearSessionScopedTransientDrafts()` only clears 7 explicit routes.
   - All other customer workspace routes (`/documents/*`, `/image/resize`, `/image/upscale`, `/image/background-cleanup`, `/image/brand-overlay`, `/image/storyboard-grid`, `/asset-vault`, `/support`, `/account`, `/chat`, etc.) retain Account A's unsent in-memory drafts across logout / Account B session replacement in `mountPortal()` / `clearSessionScopedTransientDrafts()`.
2. Multi-account / Stale response / Failed-read verification:
   - Require consolidated isolated test coverage across Node VM, FastAPI `TestClient`, and headless Chrome verifying: Account A -> logout / `401` expiry -> Account B isolation, stale async race discard (`isCurrent()`), and failed read never showing `"Đã lưu"` / success.

## 2. Minimal Target Design & Non-Regression Invariants

- Preserve exact `?next=/dashboard` literal in `portal.js` & `portal-auth.js` when no valid `next` query exists (`test_auth_provider_surface_contracts.py` compliant).
- Preserve pure natural customer text in `portal-auth.js` `const text = { ... }` (zero forbidden jargon for `public-auth-natural-copy.test.mjs`).
- Guard `typeof nextRoute === "function"` in `portal-auth.js` `submitAuth` `"auth-register"` branch so isolated `auth-register-feedback-locale.test.mjs` sandbox passes unchanged.
- Do NOT render literal `href="/api/v1/auth/oauth/{github,telegram}/start"` static strings that would trip `test_p0_webapp_web13_every_button_flow_matrix.py`; construct via helper `oauthStartHref(provider)`.
- Only disable Telegram Bot button in `portal-auth.js` AFTER `/auth/telegram/connection/status` has responded (`state.connectionLoaded && !(state.connection && state.connection.ready === true)`), and in `portal.js` ONLY when `context.telegramConnection && context.telegramConnection.ready === false` (keeping `_node_mount_auth({})` unchanged).
- Provide finite historical compatibility adapters (`AUTH-LIFECYCLE-4ABC`) cleanly chaining onto `auth-native-validation-historical.{mjs,py}` (for `portal-auth.js`) and `generic-flow-suggestions-confirm-historical.{mjs,py}` (for `portal.js` and `integration.js`).
- Keep `PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`, `PRODUCTION_DATA_WRITES=0`, zero Bot/extension/PayOS/ENV edits, zero edits to CI workflow or `presentation-{a,b}.sh`.
