# SubDub realtime export multiworker — báo cáo trước phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

```text
ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS
SPEC_ID=RT-EXPORT-MULTIWORKER
TASK=EXPORT_ONLY_DETACHED_SNAPSHOT_LOCAL_VERIFIED_LIVE_PENDING
BASE_SHA=80d180677cdec3859fae6c868e868bd75dabc818
SOURCE_HEAD_SHA=b6f9dc2573b0ff8254d9c1bdb040576a2c09d6d8
SOURCE_BLOB=c8a232aa0c1db197db21ea2837fb9ada6baa1eea
SOURCE_SHA256_LF=ad882c2678ac7eb01c9bec48b9710fe0917b8e0282aefc6eccef79910f2d4409
PRODUCT_FILES_CHANGED=copyfast_realtime_translate.py
PRODUCT_DIFF=31_ADDITIONS_1_DELETION_ONE_EXPORT_FUNCTION_ONLY
BASELINE_FAILURES=8_EXPECTED_EXPORT_ASSERTIONS_79_OTHER_PASS
BRANCH_FAILURES=0
NEW_FAILURES=0
PROVIDER_CALLS=0_THIS_SPEC
WALLET_MUTATIONS=0_THIS_SPEC
DEPLOY=NOT_YET
LIVE_PASS=NOT_YET
GOAL_COMPLETE=NO
LESSON_CANDIDATE=NONE
```

## 1. Lỗi thật và bản sửa

Sau lượt NASA ngày 02/12, SQLite giữ 10 cue nhưng các GET chính chủ qua hai
worker trả 10 cue hoặc SRT rỗng/VTT header-only. Root cause: cache tiến trình
được ưu tiên vô điều kiện trước dữ liệu bền vững. HTTP 200 không chứng minh
đầu ra hoàn chỉnh.

Antigravity đã đề xuất RED và hai bản GREEN trong lịch sử Tổng hợp Multi
SubDub. R2 terminal-only đạt 4 ca ban đầu nhưng Codex review phát hiện thiếu
cache CREATED/ACTIVE/PAUSED và refresh có thể thay shared registries. Trước
khi tiếp tục đã cập nhật scope/checklist tại Issue #675, comment7357921934.
Đây là thiếu sót spec của người điều phối; không mở worker thứ ba.

Candidate đọc một hàng snapshot owner/last_processed_seq/segments_json ở
export. Dữ liệu DB mới bằng hoặc hơn committed RAM được render qua đối tượng
tách rời. RAM mới hơn giữ nguyên. Không đổi cache object, ingress, claim,
lease, actor, unbilled hay settlement counter. Owner khác bị 403 từ cả hai
nguồn. DB unavailable/row vắng giữ transcript cache hiện có.

Chỉ đúng hàm export thay đổi. Khôi phục shared loader nguyên BASE; giữ
nguyên stream, Stop, SRT/VTT formatter, no-speech, provider/voice, auth, ENV,
schema, ví/giá/PayOS, Bot/worker/extension và các engine sản phẩm khác.

## 2. Kiểm thử độc lập

Mã BASE đầy đủ được lấy bằng `git show` và nạp vào module trong bộ nhớ;
không thay file source candidate. Cùng 87 ca behavioral/regression:
8 lỗi export mới đúng lý do và 79 pass. Các lỗi:

- 5 trạng thái cache cũ che cue persisted.
- Partial cache che cue persisted sau.
- Export DB-only đăng ký lại registry dùng chung.
- Cache owner mâu thuẫn DB owner không bị từ chối.

Candidate chạy nhóm lớn hơn gồm history/identity:
**107 passed, 13 subtests passed, 3 dependency warnings, exit0**.
Python source-history có 8 ca mới; Node history có 8 ca mới và tổng
**26 passed, exit0**. Không cộng các lần chạy trùng để phóng đại tổng số.

13 ca behavioral dùng SQLite tạm và mã export/persistence thật: 5 trạng
thái cache; partial; active chưa persist; active mới hơn DB; row vắng;
owner khác; DB-only không ghi registries; owner conflict; DB lỗi.

`py_compile` cho product và test mới đạt; `git diff --check` đạt. File test
mới chuẩn hóa CRLF→LF trước commit, không đổi logic sau lần test.

## 3. Source protection và review

Finite inverse chỉ khôi phục đúng block export đã duyệt; toàn bộ module
sau inverse bằng byte BASE. Ngoài export, shared loader, websocket, stop,
settlement và mọi hàm khác bất biến. SHA256 fixture mới được pin ở Python
và Node; fixture/pin/assertion cũ không thay. Pressure test từ chối xóa,
lặp, sửa predicate/owner/query, shared-state write và marker lạ.

Review độc lập chỉ đọc: **Critical0 / Important0**, code merge-ready.
Reviewer kiểm diff/source/tests và tự chạy diff-check; không tự nhận đã
chạy lại 107 test. Gate CI, deploy và live vẫn riêng, chưa được tick.

CI chỉ bổ sung một lệnh Node và một lệnh Python; giữ mọi test/gate,
timeout, target, quyền và hành vi deploy cũ.

## 4. Tài liệu và Tester

- Operations: `TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`, mục export03/12.
- Original/current: `TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`, đối chiếu
  plan30/11 mục5–9; JSON/95%/latency/LIVE-A/B/C/D/receipt chưa được nhận PASS.
- Source cases: `KIEM-THU/DANH-SACH-CASE.md`.
- Tester session: `KIEM-THU/PHIEN-RT-EXPORT-MULTIWORKER-20261203.md`,
  ID `RTEXP-20261203`, source HEAD nêu trên, ready cho exact-head CI/live export.
- GitHub tracker duy nhất: Issue #675 của `toan-aas-standalone`.

## 5. Runtime và giới hạn nghiệm thu

SSH20:27:52UTC ngày02/12 xác nhận Web80d18067/Botbd17f16f/worker917155b1,
tracked source sạch, các service active/running, NRestarts0, health hợp lệ.

Lượt Codex Web accepted18:42:11UTC, disconnect19:25:46UTC và journal ghi
reconnectable detach. Persisted ACTIVE không chứng minh socket còn chạy.
2,613,200ms audio, 653 bridge success, 43 settled blocks và 12 final segments
không chứng minh video đã hoàn tất, playback rõ hay latency đạt.
Không triển khai bản timeout suy đoán; không tạo thêm session/provider retry.

Sau exact-head CI: merge tuần tự, đối chiếu merge tree; deploy Web-only exact
SHA nếu runtime/delta vẫn hợp lệ, rồi xác minh SHA/source/services/health.
Sau đó lặp bounded authenticated SRT/VTT GET của phiên thật, parse cue/text/
timestamps và lưu artifact. Không gọi provider để thử lại lỗi export.

Full goal còn mở: chưa đủ chất lượng95%, audio clarity, latency, LIVE-A/B/C/D,
JSON/control/receipt acceptance và demo cuối theo plan gốc.
