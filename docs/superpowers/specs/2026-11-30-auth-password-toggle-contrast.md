# Chữ Hiện/Ẩn dễ đọc khi chọn trên nền tối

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
