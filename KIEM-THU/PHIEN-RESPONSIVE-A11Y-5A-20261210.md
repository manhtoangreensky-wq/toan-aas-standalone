# Phiên kiểm thử Responsive & Accessibility (`5a`)

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ID=RESPONSIVE-A11Y-5A
BASE_SHA=3cdbb6a8a86d644961468dcb860df3de16e443b6
BRANCH=codex/responsive-a11y-5a
TRACKER=Issue689
STATUS=VERIFIED_LOCAL_PRE_PR
SPEC=docs/superpowers/specs/2026-12-10-responsive-a11y-5a.md

| Case | Kết quả bắt buộc | Bằng chứng hiện hành |
|---|---|---|
| RA5A-01 | Dark landing active/hover/focus locale chip `.portal-landing-locale-link` dùng `--portal-teal-dark-ink` trên `--portal-teal-dark-soft` đạt tương phản WCAG AA (`>= 4.5:1`) ở `VI/EN/ZH`, mọi viewport | Chrome CDP `task-123265` (`LANDING_FAIL_COUNT=0` trên 54 tổ hợp `320/375/390/414/768/1024/1241/1280/1440` × `vi/en/zh` × `light/dark`) + `tests/responsive-a11y-5a.test.mjs` |
| RA5A-02 | Mobile (`<= 420px`) `.portal-landing-brand` đạt `min-height: 44px`; desktop (`>= 1241px`) `.portal-landing-nav-links` giữ single-line (`white-space: nowrap`), `0` wrap và `0` tràn ngang; PWA `beforeinstallprompt` đặt inline đúng vị trí trên Landing | Chrome CDP `task-123265` (`smallMobile: []`, `navWrapped: []`, `ovf: false`, `PWA fabExists=true inlineClass=true h=44 rootOvf=false` ở `320` & `1440`) + `tests/pwa-landing-install-placement.test.mjs` |
| RA5A-03 | `07B1` & `.portal-workspace`: thiết lập `position: relative` trên `.portal-shell:not(.portal-shell--auth):not(.portal-shell--landing) .portal-workspace` để khóa `.portal-sr-only`, triệt tiêu thanh cuộn dọc `<html>` thứ 2 trên mobile `/dashboard` (`1221 -> 700` ở `320`, `1050 -> 844` ở `390`) và giữ 1 vùng cuộn phải duy nhất ở desktop; `kbd` nút tìm giữ 1 dòng | Chrome CDP `task-123265` (`htmlScrollH === vh` mọi route, `rightScrolls.length <= 1`, `kbdWrap=false`, inspect `landing-dark-1440.png`, `landing-dark-320.png`, `dashboard-dark-320.png`, `music_sfx-library-dark-1440.png`) |
| RA5A-04 | Dropdown Tài khoản (`[data-portal-action="toggle-user-dropdown"]` & `[data-portal-user-dropdown]`): mọi mục & `.portal-user-dropdown-logout` đạt `min-height: 44px`, sửa tương phản light `#f87171` (`2.69:1` -> `6.47:1` qua `--portal-danger`) và hover light `#5eead4` (`1.45:1` -> `--portal-ink` trên `--portal-control-hover`, `12.35:1`), dark `7.69–13.90:1`, phím Enter/Space mở & Escape đóng trả focus trigger; Admin `/admin*` đạt `0` lỗi | Chrome CDP `task-123265` (`DROPDOWN_FAIL_COUNT=0`, `KBD` Enter/Escape PASS, `dropdown-light-390.png` kiểm tra trực quan, Admin `/admin`, `/admin/customers`, `/admin/operations` `0` lỗi) + `tests/customer-account-dropdown-keyboard.test.mjs` |
| RA5A-05H | Adapter lịch sử `tests/helpers/responsive-a11y-5a-historical.{mjs,py}` (`tests/fixtures/responsive-a11y-5a-history.json`, LF SHA-256 `7dab60126c0a4a5054b268c90d1749b842bc856fda511edcc10fd43086a3dae0`) nối trước `musicPresetCueHistoricalSource` trong `auth-toggle-contrast-historical.{mjs,py}`, bảo toàn tiền-cổng `document-translation-history-pressure` và toàn bộ chuỗi CSS lịch sử | `116/116` Node (`responsive-a11y-5a*`, `auth-toggle-contrast-history`, `document-translation-history-pressure`) + `124/124` Python + `7/7` nhóm `Verify Web App` (`418` critical + `148` route-engine + `176+22+111` realtime + `10` composer) + `181/183` + `2/2` fixed re-verify |
| RA5A-06 | Giữ nguyên boundary (`PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`, `PRODUCTION_DATA_WRITES=0`), không sửa `portal.css`, `portal.js`, Bot, SubDub, ví Xu/PayOS, ENV hay CI script; PR CI / merge / deploy VPS / live check | Theo dõi sau khi mở PR trên `manhtoangreensky-wq/toan-aas-standalone` |
