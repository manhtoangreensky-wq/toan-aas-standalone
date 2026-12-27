# MAP — TOAN AAS standalone WebApp

## 27/12/2026 — bản sửa bộ kiểm Chrome, chỉ chuẩn bị CI

BASE286af6b2 sau PR907 tài liệu. MainCI52104357143 giữ FAILURE:
3presentation đạt,b1 lỗi dọn profile tạm,Verify/Auth bỏ qua; không retry/deploy.
Chỉ3tệp tests: đóng Chrome do test sở hữu bằng Browser.close/wait trước
fallback;49fake cases qua10tên import vào entry Step6 có sẵn. Workflow,
ứng dụng, auth/backend, dữ liệu và runtime không đổi. Đã kiểm49case trên
module thực/1.26s; entry thu thập52case=3cũ+49mới, không chạy Chrome local.
Review độc lập chỉ READY_FOR_LINUX_CI; rủi ro tiến trình con vẫn mở, không
coi fake pass là Linux cleanup/contrast PASS. Spec/report/Tester27/12 ghi rõ
cổng còn thiếu. Không cài các proposal ứng dụng L23; toàn goal vẫn ACTIVE.

## 27/12/2026 — đối soát tiến độ; toàn goal chưa hoàn thành

PR906 đã merge/deploy tại `f723877fe42e4cdf098f1600a3fe006cab2282a3`;
receipt runtime và ba asset public đã đối soát riêng. Đây là bằng chứng
được giữ, không phải lần chạy lại pipeline. Tiếng Việt đã quan sát18trạng
thái đầu ra; EN/ZH production chưa kiểm đủ, không đóng toàn L23-02/03.
Unicode/nav/font mới chỉ có bản riêng và bằng chứng theo phạm vi, chưa cài
vào bản phát hành. Mốc761px của bộ kiểm CSS đã đo đúng ở cả sáng/tối:
24ô thuộc phạm vi +3ô đối chứng giữ nguyên thuộc tính so với BASE.
Không dùng kết quả này để đóng toàn L23-12, toàn thiết bị hoặc LIVE.
PR905 vừa đọc vẫn OPEN/DRAFT; không bỏ qua cổng cũ để merge.
Xem [báo cáo hiện hành](docs/reports/webapp-current-progress-20261227.md)
và [plan mẹ](docs/superpowers/plans/2026-12-03-webapp-reconciled-uiux-checklist.md).
Các checkpoint24/12 trở về trước bên dưới là lịch sử, không trạng thái hiện tại.

## 24/12/2026 — utility current output, local candidate

SameSPEC `UTILITY-CURRENT-OUTPUT-L23-02-03`, Issue689/comment7996886144.
Exactly3portal.js hunks clear stale JSON/URLdecode output; existing localized
JSON error replaces native exception text. App SHA1edb16c1/4621236B.
No dictionary/route/auth/backend/integration/CSS/motion/provider/wallet change.
Twelve historical input/collection seams plus eight new test/helper/fixture
files retain old pins; RAW current behavior is unprojected.
RAW60GREEN from BASE33P27F; baseline readers41Node/15Py, candidate109Node
plus one retained host-temp error separately resolved by F1PASS,24Py.
Independent static review no open material finding in scope; source/provenance/
CI/release/runtime/scopedLIVE still pending. Native16states held on identical
app bytes, not full-app or production proof. FullgoalOPEN; motionlast.
Spec/report/Tester project dated24/12 govern this candidate; older entries
below are historical checkpoints, not current release status.

## Hiện hành C02 R6/R7 — 19/12/2026

Checkpoint kiểm thử `c8e8bae9bc12dbb677624eeb2a93db2732c18cff`; ứng dụng vẫn `01a31bec…/4621142B`. PR904 còn draft, chưa merge/deploy. Các mục R4/R5 phía dưới là lịch sử; lần CI50475313669 tại1e7 bị b1 vượt45phút, a1/a2/b2 đạt, Verify/Auth bỏ qua. Giữ nguyên lần lỗi50469965869, không chạy lại đến xanh.

