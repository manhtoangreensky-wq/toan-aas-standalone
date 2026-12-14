# C04 — lịch sử lời thoại: hồ sơ trước phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=STEP6-ISOLATED-DELTA/C04-SCRIPT-RESTORE-VERSION-UI.
BASE_SHA=563187503e15939f6353d73aa172cde4db20f335.
SOURCE_HEAD=d83a59d1e7562003a3b0606780d4c8e318d7c4af.
BRANCH=codex/voice-script-history-c04;TRACKER=Issue689.
TESTER_SESSION=TESTER-C04-HISTORY-20261214,trong phiên/projectC04 hiện có.

## Trạng thái hiện tại — CI lần bốn và hai VM thiếu phụ thuộc

HEAD đã push `7fe343103bb01a6233f192a4e915fe8688e5888a`; PR #893 vẫn
draft, chưa merge/deploy. CI `49263836128` kết thúc thất bại:
legal6B/Shell6C1/stable-resume/resume-copy đã qua. Duplicate group14
có10PASS4FAIL: companionhistory7PASS, runtimefile7=3PASS4FAIL.
Watch hữu hạn đã kết thúc exit1; không retry nguyên trạng.

Runtime VM trích hydrateVoiceVault hiện tại nhưng thiếu actual
emptyVoiceScriptHistoryProjection/invalidateVoiceScriptHistoryState
và bốn historyepoch. Independent dependency audit xác định thêm đúng
một VM điều hướng Image cùng thiếu hụt; full-integration loaders,
boundary-stub hydrators và hai logout hosts đã đủ hoặc ngoài lớp lỗi.
Image có localRED6FAIL, không mô tả thành sáu lỗi CI đã quan sát.

Antigravity4XHigh trả hai proposal độc lập, 6+4records, Root chuyển
nguyên: duplicate299dòng và Image84dòng. Target thực tế:
duplicate4PASS0FAILexit0/1297.563ms, Image6PASS0FAILexit0/2757.4871ms.
Nạp đúng hai helper thật/bốn epoch, seed dương rồi kiểm reset/clear
thật; khôngno-op, không đảo nguồn actual. Giữ7/13testidentities và mọi
assertion/control cũ ngoài thêm checks. Đợt này không đổi ứng dụng.

Independent delta127checks/0mismatch: original7/13identities và67/21
assertion sites giữ; chỉ thêm2/4checks. Fullforward/inverse/candidate
SHA khớp, actualtwohelper capsulebytes đồng nhất. Không rerun test.
Metadata/provenance mới là cổng trước push. Giữ source24,
native11,278/194 và các target đã đạt, không rerun vì ngữ cảnh/HEAD.

## Mốc trước — CI lần ba và bốn consumer so sánh nguồn

HEAD đã push `c597b6f090e3e3eb5afb2ca5ad89a83d5c0109c4`; PR #893 vẫn
draft, chưa merge/deploy. CI `49204851219` đã kết thúc thất bại:
Voiceform/Admin/offline/legal6A đã qua; legal6B Node group có 27 ca,
26 đạt và một lỗi tại `portal.js outside renderLegal...`.
Legal6B riêng tệp hiện tại có 21 danh tính, group 27 gồm sáu ca helper.
Không chạy lại CI nguyên trạng; nhật ký failed step đã được lưu một lần.

Audit phát hiện thêm ba raw-source comparator cùng dạng ở các nhóm
phía sau. Từng ca được tái hiện riêng rồi giao bốn phiếu Antigravity
4 XHigh độc lập, mỗi phiếu đúng một tệp/hai records. Kết quả thực:

| Consumer | Target sau sửa | Giới hạn |
|---|---|---|
| Legal6B ngoài renderLegal | 1 đạt / 0 lỗi, exit 0, 537.4804 ms | Giữ 26 ca đã đạt trong group, không nhận full group vừa chạy lại |
| Shell6C1 whole portal | 1 đạt / 0 lỗi, exit 0, 1.723 s | Raw title consumer/sentinel vẫn nguyên |
| Duplicate JS physical provenance | 1 đạt / 0 lỗi, exit 0, 794.5825 ms | Giữ pins, ba records, mutants, LF/CRLF |
| Duplicate Python provenance | 1 đạt / 0 lỗi, exit 0, 1.195 s | Foreign-path raw intake không thay |

