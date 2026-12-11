# Offline/PWA 5c — bằng chứng phát hành và giới hạn, 11 December 2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=OFFLINE-PWA-CONTINUITY-5C; DEPLOYED_NOTICE_UI_PASS_FULL_OFFLINE_BLOCKED
BASE_SHA=ad6bccf3a5982854bf8a546fb71885428c959a55
BRANCH=codex/offline-pwa-5c
TRACKER=standalone Issue689
HEAD_SHA=6e100b3412cb0973fce439a50bbc797718623c6c

## Mốc phát hành hiện hành — 11/12/2026

PR882 merged2026-12-11T12:09:12Z, merge/runtime
`318c29a9115217ad5db4c8ff7db5ef3cb6940a39`; tested/merged/runtime tree
`892b0fef104c5299dbb65d5e4f205029c72ccbe1` khớp. PRCI48770825445
và mainCI48779674694 SUCCESS4/4; Webdeploy48779736077 SUCCESS.
Receipt chuẩn: Issue689/comment7620347008. SSH sau deploy12:11:15Z
xác nhận trackedsource sạch,10hash khớp,health đúng,Web/Bot/nginx active.
Chỉ Web được restart; không đổi ENV/provider/ví/dữ liệu production.

Đã kiểm độc lập18trang browser/0lỗi và456/456ca authenticated/0fail,
456hash ảnh đúng. Giải mã474PNG hiện hành;96PNG lịch sử không tính làm
bằng chứng giao diện mới. Browser artefact16519806866/digest
`f35291198618eafe47f35f4f71604f8b5fcf01dc650b5a983afdc8f2194799c9`;
authenticated16519688618/digest
`e05c166bd35fb00684890f355297a585622103f7310ba3fd51d140b3cacdbcc4`.
Ma trận cô lập này không thay signed production.

| Tệp public | SHA256 khớp merge |
|---|---|
| offline.js |07907d0b54f4f2c3eb4af98a9beeaefdca60e666bf22d57bf224ea01b17c0bd2|
| offline.html |0ae3e0038565c4ceafd53e8260ec876f50a80b3b0543407f89d100a0753a9a35|
| service-worker.js |2476cd117ff20b9a80673ea9c27f7c426f0d4d730cce59310433f5e04141215b|

Trang thông báo public mở trực tiếp đạt4checkpoint/6PNG giải mã,
VI/EN/ZH×390/1440,0pageerror/overflow,nút44px,tương phản5,4733:1,
bàn phím/pressedstate và fallback`/welcome` đúng.
**Chỉ nghiệm thu trang thông báo; không phải luồng offline production.**
Public status báo `data.flags.pwa_enabled=false`; guard hiện hành gỡ
worker/cache đúng cấu hình. Không tự đổi `WEBAPP_PWA_ENABLED` hoặc guard.
5C-03/06/07 và phần productionoffline của5C-09 vẫn mở.5bAC7 signed
production vẫn NOT_TESTED; quan sát `/legal?lang=en` có tiêu đềVI là
finding cần kiểm lại ở bước6, chưa sửa trong5c.

Các mục trước phát hành dưới đây được giữ làm lịch sử RED/GREEN.
Không chạy lại native/ảnh/ứng dụng không đổi chỉ để tăng số kiểm.

## Kết quả và phạm vi

### Bổ sung sau CI đầu — history integration, 11/12/2026

PR882 HEAD`62a563bd` /run48761370353 kết thúcFAILURE: nhóm(a)FAIL,
nhóm(b)SUCCESS, Verify/AuthenticatedSKIPPED. Không cancel/rerun nhóm(b),
không merge/deploy bản lỗi. Một151sourcepin ở DocumentConvert đọc
`offline.html` hiện tại so với lịch sử cũ; local tái hiện đúng1fail.
Không đổi old151pins, fixture, assertion hoặc revert giao diện để épđạt.

Thêm leaf đối chiếu lịch sử JS/Python chỉ cho hai tệp offline,2records
OLD/NEW lấy cơ học từ proposal đã duyệt. Hook vào đầu helper5b sau hai
typecheck/trước targetguard. Nguồn hiện tại khi kiểm lịch sử khôi phục
đúng BASEad6bccf3; không dùng leaf này trong ứng dụng hoặc newDOMacceptance.
Ứng dụng và native6PNG được khóa, appdelta0 so với HEAD62a563bd.

JS/PyR1 trảSPEC_MISSING vì phiếuRoot thiếu đường dẫn/fullcontext; không
tính codefailure. GóiR1A đầu vượt giới hạn dòng lệnhWindows trước khi
workerstart, không tính codefailure; gói đủ dữ kiện được nén phần trùng,
vẫn có fullsource/fullMAP, trảPATCH_READY. PhiếuCI R1 giữ nguyênkếtquả.
Pythonnewtest353dòng vượt300: worker sửa đúng format thành276dòng,
ASTidentical, không mấtassertion/case/decorator. Đây một lỗi footprint
được worker sửa, không phải tự sửa app hoặc nới test.

