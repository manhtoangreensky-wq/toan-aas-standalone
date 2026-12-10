Đang đọc và áp dụng skill owner-governed-codex cho task này.

# Báo cáo sẵn sàng trước PR — Batch 6 (`5a` / `RESPONSIVE-A11Y-5A`)

- **SPEC_ID**: `RESPONSIVE-A11Y-5A`
- **Nhánh**: `codex/responsive-a11y-5a` (từ `main` = `3cdbb6a8a86d644961468dcb860df3de16e443b6`)
- **Đặc tả**: [2026-12-10-responsive-a11y-5a.md](file:///C:/Users/toann/.codex/worktrees/locale-release-proof/_webapp-r218-voice/docs/superpowers/specs/2026-12-10-responsive-a11y-5a.md)
- **Phiên Tester**: [PHIEN-RESPONSIVE-A11Y-5A-20261210.md](file:///C:/Users/toann/.codex/worktrees/locale-release-proof/_webapp-r218-voice/KIEM-THU/PHIEN-RESPONSIVE-A11Y-5A-20261210.md)
- **Thay đổi mã chạy**: Chỉ [portal-theme.css](file:///C:/Users/toann/.codex/worktrees/locale-release-proof/_webapp-r218-voice/static/portal/portal-theme.css) (`+57/-0` dòng khối `R218-5A`).
- **Kết quả đo thực nghiệm Chrome CDP (`task-123265`)**:
  - Public Landing `/welcome` across `320/375/390/414/768/1024/1241/1280/1440` × `vi/en/zh` × `light/dark`: `LANDING_FAIL_COUNT=0` (đã khắc phục active dark locale contrast `4.10–4.42 -> >= 4.5` qua `--portal-teal-dark-ink`/`--portal-teal-dark-soft`, mobile `<= 420px` `.portal-landing-brand` `38px -> 44px`, desktop `>= 1241px` `.portal-landing-nav-links` `white-space: nowrap`, `0` overflow).
  - PWA inline trên `/welcome`: `fabExists=true`, `inlineClass=true`, `h=44`, `rootOvf=false` ở `320` và `1440`.
  - Scrollcontainers (`07B1`) & Customer (`/dashboard`, `/music/sfx-library`, `/music/library`, `/video/product`, `/account`): `position: relative` trên `.portal-workspace` triệt tiêu thanh cuộn dọc `<html>` thứ 2 ở `/dashboard` mobile (`1221 -> 700` tại `320px`, `1050 -> 844` tại `390px`), `rightScrolls.length <= 1` ở mọi màn hình, `.portal-command-trigger kbd` giữ 1 dòng (`kbdWrap=false`).
  - Account Dropdown & Bàn phím: `DROPDOWN_FAIL_COUNT=0` (`55px`/`44px`, contrast light `6.47–12.35:1` / dark `7.69–13.90:1`, khắc phục logout `2.69:1` `#f87171` & hover `#5eead4`); Enter/Space mở, Escape đóng và trả focus trigger; Admin `/admin`, `/admin/customers`, `/admin/operations` (`320/390/768/1440` sáng/tối) `0` lỗi; `ERRORS=[]`.
- **Kiểm thử tự động cục bộ**:
  - `node --test tests/responsive-a11y-5a.test.mjs tests/responsive-a11y-5a-history.test.mjs tests/auth-toggle-contrast-history.test.mjs tests/document-translation-history-pressure.test.mjs`: `116/116` PASS.
  - `pytest` (`test_responsive_a11y_5a.py`, `test_responsive_a11y_5a_historical.py`, `test_auth_toggle_contrast_historical.py`, `test_document_translation_copy_historical.py`): `124 passed`.
  - `Verify Web App` (`7/7` nhóm, `task-123337`): `extension-js-check` PASS, `realtime-node` `111/111`, `realtime-py-matrix` `22/22`, `realtime-py` `176 + 13 subtests`, `route-engine-r37-r40` `148 passed`, `composer-native` `10 passed`, `critical-webapp-contracts` `418 passed`.
  - Chạy song song toàn bộ CI (`task-123376`): `181/183` đạt ngay, 2 ca `pres-a:L42`/`L43` đã sửa tại helper lịch sử `5a` và xác nhận đạt `116/116` + `124/124`; chuẩn bị chạy quét lại toàn bộ trước khi commit/PR.
- **Boundary**: `PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0; WHOLE_GOAL_COMPLETE=false`.
