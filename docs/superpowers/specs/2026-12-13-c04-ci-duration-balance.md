# C04 — cân bằng kiểm tra trước khi phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=C04-CI-DURATION-BALANCE. Standalone, Issue689.
BASE634e3699683508fc9d0c404faff0499106421f3e.
Source proposal6a36bcc4 vàBASE cùngtreeafd145a8f4908b32ece631631338f438818ff8fb.
Branchcodex/ci-duration-balance-c04.

## Vấn đề đã đo

PR890 đã gộp bản sửa thông báo sao chép, nhưng chưa đưa lên máy chủ:
PRCI49057026377 đạt4/4;mainCI49061304907 hai lần nhóm A chạm45phút,
B đạt23m43s. Không có quyền nhận A đạt vì không thấy FAILED trước hủy.

Ba log đúngSHA và cùngprefix:PR bắtđầu90lệnh,main1 85,main2 84.
83lệnhhoànthành ởcảba:PR1898.252s,main1 2407.675s,main2 2482.106s.
Đây làelapsedcộngdồn tăng26.84%/30.76%;khôngchứngminhGallerytreo,
runner/cache/Git/app lànguyênnhân. Khôngretrylần3hoặctăngtimeout.

## Sửa đúng phạm vi

| Cặp | NhómA chuyển sangB | NhómB chuyển sangA |
|---|---|---|
|1|A47:image-edit customer copy/source|B19:image-resize control-height source|
|2|A50:document OCR copy/source|B27:image-enhance step-color source|
|3|A52:vault customer copy/source+hint/history|B29:image-resize subtitle-wrap source|

Sáu dòng lệnh đổi chỗ, không sửa command/flag/test body.
A90=64Node26Python;B82=64Node18Python;172uniqueexactcommandmultisetgiữ.
Chỉ scripts/ci/presentation-a.sh,b.sh và partitiontest thay đổi.
Workflow bốnnhóm/45phút/dependency/provenance/permissions giữ nguyên.

Test đối chiếu thêm finiteapproval3swap: kiểm đúngsáupostimage vật lý,
đảo lại nguyênhai script orderedBASE rồi giữ so sánh/pin cũ.
Từ chốiBASE-as-candidate,partial/foreign/duplicate/drop/flagmutation;
không dùngsort-only để giấu thayđổi. Giữold6case vàrealBash,
thêm6case mới;max300dòng,khôngnewruntimehelper/framework.

## Acceptance và trạng thái nguồn

- AC01:exact6dòng/3cặp/3file.
- AC02:172unique/multiset/counts/kinds nguyênvẹn.
- AC03:physicalpostimage/wholeinverse/oldpins/strictBash giữ.
- AC04:old6+new6 vàwrongphysicalnegative cóoutput thật.
- AC05:workflow/application/otherproducttests khôngđổi.
- AC06:PRCI vàmainCI mớiđủ4SUCCESS trongtimeout đangcó.
- AC07:Tester/docs/provenance→ship/runtime;khôngsuy signedUI từhash.

AntigravityR1 trả9records;Rootđọcđủ vàprojectedRED1FAIL→GREEN12PASS;
wrongphysical1FAIL đúngmongđợi,realGit/Bash. Đã chuyển nguyênvăn9record;
actualcheckout `node --test tests/webapp-presentation-partition.test.mjs`
exit0,12PASS0FAIL0SKIP,774.1751ms. GitnumstatR1 thực tế test67thêm/1xóa,
net+66,250dòng;không phải68/2. BaSHA khớpđúng proposal. Tester độc lập
vàbáocáotrướcpush vẫn phải đủ trước côngbố.

R1Tester phát hiện rawread còn chuẩn hóaCRLF; cùngAC03fail1.
R2Antigravity trả5record,đãchuyểnnguyênvăn:readerraw và4callsite.
ActualR2 `node --test --test-reporter=tap tests/webapp-presentation-partition.test.mjs`
exit0,12PASS0FAIL0SKIP/813.4401ms;R1physicalCRLFvẫnPASSsai,
R2A/BCRLF+AnofinalLFmỗicase1FAIL đúnghelper. Whole14inverseexact,
final251dòng/SHA96883c9433b2e9d1b789f8b97cf7c1e7a92cff70d1d399a3a85b3ec9cf3ba137.
TesterreviewdeltaAC03CLOSED/khôngP0P1P2mới;receiptSHA
b11274fac41c30898f28b4f98901f5806bf0c01dcbaf0318484aa0810fac6e83.
R2phụlụcIssue689/comment7671857198,POST+GETexact2875ký tự.
Rootimplementationrepairs=0. ƯớctínhA40m41.767/B32m19.575 chỉlàmodel,
không làCIpass hoặc quyềndeploy.

Khôngđổi Bot/SubDub/engine/provider/ví/PayOS/auth/ENV/dữliệuthật hoặc
applicationUI. Giữcopy native3/Tester vàartifactPR890 theofingerprint,
khôngrerun oldgroups vìdocs/HEAD. GoalC01–C14cònmở;motion7a→7bcuối.
