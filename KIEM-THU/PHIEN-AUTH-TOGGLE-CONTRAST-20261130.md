# Phiên kiểm tra màu chữ Hiện/Ẩn

## Cập nhật đã giao — 30/11/2026

- **Trạng thái hoàn tất giao hàng (`DELIVERED_BOUNDED`)**: PR #835 đã merge và deploy lên Web runtime ở phiên bản `88e3a6305cbf3427bf74f44ae35da65ae9d83e75` (tested HEAD `89d426c9ee5b7b7b6711b65bd906f0642a002b34`). Phần mã ứng dụng chỉ đổi 1 cặp CSS chính xác do Antigravity 4.0 Extra High thực hiện (PR còn có phần tài liệu và test); không sửa thêm ứng dụng và không thay đổi auth, provider, ENV, Bot, engine, ví, PayOS hay dữ liệu production.
- **Bảo toàn 6 case kiểm thử gốc**: Giữ nguyên chính xác 6 mã case và toàn bộ lịch sử cũ ở phần dưới, không tạo thêm case giả lập mới; trạng thái hẹp `DELIVERED_BOUNDED` chỉ thay thế phần trạng thái chờ giao của PR #835 / đợt hiệu chỉnh màu hẹp này ở bên dưới, không thay thế các mục chờ khác không liên quan trong lịch sử cũ.
- **Bằng chứng CI & deploy**: CI run `46323499511` thành công cả 2 nhóm (18 trang, 456 bản ghi, 456 hash PNG thực tế). Web deploy run `46327203510` khớp chính xác 8 hash mã nguồn/dịch vụ/health và đối chiếu tài nguyên public `8+8+17`.
- **Kiểm tra thực tế sau deploy & biên nhận**: Ghi nhận 8 view, 24 mẫu hover ổn định hoặc Tab focus thật, 8 PNG, 0 lỗi và 0 lượt submit. Biên nhận công khai tại Issue #689 (comment `7263620197`) và PR #835 (comment `7265082303`) khớp đúng `1184` ký tự; 4 checkbox trên PR đã được đánh dấu sau khi đọc lại đối chiếu.
- **Đối chiếu kết quả cũ & CI recovery**: Kết quả local cũ đã đối chiếu với bản nền trước sửa `04ff62e2` (`167 PASS / 4 FAIL / 3 setup ERROR`) vẫn được giữ nguyên trung thực. Đợt khôi phục CI (`601 Node / 52 Python PASS, 0 FAIL`) chỉ sửa cấu phần test (`test-only`), không sửa mã ứng dụng.

ID=AUTH-PASSWORD-TOGGLE-CONTRAST-01
BASE=04ff62e27584239eb1e9d527f36f9bf825607f7e
BRANCH=codex/auth-toggle-contrast-20261130
TRACKER=Issue689/comment7263620197
STATUS=LOCAL_TARGETED_PASS_WITH_DOCUMENTED_BASELINE_FAILURES_DELIVERY_PENDING
SPEC=docs/superpowers/specs/2026-11-30-auth-password-toggle-contrast.md
SOURCE=KIEM-THU/DANH-SACH-CASE.md

Sáu case ATC-DARK/LIGHT/NATIVE/KEYBOARD/PROTECTED/DELIVERY.
Một Antigravity4ExtraHighR1,exact1pair,workerfailures0.
CandidateCSSLFc4691faac5a6a80327e469246079241c377437223bc842bcbbe8d831e74d8761.

- [x] Native72PASS0FAIL/24CSSresponses/24PNGhashes;minlight5.332450,
  mindark6.146926.3locale/2theme/3901440/hoverfocus.
- [x] MộtreviewNOFINDINGS,reverse/unownedbyte/sourceđúng.
- [x] NativecomponentRED2lightPASS2darkFAIL→GREEN4trongaggregate167PASS.
- [x] So7mục lỗi vớiBASE:4FAIL3setupERRORsame,0new;khôngcollectionerror.
- [x] Docs/metadata/compile/protected/prepush.
- [ ] CIđúngHEAD/456ảnh,merge/Webdeploy/runtime/assets/public/receipt.

CSScomponent lànativeCSSengine+markup côlập/forcedpseudostates.
Fullactualapp72 là bằngchứng riêng,không thay bằng componenttest.
Khôngrepeat72/keyboard6. Baseline3setupERROR dooldVMfixturethiếu
querySelector;rawaggregatefieldcollectionErrors3đượcphânloạilạilàsetup,
loggốcgiữ,không appbug/workerfail. 7mục nàykhôngđượctínhPASS.
Keyboard6/90names/84Tabs/5redirects chỉ390dark/reduced,khôngfullAX.
Không auth/config/provider/wallet/Bot/engine/productiondata/motionchange.

Metadata186tệp32PASS/1POSIXcũWindows/0new,compile2exit0.
Remote main04ff/Issue689OPEN/22labels/12required/PRbranchrỗngđúng.

PR835 đã có; lượt46321740684 dừng tại hai so sánh toàn tệp với
bản cũ. Đây là phần bộ kiểm tra chưa nhận đúng bốn dòng màu mới.
Giữ nguyên mọi kỳ vọng cũ; thêm bộ chuyển đổi chỉ nhận đúng một
cặp sửa đã duyệt. Mẫu sai, trùng hoặc thiếu một phần phải bị từ chối.
Không sửa thêm giao diện; chờ lượt kiểm tra mới trước phát hành.
Nhóm liên quan đã chạy một lần:601caNode/52caPython đạt,0lỗi.
Không chạy lặp72mẫu giao diện,4mẫu thành phần,6trang bàn phím
hoặc nhóm167ca trước đó.
