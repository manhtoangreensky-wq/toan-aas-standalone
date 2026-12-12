# 6B — đã phát hành, nghiệm thu phạm vi công khai — 12/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=PUBLIC-LEGAL-PRIVACY-CLARITY-6B; ACCEPTED_SCOPED_ANONYMOUS_PUBLIC_LIVE
BASE_SHA=a61bffa647d860b4ee28444ef491a49872e2db48
HEAD_SHA=40a761ac82a0d6b494a71c0af27c147f7a612592
RUNTIME_SHA=fb60c059c42465a2a4f0cc065ad0b70c26697e64
DEPLOY=SUCCESS_48930582292_WEBONLY; LIVE_PASS=PUBLIC_LEGAL_PRIVACY_NOTICE_ONLY
WHOLE_GOAL_COMPLETE=false; PUSH_GATE=DELIVERED_PR885_POSTRELEASE_LEDGER_LOCAL

Biên bản phát hành và toàn bộ hash LIVE hiện hành:
`docs/reports/public-legal-privacy-clarity-6b-release-20261212.md`.
Các kết quả local bên dưới được giữ nguyên, không chạy lại sau phát hành.

## Kết quả và ranh giới

Hai trang Điều khoản/Quyền riêng tư giữ tiêu đề,giới thiệu và đúng
một thông báo trung thực bằngVI/EN/ZH;không còn ba khung giải thích
kỹ thuật. Không tự viết chính sách hoặc lời hứa chưa chứng minh.
Chỉ bốn tệp ứng dụng thay đổi theoexactproposal đã duyệt.

| Tệp | SHA256 nguồn hiện hành |
|---|---|
|static/portal/portal.js|dc7eb001283c901ceb6556732f3794aa1539fea45788820c74e9bd47f7f74d5d|
|static/portal/portal-i18n.js|a7786e2c5b4a960132f56ccc71f5b66eb5ccacedbc6b56828bd3a1fa636635c2|
|copyfast_pages.py|d6d14b517d054a6b27fe1f9a369f3a5c2e22258d125d8f541b60f6b45f99e76b|
|static/portal/portal-theme.css|197b86150dce6ccec5c572c301d13cabd85094240feecb6b9891c747d2899291|

Đối chiếu fullsource xác nhậnBASE cộng đúng bốn fixtureoperation
bằng toàn bộ nguồn vật lý;không có sửa ngoài renderLegal/catalogue/
sáu description/CSSappend. Không đổi auth/API/bridge/integration,
motion/PWA/shell,deployworkflow hoặc Bot/engine/provider/ví/PayOS.

## Bằng chứng local

| Cổng | Kết quả thực nghiệm |
|---|---|
|Current6BNode|RED13/21→GREEN21/21,exit0;6escaping+6controlHTML|
|Current6BPython|RED3fail→GREEN3/3,exit0|
|Leaf6BJS/Python|6/6+6/6PASS,fixture4recordSHA2d620e2f|
|Old5A5Breader|8Node+15PythonPASS,giữpin/assertion/erroridentity|
|Partition/CI|6/6PASS;90+82command,bốnjob/dependency/timeoutgiữ;bước6Bthêm4dòng|
|Hồi quy nguyên bản|172/172command hiện hànhPASS,tổng hợp152originalPASS+20correctivePASS|
|Kiểm lại phần lỗi|20command,1.971testPASS,0fail;152commandđạt khôngchạylại|
|Nativecurrent|84/84view,bảywidth320–1440;24measuredview/48node16px|
|Độ rõ chữ|strong24px/p26px;contrast12.352–14.396:1;0unknown|
|Trang đối chiếu|12controlcase tổng hợp,36computedstyle sample khớp|
|Reload/bànphím/ảnh|2cache-disabledreload,keyboard,6PNGdecode/hash;ảnhVIđãmở|
|Lỗi/cleanup|0unexpectedconsole/page/HTTP/request/overflow;ownedhost/browserđãđóng|
|Build/cacheversion|7/7PASS trong nhóm kiểm cuối;không đổi buildstamp/source|
|Testerđolường|286identity;8rowđượcđolạibằngLFbyte/hash;khôngđổischema/semantics|
|MetadataRED→GREEN|Nhómcuối39PASS/1FAIL/1deselecteddođolườngcũ;chỉcasefailchạylại1PASS|
|Windowsgiớihạn|32TesterPASS;1POSIXchmoddeselected;LinuxCIvẫnbắtbuộc|
|PR/mainCI|48919656731/48925312719 đềuSUCCESS4/4 đúngHEAD tươngứng|
|ArtefactPR|2ZIPdigest/CRC/JSON;570PNGdecoded,474current/96historical;456/456recordđạt|
|Web-onlydeploy/runtime|48930582292SUCCESS;VPSfb60c059,5physicalsource/6publicassetkhớp|
|PublicLIVEtổngquát|84/84view,7/7checkpoint,6/6assethash;0unexpected|
|PublicLIVEnotice|24/24view,48/48node16px/LH24–26px;contrast12.352–14.396:1;0unknown|
|Ảnh/cleanupLIVE|6noticePNGdecoded/hash/mởđủ;24contextvàbrowserđóng|

