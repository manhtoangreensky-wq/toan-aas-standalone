Đang đọc và áp dụng skill owner-governed-codex cho task này.

# Báo cáo phát hành — Batch 2 (`2b3` / `MUSIC-SFX-FIXED-RESULT-COPY-2B3`)

- **Ngày phát hành**: `2026-12-09`
- **Pull Request**: `#876` (`codex/music-fixed-result-copy-2b3` -> `main`, squash-merged)
- **Merge Commit / Runtime SHA**: `282d00e4cb0b9552b4e09872b857354360ef66d9`
- **Chứng thực GitHub**:
  - Issue `#689` comment: `https://github.com/manhtoangreensky-wq/toan-aas-standalone/issues/689#issuecomment-7556773884`
  - PR `#876` comment: `https://github.com/manhtoangreensky-wq/toan-aas-standalone/pull/876#issuecomment-7556774954`
- **GitHub Actions**:
  - PR CI Run `48322105578`: PASS `4/4` (`Presentation regressions (a)`, `Presentation regressions (b)`, `Verify Web App`, `Authenticated WebApp QA (R217-11)`); artifact `570/570` PNG hợp lệ (`BAD_PNGS=0`), `provider_calls=0`, `wallet_mutations=0`.
  - Main CI Run `48331039398`: PASS `4/4`.
  - VPS Deploy Run `48340015755`: `SUCCESS` (`deploy_web` `1m01s`).
- **Xác minh thực tế trên VPS (`tg.toanaas.vn`) & Public HTTPS (`https://app.toanaas.vn`)**:
  - `/opt/toanaas/webapp` `HEAD = 282d00e4cb0b9552b4e09872b857354360ef66d9`
  - `sha256(/opt/toanaas/webapp/copyfast_music_media.py) = 2172956f3d28d861aaf1c99db96148db4e978b544e900a4e9d37433ef85dba30`
  - `toanaas-bot.service` (`active`, PID `3871511`), `toanaas-web.service` (`active (running)`, PID `205139`), `nginx.service` (`active`)
  - Local `127.0.0.1:8000/health` = `{"ok":true,"app":"TOAN AAS Web App","entrypoint":"app.py","version":"P0.WEBAPP.COPYFAST1"}`
  - Public `https://app.toanaas.vn` `/health`, `/media-workspace/music-directions`, `/media-workspace/sfx-cue-sheet`, `/media-workspace/music-prompt-composer`, `/service-worker.js`, `/static/portal/portal.js` đều HTTP `200`.
- **Kiểm thử cục bộ & trình duyệt cô lập**:
  - `89/89` Py Music/SFX + `10/10` retest sau clean EOF + `100/100` Node presentation + `32/32` partition/leaf + `218/218` across 14 source pins + `177/177` Python historical static + `110/110` migration audit PASS.
  - Trình duyệt cô lập: `24/24` tổ hợp + `8/8` compose POSTs thật (`blocked: {}`, `0` overflow, `cueFontPx=12`, `0` console/HTTP error).
  - Ràng buộc bất biến: `PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0`.
