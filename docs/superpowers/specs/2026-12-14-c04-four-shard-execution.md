# C04 — chia thực thi kiểm thử thành bốn nhóm nhỏ

Đang đọc và áp dụng skill owner-governed-codex cho task này.

Ngày14/12/2026 Asia/Saigon; thời điểm bằng chứng dưới đây ghiUTC.
SPEC_ID=C04-CI-DURATION-BALANCE;WORK_PACKAGE=FOUR-SHARD-EXECUTION-R1.
BASE/HEAD trước commit=95c74e43f68cf6c1380b6a40ad298411b2139867.
Nhánhcodex/ci-catalog-scan-performance-c04;tiếp tục cùng PR892/Issue689.
ContractIssue689comment7676774049,9059ký tự đã đọc lại nguyên văn.

## 1. Lỗi còn mở và giới hạn kết luận

PR892/run49133897939 kết thúc cancelled ngày13/12UTC.
A151143126601 thành công29m59s. B151143126297 chạy từ16:25:12Z đến
17:10:26Z,45m14s,annotation chính thức vượt45m0s.
Verify151158369511/Auth151158370343 skipped. Không retry nguyên trạng.

LogB thu một lần1063072bytes,SHA
aa3693f941a230fe88b409d3a245f3496163876964c76a1f0b20ec484452d8ab.
60/82lệnh đã bắt đầu;59lệnh hoàn thành cùngprefix2464.573s.
OldPR cùng59=1644.013s;oldmain2=2425.961s. Current+49.91%/+1.59%.
Không thấy Node/pytestassertionFAIL trong phần đã chạy,nhưng lệnh60
chưa xong và22lệnh chưa chạy không được tính là đạt.

Tối ưu catalogue đã đạt AC ngữ nghĩa/đo riêng của nó,không giải quyết
thời gian toànjob. Không quy timeout này thành hai lỗi implementation
của worker hoặc tự viết lại helper. Chưa chứng minh nguyên nhân runner.

## 2. Thay đổi có chủ ý

Đây là amendment rõ ràng: hai instancepresentation/bốn tổngjob cũ trở
thành bốn instancepresentation/sáu tổngjob bắt buộc. Không tuyên bố
invariant bốnjob vẫn giữ. Giới hạn45phút mỗi presentation giữ nguyên.

| ID | Nguồn chuẩn và vị trí một-based | Số lệnh |
|---|---|---:|
|a1|A, vị trí lẻ|45|
|a2|A, vị trí chẵn|45|
|b1|B, vị trí lẻ|41|
|b2|B, vị trí chẵn|41|

Giữ thứ tự tương đối trong mỗi nhóm. Xen hai nhóm của cùng nguồn
trả lại nguyên danh sách A90/B82. Toàn bộ172lệnh/flags là duy nhất
và nguyên văn; hai script gốc không đổi rawbyte.
Phần59prefixB đã đo chia lẻ/chẵn1427.987s/1036.586s; đây không phải
dự báo thời gian đủ nhóm hoặc CI PASS.

Chuỗi bắt buộc hiện hành:
presentation(a1,a2,b1,b2)→Verify Web App→Authenticated WebApp QA.
Tổng sáu job phải thành công;khôngif/ignorefailure/skip/adminbypass.
Verify/Auth body,needs,quyền,provenance và các prerequisite giữ.

## 3. Bốn tệp đã tích hợp nguyên văn Antigravity

| Tệp | Dòng | SHA256 LF |
|---|---:|---|
|scripts/ci/run-presentation-shard.mjs|108|266749a8a6110acba05b7edb1f1251dd4bcf96f502a87d72c1b56d30129205a9|
|tests/presentation-shard-routing.test.mjs|230|8925324b6fd916419bd403f0710a5e154ce4532c96772f5b973f16dda83568c1|
|.github/workflows/webapp-quality.yml|388|1ee8a924211f3aebbe520f6883447a5161d96764acb7e9c33324156fd25712eb|
|tests/webapp-presentation-partition.test.mjs|251|8a31bdb66df4531e24570de442b7031601294e469d8882efbcfa8b772b7c1477|

A:conversationd46e9b3d-b4ae-40e0-9adc-44a5b379a59d,twoNEWfiles.
B:conversation65a488ff-c9b0-4cae-8bb2-c162c4f3bf83,tenOLD/NEWrecords.
Hai phiênGemini4XHigh độc lập,không chung tệp ghi,đã terminalexit0.
Root chỉ chuyển exactproposal bằngapply_patch;không tự implement.
Worker đếm dòng109/247; số thực108/251,đều trong trần,không lỗi AC.

