# C04 — xem và khôi phục lịch sử lời thoại

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=STEP6-ISOLATED-DELTA/C04-SCRIPT-RESTORE-VERSION-UI.
Repo standalone;Issue689;branch codex/voice-script-history-c04.
Release BASE563187503e15939f6353d73aa172cde4db20f335.
Accepted application source d83a59d1e7562003a3b0606780d4c8e318d7c4af.
Các phiếu ban đầu được chuẩn bị trên nguồn C04 trước BASE phát hành;
đợt tích hợp hiện hành đã đối chiếu lại nguồn và toàn bộ inverse.

## Kết quả và phạm vi khóa

Trong chi tiết hồ sơ giọng,khách bấm “Xem các phiên bản” của một lời
thoại để xem lịch sử thực và khôi phục bản cũ theo quyền đã có.
Không tạo âm thanh hoặc mở rộng chức năng Bot/provider.

Chỉ ba bundle ứng dụng:static/portal/portal.js,integration.js và
portal-i18n.js. Cùng tests/helpers/fixture/CI liên quan tạo gói24tệp
được kiểm và commit nguồn cục bộ. Mọi backend/API/CSRF/ownership/
revision/idempotency/payload/restore-confirm/cue/genericdraft/motion/
Bot/SubDub/provider/wallet/PayOS/ENV/data giữ nguyên.

Owner yêu cầu AntigravityGemini4XHigh xây theo phiếu,Codex review/
verify/ship;chỉ tự sửa cùngAC sau hai handoff sai thật. Đợt này Codex
không sửa trực tiếp implementation ứng dụng. Thiếu spec,transport429
và lỗi comparator của bộ kiểm thử được ghi riêng,không tính workerfail.

## Hành vi

1. RAM riêng `voiceScriptHistory`:identity/revision/state/summary≤100/
   offset0hoặc50. Không chứa returnedscript đầy đủ,rawerror,editorvalues
   hoặc dữ liệu phiên. Không localStorage/sessionStorage/historycache.
2. Mỗi card có slot ngoài form;chỉ một lời thoại mở lịch sử. Cập nhật
   slot không mount/merge toàn trang,không thay editor/form/card.
3. View dùng GET script-detail hiện hữu;kiểm identity/revision/flags/
   versions trước lưu tóm tắt. Không dùng GET để ghi đè phần đang soạn.
4. Chuyển nhóm50/50 dùng RAM,không GET thêm;không lặng lẽ bỏ50bản sau.
5. Mỗi phản hồi success/error phải còn counter/session/route/detail/
   capability/identity/revision/membership hiện tại. Phản hồi cũ im lặng.
6. Invalidate/clear trước await của hydrate/list/detail/logout và khi
   đổi route;reload lại lazy. Các actionghi cũ không đổi.
7. Restore giữ confirm/expectedrevision/targetrevision/idempotency cũ;
   archived/revoked/view-only không nới quyền. Mọi text qua safeText.

## Phụ lục kiểm thử sau CI lần năm — không đổi hành vi ứng dụng

CI49267581934/HEADdf30 kết thúc FAILURE, A1/A2 SUCCESS,
B1group58=57P1F/B2group369=285P84F; không retry chưa sửa.
Hai phiếu R1 cùngIssue689comment7697018337, cùngPR893:

- C04-HISTORY-CI-MEMBERSHIP-EXPECTED: đúng3testfiles/6records,
  expected-only helper history cho static12/fallback60/plain12.
  Giữ explicit MEMBERSHIP_BASELINE==='1' nhánhBASE, không actualguard.
- C04-HISTORY-CI-VAULT-META-SOURCE: đúng1testfile/1record, chỉ
  inverse2acceptedC04spans tại physicalPath sau exactcountasserts;
  frozen fullsource hashes/BASE/V07/CSS/original assertions giữ.

- [x] R5-AC01 unique7records/fullforward/current/fullinverse/original,
  helper pin giữ, chỉ4tests, không applicationwrites.
- [x] R5-AC02 actual84membershipPASSexit0/28992.5646ms và
  1vaultPASSexit0/1265.9112ms, mỗi target package chạy một lần.
- [x] R5-AC03 old285/57CI PASS giữ, originaltests/assertions/inputs
  nguyên; reviewer delta không rerun test/native.
- [x] R5-AC04 transitive/meta inventory468direct/740reachable/
  1028edges/16additional không additionalfinding ngoài4, không
  diễn giải static inventory thành468runtimePASS.
