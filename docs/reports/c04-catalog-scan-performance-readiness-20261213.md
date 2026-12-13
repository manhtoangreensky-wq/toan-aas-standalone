# C04 — hồ sơ bản sửa tốc độ kiểm thử

Đang đọc và áp dụng skill owner-governed-codex cho task này.

## Mốc hiện hành 14/12/2026 — bốn nhóm thực thi, sáu job bắt buộc

PR892/CI49133897939 đã terminalcancelled:ASUCCESS29m59,B45m14timeout,
Verify/Authskipped. Sourcehelper ngữ nghĩa/benchmark riêng vẫn đạt,
không suy fullCIperformancePASS. Không retry nguyên trạng hoặc deploy.
Spec tiếp:`2026-12-14-c04-four-shard-execution.md`,cùngPR892/Issue689,
BASE95c74e43. Giữ nguyên172lệnh vàrawA/B;runner mới chia odd/even
45/45/41/41,workflow4presentation+sauđóVerify/Auth=SIXjob bắtbuộc.
Đây làamendment sốjob,cácinvariantbốnjob ởlịchsử phía dưới không áp dụng
cho package mới. 45phút/strictfailure/quyền/provenance/VerifyAuthbody giữ.

Exact4file Antigravity đã chuyển bằngapply_patch. Actualgroup21PASS/
0FAIL0SKIP0CANCELexit0,TAP3268.3862ms;9new+12old. Chínworkflowbadinput
bịassertion từchối,khôngrerun21positive hoặc283consumer/benchmark.
Testermớiđộc lập đãreview4source/21receipt/9negative,noP0/P1/P2;
projecthiệncóREADY,khôngreruntest. Provenance/newHEADCI6/main6/runtime
cònmở;metadata hoànthành ở mốc bên dưới.
Chưa cómã ứngdụng thayđổi,Rootimplementationrepairs0.

Metadata tiếp theo đã đo292row=290cũ+2runner/test mới;8rowcũ được
cập nhật,khôngxóarow. Wholeinverse8row/2addition/2field trả nguyên95BASE.
Targetedpytestexit0,1PASS/0.98s;receiptc04-four-shards-metadata-r1,
metadataLFsha9ca30d484847a88afa5f06899dbcf066a21edeb03610071c770761ef3529ac92.
Khôngnhận lại remotehistoricalfacts hoặcglobalgoal từ bài metadata.

PUSH_GATE_CURRENT=LOCAL_TESTER_METADATA_READY_WEB_PROVENANCE_FINAL_SEAL_PENDING.
DEPLOY=NO;LIVE_PASS=NOT_TESTED;WHOLE_GOAL=OPEN.

## Hồ sơ package catalogue trước amendment

TASK=C04-CI-DURATION-BALANCE/CATALOG-SCAN-PERFORMANCE.
BASE_SHA=c0b3f324f4c2262817f1bed6f2fd8f009ee41a99.
BRANCH=codex/ci-catalog-scan-performance-c04.
TESTER_PROJECT_ID=TESTER-C04-CI-BALANCE-20261213; cùngIssue689.
PUSH_GATE=LOCAL_AND_METADATA_DONE_WEB_PROVENANCE_SEAL_PENDING.
DEPLOY=NO;LIVE_PASS=NOT_TESTED;WHOLE_GOAL=OPEN.

## 1. Lý do và phạm vi

PR891 đãmergeC0B3, PRCI49108269281 đủ4SUCCESS, nhưng main49112970654
hai lượtB45phúttimeout; A reusedSUCCESS, Verify/Authskipped lần2.
Không có lỗi FAILED trong59command đã xong không chứng minh23command
còn lại đạt. Không retry nguyên trạng lần3 hoặc tăngtimeout.

Profile chỉ ra quét/copy lặp289record trong helper lịch sử. Antigravity
Gemini4XHigh trả một source replacement, một test mới, ba replacement
đăng kýCI và hai replacement hoàn thiện hosttest cũ. Root chỉ chuyển
nguyên văn bằngapply_patch, không tự viết lại implementation.

| Tệp | Dòng | SHA256 LF |
|---|---:|---|
|tests/helpers/feature-catalog-full-bundle135-historical.mjs|140|d8066da2af52b795442b4507febbc94f2181d802d8de89065647ed76461237e0|
|tests/feature-catalog-full-bundle135-scan-performance.test.mjs|298|304a013891a1ef061f372bc2054e1656fce5f415c98bf0e13d7368af3bbdccc3|
|tests/feature-catalog-dynamic-card-locale.test.mjs|417|a3bddbee3ad6ea8e591dfba2540bc77a2152ba33f31762a0d77c23d371cf7ad1|
|.github/workflows/webapp-quality.yml|384|4179f63f129a4b1b9ee2f2f44e1e1505bd456a9a648ed5e962d935eb05d90d05|
|tests/webapp-presentation-partition.test.mjs|251|42c076c2a47defa88a0831a85d2b7e263f5eed02cc0954342061133b25e6bea7|

