# Chuẩn hóa Auth continuation, provider surface & lifecycle (`4a` / `4b` / `4c`) — báo cáo trước phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=AUTH-LIFECYCLE-4ABC
BASE_SHA=70f6fe1293c958c48142959b5ba65cac3254c198
BRANCH=codex/auth-lifecycle-4abc
TRACKER=Issue689
STATUS=VERIFIED_LOCAL_PRE_PR
SPEC=docs/superpowers/specs/2026-12-10-auth-lifecycle-4abc.md

## Kết quả cho người sử dụng

Hoàn thiện trọn bộ 3 hạng mục xác thực & vòng đời phiên thuộc Batch 5 (`4a` / `4b` / `4c`):
- **`4a` Auth continuation (`copyfast_auth.py`, `app.py`, `portal-auth.js`, `portal.js`, `integration.js`)**:
  - `copyfast_auth._safe_oauth_return_path`: chặn ASCII control characters (`ord < 32` hoặc `127`), path segment `.` / `..`, và chuẩn hóa trailing slash để chặn vòng lặp `/api`, `/internal`, `/login`, `/register`, `/password-recovery`, `/onboarding`, `/admin/login`.
  - `app.py`: khi người dùng đã đăng nhập mở `/login` hoặc `/register`, redirect theo `copyfast_auth._safe_oauth_return_path(request.query_params.get("next"))` thay vì cứng `/dashboard`.
  - `portal-auth.js` & `portal.js` & `integration.js`: giữ `next` hợp lệ trên link OAuth (`?next=...`), tab chuyển `/login` <-> `/register`, và chuyển tiếp sau đăng ký `/login?registered=1&lang=...&next=...`, đồng thời giữ literal `?next=/dashboard` ở nhánh `next` rỗng và chặn mọi đích không an toàn.
- **`4b` Auth provider surface (`portal-auth.js`, `portal.js`)**:
  - Ràng buộc `enabled === true` nghiêm ngặt cho `google`, `apple`, `github` và `telegram` (OIDC), thêm bộ chữ thuần tự nhiên `VI/EN/ZH` (`githubTitle`, `githubLabel`, `telegramOidcTitle`, `telegramOidcLabel`).
  - Phân tách rõ nút **Telegram Login** (OIDC anchor) với nút **Đăng nhập bằng Telegram Bot** (`start-telegram-login`), và khóa có chủ đích nút Telegram Bot (`disabled aria-disabled="true"`) khi phản hồi `/auth/telegram/connection/status` trả `ready !== true`.
- **`4c` Session & draft lifecycle (`portal.js`, `integration.js`)**:
  - Thêm `customerTransientDraftSession`, `clearAllTransientFormDrafts()`, `synchronizeCustomerTransientDraftSession(context)` vào `portal.js` và nối `clearAllTransientFormDrafts()` vào `clearSessionScopedTransientDrafts()` của `integration.js`.
  - Đăng xuất hoặc đổi phiên Account A -> Account B xóa toàn bộ `transientFormDrafts` & `transientWorkspaceDraftIds` trên mọi route (bao gồm `/video/product`, `/image/resize`, `/voice/tts`, ...), đồng thời giữ nguyên rào chắn stale read/retry trên `/projects` (lỗi `500` hiển thị `data-state="guarded"`, không báo "Đã lưu" giả).

Phạm vi bất biến: giữ nguyên logic ví Xu / PayOS, ENV / secrets, Bot, SubDub extension, `.agents/state/*.yaml` và script/workflow CI (`scripts/ci/presentation-a.sh`, `scripts/ci/presentation-b.sh`, `.github/workflows/webapp-quality.yml`).

## Bằng chứng thực

| Cổng | Kết quả đo thực tế |
|---|---|
| Cú pháp JS & Python | `python -m compileall -q app.py copyfast_auth.py copyfast_pages.py tests` & `node --check` (`portal-features.js`, `portal-motion.js`, `portal.js`, `portal-theme.js`, `integration.js`, `portal-auth.js`, `service-worker.js`, `extensions/chrome-live-translate/*.js`) exit `0` |
| Unit / contract `4abc` mới | `tests/auth-lifecycle-4abc.test.mjs` (`6/6` PASS), `tests/test_auth_lifecycle_4abc.py` (`3/3` PASS), `tests/auth-lifecycle-4abc-history.test.mjs` (`2/2` PASS), `tests/test_auth_lifecycle_4abc_historical.py` (`6/6` PASS) |
| Chuỗi tương thích lịch sử & Presentation sweep (`run_ci_parallel_4abc.py`) | **`181 / 181` commands passed, `0` failed** (`1603.7s`: toàn bộ `presentation-a.sh`, `presentation-b.sh`, `webapp-presentation-partition.test.mjs`, `voice-*`, `4abc`, `test_extension_offscreen_reconnect.test.js`) |
| Shared contracts (`BOT_ROOT`) | `50/50` passed (`q0-l0`, `a0-admin`, `p5-p6`, `f0-q0`: `35/35`; `v0-video-shared-contracts.test.mjs` với `BOT_ROOT`: `15/15`) |
| Verify Web App (`run_verify_webapp_4abc.py`) | **`7/7` nhóm passed (`0` failed)**: `extension-js-check`, `realtime-node` (`111/111`), `realtime-py-matrix` (`22/22`), `realtime-py` (`176 passed, 13 subtests`), `route-engine-r37-r40` (`148 passed`), `composer-native` (`10 passed`), `critical-webapp-contracts` (`415 passed`) |
| Headless Chrome E2E cô lập (`qa_4abc_chrome.py`) | `4a`, `4b`, `4c` **đều `pass: true`** across `vi`/`en`/`zh`, `light`/`dark`, `390x844`/`1280x800`: `8` ảnh chụp (`4a-register-en-dark-1280.png`, `4a-registered-handoff-en-dark-1280.png`, `4a-login-zh-light-390.png`, `4b-disabled-bot-vi-light-390.png`, `4b-all-providers-vi-dark-1280.png`, `4b-all-providers-vi-light-1280.png`, `4c-account-b-clean-1280.png`, `4c-failed-projects-390.png`), `exceptions=0`, `unexpected_console_errors=0`, `overflow=0` |

## Ranh giới phát hành

- `PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0`
- `DEPLOY=NO; LIVE_PASS=NOT_TESTED` (mốc tài liệu trước push PR; sẽ cập nhật sau khi CI, squash merge, deploy VPS và kiểm live hoàn tất)
- `WHOLE_GOAL_COMPLETE=false`
