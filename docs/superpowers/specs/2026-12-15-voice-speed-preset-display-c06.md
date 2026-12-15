# C06 — nhãn tốc độ phản ánh đúng giá trị đang dùng

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=C06-PRESET-DISPLAY; ngày15/12/2026; Issue#689.
BASE_SHA=95a78c83fe4fc681850cc7f3882cf73a403360ee.
Nhánh `codex/voice-speed-preset-display-c06`.
Nguồn đã kiểm:16tệp trong báo cáo bằng chứng C06; chưa commit tại mốc này.
Phiên nghiệm thu `C06-PRESET-DISPLAY-TESTER`.

## Kết quả dành cho khách

Trên `/voice/tts` và `/voice/saved`, ô gợi ý phải phản ánh tốc độ thật:
`1`, `1.00`, `1e0` chọn mức chuẩn1.0 nhưng không sửa nội dung ô số.
Giá trị hợp lệ không thuộc ba mức có sẵn, như1.1 hoặc2.0, hiện một lựa
chọn tùy chỉnh. Giá trị trống, sai định dạng, ngoài0.1–2 hoặc sai bước0.05
hiện lời nhắc trung tính; không làm tròn, ép giá trị hay tự chọn0.85.

Khách chọn0.85/1.0/1.2 thì ô số đổi đúng mức đó. Khách sửa ô số thì ô
gợi ý cập nhật tương ứng. Chỉ ô số có tên `speed` được thu vào bản nháp.
Đổi lại màn hình trong cùng phiên giữ giá trị theo bản nháp RAM đã có.
Hai biểu mẫu không được lấy nhầm trạng thái của nhau.

Chữ mới: VI“Tùy chỉnh: {value}×”/“Nhập tốc độ hợp lệ”;
EN“Custom: {value}×”/“Enter a valid speed”;
ZH“自定义：{value}×”/“请输入有效语速”.
Nội dung khách nhập không bị dịch.

## Phạm vi thực hiện

Antigravity Gemini4XHigh trả bốn record ứng dụng: mapper, renderer, sync
trong `portal.js` và hai hàng từ điển trong `portal-i18n.js`. Điều phối
chuyển nguyên đề xuất; không sửa trực tiếp ứng dụng. R2 ứng dụng chỉ
giảm dòng151→137 theo cùng tiêu chí; không có hai lỗi ứng dụng cùngAC.
Lỗi H08/Python và deadline công cụ trình duyệt là lỗi kiểm thử riêng,
đã được Antigravity sửa, không dùng để cộng quyền tự sửa ứng dụng.

Các phụ thuộc lịch sử có inverse hữu hạn C06 trước inverse C04; giữ
nguồn actual, BASE, pin cũ và strict assertions. CI thêm bước C06 bắt
buộc, không bỏ172lệnh cũ/hai script hoặc sáu nhóm bắt buộc.

## Tiêu chí và bằng chứng

|AC|Kết quả bắt buộc|Bằng chứng đã đo|
|---|---|---|
|AC01|Mức có sẵn và số tương đương khớp|Renderer53;6mount/30valid|
|AC02|Tùy chỉnh/trung tính,không sửa ô số|Renderer;12UAinvalid/recovery|
|AC03|Input/change/submit thật,thu field và giữ RAM|30valid có actionfields/remount|
|AC04|VI/EN/ZH,hai route tách biệt|6mount/12pairedform;12invalid chỉVI|
|AC05|Không đổi vùng bảo vệ,CI bắt buộc|History126Node/87Py;partition12;broader157Node/478Py|
|AC06|Tài liệu/Tester/phát hành có bằng chứng riêng|Phiên vàreadiness cùng mã;release còn mở|

Các nhóm kiểm thử có thể giao nhau, không cộng thành tổng duy nhất.
6/30/12/12 là bốn lớp record của một lượt Chrome, không phải60test.

## Giới hạn và chốt còn mở

Chrome390×844, cả hai wholebundle không chỉnh sửa, request được chặn
và trả trong RAM;11document+11logo,0unexpected/page/console. Không server
hay mạng backend, không cookie hoặc đăng nhập thật. Bootstrap chỉ giả lập
giao diện bản nháp; không là chứng minh quyền/CSRF/lưu máy chủ.
Paired-form dùng clone bổ sung,không là bố cục production.
Không ảnh,không nhận visual/CSS/Safari/motion/PWA/engine/providerPASS.
Commit/push/PRCI6/merge/mainCI6/Webdeploy/runtime/signedUI còn riêng.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;ENV_MUTATIONS=0.
ToànC01–C14 chưa hoàn thành; motion7a→7b vẫn cuối.
