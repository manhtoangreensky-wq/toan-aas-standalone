# WebApp — kế hoạch và checklist tiếp tục, 03/12/2026

## Trạng thái hiện hành — 20/12/2026; toàn goal còn mở

Mốc này thay trạng thái “pending” của các đoạn lịch sử phía dưới, không xóa
bằng chứng lỗi hoặc biến kiểm tra hẹp thành nghiệm thu toàn sản phẩm.
PR904 đã phát hành tại `379e8a6b662048c9d180cdf4f800929bb137501f`:
PR CI50494440505 và Main50500928376 đủ6nhóm đạt; một Webdeploy50505686801
thành công, runtime/7tệp đối chiếu byte và nhãn VI có đăng nhập đã kiểm.
Issue689/comment7809959498 giữ bằng chứng; không chạy lại đợt cũ để nối ngữ cảnh.

Phần đang làm là `ADMIN-CUSTOMER-CREATE-DIALOG-20261219`, cùng Issue689/
contract7869624652, chưa commit/PR/deploy. Bốn thay đổi JS do Helium giữ tại
SHA256`b7df0788…`; kiểm tra liên quan117Node đạt,63Python đạt và một lỗi cũ
`test_public_auth_locale_copy_is_complete_without_new_browser_authority`
đã đối chiếu cùng đầu vào lịch sử với BASE379. Không gọi là full-suitePASS.
Root chỉ sửa4đối số kỳ vọng trong2bài kiểm tra mới sau hai đầu ra chưa đạt
cùng tiêu chí; không sửa chức năng ứng dụng.

Bổ sung cùngspec20/12: exactCSS1160byte đãápdụng; native12trạngthái thật
VI/EN/ZH sáng/tối390×844/1440×900 đạt, chữ≥5.473/gợiý≥5.522/X44/input16,
36rapidcycles/12open-remount+route-away-open. Node56/Admin28/Pyvisual2
đạt riêng; không cộng số bài trùng. Root chỉ tiếp quản V04nativeproof
sau hai đầu ra không đủ cùngAC, sửa2test/fixture, không sửa ứng dụng.
Hai reader/scope cũ gây32P2F1deselected đã được HeliumR1 sửa10hunk/6tệp:
Nodeentry55đạt, Pycollector24đủ3historical+2visual/Pyhistory23đạt+1native
deselected vì đã có freshPASS; partition21đạt trênhost, lần sandbox16P5F
doTEMP/Bash giữ lịch sử. App/helper/native bytes giữ, chưaPR/deploy/LIVE.

### Yêu cầu toàn diện phải giữ

- Mỗi trang/role/ngôn ngữ/kích thước/giao diện/trạng thái dữ liệu/điều khiển
  phải có thao tác, kết quả hữu ích thực tế và bằng chứng riêng.
- Nút, liên kết, nhóm gấp mở, tab, bộ lọc, phân trang, ô nhập, công tắc và
  trạng thái không dùng được đều phải có dòng kiểm tra; không chỉ đếm nút.
- 127mục danh mục đã mở,48đích menu quản trị và456bản ghi trạng thái trang
  không đồng nghĩa số chức năng đã hoạt động. Mẫu số chức năng còn đang lập.
- Tiếng Việt/Anh/Trung phải tự nhiên, không lộ câu kỹ thuật; giữ danh từ
  riêng và nội dung do người dùng nhập. Rà nội dung thực sau các lớp ghi đè.
- Tốc độ: ít nhất3lượt tương đương cho điều hướng/tìm/mở đóng, đo thao tác
  thật đến kết quả hữu ích; cuộn không khựng, không nhảy bố cục/mất con trỏ.
  Không gọi số hover/hai khung hình34ms cũ là INP.
- Không thao tác ghi trên dữ liệu khách thật, không gọi tạo đầu ra trả phí,
  không đổi Bot/SubDub/route-engine/provider/ví/PayOS/ENV/quyền/đăng nhập.
  Kiểm thao tác tạo/sửa bằng môi trường giả cô lập, không gọi là LIVE.

### Hàng đợi hiện hành và cổng chuyển

| Thứ tự | Phạm vi / kết quả cần đạt | Trạng thái và bằng chứng |
|---|---|---|
| 1 | Hộp tạo khách hàng: focus/Tab/đóng/hủy/validation + nền đặc/chữ rõ/ô16px/X44px | Localnative12states/Py2PASS, Node56/Admin28; reader+CIentry55Node/23Py/collector24/partition21 đạt; không sửa hộp nạp tiền |
| 2 | Hoàn tất kiểm tra bảo toàn/Tester/tài liệu/provenance, phát hành và thử đúng thao tác đã sửa trên web | IndependentTester0unresolvedfinding, đủtài liệu/projectREADY; metadata/provenance/PR/live cònmở; không coi CI/merge/deploy là bằng chứng cuối |
| 3 | Chẩn đoán tải dữ liệu Tổng quan/giá/gói và các trang chờ kéo dài | Lỗi đọc+retryTổng quan đã thấy nhưng endpointgây lỗi chưa xác định; không thay cấu hình hoặc bịa dữ liệu |
| 4 | Gom chữ kỹ thuật/pha ngôn ngữ theo chủ nguồn; sửa từng nhóm, kiểm cả trạng thái lỗi/kết quả | CreativeFlowcatalogVI tự nhiên nhưng trangtrong cònEnglish/technical; có sourceowner và oldpin cần bảo toàn |
| 5 | Rà từng điều khiển và luồng dữ liệu trên mọi family còn lại; responsive/contrast/accessibility | Mỗi case có route/role/locale/viewport/theme/state/action/expected/actual/evidence/disposition; không dùng entrysweep thay kiểm chức năng |
| 6 | Auth lifecycle/currentness/draft/24hidle, phần cứng/PWA và các khoảng trống C01–C14 | Giữ từng nghĩa vụ và chốt thực tế; không xin session mới khi phiên hiện hữu còn dùng được |
| 7a rồi7b CUỐI | Hiệu ứng điều hướng/cuộn và tốc độ phản hồi thật, giảm chuyển động,3lượt tương đương | Chưa đủ bằng chứng; giữ mã đã phát hành, không ép hiện nội dung/đổi motion để che lỗi |

Đã xác nhận thêm trên trang thật: hộp khách hàng nền trong suốt/chữ chìm.
Tại Tổng quan có quan sát mụcDự ánđược đánh dấu đang mở; cần tái hiện trực tiếp
sau khi trang ổn định trước khi quy lỗi. Thử nhóm gấp mở chưa cho kết quả
đủ tin cậy, không đánh dấu đạt.

- [x] Thêm bằng chứngLIVEVIThưviệncâulệnh:chitiếtmẫusẵn/phântrang1↔2/
      lọcngành7kếtquả/khôngcókếtquả/xóalọc140vàBack/Forwardtừlinkthật;
      khôngbấmlưu/copy,khôngnhậnđạttoànfamilyhaytốcđộ.
- [x] Đối soát PR904 đã giao; giữ receipt và không chạy lại pipeline.
- [x] Kiểm tra nhóm tương thích117Node/63Python+cùng1lỗiBASE, không nới pin cũ.
- [x] Mở rộng phạm vi kiểm từng điều khiển/tốc độ/ngôn ngữ và ghi vào cùngIssue689.
- [x] Local visual/native và reader/CIentry của hộp khách hàng có output đạt;
      full12states thật, giữmọioldpins/assertions, khôngthêmapprepair.
- [x] IndependentTester0unresolvedsourcefinding; operation/crosswalk/projectREADY.
- [ ] Đóng portablemetadata/nguồn/provenance và prepush cuối của hộp khách hàng.
- [ ] PR CI/Main CI/Webdeploy/runtime/LIVE cho đúng phần sửa hiện tại.
- [ ] Hoàn tất mọi dòng hành động/đầu ra trên toàn family, bao gồm dữ liệu giả khi cần.
- [ ] Rà VI/EN/ZH và các trạng thái động, không còn chữ kỹ thuật ngoài danh từ riêng.
- [ ] Đủ bằng chứng tốc độ và motion7a→7b, không thay bằng proxy.
- [ ] Hoàn tất đối soát yêu cầu C01–C14; giữ các phần cứng/cấu hình chưa kiểm
      ở trạng thái thật, không đánh dấu hoàn thành toàn goal.

