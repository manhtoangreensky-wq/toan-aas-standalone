# Phản hồi thao tác hồ sơ giọng và lời thoại — 06D2

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=VOICE-STUDIO-ACTION-FEEDBACK-06D2
BASE_SHA=28f3f346046bcf038932d024758581d7c5c43c0d
RUNTIME_BASE=dbfb7b6fc921e451488406ce9f7b66e1c67ceb73
BRANCH=codex/voice-action-feedback-20261204
TRACKER=Issue689;STATUS=LOCAL_VERIFIED_RELEASE_GATES_OPEN

## Kết quả và phạm vi

Người dùng nhận câu xác nhận hoặc hướng dẫn lỗi ngắn, tự nhiên theo
VI/EN/ZH ở thao tác hồ sơ/lời thoại. Không còn lộ Voice Vault,
revision,receipt,signed,Web-native,authoring hoặc máy chủ ở những
thông báo cố định thuộc phạm vi này. Không thêm cảnh báo lặp ở mỗi
toast; vẫn giữ phần giải thích chức năng chỉ quản lý văn bản đã có.
Không đổi UI/layout/motion hoặc các chức năng đã khóa.

Danh sách54ý cũ đã đối chiếu nguồn:10ý đã được giải bằng cue3 và
validation7 ở các đợt trước. Đợt này xử lý đúng44ý:11success/fallback,
15clienterror/busy,18backenderror. Bốn keyfilter/page/refresh và bốn
backendloader-success không có toastcaller không nằm trong44ý.
Nguồn/khóa/chữ đích chính xác là fixture
`tests/fixtures/voice-studio-action-feedback-copy.json`:
44row `[key,oldLiteral,vi,en,zh]`,44sourceunique/44keyunique.
Không dùng đếm literal để nhận một nhánh đã được kiểm LIVE.

## Thiết kế đã chốt trong phạm vi Owner cho tự xử lý

Ứng dụng chỉ hai tệp:

1. `static/portal/integration.js`: thêm một block cạnh
   `voiceStudioFeedbackText`, trước `validVoiceStudioVaultId`.
   Hai hằng `VOICE_STUDIO_FEEDBACK_ACTIONS` và
   `VOICE_STUDIO_ACTION_FEEDBACK` chứa allowlist18action và map44source
   sang `[key,viFallback]`. Hàm mới
   `voiceStudioActionFeedbackText(action,message)` chỉ ánh xạ khi
   action thuộc allowlist, message là string và có own-key trong map.
   Khi không khớp trả đúng giá trị/ref ban đầu, không String/trim/
   lowercase/substring/regex/clone hoặc đổi Error/payload.
   Khi khớp dùng `voiceStudioFeedbackText("action."+key,viFallback)`.
2. `static/portal/portal-i18n.js`: chèn block riêng
   `VOICE_STUDIO_ACTION_FEEDBACK_COPY_ROWS`,44row `[key,vi,en,zh]`,
   ngay trước `const VOICE_UI_COPY_ROWS`; dùng namespace
   `customerVoiceStudio.feedback.action.`. Không sửa bảng hoặc key cũ.

Allowlist18action:
`voice-studio-filter,voice-studio-filter-clear,voice-studio-page,
voice-studio-refresh,voice-vault-create,voice-vault-update,
voice-vault-archive,voice-vault-restore,voice-vault-duplicate,
voice-vault-restore-version,voice-vault-compose,voice-script-create,
voice-script-update,voice-script-archive,voice-script-restore,
voice-script-duplicate,voice-script-restore-version,voice-script-cue-sheet`.

Đúng10điểm gọi:

- 8success-toast hiện có trong các block từvoice-vault-create đến trước
 voice-script-cue-sheet: bọc NGUYÊN biểu thức
 `result.message || OLD_FALLBACK` bởi helper(action,expression).
 Không thay fallback literal gốc vì literal là map identity; giữ
 truthiness,hydration/thứ tự/redirect/return. Không tạo toast transport.
