# Làm tự nhiên câu chữ hướng âm nhạc và hiệu ứng âm thanh — báo cáo trước phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=MUSIC-PLANNING-NATURAL-COPY-07B2
BASE_SHA=532f838b5f1d6671a6c97437ddf4e75d0f0bf136
ORIGIN_PLAN_BASE=3cbbf38cd745e9f203fdf02c52b4f69fec672f11
BRANCH=codex/music-planning-copy-20261205
TRACKER=Issue689/comment7437024783
STATUS=VERIFIED_LOCAL_PRE_PR

## Kết quả cho người sử dụng

Thay đúng 14 hàng câu chữ kỹ thuật (`form.presetLegend`, `form.presetHelp`, `field.languageHelp`, `result.kicker`, `result.selected`, `result.positions`, `preset.reveal_impact.{label,detail,cue}`, `preset.caption_emphasis.cue`) của Hướng âm nhạc và Gợi ý hiệu ứng âm thanh trên cả ba ngôn ngữ VI/EN/ZH trong `static/portal/portal-i18n.js` để tự nhiên, dễ hiểu với khách hàng mà vẫn giữ nguyên bản chất lập kế hoạch bằng văn bản.

Không thay đổi 5 preset ID/thứ tự, `{choice}`, chức năng form/API, CSS/layout, `copyfast_music_media.py`, Auth, Bot, SubDub, ví Xu hoặc motion.

## Bằng chứng thực

| Cổng | Kết quả đo thực tế |
|---|---|
| Frontend RED trước sửa | `node --test tests/music-sfx-presentation-layout.test.mjs tests/music-sfx-interaction-feedback.test.mjs` → 86 tests, 82 pass / 4 fail (đúng 3 test `07B2` mới + 1 nhãn VI `Nhấn khi hé lộ`) |
| Syntax & Frontend GREEN sau sửa `portal-i18n.js` | `node --check static/portal/portal-i18n.js` exit 0; 2 tệp frontend → 86 pass / 0 fail |
| Historical RED sau sửa app | `voice-studio-action-feedback-history.test.mjs` + `voice-flow-natural-guidance-history.test.mjs` → 13 pass / 9 fail; `test_voice_studio_action_feedback_historical.py` → 7 pass / 1 fail |
| Historical GREEN + pressure (`07B2` JS + Py) | `node --test tests/music-sfx-presentation-layout.test.mjs tests/music-sfx-interaction-feedback.test.mjs tests/voice-studio-action-feedback-history.test.mjs tests/voice-flow-natural-guidance-history.test.mjs tests/voice-library-natural-guidance-history.test.mjs tests/voice-natural-guidance-history.test.mjs tests/voice-steps-natural-guidance-history.test.mjs` → **145 pass / 0 fail** |
| Downstream Form Copy & Voice Studio allowlist | `tests/voice-studio-form-copy-history.test.mjs`, `tests/voice-lane-readability-history.test.mjs`, `tests/voice-studio-action-feedback-history.test.mjs`, `tests/music-sfx-presentation-layout.test.mjs`, `tests/music-sfx-interaction-feedback.test.mjs` → **112 pass / 0 fail** |
| Music/SFX copy, boundary, auth-toggle, compact UI | `music-boundary-clarity`, `music-direction-locale-presentation`, `music-sfx-presentation-copy`, `sfx-cue-sheet-locale-presentation`, `auth-toggle-contrast-history`, `test_extension_compact_ui` → **74 pass / 0 fail** |
| Python contracts + historical (`--noconftest`) | `test_music_directions_portal_contracts.py` + `test_voice_studio_action_feedback_historical.py` + `test_voice_studio_form_copy_historical.py` + `test_voice_flow_natural_guidance_historical.py` + `test_voice_library_natural_guidance_historical.py` → **50 passed / 0 failed**; `test_auth_toggle_contrast_historical.py` + `test_sfx_cue_sheet_portal_contracts.py` → **97 passed / 0 failed** |
| Python FastAPI TestClient (isolated temp DB) | `test_copyfast_music_directions.py` + `test_music_directions_fixture_startup.py` + `test_copyfast_sfx_cue_sheet.py` → **9 passed / 0 failed** |
| Playwright trình duyệt thật cô lập (`auth_music_natural_copy_qa_dec05.py`) | **24 / 24 tổ hợp PASS** (2 route × 3 locale × 2 theme × 390/1280); **6 / 6 compose POST PASS** (`vi/en/zh` × 2 route); `cueFontPx >= 12`, `overflowPx = 0`, `consoleErrors = 0`, `pageErrors = 0`, `badResponses = 0`, `failedRequests = 0`, host `blocked = {}` |
| Ảnh kiểm trực quan | Đã mở kiểm `music-vi-light-1280-result.png`, `sfx-vi-dark-390-form.png`, `sfx-vi-light-1280-result.png`, `music-zh-light-390-form.png` |

## Ghi nhận hiện trạng cho đợt kế tiếp (`2b3`)

Qua 6 lượt compose thực tế (`vi/en/zh`), kết quả cố định do backend `copyfast_music_media.py` trả về hiện vẫn chứa các cụm kỹ thuật/Anh xen VI (`"Gói gợi ý prompt nhạc"`, `"SFX cue sheet biên tập"`, `"receipt này không có timestamp, timeline hay cue âm thanh thực"`, `"điểm nhấn mở lộ"`, `"moment reveal"`, `"workflow riêng"`, `"license"`, `"attribution"`, `"signature sound"`, `"sample"`, `"voice-over"`, `"subtitle"`, `"semantic"`, `"timeline media"`, `"asset"`, `"preview"`, `"audio"`, `"output"`, `"job"`, `"delivery"`, `"cue"`, `"hook"`, `"review"`, `"pacing"`, `"mood"`, `"tempo"`, `"vocal"`). Phạm vi `07B2` giữ nguyên backend theo spec; phần này tiếp tục mở ở hạng mục `2b3` với hợp đồng riêng.

## Ranh giới phát hành

- `PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0`
- `DEPLOY=NO; LIVE_PASS=NOT_TESTED` (mốc tài liệu trước push PR; chỉ mở sau khi CI, squash merge, deploy VPS và kiểm live hoàn tất)
- `WHOLE_GOAL_COMPLETE=false`
