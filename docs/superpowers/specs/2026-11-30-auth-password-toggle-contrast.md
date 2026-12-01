# Chữ Hiện/Ẩn dễ đọc khi chọn trên nền tối

## Giao đợt sửa màu — 30/11/2026

- **Phạm vi và trạng thái:** Hạng mục hẹp `AUTH-PASSWORD-TOGGLE-CONTRAST-01` đạt trạng thái `DELIVERED_BOUNDED` (đã giao trong phạm vi giới hạn), không đại diện cho toàn bộ mục tiêu lớn. Các mục `PENDING` chờ giao trước đó ở phần dưới là lịch sử cũ; đợt cập nhật đặc tả này không đưa thêm thay đổi mã ứng dụng và không chạy lại kiểm thử.
- **Mốc mã nguồn và bản chạy:** PR #835 với commit đã kiểm thử (`tested HEAD`) `89d426c9ee5b7b7b6711b65bd906f0642a002b34`, bản chạy runtime `88e3a6305cbf3427bf74f44ae35da65ae9d83e75` và tree `5393761f889d3a62e26739a272259782e05b17b4`.
- **CI và triển khai chỉ phần Web:** Lượt CI `46323499511` đạt thành công cả hai nhóm trên 18 trang, 456 bản ghi và 456 ảnh PNG thật. Lượt triển khai chỉ phần Web `46327203510` khớp chính xác 8 mã băm nguồn, các dịch vụ và trạng thái health cùng 8 đối chiếu trực tiếp, 8 đối chiếu theo phiên bản và 17 đối chiếu tài nguyên cache.
- **Xác minh công khai:** Đã kiểm tra 8 góc nhìn công khai với 24 mẫu ở trạng thái ổn định, hover và focus thật cùng 8 ảnh PNG; ghi nhận 0 lỗi và 0 lượt submit; mã băm CSS và auth đang phục vụ thực tế khớp chính xác.
- **Biên nhận và PR:** Biên nhận tại Issue #689 (bình luận `7263620197`) và PR #835 (bình luận `7265082303`) đã đọc lại khớp chính xác 1184 ký tự; 4 ô kiểm trên PR được đánh dấu sau khi đọc đối chiếu lại.
- **Lịch sử kiểm thử giữ nguyên:** Đợt chạy cục bộ ghi nhận 167 bài PASS cùng 4 bài FAIL và 3 lỗi thiết lập (`setup ERROR`) giống bản nền trước sửa `04ff62e2`; lượt CI đầu tiên `46321740684` từng trượt 2 phép đối chiếu CSS theo bộ đọc cũ. Đợt khôi phục tổ hợp hữu hạn chỉ thuộc phần kiểm thử đạt 601 bài Node PASS, 52 bài Python PASS và 0 bài FAIL (không sửa mã ứng dụng, không lỗi worker). Bộ bằng chứng riêng gồm 72 kiểm tra native và 4 kiểm tra component tiếp tục được giữ tách biệt, không chạy lại.

---

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=AUTH-PASSWORD-TOGGLE-CONTRAST-01
BASE=04ff62e27584239eb1e9d527f36f9bf825607f7e
BRANCH=codex/auth-toggle-contrast-20261130
TRACKER=Issue689/comment7263620197
DEPENDENCY=PR834 đã giao đủ receipt trước tích hợp

## Kết quả cần đạt

Chữ của nút Hiện/Ẩn ở đăng nhập/tạo tài khoản dễ đọc khi rê chuột hoặc
dùng bàn phím trên bản tối. Chỉ đổi màu chữ, giữ nền, kích thước, vị trí,
focus ring, bản sáng, trạng thái thường và chức năng.
Mức chấp nhận chữ nhỏ là4.5:1 theo tiêu chí của đợt sửa này.

## Lỗi đã đo và đề xuất đã nghiệm thu

Ba darkfocusVI390 thực: chữrgb(13,148,136),nềnrgb(38,58,90),
12px,ratio3.055997:1. Hai lightregisterfocus thực đạt5.332450:1.
Mẫu nền trong suốt/chưa ổn định ban đầu không được chấm hoặc đoán kết quả.

Antigravity4ExtraHighR1 chỉ trả một cặp, thêm một rule riêng:

```css
html[data-portal-theme="dark"] .portal-auth-page--access .portal-password-toggle:is(:hover, :focus-visible) {
  color: var(--portal-ink);
}
```

Chèn sau rule hover/focus cũ; không thay rule cũ hoặc thêm token.
CandidateCSSLFhash:
`c4691faac5a6a80327e469246079241c377437223bc842bcbbe8d831e74d8761`.
OriginalCSSLFhash:
`a8c069167a5dc9b09efff89e5fe3c88a2288362e0742d29ff51cd5a693a61a5c`.
Một exact pair, reverseBASE/unownedbytesheld,0workerfailure.