Không dùng sourceleaf lịch sử cho current6B hoặcnative. Control
fixture là dữ liệu tổng hợp không mạng,không phải signedproduction.
LỗiGitBashDLLtrongsandbox được giữ riêng;cùngtest ngoài sandbox
exit0,không sửa test. Hai timeout180giây gốc vẫn làtimeout;nguyên
lệnh sau đó hoàn tất với orchestration600giây,không nới assertion.

Biên bản hồi quy đầy đủ:
`docs/reports/public-legal-privacy-clarity-6b-regression-closure-20261212.md`.
AggregateSHA256:
`1a665264e590791b205c5d69b673c4758ac32b20a544588e7c018266673932b9`.
NativeR2AreportSHA256:
`7adb4d76d363a23e2425aa740478d270979d667bec768deaf32f256b5cbe038f`.

## Giao việc và xử lý sai sót

AntigravityGemini4XHigh,effortxhigh,chỉ trả đề xuất,capsulecôlập.
Root review/chuyển exactproposal rồi tự chạy nguyên lệnh kiểm.
Không worker thực hiện Git/VPS/login/settings/ENV hoặc dữ liệu thật.

GalleryR1 normalizeEOL trướcleaf làm mất dấu hỏnginput,đã đượcRAM
diagnostic chứng minh và loại trước khi áp dụng. R2 chỉ bỏ bước đó,
155/155PASS;cùngACmới1lỗi,Root không tự sửa.

Chatcontext/detailR1 thiếu APIcontext nênSPEC_MISSING,không patch;
R1A bổ sung đúng signature/stringreturn/wrappercontract cùngscope,
150/150PASS. Không tính thiếu phiếu là lỗi triển khai của worker.
Mọi source mới gửi đềuPUBLICHTTP200khôngauth/hashkhớp;không source
chưacôngbố,fixture/log/APIresponse/login/ENV/token/dữ liệu khách.

## Công bố đã đối chiếu

| Nội dung | Issue689/comment | SHA256 hoặc đọc lại |
|---|---|---|
|Specgốc|7635441581|476931b8ea68a088e213190acf1ad41e0e6a1e90c38477a7cd9fdc899ed460ef|
|History/CI|7637129385|03ef3303889ec359a8bde4a1dae13250db160321e01072536d521565b44f3a90|
|Catalogue11tệp|7638953029|38607f4e86cfdae7eee51fa7b73bcc6d56aea6bc41d30af88ada28e60621b47a|
|Gallery|7639785085|e7fc12b9d78009b80bb075b5a32f33695eee4e70d66347883d5e3435d1ac7705|
|Chat2tệp|7640583615|165210535ffe902d3d12a8e22ac66a3eb85e7b98f757cdb660f220f70e9c1e99;exact2981ký tự|
|Chat6tệp|7640762709|9a4e587309459863ab0590ef1d652567c31ed8c58d5742876680c3a395628d77;exact3363ký tự|
|Landing|7641891376|39cb5130b6cd34d1799fab206f7463b1e6ff582b4f1a553d68b875962b089653;exact2385ký tự|
|Tiếnđộdirect/media|7639519472|3aa6e131daecac59a0105c9047c83d8ef61a9e61c58b42a799c6372625e44157;exact2540ký tự|
|Khép172command/1971test|7642157237|513a24c90a21fd168874a71d690b7ea2d89486febb0a9f5f766f06336fbf7d77;exact5582ký tự|
|Nghiệmthu6Bpháthành/publicLIVE|7644973813|c4575dbd99a9d238129efcc118665a08412bf3bd52c9ab4b4621681656a62dd1;exactreadback;PR885đủ4checkbox|

