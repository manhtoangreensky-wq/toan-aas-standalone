# Hồ sơ giọng và lời thoại — bản sửa giao diện chờ phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

BASE_SHA=baed92da19ddf663e7f0fb226e0c25cd17265864
BRANCH=codex/voice-studio-detail-cleanup-20261203
DEPLOY=NO cho bản sửa này
LIVE_PASS=NOT_TESTED trên production

PR859 đã mở. CI47180780867 thất bại ở 9/80 ca lịch sử workspace, trước
các cổng ảnh và kiểm đăng nhập. Đã bổ sung đúng adapter kiểm thử cho
delta bảng nhịp đọc trong `integration.js`;84Node/148Python của nhóm
workspace và360Node/397Python của chuỗi phụ thuộc đạt trên local.
Không thay mã ứng dụng, hash hoặc kỳ vọng cũ. Chờ CI mới; chưa
merge/deploy bản sửa này.

LượtCI47188176276 xác nhận80/80ca workspace đạt, sau đó còn một lỗi
phép so từ điển Tài liệu(49/50ca ghép). Adapter snapshot hữu hạn đã
bổ sung tại một đầu chung: nhóm65ca local có64đạt và một ca tệp tạm
đạt riêng trênhost;706ca planner/landing/Gallery/Media/sharedselect đạt.
Không thay ứng dụng hoặc kỳ vọng cũ; tiếp tục chờCI đúng bản bổ sung.

CI47196166189 sau đó chạm giới hạn45phút(job45phút16giây), với81nhóm
Node hoàn tất đều0lỗi. Chưa chạyảnh/auth. Đã khoanh chi phí parse
lặp trong helper lịch sử và tối ưu đúng hai vòng lọc ứng viên; không
đổi app/CI/fixture/hash/kỳ vọng hoặc thêmcache. Bằng chứng chi tiết:
`docs/reports/voice-history-performance-20261204.md`.

CI47211501090 trênHEADeeb tiếp tục bị job45phút hủy, nhưng nhóm giao
diện lần này đã hoàn tất172lệnh:9512Node/1853Pythonđạt,0assertionlỗi
quan sát được. Nhóm này mất42phút21giây, để lại không đủ thời gian
cho critical/browser. Chưa có ảnh/authenticated evidence, chưamerge/deploy.
Contract tách nguyên90/82lệnh sang hai runner độc lập đã được đăng
Issue689/comment7394730325; mọi gate vàtimeoutgiữ. Đây là sửa đường
kiểm phát hành, không thay UI ứng viên hoặc nhận chức năng đãLIVE.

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
| Integration cue và lịch sử workspace | `node --test tests/voice-studio-cue-integration-history.test.mjs tests/workspace-current401-history.test.mjs tests/workspace-draft-native-alias-history.test.mjs tests/workspace-draft-feedback-history.test.mjs` |84đạt,0lỗi;trước đó71/80đạt |
| Cùng nhóm integration/workspace trên Python | `python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_studio_cue_integration_history.py tests/test_workspace_current401_historical.py tests/test_workspace_draft_native_alias_historical.py tests/test_workspace_draft_feedback_historical.py` |148đạt,0lỗi |
| Chuỗi phụ thuộc và phản hồi cue | `node --test tests/logout-locale-historical.test.mjs tests/document-natural-copy-history.test.mjs tests/auth-return-historical.test.mjs tests/gallery-native-runtime-history.test.mjs tests/media-fixed-feedback-snapshot.test.mjs tests/vault-action-feedback-source.test.mjs tests/voice-studio-cue-current-feedback.test.mjs tests/voice-studio-cue-feedback-locale.test.mjs` |360đạt,0lỗi |
| Chuỗi phụ thuộc Python | `python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_logout_locale_historical.py tests/test_auth_return_historical.py tests/test_gallery_native_transport_historical.py tests/test_gallery_native_historical.py` |397đạt,0lỗi |
| Từ điển Voice và các đầu so lịch sử | `node --test tests/voice-studio-dictionary-history.test.mjs tests/voice-music-ui-history.test.mjs tests/document-workspace-natural-copy.test.mjs tests/customer-language-cleanup.test.mjs` |64đạt;1ca fixtureTEMP chạy riênghostđạt1/1;khôngsửatest |
| Phép so từ điển qua các trang | `node --test tests/remaining-planner-ui.test.mjs tests/last-two-planner-outer.test.mjs tests/last-two-planner-results.test.mjs tests/video-planning-result-locale.test.mjs tests/video-planner-header-locale.test.mjs tests/video-inner-first-three-locale.test.mjs tests/landing-workflow-plain-language.test.mjs tests/gallery-customer-copy.test.mjs tests/media-collection-locale.test.mjs tests/shared-select-labels.test.mjs` |706đạt,0lỗi |
| Tối ưu helper lịch sử và ca âm | `node --test tests/voice-studio-detail-clarity-history.test.mjs tests/voice-studio-cue-copy-history.test.mjs tests/voice-studio-dictionary-history.test.mjs tests/voice-upload-selection-history.test.mjs tests/voice-music-ui-history.test.mjs` |33đạt,1fixtureTEMPđạt riênghost;testpressure mở rộng4rowđạt1/1 |
| Cùng nhóm helper trên Python | `python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_studio_detail_clarity_history.py tests/test_voice_studio_cue_copy_history.py tests/test_voice_upload_selection_historical.py tests/test_voice_music_ui_history.py` |33đạt;pressure mở rộng4rowđạt1/1 |
| Nhóm tiêu thụ từng chậm trênCI | `node --test tests/image-edit-customer-copy.test.mjs tests/image-edit-customer-copy-source.test.mjs` |28đạt,0lỗi |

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
