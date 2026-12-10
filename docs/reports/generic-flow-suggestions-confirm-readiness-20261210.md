# Chuẩn hóa Generic flow, suggestions & confirm/tracking (`3a` / `3b` / `3c`) — báo cáo trước phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC
BASE_SHA=9426407e23116ff9159b6ffa881d194ef348e348
BRANCH=codex/generic-flow-suggestions-confirm-3abc
TRACKER=Issue689
STATUS=VERIFIED_LOCAL_PRE_PR
SPEC=docs/superpowers/specs/2026-12-10-generic-flow-suggestions-confirm.md

## Kết quả cho người sử dụng

Hoàn thiện đồng bộ câu chữ khách hàng `VI/EN/ZH` và hành vi phản hồi lỗi cho ba nhóm phụ thuộc thuộc batch `3a` / `3b` / `3c`:
- **Bảng khóa `genericUi.*` (`static/portal/portal-i18n.js`)**: bổ sung `197` khóa `VI/EN/ZH` (`GENERIC_UI_COPY_ROWS`) đặt ngay sau `chrome.utilities` (trước `verifyEqualKeysets()`), giữ nguyên vẹn các khối hậu ảnh `docTranslate` / `docConvert` / `verifyEqualKeysets()` / `deepFreeze(MESSAGES)` và sạch thuật ngữ kỹ thuật nội bộ.
- **Generic flow/payload, suggestions & confirm/tracking (`static/portal/portal.js`)**: nối `uiText("genericUi.*", ...)` vào `statusMessage`, `renderNotes`, `renderFormCard`, `resultLabel`, `renderCanonicalValue`, `canonicalDraftActions`, `renderCanonicalSuggestions`, `renderCanonicalFlow`, `renderFeatureTracking`, `renderFeatureBotHandoff`, `renderWorkspace`, `copyCanonicalDraftText`, `applyCanonicalDraftToForm`, `dispatchAction`; bảo toàn literal fallback cho contract an toàn hiện hữu và giữ nguyên `preserveLegacyNotes` / `preserveLegacyReadOnly` ở các route tài liệu/ảnh/catalog được bảo vệ.
- **Mức cảnh báo lỗi khi confirm thất bại (`static/portal/integration.js`)**: tách rõ `severity = "error"` khi `result.status` thuộc `["failed", "failed_no_charge", "error", "guarded"]`, bổ sung `GENERIC_FEATURE_FEEDBACK_KEYS` và `genericFeatureFeedbackText` cho phản hồi `feature-draft` / `feature-estimate` / `feature-confirm`.

Phạm vi bất biến: không sửa `app.py`, `copyfast_web_engine.py`, logic ví Xu / PayOS, ENV / secrets, SubDub extension, `.agents/state/*.yaml` hoặc script/workflow CI (`scripts/ci/presentation-a.sh`, `scripts/ci/presentation-b.sh`, `.github/workflows/webapp-quality.yml`).

## Bằng chứng thực

| Cổng | Kết quả đo thực tế |
|---|---|
| Cú pháp JS & Python | `python -m compileall -q .` exit `0`; `node --check` trên `portal-features.js`, `portal-motion.js`, `portal.js`, `portal-theme.js`, `integration.js`, `portal-auth.js`, `portal-i18n.js`, `service-worker.js` exit `0` |
| Sweep trình bày & historical toàn cục (`run_ci_parallel_3abc.py`) | Toàn bộ `presentation-a.sh`, `presentation-b.sh`, `webapp-presentation-partition.test.mjs`, voice form, `2c` và `3abc` → **`179 / 179` commands passed, `0` failed** (`2371.2s`) |
| Critical Web App CI contracts (`39` selector/module) | `test_teal_cyan_ui_foundation_contracts.py`, `test_copyfast_auth_api.py` (7 CI auth tests), `test_account_security_*`, `test_data_controls_*`, `test_interface_locale_*`, `test_pwa_*`, `test_landing_*` → **`356 passed, 0 failed`** (`103.89s`) |
| Route Engine, Safety & R37–R40 CI gate (`11` file) | `test_route_engine*`, `test_public_sale_pricing_projection_contracts`, `test_bridge_runtime_hardening`, `test_webapp_r37`..`r40`, `test_copyfast_image_prompt_composer` → **`158 passed, 0 failed`** (`37.44s`) |
| Realtime, Auth throttle & Bridge wallet identity (`18` file) | `test_copyfast_auth_durable_throttle` + `14` suite `test_realtime_*` → **`160 passed, 0 failed`** (`8.50s`); `test_bridge_wallet_read_identity*` + `test_auth_password_toggle_contrast` → **`16 passed, 9 subtests passed`** (`2.09s`) |
| Isolated i18n, portal & realtime wallet (`11` file) | `test_generic_flow_suggestions_confirm_historical`, `test_customer_interface_locale_purity_001_contracts`, `test_workspace_menu/music_directions/sfx_cue_sheet/p0_media_operational_hubs_contracts`, `test_portal_i18n_*` → **`54 passed`**; `test_realtime_wallet_readiness` riêng tiến trình → **`8 passed`**; `test_realtime_wallet_readiness_history` + `test_p0_realtime_translate_acceptance_matrix` → **`24 passed, 4 subtests passed`** |
| Node shared, Copilot, reconnect & `3abc` (`17` file) | `q0-l0`/`a0-admin`/`p5-p6`/`f0-q0` shared contracts, `test_extension_offscreen_reconnect`, `feature-catalog-dynamic-card-locale`, `media-studio-vietnamese-purity`, `customer-assistant-*` (4 file), `3abc` (2 file), `realtime-*-history` (4 file) → **`110 passed, 0 failed`** (`3.74s`) |
| Headless Chrome E2E cô lập (`qa_3abc_browser.py`) | **`ok: true`**: `9/9` route (`/video/product`, `/subtitle`, `/caption` × `vi/light/1280`, `en/dark/1280`, `zh/light/390`), `3/3` luồng tương tác (`draft` → HTML escape → `apply-canonical-draft` → `estimate` → `feature-confirm` `failed_no_charge` error alert toast `.portal-toast--warning[role="alert"]` + chặn `/jobs/job-bad` → `queued` `/jobs/job-99`); `consoleErrors=0`, `pageErrors=0`, `badResponses=0`, `failedRequests=0` |

## Ranh giới phát hành

- `PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0`
- `DEPLOY=NO; LIVE_PASS=NOT_TESTED` (mốc tài liệu trước push PR; sẽ cập nhật sau khi CI, squash merge, deploy VPS và kiểm live hoàn tất)
- `WHOLE_GOAL_COMPLETE=false`