- 1busy-toast trongvoiceStudioMutation: bọc nguyên literal vàgiữerror.
- 1nhánh cuối của toast trongcatchhandleAction: chỉ đổi fallback cuối
 `errorMessage` thành kiểm18actionliteral bằngarray.includes(action),
 đúngVoice→helper(action,errorMessage),ngoàiVoice→errorMessage.
 Dùngarrayliteralngaytạiđiểmgọi,khôngđọcconst/helperVoicechoforeign
 actions;giữself-containedhandleAction consumer cũ. Ba nhánh đặc biệt
 audio/publish/campaign,phép chọnmessagevàmọimerge/payload giữ byte.

## Phụ lục scope catch — bắt buộc trước BUILD

Backend error nằm ởpayload.message được ưu tiên hơnError.message.
Để xử lý18backenderror,cho phép đúngtext-gate cuối được nêu trên.
Đây không phải quyền sửa generic catch/logic lỗi: helper tự giữ
foreign-action identity,không đổi Error,exception,status,code,payload,
api,auth,CSRF hoặcfinally. Không đổi chữ của localthrow, nên guard
vàError.message contract ở các caller đơn lẻ giữ nguyên.

Acknowledged có thể bị gán lại trongcatchmutation. Không được tuyên
bố/đổi cơ chế discard hoặc idempotency trong phiếu chữ này.
Nếu chưa xác nhận lưu: chỉ hướng khách tải lại để kiểm tra, không
khuyên gửi lại mù/khẳng định đã hoặc chưa tạo âm thanh.

## Kiểm thử mới và bảo vệ

Allow thêm hai tệp test mới doAntigravity viết:
`tests/helpers/voice-studio-action-feedback-runtime.mjs`≤220nonblank,
`tests/voice-studio-action-feedback.test.mjs`≤320nonblank.
Thực thi realcatalogue/realhelper/realhandleAction/realmutation;
chỉ cô lậpapi/hydration/DOMnavigationvàpayload-validationđãkhóa.
Expectation từ fixture44rowđộc lập,khônglấyexpectedtừhelper/map.

Gate:
- 132mapping(44×3locale),cùng18actionvàforeignaction/type/refidentity.
- Whitespace/prefix/suffix/khácbyte/propernames/khách chứa“media studio”
 không bị dịch; falsyfallbackgiữbiểu thứccũ;objectmessagegiữref.
- Khôngi18n/lookuptrảkey/empty/null/number→VIfallbackđúng.
- 13writeactions thực thi callback thật:success/busy/invalidreceipt/
 rejection;payload/headers/endpoint/method/idempotency/hydration/
 redirect/order/busy/finally bằngBASEtrừmessagehiểnthị.
- Catchưu tiênpayload.message;18backenderrors hiển thịđúnglocale.
 Error/payloadobjectgiữ;foreignactions khôngbịmapngaycảtexttrùng.
- Localguardfail vẫnchặnAPI/unchangedErrortrướccatch;đãdịchcue/
 filter/page/refresh vàvalidation được giữ;khôngnewproviderrequests.

RED chạy test mới trênBASE trướcappapply; GREEN mới áp nguyênproposal.
Lệnh:`node --test --test-reporter=spec tests/voice-studio-action-feedback.test.mjs`.
Expected RED là copy mismatches/không có catalogkeys mới,khôngsyntax/
reference/harnesserror;GREEN0fail,khônggiảđịnhsốtesttrướccollect.

Compatibility cũ: sau khi patch12record đóng băng,thêm inverse hữu hạn
JS/Python và snapshot44key mới,không đổi BASE/hash/fixture/assertions
cũ. Hook chung phải trace toàn bộ consumers trước apply,không chờ CI
mới phát hiện. Allowlist helper/CI cụ thể cần phụ lục sau trace.