- [ ] R5-AC05 metadata334/targetpytest/provenance/seal → cùngPR893
  newCI6 → exactartifacts → mainCI6 → Web-onlyVPS/runtime/signedUI.

Ứng dụng/native24/11 và278/194 giữ theo fingerprints. Chưa nhận
localCI/deploy/LIVE hay toànC04/wholegoal từ85targetPASS này.
Bot/SubDub/route-engine/provider/wallet/PayOS/ENV/data không đổi.

## Chữ cố định

| Key | VI | EN | ZH |
|---|---|---|---|
|view|Xem các phiên bản|View versions|查看版本|
|loading|Đang tải các phiên bản…|Loading versions…|正在加载版本…|
|failed|Chưa tải được các phiên bản. Hãy thử lại.|Couldn't load versions. Please try again.|暂时无法加载版本，请重试。|
|retry|Thử lại|Try again|重试|
|empty|Chưa có phiên bản đã lưu.|No saved versions yet.|暂无已保存的版本。|
|previous/next|Trước/Sau|Previous/Next|上一页/下一页|
|range|{start}–{end} trong {total} phiên bản|{start}–{end} of {total} versions|第 {start}–{end} 个，共 {total} 个版本|
|region|Các phiên bản đã lưu|Saved versions|已保存的版本|

Không dịch nội dung,tên hoặc đoạn trích người dùng tự nhập.

## Checklist nghiệm thu và bằng chứng

- [x] AC01 View thực→đúngGET/đúngscript;restore thật/confirm/readback/
      reload:VI/EN/ZH3lượt×18checks.
- [x] AC02 parser≤100/50+50/khôngtrùngthiếu/khôngGETpaging:
      native3locale×16checks,fixture100 chỉ chứng minh clientcapacity.
- [x] AC03 lỗi hiện tại/thử lại:3locale×18checks;oldsuccess/error
      sauđổiscript/route:nativeVIcurrentness21checks,FULFILLED_STALE.
- [x] AC04 hai editor giữDOM/value/selection/scroll/focus qua loading/
      error/retry/paging,không hứa giữ qua điều hướng có chủ ý.
- [x] AC05 sourceclear trướcawait + nativeheldGET/route/logout cùng
      document/clearBEFORErelease/khônghồisinh/returnreloadlazy/login.
- [x] AC06 realrestore giữcontract cũ;nativeVIarchive/revoke/archivevault
      có2/1/1oldrestorebuttonALLdisabled,0restorePOST.
- [x] AC07 VI/EN/ZH/escaping/ARIA/bànphím/disabled/focus theo9native
      đã giữ;không suy toànaccessibility củaWebApp.
- [x] AC08local:actual278+affected194 giữ riêng;11native/11PNGparse/
      fullDecode/Rootviewed,cleanup/source24/QA12/Owner10names giữ.
- [x] IndependentTesterdelta đọc actualsource/summary/PNG/pins:
      115assertions0mismatch,khôngP0/P1/P2mới;khôngreruntest.
- [ ] AC08release:docs/metadata/provenance→PRCI6→mainCI6→Web-onlyVPS/
      runtime vàsignedUI theoquyền,không dùng local để nhận LIVE.

278 gồm195Node+71Python+12partition. 194 gồm55Node+139Python;
hai nhóm có giao nhau,không cộng thành tổng. Original33=22P5F6NR
vàdiagnostic8=3P3F2NR giữ nguyên;không đổi hoặc cộng11native vào chúng.

## Cổng trước phát hành

Tài liệu vận hành/đối chiếu chức năng gốc/phiênTester được cập nhật
trong cùng đợt. Metadatafile phải đo lại thực tế theoLF,sau đó source
commit→Web-onlyprovenance→verifysealedsource→một draftPR. Remote
`github` làGitHub;`origin`localbundle không dùng đểpush.
CI/main đủ6job;khôngskip hoặcadminbypass khi chưađủcổng.
Khôngrerun các nhóm ổn định chỉ vìdocs/HEAD thay đổi.

SignedproductionUI,fullC04/C01–C14/device/Safari/PWA/motion không được
nhận đãđạt từhash/HTTP200/CI/localhost. Motion7a→7b vẫn cuối.

## Phụ lục CI sau PR893 — hai consumer kiểm thử logout

CI49194506878 trênHEAD302ea9a4 dừngởVoiceform79=77P2F;VMtrích
actionlogout thiếuhaihelperlịchsử/bốn epochmới. LocalRED4=2P2F,
consumerlocaleAsyncFunctionRED9=0P9F. Đây làthiếungữcảnhkiểmthử
củađiềuphối,khônglỗiappđãtáihiện. Khônggỡinvalidator khỏiluồngapp.

