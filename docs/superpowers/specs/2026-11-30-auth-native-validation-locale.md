# Lời nhắc nhập liệu theo ngôn ngữ đang chọn

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=AUTH-NATIVE-VALIDATION-20261130
BASE=b232a63284cb85b89123f836e0177cf4d2d2db7e
BRANCH=codex/native-validation-locale-20261130
TRACKER=Issue #689, cùng comment 7260121766

## Kết quả cần đạt

Trên trang đăng nhập và tạo tài khoản, lời nhắc thiếu thông tin, địa chỉ
thư chưa hợp lệ và mật khẩu quá ngắn dùng đúng tiếng Việt, Anh hoặc Trung
khách đã chọn, không phụ thuộc ngôn ngữ cài trong Chrome.

Không thay đổi điều kiện nhập liệu hoặc cách gửi biểu mẫu. Khi khách sửa
nội dung, xóa đúng lời nhắc do phần này tạo; lỗi riêng của nơi khác giữ nguyên.

## Thiết kế đã nghiệm thu

Hai phiếu Antigravity 4 Extra High lượt 1, trả đề xuất, không ghi repo:

- AUTH-NATIVE-VALIDATION-COPY-01: bốn cặp thay thế chính xác; sáu giá trị
  mới và helper private `localizeAuthValidation(input, resetOnly)`.
- AUTH-NATIVE-VALIDATION-EVENTS-01: một cặp thay thế; nghe invalid ở capture
  và xóa lời nhắc sở hữu ở input, giữ nguyên lệnh lưu bản nháp thư điện tử.

Helper chỉ nhận form `auth-login` hoặc `auth-register` có data-portal-form.
Dùng native valueMissing/typeMismatch/tooShort, minLength nguyên dương.
Lỗi custom không thuộc ba câu đang sở hữu được giữ nguyên. Reset-only
không tạo lỗi mới. MFA, form khác và phần tử rời không bị thay đổi.

Giữ 216 giá trị cũ và thứ tự; thêm sáu = 222. Candidate đã kiểm:
`cb30cee33b79d77032a9e296e49835deae77e6bea0bd02e1d49408de542ab993`.
Mọi byte ngoài năm cặp giữ nguyên. Không coordinator-authored app logic.

## Phạm vi và vùng khóa

Ứng dụng chỉ `static/portal/portal-auth.js`, năm cặp đã nghiệm thu.
Không đổi field/primaryForm, HTML required/type/min/max/autocomplete/
novalidate, submitAuth/reportValidity, payload, server validation,
session/CSRF/quyền, Telegram/MFA, route/bản nháp, CSS hoặc motion.
Không Bot/engine/provider/ví/PayOS/ENV/secret/dữ liệu production.

Kiểm tra mới: hai primary, fixture hữu hạn năm record/năm marker, helper
JS/Python và pressure test JS/Python. Bốn tệp Telegram test/helper chỉ
thêm bước bóc lớp input mới trước assertion cũ; fixture/pin/assertion cũ
giữ nguyên. Không import helper kiểm thử vào mã ứng dụng.

Ngoài ra cho phép đúng hai lệnh workflow kiểm tra, tài liệu vận hành/đối
chiếu gốc, checklist mẹ, phiên Tester/case list, metadata hiện hữu và hai
tệp bằng chứng Web do công cụ chuẩn sinh. Không thay workflow triển khai.

## Bằng chứng trước tích hợp

- RED: 27 lỗi do thiếu helper/listener, không lỗi thu thập test.
- Một aggregate candidate: 27 đạt, 0 lỗi, đúng nguồn candidate; hai worker
  đúng 4+1 cặp, 0 worker failure. Review một lần: không finding.
- Chrome thật: chín ca thông báo, chín lần sửa nội dung và 12 guard đạt.
  Ngôn ngữ browser en-US, app VI/EN/ZH; ba PNG 390×844, không tràn/lỗi
  trang/yêu cầu lạ, host exit 0, source/candidate giữ nguyên.
- Lượt chụp ảnh ban đầu để lại style rỗng do Playwright che caret.
  Sửa riêng checker sang caret initial; giữ hai ca/two corrections/bốn
  guard đã đạt, chỉ chạy tiếp bảy ca/corrections và tám guard còn thiếu.
  Không thay app, không gọi lại worker hoặc quy lỗi worker.
- SQLite tạm chỉ đọc sau khi dừng host: không account/session/challenge/
  factor. Không gửi biểu mẫu thật hay thử xác thực thật.
- PR833 giao đầy đủ trước tích hợp: runtime BASE trên, CI hai nhóm đạt,
  456 ảnh thực, Web cập nhật và ba trang công khai; receipt Issue/PR đọc lại.

## Checklist nghiệm thu

- [x] Tái hiện trên Chrome và RED; hai worker đúng phạm vi, full MAP.
- [x] Candidate 27/27, old values/order/unowned bytes giữ; review.
- [x] Actual native input/flags/correction/foreign guard và ảnh.
- [x] PR833 đủ delivery receipt; nhánh từ đúng bản đang chạy.
- [x] Tích hợp chính xác năm cặp và test; một aggregate liên quan, chỉ
  failed/affected/uncollected recovery khi cần; đối chiếu lỗi BASE.
- [x] Tài liệu, phiên Tester, metadata, compile, comparators, prepush.
- [ ] Một PR, CI đúng HEAD, 18 trang/456 bản ghi/456 PNG thật.
- [ ] Merge đúng cây, Web-only deploy, runtime/tệp/trang công khai và
  receipt được đọc lại trên cùng Issue/PR trước tick.

Toàn goal còn auth lifecycle/draft/race, responsive/accessibility,
thiết bị/Safari, offline/cache và signed-production. Motion làm cuối.
Không coi thành công câu chữ là thành công xác thực hoặc toàn hệ thống.

Đã đo một aggregate35lệnh:996NodePASS0FAIL,578PythonPASS2FAIL.
HaiPythonID cũng fail khi đọc immutableBASEb232a632,0lỗi mới trong nhóm so.
History59Node nằm trong aggregate;58Python có58IDcollect thật và0lỗi
trongfilemới,khôngrerun.11testfiles/stagingexact,117fixturecũheld.
History review không finding. Metadata180tệp32PASS/1POSIXcũWindows/
0new,compile5exit0;remoteMain/Issue689/22labels/PRbranchrỗng đúng.
CI/delivery vẫn còn mở.
