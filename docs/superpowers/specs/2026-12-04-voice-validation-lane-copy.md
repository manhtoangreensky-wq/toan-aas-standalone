# Voice — lời nhắc biểu mẫu và mô tả chọn giọng

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=VOICE-STUDIO-FORM-COPY-20261204
BASE_SHA=7307323b5e92f6457ebed209b96af6b6ecd23989
BRANCH=codex/voice-validation-lane-copy-20261204
TRACKER=Issue689 hiện hữu; PR859 đã phát hành, không sửa nhánh cũ.
STATUS=DEPLOYED_SCOPED_LIVE_VERIFIED_PR862

## Kết quả cho người dùng và thứ tự

Hoàn tất phần chữ còn mở06D2B và06E sauPR859: lỗi nhập liệu có hướng
dẫn tự nhiên đúngVI/EN/ZH; hai mô tả chọn giọng không còn nhắc máy chủ.
Chỉ lớp chữ, không đổi điều kiện nhận dữ liệu hoặc quyền sử dụng.
Phần06D2khác chưa có đầy đủ kiểm tra vẫn giữ mở; không nhận toànVoice
đã sạch. Sau đợt này tiếp tục Âm nhạc/phần dùng chung và motioncuối.

Ứng viên Antigravity đã có, không giao viết lại:

- integration.js:map17OLDlabels,3helper chữ và16biểu thức thông báo
  trong8hàm;19callsite/normalization/enum/guard/return/Error giữ nguyên.
- portal-i18n.js:33hàng mới(17nhãn,3mẫu,4cảnh báo,1giới hạn,8lỗi).
- portal-i18n.js:2hàng lane.description/lane.saved.description.
- Test biểu mẫu24/24đạt trênhai fullbundle ứng viên trongRAM;
  unknownlabel/nguyênvănkhách/validpayload/locale/safety/precedence/
  network0đã kiểm. Chưa thay vật lý hoặc native.
- Test renderer12ca:9protectedPASS/3copyRED trướcứngviên; protected
  wholeHTML/link/order/viewcap/customerdata không đổi. GREEN còn mở.

## Allowlist mã ứng dụng và dữ liệu kiểm

Hai tệp ứng dụng:

1. `static/portal/integration.js`:đúng replacement đã review06D2B.
2. `static/portal/portal-i18n.js`:33hàng mới vàđúng2hàng06E.

Bảo vệ mọi phần còn lại:portal.js/CSS/motion/auth/backend/API/loader/
cue/route/Bot/SubDub/provider/wallet/PayOS/ENV/dữ liệu production.
Không đổi chữ ký hàm, genericcatch hoặc dịch thông báo tùy ý từ ngoài.
CácOLDlabel dùng làm định danh map không phải chữ hiện với khách.

## Compatibility hữu hạn trước khi tích hợp

Fixture mới `tests/fixtures/voice-studio-form-copy-history.json` đóng băng
từ đúng proposal đãreview,khôngfixture/expectedcũ bịsửa:
4record(1integration,1insertcatalogue33row,2lanerow),
33added_rows,2changed_rows,BASE730.
SHA256LF `6a725828052800e263db15303a11b8712d92ef8bf7ed5f0c353982ba6278c788`,
35230byte. Mọi file ứng dụng khác phải byte-equivalent vớiBASE.

Helper mới:

- `tests/helpers/voice-studio-form-copy-historical.mjs`:source inverse
  vàdictionary snapshot;khôngimport ứngdụng.
- `tests/helpers/voice_studio_form_copy_historical.py`:sourceinverse
  cùngguard/record nhưJS;khôngsnapshotPythonvìkhôngconsumer.
- Hai testhistorymớiJS/Python, testlocalerealruntime vàrendererđãchuẩnbị.

Hook hữu hạn, không rải vào consumer cũ:

- Trong `voiceStudioCueCopyHistoricalSource` JS/Python,giữtypeguard/
  foreignfileidentityrồibóc33row/2lane trướcadjacencycue;
  helpernewindependentkhôngtạoimportcycle.
- Đầu `voiceStudioCueIntegrationHistoricalSource` JS/Python bóc
  exactlyvalidationblock trướcworkspace/current401compares.
- Đầu `voiceStudioDictionaryHistoricalSnapshot` JS bóc33addedkeys/
 2changedkeys trước4detail/3cuekeys. Guardcũ giữ nguyên.