Allowlist bổsung đúngtests/voice-studio-logout-currentness.test.mjs và
tests/logout-locale-return.test.mjs;actualhelper lấynguyênnguồn,
khôngno-opstub/importfullbundlepin/đổihandler/bỏassertions.
Currentness4records+R1A1lineArray.from sửaarrayrealm,253lines;
locale6records,103lines. R1A target2PASS+haiPASSgiữ,locale9PASS.
Scope/metadata/provenance/Tester/CI6 mới theođúngcùngPR893;
khôngrerun11native hoặcnhậnfullgoal/LIVEtừtestpatch.

## Phụ lục CI lần hai — kỳ vọng đầy đủ cho dữ liệu kiểm thử lịch sử

CI `49198295874` trên `68a7a12b` đã kết thúc thất bại; không chạy lại
nguyên trạng. Nhóm Voiceform đã đạt 79 Node + 50 Python. Nhóm Admin có
35 ca: 34 đạt, một lỗi do phép so sánh toàn bộ bootstrap lịch sử chưa
khai báo trường `voiceScriptHistory` rỗng vừa được chấp nhận.
Ba lần tái hiện cục bộ hữu hạn ở Admin, document-workspace và
customer-language đều thất bại đúng nguyên nhân này.

Rà soát phụ thuộc xác định 20 tệp đang được gọi trong CI và 37 phép so
sánh toàn bộ dữ liệu; đây là danh sách ảnh hưởng từ source, không phải
37 lỗi đã thực thi. Không đưa 13 consumer cùng portal hiện tại hoặc
năm bài lịch sử ngoài CI vào đợt sửa.

Allowlist bổ sung: một helper mới
`tests/helpers/voice-script-history-expected-bootstrap.mjs` và 20 test
được liệt kê trong contract C04-HISTORY-BOOTSTRAP-CONSUMERS-R1 đã công
bố ở Issue #689, comment `7685134777`. Ba capsule Antigravity 4 XHigh
chỉ trả đề xuất độc lập; thực thi B/C chỉ sau khi A được nghiệm thu.

Helper `withExpectedC04History(previousNormalized)` chỉ thêm vào phía
MONG ĐỢI đúng bảy trường rỗng, sau `voiceCueSheet`; giữ tham chiếu/thứ tự
mọi trường cũ, không sửa đối tượng đầu vào, không nhận dữ liệu đã có
history. Cấm lọc phía thực tế, đổi BASE, đảo source ứng dụng hoặc nới
phép so sánh. A thêm đúng một guard test; B/C chỉ thêm import và bọc
đúng 15/19 toán hạng mong đợi. Không thay đổi ứng dụng.

- [x] A chuyển nguyên đề xuất, helper 42 dòng, hoàn nguyên đúng nguồn.
- [x] A hai ca mục tiêu đạt 2/2, exit 0; ca Admin thứ hai giữ bằng chứng cũ.
- [x] B: thực thi mười tệp đúng một lần: 593 = 443 đạt, 150 lỗi.
- [x] C: thực thi chín tệp đúng một lần: 439 = 106 đạt, 333 lỗi.
- [ ] Tester độc lập → metadata → provenance → cùng PR #893 → CI mới.

### Phụ lục provenance thay thế phạm vi R1 quá rộng

Hai audit độc lập đã lần theo lời gọi source-loader: 11 trong 20 tệp
cố ý hoàn nguyên C04 trước khi chạy phía actual. Không được thêm
history vào expected của chúng. Đây là lỗi phạm vi phiếu của điều
phối, không tính worker sai; 358 kiểm tra trước chỉ chứng minh chuyển
đúng patch, không chứng minh giả định provenance đúng.

Antigravity đã trả riêng B-R1A/C-R1A: 33 inverse records hoàn lại đúng
11 tệp về nguyên nguồn trước R1, không sửa actual hoặc source loader.
B: bảy records/ba tệp; C: 26 records/tám tệp. Không dùng conditional
dựa trên actual/history để che lỗi.

Phạm vi cuối chỉ còn chín test và một helper: Admin, bảy B current
consumer và customer-language-cleanup. B giữ 11 expected callsites,
C giữ một; Admin giữ một projection cho ba comparator. Tổng 15
comparator hữu ích, không phải 37 comparator cần sửa như giả định R1.

- [x] B-R1A: đúng 150 danh tính lỗi đạt 150/150, exit 0; 443 ca đạt
  trước đó giữ bằng chứng, không rerun toàn 593.
