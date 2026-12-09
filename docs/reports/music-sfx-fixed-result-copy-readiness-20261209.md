# Làm tự nhiên chuỗi kết quả cố định cho Hướng âm nhạc, Music Prompt Composer và Gợi ý hiệu ứng âm thanh — báo cáo trước phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=MUSIC-SFX-FIXED-RESULT-COPY-2B3
BASE_SHA=4fe305fcea7eb7068615a018df1a370484b532a5
BRANCH=codex/music-fixed-result-copy-2b3
TRACKER=Issue689
STATUS=VERIFIED_LOCAL_PRE_PR
SPEC=docs/superpowers/specs/2026-12-09-music-sfx-fixed-result-copy.md

## Kết quả cho người sử dụng

Chuẩn hóa toàn bộ câu chữ cố định tiếng Việt và một số cụm viết tắt tiếng Anh còn thô do backend `copyfast_music_media.py` trả về trong `SFX_CUE_SHEET_PRESET_MAP`, `_music_prompt_composer_catalog`, `_music_prompt_composer_suggestions`, `_music_prompt_composer_usage_notes`, `_compose_music_prompt`, `_sfx_cue_sheet_rows`, `_compose_sfx_cue_sheet` và phong bì phản hồi của ba endpoint:
- `/api/v1/media-workspace/tools/music-prompt-composer`
- `/api/v1/media-workspace/tools/music-directions/compose`
- `/api/v1/media-workspace/tools/sfx-cue-sheet/compose`

Cụ thể sau khi sửa `copyfast_music_media.py` (`+95/-94` dòng):
- Đồng bộ nhãn tiếng Việt với `07B2`: `"Nhấn khi hé lộ"`, `"Nhấn chú thích / lời kêu gọi"` (bỏ `"mở lộ"` và `"caption"`).
- Đổi tiêu đề kết quả tiếng Việt thành `"Gợi ý hướng âm nhạc"` và `"Bảng gợi ý hiệu ứng âm thanh"`; đơn vị nhịp thành `"nhịp/phút"`, `"giây"`; vị trí thành `"Mở đầu"`, `"Chuyển đoạn / bằng chứng"`, `"Kết thúc / lời kêu gọi"`.
- Loại bỏ các từ pha Anh kỹ thuật trong phần chữ hiển thị VI (`cue sheet`, `receipt`, `timestamp`, `timeline`, `preview`, `asset`, `delivery`, `workflow`, `sample`, `signature sound`, `voice-over`, `prompt nhạc`, `review`, `SFX`, `CTA`, `caption`), đồng thời giữ `"Call to action / closing"` thay cho `"CTA/closing"` ở bản EN và bảo toàn `cues[0]["placement"] == "Opening"`.
- Bảo toàn 100% schema JSON, `sfxCueSheetContentsAreSafe`, ranh giới an toàn `*_created=False`, không tạo nhạc/âm thanh/tệp/tác vụ/giao dịch, và parity lưu Memory note của `test_copyfast_music_prompt_composer.py`.

## Bằng chứng thực

| Cổng | Kết quả đo thực tế |
|---|---|
| Python RED trước sửa | `tests/test_copyfast_music_directions.py` + `tests/test_copyfast_sfx_cue_sheet.py` → `8 passed, 2 failed` (bắt `"Gói gợi ý prompt nhạc"` & `"SFX cue sheet"`) |
| Python compile & Music/SFX suite sau sửa (`9` file, DB tạm cô lập) | `python -m py_compile copyfast_music_media.py` exit `0`; `test_copyfast_music_directions.py`, `test_copyfast_sfx_cue_sheet.py`, `test_copyfast_music_prompt_composer.py`, `test_music_directions_portal_contracts.py`, `test_sfx_cue_sheet_portal_contracts.py`, `test_music_prompt_composer_portal_contracts.py`, `test_music_directions_fixture_startup.py`, `test_webapp_r40_music_library_jamendo_parity.py`, `test_p0_media_operational_hubs_contracts.py` → **89 passed, 0 failed** (`MUSIC_PYTEST_EXIT=0`) |
| Node syntax & Music/SFX presentation (`6` file) | `node --check` trên `portal-i18n.js`, `portal.js`, `integration.js` exit `0`; `music-sfx-presentation-layout`, `music-sfx-interaction-feedback`, `music-boundary-clarity`, `music-direction-locale-presentation`, `music-sfx-presentation-copy`, `sfx-cue-sheet-locale-presentation` → **100 passed, 0 failed** (`NODE_EXIT=0`) |
| Historical pins & partition (`music-sfx-fixed-result-copy-historical.mjs`) | `music-sfx-fixed-result-copy-history`, `image-studio-detail-draft`, `image-studio-detail-loading`, `webapp-presentation-partition` → **32 passed, 0 failed**; cả **14** suite `151 source pins` (`audio-review-feedback-source` .. `vault-project-options-source`) → **218 passed, 0 failed**; Python historical static (`15` file) → **177 passed, 0 failed** |
| Playwright trình duyệt thật cô lập (`auth_music_natural_copy_qa_dec05.py`) | **24 / 24 tổ hợp PASS** (2 route × VI/EN/ZH × sáng/tối × 390/1280, `cueFontPx = 12`, `overflowPx = 0`); **8 / 8 compose POST PASS** (`vi` 1280 sáng, `vi` 390 tối, `en` 1280 sáng, `zh` 1280 sáng × 2 route); `consoleErrors = 0`, `pageErrors = 0`, `badResponses = 0`, `failedRequests = 0`, host `blocked = {}` |
| Kiểm trực quan ảnh chụp kết quả | Đã mở kiểm `music-vi-light-1280-result.png`, `sfx-vi-light-1280-result.png`, `sfx-vi-dark-390-result.png`; ghi nhận trước cho `5a`: viewport `390` dark xuất hiện `.portal-skip-link` khi focus và vùng cuộn nằm trong container nội bộ |

## Ghi chú baseline ngoài phạm vi `2b3`

Khi chạy thử nghiệm chéo cục bộ trong `.venv` Windows: `test_webapp_r38_free_tools_bot_parity.py` (`MockAsyncClient` thiếu `.request()` với `copyfast_bridge.py` không thuộc phạm vi `2b3`) báo 24 lỗi baseline không liên quan; `test_audio_hub_review_pack_portal_contracts.py`, `test_music_library_portal_contracts.py`, `test_music_media_portal_contracts.py` là test tĩnh cũ nằm ngoài danh sách job CI. `NEW_FAILURES=0`.

## Ranh giới phát hành

- `PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0`
- `DEPLOY=NO; LIVE_PASS=NOT_TESTED` (mốc tài liệu trước push PR; cập nhật sau khi CI, squash merge, deploy VPS và kiểm live hoàn tất)
- `WHOLE_GOAL_COMPLETE=false`