Helium Extra R6 thêm memo riêng tối đa hai cặp file/source/result đầy đủ vào helper lịch sử JS, chỉ nhớ inversion đã qua mọi kiểm tra; primitive type guard trước tra cứu, no-op/foreign/error không ghi/đẩy/đổi thứ tự cache. Literal/validator/Python/app/fixtures/172lệnh CI/timeout/shards giữ nguyên. R6 RED0P5F (100lần2180.79ms) →4P1F; R7 sửa riêng phép kiểm quoted-array, cuối target10P0F. Root sửa chức năng0.

Lượt kiểm tra gộp thực tế: shared79Node/66645.7993ms, cùngconsumer59Node/12678.8893ms, entry403Node/124622.6511ms, Pythoncollector19/17.74s, baJSsyntax đều exit0. Entry403=398cũ+5bài mới; các nhóm chồng nhau, không cộng thành coverage. Rà soát nội bộ Codex0finding/0edits/0suites, không gọi là Heliumreview. Áp lực100warm<500ms chỉ chứng minh helper cục bộ, không chứng minh cảCI hết45phút.

Phạm vi29tệp=16source/test+10docs+3metadata; chỉ một test mới làm danh sách portable391→392. Native32states/832observations giữ ởc387/2707 qua HTMLbridge, không đo native mới. FullC01–C14/signed/Admin/hardware/exact701/PWAfalse/24hidle/G3trace/motion7a→7bCUỐI còn mở. Chỉ phát hành khi metadata/provenance đúng HEAD và PRCI6/artifact/mainCI6/Webdeploy/runtime/scopedLIVE đủ bằng chứng.

## Hiện hành C02 R4/R5 — 19/12/2026

Ứng viên cục bộ mới d2fb3006e804f70b1ffc2c3ee17acffd9f9f5d97; PR904 vẫn draft, CI50469965869 tại1f053925 FAILED ở6ca oldlane (cùng6ca lặp4shards, không24ca). Không retry/merge/deploy; mốc27file/2707pin/prepushREADY phía dưới là lịch sử checkpoint cũ, không trạng thái phát hành hiện tại.

HeliumExtra sửa đúng2guard để cờ một nhãn chỉ áp dụng checkbox không bắt buộc, không bị controltextarea/select ưu tiên; solecaller thực không đổi. Finalportal01a31bec47cd6c5019efe81c0de715e8690eeccdac7eabf26060c92fe86157b9/4621142B. FiniteJS/Pyinverse chặn postimage nằm sau comment/string hoặc thêm chữ cùngdòng; oldlane chỉ2import/readseams, mọioldpins/assertions/fixtures giữ. R5 bỏ mandatoryfeatureGit1f khỏi3testfiles, dựng snapshot2707/4621030 từ stablemainBASE382 +3literalpublicđộclập, khônginverseoracle.

R4 targetRED3P2FNode/2P1FPy->GREEN5Node/3Py; sharedgroup79Node/50Py, cùngconsumers59Node/31Py+3deselected đạt. R5 process-localGitguardchỉchoBASE382: trướcNode2P3F/Py3setupERROR->sauNode5/Py3 đạt; finalCIentry398Node/collector19Py và syntax đạt (không cộngthànhcoverage mới). R4shared/consumers giữ trênbyteskhôngđổi, khônggọi freshwholepytestPASS. Rootfunctionalrepair0.

FreshHeliumTester1important4minor2evidencegaps retained; R4 đóng required/hybrid/biêndòng/unusedimport; internalreview thêm1important Gitdurability, R5 đãđóng,0unresolvedsourcefinding. Review nội bộkhônggiảlàHelium. Cumulative28paths=15source/test+10docs+3Webmetadata. Native32states/832observations giữ tạic387/2707, finaloptionalHTML==actualGit1f ởR4 và==stableliteralv1 ởR5; khôngphảilầnnative32state mới. FullC01–C14/signed/Admin/hardware/exact701/PWAfalse/24hidle/G3trace/motion7a->7bLAST giữOPEN.

## C02 nhãn hồ sơ ưu tiên — 19/12/2026, ứng viên cục bộ

PR903 đã delivered tại main382155fb theo receipt giữ (PRCI6/mainCI6, một Webdeploy50459558825, scoped publicLIVE). Không chạy lại pipeline cũ; các đoạn pending publiccaption phía dưới là lịch sử. C02 mới chỉ local tại sourcec38731b2, chưa push/PR/deploy.

