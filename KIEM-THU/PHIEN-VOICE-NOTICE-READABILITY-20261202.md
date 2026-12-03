# Phiên kiểm thử thông báo tệp Voice — 02/12/2026

ID=VOICE-UPLOAD-NOTICE-READABILITY-05A
BASE_SHA=80d180677cdec3859fae6c868e868bd75dabc818
BRANCH=codex/voice-upload-notice-readability-20261202
TRACKER=Issue689/comment7346044484
STATUS=DEPLOYED_GROUPED_LIVE_MATRIX_OPEN
BUILDER=Antigravity
VERIFIER=Codex

## Phạm vi và cách kiểm

Chỉ độ đọc của thông báo giữ tệp ở `/voice/stt` và `/voice/clone`.
Giữ nguyên câu chữ VI/EN/ZH, số tệp, liên kết mô tả, quyền và trạng thái
nút. Chỉ một rule trong `static/portal/portal-theme.css`.
Không tạo upload/job, gọi nhà cung cấp, thay ví, dữ liệu hay cấu hình.

Chrome đã đăng nhập được dùng lại. Chỉ mở một tab kiểm thử và đóng tab
đó khi xong, giữ Dashboard gốc. Browser plugin không có trong phiên;
Owner đã cho phép Playwright/trình duyệt thật hoặc chạy ngầm.
Tất cả yêu cầu ghi bị chặn trong tab kiểm thử. Locale/theme/trạng thái
tệp giả chỉ tồn tại trong RAM, không đổi thiết lập máy chủ.

| Case | Kết quả cần đạt | Bằng chứng |
|---|---|---|
| VR-01 | Chữ>=14px, line-height>=1.5, tương phản>=4.5 ở sáng/tối | Computed style và nền thật |
| VR-02 | VI/EN/ZH ×3viewport ×2theme ×2form ×1/2/0tệp:108ca |108key duy nhất và kết quả mỗi ca |
| VR-03 | Số tệp/chữ/aria-describedby đúng;0tệp không để mô tả rỗng | DOM của renderer thật |
| VR-04 | Giữ quyền từng route; không xuất hiện audio/download/confirm mới | Protected object/disabled comparators |
| VR-05 | Không tràn/cắt/che chữ hoặc lỗi console/page | Bounds, hit test, browser events |
| VR-06 | Hướng dẫn Clone đủ7bước và mở/đóng được | Tương tác summary và trạng thái open |
| VR-07 | Document Translate/Audio Hub không bị rule Voice ảnh hưởng |4native CSS probe records + diff |
| VR-08 |36ảnh chỉ vùng field, không thông tin tài khoản | Byte/hash/signature/decode và mở ảnh |
| VR-09 | Hồi quy Voice/theme không phát sinh lỗi mới | Terminal output |
| VR-10 | CI/artifact, merge, Web deploy, runtime và live tách biệt | PR/Issue receipt sau phát hành |

Viewport:390×844,768×1024,1440×900. Hai trạng thái có tệp dùng mã giả,
không phải tệp đã tải thật hoặc bằng chứng xử lý/persistence/E2E.
Probe CSS hai workspace khác là DOM đại diện cô lập; không gọi đó là
kiểm toàn bộ route sản phẩm.

## Số đo ban đầu

Live đã đo10px/14.5px, màu rgb154,207,198; nền sáng trắng cho tương phản
1.733448773705032, nền tối rgb10,45,53 cho8.414837210959583.
Mọi ancestor opacity1 ở lúc đo, không dùng ép style để tạo bằng chứng.
Harness 05A đã chạy candidate với108ca/36ảnh. Bản sửa đã phát hành qua
PR852 ngày03/12; ma trận108trạng thái sau phát hành còn mở.

## Nguồn bằng chứng và ranh giới kết luận

Kết quả máy và36ảnh nằm trong kho bằng chứng phiên kiểm thử ngoài repo;
link CI/ảnh/receipt công khai được đưa vào Issue689 và PR của05A.
Script tạm có ba chế độ baseline/candidate/live. Candidate thay response
CSS trong tab QA, chỉ chứng minh ứng viên. LIVE yêu cầu CSS đã deploy,
không thay response, hash đúng nguồn và runtime đúng revision.
Không lấy CI hoặc HTTP200 làm bằng chứng kết quả xử lý âm thanh.

## Cổng chuyển tiếp

- [x] RED đúng lỗi cỡ chữ/tương phản: baseline dừng ở `/voice/stt|vi|light|390x844|1`, 10px, line-height1.45, contrast1.733448773705032.
- [x] GREEN108ca/36ảnh và hồi quy: candidate exit0, cỡ chữ tối thiểu14px, line-height1.6, contrast thấp nhất12.3516, 0 lỗi.
- [x] Hồi quy Node50/50 và Python26/26; `node --check` cho portal/theme/integration đạt.
- [x] Báo cáo trước push, tài liệu vận hành và đối chiếu gốc.
- [x] Exact-head CI47092878455 trên04943efb; hai jobSUCCESS,18page và456record,474PNGhash/decodeđạt.
- [x] PR852 mergec9e266f1,tree385501c4 khớp bản đã kiểm; deploy47117103866SUCCESS, runtime/source sạch, ba serviceactive.
- [ ] Live108ca/36ảnh, PR/Issue receipt đọc lại đúng.

Web sau deploy đã kiểm hai route STT/Clone trạng thái0tệp, CSSOM có
rule14px/1.6/--portal-ink, Clone đủ7bước mở/đóng được,overflowfalse
và consoleerror0. PublicCSS/VPS/local cùngSHA256faf1278d…ef8c1.
Đây không thay108ca với1/2tệp giả.

Owner03/12 cho phép gomtestlive. Do đó VoiceStudio06 được chuẩn bị và
tích hợp theo thứ tự trong batch kế tiếp, còn gate108ca của05A giữ mở
để kiểm chung; không đánh05A ACCEPTED_LIVE khi thiếu ca. Motion cuối.
