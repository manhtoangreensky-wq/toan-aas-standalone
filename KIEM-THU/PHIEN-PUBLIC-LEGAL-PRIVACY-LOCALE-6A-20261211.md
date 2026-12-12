# Phiên kiểm thử — ngôn ngữ hai trang thông tin công khai

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ID=PUBLIC-LEGAL-PRIVACY-LOCALE-6A
BASE_SHA=1901dcc52fd028ab9b21942dce86a30e4088c237
BRANCH=codex/public-legal-privacy-locale-6a
TRACKER=Issue689/comments7622443211,7622617330,7623257199
STATUS=DEPLOYED_SCOPED_PUBLIC_LOCALE_LIVE; POSTMERGE_MAIN_CI=PASS
PUSH_GATE=READY_AFTER_CHANGED_CONTENT_SECRET_AND_EXACT_HEAD_PROVENANCE_VERIFY
TESTER_PROJECT_STATUS=READY_LOCAL; RELEASE_CASE_OPEN

Mốc hiện hành: PR884/runtimea61b,PRCI48812412292 đủ4job,
deploy48822659044 SUCCESS;15hash/sourceclean/health/3services đạt.
REALpublic84/84view,7checkpoint/6PNG giải mã,0lỗi/tràn. Receipt chuẩn
Issue689/comment7625229949 vàPR884body. MainCI48822330815 đã SUCCESS4/4;
gate được thu riêng,không nhận từ ma trận local hoặc PRCI. Copy/pháp lý/contrast
vẫn mở; các dòng trước phát hành dưới đây là lịch sử.

## Phạm vi

Chọn ngôn ngữ trên `/legal` và `/privacy`; không sửa nội dung pháp lý,
không tạo văn bản chính thức hoặc cam kết bảo mật. Không đăng nhập,
không thay quyền/route/API/PWA/ENV/provider/ví hoặc dữ liệu thật.
App.py đúng2delta; bản dịch/renderer/frontendasset giữ nguyên.

| Case | Điều kiện cần đạt | Hiện trạng |
|---|---|---|
|PL6A-ROUTE|Hai trang nhận đúngvi/en/zh;invalid/missing/next giữ quy tắc|20actual-sourcecases;BASE8localeFAIL→GREEN|
|PL6A-CONTROL|Welcome/recovery vẫn đúng;không đọc session/account|20controlcasesPASS|
|PL6A-SCOPE|Chỉ thêm nhánh hiển thị;AST ngoài delta và thânhelper nguyên|2comparatorPASS;BASEmissingbranchFAIL|
|PL6A-HISTORY|Chuỗi lịch sử giữ nguyênfixture/pin/assertion và lỗi corruption|Node32/Py65GREEN sauhookR1A;nguyênDocumentConvert33PASS/0FAIL|
|PL6A-CI|Không remove/skip hoặc đổiđườngdẫnnewtests;172lệnh cũ nguyên|Partition6PASS;4RAMmutantseachFAIL1|
|PL6A-BROWSER|VI/EN/ZH×2route×2theme×390/1440;reload/fallback/keyboard|R1Bsmoke1PASS→full24/24+6checkpoint+keyboardPASS,6PNGdecode,0error/404/overflow;cleanupđạt|
|PL6A-RELEASE|Source→CI→artefact→merge→Webdeploy→runtime→publicUI|PR884/PRCI4job/deploy48822659044/runtimea61b/84publicview7checkpoint6PNGđạt;mainCI48822330815SUCCESS4job|

## Kết quả cục bộ đã có

Test mới42ca trênsourceBASE:33PASS/9FAIL,exit1. Exactproposal:
42PASS/0FAIL,exit0;compileapp/testexit0. Capsuleđộc lập,khôngghi
checkout hoặcimportfullapp;hashứngviênkhớpsau chuyểnproposal.
Lượt sandboxđầu timeout30s,không nhậnPASS;kiểmkhông cònprocesscũ,
chạyđúnglệnhngoàisandboxmới thu kếtquả trên.

Node32ca đầu30PASS/2FAIL,Py65ca63PASS/2FAIL vìRoot đặt hook quá muộn.
Không đổitest/pin/regex. HaiworkerR1A chuyểnhook vào5b đúng chỗ;
cùng nhóm32/32 và65/65PASS. PyformatR2 chỉxóa15dòngtrống,
AST/nonblankidentical,167dòng. Khôngtínhràngbuộcphiếu thiếu thànhlỗicode.

NativeR1AoverallFAIL99HTTP404giữnguyênlịchsử;Rootthiếu3publicbootstrap
fixtures. R1B chỉthêm3GETsyntheticrỗng/tắt vàsmokefailfasttrướcmatrix,
khôngfiltererrors. FullreportSHA
`16622df80d156b0cde1b9a0d8c52c9387d3fa80815eaffa454e2e10cbb591eb5`.
6PNGđãdecode;legalEN/privacyZHđãmởxem. Hostsmoke/fullthoát,khôngcòn
đúngprocess/portlắngnghe. Khôngđọccookie/đăngnhập hoặcimportAuth/DB;
8StarterKitrecordtĩnhcôlậpbằngASTliteral/hash. KhôngnhậnfullASGI/LIVE.
Metadata286identitiesgiữ,4rowđolại,32PASS/1WindowsPOSIXdeselected,
oldLinuxassertionnguyên. App/CI/hookscopeđãreview;finalsecret/provenance
vàCI/pháthành/publicLIVE vẫn là gate riêng.

## Giới hạn không được đánh tráo

- TestASTchuyểncanonicalJSONđộc lậpcáchinPython3.14/3.11,trướcpush;
  amendment7624678672,worker1newtest,42casegiữ và33P9F→42P0F đo lại.
  CI3.11thực vẫnPENDING,khôngnhậnđãchạy3.11cụcbộ.
- Browserfacade sẽ dùng actualpageAST+renderer vàsyntheticstatus/401,
  khôngfullASGI/signedapp/production/offline/contrast/motionproof.
- 5cPWAproductiontắt và5bAC7signedNOT_TESTED vẫn mở.
- Nội dungtechnical/pháplýhiện có không được6A xử lý;không nhậnalllocale.
- 6A chưa được phát hành;ảnhwebcũ là bằng chứngRED,không phảiGREENLIVE.

PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0
ENV_MUTATIONS=0;DEPLOY=SUCCESS48822659044;LIVE_PASS=PUBLIC_LOCALE_ONLY
WHOLE_GOAL_COMPLETE=false
