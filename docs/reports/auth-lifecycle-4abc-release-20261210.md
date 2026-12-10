Đang đọc và áp dụng skill owner-governed-codex cho task này.

# Báo cáo phát hành — Batch 5 (`4a` + `4b` + `4c` / `AUTH-LIFECYCLE-4ABC`)

- **Ngày phát hành**: `2026-12-10`
- **Pull Request**: `#879` (`codex/auth-lifecycle-4abc` -> `main`, squash-merged)
- **Source HEAD**: `065b727905869d4a7e851a12884a2e6bde0897ce` (`COMMIT_1` = `1d991d106898fd29d54929dfe0ce9a81b0d32321`)
- **Merge Commit / Runtime SHA**: `3cdbb6a8a86d644961468dcb860df3de16e443b6`
- **Chứng thực GitHub**:
  - Issue `#689` comment: `https://github.com/manhtoangreensky-wq/toan-aas-standalone/issues/689#issuecomment-7584703563` (`3936` chars readback verified)
  - PR `#879` comment: `https://github.com/manhtoangreensky-wq/toan-aas-standalone/pull/879#issuecomment-7584704186` (`3936` chars readback verified)
- **GitHub Actions**:
  - PR CI Run `48520964328`: PASS `4/4` (`Presentation regressions (a)` 35m5s, `Presentation regressions (b)` 24m45s, `Verify Web App` 5m19s, `Authenticated WebApp QA (R217-11)` 5m9s; artifact `570/570` PNG hợp lệ, `BAD_PNGS=0`, `pages_checked=18`, `0` JS/rejection/binding/request errors).
  - Main CI Run `48529135680`: PASS `4/4` (`Presentation regressions (a)` 30m10s, `Presentation regressions (b)` 34m19s, `Verify Web App` 4m52s, `Authenticated WebApp QA (R217-11)` 5m0s).
  - VPS Deploy Run `48536845205`: `SUCCESS` (`deploy_web` 1m3s, `target_sha=3cdbb6a8a86d644961468dcb860df3de16e443b6`).
- **Xác minh thực tế trên VPS (`tg.toanaas.vn`) & Public HTTPS (`https://app.toanaas.vn`)**:
  - `/opt/toanaas/webapp` `HEAD = 3cdbb6a8a86d644961468dcb860df3de16e443b6`
  - `sha256(static/portal/portal-auth.js) = 4691616acfc75da4d416f01f780882203090bee9482069cb1108cd27e38069e1` (`54730` bytes) — khớp byte-for-byte với public HTTPS.
  - `sha256(static/portal/portal.js) = 1a542099d67bd281b52854820a94e2bf43d4919c4c7b3ef3bfef5d702908bb62` (`4589867` bytes) — khớp byte-for-byte với public HTTPS.
  - `sha256(static/portal/integration.js) = e25b740954b2811b36d9b634b6fd80070b35b5e42d0ac991df23a48c556e80e3` (`2543190` bytes) — khớp byte-for-byte với public HTTPS.
  - `sha256(app.py) = 76bbab99028ff420a17283a17be19571a4e7953854c4334feb06ea9a36e4970f`
  - `sha256(copyfast_auth.py) = 190ede15962db96813f745f615faaeb99a88bd7c3dc4459c093a1379d7d4d2f5`
  - Services: `toanaas-bot.service` (`active (running)`, PID `3871511`), `toanaas-web.service` (`active (running)`, PID `295919`), `nginx.service` (`active (running)`).
  - Live `https://app.toanaas.vn`: `/health`, `/api/v1/auth/providers` (`enabled: false`), `/api/v1/auth/telegram/connection/status`, `/service-worker.js` HTTP `200`; Chrome ẩn danh `/video/product?lang=en` -> `/login?next=/video/product%3Flang%3Den&lang=en` -> `/register?lang=en&next=%2Fvideo%2Fproduct%3Flang%3Den` (`oauthCount=0`, `botDisabled=false`, `overflow=true`, `0` console/JS errors).
- **Kiểm thử cục bộ & trình duyệt cô lập**:
  - `4abc` primary (`6/6` JS + `3/3` Py), `4abc` history (`2/2` JS + `6/6` Py), `181/181` parallel CI sweep, `50/50` shared contracts (`BOT_ROOT`), `7/7` `Verify Web App` groups (`415` critical + `148` route-engine + `176+22+111` realtime + `10` composer), `110/110` `test_migration_audit.py`, `32/32` non-POSIX `test_p0_05d_tester_workspace.py`, Headless Chrome E2E cô lập `4a`/`4b`/`4c` PASS (`8` PNG, `0` JS/console errors).
  - Ràng buộc bất biến: `PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0`.