Kiểm thêm webthật20/12:VI/tối535×686, Côngcụ→Xưởngsángtạo→Danhmục;
tìm khôngkhớp0→xóalọc135 qua3lượt đồngnhất.49/59/80ms tìm và311/314/335ms
xóa là thời gian có cảđiềukhiểntựđộng, KHÔNGPHẢIINP. Input16px/khôngtràn/
consoleerrors0 trongluồng này. CònchữOCRởplaceholder và thiếu hướngdẫn
khôngcókếtquả; cầnmap chủnguồn rồi giaoHelium, khôngsửaké modal.
Chưa đủ tốcđộmọitrang/cuộn/mởđóng hoặc hoànthànhC01–C14.

## Lịch sử checkpoint trước 20/12 — không phải trạng thái worker/release hiện tại

## Hiện hành C02 R6/R7 — 19/12/2026

Checkpoint kiểm thử `c8e8bae9bc12dbb677624eeb2a93db2732c18cff`; ứng dụng vẫn `01a31bec…/4621142B`. PR904 còn draft, chưa merge/deploy. Các mục R4/R5 phía dưới là lịch sử; lần CI50475313669 tại1e7 bị b1 vượt45phút, a1/a2/b2 đạt, Verify/Auth bỏ qua. Giữ nguyên lần lỗi50469965869, không chạy lại đến xanh.

Helium Extra R6 thêm memo riêng tối đa hai cặp file/source/result đầy đủ vào helper lịch sử JS, chỉ nhớ inversion đã qua mọi kiểm tra; primitive type guard trước tra cứu, no-op/foreign/error không ghi/đẩy/đổi thứ tự cache. Literal/validator/Python/app/fixtures/172lệnh CI/timeout/shards giữ nguyên. R6 RED0P5F (100lần2180.79ms) →4P1F; R7 sửa riêng phép kiểm quoted-array, cuối target10P0F. Root sửa chức năng0.

Lượt kiểm tra gộp thực tế: shared79Node/66645.7993ms, cùngconsumer59Node/12678.8893ms, entry403Node/124622.6511ms, Pythoncollector19/17.74s, baJSsyntax đều exit0. Entry403=398cũ+5bài mới; các nhóm chồng nhau, không cộng thành coverage. Rà soát nội bộ Codex0finding/0edits/0suites, không gọi là Heliumreview. Áp lực100warm<500ms chỉ chứng minh helper cục bộ, không chứng minh cảCI hết45phút.

Phạm vi29tệp=16source/test+10docs+3metadata; chỉ một test mới làm danh sách portable391→392. Native32states/832observations giữ ởc387/2707 qua HTMLbridge, không đo native mới. FullC01–C14/signed/Admin/hardware/exact701/PWAfalse/24hidle/G3trace/motion7a→7bCUỐI còn mở. Chỉ phát hành khi metadata/provenance đúng HEAD và PRCI6/artifact/mainCI6/Webdeploy/runtime/scopedLIVE đủ bằng chứng.

- [x] C02 R6/R7 RED→exacttransfer→target10GREEN, sameACsecondhandoff passed, Rootrepair0.
- [x] Shared79/same59/entry403/collector19/3syntax và independentdelta0finding.
- [ ] Seal392metadata/provenance rồi push SAMEPR904; không tạo PR/comment mới.
- [ ] NewHEADPRCI6/actualartifacts/mainCI6/ONEWebdeploy/runtime/actualscopedLIVE.
- [ ] Các yêu cầu toàn goal vẫn mở; motion7a rồi7b cuối.

## Hiện hành C02 R4/R5 — 19/12/2026

Ứng viên cục bộ mới d2fb3006e804f70b1ffc2c3ee17acffd9f9f5d97; PR904 vẫn draft, CI50469965869 tại1f053925 FAILED ở6ca oldlane (cùng6ca lặp4shards, không24ca). Không retry/merge/deploy; mốc27file/2707pin/prepushREADY phía dưới là lịch sử checkpoint cũ, không trạng thái phát hành hiện tại.

HeliumExtra sửa đúng2guard để cờ một nhãn chỉ áp dụng checkbox không bắt buộc, không bị controltextarea/select ưu tiên; solecaller thực không đổi. Finalportal01a31bec47cd6c5019efe81c0de715e8690eeccdac7eabf26060c92fe86157b9/4621142B. FiniteJS/Pyinverse chặn postimage nằm sau comment/string hoặc thêm chữ cùngdòng; oldlane chỉ2import/readseams, mọioldpins/assertions/fixtures giữ. R5 bỏ mandatoryfeatureGit1f khỏi3testfiles, dựng snapshot2707/4621030 từ stablemainBASE382 +3literalpublicđộclập, khônginverseoracle.

R4 targetRED3P2FNode/2P1FPy->GREEN5Node/3Py; sharedgroup79Node/50Py, cùngconsumers59Node/31Py+3deselected đạt. R5 process-localGitguardchỉchoBASE382: trướcNode2P3F/Py3setupERROR->sauNode5/Py3 đạt; finalCIentry398Node/collector19Py và syntax đạt (không cộngthànhcoverage mới). R4shared/consumers giữ trênbyteskhôngđổi, khônggọi freshwholepytestPASS. Rootfunctionalrepair0.

FreshHeliumTester1important4minor2evidencegaps retained; R4 đóng required/hybrid/biêndòng/unusedimport; internalreview thêm1important Gitdurability, R5 đãđóng,0unresolvedsourcefinding. Review nội bộkhônggiảlàHelium. Cumulative28paths=15source/test+10docs+3Webmetadata. Native32states/832observations giữ tạic387/2707, finaloptionalHTML==actualGit1f ởR4 và==stableliteralv1 ởR5; khôngphảilầnnative32state mới. FullC01–C14/signed/Admin/hardware/exact701/PWAfalse/24hidle/G3trace/motion7a->7bLAST giữOPEN.

- [x] R4 meaningfulRED->GREEN,7source/testscope,shared79/50/same59/31.
- [x] R5 durablepublishedoracle/process-localGitguardGREEN;finalCIentry398/19.
- [x] Sourcefindingsclosed; nativeevidence bridge giữtrungthực.
- [ ] Refreshexistingdocs/391metadata/Webprovenance/finalHEAD vàpushsamePR904.
- [ ] NewPRCI6+actualartifacts/main6/oneWebdeploy/runtime/scopedLIVE.
- [ ] ToànC01–C14 vàMotion7a->7bCUỐI cònmở; khôngđónggoalvìboundedchecks.

## CURRENT 19/12/2026 — C02 một nhãn; fullgoal ACTIVE

PR903 đã delivered tại main382155fb theo receipt giữ (PRCI6/mainCI6, một Webdeploy50459558825, scoped publicLIVE). Không chạy lại pipeline cũ; các đoạn pending publiccaption phía dưới là lịch sử. C02 mới chỉ local tại sourcec38731b2, chưa push/PR/deploy.

- [x] C02 lỗi hai nhãn đã đo; sameSPEC/3exactapprecords từHeliumExtra,Rootrepair0.
- [x] Tests-first meaningfulRED ->Node5/Py3GREEN; strictflag/locale/attrs/help/siblings giữ.
- [x] R3 bổsung4oldRAWinputseams sauRootscopegap; focused1Node/1Py, sameconsumers59Node/31Py PASS; giữ originalfailures.
- [x] Native32states/832observations tạo/chi tiết3locale sáng/tối;0dupIDs/overflow; VIlabelclick/Tab/Space thực.
- [x] Internalindependent source review0finding; không giả Heliumreview khi dispatchdenied.
- [ ] C02 docs/featurecrosswalk/Tester/Webprovenance seal, một draftPR/requiredCI6/main6.
- [ ] Một Webdeploy/runtime/byteparity/scopedactualLIVE; signedproduction không được thay bằng publicHTTP200.
- [ ] Exact701observergap/fullC02/C01–C14 signed/Admin/hardware/PWAflagfalse/real24hidle/G3trace cònmở.
- [ ] Motion7a rồi7b CUỐI, đo actualinteraction, không nhận proxy34ms làINP.

Các đoạn pending trước checkpoint này chỉ là lịch sử, không restart releases/workers. Spec/report/projectC02-19/12 là nguồn scoped hiện hành.