Bằng chứng cục bộ:

- JSnewhistory trước hook6pass/3fail→17/17 cùngold5b/4abc.
- Pythonnewhistory trước hook24pass/3fail→46/46 cùngold5b/4abc.
- Nguyên hai tệp DocumentConvert đã lỗi:33/33,exit0.
- Partition6/6, old172commands/4jobs/prerequisites nguyênvẹn.
- Mechanicaltransfer8tệp khớp proposal; appdelta0, oldfixturedelta0.
- Review độc lập đúng nhóm correctionmới:C0/I0/M0,READY_FOR_CI.
- Sourcepinchecks liên quan18kiểm thực sự được chọn trong12tệp đạt.
  Lượt lọc đầu có3filemarker không chọn test; không tính chúng làPASS.
  MediaFixed đã chạy bổ sung đúng4checks; hai tệp Edit/PDF không chứa
  bảng151offlinepin nên không nhậnmarker của chúng là kiểm151đãchạy.
- NewDOMphysical40/40 đạt sau hook; không dùng inverse làm đầu vào.
  Native không chạy lại vì appbyteskhôngđổi.

Audit bổ sung: `reports/audit/offline5c-history-provenance-20261211.json`.
Amendment trướcworker: Issue689/comment7617558628. FreshCI trên correction,
artefact/release/runtime khi đó còn mở; đã chốt riêng ở mốc hiện hành.
Không nhậnCI đầu làPASS.

Chỉ offline.js được thêm logic ưu tiên ngôn ngữ URL và giữ ngữ cảnh thử
lại. offline.html đổi đúng một màu nền nút chọn để chữ trắng dễ đọc.
Giữ staticfallback `/welcome`, tất cả câu chữ, DOM/ARIA/focus và worker/
manifest/auth/backend/sharedUI/motion/ENV/provider/wallet/data.
Thêm một tệp DOM test và một bước CI bắt buộc; cập nhật riêng kỳ vọng
tail của partition, giữ172lệnh cũ/4job/prerequisites/verify/authenticated.

5bPR881 nguồn/CI/deploy đã xác minh. Phụ lục trướcBUILD ở
Issue689/comment7615884001 cho phép public5c độc lập chạy tiếp;
5bAC7 signedproduction vẫn NOT_TESTED và bắt buộc ở bước6. Không bỏ mục
nghiệm thu, không dùng merge/hash/CI để nhận thay output production.

## Worker và review

Bốn phiếu app/domtest/CI/readability: Gemini4HydrogenXHigh, effortxhigh,
CLI hiện có, proposal-only/capsule riêng. Root chuyển đúng từng OLD/NEW/
newfile, không tự viết bản sửa ứng dụng. Không tools/Git/VPS/credentials/
dữ liệu khách trong worker. Bằng chứng nguồn:
`reports/audit/offline5c-worker-provenance-20261211.json`.
Review độc lập một lượt nhóm5tệp hoàn chỉnh: C0/I0/M0, nguồn/native hashes
đối chiếu khớp, CODE_READINESS=READY_FOR_CI; không nhận là đã phát hành.
Không tính lỗi công cụ QA là lỗi Antigravity.

## RED → GREEN và hồi quy

| Lệnh/kiểm | BASE/RED | Nguồn cuối |
|---|---|---|
| Newactual-sourceDOM36tests |10pass/26fail, gồm25matrixfail+parent |36pass/0fail |
| Ba bộ NodePWA cũ |19pass/0fail |19pass/0fail |
| Partition bảo vệCI |6pass; thêm newexpectation trướcworkflow5pass/1fail |6pass/0fail |
| Node tổng hợp5tệp | Không dùng tổng mới làm baseline |61pass/0fail/0skip,exit0 |
| PythonPWA3tệp |17pass/2warning |17pass/2warning,exit0 |
| Nativeactualworker `/legal?lang=en` |vi, retry `/welcome`,exit1 |en,retry `/legal?lang=en`,exit0 trong fullrun |
| Nativebuttoncontrast |3,7442568195:1,44px |5,4732500812:1,44px |
| CI removed/skipnewstep mutants inRAM | Mỗi biến thể phảiFAIL |exit1/fail1 cho từng biến thể |
| Cú pháp | Không có thay đổi Python |app.pycompile vàoffline.jscheck exit0 |