Chỉ3record portal.js: strictboolean singleCheckboxLabel opt-in duy nhất is_default trong VoiceStudio; create/detail dùng một nhãn đầy đủ, mọi field khác/attrs/help/payload giữ. Không đổi i18n/CSS/auth/integration/backend/motion. TargetNode5/Py3; sameconsumers59Node/31Py+3deselected đạt sau4oldRAWseams. Native32states/832observations,0dupIDs/overflow; không832tests. InternalTester0finding, không gọi làHeliumreview (dispatch bị chặn). Spec/report/project C02-19/12; provenance/release còn mở. FullC01–C14 active, motionlast.

## Nhãn truy cập công khai — 19/12/2026

PR902 placeholder đã delivered tại main94a theo receipt giữ; pending18/12 bên dưới là lịch sử. Candidate mới chỉ3access.brand.subtitle +1VIrenderfallback trong2appfiles, không đổi kiến trúc/auth/CSS/motion. Node5/Py3GREEN; consumer22Node/Py31P1FsameBASE. FullgoalACTIVE/motionlast. Spec/report/project caption19/12; chưa phát hành candidate.


## C09 public placeholder — 18/12/2026

Current candidate from BASE e896afbb (recoveryPR901 held delivered):
only one public light-theme placeholder rule, existing muted token,
238addedbytes. Before actual4.44677687795311<4.5; native candidate
RGB69,107,119/white >=4.5. Dark/admin/non-public/normal input preserved.
Local Node32/Python14 PASS, consumers153Node PASS; Python191P3F with
same3BASEfailures and no new failures. No auth/function/backend change.
Candidate not yet pushed/deployed/LIVE; source-bound spec/report/project
public-auth-placeholder18/12 govern this entry. Full goal remains ACTIVE.

## Mốc 17/12/2026 — follow-up từ main41166e08, chưa phát hành

- Nhánh `codex/webapp-live-followup-20261217`: chỉ26landingkeys×3locale trong `portal-i18n.js` đổi lời khách hàng, không đổi kiến trúc/renderer/route/auth/backend/motion.
- Helper JS/Py mới đảo hữu hạn78giátrị trong đúngLANDING_MESSAGES cho test lịch sử, giữ byte ngoài khối và các stage cũ; fixture/pin cũ không đổi.
- Target Node19, Node109 phụ thuộc và Python9 liên quan đạt trên helper cuối; native public localhost12tổhợp VI/EN/ZH sáng/tối390/1440 đúng chữ/ngôn ngữ, không tràn ngang. Chưa push/deploy/LIVE bản sửa.
- Review độc lập18/12 chấp nhận scoped prepush/CI,0blocking findings; AC06 vẫnPARTIAL, AC07release/live cònmở. Báo cáo `docs/reports/landing-customer-natural-copy-tester-20261218.md`.
- PR900/CI50201469869:3presentationPASS,b1timeout45min,Verify/Authskip. Cùngspec bổsungmemoJShelper2exactsuccesspairs từAG4XHighR1;target22/consumer109/Python9PASS,khôngđổiapp/CIcommands. CầnnewCI6,khôngcoimicrobenchmarklàđãhếtCIbudget.
- MainCI49853374256/Webdeploy49864385536 của #899 đã SUCCESS. Report17/12 hòa giảiC01–C14/Motion; số34ms cũ là hover/two-frame proxy, không phảiINP; không đóng goal.

## Hiện hành 16/12/2026 — Step 6 Closure Continuation Round 2 (`C09` WCAG 31 tuyến Light/Dark, `.portal-eyebrow`, `C01` & `C06-H1`)