## Tiếp tục19/12/2026 — publicauth captions / fullgoal còn mở

- [x] PR902scopedLIVE/main94a giữ nguyên; không chạy lại CI/artifacts/deploy/màu cũ.
- [x] G1 keyboard12VIstates/170forward+170reverse, G2EN/ZH12lightstates/62mobiletargets; không hidden/overflowbug trong scopeđo.
- [x] Toggle12states/18controls/72observations, Enter/Space+localeđúng, contrastmin5.33245; không value/submit, không72tests/fullWCAG.
- [x] Captiondefect thực desktop -> HeliumExtra4apprecords -> rawRED -> Node5/Py3GREEN.
- [x] Consumer22NodePASS/Py31P1FsameBASE/samecause; NEWFAIL0 finite scope.
- [x] IndependentTester sourceeligible;2importantasks closed by exactCIentry393Node/16Python, source/docs held.
- [ ] Provenance, sourcecommit/push/PRCI/mainCI.
- [ ] Một Webdeploy, runtime/captionlive3locale; không signedfunctionclaim.
- [ ] G3querynotices/authPOSTtrace còn thiếu; sourcequerypure không thay networkproof.
- [ ] FullC01-C14/signed/hardware/PWAflagfalse/24hidle và motion7a->7bLAST giữ nguyên.

Spec2026-12-19-public-auth-caption-consistency; report/projectcaption19/12. Các mốcpending18/12 dưới đây là lịch sử; không thu nhỏ hoặc đónggoal.


## C09 public placeholder — 18/12/2026

- [x] Hold recoveryPR901 runtimee896afbb delivered evidence; no repeated pipeline.
- [x] Actual light placeholder defect measured, seven fields/three public routes.
- [x] Tests-first raw/nativeRED -> exact AG oneCSSrecord -> Node32/Python14GREEN.
- [x] Finite consumers153Node; Python191P3F matches3BASEfailures, no newfailure.
- [ ] Independent Tester, docs/provenance and prepushseal.
- [ ] PR6/main6/oneWebdeploy/runtime/targetedactualpublicLIVE.
- [ ] C01-C14 whole-goal follow-up retained; motion7a->7b last.

Spec docs/superpowers/specs/2026-12-18-public-auth-placeholder-contrast.md; source-bound report docs/reports/public-auth-placeholder-prepush-20261218.md.
Do not treat native28observations as28tests/fullWCAG/signedUI or LIVE.
Older pending900/901 paragraphs below are historical, not current release state.

## Hiện hành 18/12/2026 — recovery sau bản trang giới thiệu #900 đã giao

- [x] Giữ PR900/releasebd2c và bằng chứng pipeline/runtime/public landing cũ; không chạy lại để nối ngữ cảnh.
- [x] C01/C04 đối soát nguồn và mẫu cũ; giữ108derived/36groups, 33lượt gốc22P5F6NR và diagnostic8=3P3F2NR. Không đổi thành fullsignedPASS; C01 IAB thiếu phiên trên đúngsurface đã kiểm.
- [x] Publicauth C09 trước sửa24VIstates có geometry/focus proof, màu293measured0low/193UNKNOWN. Không fullWCAG hoặc postchangeproof.
- [x] Recovery15giátrị/2appfiles từ Antigravity4XHigh, meaningfulRED -> exacttransfer -> current VM/raw/finite checksPASS; hai historicalreadseams sau scopeamendment được focusedrerunPASS.
- [x] Affectedconsumer153Node/93PyPASS; static5P1Fsamebaseline/NEWFAIL0, không sửa hoặc skip.
- [x] IndependentTester source review ACCEPTABLE_SOURCE_FOR_PREPUSH_CI, 0findings; project READY, sourcebytesheld.
- [ ] Sourcecommit/docs/provenance/prepush; browser/delivery vẫn OPEN.
- [ ] DraftPR6/main6/oneWebdeploy/runtime và publicrecovery actualbrowser/live.
- [ ] C01-C14 đầy đủ vẫn ACTIVE; signedUI thiếu phiên không fakeauth/đổi profile. Motion7a->7b cuối, giữ hai rapid-navigation observations cho đúng bước.

Spec/phiên/report recovery18/12 là nguồn hiện hành cho phần này. Mốc pending17/12 bên dưới là lịch sử; không nhận whole-goalcomplete, không đổi Bot/SubDub/engine/provider/ví/PayOS/ENV/data.

Đang đọc và áp dụng skill owner-governed-codex cho task này.

## Hiện hành 17/12/2026 — tiếp tục từ bản đã phát hành #899

- [x] Đọc GitHub main trực tiếp: `41166e08aec971593246eb57baab662e437c28c2`;
  PR #895–#899 đã merged, main CI `49853374256` và Web-only deploy
  `49864385536` đều terminal SUCCESS. Không chạy lại pipeline cũ.
- [x] Kiểm trình duyệt thật: login VI/EN/ZH; 390px không tràn ngang,
  input 16px; công cụ nội dung → login → register → EN giữ đúng `next`.
  Không đăng nhập, tạo tài khoản hoặc ghi production.
- [x] Tái hiện câu chữ kỹ thuật trên trang giới thiệu; khóa spec
  `2026-12-17-landing-customer-natural-copy.md`, 26 khóa × 3 locale.
- [x] Exact transfer78giátrị trên nhánh riêng; ngoài delta raw-byte không
  đổi. Node19/Python7 mục tiêu và Node109 phụ thuộc đạt; native public
  local12tổhợp đúng locale/theme, không tràn ngang.
- [x] Hai regression boundary helper đã sửa bởi Antigravity; trên mã
  cuối target Node19, Node109 phụ thuộc và Python9 liên quan đều đạt.
  Giữ163ca Python cũ theo phạm vi report, không gọi là full165mới.
- [x] Tester nguồn gốc/prepush đã đạt, hai commit lên PR #900 draft.
  CI50201469869 bị hủy do b1vượt45phút, Verify/Auth chưa chạy.
- [x] Cùng spec bổ sung memoJShelper từ Antigravity4XHighR1, giữ
  fixture/oldassertions/app/CIcommands; RED đúng trướchelper,
  targetNode22/consumer109/Python9sauđạt, Rootdelta-review hoàn tất.
- [ ] Metadata/provenance mới, newCI6/release/live còn mở. Chưa đưa
  bản sửa lên web; không nhận microbenchmark là CIbudgetđãđạt.
- [ ] Đối chiếu đầy đủ C01/C04/C07/C09/C12 và Motion: bốn blocker
  phần cứng/phiên/cấu hình/idle không phải mọi acceptance còn thiếu.
  Không thay 108 trạng thái/36 ảnh bằng 7 bước hoặc 11 action×3 locale
  bằng 14 HTTP200.
- [ ] Motion cuối: số `34ms` cũ là synthetic-hover/two-frame proxy,
  không phải INP; cần phương pháp và ma trận/trace đúng yêu cầu gốc.

Hàng đợi và giới hạn bằng chứng chi tiết:
`docs/reports/webapp-live-followup-20261217.md`. Các mốc “pending” bên
dưới giữ lịch sử; mốc này thay trạng thái release cũ, không xóa kết quả
RED hoặc biến public smoke thành signed/product LIVE.
`WHOLE_GOAL_COMPLETE=false`; giữ nguyên Bot/SubDub/engine/provider/
wallet/PayOS/ENV/data ngoài phạm vi.

## Hiện hành 16/12/2026 — Step 6 Closure Continuation Round 2 (`C09` WCAG 31 tuyến Light/Dark, `.portal-eyebrow`, `C01` & `C06-H1`)

