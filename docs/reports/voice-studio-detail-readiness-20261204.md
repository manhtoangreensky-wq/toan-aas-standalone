# Hồ sơ giọng và lời thoại — bản sửa giao diện chờ phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

BASE_SHA=baed92da19ddf663e7f0fb226e0c25cd17265864
BRANCH=codex/voice-studio-detail-cleanup-20261203
DEPLOY=NO cho bản sửa này
LIVE_PASS=NOT_TESTED trên production

## Thay đổi dành cho người dùng

- Tên khu vực theo ngôn ngữ giao diện.
- Một phần giải thích quyền sử dụng gọn, giữ đầy đủ nội dung cần thiết.
- Bỏ khối giải thích trùng ở cuối trang; giữ form, lịch sử và nội dung đã lưu.
- Bốn câu trợ giúp tự nhiên hơn bằng tiếng Việt, Anh và Trung.
- Thông báo bảng nhịp đọc đúng ngôn ngữ; không báo thành công với kết quả đã cũ.

Không thay đổi khả năng tạo âm thanh, quyền truy cập, Bot, thanh toán
hoặc dữ liệu khách hàng. Các phần chưa kiểm không được nhận là đã xong.

## Phạm vi mã và kiểm tra có thể lặp lại

Ba tệp ứng dụng: `static/portal/portal.js`, `portal-i18n.js`,
`integration.js`. Các helper mới chỉ dùng trong kiểm thử lịch sử,
không được ứng dụng nạp.

| Nhóm | Lệnh kiểm | Kết quả đã quan sát |
|---|---|---|
| Giao diện chi tiết, locale và nhãn | `node --test tests/voice-studio-detail-customer-clarity.test.mjs tests/voice-studio-locale-presentation.test.mjs tests/voice-studio-detail-locale.test.mjs tests/voice-studio-detail-field-targets.test.mjs` |49đạt trên ứng viên cuối,0lỗi |
| Phản hồi đọc và bảng nhịp đọc | `node --test tests/voice-studio-feedback-locale.test.mjs tests/voice-studio-cue-current-feedback.test.mjs tests/voice-studio-cue-feedback-locale.test.mjs` |15đạt,0lỗi |
| Catalogue lịch sử mới và trang chi tiết | `node --test tests/voice-studio-cue-copy-history.test.mjs tests/voice-studio-detail-clarity-history.test.mjs` |16đạt,0lỗi |
| Cùng hợp đồng lịch sử trên Python | `python -m pytest -q tests/test_voice_studio_cue_copy_history.py tests/test_voice_studio_detail_clarity_history.py` |16đạt,1cảnh báo dependency |
| Lịch sử đã phát hành | `node --test tests/voice-upload-selection-history.test.mjs tests/voice-music-ui-history.test.mjs` |13đạt,0lỗi |
| Cùng lịch sử đã phát hành trên Python | `python -m pytest -q tests/test_voice_upload_selection_historical.py tests/test_voice_music_ui_history.py` |16đạt,1cảnh báo dependency |
| Cổng chức năng VoiceStudio | `python -m pytest -q tests/test_voice_studio_portal_contracts.py` |4đạt,1cảnh báo dependency |

Trước sửa, ca null-result của action bảng nhịp đọc thất bại; sau sửa
ca này và ba ca đồng hành đều đạt. Giữ nguyên hash, BASE và các kỳ vọng
của phép so lịch sử cũ; adapter chỉ đảo những phần đã được duyệt.
Không cộng các nhóm giao nhau thành một tổng số ca duy nhất.

Giao diện đã được mở và thao tác ở môi trường thử riêng: thông báo
tiếng Việt mới nhìn thấy đúng, nội dung bảng nhịp đọc không đổi.
Chi tiết môi trường và nhật ký thử giữ cục bộ, không thuộc gói công bố.
Chưa dùng kết quả này thay cho kiểm production hoặc đầu ra âm thanh.

## Bàn giao và giới hạn

- Kế hoạch: `docs/superpowers/plans/2026-12-03-webapp-reconciled-uiux-checklist.md`.
- Spec: `docs/superpowers/specs/2026-12-03-voice-studio-detail-customer-clarity.md`.
- Phiên Tester: `KIEM-THU/PHIEN-VOICE-DETAIL-CLARITY-20261203.md`.
- Nghiệp vụ/đối chiếu gốc: hai tệp hiện hành trong `TAI-LIEU/`.
- Tracker hiện hữu: Issue689; không mở thêm tracker cạnh tranh.

PROVIDER_CALLS=0
WALLET_MUTATIONS=0
PRODUCTION_DATA_MUTATIONS=0
WHOLE_GOAL_COMPLETE=false

CI, ảnh phát hành, merge, triển khai Web và kiểm production là các cổng
riêng còn phải hoàn tất. Motion, lifecycle, accessibility, offline và
những mục khác của checklist mẹ tiếp tục giữ mở.
