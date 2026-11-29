# Kế hoạch AUTH-LOGIN-ERROR-LOCALE-01

BASE `3decca55d105169a50e2094393075dabfb7a5f05`.
Nhánh `codex/login-error-locale-20261129`; cùng Issue #689.
Spec: `docs/superpowers/specs/2026-11-29-login-error-locale.md`.

note rõ là chia plan chi tiết ra thành từng spec kèm theo kết quả cần
đạt để qua spec khác, với spec đơn giản thì chạy nhiều spec một lúc,
nếu spec phức tạp thì làm từng spec.

1. [x] Đọc nguồn, tái hiện ba ngôn ngữ và khóa phạm vi một mã lỗi.
2. [x] Antigravity R1: đúng bốn cặp; RED/GREEN chín ca, ba lượt HTTP
   thật với candidate; review độc lập không finding.
3. [x] Đợi PR #829 được giao: CI `46254880947`, cập nhật Web
   `46258413504`, runtime đúng BASE; 48 trạng thái công khai đạt.
4. [x] Ghép đúng bốn cặp bằng `apply_patch`; helper chỉ đọc đối chiếu.
5. [x] Thêm bản portable của chín ca; một lượt kiểm liên quan, giữ
   ca đã đạt và chỉ kiểm lại lỗi/phần bị ảnh hưởng sau sửa có phạm vi.
6. [x] Nếu cần, đầu vào lịch sử hữu hạn mới và pressure/review riêng;
   không nới kỳ vọng cũ hoặc thay pin.
7. [x] Vận hành/so gốc/phiên kiểm thử/metadata/biên dịch; đóng cổng
   trước push. Mọi bằng chứng candidate còn giữ, không chạy lại thừa.
8. [ ] Commit nguồn, cập nhật hai báo cáo xuất xứ Web, một PR.
9. [ ] CI đúng HEAD và 456 ảnh; gộp đúng cây nguồn; cập nhật riêng Web,
   kiểm bản chạy/tệp công khai; đọc lại báo cáo trên Issue/PR.

Không thử sai mật khẩu trên production. Các xác minh ký vào phiên khách,
thiết bị thật/Safari, mất mạng, accessibility và motion vẫn theo thứ tự
trong checklist mẹ; motion cuối. Không thu hẹp toàn goal vào lỗi này.
