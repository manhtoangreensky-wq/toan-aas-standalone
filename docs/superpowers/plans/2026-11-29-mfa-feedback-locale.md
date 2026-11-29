# MFA Feedback Locale Implementation Plan

> For agentic workers: use the accepted Antigravity proposal workflow.
> Root owns integration and delivery; workers do not write repository source.

Goal: câu báo đăng nhập/xác minh đúng VI/EN/ZH, không đổi xác thực.
Architecture: 10 cặp trong một UI file, 27 khóa mới; không helper ứng dụng
hoặc backend/dependency mới. History chỉ ở tests.
Tech Stack: FastAPI, vanilla JS, Node/Python, Chrome localhost.
Spec: `docs/superpowers/specs/2026-11-29-mfa-feedback-locale.md`.
BASE `966d4a2b4d4e6b1bb6b50880152e4c57f114956d`.

## Ràng buộc chung

Một branch/PR/cùng Issue689-comment7258216101. Giữ183giá trị cũ/order,
request/error.payload/state/cleanup/route/register/quyền/backend.
Không Bot/engine/provider/ví/PayOS/ENV/production data/CSS/motion.
Tái dùng kết quả đã đạt theo hash, không chạy lại cho số đẹp.

note rõ là chia plan chi tiết ra thành từng spec kèm theo kết quả cần
đạt để qua spec khác,với spec đơn giản thì chạy nhiều spec một lúc,
nếu spec phức tạp thì làm từng spec.

## Các bước 2–5 phút, giữ một gate chung sau ghép

1. [x] Đọc source, RED39, giao hai proposal độc lập trong hai thư mục,
   đầy đủ MAP; giữ nguồn repo đến khi PR831 giao xong.
2. [x] Candidate39/39, review một lần, sáu HTTP/DOM/sáu PNG mới.
3. [x] Xác nhận PR831 receipt/runtime; tạo nhánh từ đúng merge BASE.
4. [x] Ghép đúng 10 OLD/NEW của `auth-mfa-feedback-candidate-r1/edits.json`
   vào `static/portal/portal-auth.js`; attest hash39137968, đảo patch
   trả lại nguyên BASE, không code mới ngoài proposal.
5. [x] Đưa bảy test files staging vào `tests/`; primary chỉ thay nguồn
   bằng newURL tương đối. Ghép bốn-target composition patch đã đọc.
   Verify: `node --test tests/auth-mfa-feedback-history.test.mjs`
   →114 đạt; pytest file Python tương ứng →113 đạt.
6. [x] Giữ primary39 theo hash và một aggregate source-reader/auth/register/
   cleanup/route liên quan. Không chạy lại sáu HTTP candidate bởi source
   chỉ ghép byteexact. Failed/uncollected-only recovery khi cần.
7. [x] Đối chiếu pin/fixture/assertion cũ, source/runtime diff bảo vệ;
   update vận hành/gốc/Tester/master, đo metadata/compile local.
8. [ ] Prepush báo cáo đủ, remote đúngrepo/main/Issue/nhãn/khôngPRtrùng;
   commit source, refresh hai Web provenance, một PR.
9. [ ] CI exactHEAD, đọc456PNG, merge exacttree, forward-only Webdeploy,
   runtime8hash/service/health,8+8+17assets,publicrender/receiptreadback.

Không coi mocks là real-factor success; không đăng nhập hoặc tạo account
production. Các gate thiếu vẫn mở; không thu hẹp toàn goal theo đợt này.

Đã đo một aggregate:749Node/418Python đạt,hai Python lỗi tĩnh cùng
BASE,0new trong nhóm so. Newhistory114Node đạt;Pythonfile mới không
lỗi trong aggregate. ReviewhistoryNOFINDINGS. Không rerun39hoặc6HTTP.
113Pythonhistory được thu thập đúng file,không chạy lại test.
Metadata158tệp32đạt/1POSIXcũ/0mới,compile5exit0;remotemain/Issue/
22labels/PRempty đúng. Cổng provenance/CI/delivery còn chờ.
