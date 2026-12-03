# Phiên kiểm thử chi tiết hồ sơ giọng đọc — 03/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ID=VOICE-DETAIL-CLARITY-20261203
BASE=baed92da19ddf663e7f0fb226e0c25cd17265864
BRANCH=codex/voice-studio-detail-cleanup-20261203
STATUS=READY_FOR_REMAINING_GATES
TRACKER=Issue689 hiện hữu; không tạo project/issue cạnh tranh.
SPEC=docs/superpowers/specs/2026-12-03-voice-studio-detail-customer-clarity.md

| Case | Kết quả cần thấy | Bằng chứng hiện có / còn thiếu |
|---|---|---|
| VD-01 | Breadcrumb đúngVI/EN/ZH |49test nhóm renderer/nhãn đạt; native desktop đúng |
| VD-02 | Một card quyền, không card cuối lặp | Native12tổ hợp policy1/boundary0; ảnh đã xem |
| VD-03 | Notice tự khai báo và guard thu hồi/chống mô phỏng giữ | Review độc lậpCritical0/Important0;30Python contracts đạt |
| VD-04 | Form/dữ liệu/nhãn không đổi chức năng | Dữ liệu đã lưu giữ ở12tổ hợp; nhãn focus đúng, mobile16px |
| VD-05 | Bảng nhịp đọc dùng nội dung thật, không hứa âm thanh | Native18từ/2câu/~8giây; toast thuật ngữ để06D2, chưa nhận đạt chữ |
| VD-06 | Phản hồi cũ không báo đã hiển thị | Test action thậtRED3pass/1fail→GREEN4/4;đãáp2dòngGemini;native-racecònmở |
| VD-07 | Phép so lịch sử không đổi hash/assertion/BASE |15Node/17Pythonđạt;22row/namespace12Node+2fixturehost/15Pythonđạt;hash/assertiongiữ |
| VD-10 | Toast bảng nhịp đọc tự nhiên theo locale, không hứa âm thanh |15Node/4Py;nativeVIthấy `Đã hiển thị bảng nhịp đọc.`;EN/ZH bằng test locale;inverse16Node/16Pythonđạt |
| VD-08 | Không provider/ví/data production | HostSTOPexit0; counter không productwrite/provider/payment |
| VD-09 | Bản phát hành đúng ứng viên | ChưaCI/merge/deploy/runtime/live06D1 |
| VD-11 | Các phép so toàn tệp workspace vẫn phát hiện drift ngoài phạm vi | CI47180780867:71/80đạt,9lỗi;đã bổ sung adapter;local84Node/148Python vàchuỗi360Node/397Python đạt;hash/BASE/assertion giữ;chờCI mới |
| VD-12 | Phép so từ điển cũ giữ đúng các giá trị còn lại, không sửa kỳ vọng | CI47188176276:80workspaceđạt,49/50nhómtừđiển;đãbổsung3file;local64ca+1tệptạmhostđạt,706ca phụ thuộc đạt;chờCI mới |
| VD-13 | Bộ kiểm lịch sử không làm vượt thời gian phát hành và vẫn bắt đủ ca sai | CI47196166189timeout45phút;đãtốiưu2loop;medianJSgiảmcòn25,4%/23,5%,outputgiữ;nhóm33Node+1fixturehost/33Python/28Imageđạt;chờCI45phút mới |
| VD-14 | Mọi bài kiểm giao diện chạy đủ, không chặn ảnh/auth vì chung giới hạn job | CI47211501090:172lệnh/9512Node/1853Pythonđạt nhưng42m21 vàjobtimeout;contract04/12 tách90/82lệnh,giữ45phút;RED6→R1 5/6→R2 6/6;26Python/reviewC0I0M0đạt;CI4job còn mở |

Đã kiểm native trên ứng dụng thật ở môi trường tạm, không dùng dữ liệu
khách. Report công bố: `docs/reports/voice-studio-detail-readiness-20261204.md`.
Console có một lỗi chuyển trang khi `/account` bị cổng QA từ chối;
ghi riêng để tái hiện motion, không xóa khỏi báo cáo hoặc sửa ké.

Chỉ tick theo từng bằng chứng. Phiên này không chứng minh tạo âm thanh,
toàn accessibility, lifecycle/offline, full108LIVE05A hoặc motion.
Không lấy báo cáo Builder làm kết quả Tester; Root đã trực tiếp kiểm
trình duyệt và các lệnh ở các mục được ghi nhận phía trên.

PR859 chưa được merge hoặc triển khai vì cổng CI mới chưa đạt. Các số
đạt local phía trên chỉ áp dụng đúng nhóm đã chạy, không thay kết quả
CI đang thất bại hoặc nghiệm thu toàn bộ WebApp.