Chỉ dùng existing hash-pinned C04 inverse tại đúng comparator/intake
lịch sử. Không đổi actual renderer, helper, fixture, BASE hay assertions.
Ứng dụng và các bằng chứng source24/native11/278/194 giữ nguyên.
Review độc lập delta75/75checks,0 sai lệch, không finding mới; helper
nguyên byte, targetreceipt/log/JUnit khớp. Inventory lớp raw-source từ
435 tệp test được lệnh CI gọi trực tiếp và 251 helper trong closure:
23 nhóm comparator được phân loại bằng lời gọi hàm thật; không còn
omission rõ ràng ngoài bốn leaf. Đây là audit tĩnh, không phải435 test
PASS hay toàn CI PASS. Metadata/provenance phải chốt trước push;
receipt Issue #689 ghi mốc thực thi tiếp theo.

## Mốc trước — PR #893, CI lần hai

HEAD đã push `68a7a12b66ddb991f82d43f7d9b39ad7a0666347`; PR #893 vẫn
draft, chưa merge/deploy. CI `49198295874` kết thúc thất bại: Voiceform
79 Node + 50 Python đạt; Admin 35 ca có 34 đạt, một lỗi kỳ vọng dữ liệu
lịch sử thiếu trường history mới. Verify/Auth chưa chạy ở lần này.

Contract cùng Issue #689/comment `7685134777` khóa 20 test/37 phép so
sánh; số này là ảnh hưởng từ source, không phải 37 lỗi đã chạy. Ba
capsule Antigravity 4 XHigh trả đề xuất độc lập. A chuyển chính xác,
hoàn nguyên đúng; helper 42 dòng. Hai ca mục tiêu A đạt 2/2, exit 0,
1856.1118 ms; ca Admin thứ hai đã đạt được giữ nguyên, không chạy lại.
B/C đã chuyển đúng 25/28 records. B kết thúc 593 ca, 443 đạt,
150 lỗi; C kết thúc 439 ca, 106 đạt, 333 lỗi.

Lượt chạy B phát hiện phiếu điều phối đã bao gồm cả ca cố ý sử dụng
portal lịch sử ở phía actual: document-translation 105 lỗi,
feature-family 42 lỗi, resize 3 lỗi. Không được bổ sung trường mới vào
kỳ vọng của các ca lịch sử đó. Đây là thiếu phân loại provenance trong
spec, không tính worker làm sai. C có cùng lỗi phân loại tại tám tệp
lịch sử. Giữ nguyên kết quả R1 và 443/106 ca đã đạt.

Hai audit độc lập đã khóa nguồn từng callsite. Antigravity trả phụ lục
B/C-R1A: đúng 33 inverse records hoàn lại 11 tệp lịch sử về nguyên
nguồn trước R1. Phạm vi cuối còn chín test và một helper, 15 comparator
cần kỳ vọng mới. Không thêm conditional nhìn vào actual để che lỗi.

Nghiệm thu delta cuối chỉ đọc: 112 kiểm tra, 0 sai lệch, exit 0; mọi
assertion/BASE/source-loader giữ nguyên. B kiểm lại đúng 150 danh tính
lỗi: 150 đạt, 0 lỗi, exit 0; 443 ca đạt trước được giữ. C kiểm đúng
333 danh tính lỗi: 333 đạt, 0 lỗi, exit 0; 106 ca đạt giữ, không rerun
toàn nhóm. Tài liệu chốt kết quả nguồn trước commit. Metadata/provenance
và seal mới là điều kiện bắt buộc trước push cùng PR; receipt Issue #689
ghi mốc thực thi kế tiếp. Các mốc dưới đây giữ làm lịch sử.

## Mốc trước — sửa ngữ cảnh hai bài kiểm tra, không đổi ứng dụng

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
Nguồn d83a59d1 đã nằm trong PR #893; chưa merge/deploy ứng viên này.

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

PUSH_GATE=REQUIRES_FRESH_METADATA_AND_PROVENANCE_SEAL_FOR_COMMIT.
PRCI6/mainCI6/Web-onlydeploy/runtime/signedUI còn riêng.
PR892/runtime563 là bản đãdelivered trước,khôngrerun pipeline của nó.
Original33=22P5F6NR/diagnostic8=3P3F2NR không đổi hồi tố.
FullC01–C14/CJK/device/Safari/PWA còn mở,motion7a→7bcuối.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;ENV_MUTATIONS=0;
PRODUCTION_DATA_WRITES=0;DEPLOY=NO;LIVE_PASS=NOT_TESTED.
