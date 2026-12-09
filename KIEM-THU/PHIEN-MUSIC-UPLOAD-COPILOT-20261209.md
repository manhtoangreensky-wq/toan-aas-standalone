# Phiên kiểm thử hoàn thiện /music/upload và Trợ lý Copilot khách hàng (`2c`)

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ID=MUSIC-UPLOAD-COPILOT-2C
BASE_SHA=282d00e4cb0b9552b4e09872b857354360ef66d9
BRANCH=codex/music-upload-copilot-2c
TRACKER=Issue689
STATUS=VERIFIED_LOCAL_PRE_PR
SPEC=docs/superpowers/specs/2026-12-09-music-upload-copilot.md

| Case | Kết quả bắt buộc | Bằng chứng hiện hành |
|---|---|---|
| MUC-01 | `portal-i18n.js` bổ sung đủ `154` khóa `VI/EN/ZH` (`63` `musicUploadUi.*` + `91` `assistantReply.*`); không còn hàng thừa `status.draftTitle..guardedBody` và dùng `localizedNumber(balanceXu)` | `+166/-0` dòng `portal-i18n.js`; `node --test` `57/57` pass không phụ thuộc locale OS |
| MUC-02 | `/music/upload` dùng `musicUploadUi.*` sạch thuật ngữ kỹ thuật, giữ `file` input disabled khi tính năng upload chưa bật, lưu được bản nháp scalar an toàn | Chrome cô lập `12/12` tổ hợp (`vi/en/zh` × `light/dark` × `1280/390`, `overflow=0`, `fileDisabled=true`) + POST `/api/v1/workspace/drafts` `200` & `/workspace` hiện thẻ `Draft · My music` |
| MUC-03 | Copilot greeting & 8 nút điều hướng chào trỏ đúng route thật trong manifest (bỏ route chết `/music/direction` → `/music`, `/media-workspace/music-directions`, `/music/sfx`) | Copilot JS unit + Playwright `3` locale × `8` welcome actions (`24/24`) PASS, mọi đích HTTP `200` |
| MUC-04 | Toàn bộ 11 chip gợi ý & 18 nhánh trả lời Copilot bản địa hóa `VI/EN/ZH`, không rò tiếng Việt sang `EN/ZH`, không khẳng định sai giá Xu/2x SubDub/provider/đồng bộ hay tự ý `window.location.href` | `3` locale × (`11` chip + `1` free-text fallback) PASS trên Chromium cô lập (`21` route HTTP `200`, `0` banned claim, `0` auto-navigation) |
| MUC-05 | Bảo toàn boundary engine (`music_upload` giữ `ENGINE_MODE_BOT_COMPANION`, `MUSIC_PRODUCT_ROUTES` giữ `["/music/create", "/music/song"]`), `PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0` | `blocked: {}`, `consoleErrors=0`, `pageErrors=0`, `badResponses=0`; toàn bộ `7` CI auth checks + `35` shared contracts PASS |
| MUC-06H | Adapter lịch sử `music-upload-copilot-historical.{mjs,py}` (`21` hunk `portal.js` + `2` hunk `portal-i18n.js`) nối qua `music-planning-copy-historical` & `voice-upload-selection-historical` giữ nguyên allowlist | Sweep song song toàn bộ `177/177` lệnh (`presentation-a`, `presentation-b`, `partition`, header voice, `2c`) PASS (`0` lỗi); `32/32` Python historical & contrast PASS |
| MUC-07 | Cổng PR CI, main CI, deploy VPS (`tg.toanaas.vn`) và kiểm tra live `https://app.toanaas.vn` | Theo dõi sau khi mở PR trên `manhtoangreensky-wq/toan-aas-standalone` |