Runner kiểm rawSHA/header/LF/count/grammar của cảhai script trước
thực thi. CLI chỉ nhận a1/a2/b1/b2 và tùy chọn--list;--list chỉ inJSON,
không thực thi172suite. Unknown/extraargs fail trước spawn.
RealBash-euo pipefail chạy tuần tự và dừng ở nonzero/signal/spawnerror.
Import không tự chạy;array trả về mới,không sửa input.

Workflow chỉ sửa matrix,thêm một bước routing bắt buộc và lệnh gọi cuối.
Partitiontest chỉSHELL_CMD/case2,3,5;case1,4,6,7–12 vàcácpin/control
giữ nguyên byte. Mọi nguồn ứng dụng/Bot/SubDub/auth/engine/provider/
wallet/PayOS/ENV/data/motion đều ngoài phạm vi và không đổi.

## 4. Bằng chứng thực tế, không cộng trùng

Một nhóm physical checkout:
`node --test --test-concurrency=1 --test-reporter=tap
tests/presentation-shard-routing.test.mjs tests/webapp-presentation-partition.test.mjs`
→exit0,21PASS0FAIL0SKIP0CANCEL,TAP3268.3862ms/wall3366ms.
Gồm9ca mới vàđủ12ca cũ,Git/Bash thật,không chạy172suite cũ ở local.
RawA/B và ba helper/test catalogue đã khóa được so trước/sau.

Lượt trước thất bại88ms do NODE_OPTIONS đường dẫn Windows của
coordinator,trước mọi test;đã sửa dấu phân cách,không tính lỗi worker.
Một tên file bị Root chép thiếu trong giantline đã phục hồi exactAG
trước test;không thay assertion để đạt.
QA-onlyguard kiểm realpath trước3lần dọn đúng thư mục tạm;không
read-overlay/giả kết quả,không đổi ENV thường trú.

Chín inputworkflow sai đều bịassertion thực từ chối: thiếu/trùng/sai
nhóm,thiếu/if/bỏqualỗi bước routing,sai lệnh routing,--list thaythực thi,
skipjob. Chỉ thay đúng lần đọcworkflow trongVM;Git/rawscript/đọc khác
thật. MỗiVM đăng ký đủ12ca,chỉ gọi target2/3/5;không rerunpositive21.
Không cộng9expectedrejection thành9tính năngPASS.

Nguồnreceipt: c04-four-shards-actual-r1a/receipt.json;
c04-four-shards-workflow-negatives-r1/receipt.json;
c04-four-shards-workflow-r1/projection-receipt.json.

## 5. Checklist phát hành

- [x] Đo terminaltimeout/59prefix/giữ toàn bộ bằng chứng cũ.
- [x] Hai phiếu độc lập,exact4filetransfer/protectedraw172scripts.
- [x] Actual21/21 và9negativecontrol,không lặp283consumer/benchmark.
- [x] Tester độc lập đúngdelta,noP0/P1/P2,khôngruntestlại.
- [ ] Tài liệu/metadata/provenance/payloadseal/TesterprojectREADY.
- [ ] Cùng PR892 cập nhật exactnewHEAD,CI đủsáu job vàartifact mới.
- [ ] Merge khôngbypass,mainCI mớiđủsáu job.
- [ ] Web-onlydeploy exactmergeSHA/runtime/source/assets/services.
- [ ] SignedUI vàtoànC01–C14:giữ mở tới khi đủ bằng chứng.

Collector/runtime/dispatcher cũ chỉ kiểm bốnjob vẫn khóa;phải dẫn xuất
guard sáu job trước khi dùng cho batch này. Không dùngoldC0B3dispatcher.
16:55:01Z13/12 kiểm chỉđọcVPS:runtime5478ebad25378cadfadd85aaaeabd9d12db80ddf,
Web/nginxactive;khôngrestart/deploy/đọcdata/soasset hoặc signedUI.
History integration vẫn chờ copydelivery/runtime/BASEreconcile.
Fullgoal giữ nguyên;motion7a→7b cuối.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;ENV_MUTATIONS=0;
PRODUCTION_DATA_WRITES=0;ROOT_IMPLEMENTATION_REPAIRS=0;LIVE_PASS=NOT_TESTED.
