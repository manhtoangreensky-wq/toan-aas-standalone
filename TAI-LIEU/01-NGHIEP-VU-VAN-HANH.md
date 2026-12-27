# Nghiệp vụ vận hành hiện tại — TOAN AAS Web App

## 27/12/2026 — tách lỗi bộ kiểm khỏi thay đổi website

PR907 chỉ cập nhật tài liệu tại286af6b2; không triển khai runtime. MainCI
52104357143 thất bại khi dọn profile Chrome tạm (OSError39 Default), không
phải một phép đo màu đã hoàn tất. Lượt lỗi giữ nguyên, không retry.
Bản sửa đang cục bộ chỉ3tệp tests;49fake cases/module thực đạt, entry hiện
thu thập52case. Chưa có bằng chứng Linux hoàn tất dọn profile và các assert
tương phản cuối; review giữ rủi ro tiến trình con để kiểm ở CI.
Không có thay đổi chức năng/role/API/provider/ví/DB/ENV/dữ liệu thật hoặc
phiên đăng nhập. Không quét dữ liệu production để viết báo cáo test-only.
Mốc runtime xác minh gần nhất vẫn f723877f; không gọi đây là LIVE mới.
Chi tiết: `docs/reports/ci-owned-chrome-cleanup-20261227.md`.

## 24/12/2026 — kết quả công cụ hiện tại, chưa phát hành

Ứng viên local: khi nội dung JSON đang nhập sai, phần kết quả cũ được xóa
và hiển thị câu lỗi đã dịch theo ngôn ngữ đang chọn; không đưa lỗi JavaScript
thô ra cho khách. Giải mã địa chỉ cũng xóa kết quả cũ khi ô nhập rỗng hoặc
chuỗi sai. Dữ liệu hợp lệ, Unicode và thử lại sau lỗi vẫn được giữ đúng.

Chỉ3hunk/1appfile, không đổi nguồn nhập, tên ô, tuyến, bản dịch, quyền,
API/backend, ví, provider hay dữ liệu thật. Các adapter lịch sử chỉ thuộc tests,
không nạp vào trang. SHA ứng viên1edb16c1/4621236B; chưa deploy/LIVE.
RAW60GREEN; so sánh reader41→109Node+1hosterror đã xử lý riêng,15→24Py.
Không cộng các nhóm chồng nhau thành số chức năng đã thử. Báo cáo
`docs/reports/utility-current-output-readiness-20261224.md` giữ lỗi và giới hạn.

Các ghi chép release cũ bên dưới chỉ là lịch sử. Không dùng bản sửa local
để mô tả hành vi production đã thay đổi trước khi có runtime/live receipt.

## Hiện hành C02 R6/R7 — 19/12/2026

Checkpoint kiểm thử `c8e8bae9bc12dbb677624eeb2a93db2732c18cff`; ứng dụng vẫn `01a31bec…/4621142B`. PR904 còn draft, chưa merge/deploy. Các mục R4/R5 phía dưới là lịch sử; lần CI50475313669 tại1e7 bị b1 vượt45phút, a1/a2/b2 đạt, Verify/Auth bỏ qua. Giữ nguyên lần lỗi50469965869, không chạy lại đến xanh.

Helium Extra R6 thêm memo riêng tối đa hai cặp file/source/result đầy đủ vào helper lịch sử JS, chỉ nhớ inversion đã qua mọi kiểm tra; primitive type guard trước tra cứu, no-op/foreign/error không ghi/đẩy/đổi thứ tự cache. Literal/validator/Python/app/fixtures/172lệnh CI/timeout/shards giữ nguyên. R6 RED0P5F (100lần2180.79ms) →4P1F; R7 sửa riêng phép kiểm quoted-array, cuối target10P0F. Root sửa chức năng0.

Lượt kiểm tra gộp thực tế: shared79Node/66645.7993ms, cùngconsumer59Node/12678.8893ms, entry403Node/124622.6511ms, Pythoncollector19/17.74s, baJSsyntax đều exit0. Entry403=398cũ+5bài mới; các nhóm chồng nhau, không cộng thành coverage. Rà soát nội bộ Codex0finding/0edits/0suites, không gọi là Heliumreview. Áp lực100warm<500ms chỉ chứng minh helper cục bộ, không chứng minh cảCI hết45phút.

Phạm vi29tệp=16source/test+10docs+3metadata; chỉ một test mới làm danh sách portable391→392. Native32states/832observations giữ ởc387/2707 qua HTMLbridge, không đo native mới. FullC01–C14/signed/Admin/hardware/exact701/PWAfalse/24hidle/G3trace/motion7a→7bCUỐI còn mở. Chỉ phát hành khi metadata/provenance đúng HEAD và PRCI6/artifact/mainCI6/Webdeploy/runtime/scopedLIVE đủ bằng chứng.

Vận hành khách hàng không đổi: tạo/chi tiết dùng một nhãn đầy đủ cho ô ưu tiên; bấm nhãn/Space/Tab, trợ giúp, giá trị, quyền và dữ liệu gửi giữ nguyên. Memo chỉ thuộc tests, không được nạp vào app. ENV/Bot/provider/ví/dữ liệu production không đổi.

## Hiện hành C02 R4/R5 — 19/12/2026

Ứng viên cục bộ mới d2fb3006e804f70b1ffc2c3ee17acffd9f9f5d97; PR904 vẫn draft, CI50469965869 tại1f053925 FAILED ở6ca oldlane (cùng6ca lặp4shards, không24ca). Không retry/merge/deploy; mốc27file/2707pin/prepushREADY phía dưới là lịch sử checkpoint cũ, không trạng thái phát hành hiện tại.

HeliumExtra sửa đúng2guard để cờ một nhãn chỉ áp dụng checkbox không bắt buộc, không bị controltextarea/select ưu tiên; solecaller thực không đổi. Finalportal01a31bec47cd6c5019efe81c0de715e8690eeccdac7eabf26060c92fe86157b9/4621142B. FiniteJS/Pyinverse chặn postimage nằm sau comment/string hoặc thêm chữ cùngdòng; oldlane chỉ2import/readseams, mọioldpins/assertions/fixtures giữ. R5 bỏ mandatoryfeatureGit1f khỏi3testfiles, dựng snapshot2707/4621030 từ stablemainBASE382 +3literalpublicđộclập, khônginverseoracle.

R4 targetRED3P2FNode/2P1FPy->GREEN5Node/3Py; sharedgroup79Node/50Py, cùngconsumers59Node/31Py+3deselected đạt. R5 process-localGitguardchỉchoBASE382: trướcNode2P3F/Py3setupERROR->sauNode5/Py3 đạt; finalCIentry398Node/collector19Py và syntax đạt (không cộngthànhcoverage mới). R4shared/consumers giữ trênbyteskhôngđổi, khônggọi freshwholepytestPASS. Rootfunctionalrepair0.

FreshHeliumTester1important4minor2evidencegaps retained; R4 đóng required/hybrid/biêndòng/unusedimport; internalreview thêm1important Gitdurability, R5 đãđóng,0unresolvedsourcefinding. Review nội bộkhônggiảlàHelium. Cumulative28paths=15source/test+10docs+3Webmetadata. Native32states/832observations giữ tạic387/2707, finaloptionalHTML==actualGit1f ởR4 và==stableliteralv1 ởR5; khôngphảilầnnative32state mới. FullC01–C14/signed/Admin/hardware/exact701/PWAfalse/24hidle/G3trace/motion7a->7bLAST giữOPEN.

Vận hành: khách vẫn bấm nhãn hoặc Space để đổi ưu tiên, Tab đếnTừkhóa; chỉ một nhãn đầyđủ VI/EN/ZH ởtạo/chi tiết. Input/help/payload/role/API giữ, khôngthêmkhảnăng tạoâmthanh. Chưa test signedproduction trênứngviênmới; ENV/Bot/provider/ví/data0.

## C02 — lựa chọn hồ sơ ưu tiên, 19/12/2026

PR903 đã delivered tại main382155fb theo receipt giữ (PRCI6/mainCI6, một Webdeploy50459558825, scoped publicLIVE). Không chạy lại pipeline cũ; các đoạn pending publiccaption phía dưới là lịch sử. C02 mới chỉ local tại sourcec38731b2, chưa push/PR/deploy.

Trong bản cục bộc38731b2, tạo và sửa hồ sơ giọng dùng một nhãn “Ưu tiên hồ sơ này trong phòng thu” (Anh/Trung theo ngôn ngữ tài khoản). Bấm nhãn hoặc phímSpace vẫn đổi ô chọn; Tab đi tới Từ khóa, focus rõ. Ý nghĩa lưu ưu tiên, API, quyền, giá trị, trợ giúp và các checkbox khác không đổi.

Chỉ3record/1appfile. Native32states tạo/chi tiết VI/EN/ZH sáng/tối,832observations,0duplicateIDs/overflow; fonts16px<=700/15px1440. Target5Node/3Py; cùngconsumer59Node/31Py đạt. Chưa test signedproduction hoặc nhận fullC02/WCAG; exact701/hardware/PWAfalse/24hidle/G3trace/motion giữmở. Không thay ENV/Bot/provider/ví/data. Xem spec/report/project C02-19/12.

## Hiện hành 19/12/2026 — nhãn truy cập công khai, ứng viên cục bộ

PR902 đã MERGE/DEPLOY/scopedLIVE tại main94a52616 theo receipt giữ; các dòng “chưa phát hành”18/12 phía dưới là lịch sử, không chạy lại pipeline để viết đoạn này.

Ứng viên mới từ94a chỉ4record/2appfiles: recovery dùng “Không gian làm việc / Workspace / 工作空间” giống login/register, kèm fallbackVI. Không đổi Admin/auth/backend/CSS/motion. Node5/Py3 mục tiêu đạt sau rawRED; consumersNode22đạt, Py31P1F giốngBASE/sameID, không lỗi mới trong tập đã chạy. Chưa commit/push/deploy/LIVE ứng viên.


## C09 public placeholder — 18/12/2026

Current candidate from BASE e896afbb (recoveryPR901 held delivered):
only one public light-theme placeholder rule, existing muted token,
238addedbytes. Before actual4.44677687795311<4.5; native candidate
RGB69,107,119/white >=4.5. Dark/admin/non-public/normal input preserved.
Local Node32/Python14 PASS, consumers153Node PASS; Python191P3F with
same3BASEfailures and no new failures. No auth/function/backend change.
Candidate not yet pushed/deployed/LIVE; source-bound spec/report/project
public-auth-placeholder18/12 govern this entry. Full goal remains ACTIVE.

## Mốc 18/12/2026 — khôi phục mật khẩu: sửa chữ cục bộ, chưa phát hành

Bản trang giới thiệu PR900 đã giao tại `bd2cddbd9c02577a63a77140c3992cf935c6e9c2` theo receipt đã giữ; không chạy lại CI/VPS/live chỉ để viết tài liệu. Nhánh recovery mới trên BASE đó chỉ thay15giátrị VI/EN/ZH và4recordfallback/render, không đổi chức năng gửi thư hay quyền.

Trên /password-recovery, khách đọc địa chỉ thư điện tử đã dùng tạo tài khoản, lời nhắc xem hộp thư/thư rác và nhãn đăng nhập Telegram tự nhiên. Không hứa gửi thư thành công hoặc xác nhận tài khoản tồn tại. Cơ chế phản hồi đồng nhất, auth/CSRF, disabled/action/route và lightweight login/register giữ nguyên.

Local: mọi7testNode recovery/3testPy recovery đạt; hai oldphysicalinputseams được bổ sung, chỉ rerun1Node/1Py và đạt. Giữ28/9kết quả cũ theo đúngsource; không gọi fresh29/29 hoặc10/10. ConsumerNode153/Py93đạt; staticBASE5P1F->candidate5P1F, không lỗi mới. Chưa có browser sau sửa/CI/deploy/LIVE recovery. Xem spec/report recovery18/12 và phiên Tester riêng; C01-C14/motionlast vẫn mở.

## Mốc 17/12/2026 — bản phát hành #899 và nhánh sửa lời trang giới thiệu

GitHub main được đọc trực tiếp tại `41166e08aec971593246eb57baab662e437c28c2`;
main CI `49853374256` và Web deploy `49864385536` SUCCESS. Receipt
Issue689/comment7780442625 là bằng chứng runtime cũ được giữ; lượt này
không kiểm SSH lại. Trình duyệt thật xác nhận login VI/EN/ZH và giữ
`next=/content-studio` qua login/register/đổi EN; chưa có phiên tài khoản.

Nhánh `codex/webapp-live-followup-20261217` chỉ sửa78giátrị hiển thị
trên trang giới thiệu,26khóa mỗi locale. Câu chữ chuyển sang hướng dẫn
khách: sắp xếp ý tưởng/nội dung/dự án, xem tiến độ và giữ tệp riêng tư;
không giải thích phiên xác thực, kiểm quyền, khóa dịch vụ hoặc URL đã ký.
Không đổi chức năng, URL, handler, replay, auth/API hay khả năng xử lý.

Ứng viên đã exact transfer, raw inverse khớp BASE; target Node19,
Node109 phụ thuộc và Python9 liên quan đạt trên mã helper cuối.
Native localhost12tổhợp VI/EN/ZH × sáng/tối ×390/1440 không tràn ngang,
đúng nhãn/ngôn ngữ; chỉ dùng DB/secret giả QA. Chưa commit/push/deploy
bản câu chữ mới; trạng thái production không được suy từ local PASS.
Chi tiết: `docs/reports/webapp-live-followup-20261217.md`.

Mốc tiếp18/12: PR #900 đã mở nhưng CI đầu b1vượt45phút; chưa merge/
deploy. Bổ sung tối ưu giới hạn chi phí kiểm lịch sử bằng memoJShelper,
không đổi hành vi khách hàng hoặc ứng dụng. Target22/consumer109/
Python9đạt; cần CI mới đủ6nhóm và kiểm live riêng trước nhận đã giao.

Hiệu chỉnh bằng chứng cũ: “INP34ms” bên dưới là synthetic-hover/two-frame
proxy, không phải phép đo INP. `lowCount=0` chỉ thuộc tập màu/phần tử mà
parser kiểm được, không phải full WCAG. C01/C04/C07/C09/C12/Motion vẫn
cần crosswalk acceptance; không chỉ còn bốn blocker được liệt kê trước.
Không đọc DB production để bổ sung số tài khoản/bản ghi trong đợt này.

## Hiện hành 15/12/2026 — Step 6 Closure (C05/C06-S2/WCAG Light-Dark/CJK & Motion 7a/7b) đã kiểm cục bộ

Bản `codex/step6-closure-20261215` trên BASE `e03b9989` (PR `#894` đã giao C06 tốc độ) khóa trọn các phần giao diện/motion còn mở trong Batch 1 & Batch 2 mà không chạm Bot/SubDub/ví/PayOS/ENV/dữ liệu production:
- **C05 Cue-sheet race & overlap (`integration.js`)**: khóa stale `voiceStudioCueSheetActionEpoch` khi rehydrate/chuyển route/phiên và giữ `aria-busy` theo độ sâu khi click chồng `voice-script-cue-sheet`.
- **C06-S2 Workspace draft write ownership (`integration.js`)**: gắn `workspaceDraftWriteEpoch` + `beginWorkspaceDraftWriteOwnership` / `workspaceDraftWriteIsCurrent` / `pushedProjectRoute` cho save, update, archive, attach để hủy toast/refresh/navigation muộn khi đổi route hoặc phiên, giữ nguyên `acknowledged`/`discardSubmission`.
- **C09/C12/C02 Light & Dark WCAG + CJK (`portal-theme.css`)**: bổ sung fallback CJK (`"Noto Sans SC"`, `"PingFang SC"`, `"Microsoft YaHei"`, `"Hiragino Sans GB"`) và vá tương phản Light/Dark đạt `0` vi phạm WCAG AA, `0` tràn ngang qua `390/700/701/1440px`.
- **Motion 7a/7b (`portal-motion.js`)**: gắn scroll fallback cho container `.portal-workspace` trong `mountWorkspace` và hoàn tất `pendingTargets` tại `WORKSPACE_REVEAL_FALLBACK_MS` (`900ms`). Chrome CDP đo thật: `dimCount=0`, `pendingAfterScroll=0`, toggle `prefers-reduced-motion` dọn sạch `leftover=0`, `CLS=0.0001/0`, `LCP=1096ms/328ms`, `INP=34ms`, `FPS=62`, `longtasks=1/0`, micro `160ms`/`220ms`, `0` lỗi runtime.
- Giới hạn giữ nguyên: `C08` signed Admin live AC7, `C10` Safari/iPhone/screenreader phần cứng thật, `C11` offline production (`WEBAPP_PWA_ENABLED=false`), `C06-E1` 24h idle VPS; chờ CI 6/6, merge, deploy Web-only và xác minh LIVE.

### Mốc trước đó 15/12/2026 — nhãn tốc độ C06 (đã gộp vào `e03b9989`)

Trên Tạo giọng đọc và Giọng đã lưu, lựa chọn gợi ý phản ánh số khách đang dùng: mức có sẵn được chọn đúng,1.1/2.0 hiện tùy chỉnh,giá trị trống/sai hiện lời nhắc mà không tự sửa số. Chọn một mức cập nhật ô số;gõ số cập nhật lựa chọn. Chỉ ô số được thu vào bản nháp;hai biểu mẫu giữ riêng trạng thái. Chữ cố định cóVI/EN/ZH,nội dung khách không bị dịch.

Nguồn C06 trên BASE `95a78c83fe4fc681850cc7f3882cf73a403360ee` chưa commit/phát hành tại mốc này. Giữ bằng chứng renderer53,history126Node/87Python,partition12 vàbroader157Node/478Python;không cộng các nhóm. Chrome cô lập390×844 đã đo6màn/30bước hợp lệ/12bước táchbiểu mẫu/12bước nhập sai-khôi phục;0lỗi trang/console/yêu cầu ngoài phạm vi,dọn sạch. Không chứng minh đăng nhập,lưu máy chủ,tạo âm thanh,ảnh/màu hoặc hiệu ứng.

Spec `docs/superpowers/specs/2026-12-15-voice-speed-preset-display-c06.md`;phiên `KIEM-THU/PHIEN-VOICE-SPEED-PRESET-DISPLAY-C06-20261215.md`;readiness vàsource-evidence cùng ngày. MốcC04 đãgiao được giữ riêng:PR893/runtime95a78c83,CI trước/sau merge đủ6nhóm,Webdeploy49292571906SUCCESS;không làlần kiểmVPS mới. Những câu C04chưaphát hành14/12 bên dưới giữ lịch sử. SignedUIproduction vẫnNOT_TESTED do phiên thật cần đăngnhập;không tạo phiên giả. ToànC01–C14 còn mở,hiệu ứng7a→7bcuối. Không đọc dữ liệu production để bổ sung số tài khoản/bản ghi.

## Hiện hành 14/12/2026 — lịch sử lời thoại đã kiểm cục bộ, chờ phát hành

Ứng viên nguồn `d83a59d1e7562003a3b0606780d4c8e318d7c4af`, BASE
`563187503e15939f6353d73aa172cde4db20f335`, chỉ sửa giao diện và kiểm thử
Web. Khách bấm “Xem các phiên bản” trong chi tiết hồ sơ giọng để tải lịch
sử của đúng lời thoại. Mỗi lần chỉ mở một lời thoại; tối đa 100 bản tóm tắt,
50 bản mỗi trang. Chuyển trang không đọc lại mạng. Lỗi có nút thử lại,
chữ cố định đúng VI/EN/ZH; nội dung khách viết không bị dịch.

Tải lịch sử không thay ô đang viết, vùng chọn chữ, vị trí cuộn hoặc nội
dung chưa lưu. Rời trang, tải lại hồ sơ và đăng xuất xóa phần lịch sử
đang mở; phản hồi đến muộn không hiện lại hoặc báo lỗi nhầm. Nút khôi
phục vẫn tuân theo quyền, trạng thái hồ sơ/lời thoại và sự đồng ý đã có.
Không đổi API, CSRF, revision, idempotency hoặc cơ chế tạo âm thanh.

Nguồn hiện hành đã đạt 278 kiểm tra trực tiếp và nhóm liên quan 194 kiểm
tra; hai nhóm có phần giao nhau, không cộng thành tổng độ phủ. Trình
duyệt cục bộ có 11 lượt riêng: khôi phục 3 ngôn ngữ, thử lại/giữ hai ô
soạn 3 ngôn ngữ, phân trang/bàn phím 3 ngôn ngữ, phản hồi cũ/đăng xuất
1 lượt VI (21 điều kiện) và quyền lưu trữ/thu hồi 1 lượt VI (14 điều kiện).
11 ảnh đã kiểm định, giải mã và Root mở xem; không lỗi trang, console,
yêu cầu ngoài phạm vi hoặc dọn tiến trình không sạch trong các lượt này.
100 bản dùng để kiểm phân trang là dữ liệu giả phía trình duyệt, không
phải tuyên bố máy chủ đã lưu 100 phiên bản.

Bằng chứng phát hành PR892/runtime563 đã được giữ riêng; những câu
“PR892 chưa VPS” bên dưới là lịch sử. Ứng viên lịch sử lời thoại hiện
chưa push/merge/deploy, chưa kiểm giao diện production có đăng nhập.
Không đọc dữ liệu production để bổ sung số tài khoản/bản ghi; chưa đo.
Xem spec `2026-12-14-voice-script-history-c04.md` và phiên
`KIEM-THU/PHIEN-VOICE-VAULT-COPY-C04-20261213.md`.

## Hiện trạng 14/12/2026 — tiếp tục cửa phát hành C04

CI củaPR892 đã kết thúc:nhómA đạt29m59,nhómB vượt45phút,hai nhóm sau
không chạy. Không đưa bản này lên Web. KiểmchỉđọcVPS16:55:01Z13/12:
Web/nginxactive,runtime5478ebad25378cadfadd85aaaeabd9d12db80ddf;
khôngkhởiđộnglại,khôngđọcdata hoặcnhậnUI LIVE từtrạngtháidịchvụ.

Package tiếp chỉ đổi cách thực thi kiểm thử:giữ172lệnh/flags/hai script
chuẩn rawbyte,chia thành45/45/41/41lệnh. Tổngchuỗi tăng rõ từ4lên6job
bắtbuộc,giữ45phút mỗi presentation vàmọi chốt Verify/Auth/provenance.
Khôngđổi chức năng/giao diện/API/quyền/dữ liệu của khách.
Actual21case đạt và9cấuhìnhsai bịchặn;Tester/metadata/provenance/CI6/
main6/runtimecònmở. Nguồn:`2026-12-14-c04-four-shard-execution.md`.
Các trạng thái bốnjob/CIđangchạy bên dưới là lịch sử trước mốc này.

## Bổ sung hiện hành 13/12/2026 — kiểm thử trước phát hành C04

PR891/C0B3 đã gộp, PRCI49108269281 đủ bốn nhóm đạt; main49112970654
hai lượt nhómB quá45phút, nên chưa đưa C04 lên VPS. Không lặp lượt3
hoặc tăng thời gian tối đa. Bản sửa tiếp chỉ giảm quét lặp289đoạn trong
helper kiểm thử, bổ sung13ca và hoàn thiện ngữ cảnh của một bộtest cũ.
Không đổi giao diện, API, quyền hoặc dữ liệu của khách.

Nhóm liên quan hiện283ca đạt theo bằng chứng266giữ+17vừa chạy; giữ
12ca cấu trúcCI đạt và5đầu vào sai bị chặn riêng. Đánh giá độc lập
không có finding mới trong phạm vi. Cần PR/mainCI mới, triển khai Web
và đối chiếu runtime trước khi gọi là đã lên web. Bằng chứng VPS giữ
từ PR889/5478 phía dưới không phải lần quan sát mới. Chi tiết tại spec
`2026-12-13-c04-ci-duration-balance.md` và báo cáo
`c04-catalog-scan-performance-readiness-20261213.md`.

## Hiện trạng 13/12/2026 — C12 đã phát hành; C04 đã gộp nhưng chưa lên VPS

Mốc phát hành đã kiểm gần nhất là PR889, bản
`5478ebad25378cadfadd85aaaeabd9d12db80ddf`.
Main CI `49033065872` đủ bốn nhóm đạt; lần đưa riêng Web lên VPS
`49038848753` thành công. Bằng chứng giữ từ `2026-12-12T23:15:11.872Z`
xác nhận sáu tệp nguồn, bảy tài nguyên công khai, Web/nginx và health.
Đây là bằng chứng đã lưu, không phải lần kiểm VPS mới khi viết tài liệu.
Không khởi động lại Bot; giao diện có đăng nhập trên production chưa kiểm.

Ứng viên `733476a73504d099b8d38c3c732a155c5febd0df` sửa đúng việc
sao chép hồ sơ giọng thành công nhưng thông báo mất trước khi khách thấy.
Trang chuyển tới bản sao trong cùng tài liệu, xóa phần chi tiết/cue cũ,
đọc đúng bản sao rồi mới báo thành công; quyền xem, phiên và đường dẫn
phải còn hợp lệ. Không đổi endpoint, payload, CSRF, idempotency, revision,
dữ liệu hồ sơ hoặc cơ chế tạo âm thanh.

Đã kiểm cục bộ ba ngôn ngữ VI/EN/ZH trên ba tài khoản thử trong SQLite/
tài nguyên tạm: ba lượt đạt, đọc lại và tải lại đúng bản sao, ba lượt
dọn sạch; ba ảnh đã giải mã và được người kiểm độc lập xem.
Đánh giá độc lập đạt riêng bản sửa này, không thay kiểm production.
Nguồn: `docs/reports/voice-vault-copy-c04-readiness-20261213.md` và
`docs/reports/voice-vault-copy-c04-tester-20261213.md`.
PR890 đãgộp634e3699683508fc9d0c404faff0499106421f3e sau PRCI49057026377
đủbốnnhóm;provenance/artefact570PNG/474ảnhhiệnhành/456recordđãkiểm.
MainCI49061304907 hai lần nhómA chạm45phút, Bđạt23m43s; chưa deploy.
Khônglặp lần3, tăngtimeout hay dùngPRCI thaymainCI.

Đợt `C04-CI-DURATION-BALANCE` chỉ đổi vị trí3cặp lệnh giữa hai script
kiểmtra, không thêm/bớt172lệnh hoặc sửa nghiệpvụ. Giữbốnnhóm,45phút,
thứtựphụthuộc,quyền vàprovenance. R1actual12PASS,Tester phát hiện
rawphysicalreadcònchuẩnhóaCRLF;R2đãsửađúng5record,actual12PASS/
3physicalnegativebịchặn/TesterAC03CLOSED,khôngcònfindingmới.
Thời gian sauchia lại chỉlàước tính, không phải bằng chứngCIđạt.
Quytrình còn:Tester/docs/provenance→PRCI4→merge→mainCI4→Web-onlyVPS
đúngmergeSHA→đốichiếunguồn/tàinguyên/Web/nginx/health. KhôngrestartBot.
Nguồn: `docs/reports/c04-ci-duration-balance-readiness-20261213.md`.

Các mục còn mở: lịch sử lời thoại C04, kiểm tra chuẩn bị dữ liệu VI,
nhãn gợi ý tốc độ C06, hậu tố tên bản sao EN/ZH do backend hiện hữu tạo,
các mục C01–C14 chưa đủ bằng chứng. Không tự dịch nội dung khách nhập.
Hiệu ứng 7a rồi 7b vẫn để cuối. Không đọc/đếm dữ liệu production để bổ sung
tài liệu; số tài khoản/bản ghi thật chưa đo trong phạm vi này.

## Lịch sử trước khi PR889 phát hành — C06 đã phát hành, C12 kiểm cục bộ

Cập nhật sau khi công bốPR889:HEAD07bb đã push,CI49021686099
phát hiện hai bộ đối chiếu từ điển cũ thiếu bốn khóa C12.
Bản ứng dụng không đổi trong đợt sửa tiếp:sáu tệp test/CI theo
phụ lụcIssue6897659582533/7659647964,không thêm hoặc bỏ chức năng.
Guard14/partition6 đã đạt;26fileconsumerbatch1033PASS0FAILexit0,
deltaTesterreviewsourcePASS,khôngP0/P1/P2mới. C12 chưa merge/deploy,
web đã phát hành vẫn làD967 bên dưới.
Không dùng kiểm thử cục bộ hoặc bản sửa test để nhận signedLIVE.

Bản Web đã phát hành gần nhất là PR888/runtime
`d9675fdf93977195a7caecf765d4cec6de1c8975`: PRCI48999432903 và
mainCI49005371205 đều4/4, Web-onlydeploy49010858996SUCCESS.
Sáu source vật lý/bảyasset công khai khớp Git, Web/nginx active,
health hợp lệ. Không restart Bot. SignedproductionUI vẫnNOT_TESTED;
không dùng deployment/hash để đóng các luồng chưa kiểm.

Ứng viênC12 `d07a010b9893c62b281b13e7fa8aaec9671028cc` chỉ đổi bốn
thông báo mở lại bản nháp thành câu tự nhiên VI/EN/ZH qua12leaf.
Không dịch nội dung khách nhập, không thay guard/restore/hydrate/
route/auth/API/busy, không tự bắt đầu xử lý hoặc phục hồi tệp.
App thay đúng hai bundle;19tệp còn lại là test/helper/fixture/CI.

CurrentNode105/historyNode159/Pythonlatest217 và partition6 đạt;
syntax2exit0. Python có một lỗi consumer trướcSUT đã giữ bằng chứng
216P1F và sửa đúng2records bằng Antigravity; targeted3PASS, không cộng
trùng hai parameter đã đạt. Các nhóm đã kiểm trên cùnghash được giữ,
không nhận đây làfullsuite của toàn ứng dụng.

Chrome cục bộ390×844/light trên DB/assets tạm đã kiểm một tài khoản:
VI→EN→ZH bằng radio/submit thật, haiPOSTngônngữ, mộtreloadZH;
baP0S và mộtO1ZH đạt. Bốntrường/mãnháp/thứtự/phản hồi đúng,
mỗi case một thông báo thành công/không lỗi. Tám ảnhfield-only giải mã
được, Root mở ba ảnhstable; không có header/tài khoản trong các ảnh này.
Provider/ví/productiondata/ENV không đổi, host/browser đã đóng sạch.

C12đãpushPR889,chưamerge/deploy. Finding ảnh: ô gợi ý tốc độ hiện0.85× khi
numeric là1.1; cần đối chiếu BASE/ý nghĩa preset trước sửa riêngC06.
CJK ởbaảnh đọc được, không đóng readability các surfacekhác.
Nguồn: `docs/reports/workspace-draft-resume-natural-copy-c12-readiness-20261213.md`.

## Lịch sử trước PR888 — C05 đã phát hành, C06 đã kiểm cục bộ

Web đang chạy PR887 tại `9996727e44e584452c67b3f90b5e3af7cd4a9d2e`:
PRCI48984140992/mainCI48989812699 đều4/4, Web-onlydeploy48994760688
SUCCESS. Sáu source vật lý/bảy asset, Web/nginx/health khớp release;
signedUIoutput chưa kiểm, không suy từ hash. Báo cáo:
`docs/reports/voice-logout-currentness-c05-d02-release-20261212.md`.

Ứng viênC06 `8a503e28` sửa mở lại bản nháp bị mất nội dung sau hydrate.
594kiểm tra hữu hạn đạt; nativeVI390 singleResume và haiResumeA/B
giữ nhápB sau phản hồiA muộn đều đạt. Không ghi production hoặc đổi
quyền/backend/API, Bot/provider/ví/PayOS. Chưa phát hànhC06.
Câu thông báo kỹ thuật vẫn được giữ để sửa riêng trongC12; không nhận
giao diện đã sạch chữ. Mọi phạm vi/giới hạn nằm trong
`docs/reports/workspace-draft-stable-resume-c06-readiness-20261212.md`.

## Lịch sử trước PR887 — 6C1 đã phát hành, C05-D02 đang chuẩn bị

Web đang chạy PR886 tại `bdda71d7da4cdad7f1d2583e1e73f63e42ebc548`:
mainCI48969285116 đủ4/4, Web-only deploy48973727188 SUCCESS,
năm source vật lý/sáu asset công khai khớp Git, Web/nginx active và
health JSON đúng. Không restart Bot.27GET metadata không cookie đều
về login; đây là AUTH_REQUIRED, không phải UI/signed LIVE PASS.

Candidate C05-D02 `1652ee2f` chỉ chặn read Voice cũ từ lúc bắt đầu
đăng xuất.474kiểm tra và cùng nativeVI390 đã đạt: cue cũ và toast
thành công không hiện lại khi logout còn pending. Chưa có bằng chứng
triển khai C05; phát hành theo PR/receipt riêng sau các gate còn mở.
Không đổi quyền/API/CSRF/session server, request mạng hoặc chức năng
tạo âm thanh. Không nhận đã chặn13write callbacks hoặc mọi race.
Nghiệp vụ dữ liệu, ví, PayOS, provider và Bot giữ nguyên; không đo lại
số tài khoản/bản ghi production vì ngoài phạm vi.

Nguồn hiện trạng:
`docs/reports/voice-logout-currentness-c05-d02-readiness-20261212.md`.
Các mốc bên dưới là lịch sử có ngày; không dùng trạng thái cục bộ cũ
để phủ nhận release6C1, cũng không dùng release để đóng signed LIVE.

## Lịch sử chuẩn bị 6C1 trước PR886 — 12/12/2026

Ứng viên6C1 chỉ làm tự nhiên90giá trị tiêu đề/mô tả HTML ban đầu
và thêm một tên chung vào bộ nhận diện tiêu đề của trình duyệt.
Không đổi chức năng,đường dẫn,quyền,API,dữ liệu,tính tiền hoặc motion.
Tại mốc chuẩn bị trước PR886, production gần nhất vẫn là6B bên dưới;
không dùng câu “đã có trên web” cho6C1 khi chưa deploy/LIVE.

Current427case đã đạt sauRED407fail/20pass;gate cuối gồm476Python
(427current+5history+44control) và5Node đều đạt. Comparator toàn HTML
ba suite cũ21case đạt;CIpartition6/6đạt. Một JSONbootstrap lặp trong
comment HTML bất hoạt cũng đổi title khi renderer thay placeholder;
testexpected chỉ cập nhật đúng vùng này,không sửa template hay bỏ
byte khỏi comparator.

Rà17selector rộng:BASEvàbranch đều133pass/22fail,cùng22ID,
không có lỗi mới trong nhóm này;không gọi đây làfullPASS. Nhóm28file
lịch sử đã có590caseđạt/0fail:240case từlượttimeoutvà350case của
18commandchạytiếpđều exit0;khônggọilàfull172commandPASS.
ReviewTesterđộclập khôngcóP0/P1/P2;cổngprovenance/CI/phát hành còn mở.
Chưa đo lại số liệu/tài khoản/dữ liệu production vì ngoài phạm vi.
Biên bản: `docs/reports/shell-metadata-natural-copy-6c1-readiness-20261212.md`.

## Bản đang chạy sau 6B — 12/12/2026

PR885 đã phát hành tại `fb60c059c42465a2a4f0cc065ad0b70c26697e64`.
PR CI48919656731 và main CI48925312719 đều đạt4/4; Web-only deploy
48930582292 thành công. Sau kiểm LIVE, VPS HEAD,5hash nguồn vật lý,
6tài nguyên công khai, Web/nginx vàhealthJSON vẫn khớp bản phát hành.
6B không
đổi quyền truy cập hai trang `/legal` và `/privacy`,không tự tạo điều
khoản hoặc chính sách mới. Bản hiện hành chỉ giữ tiêu đề/phần giới thiệu
và một thông báo trung thực: nội dung chính thức chưa được công bố
tại đây. Câu cố định có đủ VI/EN/ZH,không dịch nội dung do khách nhập.

Ba khung giải thích nội bộ và30key hàng thông tin không dùng
(10mỗi ngôn ngữ) được bỏ. Chữ thông báo16px,chiều cao dòng24/26px;
đo48vùng chữ hiện hành đạt tương phản12.352–14.396:1. Chrome kiểm
84/84lượt xem tại bảy chiều rộng320–1440px,không tràn/lỗi ngoài dự
kiến;hai lần tải lại tắtcache và thao tác bàn phím đạt.12ca so kiểu
hiển thị/36mẫu của hai trang đối chiếu dùng dữ liệu tổng hợp,không
phải bằng chứng đăng nhập thật.

Nguồn ứng dụng chỉ bốn tệp: `portal.js`,`portal-i18n.js`,
`portal-theme.css`,`copyfast_pages.py`. Không đổi session/auth/API,
Bot/engine/provider/ví/PayOS/ENV hoặc dữ liệu production.
Current21Node/3Python và các leaf/hook lịch sử đã đạt. Hồi quy rộng
đã khép172/172command qua152lệnh đạtngay và20lệnh sửađầu vào lịch
sử,kiểm lại1971testđạt;không đổi giá trị chuẩn cũ hoặc câuUIkhác.
Metadata/provenance,CI,merge,deploy và kiểm tên miền thật
đã được kiểm riêng,không dùng localPASS để suy đãlênweb.
Trên tên miền thật:84/84khung nhìn ởbảyđộrộng,7/7checkpoint và
6/6assethash đạt;phépđonotice riêng24/24view/48node đạt16px,
24/26px,12.352–14.396:1,0unknown/lỗi. SáuPNGnotice đãgiảimã/
đốichiếuhash/mởxemđủVI/EN/ZH;24contextvàbrowserđãđóng.
Hai nhómLIVE khôngcộngthành108caduynhất. Nội dung chính sách
chính thức vẫn chưa công bố;6B chỉ nghiệm thu cách hiển thị.
Bằng chứng chi tiết:
`docs/reports/public-legal-privacy-clarity-6b-release-20261212.md`.

## Mốc phát hành 6A — lịch sử ngày 11/12/2026

PR884 đã hợp nhất lúc23:12:36 giờ Việt Nam thành
`a61bffa647d860b4ee28444ef491a49872e2db48`; Webdeploy48822659044 thành
công,15hash nguồn và cây mã/health/ba dịch vụ đã đối chiếu. Hai trang
Điều khoản và Quyền riêng tư đã kiểm trên tên miền thật:84/84view,
7/7điểm kiểm,6PNG giải mã;ngôn ngữ đúng,không tràn/lỗi ngoài dự kiến.
PRCI48812412292 vàmainCI48822330815 đềuSUCCESS4job,đãthu riêng.
Biên nhận chuẩn ởIssue689/comment7625229949 vàPR884.

Đây chỉ là sửa truyền ngôn ngữ. Câu kỹ thuật/nội dung pháp lý/độ rõ chữ
chưa được6Asửa;6B đã xử lý phần hiển thị ở trên,không bịa chính sách.
Full5c offline và5b signed vẫn mở. Các mốc “ứng viên6A” dưới đây là
lịch sử trước phát hành, không thay bản đang chạy đã ghi ở trên.

## Ngôn ngữ trang công khai `6A` — ứng viên, chưa phát hành 11/12/2026

PR883 chỉ cập nhật tài liệu đã merge1901dcc5 lúc14:07:59Z sauCI đủ4job,
khôngdeploy/restart. Bản ứng dụng thực tế vẫnPR882/318c29a9.
Trong kiểm công khai trên bản này,legal/privacyEN/ZH vẫnhiệnVI;
56mẫulayout thuộc4tổ hợp trang/ngôn ngữ đã được ghiIssue689/7622202930.

Ứng viên6A chỉ thêm nhánh chọn ngôn ngữ hai trang và đổi một câu mô tả
helper trongapp.py. `lang=vi/en/zh` được nhận;thiếu/khônghợplệ vềVI.
Không đổi session/quyền/redirect/API,không lưu preference,không gọi
Bot/engine/provider/ví. Nội dung pháp lý và câu kỹ thuật đang có chưa
được sửa trong6A;không khẳng định tài liệu chính thức đã được xuất bản.

Capsule kiểm actualsource:BASE33đạt/9lỗi→candidate42/42đạt,cúphápđạt.
Node32/Python65 và nguyênDocumentConvert33đạt sau bổ sung hook lịch sử;
giữ oldfixture/pin/assertion. Nativefacade24view/6checkpoint/bànphím/
6PNGđạt,khôngtràn/lỗi;khôngthayfullASGI/signedLIVE. CI/pháthành/
publicLIVE6A vẫn mở. Báo cáo`docs/reports/public-legal-privacy-locale-6a-readiness-20261211.md`.
Chưa dùng kết quả cục bộ để nói khách đã thấy bản sửa trên web.
Full5c mất mạng và5b signedproduction vẫn mở như ghi dưới đây.

## Mất mạng và quay lại trang `5c` — đã phát hành, còn giới hạn ngày11/12/2026

PR882 đã merge lúc2026-12-11T12:09:12Z (19:09:12 giờViệtNam), runtime
`318c29a9115217ad5db4c8ff7db5ef3cb6940a39`. PRCI48770825445 và
mainCI48779674694 SUCCESS4/4, Webdeploy48779736077 SUCCESS. Đã đối chiếu
trackedsource sạch,10hash nguồn,health và Web/Bot/nginx active trênVPS.
Chỉ Web được restart. Receipt: Issue689/comment7620347008.
Các đoạn “ứng viên” cũ bên dưới là lịch sử, không thay mốc hiện hành.

Bản5c chỉ sửa hai tệp thông báo khi mất mạng:
`static/portal/offline.js` và một màu trong `offline.html`.
Thông báo ưu tiên `lang=vi/en/zh` hợp lệ, rồi ngôn ngữ trình duyệt, rồi
tiếng Việt. Đổi ngôn ngữ chỉ đổi thông báo và nút thử lại; không lưu
tùy chọn, gọi mạng, đổi lịch sử trang hoặc xử lý tài khoản.

Thử lại giữ đúng một trong năm trang công khai `/welcome`, `/legal`,
`/privacy`, `/login`, `/register`, cùng tham số và phần đánh dấu đang xem.
Tham số `next` trên trang đăng nhập/đăng ký được giữ nguyên giá trị,
không được thực thi hoặc tự nới điều kiện; máy chủ vẫn kiểm tra khi online.
Ngữ cảnh thiếu, không hợp lệ hoặc trang riêng tư dùng đích an toàn `/welcome`.
Không có JavaScript thì liên kết HTML vẫn là `/welcome`.

Giữ nguyên chính sách chỉ lưu17tệp vỏ công khai. Trang riêng tư, API và
yêu cầu ghi không được lưu hay thay bằng thông báo công khai. Bản cập nhật
chờ các tab cũ đóng, không ép tải lại; chỉ xóa phần lưu tạm cũ của ứng dụng,
không xóa phần do ứng dụng khác sở hữu.

Đã kiểm cục bộ61Node/17Python; Chrome thật cài worker và dùng ba tệp
offline/SW thật,6ảnh VI/EN/ZH×390/1440,0lỗi trang/0tràn ngang. Nút chọn
cao44px, tương phản từ3,7443 lên5,4733:1; bàn phím đổi lựa chọn đúng.
Trang online trong phép kiểm là nội dung giả định tại localhost, không
phải bằng chứng đăng nhập, VPS, cài PWA vào Windows hoặc LIVE production.
PRCI/mainCI/phát hành đã đạt.474PNG hiện hành được giải mã,96PNG lịch sử
giữ riêng; không dùng ảnh lịch sử làm bằng chứng giao diện mới.
Ba tệp public khớp bản merge; mở trực tiếp trang thông báo public đạt
4checkpoint/6PNG VI/EN/ZH×390/1440. Đây chỉ là trang thông báo,
**không phải bằng chứng ứng dụng production dùng được khi mất mạng**.
Public status trả `data.flags.pwa_enabled=false`; cơ chế hiện hành sẽ
gỡ worker/cache của ứng dụng. Không tự bật `WEBAPP_PWA_ENABLED`, sửa ENV
hoặc bỏ guard để ép kiểm đạt. Luồng mất mạng production chưa nghiệm thu.
5bAC7 trang khách hàng có đăng nhập production vẫn NOT_TESTED ở bước6.
Báo cáo:
`docs/reports/offline-pwa-5c-readiness-20261211.md`.

SauCI đầu củaPR882, bổ sung riêng lớp kiểm lịch sử để hai tệp offline
đã thay đổi không bị so trực tiếp với phiên bản cũ. Không đổi hành vi
ứng dụng, chính sách cache hoặc bỏ giá trị kiểm chuẩn cũ. Localhistory
JS17/Py46 và nguyên nhóm DocumentConvert33 đạt; CI mới và phát hành sau đó
đã chốt riêng như trên, không sửa kết quả FAIL củaCI đầu. Toàn mục tiêu
vẫn mở; thứ tự tiếp là giải quyết bằng chứng/giới hạn5c→6→7a→7bcuối.

## Ứng viên Responsive & Accessibility `5a` — 10/12/2026 (đã kiểm cục bộ, chuẩn bị mở PR)

Nhánh `codex/responsive-a11y-5a` tách từ `main` (`3cdbb6a8a86d644961468dcb860df3de16e443b6`), chỉ chỉnh `static/portal/portal-theme.css` (`+57/-0` dòng khối `R218-5A`) dựa trên đo đạc trực tiếp trong Headless Chrome CDP:
- **Dark Landing locale & header responsive**: `.portal-landing-locale-link:is(:hover, :focus-visible, [aria-current="true"])` dùng `var(--portal-teal-dark-ink)` trên `var(--portal-teal-dark-soft)` nâng tương phản từ `4.10–4.42:1` lên đạt chuẩn WCAG AA (`>= 4.5:1`) trên `VI/EN/ZH`; tại `@media (max-width: 420px)` nâng `.portal-landing-brand` từ `38px` lên `min-height: 44px`; tại `@media (min-width: 1241px)` thu gọn gap/padding `.portal-landing-nav*` và đặt `white-space: nowrap` cho `.portal-landing-nav-links a` để 5 mục điều hướng không gãy 2 dòng ở `1440px` (`0` wrap, `0` tràn ngang). PWA `beforeinstallprompt` đặt inline đúng `.portal-landing-final`.
- **Scrollcontainers `07B1` & Account dropdown**: đặt `position: relative` cho `.portal-shell:not(.portal-shell--auth):not(.portal-shell--landing) .portal-workspace` để khóa `.portal-sr-only`, triệt tiêu thanh cuộn dọc `<html>` thứ 2 trên mobile `/dashboard` (`htmlScrollH`: `1221 -> 700` tại `320px`, `1050 -> 844` tại `390px`) và giữ nguyên một thanh cuộn phải duy nhất ở desktop; chuẩn hóa `.portal-user-dropdown-item`/`.portal-user-dropdown-logout` tối thiểu `44px`, dùng token `--portal-danger` / `--portal-ink` / `--portal-control-hover` (`6.47–13.90:1`, khắc phục light logout `#f87171` `2.69:1` & hover `#5eead4` `1.45:1`), giữ `kbd` (`Ctrl K`) một dòng (`kbdWrap=false`).

Kiểm thử cục bộ sau chỉnh sửa: Headless Chrome CDP (`LANDING_FAIL_COUNT=0` across `54` ma trận `320..1440 × vi/en/zh × light/dark`, `DROPDOWN_FAIL_COUNT=0`, `KBD` Enter/Space/Escape PASS, Admin `0` lỗi, `ERRORS=[]`); `116/116` Node (`responsive-a11y-5a*`, `auth-toggle-contrast-history`, `document-translation-history-pressure`) & `124/124` Python; `7/7` nhóm `Verify Web App` (`418` critical, `148` route-engine, `176+22+111` realtime, `10` composer). Chi tiết: `docs/reports/responsive-a11y-5a-readiness-20261210.md`.

## Auth continuation, provider surface & lifecycle `4a/4b/4c` — đã phát hành ở PR #879 (`3cdbb6a8`), 10/12/2026 (báo cáo: `docs/reports/auth-lifecycle-4abc-release-20261210.md`)

Nhánh `codex/auth-lifecycle-4abc` tách từ `main` (`70f6fe1293c958c48142959b5ba65cac3254c198`) để khóa an toàn luồng quay lại sau xác thực, đồng bộ bề mặt OAuth/Telegram theo capability máy chủ và dọn sạch dữ liệu nháp tạm giữa các phiên tài khoản:
- **`4a` Auth continuation**: `copyfast_auth._safe_oauth_return_path` chặn control char, `.`/`..` segments và trailing-slash normalization của `/api`, `/internal`, `/login`, `/register`, `/password-recovery`, `/onboarding`, `/admin/login`; `app.py` tôn trọng `next` hợp lệ khi user đã đăng nhập mở `/login` hoặc `/register`; `portal-auth.js`, `portal.js` và `integration.js` giữ `next` hợp lệ qua các nút OAuth, tab `/login` <-> `/register` và sau khi tạo tài khoản (`/login?registered=1&lang=...&next=...`).
- **`4b` Auth provider surface**: chỉ hiển thị các nút OAuth khi máy chủ bật `enabled === true` (hỗ trợ cả `github` và `telegram` OIDC bằng nhãn `VI/EN/ZH` thuần tự nhiên), tách biệt rõ nút `Telegram Login` (OIDC anchor) với nút `Đăng nhập với Telegram Bot`, và disable nút Telegram Bot khi `ready !== true`.
- **`4c` Session & draft lifecycle**: `portal.js` bổ sung `customerTransientDraftSession`, `clearAllTransientFormDrafts()`, `synchronizeCustomerTransientDraftSession(context)` và nối vào `integration.js` `clearSessionScopedTransientDrafts()` để đăng xuất hoặc chuyển tài khoản xóa sạch mọi `transientFormDrafts` trên toàn bộ workspace; đọc lỗi `/projects` giữ rào chắn fail-closed, không báo "Đã lưu" giả.

Kiểm thử cục bộ sau chỉnh sửa đạt: `node --check` & `python -m compileall` exit `0`; `6/6` JS + `3/3` Py `4abc`; `2/2` JS + `6/6` Py `4abc` history; `181/181` parallel CI sweep (`presentation-a/b`, `partition`, `voice-*`, `4abc`, `extension-offscreen`, `compileall`, `js-check`); `50/50` shared contracts (`BOT_ROOT`); `7/7` nhóm `Verify Web App` (`111` realtime-node, `22` realtime-py-matrix, `176` realtime-py, `148` route-engine & R37-R40, `10` composer, `415` critical-webapp-contracts); Headless Chrome E2E cô lập (`4a`/`4b`/`4c` PASS, `8` PNG, `0` exceptions/console errors). Đã merge `#879` (`3cdbb6a8`), deploy VPS `48536845205`, live `https://app.toanaas.vn` & `tg.toanaas.vn` PASS. Chi tiết: `docs/reports/auth-lifecycle-4abc-release-20261210.md`.

## Generic flow, suggestions & confirm `3a/3b/3c` — đã phát hành ở PR #878 (`70f6fe12`), 10/12/2026 (báo cáo: `docs/reports/generic-flow-suggestions-confirm-release-20261210.md`)

Nhánh `codex/generic-flow-suggestions-confirm-3abc` tách từ `main` (`9426407e23116ff9159b6ffa881d194ef348e348`) để chuẩn hóa câu chữ khách hàng `VI/EN/ZH` và hành vi phản hồi trạng thái lỗi trên bề mặt dùng chung: thêm `197` khóa `genericUi.*` trong `static/portal/portal-i18n.js` (`+203/-0`, đặt trước `verifyEqualKeysets()`), nối vào `static/portal/portal.js` (`+85/-59` dòng ở `statusMessage`, `renderNotes`, `renderFormCard`, `resultLabel`, `renderCanonicalValue`, `canonicalDraftActions`, `renderCanonicalSuggestions`, `renderCanonicalFlow`, `renderFeatureTracking`, `renderFeatureBotHandoff`, `renderWorkspace`, `copyCanonicalDraftText`, `applyCanonicalDraftToForm`, `dispatchAction` với bảo vệ route tài liệu/ảnh/catalog cũ), và cập nhật `static/portal/integration.js` (`+75/-16` dòng tách `severity="error"` khi `status` thất bại/`guarded` và chuẩn hóa thông điệp qua `genericFeatureFeedbackText`). Giữ nguyên `app.py`, `copyfast_web_engine.py`, ví Xu/PayOS và SubDub extension.

Kiểm thử cục bộ sau chỉnh sửa đạt: `python -m compileall` & `8` `node --check` exit `0`; `179/179` lệnh sweep song song (`presentation-a/b`, `partition`, voice, `2c`, `3abc`); `356/356` critical Web App CI contracts (`test_teal_cyan_ui_foundation_contracts` cập nhật khớp `itemName`); `158/158` `route-engine` & `R37-R40`; `160/160` realtime & auth throttle; `16/16` bridge identity & auth contrast; `110/110` Node shared/Copilot/extension/3abc; `54/54` + `8/8` + `24/24` isolated i18n/portal/realtime; Chrome E2E cô lập `ok: true` (`9/9` route, `3/3` luồng `vi/en/zh` trên `/video/product`, `0` lỗi). Chưa merge/deploy. Chi tiết: `docs/reports/generic-flow-suggestions-confirm-readiness-20261210.md`.

## Music upload & Copilot `2c` — đã phát hành và xác minh runtime, 10/12/2026

PR #877 (`MUSIC-UPLOAD-COPILOT-2C`) đã squash-merge vào `main` tại `9426407e23116ff9159b6ffa881d194ef348e348`: bổ sung `154` khóa `VI/EN/ZH` (`63` `musicUploadUi.*` + `91` `assistantReply.*`), thay `/music/direction` bằng `/music`/`/media-workspace/music-directions`/`/music/sfx`, dùng `localizedNumber(balanceXu)`, loại bỏ khẳng định sai và tự chuyển trang trên Copilot. PR CI `48358874292` & Main CI `48400477817` PASS `4/4` (`570/570` PNG, `BAD_PNGS=0`); VPS deploy `48408685815` `SUCCESS` (`55s`), `toanaas-bot`/`toanaas-web`/`nginx` active; live `https://app.toanaas.vn` và `/opt/toanaas/webapp` SHA `portal.js` (`f33241449143...`) & `portal-i18n.js` (`6641bc465c2b...`) khớp tuyệt đối. Chi tiết: `docs/reports/music-upload-copilot-release-20261210.md`.

## Music `2b3` — đã phát hành và xác minh runtime, 09/12/2026

PR #876 (`MUSIC-SFX-FIXED-RESULT-COPY-2B3`) đã squash-merge vào `main` tại `282d00e4cb0b9552b4e09872b857354360ef66d9`: làm tự nhiên toàn bộ chuỗi kết quả cố định trong `copyfast_music_media.py`. PR CI `48322105578` & Main CI `48331039398` PASS `4/4` (`570/570` PNG hợp lệ); VPS deploy `48340015755` `SUCCESS` (`toanaas-bot`, `toanaas-web`, `nginx` active), live `https://app.toanaas.vn` và `/opt/toanaas/webapp/copyfast_music_media.py` SHA-256 `2172956f3d28d861aaf1c99db96148db4e978b544e900a4e9d37433ef85dba30` khớp tuyệt đối. Chi tiết: `docs/reports/music-sfx-fixed-result-copy-release-20261209.md`.

## Music `07B2` — đã phát hành và xác minh runtime, 09/12/2026

PR #875 (`MUSIC-PLANNING-NATURAL-COPY-07B2`) đã squash-merge vào `main` tại `4fe305fcea7eb7068615a018df1a370484b532a5`: cập nhật đúng 14 hàng câu chữ UI VI/EN/ZH trong `static/portal/portal-i18n.js` (giữ nguyên CSS, route, preset ID và `{choice}`). PR CI `48144290288` & Main CI `48178754671` PASS 4/4 jobs (`570/570` PNGs hợp lệ); VPS deploy `48205651709` SUCCESS (`toanaas-bot`, `toanaas-web`, `nginx` active), live `https://app.toanaas.vn/static/portal/portal-i18n.js` SHA-256 `275af8a751fc436cac9cbdc88b40c35f7afbab2abdbbcdc1f78e67ced0338dd5` khớp byte-for-byte với `main`. Chi tiết: `docs/reports/music-planning-natural-copy-release-20261209.md`.

## SubDub extension — hiện hành và batch giao diện 1.1.0, 06/12/2026

Mốc đã phát hành: Web PR869 `1eacfaf79796031723ddf88a2ecfdf0764936025`,
Bot PR1485 `94fb72d9ac4f6aa802cfe028803167238a7d27d9`. Các đoạn “ứng viên
P0” và PR868 DRAFT dưới đây là lịch sử, không phải trạng thái phát hành.
Lỗi terminal client và warm-TTS recovery đã có test/CI/deploy riêng; chưa
chứng minh khắc phục đúng phiên Owner hoặc ổn định ở tiện ích đang cài.

Batch UI1.1.0 đang kiểm độc lập, chưa push/deploy tại mốc tài liệu này.
Biểu tượng xanh16/32/48/128; bảng ngắn1440px có360×124.390625px,
diện tích44780.625 so với128380px² bản cũ (34.8813%). Chữ dịch ưu tiên,
chữ gốc tùy chọn; nền35–100%, chữ không đổi opacity. Hai mức âm0–100%
độc lập,100%=unity, không khuếch đại. Duck còn0.25 lần mức gốc đã chọn.
Không thay PCM gửi nhận dạng, provider/engine/model/route/ENV/ví.

Stop đóng bảng chỉ khi trảok=true; lỗi hoặc pending giữ quyền thao tác.
Popup giữ nguyênID/options/auth/balance; đổi màu không đổi quyền.
Chữ dài28px có scroll trong viewport400px; tương phản trên nền trắng ở
35%alpha đo5.4763:1 chữ chính và4.6478:1 chữ gốc. Đây là DOM tổng hợp,
không phải test dịch, nghe loa, độ trễ hay cài thật. Hướng dẫn hiện hành:
`extensions/chrome-live-translate/README.md`. Tracker duy nhấtIssue675;
phiên Tester bổ sung `KIEM-THU/PHIEN-RT-COMPACT-UI-20261206.md`.
Không nhận hỗ trợ mọiwebsite/native/mobile hoặc đã đăngChromeWebStore.

## P0 tiện ích dừng dịch — 06/12/2026 — ứng viên, chưa phát hành

Mốc Web thực tế: `fa859260cdad63b82a5c26aa6ccd707d486de3ff`, PR868
đã merge/deploy; mô tả “PR868 DRAFT” bên dưới là lịch sử trước phát hành.
Bot runtime riêng: `4ece3a60b62e26587eebee615ac66304c019320c`.

Ứng viên sửa hai file extension, không sửa Web/Bot backend hay engine:
khi nhận `session.error` fatal hoặc close4410, dừng capture cục bộ và
hiện lỗi thay vì reconnect phiên đã thất bại; callback đóng từ socket cũ
không được tác động phiên kế tiếp. Background giữ tab nhận lỗi trước
teardown. Nonfatal và mất mạng1006 vẫn giữ hành vi trước.

6 test terminal mới và12 test audio cũ đạt độc lập; bộ reconnect/Stop cũ
exit0. Đây chưa phải bằng chứng tiện ích cài thật đã được reload hoặc
dịch/lồng tiếng ổn định. Normal authoritative Stop, PCM/ACK/buffer/playback
giữ nguyên. Forced local teardown không phải xác nhận Stop từ máy chủ;
không dùng thông báo cục bộ để suy rằng tính cước đã kết thúc.

Log hữu hạn03:45–04:07 ngày06/12 +07 có lỗi sau `translation.final`,
gần các timeout tạo giọng. Có3 stream accepted: chưa khớp đúng phiên Owner.
Sửa riêng ngân sách fallback Bot nằm ở PR/repo Bot, không nằm trong bản
vá extension này. Không được bỏ audio lỗi rồi báo thành công để che lỗi.
Provider/model/auth/ENV/ví/dữ liệu/route không thay đổi.
Nguồn kiểm thử: `KIEM-THU/PHIEN-RT-EARLY-STOP-20261206.md`; Issue675.

## SubDub realtime — Web playback catch-up — 05/12/2026

Candidate PR #868 (DRAFT; not deployed) serializes TTS media items and selects a
bounded browser-native catch-up rate only when the queue is at least `0.75s`
behind. The catch-up rate is `1.5x` with the browser's pitch-preserving media
property enabled. Ordinary playback remains `1.0x`; unsupported media keeps
the existing AudioBuffer path at `1.0x`.

This is a client playback correction only. Bot TTS wait policy is separately
delivered at Bot `4ece3a60`; provider/model/route/auth/ENV/wallet/data and
all completed product engines are unchanged. The correction does not claim
that upstream ASR/translation/TTS latency is solved.

The first five-test GREEN is historical, not release acceptance: the
failed-play fixture expected a silently skipped sentence and native timing
was recorded before playback with unknown duration replaced by zero.
Round 2 must fail closed visibly on media/play errors, fence stale callbacks,
clean partial Blob setup, and observe actual native `playing` separately
from AudioBuffer decode/scheduling. Unknown duration remains unknown.
The reviewed offline candidate now implements those requirements and pins
one playback backend for the session. An initial unsupported primitive
keeps AudioBuffer1x; native setup/play failure visibly stops the owned
session instead of switching scheduler or pretending a sentence delivered.
Primary verification:50playback/timing/lifecycle tests pass,43capture/
admission/cancel tests pass, extension comparator exits0. Native
`durationMs` is original content duration, not speed-adjusted play time;
`playing` is a browser event, not proof of sound at the listener's speaker.
Real foreign-video latency/meaning and runtime delivery are separate gates;
the Owner has already confirmed Vietnamese audibility on the prior release.
No new diagnostic provider call or wallet mutation is needed for these tests.

## Hiện hành PR867 —05/12/2026

Runtime3cbbf38cd745e9f203fdf02c52b4f69fec672f11 đã được xác minh
sauWebdeploy47508562821. CI47504682424/474ảnh đạt; scopedVI hai
trang âm nhạc8/8,40nhãn12px/tươngphản10,977sáng11,688tối,
40selection/8keyboard đạt. Web/Bot/nginxactive/running; chỉWebPID đổi.
Không tạo âm thanh hoặc dữ liệu production khi kiểm.
Receipt: `docs/reports/music-preset-readability-release-20261205.md`.
Các phần“ứng viên”bên dưới là nhật ký trước phát hành;07B2câu chữ
đang làm ở nhánh riêng, chưa nằm trongruntime này.

## Hiện hành PR866 và ứng viên nhãn âm nhạc — 05/12/2026

Runtime đã xác minh hiện hành:
`f641378bb6b143866d5bba6f7e8cfe0b549abc68`, PR866, deploy47472052713.
CI47467945883đủ4job,18trang/456bản ghi/474ảnh giải mã đạt;10hash
nguồn và8+8asset/17cache-resource khớp. Web/Bot/nginxactive/running;
chỉ Webrestart. VIlist/form390/1280×sáng/tối đạt, không submit dữ liệu
production. EN/ZHsignedLIVE/detail/allwritefeedback còn mở, không dùng
local thay thế. Các mục runtimePR862 bên dưới là lịch sử.
Receipt: `docs/reports/voice-action-feedback-readiness-20261205.md`.

Ứng viên Music07B1 chỉ làm rõ nhãn năm mẫu của Hướng âm nhạc và
Gợi ý hiệu ứng âm thanh: một rule kế thừa màu chữ theme và12px.
NativeDB/accounttạm24tổhợpVI/EN/ZH×sáng/tối×390/1280:120nhãn,
contrast10,97698sáng/11,68802tối,khôngtràn;120lầnchọn/24phímbànphím
đúng. Không tự gửi compose;hostcounterchỉcóauth/localePOST.
Đây chưa phải bản Musicđã phát hành hoặc chức năng tạo âm thanh.
PR867 đã mở; CI47477428831 không đạt bốn phép so nguồn CSS cũ.
Phụ lục chỉ sửa bốn tệp kiểm tra/helper, không đổi giao diện thêm.
Bản sửa R2 đạt71+151Node/172Python, giữ nguyên dữ liệu so sánh cũ;
đang chuẩn bị cập nhật cùng PR để kiểm tra lại trước phát hành.
Chi tiết: `docs/reports/music-preset-readability-readiness-20261205.md`.

## Ứng viên lời nhắn thao tác hồ sơ giọng — 05/12/2026

Runtime gần nhất đã phát hành vẫn làPR862/dbfb7b6f bên dưới.
Ứng viên06D2 đổi44câu cố định/132giá trịVI/EN/ZH trong2tệpJS;
không đổi điều kiện lưu/quyền/API/giới hạn hoặc nội dung khách nhập.
Các thao tác tạo hồ sơ và ba lời thoại đã lưu→mở lại trênSQLite tạm,
lời nhắn đúngVI/EN/ZH;12tổhợpsáng/tối×390/1280khôngtràn,font16/15px.
Không suy ra tạo âm thanh hoặc mọi thao tác production đã chạy.
Chi tiết trạng thái và cổng phát hành còn mở:
`docs/reports/voice-action-feedback-readiness-20261205.md`.

## Phát hành biểu mẫu và thẻ chọn giọng — 04/12/2026

PR862 đã merge; runtime `dbfb7b6fc921e451488406ce9f7b66e1c67ceb73`.
CI47265571483 đủ4job/18trang/456bản ghi và474ảnh hiện hành hợp lệ;
deployWeb47270448589SUCCESS. VPS trackedclean,10sourcehashkhớp,
Web/Bot/nginxactive/running;Bot/nginxkhôngrestart. Public8direct+
8versioned+17cache-resourcesđạt. Báo cáo đầy đủ:
`docs/reports/voice-form-copy-release-20261204.md`.

VIproductionlist/form:4tổhợp390/1280×sáng/tối không tràn;ba thẻ
contrast12,35/13,90,mô tả/hành động12px;input16pxmobile/15desktop,
focusđúng/outline solid. Không submit hồ sơ production. VI/EN/ZH
validation và save/readbackgiả được kiểm môi trường tạm trước đó,
không đồng nghĩa mọi nhánh production hay tạo âm thanh đã chạy.
Các đoạn “ứng viên/chưa phát hành biểu mẫu” bên dưới là lịch sử.

## SubDub05/12 — lỗi kết nối không đồng nghĩa đã đăng xuất

Ứng viên trên `codex/subdub-auth-read-status-20261205`, BASE
`e5d29572d47f328ac820634005bc07910cff8266`, chưa merge/deploy.
VPS đối chiếu20:12:04UTC04/12 vẫn chạy BASE; Bot/worker không đổi,
ba dịch vụ active/running và NRestarts0. Không tải lại tab/chia sẻ đang chờ.

Hiện trạng trước sửa: HTTP503 hoặc mất mạng lúc mở Studio có thể bị
chuyển nhầm về login. Đây là lỗi UI đã tái hiện, không phải bằng chứng
cookie thực sự hết hạn hoặc nguyên nhân lần thoát trước của Owner.
Ứng viên giữ trạng thái “chưa kiểm tra được” khi auth gặp lỗi kết nối,
JSON lỗi/rỗng; không mở capture/phiên và cho thử lại bằng Start.
401/403 hoặc bootstrap xác nhận đã đăng xuất vẫn chuyển login;
không bỏ auth/CSRF/expiry, không giữ quyền hay số dư giả.
Lỗi riêng khi đọc ví vẫn báo chưa đọc được số dư, không thành lỗi login.

Mã chạy chỉ thêm18dòng trong một client; không đổi backend, route,
engine/provider, quy tắc ví, ENV hoặc workflow. Test mới14ca dùng IIFE
thật với HTTP/capture giả; lệnh CI cũ nhận test qua một import.
Nhánh thật trước sửa15PASS11assertionFAIL; sau sửa nhóm4file69PASS0FAIL
375.1021ms, test riêng14PASS0FAIL256.9506ms. Đây không phải audio/LIVE.
Dữ liệu/bảng/khách/giá không được đọc hoặc đếm lại trong đợt UI này.
Nguồn case: `KIEM-THU/PHIEN-RT-AUTH-READ-STATUS-20261205.md`;
báo cáo: `docs/reports/SUBDUB_AUTH_READ_STATUS_20261205.md`.
Chỉ phát hành sau CI và gate bảo toàn phiên hiện tại; toàn goal còn mở.

## Mốc hiện hành04/12 — biểu mẫu giọng nói và thẻ chọn giọng

PR859 đã phát hành tại `7307323b5e92f6457ebed209b96af6b6ecd23989`,
CI47226315425 đủ4job,18trang/456bản ghi và474ảnh hiện hành hợp lệ;
deploy47232548069 Web-only đạt. Bằng chứng và giới hạn chi tiết:
`docs/reports/voice-studio-detail-release-20261204.md`.
Các đoạn dưới ghi06D1chưapháthành là lịch sử trước mốc này.

Ứng viên kế tiếp chỉ sửa lời nhắc biểu mẫu và hai mô tả chọn giọng:
17nhãn cố định,33hàngVI/EN/ZH và16biểu thức thông báo trong8hàm.
19vị trí truyền nhãn, điều kiện nhận dữ liệu, chuẩn hóa, giới hạn,
quyền và payload giữ nguyên; nội dung khách nhập không bị dịch.
Ứng dụng vật lý có36ca kiểm đạt, không phải chỉ bản đề xuất trong RAM.

Kiểm ứng dụng thật với dữ liệu tạm đã đi qua12tổ hợpVI/EN/ZH×sáng/tối
×390/1280: nhập tên quá ngắn nhận đúng ngôn ngữ, không tràn ngang;
ô nhập16pxtrên390 và15pxtrên1280. Một hồ sơ giả đã lưu và đọc lại đúng
tên/cách thể hiện; không có thao tác dữ liệu production.
Không dùng kiểm hồ sơ này để khẳng định đã tạo âm thanh.

Lượt xem phát hiện ba thẻ chọn giọng nền trắng/chữ sáng. Antigravity
đã sửa hai rule màu/cỡ chữ theo theme, đủ12tổ hợp cho contrast nhỏ
nhất12,35:1sáng/13,90:1tối và mô tả/hành động12px. Dòng chữ nhỏ trên
rail được xử lý riêng theo spec06E1; không đổi nền/bố cục/motion.
CI/merge/deploy/live của đợt biểu mẫu vẫn là cổng riêng chưa hoàn tất.

## SubDub — candidate hủy Start đang chờ, 04/12/2026

PR860 đã giao Web tại `895d0489478967fd27962a6e956a658f7538b27c`;
không mở lại meter/PCM đã khóa. Owner báo không thấy hộp chia sẻ trong
Codex Web; chưa chứng minh nguyên nhân môi trường capture.
Candidate chỉ sửa Start đang chờ: nút Dừng hiện thành “Hủy chờ bắt đầu”;
hủy giải phóng thao tác, late grant tự đóng track và không mở phiên.
POST đã gửi thì đóng đúng mã phiên trả về; chỉ mở lại Start khi JSON
xác nhận `ok=true/state=ended`. Unknown ID giữ chốt, không retry giả.
Local72 test client/30 lịch sử/6 CI partition/8 helper và10 ca browser390/1280px đạt;
không lỗi trang/outbound/overflow. Không productionStart/provider/ví/ENV/
engine/route. [Báo cáo](../docs/reports/SUBDUB_CAPTURE_CANCEL_20261204.md).
Chưa merge/deploy candidate này; toàn goal live vẫn chưa nghiệm thu.

## Hồ sơ giọng đọc — phát hành857 và ứng viên chi tiết06D1

Ngày04/12, CI47211501090 đã qua toàn172lệnh giao diện trênHEADeeb:
9512testNode và1853testPythonđạt, nhưng riêng nhóm mất42m21, khiến
job hết45phút trước cổng ảnh/auth. Bản06D1 vẫn chưa phát hành.
Contract tách nguyên90/82lệnh sang hai runner độc lập đã được công bố;
Verify phải chờ cả hai đạt, authenticatedQA tiếp tục chờ Verify.
Không tăng timeout, bỏ bài kiểm hoặc thay chức năng sản phẩm.
Spec: `docs/superpowers/specs/2026-12-04-webapp-presentation-partition.md`.
Đây là trạng thái đang sửa đường kiểm, không phải xác nhậnCI mới đã đạt.

PR857 đã phát hành Web-only ở runtime
`baed92da19ddf663e7f0fb226e0c25cd17265864`. CI47136753441 đạt18trang/
456bản ghi;474ảnh hiện hành được giải mã. Deploy47146914436 thành công;
kiểm VPS16:10:32UTC đúng SHA/tree, nguồn sạch, ba dịch vụ active/running.
Receipt: `docs/reports/voice-music-clarity-release-20261203.md`.
Các dòng phía dưới nói đợt Voice/Music còn local là lịch sử trướcPR857.

Ứng viên06D1 chỉ đổi ba vị trí trình bày và bốn hàng VI/EN/ZH ở trang
chi tiết: tên khu vực đúng ngôn ngữ, một card quyền gọn, bỏ card giới
hạn lặp ở cuối. Form, lịch sử, dữ liệu đã lưu, quyền bị thu hồi và chống
mô phỏng vẫn giữ. Không có khả năng tạo âm thanh mới.

49phép kiểm renderer/nhãn và9phép kiểm phản hồi đọc đạt.30Python
hợp đồng VoiceStudio/theme đạt, một cảnh báo dependency được giữ.
Ứng dụng thật với DB tạm đã kiểm12tổ hợp VI/EN/ZH × sáng/tối ×390/1280:
không tràn ngang, một card quyền/không card boundary, nội dung khách giữ.
Bấm nhãn focus đúng; bảng nhịp đọc thật vẫn18từ/2câu/~8giây.
Kết quả và giới hạn: `docs/reports/voice-studio-detail-readiness-20261204.md`.

06D1 đã qua phép so lịch sử; CI/merge/deploy/live vẫn là cổng riêng.
Ba thông báo bảng nhịp đọc đã có bản dịch tự nhiên, kiểm15Node/4Python
và thao tác tiếng Việt trên giao diện thử đạt. Các thông báo thao tác
khác đang được gom trong06D2; không nhận toàn VoiceStudio đã
làm sạch. Motion vẫn làm cuối; không sửa Bot/engine/SubDub/tài chính.

PR859 đã bổ sung cổng kiểm lịch sử sauCI47180780867 có9/80ca workspace
thất bại do thiếu đảo delta integration của bảng nhịp đọc. Sau bổ sung,
local84Node/148Python vàchuỗi phụ thuộc360Node/397Python đạt, không lỗi.
Chưa merge/deploy ứng viên06D1; vẫn cầnCI mới. Phụ lục chỉ bổ sung
kiểm thử, không thay chức năng đang vận hành.

CI47188176276 đã xác nhận80/80workspace, còn một phép so từ điển
Tài liệu đọc chữ Voice mới. Một adapter snapshot đã bổ sung;64ca
nhóm chính đạt và1ca tệp tạm đạt riênghost,706ca phụ thuộc đạt.
Không thay giao diện trong lượt bổ sung này; chờCI mới trước phát hành.

CI47196166189 chạm45phút trướcảnh/auth,81nhómNode hoàn tất0lỗi.
Helperkiểm lịch sử đã bỏ phầnparsekhôngliênquan,giữmọiguard/đầu ra;
medianJSgiảmtừ454→115ms/currentvà406→95ms/old. Nhóm33Node+
1fixturehost,33Pythonvà28ImageEditđạt. Không đổi ứng dụng hoặcCI,
chưa merge/deploy; cầnCI đúng bản tối ưu trước cập nhậtWeb.

## SubDub realtime — candidate sửa snapshot/receipt, chưa triển khai

Cùng Issue #675, ROOT `RT-STOP-DIAGNOSTICS`, SPEC `RT-AUDIO-CLARITY`.
Không dùng mục này thay bằng chứng runtime của các bản đã giao.

Đã tái hiện việc cache cũ ghi đè tiến độ khi Stop. Candidate lưu contribution
và snapshot cùng transaction trước khi xác nhận thành công; request tất toán
được đóng băng trước POST. ACK áp dụng một lần, không xóa usage đến sau.
SQLite bổ sung đúng một bảng coordination và một unique index pending/session,
không thay ledger Bot, giá, provider, engine hoặc biến môi trường.

Stop cuối xử lý tối đa một pending intent và một tail khác; không retry tự động
trong outer finalizer. Tail chưa xác nhận được giữ pending, HTTP Stop trả thêm
`settlement_pending=true`. `ok=true` nói capture đã dừng, không tự chứng minh
đã tất toán đầy đủ. Không suy số dư hoặc tự sửa ví từ bảng Web này.

Local: 70 test Python/4 subtest và 26 test Node đạt ở nhóm storage/history;
nhóm behavioral trước đó 133 test đạt. Hai lỗi import khi trộn test P0 từ repo
Bot được cô lập bằng tiến trình riêng, không sửa config sản phẩm.
Test chỉ dùng DB tạm và bridge giả; chưa chứng minh production/LIVE.
Chi tiết, migration additive và giới hạn: [contract](../docs/migration/REALTIME_SNAPSHOT_RECEIPT_CONTRACT.md).

## WebApp — mốc giao diện 03/12/2026

PR852 đã merge và deploy Web-only, runtime được kiểm là
`c9e266f1c83080e1f379a3b20e5458616f868188`.
CI47092878455 có 18 trang/456 bản ghi kiểm thử đạt; 474 ảnh đã được
kiểm hash và giải mã. Deploy47117103866 thành công; nguồn sạch, Web,
Bot và nginx active/running ở mốc kiểm. Receipt:
`docs/reports/voice05a-release-20261203.md`.
Kiểm trình duyệt sau deploy mới phủ hai route ở trạng thái chưa chọn
tệp; full108ca/36ảnh live vẫn mở, không nhận toàn bộ 05A đã nghiệm thu.

Đợt kế tiếp đang ở local: câu chữ Hồ sơ giọng đọc/Âm nhạc, nhãn đúng
ô nhập và cỡ chữ điện thoại. Trên DB tạm đã thao tác thật tạo hồ sơ,
lưu lời thoại và lập bảng nhịp đọc; chưa tạo hoặc phát âm thanh.
Hai lỗi nền đã tái hiện là nhãn chi tiết trỏ sai form và input chi tiết
còn 15px ở 390px. Chưa phát hành bản sửa này, không coi local là live.
Đọc spec và phiên `VOICE-MUSIC-CLARITY-20261203`; motion làm cuối.
Các mốc “05A đang chờ deploy” bên dưới giữ làm lịch sử trước PR852.
Không thay đổi trạng thái hoặc công việc của SubDub trong đợt WebApp này.

## SubDub socket-close candidate03/12/2026

Runtime13:31:51Z:Web`ce877279`,Bot`888e33f`,worker`917155b1`,dịch vụ
active/running/NRestarts0/health đạt. Phiên thật accepted13:34:52Z,
disconnect13:35:22Z nhưng UI Active;nguồn phát sau đó8.005213s,
Stop20013:38:07Z,bản ghi ended29600ms/7bridge/0cue. Mã đóng/nguyên nhân UNKNOWN.
Candidate chỉ sửa `ws.onclose`:mọi current-close dùng Stop hiện hữu;guard
identity trước/sau await;báo mất kết nối không raw reason;socket cũ không
dừng successor. Không reconnect/retry hoặc sửa route/engine/provider/voice/ví/ENV.
RED17test:11pass/6assertionfail;GREEN68pass/483.3721ms;review độc lập
17pass/159.1426ms/0must-fix. Postawaitguard được đọc source,chưa có forced
race test riêng. ChưaCI/merge/deploy/LIVE,không nhận sửa nguyên nhân30s.
Tester hiện hữu`KIEM-THU/PHIEN-RT-PLAYBACK-STOP-20261203.md`;Issue675.

## Giọng nói — câu chữ05 đã giao, độ đọc05A đang kiểm, 02/12/2026

PR850 đã merge/deploy và kiểm câu chữ trong Chrome có phiên đăng nhập.
Báo cáo cũ “chờ đăng nhập” đã được đính chính; Dashboard vẫn mở.
Mốc VPS mới nhất của lượt05A là `80d180677cdec3859fae6c868e868bd75dabc818`,
bao gồm PR851. Thông báo giữ tệp ở STT/Clone trước sửa dùngstyle10px,
tương phản nền sáng đo được1.7334. Bản cục bộ05A đã đo lại108/108ca,
36ảnh, chữ14px, line-height1.6, tương phản thấp nhất12.3516,0 lỗi trình
duyệt và0 yêu cầu ghi. Đây là phần còn thiếu sau phạm vi câu chữ05,
không phải lỗi upload hay kết quả của nhà cung cấp.

05A chỉ đề xuất tăng chữ lên14px, line-height1.6 và dùng màu chữ theo
theme trong đúng hai form. Không đổi tệp giữ trong RAM, số tệp, quyền
STT/Clone, báo giá/xác nhận, phí hoặc dữ liệu. Phiên kiểm độc lập:
`KIEM-THU/PHIEN-VOICE-NOTICE-READABILITY-20261202.md`; Issue689.
Đã có bằng chứng GREEN cục bộ; CI, deploy và live05A còn mở.
Các đoạn “05chưa giao” bên dưới là lịch sử trước PR850.

## SubDub — Stop/callback audio, candidate03/12/2026

Context đã giao:BotPR1480/runtimec444efa,WebPR854/runtime5a381a8,
worker917155b1 giữ nguyên;SSH02:34:09Z sạch,3dịch vụactive/NRestarts0.
Ứng viên tiếp theo chỉ sửa clientStudio:Stop đóng/detach playback,reset
lịch phát;callback decode giữ identity context,oldsocket không phát vào
phiên mới. Stop chồng nhau dùng chung một promise;Start chờ Stop xong.
Không đổi provider/engine/route/voice/ví/ENV hoặc settlement/status events.

Actual-IIFE fixture trên nguồn cũ:normal1đạt,4lỗi lifecycle;review tái
hiện thêm2race đóng chậm trước sửa. Sau sửa:50testgồm10mới+23readiness/
capture+17history đều đạt;reviewđộc lập10đạt,0must-fix. Đây là software
fixture,không phải nghe loa thật. Candidate chưaCI/deploy/livetại mốc này.
Đọc`KIEM-THU/PHIEN-RT-PLAYBACK-STOP-20261203.md`;Issue675 giữ master.

## SubDub realtime — context/admission, 03/12/2026

Mốc runtime được kiểm gần nhất: Web `37dddba7`, Bot `bd17f16f`,
worker `917155b1`; ba dịch vụ active/running, NRestarts0. Đây là lần
đọc trước, không phải kết quả deploy trong đợt này. GitHub main đọc lại
ngày03/12 vẫn đúng hai BASE đó. Những checkpoint cũ bên dưới giữ ngày gốc.

Ứng viên `codex/rt-audio-mix-controls-20261203` chưa merge/deploy.
Tên nhánh không có nghĩa điều khiển âm lượng đã được làm. Đợt này chỉ
nối context dịch: request sau chờ bản dịch trước, không chờ TTS/commit;
lấy tối đa ba turn từ session/partial hiện có, không tạo kho phiên mới.
Body ký HMAC mang context; Web đòi Bot xác nhận version đúng số nguyên1,
kể cả context rỗng. Vì vậy không triển khai Web trước consumer Bot.

Đã đo offline: Web80test đạt (28mới+52nền),2cảnh báo dependency cũ;
Bot58test và38subtest đạt. TCP liên repo thật với I/O provider giả:
5request ký đúng,request5 nhận turn2/3/4,translation2 tiến khi TTS1
chưa xong,5commit/5ACK,cleanup không còn task/listener. Không phải
chất lượng dịch thật, âm thanh nghe được hay latency trên trình duyệt.
Không thay route URL, engine/provider/model/ví/ENV, UI hoặc extension.

Quyền hiện tại chỉ push+PR ở hai repo; chưa merge/deploy/paid live.
Theo dõi Issue675 và Bot1479; dossier
`KIEM-THU/PHIEN-RT-CONTEXT-20261203.md` nêu lệnh và gate còn thiếu.
Nguyên nhân cần tránh: thứ tự hiển thị đúng không chứng minh request
dịch nhận context đúng; đợi cả TTS lại gây tuần tự hóa không cần thiết.
Chưa đo dữ liệu/DB, nghĩa95%, client latency, controls hoặc10phút ở
bản này; không dùng số test thay nghiệm thuLIVE-A/B/C/D.

## SubDub — chặn đọc ví đã tái hiện trên trình duyệt, 02/12/2026

Runtime đã đối chiếu độc lập: Web `01566a7e` từ PR849, Bot `6ee5eda3`,
worker `917155b1`. CI46770817516 và Web deploy46778718116 đạt; SSH xác minh
nguồn sạch, dịch vụ active/running, NRestarts0. Các dòng chẩn đoán “chưa
CI/deploy” bên dưới là lịch sử; điều đó không đồng nghĩa SubDub đã đạt live.

Lượt kiểm tiếp trên Chrome thật dừng ở điều kiện đọc ví:1lần Start,
0create-session POST,0WebSocket. Ví và lịch sử ví trả
`CORE_BRIDGE_UNAUTHORIZED`. Không có job/provider hoặc thay đổi ví.
Kiểm tra chỉ đọc đúng phiên cho thấy Web ký mã có tiền tố `telegram-`,
trong khi Bot bỏ tiền tố trước khi kiểm chữ ký: cách gửi hiện tại401/
SIGNATURE_INVALID; cùng chủ thể theo định dạng canonical200/oktrue.
Không sửa cấu hình, tài khoản, quyền hoặc số dư để vượt điều kiện.

Ứng viên RT-ADMISSION-PREFIX thêm8dòng, chỉ chuẩn hóa actor/target trùng
nhau trên GET wallet/history và suffix mã số hợp lệ. Yêu cầu ghi, target
khác actor, mã sai định dạng và route khác giữ nguyên.8test mới:trước sửa
2lỗi/6đạt; sau áp dụng cùng bộ nền104đạt/3cảnh báo dependency. Chưa CI/
merge/deploy ứng viên này. Bộ bảo vệ nguồn lịch sử được giữ nguyên và
cần đối chiếu hữu hạn riêng trước push. Owner cho phép ngoại lệ cục bộ
để tệp bridge cũ từ507thành515dòng, không mở refactor ngoài lỗi.

Nguồn kiểm: `KIEM-THU/PHIEN-SUBDUB-WALLET-READ-IDENTITY-20261202.md`;
plan `2026-12-02-subdub-wallet-read-identity.md`, Issue675.
Sau phát hành phải kiểm lại ví từ chính Studio rồi mới tiếp tục bài NASA.

## Ứng viên tiếp theo — thông báo tệp Giọng nói, 02/12/2026

VOICE-UPLOAD-SELECTION-COPY-05 đang kiểm cục bộ, chưa phát hành.
PR850 đã mở. Lượt CI46779257363 gặp3phép so Gallery cũ chưa biết khóa
Voice mới; bản vá một dòng do Antigravity đề xuất đã qua104/104test
Gallery trên máy,0lỗi0skip. Đây là sửa phép kiểm lịch sử, không thêm
thay đổi chức năng ứng dụng. Cần CI mới trước merge/phát hành.
Khi biểu mẫu STT/Thêm giọng đã giữ tệp, thông báo tệp sẽ theo đúng
Việt/Anh/Trung thay vì câu diễn giải nội bộ bằng tiếng Việt ở mọi locale.
Chỉ thêm một thuộc tính cho fieldVoice và một rowdịch; không đổi tải lên,
quyền, báo giá/xác nhận, xử lý, phí hoặc dữ liệu. Trước sửa18test6đạt/
12lỗi đúng chữ; sau sửa combined51đạt0lỗi0skip. Các phép so bản mã cũ
đã giữ nghiêm ngặt bằng hai adaptertest-only; không dùng chúng để che
rawtestUI mới. Native05 đã đạt36ca/12ảnh ở checkpointd3777534,
VI/EN/ZH ×390×844/1440×900 ×STT/Clone ×1/2/0tệp; ảnh thật đã kiểm
hash và mở3ảnh. Không lỗi trình duyệt, STOPexit0,5nguồn giữ; số POST
register1/login3/logout0/locale2 khớp hai phía. Chỉ RAM giả để kiểm chữ,
không upload/xử lý/provider/thufí. CI/merge/Webdeploy/receipt05còn mở.
Mốc runtime gần nhất phiên này xác minh là PR847/runtimeebd5a967,
không suy trạng thái VPS từ main. MainPR848/SubDub được giữ nguyên.
18inputhookfiles/42record giữ các so sánh cũ; snapshot7PASS và hai nhóm
lân cận Node447/Python53 ghi riêng, lượt447 đếm lại không cần thiết.
Ảnh cho thấy style thông báo cũ10px/#9acfc6 nhạt trên nền sáng; giữ
followup hẹp trước06, không tuyên bố contrast đã đạt hoặc sửa CSS ngoài05.

## Bản phục vụ hiện hành — FLOW04 đã giao, 02/12/2026

PR847/merge/runtime `ebd5a96712529995b062655d31f922529fc7e8a2`
đã thay24hàng/71giá trị Giọng nói. CI46705150227 hai nhóm thành
công với actual18trang/456trường hợp/456PNG đã kiểm. Web-only
46712496882 thành công; runtime/tree/nguồn8/dịch vụ3/health và
public8+8+17 khớp. PR846/phần Phụ đề & Lồng tiếng giữ nguyên.

Biên nhận Issue689/comment7316306564 đọc lại44033ký tự chính xác;
PR847body7324ký tự chính xác. Các dòng “ứng viên chưa phục vụ khách”
bên dưới là checkpoint lịch sử. Chỉ câu chữ đổi, điều kiện sử dụng/
giá/quyền/nội dung khách giữ. Không dùng bằng chứng byte/runtime
để nhận UI production có đăng nhập hoặc toàn goal đã đạt.

## SubDub realtime — kết quả thật và chẩn đoán dừng, 02/12/2026

Web PR848 đã merge/deploy `fe0ec622`; Bot `6ee5eda3`, worker `917155b1`
giữ nguyên. Lượt NASA thật nhận WSS lúc 03:32:49 +07, phát nguồn một lần
03:34:33 +07, có 6 đoạn dịch lưu/xuất SRT, nhưng dừng 03:35:02 +07
trước khi hết nguồn. 133400ms input có cả preroll, không phải thời lượng lời
nói. Hai đoạn cắt “black holes” dịch sai nghĩa; tiếng Việt nghe được chưa xác
nhận. API status trả 0 trong khi DB/export có 6 cue là lỗi riêng, chưa xác định
gây dừng. Capture/login không còn là chốt đang chờ của lượt test này.

Ứng viên RT-STOP-DIAGNOSTICS chỉ thêm warning với mã hữu hạn, loại sự kiện
cuối, cờ complete và số pending chặn ở 4. Không ghi ID/nội dung/audio/URL/
token/exception/traceback. Không đổi event, fail-closed, 2 active/4 pending,
provider/engine, auth, ví hay accounting. Baseline 8 lỗi/2 đạt; sau thêm log,
74 test và 4 subtest đạt, 3 cảnh báo dependency cũ. Chưa CI/deploy ứng viên.
Chỉ test thật tiếp sau khi đưa chẩn đoán lên đúng runtime; không replay mù.

Nguồn chi tiết: `docs/reports/SUBDUB_STOP_DIAGNOSTICS_20261202.md`;
Issue675 và checkpoint PR836 giữ nguyên, không mở tracker trùng.

## Mốc mới nhất — trạng thái và kết quả Giọng nói, 02/12/2026

Bản Web đã xác minh ở lần phát hành trước là PR845, merge/runtime
`e05f3a3410ad5c562016d7c36e51c2eff9569e54`. CI46672201919 và
Web deploy46679003135 đạt; đã kiểm 18 trang, 456 trường hợp, 456 ảnh
thật, nguồn, ba dịch vụ, health và tài nguyên công khai 8+8+17.
Các dòng STEPS03 “chưa merge/deploy” bên dưới là checkpoint lịch sử.

Ứng viên FLOW04 chỉ thay 24 hàng từ điển, gồm 71 giá trị Việt/Anh/Trung
trong hướng dẫn, trạng thái, báo giá và thông tin kết quả. Riêng
`voiceUi.library.state.guarded` tiếng Trung giữ `暂不可用`.
Đảo 24 hàng về chữ cũ khôi phục toàn bộ nguồn LF đúng BASE. Không
sửa renderer, API, quyền, biểu mẫu, giá, theo dõi, file, backend, ví
hay motion. Giá chưa biết không thành 0; xử lý xong không tự có tệp;
tệp có không tự được tải hoặc bàn giao; nội dung khách giữ nguyên.

Đã đo raw primary trên BASE: 75 ca, gồm 71 lỗi đúng câu chữ và 4 đạt
(ba ca bảo vệ + một câu Trung giữ nguyên), 7525.618ms. Sau đổi câu,
nhóm 4 tệp JavaScript đạt 145/145 trong 8365.5386ms; nhóm 16 tệp hồi
quy đạt 882/882 trong 67627.3746ms; nhóm 3 tệp Python đạt 47 trong
73.31s. Không cộng số đo checkpoint trước vào ứng viên này.
Native thật tại checkpoint08ee30e3 đạt6nhóm/18ca/24quan sát/18PNG,
VI/EN/ZH ×390×844/1440×900, có bấm anchor thật;18PNG đã kiểm hash
và3ảnh đã xem. Không lỗi/ngoài phạm vi; host tạm dừng exit0,
register1/login3/locale2/logout0 khớp hai phía,5hash nguồn giữ.
Chỉ2key tới tự nhiên phủnative,22key giữunit-only. CI/merge/deploy
FLOW04 còn mở; chưa ghi ứng viên đã phục vụ khách.

Phiếu kiểm: `KIEM-THU/PHIEN-VOICE-FLOW-NATURAL-20261202.md`,
cùng Issue689. Auth/race/AX/thiết bị/Safari/offline/production có
đăng nhập và motion vẫn có gate riêng.

## SubDub capture/admission — checkpoint 02/12/2026

SSH chỉ đọc lúc 01:09:44 +07 xác minh Web `ff511cfe`, Bot `6ee5eda3`,
worker `917155b1`; source sạch, ba dịch vụ active/running, NRestarts 0,
hai health hợp lệ. Web PR846 đã phát hành; các mục “candidate/chưa phát
hành Web” ở dưới là lịch sử, không phải trạng thái runtime mới nhất.

Ứng viên capture kế tiếp chỉ sửa Studio: chọn Tab và nhận audio track
trước khi POST cấp phiên/token. Token vẫn hết hạn sau 300 giây ở server;
không tăng TTL hoặc bỏ xác thực. Hủy chọn, thiếu audio hoặc trình duyệt
không hỗ trợ thì không tạo phiên. Admission lỗi phải dừng track đã nhận,
giữ lỗi rõ ràng và cho phép bấm lại. Chờ chọn Tab hiển thị đúng hướng dẫn,
không còn ghi nhầm đang khởi tạo trên server.

Test mới trên baseline: 10 lỗi/1 đạt; ứng viên cùng 12 test readiness đạt
23/23. Source-protection/history 22/22, giữ nguyên fixture/assertion.
Chrome headless cục bộ kiểm bốn trạng thái và track thật được dừng khi
admission từ chối; capture consent/API là fixture, không phải demo live.
0 provider/production/wallet write trong nhóm kiểm này.

Ứng viên này chưa CI/merge/deploy tại lúc ghi checkpoint. Owner đã trả
quyền; Studio được tải lại để hủy init cũ, chưa bấm Start mới. Âm thanh
Việt, chất lượng, latency, export
và LIVE-A/B/C/D chưa nghiệm thu. Không coi bộ test này là LIVE PASS.
Chi tiết: [báo cáo capture](../docs/reports/SUBDUB_CAPTURE_ADMISSION_20261202.md).

## Cập nhật kiểm tra phát hành STEPS03 — PR845

ReadonlySSH ngày01/12 đo Web đang phục vụ
`d1e8d017958423c28102a486482ba36bad2a8902` (bảnSubdub trênmain),
Web/Bot/nginx active+running. Nhánh Voice đã ghép giữ nguyên bản đó;
11câu hướng dẫn mới chưa merge/deploy. Các mốc363ec327 bên dưới là
bằng chứng lần phát hành Library02 trước, không ghi đè runtime mới.

CI46664462789 tại HEADf588bdd6 thất bại13m04s ở testFBC Python cũ:
memohelper STEPS03 vi phạm no-op objectidentity. Test cũ giữ nguyên;
Antigravity ExtraHigh trả đúng1dòng helper và1testmới. RED5fail/3pass
5.57s, sau sửa8tệpPython106PASS70.22s. Không đổi ứng dụng, không
rerunNode/native không đổi, không lấy101Python cũ làm bằng chứng
criterion thiếu này. Tester bổ sung `CI_NOOP_BOUNDED_REVIEW_PASS`;
metadata/provenance và CI mới/artefact/merge/Webdeploy vẫn có gate riêng.
Chức năng/quyền/âm lượng/consent/provider/ví/data không đổi.

## Mốc hiện hành 01/12/2026 — Library02 đã giao, hướng dẫn biểu mẫu đang kiểm

Library02 đã phát hành bằng PR844: merge/runtime
`363ec327e1fd409cd43576add658b52acb5da5c5`, CI46614298606 có bằng
chứng18trang/456trường hợp/456ảnh thật, Web46620932284 thành công.
Đã đối chiếu mã nguồn, ba dịch vụ, health và tài nguyên công khai
8trực tiếp+8có phiên bản+17cache khớp. Receipt Issue689/comment
7303916474; các dòng Library02 “đang kiểm/chưa phát hành” bên dưới
được giữ như lịch sử, không còn là trạng thái phục vụ hiện tại.

Đợt `VOICE-NATURAL-STEPS-03` chỉ thay11dòng/33giá trị Việt/Anh/Trung
cho hướng dẫn biểu mẫu, bộ đếm, thêm giọng và chờ bản chép lời.
Hàng `form.draftNote` giữ nguyên. Không đổi form/action/quyền/tải mẫu/
đếm từ/giới hạn/báo giá/API/auth/CSS/motion/backend/provider/ví.
Ngoài11hàng đảo về toànBASE LF chính xác; nguồn mới SHA256
`72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de`.

Đã đo primary RED18lỗi chữ/3bảo vệ đạt→21đạt; cụm22tệp JavaScript
634/634đạt,0bỏqua,53677.3163ms. Cụm11tệp Python101đạt,97.87s.
Ba lỗi STT cũ thiếu dependency kiểm thử đã sửa bằng đúng1dòng
Antigravity; cả27ca STT nay đạt. Một lỗi bảo vệ source test-only
còn sai sau2lượt Antigravity được Codex Sol xhigh sửa đúng1dòng;
không dùng quyền này để sửa phần ứng dụng hoặc tệp khác.

Giao diện thật STEPS03 trên nguồnfbb8f62a đã đạt24ca/78quan sát chữ/
24PNG ởVI/EN/ZH×390×844/1440×900. Tất cả ca ngay lần đầu ở lượt
đạt;0lỗi trang/console/requestngoàiphạmvi/hostblock,hostexit0.
POSTthật register1/login3/locale2/logout0/khác0 khớpNodevàhost.
ChínkeythayđổivàdraftNotegiữđượckiểmnative;guarded/processingNote
unit-only,khôngépbackendđểđủnhánh. Metadata/provenance/Tester cuối/
CI/merge/deploy đợt này còn mở.
Không nhầm kết quả kiểm trên máy với đã lên web. Toàn goal ACTIVE;
Motion cuối; provider/wallet/production-data writes0.

## SubDub realtime — pipeline candidate 01/12/2026, chưa phát hành Web

Bot PR1477 đã CI/merge/deploy tại `6ee5eda3`; Web production của chat hướng dẫn
giọng hiện tại `e05f3a34`. Bản Web realtime mới vẫn đang kiểm chứng, không coi
Bot health hoặc phụ đề đã có từ lượt cũ là nghiệm thu bản mới.

Candidate giữ auth/token/owner và canonical provider/giọng/giá. Session mới nhận
URL streaming opt-in: phụ đề không chờ TTS, tối đa hai đoạn chạy cùng lúc và bốn
đoạn outstanding; âm thanh/commit vẫn đúng thứ tự. Stop hủy xử lý trước chốt phiên;
lỗi hoặc quá tải dừng rõ ràng, không tự retry trả phí và không ACK thành công giả.

Nhóm kiểm đã đồng bộ main; PR846 đang qua CI. Hai ca reconnect bổ sung sau
push đã tái hiện rồi sửa: replay caption buffered sai thứ tự và lỗi receive cũ
hủy nhầm successor. Số đo mới nhất nằm trong báo cáo; Web deploy/video thật còn mở.
Chi tiết, lệnh đo và tester:
[SubDub realtime pipeline](../docs/reports/SUBDUB_REALTIME_STREAM_PIPELINE_20261201.md).
Không thay đổi các lane batch, engine sản phẩm, công thức ví/giá, ENV hoặc secrets.

## Mốc hiện hành 01/12/2026 — PR843 đã giao, Library02 đang kiểm

Tám hướng dẫn chọn giọng/tốc độ/âm lượng/mẫu/chép lời của VNG01 đã
phát hành: PR843 merge `32ae94bb`, CI46569221475 với bằng chứng thật
18 trang/456 trường hợp/456 ảnh; lượt phát hành Web46596100170 đạt.
Mã đang phục vụ và tài nguyên công khai8+8+17 khớp; receipt cùng
Issue689/comment7290427857 đã đọc lại21447 ký tự, PR body5469 ký tự.
Các dòng VNG01 “chưa phát hành” bên dưới là lịch sử, không ghi đè mốc này.

Đợt đang làm `VOICE-NATURAL-LIBRARY-02` chỉ sửa tám câu thư viện giọng/
kết quả, không đổi chức năng. Cụm raw-source55 và bundle16 đã đạt;
Chrome local12 trang/24 quan sát chữ/18 ảnh đã đạt có giới hạn.
Bốn khóa khác chỉ có bằng chứng unit, không giả dữ liệu để ép kiểm
native. Hồi quy JS11/Node cũ263/Python65 đã đạt; metadata/CI/phát hành
Library02 còn mở; không
coi đây là đã lên web hay mọi auth/locale/AX/motion đều xong.
Không bật engine/provider hay đổi ví/dữ liệu. Toàn goal ACTIVE; Motion cuối.

## Mốc hiện hành mới nhất01/12/2026 — đã giao PR842

Phần chuyển về đăng nhập khi phiên ở tab bản nháp đã kết thúc đã được
phát hành trong phạm vi đã kiểm: PR842 merge/runtime`1d42e089`,
CI46524563841 có bằng chứng thực18trang/456bản ghi/456ảnh đạt;
Web-onlydeploy46548574647, runtime7hash/3dịch vụ/health và tài nguyên
8+8+17khớp. Không đồng nghĩa mọi tình huống đăng nhập đã đạt trên web
production có tài khoản. Chi tiết tại Issue689/comment7289759213.
Các mục pending phát hành PR842 bên dưới là lịch sử trước giao hàng.

Đợt kế tiếp `VOICE-NATURAL-GUIDANCE-01` chỉ làm tám lời hướng dẫn sẵn
có trong Giọng nói ở VI/EN/ZH; không thêm chức năng hoặc thay lựa chọn,
quyền sử dụng mẫu/đồng ý/giới hạn. Sáu câu đề xuấtR1 và hai câu sửaR2
đã đọc, ứng dụng đã đổi đúng8dòng. Test nguồn thật BASE3đạt/12lỗi chữ
đã lên15đạt; cụm81ca78đạt/3lỗi STT VM nền,0lỗi mới. i18n16đạt,
history11Node/16Pythonđạt. Test/helper/câu chữ do Antigravity soạn,
Root ghép nguyên và kiểm. Giao diện24ca/60help/24PNGđãđạttrên9ca07c85,
5hash nguồn giữ/0lỗi/hostSTOP0;phát hành còn mở. Đây không phải kiểm
production có tài khoản hay toànlocale/AX/motion; nhãnfilepicker của
Chrome còn theo ngôn ngữ máy trongEN/ZH. Không bật dịch vụ xử lý.
PhụlụcsauCIđầu:3oldDocumentdictcomparatorskhôngchấpnhậnepoch8câu
mớinêncổngdừng.4testhelperđãbổsungfiniteinversechỉđầuvàolịchsử;
137JS/77Pyđạt0lỗi/0skip,mọipin/fixture/assertioncũgiữ,app/nativekhông
đổi. CùngPR843chờCInewHEAD/triểnkhai,khôngphảiđãlênproduction.

## Trạng thái hiện hành 01/12/2026 — phiên cũ ở thư viện bản nháp

Các dòng VSP “chưa phát hành/runtime PR840” bên dưới là lịch sử trước
phát hành, không phải trạng thái hiện tại. PR841 đã merge/runtime
`d987a9f8817bdf77991a1fa06f10d710b433ae4f`, tree `cbf41d03`.
CI `46493948101` đạt cả hai job; artifact thực có18trang/456bản ghi/
456PNG đã kiểm hash. Deploy chỉ-Web `46499526611` thành công, source/
service/health/assets đã có receipt riêng trên Issue689. Không gán
bằng chứng đó cho bản sửa phiên mới hoặc toàn bộ mục tiêu.

Đợt hiện tại `AUTH-WORKSPACE-STALE-SESSION-01`, nhánh
`codex/workspace-session-handoff-20261201`, bắt đầu từ main `d987a9f8`:

- Quan sát Workspace trước sửa: sau đăng xuất native ở tab khác, refresh
  nhận401, danh sách bị xóa và không có thông báo thành công mới nhưng
  giao diện còn giữ cờ đăng nhập cũ; cần đưa khách về đăng nhập sau khi
  máy chủ xác minh lại phiên. Không tự suy hết phiên từ một lỗi danh sách.
- Quan sát Voice riêng đã đạt có giới hạn: khi phiên hợp lệ, refresh giữ
  nguyên nội dung/tốc độ/âm lượng cùng document; sau native logout và
  auth/me401, nội dung/tên cũ hết, form khóa, tốc độ1.0/âm lượng100.
  Hai PNG390×844 đã kiểm byte/hash/xem; hostSTOP0/0lỗi, authPOST1mỗi
  loại/POSTkhác0. Không chạy lại quan sát đã giữ.
- Test mới Antigravity đã có BASE RED:25ca,7đạt/18lỗi thiếu bước đọc lại
  phiên, exit1,278.5354ms; không lỗi thiết lập/skip/hang. Bản sửa ứng
  dụng R2 đã tích hợp đúng2đoạn, chỉ40dòng thêm/1dòng thay trong một
  hàm; **GREEN25/25**,exit0,294.7405ms. Đảo2đoạn trả lại nguồn BASE.
  Kiểm tra riêng runtime thiếu AbortController trả failed/0GET/0timer/
  0navigation; không có nhánh đọc không giới hạn.
- Hồi quy liên quan trước sửa:79Node đạt; Python66đạt/2lỗi nền cũ
  (VM renderer thiếu featureCatalogText, kỳ vọng chuỗi Dashboard cũ).
  Sau sửa:75Nodeđạt/4lệch lịch sử,Python60đạt/8lỗi (2cũ+6lệch lịch sử).
  Bộ so sánh toàn nguồn cũ cần adapter hữu hạn cho đúng2đoạn mới, không
  thay fixture/kỳ vọng hoặc app đã GREEN. Adapter đã khôi phục: kết quả
  mới nhất từngcase80Node/122Python đạt trong phạm vi lịch sử; chỉ chạy
  lại haioldaliasfile cần bọc đọc nguồn (31Node/32Python), không cộng
  lượt chạy thành sốcase mới. Native đãđạt mộtVI390×844 trên42b43c65:
  drafts200→native logout→drafts401/auth401→login thật đúnglang/next,
  passwordrỗng/nooldactor/nofalse-success;2PNG/5hash/hostSTOP0/0lỗi.
  ChưaCI/phát hành đợt này, không dùng nativehẹp thànhfullauth.
  Không sửa renderer/Dashboard ngoài phạm vi để đổi tổng số.

Spec `docs/superpowers/specs/2026-12-01-workspace-current401-handoff.md`.
Giữ nguyên backend auth/CSRF, Bot/engine/provider/ví/PayOS/ENV/dữ liệu
thật. Full auth/races/expiry/device/Safari/offline/AX/signed production
và Motion LAST vẫn mở; không coi HTTP200 hoặc deploy là đầu ra thật.

> **Số đo bổ sung sau đề xuất VSP:** Sáu góc nhìn Chrome localhost `VI/EN/ZH × tts/saved` đã đạt trên candidate `644fd1c9`, nhãn/ARIA và thao tác thật đúng,6PNG được kiểm/3hostSTOP0/0lỗi. History71Node/51Python đạt sau adapter hữu hạn, không thay kỳ vọng cũ. Mã ứng dụng vẫn đúng6dòng Antigravity;9ca mới đạt, nhóm66Voice giữ63đạt/3lỗi STT nền tương đương. Không lặp SDFL6.
>
> Phần native đang chờ trong checkpoint cũ bên dưới nay là lịch sử. Candidate VSP chưa phát hành: metadata/prepush/provenance/CI/PR/merge/deploy/biên nhận còn chờ; runtime phục vụ khách vẫn PR840 `c87640a6`, signed production chưa kiểm. Root chỉ cập nhật báo cáo theo số đo, không viết thêm logic ứng dụng/test/helper.

## Cập nhật vận hành 30/11/2026 — `VOICE-SPEED-PRESET-LOCALE-01` (nhánh cục bộ `codex/voice-speed-preset-locale-20261130`, `VSP-OPERATIONS R1`)

> **Lưu ý lịch sử:** Toàn bộ lịch sử cũ bên dưới được giữ nguyên theo mốc thời gian trước đó; mọi dòng cũ ghi PR #840 còn "chờ" **không còn là trạng thái hiện hành** vì PR #840 đã giao và đang giữ runtime (`c87640a6`).

### 1. Nhu cầu khách hàng & phạm vi sửa cục bộ (Issue #689, comment `7284086417`, 3585 ký tự)
- **Bối cảnh vận hành:** Trên luồng tạo giọng đọc `voice_tts` (alias `/voice/create` -> `/voice/tts`), khách hàng dùng giao diện VI/EN/ZH cần danh sách gợi ý tốc độ đọc (`select[data-portal-field-preset="speed"]`) hiển thị đúng ngôn ngữ VI/EN/ZH thay vì rơi về nhãn tiếng Việt `"Chậm (0,85×)"` trên EN/ZH.
- **Khớp từ điển công khai:** `static/portal/portal-i18n.js` vốn đã có sẵn đủ **9 mục** `voiceUi.option.speed.*` (`0.85`, `1.0`, `1.2` × VI/EN/ZH); nguyên nhân chỉ là khóa tương đối `option.speed.*` ở metadata Voice chưa được gắn tiền tố `voiceUi.*` khi qua adapter.
- **Phạm vi sửa (`static/portal/portal.js`, +6 dòng trong Voice adapter `20 -> 26` dòng của `renderFormCard`):** chỉ ánh xạ đúng **3 khóa tương đối hữu hạn** `option.speed.0.85`, `option.speed.1.0`, `option.speed.1.2` trên `field.name === "speed"` sang `voiceUi.*` trong các object mới (`presets`). Không đổi giá trị/thứ tự `["0.85","1.0","1.2"]`, `min 0.1`/`max 2`/`step 0.05`, `volume 0`, `safeText`/chữ ký generic renderer, từ điển, action, draft, route, auth hay API; các preset ngoài `speed`, khóa lạ, dạng tuple/số/chuỗi và preset đã đủ tiền tố giữ nguyên.

### 2. Ranh giới đo cục bộ RED/GREEN & trạng thái giao nhận
- **Test mới (`tests/voice-speed-preset-locale.test.mjs`, 229 dòng):** trên BASE `c87640a6` cho RED **`9 cases = 3 PASS / 6 caption FAIL / 0 skip`** (`998.078ms`, exit 1); trên ứng viên commit cục bộ **`644fd1c9d73807c9092c525fc5e1363fe921dd4d`** (`tree 52099156f7958a35f521fbe5c9f1aea52ba79cf2`, 2 tệp sạch, `node --check static/portal/portal.js` exit 0) đạt **`9/9 PASS`** trong lô 7 tệp Node bị ảnh hưởng (**`66 = 63 PASS / 3 FAIL / 0 skip`**, `1361.0542ms`, exit 1).
- **Công bố trung thực 3 FAIL nền cũ:** 3 ca FAIL không phải lỗi mới mà là lỗi cũ có sẵn trong `tests/voice-stt-form-presentation.test.mjs` (`"STT empty results describe a transcript, not a missing audio output"` cho `vi/en/zh`, `ReferenceError: normalizePath is not defined` ở VM fixture cũ). Chạy lại bất biến trên BASE (`c87640a6` cho `static/portal/portal.js`, `140.2459ms`, exit 1) cho **`27 = 24 PASS / 3 FAIL giống hệt / 0 lỗi mới`**; không gọi lô 66 là toàn xanh và không sửa fixture ngoài phạm vi.
- **Trạng thái chờ (Pending):** đề xuất native helper cho caption tốc độ vẫn đang chạy (**chưa có bằng chứng native caption mới**); commit `644fd1c9` **chưa push, chưa PR, chưa chạy CI, chưa merge, chưa deploy mới** (spec dự kiến `docs/superpowers/specs/2026-11-30-voice-speed-preset-locale.md` chưa tạo).

### 3. Mốc đã giao trước đó & phần giữ MỞ (OPEN)
- **PR #840 đã giao & đang giữ runtime (`574e9f6b` -> merge/runtime `c87640a6`, tree `34e64d77`, 22 tệp):** app chỉ sửa 2 khối `integration.js` (`+10/-5`); CI `46435311598` SUCCESS (2 jobs / 18 trang / 456 bản ghi & hash PNG); Web deploy `46442156577` là đợt triển khai/khởi động lại thực chỉ-Web (`toanaas-web.service`, `toanaas-bot.service`, `nginx.service` hoạt động; kiểm tra chỉ-đọc sau deploy 7 hash/health/cache khớp, không phải signed UI LIVE; receipt Issue #689 comment `7278444064`, PR #840 comment `7282790696`).
- **SDFL (`AUTH-WORKSPACE-SAVED-DRAFT-LOCALE-01`) giữ 6 dòng cục bộ, không chạy lại:** đo trên `574e9f6b` qua 2 temporary local hosts (`server.exitCode=0`, 0 chặn biên), `EN 3 PASS` + `ZH 3 PASS` cho `AC1 NATIVE_SAVE_PERSISTED`, `AC2 NATIVE_RESUME_EXACT`, `AC3 PERSISTED_AFTER_DOCUMENT_RELOAD` (4 PNG chỉ là bằng chứng phụ, không thay AC3; `VI 3 PASSED_HELD`; có 2 helper cục bộ ngoài repo 28/188 dòng, không đổi file app, không deploy mới; receipt `SDFL-NATIVE-SIX-20261130` tại Issue #689 comment `7278444064`).
- **Mở (OPEN) & khóa an toàn:** toàn locale rộng hơn, full auth/races/401/canonical ordering, full AX, responsive/thiết bị, Safari, offline, signed prod, `R217-03` (`SOURCE_GREEN_RUNTIME_OPEN`/`W3OPEN`) và **Motion LAST** giữ MỞ. Không đổi Bot/engine/provider/ví/PayOS/ENV/backend/workflow/dữ liệu thật (`PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`, `PRODUCTION_DATA_WRITES=0`).


## Điểm kiểm chứng `AUTH-WORKSPACE-SAVED-DRAFT-01` (nhánh `codex/workspace-draft-native-alias-20261130`, chưa phát hành)

- **Phạm vi & đối chiếu mã nguồn**: Issue `689` (comment `7278444064`), repo `manhtoangreensky-wq/toan-aas-standalone`, BASE `0855b7ca7840a4420fd437397a00bba804092ff8`, candidate nội bộ `3ac2577817401fa4a330437d226b4407768e18d8` (tree `632f6f39673d9fae71dd6fb3a553afba03419533`). Giữ nguyên bằng chứng WDR/WLE cũ và toàn bộ lịch sử bên dưới.
- **Lỗi thực tế & nguyên nhân gốc**: Trên giao diện VI `390x844` (light / reduced motion) tại `/voice/tts`, người dùng nhập 4 trường hợp lệ (giọng nam, tốc độ `0.85`, âm lượng `0`, kịch bản Unicode có xuống dòng) và bấm Lưu nhưng ghi nhận `0 POST` bản nháp sau 12s (0 lỗi page/console/host, STOP `0`). Nguyên nhân gốc: catalog khai báo `voice_tts.route = "/voice/create"` trong khi form native chạy ở `/voice/tts`; `workspaceDraftFeatureForRoute` chỉ khớp route tuyệt đối nên Lưu không tìm thấy feature, còn DTO `Resume` trả khóa RAM alias `/voice/create` thay vì khóa form chính `/voice/tts`.
- **Sửa tối giản (Web-only, không đổi backend/UI copy)**: Chỉ sửa 2 khối trong `static/portal/integration.js` (`+10/-5` dòng): (1) giữ ưu tiên khớp route catalog tuyệt đối, chỉ fallback qua `FEATURE_BY_PATH` đóng sẵn khi `web_workspace_draft_supported === true` và đạt regex khóa; (2) chỉ ánh xạ `Resume` của `voice_tts` từ `/voice/create` sang `/voice/tts` cho khôi phục/lịch sử/merge, giữ nguyên mọi DTO/route khác. Không đổi backend, auth, CSRF, API, provider, ví/thanh toán, Bot, engine, ENV, workflow hay chữ giao diện khách hàng; không tuyên bố bản nháp đồng bộ Bot chuẩn.
- **Kiểm chứng ứng dụng & native cục bộ**:
  - Batch JS ảnh hưởng: **72 PASS / 0 FAIL / 0 SKIP** (`exit 0`, `1630.5458 ms`) gồm 15 case mới (BASE `11 PASS / 4 FAIL` hành vi thật, sau vá `15 PASS`) + 26 đọc WDR + 31 draft/navigation hiện có (test cap 280 dòng sau khi Root bỏ 2 dòng trống).
  - Native Chrome VI `390x844` (light/reduced): **3 AC PASS**, terminal `0` — AC1 (`Save` từ UI tạo `1 POST`, thẻ Web-owned DB hiện `id` mới); AC2 (`Resume` UI `GET` chi tiết 1 khôi phục đủ Unicode/xuống dòng/nam/`0.85`/`0` vào đúng `/voice/tts`); AC3 (hard reload xóa RAM/mặc định, cùng tài khoản không xóa storage, danh sách server còn thẻ và `Resume` `GET` chi tiết 2 khôi phục nguyên giá trị). Tổng mạng: `1 POST + 2 GET`; `0` gọi provider/quote/confirm/PATCH/archive/attach/Bot/ví/dữ liệu thật.
  - Giới hạn ảnh chụp: 2 PNG (`38834` bytes/ảnh, SHA-256 `baf1e36a6d4b8b0b7e6812b06a5dd371d80eaa3574ea881794ceab22d1173c55`) trùng hash vì cùng chụp form cuối (đã xem đại diện + kiểm chữ ký/hash; không chứng minh 2 góc nhìn khác nhau, độ tương phản hay motion).
- **Hồi quy tách biệt (`LATEST_BEFORE_DISPATCH`, không cộng vào 72 case app)**:
  - Node ảnh hưởng (5 file): **380 PASS / 0 FAIL / 0 SKIP** (`exit 0`, `2868.8613 ms`; không chạy lại ở bước cuối).
  - Python ảnh hưởng (5 file, AG Python R2 sửa 1 tín hiệu thay thế trạng thái chờ R2 trước đó sau R1 `229 PASS / 54 FAIL` do 1 lỗi `BASE_NOOP_FALSE_SIGNAL`): **283 PASS / 0 FAIL** (`exit 0`, `11.14s`). Không chạy lại app/native/Node sau lần Python R2 này.
- **Trạng thái phát hành & phần LỆCH / NOT_RUN / OPEN**: Chưa push, chưa PR, chưa CI, chưa merge, chưa deploy cho candidate `3ac25778`; cần hoàn tất spec/vận hành/chức năng gốc-hiện tại, Tester, metadata/provenance, 1 PR, CI + artifacts, merge, deploy Web-only và biên nhận runtime. Runtime đã triển khai gần nhất chỉ là **`c9200c31`** (PR838; PR839 `DOCS_ONLY` đã merge tại `0855b7ca` không deploy/restart mới). `SIGNED_UI_LIVE: NOT_TESTED`; toàn mục tiêu vẫn `ACTIVE` (`R21703`, `SOURCE_GREEN_RUNTIME_OPEN`, `W3 OPEN`, `Motion LAST`); bản nháp EN/ZH, full auth, race, 401, Safari, full AX, responsive, offline cache, provider output và motion vẫn `OPEN`.

> **Mốc cập nhật vận hành — 30/11/2026 (`WORKSPACE-LOCALE-EVIDENCE-DOCS-01`, `DOCS_ONLY`)**: giữ nguyên toàn bộ lịch sử bên dưới; các đoạn chờ cũ chỉ là ngữ cảnh lịch sử đối với đúng những hạng mục đã bàn giao dưới đây.

- **WDR đã bàn giao trên runtime thật (`PR #838`)**: hợp nhất từ HEAD `7b3818e9eb87bd2700887c3681bf1c1acff94ddc` về runtime `c9200c31a98ab3d6e1410b7d082701cb43be683c` (tree `7c2201979dc1f5da4d41accfd037eb3326a358bb`); gồm `21` tệp (phạm vi app chỉ `3` khối caller + `36` dòng trong `static/portal/integration.js` và `26` unit test app mới; không đổi helper dùng chung, API, retry, auth, CSS, locale, backend, ví, Bot, route-engine, provider, ENV hay workflow).
- **Xác minh CI, deploy Web-only, tài sản & biên nhận WDR**: CI cuối `46406762781` đạt cả 2 job (`18` trang trình duyệt, `456/456` bản ghi auth, `456` PNG, artifact `15373154745` / `15375345724`); deploy `46412844593` `SUCCESS` từ `88e3a630` (khớp `7` hash nguồn trên VPS, chỉ restart Web, Web/Bot/nginx hoạt động, health hợp lệ, tài sản công khai `8` direct / `8` versioned / `17` cache khớp); biên nhận trên Issue `#689` (`7272883952`) và `PR #838` (`7277709561`; thân PR ghi `4` mục đã kiểm, `1` mục signed production còn mở).
- **Bằng chứng mới có giới hạn cho bản nháp RAM EN/ZH của Voice & Music (không thêm thay đổi ứng dụng)**: chạy trên cùng mã `7b3818e9eb87bd2700887c3681bf1c1acff94ddc` tại localhost cô lập (`Chrome 390x844`, Issue `#689` comment `7275406471`), ghi nhận đúng **12 dòng AC mới** (`Music EN/ZH` × `3` AC nền tối; `Voice EN/ZH` × `3` AC nền sáng; `16` PNG gồm `8` sản phẩm + `8` auth scaffold, xem mắt `4` ảnh đại diện). Tài khoản QA dùng một lần ghi preference tạm qua CSRF chuẩn và đọc lại locale hồ sơ/từ điển/`html lang`/URL (URL lang không đứng một mình làm bằng chứng) xác minh: tách nháp RAM theo sản phẩm, reload xóa RAM về mặc định, đăng xuất UI sang tài khoản B không rò dữ liệu A và không gọi save/estimate/confirm/provider.
- **LỆCH & giới hạn giữ mở**: **`SIGNED_WORKSPACE_PRODUCTION = NOT_TESTED`** (bằng chứng byte/source/HTTP/CI/deploy không thay cho kiểm thử đọc lỗi đã đăng nhập trên production thật); ảnh chỉ chứng minh identity/locale/RAM (không chứng minh contrast/AX/motion; ảnh Voice EN đang chuyển khung); scaffold auth bootstrap VI không phải full auth EN/ZH; vẫn mở mục tiêu tổng thể (`R21703 SOURCE_GREEN_RUNTIME_OPEN`, `W3 OPEN`, `Motion LAST`, server-saved draft, expiry/401, session/route races, Safari/thiết bị thật/provider).
- **Trạng thái đợt tài liệu hiện tại (`codex/workspace-locale-evidence-20261130`)**: `DOCS_ONLY` từ `BASE c9200c31a98ab3d6e1410b7d082701cb43be683c`; không đổi code/test/workflow, không deploy/restart mới, không làm thay đổi runtime Web `c9200c31a98ab3d6e1410b7d082701cb43be683c`; chưa có CI/merge cho nhánh tài liệu này (`verify = NOT_RUN`).

---

## Điểm kiểm tra WDR-OPS R1 (30/11/2026) — Sửa phản hồi đọc danh sách bản nháp

- **Mốc mã nguồn & hợp đồng:** Kho `manhtoangreensky-wq/toan-aas-standalone`, nhánh `codex/workspace-current-read-feedback-20261130`, `BASE` `a1f62392024f1d567c80e2e82efd778c2d27ccb8`, candidate `a98cd6a03a6e642861caeeff13d1ab3b1dc5f4b2` (tree `e35ba6463cb551d843fda72196f5f6cff232227a`), Issue `689` (comment `7272883952`).
- **Thay đổi hành vi người dùng thấy được:** Khi lần đọc danh sách bản nháp hiện tại thất bại (kể cả sau khi hết `3` lần thử lại GET, tổng `4` lần gọi mạng), giao diện chỉ hiển thị thẻ lỗi và không phát thông báo thành công sai lệch (`falseSuccess = false`, danh sách toast trước khi thử lại rỗng). Trạng thái rỗng hợp lệ (`ready-empty`) và cơ chế thử lại (`retry`) không thay đổi; bấm thử lại vẫn đọc thành công bình thường.
- **Nguyên nhân gốc & cơ chế sửa:** Hàm `hydrateWorkspaceDrafts` trả về mảng rỗng `[]` cho cả ba trường hợp: dữ liệu rỗng hợp lệ (`ready-empty`), đọc thất bại (`failed`) và phản hồi cũ (`stale`), trong khi các caller thao tác trước đây luôn hiển thị thông báo thành công sau `await`. Bản vá giữ nguyên hàm `hydrateWorkspaceDrafts`, kiểu trả về `[]` và các luồng khác; trước `await` ghi nhận request epoch kế tiếp, session epoch và đường dẫn hiện tại, sau `await` chỉ cho phép báo thành công khi `workspaceDraftRequestIsCurrent === true` và `workspaceDraftReadState === "ready"`.
- **Phạm vi caller & tệp được bảo vệ:** Chỉ thêm `36` dòng tại đúng `3` khối caller trong `static/portal/integration.js`, bao phủ `4` thao tác gồm lọc (`filter`), xóa lọc (`filter-clear`), chuyển trang (`page`) và làm mới (`refresh`). Không sửa `app.py`, `copyfast_*.py`, `billing`, `templates`, `workflow`, `auth`, `portal.js`, `portal-i18n.js`, CSS, API, retry, nội dung chữ, backend, provider hay ví.
- **Bằng chứng đo đạc cục bộ có giới hạn (candidate `a98cd6a0`):**
  - Tệp kiểm thử mới `tests/workspace-draft-current-feedback.test.mjs` có `26` kịch bản thực thi cho `4` thao tác (`filter`, `filter-clear`, `page`, `refresh`): trên `BASE` thoát mã `1` (`26` tổng: `5` đạt, `21` lỗi đều do phát thông báo thành công sai, `0` lỗi thiết lập hay cú pháp); trên candidate thoát mã `0` (`26` đạt, `0` lỗi).
  - Bốn tệp kiểm thử Node hiện có thoát mã `0` (`31` đạt, `0` lỗi), nâng tổng cộng lên `57` kịch bản Node duy nhất đạt chuẩn. Kiểm tra cú pháp (`node --check` cho `static/portal/integration.js` và tệp kiểm thử) và `git diff --check` đều thoát mã `0`; khi đảo `3` đoạn sửa thì khớp từng byte phần còn lại của `BASE`; các tệp được bảo vệ đều không đổi.
  - Kiểm thử trên trình duyệt thật ở môi trường cục bộ (tiếng Việt, khung `390x844`, giao diện tối, giảm chuyển động): trên `BASE` thoát mã `1` với thông báo thành công sai lệch sau khi đọc thất bại (thử lại vẫn đạt); trên candidate thoát mã `0` khi chặn mạng khiến hết `3` lần thử lại GET (tổng `4` lần thử), thẻ lỗi hiển thị, `falseSuccess = false`, danh sách toast trước khi thử lại rỗng, thao tác thử lại thật trên trình duyệt thành công; ghi nhận `4` lỗi request chủ đích, `4` lỗi console dự kiến, `0` lỗi ngoài phạm vi, lỗi trang, lỗi bất ngờ hay chặn host; `2` ảnh PNG trạng thái lỗi (`b2602ace7fd4cffdee2504b9f596f60920ff9fbf49e43dd7460b20a54c370418`) và thử lại (`32f2fc2b97b3ca38256a689c5fcd48bf500b4f8410fa5e65bcb752d9e218c1b3`) đã được xem và đối chiếu hash.
- **Giới hạn mở:** Đo trình duyệt thật mới phủ `1` kịch bản lỗi và thử lại ở thao tác lọc; `26` unit case kiểm tra caller/guard với ranh giới hydrate có kiểm soát, chưa đo race route/session thực tế, phân trang hay thứ tự phản hồi (`2` test thứ tự phản hồi vẫn ở trạng thái `NOT_REACHABLE_BY_FILTER_UI` / `NOT_MEASURED`). Phần chuẩn bị EN/ZH cho Voice/Music là tách biệt và không chứng minh độ phủ; các hạng mục auth rộng hơn, AX, responsive, thiết bị thật, Safari, offline/cache và production có đăng nhập vẫn mở. Mốc `Keyboard 30 / hydration 6` trước đó giữ `PASSED_HELD`; toàn mục tiêu vẫn `ACTIVE` và phần motion để sau cùng.
- **Phân biệt cục bộ và production:** Mọi kết quả trên chỉ là mã nguồn và kiểm thử cục bộ trên candidate `a98cd6a0`, không phải trạng thái production. Hiện chưa có PR mới, chưa chạy CI cho candidate, chưa merge và chưa deploy live; production vẫn chạy bản PR `835` (`88e3a630`), còn nhánh `main` ở `a1f62392` do PR `837` chỉ cập nhật tài liệu. Chỉ gộp `1` PR WDR hoàn chỉnh sau khi qua đủ cổng tiền kiểm, Tester và provenance, chạy CI đúng `HEAD` cuối rồi deploy riêng phần Web kèm biên nhận.

## Cập nhật đã giao — 30/11/2026

- **Trạng thái nghiệm thu (`DELIVERED_BOUNDED`)**: Trên repo `manhtoangreensky-wq/toan-aas-standalone`, PR #835 đã merge và deploy lên Web runtime ở phiên bản `88e3a6305cbf3427bf74f44ae35da65ae9d83e75` (tested HEAD `89d426c9ee5b7b7b6711b65bd906f0642a002b34`). Phần mã ứng dụng chỉ đổi 1 cặp CSS chính xác từ Antigravity 4.0 Extra High (PR còn có phần tài liệu và test); không sửa thêm mã ứng dụng.
- **Phạm vi bất biến**: Không thay đổi auth, provider, ENV, Bot, engine, ví, PayOS hay dữ liệu production. Trạng thái hẹp `DELIVERED_BOUNDED` chỉ thay thế phần trạng thái chờ giao của PR #835 / đợt hiệu chỉnh màu hẹp này, không thay thế các mục chờ khác không liên quan trong lịch sử cũ; toàn bộ lịch sử cũ được giữ nguyên.
- **CI & Web deploy**: CI run `46323499511` thành công cả 2 nhóm (18 trang, 456 bản ghi, 456 hash PNG thực tế). Web deploy run `46327203510` khớp chính xác 8 hash mã nguồn/dịch vụ/health và đối chiếu tài nguyên public `8+8+17`.
- **Kiểm tra sau deploy & biên nhận**: Kiểm tra thực tế sau deploy ghi nhận 8 view, 24 mẫu hover ổn định hoặc Tab focus thật, 8 PNG, 0 lỗi và 0 lượt submit. Biên nhận công khai tại Issue #689 (comment `7263620197`) và PR #835 (comment `7265082303`) khớp đúng `1184` ký tự; 4 checkbox trên PR đã đánh dấu sau khi đọc lại đối chiếu.
- **Đối chiếu kiểm thử cũ & CI recovery**: Kết quả local cũ đã đối chiếu với bản nền trước sửa `04ff62e2` (`167 PASS / 4 FAIL / 3 setup ERROR`) vẫn được giữ nguyên trung thực. Đợt khôi phục CI (`601 Node / 52 Python PASS, 0 FAIL`) chỉ sửa cấu phần test (`test-only`), không sửa mã ứng dụng.
- **Kiểm chứng bổ sung trên localhost (`host0`, không đổi code app)**:
  - **KEYBOARD**: 30 giao diện mới, 462 tên truy cập (`AX names`), 432 lần nhấn Tab, 30 PNG.
  - **HYDRATION**: 6 kịch bản, 18 ô nhập (`inputs`) giữ nguyên focus và vị trí con trỏ (`caret`), 6 PNG.
  - Hai đợt kiểm chứng localhost này không đại diện cho môi trường production có đăng nhập (`signed production`) hay toàn bộ mục tiêu lớn (`full goal`).

## 30/11/2026 — Nhập liệu đã giao; sửa độ rõ chữ Hiện/Ẩn

PR834 đã giao: CI46314959067 đạt18trang/456trạng thái/456ảnh thực,
Web46318351092, runtime04ff62e27584239eb1e9d527f36f9bf825607f7e.
Tám nguồn/dịch vụ/health,8direct/8versioned/17cache khớp;6trang public
VI/EN/ZH,9lời nhắc/9corrections/6ảnh đạt,0errors/unexpected.
ReceiptIssue689/7260121766 vàPR834/7263806276 đọc lại đúng,bốn ôtick.
Các mốc native nhập liệu còn PENDING dưới đây là lịch sử trước giao.

Một rule CSS đang phát hành riêng để chữ Hiện/Ẩn khi rê chuột/focus
trên nền tối không bị tối theo. Native72/72 đạt trên3ngôn ngữ,2theme,
390/1440;minimumdark6.14693 thay3.055997,light5.33245giữ.
Giữ nền/font/geometry/focusring/motion và mọi chức năng.
Antigravity4ExtraHighR1exactpair,0workerfailure;Rootchỉghépcơhọc.

Có bốn kiểm tra native CSS component mới để canh lỗi quay lại; REDhai
darkfails trước ghép, sau ghép4PASS trong167PASS tổng. BốnFAIL và
bafixtureERRORcũ cũng xảy ra tạiBASE,0new;khôngtoànpytestxanh.
Keyboard audit6trang/90controlnames/84Tabsteps/5serverredirects đạt
trong390dark/reduced,chưafullAX/device/Safari/productionauth.
KhôngJS/auth/backend/ENV/Bot/engine/provider/ví/PayOS/datachanges.

## 30/11/2026 — Telegram đã giao; lời nhắc nhập liệu đúng ngôn ngữ

PR833 đã merge và cập nhật riêng Web thành công. CI46291863197 đạt hai
nhóm, 18 trang/456 trạng thái/456 ảnh thực; deploy46312325723, runtime
b232a63284cb85b89123f836e0177cf4d2d2db7e. Tám hash nguồn/dịch vụ/health,
8 tệp trực tiếp/8 có phiên bản/17 cache và ba trang công khai đạt.
Receipt Issue689/7259135886 và PR833/7262955853 đọc lại đúng, bốn ô tick.
Các dòng Telegram PENDING bên dưới là lịch sử trước giao.

Phần đang hoàn thiện chỉ sở hữu ba lời nhắc nhập liệu ở đăng nhập/tạo
tài khoản: thiếu thông tin, địa chỉ thư chưa hợp lệ, mật khẩu quá ngắn.
Trước đây Chrome dùng ngôn ngữ cài đặt trên máy; nay dùng đúng VI/EN/ZH
khách chọn trong Web. Điều kiện nhập, gửi form và xác thực không đổi.

Hai Antigravity 4 Extra High lượt1, năm cặp trong một tệp; 216 giá trị cũ
và thứ tự giữ, sáu mới = 222. Candidate27/27, review không finding.
Chrome thật có chín thông báo/chín lần sửa hợp lệ/12 guard/ba ảnh;
host tạm dừng exit0, không account/session/challenge/factor hay form submit.
Đây không phải đăng nhập thật. Không động Bot/engine/provider/ví/PayOS/
ENV/secret/dữ liệu khách/CSS/motion. Hồi quy/phát hành riêng còn mở.

## 30/11/2026 — MFA đã giao; hoàn thiện lời Telegram nhìn thấy được

PR832 đã giao: CI `46284364909`, Web `46289842938`, runtime
`ace841722e7618420bdd4a063762f35789bb620f`. Receipt Issue689/7258216101
và PR832/7259775900 đọc lại đúng, 4 ô delivery đã tick.
Các dòng MFA còn PENDING bên dưới là lịch sử trước giao.

Ứng viên Telegram chỉ đổi lời khách nhìn thấy: status hết hạn yêu cầu
bắt đầu lại; start chưa cấu hình dùng câu chưa thể đăng nhập bằng
Telegram đã có. Khi start thành công, hướng dẫn mở Telegram/xác nhận/
quay lại; khi complete thành công dùng loginSuccess đã duyệt.
Không đổi cách xác thực hoặc coi start là đã đăng nhập.

Hai Antigravity 4 ExtraHigh R1,9cặp/một tệp,0lỗi worker;210giá trị cũ
và thứ tự giữ,thêm6=216. Candidate d6d4a2a8 đạt42case đúng target,
review độc lập không finding. Lượt Root dùng sai biến nguồn đọc BASE
21/21 bị loại khỏi số candidate; chỉ sửa runner,không sửa ứng dụng hoặc
gọi lại worker và không tính lỗi worker.

Sáu HTTP lỗi/6PNG với api/resumeTelegram/toast thật trích trong login DOM
đã có;0app errors/unexpected,hostexit0,DBtạm0account/session/challenge.
Expiredcookie tổng hợp chỉRAM,kýsecretdummychild;khôngchallenge thật.
Không user-driven popup/Botcallback/real Telegram verification hoặc
production session. Start/completion thành công chỉ boundary doubles.

Unknown resume/missing challenge và hidden pending giữ nguyên.
History9record/9marker dự kiến103Node/102Python,chưa chạy.
Hồi quy/compile/metadata/remote/CI/merge/deploy TG còn PENDING.
Không ENV/secret/Bot/engine/provider/ví/PayOS/productiondata/CSS/motion.
Toàn goal vẫn mở:nativevalidation/lifecycle/draft/race/responsive/AX/
thiết bị/Safari/offline/signed-production;motion cuối.

## 29/11/2026 — Register đã giao; đang hoàn thiện lời xác minh/đăng nhập

PR831 đã giao: CI `46278339100`, Web `46281970042`, runtime
`966d4a2b4d4e6b1bb6b50880152e4c57f114956d`. Receipt Issue689/7256220861
và PR831/7258670638 đọc lại đúng, 4 ô delivery đã tick.
Các ghi chú Register “chưa phát hành” bên dưới là lịch sử trước giao.

Ứng viên MFA chỉ đổi lời hiển thị: bảy lỗi đã biết ở endpoint MFA,
riêng unavailable được dùng thêm tại đăng nhập mật khẩu. Khi chưa thể
xác minh, câu phải nói rõ chưa đăng nhập. Bước yêu cầu mã dùng lời hướng
dẫn có sẵn; hai nhánh thành công dùng câu đúng VI/EN/ZH, không đổi cách
xác thực, quyền, session, request hoặc thông điệp backend.

Hai Antigravity 4 ExtraHigh R1, 10 cặp trong một tệp, 0 lỗi worker;
183 giá trị cũ/thứ tự giữ, thêm27giá trị. Candidate39137968 đã đạt39raw,
review độc lập không finding; Root ghép đúng candidate. Sáu lượt
HTTP/DOM và sáu PNG đã có trên dữ liệu tạm, hai host exit0.

Ba unavailable dùng hàm api/toast thật trong login DOM, không form MFA;
không account/session/factor. Ba password-login dùng form thật, tạo
3account/3session DBtạm, 0factor; toast đúng trước yêu cầu dashboard bị
chặn chủ động. Chưa kiểm trang đích đã đăng nhập hoặc yếu tố MFA thật.

History10record/10marker dự kiến114Node/113Python, chưa chạy.
Hồi quy/compile/metadata/remote/CI/merge/deploy MFA còn PENDING.
Không production auth, ENV/MFA settings/enrollment, dữ liệu khách,
Bot/engine/provider/ví/PayOS/CSS/motion. Toàn goal vẫn mở, motion cuối.

## 29/11/2026 — Đăng nhập sai đã giao; hoàn thiện lời tạo tài khoản

PR830 đã giao: kiểm46263522523,cập nhật Web46266837549,bản chạy
`7fc8e31a686d007b607f2e6ffce28c0a024872c3`. Hai nhóm đạt,456 ảnh
thật đã đối chiếu; nguồn/dịch vụ/tệp công khai khớp. Ba trang đăng
nhập VI/EN/ZH xem chỉ-đọc đạt; không thử mật khẩu trên production.
Receipt Issue689/7254875478 và PR830/7256497713 đã đọc lại.

Ứng viên kế tiếp chỉ sửa lời tạo tài khoản. Lỗi địa chỉ chưa hợp lệ
đã đo bằng HTTP thật ở cả ba giao diện; nay dùng câu đúng ngôn ngữ,
không hiện “Email không hợp lệ” ở EN/ZH hoặc từ Email ở VI.
Phản hồi thành công dùng lại lời có điều kiện sẵn có, không đưa câu
mailbox/adapter ra cho khách. Không đổi phản hồi gốc của máy chủ.

Một Antigravity R1,năm cặp,một tệp,ba khóa mới;180giá trị cũ giữ.
12 bài API/handler và sáu lượt HTTP thực/6ảnh trong dữ liệu tạm đã
đạt; ba tài khoản thử được tạo,không cấp cookie đăng nhập. Xóa mật
khẩu/mở nút/clear draft và điều hướng giữ. Chưa phát hành ứng viên.
Không backend,quyền,ENV,Bot/engine/provider/ví/PayOS/dữ liệu khách.

## 29/11/2026 — Bản câu chữ đã giao, tiếp tục thông báo đăng nhập sai

PR #829 đã giao: kiểm `46254880947`, cập nhật Web `46258413504`,
bản chạy `3decca55d105169a50e2094393075dabfb7a5f05`.
Hai nhóm kiểm đạt; 18 trang, 456 bản ghi và 456 ảnh thật được đối chiếu.
Sau cập nhật, 48 trạng thái công khai VI/EN/ZH ở 390/1440, sáng/tối
đạt, 12 ảnh, không lỗi trang/tràn ngang/yêu cầu lạ. Đây chỉ là xem
trang công khai; không thay bằng chứng phiên khách đã đăng nhập.

Ứng viên kế tiếp chỉ sửa thông báo khi nhập sai thông tin đăng nhập.
Riêng `/auth/login` trả `LOGIN_DENIED` sẽ dùng câu đúng VI/EN/ZH;
không tiết lộ địa chỉ có tài khoản hay không. Các phản hồi khác giữ
nguyên, không dịch tùy ý. Mật khẩu vẫn được xóa sau lần gửi, nút mở
lại và không chuyển vào tài khoản. Chín bài đọc API thật và ba lượt
HTTP cô lập đã đạt; một Antigravity R1, không lỗi worker.

Không đổi xác thực, request, phiên, CSRF, MFA, Telegram hoặc backend.
Thêm ba khóa, giữ 177 giá trị cũ; bốn cặp thay thế trong một tệp.
Thông báo đăng ký/MFA/Telegram khác vẫn cần kiểm, không được coi là
đã xong chỉ vì mã lỗi này được dịch. Ứng viên chưa phát hành.
Không ENV/provider/ví/PayOS/Bot/engine/dữ liệu production.

## 29/11/2026 — Trang đăng nhập dùng lời tự nhiên, đang kiểm tại máy

Phần giữ ngôn ngữ sau đăng xuất đã giao PR828,kiểm46248839211,
Web46251761181;runtimece312020d8bd90b69a215b9d060bbef2297b95bd.
456ảnh thật/bản chạy/tài nguyên/dịch vụ đã đối chiếu;biên nhận
Issue689/7253371352 vàPR828/7254384413 đọc lại đúng.

Ứng viên hiện tại chỉ đổi lời cố định ở đăng nhập/tạo tài khoản/thông
báo và hướng dẫnTelegram:49giá trịVI/EN/ZH,một tiêu đề dùng nhãn
Đăng nhập sẵn có. Khách được hướng dẫn việc cần làm,không phải đọc
tên giao thức hoặc mô tả cách triển khai. Tên dịch vụ/handle/lệnh thật giữ.
Đăng ký vẫn dùng điều kiện “nếu chưa đăng ký”,không hứa đã tạo tài
khoản trong mọi trường hợp. Các cảnh báo và thao tác vẫn còn nguyên.

Không đổi đăng nhập,liên kết,bảo mật,mật khẩu,phiên hoặc dữ liệu.
177chuỗi giữ thứ tự,mọi chuỗi ngoài49giá trị vàlogic ngoài2record
giữbyteexact.96màn/12ảnh,3mànbranddelta/3ảnh và3clickngônngữ đã
kiểm,0lỗi/tràn/kết nối ngoài. Chưa phát hành ứng viên mới.
Thông báo tùy ý máy chủ trả về chưa được xác minh ngôn ngữ trong
batch chỉ đổi chữ cố định này;không che hoặc thay dữ liệu để coi đã đạt.

## 29/11/2026 — Bản nháp Phụ đề & Lồng tiếng và ngôn ngữ đăng xuất

PR827 của Dịch tài liệu đã giao: kiểm46240984685,Web46243883299;
bản đang chạy65a58a9292ffed64729e3005c480aa2a991f6397.
18trang/456bản ghi/456ảnh đã đối chiếu;biên nhận Issue689/7251412063
và PR827/7253307320 đã đọc lại. Mốc “chưa phát hành” bên dưới là lịch sử.

Đợt hiện tại đo15 cặp ngôn ngữ/AC trên ứng dụng thật,DBtạm,Chrome390:
VI/EN/ZH giữ cấu hình tương thích khi đổi bốn chế độ,giữ mức âm lượng
0/200 và mức vừa dùng khi tắt/bật,quay lại từ kho giọng đúng cấu hình.
Tải lại trả về mặc định trong RAM;đăng xuất thật rồi đăng nhập B không
giữ bản nháp hoặc mức khôi phục riêng của A. Đây không phải lưu nháp
bền qua tải lại hoặc xác nhận có kết quả phụ đề/lồng tiếng thật.

Ứng viên mới chỉ sửa một lỗi: sau đăng xuất,EN/ZH phải tiếp tục ở
trang đăng nhập cùng ngôn ngữ. Ghi nhớ lựa chọn trước khi dọn phiên
và chờ phản hồi;chỉ điều hướng sau đăng xuất thành công như cũ.
Một tệp ứng dụng,hai edit;không đổi đăng nhập/quyền/dữ liệu/cách đăng xuất.
15AC/12ảnh/sáuhost đã kiểm,không lỗi hoặc kết nối ngoài danh sách.
Chưa phát hành bản sửa này hoặc kiểm bằng phiên khách production.

Chi tiết:PHIEN-AUTH-DRAFT-SUBDUB-20261129 và spec cùng ngày.
Không đọc/đếm dữ liệu khách,không xử lý tệp,không provider/ví/Bot/engine.
Các bước auth khác,thiết bị thật/Safari/offline và motion cuối vẫn mở.

## 29/11/2026 — Đang làm gọn trang Dịch tài liệu

PR825 đã giao: bản Web đang chạy `70a8fe9f`, kiểm46188045613,
cập nhật Web46190673688 và biên nhận Issue689/7238953042,
PR825/7245915553 đã đối chiếu. Các câu “chưa phát hành” của CLC
bên dưới là lịch sử, không phải hiện trạng.

Ứng viên mới chỉ đổi lời và hiển thị của `/documents/translate`.
Ba trường tài liệu/ngôn ngữ/yêu cầu, mọi nút và điều kiện sẵn sàng giữ
nguyên. Bỏ thẻ giải thích nội bộ không có thao tác; giữ Dự án và các
nút Telegram thật khi có. Không mở dịch vụ dịch hoặc tự tạo kết quả.

Đã kiểm 106 bài riêng biệt theo ledger103+3; 158 khóa mới đủ VI/EN/ZH.
Hiển thị đã được sửa riêng Documents và ghép đúng nguồn đã kiểm:
72màn VI/EN/ZH,390/1440,sáng/tối;ô nhập16px,min5,522:1;
không cột trống/tràn/lỗi/kết nối ngoài. Chưa phát hành hoặc kiểm
phiên khách production trong đợt này.
Chi tiết ở PHIEN-DOCUMENT-TRANSLATION-COPY-20261129.
Không đọc/đếm dữ liệu khách trong đợt câu chữ; không đổi quyền, tiền,
dịch vụ xử lý, đăng nhập hoặc dữ liệu. Toàn goal và motion cuối vẫn mở.

## 28/11/2026 — Tài khoản và chọn ngôn ngữ: lời gọn, dễ dùng

Đợt CUSTOMER-NATURAL bên dưới đã giao qua PR824: bản đang chạy
`2817dd9d221e04aa45945165ae60d5838cf9d920`, kiểm tra46139279275,
cập nhật Web46141881531. Bằng chứng456bản ghi/456ảnh và biên nhận
Issue689/7235804418,PR824/7238862093 đã đối chiếu. Các dòng “chưa
phát hành” của đợt đó bên dưới được giữ làm lịch sử.

Ứng viên CUSTOMER-LANGUAGE-CLEANUP đổi16dòng dịch:15khóa cũ và
một khóa mới,48record trong hai tệp ứng dụng. Tài khoản bỏ đúng
một dòng mã ngôn ngữ/múi giờ/kiểu ảnh đại diện không cần thiết;
các trường chỉnh sửa và dữ liệu hồ sơ không đổi.

Trang chọn ngôn ngữ tập trung vào ba lựa chọn “Tiếng Việt”, “English”,
“中文” và nút lưu. Bỏ giới thiệu lặp, chú thích lặp, bốn thẻ giải thích
nội bộ và danh sách ngôn ngữ chưa chọn được. Giữ quyền lưu, lựa chọn
hiện tại, nhãn cho trình đọc màn hình và hai liên kết cuối trang.

Đã kiểm22ca riêng biệt theo ledger10lượt đầu+12lượt sửa tên bản địa;
42lượt xem VI/EN/ZH,390tối/1440sáng,bảy trạng thái,không lỗi/tràn/
kết nối ngoài. Phần kiểm tra lịch sử đang khép; chưa phát hành ứng
viên mới hoặc kiểm thao tác thật bằng phiên khách trên production.
Ghi chú chung,các mục vòng đời/thiết bị/offline và motion cuối vẫn mở.

## 28/11/2026 — lời tài khoản, bắt đầu dùng và dự án đang khép

Đợt tài liệu bên dưới đã giao PR822:CI46116572440hai nhóm đạt,
Webdeploy46119482936thành công;runtime469f70063217814522b674272185227d93c8a08c,
cây798ae1dfd6c521ef78252b4071add54f375e92ceđúng nguồn đã kiểm.
456/456bản ghi và ảnh được đối chiếu;receiptIssue689/7234371401,
PR822/7235734862đã đọc lại. Các dòng“tài liệu chưa phát hành”ở dưới là lịch sử.

Ứng viên CUSTOMER-NATURAL chỉ đổi chữ ở bắt đầu dùng,tài khoản,bảo
mật,dữ liệu và dự án:413khóa cũ,đổi thật406VI/331EN/340ZH,không
thêm khóa;ngoài bảng chữ chỉ có một nhãn viết tắt dùng khóa đã có.
Khách được hướng dẫn việc cần làm,bỏ mô tả triển khai;giữ cảnh báo thật
về bộ mẫu,chờ liên kết,yêu cầu xem xét xóa và bảo vệ tài khoản.

Chưa phát hành đợt này. Bằng chứng tại máy và giới hạn ở
KIEM-THU/PHIEN-CUSTOMER-NATURAL-20261128.md. Không kiểm dữ liệu thật,
không mở dịch vụ xử lý,và không coi toàn goal đã hoàn thành. Màn hình
ngôn ngữ riêng,các ghi chú mặc định,lifecycle/thiết bị/offline vàmotion
vẫn là việc tiếp theo có thứ tự.

## 28/11/2026 — chữ hướng dẫn tài liệu đã kiểm tại máy, chưa phát hành

Lần phát hành trước AUTH-RETURN đã giao qua PR821: runtime
`cf94b23e6a26010e88ebcd33b36623204c784c9a`, CI46056807355,
Webdeploy46059896569; receipt Issue689/7226125049 và PR821/7227030166.
Những dòng “AUTH chưa phát hành” ở dưới là mốc lịch sử trước lần giao đó.

Ứng viên DOCUMENT-NATURAL sửa chữ của phần yêu cầu tài liệu: tên, trường
nhập, lựa chọn, lời nhắc, lịch sử và thông báo theo VI/EN/ZH. Trang vẫn
chỉ ghi yêu cầu và bước xử lý; muốn tạo/chuyển tệp phải mở công cụ riêng.
Không đổi quyền, chức năng, dữ liệu khách, xác thực hoặc cách gửi/lưu.

Đã đo:34raw primary;176Node lịch sử/liên quan;9Python theo ledger
5đạt+4recovery;12lượt render trình duyệt cục bộ+2biểu mẫu VI tối.
Không dùng ảnh wrapper sai thuộc tính nền hoặc vùng cuộn làm bằng chứng
tương phản/toàn trang. Không có nghiệm thu phiên production trong đợt này.
Chi tiết và các bước phát hành còn mở ở PHIEN-DOCUMENT-NATURAL-20261128.

Voice và Music trước đó mỗi phần có3ca bản nháp ở nguồn CF94 đã đạt;
đây là bằng chứng cũ được ghi lại, không phải kiểm lại sau đổi chữ này.

## 28/11/2026 — AGC đã phát hành; đang khép đường quay lại sau đăng nhập

AGC bên dưới đã giao qua PR820: CI46039186914 hai job SUCCESS,
456/456 bản ghi QA; Web-only deploy46043920049 SUCCESS.
Runtime `fc9aef439d8fe7ecb00a2c68a167dad501f54eb9`, cây
`642a89feab05f5422045139e7d3304970c55d7d3` đúng bản kiểm.
Receipt Issue689/7224786017 và PR820/7224787056 đã đọc lại.
Không dùng tài nguyên công khai thay bằng chứng phiên khách đăng nhập.

Ứng viên AUTH-RETURN-01 chỉ giới hạn đích quay lại của hai giao diện
đăng nhập: đường trang Web hợp lệ và `lang=vi/en/zh` vẫn giữ; đường
API/nội bộ, percent trong pathname, đoạn `.`/`..` và ký tự điều khiển
bị từ chối, dùng trang chính dự phòng hiện có. Không đổi đăng nhập,
phiên, quyền, OAuth, API phía máy chủ hoặc hồ sơ người dùng.

Local: 88/88 ca helper, cú pháp hai tệp và byte ngoài helper giữ nguyên.
Ứng dụng thật chạy trên SQLite/asset tạm đã qua bốn luồng độc lập tại
390×844: VI/API, EN/nội bộ, ZH/dot-segment, ZH/trang hợp lệ có lang;
mỗi luồng sai mật khẩu → A → đăng xuất thật → B cùng trình duyệt,
A không còn; tổng 8 ảnh, không lỗi trang/console/yêu cầu ngoài phạm vi.
Ngôn ngữ trang đăng nhập VI/EN/ZH; hồ sơ tài khoản tạm ở trang đã đăng
nhập vẫn VI. Không suy toàn bộ auth/draft/race/AX/device/Safari/motion.
Ứng viên chưa phát hành; CI/merge/deploy có receipt riêng.

## 27/11/2026 — Gallery đã giao; thông báo quản trị là ứng viên local

Gallery đã phát hành qua PR819: CI46021673561 hai SUCCESS, QA456/456;
deploy46027449612 SUCCESS. Runtime5f316f29/cây8bcfab62 đúng bản đã kiểm,
VPS sạch/ba dịch vụ active/health;7tài nguyên trực tiếp+7có phiên bản+
17cache exact. Receipt Issue689/7222538286 vàPR819/7222538994 đã đọc lại.
Các mô tả “GSC chưa phát hành” bên dưới là mốc lịch sử trước lần giao này.
Signed-production Gallery vẫn mở; không lấy tài nguyên công khai thay
bằng chứng phiên khách đăng nhập hoặc thao tác lưu trên production.

Ứng viên AGC chỉ đổi chữ: thông báo vì sao một thao tác bị khóa và chữ
giới thiệu/trạng thái ở Trung tâm hỗ trợ,Điều hành tự động. Có31hàng/
93giá trị VI/EN/ZH,22cặp sửa trong2tệp giao diện. Khung giải thích kỹ thuật
ở cuối danh sách hỗ trợ được bỏ,không bỏ bộ lọc,danh sách,quyền hay nút.
Trạng thái chưa bật/đang tải/chưa tải được/một phần chưa tải/giới hạn
quản lý vẫn khác nhau;không coi lỗi tải là hàng chờ trống.

Local:129nativePASS (126giữ+3payment cases sửa fixture theo constant thực),
consumer222/222 vàGallery130/130 theo ledger failed-only;Node source179/
snapshot34 vàPython198pressure đạt. Browser108cảnh/36disabledhero,
390/768/1440×VI/EN/ZH×sáng/tối,input16px,vùng bấm44px,0lỗi/tràn/egress.
Đây là component QA,không chứng minh auth/hydration/fullshell/độ tương phản
toàn bộ/thiết bị/Safari hoặc signed-production. Chưa phát hành AGC.

Lưu ý nghiệp vụ hiện có: payment-create thuộc nhóm thao tác Web và đi qua
điều kiện nhóm này trước nhánh danh mục nạp trong actionBlockReason,
ở cả BASE và ứng viên. Đợt này không đổi thứ tự điều kiện hoặc tính tiền.
Không đổi Bot/route-engine/provider/ví/PayOS/ENV/schema/dữ liệu production;
chưa gọi API tạo nội dung hoặc giao dịch thật.

## 27/11/2026 — PR818 đã giao; danh mục theo ngôn ngữ đang nghiệm thu local

PR818 đã giao tại runtime `29e0c154dfd247ac4b0a68cd6336ec83fb3af8ef`.
CI45975827455 hai job SUCCESS; Web-only deploy45980538327 SUCCESS.
Tree030b4507 khớp tested tree; VPS sạch, ba dịch vụ active và health đúng
app.py;7tệp trực tiếp+7URL có phiên bản khớp. Cache
`local-10112bf11daabdd9b68c` đúng hash15tài nguyên.
Receipt Issue689/7215714422 và PR818/7215714594 đã đọc lại đúng.
Các mục GPC/GPR “chưa phát hành” bên dưới là lịch sử trước lần giao này.

Ứng viên GSC chưa phát hành:117hàng dữ liệu tĩnh/351giá trị VI/EN/ZH,
7nhóm×20ngành=140mẫu mỗi ngôn ngữ;49VI/114EN/117ZH giá trị thay đổi.
Danh mục, tìm kiếm, chi tiết và ghi chú mới dùng cùng native resolver;
giao diện sao chép nguyên prompt đang hiển thị. IDs/filter values/snapshot
giữ; không dịch arbitrary customer text hoặc viết lại ghi chú cũ.
No-lang client cũ vẫn canonical; UI mới gửi langvi/en/zh.
VI retry giữ fingerprint cũ;EN/ZH phân biệt locale. Browser giữ khóa
yêu cầu lưu chưa rõ kết quả riêng từng locale, không tạo khóa VI mới chỉ
vì người dùng đã sang EN rồi quay lại VI.

Local đã có14backendPASS,54taxonomyPASS,55currentnessPASS sau worker sửa
stale-finally và cached-reselection; đối chứng backend32PASS/2BASE-equivalent
thiếu tzdata Windows, đã tái hiện với BASE. Browser54cảnh native/loading,
390/768/1440,sáng/tối,0tràn/lỗi/egress. Gate mounted riêng dùng actualapp
vàDB/secret giả child-only đã đạt3locale390×844:profilefirstsignedshell→
filter→detail→clipboard→newprivateMemorynote;display/copy/note exact,
mỗi account0→1note,0unexpected/pageerror/consoleerror,serverexit0.
Không suy signed-production/device/Safari/motion/PWAcache hoặcenginePASS.
Comparator lịch sử đã có70pressurePASS,135affectedPASS,51PythonhistoryPASS;
transport75pressurePASS,static/mount/stale7PASS/1BASEFAIL;
consumerclosure3121PASS giữ và40observedFAIL ở28file→40PASS sau
finitehistoryQA169pressurePASS;không thayfixture/pin/assertion cũ,
chưa push/PR/merge/deploy GSC.
Runtimecontract7219170926 đã đăng vàoIssue689 sauOwnerduyệt riêng đúngfile,
readbackexact16416ký tự;contractDATA7216006483 giữnguyên.
Đang chuẩn bịsourcecommit/Web-onlyprovenance/exactheadCI,không coi local
hoặcpublication là bằng chứngdeploy/LIVE.
PR819 đầuHEADc2824cf1 bịCI46006189663 chặn ởPythonhistoricalcollection.
QArecoverykhôngsửaapp:187pressurePASS,18consumer255ca253PASS/2BASEfail
cùngfunction/assertioncũ;warningclassificationtarget1GREEN. Hai câu kỹ
thuật rawImageStudio/Audiohandoff ởBASE cũng đãbỏ,không đưa lạiUI.
Đang đẩyrecovery/provenance vào cùngPR;chưamerge/deployGSC.

## 27/11/2026 — PR816 đã giao; đang nghiệm thu Thư viện

PR816 đã giao tại runtime `bf95e4017717622d694cbef02fde07799a823a8a`.
CI45945310401 có hai job SUCCESS; deploy45948237821 SUCCESS.
Tree `7e0574849d4172789ee3858180769cbad3665ef5` bằng tree đã kiểm;
nguồn VPS sạch, Web/Bot/nginx active, health đúng ứng dụng.
7 tệp trực tiếp và 7 URL có phiên bản khớp; cache
`local-780dbd9e3e3684897e17` đúng hash 15 tài nguyên.
Biên nhận Issue689/7211048271 và PR816/7211048279 đọc lại đúng.
Các ghi chú FCH/FCR “chưa phát hành” bên dưới là mốc lịch sử trước giao hàng.

Ứng viên Thư viện câu lệnh miễn phí đổi 50 giá trị cố định, giữ một giá trị
đúng: 16 khóa Gallery và một khóa tên trang, tổng 51 giá trị VI/EN/ZH.
Bỏ hướng dẫn lặp trên từng thẻ, khung chi tiết chưa chọn và các ô giải thích
cuối trang; giữ đầy đủ thao tác, dữ liệu và điều kiện xác nhận lưu.
Chỉ hai câu cố định do Web cung cấp được đổi sang ngôn ngữ đang chọn;
mọi chuỗi khác và nội dung khách giữ nguyên. Không dịch mù dữ liệu.

Trình duyệt phát hiện lỗi màu chữ có sẵn ở cả BASE: cần ghép đúng màu
chữ/nền theo giao diện sáng/tối, đặt ô lọc điện thoại 16px và không hiện
số 0 thay cho danh mục chưa tải được. 11 rule và một điều kiện của worker
đã ghép; chưa coi là bản đã phát hành hoặc toàn Gallery đã đúng ngôn ngữ.
Phần danh mục tĩnh cần đối chiếu định danh/phiên bản ở GPC-CATALOG riêng.
Auth/draft, toàn khung trang, thiết bị/Safari và signed-production còn mở;
motion vẫn làm cuối. Không đổi backend, Bot, engine, provider hoặc tiền.

## 27/11/2026 — bộ chữ đầy đủ đã giao; ứng viên trang nhóm công cụ

PR815 đã giao tại runtime `363d6ca55081eea4089ebf489cd183b09ba1aa96`.
CI45878733080 hai job SUCCESS; deploy45883173277 SUCCESS; nguồn sạch,
ba dịch vụ/health và7tệp trực tiếp+7URL có phiên bản khớp.
Cache công khai đổi sang `local-51a084b6f92683d45a0f`; biên nhận
Issue689/7201561348 vàPR815/7201561707 đã đọc lại đúng. Các ghi chú
FBC135 chưa phát hành bên dưới là lịch sử, không phải trạng thái hiện tại.

Ứng viên FCH giản lược chữ chung trên bảy trang nhóm công cụ theo
Việt-Anh-Trung:20giá trị đổi/một giá trị giữ; bỏ đúng hai phần giới thiệu
lặp dưới tiêu đề. Giữ tên, mô tả chính, chuyển nhóm, thẻ, liên kết và
mọi điều kiện hoạt động. Nhóm rỗng có hướng dẫn quay lại danh mục,
không diễn giải cách triển khai hoặc hứa kết quả chưa được chứng minh.

Kiểm tra bằng trình duyệt đã phát hiện bốn vai trò chữ quá nhạt có sẵn.
Bốn session Antigravity4.0ExtraHigh trả bốn rule màu; chỉ đổi chữ theo
token của giao diện, không đổi nền/bố cục/chuyển động. Sau ghép:
96cảnh/5196mẫu chữ, min4,9871:1; focus5,4095:1; vùng bấm≥44px;
không lỗi/tràn/request ngoài. Bốn cảnh root `/features` không match
rule mới. Đây là full family renderer qua HTTP với dữ liệu giả, chưa
phải toàn sidebar/header/auth hydration hoặc UIproduction sau đăng nhập.

Nhóm541Node vàclosure110tệp/2533ca đều đạt; phần CSS mới5source,
12Nodehistory/9Pythonhistory và19consumer đạt. Không cộng các lượt
chồng nhau thành tổng giả. Ledger Python ảnh hưởng181ca phân biệt:
180đạt,một lỗi BASE-equivalent đòi câu kỹ thuật đã bỏ; không có lỗi mới.
Không sửa ứng dụng hoặc kỳ vọng để trả lại câu kỹ thuật đó.

Ứng viên chưa phát hành; phải khép exactHEAD CI, merge, Web-only deploy,
runtime/assets/cache và biên nhận riêng. Gallery/Admin/actionBlockReason,
auth/draft, thiết bị/Safari, signedproduction vàmotioncuối vẫn mở.

## 27/11/2026 — root danh mục đã giao; đồng bộ bộ chữ đầy đủ

VPS đã đối chiếu tại `fdfe2f753e641c5a5ecc7d6a19305fa3c42b7b30`
từ PR814. CI45826768615 hai job SUCCESS; deploy45830982258 SUCCESS,
nguồn/tree sạch, ba dịch vụ/health và 7 tệp trực tiếp + 7 URL có phiên bản
khớp. Receipt Issue689/7193742593 và PR814/7193743263 đọc lại đúng.
Các mục CD108 “chưa phát hành” bên dưới là lịch sử trước giao hàng.

Ứng viên FBC135 đưa cùng bộ chữ đã duyệt sang từ điển đầy đủ cho các thẻ
danh mục ở nhóm công cụ và không gian làm việc: từ 96 lên 135 mục, đủ
810 tên/mô tả Việt-Anh-Trung. Có 520 giá trị mới/đổi, 290 giá trị giữ;
chỉ một tệp dữ liệu chữ thay đổi, không sửa renderer, CSS hoặc chức năng.
Mô tả trang Tài liệu dùng chung một khóa nên cũng nhận bản chữ mới có
chủ đích. Tên khách, nội dung đã lưu, đường dẫn, quyền và dữ liệu giữ.

Một nhóm 458 ca Node đạt; ba ca mô tả trang Tài liệu được bổ sung riêng
với BASE RED 3/3 và current GREEN 3/3. Browser 12 view VI/EN/ZH,
sáng/tối, 375/1440 đo 4.860 mẫu chữ, tối thiểu 5,5225:1; focus 5,8601:1,
vùng liên kết cao tối thiểu 165,09375px, không lỗi/tràn/kết nối ngoài.
Đây là kiểm tra component thực, không phải toàn bộ khung trang theo nhóm.
Nhóm hồi quy110tệp có2481ca đạt và51ca lỗi bộ đọc lịch sử; chỉ sửa hai
bộ đọc kiểm tra, giữ kỳ vọng và ứng dụng. Chạy lại ba tệp215ca đều đạt,
khép đủ51ca lỗi. Đây là ledger2532ca phân biệt từ hai receipt, không
phải một lượt chạy lại toàn bộ. CI và phát hành vẫn chốt riêng trước giao hàng.

CI đầu của PR815 phát hiện một phép so toàn từ điển tại mốc Composer cũ.
Chỉ sửa đầu vào kiểm tra lịch sử, giữ ứng dụng và mọi kỳ vọng; nhóm19ca
liên quan đã đạt sau RED1ca. CI mới cần đạt trước merge/triển khai;
VPS vẫn giữ bản PR814 đã đối chiếu, không tự phát hành khi CI lỗi.

CI tiếp theo qua phép so Composer và chỉ ra ba bộ đọc lịch sử Python
cũng cần phần đảo chữ hữu hạn. Đã thêm đúng bộ đọc kiểm tra và kiểm
tra chống sửa ngoài phạm vi;164ca phân biệt đạt qua163ca đầu và một
ca sửa vị trí dữ liệu kiểm tra. Mọi mã chức năng/dữ liệu/bản dịch giữ.
Chưa dùng các kết quả cục bộ này để nhận đã đưa bản mới lên VPS.

Không dùng đối chiếu tài nguyên công khai để nhận giao diện production
sau đăng nhập đã đạt. Full-family chrome, Gallery/Admin, auth/draft,
accessibility toàn phần, thiết bị/Safari và motion cuối vẫn mở.

## 26/11/2026 — danh mục video đã giao; ứng viên giản lược108mô tả

VPS đang chạy `de870867a27edb02a0d944b3539c0623f1cde3eb` từPR813.
CI45817536627 hai job vàdeploy45821431028 đạt;runtime/tree/mãtracked/
WebBotnginx/health cùng7tệp trực tiếp+7URLcóphiênbản đã đối chiếu.
ReceiptIssue689/7192334539 vàPR813/7192334547 đọc lại đúng.
27mụcVideo đã có đủ tên/mô tả Việt-Anh-Trung;không bổ sung năng lực
tạo hoặc xử lý nội dung. SignedproductionUI vẫn chưa quan sát.

Ứng viên CD108 chỉ giản lược mô tả108mục cũ của root `/features`.
322giá trị thay đổi,2giá trị đã đúng giữ nguyên trong324giá trị được rà.
Giữ nguyên135thẻ,405tên mục và81entryVideo (27×3ngôn ngữ),mọi
đường dẫn/tìm kiếm/quyền/trạng thái. Không đổi màu/CSS/renderer,
giá/ví/provider/backend hoặc dữ liệu khách.

Renderer thật329ca đã đạt sau tích hợp. Nhóm đầu451ca có hai thiếu
sót QA,đã phục hồi đúng2ca;nhóm lịch sử ảnh hưởng112ca và15bộ
so nguồn233ca đạt. Những con số chồng nhau không cộng thành tổng riêng.
Browser12view mới có5.220mẫu chữ,min5,0856:1,focus5,8601:1,target44px;
không lỗi/tràn/requestngoài/chưađo. Ảnh375sáng/tối đã mở xem.
Đây là ứng viên local,chưa được xem là đã lên VPS.
Full-bundle/family,Gallery/Admin,auth/draft/device/Safari vàmotioncuối
vẫn theo checklist riêng.

## 26/11/2026 — mốc trước khi PR813 được phát hành

PR812 đang chạy trên VPS tại `ccf824a1482ef3ae7fd2d4187932902e36ddbc14`.
CI45801754797 hai nhóm đạt;deploy45805852583 thành công. Mã/tree/
dịch vụ/health và5tệp trực tiếp+5tệp có phiên bản khớp bản đã kiểm.
Biên nhận Issue689/7190141777 vàPR812/7190142542 đọc lại đúng.
Phần tên dự phòng,nhãn âm lượng vàbanner Phụ đề & Lồng tiếng đã giao;
không thay tên thật,auth,dữ liệu hoặcgiá. SignedproductionUI vẫn chưa kiểm.

Ứng viên `CATALOGUE-VIDEO-NATIVE-20261126` bổ sung chữ cho27mụcVideo
còn thiếu trong bộ chữ nhẹ của trang `/features`. Tổng135thẻ giữ nguyên:
108mục cũ và27mụcVideo; mỗi mục có tên/mô tả Việt-Anh-Trung. Đường dẫn,
thứ tự,nhóm,tìm kiếm,quyền vàtrạng thái không đổi;không mở chức năng mới.
Mô tả không hứa tạo/xuất/tải video khi chưa có bằng chứng.

Đã có97kiểm tra mục tiêu,31kiểm tra liên quan và9Pythonstatic đạt.
12màn cô lập đúngkhung trang có5.220mẫu chữ đo được,min5,0856:1,
focusmin5,8601:1,vùng bấm≥44px;không lỗi/tràn/requestngoài.
Không sửa màu/font/CSS; các lượt QAthiếukhung trang giữ riêng,
không dùng để kết luận lỗi ứng dụng. Ứng viên chưa đẩy/triển khai.
Chữ ở family/workspace khác,các mô tả kỹ thuật còn lại vànghiệm thu
signedproduction/auth/device/Safari vẫn theo checklist;motion cuối.

## 22/11/2026 — chi tiết bảng thiết kế ảnh

PR794 đã phát hành tại `f6aee803a72a80bf70cd0a4ce786858f94f9d7cc`;
CI45003687642 và deploy45005430183 thành công, dịch vụ hoạt động và
5+5 tệp giao diện khớp. Issue689/comment7078053722 đã đọc lại.

Ứng viên kế tiếp thay 21 câu cố định ở màn chi tiết bằng lời dễ hiểu
theo VI/EN/ZH. Hai dòng trợ giúp của biểu mẫu tạo/chỉnh sửa trên nền sáng
được làm rõ hơn; màn tối giữ màu cũ. Không đổi dữ liệu, quyền, thao tác,
các ô nhập hay hành vi tạo ảnh. Kiểm tra cục bộ dùng dữ liệu giả; chưa
coi ứng viên là đã triển khai hoặc tương tác production sau đăng nhập đã đạt.

## 22/11/2026 — câu chữ và bố cục bảng thiết kế ảnh

PR793 đã phát hành nhãn tỷ lệ/định dạng tại runtime
`07a89b79c442981ecb7433b607c981740c95c774`; CI44997942830 hai job đạt,
deploy44999820138 thành công, năm tệp công khai và năm tệp có phiên bản khớp.
Issue689/comment7076148602 đã được đọc lại đúng nội dung.

Ứng viên tiếp theo thay 19 câu cố định bằng hướng dẫn dễ hiểu ở ba ngôn ngữ,
bỏ hai lời gọi khung giải thích lặp và để biểu mẫu tạo dùng đủ chiều ngang.
Màu ba số đếm trên màn chi tiết sáng đổi theo màu chữ của giao diện; không
thay số liệu, màu của màn tối hoặc hai giao diện Trung tâm ảnh.
Các trường nhập, lựa chọn, quyền, thao tác, tên/nội dung khách và dữ liệu
không thay đổi. Đây là màn sắp xếp ý tưởng; không bổ sung khả năng tạo ảnh.

48 bố cục cô lập, 57 giá trị dịch, đối chiếu toàn DOM ngoài đúng khung bị bỏ,
thao tác nhập/chọn và 147 kiểm tra Python đã đạt. Hồi quy166tệp có5145PASS/
1lỗi đầu vào so sánh lịch sử; sửa đúng một reader, chạy lại4/4PASS,
không chạy lại5145mục đã đạt. CI và triển khai của ứng viên được ghi riêng;
giao diện production sau đăng nhập
chưa được xác nhận từ đối chiếu tệp công khai.

## 22/11/2026 — chữ tỷ lệ và định dạng trong biểu mẫu ảnh

PR792 đã phát hành các nhãn trường tại runtime
`f4c5b6a9821cf957ce107778fd9abd884075fd50`, CI44994341111 và
deploy44996072775 thành công. Ứng viên kế tiếp dịch tám nhãn tỷ lệ
và làm gọn ba nhãn định dạng; giá trị, thứ tự, mặc định và giới hạn
không đổi. Các lựa chọn vẫn ghi nhận ý muốn thiết kế, không tự tạo ảnh.
Chưa coi ứng viên đã phát hành hoặc đã kiểm tra production sau đăng nhập.

## 22/11/2026 — nhãn tạo và chỉnh sửa bảng thiết kế ảnh

Ứng viên sau PR791 dịch mười nhãn trường, năm gợi ý nhập, hai câu hướng
dẫn và lựa chọn không liên kết dự án theo VI/EN/ZH. Hai màn dùng chung
bộ trường này. Các tên thương hiệu và nội dung khách được giữ nguyên.
Chữ của lựa chọn tỷ lệ là mục tiếp theo, chưa được nhận đã sửa.

Kiểm tra cục bộ dùng dữ liệu giả; chưa coi ứng viên đã phát hành hoặc
đã kiểm tra production sau đăng nhập cho đến khi có bằng chứng riêng.

## 22/11/2026 — cảnh báo trường bắt buộc theo ngôn ngữ

Ứng viên sau PR790 giữ kiểm tra biểu mẫu, vị trí con trỏ và việc chặn
thao tác khi dữ liệu chưa hợp lệ. Câu cảnh báo do ứng dụng tạo được
dịch theo VI/EN/ZH; nếu bộ dịch không sẵn sàng vẫn dùng câu Việt.
Không đổi ngoại lệ của nút lọc, quyền, dữ liệu hoặc phần xử lý máy chủ.

Kiểm tra mã và trình duyệt cô lập đã xác nhận hành vi trong phạm vi
này. Một số thông báo do trình duyệt tự tạo là phạm vi riêng. Ứng viên
chưa được coi là đã triển khai hoặc đã kiểm tra production sau đăng nhập.

## 22/11/2026 — phản hồi rà soát âm thanh theo phiên hiện tại

Ứng viên sau PR789 chặn cảnh báo từ lượt rà soát đã cũ khi khách đổi
trang, đăng xuất, đổi phiên bản, tắt chức năng hoặc gửi yêu cầu mới.
Lỗi của yêu cầu hiện tại vẫn được thông báo. Ba lỗi cố định về không
tìm thấy, phiên bản đã đổi và bảo trì có chữ phù hợp VI/EN/ZH; thông
tin khách hoặc thông báo không thuộc danh sách giữ nguyên.

Không đổi API, quyền, dữ liệu, số lần gửi hoặc chức năng tạo âm thanh.
Kiểm tra cục bộ dùng bundle thật và dữ liệu riêng: ledger 5.058 tình
huống Node phân biệt đạt; một ca server kiểm quyền/revision đạt.
CI, phát hành và giao diện production sau đăng nhập cần chứng cứ riêng.

## 22/11/2026 — tách nhãn và mô tả rà soát âm thanh

Ứng viên sau PR788 thêm một rule CSS để bốn nhãn và mô tả trong kết
quả rà soát nằm trên hai dòng. Đã kiểm tra cục bộ sáu bố cục VI/EN/ZH
mobile/desktop và 24 cặp; phần ngoài vùng không đổi. Chưa coi ứng viên
là đã phát hành cho đến khi CI, triển khai và runtime được xác nhận.

## 21/11/2026 — đường dẫn và số lượng tham khảo âm thanh

Ứng viên dựa trên PR787 đã triển khai: đường dẫn trên trang chi tiết
hiển thị tên trung tâm theo VI/EN/ZH; số lượng tham khảo tiếng Anh dùng
“1 reference file” và dạng số nhiều cho 0 hoặc nhiều hơn 1. VI/ZH giữ
cách ghi cũ. Không thay dữ liệu, route, quyền hay thao tác rà soát.
Đã kiểm renderer thật và đối chiếu toàn nguồn với BASE cùng ba record
đã chốt; CI/merge/deploy/signed UI của ứng viên còn phải xác nhận.

Nhãn/mô tả dính liền vẫn là việc kế tiếp và chưa được tính là đã sửa.

## 21/11/2026 — chữ trong bước rà soát bộ sưu tập âm thanh

Ứng viên `AUDIO-REVIEW-FEEDBACK-20261121` dựa trên runtime PR786
`7cb8cb10486f5c175dca5db2c286a9f93a133c23`; chưa coi ứng viên là
đã phát hành. Chỉ sửa trình bày của bước rà soát trên Trung tâm âm thanh:
31 dòng/93 giá trị VI/EN/ZH, gồm 20 khóa mới và 11 khóa thay chữ.
Ba phiếu Antigravity trả đúng 11 record (8/2/1) trên ba tệp ứng dụng;
worker không ghi ứng dụng, lỗi mã worker 0, takeover false.

Không chỉ dịch fallback: success stock có giá trị thật cũng được dịch;
`api()` vẫn ném `ok:false`, kể cả HTTP 200, nên lỗi stock archive/policy
được dịch ở outer catch của riêng action. Nhánh acknowledged guarded
chỉ có bằng chứng VM, không thay thế đường lỗi backend.
Chỉ năm stock/generic message và 11 label/note/caution exact được ánh
xạ. Receipt gốc, nội dung khách, unknown/near-match/prototype/typed
values giữ String/falsy/escaping cũ, không dịch substring hoặc theo ID.

151 tệp được đối chiếu, 148 tệp và 21 hàm chung giữ nguyên. Không đổi
backend/API/DTO/quyền/session/CSRF/revision/policy/currentness/busy/
finally/merge/RAF focus, control/ARIA/CSS/motion hoặc dữ liệu đã lưu.
Không tạo âm thanh, xác nhận quyền sử dụng hay phát hành đầu ra.

Node: 5.002 ca phân biệt PASS, 0 FAIL/0 SKIP, đủ 158 tệp của khối
locale; là hợp nhất receipt, không phải một full run mới. Python
historical: 95 PASS; bốn ca portal-contract vẫn 3 PASS/1 lỗi câu chữ
cũ trùng BASE, không nhận toàn bộ pytest xanh.
Native R3: sáu view/sáu review POST/12 PNG mới giải mã đầy đủ,
exit0/72.891s; dữ liệu/core/schema/auth/nguồn/egress/owned0 giữ.
Tester/CI/deploy còn chốt riêng, không suy từ local PASS.
Ảnh cũng chỉ ra breadcrumb VI/ZH còn tiếng Anh, label/note dính
liền và EN số ít chưa đúng; xếp ngay sau ARF, chưa nhận toàn trang sạch.

Ba shared-backend message not-found/revision-conflict/maintenance
được xếp kế tiếp trước generic validity; không nhận mọi failure state
đã sạch locale. Motion M-FINAL01..06 cuối; whole goal ACTIVE.

## 21/11/2026 — lời nhắc nhập, lưu và chuyển bước âm thanh

Mốc đã giao gần nhất là PR785, runtime
`6f04b8449d7354ca44397c199ccdda77107f577e`. CI44888152941 và
deploy44890203239 thành công; nguồn, tài nguyên và ba dịch vụ trên
VPS đã được đối chiếu riêng. Các mục “chi tiết âm thanh trước phát
hành” bên dưới là ảnh chụp lịch sử, không phải bản còn chờ đưa lên web.

Ứng viên hiện tại chỉ dịch lời nhắc cố định khi nhập sai, lưu hoặc
mở bước xử lý âm thanh. Có 35 thông báo kiểm tra dữ liệu và tám lời
nhắc thao tác, đủ tiếng Việt/Anh/Trung. Chỉ 15 hành động âm thanh
được dùng phần dịch này. Tên, nội dung khách và thông báo từ máy chủ
không bị tự dịch; thông báo máy chủ có sẵn vẫn được ưu tiên.

Các quy tắc độ dài, thẻ, nội dung an toàn, quyền, yêu cầu gửi lên
máy chủ, thứ tự lưu/tải lại/điều hướng và các điều kiện mở công cụ
không đổi. Hai tệp giao diện có đúng 11 đoạn thay đổi từ ba phiếu
Antigravity; 149 tệp ứng dụng khác và mười hàm chung giữ nguyên.
Không đổi biểu mẫu, bố cục, chuyển động hoặc tạo đầu ra âm thanh.

Kiểm tra trực tiếp dùng dữ liệu riêng trong cơ sở dữ liệu tạm:
VI/EN/ZH, điện thoại 320×780 nền tối và máy tính 1440×900 nền sáng,
hai trang chi tiết. Ba lỗi nhập mỗi trang cho 36 thông báo mới đúng
ngôn ngữ và 36 ảnh đã kiểm tra đầy đủ. Không có yêu cầu mạng trong
lúc kiểm tra lỗi nhập; giá trị gốc được trả lại. Nguồn, dữ liệu lõi,
cấu trúc dữ liệu và nhật ký đăng nhập đúng phạm vi, tiến trình tạm
còn chạy bằng không. Không dùng tài khoản hoặc dữ liệu khách thật.

Chưa dùng kiểm tra cục bộ để nhận ứng viên đã triển khai. Việc
phát hành được chốt riêng bằng đúng phiên bản kiểm tra, CI, gộp,
triển khai và đối chiếu VPS. Các câu ở gói duyệt nội dung, lời nhắc
kiểm tra biểu mẫu dùng chung, accessibility/auth/thiết bị và motion
vẫn thuộc checklist toàn goal; motion giữ cuối.

## 21/11/2026 — chữ và nhãn chi tiết âm thanh, trước phát hành

Mốc production đã xác minh gần nhất là PR784, runtime
`051b936695638a5f083396194730861dc7831da1`, CI44873207140 hai job
thành công và deploy44875068636 thành công57s. VPS ba dịch vụ hoạt
động, nguồn/tài nguyên đúng; hai receipt7049170333/7058572307 đọc
lại đúng. Trạng thái MARF chưa phát hành bên dưới là lịch sử.

Đơn vị hiện tại chỉ thay phần khách nhìn thấy tại chi tiết bộ sưu
tập âm thanh và Trung tâm âm thanh. Phân trang tệp theo VI/EN/ZH;
46 hàng chữ được viết gọn, ba lời giải thích lặp và một khung giải
thích riêng được bỏ. Các biểu mẫu, nút thật, yêu cầu sử dụng, ghi
nguồn, ghi chú quyền, lịch sử, liên kết tải và bước mở công cụ vẫn
được giữ. Gợi ý được mô tả đúng là văn bản, không phải tạo âm thanh.
Tên và nội dung khách đã lưu không được tự dịch.

Ô “Thẻ” của biểu mẫu thêm tệp có định danh riêng để nhãn không trỏ
nhầm sang biểu mẫu bộ sưu tập. Năm quy tắc màu chỉ nhắm đúng các
biểu mẫu chi tiết đã đo; không thay bố cục, chuyển động hoặc màu
chung. Tổng53record/ba tệp ứng dụng được ghim,148 tệp khác giữ
nguyên; phần đọc/ghi API, quyền, phiên đăng nhập và dữ liệu không đổi.

Kiểm tra vật lý và so nguồn đã đạt. Native dùng dữ liệu tạm có đủ
bốn biểu mẫu, không gửi form hoặc tạo tệp. R1/R2/R3 giữ bằng chứng
riêng; 22 lỗi tương phản đã ghi nhận đều có phép đo khắc phục.
384 control có bằng chứng gộp, không chạy lại phần đã đạt. 12 nhãn
bắt buộc được đối chiếu đúng phần đọc hỗ trợ, không xóa annotation
trong ứng dụng. 163 association nền chưa xác định trước đó và bốn
association mới khác vẫn chưa được nhận đạt. Chưa công bố bản này
đã có trên production hoặc đạt toàn bộ accessibility.

Các lời nhắc xác thực dữ liệu/thông báo ghi trong integration.js là
đơn vị tiếp theo, chưa đánh dấu hoàn tất. Không thay engine, Bot,
provider, ví, PayOS hoặc dữ liệu thật trong đợt giao diện này.

## 21/11/2026 — PR783 đã giao; phản hồi đọc tệp âm thanh đang kiểm tra

PR783 đã gộp và triển khai tại runtime
`c8b14ade33ed62f2fefb34fe0d14aca198e03a8e`. CI44800229661 cảhai
job thành công,18browser/456authhash exact; deploy44804290178 thành
công69s. VPS3dịchvụactive-running/health,5+5assets/build
local-2dc390c6d1108adf5b36 đúng. Issue7047062064/PR7048974790 đã đọc
lại đúng. Các trạng thái MRF chưa phát hành bên dưới là lịch sử.

Ứng viên mới chỉ sửa phản hồi khi tìm/xóa lọc/chuyển trang tệp âm
thanh ở chi tiết bộ sưu tập và AudioHub. Tải lỗi cảnh báo thử lại,
validempty thành công, phản hồi cũ im lặng; sáu câuVI/EN/ZH. Reader
chỉ thêm failedflag trong catchreturn; API/quyền/query/limit50/offset/
retry và dữ liệu khách giữ. Physical147PASS,historical106uniquePASS,
Python15PASS3sameBASEFAIL,review0blocker; hồi quy4283NodePASS.
Native6view/12routeobservations/48PNGhashCRCdecode/source/core/schema/
auth/egress/owned0 đạt. Phát hành còn chốt riêng; không nhận ứng viên
đã có trên web hoặc âm thanh đầu ra.
[Báo cáo hiện hành](../docs/reports/media-audio-read-feedback-20261121.md).

## 21/11/2026 — PR782 đã giao; phản hồi đọc âm thanh đang nghiệm thu

PR782 đã gộp và triển khai; runtime
`fb1bbcf1fa7d36ba0745082229d9d1237d488364`, CI44783966598 hai job
thành công, deploy44787944401 thành công70s. VPS ba dịch vụ active-running,
nguồn/tài nguyên đúng; Issue7041067092 và PR7046821131 đã đọc lại đúng.
Các trạng thái “ứng viên âm thanh/chưa phát hành” của mục20/11 dưới đây
là lịch sử, không phải bản đang chạy.

Đơn vị kế tiếp chỉ sửa thông báo sau lọc/xóa lọc/chuyển trang/làm mới
bộ sưu tập âm thanh. Lượt hiện tại tải được mới báo thành công; danh
sách rỗng hợp lệ vẫn là thành công; lỗi đọc báo thử lại; phản hồi cũ do
lượt mới/đổi trang/phiên thoát không hiện nhầm. Tám câu cố định có đủ
VI/EN/ZH; tên/nội dung khách và API/quyền/truy vấn/phân trang không đổi.

192ca thực thi trên hai bundle vật lý đạt;151nguồn/149tệp bảo vệ giữ.
Hồi quy136Nodefile3662PASS;Python15PASS3lỗi cùngBASE. NativeR4 đủ6view/
48PNG hashCRCdecode,source/core/schema/auth/egress giữ vàowned0. Phát
hành còn mở; không nhận ứng viên đã có trên production.
Detail hiện không có nút làm mới, nên không dựng nút giả để nhận native
toast; nhánh dispatcher này có bằng chứng kiểm thử riêng.

## 20/11/2026 — PR781 đã giao; bộ sưu tập âm thanh đang nghiệm thu

Production đã đối chiếu đúng runtime
`4080b879ad8d6ded081aa47313bf9cac67121f0b`, PR781/CI44741117456
hai job thành công, 18 bằng chứng trình duyệt và 456 bản ghi đăng nhập
đúng hash. Deploy44744844095 thành công62s; VPS tracked-clean, ba dịch
vụ active-running, health/5+5 tài nguyên/buildlocal-4994aee1c312395b3beb
khớp. Issue7039622716/PR7040869769 đọc lại đúng. Trạng thái ứng viên
Kho tệp bên dưới là lịch sử, không phải việc chưa triển khai.

Ứng viên âm thanh chỉ thay chữ và dọn phần hướng dẫn trong hai tệp UI.
Bốn phiên Antigravity trả đúng tám record: bốn fallback, một nhánh chữ
phân trang, hai đoạn dọn khối và một block 38 dòng/114 giá trị VI/EN/ZH.
Chỉ fallback khi thiếu dữ liệu được dịch; nội dung thật của khách, kể cả
`general`, khoảng trắng hoặc ghi chú quyền tiếng Việt đã lưu, giữ nguyên.
Kho tệp/Dự án chuyển xuống chân biểu mẫu; không mất form, bộ lọc, thẻ,
phân trang, sự kiện, phiên bản, ngày hoặc quyền.

96 ca vật lý BASE có51PASS/45RED →96PASS; bộ portable96PASS. Chuỗi nguồn
94 ca đạt sau sửa đúng reader lịch sử, không đổi assertion/golden;
151 nguồn/149 bảo vệ khớp. Python121PASS/bốn lỗi tái hiện trên nguồn BASE.
Review độc lập không finding chặn. Hồi quy Node1800ca thực thi đạt,0lỗi
chưa xử lý; giữ1380PASS và chỉ retest phần lỗi/chưa chạy. Native đủ12trục/
36PNG/214inputs không đổi,source/core/schema/auth/egress/owned0; ba cohort
QA trên cùng151appsource,khôngviếtlạireceiptfalsehoặclặp8viewđãgiữ.
Phát hành chốt riêng; chưa nhận ứng viên đã triển khai hoặc âm thanh đầu ra.
[Báo cáo hiện hành](../docs/reports/media-collection-locale-20261120.md).

## 20/11/2026 — nhãn đã giao; ứng viên danh sách dự án trong Kho tệp

Production đã đối chiếu ở runtime `4cf8590826846a3f3336a4d7359d53df965c226f`,
PR780 / CI44709731113 cả hai job thành công, 18 bằng chứng trình duyệt và
456 bản ghi có đăng nhập/hash đúng. Deploy44735563146 thành công62s;
Web/Bot/nginx active-running, tracked-clean, health và 5+5 tài nguyên đúng.
Build `local-5c93467a21f103c91fe0`; Issue7033958929/PR7039553423 đã đọc lại.
Các trạng thái “nhãn đang nghiệm thu/chưa triển khai” bên dưới là lịch sử.

Ứng viên kế tiếp chỉ thêm một nhánh dispatch ở integration.js: Kho tệp
đã bật và có signed account dùng reader dự án hiện có. Không đổi reader,
quyền, upload, dữ liệu, API hoặc chốt phản hồi cũ. 38 ca hành vi và 42 ca
chuỗi nguồn đạt, 3421 ca Node liên quan đạt. Python16 đạt/bốn lỗi trùng
BASE; không nhận toàn kho xanh. Native đủ sáu cấu hình đã nhận GET thật,
giữ UUID/tên và chọn bàn phím đúng;12ảnh full decode/hash/CRC đạt,owned0.
Không chạy lại cấu hình đại diện. Chưa phát hành ứng viên
này; không suy upload/blob/output hoặc signed production UI đã đạt.
[Báo cáo hiện hành](../docs/reports/vault-project-options-20261120.md).

## 20/11/2026 — PR779 đã giao; nhãn bộ chọn đang nghiệm thu

Chốt ứng viên local: tên chưa đặt của dự án/ghi chú/giọng và hậu tố mặc
định đã đủ VI/EN/ZH; tiêu đề trang Nhắc việc có nhánh dịch riêng. Đúng
năm phép thay / hai tệp ứng dụng, không đổi hành vi lựa chọn hoặc dữ liệu.
62 ca nhãn, bảy ca tiêu đề, 32 ca nguồn đạt; 5305 ca Node thực thi đạt
và một bootstrap thiếu Bot giữ nguyên theo BASE; Python 126 đạt / 17 lỗi
BASE. Native chín cấu hình trước + ba sau sửa tiêu đề, 18 + 6 PNG;
GET thật/chọn bàn phím/console và cô lập đạt, không nhận 12 cùng binding.
Review không finding chặn. Đợt nhãn chưa triển khai tại thời điểm ghi;
[báo cáo hiện hành](../docs/reports/shared-select-labels-20261120.md)
thay thế các trạng thái local chờ kiểm tra của cùng đợt bên dưới.

Bản production đã đối chiếu:46423a6df9af67ac7ccabd88686d4cb42523a078,
PR779/CI44695158108 cảhaiSUCCESS,18browser/456authhashđủ,
deploy44697995955SUCCESS65s. VPS trackedclean,web/bot/nginxactive-running,
5+5assets vàpublicbuildlocal-569d3855b3785b5dbcd8khớp. ReceiptIssue
7019553829/PR7033751040 đã đọc lại đúng. Các trạng thái “ứng viên/chờ
phát hành V07” phía dưới làsnapshotlịchsử được kết quả này thay thế.

Ứng viên nhãn bộ chọn mới chỉ3biểu thức project/note/voice và4key12value
VI/EN/ZH. Tên khách/UUID/filter/selection/escaping/quyền giữ nguyên.
BaAGYR1Aexact,Rootghép tuần tự;RED43PASS19FAIL→GREEN62PASS;chưa triểnkhai.
Sửa định dạng schema giao việc không thayapp,không tínhworkerfailure.

Phát hiện hiện trạng riêng:/asset-vault khôngtải projectlist ở lần mở
trực tiếp mặc dù cóselectgắndựán. Đã cósourcewitness;task chức năng kế
tiếp sauđợtnhãn,không trộn sửa loader vào scope chữ.

## 20/11/2026 — phản hồi Kho tệp, phân biệt bản đã giao và ứng viên

Bản đã đối chiếu gần nhất: PR778, CI44564519425 hai job đạt,
merge/runtimee49427e5e35378c0fc8b41d68b772af88501f556,
deploy44595126642 thành công60s;3dịch vụ/health/5+5assets khớp.
Receipt Issue689comment7011217772/PR7019399527 đã đóng. Các mục chờ
phát hành ngày19/11 bên dưới là snapshot lịch sử, không phải hàng đợi mới.

Ứng viên V07 chỉ sửa phản hồi thao tác ở hai JS: đọc hiện tại ready mới
báo thành công, đọc rỗng vẫn hợp lệ, lỗi báo lỗi và phản hồi cũ im lặng.
Các câu cố định có35key/105giá trị VI/EN/ZH; chỉ ba literal success máy chủ
hoặc fallback falsy được dịch, raw message khác giữ như trước. Không đổi
quyền/API/POST/key/revision/auth/engine/ví/ENV/dữ liệu/CSS/motion.
429/429ca action-local đạt;affected Node5000ca thực thi đạt,1bootstrap thiếu
external Bot authority giữ;Python90PASS17lỗiBASEgiữ/31locale-shellPASS.
Native6view/30PNGđã decode,GET thật/fault/recovery đạt;review không finding
chặn.153metadata rows/DB tạm,0blob;release/production chốt riêng.
Không coi đây là bằng chứng V07 đã chạy trên production.
[Báo cáo hiện hành](../docs/reports/vault-action-feedback-20261120.md).

## 19/11/2026 — Kho tệp, ứng viên sau OCR đã giao

Bản chạy hiện tại đã gồm OCR PR777, runtime5b11e63f178b4ff81c4546462a8cb3ddcdc99fb5;
phần Kho tệp dưới đây mới ở local, chưa triển khai. Ứng viên đổi chữ đầy đủ
VI/EN/ZH, bỏ intro/aside kỹ thuật và wrapper trống; giữ upload/bộ lọc/thẻ tệp/
phân trang/xem thông tin/khôi phục và điều hướng thật. 12 phép thay/3app/
90 khóa/148 nguồn bảo vệ. Physical6PASS21RED→27PASS;HTML đầu1PASS3RED→4PASS.

Nghiệm thu tiếp: thêm đúng1rule màu dark từ AGYR1, tổng4app/147protected;
hint3.51→8.84:1 đo thật. NativeBASE/current48views192PNG/owned0,
current0finding/996unknown giữ;1921Node/Python78 và CSSselection489old+3new
riêng đạt, không cộng overlap. Đây vẫn là ứng viên local, review/CI/deploy
chốt riêng, không nhận blob/output thật hoặc signedproduction từ các số này.

Giới hạn mặc định25MB được giữ, không đọc/đổi ENV thật để suy cấu hình.
Không đổi quyền, UUID, revision, counts, tên tệp/dự án/ngày khách hoặc API.
Metadata/form không chứng minh blob tải được. Integrationfeedback là phạm vi
riêng; native/hồi quy/CI/deploy/LIVE còn cổng trong
[báo cáo Kho tệp](../docs/reports/vault-customer-copy-20261119.md).

## 19/11/2026 — Đọc chữ từ ảnh, PDF và PDF quét sang Word

Ứng viên đổi chữ/metadata/bố cục ba trang thành đầy đủ VI/EN/ZH; bỏ
panel giải thích kỹ thuật và mô tả lặp, giữ form nguồn/ngôn ngữ/lịch sử/
kho tệp/quyền. 19 phép thay/3 tệp ứng dụng/36 khóa,148 nguồn bảo vệ;
bốn worker R1 exact. Physical10đạt18RED→28đạt;HTML đầu1đạt9RED→10đạt.
Đọc chữ không dịch; Word chỉ chữ, không hứa giữ hình/bảng/phông/bố cục.
PDF20MB/5trang và mã auto/vi/en không đổi.

Cờ/form không chứng minh Tesseract/gói ngôn ngữ hoặc đầu ra. Không chạy
OCR/provider/ví khi kiểm giao diện. Word cần ba phụ thuộc thật; QA chỉ
bật trong child tạm, không đổi cấu hình máy/VPS. CI/deploy/live là cổng
riêng. [Báo cáo](../docs/reports/document-ocr-customer-copy-20261119.md).

## 19/11/2026 — PDF sang ảnh và PDF sang Word

Ứng viên dùng đúng VI/EN/ZH ở tên trang, mô tả, ô chọn PDF, xác nhận,
hướng dẫn và lịch sử. Bỏ các panel giải thích kỹ thuật; liên kết kho tệp
được đưa vào chân biểu mẫu. Không thêm ô trống hoặc thay xử lý tệp.
PDF sang Word chỉ nhận chữ có thể bôi chọn; không nhận dạng chữ trong ảnh
và không giữ hình ảnh, bảng, phông chữ hay bố cục. Giới hạn hiện tại
20 MB/30 trang được đọc từ mã nguồn, không thay trong đợt này.

Ba phiên Antigravity R1 trả đúng phiếu; 13 phép thay/3 tệp ứng dụng,
28 khóa dịch mới/148 tệp bảo vệ. Physical BASE 5 đạt/11 RED → 16 đạt;
HTML đầu BASE 1 đạt/6 RED → 7 đạt. Hai trang native mỗi trang 24 cấu hình
đã chạy BASE và GREEN, mỗi nhóm dọn tiến trình sở hữu về 0. Kết quả
CI/triển khai/production và đầu ra tệp là các cổng riêng, chưa suy từ đây.
[Báo cáo](../docs/reports/document-convert-customer-copy-20261119.md).

## 19/11/2026 — Bỏ giải thích kỹ thuật ở Lịch sử ảnh

Ứng viên bỏhai panelcuốitrang vàbacụmnhãnphụ ởmànchờ/lỗi/chưaquyền,
khôngđểkhungtrống. Các hướngdẫn chính,nút thửlại,quyềnvàdữliệugiữ.
Đãđo4điểmchỉnh1appfile/150appfilesbảovệ;physical24PASS.
Nhómliênquan1632/1635đạt;baexpectationcũcount1đượcđổiđúng0theo
removalđãduyệt,3retestđạt. Khôngđổiứngdụngthêmđểépbàikiểmtra.
NativeFULL6trang24samplesđạt0notes0state-meta,54GETthật48controllederrors,
core/schema/audit/sourceheld27owned0. Empty/guardnativechỉunit;
CI/runtime làcổngriêng,chưađượcsuytừkiểmtracụcbộ.
[Báo cáo](../docs/reports/image-history-technical-cleanup-20261119.md).

## 19/11/2026 — Tiêu đề, danh sách và thông báo Lịch sử ảnh

Ứng viên dùng đúngVI/EN/ZH cho tiêu đề trang, hướng dẫn danh sách, màn trống,
nút thử lại và thông báo làm mới. Bỏ chỉ số không phục vụ thao tác và khung
giải thích ranh giới;giữ ba liên kết công cụ gọn. Không đổi quyền hoặc dữ liệu.
Đã đo19điểm chỉnh/4tệp ứng dụng đổi/147tệp bảo vệ.97ca hành vi mới có BASE;
1904Node đạt và ba reader nguồn cũ được sửa biên hữu hạn,3/3đạt;12Python đạt.
EMPTYnative6trang/90witness/12ảnh/22owned0. FULLR6đạt6trang/24states/
162witness+12toast/78ảnh/27owned0,54GETthật48lỗicókiểmsoát.
CI/runtime chốt riêng;không nhậnfullfilenamepaint doellipsis chủ ý.

Ứng dụng tự thử lạiGET ba lần;muốn quan sát lỗi phải đi hết bốn lượt.
Thông báo thật tự tắt sau6500ms và không nhận chuột theo thiết kế;ảnh chụp
pixel và text-range dùng để kiểm việc nhìn thấy,không sửaCSS cho bài kiểm.
Hai khối giải thích kỹ thuật cuối History còn là việc kế tiếp,không nhận toàn
trang sạch. Không tạo ảnh hoặc thay dữ liệu khách.
[Báo cáo](../docs/reports/image-history-customer-cleanup-20261119.md).

## 11/11/2026 — Giữ nội dung hiện hành và thử lại đúng lần lưu

Bản sửa ứng viên cho công cụ kế hoạch từ tham chiếu giữ nội dung đã có khi tạo
lại thất bại; phản hồi cũ không thay nội dung mới sau đổi trang hoặc lựa chọn.
Lưu đang chờ khóa lựa chọn và không gửi thêm một lần lưu khác. Nếu mất phản hồi,
người dùng thử lại đúng lần lưu để nhận cùng kế hoạch, không tạo bản ghi trùng.
Hai công cụ từ ảnh và từ tham chiếu đã được kiểm tra riêng bằng dữ liệu cô lập;
việc lưu chỉ tạo dữ liệu trong môi trường kiểm tra, không chạm dữ liệu khách.
Phần đăng nhập, quyền, thanh toán và bộ xử lý tạo nội dung giữ nguyên. Phát hành
và bản chạy thực tế có receipt riêng; không suy kiểm tra cô lập thành signedLIVE.
[Báo cáo](../docs/reports/reference-planner-currentness-20261111.md),
[phiên kiểm tra](../KIEM-THU/PHIEN-REFERENCE-CURRENTNESS-20261111.md).

## 11/11/2026 — Nhãn loại tài khoản và thông báo Tổng quan

Candidate chỉ định dạng3mode đăng nhập bằng nhãnVI/EN/ZH trên3ô hiển thị;
`standard` không phải hội viên/VIP hay quyền,tránh hứa có mật khẩu khi thiếumode.
13đoạn chữ và2lời giải thích đầu thẻ được dọn;loading/error/guarded/empty/ready,
nút thử lại/liên kết và dữ liệu vẫn giữ.612Node/51Python/72comparators đạt;
nativeR2 và exactdeploy có receipt riêng,không suy local thành signedLIVE.
[Báo cáo](../docs/reports/dashboard-customer-copy-20261111.md),
[Tester](../KIEM-THU/PHIEN-DASHBOARD-CUSTOMER-20261111.md).

## 11/11/2026 — Câu chữ hồ sơ và Tổng quan dễ hiểu

Candidate thay33khóa VI/EN/ZH tại hồ sơ,đăng nhập,hướng dẫn Bot và Tổng quan;
bỏ một ghi chú audit lặp và khối giải thích triển khai cuối Tổng quan. Không đổi
form,quyền,liên kết,lệnh,trạng thái tải/lỗi hay dữ liệu. Cảnh báo cùng tài khoản
Telegram,không tự gộp theo email,xác nhận và chính sách xóa dữ liệu riêng vẫn giữ.
145Node/138Python/48renderercomparators/24nativeviews đạt;12lượt nhậpDOM rồi Tab
và khôi phục không lưu. QA chỉ localhost3tài khoản giả,6kế hoạch18cảnh giữ nguyên,
0ghi sản phẩm/provider/ví/egress/.env/media;42tiến trình sở hữu đã dọn về0.
Không suy từ bộ này rằng toàn ứng dụng hết chữ kỹ thuật hoặc motion hết giật.
Deploy/exact runtime và signed LIVE có receipt riêng;ở mốc tài liệu này chờ ship.
[Bằng chứng/giới hạn](../docs/reports/account-dashboard-plain-language-20261111.md),
[phiên Tester](../KIEM-THU/PHIEN-PLAIN-LANGUAGE-20261111.md).

## 09/11/2026 — Focus chỉ thuộc lượt dựng hiện hành

Candidate focus thêm token mount trong RAM; completion cũ không lấy focus trên
DOM mới có cùng ID. Current/error/fallback giữ selection và preventScroll.
Node 1915/1915, Python motion 18/18, native 20/20; đây là local QA có timing
adapter, chưa phải production hoặc native API đã đóng. Không đổi dữ liệu/auth.
[Receipt](../docs/reports/motion-focus-20261109.md),
[phiên Tester](../KIEM-THU/PHIEN-MOTION-FOCUS-20261109.md).

## 09/11/2026 — Quyền sở hữu chuyển trang và hiệu ứng không lặp khi cập nhật

Candidate motion giữ lượt thay thế hiện hành riêng từng main; callback native cũ
không dựng/enter lên nội dung mới. Bỏ animation vô điều kiện của toàn bài, giữ
hiệu ứng vào trang riêng và reduced-motion. Cuộn Landing dùng cùng snapshot;
workspace chụp viewport trước vòng đổi class/style. Không thay dữ liệu/hydration,
route, auth authority, backend, provider hoặc ví. Node1907/1907, Python18/18;
đây là bằng chứng local, không phải trạng thái production đã phát hành.

[Receipt và giới hạn](../docs/reports/motion-20261109.md),
[phiên Tester](../KIEM-THU/PHIEN-MOTION-20261109.md). Tải đầu còn tác vụ dài;
không suy từ việc bỏ hiệu ứng lặp rằng toàn app hết giật.

## 08/11/2026 — Locale và công cụ âm nhạc

Đã dịch chữ cố định VI/EN/ZH của tiêu đề, biểu mẫu, kết quả và ghi chú công cụ;
giữ nguyên nội dung khách/máy chủ, route, action, ID, scalar option, quyền và giới hạn.
Một quy tắc mobile nâng chữ ô nhập composer lên16px; desktop vẫn15px.

Toàn Node đạt1.871/1.871 với catalogue chuẩn khóa SHA. Locale418/418, renderer36/36,
tương tác30/30, HTMLResponse39/39 và Chrome54/54 đạt. Đây là QA cô lập, không
tuyên bố có đầu ra provider hay production LIVE.

Bằng chứng hiện tại và manifest nguồn được giữ tại [receipt phát hành](../docs/reports/locale-release-20261108.md) và [phiên Tester](../KIEM-THU/PHIEN-LOCALE-20261108.md). Không dùng số liệu lịch sử bên dưới thay cho đợt này.

Không sửa Bot, route-engine, auth authority, backend/API/schema, ví/PayOS,
provider, ENV hoặc dữ liệu production. Runtime SHA và LIVE phải kiểm riêng.

## 07/11/2026 — Chỉ xác nhận lưu khi phản hồi có bản ghi đúng hợp đồng

Candidate AP195-ACK-TRUTH kiểm ba phản hồi tạo/sửa/đổi trạng thái trước khi
cập nhật giao diện. Bản ghi phải có11trường metadata đúng kiểu, UUID hợp lệ,
nền tảng/mục tiêu/trạng thái hợp lệ và phiên bản nguyên dương. Sửa/đổi trạng
thái phải trả đúng ID yêu cầu, so không phân biệt hoa/thường. Trạng thái ngoài
và trong bản ghi phải khớp; tạo mới là bản nháp, đổi trạng thái đúng lựa chọn.

Phản hồi không hợp lệ không được báo thành công, thay dữ liệu, xóa bản gõ,
điều hướng hoặc kích hoạt lượt đọc chi tiết. Vẫn giữ dữ liệu/bản gõ hiện tại
và mở lại nút. Đây không phải rollback: máy chủ có thể đã ghi thành công;
client chỉ chưa xác minh được dữ liệu trả về. Không tự gửi lại mutation.

Đã đo100ca ACK:22đạt/78lỗi trước sửa→100/100; cùng48ca currentness đạt148/148.
FullNode1.818/1.818; native2/2, gồm3envelope ghi gốc→5clientcontrols và hai
replay UUID hoa/thường. Browser18/18 thao tác form thật ở360/1440 với phản hồi
đúng/thiếu/sai; bản gõ và trạng thái cũ được giữ khi báo lỗi. ReviewC0/I0/M0;
19helper và currentnessMap giữ nguyên. Dữ liệu native là DB tạm; browser là
bootstrap/API tổng hợp localhost, không phải signed production LIVE.

Không thêm giới hạn độ dài/ngày/URL hoặc trần phiên bản của lịch nhắc cho
ACK. Chuỗi tùy chọn rỗng, phiên bản lớn và trường bổ sung vẫn được giữ. API,
auth/backend/schema/ví/provider/Bot/motion không đổi. Việt hóa và phản hồi theo
ngôn ngữ Campaign vẫn là phần tiếp theo, không đóng bằng bản sửa này.

## 07/11/2026 — Phản hồi ghi kế hoạch chỉ thuộc giao diện còn hiện hành

Candidate AP195 giữ đúng phạm vi tạo/sửa/đổi trạng thái kế hoạch. Sau khi rời
trang, thay phiên/tài khoản, đổi mã chống giả mạo hoặc mất quyền thao tác, phản
hồi cũ không cập nhật giao diện, hiện thông báo, xóa bản gõ hoặc điều hướng.
Chốt cũng áp dụng khi phản hồi ghi đã về nhưng lượt tải chi tiết còn đang chờ.
Lỗi của lượt hiện hành vẫn được hiển thị; không che lỗi để báo thành công.

Mỗi phạm vi chống gửi trùng hiện có giữ một identity riêng trong RAM. Hai bản
ghi hoặc thao tác độc lập không vô hiệu hóa nhau; bấm trùng bị từ chối không
làm mất lượt đã gửi. Các nút chung chỉ mở khi không còn lượt hiện hành cùng
nhóm đang chờ. Trang tự rà soát giữ đường dẫn thao tác riêng với trang đang xem.

Đã đo 48 ca trước sửa:16 đạt/32 lỗi; sau patch48/48 đạt, toàn bộ Node1.718/1.718.
Native2/2, gồm ba envelope ghi nguyên gốc từ DB tạm qua client thực, chống gửi
trùng, CSRF và kiểm tài khoản khác. Browser12/12 thao tác bấm form thật ở360/1440
đạt; dữ liệu/phiên/API là tổng hợp localhost, không phải production LIVE.
Review C0/I0/M1; điểm nhỏ là route control mô phỏng đã sửa và kiểm lại busy.
API/auth/backend/receipt,14helper được khóa và chuyển động giữ nguyên. Việc
dịch toàn bộ Campaign, validation ACK và signed production UI vẫn chưa đóng.

## 07/11/2026 — Giữ bằng chứng khi ma trận kiểm tra thất bại

Run main `42324003356` hoàn thành 456 cấu hình, 455 đạt và một lỗi ở Dashboard
VI/sáng/768px. Cùng cây ứng dụng trước đó đạt 456/456 trong PR683. JSON/ảnh đã
được runner ghi trước khi báo lỗi nhưng bước tải bằng chứng bị bỏ qua, nên điều
kiện chính xác gây lỗi vẫn CHƯA XÁC ĐỊNH. Không coi đây là xác nhận lỗi ngẫu nhiên.

Candidate CI-OBS-001 chỉ thêm `if: always()` vào bước tải bằng chứng đăng nhập.
Runner, ứng dụng, 456 tiêu chí, exit thất bại, quyền, ENV và triển khai không đổi.
Hợp đồng trước sửa 4 đạt/1 lỗi; sau patch Antigravity 5/5 đạt, review C0/I0/M0.
22 lượt chẩn đoán Dashboard giới hạn đạt không thay thế ma trận đầy đủ hoặc chứng
minh nguyên nhân đã được sửa. CI mới phải giữ và đọc JSON/ảnh, kể cả khi có lỗi.
Không có thay đổi provider, ví, dữ liệu production hoặc chuyển động.

## 07/11/2026 — Lịch nội dung: thông báo sau thao tác và phản hồi còn hiện hành

Candidate tiếp nối bản giao diện đang triển khai
`f70d653da80642c9a844a05179a46d3277a464ca`. PR682 chỉ đóng phần renderer/trình bày;
rà soát toàn luồng phát hiện toast lọc/đổi tháng/làm mới còn VI và từ kỹ thuật.
Bản tiếp nối dịch đúng tám câu cố định theo VI/EN/ZH, giữ nội dung ngoài bảng dịch
đi qua helper/catch. Không dịch lại dữ liệu lịch hoặc thay xử lý lỗi GET đã có.

Ba thao tác đọc dùng lại chốt request/session/route/selection hiện hữu để kiểm
tra sau await, trong catch cục bộ và trước khi mở lại controls. Khi chuyển trang,
đổi phiên/tài khoản, đăng xuất, đổi cửa sổ hoặc có lượt mới, phản hồi cũ không
được báo lỗi/thành công hoặc mở nút của ngữ cảnh mới. GET cũ vẫn có thể kết thúc
trên mạng; không hủy request hoặc thay quyền/đường dẫn/kiểm tra phản hồi đọc.

Đã đo trước sửa: 108 ca gồm 25 đạt/83 lỗi; ba positive control và chín thứ tự
phản hồi mới hoàn tất trước vẫn đạt, chứng minh cần giữ chốt dữ liệu đọc cũ.
Sau patch: 108/108 tập trung và 1.670/1.670 Node toàn bộ đạt; 9/9 Python/native/
hợp đồng, gồm ba GET thật từ DB tạm tới đủ chín toast action/locale. Review
C0/I0/M0; 219 khóa nhóm cân bằng và 8.950 giá trị EN cũ giữ nguyên.

Browser 36/36 cấu hình bấm nút thật (ba action × ba locale × sáng/tối ×360/1440)
đạt: mỗi lần đúng một GET QA, cửa sổ hiện tại cập nhật và toast nhìn thấy đúng
ngôn ngữ; không lỗi trang/console/request ghi/ngoại mạng/không biết nguồn.
Bootstrap của browser là tổng hợp và initial auth hydration được chặn trong bản
phục vụ QA; phản hồi GET là nguyên gốc từ DB tạm. Đây không phải kiểm tra phiên
đăng nhập production. API, DTO, auth/CSRF/quyền, retry, schema, Bot/provider/ví/
PayOS và motion không đổi. CI, deploy/runtime và signed UI vẫn là cổng riêng.

## 07/11/2026 — Lịch nội dung: đúng ngôn ngữ, trạng thái và thao tác

Candidate từ bản đang triển khai `9137c0c037995b59e178edc1055eec825ace6f73`,
chưa phát hành đợt Calendar. Tên “Lịch nội dung”/“Content calendar”/“内容日历”
được dùng ngay từ HTML ban đầu và sau khi giao diện được dựng. Mô tả, số mốc,
phần vượt quá ba thẻ trong một ngày và tiêu đề dự phòng đều theo locale. Tên
khách đã nhập, kể cả chữ Media/Studio hoặc tên Facebook/TikTok, không bị dịch.
Sanitizer, giới hạn 180 ký tự, dữ liệu, số đếm và liên kết bản ghi giữ nguyên.

Hai khối giải thích tĩnh được bỏ khỏi Calendar, không để khung rỗng. Hai liên kết
tới kế hoạch và hàng tự rà soát giữ nguyên; số mốc phù hợp chuyển vào đầu bộ lọc
và chỉ xuất hiện sau khi đọc xong. Đang tải, tải lỗi và chưa có quyền xem có thông
báo riêng; không trình bày như kết quả rỗng hoặc số 0 đã xác nhận. Ô nhập/chọn
Calendar ở chiều rộng ≤620px dùng 16px; các CSS khác không đổi từng byte.

Đã đo: 39/39 Node cho ngôn ngữ/trạng thái/trình bày, 8/8 Python/native cho HTML,
renderer và API tháng/quyền sở hữu; toàn bộ Node 1.562/1.562. Review độc lập
C0/I0/M0; 211 khóa `campaignUi.*` cân bằng mỗi locale và 8.943 giá trị EN cũ
không đổi. Ma trận browser 90/90 cấu hình đạt, không lỗi trang/console hoặc request
API/ngoại mạng/ghi/không biết nguồn; không tràn trang. Các phép so
sánh xác nhận biểu mẫu bộ lọc và hai anchor cuối trang giống nguyên văn BASE.

Lịch vẫn chỉ đọc một khoảng tháng của tài khoản, tối đa 200 mục, không tự đọc
toàn bộ lịch sử hoặc tạo lời nhắc/lịch đăng/tác vụ. API, xác thực, CSRF, stale
guards, schema, Bot, provider, ví, PayOS và motion không đổi. Provider/ví/dữ liệu
production mutation bằng 0. CI, triển khai/VPS và signed production UI là các cổng
riêng; không dùng QA tổng hợp hoặc HTTP200 để khẳng định đầu ra bên ngoài.

## 06/11/2026 — Đính chính phản hồi Gói rà soát trước khi đăng

Bản đang phục vụ trước đợt sửa này là `5aa0683c72b79445e525d8c33c4dd0eecf8934eb`
(PR680). Những mô tả phía dưới rằng thông báo không khớp bảng luôn được giữ nguyên
chưa đúng ở bản đó: helper đã thay nội dung bằng phản hồi chung. Kiểm tra bổ sung
42 ca có 21 ca lỗi: 12 ca mất thông báo lạ, ba ca còn từ tiếng Anh trong tiếng Việt
và sáu ca thiếu ánh xạ thông báo cố định thực tế của máy chủ.

Candidate tiếp nối chỉ sửa bảng/helper phản hồi trong `integration.js` và các dòng
dịch phản hồi trong `portal-i18n.js`. Thông báo không rỗng ngoài bảng được giữ nguyên,
kể cả tên giống thuộc tính prototype; bảy thông báo cố định dùng catalog. Hai khóa
mới đưa tổng `publishReview.*` lên 70 ở mỗi ngôn ngữ, mọi giá trị EN cũ giữ nguyên.
Không thay chữ ký/helper caller, API, currentness, xác thực, CSRF hay hợp đồng receipt.

Sau patch Antigravity, 119/119 Node tập trung và 1.523/1.523 Node toàn bộ đạt. Bộ
Python/native liên quan đạt 10/10, gồm phản hồi native thực tế trong DB tạm đi qua
bundle integration và toast ở ba ngôn ngữ. Nội dung riêng không bị dịch hoặc thay
bằng chữ chung. Provider, ví và thay đổi dữ liệu production bằng 0. CI, triển khai,
revision VPS và giao diện production có đăng nhập vẫn là các cổng riêng; candidate
này chưa được gọi là LIVE. Calendar chưa có thay đổi ứng dụng, motion vẫn để cuối.

## 06/11/2026 — Gói rà soát trước khi đăng

Candidate từ runtime `c709afa6947a8653ea27791cd86b9dad7a36f13b`, không phải LIVE.
Receipt hợp lệ giữ `execution` và 12 cờ ranh giới `false` sau chuẩn hóa lặp; receipt
sai vẫn bị loại. Đã đo 77 Node, 10 Python/native và full Node1.481/1.481. 68 khóa
Publish Review cân bằng VI/EN/ZH, EN cũ giữ nguyên; customer fields không dịch.

Currentness so epoch phiên, tài khoản, route, capability, authenticated và CSRF chỉ
cho action `publish-review-pack-compose`; response cũ không merge/toast/mở control.
Feedback cố định success/guard/invalid/error map theo locale; message động lạ giữ
nguyên. API chung, auth, schema, provider, ví, PayOS, Bot và motion không đổi.
Provider/wallet/production mutation=0. Signed UI production, CI, deploy và runtime
revision là cổng riêng; không suy từ fixture/HTTP200 thành đăng bài thật.

## 06/11/2026 — Gói rà soát trước khi đăng: biên nhận và phản hồi theo ngôn ngữ

Candidate bắt đầu từ runtime `c709afa6947a8653ea27791cd86b9dad7a36f13b`, chưa
merge/deploy trong đợt AP192 này. Biên nhận hợp lệ trước đây bị mất sau lần chuẩn
hóa thứ hai vì chỉ giữ `package`; bản sửa giữ đúng `execution` và 12 cờ ranh
giới `false` đã được máy chủ xác minh. Receipt thiếu cờ, cờ `true`, sai execution,
field thừa hoặc package sai vẫn bị loại.

Đã đo: 77 kiểm tra Node cho copy/receipt/currentness/feedback, 10 kiểm tra
Python/native, và full indexed Node 1.481/1.481. Native API→renderer giữ nguyên
tiêu đề, chú thích, thẻ chủ đề, CTA và yêu cầu gốc của khách ở cả ba ngôn ngữ;
không dịch hay lưu thêm nội dung khách. 68 khóa `publishReview.*` cân bằng ở
VI/EN/ZH; mọi giá trị EN cũ giữ nguyên. Feedback cố định success/guard/invalid/
error đi qua catalog; thông báo động không khớp bảng vẫn giữ nguyên.

Currentness của request chỉ áp dụng cho action native này: so epoch phiên, tài
khoản, route, capability, authenticated session và CSRF; response cũ không được
merge, toast hoặc mở lại nút của lượt mới. Không hủy request mạng, không đổi API
chung, auth, CSRF, schema, ví, PayOS, provider, Bot hoặc motion. QA browser/CI và
signed production UI là các cổng riêng; chưa gọi đây là output đăng bài thật.

## 06/11/2026 — Chiến lược kênh: bản trình bày đa ngôn ngữ

Candidate từ BASE `8c85f84966ab3e0f53bf97a2999e221b23901bcf`, chưa merge/deploy.
Trang danh sách và chi tiết dùng tên “Chiến lược kênh” trong VI, “Channel strategy”
trong EN và “频道策略” trong ZH ngay từ HTML ban đầu. Nhãn, gợi ý nhập, lựa chọn,
tiếp thị liên kết, khôi phục và tên hoạt động đi qua bộ dịch; tên/nội dung khách,
giá trị lưu, phiên bản, trạng thái, quyền và thao tác máy chủ không đổi.
Tổng 152 khóa của cụm cân bằng ở ba ngôn ngữ; mọi giá trị EN đã có giữ nguyên.

Đã đo: 29/29 Node về ngôn ngữ/giá trị/giới hạn phiên bản/điều hướng; 6/6 tiêu đề HTML;
review độc lập không có finding Critical/Important/Minor. Chi tiết trước đây lỗi
do gọi hàm chỉ tồn tại trong bundle khác; helper cục bộ nay giữ đúng phép kiểm tra
số nguyên 1–1.000.000. Không thay kiểm tra phiên bản hoặc quyền ở backend.
Font điện thoại của ba biểu mẫu được nâng từ 15px lên 16px khi ≤620px; CSS chỉ
chạm cụm này. Sau bản sửa font, trình duyệt 54/54 cấu hình đạt, 90/90 hợp đồng CSS
đạt; không lỗi trang/console/tràn hoặc request API/ghi/mạng ngoài trong ma trận.
Đây là template/renderer/CSS thật với dữ liệu tổng hợp, không phải signed LIVE.

Trang chi tiết và danh sách nay cùng chọn đúng mục Đăng bài; chỉ thêm một prefix
vào map có sẵn, không đổi resolver, URL hoặc quyền. Bộ native/CSS liên quan đạt
106/106; phép kiểm literal cũ được đối chiếu đúng map và bổ sung kiểm hành vi,
không bỏ qua hoặc hạ kiểm tra. CI và triển khai vẫn phải hoàn tất trước bàn giao.
Hồ sơ kênh là dữ liệu lập chiến lược riêng tư, không chứng minh tài khoản mạng xã
hội đã kết nối, tự đăng, số liệu phân tích hoặc đầu ra nhà cung cấp. Hai trang kế
tiếp là gói rà soát và lịch nội dung; lỗi kết quả hợp lệ biến mất ở gói rà soát đã
được tái hiện bằng native API→renderer và chưa được sửa trong candidate này.
Provider/wallet/production-data mutation bằng 0; chuyển động tiếp tục để cuối.

## 24/10/2026 — SD-D4: bật/tắt âm thanh gốc, giữ mức vừa dùng

Candidate trên PR661/Issue664, BASEba4b2dfa; chưa merge/deploy/LIVE.
Hai panel Lồng tiếng và Combo có native switch “Giữ âm thanh gốc”, nhãn
VI/EN/ZH và associated label. Tắt đưa range/number/review về0%; bật lại lấy
mức dương gần nhất1–100 trong bản nháp tab đã đăng nhập; chưa có mức nhớ hợp
lệ thì dùng100%, là mặc định Web trước đợt sửa. Nhập/kéo mức dương tự bật.
Mức0 vẫn chỉnh được bằng number/range, không có boolean thứ hai hoặc storage/API.
Đổi mode hoặc đi Kho giọng/Thêm giọng rồi quay lại giữ cấu hình. Đổi phiên/
tài khoản hoặc đăng xuất phải xóa draft, không mang mức nhớ sang người khác.
Dubbing0–200 và xác nhận tắt giọng riêng được giữ; không đổi engine/mixing.

Đã đo: NEW_TEST-only RED6assertion/0harness trước source rồi GREEN6;
focusedSubDub80, fullNode1307, isolatedPython85pass/1POSIXdeselected/
2warning cũ. Main signed QA48unique,96VoiceReturns,48modeLoops,48text2x;
nhãn nhỏ nhất270×44px, contrast text12.351554:1/focus5.860080:1,
unknown0,192servedassetchecks, errors/external/UIwrites/overflow0.
Đây là đo nhãn/focus cụ thể, không phải full-page WCAG hoặc OS text-scale.
Source review độc lập C0/I0/M0: đúng9records,17helper và676test cũ nguyên vẹn.

Supplement24nonvoice/12pending/6accountfences đã terminalPASS,42unique và
168servedassetchecks. Sáu401dựkiến làGETauth/me sauactual logout,mỗi ca1response
và1console exactURL/message;unexpectederrors0. Tester độc lập còn gate riêng.
Giới hạn đăng ký4/login8 mỗi60giây giữ nguyên; runner QA
giãn31giây giữa case tài khoản, không bypass rate-limit. Voice return dùng
URL hữu hạn theo mode+locale; kiểm state/theme thật thay vì so query string thô.
Upload/ASR/dịch, chọn profile giọng canonical, speaker detection, báo giá,
job/output/giao tệp vẫn T0. Nút âm gốc này là cấu hình local thật, không chứng
minh video đã được xử lý. Production revision/tài khoản/DB chưa đo trong task.

Evidence main48 SHA256 d48beec7b6eb94fed80ff0b2c0017cdc2dd9aaa36a88f343adfad48797275780.
Supplement42 SHA2565167f89c40152fc668649d8a0e63b3e00eddc1ca5790d5241612601038e72844.
Provider/wallet/productiondata mutation0; motion vẫn cuối cùng.

## 24/10/2026 — SubDub: chờ phiên hợp lệ trước khi chỉnh thiết lập

Phạm vi là candidate WebApp ở branch `webapp-r218-billing-ui-20261022`,
PR661/Issue664; không phải xác nhận đã chạy trên VPS. Checkpoint readiness
`26a966e2`, receipt6383548657; chưa push riêng, chờ một đợt E3 chung.

Khi shell chưa nhận được phiên đăng nhập đã xác nhận và CSRF chuỗi không rỗng,
mọi nút/input/select/textarea trong SubDub có native `disabled`; liên kết công cụ
công khai vẫn giữ. Một câu thông báo VI/EN/ZH xuất hiện đúng một lần, không thêm
thẻ rỗng. Khi hydrate phiên thật xong, form được dựng lại, thông báo biến mất và
cấu hình local được mở. Upload, ngôn ngữ nguồn và CTA xử lý vẫn khóa khi chưa có
contract/capability tương ứng. Không đồng nghĩa đăng nhập xong là có thể lồng tiếng.

Nguyên nhân lỗi đã đo: shell dựng controls trước signed draft session; capture
không ghi khi session chưa có, nhưng controls vẫn cho nhập và review đọc defaults.
READ72 ghi36early review mismatch, trong đó27case đổi control sau hydrate;
36stable không mismatch/đổi control. Không gọi tất cả36 là mất dữ liệu.
Bản sửa chặn authoring sớm; không mang draft ẩn danh sang tài khoản và không đổi
cổng xóa draft khi đổi phiên. E607 cache tránh thay HTML review giống hệt và
E608 focus khỏi sticky header được giữ nguyên.

Đã đo local: newunit6, focused74, fullNode1301, PythonCSS21 đều0fail; Python có
1warning cũ. Actual native72:36early bị chặn thao tác thường,72ready review khớp,
72mode roundtrips/288asset checks. Pending12 qua actual AX/visible, mincontrast
11.772481:1 ở VI/EN/ZH×light/dark×390/1440, unknown0, sauready không còn status.
Stable168:1218Editclick/336keyboard/1050edits/168VoiceReturns/504assetchecks,
nút44×44, không lỗi/overflow/external/UIwrite. Source+runtime review C0/I0/M0;
17helper/14file nhạy cảm/674test cũ và Chat không đổi so với readinessBASE.

Các số trên không phải generation/quote/job/output/LIVE. Tệp nguồn, giọng đã lưu
áp vào engine, nhận diện2/3–8/SmartMulti, báo giá, xử lý, giao tệp và reuse thật
vẫn thuộc T0; không tạo capability/giá/báo cáo giả để thay thế. Parent final21
yêu cầu, Tester, docs/provenance và CI exactHEAD còn riêng. Motion làm cuối.
Evidence: `reports/audit/R218-SUBDUB-AUTHORING-READINESS-QA-20261024.json`.

Production revision, số tài khoản/bảng/bản ghi production trong đợt này:
CHƯA ĐO, không đọc DBproduction. Provider/wallet/productiondata mutation0.


## 24/10/2026 — E3: sửa trực tiếp từ bảng xem lại

SourceEDIT cục bộ,chưa push/deploy: chỉ dòng cấu hình đang sửa được mới có
nút Sửa; dòng tệp/ngôn ngữ nguồn còn khóa không có nút giả. Sửa đưa focus
về đúng control ởmodeactive hoặc tabmode đang chọn,không đổi mode/URL/draft,
không remount/gửirequest. Control được đưa tức thời vào giữa vùng nhìn thấy,
tránh stickyheader;không thêm animation hoặc đổi motion. SourceCTA vẫnguarded.

Runtime tìm và sửa thêm2lỗi trong cùngEDIT:blurISOchange vẽ lại reviewHTML
khôngđổi làmxóa nút giữa mousedown/click;cache generatedHTML trênchínhregion
giữnodekhinộidungkhôngđổi. Nativefocus đôi khi giữ SELECTdướiheader65px;
optional instantcenter scroll chỉvalidtarget giúpnhìnthấycontrol. Không
sửaauth/sessionbusiness/engine/provider. TestREDtrước mỗi sửa,giữoldtests.

Finalsigned168:1218click/336EnterSpace/1050sửagiátrị+review/168modeLoops/
168VoiceReturns;target44x44,textmin12.35155/focusmin5.86008/unknown0;
2xgeometry/504LFassets/errors-external-UIwrites-overflow0. Node1295/focused68/
unit8/PythonCSS21/sourceC0I0M0;15helpers12files673oldtestsChatunchanged.
E607probe0mutation/clickgiữ;E60815actionsđềunhìnthấy ở320375390.
Evidence `reports/audit/R218-SUBDUB-REVIEW-EDIT-QA-20261024.json` giữ failhistory,
specamendments vàQAprovenance;server/DBtạm đãdọn. READINESS/finalE3/Tester/
delivery cònmở;khônggọiUIEditPASS làupload/engine/quote/output/LIVE.

## 24/10/2026 — E3: nhóm giọng gọn, đủ bảy lựa chọn

SourceGROUP cục bộ,chưa push/deploy: giữ mộtfieldset và bảy native radio;
chia bốn hàng Mặc định/Đã lưu/Thêm giọng/Tự động thông minh,không thêm card
hướng dẫn. Nữ/Nam; Thư viện giọng; Giọng tự thêm; Auto2/3–8người/SmartMulti
luôn hiện trong hai mode lồng tiếng. Tên đầy đủ giữ trong ARIA và review;
callback/draft/Voice link/capabilityguard không đổi. Đây là nhóm lựa chọn UI,
không chứng minh saved-profile application, nhận diện người nói hay lồng tiếng.

Signed QA84:588click/588ArrowRight/168VoiceReturns/84modeRoundTrips,252LF
assethashes;1008mẫuchữ+84focus,min8.836529:1/unknown0,targetmin75.47x44,
text2x/overflow0.36so sánh matched ngắn hơn65.20–156.36px. Supplemental84
chứng minh82Defaultpair vừa ngang cùng hàng,2ENCombo320 hẹp đượcwrap;
48phoneAuto xếp3hàng;84nonvoice toàntrang không còn visible voice controls.
Node1287/focused60/unit6/PythonCSS21,source+supplement review C0I0M0.
R1/R2handoff fail được giữ lịch sử;Solxhigh chỉ sửa packet/newunit,không có
R3/đổi lại production logic. Owned QA đã tắt/tempDB dọn/listener6821=0.
Evidence `reports/audit/R218-SUBDUB-VOICE-GROUPS-QA-20261024.json`.
EDIT/READINESS/finalE3/Tester/delivery còn mở;motion cuối,goal ACTIVE.

## 24/10/2026 — E3: slider âm lượng mobile đủ rộng

SourceRANGE,chưa push/deploy E3: ởviewport<=480px, slider được đặt nguyên
hàng đầu; ô số và phần trăm ở hàng dưới. Chỉ mộtblockCSS9dòng,khôngđổiJS/
giátrị/handler/track/thumb/mute/draft. Tablet/desktop>480px giữ3cột cũ.

ActualRED12phone+24desktopbaseline:320pxDub62x44,Combo36x44. GREEN72
đạt48phone slider min200x44 và24desktop exactgeometry nhưBASE. Main144
VoiceReturns,followup24scenarios bổsung48modeRoundTrips/48VoiceReturns;
number/range/review/liveoutputs,muteack0→200,lane/target/customISO đều giữ.
216LFassethashes/0errors-external-UIwrites-overflow;Node1281/focused54/
PythonCSS21/sourceC0I0M0. Ba ảnhfieldset sáng/tối320 vàdesktop đã xem.
Followup24làscenario bổsungtrongcùngsubsetviewport,khôngđếmlà24configmới.
Evidence `reports/audit/R218-SUBDUB-MOBILE-RANGE-QA-20261024.json`.
UIvolumeđạt khôngphảiaudiomixingoutput;GROUP/EDIT/READINESS/finalE3 còn mở.

## 24/10/2026 — E3: nhãn chọn và chữ hướng dẫn SubDub

Source nhánh, chưa push/deploy E3: hai select Quy tắc dòng/Hiển thị phụ đề
Combo được gắn label-for/id riêng, không đổi tên trường/giá trị/event. Chữ
hướng dẫn/mute/error/review và ghi chú giọng dùng ink hiện có trong đúng
SubDub. Selector đủ mạnh để không bị theme tối phía sau ghi đè; không dùng
important, không đổi token/màu nền hay logic. R1 thiếu độ ưu tiên là lỗi spec,
R2 chỉ sửa selector. LABEL vẫn bản R1, không có R3 hoặc viết lại production.

Stable-signedQA48 đạt24association/keyboardHome/mode-return/review;768mẫu
helpernormal-mute-invalid có min8.83653:1,unknownbackground0,0label/textfail/
pageerror/external/UIwrites/overflow. Node1281/PythonCSS21/reviewC0I0M0;
hai ảnhreview sáng/tối390 đã xem. Không gọi đây là fullpageAA/engine/LIVE.
Firstenhancedprobevi-dark1440 gặp reviewline-rule mismatch,causeUNKNOWN;
chờactualauthenticatedbootstrap trướcfirstinteraction thì48 đạt,nhưng
parentE3-READINESS vẫn mở,khôngcoilàrootcausefix. RANGE/GROUP/EDIT còn làm.
Evidence `reports/audit/R218-SUBDUB-LABEL-CONTRAST-QA-20261024.json`.
D3 đã deliveredHEAD79cd75d3/CI40063985662bothSUCCESS456/receipt6380165981.

## 24/10/2026 — SubDub: bỏ report rỗng và dòng giá chưa có dữ liệu

Source nhánh D3, chưa deploy: hai dòng giá/chi phí tĩnh chưa được cấp dữ liệu
được đánh dấu riêng rồi ẩn. Mode, settings, số dư được server chiếu và lý do
khóa nguồn/CTA giữ nguyên; không tính giá hay tự điền số dư. Reportwrapper
chỉ ẩn khi guarded và chỉ có header/emptychild. Childstate/status khác hoặc
thêm directoutput đều làm wrapper hiện lại; không che trạng thái có dữ liệu.

Đã đo RED48→GREEN96,336 lượt chọn7lane/96Voice returns,480 selector diagnostics,
288assetLFhashes,0errors/external/UIwrites/overflow. Reviewsettings kiểm đúng
keyset theo mode, kể cả customISO thêm dòng hợp lệ. Balance text bằng baseline;
diagnostic `0 Xu` chỉDOM,khôngphải ví thật. Gap review→tools16px đúng gridgap
ởVI/lightdark/390; hai ảnhreview theo vùngcuộn đã xem. Fullpagecapture bịclip
ởscrollcontainer không được dùng làm bằng chứng toàntrang khôngtrống.
Node54focused/1281full,PythonCSS21,Tester32/1POSIXdeselected; reviewC0/I0/M0.
Evidence `reports/audit/R218-SUBDUB-EMPTY-REVIEW-QA-20261024.json`.
C3 đã deliveredHEAD00a34c2b/CI40061704379bothSUCCESS/receipt6379877100.
E3/AXreadiness, upload/engine/reportthật/motion/production/LIVE còn mở.

## 24/10/2026 — SubDub: dọn mô tả giọng thừa, giữ đủ lựa chọn

Source nhánh C3, chưa deploy: chỉ thêm một rule CSS để ẩn fieldset Smart
đang guarded (legend và hai đoạn văn trùng, không điều khiển/dữ liệu) và hint
chung bị lặp. Vẫn giữ một ghi chú có aria-describedby, đủ7 radio Nữ/Nam,
Đã lưu/Tự thêm/Auto2/AutoMulti3–8/Smart, ba callback Auto riêng và link Voice.
Không xóa DOM/copy, không đổi JS/gate/engine; non-guarded Smart không match
selector. CSS diagnostic statusready không phải capability thật.

ActualRED24 còn thấy box/hint; finalGREEN48 VI/EN/ZH/theme/mobile-tablet-
desktop-landscape ẩn box/hint khỏi visual/AX, note1/radio7/checked1. Đã chọn
336 lượt lane,96 lượt saved/custom sang Voice rồi về; giữ target/customISO,
mix0/200/B4search/review/sourceCTAguarded. 144assetLFhashes khớp; lỗi trang,
request ngoài/UIwrite/overflow0. Node54focused/1281full,Python21 và review
C0/I0/M0 đạt. Evidence `reports/audit/R218-SUBDUB-VOICE-CLARITY-QA-20261024.json`.

Lượt green đầu hoàn tất30 dòng rồi AX-note mismatch ởENdark844; visualnote
vẫn có, snapshot lỗi không được lưu nên causeUNKNOWN. Probe ba trường hợp
cùng kích thước đều có note trongAX. QA được bổ sung chờ đúng ngôn ngữ DOM
trước freshAX và ghi rawfailure; final48 đạt, không đổi thêm app hoặc tuyên
bố rootcause đã sửa. E3 còn phải rà readiness/hydration và motion làm cuối.
QA temporaryDB/auth setup có writes, không provider/ví/production mutation.

## 24/10/2026 — SubDub: tìm ngôn ngữ trong cấu hình hiện có

Source nhánh, chưa deploy: ba mode Phụ đề dịch/Lồng tiếng/Combo có ô tìm theo
mã hoặc tên ngôn ngữ VI/EN/ZH, dùng native select 21 mã hiện có. Phụ đề gốc
không có ô tìm đích. Gõ không dấu, tiếng Anh hoặc tiếng Trung đều lọc cùng
catalog; không bổ sung mã hay tự suy capability của nhà cung cấp.

Lọc không đổi ngôn ngữ đang chọn: option hiện tại được giữ ngay cả khi không
khớp; count chỉ tính kết quả khớp. Không có kết quả thì giữ đúng option đang
chọn; xóa từ khóa trả đủ21. Chỉ chọn trong select mới cập nhật draft/review.
Query tối đa64 ký tự, không có name, không vào draft/request/storage/URL.
Native blur/change của search không capture hoặc render lại phần thiết lập.
Mode transition khôi phục danh sách trước khi áp draft: tránh mất target khi
panel sắp mở trước đó đã lọc mất option đó. Quay về từ Voice giữ target,
custom ISO, giọng và mix0/200; query tìm kiếm được đặt lại, không persist.

QA96 thực:72 target states/24 source-only, VI/EN/ZH, sáng/tối và8 cấu hình
viewport/theme. Các thao tác tìm/chọn/khôngkhớp/xóalọc/đổi mode/Voice return
giữ đúng cấu hình; status/label/placeholder mới có288 mẫu tương phản tối
thiểu5,2238:1, input16px/height46px; focus/AX/scopedtext2x không tràn ngang.
288 response/source LF hash checks khớp, errors/external/UIwrites0. Đây là
app QA đăng nhập/DB tạm, không client-flow/API response fixtures; auth setup
có ghi DB tạm. Không gọi upload/dịch/dub/provider hoặc thay tiền.

Antigravity R2 source được giữ nguyên10records. Solxhigh chỉ sửa newunit
sau hai handoff gate chưa đạt, không rewrite production/oldtests. Unit5,
focused73, fullNode1281, Python111 và review C0/I0/M0 đạt trong scope này.
Evidence `reports/audit/R218-SUBDUB-LANGUAGE-FINDABILITY-QA-20261024.json`.
C3 cụm giọng, D3 report rỗng, E3 full SubDub UI, engine/runtime và motion còn
checklist riêng. Không dùng UI này chứng minh tự dịch/lồng tiếng đã chạy.

## 24/10/2026 — SubDub: cỡ chữ ô nhập và các việc còn mở

Source nhánh sau MU07-A, chưa deploy: ô nhập/select có class portal-input
hoặc portal-select trong riêng SubDub dùng 16px thay vì kế thừa 15px. Chỉ
một rule CSS, không đổi JS, trường, giá trị, capability hay chốt thực thi.
96 cấu hình thực với 552 mẫu input đều 16px; chọn ngôn ngữ, Smart Multi,
âm lượng 0/200, đổi mode rồi chọn lại tab gốc giữ draft; source/CTA vẫn khóa.
288 asset hash chuẩn hóa LF khớp source; overflow/errors/external/UIwrites0.
QA auth/locale setup ghi DB tạm, không phải toàn bộ thao tác zero DB writes.
Node68 focused/1276 full và Python21 đạt; source review C0/I0/M0, exactR1.
Evidence `reports/audit/R218-SUBDUB-INPUT-FONT-QA-20261024.json`.

READ trước sửa còn thấy 36 trạng thái target thiếu tìm kiếm, 24 khối Smart
Multi lặp nội dung và 48 report rỗng. Những mục này theo thứ tự SD-B4/C3/D3,
không sửa ké trong rule cỡ chữ. Toàn bộ SD01..21 đã ánh xạ trong plan mới.
21 mã ngôn ngữ Web khớp catalog Git snapshot Bot đã pin; không dùng nguồn
đó chứng minh production/provider có thể xử lý mọi ngôn ngữ. Upload, nhận
diện/dịch/lồng tiếng, giọng đã lưu, quote, job, output và recovery còn cổng
canonical. Không chứng minh iOS autozoom, text scale máy thật hay motion.

## 24/10/2026 — Music MU07-A: xem lại các phương án sau báo giá

Source nhánh, chưa deploy: hai form Music giữ tối đa ba phương án đã nhận
trong memory của từng route/tab/phiên. Khi estimate không trả suggestions,
khách mở disclosure đóng mặc định “Xem lại các phương án”, dùng Copy/Apply
hiện có. Chọn hướng khác thay brief và khóa báo giá cũ; phải lấy báo giá mới.
Không lưu kho trình duyệt, không phục hồi quote/receipt hoặc tạo prompt/audio.
Logout, token đổi, flow thiếu/sai, error/guarded/confirm và suggestions rỗng
hoặc sai dạng xóa snapshot theo route. Không đọc token vào báo cáo/payload.

QA app đăng nhập thật với client flow fixtures có kiểm soát: 48 cấu hình,
VI/EN/ZH, sáng/tối, 360/375/390/768/844 ngang/1440. Có 2.304 mẫu chữ ở bộ
hiện tại và bộ giữ lại, tương phản tối thiểu 5,217:1; hover 48 mẫu tối thiểu
5,161:1, focus 48 mẫu tối thiểu 5,2:1. Summary >=44px, Enter/AX, giữ field,
đổi chế độ/Back, edit/new quote, logout/token và text2x đều đạt; tràn ngang,
lỗi trang, external request và UI write sau auth setup đều 0. 144 asset hash
khớp source sau chuẩn hóa LF. Đây không phải native quote/provider proof.

Root gap: estimate thay toàn bộ flow.data, làm mất gợi ý ở draft trước đó.
Hai lỗi tương phản thực tế cùng component được sửa bằng token hiện có,
không đổi palette, motion, form F/H hoặc global button. Unit mới 19 đạt,
full Node 1.276 đạt; Python giới hạn 119 đạt/2 warning cũ. Evidence:
`reports/audit/R218-MUSIC-RETAINED-OPTIONS-QA-20261024.json`.
MU07 tổng, next-set/edit-regenerate, audio/editor/output thật và LIVE còn mở.
Motion chỉ xử lý sau toàn bộ UI/UX, không dùng thời gian Back làm FPS PASS.

## 24/10/2026 — Music: xem lại yêu cầu và trạng thái ban đầu gọn

Source nhánh F/H đã qua QA localhost, chưa deploy. Khi có báo giá hợp lệ,
hai form Music hiện phần “Kiểm tra yêu cầu” trong cùng card, sau form và
trước xác nhận. Nội dung lấy từ snapshot đã gửi: sản phẩm/gói/loại/giọng/
dạng bài/thời lượng thực có, mô tả đầy đủ và lời bài hát trong disclosure.
Không dịch dữ liệu khách, không đoán số giây half/full hoặc tạo giá/audio.
Sửa form giữ snapshot cũ, existing freshness gate khóa xác nhận; báo giá
hết hạn/không rõ, sai feature hoặc thiếu signed session không hiện summary.

Khi chưa có flow record, card kết quả rỗng được bỏ riêng ở hai route này.
Draft/gợi ý/báo giá/error/guarded/report/tracking có dữ liệu giữ nguyên.
Form, bốn link công cụ và action lưu nháp vẫn hiện trong cả48 cấu hình.
QA final VI/EN/ZH/light-dark/mobile-desktop có720 mẫu chữ review đạt tối
thiểu5,797:1 sáng/5,522:1 tối; disclosure>=44px, keyboard/AX/focus và text2x
không tràn ngang. 144asset checks khớp source, lỗi trang/external/UIwrites0.

New F172 + H12 tests và fullNode1257 đạt; Python119 đạt/2warningcũ.
F dùng actual signed app cộng controlled client quote/capability fixtures;
H initial app là GET thật, không API response fixtures. Đăng ký/đăng nhập/
locale/sessionlastseen có ghi DB QA tạm; không tuyên bố zero DB writes.
Không quote/confirm/provider thật, không thay ví/PayOS/auth/backend/Bot.
Evidence `reports/audit/R218-MUSIC-REQUEST-REVIEW-FH-QA-20261024.json`.
MU07 workflow Đổi/Sửa/Back, style mapping, half/full semantics, hai bản audio,
player/reuse/editor và LIVE còn mở; motion vẫn làm cuối.

## 23/10/2026 — Nhạc nền/Bài hát: chữ hướng dẫn và ô nhập

Hai form `/music/create` và `/music/song` dùng màu `--portal-muted` sẵn có
cho chữ hướng dẫn, màu chữ chính cho label, token placeholder hiện có và cỡ
16px cho input/select/textarea. Chỉ thêm bốn rule CSS theo hook
`data-music-product-form`, không sửa trường, giá trị, giới hạn nhập,
đăng nhập, lưu nháp, báo giá hay xác nhận. Các trang native D1/D2 không đổi.

App QA đã đăng nhập được đo ở 48 cấu hình: tương phản hướng dẫn sáng tăng
2,021 → 5,797; tối giữ 5,522; toàn bộ 264 mẫu ô nhập đạt 16px. 144 lượt chọn
gói, 288 lượt chọn giọng và 48 lượt chuyển mode/Back giữ bản nháp. Không có
request ghi từ UI, lỗi trang/console, request ngoài phạm vi hoặc tràn ngang.
Sau khi ảnh QA phát hiện gate nhãn/placeholder còn thiếu, R2 đã đo lại đủ:
264nhãn sáng12,352/tối13,903 và120placeholder đều>=5,522;association vàopacity
giữ nguyên. Evidence R1 được giữ riêng, không lấy helper PASS thay toànform.
Đây là source nhánh và QA localhost, chưa phải thay đổi đã deploy.

Danh sách thiếu còn lại đã được đối soát riêng trong
`reports/audit/R218-MUSIC-REMAINING-UI-CROSSWALK-20261023.md`: review trước
xác nhận đã có UI F/H; style/draft mapping, half/full, hai bản audio và editor
vẫn cần hợp đồng hoặc bằng chứng runtime. Không lấy bản vá đọc chữ để đóng
những yêu cầu sản phẩm này.

## 23/10/2026 — Music/SFX D2 trong source nhánh, chưa deploy

Hai công cụ lập hướng âm nhạc/bảng hiệu ứng là luồng văn bản, không phải
trình tạo tệp âm thanh. Màn hình giữ form và năm lựa chọn; các khối thống kê,
giới hạn lặp, phạm vi phụ và kết quả rỗng được ẩn. Native success hiện thêm
kết quả có ba item. Một ghi chú ở form nói đúng loại đầu ra; không dựng
player, download, giá hay thành công provider giả.

Metadata trình bày bằng chữ, raw family enum không còn hiện; dữ liệu server,
cảnh báo/review thật và escaping giữ nguyên. Sửa nội dung vẫn đánh dấu kết
quả cũ; warning là paragraph đúng ngôn ngữ và vẫn có sau SFX remount. Boundary
DOM còn để placement helper tìm đúng vị trí nhưng không chiếm cột trống.
Sharedhero/state/normalizer/input/API/auth/ví/backend/motion không đổi.

Focused138/fullNode1073/boundedCI395portable đã chạy;actualbrowser/delivery
xem evidence D2 hiện hành. Không suy từ source/QA local ra VPS hoặc LIVE.

## 23/10/2026 — Music presentationD1: chữ và khả năng đọc

Chỉhai trangMusicDirections/SFXCueSheet: placeholder/help mô tả đã theoVI/EN/ZH;
SFX3nhãnchi tiết và2fallbackdefensive cũng dùngcatalogue,khôngđổiserverdata.
Schema2..500,optionsvi/en,required/nativeaction/inputvalue/receipt/stale giữnguyên.
CSS dùngtoken--portal-mutedđãcó chohelper,textarea/select16px. Khôngthêmcard,
khôngẩncard/layoutởD1;D2chuyêndọnkhối phụvànghiệp vụvẫntext-only.

Đãđoactualsigned48configs/96states/48native textPOST/3items,lighthelpcontrast
2.021→5.797,dark5.522giữnguyên;input15→16px. QA-onlyCSS200%textstress48
khôngtrànngang;khôngclaimnativeOSDynamicType. Newtest5/5,fullNode1021/1021,
Python21/21,review86/86/Critical0/Important0;3productionfilesđúng6workerR1
editrecords,11protectedfilesLF-normalizedequalBASE. R2sauCIplacementgap
chỉdời2CSSrulestrướcfinalChatmarker,khôngđổivalues/JS/i18n/tests.
R2đolại48configs/96statescùngcontrast/font/0overflow;Node1021/foundation90/
boundedCI395portableđạt,independentC0/I0/M0. Linux396/newCI/deliverychờreceipt.
Edge/release/latestreceipt xem `reports/audit/R218-MUSIC-PRESENTATION-D1-QA-20261023.json`.
Khôngdùngcopy/contrastPASSđểđóngnhạc/audio/player/Botparity/production/LIVE.

## 23/10/2026 — Music/SFX: lỗi có hướng xử lý và phục hồi focus

Hai action lập hướng/cue nay phân loại28thông báo lỗi local ở lớp trình bày
riêng; top-level HTTP401/403 dùng thông báo phiên/quyền, serverpayload khác và
lỗi không rõ nguyên nhân dùng hướng dẫn gửi lại. Không hiển thị rawmessage/
URL/chi tiết kỹ thuật.20cataloguerows VI/EN/ZH;2inlinefailure và finaltoast chỉ
gọi helper cho đúng2action. NonMusic giữ fallback cũ, không dependency mới.
Payload/safety/strictvalidation/API/auth/CSRF/requestepoch/body giữ nguyên.

Focus của nút gửi vốn mất khi bị disabled: actualBASE vàcandidate đều có
BUTTON→BODY→BODY. DependencyD0 thêm10logical lines trong2form, chỉ nhớ nút
đang focus trước gửi; chỉ trả focus sau lỗi khi target cònconnected, current
route/request vẫn đúng và activeElement cònBODY. Nếu người dùng chuyển sang
input khác, target tháo, success/guard hoặc requestmuộn thì không trảfocus.
Không đổi sharedsetActionBusy và không thêmDOM/control/motion.

Source/test đã đo: BcleanRED2/4→GREEN6/6; D0RED8/2→GREEN10/10;
focused63/63; fullNode1016/1016; Pythonnative/portal21/21.15protectedhelpers/
10files unchanged; comparator BworkerR2+2one-linecorrections, D0R1/R2verbatim.
Browser/receipt hiện hành xem `reports/audit/R218-MUSIC-SFX-ERROR-FEEDBACK-QA-20261023.json`;
không suy từ source số này ra focusruntime, CI, deploy hoặc LIVE.
FieldhintVI/technicalemptycards vẫn ở presentationD; audio/Botparity vẫn mở.
FinalactualsignedQA B+D0strictfocus24/24,validation0POST,24intentionalaborts+
24native retrysuccess3texts; focusrestored24,unexpectederror/external/
unapprovedwrite/overflow0.24expectednetworkconsoleerrors ghi riêng. NoAPIfixture;
all24downloadedJSsha5ac46bc3...;server39795dừngexit0,tempcleanup/listener51738=0.

## 23/10/2026 — Music/SFX: thông báo sau gửi và cảnh báo bản quyền

Hai công cụ text-only giữ nguyên đầu vào, POST có phiên/CSRF và ba kết quả
văn bản. Chín thông báo đang xử lý/thành công/chặn hợp lệ nay lấy đúng VI/EN/ZH
từ catalogue, không ưu tiên câu tiếng Việt kỹ thuật của máy chủ. Không thêm
ô, chức năng, âm thanh hoặc kết quả giả.

Music từng báo nhầm lỗi kết nối khi bị chặn: DTO cảnh báo có execution và16
cờ booleanfalse, không composer; UI dùng bộ kiểm tra thành công đòi composer.
Helper riêng nay chỉ nhận đúng17khóa và16cờ ===false, dùng ở2nhánh cảnh báo.
Bộ kiểm tra thành công, matcher nguồn, API/auth/backend/SFX giữ nguyên byte.

Đo lại: focused47/47, fullNode1000/1000, Python native/portal21/21; review độc
lập Critical0/Important0. Actual signed QA36 cấu hình/72POST/72pendingchecks,
ba mục mỗi success và copyrightguard thật; error/external/unapprovedwrite/
HTTP/overflow0. SFX18trướcC và Music18sauC là hai phase riêng; SFXbyte-equal
quaC. Evidence `reports/audit/R218-MUSIC-SFX-SUBMIT-GUARD-QA-20261023.json`.

Đây chưa phải toàn trang đã dịch: validation/error/outercatch, field hint và
technicalcopy còn mở trong B/READ kế tiếp. Không chứng minh generation,
player/download/save/reuse, Bot parity hoặc LIVE. QA temporaryDB có signed
auth/session writes; không có Music/provider/wallet/production mutation.
Server53124 đã dừngexit0, thư mục tạm tự dọn, listener58258=0 đo ngoài sandbox.

## 23/10/2026 — Music/SFX: phản hồi khi chọn và sửa nội dung

Hai công cụ `/media-workspace/music-directions` và
`/media-workspace/sfx-cue-sheet` hiện lập **văn bản hướng dẫn**, không tạo nhạc
hoặc tệp âm thanh. Chọn preset/nhập nội dung chỉ thay đổi biểu mẫu. Một lần
bấm lập mới gửi một POST native có phiên và CSRF; server trả đúng ba hướng
hoặc ba vị trí hiệu ứng, các cờ provider/audio/job/wallet vẫn false.

Lát `MU-INTERACTION-FEEDBACK` sửa đúng4hàm thông báo và thêm2row catalogue:
VI/EN/ZH giữ đúng sau thao tác; khi sửa nội dung, thông báo kết quả cũ không
bị mất ở lần sửa2/3. Kết quả trước, nội dung nhập, nút, event fencing và SFX
tab-memory được giữ; không bổ sung ô, nút hoặc chức năng giả.

Đã đo source: interactionRED8pass/22fail sau sửa harnesswindow export,
GREEN30/30; focused34/34; fullNode987/987; Python4native/portal files21/21
trước và sau sửa,2deprecationwarnings cũ. Mọi byte ngoài4hàm/2row bằngBASE,
9tệp protected bằngBASE. Browser/delivery xem evidence hiện hành
`reports/audit/R218-MUSIC-SFX-INTERACTION-QA-20261023.json`; chưa lấy các số
này làm bằng chứng generation/player/delivery/production/LIVE.
Browserlocal đãđạt60cấuhình/300selection/180edit/120explicittextPOSTs, mỗi
lầnlậptrả3mục; errors/external/unapprovedwrites/HTTP/overflow0. Khôngđóng
locale toàntrang: toastxácnhậnsaulập vẫnVI/technicalởEN/ZH đãghimP2tiếp.
FulltesterWindows còn1baselinePOSIX0600khôngápdụngNTFS(32pass/1fail),
source/testGitblobgiữnguyênBASE;32portablepass/1deselected, LinuxCIphảichạynguyênytest.

Hai lượtFlash3.8 trả patch/test không hợp lệ cùngAC; Codex tiếp quản sauR2,
không vòng3. QA dùng SQLite/tài khoản tạm; signed auth có cập nhật timestamp
phiên, không gọi đó là “không ghi DB”. Chỉ không có mutation miền Music/
asset/job/Memory/tiền và không có dữ liệu production.

## Voice — thông báo quản lý dùng chung, 23/10/2026

Kho giọng ready/nonempty chỉ hiển thị một thông báo về các thao tác chưa hỗ trợ,
đặt trước danh sách. Không lặp paragraph này trong mỗi thẻ giọng; không thêm vào
empty/loading/failed/guarded. Nội dung/catalogue/class giữ nguyên; từng giọng vẫn
có status, quyền sử dụng, thông tin nghe thử, ngày cập nhật và các cờ đã xác nhận.
Không bổ sung nút quản lý hoặc nghe thử hoạt động giả, không đổi API/quyền/màu.

Renderer0/1/2/50/51profiles ở3locale và nonready states: presentation30/30,
focusedVoice54/54, fullNode957/957, PythonSource10/10. Browser30configs gồm375px
và844x390landscape,300profile states/120read-view states; notice count1trướclist,
0trongcards/empty/guarded/failed. Min computed contrast5.522:1; errors/overflow/
external/UIwrite0. Đây là signed localhost với READfixtures bootstrap/profile
được khai báo, không chứng minh canonical backend/provider/preview/output/LIVE.
Evidence `reports/audit/R218-VOICE-VAULT-NOTICE-CLARITY-QA-20261023.json`.

## Voice — nhãn và lựa chọn giọng cần boolean xác nhận, 23/10/2026

Kho giọng và hai nơi dựng ô chọn giọng chỉ nhận booleantrue cho is_default,
tts_ready và preview_ready. Chuỗi/số/object/array không tự biến thành nhãn
“Mặc định”, “Có thể dùng để đọc”, thông tin nghe thử hoặc option sẵn sàng.
Giọng có tts_ready=true nhưng default sai kiểu vẫn nằm trong danh sách chọn,
chỉ không có nhãn mặc định. Tên giọng vẫn escape; status/consent/thứ tự/limit50,
field/route/capability và mọi API không đổi. Đây là sửa UI, không tạo audio.

Node presentation24/24, focused Voice48/48, fullNode951/951, Python source10/10.
Browser18 cấu hình/180profile states đạt, không console/page/dialog error,
overflow, external hoặc UIwrite. Signed localhost app giữ auth/account/CSRF/role
thật; response đọc bootstrap/profile có fixture rõ nguồn để target được render
khi QA server không có bridge. Không xem fixture này là bằng chứng liên kết
Telegram, Core Bridge, provider, kho giọng production hoặc LIVE đã chạy thật.
Chi tiết `reports/audit/R218-VOICE-CANONICAL-FLAG-TRUTH-QA-20261023.json`.

## Dashboard — tương thích main, kiểm tra local ngày 23/10/2026

Dashboard giữ bố cục sáu lối vào sản phẩm của main, dùng catalogue VI/EN/ZH
chung với WebApp. Màn hình có một tiêu đề trang H1, sáu tiêu đề sản phẩm H3
và vùng “Tóm tắt tài khoản” có tên trợ năng riêng. Cờ VIP không được biến thành
tên một gói doanh nghiệp; tên gói máy chủ cung cấp vẫn được giữ và escape.
Khi chưa có số dư/chi tiêu canonical, giao diện giữ dấu —, không dựng số 0.
Không thay đổi nguồn ví, cách tính giá, thanh toán hoặc quyền của người dùng.

Đã chạy actual app localhost với tài khoản ký hợp lệ trong SQLite tạm:
18 cấu hình VI/EN/ZH × sáng/tối ×390/768/1440, 12 vòng menu mobile/resize/Escape
và 3 lần mở Voice bằng bàn phím. Lỗi trang/console, tràn ngang, request ngoài
localhost và ghi dữ liệu từ UI đều bằng 0. Nền tối đo được rgb(6,32,38), thẻ
rgb(10,45,53); không đổi thành đen. Đây là bằng chứng UI local, chưa deploy/LIVE.

Lưu ý CSS: các quy tắc dễ đọc hiện hành có ưu tiên cao hơn khai báo compact:
H1 đo được 32px trên390/768 và44px trên1440; H3 sản phẩm20px. Không lấy
giá trị fallback trong source làm số đo thực tế. Bằng chứng C0 được ghi tại
`reports/audit/R218-PR661-MAIN-COMPAT-QA-20261023.json` khi các gate còn lại kết thúc.

## Free Tools và nội dung khách — 22/10/2026

Free Tools không gắn nguồn ảnh rỗng lúc khởi tạo; ảnh YouTube chỉ hiện sau khi
tải, lỗi có một dòng ngắn theo ngôn ngữ giao diện và có thể trích xuất lại.
Không còn fallback sang ảnh placeholder ngoài. CSP giữ nguyên: matched baseline
5messages, candidate0. Subtitle cleaner hoạt động cục bộ và TXT tải về khớp
văn bản đã làm sạch ở12cấu hình.96initialstates ở8route khách,3ngôn ngữ,
2theme,2viewport đạt không chữ thử nghiệm/demo/beta/sandbox, không hero badge,
Voiceinputtrống, không overflow/page/console/UIwrite/external. Dữ liệu quote
tổng hợp của fileQA cũ không dùng làm bản bàn giao hoặc chứng minh tạo giọng.
Đây chưa phải nghiệm thu generation/provider/output của tất cả sản phẩm.

## Music Library guard clarity — 22/10/2026

Khi thư viện nhạc hoặc SFX chưa được máy chủ cấp quyền, customer UI chỉ còn một
thông báo nguyên nhân, nút kiểm tra lại quyền và đường dẫn sang Không gian âm
thanh. Ba chip kỹ thuật lặp lại (thông tin riêng tư, nghe thử, tải tệp) đã được
bỏ khỏi thẻ chặn; capability, API, dữ liệu và boundary delivery không đổi.
Test riêng đạt `1/1`; focused Music/library đạt `57/57`; toàn bộ Node WebApp
đạt `908/908`; syntax và `git diff --check` đều đạt. Đây là sửa trình bày tại
source, chưa phải bằng chứng nghe/tải/giao tệp hoặc LIVE.

## Content Studio guard clarity — 22/10/2026

Ba trạng thái chưa xác minh của Content Studio (chưa có quyền, đang tải, tải
thất bại) chỉ hiển thị nguyên nhân và thao tác cần làm; các chip kỹ thuật lặp
về phiên, bộ nhớ đệm, cầu nối hoặc đầu ra giả đã được bỏ khỏi customer UI. Khi
máy chủ cho phép, nút thử lại vẫn giữ nguyên. Test riêng đạt `1/1`; toàn bộ
Node WebApp sau thay đổi đạt `909/909`. Đây chỉ là lớp trình bày, không mở thêm
quyền tạo, engine, AI, thanh toán hoặc giao tệp.

## Project Center guard clarity — 22/10/2026

Các trạng thái chưa có quyền/đang tải/tải lỗi của Project Center đã bỏ chip
phiên, bộ nhớ đệm và cầu nối lặp lại. Màn hình vẫn giữ nguyên nhân, trạng thái
đang chờ và nút thử lại khi capability được máy chủ cấp; không thay đổi
authoring, ownership hoặc dữ liệu dự án. Test riêng đạt `1/1`; toàn bộ Node
WebApp sau thay đổi đạt `910/910`. Chưa có thay đổi engine, provider, ví hay
giao tệp.

## Campaign Planner guard clarity — 22/10/2026

Các trạng thái chưa đăng nhập/đang tải/tải lỗi của Campaign Planner đã bỏ chip
phiên, bộ nhớ và kết nối thay thế lặp lại. Lý do truy cập, trạng thái chờ và
nút thử lại vẫn giữ nguyên; không thay đổi lịch, publish, quyền, dữ liệu hay
boundary AutoPost. Test riêng đạt `1/1`; toàn bộ Node WebApp sau thay đổi đạt
`911/911`. Không gọi kênh ngoài, provider, ví hoặc PayOS.

## Bot companion intro clarity — 22/10/2026

Các trang handoff Bot và Analytics không còn ba chip kỹ thuật lặp về authority,
report/charge và identity. Intro chỉ giữ thông điệp tiếp tục trong Bot; command,
URL, connection guard và ranh giới dữ liệu giữ nguyên. Test riêng đạt `1/1`;
toàn bộ Node WebApp sau thay đổi đạt `912/912`. Không gửi lệnh, gọi Bot,
provider hoặc thay đổi tài chính.

## Video Factory và Guide quyền sử dụng — 22/10/2026

Guard của Video Factory Workflow và Guide quyền sử dụng đã bỏ các chip kỹ
thuật lặp về phiên, execution/publish và license. Nguyên nhân cần phiên Web vẫn
hiển thị trong nội dung chính; route, quyền và boundary không đổi. Test riêng
đạt `1/1`; toàn bộ Node WebApp sau thay đổi đạt `913/913`. Không mở video
execution, provider hoặc xác minh license thay cho máy chủ.

## Image utility guard clarity — 22/10/2026

Sáu nhóm Image utility (xóa nền, lịch sử, gắn thương hiệu, storyboard, đổi
canvas và nâng chất lượng) ẩn chip kỹ thuật phiên/cache/fallback trong các guard
card bằng selector chỉ áp dụng cho đúng route. Nguyên nhân và thao tác cần làm
vẫn giữ; không đổi engine, file, capability, API hay output. Test riêng `1/1`;
toàn bộ Node WebApp sau thay đổi đạt `914/914`.

## Document/PDF utility guard clarity — 22/10/2026

Các guard card của Document/PDF utility (hub, split, merge, optimize, convert
và OCR) ẩn chip kỹ thuật phiên/storage/runtime/fallback theo từng route. Lý do
và action thật vẫn giữ nguyên; không đổi bytes, storage, capability, API hay
delivery. Test riêng đạt `1/1`; toàn bộ Node WebApp sau thay đổi đạt `915/915`.

## Support Admin guard clarity — 22/10/2026

Guard của Trung tâm hỗ trợ khách hàng trong Admin chỉ còn thông điệp yêu cầu
quyền do máy chủ cấp. Ba chip kỹ thuật về vai trò, cầu nối và dữ liệu dự phòng
đã bỏ; loading, RBAC, danh sách yêu cầu và boundary tài chính không đổi. Test
riêng đạt `1/1`; toàn bộ Node WebApp sau thay đổi đạt `916/916`.

## Remaining customer guard surfaces — 22/10/2026

Project Package, Asset Vault, Inbox, Automation, Operations và Video
finalization đã ẩn các chip implementation lặp trong guard card theo đúng
route. Metric thật ở các surface khác không bị ẩn; capability, storage, job,
API và delivery không đổi. Test riêng đạt `1/1`; toàn bộ Node WebApp sau thay
đổi đạt `917/917`.

## Campaign boundary clarity — 22/10/2026

Campaign detail và hàng tự rà soát chỉ giữ giải thích nghiệp vụ; chip mã,
CSRF, publish và audit lặp đã bỏ. Mốc lịch thật trong Calendar không thay đổi.
Test riêng đạt `1/1`; toàn bộ Node WebApp sau thay đổi đạt `918/918`.

## Voice Studio lane clarity — 22/10/2026

Voice Studio lane rail giữ tiêu đề, mô tả và nút mở khu vực; nhãn trạng thái
“đang được bảo vệ” lặp trên cả ba lane đã bỏ. Route, capability, Voice Vault và
handoff không đổi. Test riêng đạt `1/1`; toàn bộ Node WebApp sau thay đổi đạt
`919/919`. Đây chỉ là presentation, không phải preview, rename, delete, reuse
hay engine voice runtime.

## SubDub Smart Multi empty-map clarity — 22/10/2026

Smart Multi giữ mô tả nhận diện một/nhiều giọng và callback guarded, nhưng không
hiển thị khung bản đồ người nói rỗng khi server chưa trả speaker payload. UI
không đoán giọng hoặc dựng kết quả giả; upload, engine, quote và delivery vẫn
chưa mở. Test riêng đạt `1/1`; toàn bộ Node WebApp sau thay đổi đạt `920/920`.

## Guide/Video zero-metric clarity — 22/10/2026

Guide Center chỉ giữ số chủ đề; Video Factory chỉ giữ số bước có chủ đích.
Các ô `0` kỹ thuật về execution, provider call và customer publish đã bỏ vì
không phải lựa chọn nghiệp vụ của khách. Catalog, route và workflow boundary
không đổi. Test riêng đạt `1/1`; toàn bộ Node WebApp sau thay đổi đạt `921/921`.

## Free Prompt Gallery zero-metric clarity — 22/10/2026

Free Prompt Gallery chỉ giữ số nhóm mẫu và ngành; ô `0 — Thực thi / thanh
toán` đã bỏ vì không phải lựa chọn nghiệp vụ của khách. Catalog, filter, xem
chi tiết, sao chép và lưu không đổi. Test riêng đạt `1/1`; toàn bộ Node WebApp
sau thay đổi đạt `922/922`.

## Voice Studio policy clarity — 22/10/2026

Voice Studio policy thay bốn ô capability lặp (TTS, clone, preview, delivery)
bằng một lời giải thích theo trạng thái máy chủ; consent notice vẫn giữ nguyên.
Đã bổ sung key VI/EN/ZH cho thông điệp mới để không rò tiếng Việt khi đổi locale.
Test riêng `1/1`; toàn bộ Node WebApp sau thay đổi đạt `923/923`.

## Chat Workspace boundary clarity — 22/10/2026

Chat Workspace boundary thay năm ô lặp về receipt/model/provider/payment/output
bằng một thông điệp capability theo server; composer, thread, auth và dữ liệu
Chat Run không đổi. Test riêng đạt `1/1`; toàn bộ Node WebApp sau thay đổi đạt
`924/924`.

## Image Studio boundary clarity — 22/10/2026

Image Studio boundary thay bốn ô provider/preview/job/payment lặp bằng một lời
giải thích capability theo máy chủ; class responsive và route không đổi. Đã cân
bằng key `boundary.summary` cho VI/EN/ZH. Test riêng đạt `1/1`; toàn bộ Node
WebApp sau thay đổi đạt `925/925`.

## Workspace boundary clarity — 22/10/2026

Document Workspace, Analytics Workspace và Subtitle Studio thay các cụm ô lặp
OCR/provider/payment/media bằng một lời giải thích capability theo server; các
class responsive và workflow contracts giữ nguyên. Test riêng đạt `1/1`; toàn
bộ Node WebApp sau thay đổi đạt `926/926`.

## Music/SFX boundary clarity — 23/10/2026

Music Prompt Composer, Music Directions và SFX Cue Sheet thay các cụm ô lặp về
provider/player/output/payment bằng một lời giải thích capability theo server.
Preset, brief, cue và form không đổi. Test riêng đạt `1/1`; toàn bộ Node
WebApp sau thay đổi đạt `927/927`.

## Guard selector accuracy — 22/10/2026

Audit độc lập phát hiện selector cũ không khớp DOM lồng của Project Package và
Video finalization, trong khi regex test vẫn cho kết quả xanh. Selector đã sửa
đúng quan hệ DOM; ba test guard clarity được siết để kiểm block selector thật.
Focused `3/3`, full Node `926/926`. Không đổi renderer/backend ngoài CSS và test.

## Voice Vault endpoint audit — 23/10/2026

Rà AST `copyfast_voice_studio.py` đếm được `22` endpoint Web-owned: summary,
policy, references, list có offset, create, detail/update, archive/restore,
restore-version, duplicate, compose, script CRUD/lifecycle, cue-sheet, events
và direction composer. Search/filter/page/status/default/rename/archive/restore
đã có contract; preview audio/provider và apply/reuse profile vào SubDub/Video
vẫn chưa có canonical contract, nên UI không dựng action giả.

Đính chính ranh giới: `22` endpoint trên thuộc **hồ sơ hướng đọc/lời thoại của
Web tại `/voice-studio`**, không phải Kho giọng âm thanh tại `/voice/saved`.
Không dùng số endpoint metadata để đóng yêu cầu quản lý giọng thật của Bot.
Canonical audio hiện chỉ có GET tối đa50 mục đã xác minh; search/phân trang/
đổi tên/mặc định/xóa/nghe thử/áp dụng sang SubDub/Video còn mở theo R218-02A.

QA mới trên source3090311: Node927/927; Python source10/10 và runtime metadata/
direction31/31. App thật với SQLite/tài khoản tạm đi trọn6 cấu hình VI/EN/ZH ×
(dark390/light1440): tạo, ưu tiên, đổi tên, lưu trữ/khôi phục, tìm/xóa bộ lọc,
API đọc lại;24 lần ghi metadata QA, không lỗi trang/console/overflow/request ngoài.
Không phải6cấu hình đầy đủ mọi tổ hợp. EN/ZH còn4finding: thông báo lọc vẫn
bằng tiếng Việt. Cụm3ô kỹ thuật của soạn hướng đọc đã tái hiện nhưng chưa sửa;
Antigravity chưa trả patch hợp lệ, không được gọi CLI exit0 là sửa đạt.
Evidence `reports/audit/R218-VOICE-METADATA-QA-20261023.json`.

Cập nhật tiếp23/10: đã thu hồi patch từ cùng phiên Antigravity3.8Flash, xóa
đúng3ô kỹ thuật trong disclosure soạn hướng đọc bằng1line production. Test
RED6→GREEN6, fullNode933/933, Python10/10; browser18configs/36states giữ
keyboard/focus/5field/defaults, không lỗi/overflow/external/write. Form, màu,
capability và backend giữ nguyên. Đây là local UI, chưa CI/deploy/LIVE.
Thử đồng bộ main406127e cho13regression assertions fail (Dashboard0H1 cả3locale),
nên merge thử đã abort; bản vá hiện tại không chứa thay đổi upstream đó.

Voice management feedback — 23/10: Filter, xóa bộ lọc, phân trang và làm mới
hồ sơ hướng đọc nay dùng thông báo VI/EN/ZH theo locale. Web chỉ báo thành công
khi read result còn hiện hành, route không đổi và read state đúng là `ready`.
Đọc lỗi sau ba lần retry không giữ hồ sơ cũ hoặc báo thành công. QA thật đã kiểm
18 cấu hình, 51 hồ sơ tạm, 72 phản hồi503 điều khiển, 0 phản hồi429, 0 lỗi trang/
console, 0 request ngoài và 0 UI write. Đây là metadata Web, không phải giọng
âm thanh canonical hoặc đầu ra TTS.

## Migration evidence refresh — 22/10/2026

Preflight và Web inventory đã được refresh sau các wave UI. Auditor quét `330`
source files; fingerprint hiện tại được ghi trực tiếp trong
`reports/migration/preflight.json` và `web_inventory.json`, còn verifier Web
evidence trả `ok: true` cho exact HEAD tại lần refresh gần nhất. Đây là
evidence source/migration, không phải CI, deploy hoặc LIVE.

## Billing presentation repair — 22/10/2026

Batch `R218-BILLING-20261022` hoạt động ở lớp Web UI và read-only projection.
`/api/v1/packages` production đã quan sát `available=true`, 4 gói tháng và 20
combo; `/packages` render 24 card sau hydrate ở viewport 327×668, overflow 0.
Giá bán chỉ được phép xuất hiện khi `public_sale_catalog` có SKU, version và
`approval_status=owner_approved`; Web giữ giá trống khi upstream chưa cấp.

Nạp thủ công giữ hai nguồn đọc riêng: `/payments/options` cho method/QR và
`/payments/manual` cho history. Lỗi options không được hiển thị như lỗi history;
retry method gọi lại đúng GET options. Không có fallback sáu gói nạp client.
Hai method ACB trùng QR chỉ còn một lựa chọn hiển thị theo readiness; canonical
IDs/history giữ nguyên. Ảnh QR portrait giữ tỷ lệ tự nhiên và hiển thị rộng hơn
trên desktop/mobile, không crop/scale mã.

Evidence local: Node 902/902; wallet truth 21/21 trên DB cô lập + bridge giả lập;
billing/QR Python 24/24 (CSS baseline exclusions đã tái hiện trên BASE);
browser QA 120/120 cấu hình VI/EN/ZH × light/dark × 375/390/768/1440,
console errors 0, UI writes 0, external requests 0, overflow 0. Không gọi
provider, không tạo giao dịch, không thay wallet/PayOS. Batch chưa push/deploy;
production vẫn chạy commit `e5b1f586` cho tới khi Owner mở delivery.

## R218 Q0 — nhãn giao diện thừa và Image continuity, 21/10/2026

Shared customer/Admin không còn trình bày các ô bo tròn kiểu “đang ở trang
này”, “khả dụng”, “guarded” hoặc “read-only” cho chrome điều hướng; trạng thái
bản ghi thật vẫn là văn bản để không che giấu dữ liệu. CSS fixture đạt `8/8`,
ma trận signed đạt `120` trạng thái và hồi quy Image nhãn đạt `24/24`; không có
request ghi/ngoài hoặc overflow. CSP của `/tools/free` vẫn còn đúng `5` cảnh
báo baseline mỗi lượt và được ghi ở backlog `UT-CSP-EMPTY-THUMB`, chưa nới CSP
và chưa gọi là đã sửa.

Image hiện giữ một tài liệu với bốn mode `/image/create`, `/image-studio`,
`/image/transform`, `/image/edit`. Draft chỉ giữ scalar của form theo mode;
file, token, quote, receipt, provider và job không được ghi. Signed delayed-auth
candidate đạt `12/12` (không form/record cũ trong loading), normal Image đạt
`24/24`, focused continuity đạt `59/59` và full Node đạt `894/894`. Đây là
bằng chứng UI/UX/accessibility và vòng đời draft cục bộ; upload/reference,
engine AI/manual, before-after/history, quote/job/output/delivery và LIVE vẫn
chưa đóng.

## SD-C2 — đi tới công cụ giọng và quay lại bản nháp, 21/10/2026

Từ SubDub, link Kho giọng/Thêm giọng mở đúng Voice trong cùng tài liệu khi
phiên đang hợp lệ. Bốn tab Voice giữ đường quay lại đã kiểm; “Quay lại SubDub”
khôi phục đúng mode, lane và cấu hình hiện có, kể cả0/200 và Back/Forward.
URL chỉ chứa đường/mode hữu hạn, không chứa bản nháp/tệp/token/profile ID.
Đây là giữ ngữ cảnh giao diện, KHÔNG phải đã lưu/áp dụng giọng hay có output.
Modified click/tab mới/reload đầy đủ giữ hành vi trình duyệt; không hứa giữ
tab-memory qua tài liệu mới. Browser48 vòng trên locale/theme thực đạt;
case SDRETURN và evidence SD-C2 ghi phạm vi rõ. Không sửa API/engine/ví.

## SubDub SD-B2 — đính chính capture và trạng thái dùng chung, 21/10/2026

Test21 trước đó chưa chứng minh âm lượng0/200 được chụp từ control thật.
Review và browser mới tái hiện14 sai lệch; SD-B2 đã mở lại trước khi sửa.
Correction dùng draft đã chuẩn hóa, render trực tiếp và dùng cùng giá trị mới
nhất giữa mode tương thích; không sửa HTML bằng regex. Session identity đổi
hoặc đăng xuất xóa slot SubDub; file/provider ID không vào draft. Handoff
Voice, bước review đầy đủ, number/mute và semantics vẫn là các spec tiếp theo.
Không có upload/ASR/dịch/lồng tiếng/quote/job/output thực trong bằng chứng này.

## SubDub SD-D2 — xem lại thiết lập và cân âm lượng, 21/10/2026

Bước 3 của SubDub hiện hiển thị thiết lập dạng hàng dọc theo mode đang chọn:
nguồn phụ đề do người dùng khai báo, target/ngôn ngữ ISO, lane giọng, âm lượng
gốc/lồng tiếng, vị trí và định dạng phụ đề. Tệp nguồn, ngôn ngữ đã nhận diện,
speaker-count, giá và chi phí không có dữ liệu server thì giữ `Chưa xác minh` hoặc
`—`; không tự tính và không mở nút xử lý.

Âm lượng có thanh kéo và ô số: gốc `0–100%`, lồng tiếng `0–200%`, nhập số nguyên;
giá trị rỗng, âm, phân số, ký tự sai hoặc ngoài giới hạn giữ mức hợp lệ gần nhất
và báo lỗi cạnh ô. Khi lồng tiếng `0%`, cảnh báo và ô xác nhận chỉ là thiết lập
cục bộ; rời `0%` xóa xác nhận, quay lại phải xác nhận lại. 24/24 cấu hình QA đạt,
page/console/UIwrite/external/overflow đều `0`. Đây chưa phải upload, ASR, dịch,
lồng tiếng, Smart Multi, quote, job, output, ví hoặc LIVE.

## Image R218-05 — lát presentation hiện tại, 21/10/2026

Trang `/image/create` giữ một workspace dọc với bốn lane: Tạo ảnh, Câu lệnh từ
ảnh, Chỉnh AI và Chỉnh thủ công. Ba lane ngoài tạo ảnh hiển thị guarded; không
tự nhận đã upload, tạo ảnh, chỉnh ảnh, có preview, quote hoặc tệp kết quả. QA
18/18 cấu hình VI/EN/ZH × sáng/tối ×390/768/1440 đạt focus, không overflow,
không lỗi trang/console, request ghi/ngoài/không biết đều `0`. Đây là bằng chứng
presentation control-level; reference/upload, AI/manual engine, trước-sau,
history, quote/job/output/delivery và LIVE vẫn mở.

## SubDub SD-E2 — ngữ nghĩa và trợ năng, 21/10/2026

Bước kiểm tra thiết lập có heading theo mode và một vùng đọc trạng thái live;
trình hỗ trợ có thể biết vùng nào vừa thay đổi. Giá trị âm lượng dùng `status`
live/atomic, còn ô số và thanh kéo giữ nhãn, giới hạn và liên kết lỗi. Bốn tab
vẫn trỏ đúng panel và panel ẩn không lọt vào thứ tự đọc. Đã đo 3/3 test ngữ nghĩa,
hồi quy SubDub 47/47 và 24/24 cấu hình browser; đây chỉ là control-level, không
phải bằng chứng engine, provider, output hay LIVE.

## Music/SFX — trạng thái đọc và phản hồi thao tác, 21/10/2026

Thư viện hiệu ứng âm thanh không kế thừa bộ lọc/trang của thư viện nhạc.
Tìm kiếm, xóa lọc, phân trang và làm mới chỉ báo thành công khi dữ liệu hợp lệ;
lỗi và response cũ không được báo thành công. Chữ phân trang/thông báo theo
VI/EN/ZH, tìm không khớp khác với thư viện chưa có dữ liệu; loading có busy.
Test36/36 và browser39 cấu hình QA có locale hồ sơ thật, AX/ảnh/bàn phím;
không page/console error, UIwrite hoặc request ngoài. Đây vẫn là thư viện
thông tin tổng hợp chỉ đọc, không phát/tải/tạo âm thanh hay chứng minh backend
ownership. Copy dài và toast xếp chồng còn mở. Evidence:
`reports/audit/R218-MUSIC-LIBRARY-READ-STATE-QA-20261021.json`.

Ngày21/10 đã rút lại câu chữ hướng dẫn thư viện: mô tả ngắn gọn việc tìm và
mở bộ sưu tập, nêu thẳng chưa hỗ trợ nghe/tải, bỏ thuật ngữ kiểm toán nội bộ.
Browser39 cấu hình sau copy và test39/39 đạt; nội dung khách chưa được xem là
đã có playback/delivery. Q0-TOAST-STACK vẫn mở.

## Đính chính nghiệm thu 21/10/2026 — ưu tiên đọc trước checkpoint cũ

Các matrix 48/72/120/48 và motion12 của checkpoint cũ chỉ là smoke: không đủ
đóng toàn nhóm, locale thực, tương tác, AX hoặc độ mượt. Signed locale ưu tiên
hồ sơ, không thể chứng minh bằng cách đổi query. Chi tiết:
`reports/audit/R218-EVIDENCE-RECLASSIFICATION-20261021.md`.

Music đã có lượt nghiệm thu riêng mới: 18 cấu hình với locale hồ sơ VI/EN/ZH
được kiểm thực, chọn gợi ý/copy nhãn/apply, giá0/unknown, sửa và hoàn nguyên
input, expiry3 không thay form và report-only18; console/page/external/UIwrite0.
Source hashes và trường hợp cụ thể tại
`reports/audit/R218-MUSIC-RUNTIME-REVIEW-QA-20261021.json`.
Nghiệm thu này dùng dữ liệu phản hồi tổng hợp trên app QA; không chứng minh
generation/provider/delivery/LIVE. Avatar URL hiện chưa có persistence ở API
hồ sơ; chọn ảnh chưa được báo là lưu được. Trace QA còn cần đo, không bị chặn
do thiếu quyền mới trong phạm vi kiểm thử cô lập đã cấp.

## Voice — báo giá hết hạn khi trang đang mở (20/10/2026)

Đến deadline do máy chủ cung cấp, UI ẩn xác nhận cũ và báo “Báo giá đã hết
hạn. Xem báo giá mới trước khi xác nhận.” Form được giữ nguyên tại chỗ;
lời thoại, giọng, tốc độ, âm lượng 0, tệp STT/Thêm giọng và focus không mất.
Nhập lại nội dung cũ không làm báo giá hết hạn dùng lại được. Một timer được
dọn khi render/đổi route; không tự lấy báo giá hoặc gọi xử lý.

Đã đo: test hành vi 8/8, focused 70/70, full Node 769/769; Edge headless trên
fixture localhost đạt 22/22 cấu hình, 397 GET, write/request ngoài/unknown API/
console/overflow đều 0. STT vẫn guarded theo allowlist integration hiện tại;
gán tệp QA chỉ kiểm giữ file input. Evidence:
`reports/audit/R218-VOICE-QUOTE-IDLE-QA-20261020.json`. CI cho delta idle chờ
push; generation, quản lý kho giọng, giao tệp và LIVE vẫn chưa được đóng.

## Voice — báo giá sau khi sửa biểu mẫu (20/10/2026)

Khi khách sửa lời thoại, giọng, tốc độ hoặc âm lượng sau báo giá, UI ẩn xác
nhận cũ ngay và yêu cầu xem báo giá mới. Preset tốc độ và thanh âm lượng có
cùng hành vi với ô số. Nhập lại đúng input cũ chỉ hiện lại control đã có nếu
receipt còn hiệu lực; trạng thái disabled do đang gửi vẫn giữ nguyên.
Đổi chế độ/hydration không làm confirm cũ trở lại khi draft đã khác quote.

Test riêng `11/11`, focused `77/77`, full Node `761/761`; Codex browser TTS
`18/18` cấu hình, `108` lượt đổi input: focus/draft giữ nguyên, overflow/
console/write/unknown API đều `0` trong fixture localhost chỉ đọc. Backend và
integration fingerprint check không đổi. CI quote-edit tại `8d53dab` đã xanh
ở run `39406730261`. Nghiệm thu idle UI nằm ở mục trên; quote thật,
tạo/giao âm thanh và LIVE vẫn mở.

## Voice — lựa chọn giọng mặc định, sửa kết luận capability (20/10/2026)

TTS hiện yêu cầu khách chọn rõ Nữ hoặc Nam; hai giá trị gửi máy chủ vẫn là
`female` và `male`. Lần đầu ô chọn rỗng, không tự chọn giới tính. Chuyển qua
Kho giọng rồi trở lại giữ lựa chọn, lời thoại Unicode, tốc độ và âm lượng 0.
Nhãn hiển thị theo VI/EN/ZH. Renderer `15/15`, nhóm Voice/STT `75/75`, full
Node `750/750`; Codex browser localhost `18/18` cấu hình, overflow `0`, console
không lỗi; fixture chỉ GET ghi nhận write `0`, unknown API `0`.

Helper tự chọn theo `readiness.features.voice_tts.default_voice_genders` trước
đây không có dữ liệu thật: `_project_readiness` không cho qua trường này.
Helper đã bị bỏ và mục fallback được mở lại trong R218-02A/T0. Các bằng chứng
trên là UI fixture, chưa chứng minh default capability, audio delivery hay LIVE.
Chi tiết: `reports/audit/R218-VOICE-DEFAULT-SELECTION-QA-20261020.json`.

## AD-03 — checkpoint chiếu liên kết hồ sơ Admin (20/10/2026)

Lớp cầu nối Admin hiện chỉ đưa `admin_record_references` tới trình duyệt khi
request đã đi qua cờ đọc Admin (`admin_read=true`) và chốt quyền Admin phía máy
chủ. Projection chỉ nhận đúng **5** loại hồ sơ (`request`, `job`, `asset`,
`report`, `audit`), tối đa **6** liên kết trong một tập; liên kết ở record đơn
và trong `items[]` dùng cùng allowlist. ID, nhãn và đường dẫn đều bị giới hạn
độ dài; đường dẫn chỉ thuộc **5** họ nội bộ `/admin`, `/jobs`, `/assets`,
`/reports`, `/audit`. URL ngoài, `//`, `\\` và dot-segment bị loại hoặc làm
rỗng. Dữ liệu sai kiểu/kind/ID bị fail-closed; tài khoản không phải Admin
không nhận trường này. Projection không tự tạo record, không nối request → job,
không cấp quyền và không gọi provider/bridge bổ sung.

Bằng chứng local trên candidate hiện tại: contract Python AD-03 `1 passed,
56 deselected`; `py_compile` cho `copyfast_api.py` và test không lỗi; toàn bộ
Node `735/735`; `node --check` hai file Portal và `git diff --check` đều không
có output lỗi. Đây mới là bằng chứng source/local; CI trên commit mới, record
thật, RBAC thật, bridge request → job → asset → report → audit và LIVE chưa
được đóng. Không dùng checkpoint này để kết luận Admin đã duyệt tiền, giao tệp
hay production đã chạy.

## Admin theme — ứng viên UI 19/10/2026

Admin vẫn mặc định Sáng như policy visual-reset trước. Nay chọn Tối/Theo hệ
thống thực sự có tác dụng; không còn JS ép lại Sáng/xóa lựa chọn Admin.
Lựa chọn lưu riêng, không sửa theme khách. Khi storage bị chặn vẫn đổi được
trong trang; không ghi API/auth/ví. Đổi theme không reload/remount form.

Dark dùng navy `#0b132b` và thẻ `#1c2541` sẵn có, chữ sáng. Light giữ nền/thẻ/
bố cục, dùng teal đậm hơn trong cùng palette cho CTA/selected nav. Nút ≥44px;
hai meta theme-color cùng selected scheme. Node 17/17, full Node 704/704.
Browser localhost: 24 cases VI/EN/ZH ×375/390/768/1440 ×home/login, cả hai
theme; measured contrast min 7,61 dark/5,24 light, errors/write/external/
unknown/overflow 0. Đây là read-only fixture, chưa production/LIVE hay login thật.
Các bảng có dữ liệu, biểu đồ và module Admin còn cần QA riêng.

## Admin overview — quyền hiển thị và số liệu hàng đợi (19/10/2026)

Banner nạp tiền, sự cố và lối tắt `/admin` chỉ hiển thị các phân hệ trong
manifest điều hướng máy chủ đã cấp. Giao diện không cấp quyền mới; backend
vẫn kiểm tra từng request. Tổng nạp chờ duyệt chỉ lấy số nguyên không âm từ
`adminData.counts.pending_topups`: thiếu/null/sai kiểu hiện `— / Chưa xác định`,
khác số `0` thật. Không đếm trang danh sách hữu hạn thành tổng hàng đợi.

Nhãn unknown và chẩn đoán theo VI/EN/ZH. 18 test hành vi đạt; browser localhost
18 cấu hình × 6 trạng thái = 108 trạng thái đạt, page/console/request ngoài/
HTTP write/unknown API/overflow 0; tương phản nhãn unknown 5,80:1.
Fixture kiểm projection UI, không chứng minh backend RBAC, duyệt tiền hay LIVE.
Ở checkpoint overview trước, Admin vẫn bị ép sáng; xem cập nhật AD-02-THEME
ở trên để phân biệt default Light với lựa chọn Dark/System đã được sửa.

## Checkpoint Voice inventory — ứng viên 19/10/2026

Kho giọng `/voice/saved` phân biệt đang tải, lỗi kết nối, chưa kết nối và
danh sách đã tải. Lỗi không còn hiển thị như tài khoản chưa có giọng; dữ liệu
cũ được xóa trước lần đọc và khi đổi phiên. Nút Thử lại chỉ đọc dữ liệu.
Web hiển thị tối đa 50 record nhận được; API Core hiện không có pager/search
thật nên không công bố tổng kho hoặc nút trang giả. Đổi tên/đặt mặc định/xóa/
nghe thử/handoff vẫn là yêu cầu mở tại R218-02A/T0.

Đã đo trên localhost: 18 cấu hình VI/EN/ZH × sáng/tối × 390/768/1440,
7 trạng thái và 18 lượt thử lại bằng bàn phím; console/overflow/request ngoài/
mutation đều 0. Bộ inventory 34/34 và toàn bộ Node 638/638 (gồm 6 test SubDub
mới trên remote). Đây là shell,
renderer và integration.js production dùng API fixture, chưa phải dữ liệu
Core thật hoặc LIVE. Bằng chứng tại `../qa/r218-voice-inventory/result.json`.
Các mục vận hành/dữ liệu production bên dưới giữ nguyên phạm vi đo ban đầu.

### Lát UI Voice STT — 19/10/2026

Trang `/voice/stt` và alias `/voice/asr` hiện trình bày riêng luồng chép lời:
tiêu đề, mô tả, định dạng kết quả, trạng thái rỗng và CTA không còn dùng copy
“tạo giọng” hoặc bộ đếm âm lượng của TTS. Upload/estimate chỉ mở khi bootstrap
có capability riêng `voice_stt`; quyền Bridge chung không đủ để mở tệp.

Đã đo bằng Edge/Playwright localhost: 18 cấu hình VI/EN/ZH × sáng/tối ×
390/768/1440; page/console/request ngoài/write/unknown API/overflow đều `0`.
Kiểm thử hành vi STT `18/18`, toàn bộ Node của workspace `660/660`. Fixture là
projection đọc-only; chưa xác minh upload bytes, MIME/size/ownership, transcript,
progress, delivery, backend thật hoặc LIVE.

### Lát UI Music — 19/10/2026

`/music/create` (nhạc nền) và `/music/song` (bài hát) hiện dùng workspace dọc
chung nhưng tách đúng field: lời bài hát, kiểu giọng và dạng bài chỉ xuất hiện
ở bài hát; nhạc nền không hiển thị các lựa chọn đó. Copy tiêu đề, trạng thái,
handoff và cảnh báo được lấy theo catalogue VI/EN/ZH, không còn rò chuỗi của
locale khác sau hydration.

Đã đo bằng Edge/Playwright localhost: `36` cấu hình (VI/EN/ZH × sáng/tối ×
390/768/1440 × 2 route); page/console/request ngoài/write/unknown API/overflow
đều `0`. Không có audio, player, giá, download hoặc provider giả. Đây là fixture
đọc-only; generation, quote, player, tệp, delivery và LIVE vẫn chưa xác minh.

### Bản nháp Voice VO-01 — 19/10/2026

Bổ sung Voice VO-01 ngày 19/10: đổi chế độ giữ lời thoại và âm lượng trong
cùng phiên/tab; Back/Forward và locale giữ đúng. Đổi phiên xóa nháp Voice;
không lưu File/password hoặc ghi browser storage. 7/7 test hành vi, 18 cấu
hình trình duyệt; full Node mới nhất 645/645. Reload/tệp và runtime chưa đóng.

## Checkpoint UT-01 — workspace Dịch (ứng viên cục bộ 18/10/2026)

Web đã bổ sung một workspace dọc cho `/subtitle-studio/new?intent=translation&pair=...`:
nguồn tự nhận diện, 21 lựa chọn ngôn ngữ đích, tìm kiếm cục bộ, giữ bản gốc,
dịch hai chiều, trạng thái bắt đầu/dừng, kết quả và lịch sử. Đây là lớp trình
bày/control-level; nút xử lý mặc định bị khóa vì máy chủ chưa công bố
`translation-runtime-start`. Panel không gửi API action mới, không gọi provider,
không tạo quote/job/tệp, không sửa ví và chưa được kiểm thử live.

Đã đo: test riêng `4/4`, full Node `548/548`, `node --check` portal `PASS`,
`git diff --check` `PASS`. Python/pytest chưa chạy được vì workspace không có
lệnh `python` hoặc `py`.

## Checkpoint UT-04 — tiện ích miễn phí (ứng viên cục bộ 18/10/2026)

`/free-tools` hiện có 10 tab/panel: phụ đề, YouTube, VietQR, ảnh đại diện AI,
tỷ giá & quy đổi Xu, thời tiết, tải video & media, JSON, văn bản và mã hóa.
Bốn lane mới chỉ là control-level: có input, quyền sử dụng/nguồn, vùng kết quả
rỗng và trạng thái guarded; không gọi API tỷ giá/thời tiết, không tạo avatar,
không tải media và không mở provider. QR giữ flow cục bộ cũ.

Đã đo: test riêng `5/5`, full Node `549/549`, `node --check` portal và i18n
`PASS`, `git diff --check` `PASS`. Browser/AX, nguồn dữ liệu thật, stale/error
runtime, downloader delivery và live chưa chạy.

## Checkpoint giao diện Image — ứng viên cục bộ 08/10/2026

BASE `dee0ac4ccaaf2cb3ebe147ab217e85ec419bec4c` là merge SubDub PR #619;
checkpoint SubDub đã đóng/khóa mã, CI đạt, chưa triển khai. Phần Image đang
trên nhánh `fix/image-ui-truth-locale-20261008`, chưa push hoặc triển khai.

`/image` và `/tools/image` có 8 đích duy nhất, tạo ảnh đứng đầu. `/image/create`
và alias `/image/new` dùng biểu mẫu thật `prompt/tier/format`, nội dung cố định
VI/EN/ZH. Báo giá đứng trước nút xác nhận; sau xác nhận, báo cáo đứng trước
biểu mẫu cũ có thể mở lại. Chỉ hiện giá bán công khai đã có và ID tracking
khớp; không giả ảnh, download, thành công, giá -5 Xu hoặc chất lượng 4K.

Đã đo cục bộ: renderer 163/163; tạo ảnh 48 trạng thái/48 ảnh; hub 12 cấu hình,
24 trạng thái/24 ảnh. Chữ thường ≥5.944:1, chữ lớn ≥8.837:1, viền input
≥5.522:1; target nhỏ nhất 45px, summary 48px; tràn ngang 0. Comparator chứng
minh 10 file bảo vệ và phần CSS/catalogue/Portal ngoài Image giữ nguyên.
Python giữ đúng 18 đạt/1 lỗi nền do test lấy nhầm media-query 700px cuối file.

Bẫy CSS đã xác minh: `:is(.portal-button, summary)` có specificity class,
thắng rule summary 48px cũ và giữ 44px; entry scale có thể làm vùng chạm
nhỏ hơn chuẩn. Đã tăng specificity riêng Image, không thay theme toàn cục.
QA đo sau khi article cũ rời DOM và animation main ổn định, giữ ngưỡng 44px.

Motion điều hướng toàn site vẫn ghi 12 lỗi ViewTransition và còn mở. Gate
browser chính thức đạt trên code SHA `e91cfc42d9c574ce6a8d01bbc1e6bfdabb0478fe`:
18 trang/ảnh, 6/6 hub, 4/4 tiện ích, không lỗi JS/request, không nháy theme,
bàn phím 6/6. Web-only provenance refresh/verify cũng đạt; push/PR/CI/release
còn mở. Bằng chứng: `../../evidence/IMAGE-I03-VERIFY-20261008.md`.
Đây là checkpoint trình bày cục bộ; các số liệu production phía dưới có ngày
riêng, không chứng minh runtime đang dùng candidate Image.

## Candidate Image UI trên PR #647 — 2026-10-17

Source của PR #647 thêm danh sách dọc tại `/image/create` để khách chọn tạo ảnh hoặc mở
công cụ tăng chất lượng ảnh hiện có. Bản Việt/Anh/Trung, trạng thái trang hiện tại và ghi chú
rõ “chỉnh ảnh bằng AI chưa khả dụng” đã được kiểm bằng test nguồn (`40/40` Image, `319/319`
locale, `521/521` Node trên candidate hiện tại). Đây chỉ là thay đổi trình bày: không thêm
upload, preview, biến thể, đầu ra AI, giá hay thao tác thanh toán. Chưa merge/deploy/live;
không được coi chức năng chỉnh sửa ảnh bằng AI là đã hoàn thành. Tester case IUI-05 là nguồn
kiểm thử giao diện; cần browser DOM/AX và viewport QA riêng trước khi đóng runtime.

## Checkpoint giao diện SubDub — ứng viên 08/10/2026

Mã giao diện đã kiểm thử: `e4070e3bf6710be1e5388c12e20800aae0ee5ea3`, trên
nhánh `fix/subdub-ui-closeout-20261008`, dựa trên `origin/main`
`e70175a5f8b4d30bdf99de939b80d2de2e54ee18`. `/subdub` có một màn hình với
bốn chế độ: phụ đề gốc, phụ đề dịch, lồng tiếng, và phụ đề kèm lồng tiếng.
Mức âm lượng gốc/giọng đọc chỉ là thiết lập hiển thị cục bộ; tải tệp, báo giá,
tạo tác vụ và đầu ra vẫn đóng cho tới khi có thẩm quyền xử lý thật. Không đổi
đường dẫn, bộ máy xử lý, giá, ví hay dữ liệu.

Đã đo trên bản nguồn này: 12/12 tổ hợp tiếng Việt/Anh/Trung × sáng/tối × 1440/360; 48/48
lần đổi chế độ; lỗi runtime, request ngoài ý muốn, sự kiện thao tác và tràn
ngang đều 0. Độ tương phản chữ tối thiểu 5.23:1, viền điều khiển 3.61:1,
vùng chạm nhỏ nhất 44px. Đây là kiểm thử cục bộ. PR #619 đang mở; lượt CI đầu
dừng ở cổng kiểm tra dấu vân tay hồ sơ cũ, cần chạy lại sau khi cập nhật bằng
chứng Web. Chưa hợp nhất, triển khai hoặc xác minh trên hệ thống thật. Bằng
chứng: `../../qa/qa/subdub-exact-e4070e3/`.
PR #617 (Voice), #618 (Music), #616 (Video) vẫn CLOSED/LOCKED; không sửa lại
các phần mã sản phẩm đã khóa. Hiệu ứng toàn trang còn là mục riêng chưa đóng.

## Checkpoint giao diện Music — ứng viên 08/10/2026

BASE là main Voice `e405cbee28f0687f528eab7d66a71ef1623125f4`.
Hub `/music` giữ đúng 6 điểm đến hiện có: 3 lối sáng tác AI đang khóa đặt
trước, sau đó là công cụ tệp âm thanh và 2 thư viện. Mỗi điểm đến chỉ có một
thẻ, dùng chữ VI/EN/ZH; bỏ số liệu “Stereo 320k” và tuyên bố bản quyền/chất
lượng không có nguồn. Thẻ đầu dẫn tới `/music/create` để xem điều kiện, không
tạo nhạc hay mở quyền xử lý. Các action/API/engine/giá/ví giữ nguyên.
Voice PR #617 và checkpoint Video PR #616 đã đóng/khóa mã sản phẩm; Music
không sửa các block đó. Music chỉ được ghi release/live sau cổng riêng.

## Checkpoint giao diện Voice — 2026-10-08

Remote main đã đọc lại ở `8a040d0c2af0cdcb2ebd89a27f5f2caa9beff952`
(checkpoint Video PR #616). Checkpoint Voice trên nhánh
`fix/voice-ui-closeout-20261007` đang chuẩn bị release; các mục dưới đây mô tả
mã ứng viên và QA cục bộ, chưa xác nhận production đã đổi.

- Hub giữ 7 điểm đến hiện có. Các màn TTS, giọng đã lưu, nhân bản, nghe thử,
  kết quả, hồ sơ/lời thoại và soạn cách thể hiện dùng nội dung VI/EN/ZH.
- Biểu mẫu/card dọc; thiết lập phụ và thông tin quyền có thể mở bằng bàn phím.
  Trạng thái báo giá/công việc được đặt trước biểu mẫu cũ; sau xác nhận xử lý,
  biểu mẫu trước được thu gọn nhưng vẫn có thể mở lại.
- Chỉ giá công khai `estimated_xu`/`quote_xu` được ghi là giá bán. 0 Xu là một
  giá đã biết; giá thiếu/mâu thuẫn là “—”. `cost_xu`, giá provider và nguồn giá
  nội bộ không được dùng thay giá bán hoặc đưa lên phần chi tiết.
- Nút xác nhận giữ kiểm tra quyền phiên, khả năng xử lý, fingerprint và receipt
  hiện có; không xuất hiện khi thiếu giá công khai. ID công việc chỉ dùng khi
  khớp feature/trạng thái; trạng thái hoàn tất không tự cấp audio/download.
- “Lưu thành bản mới” khi mở lại bản nháp có nhãn đầy đủ ở cả 3 ngôn ngữ.
  Các action, tên trường, payload và xử lý backend giữ nguyên.
- Sáu bộ renderer Voice: **110/110 đạt** trên source hiện tại. Bằng chứng browser
  theo từng lát được dẫn trong `docs/superpowers/specs/2026-10-07-voice-ui-closeout.md`
  và `2026-10-08-voice-flow-state-presentation.md`; CI và live có cổng riêng.
- Music/SubDub chưa thuộc release Voice này. Shared-shell locale, nút nổi và
  motion toàn site vẫn mở; không suy ra đã sửa chúng từ checkpoint Voice.

Các số liệu runtime/nghiệp vụ cũ phía dưới là snapshot lịch sử có ngày/SHA.

## Checkpoint giao diện Video — 2026-10-07

Ứng viên phát hành từ main `9f2ba35a85608495cb34d918dfc0af62f4dc2414`.
Ba màn hình đang khép: `/tools/video`, `/video/create`, `/video/multiscene`.
Hub giữ 10 điểm đến duy nhất và xếp thẻ dọc. Hai form giữ nguyên input/action
của main; nội dung, số cảnh và tỷ lệ hiện trước phần thiết lập tùy chọn. Hướng
dẫn có thể mở bằng bàn phím; khung Video mẫu không còn xuất hiện ở hai route.
Thẩm quyền xử lý/giá/Xu vẫn do máy chủ xác nhận. Đây là bản sửa UI; trạng thái
merge/deploy/live phải đối chiếu riêng trong PR, không suy từ kiểm thử localhost.
Voice → Music → SubDub được ưu tiên sau khi checkpoint này merge; các màn hình
Video còn lại tiếp tục sau các tính năng khác.

Các phần có ngày/SHA cũ dưới đây là lịch sử, không xác nhận runtime hiện tại.

> Phạm vi đo: `origin/main` và production Web đến SHA `cc3b4689f85d7c18ebb31b500b1eda1aca20cb6f` ngày 10/09/2026; A09 Admin Operations được đo local trên đúng BASE này. Tham chiếu Bot chỉ mô tả ranh giới bridge đã nghiệm thu trước đó.
> Tài liệu này mô tả hành vi có bằng chứng trong source; không thay thế hướng dẫn deploy hay quyền phê duyệt của Owner.

## 1. Trạng thái và định danh nguồn

- Web production/main: `cc3b4689f85d7c18ebb31b500b1eda1aca20cb6f` (PR #424); Web/nginx active+enabled, tracked diff `0` tại readback.
- Bot comparator BASE/HEAD: `6476f20bdd9f8728a5db0b1d62a245b0d612aea8`.
- Inventory P0-05B: `reports/migration/p0-05-prepush-inventory.json`.
- Inventory SHA-256: `b2f6549380826d2688fc648b46237acfe56d20d6512578dead00e3cd131cd7e3`.
- PR #417 đã merge; quality run `33354445985` và deploy run `33354446011` đều `SUCCESS`.
- VPS readback sau PR #419: exact HEAD `0dd8ffa`; `toanaas-web.service=active`; `nginx.service=active`; `/health` trả `ok=true`, app `TOAN AAS Web App`, entrypoint `app.py`.
- Manual top-up `ACCEPTED_LIVE`: signed QR `6/6`, năm ảnh canonical unique `5/5`, năm viewport `5/5`, hotline `0898360858`; đúng một `MANUAL-1` đang `pending_admin_review`.
- PR #419 Auth hotfix đã merge; quality run `33373616782` và deploy run `33373616654` đều `SUCCESS`; live logo/card đã đo tại `844×610` và `390×667`.
- PR #421 Admin-login responsive đã merge/deploy; runtime `b657cea…` được live-test tại desktop/tablet/mobile và public `/login`/`/register` giữ nguyên comparator.
- Motion customer trên runtime `b657cea…` đã nghiệm thu lại: route entrance `8/8`, scroll reveal `6/6`, hydration no-replay `2/2`, reduced-motion `8/8`; overflow/framework/relevant-console/page error `0`.
- Production QA chỉ tạo một pending `10000 VND`; approve/reject/draft/confirm, `approved_xu`, ledger, provider, PayOS và Telegram call đều `0`. Đây không phải giao dịch đã thanh toán hay cộng Xu.
- `MERGED != DEPLOYED != LIVE`.
- `HTTP 200` chỉ chứng minh request HTTP được xử lý; nó không chứng minh quyết định tài chính cuối hợp lệ.

### 1.1 `/admin/login` responsive — đã accepted live

- BASE trước ship: `94dbd2825889f4ff71d201465870c182075a0282`; PR #421; runtime sau ship `b657cea98ecc0c2f6f962bf82f1044333dfe427e`.
- Source runtime thay đổi đúng một CSS file; regression test mới là file thứ hai. Các tài liệu/case trong commit là ship evidence, không phải runtime.
- Root cause cũ: `.portal-main` bị giới hạn `560px`, trong khi Admin article không có route-scoped desktop override; selector R1 từng đảo ancestor/descendant và không thể match.
- Candidate dùng exact ancestor `.portal-shell--auth[data-portal-app-kind="admin"] .portal-main`; mọi selector trong block đều có Admin marker.
- Fresh protected gate: `11 passed`, `1` warning deprecation; Node/diff exit `0`; artifact/secret match `0`.
- Browser local sau corrective: `1920/1440/1024` hai cột; `768/390/360` một cột; boundary `769/804/806/822/840` một cột và Browser-rounded `842` hai cột. Tất cả overflow/outside `0`; candidate khóa `≤840` stacked và `≥841` two-column.
- Light/dark giữ nguyên geometry; theme cuối được khôi phục `system`. `/login` và `/register` tại `390px` có Admin marker `false`, overflow/outside `0`.
- GitHub merge, deploy, runtime SHA và live Browser đã có bằng chứng riêng; phần này được khóa làm protected comparator cho M03B.

## 2. Kiến trúc quyền sở hữu

- Web App là sản phẩm độc lập có signed session, CSRF, tài khoản và nhiều module Web-native.
- Lane manual top-up hiện là Web-local và không yêu cầu liên kết Telegram/Core Bridge: Web sở hữu mã nạp 8 số, cấu hình/QR private, pending request/history và Admin reconciliation queue.
- Web vẫn không phải nguồn ghi số dư Xu hay sổ tài chính canonical.
- Browser gửi yêu cầu qua signed Web session và CSRF.
- Web API kiểm tra owner hoặc Admin bằng authority server-side.
- Customer create/history/detail/status và Admin list/detail/reject hiện đọc/ghi Web DB theo signed account/role; không gọi Bot bridge.
- Admin Web-local hiện chỉ có two-step reject. Approve/cộng Xu/ledger thuộc gate G0/G3 riêng và chưa được mở trong batch này.
- Browser không được tự gửi Telegram ID để nhận quyền sở hữu.
- Browser không được tự gửi `admin_id` để nhận quyền Admin.
- Web không cộng Xu trực tiếp.
- Web không tạo PayOS webhook thứ hai.
- Web không duy trì một ledger thanh toán thứ hai.
- Ranh giới tổng quát được mô tả tại `README.md:236-263`.
- Ranh giới Admin server-authoritative được mô tả tại `docs/migration/ADMIN_ERP_NAVIGATION_CONTRACT.md:3-30`.

## 3. Luồng dữ liệu manual top-up

1. Khách đăng nhập Web bằng signed session; liên kết Telegram là tùy chọn và không mở/khóa lane manual.
2. Signed `GET /api/v1/payments/options` trả mã nạp 8 số, hotline và projection phương thức từ cấu hình/asset private của Web; response luôn `no-store, private`.
3. QR chỉ đi qua signed same-origin endpoint; path private không xuất hiện trong JSON/HTML và repo public không chứa QR binary/config.
4. Selector hiển thị các method VND server cấp; method chưa sẵn sàng vẫn visible-disabled. USDT/Binance configured được hiển thị disabled với lý do chưa hỗ trợ đối soát VND, không phải “chưa cấu hình”. Initial không render method card/QR/code.
5. Khách nhập `amount_vnd`, chọn method và xác nhận local để mở đúng một instruction/QR. Sau khi chuyển tiền, khách có thể nhập reference rồi submit bằng CSRF + idempotency key.
6. Trong một `BEGIN IMMEDIATE`, Web xử lý đúng thứ tự: replay/conflict đã có → admission method → quota pending → insert một `pending_admin_review`.
7. Request/history/detail/status chỉ dùng account ID từ signed session và projection owner-safe.
8. Admin Web-local xem list/detail có account, email, amount, method, payment code và request ID.
9. G2 hiện chỉ cho draft/confirm reject với receipt ràng buộc Admin/session/request; reject không cộng Xu.
10. Approve/cộng Xu/ledger vẫn khóa; source hiện tại không tạo positive-credit/usage/revenue event.
11. Bằng chứng local: `tests/test_cust_web_manual_topup_visible_qr_001.py`, G1/G2 tests và protected matrix `70 passed, 79 deselected` ngày 02/09/2026.

### 3.1 Corrective P0-05E — số tiền, mã nạp và quyền riêng tư

- Khách nhập `amount_vnd`, chọn phương thức server cấp và có thể nhập tham chiếu/TXID; browser create body không được nhận owner ID, Admin ID hoặc `payment_code`.
- Signed `/api/v1/payments/options` lấy `manual.payment_code` từ mã 8 chữ số ASCII bền vững của Web account (`[1-9][0-9]{7}`); browser và Telegram ID không được dùng để override.
- `manual.support_hotline` dùng ENV hợp lệ 8–15 chữ số hoặc fallback `0898360858`. Fallback số tài khoản ngân hàng là comparator độc lập `0387532320`; Portal không hardcode hai số này.
- Lựa chọn manual, amount, method và reference được giữ trong transient route state qua same-route data hydration/remount. Hidden `topup_lane` chỉ giữ UI state; integration create body vẫn là `amount_vnd`, `method`, `reference`, `idempotency_key`.
- Customer single/history/detail/status không chứa `admin_note`; customer JS normalizer cũng không giữ field này. Admin projection riêng vẫn giữ request ID, Telegram ID, display name, amount, method và Admin note theo quyền.
- Browser behavior contract chạy Portal thật qua Node `vm`: chọn manual → `125000/bank_acb/TX-125` → invalid-lane attempt → hydration remount vẫn giữ đúng lane và dữ liệu.
- Local security reviewer độc lập kết luận finding “Customer manual-topup API exposes private Admin notes” là `fixed`; production/runtime/live money vẫn chưa được tuyên bố.

### 3.2 Payment destination và QR private — candidate 02/09/2026

- Backend công bố `manual.methods[]` bốn field tương thích và `manual.payment_destinations` keyed bằng method ID canonical.
- ACB VietQR chỉ `request_enabled=true` khi vừa có destination đủ bank code/name/account/owner, vừa có QR giải mã hợp lệ. MoMo/ZaloPay cần QR canonical; USDT TRC20 xuất hiện discoverable nhưng disabled, không vào VND admission.
- Nguồn runtime mặc định là `/opt/toanaas/webapp-private/manual-payment`: 5 ảnh private và `config.json` root-owned tối đa 16 KiB. ENV, nếu có, chỉ override. Không asset/config nào được commit vào repo public.
- QR được giới hạn 5 MiB, 4096 px mỗi cạnh, 16 MP; Pillow full verify/decode, decompression bomb và malformed file fail closed. Response có `Cache-Control`, `Cross-Origin-Resource-Policy: same-origin`, `nosniff`.
- Cache decode tối đa 12 entry theo resolved path + device/inode/size/mtime/ctime; file thay đổi phải revalidate, signed request lặp không decode lại ảnh ổn định.
- Independent Tester final `0 Critical / 0 Important / 0 Minor`; final immutable security discovery phủ 6/6 production file và candidate count `0`. `LIVE_PASS` vẫn `NOT_TESTED` trước deploy.

### 3.3 Progressive disclosure manual top-up — candidate M03B ngày 04/09/2026

- SPEC `CUST-WEB-MANUAL-TOPUP-PROGRESSIVE-DISCLOSURE-002`, BASE `b657cea98ecc0c2f6f962bf82f1044333dfe427e`, branch `fix/cust-web-manual-topup-progressive-disclosure-002`.
- Initial state chỉ có số tiền, selector phương thức và CTA xác nhận; destination, mã nạp, hotline, QR, reference và CTA đối soát đều vắng khỏi DOM. History/current record ở choose-state cũng không render `reference` hoặc `transfer_content`; explicit confirm mới mở chi tiết. Input/select click không tự xác nhận và không chặn native picker.
- Explicit local confirm kiểm số nguyên dương và fail closed trừ khi method thuộc projection VND, `request_enabled=true` **và** có đúng canonical same-origin QR route của chính method đó. Confirm không phát `ACTION_EVENT`, không POST API và chỉ hiển thị đúng một instruction/QR.
- `USDT TRC20 / Binance` được hiển thị discoverable nhưng disabled với copy “chưa hỗ trợ đối soát VND”; destination metadata không tạo authority VND. Back/change hoặc manual→PayOS→manual xóa confirmation, instruction, QR và reference cũ, nhưng giữ amount/method chưa xác nhận để khách không nhập lại. Logout, bootstrap signed account mới hoặc account switch xóa toàn bộ draft `/wallet/topup`, gồm cả amount/method.
- Light dùng chữ tối trên nền sáng; dark dùng chữ sáng trên nền tối. Placeholder/disabled control dùng semantic token có opacity `1`; mobile input tối thiểu `16px`, target tối thiểu `44px`.
- Final local rendered receipt: enabled VND method `5/5`, mỗi method đúng `1` instruction card + `1` matching signed QR, other-method card `0`, QR decode/load `5/5`; VI/EN/ZH × light/dark/system `9/9`; viewport `1440/1024/768/390/360` `5/5`; initial/back/lane-reset/relogin đều `QR=0`, final submit `0`, horizontal overflow `0`, relevant console error/warning `0`. Locale cuối được khôi phục VI.
- Contrast đo trên computed style: light small-label `5.282:1`, input text `12.352:1`, border `5.797:1`; dark tương ứng `9.701:1`, `15.172:1`, `9.053:1`. Receipt đã redaction, không chứa payment identifier/QR bytes: `reports/prepush/CUST-WEB-MANUAL-TOPUP-PROGRESSIVE-DISCLOSURE-002-RENDERED.json`.
- Một final-submit duy nhất trên DB tạm tạo đúng `1` request `125000 VND`, method `bank_acb_vietqr`, status `pending_admin_review`; decision receipt, wallet/ledger table và provider call `0`. Không final-submit production và không chạm production `MANUAL-1`.
- Final focused suite phải được chạy lại ngay trước commit; browser receipt nêu trên không thay test/CI. Integration chỉ đổi đúng one-line `/wallet/topup` session cleanup; final `manual-topup-create` handler phải tiếp tục byte-identical với BASE theo hunk comparator.
- Codex Security artifact đã review 6 dirty file và giữ report, nhưng workbench kết thúc `failed` do lỗi timestamp completion của plugin. Không gọi scan đó là PASS; ship chỉ mở khi independent fallback review trên exact frozen diff trả `0 Critical / 0 Important`.

## 4. Các route Web dành cho khách

- `POST /api/v1/payments/manual` — tạo yêu cầu manual top-up.
- `GET /api/v1/payments/options` — metadata signed, Web-local, `no-store`.
- `GET /api/v1/payments/options/manual-methods/{method_id}/qr` — QR private signed, fail closed.
- `GET /api/v1/payments/manual` — lịch sử owner-scoped.
- `GET /api/v1/payments/manual/{request_id}` — chi tiết owner-scoped.
- `GET /api/v1/payments/manual/{request_id}/status` — trạng thái rút gọn.
- Decorator và handler nằm tại `copyfast_api.py:4689-4763`.
- Placeholder công khai của Web là `{request_id}`.
- Owner khác đọc request không thuộc mình nhận response đã che thông tin.
- Invalid request ID không được dùng để truy vấn tùy ý vào Bot.

## 5. Các route Web dành cho Admin

- `GET /api/v1/admin/payments/manual` — hàng đợi có filter và limit đã kiểm tra.
- `GET /api/v1/admin/payments/manual/{request_id}` — chi tiết an toàn.
- `POST /api/v1/admin/payments/manual/{request_id}/draft` — tạo quyết định nháp.
- `POST /api/v1/admin/payments/manual/{request_id}/confirm` — xác nhận quyết định.
- Decorator và handler nằm tại `copyfast_api.py:4550-4675`.
- Cả hai write route cần signed Admin, CSRF và canonical Admin authority.
- Browser-supplied Admin ID bị bỏ qua hoặc bị từ chối trước bridge.
- Receipt từ Admin session A không dùng được ở session B.

## 6. Các route Bot dành cho owner

- `POST /internal/v1/payments/manual` — canonical create.
- `GET /internal/v1/payments/manual` — canonical owner history.
- `GET /internal/v1/payments/manual/{deposit_id}` — canonical owner detail.
- `GET /internal/v1/payments/manual/{deposit_id}/status` — canonical owner status.
- Decorator nằm tại `bot.py:274555-274732`.
- Placeholder nội bộ của Bot là `{deposit_id}`.
- Không đổi `{deposit_id}` thành `{request_id}` trong tài liệu route map; tên placeholder là một phần source truth.

## 7. Các route Bot dành cho Admin

- `GET /internal/v1/admin/payments/manual` — canonical Admin list.
- `GET /internal/v1/admin/payments/manual/{deposit_id}` — canonical Admin detail.
- `POST /internal/v1/admin/payments/manual/{deposit_id}/draft` — tạo token xác nhận nội bộ.
- `POST /internal/v1/admin/payments/manual/{deposit_id}/confirm` — quyết định canonical.
- Decorator nằm tại `bot.py:274983-275109`.
- Owner bearer gọi Admin route bị từ chối.
- Admin bearer gọi owner route bị từ chối.
- Admin token thiếu hoặc trùng owner token phải fail closed.
- Các denial này được khóa tại `tests/test_p0_manual_topup_cross_repo_integration.py:597-637`.

## 8. State machine và ý nghĩa tiền

- `pending_admin_review`: Bot đã ghi request/invoice chờ Admin; chưa cộng Xu.
- `awaiting_confirm`: Admin đã draft; đây là trạng thái envelope xác nhận, chưa cộng Xu.
- `approved`: Bot đã hoàn tất quyết định approve canonical.
- `rejected`: Bot đã hoàn tất quyết định reject canonical.
- Approve expected dùng số Xu do canonical Bot decision trả về.
- Approve custom yêu cầu số Xu và reason hợp lệ.
- Reject không tạo positive-credit, usage-credit hoặc revenue event.
- Status public không được lộ token, Admin ID riêng hoặc raw bridge response.
- Canonical status được kiểm tại `tests/test_p0_manual_topup_cross_repo_integration.py:380-476`.

## 9. Idempotency và concurrency

- Create dùng idempotency key để tránh tạo lại request do click/retry.
- Confirm dùng idempotency key và confirmation receipt.
- Hai confirm đồng thời chỉ được tạo một mutation canonical.
- Replay cùng key trả terminal result mà không cộng thêm.
- Dùng key khác với receipt đã dùng bị từ chối.
- Reject replay không tăng audit decision lần hai.
- Bằng chứng concurrency/replay nằm tại `tests/test_p0_manual_topup_cross_repo_integration.py:481-505`.
- HTTP retry không được coi là lý do hợp lệ để bỏ qua idempotency.

## 10. Auth, CSRF và ownership

- Signed Web session là nguồn account identity.
- CSRF bắt buộc trên customer create và Admin write.
- Canonical Admin ID được kiểm server-side bằng Bot authority.
- Anonymous customer/Admin read bị từ chối.
- Customer role không được gọi Admin list/draft/confirm.
- Foreign owner không đọc được detail/status của người khác.
- Forged Admin query/body/header không thay đổi canonical Admin identity.
- Cross-session, tampered và expired receipt đều bị từ chối.
- Các denial không được tạo wallet, usage, revenue hoặc audit mutation.
- Bằng chứng đầy đủ nằm tại `tests/test_p0_manual_topup_cross_repo_integration.py:510-589`.
- Raw Telegram ID trong browser không phải authentication; xem `docs/migration/TELEGRAM_WEB_CONNECTION.md:3-18`.

### Auth brand và viewport — candidate hotfix

- Candidate local: Auth header desktop/tablet có rail độc lập `620px`; card giữ `480px`.
- Brand mark không được flex-shrink và giữ `36×36px`; ảnh logo nằm trọn content box, không dùng translate/scale.
- Ba viewport `1056×763`, `844×610`, `390×667` được đo ở light/dark: `6/6` không horizontal overflow, control nhỏ nhất `44px`, card còn lề đáy tối thiểu `42.1px`.
- Đây là presentation-only behavior; không thay Auth API/session/form/routing.

## 11. Safe projection

- Safe projection là projection response theo owner/role, không phải màn hình xem trước giá.
- Owner projection không chứa Admin note riêng, decision token hoặc raw response.
- Admin projection chỉ chứa các trường đã allow-list cho nghiệp vụ duyệt.
- Not-found và foreign-owner response không được tiết lộ record tồn tại.
- Projection không trao quyền write; write vẫn cần role, CSRF và confirmation.
- Bằng chứng owner/Admin projection nằm tại `tests/test_p0_manual_topup_cross_repo_integration.py:380-420`.

## 12. Dữ liệu và artifact kiểm thử

- Integration test dùng Bot DB, Web session DB và legacy Web DB trong pytest temp root.
- Test không đọc database production.
- Test không gọi production endpoint.
- Test dùng actual Web app và actual Bot ASGI handlers; transport chỉ thay network.
- Test chặn PayOS, provider và Telegram delivery bằng sentinel.
- Test xác nhận external HTTP call count bằng `0`.
- Bằng chứng isolation nằm tại `tests/test_p0_manual_topup_cross_repo_integration.py:665-698`.
- `PRODUCTION_RECORD_COUNTS=NOT_MEASURED`.
- Không suy số bản ghi production từ fixture.

## 13. Các số đo source hiện hành

- `tracked_files=1033`: số path trả về bởi `git ls-files` trong Web worktree.
- `production_python_files=100`: tracked `*.py` sau khi loại test/docs/scripts/reports và cache/generated components.
- `fastapi_route_decorators=702`: AST count các decorator HTTP/WebSocket trong tập Python production trên.
- `test_files=352`: tracked `tests/**/test_*.py` theo basename.
- `migration_markdown_files=208`: tracked Markdown dưới `docs/migration/`.
- Định nghĩa và số đo được lưu trong inventory P0-05B; không dùng số cũ trong tài liệu Admin 27/08.

## 14. Configuration surface

- `CORE_BRIDGE_BASE_URL` — địa chỉ bridge server-side; không đưa vào browser.
- `INTERNAL_BILLING_TOKEN` — owner bridge bearer; giá trị không ghi trong Git/tài liệu.
- `INTERNAL_MANUAL_ADMIN_TOKEN` — Admin bridge bearer riêng; không được trùng owner bearer.
- `WEBAPP_COPYFAST_ENABLED` — feature gate chung.
- `WEBAPP_ADMIN_ERP_ENABLED` — Admin ERP gate.
- `WEBAPP_ADMIN_WRITES_ENABLED` — Admin write gate.
- Tài liệu chỉ nêu tên biến, không nêu giá trị, hash hoặc phương pháp suy ra secret.
- Thay đổi ENV/restart là một Owner gate riêng, không thuộc local acceptance.

## 15. Hướng dẫn vận hành an toàn

- Khi khách báo lỗi, ghi `request_id`, thời gian và trạng thái public; không yêu cầu gửi secret.
- Khi Admin xử lý, đọc detail rồi draft trước khi confirm.
- Kiểm tra action, số Xu dự kiến/custom và reason ngay trên confirmation UI.
- Không reuse receipt giữa hai browser session.
- Sau confirm, đọc lại owner status và canonical decision counts.
- Nếu response timeout, retry bằng cùng idempotency key; không tạo key mới tùy tiện.
- Nếu state guarded/unavailable, giữ trạng thái thật và mở incident; không dựng output giả.
- Không sửa SQLite trực tiếp.
- Điều chỉnh tài chính phải là audited compensating business action qua nghiệp vụ được Owner duyệt.
- Không xóa pending deposit hoặc finance invoice để “sửa nhanh”.
- Không chạy provider/PayOS/Telegram smoke chỉ để làm test xanh.

## 16. Cổng an toàn và rollback

- `PROVIDER_CALLS=0` trong toàn bộ local acceptance P0.
- `PAYOS_LIVE_CALLS=0` trong toàn bộ local acceptance P0.
- `TELEGRAM_LIVE_CALLS=0` trong toàn bộ local acceptance P0.
- `EXTERNAL_HTTP_CALLS=0` ngoài in-process ASGI transport.
- `PRODUCTION_WALLET_MUTATIONS=0`.
- `PRODUCTION_DATA_MUTATIONS=0`.
- `ENV_MUTATIONS=0`.
- `LIVE_MONEY_FLOW=NOT_TESTED`.
- Rollback source dùng Git revision/PR được kiểm soát; rollback dữ liệu tài chính không đồng nghĩa sửa DB tay.

## 17. PWA, private data và UI truth

- PWA chỉ cache shell/public allow-list.
- Wallet, payment, Admin, API, download và workspace record không được cache offline.
- PWA boundary được khóa tại `docs/migration/PWA_ROLLOUT_VERSIONING_CONTRACT.md:51-61`.
- UI phải hiển thị guarded/unavailable khi capability chưa sẵn sàng.
- UI direction cấm làm Bot-owned record hoặc provider unavailable trông như ready; xem `docs/UX_APP_FIRST_REDESIGN.md:5-12`.
- `availability` trong Admin navigation là metadata, không phải engine/payment live claim; xem `docs/migration/ADMIN_ERP_NAVIGATION_CONTRACT.md:43-55`.

### Motion khách hàng sau live-reopen

- Customer Web dùng nhịp presentation riêng: control `180ms`, state/navigation `360ms`, route/section entrance `680ms`, stagger `80ms` cho tối đa 6 item; token chung của Admin/Auth/Landing không bị tăng.
- Route entrance chạy trên container ổn định và sống qua cùng-route hydration; hydration không khởi chạy route entrance lần hai. Section đã ở trong viewport được settle ngay; section ngoài viewport chỉ reveal khi cuộn/focus tới.
- `/features` giữ bundle split `portal-features.js`, không tải lại full `portal.js`, `integration.js` hoặc `portal-motion.js`; motion split chỉ dùng DOM class, `IntersectionObserver`, RAF và cleanup.
- `prefers-reduced-motion: reduce` giữ toàn bộ content visible với opacity `1`, animation/transition/transform presentation bị tắt.
- Catalogue dài dùng `content-visibility:auto` và intrinsic block size để giữ 135 workflow trong DOM/search nhưng không layout toàn bộ nhóm ngoài viewport ở first paint.
- Local signed route matrix đã đo `/dashboard`, `/features`, `/studio`, `/wallet/topup` tại `1440×900` và `390×667`, normal/reduced: `16/16` content visible, overflow/CLS/page error/request failure/foreign request đều `0`. Dashboard long-task xuất hiện cả normal và reduced nên là baseline render debt, không phải motion regression; chuyển vào Customer Final thay vì sửa ké.

## 18. Việc còn mở

- `P0-05A`: rotate/revoke và loại ba credential-like tracked paths khỏi Bot HEAD theo security spec riêng.
- Tester workspace source có `43` case tuần tự; WA-41..43 thuộc đúng `A09-AUTH-ADMIN-SHELL-VERTICAL-RESPONSIVE-LOCALE`.
- Auth login brand/viewport hotfix đã deploy/live tại `0dd8ffa`.
- `MOTION-WEBAPP-SURFACES-001` đã accepted live trên runtime `b657cea…`; normal route/scroll/hydration và reduced-motion đều có matrix riêng.
- M03B progressive disclosure đã `ACCEPTED_LIVE` qua PR #422 tại main/runtime `d096bac…`; A09 shell PR #423 và Admin Support PR #424 đã deploy, nhưng A09 toàn Admin vẫn mở.
- GitHub CLI đã revalidate issue #412 OPEN, required labels `12/12` và local templates `2/2` ngày 04/09. Tester Project đã được xác minh tồn tại ngày 03/09; token hiện thiếu `read:project` nên chưa đọc lại Project ngày 04/09 và không tự mở rộng OAuth scope.
- Tester readiness `p0-05d.v2` lưu line/byte/SHA theo `utf-8-lf-portable`; cùng source CRLF trên Windows và LF trên Linux phải cho metadata giống nhau.
- Security source fix và local tests không thay signed production verification.
- ENV/secret rotation chưa được thực hiện.
- Underlying PR #420 signed customer create/read + Admin list/detail đã live-smoke trên đúng `MANUAL-1 pending_admin_review`; riêng M03B progressive UI chưa live trước deploy, và không chạy approve/reject/cộng Xu.
- Live money flow không được chạy khi chưa có Owner money gate.

## 19. Bản đồ bằng chứng

- P0-01 request bridge: `evidence/p0-01-codex-sol-manager-accepted-20260828.md`.
- P0-02 Admin decision bridge: `evidence/p0-02-primary-manager-accepted-20260828.md`.
- P0-03 customer Web flow: `evidence/p0-03-primary-manager-accepted-20260829.md`.
- P0-04 Admin Web queue: `evidence/p0-04-primary-manager-accepted-20260829.md`.
- P0-05 local cross-repo integration: `evidence/p0-05-local-integration-accepted-20260829.md`.
- P0-05B static inventory: `evidence/p0-05b-static-inventory-accepted-20260829.md`.
- P0-05E corrective: `evidence/p0-05e-primary-manager-verified-20260830.md` sau khi Manager closeout; trước khi file này tồn tại, trạng thái vẫn chưa ACCEPTED.
- Auth login brand/viewport: `evidence/auth-login-brand-viewport-001-20260831.md` và matrix JSON cùng tên.
- Customer motion live-reopen: `evidence/motion-webapp-surfaces-live-reopen-v2-20260831.md` + `evidence/motion-webapp-surfaces-live-reopen-v2-matrix.json`; video/frames nặng được giữ ngoài repo với SHA-256 ghi trong report.
- Current-main motion live retest: `evidence/motion-live-retest-b657/`.
- M03B pre-fix rendered/temp DB ngoài repo chỉ là historical diagnostic. Final redacted browser receipt: `reports/prepush/CUST-WEB-MANUAL-TOPUP-PROGRESSIVE-DISCLOSURE-002-RENDERED.json`; pre-push review: `reports/prepush/CUST-WEB-MANUAL-TOPUP-PROGRESSIVE-DISCLOSURE-002.md`.
- Các bằng chứng trên chứng minh local source/test; chúng không chứng minh production deployment hoặc live money result.

## Cập nhật vận hành WebApp — R217-07A và R218 plan — 18/10/2026

SubDub WebApp hiện có một workspace duy nhất với bốn hướng xử lý và bảy lựa chọn gán
giọng riêng: mặc định nữ, mặc định nam, giọng đã lưu, giọng tự thêm, Auto 2,
Auto Multi 3–8 và Smart Multi. Workspace còn nêu rõ nguồn đã có/chưa có phụ đề,
source auto-detect, catalog target đầy đủ theo VI/EN/ZH, bảy vị trí phụ đề, volume
âm thanh gốc/giọng lồng tiếng, speaker-map guarded và đường sang Voice Library.

- Regression SubDub: `14/14` đạt, `0` lỗi.
- Full Node suite hiện tại: `538/538` đạt, `0` lỗi.
- `node --check` Portal JS: `2/2` đạt; `git diff --check`: đạt.
- Provider calls: `0`; wallet mutations: `0`; production data mutations: `0`.
- Upload/preview, Voice Library data, preflight, confirm, provider bridge, speaker
  detection, output artifact và live report vẫn guarded; chưa gọi đây là parity runtime với Bot.
- Plan/checklist/spec mới: R218 trong `docs/superpowers/` và `reports/audit/`.

## 20. A09 Auth + Admin shell — trạng thái vận hành candidate 05/09/2026

- A09 là thay đổi presentation-only: không thay API, session, MFA, CSRF, role, schema, payment, wallet, provider hoặc Internal App.
- Admin sidebar dựng toàn bộ nhóm/module do `adminErpNavigation` server cấp theo dạng dọc. Browser không thêm route; nhóm hiện hành mở mặc định, các nhóm khác đóng nhưng vẫn discoverable.
- Horizontal app rail cũ đã bị loại khỏi renderer và CSS. Bảng dữ liệu vẫn có wrapper cuộn ngang cục bộ khi cần; toàn trang không cuộn ngang.
- Dashboard chỉ nhận bốn count key `users`, `engine_jobs`, `worker_jobs`, `payments`. Key phải là own-property, số hữu hạn và không âm; số `0` là dữ liệu thật. Missing/unrelated key không tạo card dấu gạch.
- Workload chỉ hiện khi có ít nhất một trong ba nguồn job/payment thật; readiness chỉ hiện khi có entry readiness thật. Khi mọi nguồn vắng, giao diện hiện đúng một empty state và không tạo KPI/chart giả.
- Danh sách route giao nhau với server grant được gọi đúng là `Truy cập nhanh / Quick access`; đây không phải task inbox.
- Public Auth và Admin-login có catalogue VI/EN/ZH đối xứng cho tên ngôn ngữ, theme fallback và fixed chrome; Admin header VI không còn nhãn cứng `VI / EN`.
- Desktop `>=981px` dùng sidebar `256px` và workspace `minmax(0,1fr)`; drawer sở hữu `<=980px`. Dưới `768px`, KPI/work list/content là một cột và giữ safe-area variables.
- Logo Admin dùng ảnh chính thức với `width/height/max-width=100%`, `object-fit:contain`, `transform:none`; tỷ lệ render đo được `1.00` ở 20 trạng thái Admin.
- Local evidence: focused `50P`; protected BASE/candidate `68P/2F`; expanded BASE/candidate `130P/3F`; exact failure IDs bằng nhau và `NEW_FAILURES=0`. Browser Admin `20` trạng thái + Auth comparator `24` trạng thái, aggregate `22/22`, relevant console event `0`.
- Codex Security inventory đã review `5/5` production paths và artifact sealed có findings `0`, nhưng workbench terminal `FAILED_INFRA` do sandbox parent-path. Đây là limitation, không phải security PASS.
- Candidate chưa merge/deploy/live. Chỉ sau PR, CI, runtime SHA, service health và signed production matrix mới đổi A09 sang `ACCEPTED_LIVE`.

### A09 mở lại — ngôn ngữ quản trị hỗ trợ, 08/09/2026

PR #423 đã đưa phần khung quản trị lên main tại `6298057…`. PR #424 đã sửa nhóm `/admin/support`, merge/deploy tại `cc3b468…`; source/runtime đạt nhưng signed production DOM chưa có nên chưa gọi `ACCEPTED_LIVE`.

- Nội dung cố định của danh sách/chi tiết hỗ trợ dùng danh mục dịch VI/EN/ZH; tên riêng, ID, nội dung khách hàng và mã nghiệp vụ không bị dịch.
- Ngày giờ dùng ngôn ngữ đang chọn; bản Việt không được rơi về tên tháng tiếng Anh.
- Kiểm thử Support cuối: `84 passed, 2 warnings`; trình duyệt QA có 40 trạng thái list/detail × VI/EN × sáng/tối × 5 kích thước. Kiểm tra ngôn ngữ và tràn/cắt nội dung đạt trong phạm vi đó.
- Báo cáo trình duyệt gốc vẫn giữ `consoleHealth=false`: 13 sự kiện thông tin cài ứng dụng và 1 phản hồi 401 trước đăng nhập cần phân loại theo giai đoạn. Không dùng báo cáo này để khẳng định production hoàn tất.
- Nguyên nhân cần tránh: dịch thanh điều hướng không đồng nghĩa dịch toàn bộ trang; mọi nhãn, mô tả, xác nhận, trạng thái rỗng và nhánh chi tiết đều phải được kiểm tra.
- Theo chỉ thị Owner, bản Việt giữ danh từ tiếng Anh và mã kỹ thuật quen thuộc trong allowlist hữu hạn (TOAN AAS, Web, Telegram, PayOS, Odoo, Bot, Email, App, ERP, CSRF, SLA, API, ID, PDF, QR, OTP/CVV, TXID, URL, định dạng ảnh/tệp và Xu). Các động từ, tính từ và câu hướng dẫn còn lại phải là tiếng Việt; bản Anh vẫn phải toàn bộ bằng tiếng Anh.

### A09 mở lại — Điều hành tự động, 10/09/2026

### Candidate kế tiếp — Theo dõi độ ổn định, 11/09/2026

- `/admin/reliability` chuyển nội dung cố định sang catalogue VI/EN/ZH: tiêu đề,
  mô tả, bộ lọc, phân trang, trạng thái, nút/xác nhận, tín hiệu và giới hạn hoạt động.
- Chưa có dữ liệu hợp lệ không được quy kết tài khoản thiếu quyền. Module chưa
  được bật hay kết nối chưa sẵn sàng không được coi là nghiệp vụ đã hoàn thành.
- Mã tác vụ, con trỏ trang, phiên bản, quyền và backend không đổi. Không bật ENV,
  gọi nhà cung cấp, sửa Bot hoặc thực hiện giao dịch tiền trong batch này.
- Candidate phân biệt ba trạng thái cấu hình: `enabled`, `disabled`, `unknown`.
  Chỉ phản hồi core status thành công với hai Boolean chính xác mới được dùng để
  kết luận bật/tắt; lỗi hoặc dữ liệu sai kiểu không bị quy thành thiếu quyền.
- Luồng hiển thị đã chuyển sang task-first: `Việc cần kiểm tra` đứng trước số
  liệu, tín hiệu và phần giải thích. Thông tin kỹ thuật/quyền được gom vào một
  disclosure đóng ban đầu; mã kỹ thuật nội bộ không xuất hiện trên mặt chính.
- Browser local enabled đo `20` trạng thái = VI/EN × sáng/tối × 5 viewport;
  disabled đo `8` trạng thái = VI/EN × sáng/tối × 1440/390. Cả hai report đều
  có overflow/clipping/event/write request bằng `0`; contrast nhỏ nhất của
  enabled là `5.8:1`; target tương tác tối thiểu `44px`.
- Full renderer kiểm VI/EN/ZH và 24 tổ hợp trạng thái/capability. Backend
  Reliability chạy trên DB tạm: `10 passed`, 1 cảnh báo Pydantic trong 35.08s.
- CUA/IAB chặn localhost nên Browser QA dùng Playwright/Chrome local; đây là
  local acceptance, chưa phải production. Production screenshot trước sửa vẫn
  trộn Việt-Anh và báo sai thiếu quyền; chưa gọi `ACCEPTED_LIVE` cho candidate.

### Bằng chứng lịch sử Operations

### Candidate — Hàng chờ bàn giao nội dung, 11/09/2026

- `/admin/content-handoffs` là hàng chờ Web-native riêng cho nhân viên; không đọc
  Bot bridge và không tự xuất bản hoặc gửi tệp.
- Candidate dùng catalogue VI/EN/ZH cho title, filter, status, decision, empty,
  guarded và pagination; title/purpose do người dùng nhập giữ nguyên ngôn ngữ gốc.
- UX task-first: filter → record → decision; thông tin quy trình/quyền thu trong
  một disclosure đóng ban đầu. Label form dùng semantic ink, không còn chữ trắng
  mờ trên light mode.
- Browser local `20` trạng thái = VI/EN × sáng/tối × `1440/1024/768/390/360`:
  mọi assertion đạt; minimum contrast `7.26:1`; overflow, clipping, framework
  overlay, relevant event, touch violation và staff write request `0`.
- Local fixture duy nhất là `review/revision=2`; không submit review. Focused
  backend/customer/staff suite đạt `63 passed`, một cảnh báo Pydantic.
- Đây là local acceptance; chưa merge/deploy/live. Customer create/detail, API,
  schema và transition values không đổi.

### Candidate — Theo dõi khách hàng tiềm năng ẩn danh, 12/09/2026

- `/admin/crm/leads` dùng manager directory Web-native chỉ đọc; server vẫn là
  nơi kiểm tra vai trò Admin, stage filter, phân trang và boundary. Không mở
  Core Bridge/Bot, không có chi tiết cross-account hay thao tác ghi.
- Renderer task-first đặt `Danh sách cần theo dõi` và bộ lọc trước kết quả; dữ
  liệu và giới hạn nằm trong disclosure đóng ban đầu. Loading và guarded không
  hiển thị hàng cũ.
- Catalogue `adminCrmManager.*` đối xứng VI/EN/ZH bao phủ tiêu đề, nhóm, giai
  đoạn, trạng thái đồng ý, bộ lọc, phân trang, empty, recovery và toast đọc.
  Giá trị canonical không đổi; nhãn và ngày giờ hiển thị theo locale.
- DTO giữ ẩn danh: không có mã lead, chủ sở hữu, tên, email, nhu cầu, nhãn,
  ghi chú hoặc liên kết chi tiết. Ở `≤900px`, hàng chuyển thành thẻ dọc có nhãn
  cột; màu và tương phản dùng token teal/cyan.
- Browser local đo `20` trạng thái = VI/EN × sáng/tối ×
  `1440/1024/768/390/360`; minimum contrast `5.28:1`; overflow, clipping,
  private leak, framework overlay, relevant console và write request đều `0`;
  filter `review` trả `1` hàng ẩn danh. Đây là local acceptance, chưa deploy/live.

### Candidate — Hàng việc điều hành, 12/09/2026

- `/admin/work-queue` là màn hình điều phối Web-native chỉ đọc; backend, năm
  nguồn, bộ lọc enum, quyền nhân viên và route đích không đổi.
- Renderer chuyển sang task-first: hero ngắn → `Việc cần xử lý` + bộ lọc →
  kết quả → `Nguồn dữ liệu` → phần `Dữ liệu và giới hạn` đóng ban đầu. Không còn
  phơi chuỗi kỹ thuật (`metadata`, `server-side`, `redaction`, `control plane`,
  `retry`, `provider`, `delivery`, `deploy`) trên mặt chính bản Việt.
- Catalogue `adminWorkQueue.*` đối xứng VI/EN/ZH bao phủ title, mô tả, nguồn,
  trạng thái, mức độ, bộ lọc, bảng, phân trang, empty/loading/guarded và recovery.
  Dữ liệu động (trạng thái canonical, thời gian, số lượng, route) không bị dịch
  hoặc tự suy diễn.
- Toast của bốn thao tác đọc (làm mới, áp dụng/xóa bộ lọc, chuyển trang) và lỗi
  thiếu quyền đều dùng cùng catalogue ở cả ba locale. Câu tóm tắt nguồn trung
  tính; khi partial vẫn hiện rõ nguồn chưa xác minh, không nói tất cả đã kiểm tra.
- Ở màn hình `≤900px`, bảng chuyển từng dòng thành thẻ dọc có nhãn cột; override
  mobile hủy tỷ lệ cột desktop nên không ép/cắt tên nguồn. Nút và điều khiển giữ
  chiều cao tối thiểu `44px`; light/dark dùng token teal/cyan và tương phản đo
  được.
- Browser local đo `20` trạng thái = VI/EN × sáng/tối ×
  `1440/1024/768/390/360`; toàn bộ assertion đạt, minimum contrast `7.62:1`,
  overflow, clipping, framework overlay, relevant console và write request đều
  `0`. Tương tác lọc `all → attention` trả đúng `3` dòng; disclosure mở/đóng
  được và đóng mặc định.
- Focused source/read-model/backend suite đạt `19 passed`; i18n locale bundle
  đạt `19 passed` với `1` cảnh báo Pydantic. Đây là local acceptance; chưa merge,
  deploy hoặc signed production LIVE.

#### Cập nhật readiness sau PR #425

PR #425 đã merge/deploy tại `24dda30a06838480f00b60668a5f7a78d8a3b43a`.
Quan sát signed production ngày 10/09 cho thấy thông báo thiếu quyền không phản ánh
đúng `autopilot_enabled=false`. Đăng nhập không còn là blocker.
Bản sửa kế tiếp `fix/a09-operations-readiness-truth` chưa triển khai:
phản hồi thành công với Boolean false mới chứng minh chưa bật; phản hồi thiếu,
lỗi hoặc sai kiểu là chưa xác minh; Boolean true không tự cấp quyền.
Loading và quyền manager/operator hiện hành giữ nguyên. Không bật module,
không thực thi quyết định, không thay ví hoặc cấu hình. Bộ kiểm thử mở rộng
ngày 10/09 đạt `61 passed in 8.20s`, exit 0; đây không phải live PASS.

Các số liệu local bên dưới mô tả batch PR #425 trước khi ship.

- Nhánh local `fix/a09-admin-operations-locale-purity` bắt đầu từ exact main `cc3b468…`; chưa commit/push/deploy.
- `/admin/operations` có catalogue riêng `adminOperations.*` với key VI/EN/ZH đối xứng. Guard/loading, Manager/Operator, partial, populated, empty, phân trang, xác nhận, sự cố và nhịp chạy đều qua catalogue; ID, mã tác vụ và mã máy vẫn giữ nguyên.
- Bố cục route dùng semantic teal/cyan của master design system: intro rõ quyền, bốn số liệu thật, hai cột quyết định/ranh giới và hai cột lần quét/sự cố; `<=980px` hạ một cột, `<=700px` toàn bộ thẻ và hành động xếp dọc. Không thêm số liệu hoặc biểu đồ giả.
- Root cause đổi ngôn ngữ không bền qua remount: biên nhận chỉ cập nhật `interfaceLocale`, trong khi renderer ưu tiên `profile.locale` cũ. Helper nay chỉ đồng bộ thêm scalar `profile.locale`; display name, timezone, session, role, identity và workflow giữ nguyên.
- Fresh focused gate: `151 passed`, `2` dependency warnings, `0` failed. Protected exact-main/candidate đều `68 passed / 2` CSS-tail baseline failures; `NEW_FAILURES=0`. Node syntax `3/3`, diff-check `0`.
- Signed local Browser: `20` trạng thái = VI/EN × sáng/tối × `1440/1024/768/390/360`; `14/14` assertions đạt, console/network sau readiness `0`, request ghi Operations `0`, page overflow/clipping/high-level horizontal scroller `0`, contrast và touch target đạt.
- Codex Security scan `8bc4f21a-ed08-46ed-a7ba-ec0a0ae6e8ed` lưu partial draft với `0` finding trên `7` changed-file surfaces; Workbench inventory lỗi `destination escaped its bound context`, nên đây không phải plugin PASS.

### Cập nhật WebApp UI shell ngày 16/10/2026

Bản WebApp candidate hiện giữ modal hướng dẫn cài ứng dụng trên nền xanh navy/xanh ngọc:
lớp phủ dùng `rgba(3, 20, 43, .86)`, thanh chọn tab dùng `rgba(5, 31, 57, .92)` và
không còn nền đen trong vùng modal. Đây là thay đổi giao diện tĩnh, không tạo request,
không đổi phiên đăng nhập, dữ liệu, ví Xu hay cấu hình vận hành. Regression riêng
`tests/install-modal-navy-palette.test.mjs` đạt `1 passed`, exit `0`; live production
chưa được gọi là đã cập nhật vì PR #647 chưa có deployment.

### Cập nhật locale Admin ngày 16/10/2026

Tám tiêu đề cố định của khu vực Quản trị hệ thống trong catalogue tiếng Việt đã được chuẩn
hóa: theo dõi tự động hóa, tình trạng bảo mật, quyền truy cập, tài liệu quản trị, kho tài liệu
nội bộ, hệ thống, môi trường chạy và bản sao lưu. Regression riêng đạt `1/1`; đây chỉ là thay
đổi copy Web, không cấp quyền, không tạo dữ liệu và chưa phải bằng chứng live.

### Ghi nhận source locale customer — Data Controls — 16/10/2026

Nhóm `accountCenter.dataControls.*` và mô tả `/account/data-controls` đã được chuẩn hóa
tiếng Việt ở lớp giao diện cố định. Phạm vi thay đổi chỉ gồm `static/portal/portal-i18n.js`,
`static/portal/portal.js` và regression `tests/data-controls-locale-purity.test.mjs`;
không đổi route, action, capability, CSRF, idempotency, revision, dữ liệu máy chủ,
ví/Xu hoặc nhà cung cấp. Regression riêng đạt `2/2`; toàn bộ Node đạt `480/480`;
hai tệp Portal qua `node --check` và `git diff --check` đều đạt. Đây là bằng chứng source
trên nhánh PR #647, chưa phải bundle đã giao, deployed hoặc live.

Bẫy cần giữ: fallback trong renderer cũng là giao diện người dùng. Nếu chỉ sửa catalogue mà
bỏ qua fallback, khi thiếu key bản Việt có thể quay lại các từ `review`, `export`, `signed`,
`authoring` hoặc `Web`; regression hiện khóa cả catalogue và fallback để ngăn lỗi này.

### Ghi nhận source locale customer — Trung tâm hỗ trợ — 16/10/2026

Nhóm `supportTicket.*` và fallback của các màn hình tư vấn, bằng chứng, yêu cầu, chi tiết,
đánh giá và phân loại vận hành đã được chuẩn hóa tiếng Việt. Regression
`tests/support-ticket-locale-purity.test.mjs` đạt `2/2`; catalogue cố định có `295` mục và
renderer giữ ít nhất `210` fallback an toàn. Route, action, field, capability, CSRF,
idempotency, revision, dữ liệu máy chủ, ví/Xu và nhà cung cấp không thay đổi; full Node đạt
`482/482`. Đây là bằng chứng source trên nhánh PR #647, chưa phải bundle đã giao, deployed hoặc live.

### Ghi nhận source locale customer — Hồ sơ tài khoản — 16/10/2026

Nhóm `accountCenter.profile.*` và fallback của trang `/account` đã được chuẩn hóa tiếng Việt;
101 mục catalogue được kiểm tra, bao gồm phiên đã xác thực, phương thức đăng nhập, hồ sơ,
liên kết Telegram, ảnh đại diện, tùy chọn Bot, nâng cấp Email và Trung tâm bảo mật. Các tên
riêng/mã kỹ thuật như Telegram, Google, GitHub, Apple, OAuth, CSRF, MFA, PayOS, Bot, Web,
URL, BOT_USERNAME và Core Bridge được giữ nguyên. Regression riêng đạt `2/2`, toàn bộ Node
đạt `484/484`, syntax hai tệp Portal đạt và `git diff --check` đạt. Route, action, field,
capability, dữ liệu hồ sơ, ví/Xu và nhà cung cấp không thay đổi; đây là bằng chứng source trên
nhánh PR #647, chưa phải bundle đã giao, deployed hoặc live.

### Ghi nhận source locale customer — Image Studio và Image Hub — 16/10/2026

Fixed chrome của Image Studio/Image Hub đã được chuẩn hóa qua catalogue `imageStudioUi.*`
đối xứng VI/EN/ZH, gồm guard, giới thiệu, số liệu, biểu mẫu bảng thiết kế, ranh giới biên
tập, ý định, định dạng, trạng thái và bộ lọc. Bản tiếng Việt không còn generic English UI;
các mã kỹ thuật, định dạng và tên riêng được giữ nguyên. Renderer dùng helper locale cho
option/status/fallback và bổ sung trạng thái `active` để bộ lọc phản ánh đúng dữ liệu.

Regression `tests/image-studio-locale-purity.test.mjs` đạt `2/2`; focused Image đạt `45/45`;
full Node đạt `486/486`; `node --check static/portal/portal.js`, `node --check
static/portal/portal-i18n.js` và `git diff --check` đều đạt. Route, action, field,
capability, CSRF, idempotency, revision, dữ liệu động, provider và ví/Xu không thay đổi;
Python contract chưa chạy vì môi trường không có `python`/`py`. Đây là source evidence trên
PR #647, chưa phải bundle đã giao, deployed hoặc live. Các cụm Image reference/detail,
Resize/Enhance/Brand Overlay/Storyboard vẫn là bước tiếp theo.

### Ghi nhận source locale customer — Image library và Image Hub — 16/10/2026

Fixed chrome của thư viện tham chiếu, thư viện bảng thiết kế, thẻ bảng thiết kế, tổng quan
Image Hub, các bước tiếp theo và bảng rà soát định hướng đã được đưa qua catalogue
`imageStudioLibraryUi.*` có `67` mục cân bằng VI/EN/ZH. Bản tiếng Việt không còn các cụm giao diện
`reference library`, `creative review`, `signed account`, `owner-check`, `Image operations
board`, `Independent next steps` hoặc `Direction review board`; nhãn bộ lọc, placeholder,
phân trang, trạng thái, lối tắt và empty state đều đi qua helper locale.

Regression `tests/image-studio-library-locale-purity.test.mjs` đạt `2/2`; focused Image
đạt `49/49`; full Node đạt `488/488`; syntax hai tệp Portal và `git diff --check` đều đạt.
Route, action, offset phân trang, capability, dữ liệu động, provider và ví/Xu không đổi;
Python contract chưa chạy vì môi trường không có `python`/`py`. Đây là source evidence trên
PR #647, chưa phải bundle đã giao, deployed hoặc live. Chi tiết direction card, estimate,
history và các route Resize/Enhance/Brand Overlay/Storyboard vẫn là bước kế tiếp.

### Ghi nhận source locale customer — Image Studio/Hub detail — 16/10/2026

Fixed chrome của trang chi tiết Image Studio/Hub đã được chuẩn hóa qua catalogue
`imageStudioDetailUi.*` gồm `91` mục cân bằng VI/EN/ZH: bản tổng hợp rà soát, thẻ biến thể,
trạng thái, lịch sử phiên bản, activity feed, tiện ích cục bộ và các nút xác nhận/khôi phục.
Helper `imageStudioDetailText` phủ estimate, direction card, detail renderer và nhãn event;
bản VI không còn các cụm raw `review estimate`, `Asset Vault refs`, `Archive artboard`,
`Direction library`, `Version history` hoặc `Audit-safe feed`.

Regression `tests/image-studio-detail-locale-purity.test.mjs` đạt `2/2`; focused Image
đạt `51/51`; full Node đạt `490/490`; syntax hai tệp Portal và `git diff --check` đều đạt.
Route, action, field, capability, CSRF, idempotency, revision, dữ liệu động, provider và
ví/Xu không đổi; Python contract chưa chạy vì môi trường không có `python`/`py`. Đây là
source evidence trên PR #647, chưa phải bundle đã giao, deployed hoặc live. Runtime/live,
browser AX tree và Image Resize/Enhance/Brand Overlay/Storyboard vẫn mở.

### Ghi nhận source locale customer — Image operations — 16/10/2026

Đợt `SOURCE-LOCALE-18` chuẩn hóa fixed chrome của Image Resize, Image Enhance, Brand Overlay
và Storyboard Grid qua catalogue `imageOperationUi.*` cân bằng VI/EN/ZH. Phạm vi gồm picker
Asset Vault, phân trang, guard/loading/failed, nhãn biểu mẫu và option, boundary, empty/result,
lịch sử Image, vị trí logo/chữ và xác nhận lưu tiếp tục/bàn giao. Brand Overlay đã bỏ nhãn
`Owner-scoped` cố định và thêm bản dịch xem trước công khai; Storyboard Grid đã chuyển toàn bộ
chuỗi mixed-language sang helper locale.

Regression mới `tests/image-operation-locale-purity.test.mjs` đạt `3/3`; focused Image/media
đạt `54/54`; full Node đạt `493/493` với baseline `490/490`, `NEW_FAILURES=0`. Hai tệp Portal
qua `node --check`, `git diff --check` đều đạt. Route, action, field, capability, CSRF,
idempotency, revision, download path, ownership/integrity guard và điều kiện
`completed + download_ready` không đổi; không gọi provider, không thay đổi ví/Xu/PayOS,
không tạo output giả. Python contract `NOT_RUN` vì môi trường thiếu `python`/`py`; đây là
source evidence trên PR #647, chưa phải bundle đã giao, deployed hoặc live. Browser/AX/live
recheck và các lane tiếp theo vẫn mở.

### Ghi nhận source locale — Channel Strategy và Workboard — 16/10/2026

`SOURCE-LOCALE-19` nối fixed chrome Channel Strategy vào catalogue `channelStrategyUi.*`
cân bằng VI/EN/ZH, gồm guard, thư viện, bộ lọc, phân trang, biểu mẫu, chi tiết, vòng đời,
định hướng, lịch sử, hoạt động, field label/help và aria text. Workboard dùng key locale cho
aria-label bảng Kanban và guarded recovery, không còn fallback tiếng Việt khi chọn EN/ZH.
Route/action/field/capability/revision/CSRF/idempotency và dữ liệu động không đổi.

Regression Channel Strategy `2/2`, Workboard `4/4`; focused Content/Workboard/Free/Memory/
Project/Publish/Campaign `28/28`; focused Image/media `54/54`; full Node `496/496`, baseline
`493/493`, `NEW_FAILURES=0`. Đây là source evidence; browser/AX/live và Python contract vẫn
chưa chạy, không gọi provider, không chạm ví/Xu/PayOS, không deploy hoặc merge.

### Ghi nhận source locale — Music Prompt Composer — 16/10/2026

`SOURCE-LOCALE-20A` chuẩn hóa fixed chrome Music Prompt Composer qua catalogue
`musicPromptComposerUi.*` cân bằng VI/EN/ZH: trang lập kế hoạch, biểu mẫu, boundary, ba hướng,
ghi chú sử dụng, biên nhận lưu Memory và phạm vi. Route/action/field/capability/CSRF/
idempotency giữ nguyên; không tạo âm thanh, tác vụ, thanh toán hoặc đầu ra giả.

Regression riêng `2/2`, focused Channel/Workboard/Music `8/8`, Image/media `54/54`, full Node
`498/498`, baseline `496/496`, `NEW_FAILURES=0`; browser/AX/live và Python contract chưa chạy.

### Ghi nhận source locale — Music Direction Presets — 16/10/2026

`SOURCE-LOCALE-20B` chuẩn hóa fixed chrome của Music Direction Presets qua catalogue
`musicDirectionUi.*` cân bằng VI/EN/ZH: preset card, form, receipt, boundary, checklist và
phạm vi. ID preset, route/action/field/capability/CSRF/idempotency và ranh giới không tạo âm
thanh giữ nguyên.

Regression riêng `2/2`; focused Composer/Direction/Voice/Media `31/31`; browser/AX/live và
Python contract chưa chạy. SFX Cue Sheet là nhóm kế tiếp.

### Ghi nhận source locale — SFX Cue Sheet — 16/10/2026

`SOURCE-LOCALE-20C` chuẩn hóa fixed chrome SFX Cue Sheet qua catalogue `sfxCueSheetUi.*`
cân bằng VI/EN/ZH: preset card, form, placement, receipt, danh sách cue, cảnh báo, boundary
và scope. Preset ID, cue family, placement ID, route/action/field/capability/CSRF/idempotency
giữ nguyên; không kiểm tra media, không tạo SFX/audio/provider/job/payment.

Regression riêng `2/2`, focused Composer/Direction/SFX/Voice/Media `33/33`, full Node
`502/502`, baseline `500/500`, `NEW_FAILURES=0`; browser/AX/live và Python contract chưa chạy.
## Checkpoint nguồn WebApp — SOURCE-ADMIN-05 Customer 360 — 17/10/2026

Candidate đã push là `a0069fa866a866dc319bcea91e5c2da867433c94` trên nhánh
`webapp-checklist-r116`/PR #647. Đợt này chỉ đổi fixed chrome Customer 360 và safety modal
trong `static/portal/portal.js` + `static/portal/portal-i18n.js`; không đổi route, action,
field, capability, CSRF, idempotency, revision, dữ liệu customer, RBAC/ABAC, ví/Xu, ledger,
Core Bridge write, provider hoặc deploy.

- Catalogue mới `adminCustomer360.*` có cùng bộ khóa trong đủ `3` locale: VI/EN/ZH.
- Regression mới đạt `3/3`; full Node suite đạt `512/512`; `node --check` cho `2/2` tệp
  Portal đạt; `git diff --check` đạt.
- Comparator source trước/sau giữ nguyên `771` occurrence `data-portal-action`, `630`
  occurrence `data-portal-route` và `439` occurrence `name`; `removed=0`, `added=0`.
- Contract Python `tests/test_p0_webapp_v2_05_admin_customer_360.py` chưa chạy được vì máy
  không có lệnh `py`/`pytest`; đây là blocker công cụ, không phải PASS.
- Browser/runtime/live và canonical-admin fixture chưa được chứng minh trong batch; `MERGED`,
  `DEPLOYED`, `LIVE` vẫn là các cổng riêng. `PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`,
  `PRODUCTION_DATA_MUTATIONS=0`.

### Bẫy cần giữ

Fixed chrome phải đi qua catalogue; không dịch `customer_id`, role/status server, mã case,
thời điểm, action/outcome audit hoặc số tiền. Không thay giá trị thiếu bằng số `0`, không biến
Customer 360 thành quyền ghi ví/ledger và không tuyên bố runtime chỉ từ source test.

Kết thúc checkpoint nguồn `SOURCE-ADMIN-05`.

## Checkpoint nguồn WebApp — R217-05 Voice workspace — 17/10/2026

Batch Voice tiếp theo của PR #647 chỉ thay trình bày WebApp trong `static/portal/portal.js`,
`static/portal/portal-i18n.js`, `static/portal/portal.css` và hợp đồng kiểm thử locale. Voice
Studio hiện mở đầu bằng ba lối vào dọc: giọng mặc định (`/voice/tts`), giọng đã lưu
(`/voice/saved`) và thêm giọng (`/voice/clone`). Mỗi thẻ có mô tả mục đích, CTA và nhãn được
bảo vệ; không thêm audio, upload, provider, job, wallet/Xu hoặc output giả.

- Catalogue `customerVoiceStudio` giữ đủ khóa VI/EN/ZH; lane rail có `3` thẻ và giữ nguyên
  route/action/field/capability hiện có.
- Voice Studio/Voice Vault dùng hệ xanh dương–xanh ngọc và nền xanh navy của portal; hover chỉ
  nâng `1px`, focus ring vẫn nhìn thấy, mobile chuyển về `1` cột ở `max-width: 820px`.
- Regression Voice/audio/SubDub đạt `126/126`; `node --check` `2/2` tệp Portal và
  `git diff --check` đạt. Đây là source evidence trên PR #647, chưa phải merge/deploy/live.
- TTS, clone, preview, output/download và dữ liệu Voice Library nối sang SubDub vẫn là
  `guarded` vì chưa có runtime/bridge evidence; không suy diễn source pass thành sản phẩm đã chạy.

## Checkpoint nguồn WebApp — R217-06 Music hub — 17/10/2026

Music hub được làm gọn theo một quy trình dễ đọc: chọn hướng → chuẩn bị mô tả → chờ hệ thống
xác nhận kết quả thật. Hai hướng chính là nhạc nền và bài hát có lời; hiệu ứng âm thanh giữ ở
nhánh bổ trợ. Các thẻ vẫn mở đúng `6` route hiện hữu (`/music/create`, `/music/song`,
`/music/sfx`, `/audio/assets`, `/music/library`, `/music/sfx-library`) và không thêm provider,
job, output, ví Xu hay thanh toán giả.

- Catalogue `musicHub.*` giữ đủ `3/3` locale VI/EN/ZH; nhãn hướng và mô tả trình đọc màn hình
  nằm trên từng card, không trộn English trong bản VI.
- Giao diện dùng token xanh/navy chung; desktop tối đa `2` cột, mobile chuyển `1` cột tại
  `max-width: 820px`; card chính có phân biệt thị giác nhưng không đổi route/action.
- Regression Music hub/library đạt `16/16`; `node --check` `2/2` tệp Portal và
  `git diff --check` đạt. Đây là bằng chứng source, chưa phải browser/runtime/live.
- Tạo nhạc, nghe thử, lịch sử, xuất tệp và output thật vẫn `guarded` vì chưa có bridge/provider
  evidence; không được báo parity runtime với Bot.

## Checkpoint nguồn WebApp — R217-07 SubDub single-screen — 17/10/2026

SubDub giữ một màn hình `/subdub` cho đủ `4` hướng: phụ đề gốc, dịch phụ đề, lồng tiếng và
phụ đề + lồng tiếng. Tab có thể điều khiển bằng bàn phím, đổi mode không điều hướng sang form
khác; hai panel có lồng tiếng dùng volume âm thanh gốc và giọng lồng tiếng riêng. Smart Multi,
Voice Library và mã ngôn ngữ ISO mở rộng hiển thị đúng biên guarded để người dùng hiểu bước
tiếp theo mà không nhầm là đã có engine.

- Regression `tests/subdub-hub-presentation.test.mjs` đạt `11/11`; có đủ VI/EN/ZH, trạng thái
  báo cáo rỗng và không có CTA tạo job/provider/wallet giả.
- Link `Mở Thư viện giọng` xuất hiện `2` lần cho hai panel liên quan và giữ route `/voice-studio`;
  dữ liệu Voice thật, upload, Smart Multi backend và output dubbing vẫn chưa có evidence runtime.
- Không gọi provider, không tạo video/audio/subtitle, không đổi Xu/PayOS hoặc dữ liệu production;
  source pass không phải parity runtime với Bot.

## Checkpoint nguồn WebApp — R217-08 Product Video hub — 17/10/2026

Hub Product Video được sắp xếp lại theo `4` lane dọc: lập kế hoạch, tạo video, biên tập/ghép
và kiểm tra/bàn giao. Danh mục giữ `10` route hiện hữu, không thêm route hoặc thay đổi action:
`/video-studio`, `/video/long`, `/video/product`, `/video/text-to-video`, `/video/multiscene`,
`/video/frame-sequence`, `/video/finishing`, `/video/mux`, `/video/preview`, `/video/poster`.
Mỗi lane nêu đầu vào, đầu ra và trạng thái; hub có quy trình `7` bước nhập → lập kế hoạch →
xem báo giá → xác nhận → theo dõi → nhận kết quả → khôi phục. Một panel riêng phân biệt nhánh
AI và nhánh thủ công để không nhầm bản kế hoạch với video đã tạo.

CTA chính của nhóm Bắt đầu nhanh được đánh dấu tường minh trên `/video/finishing` (biên tập và
hoàn thiện). `/video-studio` (lập kế hoạch) và `/video/text-to-video` (tạo video) vẫn là hai
lối phụ; không suy ra CTA chính theo vị trí mảng để tránh browser gate và trợ năng đọc nhầm
luồng lập kế hoạch thành luồng vận hành.

- `tests/video-uiux-locale-presentation.test.mjs`: `11` test, `11` passed, `0` failed;
  full Node suite `523` passed, `0` failed; catalogue VI/EN/ZH cân bằng, route và flow
  bảy bước được giữ nguyên.
- `node --check static/portal/portal.js`, `node --check static/portal/portal-i18n.js`
  và `git diff --check` đạt.
- GitHub Actions run `39018249838` trên candidate `59afdf7a8367a0126c6078f40c75dbce019966ae`
  đã đạt: browser gate kiểm đủ `6/6` hub, tạo `18` screenshot, browser runtime assertions,
  upload evidence và diff gate đều thành công.
- Đây chỉ là source presentation evidence. Upload, render, delivery, download và artifact
  video thật vẫn `guarded`; không gọi provider, không tạo job/MP4 và không đổi Xu/PayOS hay
  dữ liệu production.

## Checkpoint nguồn WebApp — R217-09A Content/Workboard/Free Tools — 17/10/2026

Các surface Content Studio, Workboard, Free Tools, Free Prompt Gallery, Memory, Projects,
Publish Review và Campaign đã được kiểm lại theo cùng checklist. Lệnh focused hiện hành chạy
`26` test, `26` passed, `0` failed; full Node suite trên candidate chạy `522` passed, `0` failed.
Các route/action/field/revision, bản nháp và trạng thái guarded giữ nguyên. Browser/AX,
responsive runtime và dữ liệu ghi thật chưa có môi trường QA nên vẫn mở; không gọi provider,
không tạo output và không ghi dữ liệu production. Wave source này đóng, chuyển sang rà Admin.

## Recheck nguồn WebApp — R217-09 Admin/customer visibility — 17/10/2026

Bộ `tests/admin-*.test.mjs` hiện chạy `21` test, `21` passed, `0` failed; full Node suite
`522` passed, `0` failed. Fixed chrome, điều hướng dọc, locale VI/EN/ZH, Customer 360,
Provider, nạp thủ công, finance/domain center và mobile harmony đều có evidence source.
Quyền Owner/role, liên kết request/job/asset/report/audit, canonical-admin fixture, duyệt
ledger/Xu và browser/AX runtime vẫn chưa có bằng chứng phù hợp; giữ `OPEN/DEFERRED`, không
ghi PASS thay cho backend permission hoặc mutation thật.

## Checkpoint vận hành — R217-12 auth locale return — 17/10/2026

Candidate `0ad78e5` sửa một seam trình bày trước phiên đăng nhập: khi khách mở route được bảo vệ
với `?lang=vi|en|zh`, máy chủ đưa locale đã allowlist lên cả URL `/login` và return target đã mã
hóa. Bộ lọc phía trình duyệt chỉ chấp nhận đúng một tham số `lang` trong ba giá trị này; query
khác, fragment, đường dẫn ngoài, dấu `\\` và vòng lặp auth bị loại bỏ. Route, quyền, phiên, API,
ví/Xu, Bot bridge và dữ liệu production không đổi.

- Bằng chứng source: focused `17/17`, full Node `525/525`, `node --check` hai tệp JavaScript,
  `py_compile` `4/4`, `git diff --check` đạt.
- Trạng thái giao nhận: commit đã tạo trên `webapp-live-r117`, chưa CI/deploy/live; không được
  gọi đây là locale đã sửa trên production cho đến khi recheck trực tiếp chứng minh.
- Blocker kiểm thử: `pytest` chưa chạy vì Python bundled không có module `pytest`; CI phải chạy
  lại bộ Python trước delivery.

## R218 — Cập nhật evidence sau WIP SubDub control — 18/10/2026

- Source candidate đã push của PR #654: `db8faa41fd059467d8f084a7661a01e53f4a5e85`.
- CI run `39101124230`: `Verify Web App=SUCCESS`, `Authenticated WebApp QA=SUCCESS`;
  ma trận route/render ghi nhận `456/456` case trên customer/admin, VI/EN/ZH,
  light/dark và phone/tablet/desktop.
- Local gate của SubDub presentation: `14/14` test mục tiêu, `node --check
  static/portal/portal.js`, `git diff --check`, full Node `538/538`.
- Kết luận vận hành: chỉ khóa được lane presentation, locale, selector và route/render
  evidence; đợt này bổ sung source state, language catalog, 7 subtitle positions và
  ba lane Auto canonical. Chưa có bằng chứng server capability, upload, quote, job, provider output,
  artifact delivery hoặc live production; `PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`,
  `PRODUCTION_DATA_MUTATIONS=0`, `LIVE_PASS=NOT_TESTED`.
- Ba lane Auto 2, Auto Multi 3–8 và Smart Multi vẫn là ba callback riêng; không được
  gộp thành một engine hay suy diễn từ route matrix.

## R218 — Toàn sản phẩm, nguồn Bot và checkpoint trước SubDub control patch — 18/10/2026

R218 hiện bao phủ Voice, Music/SFX, SubDub, Image, Product Video/AI và manual edit,
Dịch/Content/Free/Memory/Documents/Assets/Projects, AutoPost/Support/Account và
Admin/app nội bộ. Inventory B01–B34 có nguồn menu/handler và spec theo control.

Phần SubDub trong đoạn checkpoint này là snapshot trước control patch: thẻ disabled,
selector lặp/hidden field, link kho giọng và volume 0–200 còn cần review theo spec mới.
Bot source không là runtime proof: Music editor còn guard, hai track delivery chưa
chứng minh, Video AI edit có catalog nhưng disabled, long/series có execution lock.

CI run 39098833727 trên candidate 235d83661e78fd670bf09d58a436f114ea5ce14b đã
SUCCESS (Verify Web App 2m31s, Authenticated QA 4m09s). Bản mở rộng tài liệu R218
cần CI riêng sau push. Không suy test xanh thành product parity hoặc LIVE.
Voice/Music và các sản phẩm khác chỉ mở sau plan + WIP checkpoint, Video sau cùng
sản phẩm, motion cuối. Backend/provider/wallet/PayOS/publish giữ T0 và đợi lệnh.
## R218 — Khóa control Voice tốc độ và âm lượng — 18/10/2026

- Candidate source cho batch UI/UX hiện tại: `814b70cee2b6f4d2d1d2db23c903bfc0ca3d50bd` trên nhánh `webapp-r217-subdub-ui-r218`.
- `/voice/tts` và `/voice/saved` dùng cùng hợp đồng control: `speed` là một ô số từ `0,1` đến `2,0`, mặc định `1,0`, có 3 mức gợi ý; `volume_percent` là một ô số từ `0` đến `200` kèm thanh kéo đồng bộ, không tạo field gửi trùng.
- Nhãn, trợ giúp và preset lấy từ catalogue VI/EN/ZH; không còn giá trị biểu tượng `normal/slow/fast` trong payload.
- Bằng chứng local: `3/3` test control, `97/97` Voice regression, `530/530` full Node, `node --check static/portal/portal.js`, `git diff --check`.
- Đây chỉ là khóa trình bày và payload UI. Volume `0` warning, quote stale, Voice Vault/runtime execution, file output và live/CI vẫn chưa được coi là hoàn tất.

## R218 — Image four-mode control checkpoint — 18/10/2026

`/image/create` đã được sắp lại thành một cụm mode dọc, rõ theo đúng thứ tự người dùng:
Tạo ảnh, Câu lệnh từ ảnh, Chỉnh sửa AI và Chỉnh sửa thủ công. Mode tạo ảnh giữ form
`prompt/tier/format` và flow báo giá hiện có; mode tham chiếu mở `/image-studio`; mode
AI mở `/image/transform`; mode thủ công mở `/image/edit`. Ba mode ngoài tạo ảnh hiển thị
trạng thái chờ quyền xử lý để không nhầm rằng engine đã mở.

Đây chỉ là hoàn thiện control-level UI/UX và locale VI/EN/ZH. Không có upload, preview,
ảnh giả, provider, job, quote, delivery hoặc thay đổi Xu. IM-02 và IM-07..10 vẫn mở,
chờ capability/source/runtime/browser evidence.

## R218 — Music control-level guarded — 18/10/2026

Batch Music chỉ thay đổi lớp trình bày và bản nháp an toàn trên WebApp:

- `/music/create` và `/music/song` có một workspace dọc gồm `4` bước: nhập mô tả, chọn thông số,
  so sánh `3` phương án và nhận tệp/báo cáo.
- Hai route hiển thị `3` tier bằng trạng thái chờ máy chủ; route bài hát giữ các field
  `brief`, `tier`, `mode`, `vocal_mode`, `lyrics`, `song_length_mode`, `duration_seconds`.
  Route nhạc nền không lộ các field chỉ dành cho bài hát.
- Không còn provider badge, giá hard-code, player, tên MP3, download hoặc thông báo tạo tệp
  giả trong workbench Music. Khi capability chưa bật, cờ `data-music-product-enabled` giữ
  toàn bộ field ở trạng thái khóa.
- Catalogue `musicProduct.*` có cùng bộ khóa ở `3/3` locale `vi/en/zh`; theme giữ palette
  xanh/ngọc hiện tại, card dọc và breakpoint `980px/640px`.

Bằng chứng source-only: Music control `7/7`, focused Music+Voice `19/19`, nhóm Music
hub/prompt/library `25/25`, full Node `537/537`, `node --check` và `git diff --check`.
`PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`, `PRODUCTION_DATA_MUTATIONS=0`, `DEPLOY=NO`,
`LIVE_PASS=NOT_TESTED`.

Đây chưa phải Music runtime: tạo nhạc, báo giá/xác nhận, chỉnh nhạc, trình phát, tải, lưu,
dùng lại, lịch sử, giao tệp hai bản và bằng chứng trình duyệt/CI/live vẫn mở trong checklist
R218.

## R218 — Utilities/Content/Projects locale checkpoint — 18/10/2026

Đã rà soát và khóa phần giao diện cố định của Content Studio, Content Prompt Pack, Prompt
Gallery, Công cụ miễn phí, Memory Center/Reminder, Project Center và Workboard. Content Prompt
Pack hiện dùng một catalogue VI/EN/ZH cân bằng cho biểu mẫu, gợi ý, trạng thái rỗng, kết quả,
biên nhận và ranh giới xử lý; bản VI không còn các nhãn giao diện tiếng Anh như `Draft composer`,
`Execution boundary`, `Provider call` hoặc `Local deterministic draft`. Chủ đề, nội dung, tên
server, nhãn kiểm tra và biên nhận owner-scoped vẫn giữ nguyên, không tự dịch dữ liệu người dùng.

Bằng chứng local: `25/25` test focused Utilities/Content/Projects, `node --check` cho
`portal.js` và `portal-i18n.js`, `git diff --check` đều đạt. Đây là bằng chứng control-level
và locale; upload, dữ liệu thật, phiên bản, provider, publish, ví Xu, browser/AX và LIVE vẫn
chưa được coi là hoàn tất.

## R218 — AutoPost Hub control-level — 18/10/2026

`/publishing` hiện có một không gian làm việc dọc duy nhất cho AutoPost, gồm `7` nguồn đầu vào
và `5` bước theo thứ tự: chọn nguồn → lập kế hoạch/thương hiệu → chọn kênh → lịch/hàng đợi →
báo cáo/lịch sử. Các lane thương hiệu, lịch nội bộ, rà soát trước khi đăng, kênh, hàng đợi và
Affiliate được nối bằng handoff Web-native hoặc hiển thị trạng thái chờ quyền máy chủ.

Đã đo: `tests/autopost-hub-product-controls.test.mjs` `4/4`, full Node `562/562`,
`node --check static/portal/portal.js` đạt, `node --check static/portal/portal-i18n.js` đạt,
`git diff --check` đạt. Locale VI/EN/ZH dùng cùng bộ khóa; giao diện giữ màu xanh/ngọc và
chuyển thành một cột ở màn hình hẹp.

Đây chỉ là control-level/presentation. Chưa có OAuth/kết nối kênh, lịch đăng thật, biên nhận
publish, Affiliate metrics, queue receipt, provider call, job, giao tệp hoặc live evidence.
Không tạo dữ liệu production, không gọi provider, không đổi ví/Xu hoặc PayOS.

## R218 — Trung tâm hỗ trợ khách hàng control-level — 18/10/2026

Lát WebApp hiện có một luồng hỗ trợ dọc cho `/support`, `/tickets`, `/tickets/:id`,
`/admin/support` và `/admin/support/:id`: tiếp nhận, lọc/phân trang, chi tiết/dòng thời gian,
phản hồi công khai hoặc nội bộ, trạng thái/khôi phục, phản hồi kết quả và liên kết bằng chứng
từ Asset Vault. Bản Việt dùng tên “Trung tâm hỗ trợ khách hàng”; bố cục case chuyển một cột ở
`<=620px`, giữ palette xanh dương/xanh ngọc.

Đã đo: `tests/support-hub-product-controls.test.mjs` `4/4`, full Node `566/566`, hai lệnh
`node --check` và `git diff --check` đạt. Đây là control-level/presentation evidence; capability
server, dữ liệu thật, browser/AX, CI, delivery và LIVE chưa đóng. Trung tâm hỗ trợ không upload
bytes thô, không tạo ticket Bot, không gọi provider, không thay đổi ví/Xu, PayOS hoặc dữ liệu
production.

## R218 — Voice: phản hồi biểu mẫu và điều hướng kho giọng — 18/10/2026

`/voice/tts` và `/voice/saved` đã có số đếm từ/ký tự và cảnh báo khi âm lượng bằng 0.
Nhập số hoặc kéo thanh cập nhật tại chỗ; hydration giữ nguyên lời thoại và giá trị 0.
Cảnh báo dùng chữ tương phản trên nền xanh/ngọc ở cả hai theme. Nhãn accessibility của
preset tốc độ đã được dịch đầy đủ; không còn “Reading speed gợi ý” ở bản tiếng Anh.

Kho giọng có `2` liên kết mở SubDub và công cụ video. Các link không chuyển giọng đã chọn,
nên đã sửa nhãn từ “Dùng trong…” sang “Mở…”. Dãy `4` nút quản lý luôn khóa đã được bỏ,
thay bằng một thông báo ngắn. Rename/default/delete/preview và profile handoff vẫn chưa có
contract máy chủ; chúng tiếp tục là yêu cầu chưa hoàn tất trong ledger.

Bằng chứng local: Voice input/inventory/flow/expiry `67/67`, full Node `594/594`,
`node --check` đạt cho `portal.js` và `portal-i18n.js`, `git diff --check` đạt; catalogue có
đủ `3/3` locale `vi/en/zh`. `PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`,
`PRODUCTION_DATA_MUTATIONS=0`, `DEPLOY=NO`, `LIVE_PASS=NOT_TESTED`.

## Chuyển động — bản sửa 08/11/2026

Trang Đăng bài đã phát hành riêng qua PR691/deploy42496887494; VPS khớp b7a639cb.
Hai sửa kế tiếp tại nguồn27175790 giữ menu điện thoại khi cập nhật nền không đổi trang/phiên/nội dung,
và ẩn nút phát lại khi bật giảm chuyển động. Các trường hợp đổi phiên/quyền/đầu trang/điều hướng vẫn đóng menu.
FullNode1877/1877, Chrome menu8/8 và landing thường/giảm đạt trong QA cô lập; CI/deploy/live của hai sửa này
phải theo dõi riêng ở [receipt motion](../docs/reports/motion-20261108.md). Không suy ra hết giật hoặc provider LIVE.

## 2026-11-06 — Đăng bài: ngôn ngữ giao diện

Candidate `/publishing` đổi tên VI thành “Đăng bài tự động”, dùng chữ Việt cho tiếp thị
liên kết, kho tệp, chiến dịch, dự án và thẻ chủ đề. Tên ZH là“自动发布中心”; EN vẫn
“AutoPost Hub”. Tên hiển thị, tiêu đề trang sau tải và điều hướng dùng cùng ngôn ngữ.
Ba khối hướng dẫn/giới thiệu/ranh giới tĩnh được ẩn; bảy nguồn, sáu khu vực công cụ,
ba liên kết thật và ba hành động ngoài đang khóa được giữ nguyên. Không tạo kết nối,
lịch đăng, bài đăng hoặc số liệu giả; bản dịch không thay quyền hoặc dịch vụ đăng bài.

Renderer4/4, nhóm điều khiển+bản dịch8/8 và bộNode1.379/1.379 đã đạt ở local. Browser
trình bày30/30 (VI/EN/ZH×sáng/tối×360/375/768/1440 và844×390xoay ngang) không lỗi
trang/console/tràn hoặc yêu cầu ngoài/API/ghi. Tiêu đề first-paint bổ sung một mục
riêng cho `/publishing` ở cả ba ngôn ngữ; không còn tiêu đề genericWorkspace.
KiểmPythonfirst-paint3/3 vàbội18n/boundary33/33đạt; reviewđộclậpcả3phầnkhôngcólỗichặn.
Signed production UI và khả năng kết nối/đăng thật vẫn có cổng riêng, không đóng bằng
việc đổi chữ hoặc ẩn hướng dẫn. Các hành động liên quan provider/OAuth/tiền không chạy.

## 2026-11-06 — Bản nháp: ngôn ngữ và cỡ chữ điện thoại

Candidate tiếp theo chỉ đổi phần trình bày `/workspace`: 29 giá trị tiếng Việt, tiêu đề
trang, hai nhãn quy trình lấy từ danh mục theo ngôn ngữ giao diện, và cỡ chữ ô nhập 16px
ở chiều rộng không quá 620px. Tên bản nháp/dự án do khách nhập, khóa đã lưu, URL,
quyền và các thao tác tiếp tục/lưu trữ/thêm vào dự án không đổi. Màn 768/1440px giữ15px.

Đã đo ở candidate: renderer10/10; browser trình bày18/18 (VI/EN/ZH × sáng/tối ×
360/768/1440), không lỗi trang/console/tràn ngang hoặc yêu cầu ngoài/API/ghi dữ liệu.
Đây là template/CSS/renderer thật với dữ liệu tổng hợp, không phải bằng chứng backend
hay phiên đăng nhập production. Bản đang chạy trước đợt này là PR676; chỉ cập nhật
trạng thái triển khai cụm Bản nháp khi có CI và đối chiếu VPS của chính đợt này.

Đã khớp riêng kỳ vọng chữ của kiểm thử bàn giao Dự án, không đưa chữ Anh trở lại
giao diện và không đổi logic tải/guard/history. Kiểm thử native QA41/41 và bộ Node
1.375/1.375 đạt. Hai ô giải thích dư chỉ ẩn ở trạng thái ready; nút đầu thư viện
rộng đủ khối và cao44px trên điện thoại. Browser mở rộng18/18 và54 lượt kiểm trạng
thái loading/failed/guarded vẫn hiển thị đạt. Không thay auth/backend/ENV/motion.

## 2026-11-05 — Sửa nhãn tiếng Việt `/studio` và SubDub

**Cập nhật 06/11:** Owner yêu cầu bàn giao từng cụm đã đạt. Cụm này đã được chạy lại:
Node liên quan `89/89`, Python locale/title `16/16`, giao diện candidate `/studio`
`18/18` (VI/EN/ZH × sáng/tối × 360/768/1440), không lỗi trang/console/tràn ngang.
Toàn bộ bộ test Node thuộc đúng bản chuẩn bị commit: `1.365/1.365`, `185` tệp,
dùng bản Bot tham chiếu chỉ-đọc đúng SHA chuẩn của CI; không sửa Bot hoặc test.
Đây là renderer thật với dữ liệu trình bày giả, không phải đăng nhập/backend/LIVE.
Hồ sơ hiện hành: `reports/audit/R218-LOCALE-183-RELEASE-20261106.md`.
Các số đo 05/11 bên dưới là lịch sử; merge/deploy phải có bằng chứng mới trong PR.

Ảnh production cho thấy `/studio` tiếng Việt vẫn dùng tên “Media Studio” và các từ giao diện
`media`, `brief`, `workspace`, `job`, `browser`; menu sản phẩm còn nhãn “SubDub”. Candidate
trên nhánh sạch từ `e8be944232a0d1317cbc68eee111a9b087645d8a` đổi phần hiển thị cố định thành
“Xưởng sáng tạo” và “Phụ đề & Lồng tiếng”, giữ nguyên route, mã sản phẩm, dữ liệu máy chủ và
nội dung khách nhập. EN/ZH tiếp tục giữ tên Media Studio/SubDub.

Đã đo tại checkout candidate: renderer `/studio` và nhãn SubDub `7/7`; nhóm locale/sidebar/
dashboard/assistant/voice `89/89`; Python locale/title `19/19`; Node locale suite rộng `373/373`
trong `67` tệp kiểm thử; cú pháp JS `2/2`; Python compile `1/1`; `git diff --check` đạt. Toàn
Node suite có `1,350` test đạt và `1` file suite không đạt
do yêu cầu checkout Bot cục bộ trong `tests/v0-video-shared-contracts.test.mjs`; Bot không được
nạp trong công việc này. Không có browser/live QA mới. Candidate chưa commit/push/merge/deploy;
read-only verification xác nhận GitHub `main` và VPS vẫn ở SHA
`e8be944232a0d1317cbc68eee111a9b087645d8a`, `toanaas-web.service` và `nginx.service`
đang active. Candidate chưa thay đổi production.

## R218 checkpoint 2026-10-21 — trạng thái vận hành WebApp hiện tại

Đây là số đo của checkout QA hiện tại, không phải số đo production và không phải bằng chứng đã triển khai live.

| Hạng mục | Số đo / trạng thái | Bằng chứng |
|---|---:|---|
| JavaScript toàn repo | 813 đạt / 0 lỗi | `node --test tests/*.test.mjs` |
| Hợp đồng bản nháp an toàn | 17 đạt / 78 bỏ qua theo bộ lọc | `pytest ... -k workspace_draft` |
| Syntax Portal | 2/2 tệp đạt | `node --check static/portal/portal.js`, `portal-i18n.js` |
| Music intake | 18 cấu hình, 36 route states, 3 lần ghi QA | `R218-NATIVE-DRAFT-SAFE-FIELDS-QA-20261020.json` |
| SubDub presentation | 48 trường hợp, 4 mode, 7 voice lane | `R218-SUBDUB-PRESENTATION-QA-20261020.json` |
| Image presentation | 72 trường hợp, 4 lane | `R218-IMAGE-PRESENTATION-QA-20261020.json` |
| Utility/Account/AutoPost/Support/Workboard/Memory | 120 trường hợp, 10 route | `R218-UTILITY-PRESENTATION-QA-20261020.json` |
| Video presentation | 48 trường hợp, 4 lane cốt lõi | `R218-VIDEO-PRESENTATION-QA-20261020.json` |
| Motion lifecycle | 29 static/lifecycle assertion; 12 browser case | `R218-MOTION-QA-20261020.json` |
| Provider / wallet / production mutation | 0 / 0 / 0 | các artifact checkpoint R218 |
| QA server tạm | Đã dừng, port `7628` không còn listener | terminal probe 2026-10-21 |

Runtime engine thật, upload byte, ASR/dịch/lồng tiếng, Smart Multi execution, quote/charge/job/artifact/delivery,
OAuth/publish, Admin RBAC dữ liệu động và approval/credit vẫn là cổng chưa nghiệm thu. Trace CLS/LCP/INP là
`NOT_RUN`; không dùng browser smoke thay trace. Máy chủ QA dùng DB/tệp tạm và Core Bridge/PayOS/provider bị vô hiệu hóa.

## R218 — Admin data mobile cards — 19/10/2026

Các bảng dữ liệu Admin đã được cấp vẫn giữ nguyên bảng HTML có tiêu đề cột và bộ lọc/inspector.
Ở màn hình rộng `<=560px`, mỗi bản ghi được trình bày thành một thẻ dọc; nhãn cột được gắn
từ chính `thead` sau khi renderer đồng bộ, nên không lặp danh sách nhãn thủ công và không đổi
record, permission hay trạng thái server. Màn hình desktop/tablet giữ bảng và vùng cuộn hiện tại.

Đã đo: `tests/admin-mobile-data-harmony-source.test.mjs` `2/2`, full Node `705/705`,
`node --check static/portal/portal.js`, và `git diff --check` đều đạt. Đây là thay đổi
presentation-only; chưa phải bằng chứng dữ liệu Admin thật, RBAC server, approval tiền,
browser đăng nhập hoặc LIVE.

Browser renderer QA localhost: `18/18` cấu hình VI/EN/ZH × sáng/tối × 390/768/1440,
hai route/cấu hình; lỗi trang/console, overflow, request ngoài localhost và mutation đều `0`.
Tương phản cảnh báo: `11,25:1` ở theme sáng và `8,84:1` ở theme tối. Dữ liệu phiên là fixture,
`integration.js` không được nạp: không phải kiểm thử API, DB, provider hoặc LIVE.

Evidence local ở `../qa/r218-voice-input/result.json`, AX và PNG cùng thư mục. Quote expiry UI
đã khóa; phần còn treo: search/page server, profile-aware handoff, rename/default/delete/
preview thật, confirm/progress/output và browser QA đăng nhập thật/live. Các mục này tiếp tục ở P1.

## R218 — Voice STT workspace control-level — 18/10/2026

Voice đã bổ sung lane **Giọng nói thành văn bản** vào cùng workspace dọc với bốn lane
Văn bản thành giọng nói, Giọng nói thành văn bản, Kho giọng và Thêm giọng. Route `/voice/stt`
và alias `/voice/asr` giữ cùng ranh giới guarded; biểu mẫu chỉ trình bày tệp audio/video,
ngôn ngữ nguồn (có Tự nhận diện) và định dạng Văn bản/SRT/VTT. Không tự tạo transcript,
không upload bytes, không gọi provider và không tạo job/quote/đầu ra.

Đã đo: contract STT/workspace `4/4`, quick-switch locale kiểm đúng `152` destination ở
`vi/en/zh`, toàn bộ nhóm Voice `132/132`, full Node `598/598`, `node --check` cho
`portal.js` và `portal-i18n.js`, `git diff --check` đều đạt. Đây là bằng chứng source/control-level;
MIME/size/ownership server, tiến trình, transcript/copy/export, browser/AX upload, delivery
và LIVE vẫn chưa đóng. `PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`,
`PRODUCTION_DATA_MUTATIONS=0`, `DEPLOY=NO`, `LIVE_PASS=NOT_TESTED`.

## Voice mobile — source09/11/2026

Biểu mẫu Voice dùng16px cho input/select/textarea khi màn hình không quá620px;
desktop giữ cỡ chữ theo từng field. Source 06e4ab9 chỉ thêm CSS Voice mobile;
120cấu hình native QA đã đo, FullNode1880/1880. Đây là bản chờ CI/phát hành,
không đổi xử lý giọng, upload, quote, provider, ví hoặc quyền.
[Receipt và giới hạn](../docs/reports/voice-mobile-readability-20261109.md).

## Kết quả lập kế hoạch video — candidate 10/11/2026

Hai khối kết quả hướng dẫn chuyển động và kế hoạch video dài chọn chữ cố định
theo ngôn ngữ giao diện VI/EN/ZH. Có 69 khóa dịch mới; dữ liệu khách/máy chủ,
quyền, điều kiện khớp nguồn và thao tác lưu giữ nguyên. Không tạo video hoặc
đổi cách xử lý phía máy chủ. Bộ kiểm thử 45/45, hồi quy Node 1.969/1.969 và
48 lượt trình duyệt đạt; mô tả từng chương đã xuống dòng đúng trên điện thoại.
Candidate còn chờ CI và phát hành; chưa suy thành LIVE.
[Bằng chứng và giới hạn](../docs/reports/video-planning-result-locale-20261110.md).

## Xác nhận lưu và lựa chọn video — candidate 10/11/2026

Kế hoạch video dài đã qua luồng QA thật tạo, xác nhận, lưu, đọc lại và mở đúng
kế hoạch:12/12cấu hình,12kếhoạch/36cảnh trongDBtạm. Giao diện giữ phản hồi đã
kiểm tra qua ranh giới chuẩn hóa đúng một lần; không thay API lưu hoặc quyền.
Câu cấm an toàn cố định của máy chủ không còn tự chặn kết quả hợp lệ, nhưng
đầu vào và phản hồi nguy hiểm vẫn bị kiểm tra.

19lựa chọn chuyển động và7nhãn xác nhận dùng VI/EN/ZH; ô chọn nằm trong khung,
font chỉnh sửa mobile16px, tên dài có dòng đầy đủ chỉ khi cần. Native24/24,
Node2256/2256 và focused332/332 đạt. Đây là candidate chờ CI/phát hành, không
phải bằng chứng production hoặc toàn ứng dụng đã hoàn tất.
[Receipt và các quan sát còn mở](../docs/reports/video-plan-confirmation-options-20261110.md).

## Chữ biểu mẫu video và gợi ý — đã phát hành 10/11/2026

Hai biểu mẫu hướng dẫn chuyển động/kế hoạch video dài dùng thêm132khóa chữ cố
định VI/EN/ZH, giữ9361bản dịch cũ mỗi ngôn ngữ, mã và nội dung khách/máy chủ.
Gợi ý chuyển động đã qua click thật và hiện ba thẻ: UI dùng dấu phiên riêng trong
RAM từ giá trị bảo vệ phiên đã có, không cần thêm mã tài khoản vàoAPI hoặc đổi
quyền đăng nhập. Phản hồi cũ và thiếu phiên vẫn bị chặn.

Ma trận gộp24/24đạt theo18ca giữ lại+6ca sửa tương phản; roadmap mobile16px,
chữ/cảnh báo sáng đạt4,5:1. PR706, CI42770940744, deploy42790145586 đạt;
runtime564467fb và4assetHTTPS khớp. Không tạo video, không
đổi backend, ví hoặc provider. [Bằng chứng và giới hạn](../docs/reports/video-outer-form-locale-20261110.md).

## Tiêu đề tám trang lập kế hoạch video — local 10/11/2026

Tám trang còn lại dùng16khóa tên/mô tả theoVI/EN/ZH;9493mục dịch cũ mỗi ngôn
ngữ giữ nguyên. Chỉ H1, tên tab và mô tả động đổi; không thay biểu mẫu, dữ liệu,
quyền hoặc xử lý video.139kiểm tra tập trung và48trạng thái trình duyệt đạt,
dùng một lượt nghiệm thu gộp; không chạy lại mã không đổi. Chữ bên trong các
biểu mẫu còn lẫn ngôn ngữ và là bước tiếp theo, chưa đóng toàn trang/toàn goal.
Đợt này chờ CI/phát hành riêng. [Receipt](../docs/reports/video-planner-headers-20261110.md).

Tiêu đề tám trang đã phát hành quaPR707,CI42794532333/deploy42795957847;
runtimebf1e7ee3 và4HTTPSasset khớp, ba dịch vụ active. Đây là mốc delivery,
không phải toàn trang hoặc đầu ra dịch vụ đã hoàn tất.

## Ba biểu mẫu/kết quả video — local 10/11/2026

Prompt/idea/self-shot dùng420khóa chữ cố định/locale,9509khóa cũ giữ. Phản hồi
Prompt giữ ngôn ngữ gốc đã xác minh; xác nhận lưu giữ đủ metadata an toàn qua
hai bước kiểm tra. Không bỏ normalization, quyền/CSRF hay điều kiện khớp nguồn.
Self-shot kiểm tra chặt các trường/cờ lưu, thay vì mất phản hồi hợp lệ.

99casegộp và18trạngthái native đạt, gồm9luồng thật tạo/xác nhận/lưu/đọc/mở;
DBtạm9kếhoạch/30cảnh,quick_checkok. Mobile16px;74/74mẫutươngphảnsángđạt,
thấpnhất5,7971:1vớihelpvà9,4415:1ởcheckbox. Không tạo video/provider/jobthật/thuXu. Chữ máy chủ/kếhoạchđãlưu
còn trộn ngôn ngữ và giữ mở. [Receipt](../docs/reports/video-inner-first-three-20261110.md).

PR708 đã phát hành:CI42813547753,deploy42815164161 đạt;runtime2174a2b2,
3dịchvụactive/4HTTPSassetkhớp. Bằng chứng luồnglocalkhôngsuyproviderLIVE.

## Đăng bài và thông báo khách — local 10/11/2026

TrangĐăngbài chỉ giữ3lốivàothật:chiếnlượckênh,lịchnộidung, ràsoátbàiđăng.
Đã bỏ7nguồnchờquyềnghicốđịnh,3ôkhôngthao tácđược, sốđếm/5bước/hộpgiải thích
dư. Têntrangkhôngcònhứađăngtựđộng.13thôngbáoCoreBridge/canonicalđượchiệnbằng
chữdễhiểuđúngVI/EN/ZH; lỗivẫnhiện,khôngthayquyền/CSRF/luồngtiền/backend.
63casethôngbáo/renderer+3metadata,6native/18link,3serverfirstpaintđạtlocal.
ĐợtnàychờCI/pháthànhriêng. [Receipt](../docs/reports/customer-operational-ui-cleanup-20261110.md).

PR709đãpháthành:CI42816570958/deploy42818143065đạt,runtime5ad97cf9,
3dịchvụactive/4HTTPSassetskhớp. Khôngđồngnghĩatựđăngbàilênmạngxãhộiđãbật.

## Biểu mẫu video gọn — local 10/11/2026

Prompt/idea/self-shotđãbỏintro/sốđếm0/khốigiảithíchthựcthi/phạmvi/headernộibộ
dư;formhiệnđầyđủchiềurộng. Toànbộform15/12/17field,consent/nútlưu/kếtquảvà
guardgiữbyte-identical.6renderer/6nativeVI320tối/1440sángđạt,12protectedpaths
khôngđổi;9flowlưuđãđạtđượcdùnglại,khôngtạolạikếhoạchchỉvìbỏtrangtrí.
ChờCI/pháthànhđợtriêng. [Receipt](../docs/reports/video-useful-ui-20261110.md).

## Ba công cụ kế hoạch còn lại — đang nghiệm thu 10/11/2026

Script/Cinematic/Storyboard đã bỏ khối giới thiệu, số đếm và ô giải thích kỹ
thuật thừa; giữ đủ16/10/10trường và thao tác tạo/lưu kế hoạch. Metadata hợp lệ
được giữ qua các lớp kiểm tra; dấu phiên riêng trong RAM thay điều kiện dựa
vào mã tài khoản không được cấp cho trình duyệt. Bộ so khớp Cinematic chỉ
chuyển ba ô chọn số ở biểu mẫu, không nới bộ chuẩn hóa dữ liệu vận chuyển.
30caseform/30casephiên/15casecảnh báo/153toast đạt;native18/18 với9luồng lưu
thật9plan/42scene;162mẫu tương phản>=5,7971:1. Chưa phát hành và chưa chứng minh video/provider thật. Xem
[báo cáo đang thực hiện](../docs/reports/remaining-planner-ui-20261110.md).

Đợt này đã phát hành PR711:CI42855342492/deploy42857198280 đạt,
runtime7f8753d5,ba dịch vụ active và bốn assetHTTPS khớp. Không đồng nghĩa
đầu ra video/provider hoặc toàn goal đã hoàn tất;native là kế hoạch văn bản.

## Biểu mẫu chuyển động ảnh và định dạng tham chiếu — local11/11/2026

Hai form còn đủ5/9trường nhưng bỏ intro/số đếm/aside giới hạn/header kỹ thuật,
không để cột rỗng.75khóa dùng thực/locale;10349giá trị cũ giữ. Khi tài khoản
chưa có tham chiếu thật,các ô/nút vẫn khóa đúng quyền,không giả trạng thái sẵn sàng.
12nativeviewVI/EN/ZH320tối/1440sáng đạt,120mẫu tương phản>=4,5:1 và42control
mobile>=16px;0productwrite/provider/ví. Chưa phát hành đợt này;phần kết quả,
biên nhận và lưu của hai trang còn trong bước tiếp theo.
[Báo cáo](../docs/reports/last-two-planner-outer-20261111.md).

PR712đãpháthành:CI42862697374/deploy42865305307đạt,runtime61ab02b8,
ba dịch vụ active và4HTTPSasset khớp. Riêng dòng thông báo chung theoảnh mới
được bỏ bằng exactguardVI/EN/ZH;khôngđổi quyền hay giấu lỗi cụthể.6nativeview
chứng minh thông báo chungkhôngxuất hiện,còn lỗi tảidữliệuvẫnalert.
[Báo cáo](../docs/reports/generic-guard-toast-removal-20261111.md).

PR713đãpháthành:CI42866893518/deploy42868899639đạt,runtimed72eed76,
ba dịch vụ active và4assetHTTPSkhớp. Dòng thông báo chungkhôngcònđược tạo;
khôngđổi quyền hay báo thao tác thất bại thành công.

## Kết quả và lưu hai công cụ tham chiếu — local11/11/2026

ImageMotion đã sửa cổng UI dựa vào mã tài khoản không xuất ra trình duyệt;
dùngdấuphiênRAMriêng,giữepoch/path/auth/enabled. Cả ImageMotion/ReferenceFormat
giữđủmetadatađãxácminhqua4parser,khôngbỏvalidation. Kếtquảtrốngkhôngcòncard
thừa;receiptlưuthậtloạiprep/nútlưulặp.76keyfixedUI/dynamic/toastđúngVI/EN/ZH,
10424giátrịcũgiữ.6UIflowtạo-xácnhận-lưu-readback-mởđạt,6plan18sceneđúng
trongDBtạm;12view/36ảnh,522mẫutươngphảnđạtmin5,5225:1. Chưapháthành.
Server-generatedreview/scene/choicecopyvẫnlẫngenerictermsvàlàbướctiếp,
khôngphải dữliệukhách;khôngcoifixedUI làtoàntrangđãdịch. Referencecurrent-input/
stale-response/session vàactualedit/retrybrowsergatesvẫnmở.
[Báo cáo](../docs/reports/last-two-results-flow-20261111.md).

PR714 đã phát hành: CI42874187644/deploy42876152399 đạt, runtime1b76f75d,
ba dịch vụ active và bốn asset HTTPS khớp. Sáu luồng kế hoạch tạo/lưu đã kiểm
thật ở QA cô lập; không suy provider/video LIVE.

## Nội dung do máy chủ sinh — local 11/11/2026

Hai công cụ tham chiếu dùng 134 cụm chữ hệ thống đã duyệt theo ngôn ngữ nội
dung: Image vi/en/zh từ mã ngôn ngữ định hướng ảnh; Reference giữ vi/en hiện
có, không thêm lựa chọn mới. Mã khác chỉ dùng chữ dự phòng VI, raw language
và dữ liệu khách giữ nguyên. Tên/chủ đề/khán giả không bị dịch hoặc quét thay từ.
1.392 pure cases, 36.000 kiểm chữ, 6 API regression và 6 UI flow tạo–lưu–đọc
lại đạt; đúng 6 plan/18 scene. PR715 đã phát hành: CI42883001206 và
deploy42885207247 đạt; runtime7ef871e3, ba dịch vụ active, bốn HTTPSasset khớp
được đối chiếu lại11/11. Không sửa kế hoạch cũ.
[Báo cáo](../docs/reports/video-output-copy-20261111.md).

Trướcpháthànhđãbổsungbiêntêndài:tiền tốVIđược rútgọn đểkhônglàmmấtkhả
nănglưutừngđạt.4boundarytests+40BASEcomparisonsđạt0regressionmới;
2VIUIflow150ký tựgiữđầytênkhách,lưu/readbackđúng,title168/172<=180.
Khôngcắttênhoặctănglimit/schema;11maxcasecũvẫnghinhậntươngđươngBASE.

## Chữ hệ thống trong kế hoạch đã lưu — thay đổi 11/11/2026

Hai bộ chuyển kế hoạch mới dùng ngôn ngữ nội dung cho brief, mục tiêu và ghi
chú cảnh, không tự đổi dữ liệu khách theo ngôn ngữ giao diện. Image dùng giá
trị audience tùy chọn trống thay vì tự bịa đối tượng; Reference giữ audience
khách nhập. Brief bỏ lời giới thiệu lặp, giữ tên nguồn/lựa chọn và một dòng
nói rõ kế hoạch biên tập chưa tạo video. Ghi chú giữ thời gian/góc máy/âm thanh/
biên tập. Không sửa kế hoạch cũ, schema/giới hạn hoặc cơ chế thực thi.

18test local đạt theo15kết quả giữ+3affectedpass;40biên độ dài có0lỗi từ chối
mới.6luồng lưu–đọc lại–mở đúng6plan18scene;6lượt xem tối chỉ-đọc dùng công
tắc thật,282mẫu nhãn min5.522477721172796:1. Trạng thái CI/merge/deploy/runtime
theo receipt cuối trên Issue689, không suy từ localPASS.
[Báo cáo](../docs/reports/saved-plan-system-copy-20261111.md).

## UI danh sách và chi tiết kế hoạch — thay đổi 11/11/2026

Trang ưu tiên form tạo/biên tập, thư viện và cảnh; bỏ intro/số liệu lặp/bảng
giải thích kỹ thuật. Trạng thái/phiên bản/số cảnh vẫn đủ nhưng là dòng gọn.
Metadata tự tạo không còn chips lặp; thẻ khách/unknown và dữ liệu trong form
không bị dịch hoặc viết lại. Nhóm điều hướng dùng khóa dịch sẵn có; inputmobile
tối thiểu16px. Màu nhãn/nội dung và ô thời lượng sáng dùng semantic tokens hiện có.

Local54aggregateviews(15giữ+39kiểmlại),1332fieldmatches;2718mẫu chữ min5.331309340518602,
0indeterminate;summary320max54px. Thêm6header-onlyviews;0compose/save/provider/ví/
productionwrite. CI/merge/deploy/runtime theo receipt cuối Issue689.
Lỗi labelIDlặp có sẵn được ghi để namespace ở bước tiếp; không nhận đã hoàn tất
toàn bộ accessibility/thiết bị/phiênkhách. [Báo cáo](../docs/reports/saved-plan-detail-ui-20261111.md).

## Liên kết nhãn–ô nhập video — thay đổi 11/11/2026

Mỗi form tạo/sửa kế hoạch/cảnh dùng namespace có sẵn, để bấm nhãn cảnh không
trỏ nhầm sang form khác. Không đổi tênfield/name,value hay APIactions; helper
dùngchung giữ nguyên, chỉ4điểm gọi nhận thêm tiền tố theoformrole/UUID.
27Nodecaseslocalđạt,24viewsHTML ngoàiIDrefs giữ;12nativeviews đạt336association+
336actualclickfocus,0valuechanges/compose/save;6plan18scene/evidencehash giữ.
Trạng thái giao hàng theo receiptCI/merge/deploy/runtime trênIssue689.
[Báo cáo](../docs/reports/video-form-id-namespace-20261111.md).

## Thẻ thành viên và điểm nhấn — thay đổi 11/11/2026

Tênhạngxuốngdòngriêng,sao/màugiữnhậndiện;khôngcòn2dòngkhôngkhảdụnghoặc
verified/protocol/benefitrowlặp. Sốdưchỉhiệnkhirealprojectionvalid,0vẫnlà0;
missingkhôngcóôtrống. Phânloạihạng/tínhví/links/thanh toánkhôngđổi.
Sharedheadings/toolicons/edges thêmvaitròmàunhóm;landing6nhómphânbiệt,sáng/tối
cópairdễđọc,khôngthêmclaim/cards/motion.45Nodecumulative/24markupdataparities,
60representativevisualviews,84membernormaltextsmin5.2166,408SVGmin4.6673.
Admin/nativefinancialfixture/device/signedLIVE/normalmotionnotclaimed;global
technicalcopyinventorycònOPENtheotừngfragment. Trạngtháigiao hàngtheoreceiptCI/
merge/deploy/runtimeIssue689. [Báo cáo](../docs/reports/account-product-emphasis-20261111.md).

## Thông báo khôi phục và nội dung thừa — 11/11/2026

Trang Lập định dạng tham chiếu dành hàng riêng cho thông báo thật, tách khỏi
vùng nội dung cuộn và thanh điều hướng. Không có thông báo thì hàng không
chiếm khoảng trống. Khi lưu chưa xác nhận, nút thử lại vẫn nhìn thấy; không
đổi payload, quyền, dữ liệu hoặc cách khôi phục lần lưu.

Trang Hội viên bỏ riêng khối giải thích tĩnh luôn báo danh mục không khả dụng;
quyền lợi, số dư 0 hợp lệ, gói thật và các trạng thái thiếu dữ liệu vẫn giữ.
Landing dùng một câu hướng dẫn quy trình đúng Việt/Anh/Trung thay vì giải thích
triển khai. Không thay các bước, chức năng hay cảnh báo khác.

94 ca Node, 12 ca Python, 24 trạng thái thông báo và 12 lượt xem hai trang đạt;
3 lượt rời trang giữ đúng vùng thông báo, không ghi dữ liệu ở nhóm chỉ đọc.
Đây là phạm vi cục bộ, không tuyên bố toàn app sạch chữ kỹ thuật hoặc motion
đã hoàn tất. Giao hàng theo receipt Issue689.
[Báo cáo](../docs/reports/customer-feedback-clutter-20261111.md).

## Chữ và khả năng đọc trên Hội viên — 11/11/2026

Hộp dẫn Bảng giá theo đúng ngôn ngữ, không hiện đường dẫn kỹ thuật trong nhãn.
14 khóa mô tả/trạng thái được diễn đạt cho khách hàng; thiếu thông tin gói vẫn
là chưa nhận thông tin, không tự kết luận khách không có gói. Nhãn gói công bố
chỉ đổi tại Hội viên, không đổi nguồn giá hoặc trạng thái xác minh.

Bỏ đúng danh sách giải thích triển khai tĩnh, giữ nguyên tắc ngắn và mọi trạng
thái/dữ liệu thật. Chỉ hộp dẫn Bảng giá có màu chữ/nút riêng để đọc rõ; không
đổi layout hoặc nút ở nơi khác. Tên/trạng thái/ghi chú khách, số dư 0 và giá
không bị dịch hoặc thay thế. 12 ca renderer, 12 cấu hình native và 240 mẫu màu
đạt; min 5,216649621048673:1. Các lượt native không ghi kế hoạch/ví/production.

Đây không phải hoàn tất locale toàn app hoặc mọi nhãn/dữ liệu hệ thống phát
sinh. Nhãn họ gói mặc định và nội dung khi thiếu ghi chú còn cổng bảo toàn dữ
liệu riêng. [Báo cáo](../docs/reports/membership-plain-language-20261111.md).

## Nguồn ghi chú gói Hội viên — 13/11/2026

Loại gói mặc định theo ngôn ngữ Việt/Anh/Trung. Nếu dòng nguồn không có ghi
chú hợp lệ, thẻ không tạo mô tả thay thế hoặc ô chữ rỗng. Ghi chú có thật
giữ nguyên cách chuẩn hóa/escape, kể cả trùng nguyên văn câu mặc định cũ.
Dòng trùng không được bổ sung ghi chú cho dòng đầu; giá/quyền/nguồn danh mục
và bộ chuẩn hóa dùng chung không đổi.

60 ca renderer và nhóm hồi quy 240 ca (đã gồm 60 ca) đạt. 12 component dùng
nguồn tổng hợp và 12 lượt xem có đăng nhập QA, 3 lượt rời trang đạt; không
ghi kế hoạch/ví/production. Không suy danh mục production từ nguồn tổng hợp.
Giao hàng và phạm vi còn mở theo Issue #689.
[Báo cáo](../docs/reports/membership-fallback-origin-20261113.md).

## Nhóm công cụ: nhãn và kết quả điền sẵn — 13/11/2026

Nhãn nhóm cố định “AI Studio” dùng khóa ngôn ngữ hiện có; tên/dữ liệu khách
không bị dịch. Entry danh mục root dùng bundle riêng, không bị thay trong đợt này.

Bỏ ba panel video/tài liệu/nội dung chỉ có nút alert, giá/sẵn sàng/phần cứng
và kết quả viết sẵn. Helper nay trả rỗng, không tạo ô thay thế. Các form, luồng
ước tính/xác nhận/theo dõi và đầu ra thật bên ngoài giữ nguyên; không nối thêm
provider hoặc đổi ví/giá/auth/backend/CSP/motion. Nhóm Image/Music vốn không
hiện panel vẫn giữ như vậy.

421caNodeđạt,18view/18click trên nhóm thật390/1440 ba ngôn ngữ không còn
panel giả/CSP/console/pageerror/tràn ngang. 0ghi sản phẩm/ví/provider/production;
21tiến trình QA được dọn về0. Giao hàng theo receipt riêng trênIssue689/PR.
[Báo cáo](../docs/reports/nav-legacy-workbench-20261113.md).

## Trò chuyện/Tài liệu: tiêu đề và giới hạn xem — 14/11/2026

Hai root dùng khóa dịch sẵn có, không đổi tên hội thoại khách đặt. Chat giữ
phân biệt cần đăng nhập/chưa bật cho phiên bằng chữ dễ hiểu ba ngôn ngữ.
DocumentHub giữ hạn chế truy cập, bỏ ba nhãn triển khai lặp; không giả dữ liệu
trống, kết quả hoặc quyền sẵn sàng. Các form/nhánh có quyền/loading/lỗi/ready
và nguồn dữ liệu giữ nguyên. Nhãn entry danh mục tiếp tục ưu tiên trước rootfallback.

72ca riêng cuối và358ca chịu ảnh hưởng đạt (có chồng lấn),32Pythonđạt/
1CSS-tail lỗi BASE giữ nguyên. Native24view root sáng/tối+12view/12click thẻ,
không lỗi/tràn/ghi sản phẩm/provider/ví/production. Chỉ cấu hình childQA,
không sửaENVmáy. Quyền/backend/engine/CSP/motion không đổi; không coi đã
dịch toàn authoring/detail. Giao hàng theo receiptIssue689/PR.
[Báo cáo](../docs/reports/chat-doc-root-access-20261114.md).

## Hội thoại có quyền và lịch sử Tài liệu — 14/11/2026

19 câu/nhãn phần mở đầu/tạo/danh sách rỗng Hội thoại,8 nhãn lọc và5 thông báo
tải/lỗi/thử lại của Tài liệu theo VI/EN/ZH;32key/96value mới, không đổi dữ
liệu/điều khiển/quyền. Lưu nội dung thủ công không được gọi là tạo câu trả lời.
Không dịch tên khách hoặc bỏ ý cảnh báo dữ liệu nhạy cảm.

55ca mới/72ca trước chạy gộp127đạt;186affected và288historicalđạt (không cộng
tổng).45Pythonđạt/1CSS-tailBASEfailuregiữ. Native48view,24lọc và12thửlạithật,
chỉđọcQA;VI/EN32view đượcgiữ,ZH16view serverriêng sau429,khôngtắtguard.
0ghi sản phẩm/provider/ví/production. Trường nhập/chi tiết/readytools/toasts/
ba ô thống kê0, toànroute/AX/auth/device/Safari/motioncuối cònngoàiphiếu.
EngineTTS cóphiếusửariêng,khônglẫnvớicodeUI.
[Báo cáo](../docs/reports/chat-root-doc-read-copy-20261114.md).

## Tạo giọng: chờ âm thanh trước khi báo hoàn tất — 14/11/2026

Web chỉ ghi hoàn tất khi nguồn chuẩn trảcompleted vàhas_artifactbooleanTrue.
Nếu còn chờ/thiếuâmthanh,giữxửlý;đọclạicóthểnhậntệpvềsau. Bản ghi cũ
completedthiếutệp khôngbịbỏqua;phản hồitrễkhônghạ bản cóđầurahoàntất.
Khôngthayquote/charge,quyền,đườnggửi,ID,enginehayBot;không gọi thật khiQA.

23newBASE4PASS19RED→23PASS,cùng28old=51PASS;16protectedpaths/ASTgatesgiữ.
Bot sourceđangchạy804e23da dùngWebjobIDlàmkhóa,nênkhôngsửaIDtheophỏngđoán.
Actualâmthanh từyêucầuthậtchưađo;giao hàngvàđầurathật ghi riêngIssue689.
[Báo cáo](../docs/reports/web-bot-tts-output-state-20261114.md).

## Hội thoại và Tài liệu dễ dùng — 14/11/2026

8trườngHộithoại dùng19nhãn/trợgiúp3ngônngữ;mode/điềukiện/nhãnkháchgiữ.
3thốngkê0bỏchỉkhimọimetricnonpositive,cósốthậtdươnggiữnguyên.
Tài liệu9tool3groupvàphầnhướngdẫn/lịchsửđổi48chữ,kếthợp67newkeys.
Bỏmộtfooterchỉgiảithíchkỹthuật,khôngthayhelperchung hoặcbấtkỳcôngcụ.

84case21PASS63RED→84PASS;88new+127prior215casecóbằngchứng,1testLFđãsửa/
rerunriêng. Native48view,24field/24filter/12retry/12toolclick0productwrite,
cùngsourcehash.0provider/ví/production;6plan18scene/evidencegốcgiữ.
Chatlabelcontrastsángvàcácchữngoàiphiếu/engineUIentry/finalmotionvẫnmở.
[Báo cáo](../docs/reports/chat-document-usable-copy-20261114.md).

## Làm mới tài liệu và chữ Hội thoại — 14/11/2026

Làm mới chỉ báo cập nhật sau lượt đọc hiện tại thành công; danh sách rỗng
hợp lệ vẫn được chấp nhận. Lượt đọc lỗi báo lỗi dễ hiểu theo VI/EN/ZH;
đổi trang/phiên/yêu cầu hoặc đăng xuất không nhận thông báo cũ. Không đổi
quyền, cách đọc, đường API hay dữ liệu.

Nhãn trường Hội thoại sáng dùng màu chữ chính có sẵn: nhỏ nhất8.64385:1
trong6 màn hình375/812ngang/1440 sáng/tối; tối11.52797:1 không đổi.
12 trạng thái tài liệu lỗi/phục hồi ba ngôn ngữ đạt,0 lỗi bất ngờ/tràn.
43 target,224 affected,41 historical đạt; Python45 đạt/1 lỗi CSS-tail BASE,
3 locale/auth đạt riêng. Không provider/ví/sản phẩm/production writes.

Không coi trang sẵn sàng là engine đã trả đầu ra. Hai phiếu chữ Hội thoại
và một phiếu rà Web–TTS được giao các phiên riêng; chưa sửa engine hoặc
quan sát tệp âm thanh thực. Các chữ/điều khiển ngoài phiếu và motion cuối
vẫn trong sổ công việc. [Báo cáo](../docs/reports/document-refresh-chat-labels-20261114.md).

## Thẻ Hội thoại và khoảng trống bố cục — 14/11/2026

Thẻ dùng20 nhãn/thông báo ba ngôn ngữ cho trạng thái/cách soạn/số ghi chú/
lượt/lần cập nhật/ghim/nút mở và hướng dẫn rỗng. Tên/nội dung khách vẫn giữ.
Bỏ aside chỉ giải thích triển khai,không bỏ vùng gửi yêu cầu hoặc chốt quyền.
Desktop biểu mẫu còn một mình nay rộng1088/1088px,không còn cột trống;
mobile343/343px giữ,detail không đổi. Không đổi engine/API/auth/tiền/ENV.

39target và309affectedNode/9ChatPython đạt,24root/detailnative3locale đạt.
Geometry riêng4root+1detail đạt,không lặp24view.16protectedpaths giữ,
15metadatafakeQA/6plan18scene giữ,owned19+13→0,0provider/ví/productwrite.
Timestampthẻ/phântrang/chi tiết khác vàmotioncuối vẫn mở.
[Báo cáo](../docs/reports/chat-cards-customer-copy-20261114.md).

## Ngày giờ và chuyển trang Hội thoại — 14/11/2026

Ngày trênthẻ theo ngôn ngữ/múigiờ trình duyệt,dạng ngàygiờ dễđọc;giátrị
thiếu/sai hiện—,khôngđổi dữliệulưu. Bốn nhãnphântrangtheoVI/EN/ZH,
giữrange/offset/quyền/nút vànguồnGETthật. 31newPASS/286affectedNode/
9PythonPASS;4lỗiharnesscũsửa riêngvà4affectedPASS,khôngđổiapp đểchạygate.

6view/18state3locale375sáng/1440tối:thực0→50→0,50→5→50thẻ;
ngày soIntl native,tên/dữliệu/ID/ordergiữ.0tràn/lỗitrang/ghi sảnphẩm,
165QAtmpmetadata/6plan18scene/evidencegiữ,22ownedprocess→0.
Khôngprovider/ví/ENV/Bot/auth/API/CSS/motionchange;detail/luồngkháccònmở.
[Báo cáo](../docs/reports/chat-dates-pages-20261114.md).

## Biểu mẫu/nút Hội thoại chi tiết — 14/11/2026

19nhãn/gợiý/lựachọn và10chữnút/xácnhậntheoVI/EN/ZH. Rawcodes/order/
constraint/ID/quyền/targetstates vànộidungkháchgiữ. Lựachọnđổi ởtrìnhduyệt
khôngtựsubmit. KhôngbậtxửlýAI/thayBot/auth/API/tiền/ENV.
34new+69prior=103PASS,286affectedPASS,Python8PASS+1affectedPASS.
24nativestatesduynhất(13+3+8),giữ429phađọckếkhôngđạt,táchserverQA/
khôngtắtrateguard/khôngrerunVI.15metadataQA/6plan18scene/evidencegiữ,
owned22+13+15→0. Otherdetailtext/AX/auth/device/Safari/motionvẫnmở.
[Báo cáo](../docs/reports/chat-detail-controls-20261114.md).

## Thông tin/chỉnh sửa hội thoại chi tiết — 14/11/2026

Sáu nhãn/thông báo thông tin và năm chữ trong phần chỉnh sửa theo VI/EN/ZH,
tái dùng trạng thái/cách soạn/ghim hiện có. Giữ tên và nội dung khách, quyền,
tám trường, lifecycle calls, số đếm/ID/revision/routes và dữ liệu lưu.
22 permanent RED trước áp dụng →125 target+prior PASS,286 affected Node/
9 Python PASS. Native24 trạng thái duy nhất qua ba server riêng,13 ảnh,
không lỗi/tràn/request ngoài/ghi sản phẩm; owned processes về0.

Review C0/I0/M1: M1 chỉ ba dòng trống điều phối thêm, được ghi amendment,
không đổi hành vi/nguồn sau native. PR734 đã triển khai20c3e6fd, receipts
6879247049/6879247351; release mới có cổng giao hàng riêng.
Checkbox mặc định bản EN còn Việt và các phần ngoài phiếu vẫn cần sửa;
không nhận toàn trang/ngôn ngữ/engine/motion đã xong.
[Báo cáo](../docs/reports/chat-detail-summary-editor-20261114.md).

## Thêm ghi chú/nội dung và nhãn ô ghim — 14/11/2026

17khóa/51giá trị VI/EN/ZH làm rõ hai form thêm, sáu tiêu đề/hướng dẫn và
ô ghim ở tạo mới/chỉnh sửa. Tên/nội dung khách, form/ID/constraints/checked/
disabled/quyền/state/route và dữ liệu lưu giữ. Không đổi generic renderer.
135target được nghiệm thu bằng131PASS+4affectedPASS;286affected bằng285+
1finalPASS; thêm1regression marker-freePASS,Python9PASS. Các lỗi bộ đo
được ghi đúng lịch sử, không đổi ứng dụng để làm xanh.
24native unique states/13ảnh qua3serverQA riêng, checkbox thay chọn rồi
trả lại/khôngsubmit; source/data/evidence giữ/ownedJobs0.
PR735 đã triển khai d124b867, receipts6879820281/6879820732.
[Báo cáo](../docs/reports/chat-context-section-copy-20261114.md).

## Danh sách ghi chú/nội dung — 14/11/2026

16khóa/48giá trịVI/EN/ZH cho thẻ ghi chú,lựa chọn loại,danh sách nội dung,
trạng thái/nút/xác nhận và hướng dẫn rỗng. Nội dung khách và dữ liệu/route/
quyền/ID/disabled/rawtimestamps giữ.147target/286affected/9PythonPASS.
Native24unique states3locale,QA15threads24contexts18turns,selectđổi rồi
trả lại/khôngsubmit;8Chat tables/schema/evidence/6plans18scenes giữ/Jobs0.
ReviewC0/I0/M0/exact5workerchanges;17protectedpaths LF-content giữ.
PR736 đã triển khai6a519756,receipts6880380587/6880380973.
[Báo cáo](../docs/reports/chat-context-cards-turn-list-20261114.md).

## Độ rõ nhãn loại ghi chú sáng — 15/11/2026

Một rule riêng cho nhãn trong saved-context-edit dùng màu chữ chính;
light375 đo1.26533→12.35155:1,dark144011.52797:1 giữ. Không thay font/
layout/nội dung/quyền hoặc JS/Python.5CSSchecks đạt,một detailGET/hai
observations mỗi lượt,19other-sourcepaths/dữ liệu/schema/evidence giữ/Jobs0.
Hai loại lỗi bộ đo được ghi và sửa riêng;không chỉnh app để làm xanh,
không lặp24wordviews/không nhận toànAXPASS.
[Báo cáo](../docs/reports/chat-context-label-contrast-20261115.md).

## Lịch sử thay đổi/hoạt động hội thoại — 15/11/2026

22khóa/66giá trịVI/EN/ZH dùng cho các lần lưu/khôi phục/15hoạt động đã ghi;
giữcustomerdata/quyền/ID/revision/order/rawtime/attrs/disabled. Unknownaction
có nhãn chung vẫn giữ hàng. Khôi phục chỉ tạo bản nháp cập nhật mới.
158target/286affected/9PythonPASS;native24unique/13ảnh/24versions45events
QA,cùng15threads24contexts18turns/8tables/schema/evidencegiữ/Jobs0.
ActivityR1thiếuVIfallback được trả đúngfragmentR2,khôngrootapprepair.
[Báo cáo](../docs/reports/chat-history-copy-20261115.md).

## Yêu cầu và lịch sử yêu cầu — 15/11/2026

Giao diện dùng29khóa/87giá trị VI/EN/ZH, bỏ hai ô giải thích triển khai,
giữ trạng thái tiếp nhận và trả lời tự động trung thực. Quyền/form/action/
ID/revision/disabled/filter50/order/rawtime/customerdata giữ nguyên.
Desktop hai cột/mobile một cột; hai rule wrapping khắc phục cap86px cắt
chữ Việt/Anh. Tám thay thế Antigravity, ba tệp ứng dụng; không thay engine.
Nhóm Node461đạt, sau prerequisite kiểm17ca bị ảnh hưởng đạt; Python9đạt.
Native R2 có24quan sát duy nhất/13ảnh, tám bảng/source/evidence giữ/Jobs0.
21run+21user-message chỉ là metadata QA giả, không có assistant/đầu ra.
PR739 lịch sử đã triển khai63ddccd5/deploy43644999130; đơn vị request
có cổng CI/merge/deploy riêng. Tiêu đề shell/rawdates/AX/auth/motion còn mở.
[Báo cáo](../docs/reports/chat-request-panel-20261115.md).

## Metadata trò chuyện —15/11/2026

Title/description/crumb/tab vàfirstpaintChat theoVI/EN/ZH,2keys6values;
customerdata giữ. Hai node thẻhệthốngChat cùngmetadata, khôngđổi action/
route/badge.7workerchanges/3appfiles, khôngđổi localeauthority/auth/engine.
Node476bằng473+3affected/Python69PASS/native12unique6ảnh;
8tables/schema/6plans18scenes/source/evidence giữ/Jobs0/fixturewrites0.
PR740đãtriểnkhai0e97fd8a/deploy43684233179/fiveassets exact.
[Báo cáo](../docs/reports/chat-page-meta-20261115.md).

KiểmtraCIđầuPR741còn18comparatorlịchsửchưaadmitnhãnmới;
chỉsửahaitệptestadapter,18RED→18PASS,khôngđổiứngdụng.
Chưađưabảnmetadata lênproductiontừCIfailed43688639581.

## Ngày giờ Chat —15/11/2026, ứng viên chưa triển khai

Metadata đãtriểnkhaiPR741/c048dd7e/CI43689932109/deploy43690886966,
runtime/services/health/fiveassets exact. ReceiptIssue6896891216336.
Ứng viên ngày giờ đổi riêng bốn vùng hệ thống sang medium/short theo ngôn
ngữ hiện tại; giữ timestamp lưu,timezone,customercontent vàcontrols.
Năm thay thế/oneappfile/0keys. Node625đạt một lượt; nativeR2sáu signedfake
quan sát/sáu ảnh đúng vùngcuộn,8tables/6plans18scenes/source/evidence/Jobs0.
[Báo cáo](../docs/reports/chat-date-display-20261115.md).
Chưa nhận DATEdeployed hoặc signedproduction/finaloutput từlocalQA.

## Thẻ tài liệu —15/11/2026, ứng viên chưa triển khai

DATEđãgiaoPR742/5bc8f3cd/CI43706589548/deploy43707642952;
runtime/services/health/fiveassets exact,receiptIssue6896893485260.
Ứng viên thẻ tài liệu dịch23fixedkeys/69values về pending/actions/empty,
giữ actualstate/strictcaps/downloads/filenames/metrics/DTO/customemptyargs.
Node635nghiệmthu632+3affected;native6actualemptyobservations/3crops,
9producttables/schema/6plans18scenes/source/evidencegiữ/Jobs0/noreseed.
[Báo cáo](../docs/reports/document-card-copy-20261115.md).
Không nhận đã xử lý/tải tệp thật từ fixture hoặc nhãn nút; phần còn kỹ thuật
ngoài thẻ vẫn nằm trong checklist, không khẳng định toànDocumentđãhoànthiện.

## Giao diện PDF —15/11/2026, ứng viên chưa triển khai

CARDđãgiaoPR743/c2fc6c65/CI43709678826/deploy43710852871;
runtime/services/health/fiveassets exact,receiptIssue6896893914967.
Ứng viên PDF13fixedkeys39values/8patches:pagination/2sourcefieldfactories
và3noticewrappers bỏ,giữnotes/limits/validation/options/rights/forms.
Onegroup645NodePASS/native9actualsignedobservations/3Splitfieldcrops,
9tables/schema/6plans18scenes/source/evidence/Jobs0/khôngreseed.
[Báo cáo](../docs/reports/document-pdf-ui-20261115.md).
LIGHTlabels/help cònnhạt trongcrops,CSSgiữBASE/chưađocomputedcontrast;
đãghibacklogđộdễđọc,khôngnhậntoànPDF/AXđạt.

## Dọn phần giải thích nội bộ —15/11/2026, ứng viên DISPLAY

PDFPR744đãgiao206eccc2/CI43713208147bothSUCCESS/deploy43732595353;
runtime/source/services/health/fiveassets exact,receiptIssue6896894228512.
Ứng viênDISPLAY bỏ2hàngmetadata tải/lỗi tài liệu và2helpernotice/auditfamily;
giữparagraph/retry/strictquyền/catalog/cards/normalizer,khôngđổiengine.
Node490PASS/Python22PASS/nativeR4one+R5five,9tables/schema/6plans18scenes/
source/evidencegiữ/Jobs0/no productwrites. Catalogue chính dùng
`portal-features.js` riêng,khôngđược coi sạch chữ từ sửa helperbundlecũ.
[Báo cáo](../docs/reports/display-clutter-20261115.md).
SplitLIGHT đãđo label1.265330/help2.021153 trênwhite,phiếuCSSriêng;
chưa áp/khôngwholePDF/AXPASS. Dữ liệu và tên tệp khách giữ nguyên.

## Chữ biểu mẫu Tách PDF —16/11/2026, ứng viên riêng

DISPLAYPR745đãgiao44134931/CI43737144840/deploy43814377064;
runtime/services/health/5assetsverified,receipts6908815742/6908816152.
Ứngviên2LIGHTrulesđổiđúnglabel/helpTáchPDF,giữfont/layout/controls/dark.
7NodePASS;nativeBASE3/GREEN3:4targetlabel/help12.351555/5.797099:1,
darkSplitvàCompresssentinelstyles/geometryexact.9tables/schema/
6plans18scenes/source/evidence/Jobs0,noproductwrites/reseed.
[Báo cáo](../docs/reports/pdf-split-readability-20261116.md).
CompressLIGHTcònnhạtpre-existing,queueđộclập;khôngwholePDF/AXclaim.

## Thẻ tài liệu —16/11/2026, ứng viên tên/mô tả/ngày

SplitreadabilityPR746đãgiao:CI43816413685/deploy43817989559/runtimec40f94ce,
services/health/5assetsexact;receipts6909231690/6909380328.
Ứngviênthẻ6exactAGYchanges/19keys57values:6tênmặcđịnh/2iconhumanlabels,
mô tảthao tácvàngàytheolocale;khôngdịchtêntệpkhách/đổitrạngthái/quyền/tácvụ.
BASE13RED→503NodePASS/native3actualemptyhistories1crop,
9tables/schema/6plans18scenes/source/evidence/Jobs0/0productwrites.
[Báo cáo](../docs/reports/document-card-display-20261116.md).
Source/outputmetricsotherforms/copycònriêng;khôngnhậntoàncard/PDF/AXđạt.

## Số liệu thẻ tài liệu —16/11/2026, ứng viên metrics

PR747 đã giao: exact-head CI43821671694 hai nhóm SUCCESS;
merge/runtime b3c1749f, deploy43853462350 SUCCESS; services/health/năm
HTTPS assets exact; receipts Issue6910067903/PR6914555619.
Ứng viên metrics dịch ba ô số liệu bằng13 key/39 giá trị, bỏ chữ nội bộ,
giữ tên khách, state/quyền/download/count/bytes/savings và hành vi.
BASE16RED→một nhóm521NodePASS; native ba signed empty histories375light,
9tables/schema/6plans18scenes/source/evidence giữ/Jobs0/0productwrites.
[Báo cáo](../docs/reports/document-card-metrics-20261116.md).
Filled metrics mới có actual-renderer VM proof, không được nhận native
completed file hay final output. Compress/catalogue/forms và toàn bộ
locale/AX/auth/signed UI/motion còn theo checklist; chưa triển khai metrics.

## PDF dễ đọc và thông báo ngắn —16/11/2026, ứng viên riêng

Metrics PR748 đã giao: CI43857216020/deploy43859221752/runtime38a92641,
services/health/năm assets exact; receipts6915066642/6915376473.
Ứng viên PDF sửa hai màu Compress light và guarded-copy của Tách/Gộp/Nén,
giữ nguyên guard/quyền/ready forms/validation/download. Năm thay thế,2keys6values.
BASE3PASS12RED→536NodePASS; native GREEN3observations dùng lại BASE native
cùng theme, hai targets12.351555/5.797099:1; geometry/fonts/controls/sentinels
giữ.9tables/schema/6plans18scenes/source/evidence/Jobs0,0productwrites.
[Báo cáo](../docs/reports/pdf-usability-20261116.md).
Thông báo guarded chỉ được chứng minh qua actual renderer; QA thực tế là
ready forms. Ready-page technical copy và reference helper/footer vẫn cần
xử lý riêng; không nhận toàn PDF/customer-ready hay real output đã đạt.

## PDF tập trung thao tác —16/11/2026, ứng viên cleanup

PR749 đã giao:CI43863230530/deploy43865201248/runtime2b126b40,
services/health/nămassets exact;receipts6916141029/6916377502.
Ứng viên mới bỏ intro/aside kỹ thuật ở ba readyPDFpages, giữ form/history/
notes/quyền/validation, chuyển link kho tệp vàofooter, một cộtkhôngtrống.
Reference headergap6px/status14px/paginationmin44px;emptycaption bỏ nhưng
Previous/Next/offsets giữ. Usefullimits giữ ởcopyVI/EN/ZH:20MB30trang,
Merge2–8nguồn/mỗi20MB/tổng40MB30trang.21workerchanges/19newkeys57values.
BASE17RED→556NodePASS;native6ownedemptycases/2viewedcrops/1realFindClearGET,
9tables/schema/6plans18scenes/source/evidence/Jobs0/0productwrites.
[Báo cáo](../docs/reports/pdf-customer-cleanup-20261116.md).
LegacyNode/lossless1fail tồn tại cảBASE/branch,khôngnớiassertion.
Input15px làfinding cótrước,giữriêngPDF-INPUT-FONT16;Mergefields/defaultnotes/
côngcụkhác/wholelocale/AX/auth/signedUI/output/motioncònmở,chưadeploycleanup.

## Cỡ chữ nhập PDF —16/11/2026, ứng viên riêng

Cleanup PR750 đã giao: CI43874550883, deploy43876776533, runtimeefe06a29;
services/health/năm assets exact; receipts6917466951/6917965895.
Ứng viên font chỉ thêm một rule CSS ở ba form Tách/Gộp/Nén PDF: ô nhập/chọn
16px khi màn hình≤767px, giữ15px từ768px. Không đổi nhãn, chức năng hay màu.
BASE4RED→564NodePASS; native15cases/70samples:42mobile16px,28desktop15px,
hai crops đã xem, một Find/ClearGET thật; không tràn/chồng ô. Dữ liệu,
source/evidence và ownedJob0 giữ. NativeR1 thiếu input observer đã sửa riêng,
không tính workerfault và không chạy lại564tests.
[Báo cáo](../docs/reports/pdf-input-font16-20261116.md).
Chưa triển khai đơn vị font; không nhận Safari/iOS/wholeAX/signed UI/output.
Mergefields/defaultnotes/công cụ khác/fullgoal/motion còn theo checklist.

## Nhãn chọn Gộp PDF —16/11/2026, ứng viên riêng

PR751 đã giao:CI43880993436/deploy43903263914/runtimeb9f714e6,
services/health/5assets exact;receipts6918381914/6921770411.
Ứng viên dịch label/emptyLabel/help của8ôchọn PDF sangVI/EN/ZH bằng
7keys21values,giữ thứtự/tên/quyền/validation/cáchgộp vàcustomertext.
BASE8RED→576NodePASS/29PythonPASS;native6cases48fields144copy slots,
requiredstar+screenreadertext giữ,54fontsentinels/2viewedcrops/oneFindClearGET.
9tables/schema/6plans18scenes/source/evidence/Jobs0,0productwrites.
[Báo cáo](../docs/reports/pdf-merge-fields-20261116.md).
KhôngnhậnwholeUI:chữlightMergecònnhạt vàtoastreferencecòntechnical,
hai phiếuAGYriêng đãgiao. Đơnvịcopynày chưadeploy;fullgoal/motioncònmở.

## Độ rõ chữ Gộp PDF sáng — chốt local17/11/2026

PR752đãgiao:CI43908810643/deploy43911268504/runtime2c7eba2c,
services/health/5assetsexact;receipts6922389994/6922948333.
Ứngviênmàuchỉđổi2foregroundMerge lightlabel/help,khôngfont/layout/controls/
dark. TrueMergeBASE/GREENmỗi3cases48textsamples24controls:
32lighttargetslabel1.265330→12.351555/help2.021153→5.797099:1.
16darktextsamples/fonts/geometry/24controlsexact;582NodePASS,
9tables/schema/6plans18scenes/source/evidence/Jobs0/0productwrites.
[Báo cáo](../docs/reports/pdf-merge-contrast-20261116.md).
Crophelp-regionđãxem,stickyheaderchelabel/selecttrongcrop,khôngwholefield
visual/AXclaim. Màuchưadeploy;referencefeedback/defaultnotes/fullgoal/motioncòn.

## Thông báo tìm tệp —17/11/2026

Màu Gộp PDF của PR753 đã được giao: CI43916771242, merge/runtimeeb3ab9a7,
deploy43919393644; nguồn đang chạy sạch, ba dịch vụ chạy, health và năm tệp
giao diện công khai khớp. ReceiptIssue6923402077/PR6924062786 thay cho trạng
thái chờ triển khai ở mốc lịch sử phía trên.

Ứng viên kế tiếp chỉ thay thông báo tìm, xóa bộ lọc, chuyển trang và tải lỗi
trong danh sách tệp của công cụ tài liệu/ảnh bằng bốn khóa VI/EN/ZH. Không
thay quyền, truy vấn, trạng thái, thời gian hay cách tải; giữ tên tệp khách,
tệp đang chọn và tệp ghim. Tải lỗi không được báo thành công.
Đây chưa phải bản chạy production; nghiệm thu giao diện và phát hành có
gate riêng. Không gọi tạo PDF/ảnh hoặc dịch vụ có phí.

Một lỗi cũ được tái hiện riêng: phản hồi đã cũ sau đổi trang/phiên vẫn có
thể hiện báo lỗi, dù dữ liệu đã được chặn. Phiếu riêng xử lý sau đơn vị chữ;
không nhận sửa câu chữ là đã sửa hành vi này hoặc toàn UI đã sạch.

## Phản hồi tải tệp đã cũ —17/11/2026

PR754 đã giao: CI43924561893, merge/runtimecb358cea, deploy43926903239;
ba dịch vụ và năm tệp giao diện khớp, receiptIssue6924690075/PR6925143910.
Thông báo tìm/xóa bộ lọc tệp đã có chữ VI/EN/ZH theo bản phát hành này.

Ứng viên tiếp theo chỉ ngừng thông báo từ lượt tải tệp đã cũ sau đổi trang,
phiên, đăng xuất hoặc yêu cầu mới hơn. Lượt tải hiện tại vẫn báo đúng thành
công/thất bại. Yêu cầu mạng cũ không bị hủy; dữ liệu vẫn dùng chốt hiện hành
đã có, không mở quyền hay thay cách tải.43Node/8Python đạt; giao diện chuyển
trang chậm đang có gate riêng, chưa triển khai ứng viên này.

## Hướng dẫn đổi kích thước ảnh —17/11/2026

PR755 đã giao: CI44025420679, merge/runtime1eefbf29,
deploy44026819906; ba dịch vụ chạy, health và năm tệp giao diện công khai
khớp. ReceiptIssue6939697009/PR6940142531 thay trạng thái chờ ở mốc trước.
Đây không phải bằng chứng đầu ra tạo nội dung thực tế.

Ứng viên kế tiếp thay đúng ba câu trong trang đổi kích thước ảnh, ở đủ
VI/EN/ZH: chọn ảnh/kích thước/cách đặt ảnh; tệp gốc được giữ nguyên và tải
PNG sau khi tạo xong; cắt giữa, thêm nền trắng hoặc làm mờ nền. Không đổi
thao tác xử lý, nút, quyền, bố cục, tên tệp khách hoặc hạn mức.
Một lượt kiểm tra gộp81Node đạt, gồm20ca mới và61ca bảo vệ trực tiếp.
Native6ca VI/EN/ZH tại375sáng/1440tối đã chọn nguồn, nhập1080×1920 và Tab
bằng điều khiển thật, không submit. Nguồn/lược đồ/dữ liệu sản phẩm giữ;
chỉ thêm đúng ba đăng nhập của tài khoản giả,22tiến trình sở hữu dọn về0.
Không nhận toàn bộ trang đã sạch chữ kỹ thuật: header tiếng Việt và chữ
màu sáng còn lỗi có sẵn, giữ theo hàng đợi riêng, không sửa ké.
[Báo cáo](../docs/reports/image-resize-guidance-20261117.md),
[phiên kiểm tra](../KIEM-THU/PHIEN-IMAGE-RESIZE-GUIDANCE-20261117.md).

## Tiêu đề Tách PDF theo ngôn ngữ —17/11/2026

Nhóm hướng dẫn ảnh của PR756 đã giao: CI44031412556 hai nhóm đạt,
merge/runtime4ddd63ce,deploy44033266452;ba dịch vụ/health/năm tệp giao diện
khớp. ReceiptIssue6940613584/PR6940932475 cập nhật mốc ứng viên phía trên.

Ứng viên Tách PDF chỉ đổi tiêu đề/mô tả ở HTML đầu tiên, tiêu đề trình duyệt,
đầu trang và phần giới thiệu theo VI/EN/ZH. Không đổi biểu mẫu, chọn tệp,
khoảng trang, quyền, lịch sử, cách tạo PDF hoặc tên tệp khách. Hai khóa chữ,
sáu giá trị; đúng năm thay thế AntigravityR1 ở ba tệp ứng dụng.
Trước sửa có sáu ca giao diện và sáu ca HTML đầu tiên lỗi đúng nội dung.
Kiểm tra gộp95Node gồm90đạt và5lỗi bộ so sánh; sửa đúng bộ so sánh rồi
chỉ chạy lại5ca đạt, không lặp90ca.15ca server-shell đạt riêng.
Giao diện thực và phát hành là cổng riêng; chưa nhận toàn ứng dụng hết chữ
kỹ thuật hoặc chức năng xử lý PDF đã được chạy.
[Báo cáo](../docs/reports/pdf-split-meta-20261117.md),
[phiên kiểm tra](../KIEM-THU/PHIEN-PDF-SPLIT-META-20261117.md).

## Đổi kích thước ảnh dễ đọc —17/11/2026

PR757 đã giao trước nhóm này:CI44071806148 hai nhóm đạt,
merge/runtime93b41f52,deploy44074756251 thành công; ba dịch vụ/health và
năm tệp giao diện công khai khớp. ReceiptIssue6941948619/PR6946921723.

Ứng viên kế tiếp đưa tiêu đề/mô tả đổi kích thước ảnh về đúng VI/EN/ZH,
làm rõ nhãn/hướng dẫn ở giao diện sáng và bỏ nguyên khối giải thích kỹ thuật
cuối trang, không để ô trống. Bảy thay thế từ ba proposal AntigravityR1,
bốn tệp ứng dụng; không đổi cách xử lý ảnh, biểu mẫu, quyền hoặc dữ liệu khách.
Một lượt35tệp679Node đạt. Server12ca đạt và chín ca Chat bảo vệ đạt riêng.
Native BASE6/GREEN6ca:30mẫu sáng1.265330–2.021153 tăng thành
5.797099–12.351555:1;30mẫu tối,30cặp control và hình học/font giữ nguyên.
Chọn ảnh thật của tài khoản QA mới, nhập1080×1920/Tab, không submit.
Mỗi phase ba đăng ký/ba đăng nhập/12metadata; dữ liệu/lược đồ/source giữ,
22tiến trình sở hữu dọn về0, không kết nối ra ngoài.

Vẫn còn chữ canvas/preset và câu kỹ thuật khác theo phiếu riêng, không nhận
toàn trang/ứng dụng đã sạch locale hoặc đã tạo được PNG. Phát hành, signedUI
và toàn bộ goal phải có bằng chứng riêng.
[Báo cáo](../docs/reports/image-resize-polish-20261117.md),
[phiên kiểm tra](../KIEM-THU/PHIEN-IMAGE-RESIZE-POLISH-20261117.md).

## Câu chữ đổi kích thước ảnh —17/11/2026

Nhóm trước đã giao bằngPR758:CI44081274590 hai nhóm đạt,
runtimeb6c717bc,deploy44083777023;nguồn/dịch vụ/health/năm tệp giao diện
khớp. ReceiptIssue6947295414/PR6948150496.
Ứng viên kế tiếp chỉ thay33dòng chữ cố định VI/EN/ZH trong một tệp từ điển:
giải thích tải/lỗi/quyền,hướng dẫn nhập kích thước,cắt/thêm nền,kết quả.
Không đổi khóa,quyền,giới hạn,thao tác,tên tệp khách hoặc xử lý ảnh.
Một nhóm789Node có786đạt và3lỗi reader;chỉ3ca sửa reader chạy lại đều đạt.
Ba ca lịch sử ảnh bổ sung đạt riêng,không chạy lại nhóm đã đạt.
NativeR3sáu ca có144kiểm tra chữ/120kiểm tra thấy chữ,đổi kích thước có
sẵn/tùy chỉnh/chọn ảnh/1080×1920/Tab,không tạo ảnh. Môi trường mới giữ dữ
liệu/lược đồ/source;chỉ ba đăng nhập được thêm vào audit;22tiến trình dọn0.
Một số chữ chung và chip kỹ thuật vẫn chờ scope riêng,không nhận toàn trang
đã sạch. [Báo cáo](../docs/reports/image-resize-plain-copy-20261117.md),
[Tester](../KIEM-THU/PHIEN-IMAGE-RESIZE-PLAIN-COPY-20261117.md).

## Nhãn dùng chung của công cụ ảnh —18/11/2026

Nhóm 33 dòng trước đã lên web qua PR759: cả hai job CI44089896015 đạt,
deploy44092746398 thành công, runtimece40bf40; ba dịch vụ/health và năm
tệp giao diện công khai khớp. Receipt PR6949503144, Issue6948335094.

Ứng viên tiếp theo thay đúng 21 hàng chữ có sẵn VI/EN/ZH về kho tệp,
chọn ảnh, lưu/tải/chuyển tiếp và phản hồi tải dữ liệu; giữ khóa, điều kiện
và chức năng. Chỉ màn Đổi kích thước ảnh bỏ hai cụm gồm ba nhãn kỹ thuật
trong trạng thái chưa mở/đang tải/tải lỗi; lỗi thật và nút thử lại vẫn còn,
không thêm khung thay thế.

Hai proposal Antigravity độc lập được đối chiếu chung một lượt. Một lượt
85 ca có 76 đạt và chín lỗi phép đo do vùng hero-actions rỗng có sẵn;
chỉ chín ca sau sửa phép đo đạt. Hai comparator nguồn bổ sung đạt sau khi
sửa cách sắp neo ở đúng mảng chứa khóa trùng. 304 ca liên quan đạt trong
một lượt riêng. Đây không phải một lượt toàn bộ 391 ca cùng xanh.
149 tệp ứng dụng được bảo vệ và toàn bộ Python giữ nguyên; ứng dụng chỉ
đổi i18n và hai dòng renderer đã được worker trả.

Không suy kết quả nguồn thành PNG thật, toàn ứng dụng sạch chữ, signed UI,
thiết bị thật, Safari hoặc chuyển động đã đạt. Phiên đối chiếu receiver
Web–Bot chỉ dùng nguồn công khai, không thay Bot/engine hoặc gọi tạo giọng.
[Phiên kiểm tra](../KIEM-THU/PHIEN-IMAGE-SHARED-PLAIN-COPY-20261118.md).

## Chiều cao ô nhập Đổi kích thước ảnh —18/11/2026

PR760 đã giao runtime4180d4e2: nhãn chung và bỏ hai cụm kỹ thuật Resize.
Ứng viên tiếp theo chỉ thêm một rule riêng form Resize, giữ ô chọn kích
thước cao tự nhiên dù vùng chọn ảnh có tìm kiếm. Chrome12 tổ hợp đạt;
native6 ca VI/EN/ZH375sáng/1440tối đo30control44–44,5px. Chọn ảnh,
1080×1920/Tab/options/giới hạn giữ,không submit.150 nguồn ứng dụng khác
khớp BASE,22 tiến trình QA đã dừng,còn0. Không sửa engine/auth/tiền.
Phát hành mới phải đối chiếu CI/runtime/assets riêng;không nhận PNG cuối
hoặc toàn UI/motion đã xong.
[Bằng chứng](../docs/reports/image-resize-control-height-20261118.md).

## Tiêu đề Nén PDF —18/11/2026

Resizeheight đã giaoPR761:CI44156742967/deploy44160017763 đạt,
runtime560377ad,3dịchvụ/health/5assetsexact. Khôngtriểnkhailạiphầnđãđạt.
ỨngviênNénPDFdùnglạiproposalworker5addition,đúngtiêuđề/môtảVI/EN/ZH
từtảiđầuđếnheader/hero.22renderer/3HTMLResponse/12neighborPythonđạt;
127sourceassertionsđạt,chỉ1QAreaderđượcsửa/chạylạivàđạt.
Khôngđổiform/nguồntệp/quyền/xửlýPDF,148nguồnkhácgiữ. Nativefullshell/
CI/pháthànhcònriêng;6ChromefixturekhôngchứngminhPDFcuốihoặcproductionUI.
[Báo cáo](../docs/reports/pdf-compress-meta-20261118.md).

Fullshellnative6READYđãđạtfirstHTML/header/hero/chọnPDF/Tab,nosubmit.
12h2hiệnđúngmàusáng/tối,khôngsửaCSStheofixturethiếushell.
Fresh3register/3login/12metadata/noassetbytes,schema/coredata/source/
bindinggiữ,22ownedprocessdừngcòn0. CI/runtimecủaNénPDFvẫnchốt riêng.

## Thông báo Ảnh thành PDF —18/11/2026

Nén PDF đã giao PR762, CI44239130889 và deploy44241082812 đạt;
runtime6c8e2b227ba635d81dc713f6c25c77d260002e61, năm tệp giao diện
khớp từng byte, ba dịch vụ hoạt động. Không để phần đã giao ở trạng thái chờ.

Ứng viên tiếp theo chỉ đổi một return của renderImageToPdf khi quyền xem
false: dùng hai khóa VI/EN/ZH sẵn có và bỏ ba nhãn kỹ thuật. Không mở form
khi quyền bị từ chối. Form sẵn sàng, tám trường ảnh, thao tác, nguồn và dữ liệu
khách giữ nguyên toàn bộ HTML/context trong kiểm tra ba ngôn ngữ.
150 tệp ứng dụng khác khớp BASE. Một lượt native mới: sáu trang guarded
VI/EN/ZH375sáng/1440tối, trạng thái thật từ server QA tạm đã tắt công cụ;
không giả phản hồi. Không tràn, lỗi trang, thông báo thừa hoặc mạng ngoài.
22 tiến trình sở hữu dừng, còn0; schema/dữ liệu nghiệp vụ/audit đăng ký giữ,
chỉ thêm đúng ba bản ghi đăng nhập QA. Không tạo PDF hoặc gọi dịch vụ trả phí.

Đã quan sát riêng phần tiêu đề/mô tả ngoài thông báo còn sai ngôn ngữ và có
chữ kỹ thuật. Đưa vào phiếu metadata tiếp theo, không nhận cả trang đã sạch.
Không sửa ké metadata vào bản một-return đã khóa. Chưa nhận signed production
UI, PDF đầu ra, thiết bị thật/Safari hoặc motion.
[Báo cáo](../docs/reports/image-to-pdf-guard-20261118.md).

## Hướng dẫn chỉnh ảnh —18/11/2026

Thông báo Ảnh thành PDF đã giao PR763,CI44243641593 vàdeploy44245453666
đạt;runtime39a3fb9e/5tệp giao diện exact/3dịch vụ hoạt động,receipt6969883472.

Ứng viên kế tiếp chỉ đổi sáu dòng i18n/18giá trị VI/EN/ZH ở hướng dẫn
Chỉnh ảnh: cách chọn ảnh/chỉnh thông số/lưu PNG, thứ tự điều chỉnh, giới hạn
phóng ảnh và cách tải. Không còn giải thích ID/thuật toán/băm/phiên/cache
trong đúng sáu đoạn này. Không thêm khóa hoặc đổi renderer/engine.
Bốn thông số, PNG, tệp gốc, tối đa2lần/4096điểm ảnh mỗi cạnh/16triệu điểm
ảnh và cảnh báo không thêm chi tiết vẫn giữ rõ nghĩa. Không thay form,
quyền, nguồn/dữ liệu khách hoặc150tệp ứng dụng khác.

BASE12ca8PASS/4copyRED;candidate12PASS,nhóm17tệp385PASS cùng một lượt,
không lỗi mới. Full HTML/context ngoài sáu đoạn trên3locale×8state giữ;
unknown/tên riêng/nội dung khách không bị dịch. Native/CI/delivery của
phần này chốt riêng; không nhận PNG cuối hoặc toàn locale đã sạch.
[Báo cáo](../docs/reports/image-enhance-help-20261118.md).

NativeR2 của sáu body đã được xem sau cuộn thật:6view/36paintwitness/
24screens, ba raw vùngVI/EN/ZH kiểm đủ sáu vị trí. Actualread-only,
không thực thi ảnh;0overflow/errors/egress,old3registeraudit+3login/
schema/coredata/source151 giữ,22ownedstopped0. R1ảnh chưa cuộn không
được nhận UI, giữ lịch sử;không sửa app hoặc chạy lại397Nodeca.
Hero ngoài sáu đoạn vẫn có tiếng Anh/kỹ thuật và nhãn bước sáng quá nhạt;
đó là gap riêng cần sửa,không coi toàn trang/AX đã đạt.

## Tiêu đề Ảnh thành PDF —18/11/2026

Sáu hướng dẫn Chỉnh ảnh đã giao PR764/CI44250426132/deploy44252326794,
runtimec584e4f8/3dịchvụ/health/5assetsexact,receipt6970832913.
Ứng viên tiếp theo chỉ thêm tiêu đề/mô tả cho /documents/image-to-pdf
trong shell lần tải đầu và helper giao diện,hai khóa/sáu giá trị VI/EN/ZH.
Không đổi form,quyền,tám ảnh nguồn hoặc thông báo guard đã giao trước.
Ba appfile đổi đúng năm addition,148tệp khác giữ.

BASE22Node7PASS15metadataRED và3HTMLResponseRED; ứng viên
22metadata+2source tests đạt trong nhóm399PASS/mộtQAreaderfail,
chỉ tệp reader Compress được chỉnh/chạy lại22PASS.18Pythonfirstpaint/
neighbor đạt. Không chạy lại399ca hoặc sửa app để qua kiểm.
Native/CI/delivery vẫn riêng; không nhận PDF cuối hoặc toàn trang đã sạch.
[Báo cáo](../docs/reports/image-to-pdf-meta-20261118.md).

Native6actualguardedđạt title/description/bootstrap/header/hero đúng
VI/EN/ZH375sáng/1440tối,24witnesssaucuộn/ancestorpaint và18shots;
Rootxem ba rawảnh.0form/chips/ô rỗng/overflow/errors/egress,
oldauditexact+3login/schema/coredata/source151/bindinggiữ,
22ownedstopped0. Đây là metadata/guarded,khôngnativeREADY/PDFcuối.

## Tiêu đề Chỉnh ảnh —18/11/2026

Ảnh thành PDF đã giao PR765,CI44255182929/deploy44256934807 đạt;
runtimeb9815725/3dịch vụ hoạt động/5tệp giao diện khớp từng byte,
Issue689 receipt6971500533 và PRreceipt6971984449 đã đọc lại khớp.

Ứng viên kế tiếp chỉ thêm tiêu đề/mô tả riêng cho /image/edit từ lần
tải đầu đến thanh điều hướng và đầu trang. VI:Chỉnh ảnh;EN:Edit images;
ZH:调整图像. Mô tả nói chọn ảnh đã lưu,chỉnh màu/độ nét,tải PNG và
giữ tệp gốc. Năm addition/ba tệp,148tệp ứng dụng khác giữ nguyên.
Không đổi sáu hướng dẫn đã giao,biểu mẫu,quyền,nguồn ảnh hoặc xử lý.

BASE7NodePASS/15metadataRED và3HTMLResponseRED. Ứng viên423Node
liên quan và30Python đạt,không lỗi mới. QA chỉ đảo hữu hạn đúng
addition mới ở biên so sánh lịch sử;renderer dùng toàn nguồn thật.
Native/CI/delivery là bằng chứng riêng;không suy PNG cuối hoặc toàn
ngôn ngữ/khả năng tiếp cận/chuyển động đã xong.
[Báo cáo](../docs/reports/image-enhance-meta-20261118.md).

NativeR2 mới:6readonlyviews/54paintwitness/18shots,firstHTTP/header/hero
đúng;giữ sáuhelp/form/options/rights/source,0errors/egress/overflow,
oldregisterauditexact+3login/schema/core/source151giữ,22ownedstopped0.
R1startupchưađếnapp,3ownedstopped0;samecodeR2đạt,khôngsửaapp.
Tiêu đề/nội dung kỹ thuật khác ngoài hai node metadata vẫn thuộc
checklist tổng;không coi toàn trang đã sạch.

## Màu chữ hướng dẫn Chỉnh ảnh —18/11/2026

Tên/mô tả Chỉnh ảnh đã giao PR766/CI44263659873bothSUCCESS/
deploy44283897180SUCCESS,runtimec1fdd4bf35c8563d8dd15dc27619022d3e1b7350;
3dịchvụ/health/5publicassetsbyteexact,Issue6972711440/PR6975682890.

Mục kế tiếp chỉ thêm một rule CSS cho sáu nút chữ của ba bước ở giao
diện sáng. BASEactualfullserverVI/EN/ZH375light có18màu nhạt khác token
chữ chuẩn;dark3views giữ làm comparator. Không thay chữ,phông,kích
thước,form,quyền hoặc xử lý ảnh.150tệp ứng dụng khác giữ nguyên.
NativeGREEN/affectedchecks/phát hành là cổng riêng;không coi đồng nhất
màu token là bằng chứng toàn bộ khả năng tiếp cận đã đạt.
[Báo cáo](../docs/reports/image-enhance-step-color-20261118.md).

Ứng viên đã đoGREEN6views:18nút sáng khớp token,18nút tối giữ nguyên;
text/font/documentgeometry/listlayout/form/rights exact.357Node đạt.
54metadatahelp+36stepwitness/24shots,RootxemVIENZHraw;0errors/egress/
overflow,audit/schema/core/source151giữ,22ownedstopped0.
CI/merge/deploy/runtime/assets/receipt vẫn chốt riêng trước mục tiếp theo.

## Nhãn lựa chọn đổi kích thước —18/11/2026

Màu chữ Chỉnh ảnh đã giao PR767/CI44288326900bothSUCCESS/
deploy44290989110SUCCESS,runtime979b80d22a90368ec97547937e219ccbd3a02deb,
3dịchvụ/health/5assetsbyteexact,Issue6976220745/PR6976710710readbackexact.

Mục tiếp theo chỉ thay tokencustom trong phụ đề kết quả và lịch sử:
VI Tùy chỉnh,EN Custom,ZH 自定义,qua khóa dịch sẵn có.
Custom/rỗng/thiếu được dịch;chín tỷ lệ và unknown/customertext giữ.
BASE8tests4PASS4RED chỉ ra đúng lỗi;150tệp ứng dụng ngoàiportal giữ.
Không đổi dữ liệu ảnh/quyền/form/engine hoặc tạo PNG trong kiểm tra.
VIouter"Đổi canvas" và các chữ dư khác vẫn là mục riêng,chưa nhận
toàn trang đã sạch. Native/CI/delivery của ứng viên chốt riêng.
[Báo cáo](../docs/reports/image-resize-subtitle-20261118.md).

Ứng viên8RSC+2source đạt trong nhóm24tệp436NodePASS,0FAIL;
localeVM/controls/context/ratios/customer/nonResize/downloads giữ.
Không chạy lại nhóm đã đạt;native và phát hành vẫn riêng.

Nativephát hiện phụ đề bị rulecũnowrap/ellipsis cắt ở375px dù nhãn
đãdịchđúng. Chưa phát hành parent. Phụlục chỉ thêm1CSSrule cho
phụđềthẻResize/history xuốngdòng;chữ/phông/chiềurộng/quyền/dữliệugiữ,
chiềucaophụđề/thẻ tăngtựnhiênđượcchấpnhận.
AntigravityR1trảexact,combined2appfiles149protected;
nhómCSSaffected56PASS,khôngrerun436.

Nghiệm thu cuối R5 đạt12màn ba ngôn ngữ,hai cỡ màn hình,hai trang;
48phụ đề đọc đủ/48ảnh thẻ,không tràn ngang/lỗi. R4 chờ sai danh sách
không dùng ởHistory;chỉ sửa hai điều kiện kiểm tra,không đổi ứng dụng.
Audit cũ+3login/schema/core/source151giữ;28tiến trình sở hữu dừng về0.
CI/delivery/signedproduction/finalPNG vẫn có cổng và bằng chứng riêng.

## Sáu tiêu đề Chỉnh ảnh —18/11/2026

Nhãn lựa chọn và phụ đề Đổi kích thước đã giaoPR768,runtimebe8015ad,
CI44301447174bothSUCCESS/deploy44304009103SUCCESS62s/treeeq/
3servicesactive-running/health/5assetsbyteexact,
Issue6978177942/PR6978598883readbackexact.

Ứng viên tiếp theo chỉ đổi sáu tiêu đề hướng dẫn Chỉnh ảnh thành câu chữ
dễ hiểu trongVI/EN/ZH. Sáu đoạn hướng dẫn và biểu mẫu/quyền giữ nguyên.
BASE21tests7RED14PASS đã đo;ứng viên đúng6rowi18n/150appfilesbảo vệ.
Các mục đang chờ kiểm tra và phát hành không được coi là đã chạy ngoài web.
[Báo cáo](../docs/reports/image-enhance-headings-20261118.md).

Ứng viên54filegroup1525PASS/1oldreaderPDFBASE-equivalentFAIL;
chỉsửareaderbằngexistingfinitehelper,giữmọiassertion,4PASS.
NativeR2đủ6views/54metadatahelp+36headingwitness/18shots,
0errors/egress/overflow,audit/schema/core/source151held,22ownedstopped0.
RootxemVIENZHraw;R1edge-scrollhitFAIL giữ lịch sử,khôngworkerfault.
Không nhận toàntrang hết chữ kỹ thuật hoặc menu mobile đã gọn;
CI/merge/deploy/runtime/assets vẫn chốt riêng.

## Đổi kích thước — nhãn thẻ kết quả, 18/11/2026

Đơn vị này chỉ đổi hai nhãn cố định trong phụ đề thẻ và ô loại thao tác
ở Lịch sử ảnh: VI “Đổi kích thước”, EN “Image resize”, ZH “调整尺寸”.
Tham số do khách chọn, tên ảnh, quyền, trạng thái, tải xuống và dữ liệu
không thay đổi. Không thay thế chữ trùng trong nội dung của khách.

BASE 14 ca có 7 RED/7 PASS. Ứng viên 59 tệp đạt 1566 PASS/0 FAIL.
Native cô lập 12 màn/48 phụ đề/48 ảnh giữ metadata, biểu mẫu và quyền;
0 lỗi/egress, audit/schema/core/source giữ, 28 tiến trình dừng về0.
Đây là kiểm tra đọc metadata thao tác thất bại, không chứng minh ảnh
đã được xử lý. Phát hành/runtime/signed UI được chốt riêng trên Issue689.
[Báo cáo](../docs/reports/image-resize-result-label-20261118.md).

## Chỉnh ảnh — ứng viên19/11/2026

PDF đã giao PR774/runtimef8932643/CI44487050618/deploy44489322829 và receipt.
Ứng viên Chỉnh ảnh làm dễ hiểu20dòng chữ,bỏ khung giải thích dư,giữ kho tệp
trong chân form,thu gọn bốn lựa chọn điện thoại≥44px. Giữ tám trường,quyền,
mã/giátrị,Tùy chỉnh,lịch sử và bản gốc;không đổi xử lý hoặc tự hứa đầu ra AI.
Physical14/source14/native24view48PNG48mobilelinks44px/45owned0 đã đo.
Hồi quy/review/phát hành còn chốt;chưa nhận ứng viên chạy production.
[Báo cáo](../docs/reports/image-edit-customer-copy-20261119.md).

## Hai công cụ PDF — ứng viên ngày19/11/2026

PR773 đã giao runtime513557a9, CI44466426934/deploy44468185148 và receipt
khép trước đợt này. Ứng viên PDF chỉ bỏ lời giải thích nội bộ cuối Nén PDF,
dịch tám trường Ảnh thành PDF, bỏ intro/khung bên/thông báo dư và giữ kho tệp
ở chân biểu mẫu. Tám vị trí, ô đầu bắt buộc, quyền, hành động, lịch sử giữ.
15khóa đủVI/EN/ZH; không đổi xử lý tệp hoặc dữ liệu khách.

Physical14/source11PASS; regression285giữ+1430unexecuted+19retestPASS.
Hai route candidate48view/96PNG/192nhãn đã kiểm,87owned0; hai timeout khởi
động QA giữ riêng, không thay ứng dụng. Chưa PR/merge/deploy cho ứng viên.
Không lấy HTTP200 hoặc ảnh sẵn sàng làm
bằng chứng đã tạoPDF. [Báo cáo](../docs/reports/pdf-utilities-customer-copy-20261119.md).

## Lịch sử ảnh — thông báo trạng thái, 19/11/2026

Ứng viên chỉ đổi tiêu đề/nội dung khi chưa mở được, đang tải và tải lỗi,
đủVI/EN/ZH;giữ nhánh quyền,nút thử lại,nhãn phụ và dữ liệu sẵn sàng.
BASE21ca13RED/8PASS;nhóm ứng viên61tệp1590PASS/0FAIL.
Nguồn151tệpđúng6dòngi18n/150tệpbảo vệ.

Ứng dụng đã có3lượt tự thử lại GET. Một lần ngắt có thể tự hồi phục;
bài kiểm tra lỗi phải đi hết4lượt đọc trước khi quan sát lỗi và bấm thử lại.
Không thay chính sách đang chạy để ép bài kiểm tra đạt.
Native/CI/delivery/signed UI được chốt riêng trên Issue689.
[Báo cáo](../docs/reports/image-history-state-copy-20261118.md).

## Thiết kế ảnh — phản hồi khi đọc dữ liệu, 22/11/2026

PR #795 đã được đưa lên máy chủ ở bản `ef3643d84c269aa2a07e411debe400a44f72d8e6`;
CI `45016469214`, triển khai `45018698084` và biên nhận Issue #689
`7078655659`. Trạng thái giao diện sau đăng nhập trên production chưa được
kiểm tra trong phiên này.

Ứng viên kế tiếp chỉ thay thông báo làm mới, lọc, xóa lọc và chuyển trang:
thành công chỉ được thông báo khi lượt đọc hiện tại đã sẵn sàng; lỗi tải
hiện thông báo lỗi; phản hồi cũ sau đổi trang, đăng xuất hoặc lượt mới không
báo thành công. Danh sách rỗng vẫn là kết quả tải thành công. Nội dung có
Việt, Anh và Trung; không đổi API, quyền, ví hay nhà cung cấp.
Đợt phản hồi đọc đã triển khai qua PR #796, bản
`e177ce5f5791fd22e517d95706331051223e0ccb`; CI `45020605349`, triển khai
`45022495547`, biên nhận Issue #689 `7079165752`. VPS đúng bản, ba dịch vụ
hoạt động và năm tệp công khai cùng năm bản có phiên bản khớp nguồn.
Giao diện production sau đăng nhập chưa được quan sát.

## Thiết kế ảnh — trạng thái chờ và nội dung đang sửa, 22/11/2026

Ứng viên hiện tại hiển thị trạng thái chờ có thông báo hỗ trợ trình đọc màn
hình khi mở chi tiết; không hiển thị thông tin bảng trước trong lúc mở bảng
khác. Tiêu đề chờ ở giao diện sáng đã đo tăng từ 1,046:1 lên 12,352:1;
giao diện tối giữ 13,903:1.

Khi dữ liệu cùng trang được cập nhật mà phiên, mã biểu mẫu và phiên bản
không đổi, nội dung đang gõ được giữ riêng cho sửa bảng, tạo phương án và
từng phương án đang sửa. Lựa chọn bị xóa hoặc vô hiệu không được khôi phục.
Nội dung chỉ nằm trong lần vẽ lại hiện tại; không đưa vào bộ nhớ bền vững.
Khi phiên hoặc phiên bản thay đổi, dữ liệu máy chủ có hiệu lực; ứng viên
không tự gán phiên bản mới cho nội dung cũ.

Mất nội dung sau lỗi đọc làm biến mất biểu mẫu, khi rời trang hoặc đổi phiên
bản vẫn cần giải pháp riêng. Các trường hợp này còn mở trên Issue #689;
không coi toàn bộ cơ chế bản nháp đã hoàn tất.

Đợt màn chờ và giữ nội dung cùng phiên bản đã triển khai qua PR #797,
runtime `d165bad407a51a8cf6339b019a073f8a1a1eb37a`, CI `45045044485`,
deploy `45047560707`; biên nhận Issue #689 `7082628798`. VPS nguồn sạch,
ba dịch vụ active và 5+5 tệp giao diện khớp byte. Các giới hạn bản nháp
đã nêu vẫn còn mở.

## Thiết kế ảnh — chữ trên trang và biểu mẫu, 23/11/2026

Đợt PR #798 dịch tiêu đề, mô tả và đường dẫn của chi tiết ảnh; làm
dễ hiểu 24 câu thư viện và chín trường phương án ở Việt/Anh/Trung. Tên,
nội dung khách, giá trị lựa chọn và giới hạn biểu mẫu giữ nguyên. Hướng
dẫn vẫn nêu các loại ngoài Tạo mới cần ảnh gốc. Màu tiêu đề thẻ sáng dùng
màu chữ hiện có để đọc rõ; giao diện tối và kích thước giữ nguyên.

Đã kiểm nguồn đúng 32 record trong ba tệp giao diện; 24 màn Chrome với
dữ liệu giả, 32 mẫu màu và hai ca gõ toàn bộ trường sau đổi nhãn đạt.
Hồi quy 171 tệp/5.202 ca đạt; câu hướng dẫn thư viện sau review được rút
gọn, không hứa giữ lựa chọn chưa lưu vắng khỏi kết quả tìm mới. 48 ca
ảnh hưởng sau câu sửa đạt, gồm 30 trạng thái thư viện; Python bổ sung
155/155 và màu 90/90. Bằng chứng triển khai được ghi ngay dưới. Chữ lỗi thao tác, metadata
Studio gốc và locale toàn ứng dụng chưa được xác nhận hoàn tất.

PR #798 đã triển khai, runtime `3d21e950fb8e676ffd0b8c945a5ff6d9c8425736`,
CI45050895504 và deploy45053284830 thành công. Nguồn VPS sạch, ba dịch
vụ active, health và5+5tệp đúng; receipt689/7083404719 đã đọc lại.

## Thiết kế ảnh — tiêu đề gốc và chữ thẻ, 23/11/2026

Ứng viên tiếp theo đổi tiêu đề/mô tả gốc thành chữ đúng Việt/Anh/Trung;
nhãn phân trang dùng tên Kho tệp, không đổi key hoặc cách tìm/chọn.
Hai key thêm/bốn hàng đổi,7recordmetadata; tên khách và trường giữ nguyên.

Ảnh thực tế phát hiện tiêu đề thẻ gốc trắng trên nền sáng, có18/36 mẫu
dưới4,5:1. Một rule màu sáng hiện có được mở rộng thêm đúng hai layout
gốc; token màu, độ đặc hiệu, kích thước/nền và tối không đổi. Sau sửa36/
36mẫu đạt, thấp nhất12,352:1. Tổng ứng dụng đợt này8record/3tệp.

Metadata12 màn Chrome và99ca Node ghép đạt; Python245 và lượt kiểm lại
90màu là cùng tập, không cộng lặp. Giao diện signed production, chữ nhỏ/
kicker ngoài phạm vi đo, validation/phản hồi, vòng đời bản nháp và motion
vẫn cần kiểm riêng. Ứng viên này chưa có biên nhận triển khai.

Các thẻ liên kết đến hai không gian ở danh mục ảnh cũng dùng title/
description chung. Đã kiểm raw renderer ba locale, controls giữ nguyên.
CI đầu có6 so sánh lịch sử chưa cập nhật nguồn i18n, đã sửa riêng bộ đọc
test và kiểm147/147 đạt; không thay tám app records vì lỗi comparator.

PR #799 đã triển khai tại5a95e48c9df922cc19a4bd83dfef46f2d85c04d2.
CI45129027195 hai job đạt, deploy45132203233; VPS sạch/ba dịch vụ/health/
5+5assets đúng. Biên nhận689/7094535782 đã đọc lại. Các câu “ứng viên/
chưa triển khai” phía trên là trạng thái trước phát hành, không phải hiện tại.

## Thiết kế ảnh — thông báo nhập liệu, 23/11/2026

Ứng viên kế tiếp chỉ đổi câu báo đầu vào chưa hợp lệ: Việt ra Việt,
Anh ra Anh, Trung ra Trung. Không đổi nội dung được chấp nhận, chuẩn hóa,
giới hạn, dữ liệu gửi hoặc nội dung do khách nhập.25 nhãn trường cố định
được dịch chỉ khi báo lỗi; nhãn không biết giữ nguyên. Cảnh báo đường
dẫn chỉ yêu cầu bỏ đường dẫn, không hướng người dùng ô nhập chữ sang
một lựa chọn ảnh không có thật.

Đúng30record/2tệp ứng dụng,51key thêm.213 ca mới và391 ca gộp ảnh hưởng
đạt;12 màn375/1440 ba ngôn ngữ chạy renderer/hàm kiểm tra/nhánh hành động/
toast thật với dữ liệu giả, không gọi mạng hoặc ghi dữ liệu. Không dùng
bằng chứng này để nhận full bootstrap/auth/API/production đã hoạt động.
Ảnh Composer còn nhãn cũ pha Anh như “prompt/key visual/landing page”;
đã giữ trong phần rà locale kế tiếp, không nhận toàn ứng dụng hết chữ Anh.
Toàn goal và motion cuối vẫn mở.

PR #800 đã triển khai ngày 25/11/2026. HEAD được CI kiểm là
`9318a199fb5639c33452f51a04ec176b90ed1337`; merge/runtime
`a8cf07490448548a2a1be6800fb7e146abeac726`, hai tree khớp nhau.
CI `45551291541` gồm hai job đạt, deploy `45553790822` thành công.
VPS đúng bản, nguồn theo dõi sạch, ba dịch vụ hoạt động, nội dung health
đúng và năm tệp trực tiếp cùng năm bản có phiên bản khớp byte.
Biên nhận Issue #689 `7153868208` đã được đọc lại đúng.
Giao diện production sau đăng nhập vẫn chưa được quan sát.

## Công cụ miễn phí — màu chữ và nền, 25/11/2026

Ứng viên sửa đúng màu, không thay tính năng hoặc nội dung. Tab, tiêu đề,
nhãn, ô nhập, nút đang bật, sáu số liệu văn bản và khung xem QR dùng cặp
nền/chữ đọc được ở giao diện sáng và tối. Nền ảnh QR bên trong giữ trắng;
không đổi thông tin chuyển khoản, giá trị nhập, phép tính hoặc cách tạo QR.

Đúng chín record trong hai tệp UI. Chrome kiểm tám view ở
360/375/768/1440, sáng/tối, 32 trạng thái tab: 640/640 mẫu chữ đạt 4,5:1,
thấp nhất 5,4733. Hai mươi view thân công cụ ban đầu có 278 mẫu chữ đang
bật đo được đều đạt, thấp nhất 5,0505. Tám phần tử vô hiệu giữ nguyên;
bốn mẫu không đo chắc chắn thuộc nhóm vô hiệu, không được nhận PASS.
Vòng focus-visible khi đi bằng bàn phím đạt trên tám view, thấp nhất
11,7725:1. Không cộng số mẫu thành số phần tử duy nhất hoặc toàn ứng dụng.

Nhóm ảnh hưởng 398 test đạt; Python có hai nhóm 9 và 142 test đạt,
không cộng lặp. Lượt hồi quy lớn đầu quá 600 giây nên giữ là chưa đạt;
lượt tiếp theo ghi riêng từng tệp, chưa dùng kết quả chưa xong để phát hành.
Không gọi mạng hoặc tạo QR khi kiểm; form, hình học, font, điều khiển và
độ mờ vô hiệu được đối chiếu cùng ngữ cảnh. Chưa kiểm full-bootstrap,
Safari, thiết bị thật hoặc giao diện production sau đăng nhập.
Đợt màu chưa có bằng chứng CI/triển khai riêng tại thời điểm ghi mục này.

Hồi quy cuối đã giải quyết đủ 168 tệp chọn: 4.748 lượt đạt. Cộng nhóm
ảnh hưởng thành 176 tệp chọn/5.146 lượt, 4.936 ca duy nhất theo file/name;
các ca import lặp chỉ tính một. Ba tệp chạy nặng đạt riêng 14/88/354,
không thay assertion hay ứng dụng. Đây là kết quả ghép các lượt đã
thành công, không phải một lượt full-suite duy nhất. Metadata1/1 đạt và
py_compile app cùng Python thay đổi exit0. Chờ CI và triển khai đợt màu.

Main/VPS đã triển khai PR808 tạifbcbfdf4 trước phát hành màu. Nhánh màu
kế thừa bản đó, giữ chín thay đổi màu; nhóm giao nhau sau hòa nhập422
đạt và Pythoninverse3đạt. CI của main mới lỗi bằng chứng nguồn cũ nên
không dùng làm chứng nhận; đợt màu tạo lại bằng chứng và kiểm CI riêng.

Trong lúc chờ, PR810 lên main/VPS tại0a9022ce, cải thiện danh mục và
khối cài tiện ích. Nhánh màu giữ nguyên phần này, không thay chức năng.
27tệp JavaScript/538lượt và Python98/98 đạt sau ghép; ba record QA riêng
giữ mọi thay đổi lạ, không chiếu nguồn dùng để hiển thị. CI45652044355
đạt cho bản63ad906a trước ghép; bản ghép vẫn cần CI và triển khai riêng.

Biên nhận cuối của đợt màu: PR #809 đã được triển khai tại
`6ec003dbf8f80739f5fb93ff7bd1d7cc703c6792`; CI `45662670051`,
deploy `45667062174`, nguồn VPS sạch, ba dịch vụ hoạt động, health và
5+5 tệp công khai đúng bản. Receipt Issue #689 `7169893110` và PR
`7169894142` đã đọc lại. Các câu chờ ở trên là lịch sử trước phát hành;
giao diện production sau đăng nhập vẫn chưa được chứng minh.

## Soạn mô tả ảnh — đợt nội dung và khả năng đọc, 26/11/2026

Ứng viên trên nền PR809 dùng nhãn Việt/Anh/Trung theo ngôn ngữ giao diện.
Ngôn ngữ của bản mô tả vẫn do người dùng chọn riêng; nội dung tự nhập,
tên riêng và chuỗi do khách cung cấp không bị dịch lại. Bảy trường,
20 giá trị lựa chọn, thứ tự, giới hạn và các quyền hiện có được giữ.
Các ô chỉ số không có dữ liệu và khối giải thích kỹ thuật riêng đã bỏ,
không để lại cột trống. Trường Mục tiêu riêng chỉ hiện khi được chọn,
không gửi khi ẩn; nội dung còn trong ô khi chuyển qua lại.

Thông báo của ba thao tác dùng 15 câu cố định theo đúng ngôn ngữ,
giữ phân biệt đang chờ, lỗi, phản hồi cũ, chưa xác nhận và thành công.
Điểm nối biên nhận giữ các thông tin đã được xác minh, không nới điều
kiện chấp nhận. Ghi chú mới dùng ngôn ngữ của mô tả, tiêu đề và các mục
dễ hiểu; không sửa ghi chú khách đã lưu. Nội dung mô tả, lựa chọn, mã,
quyền sở hữu và cơ chế chống lưu lặp giữ nguyên.

Đúng 39 record gốc và 14 phụ lục đã được đối chiếu, trong năm tệp ứng
dụng. Màu và cỡ chữ chỉ áp dụng riêng màn hình này. Chrome qua HTTP
localhost đã kiểm 48 view: ba ngôn ngữ × sáng/tối × 360/375/768/1440 ×
trống/có kết quả. Có 2.112 mẫu chữ đang bật đo được, thấp nhất 5,4733:1;
placeholder thấp nhất 5,5225:1; 24 quan sát focus bàn phím thấp nhất
5,8601:1, viền 2px. Không lỗi trang, yêu cầu ngoài hoặc tràn ngang.
24 mẫu vô hiệu được báo riêng, không suy thành toàn ứng dụng đạt chuẩn.

Các nhóm đã đo riêng: receipt 150, renderer 258, phản hồi thực 45,
formatter ghi chú 110, nguồn/lịch sử cuối 19, route lân cận 18; không
cộng những nhóm trùng thành tổng ca duy nhất. Builder thật kiểm 26 tổ
hợp, bằng một pytest item; lần kiểm lại fixture/source cuối đạt.
Test HTTP cục bộ hết 300 giây ở ca đầu, 0 ca hoàn tất. Không coi đó
là PASS; CI Ubuntu có cổng API giới hạn tám phút trước khi merge.

Đây là ứng viên, chưa có CI/merge/deploy riêng tại thời điểm ghi mục
này. Full-app auth/draft, giao diện production sau đăng nhập, Safari,
thiết bị thật và motion vẫn là các mục riêng trong checklist.

Biên nhận cuối Composer: PR811 đã triển khai tại
`1a57e62152855b1cff39956d43ad0ccfd5f3d5cb`, CI45762823823 hai job
đạt, APIUbuntu10/10, deploy45765839822. VPS đúngtree/nguồn sạch/
ba dịch vụ/health,5+5assetskhớp; receipt689/7184206269 và
PR811/7184206373 đọc lại. Signed UI vẫn chưa kiểm vì tab về đăng nhập.

## Nhãn tài khoản, âm lượng và tiện ích Chrome — 26/11/2026

Ứng viên kế tiếp chỉ sửa chữ và trình bày đang có. Khi chưa có tên
hiển thị, đầu trang ghi Tài khoản theo ngôn ngữ giao diện; lời chào
dùng bạn/there/您. Tên thật, thứ tự nguồn tên, cách cắt80ký tự và escape
giữ nguyên. Không dùng trạng thái phiên kỹ thuật làm tên người dùng.
Thanh âm lượng ở hai màn giọng đọc dùng nhãn truy cập đã dịch, không
đổi giá trị0–200%,bước10,mặc định100 hoặc trường số gửi đi.

Banner tiện ích dịch ở Phụ đề & Lồng tiếng dùng13nhãn VI/EN/ZH,giữ ba
bước cài/đăng nhập/số dư. Chỉ bỏ link Store sai đích: GET trả301về
trang chủ. Nút tải gói hiện có được giữ,href và filename không đổi.
Gói công khai200ZIP21.873byte,9tệp,CRC toàn bộ hợp lệ,manifestV3;
không cài/chạy tiện ích. Chi tiết cài đặt đóng mặc định, mở bằng
bàn phím; các tên điều khiển Chrome chỉ nằm trong hướng dẫn khi mở.
Không thay logic tài khoản, số dư hoặc mức cước.

Nền/chữ, bước hướng dẫn và nút dùng token riêng trong banner. Ma trận
componentHTTP12view sáng/tối,VI/EN/ZH,375/1440 có168mẫu chữ đo được,
min5,4733:1; focus min4,7429:1 và mọi vùng bấm kiểm≥44px.0lỗi/tràn/
requestngoài; đã mở ảnh375sáng/tối. Không dùng kết quả này để nhận
tiện ích, provider hoặc thanh toán hoạt động.

8record gốc+2amendment do worker trả,3tệp ứng dụng. Hai lỗi lời chào/
paragraphtối là thiếu sót spec đã sửa qua worker,không lỗi codeworker.
Nhóm83observations có76pass/7harnessfail do thiếu dependencydịch trong
test trích renderer; giữassertions, phục hồi56/56.16Pythonhistorical,
compile/syntax/diffđạt; reviewC0/I0/M0. Cổng CI/merge/deploy/runtime/
asset/receipt riêng của ứng viên còn chờ, không nhận đã lên web.

## SubDub trực tiếp — export nhiều worker, 03/12/2026

Runtime trước bản sửa này: Web `80d18067`, Bot `bd17f16f`, worker
`917155b1`; kiểm SSH 02/12/2026 20:27:52 UTC, nguồn sạch và các dịch vụ
active/running/NRestarts=0. Đây không phải bằng chứng nghiệm thu toàn luồng.

Một phiên NASA đã lưu 10 cue cuối trong SQLite nhưng GET SRT/VTT lặp qua
hai worker trả xen kẽ 10 cue và rỗng/header-only. `_get_or_load_session`
ưu tiên cache riêng của tiến trình, nên HTTP 200 không chứng minh export đủ.
Ứng viên chỉ sửa `export_session_subtitles`: đọc snapshot transcript mới từ
SQLite, giữ snapshot RAM nếu có committed sequence mới hơn, không thay đối
tượng session/ingress/counter hoặc ghi lại dữ liệu khi export. Owner được
kiểm ở cả cache và hàng DB. Shared loader, stream, Stop, settlement, giá,
wallet, ASR/dịch/TTS và mọi engine khác giữ nguyên.

Nghiệm thu local: Git BASE nạp nguyên mã trong bộ nhớ cho 8 lỗi export mới,
79 ca còn lại đạt; candidate đạt 107 Python và 13 subtest, 26 Node. Ba cảnh
báo dependency Python được giữ, không hạ assertion/pin cũ. Đây là unit và
contract QA, chưa phải CI/merge/deploy/live. Case và gate phát hành:
`KIEM-THU/PHIEN-RT-EXPORT-MULTIWORKER-20261203.md`.

Lượt Codex Web mới nhất accepted 18:42:11 UTC và disconnect 19:25:46 UTC;
journal ghi reconnectable detach, DB vẫn active. Không suy “active” là
socket còn chạy hoặc tự thêm idle timeout. 43 block settled, 653 bridge
success và 12 cue không đủ chứng minh hoàn tất video/chất lượng/độ trễ.

## SubDub — quan sát tín hiệu thu, ứng viên 04/12/2026

PR858 đã triển khai Web tại `e97cf6aebb06893d661ddbbeb2d60bc884670c02`.
Lượt NASA15065 sau đó có 34 ACK bridge nhưng không có cue dịch. Vì ACK cũng
có thể xác nhận khung im lặng, không dùng số ACK làm bằng chứng dịch thành công.
Nguồn video phát 24,362667 giây; thời lượng capture 138.200ms có cả thời gian
chờ. Nguyên nhân tín hiệu live chưa được xác định.

Ứng viên chỉ thêm bộ đo cục bộ ngay trên khung PCM 3.200 mẫu đang gửi:
RMS, đỉnh, số mẫu khác 0; trạng thái AudioContext và đầu thu. Cập nhật mỗi
500ms, báo mẫu cũ sau 1.500ms, Stop hủy bộ đo. Không có mẫu là chưa đo được,
không phải im lặng; biên độ không chứng minh có lời nói hoặc chọn đúng tab.
Không giữ/gửi thêm âm thanh, ID thiết bị, nội dung hoặc telemetry. ACK ghi
“đã nhận” thay vì “đã xử lý”. Socket mở muộn sau Stop/phiên kế tiếp bị chặn
trước khi tạo graph/bộ đo. Packet, resample, VAD, server, engine/provider,
giọng, giá, ví, xác thực và ENV không đổi.

Đã kiểm 14 ca mới, 43 ca hồi quy client/readiness, 27 ca lịch sử nguồn.
Browser localhost với oscillator tổng hợp ở 390/1280px: RMS 0→2316,7,
không lỗi/tràn/yêu cầu ngoài, Stop đúng. Đây không phải test provider/live.
Phiên Tester: `KIEM-THU/PHIEN-RT-CAPTURE-SIGNAL-20261204.md`.
CI/merge/deploy và xác minh nguồn thu thật là các cổng tiếp theo; goal
chất lượng, độ trễ, âm lượng, phụ đề, giọng và độ bền vẫn chưa hoàn tất.

## SubDub extension — ứng viên hủy tiếng đúng vòng đời,04/12/2026

BASE Webdbfb7b6f, Bot runtime647daeee tại checkpoint đã xác minh. Ứng viên
chưa deploy chỉ đổi offscreen playback: mute/Stop hủy nguồn âm đã xếp lịch
và bỏ decode trễ; callback/socket cũ không phát trong phiên mới. Decode giữ
thứ tự đến; decode lỗi không giữ âm nguồn ở mức duck0.25. Raw PCM/capture,
reconnect/ACK, Stop server, giá/ví, provider/model/voice và engine không đổi.
Stop thất bại vẫn báo thất bại/giữ quyền retry, dù âm cục bộ đã tắt.

Kiểm mã thật: RED9assertionfail/1preservationpass; sau review thêm hai ca RED;
cuối12pass, độc lập12pass. DSP thật của trình duyệt: baseline fail2mute cases,
candidate3pass; mẫu render sau mute bằng0. Đây không phải nghe loa hoặc LIVE.
ZIP cục bộ23423bytes/9entries/CRC PASS, tất cả entry khớp source. Bản cài sẵn
không tự cập nhật; manifest vẫn1.0.0, phải đối chiếu hash/reload side-load.

Tài liệu gốc coi bật/tắt TTS là đủ; thực tế phải hủy cả nguồn đang xếp lịch
và decode chưa xong. Chi tiết và cổng CI/release/extension LIVE:
`docs/reports/SUBDUB_EXTENSION_PLAYBACK_20261204.md`,
`KIEM-THU/PHIEN-RT-EXTENSION-PLAYBACK-20261204.md`.
Resource/backlog64decode quan sát offline vẫn mở; không nhận đã ổn định10phút.

## SubDub — chẩn đoán độ trễ có giới hạn, 05/12/2026

Web đang chạy PR864 tại `8a4fb3ee9850638b80521aca44a43ea1f9e54fa5`.
Lượt NASA đã phát hết 111,319 giây; Owner nghe được giọng Việt nhưng báo
trễ cao. Export thật có 17 cue. Capture 186,148508 giây vượt trần test
180 giây; không nhận LIVE PASS hoặc chất lượng nghĩa đạt 95%.

Ứng viên chỉ bật bộ đo khi URL có `lt_timing=1`; mặc định không tạo bộ đo
hay log. Giới hạn 512 mốc gửi, 128 event, 180.000ms; xuất một JSON console
khi Stop hoặc đạt giới hạn hoạt động. Không mạng/storage mới, âm thanh,
nội dung, URL, tài khoản, session/segment ID hoặc token trong kết quả đo.
Trần thời gian được kiểm khi có hoạt động, không phải timer tự dừng phiên.

Số đo tách mẫu thu/đồng hồ AudioContext, PCM gửi/bufferedAmount, event nhận,
thời gian chờ decode và thời điểm phát theo lịch. Send→receive không phải
độ trễ toàn tuyến; scheduled start không chứng minh loa đã phát. Trần event
có thể bỏ các quan sát sau đó, không dùng thiếu row để suy không có playback.
Không thay scheduling, Stop/mute, packet, provider, engine, ví hay auth.

Kiểm hồi quy client baseline 86 pass; RED riêng 2 pass/3 assertion fail;
candidate 99 pass; reviewer độc lập 13 pass/0 fail. Đây là bằng chứng local,
chưa là CI/deploy hay giảm trễ thật. Giữ mục tiêu caption median≤2s/p95≤4s,
voice median≤4s/p95≤7s. Phiên Tester và các gate còn mở:
`KIEM-THU/PHIEN-RT-LATENCY-TRACE-20261205.md`.

## Danh sách khách hàng — tiếp tục 5b, 10/12/2026

Bản 5a đã phát hành qua PR880, runtime `bf23f517`. Bản 5b đang được
nghiệm thu tại máy: chữ cố định của bộ lọc, bảng, chi tiết, hộp thoại và
thông báo dùng VI/EN/ZH; nội dung khách và thông báo tùy ý từ máy chủ
được giữ nguyên. Mã loại/vai trò giữ trong thuộc tính dữ liệu, nhãn hiển
thị được dịch riêng; không thay quyền hoặc thao tác quản trị.

Rà dựng trang đầy đủ phát hiện bước chuẩn hóa bootstrap bỏ mất dữ liệu
danh sách và trạng thái hộp thoại. Kiểm native tiếp theo thấy danh sách
đứng tải15giây khi không có bridge: initial loader Web-native bị đặt sau
canonical bridge gate. Đã tích hợp điểm gọi native riêng, giữ guard và
loại route khỏi generic hydration để không gọi hai lần. Luồng thật local
cuối12tổ hợp đã có dữ liệu, mở chi tiết và đóng hộp đúng khách;24PNG đã
kiểm. Không dùng generic12màn hình cũ còn loading thay bằng chứng này.
Dòng hero ADMIN ERP đã thay bằng Khách hàng/Customers/客户 tại đúng hai
callsite khách hàng; không đổi hero chung. Node33/Pythonhistory18/API+
module33, partition6 và reviewC0/I0/M0 đạt; phát hành5b còn mở.
Nguồn điều phối và tiêu chí: spec10-12admin-customer-locale-5b, phiên
Tester5b và Issue689/comment7592672437. Chưa phát hành5b tại mốc này.

CI đầu PR881 sau đó phát hiện246ca so sánh state ImageComposer sai do
3trường customer mặc định xuất hiện trên cả trang khác. Worker R2 đang
giới hạn projection đúng familycustomer, giữnguyên test cũ;chưa merge/
deploy. Các số local ở trên không được dùng để bỏ qua hồi quyCI này.

R2sauđó đãgiớihạn3trường đúngcustomer family, khôngđổi biểu thức/guard.
Oldcomposer506/506,target35Node/history18Py/partition6/native12đạt lại;
reviewR2C0/I0/M0. KhôngđổiImageoldtests. CIcủabản sửa/merge/deploy còn mở.
