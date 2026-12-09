Đang đọc và áp dụng skill owner-governed-codex cho task này.

# Spec `2c` — Hoàn thiện `/music/upload` và Trợ lý Copilot (`MUSIC-UPLOAD-COPILOT-2C`)

- **SPEC_ID**: `MUSIC-UPLOAD-COPILOT-2C`
- **BASE_SHA**: `282d00e4cb0b9552b4e09872b857354360ef66d9`
- **BRANCH**: `codex/music-upload-copilot-2c`
- **SCOPE FILES**:
  - `static/portal/portal.js`
  - `static/portal/portal-i18n.js`
  - `tests/customer-assistant-fixed-copy-locale.test.mjs` (cập nhật 1 route chết `/music/direction` -> `/music` trong kiểm tra welcome actions)
  - Bộ test mới & historical adapter (`tests/music-upload-copilot-2c.test.mjs`, `tests/music-upload-copilot-history.test.mjs`, `tests/helpers/music-upload-copilot-historical.mjs`, `tests/helpers/music_upload_copilot_historical.py`, v.v. nếu chuỗi pin yêu cầu)
  - Ngoài phạm vi: SubDub, Bot runtime, `copyfast_web_engine.py`, `copyfast_music_job_bridge.py`, giá/Xu/PayOS, `scripts/ci/presentation-{a,b}.sh`, `.github/workflows/webapp-quality.yml`, 10 file `.agents/state/*.yaml`.

## Lỗi đã tái hiện trên bản `282d00e4` (Chrome cô lập + `/music/upload` + Copilot)

1. **`/music/upload` rơi vào đường fallback chung (`vi`/`en`/`zh`)**:
   - `en` vẫn hiển thị `h1 = "Nhạc của tôi"`, `heroDesc = "Upload nhạc chỉ được bật qua URL ký tạm thời và kiểm tra MIME server-side."`.
   - `zh` hiển thị `h1 = "TOAN AAS 工作台"` và `docTitle = "TOAN AAS 工作台 · TOAN AAS"` vì `/music/upload` chưa có trong `localizedPageTitle` / `localizedPageDescription` và `copyfast_pages.py` trả tiêu đề fallback `"TOAN AAS 工作台"`.
   - Form fallback (`renderFormCard`) và khung workspace (`renderWorkspace` / `renderFeatureBotHandoff`) hiển thị toàn bộ nhãn, placeholder, mô tả và thông báo kỹ thuật tiếng Việt chưa bản địa hóa: `"Chuẩn bị yêu cầu"`, `"bot-owned staging"`, `"MIME"`, `"Tuỳ chọn planning; Bot dùng mặc định canonical"`, `"render"`, `"loop"`, `"UI chỉ phát sự kiện có cấu trúc cho lớp FastAPI"`, `"Bản nháp chỉ giữ brief scalar trên Web; không lưu file, upload ID, quote, job, Xu hoặc provider"`, `"Tích hợp an toàn"`, `"Engine Web chưa bật"`, `"Lưu bản nháp Web"`, `field` chọn file bật sẵn dù chế độ bản nháp không lưu tệp.
2. **Copilot (`copilotState`, `executeCopilotQuery`, `bindCopilotListeners`, `renderCopilotHtml`)**:
   - **Route chết (`404` / `"Trang chưa được định tuyến"`)**:
     - `copilotState.messages[0].actions[5]` (`assistant.action.music`) trỏ `/music/direction` (render `"Trang chưa được định tuyến"`).
     - `executeCopilotQuery` nhánh Video/Music/Scripts trỏ `/video/single`, `/music/direction`, `/scripts/planner` (`"Trang chưa được định tuyến"`) và `/sfx`, `/creative/concept` (HTTP `404 {"detail":"Trang không tồn tại"}`).
   - **Bắt sai ý định trên 4/11 chip gợi ý sẵn**:
     - `"Bóc tách phụ đề video"` khớp nhánh Video (`q.includes("video")`) thay vì SubDub.
     - `"Viết kịch bản video"` khớp nhánh Video (`q.includes("video")`) thay vì Scripts.
     - `"Bảng giá các dịch vụ"` khớp nhánh SubDub (`"dịch vụ"` trúng `q.includes("dịch")`) thay vì Pricing.
     - `"Đổi giao diện sáng tối"` khớp nhánh Pricing (`"giao diện"` trúng `q.includes("gia")`) thay vì Theme.
   - **Chữ cố định chỉ có tiếng Việt & khẳng định sai / chưa có bằng chứng**:
     - Toàn bộ câu trả lời và toast dán/sao chép gợi ý chỉ là tiếng Việt thô, không đổi khi chọn `en` / `zh`.
     - Hardcode giá & khuyến mãi sai sự thật (`+5% / +10% / +20% Xu VIP`, `100 VNĐ = 1 Xu`, `80 - 150 Xu`, `15 Xu`, `20 Xu / 1.000 từ`, `100 Xu / bài`, `10 Xu / ảnh`, `tối đa 3 ảnh ... 6 giây`, `PayOS VietQR 5 giây`).
     - Hardcode model/năng lực chưa chứng thực (`Veo 3.1, Kling 2.1, MiniMax Hailuo, Wan 2.1, Luma Ray 2`, `SDXL & Flux Ultra 4K`, `8k resolution`, `Suno AI v4`, `Whisper AI`, `0.75x - 1.5x`, `hơn 100 thứ tiếng`, `không watermark`, `6 Cấp Bậc Hội Viên Newbie..VIP`, `@toanaas_support`).
     - `autoNavigateRoute` ép chuyển trang sau `1200ms`, xóa sạch lịch sử chat Copilot ngay trước khi khách kịp đọc hết câu trả lời.