- Nhánh `codex/step6-wcag-c01-h1-closure-20261216` trên BASE `63f1a3a2` (PR `#896` đã live; đối chiếu trực tiếp `https://app.toanaas.vn` phát hiện `.portal-auth-context-kicker` `3.41/3.72 < 4.5` và quét Chrome 31 tuyến Light/Dark phát hiện tương phản thấp trên `/login`, `/register`, `/password-recovery`, `/music`, `/music/upload`, `/video/product`, `/pricing`, `/wallet`, `/wallet/topup`, `/account*`, `/tools`, `/support` + `.portal-hero .portal-eyebrow` `#5eead4`).
- Sửa gọn nhẹ trong khối `STEP6-CLOSURE` của `static/portal/portal-theme.css` bằng token `:root` và `color-mix(in srgb, ...)` (`0` literal `#hex` ngoài `:root`), cập nhật `tests/fixtures/step6-closure-history.json` (`22` records, `BASE e03b9989`, SHA `a8a3ae67...`) + `tests/helpers/step6-closure-historical.{mjs,py}`, và mở rộng `tests/test_step6_c01_c13_closure_chrome_e2e.py` khóa ma trận Light/Dark `1440/390px`, `.portal-eyebrow`, `C01` upload-disabled (`/voice/clone`, `/music/upload`) và `C06-H1` (stale `401 /api/v1/auth/me` sau SPA nav tới `/dashboard`).
- Đo cục bộ sau sửa cuối: `747/747` Node (`54` tệp presentation/historical/shared-contracts với `BOT_ROOT="D:\TOANAAS\bot telegram"`), `958/958` Pytest (`28` tệp historical/theme/motion/Chrome gates + `C01–C13`), `run_browser_verification.py` (`18` PNG, `6/6` hubs, `0` flickers). Blocker thật giữ nguyên (`C08`, `C10`, `C11`, `C06-E1`).

### Mốc trước đó 16/12/2026 — Step 6 Closure Continuation (`C01–C13` Chrome E2E, `C13` `state.song` & `C05` stale `catch`, PR `#896` `63f1a3a2`)

- Nhánh `codex/step6-c01-c14-closure-20261216` trên BASE `0b3e068f` (PR `#895` đã live). Sửa đúng trọng tâm `static/portal/portal.js` (`renderFormCard()` đổi `"state.song"` chưa tồn tại sang `"state.songLyrics"` / `"state.songMelody"` đồng bộ `synchronizeMusicProductForm()`), `static/portal/integration.js` (bổ sung `catch (error) { if (!cueStillCurrent()) return; throw error; }` cho `voice-script-cue-sheet`), mở rộng `tests/fixtures/step6-closure-history.json` (`22` records, `BASE e03b9989`), và gắn Chrome E2E `tests/test_step6_c01_c13_closure_chrome_e2e.py` vào `tests/test_step6_closure_chrome_gates.py` (chạy trong `Step 6 closure regressions`, giữ nguyên `.github/workflows/webapp-quality.yml`).
- Đo cục bộ trước CI: `57/57` Node (`step6-closure-c05-c06-races`, `voice-speed-display-c06`, `voice-speed-preset-locale`), `161/161` Node & `96/96` Py chuỗi lịch sử, `test_step6_c01_c13_closure_chrome_e2e.py` **PASS (34.73s)** (`C01` 7 bước, `C02` 9 viewport `320..1440px` gồm `700/701`, `C03` locale `en/zh/vi` thật + validation, `C04` `14/14` endpoint `200`, `C05` `aria-busy` & nav-away drop, `C06 O1/R1/H2/S1/editedReload`, `4` PNG inspected). Blocker thật giữ nguyên (`C08`, `C10`, `C11`, `C06-E1`).

### Mốc trước đó 15/12/2026 — Step 6 Closure (Batch 1 C05/C06-S2/WCAG/CJK + Batch 2 Motion 7a/7b) đã hợp nhất PR #895 (`0b3e068f`)

