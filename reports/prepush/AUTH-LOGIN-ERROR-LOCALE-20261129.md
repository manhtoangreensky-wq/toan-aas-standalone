# Báo cáo trước phát hành — AUTH-LOGIN-ERROR-LOCALE-20261129

BASE `3decca55d105169a50e2094393075dabfb7a5f05`.
Nhánh `codex/login-error-locale-20261129`, Issue #689/comment7254875478.
PUSH_GATE=READY.

## 1. Review và vận hành

Một tệp ứng dụng, bốn cặp từ Antigravity 4.0 Extra High R1; ba khóa
`loginDenied`. Chỉ endpoint `/auth/login` và mã `LOGIN_DENIED` dùng
thông báo VI/EN/ZH. 177 giá trị cũ/thứ tự/request/error.payload/
thành công và mọi byte ngoài bốn cặp giữ nguyên. Không phân biệt
địa chỉ không tồn tại với mật khẩu sai. Root ghép cơ học, không tự
viết logic ứng dụng, workerfailures=0.

Hash LF ứng dụng `6f089b6d01efc88f120f15439fb0b8968e6f906ed689ffce4fb46ae2804fc3c0`.
Chín ca API thô đạt theo ledger RED3/6→GREEN9; ba ca HTTP thật
trong dữ liệu tạm, ba ảnh, cleanup đúng, hostexit0/0error/egress.
Review ứng dụng không finding, không lặp lại khi nguồn khớp candidate.

## 2. Đối chiếu gốc và phiên kiểm thử

Nguồn gốc là hành vi API/biểu mẫu ở BASE; đã cập nhật hai tài liệu
vận hành và so sánh chức năng. Không thêm cách đăng nhập hoặc sửa
backend. Mã lỗi/endpoint/thông điệp khác vẫn nguyên, không dịch đoán.
Các phản hồi đăng ký/MFA/Telegram vẫn mở.

Phiên `KIEM-THU/PHIEN-AUTH-LOGIN-ERROR-LOCALE-20261129.md`, năm
case ALE từ danh sách nguồn. Dùng Issue/nhãn/mẫu sẵn có, không mở
thêm bảng hay loạt Issue. PR829 đã giao và có receipt riêng.

## 3. Kiểm liên quan và bảo vệ đầu vào

Một aggregate:357 Node đạt/31 lỗi; Python collection error do bộ đọc
cũ phát hiện dictionary thay đổi. Chỉ lỗi/chưa thu thập được kiểm
tiếp:150 Node đạt →507 Node riêng biệt,200 Python đạt/2 lỗi nền.
Hai ID Python được chạy với đúng nguồn Git BASE: vẫn hai lỗi cùng
ID/nguyên nhân (trần500dòng cũ, câu đăng kýZH cũ). NEW_FAILURES=0
trong nhóm đã so; không tuyên bố toàn pytest xanh.

Thêm finitehistory bốn record đúng candidate, pin `a519b7ce…`;
48 Node/47 Python đạt, review độc lập riêng không finding. Không đổi
fixture/pin/assertion cũ; hai pressure cũ chỉ bóc đầu vào mới trước.
Test API mới vẫn đọc nguồn thô; không có import helper vào ứng dụng.
Root baseline probe lần đầu lỗi `__file__` trong `-c`, đã sửa harness
và đo đúng hai ca; không tính lỗi worker hoặc app.

## Cổng còn lại

Metadata137tệp đã đo:32đạt/một lỗi POSIX cũ trên Windows/0mới.
Test và script metadata đúng BASE;app.py+4Python liên quan compile0.
LinuxCI vẫn phải đạt. Commit nguồn → hai báo cáo xuất xứ Web → một PR,
CI đúng HEAD/ảnh thực → gộp → cập nhật riêng Web → bản chạy/assets/
receipt. Không thử sai mật khẩu trên production.
Không ENV/provider/ví/PayOS/Bot/engine/productiondata. Thiết bị thật,
Safari/offline/AX/fullauth/draft/race/phiên khách vẫn mở; motion cuối.
WHOLE_GOAL_COMPLETE=NO.
