# Tester độc lập — cân bằng kiểm thử C04

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TESTER_PROJECT_ID=TESTER-C04-CI-BALANCE-20261213.
BASE634e3699683508fc9d0c404faff0499106421f3e.
Branchcodex/ci-duration-balance-c04;Standalone/Issue689.
R1REVIEW=BLOCKED_AC03;P0=0;P1=0;P2=1.
CURRENT_R2_REVIEW=SOURCE_REVIEW_PASS_SCOPED_AC03_CLOSED.
TESTS_BY_TESTER=NOT_RUN;SOURCE_WRITES_BY_TESTER=0.

IndependentTester không làBuilder/transferworker. Đãđọc đầyđủ3file,
9recordproposalvàreceipt,đốichiếuhash/inverse/command/script/workflow.
Actual12PASS/exit0/774.1751ms đượcđọc từreceiptRoot,khôngrerun.

| AC | R1kếtquả |
|---|---|
|01|Đúng9record/3file;sáudòngscript,ngoàiđógiữ|
|02|172uniqueexactcommand/flags/multiset,A90/B82,kinds64/26+64/18|
|03|Currentcandidatebytes/inverse/hashđúng;rawphysicalEOLboundarychưađạt|
|04|Old6+new6,actual12PASS0FAIL0SKIP;negativeđượcgiữ|
|05|Workflownguyênbyte,4job/45phút/needs/permissions/provenance/Bashgiữ|
|06/07|EstimatekhônglàPASS,newCI/mainCI/deploy/runtime/signedvẫnOPEN|

## P2 — chuẩn hóa trước khi kiểm nguyên bản

R1 `readScript` dòng91 gọi `norm`;dòng16 đổiCRLFthànhLF. Test1dòng123
vàphysicalreadtrongcase7/12 vìthế khôngnhậndữliệunguyênbản.
Case9dòng226sửachuỗi saukhiđọc/chuẩnhóa chỉchứngminh helper từchối
directinputCRLF,khôngchứngminh physicalCRLFbịchặn.
CONTRACT§6đòirawphysicaltrướcinverse,khôngcómiễntrừLFnormalization.
ĐâylàAC03R1fail1,khônglỗiapp hoặc thấtbại12testhiệnhành.

RootđãchấpnhậnfindingvàgiaoR2cùngSPECchỉreader/callsite,newphysical
negativeA/BCRLFvànofinalLF. Khôngtựsửalogictrước2lượtfaillỗinày.
GiữbaSHA/script/old6/pins/172commands/workflow. SauR2chỉreviewdelta
vàreceiptmớimộtlần;khôngreread/rerunphầnđãgiữ.

## R2 — kiểm đúng delta và receipt một lần

Đãđốichiếu5recordnguyênvăn,chỉpartitiontest;wholeinverseR2trả đúng
R1SHAac2add0b...,cuối251dòng/SHA96883c9433b2e9d1b789f8b97cf7c1e7a92cff70d1d399a3a85b3ec9cf3ba137.
`readScriptRaw` dùngfsreadUTF8trực tiếp;finitecalls test1/rejectAll/
test7/test12 đọcraw. LegacyreadScriptnormvẫngiữýnghĩaBashcase6;
workflow/sharednormkhôngđổi. Scripts/workflowhashgiữ.

Receiptb11274fac41c30898f28b4f98901f5806bf0c01dcbaf0318484aa0810fac6e83:
actual12PASS0FAILexit0;R1physicalACRLF1PASSsaiđúnggapcũ;R2ACRLF/
BCRLF/AnofinalLFmỗi0PASS1FAILexit1đúnghelper. Testerđọclauncher:
chỉhai scriptfsreadfacade,realroot/Git/workflow/otherreads,không
checkoutwrite/fakeGit. Khôngreruntest,khôngcộngnegativevàocoverage.

AC03=CLOSED;R2NEW_P0=0;NEW_P1=0;NEW_P2=0.
SCOPED_SOURCE_REVIEW=PASS. Localstructure khônglàperformancePASS;
PRCI4/mainCI4/runtime/signedproduction giữmở. R1P2giữlàlịchsửfail1,
khônggọilà2failhoặcRootimplementation.

DEPLOY=NO;SIGNED_UI_LIVE=NOT_TESTED;WHOLE_GOAL=OPEN.
Khôngmạng/Gitmutation/VPS/AG/browser;khôngđọc10OwnerYAMLcontent,
khôngdùngselfreportworkerlàmPASS;PROVIDER_CALLS=0,WALLET_MUTATIONS=0.
