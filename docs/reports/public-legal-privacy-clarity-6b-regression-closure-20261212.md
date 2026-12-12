# 6B — chốt hồi quy cục bộ ngày12/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=PUBLIC-LEGAL-PRIVACY-CLARITY-6B; LOCAL_REGRESSION_PASS_NOT_RELEASED
BASE_SHA=HEAD_SHA=a61bffa647d860b4ee28444ef491a49872e2db48
BRANCH=codex/public-legal-privacy-clarity-6b
DEPLOY=NO_FOR_6B; LIVE_PASS=NOT_TESTED_FOR_6B; WHOLE_GOAL_COMPLETE=false

## Phạm vi và kết quả thật

Bốn tệp ứng dụng chỉ đổi renderer hai trang công khai,catalogue,
sáu description và ba ruleCSS đã duyệt. Mã ứng dụng và hai current
test6B vẫn khớp hash của GREEN ban đầu;không dùng chiếu lịch sử để
kiểm giao diện hiện tại hoặc native. Không thêm chính sách pháp lý.

Hai partition vẫn đủ90+82=172lệnh nguyên bản. Lượt gốc đã kết thúc:
152lệnh đạt,20lệnh lỗi ở comparator toàn bộ từ điển cũ. Thay đổi6B
đã bỏ10rowkey và sửa5giá trị legalPrivacy ở mỗi ngôn ngữ;những
comparator đi tắt sourceleaf không nhận phép đảo này.

Đã giao các điểm đọc đúng phạm vi cho AntigravityGemini4XHigh,
chỉ trả đề xuất. Root review/chuyển nguyên đề xuất và chỉ kiểm lại
20lệnh lỗi;152lệnh đạt không chạy lại. Mỗi lệnh sửa đã exit0,
mọi predicate/expected/pin/fixture/count/filter/sort/negative giữ.
Chỉ input của dictionarycomparator lịch sử thay đổi;currentUI vẫn
nhận nguồn vật lý. Không refactor helper cũ hoặc tắt bài kiểm.

| Nhóm | Lệnh lỗi được khép | Bài kiểm lại đạt |
|---|---|---|
|Tài liệu/ngôn ngữ khách|a37,a38|50+32=82|
|Ô chọn/bộ sưu tập|a54,a56|86+156=242|
|Thư viện|a82|155|
|Lập kế hoạch|b64,b69,b70,b75,b76,b78|45+63+99+417+54+248=926|
|Trò chuyện đầu|b47,b48|36+11=47|
|Trò chuyện tham khảo|b50,b51,b52|11+11+22=44|
|Trò chuyện chi tiết|b53,b54,b55|34+31+41=106|
|Quy trình trang giới thiệu|b60|369|
|Tổng|20lệnh|1.971bài kiểm,0lỗi|

Kết quả tổng hợp hiện hành:172/172lệnh đạt,không lệnh thiếu/trùng.
21tệp test sửa đầu vào đã so fullsourcehash với proposal đang kiểm;
các import thực thi gián tiếp được giữ đúng commandgốc. Riêngb60
importbàiLanding từ nhómlanding-hero,nên chạy lại đủnguyên369test.

Không ghi đè reportRED hoặc hai timeout180giây trước đó. Các lệnh
đã timeout sau đó hoàn tất nguyên bản với giới hạn orchestration
600giây;không sửa nội dung/điều kiện test để đạt.

## Bằng chứng bất biến

Aggregate đã parse/đối chiếu đủ172commandtheo script90/82,
mọi command chỉ có một kết quả hiện hành:

`public-clarity6b-regression-aggregate.json`

SHA256:
`1a665264e590791b205c5d69b673c4758ac32b20a544588e7c018266673932b9`.

