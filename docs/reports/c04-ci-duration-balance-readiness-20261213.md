# C04 — báo cáo trước công bố bản cân bằng kiểm thử

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=C04-CI-DURATION-BALANCE.
BASE_SHA=634e3699683508fc9d0c404faff0499106421f3e.
BRANCH=codex/ci-duration-balance-c04;Standalone/Issue689.
PUSH_GATE=READY_AFTER_FINAL_METADATA_AND_WEB_PROVENANCE_SEAL.
DEPLOY=NO;SIGNED_PRODUCTION_UI=NOT_TESTED;WHOLE_GOAL=OPEN.

## Vấn đề và giới hạn kết luận

Copyfix đãmergePR890/634e sauPRCI49057026377 đủ4job vàartefactđạt.
MainCI49061304907 nhómA hai lần chạm45phút;Bđạt23m43s.
Ba logđãkiểmSHA/prefix:83lệnhchung hoànthành PR1898.252s,
main12407.675s,main22482.106s;elapsed tăng26.84%/30.76%.
Đây làchậm cộngdồn, khôngchứngminh mộtGallerytesttreo hoặcrootcause
runner/cache/Git/app. Khôngretrylần3/tăngtimeout/bỏtest/deploytừPRCI.

## Thay đổi đúng phạm vi

AntigravityGemini4XHighR1 trả9record,đãchuyển nguyênvăn bằngapply_patch.
Chỉhai script đổi3cặpNode A47↔B19,A50↔B27,A52↔B29 vàpartitiontest.
172uniquecommand/flags/multiset giữ;A90=64Node26Py,B82=64Node18Py.
Workflowbốnjob/45phút/needs/permissions/provenance/11tail giữnguyênbyte;
mọi mãứngdụng,bodytest sảnphẩm khác vàBot/SubDub/provider/ví khôngđổi.

| Nguồn R1 | SHA256 | Dòng |
|---|---|---:|
|scripts/ci/presentation-a.sh|81aeb6b1ca71441942f7efd4cdea7caa8d7b3dac170597886d542dfee131bc04|93|
|scripts/ci/presentation-b.sh|0188cdc74c25021f4793cecf52cb57ad89a41618b9874fedbc950620756ebba5|85|
|tests/webapp-presentation-partition.test.mjs|ac2add0bb0ef6cfc794d222b30e4c3291e9e3121ae65b6f0421ac68957fd432a|250|

GitnumstatR1:hai script3thêm/3xóa mỗi tệp,test67thêm/1xóa,net66.
Wholeinverse đủ9record trả nguyênbyteBASE. OldBASEeebc8bbe/SPLIT_CMD/
old6test/realBash giữ;thêmfinite3pairpostimage/inverse và6testmới.
Ướctính A40m41.767/B32m19.575 chỉlàmodel,khôngperformancePASS.

## Kiểm chứng và phát hiện độc lập

Projectedoldcase1RED1FAIL→new12PASS;wrongphysicalBASEcase1FAIL đúngmongđợi.
Actualcheckout:
`node --test tests/webapp-presentation-partition.test.mjs`
→exit0,12PASS0FAIL0SKIP0CANCEL,774.1751ms;Git vàBashthật.
ReceiptQA `c04-ci-balance-actual-checkout-r1.json`.
Khôngcộngprojected+actual thành24case,negativekhôngcountPASS.