- [x] PR `#896` (`63f1a3a2`) đã merge, CI 6/6 + Main CI 6/6, Web VPS deploy `49778648597` (`active (running)`), parity `https://app.toanaas.vn` + Issue `#689` ghi nhận đầy đủ; audit live phát hiện thêm `.portal-auth-context-kicker` (`3.41/3.72 < 4.5`).
- [x] Vá dứt điểm `static/portal/portal-theme.css` (`STEP6-CLOSURE`, dùng token `:root` + `color-mix`, `0` literal `#hex` ngoài `:root`) đưa kết quả quét 31 tuyến Light/Dark (`1440/390px`) từ `28` -> `22` -> `0` lỗi WCAG + sửa `.portal-hero .portal-eyebrow` sáng `#5eead4`.
- [x] Gia cố `tests/fixtures/step6-closure-history.json` (`a8a3ae67...`) + `tests/test_step6_c01_c13_closure_chrome_e2e.py` (`C01` input `disabled=true`, `C06-H1` stale `401 /api/v1/auth/me`, 18 tuyến Light/Dark WCAG + `.portal-eyebrow`); đo cục bộ đạt `747/747` Node (`BOT_ROOT`), `958/958` Pytest, `run_browser_verification.py` `18/18` PNG + `6/6` focusable.
- [ ] PR mới từ `codex/step6-wcag-c01-h1-closure-20261216`: CI `6/6`, merge `main`, Web VPS deploy & xác minh live `https://app.toanaas.vn`; giữ nguyên disposition thật `C08`/`C10`/`C11`/`C06-E1`.

### Mốc lịch sử trước đó 14/12/2026 — lịch sử lời thoại đủ bằng chứng cục bộ

Source d83a59d1/BASE563:278actual và194affected đã giữ;11native riêng
(restore3/read3/paging3/currentnessVI1/rightsVI1),11PNGdecoded/Rootviewed.
Hai obligation cuối đạt21/14checks,source24/QA12/Owner10names/cleanup
giữ,0pageconsole/unexpected/hostblocked/restorePOSTbịcấm. Review độc lập
delta cuối không P0/P1/P2 mới;đóng riêng nativeAC03/05/06rightsLOCAL,
không đóng toànAC08/C04 hoặc goal. Spec14/12history và phiênTesterC04.
PR892 đãdelivered runtime563 quaPR/main6/Webdeploy49152136828;không
rerun pipeline. Dòng pendingPR892 bên dưới là lịch sử.

- [x] C04 history: View/100clientpaging/errorretry/editor/locale/
      keyboard/restore/currentness/archived-revoked bằng chứngLOCAL.
- [ ] C04 history: tài liệu/metadata/provenance/PRCI6/main6/
      Web-onlydeploy/runtime/signedUI theo từnggate.
- [ ] C06preset và các mụcC01–C14 còn mở theoindexC14 hiện có;
      không lặp probe đã đo hoặc kéo Bot/SubDub vào scope.
- [ ] Motion7a→7b cuối,không mở trước các việc trọng tâm trên.

## Mốc hiện hành 13/12/2026

Mốc tiếp14/12:PR892CI49133897939 đãterminalB45m14timeout/A29m59SUCCESS.
FourShardR1 actual21PASS/9negative,172lệnh/rawscriptsgiữ,amendment4total
→6mandatoryjobs và45minmỗipresentation. Sourceứngdụngkhôngđổi;
Tester/metadata/provenance/newCI6/main6/runtimecònmở. Spec14/12four-shard;
nhữngdòngCIrunning/bốnjob dướiđây là lịch sử trước mốc này.

Tiếp sau PR891/C0B3: main49112970654 hai lượtB quá45phút, chưaVPS;
khôngretry3. Nhánhcodex/ci-catalog-scan-performance-c04 sửa riêng helper/
test/CI theo phụ lục spec13/12. Actual283latestdistinct=266held+17current,
CI12/5negative/Testerđạt; không đổi application. Metadata/provenance/
PRCI4/main4/runtimecònmở. Không chạy lại acceptedgroups hoặcbenchmark.
Những câu “đang sửa3cặp” dưới đây giữ mốc trước PR891,khônglà task mới.

C12/PR889 đã phát hành runtime5478ebad25378cadfadd85aaaeabd9d12db80ddf;
mainCI49033065872 đủ4job/Web-onlydeploy49038848753SUCCESS,
retained6source7asset/services/health khớp. Không dùng hash để nhận signed UI.
C05/PR887,C06/PR888 vàC12 không mở lại pipeline chỉ vì tiếp tục chat.

C04 sao chép hồ sơ đã gộp PR890 tại `634e3699`, PRCI49057026377 đủ4job;
provenance/570PNG/474ảnhhiệnhành/456bảnghi đã kiểm. Native3locale/
3cleanup/3PNG và Tester cục bộ giữ theo source733476a7, không chạy lại.
Chưa đưa lên VPS: mainCI49061304907 hai lần nhómA chạm45phút, Bđạt.
Không retrylần3, tăngtimeout hoặc deploytừPRCI. Đang sửa riêng
`C04-CI-DURATION-BALANCE`: AntigravityR1 đổi đúng3cặp lệnh giữaA/B,
giữ172command vàworkflow; R1TesterpháthiệnAC03rawreadđãgiaoR2sửa,
actual12PASS/3physicalnegativeFAILđúngmongđợi/TesterAC03CLOSED.
CI4/mainCI4/Webdeploy/runtime mới vẫn mở.
Báo cáo: `docs/reports/c04-ci-duration-balance-readiness-20261213.md`.
Không đóng toàn C04, C12 hoặc goal. Script-history/VI prerequisite/C06preset/
hậu tố backend EN/ZH vàC01–C14 còn mở; motion7a→7bcuối.
Các trạng thái phát hành cũ phía dưới là lịch sử, đọc cùng mốc mới này.

## Mục tiêu và nguồn hiện hành

Hoàn thiện UI/UX và các chức năng WebApp còn lại; ngôn ngữ VI/EN/ZH tự
nhiên, thao tác có kết quả thật, sử dụng tốt trên điện thoại và máy tính.
Owner xác nhận ngày 03/12: SubDub đang được xử lý trong chat khác.
Chat này không triển khai thay đổi SubDub, Bot, route-engine, provider,
wallet, PayOS, ENV hoặc dữ liệu production.

Tiếp tục kế hoạch R217/R218, không thay thế yêu cầu còn mở bằng kết quả
của một bài test. Thứ tự đã khôi phục từ lịch sử:
05A → VoiceStudio06 → Music → các phần dùng chung → lifecycle,
responsive, accessibility, offline và kiểm bản phát hành → motion cuối.

Các nguồn phải dùng cùng nhau:

- `docs/superpowers/plans/2026-10-16-webapp-uiux-product-parity-master-plan-r217.md`
- `reports/audit/WEBAPP-BOT-PARITY-UIUX-MASTER-CHECKLIST-R218.md`
- `KIEM-THU/PHIEN-VOICE-NOTICE-READABILITY-20261202.md`
- `docs/AGY-DISPATCH-POINT-20261107.md`

Bảng này điều phối phần còn mở, không đánh lại các kết quả đã có. Bản
nháp điều phối ngày 03/12 đặt SubDub lên đầu chưa được giao worker và
không còn là thứ tự thực hiện. Các phát hiện SubDub chỉ giữ làm thông
tin chuyển giao, không nằm trong batch WebApp.

## Ưu tiên giao diện và cách kiểm

Owner03/12 xác định ba kết quả chính: giao diện đẹp mắt/dễ dùng, chức
năng hoạt động được, hiệu ứng đẹp/nhẹ. Câu chữ là một phần của trải nghiệm;
mỗi batch phải xem cả bố cục, contrast, focus, thao tác và kết quả.
Owner cho phép gom kiểm live các phần cùng luồng hoặc kiểm riêng từng
phần đã deploy. Gate chưa có bằng chứng vẫn mở khi batch kế tiếp chuẩn bị.

## Trạng thái bằng chứng

- `SOURCE_CONFIRMED`: đã xác định chuỗi/nhánh trong nguồn, chưa chứng minh
  mọi trạng thái đều xuất hiện trên bản đang chạy.
- `RECHECK_REQUIRED`: báo cáo cũ hoặc nghi vấn; phải tái hiện trên bản
  hiện hành trước khi giao sửa.
- `PREPARATION`: worker có thể đọc gói nguồn và trả đề xuất trong thư
  mục riêng; không sửa ứng dụng hay tự nhận nghiệm thu.
- Mỗi hàng chỉ hoàn tất khi có bằng chứng đúng các tiêu chí của hàng đó.

## Hàng đợi triển khai

