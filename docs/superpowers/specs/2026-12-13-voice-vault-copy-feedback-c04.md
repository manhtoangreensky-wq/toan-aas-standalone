# C04 — thông báo sao chép hồ sơ tại trang đích

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=STEP6-ISOLATED-DELTA/C04-DUPLICATE-DESTINATION-FEEDBACK.
Ngày 13/12/2026; standalone, Issue689.
BASE_SHA=5478ebad25378cadfadd85aaaeabd9d12db80ddf.
REVIEWED_SOURCE_HEAD=733476a73504d099b8d38c3c732a155c5febd0df.
Tested BASE677f và main5478 có cùng tree
`294bff4d87f7a39899ccadd62cbaf018d008a878`; source pins giữ khi tạo nhánh.

## 1. Lỗi và kết quả

Sao chép hồ sơ thành công ở ba ngôn ngữ nhưng toast còn opacity0 thì
`location.assign` tải tài liệu khác. Khách không thấy thông báo thành công.
Không sửa bằng ép opacity, sleep, lưu thông báo qua storage hoặc đổi motion.

Chuyển tới bản sao trong cùng tài liệu; xóa projection chi tiết/cue nguồn,
đọc đúng bản sao rồi mới hiện thông báo theo catalogue hiện hữu.
Epoch phiên phải được chụp trước mutation await; kiểm currentness trước
và sau phần chờ. Không thêm POST/retry hoặc đổi dữ liệu sao chép.

## 2. Phạm vi khóa

Ứng dụng chỉ `static/portal/integration.js` +60/-2:
helper `showDuplicatedVoiceVault`, snapshot phiên và callsite duplicate.
Mười bốn tệp còn lại là functional test, fixture/inverse JS/Python,
C12 input seams, runtime trace comparator và CI bắt buộc.
Danh sách đầy đủ nằm trong readiness cùng ngày và source seal.

Protected: Bot/SubDub/route-engine/provider/wallet/PayOS/backend/auth config,
API/payload/CSRF/idempotency/revision/mutation helper, catalogue/motion,
12 action khác, 10 Owner YAML untracked, raw Bot audit evidence.
Không ENV/secret, paid call, production data hoặc sửa application khác.

## 3. Acceptance và bằng chứng

| AC | Điều kiện | Bằng chứng |
|---|---|---|
|01|Snapshot epoch trước await; route/session/enabled/view capability current trước/sau read|7 functional +5 independent capability controls|
|02|push đúng copy route, clear old detail/cue; chỉ toast đúng ID/ready/current|functional/read failure/null/wrongID/fallback +native3|
|03|Thông báo đúng VI/EN/ZH, nội dung khách không bị dịch|catalogue thật và ảnh ba locale|
|04|Giữ API/payload/revision/idempotency/busy và12 action khác|runtime10;153 trace không đổi,3 duplicate-success full intentional delta|
|05|Inverse đúng ba record và physical source raw; giữ old pins/assertions|JS14/Py47;negative JS1FAIL/Py1FAIL trước inverse đúng mong đợi;transitive154+273|
|06|Mandatory CI trước partition, tail10→11;172command90/82,bốnjob/needs/permissions giữ|RED test5→GREEN5 và Bashcase6 đã giữ:6distinct|
|07|Native localhost ba locale, toast nhìn thấy/readback/reload/cleanup|3PASS0FAIL0NR,3PNG fullydecoded;Root+Tester đã xem|

Antigravity R1 thiếu view-capability guard: một implementation failed round.
R2 sửa đúng guard và test catalogue; không có Codex implementation repair.
SPEC/context thiếu ở QA prep không tính app/worker fail. Mechanical copy
lỗi thứ tự một dòng CI của Root đã trả về exact proposal, không sửa logic.

## 4. Trạng thái và cổng tiếp

LOCAL_SCOPED_ACCEPTANCE=PASS theo Tester độc lập, không wholeC04.
Receipt native SHA256
`6c7ccf0ce59940a5b65d9b83e18650fc3e540c92c8a6652f0e1898994b5d4344`.
Nguồn733476a7 đã khóa; không rerun nhóm đạt vì docs/HEAD.

Tài liệu/current operations/initial feature comparison/Tester→Web-only
provenance→push remote github→draft PR→CI→merge→Web-only deploy→runtime.
Signed production output là gate riêng, không suy từ HTTP200/hash.

Các phần C04 khác và C01–C14 chưa đủ bằng chứng vẫn mở. Motion7a→7b cuối.
Lịch sử script chưa có UI đọc lịch sử; hậu tố tên bản sao EN/ZH hiện hữu
giữ riêng backlog locale. Không dùng bản sửa toast để đóng các mục đó.
