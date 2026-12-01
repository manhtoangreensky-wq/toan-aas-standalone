# Phiên kiểm thử — hướng dẫn trạng thái và kết quả Giọng nói

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=`VOICE-FLOW-COPY-04`; cùng Issue689/comment7316306564.
BASE=`e05f3a3410ad5c562016d7c36e51c2eff9569e54`.
Nhánh `codex/voice-flow-copy-20261201`.
Ứng dụng LF SHA256:
`9cc0380c5b82ca003255951eb0c1312fe936abcef04489b17bdbd2701f52f72a`.
Trạng thái: `DELIVERED_BOUNDED_PR847`; merge/runtime
`ebd5a96712529995b062655d31f922529fc7e8a2`. CI46705150227 và
Web-only46712496882 thành công; actual18page/456record/456PNG đã kiểm,
runtime8hash/3services/health/public8+8+17 khớp. Receipt Issue689/
comment7316306564 đọc lại44033ký tự; PR847body7324ký tự exact.
Đây là spec có giới hạn đã giao, không phải toàn goal hoàn tất.
Source checkpoint: `08ee30e3e93d28206c33bc3933f0054e1636c67c`;
tree `7f62b02e3eebf0e78fb66bbb3d157f32b23ebb4d`.

| Case | Mức | Điều kiện đạt | Bằng chứng hiện tại |
|---|---|---|---|
| VNF-COPY | vừa | 24 hàng/71 giá trị tự nhiên VI/EN/ZH, một ZH giữ | Primary75 nằm trong nhóm145 đạt |
| VNF-GUARDS | nặng | Giữ 0/unknown, quote/quyền, tracking, file/tải/bàn giao, raw escape | Ba protection đạt ở cả BASE và sau; test cũ giữ |
| VNF-HISTORY | nặng | Leaf24 hàng riêng, 13 input hooks; old assertions/pins/leaves giữ | JS145+882/Python47+483 đạt, các nhóm tệp không trùng |
| VNF-NATIVE | nặng | VI/EN/ZH × 390×844/1440×900, hub→clone/preview thật | 6 nhóm/18 ca/24 quan sát chữ, mọi ca và click attempt1 |
| VNF-EVIDENCE | nặng | 18 PNG thật; host STOP/counter/source khớp | Toàn18 PNG signature/byte/hash/size;3 ảnh đã xem,5hash nguồn giữ,hostSTOP0 |
| VNF-PROTECTED | nặng | Ngoài 24 hàng app đúng BASE; provider/ví/data0 | Đảo toàn LF exact; chỉ một tệp app thay đổi |
| VNF-DELIVERY | nặng | Tài liệu/Tester/metadata/provenance/exact CI/artifacts/merge/Web deploy | PR847/CI46705150227/deploy46712496882/runtimeebd5a967 và receipt đọc lại đạt |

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
67627.3746ms; nhóm 3 Python47 pass73.31s; nhóm14 Python483 pass107.68s.

Native trên checkpoint08ee30e3 exit0,18ca/24chữ/18PNG;0lỗi console/
trang/request ngoài/hostblock/tràn ngang,0ảnh thất bại/thử lại. Bộ đếm
register1/login3/locale2/logout0 khớp Node/host đã dừng exit0.
Nămhash nguồn vật lý giữ. Đã mở3ảnh đại diệnVIhubmobile/ENclonemobile/
ZHpreviewdesktop. Chỉ2key mới phủnative,22key giữ unit-only.

Prepare đầu bắt lỗi literal tìm hàm khác khoảng trắng trong công cụ;
AG sửa đúng1literal, prepare sau exit0. Không coi lỗi đó là lỗi app
hoặc bỏ qua chuẩn bị. Reviewer tích hợp độc lập không có
Critical/Important; không chạy lại các suite đã đạt.

Không chứng minh full auth/race/account switch/thiết bị/Safari/AX/
offline/motion/provider output/signed production/full goal.
