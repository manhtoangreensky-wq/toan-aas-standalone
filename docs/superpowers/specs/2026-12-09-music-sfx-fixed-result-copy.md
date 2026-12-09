# Spec `2b3` — Chuỗi kết quả cố định cho Music Directions, Music Composer và SFX Cue Sheet

Đang đọc và áp dụng skill owner-governed-codex cho task này.

- **SPEC_ID**: `MUSIC-SFX-FIXED-RESULT-COPY-2B3`
- **BASE_SHA**: `4fe305fcea7eb7068615a018df1a370484b532a5`
- **BRANCH**: `codex/music-fixed-result-copy-2b3`
- **TARGET FILE**: `copyfast_music_media.py` (chỉ chuỗi cố định trả về của preset/catalog/result/envelope cho Music Directions, Music Prompt Composer và SFX Cue Sheet; không đổi schema, validation limits, capability, quyền, CSS, JS, route, Bot, SubDub, ví Xu).

## Vấn đề đã xác nhận trên bản live/isolated QA `07B2`

6 lượt compose thật trên trình duyệt cô lập (`vi`/`en`/`zh`) và mã nguồn `copyfast_music_media.py` xác nhận kết quả máy chủ trả về vẫn còn nhiều từ kỹ thuật / pha Anh ở bản tiếng Việt:
1. `SFX_CUE_SHEET_PRESET_MAP`: `reveal_impact` còn `"Điểm nhấn mở lộ"` / `"reveal"`, `caption_emphasis` còn `"Nhấn caption"` / `"caption hoặc CTA"` (lệch với nhãn UI `07B2` là `"Nhấn khi hé lộ"` và `"Nhấn chú thích / lời kêu gọi"`).
2. `_sfx_cue_sheet_rows`: các gợi ý VI còn `"brief"`, `"cue"`, `"signature sound"`, `"sample"`, `"hook"`, `"Editor"`, `"media"`, `"voice-over"`, `"pacing"`, `"cut"`, `"CTA"`, `"legal copy"`, và EN còn `"CTA"`.
3. `_compose_sfx_cue_sheet`: tiêu đề `"SFX cue sheet biên tập"`, `"CTA/kết"`, `"video/audio nguồn"`, `"receipt này không có timestamp, timeline hay cue âm thanh thực"`, `"cue sheet"`, `"SFX"`, `"preview"`, `"audio"`, `"output"`, `"job"`, `"asset"`, `"delivery"`, `"license"`, `"attribution"`, `"workflow riêng"`, `"semantic"`, `"timeline media"`, `"tone"`.
4. `_compose_music_prompt`, `_music_prompt_composer_usage_notes`, `_music_prompt_composer_suggestions`, `_music_prompt_composer_catalog`: tiêu đề `"Gói gợi ý prompt nhạc"`, `"audio"`, `"mood"`, `"tempo"`, `"vocal"`, `"lyrics"`, `"preview"`, `"output"`, `"job"`, `"delivery"`, `"review"`, `"workflow"`, `"reference"`, `"sample"`, `"license"`, `"CTA"`.
5. Envelope thành công của 3 endpoint `/tools/music-prompt-composer`, `/tools/music-directions/compose`, `/tools/sfx-cue-sheet/compose` còn lặp `prompt nhạc`, `review`, `preset Web`, `SFX`, `editor`, `timeline`, `preview`, `audio`, `output`, `job`, `Telegram action`.

## Ràng buộc bất biến (Acceptance Criteria)

- `AC01`: Toàn bộ text cố định tiếng Việt trong các hàm trên tự nhiên, thuần Việt, nhất quán với `07B2` (`"Nhấn khi hé lộ"`, `"Nhấn chú thích / lời kêu gọi"`), không còn `cue sheet`, `receipt`, `timestamp`, `timeline`, `preview`, `asset`, `delivery`, `workflow`, `sample`, `signature sound`, `voice-over`, `mở lộ`, `caption` (tiếng Anh thô), `prompt nhạc`, `review`, `SFX` trong phần chữ hiển thị cho khách VI.
- `AC02`: Toàn bộ ranh giới an toàn được giữ nguyên 100%: không nhận nguồn media, không tìm thư viện, không tạo âm thanh/nhạc/hiệu ứng/bản nghe thử/tác vụ/giao dịch, không sao chép nghệ sĩ/thương hiệu, bắt buộc người dùng tự rà soát bản quyền/lời đọc/pháp lý.
- `AC03`: Bảo toàn toàn bộ schema JSON, các khóa dict (`title`, `description`, `suggestions`, `usage_notes`, `cautions`, `review_before_use`, `cues`, `placement_notice`), mọi cờ boundary `*_created=False`, độ dài hợp lệ của `portal.js`, `test_copyfast_sfx_cue_sheet.py` (`cues[0]["placement"] == "Opening"` ở EN), và `test_copyfast_music_prompt_composer.py` (parity khi lưu Memory note).
- `AC04`: Trình duyệt Chrome cô lập kiểm lại cả 2 route × 3 ngôn ngữ × sáng/tối × 390/1280 + 6 compose POST thật: `0` lỗi validation/safe-content/console/HTTP/overflow.