Application,API/auth/Bot/SubDub/provider/ví/ENV/data/motion không đổi.
Hai script172command nguyênbyte;workflow4job/45phút/needs/permissions
vàprovenance giữ. Prefix/fixtures/pins/upstreamorder/snapshot helper
giữ nguyên. Không cache output hoặc bỏ validation để đạt benchmark.

## 2. Kiểm chứng thực tế

| Lượt | Output và giới hạn |
|---|---|
|Actual8suite checkout|283total,278PASS5FAIL,0skip/cancel,exit1,247210.3028ms|
|Baseline5đối chiếu|Cùng5ReferenceError_missinghost ởBASE/candidate;không phải helperregression|
|HostR1 actual17|17PASS0FAIL0SKIP0CANCEL,exit0,TAP2154.3372ms;wall2350ms|
|Latestdistinctconsumer|283PASS=266giữ+17hiệnhành;không phải278+17|
|CIstructure actual|12PASS0FAIL,exit0,950.8985ms,realGit/Bash|
|5workflownegative|removed/duplicated/conditional/ignoredFailure/changedCommand:mỗi1FAILexit1đúngmongđợi|
|2helperphysicalnegative|BASE/tamper bịtừchối ởLFpin trước evaluate|
|Benchmarkdiagnostic|7interleavedpairs,OLD1134.2691ms/NEW6.0335msmedian;99.468% riêng hàm cô lập|

13testmới đã chạy thật trong283group. Giữ1155optimizedmutant,
17OLDsample,lexicalcontrols vàrealupstreamsmoke. R1samplethực16 được
R1A sửa thành17;R2 sửa đúng test7 duplicateownedtarget.
600stimeout ở đề kiểm tra quá nặng là thiếu spec,không phải hai lỗi
implementation để Codex tiếp quản. Mọi lượt đều giữ bằng chứng thật.

Không rerun13/12/283/benchmark vì đổi tài liệu hoặcHEAD.
Nguồnreceipt: c04-catalog-actual-checkout-r1,
c04-dynamic-card-baseline-comparison,c04-dynamic-card-host-actual-r1,
c04-catalog-ci-actual-r1,c04-catalog-scan-physical-negatives-r1a,
c04-catalog-scan-benchmark-diagnostic-r1.

## 3. Ba cửa trước push

1. Tài liệu vận hành đầuTAI-LIEU/01 phản ánh PR891 chưaVPS và scope
   test-only. Không mởDBproduction, không đoán account/bản ghi.
2. TAI-LIEU/02 đối chiếu tài liệu gốc có thật
   docs/migration/VOICE_STUDIO_CONTRACT.md, “Scope đã có”:
   “Tạo, sửa, archive, restore, duplicate và restore-version cho voice direction vault.”
   Không thêm/bỏ chức năng;chỉ sửa hạ tầng kiểm thử,không nhậnUI LIVE.
3. Cùng phiênTester-C04-CI-BALANCE-20261213 ở
   KIEM-THU/PHIEN-C04-CI-DURATION-BALANCE-20261213.md.
   CS01–CS05/nguồncase/hướngdẫn/nhãn/mẫuIssue hiệncó được tái sử dụng.
   Independentci_balance_independent_tester đãreview từngdelta,không
   chạy lại test;không có findingP0/P1/P2 còn mở trong phạm vi nguồn.

Metadata đã đo toàn290row=286cũ+4test/helper được thêm;7rowcũ đổi số đo,
không xóa row. Wholeinverse7row/4addition/2field trả nguyênBASE;
targetedpytest exit0,1PASS/1.03s,receipt
`c04-catalog-metadata-verification/receipt.json`,metadataLFsha
e86b610cf4cead8d1566611cfc9e0cda1afe59a99054e06850f1b4f46da544fd.
Giữremotehistoricalfacts,Owner10YAML chỉ tên,khôngcontent.
Provenance/payloadseal phải córeceipt sau,không tự nhận đã đạt trướcoutput.

## 4. Cửa phát hành còn mở

- [x] Source/test/CI exacttransfer/inverse/protectedpins.
- [x] Actualconsumer283latestdistinct vàCI12/negativecontrols.
- [x] Independentreview scopedPASS,docs/featurecomparison/TesterREADY.
- [x] Currentmetadata vàtargetedmetadataassertion.
- [ ] Sourcecommit→Web-onlyprovenance→finalseal.
- [ ] Pushgithub/draftPR,PRCI4vàcurrentartifactverification.
- [ ] Mergekhôngbypass→mainCI4SUCCESS→Web-onlydeployexactSHA.
- [ ] Runtime/source/asset/servicehealth vàđúngACUI khi đủquyền.

C01–C14 rộng hơn còn mở;script-history/VIseed/C06preset/CJK/darkdim/
backendENZHsuffix/signed/device/Safari/PWA chưa đóng. Motion7a→7bcuối.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;ENV_MUTATIONS=0;
PRODUCTION_DATA_WRITES=0;ROOT_IMPLEMENTATION_REPAIRS=0.