Mốc hiện hành: hoàn tất cân bằng kiểm thử C04 và các cổng phát hành trước
khi xử lý lịch sử lời thoại/chuẩn bị VI/C06preset. Không tạo plan mẹ mới;
indexC14 tại Issue689/comment7660649452 giữ14nhóm/25thamchiếu.

Mốc lịch sử13/12 sauPR889:CI49021686099 failhaihistoricalconsumer,
khôngchấpnhậnrelease.Antigravity4XHighR1Ađãtrả6filetest/CIfix
theophụlụcIssue6897659582533/7659647964,apphashkhôngđổi.
14guard/6partitionPASS;26consumerfilebatch1033PASS0FAILexit0;
deltaTesterSOURCE_REVIEW_PASS,khôngP0/P1/P2mới.
TiếptụccùngPR889sauđủcổng,khôngrerunCIcũhoặcsửakélànkhác.

Mốc13/12 trướcPR: C06PR888 đãdeliveryruntimeD967 quaPRCI48999432903/
mainCI49005371205 đủ4/4,Web-onlydeploy49010858996SUCCESS;
6source7asset/services/health exact,signedUIoutputNOT_TESTED.
C12sourceD07A local21source đãseal, current105Node/history159Node/
Pythonlatest217/partition6/syntax2đạt. NativeoneaccountVI→EN→ZH
P0S3/O1ZH1,8fieldPNG/cleanup đạt;Tester/scopeddocs/metadatađạt,
cònprovenance/prepush/CI/release.
Đối chiếu presetC06 đã thực hiện:72mount+12tươngtác,36mount+8tươngtác
mâu thuẫn nhãn/tốc độ trên cùngBASE. Chưa sửaUI; không đo lại chỉ vì
tiếp tụcchat. CJKsurfacekhác/fullcopy cònmở. Motion7a→7b vẫn cuối.
Nguồn: readinessC12/releaseC06 và plan6C evidence reconciliation.

Mốc hiện hành6B ngày12/12/2026: PR885 merged/runtime
`fb60c059c42465a2a4f0cc065ad0b70c26697e64`;PRCI48919656731 và
mainCI48925312719 SUCCESS4/4;Web-onlydeploy48930582292 SUCCESS.
SauLIVE,VPS5physicalsource/6publicasset/services/healthđúngrelease.
GeneralPUBLICLIVE84view/7checkpoint/6asset đạt;noticePUBLICLIVE
24view/48node16px/LH24&26px/contrast12.352–14.396:1,0unknown/lỗi,
6PNGnoticegiảimã/hash/mởđủ. Hai nhómkhácphạmvi,khôngcộngtrùng.
Biên bản: `docs/reports/public-legal-privacy-clarity-6b-release-20261212.md`;
Issue689/comment7644973813đãđọclạinguyênvăn,PR885đủ4checkboxpháthành.
6B chỉ đóng copy/readability hai trang;văn bản pháp lý chưa công bố.
5bAC7signed,giới hạnPWA/groupedLIVE vàkiểmcuốitoànngônngữ cònmở
trướcmotion7a→7b. Không coi6B làhoànthànhtoànbộgoal.

Mốc lịch sử phát hành6A ngày11/12/2026: PR884 đã hợp nhất lúc16:12:36Z,
runtime `a61bffa647d860b4ee28444ef491a49872e2db48`. PRCI48812412292
SUCCESS4/4; Webdeploy48822659044 SUCCESS. SSH xác nhận cây mã và15hash
nguồn khớp, health hợp lệ, ba dịch vụ active. Kiểm trên tên miền thật:
84/84 view ở7kíchthước,7/7 checkpoint,6PNG giải mã,0lỗi ngoài dự kiến
hoặc tràn ngang. Receipt chuẩn: Issue689/comment7625229949 và PR884body.
MainCI48822330815 đã SUCCESS4/4, thu kết quả cuối lúc23:57:17 giờ Việt Nam.
6A chỉ đóng lỗi truyền ngôn ngữ public, không đóng copy/pháp lý/contrast.
Tại mốc phát hành6A,6B chưa sửa ứng dụng;6B nayđãkhépnhưmốc
hiệnhànhởtrên. Các đoạn trước phát hành là lịch sử,không thay
thế mốc đang phục vụ khách.

Phụ lục6A11/12/2026: PR883 tài liệu đã merge lúc14:07:59Z thành
`1901dcc52fd028ab9b21942dce86a30e4088c237` sauPRCI48790336272 SUCCESS4/4,
khôngdeploy/restart; runtime ứng dụng vẫn318c29a9. Bước6 có một lỗi công
khai độc lập được chuẩn bị/sửa riêng:legal/privacy không nhậnlangEN/ZH.
ContractIssue689/7622443211,history/CI7622617330,hookplacement7623257199
được ghi trước thay đổi.6A chỉ sửa localeonline,không mởPWA hay signed
scope và không đóng5c/5bAC7; không dùng nó làm điều kiện để bỏ gate.

Mốc hiện hành11/12/2026 sau phát hành5c: PR882 đã merge lúc
12:09:12Z, merge/runtime `318c29a9115217ad5db4c8ff7db5ef3cb6940a39`.
PRCI48770825445 và mainCI48779674694 đều SUCCESS4/4; Webdeploy48779736077
SUCCESS. Receipt duy nhất: Issue689/comment7620347008. Đã kiểm474PNG
hiện hành, tách96PNG lịch sử; trang thông báo public có6PNG/4checkpoint
VI/EN/ZH×390/1440. **Đây không phải nghiệm thu luồng mất mạng production**:
`data.flags.pwa_enabled=false`; không tự đổi ENV hoặc bỏ guard gỡPWA.
5bAC7 signedproduction và các phần6→7a→7b vẫn mở. Các phụ lục trước
BUILD bên dưới giữ làm lịch sử, không thay mốc phát hành này.

Phụ lục11/12/2026 trước BUILD5c: Owner yêu cầu tiếp tục và tự xử lý
trong phạm vi.5b đã mergePR881/runtime`ad6bccf3`, PRCI48656848492 và
mainCI48665348183 SUCCESS4/4, deploy48665624099 SUCCESS. Dependency5c
được đổi rõ thành “nguồn/CI/phát hành5b đã kiểm”; phần public offline
độc lập được chạy tiếp. **5b AC7 sau đăng nhập production vẫn NOT_TESTED,
không tick nghiệm thu**, chuyển giữ bắt buộc ở bước6 trước khi đóng goal.
Không dùng phụ lục này để bỏ qua đăng nhập, giả phiên hoặc nhậnLIVE từ hash.

