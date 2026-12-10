Đang đọc và áp dụng skill owner-governed-codex cho task này.

# Báo cáo phát hành — Batch 4 (`3a` + `3b` + `3c` / `GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC`)

- **Ngày phát hành**: `2026-12-10`
- **Pull Request**: `#878` (`codex/generic-flow-suggestions-confirm-3abc` -> `main`, squash-merged)
- **Source HEAD**: `ced16f53438be98029bff521e26df9c6f8e0b729` (`COMMIT_1` = `13fb06270742638e65674ff5eb52534a3be2612d`)
- **Merge Commit / Runtime SHA**: `70f6fe1293c958c48142959b5ba65cac3254c198`
- **Chứng thực GitHub**:
  - Issue `#689` comment: `https://github.com/manhtoangreensky-wq/toan-aas-standalone/issues/689#issuecomment-7572643175`
  - PR `#878` comment: `https://github.com/manhtoangreensky-wq/toan-aas-standalone/pull/878#issuecomment-7572643713`
- **GitHub Actions**:
  - PR CI Run `48443836630`: PASS `4/4` (`Presentation regressions (a)` 30m35s, `Presentation regressions (b)` 28m33s, `Verify Web App` 4m31s, `Authenticated WebApp QA (R217-11)` 3m59s; `456/456` route matrix `True`; artifact `570/570` PNG hợp lệ: `456` auth QA + `114` browser evidence, `BAD_PNGS=0`).
  - Main CI Run `48449491874`: PASS `4/4` (`Presentation regressions (a)` 29m30s, `Presentation regressions (b)` 26m38s, `Verify Web App` 4m26s, `Authenticated WebApp QA (R217-11)` 5m14s).
  - VPS Deploy Run `48454850218`: `SUCCESS` (`deploy_web` 1m5s).
- **Xác minh thực tế trên VPS (`tg.toanaas.vn`) & Public HTTPS (`https://app.toanaas.vn`)**:
  - `/opt/toanaas/webapp` `HEAD = 70f6fe1293c958c48142959b5ba65cac3254c198`
  - `sha256(static/portal/portal.js) = f20ea358e90bb9666bf3e104a2d305117dafb3557f36d00df6568201876fa551` (`4586953` bytes) — khớp byte-for-byte với public HTTPS.
  - `sha256(static/portal/portal-i18n.js) = 9853fe987fcab5ef39c38933e72aab339bf0a49a2984786da0803f19eccc4478` (`2893886` bytes) — khớp byte-for-byte với public HTTPS.
  - `sha256(static/portal/integration.js) = edcde4cb0dad88fbfe16b9a1bee01ddd46e23678d5c1fa6ccce3f416615786a0` (`2542783` bytes) — khớp byte-for-byte với public HTTPS.
  - Services: `toanaas-bot.service` (`active (running)`, PID `3871511`), `toanaas-web.service` (`active (running)`, PID `253789`), `nginx.service` (`active (running)`, PID `901`), `/health` HTTP `200`.
  - Public `https://app.toanaas.vn`: `/health`, `/video/product`, `/subtitle`, `/caption`, `/service-worker.js` HTTP `200`; Chrome ẩn danh điều hướng sang `/login?next=...` (`0` console/page/HTTP errors).
- **Kiểm thử cục bộ & trình duyệt cô lập**:
  - `179/179` sweep (`presentation-a/b`, `partition`, `voice-form`, `2c`, `3abc`), `356/356` critical Web App CI contracts, `158/158` `route-engine` & `R37-R40`, `160/160` realtime & auth throttle, `16/16` bridge identity & contrast, `110/110` Node shared/3abc/reconnect, `54/54` + `8/8` + `24/24` isolated i18n/portal/realtime, `110/110` `test_migration_audit.py`, `32 passed / 1 deselected (Windows 0o600)` `test_p0_05d_tester_workspace.py`, Headless Chrome E2E cô lập (`qa_3abc_browser.py`: `ok: true`, `9/9` route, `3/3` luồng `vi/en/zh` `/video/product`).
  - Ràng buộc bất biến: `PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0`.