Tìm ảnh hưởng đã chạy `git grep -n` trên tests:JS cuecopy3file/15dòng,
cueintegration4file/24dòng,dictionary3file/18dòng. Không đổi chữ ký,
chỉ thêm preprocessing hữu hạn; nhóm caller cũ là regressiongate.
Không dùng grep ít để hạrisk:đợtnàyCOMPLEX,onephysicalintegrationgate.

Sourceinverse phải giữoldinputidentity,unknownbytes/EOL,duplicate/
partial/wrongowner/renamedkey/escapedtuplefailclosed. JSONparsechỉ
linecandidatecầnthiết;khôngscan/parse26krowsmù,cachengầmhoặcmemo.
Nhómvalidationcatalogue33rows vàlane2rows độc lậpnhau;newgrouppartial
khôngđượcaccept. Integrationrecord độc lậpfile khác.
Snapshotgroup33addedkeys/2changedkeys độc lập,unknownrefs/order
giữ;oldlanesubsetidentity,partialnewgroup/duplicate/wronglocale/value
phảifail. Không sửa hash/BASE/assertions/fixture cũ để hợp ứng viên.

## Checklist và điều kiện nghiệm thu

- [x] PR859runtime730/tree/source đã xác minh,localđúngBASE.
- [x] Fixture dữ liệu4record/33added/2changedđóngbăng từproposal.
- [x] WorkerJS/Pyhelper/testproposal nhận đủMAP/fixture/scope.
- [x] Testsource/snapshothistory mới, hiện trạng/candidate/caâm đạt.
- [x] Tíchhợp đúng2fileproposal,testlocale24vàrenderer12đạtGREEN.
- [x] Nhómconsumerworkspace/history/dictionary cũ khônglỗimới.
- [x] Native tạmVI/EN/ZH/mobile/desktop nhập sai đúnglời;khôngnetwork/
  provider;unknownlabel/dữliệukhách giữ;formquyền/option/link giữ.
- [x] Tài liệu vận hành/đối chiếu gốc/Tester/provenance vàreview trướcpush.
- [x] CI4jobs/18page/456record/474currentPNGđạt trênexactHEAD.
- [x] Merge/Webdeploy/runtime/assets vàscopedLIVE theođúngbản.

Bằng chứng phát hành:CI47265571483,PR862,exacttestedHEAD e5f447a1,
merge/runtime dbfb7b6f,Webdeploy47270448589. Báo cáo
`docs/reports/voice-form-copy-release-20261204.md` ghi giới hạn:
VIproductionlist/new4trạngthái đã kiểm; không nhận mọi nhánh lỗi,
EN/ZHsignedLIVE,detail,race hoặc toàngoal từ kết quả hẹp này.

Root giữvai trò điều phối/nghiệmthu,Antigravity4ExtraHigh/xhigh trảcode.
Phần“khôngnetwork”trênchỉchặnprovider/mạngngoài: nativeappcógọilocalGET
và1POSTtạohồsơgiảđểkiểmsave→readback,khôngproduction.
Kếtquảđoởdocs/reports/voice-form-copy-readiness-20261204.md;
06E1readabilitylàprerequisiteđãnativeđạt,khôngđổimotion.
Ba capsuleproposal-onlyJS/Py/test cóallowlistkhácnhau,khôngghiworktree.
Root áp exacttests trước helper,RED→GREEN trênphần hiệnthiếu; không
trừ lỗi worker vì dữkiệnphiếuthiếu. Hai lỗicodecùngACmớiRoottựsửa.
Không dùngbáocáo worker thayPASSthật. PROVIDER_CALLS/WALLET/datawrites=0.
WHOLE_GOAL_COMPLETE=false.

## Phụ lục kiểm CI

Các test mới phải chạy trên CI: thêm đúng một step Voiceformcopy
trongpresentationjob,giữ172lệnhgốc/2runner/4job/45phút.
Step chạy3Nodefile(locale/lane/history) và1Pythonhistoryfilemới.
Test5củacontractpartition được mởrộngtừ2→3tailsteps vớiđúnglệnh mới,
mọicommand/protectedblock/BASE/failclosed/Bashprobeassertioncũgiữ.
Đây là mởrộngcoveragecócontract,khôngsửatestđểnéUIlỗi. PhiếuR1A
cũngsửavịtrícue-copyhooksauearlyreturn đểforeignfilekhôngđổi;
làthiếusótphiếucủaRoot,khôngtínhworkerCodeFailure.
