# Làm tự nhiên câu chữ hướng âm nhạc và hiệu ứng âm thanh — biên nhận phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=MUSIC-PLANNING-NATURAL-COPY-07B2
STATUS=DEPLOYED_LIVE_BUNDLE_VERIFIED
PR=https://github.com/manhtoangreensky-wq/toan-aas-standalone/pull/875
MERGE_COMMIT=4fe305fcea7eb7068615a018df1a370484b532a5
RUNTIME_SHA=4fe305fcea7eb7068615a018df1a370484b532a5
PR_CI_RUN=48144290288
MAIN_CI_RUN=48178754671
DEPLOY_RUN=48205651709
TRACKER=Issue689/comment7551893272

## Xác minh phát hành thực tế

- **PR #875** (`codex/music-planning-copy-20261205`) squash-merged vào `main` lúc `2026-12-08T22:39:42Z` tại `4fe305fcea7eb7068615a018df1a370484b532a5`.
- **PR CI `48144290288`** (`b2b4176a`): 4/4 job `SUCCESS` (`Presentation regressions (a)` 26m19s, `Presentation regressions (b)` 25m30s, `Verify Web App` 5m19s, `Authenticated WebApp QA (R217-11)` 4m52s); tải artifact kiểm độc lập đạt 570/570 PNG hợp lệ (456/456 authenticated QA + 114 browser verification, 18 pages, 0 JS/request errors, `provider_calls=0`, `wallet_mutations=0`, `production_data_mutations=0`).
- **Main CI `48178754671`** (`4fe305fc`): 4/4 job `SUCCESS`.
- **VPS Deploy `48205651709`** (`1m1s`): `SUCCESS`. Kiểm tra SSH trực tiếp trên `tg.toanaas.vn`: `/opt/toanaas/webapp` `HEAD=4fe305fcea7eb7068615a018df1a370484b532a5`; `toanaas-bot.service` (PID `3871511`), `toanaas-web.service` (PID `141246`) và `nginx.service` đều `active (running)`.
- **Public HTTPS (`https://app.toanaas.vn`)**:
  - `/static/portal/portal-i18n.js`: HTTP `200` (`2837655` bytes), SHA-256 `275af8a751fc436cac9cbdc88b40c35f7afbab2abdbbcdc1f78e67ced0338dd5` khớp byte-for-byte với VPS và `main`.
  - `/health`: HTTP `200` (`{"ok":true,"app":"TOAN AAS Web App","entrypoint":"app.py","version":"P0.WEBAPP.COPYFAST1"}`).
  - `/media-workspace/music-directions`, `/media-workspace/sfx-cue-sheet`, `/service-worker.js`: HTTP `200`.
- **Trình duyệt cô lập trước merge**: 24/24 tổ hợp + 6/6 compose POST đạt (`0` overflow, `cueFontPx >= 12`, `0` lỗi console/HTTP, `blocked: {}`); không tạo bản ghi thật trên production (`PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0`).
- **GitHub Issue #689** (`comment 7551893272`) & **PR #875** (`comment 7551893969`) đã ghi.

## Chuyển tiếp sang `2b3`

Chuỗi cố định backend `copyfast_music_media.py` trong kết quả compose được tách sang spec kế tiếp `MUSIC-SFX-FIXED-RESULT-COPY-2B3` (không sửa gộp vào `07B2`).
