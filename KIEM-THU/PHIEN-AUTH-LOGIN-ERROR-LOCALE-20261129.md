# Phiên kiểm AUTH-LOGIN-ERROR-LOCALE-20261129

Đang đọc và áp dụng skill owner-governed-codex cho task này.

Kho `manhtoangreensky-wq/toan-aas-standalone`, Issue #689,
contract `7254875478`; năm case ALE trong danh sách nguồn.
BASE `3decca55d105169a50e2094393075dabfb7a5f05`.
Nhánh `codex/login-error-locale-20261129`.
Spec/plan `2026-11-29-login-error-locale.md`.

## Trạng thái và bằng chứng

| Cổng | Kết quả |
|---|---|
| Tái hiện | Ba ngôn ngữ đều nhận thông báo tiếng Việt; xóa mật khẩu/nút/điều hướng đúng |
| Worker | Một Antigravity 4.0 Extra High R1, bốn cặp chính xác, không lỗi worker |
| API thô | RED 3 đạt/6 lỗi → candidate 9/9; endpoint/mã khác/request/dữ liệu lỗi giữ |
| HTTP thật | Ba ca VI/EN/ZH/ba ảnh trong DB tạm, lời đúng và cleanup giữ; 0 lỗi/egress, host exit0 |
| Review ứng dụng | Đã kiểm một lần, không finding; không review lại khi ghép hash khớp |
| Ghép | `6f089b6d01efc88f120f15439fb0b8968e6f906ed689ffce4fb46ae2804fc3c0`, đúng candidate |
| Liên quan | Một lượt:357 Node đạt/31 lỗi và Python collection error do dictionary epoch |
| Phục hồi | Chỉ lỗi/chưa thu thập:150 Node đạt; tổng507 Node riêng biệt; Python200 đạt/2 lỗi nền |
| Đối chiếu nền | Hai ID Python chạy đúng Git BASE vẫn lỗi: trần500dòng cũ và câu đăng kýZH cũ |
| History mới | Bốn record/pin a519b7ce…;48 Node/47 Python, review riêng không finding |
| Metadata/compile |137tệp,32đạt/một lỗi POSIX cũ trên Windows/0mới;app.py+4Python compile0;LinuxCI còn phải đạt |
| Phát hành | Chưa CI/gộp/cập nhật ứng viên |

Không cộng các nhóm chồng nhau để suy toàn ứng dụng đạt. Root probe
nền lần đầu lỗi do `__file__` khi chạy `-c`; sửa đúng harness, lần đo
sau cho hai lỗi nền cùng ID/nguyên nhân. Không phải lỗi worker/app.
Không đổi pin/fixture/assertion cũ; test API chính đọc nguồn thô.

PR #829 đã giao CI46254880947/Web46258413504/runtime3decca55,
456 ảnh thực, 48 trạng thái công khai, receipt đã đọc lại.

## Giới hạn

Không đăng nhập production; không mở paid call, tạo phiên thật, đổi
ENV/ví/PayOS/Bot/engine/backend/dữ liệu khách. Mã lỗi khác, đăng ký,
MFA/Telegram, lifecycle/race còn lại, responsive/AX, thiết bị/Safari,
mất mạng và phiên khách production vẫn mở. Motion cuối.
WHOLE_GOAL_COMPLETE=NO.