| Thứ tự / SPEC_ID | Phát hiện hoặc việc còn thiếu | Điều kiện nghiệm thu | Trạng thái |
|---|---|---|---|
| 0 / `VOICE-UPLOAD-NOTICE-READABILITY-05A` | Bản sửa đã lên VPS quaPR852,c9e266f1 | CI47092878455+474ảnhđạt,deploy47117103866; hai route0tệpvàClone7bướcđạt;108ca/36ảnh sau phát hành giữ mở để kiểm chung | DEPLOYED; GROUPED_LIVE_OPEN |
| 1 / `VOICE-STUDIO-NATURAL-COPY-06` | 18 khóa/54 giá trị đã phát hành quaPR857, còn các nhóm chữ khác ở detail ghi dưới bảng | CI47136753441/merge-runtimebaed92da/deploy47146914436đạt;liveVIlist/newvàMusicđạt;detailVI/EN/ZHlocal | DEPLOYED; SCOPED_LIVE; DETAIL_LIVE_OPEN |
| 1a / `VOICE-STUDIO-DETAIL-LABEL-TARGET-06B` | Ba callsite đã phát hành namespace riêng |18testđạt;nativeVI/EN/ZHfocusđúngởlocal;khôngIDtrùng;productionchưacórecordđểkiểmdetail | DEPLOYED; DETAIL_LIVE_OPEN |
| 1b / `VOICE-STUDIO-DETAIL-MOBILE-FIELDS-06C` | Rule mobile đã phát hành gồm list/detail |LiveVIlist/new39016px;localdetail390/70016px,actual702/128015px;chưađoexact701 | DEPLOYED; SCOPED_LIVE; DETAIL_LIVE_OPEN |
| 1c / `VOICE-STUDIO-DETAIL-CUSTOMER-CLARITY-06D1` | Breadcrumb Anh, card boundary/runtime lặp, bốn câu còn máy chủ/tác vụ |49Node/native12tổhợpđạt;CI47226315425/474PNG;PR859/runtime7307323b/deploy47232548069;liveVIlist/new390đạt;detailproductionchưacórecord | DEPLOYED; SCOPED_LIVE; DETAIL_LIVE_OPEN |
| 1d / `VOICE-STUDIO-CUE-CURRENT-FEEDBACK-06D` | Loader cũ trảnull nhưng caller vẫn toastthànhcông | RED3pass/1fail→GREEN4/4;null/throwkhôngsuccess,finallybusyfalse;PR859/runtime7307323b;native-racecònmở | DEPLOYED; LOCAL_BOUNDARY_VERIFIED; NATIVE_RACE_OPEN |
| 1e / `VOICE-STUDIO-ACTION-FEEDBACK-06D2` | 44thôngbáo đã phát hành | PR866/CI47467945883/474PNG;runtimef641378b/deploy47472052713;VI4/4list-form390/1280đạt;profileVI/noactualprofileskhôngdùngđểđóngENZH/detail/allwriteLIVE | DEPLOYED; SCOPED_VI_LIVE; EN_ZH_DETAIL_LIVE_OPEN |
| 1e1 / `VOICE-STUDIO-CUE-NATURAL-FEEDBACK-06D2A` | Ba thông báo bảng nhịp đọc có từ kỹ thuật |15Node/4Py;VI/EN/ZH test6/6;nativeVIthấy `Đã hiển thị bảng nhịp đọc.`;PR859/runtime7307323b;detailLIVEcònmở | DEPLOYED; DETAIL_LIVE_OPEN |
| 1e1h / `VOICE-STUDIO-CUE-INTEGRATION-HISTORY-06D2A` | PR859 CI47180780867 có9/80ca lịch sử workspace thất bại vì thiếu đảo delta integration |84Node/148Python,chuỗi360Node/397Python;CI47226315425SUCCESS;app/hash/BASE/assertiongiữ | RELEASED_PR859 |
| 1e1s / `VOICE-STUDIO-DICTIONARY-HISTORY-06D2A` | CI47188176276 xác nhận80workspace đạt, còn phép so từ điển cũ đọc4row/3keymới | Nhóm64ca+1tệptạmhost,706ca phụ thuộc;CI47226315425SUCCESS;giữold22/consumerassertions/app | RELEASED_PR859 |
| 1e1p / `VOICE-HISTORY-PERFORMANCE-06D2A` | CI47196166189 vượt45phút;81nhómNode hoàn tất0lỗi,khôngđếnảnh/auth | Haihelperparsegiữhash/identity;median454→115ms/current,406→95ms/old;CI47226315425SUCCESScùngpartition | RELEASED_PR859 |
| 1e1q / `WEBAPP-PRESENTATION-PARTITION-20261204` | CI47211501090:172lệnh giao diện đạt nhưng42m21 làm job hết45phút trước ảnh/auth | Nguyên90/82lệnh;6Node/26Python/reviewC0I0M0;CI47226315425đủ4job/474PNG;PR859merge/runtime730/deploy47232548069 | RELEASED_PR859 |
| 1e2 / `VOICE-STUDIO-VALIDATION-COPY-READINESS-06D2B` | Dynamiclabel/template do hàm kiểm form dựng cònphaAnh/VIởlocale khác | Physical24testPASS/historyJS8/Py7/native12tổhợp/save-readbackgiảđạt;PR862/CI47265571483/474PNG/runtime dbfb7b6f/deploy47270448589 | DEPLOYED; SCOPED_LIVE; ALL_ERROR_BRANCH_LIVE_OPEN |
| 1f / `VOICE-STUDIO-LANE-NATURAL-COPY-06E` | Hai mô tả chọn giọng còn nhắc máy chủ, đã tái hiện trênWeb | Exact2rowVI/EN/ZH;12renderer/native12đạt;PR862/runtimedbfb7b6f;VIproduction4sángtốidesktopmobilegiữ3href/order | DEPLOYED; SCOPED_LIVE; EN_ZH_SIGNED_LIVE_OPEN |
| 1f1 / `VOICE-STUDIO-LANE-READABILITY-06E1` | Native sáng1280: ba thẻ nền trắng nhưng chữ sáng, mô tả10px |3ruleCSScụcbộ;PR862CI4job/474PNGđạt/runtime dbfb;VIproduction4tổhợpcontrast12,35/13,90;12px;input16mobile;focusoutline | DEPLOYED; SCOPED_LIVE |
| 2a / Music product | Bốn khóa `action.waiting`, `report.reason`, `form.guardedNote`, `field.tier.help` đã phát hànhPR857 | Giữ lý do/lựa chọn/quyền/báogiá/xácnhận;3locale renderer+VI nativeđạt,khôngdùnglocalEN/ZHthayLIVE | DEPLOYED; SCOPED_LIVE |
| 2b / Music planning/SFX | Hàng chuẩn bị04/12 đã được các batch07B2/2b3/2c tiếp nhận;bodySuffixVÀresult.noteẩnđượcgiữnguyên | PR875/876/877 vàreceipt tươngứngởdưới;khôngunhide hoặcgiao lại cácbản sửacopyđãpháthành | SUPERSEDED_BY_RELEASED_07B2_2B3_2C; BROAD_SIGNED_COVERAGE_SEPARATE |
| 2b1 / `MUSIC-PLANNING-CUE-READABILITY-07B1` | Nhãn chọn mẫu nhỏ/nhạt đã sửa và phát hành |PR867/CI47504682424/474PNG;runtime3cbb/deploy47508562821;local24tổhợp/120cue,VIproduction8/8/40cue12px/40selection/8keyboardđạt;source/assets/PIDkhớp;Issue689/comment7431224773readback15346chars | DEPLOYED; ACCEPTED_SCOPED_VI_LIVE |
| 2b2 / `MUSIC-PLANNING-NATURAL-COPY-07B2` | 14hànglegend/help/result/SFX;CTA/Mởlộ đã thấy lại trênwebVI390 |PR875(`4fe305fc`);CI48144290288/48178754671(4/4,570PNG)/Deploy48205651709;VPS/public`portal-i18n.js`SHA`275af8a7...`khớp;native24/24+6/6đạt;Issue689/7551893272 | DEPLOYED; ACCEPTED_LIVE_BUNDLE_20261209 |
| 2b3 / Music/SFX fixed result copy | SourceWebresultVI vẫn cócue sheet/receipt/timeline/preview/asset |PR876(`282d00e4`);CI48322105578/48331039398(4/4,570PNG)/Deploy48340015755;VPS/public`copyfast_music_media.py`SHA`2172956f...`khớp;native24/24+8/8compose;Issue689/7556773884 | DEPLOYED; ACCEPTED_LIVE_BUNDLE_20261209 |
| 2c / `MUSIC-UPLOAD-COPILOT-2C` | `portal-i18n.js` `154` khóa `VI/EN/ZH` + `localizedNumber(balanceXu)`; `/music/upload` sạch/giữ file disabled; Copilot bỏ `/music/direction`, `0` rò VI/khẳng định sai | PR877(`9426407e`);CI48358874292/48400477817(4/4,570PNG)/Deploy48408685815;VPS/public`portal.js`+`portal-i18n.js`SHAkhớp;Chrome`12/12`+draft+Copilot/`21`route;Issue689/7566347540 | DEPLOYED; ACCEPTED_LIVE_BUNDLE_20261210 |
| 3a / `GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC` | `197` khóa `genericUi.*` `VI/EN/ZH` (trước `verifyEqualKeysets()`); `statusMessage`/`renderNotes`/`renderFormCard`/`resultLabel`/`renderCanonicalValue`/`renderCanonicalFlow`/`renderWorkspace` sạch jargon; giữ `flow.message`/reason/source & bảo vệ `/documents/*`, `/image/*`, `/features/image` | PR878(`70f6fe12`);CI48443836630/48449491874(4/4,570PNG)/Deploy48454850218;VPS/public`portal.js`+`portal-i18n.js`+`integration.js`SHAkhớp;Chrome`9/9`+`3/3` | DEPLOYED; LIVE_BUNDLE_VERIFIED_20261210 |
| 3b / `GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC` | `renderCanonicalSuggestions`, `applyCanonicalDraftToForm`, `copyCanonicalDraftText` bản địa hóa `VI/EN/ZH`; giữ data item server, không tự chọn; khớp `test_light_canonical_suggestions_keep_generated_text_readable` | PR878(`70f6fe12`);CI48443836630/48449491874;Chrome E2E `3/3` locale áp dụng `APPLIED_SUGGESTION_TEXT` + `356/356` critical contracts | DEPLOYED; LIVE_BUNDLE_VERIFIED_20261210 |
| 3c / `GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC` | `renderFeatureTracking`, `renderFeatureBotHandoff`, `integration.js` `GENERIC_FEATURE_FEEDBACK_KEYS` + `genericFeatureFeedbackText`: tách `severity="error"` (`.portal-toast--warning[role="alert"]`) khi confirm fail/guarded; giữ `/jobs/{id}` & quote gate | PR878(`70f6fe12`);Deploy48454850218;VPS/public SHA khớp;Chrome `/video/product` `vi/en/zh` alert toast + `/jobs/job-99`;Issue689/7572643175 | DEPLOYED; LIVE_BUNDLE_VERIFIED_20261210 |
| 4a / `AUTH-LIFECYCLE-4ABC` | Auth bundle thực giữ `next` qua OAuth, tab `/login`↔`/register`, đăng ký và đã đăng nhập; chặn ASCII control/`.`/`..`/auth-loop | PR879(`3cdbb6a8`);CI48520964328/48529135680(4/4,570PNG)/Deploy48536845205;live `/video/product?lang=en`->`/login`->`/register` giữ `next` | DEPLOYED; LIVE_BUNDLE_VERIFIED_20261210 |
| 4b / `AUTH-LIFECYCLE-4ABC` | Capability server strict `=== true` cho Google/Apple/GitHub/Telegram OIDC (`VI/EN/ZH`), phân biệt `Telegram Login` OIDC và Bot, khóa Bot khi `ready !== true` | PR879(`3cdbb6a8`);live SHA `portal-auth.js` khớp;Chrome E2E `4b-disabled-bot-vi-light-390.png` & `4b-all-providers-vi-dark/light-1280.png`;live `oauthCount=0` | DEPLOYED; LIVE_BUNDLE_VERIFIED_20261210 |
| 4c / `AUTH-LIFECYCLE-4ABC` | `clearAllTransientFormDrafts()` + `synchronizeCustomerTransientDraftSession()` dọn sạch toàn bộ `transientFormDrafts` khi logout/đổi phiên A→B; đọc `/projects` lỗi/stale không báo "Đã lưu" | PR879(`3cdbb6a8`);live SHA `portal.js`+`integration.js` khớp;Chrome E2E `A->B` clean `/video/product` & `/projects` `500` `guarded`;Issue689/7584703563 | DEPLOYED; LIVE_BUNDLE_VERIFIED_20261210 |
| 5a / Responsive + accessibility | Năm điểm thực đo đã phát hành trong `portal-theme.css` (`R218-5A`) | PR880; CI48558056630/48566846644 đủ4job; deploy48576311700; VPS HEADbf23f517, CSS7b97d5dc và3dịch vụactive đối chiếu lại; Issue689/comment7590606129 có570PNG/native/live scoped | DEPLOYED; SCOPED_LIVE_20261210 |
| 5b / `ADMIN-CUSTOMER-LOCALE-5B` | PR881 nguồn/CI/artefact/release/runtime đã kiểm | PRCI48656848492/mainCI48665348183 đủ4job; deploy48665624099/runtimead6bccf3;474PNG hiện hành+96PNG lịch sử phân biệt;12native local không thay signed production | DEPLOYED; AC7_SIGNED_LIVE_OPEN_IN_STEP6 |
| 5c / `OFFLINE-PWA-CONTINUITY-5C` | PR882 đã phát hành; trang thông báo public đã kiểm; luồng mất mạng production bị tắt | PRCI48770825445/mainCI48779674694 SUCCESS4/4; deploy48779736077/runtime318c29a9;474PNG hiện hành+96lịch sử; public3hash/notice6PNG; native11checkpoint chỉlocalhost | DEPLOYED; NOTICE_UI_PASS; FULL_OFFLINE_BLOCKED_FLAG_FALSE; NOT_FULLY_ACCEPTED |
| 6 / Release/live | Đối chiếu từng mục còn mở;5b AC7 signed list/detail/dialog,giới hạnPWA/groupedLIVE vàràtoànngônngữ vẫn mở;6A/6Bpublic đãkhépđúngphạmvi | Giữ từng cấp source/CI/merge/deploy/runtime/đầu ra;khôngchạylại6A/6Bkhinguồnkhôngđổi | OPEN; 5B_AC7_MANDATORY; GROUPED_SIGNED_AND_OFFLINE_LIMITS_OPEN |
| 6a / `PUBLIC-LEGAL-PRIVACY-LOCALE-6A` | Đã phát hành đúng2dòng chọnngônngữ,không sửa nội dung pháp lý | PR884/PRCI48812412292+mainCI48822330815 SUCCESS4/4/deploy48822659044/runtimea61b;REALpublic84view7checkpoint6PNG/15hash;receipt7625229949 | DEPLOYED; SCOPED_PUBLIC_LOCALE_LIVE_PASS; MAIN_CI_PASS |
| 6b / `PUBLIC-LEGAL-PRIVACY-CLARITY-6B` | Bốn nguồn exactproposal đãpháthành;chỉ một thông báo trung thựcVI/EN/ZH | PR885/PRCI48919656731/mainCI48925312719 SUCCESS4/4;570PNG/456record;deploy48930582292/runtimefb60c059;local172command/1971corrective/native84/48;PUBLIC84general+24notice/48node16px/12.352–14.396:1/6PNG;postLIVE5source6asset/healthđạt | ACCEPTED_SCOPED_ANONYMOUS_PUBLIC_LIVE; LEGAL_TEXT_UNPUBLISHED; WHOLE_GOAL_OPEN |
| 6c1 / `SHELL-METADATA-NATURAL-COPY-6C1` |90metadata leaf vàonegenericSet từAntigravity đãpháthànhPR886|mainCI48969285116đủ4/4;deploy48973727188/runtimebdda;5source6asset/services/healthkhớp;27GETkhôngcookieAUTH_REQUIRED|DEPLOYED; SIGNED_METADATA_LIVE_OPEN; WHOLE_GOAL_OPEN|
| 6c05 / `STEP6-ISOLATED-DELTA/C05-D02` |Cue cũ không hiện/toast khi logout pending;apponeinsert|PR887/runtime9996,PRCI48984140992+mainCI48989812699 4/4,deploy48994760688,6source7asset/services/healthPASS|DEPLOYED; SIGNED_UI_AND_OTHER_C05_RACES_OPEN|
| 6c06 / `STEP6-ISOLATED-DELTA/C06-STABLE-RESUME` |Resume giữ nội dung qua ownhydrate,latestintentthắng|PR888/mainCI49005371205 đủ4job,Webdeploy49010858996/runtimeD967;594checks/nativeP0S+O1VI390giữ|DEPLOYED_SCOPED; OTHER_W3_AND_SIGNED_UI_OPEN|
| 7a / Motion navigation | Đã sửa `.portal-workspace` scroll listener + `revealFallbackTimer` toàn trang (`portal-motion.js`) | `tests/test_step6_motion_7a_7b.py` Chrome `scrollCheck.pendingAfterScroll=0`, `settledNoScroll` `dimCount=0` (`targetCount=3`), `reducedToggle` clean, rapid nav/ViewTransition `0` errors + `29/29` Node / `35/35` Pytest | LOCAL_CHROME_PASS (PENDING_CI6_MAIN_DEPLOY) |
| 7b / Motion performance | Đo thực nghiệm Chrome bình thường & reduced-motion (`tests/test_step6_motion_7a_7b.py`) | Landing `CLS=0.0001`, `LCP=1096ms`, `INP=34ms`, `FPS=62`, `longtasks=1`, micro `160ms`/`220ms`; Dashboard `CLS=0`, `LCP=328ms`, `longtasks=0`; reduced `leftover=0` | LOCAL_CHROME_PASS (PENDING_CI6_MAIN_DEPLOY) |