### Phụ lục trace06D2 trước tích hợp

Đã trace các historicalreaders và currenthandler tests. HookJSsource
ởFormCopy sauhaiTypeErrorguard/normalizepath,trướcreverseIntegration/
reverseI18n;Python sauguard/loadfixture/normalizepath,trước_revert.
JSsnapshot sauentries/type/localeguards,trướcseenAdded.
ChuỗiCueCopy/CueIntegration/dictionarycũ cùng hội tụ ở đây; không
đặt thêmhookrải vào catalogue/realtime vàkhôngtạo importcycle.

Hai rawphysical assertions ở
`tests/voice-studio-form-copy-history.test.mjs:assertPhysicalMatches`
và`tests/test_voice_studio_form_copy_historical.py` cần xử lý riêng
inverse06D2 mới trước membership/byteassertion cũ. Giữexpected/
fixture/hash/BASE/allassertions;Python decode→inverse→UTF8 encode.
Không gọi wholeFormCopy ởđâyvì sẽxóa cảdelta màtestcũ cầnkiểm.

`tests/music-library-runtime-state.test.mjs` tríchhandleActionđộclập.
Vì vậy điểmcatchmới dùngarrayliteral18action trướchelper-call,
foreignactionkhôngđọcbấtkỳVoicedependency. KhôngsửatestMusic này;
chạynguyêntestđểchứngminhkhôngthêmReferenceError.

Allow thêm4newhelpers/tests vàfixturefrozen:
- `tests/helpers/voice-studio-action-feedback-historical.mjs`≤240nonblank.
- `tests/helpers/voice_studio_action_feedback_historical.py`≤240nonblank.
- `tests/voice-studio-action-feedback-history.test.mjs`≤280nonblank.
- `tests/test_voice_studio_action_feedback_historical.py`≤260nonblank.
- `tests/fixtures/voice-studio-action-feedback-history.json`:exact12record
  từhaiappproposalđãreview,base28f,44addedrows. Khôngsửa saufreeze.

Modify đúngsourceinput trong2helperFormCopyJS/Py và2rawreaders trên;
workflow/partition chỉappend2Nodefilemới+1Pythonhistoryfile vào
stepVoiceformhiệncó.172lệnhcũ/90-82/4job/45phút vẫnkhóa.
Phụ lục consumer sau chạy thật: mở đúng hai localimportspecifiers của
leaf mới trong oldFormCopytest và đưa leaf vào cùng vòng scan import/
network hiện có. Giữ regex/assertions/các tệp scan cũ; không nới chung
node:*,localglob hoặc ứng dụng/provider. Đây là context thiếu ở phiếu,
không tính lỗi worker. Các kiểm hành vi/hash/BASE không thay.
Phụ lục05/12 sau Python regression69/71: cho sửa đúng delegate trong
`tests/helpers/voice_studio_cue_integration_historical.py` để chuyển
ValueError của inverse mới thành AssertionError mà caller cũ đã khóa.
Giữ TypeError/foreign/guard và lỗi gốc qua `raise ... from ...`; không
sửa test hay chấp nhận source hỏng. Chỉ phạm vi lỗi ownership trùng
phát hiện sớm hơn, không thay đổi chức năng ứng dụng.
Newinverseleafstdlib-only,preserveunknownbytes/EOL/oldidentity;
partial/duplicate/changed/reordered/detached/mixedownedEOL phải
failclosed;khôngwholehashwhitelist/source-result-cache/memo/appimports.
Fixture-onlyloadoncecacheđượcphép;khôngcachekếtquảsource/snapshot.
Snapshot44keynhómriêng,strictlocale/value/duplicate/shape;unknownrefs/
thứtựgiữ;khôngbỏkeylạđểlàmxanh. Newtests authorityindependentliteral
vàgitBASE;khônglấykỳvọngtừhàmđangkiểm.

