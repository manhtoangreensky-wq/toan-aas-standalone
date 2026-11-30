# SubDub trực tiếp — kết quả kiểm tra và điểm bàn giao 30/11/2026

## Trạng thái

**BLOCKED trước khi nhận âm thanh; chưa có bằng chứng dịch/lồng tiếng live thành công.**

Bản production đã đối chiếu: `88e3a6305cbf3427bf74f44ae35da65ae9d83e75`.
Nhánh sửa: `codex/subdub-live-wallet-readiness-20261130`.
Các thay đổi trên nhánh chưa được dùng làm bằng chứng đã triển khai.

## Bằng chứng quan sát trực tiếp trên production

| Bước | Kết quả quan sát |
| --- | --- |
| Đăng nhập Web | Phiên hợp lệ, đã liên kết Telegram; API trả `role=user` |
| Mở `/admin` | `REQUEST_DENIED`: Chỉ quản trị viên được phép truy cập |
| Đọc `/api/v1/core/status` | `bridge_configured=true`; chỉ chứng minh có cấu hình, không chứng minh xác thực với Bot thành công |
| Đọc `/api/v1/wallet` | `ok=false`, `CORE_BRIDGE_UNAUTHORIZED`, không có số dư được xác minh |
| Bấm bắt đầu dịch trực tiếp | Máy chủ trả 402/`PRICING_NOT_CONFIGURED` trước khi chọn tab hoặc nhận âm thanh |
| Giao diện số dư | Hiện 0 Xu dù lần đọc ví thất bại; không được dùng số này làm bằng chứng tài khoản hết Xu |
| STT, bản dịch, giọng đọc, SRT | Chưa có đầu ra để chấm chất lượng hoặc đo độ trễ |

Không nhận được thông tin phiên stream thành công và chưa gửi âm thanh.
Độ trễ, độ chính xác, chất lượng giọng đọc và chi phí thực tế chưa được đo.
Không suy kết quả provider-free hoặc HTTP 200 của trang thành thành công live.

Video tham chiếu do chủ dự án cung cấp:
<https://www.facebook.com/reel/2282644169190443>.
Video công khai dài 80 giây, có phần trình diễn phụ đề nổi trên video và
bảng điều khiển dịch/lồng tiếng. Đây là mẫu trải nghiệm, không phải đầu ra
do TOAN AAS tạo trong lượt kiểm tra này.

## Bản sửa đã chuẩn bị

- Giữ trạng thái số dư chưa biết khi đọc ví thất bại, trên cả Studio và popup
  Chrome; không chuyển lỗi xác thực hoặc lỗi mạng thành thông báo cần nạp Xu.
- Bấm bắt đầu sẽ kiểm tra lại tài khoản/ví, để có thể phục hồi sau khi kết nối
  được sửa mà không cần tải lại trang.
- Máy chủ trả 503 với thông báo an toàn khi không thể xác minh ví, trước khi
  cấp phiên. Số dư 0 đã xác minh vẫn theo quy tắc 402 hiện có.
- Giữ ngoại lệ admin hiện có cho `WALLET_LEDGER_UNRECONCILED`; không dùng
  ngoại lệ này để che lỗi xác thực Core Bridge.
- Chặn các lần bấm bắt đầu trùng trong lúc đang chờ, tránh cấp nhiều phiên.

Không thay token, khóa, quyền tài khoản, số dư, quy tắc tính giá, provider,
giao thức PCM/WebSocket, CSS hay các phần WebApp khác trong bản sửa này.

## Kiểm thử cục bộ, không phải live

- Bộ mới đã tái hiện lỗi trước sửa: 5/8 Python và 5/9 Node thất bại đúng
  trường hợp chưa đọc được ví; ca bấm bắt đầu trùng sau đó cũng tái hiện
  hai lần tạo phiên thay vì một.
- Sau sửa: 8 ca HTTP admission mới và 11 ca Node mới đạt.
- Nhóm Python liên quan gồm bộ mới và sáu ca cũ: **14/14 đạt**. Bộ cũ giữ
  kiểm tra canonical admission, multi-worker, CORS, audio payload và admin.
- JavaScript syntax, Python compile và `git diff --check` đạt.
- Các lượt kiểm trên dùng transport/DB tạm hoặc VM cô lập, không gọi dịch vụ
  trả phí và không chứng minh ASR/dịch/TTS thật.

## Việc cần làm trên máy có quyền VPS

1. Đối chiếu đích Core Bridge và các cặp `CORE_BRIDGE_TOKEN`,
   `CORE_BRIDGE_HMAC_SECRET` của Web và Bot trong bộ nhớ; chỉ báo có/khớp,
   không đưa giá trị ra log. Hai khóa callback Telegram là một luồng riêng.
2. Kiểm tra chữ ký, actor, đồng hồ và phản hồi đọc canonical wallet bằng
   môi trường thực của dịch vụ; `bridge_configured=true` chưa đóng bước này.
3. Xác minh đúng tài khoản admin hoặc tài khoản thử có quyền/số dư thật.
   Không thay quyền hoặc tạo số dư giả để nhận bài kiểm đạt.
4. Kiểm tra CI đúng nhánh, triển khai đúng nguồn đã kiểm qua quy trình hiện
   có, rồi thực hiện các bước âm thanh dưới đây và cập nhật bằng chứng.

Phiên cloud hiện không kết nối được SSH: IP trực tiếp trả
`Network is unreachable`; tên miền trả lỗi phân giải tên. Đây là kết quả
từ môi trường thực thi, không phải bằng chứng VPS đã tắt hoặc khóa SSH sai.

## Điều kiện hoàn tất bài thử live

| Nhóm | Bằng chứng cần có |
| --- | --- |
| Nguồn thật | Video có lời thoại nước ngoài và transcript gốc, phát trực tiếp trong tab đã chia sẻ âm thanh |
| Phụ đề | Nhận dạng gốc và bản dịch Việt xuất hiện liên tục, đối chiếu tên riêng, số liệu, câu thiếu/sai nghĩa |
| Lồng tiếng | Có âm thanh tiếng Việt nghe được, không tự thu lại giọng của hệ thống; kiểm tra bật/tắt và âm lượng gốc |
| Hiệu năng | Đo từ cuối câu nguồn đến phụ đề/giọng tương ứng; báo median, p95, khoảng dừng và số câu bỏ/mất; không ước lượng từ ảnh |
| Điều khiển | Dừng, bắt đầu lại, phụ đề nổi và xử lý mất kết nối đúng trạng thái thực |
| Đầu ra | SRT/VTT tải được, có nội dung và mốc thời gian khớp phiên thật |
| Số dư | Đối chiếu phí/miễn phí admin bằng biên nhận thực; không suy từ bộ đếm UI |

Mục tiêu dịch và phụ đề realtime vẫn mở cho đến khi có đầy đủ đầu ra và
số đo live. Không đóng mục tiêu bằng bản sửa thông báo hoặc unit test.