- [x] C-R1A: đúng 333 danh tính lỗi đạt 333/333, exit 0; 106 ca đạt giữ
  bằng chứng, không rerun toàn 439.
- [ ] Nghiệm thu delta cuối, metadata/provenance và PR CI mới.

Không cộng các ca bổ sung vào 278/194/11 native đã giữ; không chạy lại
các nhóm đó chỉ vì đổi tài liệu hoặc HEAD. Chưa merge/deploy/LIVE.

## Phụ lục CI lần ba — exact inverse tại bốn frozen-source comparator

CI49204851219 trên c597 kết thúc thất bại tại legal6B group27=26P1F;
Voiceform/Admin/offline/legal6A đã qua. Tệp legal6B có21danh tính,
companionhistory6; không mô tả sai27/file. Ba omission sau đó được audit
và đo RED riêng, không gọi là ba lỗi CI đã quan sát.

Bốn phiếu độc lập, hai records mỗi phiếu, chỉ được sửa:

1. tests/legal-privacy-clarity-6b.test.mjs: import existing JS inverse,
   compose C04 trước shell inverse trong đúng curNorm ngoài renderLegal.
2. tests/test_shell_metadata_natural_copy_6c1.py: import existing Python
   inverse, chỉ RHS whole-source assertion; raw consumer/sentinels giữ.
3. tests/voice-vault-duplicate-destination-history.test.mjs: import JS
   inverse, chỉ curRaw intake của forward-provenance target.
4. tests/test_voice_vault_duplicate_destination_historical.py: import
   Python inverse, chỉ physical_raw intake; foreign-path phys_lf giữ raw.

Không thay helper/pins/fixture/BASE/assertions/testnames hoặc application.
Hash-pinned inverse chỉ bỏ đúng C04 đã duyệt trước chứng minh lịch sử;
thay đổi lạ khác vẫn phải bị comparator strict từ chối.

- [x] Tám worker records chuyển chính xác, whole inverse khớp.
- [x] Mỗi target 1PASS0FAILexit0; không gộp thành fullsuite PASS.
- [x] Independent source-delta75/75checks,0 mismatch/finding.
- [x] Bounded source-inventory435directtests/251helperclosure,
  23 nhóm comparator đã phân loại, không thêm omission rõ ràng; chỉ
  audit tĩnh, không nhận tất cả test đạt.
- [ ] Metadata/provenance/source seal → cùngPR893 → CI6 mới.

Source24/native11/278/194 và bootstrapA2/B150+443held/C333+106held
giữ nguyên, không rerun vì ngữ cảnh/HEAD/tài liệu. C04release và toàn
C01–C14 vẫn mở; motion7a→7bcuối, không nhận LIVE từ test/hashes.

## Phụ lục CI lần bốn — hai extracted VM cần phụ thuộc thật

CI49263836128 duplicategroup14=10P4F, các nhóm legal/shell/drafttrước
đã qua; khôngretryunchanged. Localduplicate4RED vàImage6RED chứng
minh VM thiếu actualempty/invalidatehelpers và bốn historyepochs.
Đây là thiếuhost của điều phối, khôngworker/appfailure đã chứng minh.

Allowlist:
tests/voice-vault-duplicate-destination.test.mjs (exact6records,299lines);
tests/image-studio-detail-loading.test.mjs (exact4records,84lines).
Nạp haihelpertrích thật,seed4epochs dương và kiểm clear/reset; không
no-op/helperstub/sourceinverse. Giữ actualfunctions/app/source24.
7/13testidentities vàcontrols/assertions cũ nguyên, chỉ thêmchecks.

- [x] Antigravity4XHigh trả exact6+4records,Rootchuyển nguyên/inverse.
- [x] Duplicate target4PASS0FAILexit0,threeoldPASS+history7giữ.
- [x] Image target6PASS0FAILexit0,không nhậnfull13PASS.
- [x] Narrowdependency audit:2missing sites,nạpfullintegration hoặc
  boundaryhydrationstubs/twofixedlogouthosts được phân loại riêng.
- [x] Independentdelta127checks/0mismatch,original67/21assertion
  sites giữ,chỉ thêm2/4checks; khôngreruntargets.
- [ ] Metadata/provenance/cùngPR893→freshCI6.

Không rerun source24/native11/278/194 hoặc targetcũ đểlấyngữcảnh.
Release/fullgoal mở,motioncuối;không nhậnLIVE từlocal/hashes/HTTP200.

PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0;
ENV_MUTATIONS=0;LIVE_PASS=NOT_TESTED;WHOLE_GOAL_COMPLETE=false.