Các nghi vấn Music phải giữ riêng: `state.song` có thể được thay đồng bộ
khi mount; membership của `shellNav.sfxCueSheet` chưa được chứng minh;
không sửa chỉ vì tìm thấy literal. `failed_no_charge`/`failedNoCharge`
là nghi vấn riêng, chưa có lỗi runtime xác nhận.

Nghi vấn hai vùng cuộn dọc trên ảnhLIVE07B1 đã được5a/RA5A-03 đo và
xử lý: `htmlScrollH===vh`, `rightScrolls<=1`, phát hànhPR880.
Không giao lại lỗi này khi chưa tái hiện mới; coverage signed từng
surface khác vẫn được ghi riêng, không suy rộng từ phép đo đã đạt.
Một phép đo quá sớm sau đổi theme có mismatch chưa rõ nguyên nhân;
không tắt hiệu ứng để nhậnPASS. Phép đo trạng thái sẵn sàng đạt, còn
navigation/motion trong7a/7b phải được kiểm riêng đúng thứ tự cuối.

Receiptpháthành857: `docs/reports/voice-music-clarity-release-20261203.md`;
Issue689/comment7384548309 vàPR857/comment7384549029 đãđọclạikhớp2962ký tự.
Native detail03/12 đã thấy thêm breadcrumb “Voice Studio & Consent Vault”,
note “máy chủ/phiên bản”, panel giải thích giới hạn lặp và toast cue-sheet
ở integration.js. Chưa sửa trong06B/06C; gom chính xác source/caller thành
follow-up06D, không nhận18hàng06 là đã làm sạchtoànVoiceStudio. Music4
đã tích hợp,VI native/ba locale rendererđạt;Music07B/C vẫnđúngthứtự.

