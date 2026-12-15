# Phiên C06 — nhãn tốc độ, 15/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

PROJECT_ID=SESSION_ID=C06-PRESET-DISPLAY-TESTER.
Repo=manhtoangreensky-wq/toan-aas-standalone; Issue#689 hiện có.
BASE_SHA=95a78c83fe4fc681850cc7f3882cf73a403360ee.
Branch=codex/voice-speed-preset-display-c06.
SOURCE_IDENTITY=16file fingerprint manifest trong evidence cùng ngày;
nguồn chưa commit ở mốc local, không dùng HEAD95 thay cho code đã kiểm.
Spec:`docs/superpowers/specs/2026-12-15-voice-speed-preset-display-c06.md`.

## Phạm vi nghiệm thu

Khách đổi tốc độ trên Tạo giọng đọc và Giọng đã lưu; lựa chọn gợi ý
phản ánh đúng số đang dùng, đúng ngôn ngữ và không ảnh hưởng biểu mẫu khác.
Builder=Antigravity4XHigh; điều phối chạy bằng chứng; Tester chỉ đọc độc
lập, không lấy báo cáo tự đánh giá của Builder thay kết quả.

|Case|Trạng thái cục bộ|Thao tác/kỳ vọng|Bằng chứng|
|---|---|---|---|
|C06-AC01|Đã đo có giới hạn|Nhập1→chuẩn1.0,giữ raw1;ba mức có sẵn giữ|Renderer53;6mount/30valid|
|C06-AC02|Đã đo có giới hạn|1.1/2.0 có đúng một tùy chọn;trống/sai không bị ép|12UAinvalid/recoveryVI|
|C06-AC03|Đã đo có giới hạn|Thao tác thật→fieldsspeed→mount lại cùng RAM|30valid/action/remount|
|C06-AC04|Đã đo có giới hạn|VI/EN/ZH,tts/saved không chéo trạng thái|12pairedform;nestedremount|
|C06-AC05|Đã giữ bằng fingerprint|Nguồn/validation/quyền/API/giá trị khác không đổi|History/partition/broader receipts|
|C06-AC06|Còn cửa phát hành|Tài liệu/Tester→CI6→main6→Webdeploy/runtime→signedUI|Readiness và báo cáo Tester|

Regression giữ: một namednumber speed,min0.1/max2/step0.05; ba preset,
quyền sửa/busy/disabled,volume0 và các preset không liên quan. Chốt
quote/currentness VUI-QUOTE-01..03 giữ theo nguồn/test; không suy rằng
lượt Chrome có integration/quote/backend khi chúng không được nạp.

## Bằng chứng và giới hạn

Native receipt SHA1a52a51673dfa1ff1a69a263f12d43d8dc60d19c3e5d3781ae278c49c2cbce8f.
Root evidence review SHA3242f3192275a588aaf186797350aeb07e1dd209b08be27c49537cfebba2c3c1.
Chrome390×844;6/30/12/12record,129events,54localdraftactions,
22request ảo,0unexpected/page/console;context/browser đóng sạch.
Đây không là60test,không cộng chồng các nhóm unit/history/broader.

Dữ liệu chỉ fixture tổng hợp client,không dữ liệu khách hoặc đăng nhập
thật. Không server/API/provider/ví/ENV/productionwrites. Không ảnh nên
không nhận giao diện đẹp/màu/motion đã kiểm;khôngSafari/thiết bị thật.
Signed productionUI lần thực tế trước cần đăng nhập:NOT_TESTED.
ToànC01–C14 ACTIVE,motion7a→7bcuối;không mở Issue/Project mới.
