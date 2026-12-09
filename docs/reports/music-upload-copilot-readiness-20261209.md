# Hoàn thiện `/music/upload` và Trợ lý Copilot khách hàng (`2c`) — báo cáo trước phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=MUSIC-UPLOAD-COPILOT-2C
BASE_SHA=282d00e4cb0b9552b4e09872b857354360ef66d9
BRANCH=codex/music-upload-copilot-2c
TRACKER=Issue689
STATUS=VERIFIED_LOCAL_PRE_PR
SPEC=docs/superpowers/specs/2026-12-09-music-upload-copilot.md

## Kết quả cho người sử dụng

Hoàn thiện đồng bộ câu chữ khách hàng `VI/EN/ZH`, loại bỏ khẳng định sai và đường dẫn chết cho hai bề mặt thuộc batch `2c`:
- **`/music/upload` (`Nhạc của tôi`)**: bổ sung `63` khóa `musicUploadUi.*` trong `static/portal/portal-i18n.js` và nối đầy đủ vào `static/portal/portal.js` (dòng trạng thái fallback/guarded/planning/ready, nhãn trường, thông báo bản nháp scalar, thông báo rào chắn quyền tải tệp). Giữ nguyên hành vi khóa input tệp khi upload chưa bật và cho phép lưu bản nháp scalar qua `/api/v1/workspace/drafts`.
- **Trợ lý Copilot (`#portal-copilot-drawer`)**: bổ sung `91` khóa `assistantReply.*` (`VI/EN/ZH`) và nối toàn bộ `renderCopilotHtml`, `8` nút chào mừng, `11` chip gợi ý và `18` nhánh trả lời trong `static/portal/portal.js`. Thay route chết `/music/direction` bằng các route thật `/music`, `/media-workspace/music-directions`, `/music/sfx`; thay `balanceXu.toLocaleString()` bằng `localizedNumber(balanceXu)`; loại bỏ các cam kết chưa xác thực về giá cố định/2x SubDub/provider/đồng bộ tự động và không tự chuyển trang cưỡng bức khi bấm chip.

Phạm vi bất biến: không sửa `copyfast_web_engine.py` (`music_upload` giữ `ENGINE_MODE_BOT_COMPANION`), không sửa `MUSIC_PRODUCT_ROUTES`, không sửa workflow/script CI (`presentation-a.sh`, `presentation-b.sh`, `.github/workflows/webapp-quality.yml`), không đụng SubDub extension hoặc `.agents/state/*.yaml`.

## Bằng chứng thực

| Cổng | Kết quả đo thực tế |
|---|---|
| Cú pháp JS & Python | `python -m compileall -q .` exit `0`; `node --check` trên `portal-features.js`, `portal-motion.js`, `portal.js`, `portal-theme.js`, `integration.js`, `portal-auth.js`, `service-worker.js` exit `0` |
| Node `2c`, Copilot, Media Studio & Feature Catalog (`8` file) | `tests/music-upload-copilot-2c.test.mjs`, `music-upload-copilot-history.test.mjs`, `customer-assistant-*.test.mjs` (4 file), `feature-catalog-dynamic-card-locale.test.mjs`, `media-studio-vietnamese-purity.test.mjs` → **57 passed, 0 failed** (`3999.86ms`) |
| Suite trình bày & historical toàn cục (`run_ci_parallel.py`) | Toàn bộ `presentation-a.sh`, `presentation-b.sh`, `webapp-presentation-partition.test.mjs`, header voice & `2c` → **177 / 177 commands passed, 0 failed** (`1773.4s`) |
| Python historical & auth contrast (`5` file) | `test_music_upload_copilot_historical.py`, `test_voice_upload_selection_historical.py`, `test_voice_studio_form_copy_historical.py`, `test_voice_studio_action_feedback_historical.py`, `test_auth_password_toggle_contrast.py` → **32 passed, 0 failed** |
| Shared contracts (`4` file không phụ thuộc Bot clone) | `q0-l0-shared-contracts`, `a0-admin-shared-contracts`, `p5-p6-shared-contracts`, `f0-q0-shared-contracts` → **35 passed, 0 failed** (`v0-video-shared-contracts.test.mjs` đòi hỏi Bot repo kề bên) |
| Playwright Chromium thật cô lập (`qa_2c_browser.mjs`) | **`ok: true`**: `12/12` tổ hợp `/music/upload` (`vi/en/zh` × `light/dark` × `1280/390`, `overflow=0`, `fileDisabled=true`), lưu bản nháp `POST /api/v1/workspace/drafts` HTTP `200` + thẻ `Draft · My music` trên `/workspace`; `3` locale × (`8` welcome actions + `11` chip + free-text fallback) `0` lỗi ngôn ngữ/khẳng định sai/tự chuyển trang; `21/21` route đích HTTP `200`; `consoleErrors=0`, `pageErrors=0`, `badResponses=0`, `blocked={}` |
| Kiểm tra chéo pytest (`9` file, `270` ca) | `test_portal_i18n_*`, `test_workspace_menu_portal_contracts`, `test_music_directions_portal_contracts`, `test_sfx_cue_sheet_portal_contracts`, `test_p0_media_operational_hubs_contracts`, `test_migration_audit`, và toàn bộ `7` ca CI của `test_copyfast_auth_api` ĐẠT (`266 passed`; `4` lỗi gồm `1` provenance trước refresh, `1` `os.chmod` POSIX `0o600` trên Windows, và `2` assertion `/studio`/`/calendar` cũ ngoài phạm vi CI của `test_copyfast_auth_api.py`) |

## Ranh giới phát hành

- `PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0`
- `DEPLOY=NO; LIVE_PASS=NOT_TESTED` (mốc tài liệu trước push PR; sẽ cập nhật sau khi CI, squash merge, deploy VPS và kiểm live hoàn tất)
- `WHOLE_GOAL_COMPLETE=false`