## Cách giao Antigravity và gom việc

Model đã được kiểm tra bằng CLI trong phiên này:
`gemini-4-hydrogen-xhigh` (Gemini 4 Extra High). Dùng phiên đăng nhập có sẵn.

Có thể chạy 2–3 session proposal-only song song trên các gói nguồn riêng:

1. VoiceStudio06: dùng bản câu chữ đã chốt, soạn kiểm thử hành vi/đề xuất
   tích hợp. Không yêu cầu dịch lại 18 hàng đã được duyệt.
2. Music product: đúng bốn khóa đã xác định, đề xuất câu chữ và điều kiện
   bảo toàn ý nghĩa.
3. Các phần dùng chung: gom tám nhóm đã rà theo caller và dependency,
   chuẩn bị phiếu tiếp theo khi gói đầu đủ rõ.

Mỗi session nhận trọn MAP và đúng phần nguồn được nêu; không đọc tài khoản,
ENV, cookie, DB, phản hồi API thật hoặc source Bot. Worker trả đề xuất,
không trực tiếp ghi vào worktree đang phát hành. Codex kiểm một lần
mỗi proposal hoặc một lượt tổng hợp, tích hợp tuần tự và chạy kiểm tra
phù hợp. Chỉ kiểm lại khi nguồn thay đổi, phát hiện lỗi hoặc còn tiêu chí
chưa được chứng minh. Hai lỗi code thực chất cùng tiêu chí mới tự sửa
đúng phần đó; thiếu spec và lỗi transport không tính vào số lần này.

## Checklist đóng từng đợt

- [x] Tìm đúng lịch sử Codex `web app`, đọc yêu cầu tách SubDub và thứ tự còn mở.
- [x] Tái dùng inventory Voice/Music/generic và 18 hàng VoiceStudio đã lưu.
- [x] Phân biệt lỗi nguồn, nghi vấn cần tái hiện và thiếu bằng chứng live.
- [x] PR852 hòa giải với main; phần ứng dụng của PR vẫn chỉ là rule CSS Voice.
- [x] CI47071710407: giữ kết quả FAIL ở metadata; không đổi thành PASS.
- [x] Sửa cách ghi metadata; 286 tệp được đo, 7 hàng thay đổi; test metadata đạt.
- [x] PR852 CI mới/artifact/merge/deploy/source/services:47092878455,474PNG,c9e266f1,47117103866.
- [ ] PR852 full108ca/36ảnhLIVE và receipt cuối; hai route0tệp đã kiểm.
- [ ] VoiceStudio06 accepted.
- [x] VoiceStudio06B nhãn/focus trang chi tiết đúng từng form; không ID trùng (Chrome 9 viewport `320..1440px` `dupIds=[]`).
- [x] VoiceStudio06C ô nhập chi tiết trên điện thoại đạt `0` overflow & `0` lỗi contrast (`320..700px`), không vỡ desktop (`701..1440px`).
- [x] Music07B1/07B2/2b3/2c đã phát hành đúng các bundle/receipt trên; không thay toàn bộ signed product coverage.
- [x] Generic3abc ba nhóm đã phát hành quaPR878, có evidence riêng; không thay toàn bộ W3/functionality coverage.
- [ ] Auth/lifecycle/responsive/accessibility/offline accepted theo checklist gốc (còn `C10` phần cứng Safari/iPhone/SR & `C11` `pwa_enabled=false`).
- [x] 5c PR882/PRCI/mainCI/Webdeploy/runtime và trang thông báo public có bằng chứng riêng.
- [ ] 5c luồng mất mạng production: đang bị tắt; cần quyết định riêng về ENV/phạm vi nghiệm thu, không suy từ quyền sửa UI.
- [ ] 5b AC7 list/detail/dialog có đăng nhập production, giữ ở bước6.
- [x] 6A hai trang nhận đúng ngôn ngữ, đã phát hành và kiểm84publicview/7checkpoint/6PNG; không đóng copy/pháp lý.
- [x] 6A mainCI48822330815 sau merge thu đủ4jobSUCCESS; không dùng PRCI/LIVE thay thế.
- [x] 6B câu chữ/độdễđọchai trang:PR885/runtimefb60c059,CI/deploy/publicLIVE24view48node6PNG vànguồncuốikhớp;khôngtựxuấtbảnchínhsách.
- [x] Rà giao diện Light/Dark contrast, CJK fallback fonts, C05 cue-sheet race/busy depth/stale-error catch & C06-S2 write ownership cục bộ + Chrome E2E (`C05`, `C06`, `C09`, `C12`).
- [x] C13 initial music render (`portal.js` `state.songLyrics`/`state.songMelody` thay `"state.song"`), C01 7 bước clone, C03 profile locale `en/zh/vi` & validation, C04 `14/14` endpoint `200`, C06 `O1/R1/H2/S1/editedReload` kiểm Chrome CDP (`test_step6_c01_c13_closure_chrome_e2e.py` PASS + `57/57` Node).
- [x] Motion `7a` & `7b` trên bản hiện hành đã đo (`CLS 0.0001/0`, `LCP 1096ms/328ms`, `INP 34ms`, `FPS 62`), sửa `.portal-workspace` scroll listener & bounded fallback, và nghiệm thu cục bộ (`35 Py / 29 Node`).
- [ ] Các blocker phần cứng/phiên/ENV còn mở giữ nguyên ranh giới: `C08` signed Admin live AC7, `C10` Safari/iPhone/screenreader thật, `C11` offline production (`pwa_enabled=false`), `C06-E1` idle 24h VPS.
- [x] Checklist gốc/local/C14 đối chiếu từng mục với bằng chứng (`2026-12-16` `step6-closure-readiness-20261216.md`); chờ CI 6/6, merge, Web-only deploy và xác minh LIVE.

`WHOLE_GOAL_COMPLETE=false`. Bản plan không phải xác nhận mọi chức năng
đã hoạt động. Kết nối Web với nguồn chuẩn chỉ kiểm ở phía Web trong
phạm vi hiện tại; các sửa Bot/engine/SubDub được giữ ở luồng riêng.

Phụ lục6C12/12: ma trận14nhóm còn thiếu và thứ tự kiểm nằm tại
`2026-12-12-step6-evidence-reconciliation.md` cùng thư mục.
Đây là bảng delta/evidence, không thay checklist gốc. Chrome hiện hữu
đã chuyển vềlogin; không nhận signedLIVE từ phiên chưa đăng nhập,
không tự đăng nhập lại/đổi locale hoặc tạo dữ liệu production.