- Nhánh `codex/step6-closure-20261215` trên BASE `e03b9989` (PR `#894` đã tích hợp C06 speed display). Sửa 3 file ứng dụng: `static/portal/integration.js` (C05 cue-sheet stale epoch + overlapping `voiceScriptCueBusyDepth`; C06-S2 `workspaceDraftWriteEpoch`/`beginWorkspaceDraftWriteOwnership`/`workspaceDraftWriteIsCurrent`/`pushedProjectRoute`), `static/portal/portal-theme.css` (Light/Dark WCAG contrast + CJK fallback fonts), và `static/portal/portal-motion.js` (Motion 7a `.portal-workspace` scroll fallback listener + bounded reveal fallback).
- Spec & Tests mới: `docs/superpowers/specs/2026-12-15-step6-closure-c05-c06-visual.md`, `tests/step6-closure-historical.test.mjs`, `tests/test_step6_closure_historical.py`, `tests/step6-closure-c05-c06-races.test.mjs`, `tests/test_step6_closure_chrome_gates.py`, `tests/test_step6_motion_7a_7b.py`; adapter lịch sử `tests/fixtures/step6-closure-history.json` (`18` hunks, BASE `e03b9989`).
- Kết quả đo cục bộ: Chrome E2E `test_step6_closure_chrome_gates.py` PASS (`0` runtime errors, `C06 P0/O2/S2` + `C05` stale rehydrate, Light/Dark `0` low-contrast/overflow ở `390/700/701/1440px`, CJK font fallback); Chrome Motion `7a/7b` `test_step6_motion_7a_7b.py` PASS (`CLS 0.0001/0`, `LCP 1096ms/328ms`, `INP 34ms`, `FPS 62`, `longtasks 1/0`, micro `160ms`/`220ms`, reduced-motion clean); `648 Node / 822 Py` explicit presentation + `29 Node / 35 Py` motion PASS.
- Blocker giữ ranh giới (không giả lập): `C08` signed Admin live AC7, `C10` hardware Safari/iPhone/screenreader, `C11` `pwa_enabled=false`, `C06-E1` idle 24h VPS; chờ CI 6/6, merge, Web deploy & live verification.

### Mốc lịch sử trước đó 15/12/2026 — C06 nhãn tốc độ (đã hợp nhất vào `e03b9989`)

- BASE95a78c83/nhánhcodex/voice-speed-preset-display-c06;16tệp nguồn/test/CI khớp đề xuấtAntigravity4XHigh. Nhãn tốc độ trênTTS/Giọng đã lưu phản ánh số có sẵn/tùy chỉnh/trung tính;input/change/submit thật vàRAMremount đã kiểmChrome cô lập.
- Giữ renderer53/history126Node87Py/partition12/broader157Node478Py;157=145giữ+1+11,không cộngcoverage. Chrome6mount/30valid/12isolation/12invalid,0unexpected/page/console;khôngsignedauth/backend/visual/motionclaim.
- Spec `2026-12-15-voice-speed-preset-display-c06.md`,phiên `PHIEN-VOICE-SPEED-PRESET-DISPLAY-C06-20261215.md`;readiness/evidence cùngngày. Commit/PRCI6/main6/Webdeploy/runtime/signedUIcònriêng.
- MốcC04 đãgiao giữ từbằngchứng cũ:PR893/runtime95a78c83,PRCI49277200267/main49285381351 đủ6nhóm,Webdeploy49292571906SUCCESS. Không kiểm lạiVPS để viết đoạnnày. Các đoạnpending14/12 phía dưới là lịch sử.
- FullC01–C14ACTIVE,motion7a→7bcuối;khôngđổiBot/SubDub/engine/auth/ví/ENV. Khối máy sinh giữ nguyên.
> Rà lại 20/11/2026 trên BASE `e49427e5` và thay đổi UI V07 đang nghiệm thu. FastAPI/Python + vanilla JS/CSS. Gốc: `_webapp-r218-voice`.
> Bản đồ được đính kèm nguyên văn vào phiếu Builder; không thay việc đọc source.
> Bổ sung27/11: GSC đã giao PR819/runtime5f316f29; AGC text-only đang local, khối máy sinh20/11 giữ mốc.

## Cập nhật thủ công 14/12/2026 — lịch sử lời thoại C04

- Nguồn ứng viên d83a59d1/BASE563: `integration.js` tải/kiểm lịch sử riêng; `portal.js` cập nhật history slot không mount editor; `portal-i18n.js` thêm9nhãn×3locale. Backend/API/auth/motion không đổi.
- GET script-detail hiện hữu → validate identity/revision/summary≤100 → RAM selected-script → slot50/trang; đổi trang không GET. Clear trước hydrate/route/logout; stale response im lặng.
- Actual278/affected194 giữ;11native riêng (restore3/read3/paging3/currentnessVI1/rightsVI1),11PNGdecoded/Rootviewed; fixture100 chỉ clientcapacity. Candidate chưa push/deploy/signedLIVE; spec14/12history/phiênTesterC04 hiện có.
- PR892 đã delivered runtime563 qua PR/mainSIX và Web-onlydeploy49152136828; không chạy lại pipeline. Các dòng “chưaVPS” ngay dưới là lịch sử. FullC01–C14/motioncuối giữ.