Các payload đã công bố giữ nguyên,không chỉnh lại trạng thái ban
đầu trong spec đóng băng để giả lịch sử. Canonicalstate/báo cáo này
phản ánh checkpoint mới;chi tiết vận hành máy/IDlịch lưu riêng trong
continuationgitignore,khôngstage. Lịch chờ QA được xóa sau khi mọi
QAterminalđã thu,không restartworker/test đãxong.

## Cổng đã khép trong phạm vi 6B

- [x] Current/historical/partition/native đầy đủ bằng chứng.
- [x] Đủ172command,và20commandlỗi kiểm lại1.971PASS;REDgiữ.
- [x] Review phạmvi:19protectedpath,oldfixture/current5A giữ.
- [x] Hồ sơ vận hành và đối chiếu gốc/hiện tại có phần ứng viên6B.
- [x] PhiênTester riêng vàcasegốc có bằng chứng local.
- [x] Metadata cuối286identity/8rowvàbuild/cache7/7đạt.
- [x] Allowlist56tệp,19protectedpathgiữ;10YAMLOwnerloạikhỏigói.
- [x] SecretgatephầnthêmPASS;0machine-localpathtrongpayload.
- [x] Stageddiffkhớpđúng56allowlistedfile,trướctạosourcecommit.
- [x] Sourcecommit3a09c95f vàevidenceHEAD40a761ac đãverify.
- [x] PR885,CIexactHEAD vàartefact đủ/đãđọc/570PNGdecoded.
- [x] Mergefb60c059,mainCI4/4,Web-onlydeploy48930582292.
- [x] Runtime/source/health vàPUBLICLIVE84general+24noticeđãchứngminhriêng.

MườiYAMLOwner khôngstage/xóa;támledger6Ađãcó được giữ đi cùng.
Khôngstage `_giao-viec`,rawmodelmetadata/log/ảnh/QA/tmp. Bảnkhách
đã6B/runtimefb60c059;hồsơhậupháthànhlocalđi cùngbatchkếtiếpnhư6A,
khôngmởPRứngdụngmớichỉđểghilạimốc. Spec/phụlụcđóngbănggiữbytes.
5bAC7signed/PWAflagfalse vàmotion7a→7bcuối vẫn mở.

FILES_CHANGED=4app+current/history/reader/CItests+docs;preserve8ledger6A/exclude10OwnerYAML
TESTS=172commandPASS;20corrective1971testPASS;native84view48nodesPASS;PR_MAIN_CI4of4;PUBLIC84general24noticePASS
BASELINE_FAILURES=Intended6B_RED8Node3Python;oldcatalogueREDpreserved
BRANCH_FAILURES=0incompletedcurrent/history/presentation/nativegates
NEW_FAILURES=0incompletedcomparable6Bgates;CI_release_publicLIVE_COMPLETE
PROTECTED_COMPARATORS=19pathdiff0;unchangedpins/fixtures/assertions/currentUI
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;ENV_MUTATIONS=0;PRODUCTION_DATA_WRITES=0
BLOCKERS=NONE_FOR_SCOPED6B;WHOLE_GOAL_REMAINS_OPEN
LESSON_CANDIDATE=NONE
