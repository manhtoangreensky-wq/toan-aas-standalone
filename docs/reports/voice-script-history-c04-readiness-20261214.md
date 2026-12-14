# C04 — lịch sử lời thoại: hồ sơ trước phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=STEP6-ISOLATED-DELTA/C04-SCRIPT-RESTORE-VERSION-UI.
BASE_SHA=563187503e15939f6353d73aa172cde4db20f335.
SOURCE_HEAD=d83a59d1e7562003a3b0606780d4c8e318d7c4af.
BRANCH=codex/voice-script-history-c04;TRACKER=Issue689.
TESTER_SESSION=TESTER-C04-HISTORY-20261214,trong phiên/projectC04 hiện có.

## Cập nhật sau PR893 — sửa ngữ cảnh hai bài kiểm tra, không đổi ứng dụng

HEAD302ea9a4 đãpush vàmởdraftPR893. CI49194506878kếtthúcfailure:
nhómVoiceform79=77PASS2FAIL,hai bài3/4tronglogout-currentnessVMthiếu
helperlịchsửthật;Verify/Authskipped. Khôngretrynguyêntrạng hoặcmerge.
Ràđúngconsumercùnglogout tìmthêmlocaleAsyncFunction thiếuhelper;
localRED9=0PASS9FAIL,khônggánthành9CIerrors.

Antigravity4XHigh bổsung actualhelperextraction/bốn epoch vàasserts
trongđúnghai test. TestcurrentnessR1 thiếuchuẩnhóamảngVM củahelper
cũ,phụlụcR1Ađổiđúngv.map→hostArray.from,khôngnớideepEqual.
Kếtquảtarget3/4=2PASS0FAILexit0/146.0249ms,haiPASS1/2giữ.
Locale9PASS0FAILexit0/142.3073ms;mọitest/assertion/POST/locale cũgiữ.
Source24/11native/278/194 khôngđổi/khôngrerun. ChờTester/metadata/
provenance mới vàpushcùngPR893→newCI6,khôngnhậnCIgreen từlocal.
PhiếuIssue689comments7685134777/7685215799,khôngtrackertrùng.

## Phạm vi đã kiểm

Ba bundle UI và21tệp test/helper/fixture/CI,gói24tệp được giữ bằng raw/
LF fingerprints vàinverse. Không đổi backend/API/auth/tiền/provider.
Nguồn d83a59d1 đã commit cục bộ;chưa push/PR/merge/deploy ứng viên này.

| Bằng chứng | Kết quả thực tế | Giới hạn |
|---|---|---|
|Actualcheckout|195Node+71Python+12partition=278PASS|Không phải cảfullsuite cloud|
|Affectedcurrent|55Node+139Python=194PASS|Giao nhau với278,không cộng|
|RestoreVI/EN/ZH|3×18checks/3PNG,đúng1restorePOSTmỗi lượt/10fieldreadback/reload|Lịch sử nhỏ thực,khôngfixture100|
|Readerror/retry/editors|3×18checks/3PNG|Giữeditor qua các trạng thái này|
|Paging/keyboard/editors|3×16checks/3PNG|Fixtureclient100,khôngserver100|
|CurrentnessVI|1×21checks/1PNG,4S1+2S2GET/1logoutPOST|ActualFULFILLED_STALE,không dùngcancellationđểné|
|RightsVI|1×14checks/1PNG,2/1/1oldrestorebuttonsALLdisabled/0restorePOST|NativeQAsetup3PATCH+2archivePOST,khôngproductionwrite|
|Independentdelta|115assertions/0mismatch;24source+12QA+2summary+2PNG|Read-only review,khôngrerununit/native|

11PNG đềuparse/fullDecode/Rootviewed;mọilượtcleanSTOP/serverexit0,
khôngforcedbrowsercleanup,0pageerror/consoleerror/unexpected/hostblock.
TenOwnerYAML chỉ đối chiếu tên,không đọc nội dung/stage/sửa/xóa.
Các receipt cũ giữ theo fingerprint,không chạy lại đểlấyngữcảnh.

## Bằng chứng cuối có thể đối chiếu

Currentness summary:
`2fb286ed7adaee4e2306bc726cab57dfa4daf02ae9b506d62e80ffe70322d2ce`.
Currentness artifact:
`0088dae2c8bf0716f99e5b5f52670aeaafe30abad38c4c0b72885dbdc4bc30a1`.
Rights summary:
`afb0393314874862622bc5ed850252da8634a0bda403351dbe817acabbd28bbd`.
Rights artifact:
`13085a158e3061d76039dbc896305352f13affe12684174c84553180cb7ccc91`.
Đường dẫn máy/tài khoản/rawAPI/secret không đưa lên báo cáo này.

Contracts/activation đã công bố cùng Issue689comment7683637031;
9native trước có receipt riêng ởcomment7681968563 và7682877639.
Không nhận toàn ứng dụng hoạt động từ mộtHTTP200 hoặc mộthash.

## Ba cửa trước push

- [x] Review đúngsource/test/CI và đối chiếu đủAC01–08local.
- [x] TAI-LIEU/01 phản ánh hành vi thật,không đoán dữ liệu production.
- [x] TAI-LIEU/02 đối chiếu nguồn gốcVOICE_STUDIO_CONTRACT.md.
- [x] PhiênTester/cases/hướng dẫn hiện có cập nhật;reviewdelta độc lập đạt.
- [ ] Metadata measured-fileLF + targetedassertion.
- [ ] Source/docscommit→Web-onlyprovenance→sealedfinalsource.

PUSH_GATE=BLOCKED_PENDING_METADATA_AND_PROVENANCE.
PRCI6/mainCI6/Web-onlydeploy/runtime/signedUI còn riêng.
PR892/runtime563 là bản đãdelivered trước,khôngrerun pipeline của nó.
Original33=22P5F6NR/diagnostic8=3P3F2NR không đổi hồi tố.
FullC01–C14/CJK/device/Safari/PWA còn mở,motion7a→7bcuối.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;ENV_MUTATIONS=0;
PRODUCTION_DATA_WRITES=0;DEPLOY=NO;LIVE_PASS=NOT_TESTED.
