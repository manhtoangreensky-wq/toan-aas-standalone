# Register Feedback Locale Implementation Plan

> For agentic workers: use the existing Antigravity proposal workflow.
> Root integrates only accepted exact bytes; no worker repository writes.

Goal: lỗi địa chỉ và phản hồi tạo tài khoản dùng lời tự nhiên VI/EN/ZH
với ý nghĩa có điều kiện và xác thực giữ nguyên.
Architecture: năm cặp trong portal-auth.js, ba khóa mới; không helper/
chữ ký/API/dependency hoặc backend mới.
Tech Stack: FastAPI, vanillaJS/CSS, Node raw tests, isolated Chrome.
Spec: `docs/superpowers/specs/2026-11-29-register-feedback-locale.md`.
BASE `7fc8e31a686d007b607f2e6ffce28c0a024872c3`.

## Global constraints

Một nhánh/PR/cùng Issue689-comment7256220861. Tất cả 180 giá trị
cũ và mọi byte ngoài năm cặp giữ; LOGIN_DENIED cũ là comparator.
Không Bot/engine/provider/ví/PayOS/ENV/productiondata/motion.
Giữ raw/candidate/native/review đã đạt bằng hash; không lặp để cộng số.

note rõ là chia plan chi tiết ra thành từng spec kèm theo kết quả cần
đạt để qua spec khác, với spec đơn giản thì chạy nhiều spec một lúc,
nếu spec phức tạp thì làm từng spec.

## Ordered steps, mỗi thao tác 2–5 phút

1. [x] Sourceaudit ba phiên độc lập, rồi HTTP lỗi ba ngôn ngữ.
2. [x] Raw12 RED → Antigravity R1 → candidate12GREEN → review một lần.
3. [x] Sáu HTTP candidate thực/6ảnh:ba lỗi bị ảnh hưởng+ba thành công mới.
4. [x] PR830 giao xong và receipt đọc lại trước khi đổi nguồn repo.
5. [x] Ghép đúng năm cặp; helper attest chỉ đọc xác nhận hash4906f2b9.
6. [x] Thêm portable rawtest; một aggregate source-reader/regression,
   giữ kết quả đạt và phục hồi chỉ lỗi/chưa thu thập/bị ảnh hưởng.
7. [x] Chỉ sau lỗi sourceepoch thật mới thêm finite inverse; pressure
   LF/CRLF/missing/changed/duplicate/partial/unknown và review riêng.
   Primary mới không nhập historyhelper.
8. [x] Vận hành/so chức năng gốc/phiên Tester/metadata/biên dịch local.
9. [x] Chốt commit nguồn local4b8d998a theo kết quả đã nghiệm thu.
10. [ ] Đối chiếu remote thật trước push;hai báo cáo xuất xứ Web,
   đóng prepush rồi một PR. Không tự tạo bảng/Issue mới.
   Remote29/11 đã đo main7fc8e31a/Issue689OPEN/22labels/PRempty;
   còn hai báo cáo xuất xứ và push/PR.
11. [ ] CI đúng HEAD/18trang/456ảnh → gộp đúng cây → Web-onlydeploy →
    runtime8hash/services/health → publicassets → publicview → receipt.

Không đăng ký/login production để kiểm lời. Các cổng còn thiếu của
goal mẹ vẫn giữ; không đóng goal chỉ từ spec này. Motion cuối.
