# Phiên kiểm thử câu chữ tự nhiên hướng âm nhạc và hiệu ứng âm thanh

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ID=MUSIC-PLANNING-NATURAL-COPY-07B2
BASE_SHA=532f838b5f1d6671a6c97437ddf4e75d0f0bf136
BRANCH=codex/music-planning-copy-20261205
TRACKER=Issue689/comment7437024783
STATUS=VERIFIED_LOCAL_PRE_PR
SPEC=docs/superpowers/specs/2026-12-05-music-planning-natural-copy.md

| Case | Kết quả bắt buộc | Bằng chứng hiện hành |
|---|---|---|
| MNC-01 | 14 hàng `musicDirectionUi` / `sfxCueSheetUi` trong `portal-i18n.js` dùng câu chữ tự nhiên trên VI/EN/ZH | Raw/VM 42 giá trị + 145 Node + 24 tổ hợp Chrome cô lập đạt |
| MNC-02 | Legend, mô tả mẫu, hướng dẫn ngôn ngữ hiển thị đúng trên form ở VI/EN/ZH × sáng/tối × 390/1280 | 24/24 tổ hợp đạt, `cueFontPx >= 12`, `overflowPx = 0`, 0 console/page/HTTP errors |
| MNC-03 | Kết quả compose thật hiển thị `result.kicker`, `result.selected` (giữ `{choice}`), `result.positions` đúng ngôn ngữ | 6/6 compose POST (`vi/en/zh` × music/sfx) đạt; ảnh result VI desktop đã kiểm |
| MNC-04 | 5 ID preset, thứ tự, chọn radio/ArrowLeft và nhãn phụ SFX (`Nhấn khi hé lộ`, `Hé lộ`, `Chú thích / lời kêu gọi`) đúng | Interactive test 86/86 + native keyboard selection đạt |
| MNC-05 | Giữ nguyên backend `copyfast_music_media.py`, ghi lại các chuỗi cố định cho `2b3` mà không sửa ké | 0 diff backend; 6 chuỗi payload `2b3` đã ghi nguyên văn trong báo cáo readiness |
| MNC-06 | Không tự mở rộng sang SubDub/Bot/wallet/ENV/auth/route khác; host QA cô lập không lọt mạng | `blocked: {}`; các đường `/api/v1/*` chỉ trong danh sách QA tạm |
| MNC-07H | Helper lịch sử `music-planning-copy-historical.{mjs,py}` đảo chính xác 14 hàng về BASE `3cbbf38c` và giữ allowlist downstream | 145+112+74 Node PASS; 50+97+9 Python PASS |
| MNC-08 | CI 4 job, squash merge, VPS deploy và live VI/EN/ZH verification | Chưa chạy ở mốc trước push PR; cập nhật sau khi deploy |

Chi tiết trước phát hành: `docs/reports/music-planning-natural-copy-readiness-20261209.md`.
