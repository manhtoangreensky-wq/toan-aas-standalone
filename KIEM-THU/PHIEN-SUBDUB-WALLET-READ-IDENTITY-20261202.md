# Phiên kiểm thử SubDub — chữ ký đọc ví và định danh Telegram

TESTER_PROJECT_ID=TESTER-RT-ADMISSION-PREFIX-20261202
TESTER_PROJECT_STATUS=READY
SPEC_ID=RT-ADMISSION-PREFIX
REPO=manhtoangreensky-wq/toan-aas-standalone
BRANCH=codex/subdub-wallet-read-identity-20261202
BASE_SHA=01566a7e26dd866db9dbf4ac54d90ca4d245b12c
INTEGRATED_MAIN_SHA=c06f6376c220a6b174c6f22d4e910ad97c32d530
TESTED_SOURCE_SHA=41a60e8929fc1c4b09883cb78376249c3de3ea97
TRACKING_ISSUE=675
BUILDER=Antigravity
INDEPENDENT_REVIEW_AND_VERIFICATION=Codex

## Lỗi cần bắt đúng

Tài khoản Web đã liên kết Telegram có định danh dạng `telegram-` cộng mã số.
Khi đọc ví, Web ký nguyên dạng này; Bot bỏ tiền tố trước khi kiểm tra chữ ký.
Trình duyệt thực tế nhận `CORE_BRIDGE_UNAUTHORIZED`, không xác minh được số dư
và không tạo được phiên dịch trực tiếp.

Đã đo trên cùng tài khoản, chỉ đọc: cách gửi hiện tại401/SIGNATURE_INVALID;
cách gửi theo định danh canonical của Bot200/oktrue. Không công bố định danh
hoặc số dư.

## Tám ca tại chỗ

Nguồn: `tests/test_bridge_wallet_read_identity.py`.

1. GET wallet với tiền tố và cùng chủ thể phải ký/đọc bằng mã canonical.
2. GET wallet/history với cùng đầu vào phải hoạt động tương tự.
3. Wallet với mã số sẵn có giữ hành vi.
4. Wallet/history với mã số sẵn có giữ hành vi.
5. GET ngoài phạm vi ví giữ nguyên actor/query/chữ ký.
6. POST ghi ví dùng transport giả giữ nguyên actor, body và chữ ký; không ghi ví thật.
7. Actor và target khác nhau giữ nguyên sự khác nhau và bị từ chối.
8. Định danh tiền tố không phải mã số không được biến thành tài khoản hợp lệ.

Ca 1–2 đã RED trên nguồn chưa sửa; sáu ca kiểm soát đạt.
Ca 7 đã thắt chặt để đòi đúng actor/target cũ và ACTOR_ID_MISMATCH.
Sau áp dụng bản vá, nhóm wire và bộ nền đạt 104 ca, 3 cảnh báo phụ thuộc.
Đối chiếu lịch sử: 21 JavaScript đạt; Python 15 ca và 13 subtest đạt.
Không cộng các nhóm trùng ca thành tổng mới; không thay kiểm thử live.
Ngoại lệ tệp cũ đã được Owner cho phép: bản vá đúng trọng tâm từ 507
lên 515 dòng, chỉ thêm 8 dòng.
Sau đồng bộ main: 121 ca Python, 13 subtest và 47 ca Node đạt.
Kiểm tra metadata migration riêng đạt; chưa có kết quả live sau phát hành.

## Ca chạy trên bản đã triển khai

Chỉ mở sau exact-head CI, merge, deploy và đối chiếu runtime.

- Dùng phiên đăng nhập bình thường của đúng tài khoản thử; không sửa role,
  liên kết Telegram, số dư, cookie hoặc cấu hình để vượt điều kiện.
- Mở `https://app.toanaas.vn/subdub`, làm mới trang và kiểm tra yêu cầu wallet
  từ chính giao diện. Ghi HTTP/envelope/error code và trạng thái số dư.
- Đọc wallet/history bằng đường sở hữu hiện hành; kiểm tra không lộ định danh,
  credential hoặc log nội bộ trong phản hồi.
- Bấm Start một lần với EN→VI/LIVE_DUB_BILINGUAL/giọng Nam Minh hiện có.
- Nếu số dư thực không đủ hoặc có chặn khác, ghi đúng chặn đó. Không tự cộng Xu,
  bỏ guard hoặc gọi lặp provider.
- Nếu qua admission, thực hiện đúng `LIVE-A-STOP-DIAG-01-CONTRACT.md` với nguồn
  NASA81.748333s, một lần Play, không PiP, không loop và không Start trùng.

## Bằng chứng và giới hạn

Lưu output test, diff, CI/deploy/runtime revision, ảnh UI và trace đã ẩn nhạy cảm
tại thư mục bằng chứng của task và liên kết về Issue675.
Baseline:96passed/3warnings; RED:2failed/6passed/2warnings.
Live trước sửa:1Start/0createPOST/0WebSocket, số dư chưa xác minh.

Không ghi toàn bộ SubDub PASS khi mới đọc ví được. Chất lượng, âm thanh, độ trễ,
export, ổn định và các ca original LIVE-A/B/C/D vẫn giữ tiêu chí riêng.

