# Phiên kiểm thử chuỗi kết quả cố định Hướng âm nhạc, Composer và Gợi ý hiệu ứng âm thanh

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ID=MUSIC-SFX-FIXED-RESULT-COPY-2B3
BASE_SHA=4fe305fcea7eb7068615a018df1a370484b532a5
BRANCH=codex/music-fixed-result-copy-2b3
TRACKER=Issue689
STATUS=VERIFIED_LOCAL_PRE_PR
SPEC=docs/superpowers/specs/2026-12-09-music-sfx-fixed-result-copy.md

| Case | Kết quả bắt buộc | Bằng chứng hiện hành |
|---|---|---|
| MFR-01 | Nhãn `SFX_CUE_SHEET_PRESET_MAP` khớp 100% UI `07B2` (`Nhấn khi hé lộ`, `Nhấn chú thích / lời kêu gọi`) | Chrome cô lập 24/24 tổ hợp + payload `sfx-cue-sheet/compose` đạt |
| MFR-02 | Tiêu đề & bảng gợi ý Music Directions / Composer VI tự nhiên (`Gợi ý hướng âm nhạc`, `nhịp/phút`, `giây`, `không lời hát`, `bản quyền`, `tác vụ xử lý`) | Test VI natural copy + compose POST VI (`1280` & `390`) + JSON payload verify đạt |
| MFR-03 | Tiêu đề, `placement_notice`, 3 hàng `cues` và checklist SFX VI tự nhiên (`Bảng gợi ý hiệu ứng âm thanh`, `Mở đầu`, `Chuyển đoạn / bằng chứng`, `Kết thúc / lời kêu gọi`, `chưa có mốc thời gian hay tệp âm thanh thực`) | Test VI natural copy + compose POST VI (`1280` & `390`) đạt |
| MFR-04 | Bản EN sạch (`Editorial sound-effect suggestions`, `Opening`, `Transition / proof`, `Call to action / closing`), không còn `CTA`, bảo toàn `test_copyfast_sfx_cue_sheet.py` | `89 passed / 0 failed` across 9 Music/SFX Python suites + compose POST EN/ZH đạt |
| MFR-05 | Bảo toàn schema, `sfxCueSheetContentsAreSafe`, giới hạn độ dài, ranh giới `*_created=False` và parity lưu Memory note | `test_copyfast_music_prompt_composer.py` PASS + `badResponses = 0` trong Browser QA |
| MFR-06 | Cô lập mạng và an toàn nghiệp vụ: không đụng `portal-i18n.js`, JS, CSS, Bot, SubDub, ví Xu, PayOS | `100 passed / 0 failed` Node presentation + `blocked: {}` trên isolated QA host |
| MFR-06H | Helper đảo lịch sử `music-sfx-fixed-result-copy-historical.mjs` giữ nguyên 151 pin nguồn và partition CI | `32/32` partition/detail/history PASS + `218/218` across 14 source-pin suites PASS + `177/177` Python historical static PASS |
| MFR-07 | CI 4 job, squash merge, deploy VPS `tg.toanaas.vn` và kiểm xác minh bản chạy thật | Chờ CI PR #876 chạy lại |

Chi tiết trước phát hành: `docs/reports/music-sfx-fixed-result-copy-readiness-20261209.md`.
