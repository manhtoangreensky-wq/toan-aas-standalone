# AUTH-MFA-FEEDBACK-20261129 — lời báo đăng nhập đúng ngôn ngữ

Đang đọc và áp dụng skill owner-governed-codex cho task này.

BASE `966d4a2b4d4e6b1bb6b50880152e4c57f114956d`, PR #831 đã giao:
CI `46278339100`, Web deploy `46281970042`, runtime đúng BASE,
18 trang và 456 bản ghi/456 PNG đã đối chiếu hash; sáu trang công khai
đạt, receipt Issue689/7256220861 và PR831/7258670638 đọc lại chính xác.
Nhánh `codex/mfa-feedback-locale-20261129`, cùng Issue689,
contract comment `7258216101`. Một nhánh/PR cho cả hai spec dưới đây.

## Phạm vi khóa

Chỉ `static/portal/portal-auth.js`, đúng 10 cặp đề xuất của hai phiên
Antigravity 4.0 Extra High R1. Root chỉ ghép cơ học; không sửa lại logic
ứng dụng nếu chưa có hai lần worker sai cùng tiêu chí.

### A — AUTH-MFA-ERRORS-LOCALE-01

Kết quả: bảy mã lỗi đã biết hiển thị câu tự nhiên VI/EN/ZH. Cả bảy
chỉ tại `/auth/login/mfa`; riêng `WEB_TOTP_MFA_UNAVAILABLE` thêm tại
`/auth/login`. Thông báo chưa thể xác minh phải nói rõ chưa đăng nhập.
Map cục bộ trong nhánh API lỗi; kiểm string và own-key, giữ thông điệp
lạ, tên thuộc prototype, endpoint sai, generic fallback và error.payload.
Thêm 21 giá trị từ điển, không helper/chữ ký/dependency mới.

### B — AUTH-SIGNIN-SUCCESS-LOCALE-01

Kết quả: ba nhánh đã thành công trong `submitAuth` dùng câu đúng locale,
không đưa câu tiếng Việt thô từ máy chủ ra giao diện Anh/Trung.

- Yêu cầu bước xác minh: dùng `text.mfaBody`, không chuyển trang hoặc
  xóa bản nháp địa chỉ trước khi xác minh.
- Xác minh hoàn tất: dùng `text.mfaSuccess`, giữ nguyên clear/navigation.
- Đăng nhập mật khẩu thành công: dùng `text.loginSuccess`.
- Thêm sáu giá trị từ điển. Toast trước chuyển trang có thể ngắn;
  không nhận bảo toàn thông báo sau chuyển trang.

Giữ nguyên 183 giá trị cũ và thứ tự, tổng mới 210. Giữ request/HTTP/
headers/body/fetch/identity, LOGIN_DENIED/INVALID_EMAIL/register,
validMfa/state/cleanup/finally/route, session/CSRF/backend/quyền.
Không ENV/credential/MFA settings/enrollment, dữ liệu khách/production,
Bot/engine/provider/ví/PayOS, CSS/motion. Mười state cũ không đọc/sửa.

## Bằng chứng đã đạt, không chạy lại để cộng số

- Raw RED: A 6 đạt/24 lỗi, B 0 đạt/9 lỗi; không lỗi thu thập.
- Hai R1 terminal0, đề xuất đúng 4+6 cặp, worker failures0.
- Candidate một aggregate39/39; 183 giá trị/order/byte ngoài vùng giữ.
- Review độc lập không finding. Hash LF candidate:
  `391379680054acc999860e0a28b9b8efb22e8bf356fb8d161079d2fd6ae50275`.
- Ba HTTP thật nhánh unavailable, UI api/toast thật trong login DOM,
  VI/EN/ZH, ba PNG, không account/session/factor. Không biểu mẫu MFA thật.
- Ba đăng nhập bằng biểu mẫu thật với account DB tạm, bắt toast đúng
  locale trước chuyển; ba PNG, ba session tạm, không factor. Đã quan sát
  yêu cầu dashboard rồi chủ động chặn; chưa kiểm trang đích đã đăng nhập.
- Cả hai host tạm exit0,0 page/console/unexpected, sourceheld.
- Nhánh required/completed MFA chỉ có boundary-double proof, không
  tuyên bố xác minh yếu tố thật hoặc production auth thành công.

## Lớp kiểm thử lịch sử — chỉ sau lỗi old-reader đã đo

Một probe trên candidate bằng helper cũ đã trả
`Unreviewed auth register feedback history / 0 !== 1`.
Thêm fixture 10 record/10 marker, JS/Python finite inverse test-only,
pin SHA256 `7569fac1df65e815bcdacac759ec24e6744cdb22125e5c0a14ce6da2262747e0`.
BASE fixture là bản merge đã giao, không source commit mồ côi.
Nối trước old-register validation và bóc epoch mới ở hai pressure input.
Giữ pin/fixture/assertion cũ; raw primary không nhập history.

Allowlist bổ sung: hai primary mới, fixture/hai helper/hai pressure mới;
hai register helpers và hai pressure cũ chỉ composition; workflow thêm
hai lệnh test; tài liệu/Tester/metadata/hai provenance Web.
Không import helper test từ ứng dụng.

## Checklist thứ tự

- [x] RED → hai worker độc lập không ghi repo → candidate39 → review.
- [x] Sáu HTTP/DOM mới và sáu PNG; giới hạn rõ, không real-factor claim.
- [x] PR831 giao hết và receipt trước khi đổi nguồn.
- [x] Ghép 10 cặp bằng apply_patch, đối chiếu candidate/hash/source giữ.
- [x] Portable primary exact, finite history/pressure, một aggregate hồi quy;
  chỉ phục hồi lỗi hoặc chưa thu thập, giữ ca đã đạt.
- [x] Vận hành/đối chiếu chức năng gốc/phiên Tester/metadata/compile.
- [ ] Commit nguồn, provenance, một PR/exactHEAD CI/456 PNG.
- [ ] Merge đúng cây/Web-only deploy/runtime/assets/public render/receipt.

Goal mẹ vẫn mở: Telegram/nativevalidation/lifecycle/draft/race, responsive,
accessibility, thiết bị/Safari/offline và signed-production; motion cuối.

## Kết quả sau ghép

Một aggregate 28 lệnh: 749 Node đạt/0 lỗi;418 Python đạt/hai lỗi tĩnh.
Hai ID của `test_auth_bundle_split_contracts.py` (trần500dòng và
literal đăng kýZH cũ) chạy trên immutable BASE cũng lỗi,0mới trong
nhóm so sánh. Không nhận toàn pytest xanh. History mới114Node đạt;
Python history113case thu thập đúng file,aggregate không có lỗi ở file mới.
Review history độc lập không finding; không chạy lại aggregate.
Portable primary39 chỉ đổi đúng dòng đường dẫn nguồn;native6 giữ
theo hash. Mọi pin/fixture/assertion cũ giữ nguyên, không reverse-import
từ ứng dụng. Evidence `mfa-feedback-related-nov29.json`,
`mfa-feedback-python-baseline-nov29.json`,test-integration và hai review.
Metadata158tệp32đạt/1POSIXcũ trênWindows/0mới;compile5Pythonexit0.
Main/Issue689OPEN/22nhãn/khôngPRnhánhtrùng đã đối chiếu trực tiếp.