## Hợp đồng sửa tối thiểu (Acceptance Criteria)

- `AC01` (`/music/upload` đầy đủ `vi`/`en`/`zh`, không lộ từ kỹ thuật/rơi fallback thô):
  - `localizedPageTitle`, `localizedPageDescription`, `supportTicketHeroSection` ánh xạ `/music/upload` sang tiêu đề & mô tả đã rà soát (`featureCatalog.entry.music_upload.title` & `.description` -> VI `"Nhạc của tôi"`, EN `"My music"`, ZH `"我的音乐"`; giữ nguyên `genericServerTitles` của `displayPageTitle` để bảo toàn contract cũ).
  - `classifyPageBoundary`: `/music/upload` là `"bot_companion"` (không gắn nhãn `"Bộ tạo AI"`). `MUSIC_PRODUCT_ROUTES` giữ nguyên `["/music/create", "/music/song"]`.
  - `renderFormCard`, `renderWorkspace`, `renderFeatureBotHandoff` xử lý `musicUploadTask` theo chuẩn `docTranslateTask` (dùng bảng `MUSIC_UPLOAD_COPY_ROWS` `musicUploadUi.*` trong `portal-i18n.js`): nhãn/mô tả/placeholder 3 trường (`audio`, `duration_seconds`, `notes`), nút lưu bản nháp/xem ước tính/xác nhận, khóa `<input type="file">` kèm chú thích trung thực khi chế độ tải tệp chưa bật, trạng thái chờ rõ ràng & liên kết `/audio/assets`, `/projects`, giữ nguyên generic fallback của `renderCanonicalFlow` / `renderFeatureTracking` cho batch `3a`/`3c`.
- `AC02` (Copilot `vi`/`en`/`zh`, route thật, intent chính xác, không bịa giá/provider):
  - Thay `/music/direction` -> `/music`, `/sfx` -> `/music/sfx`, `/video/single` -> `/video/create`, `/scripts/planner` -> `/video-studio/script-to-screen-planner`, `/creative/concept` -> `/video-studio/cinematic-concept`. Mọi route trong Copilot phải tồn tại trong `manifest` (`portal.js`) và trả HTTP `200`.
  - Phân tích ý định theo thứ tự cụ thể trước tổng quát và khớp từ/cụm từ an toàn (không còn lỗi `"dịch vụ"` -> SubDub, `"giao diện"` -> Pricing, `"phụ đề video"` / `"kịch bản video"` -> Video); hỗ trợ từ khóa `vi`, `en`, `zh`.
  - Bản địa hóa toàn bộ câu trả lời & action label & toast (`ASSISTANT_REPLY_COPY_ROWS` trong `portal-i18n.js`).
  - Xóa bỏ 100% giá/khuyến mãi bịa, model AI bịa (`Suno`, `Veo 3.1`, `Kling 2.1`, `Flux`, `SDXL`, `Whisper`, `4K`/`8K`), thang hội viên tĩnh `Newbie..VIP`, và `@toanaas_support`; chỉ đọc `context.wallet` / `context.pricingCatalog` có thật hoặc dẫn tới `/pricing`, `/membership`, `/wallet/topup`, `/support`. Không tự ý redirect trang bằng `autoNavigateRoute` (giữ điều hướng chủ động qua nút bấm).
- `AC03`: Toàn bộ bộ kiểm thử JS presentation (`a`/`b`), Python historical, contract safety, catalog locale và Chrome QA cô lập (`vi`/`en`/`zh`, `light`/`dark`, `390`/`1280`, `/music/upload` + Copilot 11 chips + all target routes) đều đạt, `0` HTTP >= 400, `0` console/page error, `PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`, `PRODUCTION_DATA_WRITES=0`.
