# 6A — ngôn ngữ trang Điều khoản/Quyền riêng tư, trước phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=PUBLIC-LEGAL-PRIVACY-LOCALE-6A
BASE_SHA=1901dcc52fd028ab9b21942dce86a30e4088c237
APPLICATION_REFERENCE=318c29a9115217ad5db4c8ff7db5ef3cb6940a39
BRANCH=codex/public-legal-privacy-locale-6a
HEAD_SHA=source commit recorded by reports/migration/preflight.json webapp.revision.checkout_sha
STATUS=BLOCKED_PENDING_RELEASE_GATES; LOCAL_GATES=PASS

## Điều đã sửa trong nguồn ứng viên

`app.py` chỉ thêm đúngnhánh chọnlocale cho hai trang công khai và
điều chỉnhdocstringhelper. Không đổihelperlogic/constant/route/guard/
redirect/next/accountpreference. Ứng dụngkhác,JS/i18n/CSS/PWA/motion
không thay. Nội dung pháp lý/câu kỹ thuật vẫn giữfinding riêng,không
bịa văn bản hoặc lời bảo đảm để trông như đã sẵn sàng.

PR883 tài liệu đãmerge1901dcc5 sauPRCI48790336272 đủ4job,
khôngdeploy/restart. MainCI48799078835 cũngSUCCESS4/4đãđọc terminal.
6Abranch tách từmain này sau bytecomparison đúng nguồn app/tooling.

## Bằng chứng và giới hạn

| Nhóm | Kết quả thực | Giới hạn |
|---|---|---|
|Publicbaseline|210mẫulayout,56localeMismatchthuộc4route/locale;6assethashkhớp,6PNGdecode|Bản318cchưasửa;không dùngảnhREDnhậnGREENLIVE|
|42actualsourcehandlercases|BASE33P9F→exactproposal42P0F;compile0|ASTextraction/syntheticRequest,khôngfullASGI/signedsession|
|Nodehistory+partition|32/32PASS sauhookR1A|KhônggọiđâyfullNodeappsuite|
|Pyhistory/directrenderer|65/65PASS sauhookR1A|KhônggọiđâyfullPytestsuite|
|CInegativecontrol|4RAMmutantremove/skip/saiNode/saiPy,each5P1F/exit1|Khôngthayworkflowvật lýđể thử|
|DocumentConvertconsumer|Nguyên2tệp33PASS/0FAIL/0SKIP,exit0,162342ms|151pin cũ giữ nguyên;khôngsuythànhfullNode|
|NativeChromeR1A|24/24views+6/6checkpoint+keyboardđúng;6PNGdecode;overallFAIL99fixture404|3APIbootstrapchưacómock,khôngcheerrors;R1Bsmoketrướcmatrix|
|NativeChromeR1B|smoke1PASS→full24/24views+6/6checkpoint+keyboardPASS;6PNGdecode;0page/console/HTTPerror/overflow|PublicfacadeactualAST+renderer,syntheticbootstrap;khôngfullASGI/signedLIVE|
|Release|Chưa push/PR6A/CI/deploy|SourcePASSkhôngphảiLIVE|

## Worker/provenance

Gemini4HydrogenXHigh/effortxhigh,fullMAP/publicsource,proposal-only:
app+42tests,JSleaf/test,Pythonleaf/test,CIregistration,nativeQAtools.
Root chỉ ghép bytes đã so exact và tự chạy kiểm. Worker khôngGit/VPS/
browser/login/settings/ENV/APIresponse/customerdata.

PyR1helper182dòngvượt180cap:workerR2format167dòng,AST/nonblankidentical.
Không đổi logic hoặc test. Một lỗifootprint,0lỗicodechứcnăng đãxácnhận.

Rootspecđầuđặthookở4abcquámuộn,vìold4abctestđọccurrentqua5btrước
currHashassert. NhómNode30P2F/Py63P2F đã lưu; khôngcoilàBASEfailure.
AmendmentIssue689/7623257199 trước sửa. JS/PyR1A chuyển đúngimport/call
sang5b,trước5ccall/targetguard;4abchelperkhôiphụcBASEbyteexact.
Cùngnhómkiểmsauđó32/32 và65/65. RootspecerrorkhôngtínhworkerfailedAC.

Lượt testcapsuletrongsandboxtimeout30s,không cóPASS;đãxácnhậnkhông
cònprocesscũ,đúnglệnhngoàisandbox mới cóRED/GREEN. Khôngđổilệnhtest
hoặcsửaappđểchữalỗimôitrường.

