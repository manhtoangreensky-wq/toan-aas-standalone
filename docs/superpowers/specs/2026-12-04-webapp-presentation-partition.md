# WebApp — tách nhóm kiểm giao diện, giữ đầy đủ điều kiện phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=WEBAPP-PRESENTATION-PARTITION-20261204
BASE_SHA=eebc8bbe3f39c90604b7b8496d7d0e4c44d4057f
TRACKER=Issue689; PR859 hiện hữu, không mở tracker hoặc PR cạnh tranh.
STATUS=LOCAL_VERIFIED; metadata/provenance và CI mới còn mở.

## Vấn đề đã đo

CI47211501090 bị hủy vì job vượt45phút, không phải assertion thất bại.
Nhóm giao diện chạy21:54:28→22:36:49UTC ngày03/12:42phút21giây.
Đủ172lệnh giữ đúng inventory workflow:128nhómNode,9512testđạt/0lỗi;
44nhómpytest,1853testđạt. Các tổng này chỉ là những nhóm CI đã hoàn tất,
không cộng với các nhóm local có giao nhau.

Critical contracts bắt đầu22:37:50UTC và bị job hủy sau56giây, trước
timeout riêng12phút; log quiet tới80% không đủ định danh test đang chạy.
Browser/artifact và authenticatedQA chưa chạy. Vì vậy chưa merge/deploy.
Tối ưu helper đã đạt phép so ngữ nghĩa nhưng không khắc phục giới hạn
thời gian của việc ghép mọi nhóm vào cùng một job.

## Kết quả cần đạt và phạm vi

Tách nguyên172lệnh thành hai script, chạy bằng matrix hai runner riêng.
Không đổi lệnh, tham số, thứ tự trong mỗi nửa, assertion, fixture,
hash, GitBASE hoặc thời gian cho phép. Verify chỉ chạy khi cả hai nửa
đạt; authenticatedQA tiếp tục phụ thuộc Verify.

Mã được phép:

- `.github/workflows/webapp-quality.yml`: chuyển nhóm giao diện sang
  job `presentation`, matrix `group: [a, b]`, `fail-fast: false`,
  tên `Presentation regressions (${{ matrix.group }})`, timeout45phút.
- `scripts/ci/presentation-a.sh`:90lệnh đầu,64Node/26Python.
- `scripts/ci/presentation-b.sh`:82lệnh sau,64Node/18Python.
- `tests/webapp-presentation-partition.test.mjs`: kiểm thứ tự/đủ lệnh,
  GitBASE độc lập, dây chuyền fail-closed và shell fail-fast.

Tool biên nhận cục bộ ngoài repo chỉ được đổi số job2→4 và danh sách
tên bắt buộc; giữ nguyên exactHEAD,18page/456record/PNG/hash/counters.
Không công bố đường dẫn máy hoặc nội dung phiên kiểm thử riêng.

Ứng dụng, Bot, SubDub, route-engine, auth, provider, ví, PayOS, ENV,
dữ liệu production, deploy workflow và mọi test cũ đều được bảo vệ.
Không tăng timeout, bỏ bài kiểm, cho phép lỗi hoặc sửa code ứng dụng.

## Mốc chia đã đo, không đoán theo số dòng

Sau lệnh90:

```bash
python -m pytest --noconftest -q tests/test_free_tools_readable_colors_historical.py
```

Lệnh91 mở nửa sau:

```bash
node --test tests/image-composer-native-locale.test.mjs tests/image-composer-native-locale-history.test.mjs tests/image-composer-receipt-normalization.test.mjs tests/image-composer-receipt-pipeline.test.mjs tests/image-composer-results-locale.test.mjs tests/image-composer-feedback-locale.test.mjs tests/image-composer-feedback-actions.test.mjs tests/image-composer-other-routes.test.mjs
```

Log hiện hành đo nửa đầu21phút15,186giây và nửa sau21phút06,051giây,
chưa gồm setup runner mới; không dùng làm lời hứa thời gian CI kế tiếp.
Không thấy output/fixture được sinh ở nửa đầu để nửa sau tiêu thụ.
Các test dùng nguồn/fixture/Git đã commit hoặc thư mục tạm riêng.

Mỗi runner giữ checkout `fetch-depth: 0`, Python3.11, Node20, devdeps và
cổng provenance trước cài dependency. Script dùng header
`#!/usr/bin/env bash` và `set -euo pipefail`, sau đó nguyên lệnh đã tách.
Workflow gọi `bash -x scripts/ci/presentation-${{ matrix.group }}.sh`.
Không yêu cầu executable bit trên Windows.

## Checklist và tiêu chí mở khóa

- [x] Kết luận timeout và128Node/44Python được đối chiếu với log thật.
- [x] Mốc90/82lệnh có timestamp và rà dependency đầu ra.
- [x] Worker trả test mới; RED6/6 trước khi áp workflow/scripts.
- [x] Worker trả relocation; ba file khớp172lệnh BASE, không mất/lặp.
- [x] Test mới6/6GREEN;26hợp đồng workflow cũ đạt và app diff giữ nguyên.
- [x] Tool biên nhận yêu cầu đúng bốn job, mọi cổng ảnh/hash giữ nguyên.
- [ ] Tài liệu vận hành/đối chiếu gốc/phiên Tester/provenance cập nhật.
- [ ] Push cùng PR859, CI mới đạt đủ bốn job trên đúng HEAD.
- [ ]18page/456record/474ảnh hiện hành được kiểm, không lấy ảnh lịch sử.
- [ ] Merge đúng tree đã kiểm; Web-only deploy/runtime/assets/live riêng.

Root chỉ áp proposal Antigravity. Hai session có thể làm song song:
relocation workflow/scripts/tool và một test mới, file không giao nhau,
chỉ trả JSON trong capsule. Test được áp và chạy trước workflow.
Worker không có quyền Git/VPS/ENV/API/provider/ghi ứng dụng.

Gate cuối vẫn là mọi job SUCCESS, đủ ảnh/hash và kiểm Web thực tế; không
coi thay cấu trúc job hoặc giảm thời gian trên giấy là đã khắc phục.
WHOLE_GOAL_COMPLETE=false; các mục UI/UX/motion gốc giữ nguyên thứ tự.

Lượt local đầu: test mới5/6đạt, test5 chọn nhầm vùngBASE; không đổi
workflow để chiều test sai. R2 chỉ sửa đúng vùng năm bước chuẩn bị và
thêm positive-control cho Bash.26hợp đồng workflow/governance cũ đã
đạt; toàn bộ application/helpers/fixtures/deployworkflow giữ nguyên.
R2 cuối khớp nguyênproposal,167dòngkhôngtrắng;6/6đạt715,8855ms.
Review độc lập:Critical0/Important0/Minor0,172commandmismatches0,
protectedVerify/authenticatedjobsexact. Đây chưa phải CI4job hoặcLIVE.
