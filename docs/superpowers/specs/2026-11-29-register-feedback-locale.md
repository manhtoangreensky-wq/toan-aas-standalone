# AUTH-REGISTER-FEEDBACK-LOCALE-01 — lời báo tạo tài khoản đúng ngôn ngữ

Đang đọc và áp dụng skill owner-governed-codex cho task này.

BASE `7fc8e31a686d007b607f2e6ffce28c0a024872c3`, PR #830 đã giao.
Nhánh `codex/register-feedback-locale-20261129`; cùng Issue #689,
contract `7256220861`. Không có checklist mẹ cạnh tranh.

## Phạm vi và kết quả

Chỉ `static/portal/portal-auth.js`, năm cặp từ Antigravity
4.0 Extra High R1; Root ghép cơ học, không tự viết lại ứng dụng.

1. Riêng `/auth/register` + `INVALID_EMAIL`, hiển thị:
   - VI: `Địa chỉ thư điện tử chưa hợp lệ. Vui lòng kiểm tra lại.`
   - EN: `Please enter a valid email address.`
   - ZH: `请输入有效的邮箱地址。`
2. Riêng toast thành công tạo tài khoản dùng lại
   `text.registeredBody` đã có; vẫn có điều kiện nếu chưa có tài khoản,
   không tiết lộ tài khoản đã tồn tại hay khẳng định thành công mọi lúc.
3. Giữ 180 giá trị cũ và thứ tự; thêm ba khóa `invalidEmail`.
4. Giữ `/auth/login` + `LOGIN_DENIED` đã giao. Mọi endpoint/mã lỗi/
   thông điệp lạ/fallback/error.payload/request/options/headers/body/
   fetch/HTTP giữ nguyên; không dịch tự động nội dung tùy ý.
5. Giữ clearEmailDraft, mật khẩu/confirm được xóa, setBusy/finally,
   điều hướng và các nhánh đăng nhập/MFA/Telegram khác.

Không helper/chữ ký mới, dependency, CSS/motion/storage/backend/
auth policy/CSRF/ENV/Bot/route-engine/provider/ví/PayOS/dữ liệu khách.
Mười tệp trạng thái cũ không được đọc hoặc thay đổi.

## Bằng chứng đã khép trước khi ghép

- Một Antigravity R1 kết thúc0, năm cặp đúng, workerfailures0.
- Raw12: RED3đạt/9lỗi → candidate12/12, không lỗi thu thập.
- Review độc lập candidate và rawtest một lần: không finding.
- Ba ca lỗi HTTP thật VI/EN/ZH: lời đúng, INVALID_EMAIL giữ, xóa
  mật khẩu/mở nút/ở nguyên trang giữ; ba ảnh,0error/egress/block.
- Ba ca thành công HTTP thật mới trong DBtạm: toast DOM được bắt
  trước điều hướng đúng registeredBody của immutable BASE; backend
  message gốc không đổi, lời mailbox/adapter không ra toast. Notice/
  locale/clear draft đúng; không Set-Cookie từ register; ba tài khoản
  thật trong DBtạm, ba ảnh; hostexit0/0error/egress/block/sourceheld.
- Nguồn candidate LF SHA256:
  `4906f2b932e91d8a834dd55a04dde242275805856101534c0c6538a2a17b34c2`.

Các kết quả trên giữ theo hash, không chạy lại chỉ để ghi sổ.
Không thử tạo tài khoản hoặc sai mật khẩu trên production. Không
coi kiểm wording là chứng minh toàn bộ xác thực hoặc provider LIVE.

## Checklist theo thứ tự

- [x] Ba audit độc lập: REGISTER/MFA/Telegram; chỉ REGISTER mở sửa.
- [x] Tái hiện lỗi register bằng HTTP thật; source/test/đề xuất khép.
- [x] Candidate12/12, review một lần, sáu ca HTTP/6ảnh đạt.
- [x] PR830 giao xong: CI46263522523,Web46266837549,
  runtime đúng BASE,456ảnh; receipt Issue689/7254875478 và
  PR830/7256497713 đã đọc lại, bốn cổng tick.
- [x] Ghép năm cặp bằng apply_patch; attest đúng candidate.
- [x] Một aggregate liên quan; chỉ phục hồi lỗi/bị ảnh hưởng.
- [x] Nếu oldreader lỗi thực, đầu vào lịch sử hữu hạn và pressure/
  review riêng; không đổi pin/fixture/assertion cũ để làm xanh.
- [x] Vận hành/so gốc/phiên Tester/metadata/compile local.
- [x] Đối chiếu nhánh chính/Issue/nhãn/PR trực tiếp trước push.
- [ ] Một PR, exactHEADCI/ảnh thực, gộp đúng cây nguồn.
- [ ] Web-onlydeploy/runtime/assets/trang công khai/receipt đọc lại.

MFA/Telegram phản hồi khác, nativevalidation/fullauth/draft/race/
responsive/AX/device/Safari/offline/signedproduction vẫn mở; motion cuối.

## Phụ lục oldreader — chỉ sau lỗi thật

Aggregate liên quan đã cho Node auth-return dừng và Python lỗi thu
thập ở auth-return/public-auth-natural-history, cùng nguyên nhân
`Unreviewed auth login error history`: recordAPI đã thêm nhánhregister.
Giữ app đã kiểm và mọi pin/fixture/assertion cũ.

Cho phép fixture `tests/fixtures/auth-register-feedback-history.json`,
hai helper `auth-register-feedback-historical.mjs` /
`auth_register_feedback_historical.py`, hai pressure mới; nối helper
mới trước `auth-login-error-historical` JS/Python và bóc input mới
trong hai pressure auth-login-error cũ. Không đổi chữ ký hàm cũ.
Năm record đúng proposal,LF/CRLF unique count,thiếu/đổi/trùng/cắt
dở phải từ chối;byte ngoài vùng,sai target và idempotence phải giữ.
Raw12 mới không nhập helper. Một review riêng cho lớp kiểm thử mới.

Đã đo related564Nodeunique=341giữ+223phục hồi failed/uncollected,
247Python đạt/hai lỗi cùngGitBASE,0mới. Newhistory59Node/58Python,
reviewriêngNOFINDINGS. Metadata147tệp,32đạt/một lỗi POSIX cũ trên
Windows/0mới;test/scriptmetadata đúngBASE,compile5Pythonexit0.
Lệnh gói đọc GitHub trước đây hết thời gian xét quyền. Đã khép bằng
CLI tách riêng29/11:main7fc8e31a đúngBASE,Issue689OPEN,22labels
có đủ nhãnTester,PR nhánh trống. Localcommit4b8d998a giữ23tệp.
Không thay quyền hoặc bỏ chốt;không suy Internet hỏng từsandbox.