### Mốc lịch sử 13/12 — C04 và cân bằng kiểm thử

- Mốc14/12AsiaSaigon:PR892CI49133897939terminalB45m14timeout/A29m59SUCCESS,chưaVPS. Exact4fileFourShardR1local21PASS/9negative;172rawcommands/scriptsgiữ,amendment4total→6mandatoryjobs(a1/a2/b1/b2+Verify/Auth),45mingiữ;newCI6/main6/runtimecònmở. Spec2026-12-14-c04-four-shard-execution;nhữngdòng4jobcũlàlịchsử.
- PR891/C0B3 đãmerge/PRCI4đạt;main49112970654hai lượtB45phúttimeout,chưaVPS. Nhánhcodex/ci-catalog-scan-performance-c04chỉhelper/test/CI:289recordtốiưu,13testmới,host17đạt,latestdistinct283=266held+17current,CI12/Testerđạt;newPR/main/runtimecònmở,applicationkhôngđổi.
- Bản phát hành đã kiểm: PR889/runtime `5478ebad25378cadfadd85aaaeabd9d12db80ddf`; signed UI production chưa kiểm.
- Candidate `733476a7`: chỉ `integration.js` thêm helper `showDuplicatedVoiceVault` và snapshot phiên ở action duplicate; +60/-2, giữ API/auth/backend/motion.
- Helper điều hướng cùng tài liệu, xóa projection cũ, đọc đúng bản sao rồi mới hiện thông báo; phải còn route/session/enabled/view capability.
- Native localhost VI/EN/ZH ba lượt đạt, ba PNG/đọc lại/tải lại/cleanup đã kiểm; Tester độc lập đạt đúng bản sửa. PR890 đãmerge634e/PRCI4;mainCIhai lần45phúttimeout nên chưadeploy,khôngnhậnLIVE.
- CIbalance chỉ3cặp đổi chỗ trongpresentation-a/b vàfinitepartitiontest;172lệnh/4job/45phút/workflow/application giữ. R2actual12PASS/3physicalnegative/Testerđạt;CI/releasecònmở,spec `2026-12-13-c04-ci-duration-balance.md`.
- Spec/readiness/Tester: `docs/superpowers/specs/2026-12-13-voice-vault-copy-feedback-c04.md`, `docs/reports/voice-vault-copy-c04-readiness-20261213.md`, `docs/reports/voice-vault-copy-c04-tester-20261213.md`.
- Lịch sử lời thoại, nhãn gợi ý tốc độ, hậu tố tên bản sao EN/ZH và C01–C14 còn mở; motion 7a→7b cuối. Khối máy sinh bên dưới giữ nguyên.

## 1. Module và vai trò
- `app.py`: ứng dụng FastAPI đang chạy; mount routes/API/static.
- `copyfast_pages.py`, `templates/portal_shell.html`: shell và asset build stamp.
- `copyfast_api.py`, `copyfast_bridge.py`: projection allowlist/bridge tới nguồn chuẩn.
- `copyfast_auth.py`: signed session, CSRF và quyền; không đổi trong UI batch.
- `static/portal/portal.js`: renderer, lựa chọn và draft giao diện.
- `static/portal/integration.js`: hydrate GET/API action và stale-response fences.
- `static/portal/portal-i18n.js`: chữ cố định VI/EN/ZH.
- `static/portal/portal.css`, `portal-theme.css`: bố cục và theme xanh/navy/ngọc.
- `copyfast_*.py`: các workspace Web độc lập theo sản phẩm.
- `copyfast_gallery_locale.py` + `gallery_static_locales.json`: static native VI/EN/ZH cho Gallery; không DB/API/provider.
- `tests/`, `scripts/ci/`: contracts và QA DB tạm; không chứng minh provider LIVE.

## 2. Entry points
- `app.py:app`: runtime VPS `toanaas-web.service`.
- `portal.js` + `integration.js`: mount/hydrate sau server shell.
- `scripts/ci/run_authenticated_qa_matrix.py`: server QA cô lập, không production.
- `.github/workflows/webapp-quality.yml`: CI source/browser/đăng nhập.
- `.github/workflows/deploy-vps.yml`: dispatch exact SHA tới `/opt/toanaas/webapp`.

