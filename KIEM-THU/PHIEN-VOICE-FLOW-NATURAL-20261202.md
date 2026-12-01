# Phiên kiểm thử — hướng dẫn trạng thái và kết quả Giọng nói

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=`VOICE-FLOW-COPY-04`; cùng Issue689/comment7316306564.
BASE=`e05f3a3410ad5c562016d7c36e51c2eff9569e54`.
Nhánh `codex/voice-flow-copy-20261201`.
Ứng dụng LF SHA256:
`9cc0380c5b82ca003255951eb0c1312fe936abcef04489b17bdbd2701f52f72a`.
Trạng thái: `LOCAL_GATES_IN_PROGRESS`; chưa phát hành.

| Case | Mức | Điều kiện đạt | Bằng chứng hiện tại |
|---|---|---|---|
| VNF-COPY | vừa | 24 hàng/71 giá trị tự nhiên VI/EN/ZH, một ZH giữ | Primary75 nằm trong nhóm145 đạt |
| VNF-GUARDS | nặng | Giữ 0/unknown, quote/quyền, tracking, file/tải/bàn giao, raw escape | Ba protection đạt ở cả BASE và sau; test cũ giữ |
| VNF-HISTORY | nặng | Leaf24 hàng riêng, 13 input hooks; old assertions/pins/leaves giữ | JS145+882/Python47 đạt; hồi quy mở rộng đang chạy |
| VNF-NATIVE | nặng | VI/EN/ZH × 390×844/1440×900, hub→clone/preview thật | Chưa chạy; không đánh dấu đạt từ đề xuất |
| VNF-EVIDENCE | nặng | 18 ca/24 chữ/18 PNG nếu thực đạt; host STOP/counter/source khớp | Syntax/Python prepare đạt; runtime chưa chạy |
| VNF-PROTECTED | nặng | Ngoài 24 hàng app đúng BASE; provider/ví/data0 | Đảo toàn LF exact; chỉ một tệp app thay đổi |
| VNF-DELIVERY | nặng | Tài liệu/Tester/metadata/provenance/exact CI/artifacts/merge/Web deploy | Chưa mở PR hoặc deploy; cùng Issue689 |

## Cách kiểm và ranh giới

Chỉ tài khoản/SQLite tạm localhost. `/voice` có hai mô tả trên thẻ;
bấm anchor thật sang `/voice/clone` và `/voice/preview` để kiểm hero.
Không chỉ navigate rồi gọi là tương tác. Sáu nhóm locale/viewport,
18 route cases/24 text observations/18 PNG chỉ ghi sau khi thực sự đạt.
Hai key native là `tool.clone.description` và `tool.preview.description`.
22 key còn lại `UNIT_ONLY_NOT_NATIVE`; không seed profile/report/job,
không ép guarded item hoặc mở execution. Câu ZH giữ không phủ native.

Host chỉ bổ sung GET `/voice` và `/voice/preview`, POST auth4 không đổi.
Không gửi form/tải mẫu/báo giá/tạo giọng/provider/ví/dữ liệu thật.
Ảnh crop vùng nội dung đã kiểm không email/tên/mật khẩu, không bị thanh
cố định che; hash/byte/kích thước lấy từ PNG thật.
Browser plugin không có; dùng Playwright/Chrome sẵn có, không cài mới.

Raw primary đọc full physical i18n/portal và renderer thật, không
normalizer/mock renderer. Mẫu Root đầu sai vị trí data/freshness đã
đính chính qua AG, không tính lỗi worker. R2 có một preimage không
khớp và bỏ đầu vào tấn công giả định; AG sửa đúng hai cặp, sáu cặp
khác giữ. Root không tự viết mã app/test/helper. Python302→300 dòng
chỉ gộp import; native344→167 chỉ định dạng, AST/comments exact.
Không lấy số dòng worker báo thay cho số đo.

Đã đo: RED71 fail/4 pass/0 skip 7525.618ms → nhóm 4 Node145 pass/
0 fail/0 skip 8365.5386ms; nhóm 16 Node882 pass/0 fail/0 skip
67627.3746ms; nhóm 3 Python47 pass73.31s. Nhóm khác/runtime chưa
được điền PASS.

Không chứng minh full auth/race/account switch/thiết bị/Safari/AX/
offline/motion/provider output/signed production/full goal.
