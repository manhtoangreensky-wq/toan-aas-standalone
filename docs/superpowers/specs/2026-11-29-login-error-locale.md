# AUTH-LOGIN-ERROR-LOCALE-01 — đúng ngôn ngữ khi đăng nhập sai

Đang đọc và áp dụng skill owner-governed-codex cho task này.

## Phạm vi

BASE `3decca55d105169a50e2094393075dabfb7a5f05`, bản PR #829 đã
giao lên Web. Cùng Issue #689, contract comment `7254875478`.
Chỉ `static/portal/portal-auth.js`: bốn cặp thay thế từ một đề xuất
Antigravity 4.0 Extra High R1, không có lỗi worker, không tự viết lại
logic ứng dụng.

Ứng dụng thật trên máy với dữ liệu thử riêng đã cho cùng một thông
báo tiếng Việt ở cả VI/EN/ZH khi nhận `LOGIN_DENIED`. Mật khẩu đã
được xóa, nút đã được mở lại, không tạo phiên đăng nhập. Ba hành vi
này phải giữ nguyên.

## Kết quả cần đạt

1. Với riêng endpoint `/auth/login` và mã `LOGIN_DENIED`, hiển thị:
   - VI: `Địa chỉ thư điện tử hoặc mật khẩu không đúng.`
   - EN: `The email address or password is incorrect.`
   - ZH: `邮箱或密码不正确。`
2. Không phân biệt tài khoản không tồn tại với mật khẩu sai.
3. Mọi endpoint/mã lỗi/thông điệp khác giữ nguyên; không đoán hoặc
   dịch tự động nội dung tùy ý từ máy chủ.
4. Giữ nguyên request, tùy chọn HTTP, dữ liệu lỗi, nhánh thành công,
   session/CSRF, MFA, Telegram, form, đường dẫn và backend.
5. Chỉ thêm ba khóa `loginDenied`; 177 giá trị cũ và thứ tự giữ nguyên.

Nguồn đích chuẩn hóa LF:
`6f089b6d01efc88f120f15439fb0b8968e6f906ed689ffce4fb46ae2804fc3c0`.
ROOT chỉ ghép bốn cặp đã được kiểm và đối chiếu toàn tệp.

## Bằng chứng đã có và giới hạn

- Bộ thử đọc hàm API/dictionary thật: RED 3 đạt/6 lỗi → candidate
  GREEN 9/9. Không lặp bộ này chỉ để ghi sổ.
- Ba lượt đăng nhập sai thật trong ứng dụng cô lập: VI/EN/ZH đúng,
  xóa mật khẩu/mở nút/không chuyển trang đã đăng nhập đều giữ.
  Ba ảnh, không lỗi trang/yêu cầu ra ngoài; tiến trình thử kết thúc 0.
- Một lần review độc lập candidate và test: không finding.
- Không thử đăng nhập production, không gửi mật khẩu thật, không
  gọi provider, không ví/PayOS/Bot/engine/ENV/dữ liệu khách.
- Các phản hồi đăng ký, thành công, MFA và Telegram khác vẫn mở.
  Không suy từ một mã lỗi thành toàn bộ mục tiêu đã hoàn thành.

## Danh sách và cổng kiểm

- [x] Tái hiện lỗi trên ứng dụng thật cô lập.
- [x] Antigravity R1 và chín ca API đạt; ba ca trình duyệt đạt.
- [x] Review độc lập; PR #829 đã giao xong trước khi ghép.
- [x] Ghép bốn cặp bằng `apply_patch`, đối chiếu đúng hash candidate.
- [x] Một lượt kiểm liên quan; chỉ phục hồi ca lỗi hoặc bị ảnh hưởng.
- [x] Chỉ khi bộ đọc nguồn cũ lỗi thực sự mới thêm đầu vào lịch sử
  hữu hạn; không đổi fixture, pin, assertion hoặc ứng dụng để làm xanh.
- [x] Cập nhật vận hành/đối chiếu gốc/phiên kiểm thử/metadata.
- [ ] Một PR, CI đúng HEAD, 18 trang/456 bản ghi và ảnh thật.
- [ ] Gộp, cập nhật riêng Web, bản chạy/tệp công khai/bằng chứng.

Không đổi chữ ký hàm API dùng chung; chỉ nhánh báo lỗi đã nêu.
Không CSS/motion/storage/PWA/backend. Giữ mười tệp trạng thái cũ.
Mọi số đo mới phải gắn với đầu ra thật; merged != deployed != LIVE.

## Phụ lục kiểm thử nguồn cũ — sau lỗi thật

Lượt liên quan đã tái hiện lỗi `Unreviewed public auth natural history`:
dictionary hiện thêm ba khóa nên bộ đọc cũ từ chối đúng thiết kế.
Python dừng thu thập tại cùng đầu vào; các pin khác chưa được nới.
Cho phép thêm đúng fixture bốn cặp từ candidate và hai helper
`auth-login-error-historical` JS/Python, hai bộ pressure mới; nối helper
mới trước đầu vào `public-auth-natural-historical`, và dùng đầu vào
đó trong hai pressure cũ. Không sửa fixture/pin/assertion cũ.

Đầu vào mới phải đếm duy nhất từng record qua LF/CRLF, từ chối bản
thiếu/đổi/trùng/một phần, giữ byte không sở hữu, sai target giữ nguyên,
lặp lại không đổi. Test API chính vẫn đọc nguồn thô. Không mã ứng
dụng nào được nhập helper kiểm thử này. Một review riêng chỉ dành cho
lớp kiểm thử mới; không lặp review ứng dụng đã đạt.

Đã đo: related507Node riêng biệt,200Python đạt/hai lỗi cùng Git BASE;
history48Node/47Python và review không finding. Metadata137tệp,
32 bài đạt/một lỗi quyền POSIX cũ trên Windows,0lỗi mới; test/script
metadata giữ đúng BASE. app.py và bốn tệp Python kiểm thử biên dịch0.
LinuxCI vẫn phải đạt trước gộp; không suy Windows baseline thành CI đạt.