## 3. Dùng chung từ ba nơi
- `copyfast_auth.require_account`: import/consumer ở nhiều module `copyfast_*.py`.
- `copyfast_auth.require_csrf`: cổng action ghi của các workspace; giữ nguyên.
- Đo 20/11: `require_account` có trong 46 tệp Python ngoài tests; `require_csrf` trong 44 tệp.
- `portal.js:safeText`, `uiText`: nhiều renderer cùng bundle; không đổi chữ ký.
- `integration.js:api`, `merge`: nhiều hydration/action; chỉ sửa nhánh allowlist.
- `integration.js:vaultFeedbackText`: 39 chỗ gọi trong Kho tệp; dịch câu cố định, không đổi nội dung tùy ý.

## 4. Luồng dữ liệu
- Signed page → shell → auth/bootstrap → GET projection → normalize → renderer.
- Catalog giá/gói: bridge → allowlist → approved SKU/version → read-only cards.
- Manual top-up: GET options → chọn method/amount → xác nhận local → QR → POST riêng.
- API options và history là hai nguồn khác nhau; không dùng history state làm options state.
- Bản nháp: mã `feature_key` giữ nguyên; nhãn qua `featureCatalogText` theo locale, không đổi DTO.
- Kho tệp: epoch/route/selection hiện có → kết quả đọc hiện tại → phản hồi đúng locale; phản hồi cũ im lặng.
- Gallery: lang riêng → finite native catalogue/search/detail/new-note; clipboard nguyên prompt; canonical/ghi chú cũ giữ.

## 5. Điểm nhạy cảm
- Auth/CSRF: `copyfast_auth.py`; session epoch guards trong `integration.js`.
- Tiền: `billing.py`, `copyfast_api.py`; UI không tính giá hoặc cộng Xu.
- DB/ENV/secret/QR gốc: ngoài scope; không đọc/gửi worker dữ liệu thật.
- Provider/engine/Bot/route-engine: giữ T0; UI PASS không đồng nghĩa đầu ra thật.
- Deploy: backup/source SHA/health/live phải có bằng chứng riêng; không đổi workflow.

<!-- MÁY SINH:BẮT ĐẦU -->
## 6. Máy sinh — đừng sửa tay (cập nhật 20/11/2026 13:33)

### 🔥 ĐIỂM NÓNG — top 10 theo (số dòng × số lần sửa)

| File | Số dòng | Số lần sửa | fanIn |
|---|--:|--:|--:|
| `static/portal/portal.js` ⚠️ **>500 dòng — vi phạm điều CẤM số 1** | 43292 | 410 | 0 |
| `static/portal/integration.js` ⚠️ **>500 dòng — vi phạm điều CẤM số 1** | 39488 | 197 | 0 |
| `static/portal/portal-i18n.js` ⚠️ **>500 dòng — vi phạm điều CẤM số 1** | 22848 | 158 | 0 |
| `static/portal/portal-motion.js` ⚠️ **>500 dòng — vi phạm điều CẤM số 1** | 935 | 30 | 0 |
| `static/portal/service-worker.js` | 308 | 57 | 0 |
| `static/portal/portal-auth.js` ⚠️ **>500 dòng — vi phạm điều CẤM số 1** | 673 | 6 | 0 |
| `static/portal/portal-theme.js` | 284 | 11 | 0 |
| `static/portal/portal-features.js` ⚠️ **>500 dòng — vi phạm điều CẤM số 1** | 574 | 5 | 0 |
| `studio/script.js` ⚠️ **>500 dòng — vi phạm điều CẤM số 1** | 1496 | 1 | 0 |
| `static/portal/portal-feature-catalog-copy.js` ⚠️ **>500 dòng — vi phạm điều CẤM số 1** | 1308 | 1 | 0 |

### 🔷 HÌNH DẠNG — ⚠️ không áp dụng

KHÔNG có quan hệ import nào giữa 21 file (0 cạnh) — nhiều khả năng dự án nạp mã bằng thẻ <script> trong HTML chứ không phải ES module. Bộ lọc hình dạng KHÔNG dùng được ở đây: "node lẻ = tất cả" là hệ quả của cách nạp, không phải lỗi.
<!-- MÁY SINH:KẾT THÚC -->
