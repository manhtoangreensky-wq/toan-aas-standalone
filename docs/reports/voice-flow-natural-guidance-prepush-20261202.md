# FLOW04 — báo cáo trước phát hành, 02/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=`VOICE-FLOW-COPY-04`; cùng Issue689/comment7316306564.
BASE=`e05f3a3410ad5c562016d7c36e51c2eff9569e54`.
Nhánh `codex/voice-flow-copy-20261201`.
Source checkpoint=`08ee30e3e93d28206c33bc3933f0054e1636c67c`,
tree=`7f62b02e3eebf0e78fb66bbb3d157f32b23ebb4d`.
Trạng thái: local source và native giới hạn đạt; chưa push/PR/CI/merge/deploy.

## 1. Nội dung và phạm vi đã kiểm

Ứng dụng chỉ thay24hàng từ điển/71giá trị VI/EN/ZH. Một giá trị ZH
guarded giữ nguyên. Giá0/unknown, quyền/xác nhận, receipt/fingerprint/
expiry, tracking, report/file/tải/bàn giao và nội dung khách không đổi.
Đảo24tuple về chữ cũ khôi phục nguyên nguồn BASE; current LF SHA256
`9cc0380c5b82ca003255951eb0c1312fe936abcef04489b17bdbd2701f52f72a`.

Mã ứng dụng, helper và test do Antigravity Extra High trả; Root chỉ
ghép nguyên văn đã review, chạy kiểm tra và điều phối Git/phát hành.
Mẫu input Root đầu thiếu shape/freshness được làm rõ, không tính
lỗi worker. Một preimage và việc bỏ input chống lộ URL được trả đúng
hai cặp sửa, sáu cặp khác giữ. Không có Root sửa logic trước hai lỗi
cùng tiêu chí. Python chỉ gộp import; native chỉ đổi định dạng
AST/comments exact, rồi sửa một literal anchor qua worker.

13 tệp test/helper cũ chỉ thêm bước đọc FLOW04 trước Steps03. Không
sửa old assertion/pin/fixture/leaf. Hai leaf mới hữu hạn24hàng, memo
thành công tối đa2, guard trước lookup, không cache lỗi; Python no-op
giữ đúng đối tượng input hiện tại. Workflow chỉ thêm3lệnh kiểm mới,
giữ nguyên lệnh/cap cũ và deploy workflow.

## 2. Bằng chứng đã đo, không cộng checkpoint cũ

| Lượt | Kết quả thực tế |
|---|---|
| Raw primary trên BASE | 75ca:4đạt/71lỗi đúng câu chữ/0skip;7525.618ms,exit1 |
| New+adjacent Node,4tệp |145đạt/0lỗi/0skip;8365.5386ms,exit0 |
| Affected Node,16tệp khác |882đạt/0lỗi/0skip;67627.3746ms,exit0 |
| New/identity/FBC Python,3tệp |47đạt/0lỗi;73.31s,exit0 |
| Affected Python,14tệp khác |483đạt/0lỗi;107.68s,exit0 |
| Actual app compile | app.py và2tệp Python mới,exit0; standalone không có bot.py |
| Workflow comparator | Xóa3lệnh thêm thì khôi phục toàn BASE LF;cap giữ |
| Native prepare | Node/Python compile,pins,GET/POST,source sạch đúng checkpoint;exit0 |
| Native thực |6nhóm/18ca/24quan sát chữ/18PNG;mọi ca/click attempt1,exit0 |
| PNG thực |18signature/byte/hash/size khớp;3ảnh VI/EN/ZH đã xem |
| Host/counter | STOPexit0;register1/login3/locale2/logout0 khớp Node/host |
| Lỗi native | console0/page0/unexpected0/hostblock0/overflow0;5sourcehashgiữ |
| Review tích hợp độc lập | LOCAL_INTEGRATION_REVIEW_PASS;Critical0/Important0;khôngreruntest |

Chỉ2key clone/preview tới tự nhiên phủnative;22key giữunit-only.
Ảnh crop vùng đã kiểm không lộ tài khoản/mật khẩu, không bị thanh
cố định che tại vị trí quan sát. Không dùng ảnh này để nhận toàn
responsive/AX/motion hoặc thiết bị thật đã đạt.

## 3. Tài liệu hiện hành, đối chiếu gốc và Tester

`TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md` ghi ứng viên mới tách bản
PR845 đã giao. `02-CHUC-NANG-GOC-VA-HIEN-TAI.md` đối chiếu yêu cầu
gốc08/10 và20/10 về giá/quyền/tracking/report với hành vi giữ nguyên.
Các mốc “chưa giao” cũ được giữ làm lịch sử, không dùng làm runtime mới.

Phiên Tester `KIEM-THU/PHIEN-VOICE-FLOW-NATURAL-20261202.md`,7caseVNF,
đã nối vào nguồn case/hướng dẫn; cùng Issue689 và mẫu/nhãn có sẵn.
Không tạo Issue/Project/PR trống hoặc cấp lại quyền đăng nhập.
Metadata và provenance phải đo/cập nhật đúng checkpoint cuối trước push.

## 4. Ranh giới và cổng phát hành

PROVIDER_CALLS=0 cho sản phẩm; WALLET_MUTATIONS=0;
PRODUCTION_DATA_WRITES=0. Không sửa Bot/route-engine/ENV/secrets,
auth/backend/provider/PayOS hoặc dữ liệu khách. Không đọc/sửa/stage/
xóa10legacy state YAML. Không công bố private backup path hoặc
secret của máy chủ kiểm tra.

PUSH_GATE chưa mở cho tới khi metadata/provenance/diff/secret đủ.
Một PR cho toàn lô. Exact HEAD CI và actual artifacts phải đạt trước
merge; merge tree phải khớp tree đã kiểm; Web-only deploy/runtime/
services/health/public-byte proof là các cổng riêng. Không gọi provider
để làm kiểm thử giống thật. Full auth/races/AX/device/Safari/offline/
signed production và motion vẫn mở; whole goal chưa hoàn thành.
