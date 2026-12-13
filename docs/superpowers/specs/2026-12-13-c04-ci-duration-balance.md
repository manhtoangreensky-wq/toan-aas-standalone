# C04 — cân bằng kiểm tra trước khi phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

## Mốc tiếp tục 14/12/2026 Asia/Saigon — amendment sáu job

PR892/run49133897939 đã terminalB45m14s/A29m59SUCCESS,Verify/Authskipped;
không retry nguyên trạng,không deploy. Phụ lục hiện hành:
`2026-12-14-c04-four-shard-execution.md`. Hai worker độc lập đã trả
runner/test vàworkflow/contract;exact4file đãtíchhợp,actual21PASS/9negative
đúngmongđợi. Chuyển rõ từ2presentation/4tổngjob sang4presentation/6tổngjob
bắtbuộc;172lệnh/rawA/B/45phút/VerifyAuth/quyền/provenance giữ.
Các câu “giữbốnjob” dưới đây là lịch sử của package trước amendment,
không phải acceptance hiện hành. Tester/docs/provenance/CI6/main6/
runtime vàfullgoal còn mở;motioncuối.

## Phụ lục hiện hành 13/12/2026 — giảm quét lặp trong kiểm thử

Mốc dưới đây thay trạng thái hàng đợi, không xóa lịch sử ba cặp đổi chỗ.
BASE/HEAD trước commit=c0b3f324f4c2262817f1bed6f2fd8f009ee41a99.
Nhánh=codex/ci-catalog-scan-performance-c04; cùng Issue689.

PR891 đã merge C0B3 lúc2026-12-13T13:03:32Z. PRCI49108269281 đủ4SUCCESS;
hai ZIP/7JSON/570PNG/456bản ghi đã kiểm một lần. Main49112970654:
lượt1 B quá45phút; lượt2 B151092721111 bịhủy14:39:12Z do45phút,
A reusedSUCCESS, Verify/Auth skipped. Không retry nguyên trạng lần3,
không tăng timeout, không deploy từ PRCI. Mốc VPS đã giữ vẫn PR889/5478,
không phải quan sát VPS mới.

So60lệnh bắt đầu/59lệnh hoàn thành cùngprefix: PR1644.013s,
main2425.961s (+47.56%). Không có FAILED được quan sát trong59lệnh
không có nghĩa các lệnh chưa xong/chưa chạy đã đạt. Nguyên nhân biến
thiên runner chưa xác định. CPUprofile chỉ ra việc quét/copy289record
của helper lịch sử là hotspot đo được; không phải lỗi motion WebApp.

### Phạm vi bổ sung đã khóa

| Tệp | Thay đổi duy nhất |
|---|---|
|tests/helpers/feature-catalog-full-bundle135-historical.mjs|Một replacement Antigravity tối ưu nhận diện/thay289record,không cache đầu ra hoặc đổi projection|
|tests/feature-catalog-full-bundle135-scan-performance.test.mjs|13ca mới,298dòng; pin helper vật lý LF trước evaluate; lexical/order/upstream/mutant controls|
|tests/feature-catalog-dynamic-card-locale.test.mjs|Hai replacement bổ sung19helper thật và instancei18n vào VM; toàn bộ kỳ vọng/route/assertion giữ|
|.github/workflows/webapp-quality.yml|Một bước bắt buộc trước partition chạy cú pháp helper và13ca mới|
|tests/webapp-presentation-partition.test.mjs|Chỉ test5 yêu cầu12bước cuối và hai lệnh mới,giữ11bước cũ/nguyên thứ tự|

Không sửa application/Bot/SubDub/route-engine/provider/wallet/PayOS/
auth/ENV/dữ liệu thật. Hai script172lệnh nguyênbyte; bốnjob,45phút,
dependency,permissions/provenance và strictBash giữ. Tài liệu và báo cáo
metadata/provenance Web là phần đi kèm, không tự thay trạng thái production.

### Bằng chứng đã chạy, không cộng trùng

- Actualcheckout8suite:283ca,278PASS5FAIL,exit1/247210.3028ms.
  Cả5lỗi ReferenceError thiếuhosthelper cùng tên/cùng lỗi ởBASE vàcandidate;
  không quy lỗi đó cho tối ưu và không bỏ chúng.
- HostR1 Antigravity42658 kết thúc16:08:32.225Z,conversation
  56cc3cbf-72ed-4697-910f-f98fd577b212. Chuyển nguyên2record.
  Actual17PASS0FAIL0SKIP0CANCEL,exit0,2154.3372ms; Tester scopedPASS.
  Kết quả latestdistinct283PASS=266held+17current,không phải278+17.
- Actual13ca mới đã nằm trong lượt283trên; giữ1155optimizedmutants,
  17OLDsample và realupstreamsmoke. R1OLDsample thực16, R1A sửa thành17;
  R2 chỉ sửa test7 nhắm đúng duplicate trong catalogue,không sửa helper.
- Actualpartition12PASS0FAIL/exit0/950.8985ms;5workflownegative mỗi
  biến thể1FAIL/exit1 đúngmongđợi,không cộng thành tính năng đạt.
- Hai physicalnegative helperBASE/tamper từ chối trước evaluate.
- Benchmark chẩn đoán riêng7cặp:OLDmedian1134.2691ms,NEW6.0335ms,
  giảm99.468% đúng hàm cô lập; không là thời gian toànCI/production.

Trần sourcehelper140dòng/newtest298/host417/partition251.
Tester độc lập đã review source,R2guard,CIvàhost theo delta; không có
findingP0/P1/P2 còn mở trong phần này. Rootimplementationrepairs=0.
Các timeout/spec thiếu trước đây không bị tính thành hai lỗi builder.

### Checklist mở cổng phát hành bổ sung

- [x] Exactproposal/hash/wholeinverse, bảo vệ prefix/upstream/fixtures.
- [x] Actualconsumer283latestdistinct và baseline5 đã khép bằnghost17.
- [x] ActualCI12/negative5 và review độc lập từngdelta.
- [ ] Tài liệu hiện hành/metadata/provenance/payload seal.
- [ ] PRmới đủ4SUCCESS; artifact current đã kiểm đúngrun/head.
- [ ] Merge rồi mainCI mới đủ4SUCCESS trong45phút.
- [ ] Web-onlydeploy exactmergeSHA và runtime/service/asset verification.
- [ ] SignedUI và C01–C14 rộng hơn: giữ mở,không suy từ hash/HTTP200.

Motion7a→7b cuối; toàn goal vẫn đang thực hiện.
Nguồn receipt: `c04-catalog-actual-checkout-r1/receipt.json`,
`c04-dynamic-card-baseline-comparison/receipt.json`,
`c04-dynamic-card-host-actual-r1/receipt.json`,
`c04-catalog-ci-actual-r1/receipt.json`.

## Lịch sử hợp đồng chia lại lệnh — trước PR891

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
