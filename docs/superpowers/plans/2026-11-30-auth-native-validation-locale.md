# Native validation locale implementation plan

> For agentic workers: Root owns the lifecycle; application implementation
> consists only of accepted Antigravity exact proposals. No worker Git/VPS.

**Goal:** lời nhắc nhập liệu theo ngôn ngữ Web, giữ điều kiện nhập và xác thực.
**Architecture:** năm exact pairs trong một UI file; history chỉ ở test.
**Tech Stack:** FastAPI, vanilla JS, Node/Python, isolated Chrome.
**Spec:** `docs/superpowers/specs/2026-11-30-auth-native-validation-locale.md`.
**BASE:** b232a63284cb85b89123f836e0177cf4d2d2db7e.

note rõ là chia plan chi tiết ra thành từng spec kèm theo kết quả cần đạt
để qua spec khác, với spec đơn giản thì chạy nhiều spec một lúc, nếu spec
phức tạp thì làm từng spec.

## Global constraints

Giữ 216 giá trị cũ/thứ tự và byte ngoài năm cặp; thêm sáu = 222.
Giữ native constraints, submit/auth/backend/CSRF/session/draft/route.
Không Bot/engine/provider/ví/PayOS/ENV/dữ liệu/CSS/motion. Không kiểm lại
27 primary hoặc native đã hoàn tất chỉ để tăng số; Root orchestration
mistakes không tính worker failure. Không claim real auth từ UI test.

## Các bước theo thứ tự, mỗi bước 2–5 phút

1. [x] Đo chín native cases cùng tiếng Việt trong ba app locale; raw27 RED.
2. [x] Hai proposal sessions độc lập; ghép bốn + một cặp trong candidate
   ngoài repo; `node --test` hai primary -> 27 PASS/0 FAIL.
3. [x] Một source review và native Chrome -> 9 messages/9 corrections/
   12 guards/3 PNG; exact hash ở spec, no form submission.
4. [x] Khép PR833 receipt rồi tạo nhánh từ actual merged runtime.
5. [x] `static/portal/portal-auth.js`: áp đúng năm worker pairs, reverse
   trở về BASE; candidate LF hash khớp spec. Không author logic mới.
6. [x] Thêm hai primary portable và finite history fixture/helper/tests;
   compose bốn Telegram test files, giữ pin/assertion/fixture cũ.
   Một aggregate liên quan + new history, các primary/native giữ theo hash.
7. [x] Đo lỗi cùng ID trên immutable BASE nếu cần; tài liệu vận hành/
   chức năng gốc/Tester/checklist, metadata/compile/source/protected.
8. [ ] Source commit, hai Web provenance files, một PR đúng HEAD; CI
   18 trang/456 records và đối chiếu 456 PNG thực.
9. [ ] Merge exact tree, exclusive forward Web deploy, runtime tám hash/
   dịch vụ/health, tệp công khai/cache, VI/EN/ZH public render, receipt.

## File interfaces

`portal-auth.js` consumes native input validity + existing locale dictionary;
new helper private, no export. Invalid capture calls false; input calls true
before existing rememberEmailDraft. Native flags continue owning validity.
Test-only inverse consumes one finite fixture and reconstructs actual BASE;
it never alters runtime or weakens existing expected values.

## Verification

Candidate primary and native gates above are completed, not planned counts.
New history expected 59 Node/58 Python; only terminal output can establish
actual counts. Regression failures require exact BASE comparison. A failed
criterion stays open; delivery and parent-goal completion are separate.

Actual35commands:996Node/578PythonPASS,twoPythonBASE-equivalentfail,
0new. History59Node/58Pythonđạt theo aggregate+58actualcollectIDs.
Primary27/native9giữđúnghash,khôngrerun.117oldfixturesheld,reviewhistory
NOFINDINGS. Metadata180tệp32PASS/1unchangedWindowsPOSIXfail/0new,
compile5exit0,remote đúng. Source/CI/deploygate tiếp theo.