| Báo cáo GREEN | SHA256 |
|---|---|
|catalogue-direct-r1|801b4885f6a9e9179bab2799f1ba2d516b12ae656c5302b3493519ae3f424398|
|catalogue-media-r1|1e66ba20bcc3a1b79637e6976ff2f7a7889ebf5ff735de3a6a713a0fa733a4b0|
|gallery-r2|0ad1ebd022e7e068d385e036d4575a39d829940153f68d3e417c16a0ab3b0a23|
|catalogue-planners-r1|82768e8dca6fc1d2881c8e6182f53030b46dbf6776a8a9687e821e448e8aaba3|
|chat-consumers-r1|80040b3ee688b7734fd4874a644e8c6918ddb4fd7c0d3ff1f01d246651592bfb|
|chat-context-consumers-r1a|e82e2f3313c61533947ab0194b03af0b271ff55507b7570b663ee2701eaf0578|
|chat-detail-consumers-r1a|74d0f1f5117cf37a1e51868df6a0566d945c4abe792cb5d41730fa07b05b3d7f|
|landing-consumer-r1|2df21e84a1b3d44cc1b9f9c13a93422546e107af9c89cf663beb31e1b5f78871|

Từng tên rút gọn trong bảng trỏ reportJSON tương ứng dưới tên
`public-clarity6b-…-green-…/report.json` của vùng bằng chứng cục bộ.
Không đưa rawmodeloutput,log/fixtureAPI hoặc đường dẫn máy lên kho.

## Nguyên nhân các lượt sửa

GalleryR1 thêm normalizeCRLF trước leaf;RAMdiagnostic chứng minh
nó che lỗi mixedEOL. R1 bị loại,chưa áp dụng;R2 chỉ bỏ đúng bước
này rồi155/155đạt. Chỉ một lỗi thực chất cùngAC;Root không tự sửa.

Hai workerChatcontext/detailR1 trảSPEC_MISSING,không patch vì thiếu
signatureleaf và contractwrapper. Root bổ sung chính xác APIcontext
cùngallowlist trongR1A;không tính lỗi triển khai của worker.
Sau review,hai nhóm44+106test đạt,strictnegative/currentUI giữ.

Các nguồn mới gửi worker đều kiểm rawGitHubPUBLICHTTP200không
Authorization/cookie và hashkhớpBASE. Không gửi mãriêng,source
chưa công bố,ENV/token,phản hồi đăng nhập/API hoặc dữ liệu khách.
Các phạm vi được ghi ở cùngIssue689 trướcBUILD:
7638953029,7639785085,7640583615,7640762709,7641891376.

## Các cổng khác đã có và còn mở

Current21Node/3Pythonđạt sauRED;historyleaf6JS/6Python,
old5A5B8Node/15Python vàpartition6/6đạt. NativeR2A84/84view,
48/48node16px/12.352–14.396:1;12controlcase/36sample,keyboard,
reloadvà6PNGđạt. Controlcase tổng hợp không phải signedproduction.

Rà phạm vi độc lập:4app=BASE+4fixtureoperation;19protectedpath và
oldfixtures/current5A khôngđổi;workflowchỉ thêm4dòngmandatory6B.
Đườngdẫnruntime vàIDlịch cục bộ chuyển vào continuationgitignore.
MườiYAMLOwner khôngstage/xóa;támledger6Ađãcó đi cùngbatch.

Còn phải chốt tài liệu/Tester/metadata/secretgate,sourcecommit sạch
vàWeb-onlyprovenance exactHEAD,rồi draftPR/CI/artefact/merge/
Web-onlydeploy/runtime/source/health/publicLIVE. Không nhận
LOCALPASS là MERGED/DEPLOYED/LIVE.5bAC7signed/PWAflagfalse và
motion7a→7bcuối vẫn mở.

FILES_CHANGED=4app+scopedcurrent/history/reader/CItests+docs;noBot/runtime-money-datachange
TESTS=172originalcommands_currentPASS;20correctivecommands1971PASS;native84viewsPASS
BASELINE_FAILURES=Intended6B_RED8Node+3Python;oldcomparatorREDretained
BRANCH_FAILURES=0forcompletedcurrent/history/presentation/nativegates
NEW_FAILURES=0incompletedcomparable172commandgates;remainingCI/releaseNOT_RUN
PROTECTED_COMPARATORS=19pathdiff0;fixture/pin/assertion/currentUIunchanged
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;ENV_MUTATIONS=0;PRODUCTION_DATA_WRITES=0
BLOCKERS=Finalprepushprovenance_and_release_gates_open
LESSON_CANDIDATE=NONE