Một lượt native72/72PASS: VI/EN/ZH×light/dark×390/1440×
login1/register2toggles×hover/focus. Đợi trạng thái CSS ổn định,
chỉ chấm màu thực đục; không đoán màu nền trong suốt.
Minimumlight5.332450,dark6.146926;24responseCSS/24PNGđúnghash,
hostexit0/sourceheld/candidateheld/0errors/egress. Root xem ảnh VI390
sáng/tối; review không finding. Chưa ghép candidate trướcPR834receipt.

## Phạm vi

Ứng dụng chỉ `static/portal/portal-theme.css`, một exact pair đã nghiệm thu.
Test mới `tests/test_auth_password_toggle_contrast.py`: native Chrome CSS
component regression bốn light/dark×hover/focus, không appserver/auth.
Dùng actualCSS và native CSS engine; đây không thay full-mounted72 proof.
Không thêm dependency; Chrome/websockets đã dùng ở CI. Thêm đúng một lệnh
pytest trong phase browser hiện có; không sửa helper dùng chung.

Tài liệu spec/plan/operations/gốc/Tester/checklist mẹ, cập nhật bằng chứng
keyboard trong R217-03, metadata hiện hữu và hai Web provenance files.
Không sửa JS/auth/backend/schema/session/CSRF/route/draft/provider/ví/
PayOS/Bot/engine/ENV/secret/productiondata/motion hoặc workflowdeploy.

## Keyboard audit đi kèm, không sửa ứng dụng

Sáu actualpublicVI/EN/ZHlogin/register,390dark/reduced:90lượtcontrol
cóAXname,84Tabsteps sau skip,skipEnterfocusmain,toggleEnter đúng.
NămprotectedGET307/login?next=... không HTML riêng tư;6PNG,
host0/0finding/error/egress/sourceheld. Đây không chứng minh fullAX,
contrast toàn app, thiết bị/Safari, production auth hoặc motion.

## Checklist

- [x] RED thực3darkfocus,AntigravityR1exactpair,privatecandidate.
- [x] Native72/72/24PNG,review,protected source held.
- [x] PR834receipt/runtime04ff62e2 trước tích hợp.
- [x] Native CSS component regression RED trước app edit; áp exactpair.
- [x] Một aggregate liên quan, giữ72/keyboard6theohash;soBASEfailnếucó.
- [x] Docs/Tester/metadata/compile/protected/prepush.
- [ ] Một PR,CIđúngHEAD/456ảnh,merge/Webdeploy/runtime/assets/public/
  receiptđọc lại. Chỉ tick theo bằng chứng.

Parent goal còn lifecycle/races/responsive/AX/devices/Safari/offline/
signedproduction;motion cuối. Một rule không đóng toàn goal.

Native component RED2lightPASS/2darkFAIL trướcghép; saughép4caseđạt
trong mộtaggregate14files:167PASS/4FAIL/3setupERROR. BảyID cũng lỗi
trênimmutableBASE04ff62e2,0new. BaERROR làfixtureNodecũthiếu
querySelector,khôngcollectionerror;rawledger banđầu đặt nhầm tênfield,
correctionrecordgiữloggốc. Khôngtínhthànhlỗiworker/ứngdụngmới.
Khônglặp167PASS/native72/keyboard6. Metadata186tệp32PASS/1oldPOSIX/
0new,compile2exit0,remoteđúng. CI/delivery còn mở.

## CI compatibility amendment — 30/11

PR835/headbad17289/CI46321740684 stopped at two exact-CSS comparisons
in `document-translation-history-pressure.test.mjs`; the current source
has exactly the approved 141-byte CSS addition. The mirror Python
comparison also reproduced one RED case before its test-only correction.
This is missing coordinator test composition, not an Antigravity failure.

Allow five new test-only files: the pinned one-pair
`auth-toggle-contrast-history.json`, JS/Python inverse helpers and their
pressure tests. Compose those helpers at the two existing document
old-reader entry points; add two commands to the same CI step.
Old fixtures, pins, assertions and raw native CSS checks stay unchanged.
Unknown bytes/foreign files survive; changed/duplicate/partial owned
records must fail closed. No further application edit or worker recall.

One affected old-reader aggregate, amendment review, refreshed metadata/
source evidence and a new exact-head CI are required before merge.
The failed run is retained; accepted native72/component/keyboard checks
are not repeated. Same PR835 and Issue689/comment7263620197.
Affected aggregate completed:601Node/52PythonPASS,0FAIL, including
the new12Node/12Python finite-inverse pressure cases. Native72/
component4/keyboard6/original167 aggregate were not repeated.