NativeR1 chưa chạy vìRootphát hiệnimportcopyfast_pages dẫngián tiếp
vàoAuth/DBquaStarterKits. R1A côlập8recordcataloguetĩnhbằngASTliteral/
hash,child-onlymodule;khôngimportAuth/DB. Hai lượtegressbanđầubịchặn,
khôngprocess;Rootchứngminh4sourcepublicHTTP200khôngauth/hashGitkhớp
rồi đúngcùnglệnhđượcduyệtlại,khôngđổikênh/quyền/login.

R1AChrome24views/6checkpoint/keyboardđạt,0pageerror/overflow,
nhưngoverallFAILvì33requestmỗiAPI/catalog,providers,Telegramstatus
chưa cófixture→99HTTP404. Không nhận99lỗi làbìnhthườngđểépđạt.
Rootpacketthiếufixture,workerR1B chỉbổsung3GETsyntheticrỗng/tắt và
smokefailfast trướcfullmatrix. Appsource/regressionkhôngđổi.
6PNG giải mã,ảnhlegal-enđãmở;hostđãthoát/portđóng,xácminhthật.

R1B fullreportSHA
`16622df80d156b0cde1b9a0d8c52c9387d3fa80815eaffa454e2e10cbb591eb5`.
Nguồnapp.py`72585b44...`vàrenderer`93382a7a...`khớp,trìnhduyệt
Chrome159.0.8154.58,cookieinspectionNOT_PERFORMED,GET-onlylocalhost,
serviceworkerblocked.33anonymous401đúngmongđợi táchkhỏi0unexpectederror.
SáuPNGđượcgiảimã;legalEN/privacyZHđãmởxem. Hostsmoke/fullđềuthoát,
kiểmprocess/portthậtđều0. Khôngnhậnmấtmạng/fullAX/contrast/motion/
pháplýhoặcsignedproductiontừbằngchứngnày. Copykỹthuật/độrõchữcũ
vẫnchưasửatrong6A,khôngchechúngtrongbáocáo.

## Cổng trước push

OracleAST trước push được worker điều chỉnh theo amendment7624678672:
máy3.14.5/CI3.11;khôngdùngcáchin`ast.dump`làmgiaoướchash.
CanonicalJSONđủfield/empty/None,bỏchỉemptytype_params/nonemptyFAIL;
42case và mọi guard giữ. Lượt mớiBASE33P9F→candidate42P0F,compile0.
Chỉkiểmlạinhómđổioracle,giữnative/32/65/33vìapp/helperskhôngđổi.
ActualPython3.11CIpending,khôngsuyPASS. Audit cậpnhật10workerreceipt
vàhashnewtest,khôngxóalịchsửRootspecfailures.

- [x] Reviewgroup/protectedcomparators:app2delta/4abcBASEexact/oldpinsheld.
- [x] Nativeactualsourcefacade và ảnh/checkpoint/cleanup được kiểm.
- [x] Operatingdocs/initialcomparison/Tester nguồn cập nhật đầy đủ.
- [x] Metadata286identities/4rowsđolại;32PASS/1WindowsPOSIXdeselected.
- [ ] Provenance exactHEAD được đo và verify sau clean source commit.
- [ ] Một PR6A;CI/artefact/merge/Webdeploy/runtime/publicLIVE riêng.

FILES_CHANGED=1appfile2deltas;scopedtest/history/CItooling/docs
BASELINE_FAILURES=8routecases+missingbranchcomparator
BRANCH_FAILURES=0currentroute/Node32/Py65/DocumentConvert33/nativeR1B;historicalfailurespreserved
NEW_FAILURES=0incompletedcomparablegroups;fullsuiteUNKNOWN
PROTECTED_COMPARATORS=handlerAST/helperAST;4abcBASEexact;oldpins/assertionsheld
PROVIDER_CALLS=0
WALLET_MUTATIONS=0
PRODUCTION_DATA_WRITES=0
ENV_MUTATIONS=0
DEPLOY=NO
LIVE_PASS=NOT_TESTED_AFTER_FIX
PUSH_GATE=READY_AFTER_CHANGED_CONTENT_SECRET_AND_EXACT_HEAD_PROVENANCE_VERIFY
TESTER_PROJECT_STATUS=READY_LOCAL; RELEASE_CASE_OPEN
AUDIT_SOURCE=reports/audit/public-legal-privacy-locale-6a-provenance-20261211.json
BLOCKERS=finalsecret/provenance/CI/release/livegatesopen
WHOLE_GOAL_COMPLETE=false
LESSON_CANDIDATE=NONE