Phụ lục review05/12: checksum/39052byteauthority tính trênfixtureLF
canonical,khôngrawCRLFcheckout. Sourceinversevẫngiữrawinput,không
normalizeđểcheownedmixedEOL.PhysicalcomparisonchấpnhậnuniformLF
hoặcCRLFđúngcandidate/base;khôngchấpnhậnmixed/loneCR.
Prefilterrow bổ sung exact3localevaluetriple làmownedsignal khi khóa
đổihoàntoàn;1hoặc2genericvaluesreusekhôngđủsignal. Pypositivevector
genericreuseđủcả3giátrịmâu thuẫntiêuchí,đổi thànhreuseVIvớiEN/ZH
khác;giữidentityassertion. ThêmnegativeunescapedrenamedAway trênBASE/
candidate.Thayđổichỉ4tệpnewhistory,fixture/app/oldassertionsgiữ.
JSnewhistorytestthêmvectorWindows/fullyrenamedđạt277nonblank,trần
280 trước tích hợp;helperJS238/Python240vẫntrongtrần240,Pytest254/
260. Không xóa/gộp assertion để đạt số dòng cũ.

## Checklist theo thứ tự

R1 application proposals đã review, exact12record đóng băng; chưa áp.
R1 bộ kiểm thử chưa đạt:9/9 dừng ở lỗi dựng môi trường kiểm thử, không
phải RED do câu chữ cũ. Đã gom lỗi event.detail/envelope/catalogue/
endpoint/fallback và thiếu đối chiếu BASE vào R2 của cùng spec.
R2 chỉ hai tệp test mới, không sửa ứng dụng để né kiểm tra.
Hai history proposal đã trả; máy đếm helperJS232/Python233nonblank,
testJS236/Python204. Trần helper mới đổi220→240 trước tích hợp để giữ
đủ guard hữu hạn; test260 và toàn bộ assertions/SHA/BASE không đổi.
Không dùng số đếm tự báo của worker hoặc nhận history PASS trước test.
R2 bổ sung kiểm so với BASE cho13thao tác×4tìnhhuống×3locale:
testfile thực309nonblank. Trần mới320 trước chuyển proposal; helper
giữ220,khôngxóa assertion/ép gộp dòng để đạt con số300 ban đầu.

- [x] PR862 đã phát hành,base/source hiện hành đã khóa.
- [x] Reconcile54ý→10đãđạt/44còn;fixture chữ đích vàscopecatch rõ.
- [x] Antigravity app/test proposals exact;Rootreview một lần mỗigói;reviewđộclậpcuốicònriêng.
- [x] Testmới RED đúng9copy/missing-keyfail→GREEN10runtime;JSnewhistory8đạt.
- [x] Frozen12record/inverseJS/Py/snapshot/historyconsumer:JS8/Py8/oldPython76đạt;reviewcuốikhôngCritical/Important/Minor.
- [x] NativeVI/EN/ZH ởSQLite/accounttạm:save/readback/thôngbáo,
 chữkhách/khôngtràn/focus/fontgiữ;khôngprovider/productionwrite.
  Một hồ sơ/ba lời thoại;12layoutkhôngtràn,font16/15;focus10cóbằngchứng.
  Không nhận13writeactionsđãnative;nhómđóhandlerthật/transportcôlập.
- [ ] Review/tàiliệu nghiệpvụ/đốichiếugốc/Tester/provenance trướcpush.
- [ ] MộtPR,exactHEADCI4jobs/474currentPNG,mergeexacttree.
- [ ] Web-onlydeploy/runtime/assets/scopedLIVEvàreceiptIssue689.

PROTECTED=portal.js/CSS/motion/auth/backend/API/Bot/SubDub/provider/
wallet/PayOS/ENV/productiondata. PROVIDER_CALLS=0;WALLET_MUTATIONS=0.
WHOLE_GOAL_COMPLETE=false. Tiếp theoMusic07B/C;motioncuối.