Testerđộc lập khôngreruntest,đọc source3/receipt/proposal/inverse:
P0=0,P1=0,P2=1. AC03 rawphysicalreadchưađạt vìreadScript gọi
norm(CRLF→LF) trướcfiniteinverse. Current3tệpLF/hashđúng và12PASSvẫn
hợplệ,nhưngcaCRLFchuỗi trựctiếp khôngchứngminh tệpvậtlýCRLF bịchặn.
R2cùngSPEC/AC03đãtrả5recordreader/callsite,test251dòng;Rootchỉchuyển
nguyênvăn,khôngtựimplement. TestSHAcuối:
`96883c9433b2e9d1b789f8b97cf7c1e7a92cff70d1d399a3a85b3ec9cf3ba137`.
Giữscript/workflow/old6;Gitnumstatcuối test69thêm/2xóa,net67.
`node verify-c04-ci-balance-r2.cjs` exit0:actual12PASS0FAIL0SKIP/
813.4401ms;R1physicalACRLF vẫnPASSsai chứngminhgap, R2physicalACRLF/
BCRLF/AnofinalLF mỗi case1FAILexit1 đúngbadheader/Badendings.
ChỉVMhai scriptreadboundary,Git/root/workflow/otherreads thật,không
ghi checkout/fakeGit. ExpectednegativekhôngcộngPASS.
ReceiptQA `c04-ci-balance-review-r2/receipt.json`,SHA256
`b11274fac41c30898f28b4f98901f5806bf0c01dcbaf0318484aa0810fac6e83`.
Testerchỉreview5record/receiptmới,AC03CLOSED,khôngP0/P1/P2mới.
Lịch sửR1fail1giữminhbạch;Rootimplementationrepairs=0.

## Vận hành, chức năng gốc và Tester

`TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md` phản ánh mốcC12runtime5478đãgiao,
PR890mergechưaVPS vàđợtCIonly. KhôngmởDBproductionđểđếmaccount/data.
`TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md` đối chiếu nguồn thật
`docs/migration/VOICE_STUDIO_CONTRACT.md`,nguyênvăn:
“Tạo, sửa, archive, restore, duplicate và restore-version cho voice direction vault.”
Khôngthêm/bỏ/chỉnhchức nănggốc;chỉđườngchiaCI,khôngsửamãứngdụng.
Danhmục/chữ/draft/auth/API/CSRF/revision/idempotency/provider/motiongiữ.

TESTER_PROJECT_ID=TESTER-C04-CI-BALANCE-20261213.
Phiên: `KIEM-THU/PHIEN-C04-CI-DURATION-BALANCE-20261213.md`.
Báocáo: `docs/reports/c04-ci-duration-balance-tester-20261213.md`.
DùngIssue689/mẫu/nhãn/nguồncasehiệncó,khôngtạotracker/Projecttrùng.
Hai planhiệnhành sửa dòngC06/C12đãgiao,presetDOMđãđo,C04cácphagiao;
R217/R218chỉnốimốchiệnhành;Q0-02giới hạn19sharedsourcecase,
khôngnhậntoànlocale. Metadatađãđođủ286rowhiệnhữu,chỉ6rowcóthayđổi,
khôngthêm/bỏrow;wholeinversecácrowvàhaifieldmetadata trảđúngBASE.
Targetedpytestmetadataexit0,1PASS/1.08s;reportSHA
9b5865522b6b514f0dfdb19b64d5a511313c0607172dccbb0cdd9241265e6142.
KhôngnhậncácfactGitHubcũtrongreportlàđãrevalidate.
Web-onlyprovenancevàfinalpayloadseallàgatecuối trướcpush.

## Cổng còn mở

- [x] R1exacttransfer/3SHA/wholeinverse/172commands/workflow.
- [x] Actual12vàrealBash,R1Testerđộc lập cófindingminhbạch.
- [x] AC03R2vàactual12/physicalEOLnegative/Testerđeltachấpnhận.
- [x] Metadatađođúng286row/targeted1PASS/wholeinverse.
- [ ] Web-onlyprovenance/payloadsealcùngbranch.
- [ ] MộtPRdraft→CI4→mergekhôngbypass→mainCI4.
- [ ] Web-onlydeployexactnewmergeSHA/runtime6source7asset/Webnginx/health.

Giữcopyfixnative3/old33/diagnostic8/PR890artefact,khôngrerunvìdocs/HEAD.
C01–C14/signed/device/Safari/PWA/CJK/fullcopy/history/VI/C06preset và
otherW3cònmở;motion7a→7bcuối. PROVIDER_CALLS=0,WALLET_MUTATIONS=0,
PRODUCTION_DATA_WRITES=0,ENV_MUTATIONS=0,ROOT_IMPLEMENTATION_REPAIRS=0.
