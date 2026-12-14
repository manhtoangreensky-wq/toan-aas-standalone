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

PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0;
ENV_MUTATIONS=0;LIVE_PASS=NOT_TESTED;WHOLE_GOAL_COMPLETE=false.