Một lượt Python đầu trong sandbox bị đứng sau10kiểmtra; đã xác định và
dừng đúng hai tiến trình của lượt đó, không nhận PASS. Cùng lệnh ngoài
sandbox17/17. Hai warning Pydantic/Starlette là nền giống nhau.
Hai lượt native đầu dừng tại lỗi harness: asyncwaitpredicate trảPromise
trước khi Bwaiting; sửa công cụ sang predicate đồng bộ, không sửa worker.
Lượt native kế tiếp chốt update/cache rồi RED tại contrast; sau đúng
một màu Antigravity thì toàn native run exit0. Không che lỗi hoặc nới gate.

## Bằng chứng trình duyệt

Chrome159.0.8154.58, Playwright với Chrome cài thật; Browser plugin không
có trong phiên nên dùng đường kiểm này. Server chỉ127.0.0.1 và file static
thật; online HTML là no-store fixture, không phải ứng dụng có đăng nhập.
Actualworker A/B và offline.js/html thật, không giả worker bằngVM.

11record checkpoints;6PNG VI/EN/ZH×390/1440;0pageerror/0tràn ngang;
bàn phím Space/Tab/Enter đổi lựa chọn/pressedstate đúng.17precacheentries,
không cache private/API/POST. Thử lại khi online có networkrequest mới tới
đúng trang public/opaque next. Hai tab Acontrol giữ Bwaiting; đóng tab cuối
Bactive, xóa cacheA nhưng giữcacheB vàsentinel của ứng dụng khác.
Chi tiết/digest ảnh: `reports/audit/offline5c-native-evidence-20261211.json`.
Không nhận những quan sát này là OSinstall, Safari, fullAA hoặc production.

## Ba cổng trước push

1. Tài liệu vận hành hiện hành đã bổ sung mục5c; tình trạng đang chạy5b
   tách riêng với candidate5c. Không kiểm DB/role/tài chính ngoài phạm vi.
2. Đối chiếu chức năng gốc-hiện tại cập nhật trongTAI-LIEU/02; nguồn gốc
   là PWA_ROLLOUT_VERSIONING_CONTRACT. Không hứa mọi chức năng chạyoffline.
3. Phiên Tester độc lập `OFFLINE-PWA-CONTINUITY-5C`, canonicalcases
   OF5C01–09 và Issue689; không tạo Project/Issue trùng hoặc refreshauth.
   Project quyềnread:project đã thiếu ở phiên trước, không giả đã tạo.

PUSH_GATE=READY_AFTER_EXACT_HEAD_PROVENANCE_VERIFY
TESTER_PROJECT_STATUS=READY_LOCAL; RELEASE_CASE_OPEN
OPERATIONS_DOCS_UPDATED=TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md
INITIAL_FEATURE_COMPARISON=TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md
TESTER_SOURCE=KIEM-THU/PHIEN-OFFLINE-PWA-5C-20261211.md

GeneratedTester metadata remeasured286existingpathidentities,4rowschanged
(workflow/canonicalcases/twooperatingdocs); no newpathidentity. Metadata
suite32passed/1deselected on Windows: POSIX0600-only assertion unchanged,
still required on LinuxCI. Twelve required labels and both issueforms
exist; Issue689 isOPEN/readback, no duplicateIssue/Project was created.

Secret keyword scanner on16publicationfiles reported2matches in unchanged
historical lines (canonicalcases and original/currentcomparison). Both
are the descriptive phrase `Bearer` + `separation`, not credential values;
exactline comparison toBASE confirms they are pre-existing. Retain the
scanner's2findings and reviewedfalsepositive classification, never call
the wholefile scan zero. New/changedpublicationcontent is scanned separately.

## Báo cáo trạng thái

FILES_CHANGED=26PRpaths;2appfiles;noadditionalappdeltaafterhistorycorrection
BASELINE_FAILURES=25newmatrixcases+parent;contrast;nooldregressionfailure
BRANCH_FAILURES=0 applicable local tests after final proposals
NEW_FAILURES=0 in comparable old19Node/17Python/6partition
PROTECTED_COMPARATORS=exactworker/manifest/auth/backend/sharedUI/motion;
workflow inverse toBASE and172oldcommands unchanged
PROVIDER_CALLS=0
WALLET_MUTATIONS=0
PRODUCTION_DATA_WRITES=0
DEPLOY=SUCCESS48779736077; noadditionaldeployforthisdocumentation
RUNTIME_SHA=318c29a9115217ad5db4c8ff7db5ef3cb6940a39
LIVE_PASS=STANDALONE_NOTICE_ONLY; INSTALLED_OFFLINE_PRODUCTION=BLOCKED_FLAG_FALSE
BLOCKERS=PWAflagfalse;5bAC7signedproductionnotyetverified
LESSON_CANDIDATE=NONE
WHOLE_GOAL_COMPLETE=false
NEXT=resolve5cflag/evidence→6(including5bAC7)→7a→7bLAST
