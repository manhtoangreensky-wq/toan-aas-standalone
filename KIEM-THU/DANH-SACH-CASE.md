# Danh sách case TOAN AAS Web App — nguồn Tester

## 27/12/2026 — CI-OWNED-CHROME-CLEANUP, chưa hoàn tất Linux

Project `TESTER-CI-OWNED-CHROME-20261227`, BASE286af6b2; Issue689 receipt
8120018628. Đây là kiểm vòng đời tài nguyên test, không thêm chức năng site
hay đổi số48case lịch sử trong metadata. Không có thao tác production.

|Case|Kết quả cần đạt|Bằng chứng hiện có / cổng mở|
|---|---|---|
|CI-CHROME01|Chỉ đóng Chrome do test sở hữu, không nối URL khác|49fake case/module thực đạt; source/inverse/AST riêng|
|CI-CHROME02|Đã gửi đóng nhưng mất ACK vẫn chờ trước signal|Fake counterexample RED→GREEN; không chứng minh OS thật|
|CI-CHROME03|Caller lỗi vẫn dọn, mock giữ DEVNULL, timeout truyền lỗi|Cùng49case, không cộng trùng thành coverage mới|
|CI-CHROME04|Entry CI có đủ case mới và giữ case cũ|collect-only52=3cũ+49mới; workflow giữ nguyên|
|CI-CHROME05|Linux dọn profile không lỗi và assert tương phản hoàn tất|OPEN; CI52104357143 cũFAIL giữ, không retry|
|CI-CHROME06|Rủi ro tiến trình con/review được đối soát bằng chứng|OPEN_VERIFY_LINUX; không tự thêm kill nhóm hay nuốt lỗi|

Tester project: `docs/reports/ci-owned-chrome-cleanup-tester-20261227.md`.
Không dùng những case này để đóng L23/C01–C14/motion hay signed LIVE.

## 24/12/2026 — UCO L23-02/03, còn cổng phát hành

Project `UTILITY-L23-02-03-20261224`, Issue689/comment7996886144; case gốc48
và mọi nhãn/risk lịch sử giữ nguyên. Những hàng bổ sung không được đổi số48
trong metadata lịch sử thành một số chức năng sitewide mới.

|Case|Cần đạt|Bằng chứng hiện có / còn thiếu|
|---|---|---|
|UCO01|JSON sai không giữ kết quả trước; câu lỗi đúng ngôn ngữ|RAW60BASE33P27F→GREEN; native16states giữ đúngscope|
|UCO02|Giải mã sai/rỗng xóa đầu ra; Unicode/thử lại đúng|CùngRAWsuite, không cộng thành nhóm coverage riêng|
|UCO03|Oldpins không nới; unknown/partial handler bị chặn|Leaf/frontier và grouped readers; R1error/R2linefix giữ|
|UCO04|Older source bỏ qua leaf, positive control thực sự chạy|JS/Pyfrontier spies; primitiveguards giữ|
|UCO05|Thu thập CI qua entry có sẵn, bảo vệ source ngoài phạm vi|Node/Pycollectors+independentstaticreview; metadata/finalHEADpending|
|UCO06|Web sau deploy xử lý đúng chuỗi nhập hiện tại|OPEN: PRCI/artifact/mainCI/Webdeploy/runtime/scopedLIVE|

Không tạo job, gọi provider, thay ví hay dữ liệu production để đánh dấu đạt.
Chi tiết và lệnh ở `docs/testing/UTILITY-CURRENT-OUTPUT-L23-02-03-20261224.md`.

## Hiện hành C02 R6/R7 — 19/12/2026

Checkpoint kiểm thử `c8e8bae9bc12dbb677624eeb2a93db2732c18cff`; ứng dụng vẫn `01a31bec…/4621142B`. PR904 còn draft, chưa merge/deploy. Các mục R4/R5 phía dưới là lịch sử; lần CI50475313669 tại1e7 bị b1 vượt45phút, a1/a2/b2 đạt, Verify/Auth bỏ qua. Giữ nguyên lần lỗi50469965869, không chạy lại đến xanh.

Helium Extra R6 thêm memo riêng tối đa hai cặp file/source/result đầy đủ vào helper lịch sử JS, chỉ nhớ inversion đã qua mọi kiểm tra; primitive type guard trước tra cứu, no-op/foreign/error không ghi/đẩy/đổi thứ tự cache. Literal/validator/Python/app/fixtures/172lệnh CI/timeout/shards giữ nguyên. R6 RED0P5F (100lần2180.79ms) →4P1F; R7 sửa riêng phép kiểm quoted-array, cuối target10P0F. Root sửa chức năng0.

Lượt kiểm tra gộp thực tế: shared79Node/66645.7993ms, cùngconsumer59Node/12678.8893ms, entry403Node/124622.6511ms, Pythoncollector19/17.74s, baJSsyntax đều exit0. Entry403=398cũ+5bài mới; các nhóm chồng nhau, không cộng thành coverage. Rà soát nội bộ Codex0finding/0edits/0suites, không gọi là Heliumreview. Áp lực100warm<500ms chỉ chứng minh helper cục bộ, không chứng minh cảCI hết45phút.

Phạm vi29tệp=16source/test+10docs+3metadata; chỉ một test mới làm danh sách portable391→392. Native32states/832observations giữ ởc387/2707 qua HTMLbridge, không đo native mới. FullC01–C14/signed/Admin/hardware/exact701/PWAfalse/24hidle/G3trace/motion7a→7bCUỐI còn mở. Chỉ phát hành khi metadata/provenance đúng HEAD và PRCI6/artifact/mainCI6/Webdeploy/runtime/scopedLIVE đủ bằng chứng.

VDL-04 bổ sung memo2/LRU/eviction/type/no-op và27vector lỗi×2/fullcache invariance; VDL-05 review0finding. VDL-06 còn seal392metadata/provenance; VDL-07 newHEADCI6/artifacts/main/Web/scopedLIVE mở. Original48case/risk/semantics không sửa.

## Hiện hành C02 R4/R5 — 19/12/2026

Ứng viên cục bộ mới d2fb3006e804f70b1ffc2c3ee17acffd9f9f5d97; PR904 vẫn draft, CI50469965869 tại1f053925 FAILED ở6ca oldlane (cùng6ca lặp4shards, không24ca). Không retry/merge/deploy; mốc27file/2707pin/prepushREADY phía dưới là lịch sử checkpoint cũ, không trạng thái phát hành hiện tại.

HeliumExtra sửa đúng2guard để cờ một nhãn chỉ áp dụng checkbox không bắt buộc, không bị controltextarea/select ưu tiên; solecaller thực không đổi. Finalportal01a31bec47cd6c5019efe81c0de715e8690eeccdac7eabf26060c92fe86157b9/4621142B. FiniteJS/Pyinverse chặn postimage nằm sau comment/string hoặc thêm chữ cùngdòng; oldlane chỉ2import/readseams, mọioldpins/assertions/fixtures giữ. R5 bỏ mandatoryfeatureGit1f khỏi3testfiles, dựng snapshot2707/4621030 từ stablemainBASE382 +3literalpublicđộclập, khônginverseoracle.

R4 targetRED3P2FNode/2P1FPy->GREEN5Node/3Py; sharedgroup79Node/50Py, cùngconsumers59Node/31Py+3deselected đạt. R5 process-localGitguardchỉchoBASE382: trướcNode2P3F/Py3setupERROR->sauNode5/Py3 đạt; finalCIentry398Node/collector19Py và syntax đạt (không cộngthànhcoverage mới). R4shared/consumers giữ trênbyteskhôngđổi, khônggọi freshwholepytestPASS. Rootfunctionalrepair0.

FreshHeliumTester1important4minor2evidencegaps retained; R4 đóng required/hybrid/biêndòng/unusedimport; internalreview thêm1important Gitdurability, R5 đãđóng,0unresolvedsourcefinding. Review nội bộkhônggiảlàHelium. Cumulative28paths=15source/test+10docs+3Webmetadata. Native32states/832observations giữ tạic387/2707, finaloptionalHTML==actualGit1f ởR4 và==stableliteralv1 ởR5; khôngphảilầnnative32state mới. FullC01–C14/signed/Admin/hardware/exact701/PWAfalse/24hidle/G3trace/motion7a->7bLAST giữOPEN.

VDL-01..05 localclosed đúngscope:3finalapprecords,1strictoptionalcaller; nativeheld+HTMLbridge, guards/finiteinverse/oldlane; independentfindingsclosed. VDL-06 generated391metadata/provenance pending; VDL-07 newHEADCI6/artifacts/main6/Web/runtime/scopedLIVE OPEN. Mọicasegốc48 và nhãn/riskgiữ.

## C02-SINGLE-DEFAULT-LABEL — 19/12/2026

BASE382155fb; sourcec38731b2; docs/testing/C02-SINGLE-DEFAULT-LABEL-20261219.md; soleIssue689/comment7809959498. PR903 đã delivered tại main382155fb theo receipt giữ (PRCI6/mainCI6, một Webdeploy50459558825, scoped publicLIVE). Không chạy lại pipeline cũ; các đoạn pending publiccaption phía dưới là lịch sử. C02 mới chỉ local tại sourcec38731b2, chưa push/PR/deploy.

| Case | Kết quả bắt buộc | Bằng chứng |
|---|---|---|
| VDL-01 | 3apprecords/1strictcaller | physicalrawNode5/Py3GREEN |
| VDL-02 | một nhãn native đầy đủ tạo/chi tiết3locale |32states/832observations,0dupIDs/overflow |
| VDL-03 | bấmnhãn/Tab/Space/attrs/help/siblings giữ |VI2form thực +VM comparators |
| VDL-04 | oldpins/fixtures/assertions/history giữ |meaningfulRED +same59Node/31PyconsumersPASS |
| VDL-05 | review độc lập không lỗi cần sửa |internalCodex0findings; Heliumdispatchnotrun |
| VDL-06 | tài liệu/provenance |docs prepared; Webprovenancepending |
| VDL-07 | PRCI/mainCI/Webdeploy/runtime/scopedLIVE |OPEN |

Không đóng wholeC02/fullgoal; exact701/hardware/signed/PWAfalse/24hidle/G3trace/motionlast còn mở.

## PUBLIC-AUTH-CAPTION-CONSISTENCY — 19/12/2026

BASE94a52616; project docs/testing/PUBLIC-AUTH-CAPTION-CONSISTENCY-20261219.md; cùngIssue689/comment7809959498.

| Case | Kết quả bắt buộc | Hiện trạng |
|---|---|---|
| PAC-01 | raw4record/2fileđúngscope | localPASS |
| PAC-02 | generic3locale/Adminheld | VMpass/livepending |
| PAC-03 | VIfallback/otherHTMLheld | localPASS |
| PAC-04 | finitehistory/negative/thểloạibyte | Node5/Py3targetsPASS |
| PAC-05 | consumerbaselineequivalent | Node22PASS/Py31P1FsameBASE |
| PAC-06 | independentreview/docs/provenance | sourceeligible/Rootclosure; provenanceOPEN |
| PAC-07 | PR/main/Webdeploy/runtime/live | OPEN |

PR902 placeholder delivery đã có bằng chứng giữ; trạng tháiOPEN của mốc18/12 dưới đây chỉ là lịch sử. Không phải đóngwholeC09/goal.


## C09 public placeholder — 18/12/2026

Project KIEM-THU/PHIEN-PUBLIC-AUTH-PLACEHOLDER-20261218.md; BASE e896afbb; sameIssue689/comment7809959498.

| Case | Result required | Current evidence |
|---|---|---|
| PPH-01 | one public/non-dark CSS record only | raw/forward/inverse PASS |
| PPH-02 | strict finite history, independent raw gate | Node/Py PASS, oldpins held |
| PPH-03 | real CSS light contrast and protected comparisons | nativePASS;28public/16comparator observations, not28tests |
| PPH-04 | no new finite consumer failures | Node153PASS, Python191P3F sameBASE3F |
| PPH-05 | independent review/current docs/provenance | READY, not yetaccepted |
| PPH-06 | CI/main/deploy/runtime/actualpublicLIVE | OPEN, no production submissions |

## RECOVERY-NATURAL-COPY — 18/12/2026

BASE `bd2cddbd9c02577a63a77140c3992cf935c6e9c2`; spec recovery18/12; phiên PHIEN-RECOVERY-NATURAL-COPY-20261218.md.

| Case | Mức | Kết quả bắt buộc | Bằng chứng/trạng thái |
|---|---|---|---|
| RN-COPY | vừa | Năm câu/nhãn×VI/EN/ZH và VI fallback tự nhiên; catalogue chỉ15giátrị cho phép | Raw/VM/catalogue/delta gates PASS |
| RN-GUARDS | nặng | Recovery form/label/NoTransient/action/route/disabled giữ; non-recovery BASE parity | Literal action/path/Telegram permutations PASS; không signed/live claim |
| RN-HISTORY | nặng | Finite13hunk, fixture validation warmhit, ≤2successpairs, EOL/outsidebytes/type/negative reject | Node/Py controlsPASS; hai focusedoldphysicalrerunPASS, oldpins/assertionsheld |
| RN-BASELINE | nặng | Consumer giữ và không lỗi mới soBASE | Node153/Py93PASS; static5P1Funchanged, sameID/cause |
| RN-BROWSER | vừa | Public recovery5fragments VI/EN/ZH, light/dark, mobile/desktop, focus/type/clear không submit | OPEN; priorC09geometry không phải acceptancecopynew |
| RN-DELIVERY | nặng | Tester/docs/provenance/PR6/main6/Webdeploy/runtime/LIVE riêng | OPEN; chưa commit/push/PR/deploy |

## LANDING-CUSTOMER-NATURAL-COPY — 17/12/2026

BASE `41166e08aec971593246eb57baab662e437c28c2`;
spec `docs/superpowers/specs/2026-12-17-landing-customer-natural-copy.md`.
Phiên riêng `PHIEN-LANDING-CUSTOMER-NATURAL-COPY-20261217.md`.

| Case | Mức | Kết quả bắt buộc | Bằng chứng / trạng thái |
|---|---|---|---|
| LNC-01 | vừa | Đúng26khóa×3locale; tiếng Việt theo spec, EN/ZH tương đương tự nhiên | Physical-source/dictionary diff; target Node19/Python7 ở mốc trước và target/Python9 sau boundary đạt |
| LNC-02 | nặng | Chỉ78dòng ứng dụng đổi; ngoài delta raw-byte giữ; renderer/auth/route/API/motion không đổi | Exact proposal transfer + raw inverse, gitdiff scope; chờ prepush seal |
| LNC-03 | nặng | Helper đảo đúng khối LANDING_MESSAGES, reject owned mutation/duplicate/partial/locale/EOL; giữ foreign bytes/historical stages | JS/Py target; hai regression6b/i18n trước2FAIL→sau2PASS, không sửa test cũ |
| LNC-04 | vừa | Locale/theme/nhãn đúng và không tràn ngang390/1440; replay còn hoạt động | Native public localhost12tổhợp; click replay ZH/tối/1440; không signedLIVE |
| LNC-05 | nặng | CI/main/merge/Webdeploy/runtime/LIVE được chứng minh riêng | PR900CIđầu50201469869 b1timeout45phút; chưamerge/deploy; cầnnewCI6 |
| LNC-PERF | nặng | MemoJShelper giới hạn2exactsuccesspairs; fixturevalidate trướchit, negative/foreignbytes không suy yếu | AG4XHighR1/Rootdelta-review; RED2/3→targetNode22/consumer109/Python9đạt; chưaCIbudgetproof |
| EVIDENCE-TRUTH-17 | nặng | Không đóng108/36 bằng7bước,11×3UI bằng14HTTP200, fullWCAG bằnglowCount0, INP bằnghoverproxy | Report17/12 + checklist C01–C14/Motion; whole goal vẫn mở |

## Step 6 Closure Continuation Round 2 — `C09` WCAG 31 tuyến Light/Dark, `.portal-eyebrow`, `C01` & `C06-H1` (16/12/2026)

Nhánh `codex/step6-wcag-c01-h1-closure-20261216`, BASE `63f1a3a2` (PR `#896`), báo cáo `docs/reports/step6-closure-readiness-20261216.md`.

| Case | Mức | Kết quả bắt buộc | Bằng chứng / Trạng thái |
|---|---|---|---|
| S6-C09-WCAG-WIDE | nặng | Sửa WCAG AA Light/Dark (0 literal `#hex` ngoài `:root`) cho public auth kicker/eyebrow, `.portal-field`, `.portal-panel-row`, `.portal-notice*`, `.portal-callout--info`, `.portal-account-page` banner/avatar, `.portal-billing-nav`/`.portal-settings-nav` dark active, `.portal-pricing-membership`/`.portal-pricing-xu-explainer`, `.portal-feature-count`/`.portal-capability-hub*`, `.portal-data-table-scroll-hint`, `.portal-project-steps`, `.portal-required-mark`, `.portal-badge` | Quét 31 tuyến `ALL_WCAG_ISSUES_COUNT=0` + `test_teal_cyan_ui_foundation_contracts.py` & `test_step6_c01_c13_closure_chrome_e2e.py` PASS (`958/958` Py) + `4` PNG inspected |
| S6-C01-UPLOAD-GUARD | nặng | Input tệp `/voice/clone` (`sample`) và `/music/upload` (`audio`) giữ `disabled=true` đúng biên an toàn + `7` bước mẫu | `tests/test_step6_c01_c13_closure_chrome_e2e.py` PASS |
| S6-C06-H1-AUTHME | chặn-bán-hàng | Stale `401 /api/v1/auth/me` kích hoạt từ `/workspace` trước SPA nav tới `/dashboard` không đẩy phiên ra ngoài | `tests/test_step6_c01_c13_closure_chrome_e2e.py` (`C06.H1`) PASS |
| S6-HISTORY-NODECSS | nặng | `step6-closure-history.json` (`step6-b1-18`, SHA `a8a3ae67...`) + `54` tệp Node + `28` tệp Py + `run_browser_verification.py` | **`747/747` Node**, **`958/958` Py**, **`18/18` PNG hub** PASS |

### Mốc trước đó — Step 6 Closure Continuation (`C01–C13` E2E, `C13` `state.song` & `C05` catch fence, PR `#896` `63f1a3a2`) (16/12/2026)

Nhánh `codex/step6-c01-c14-closure-20261216`, BASE `0b3e068f`, báo cáo `docs/reports/step6-closure-readiness-20261216.md`.

| Case | Mức | Kết quả bắt buộc | Bằng chứng / Trạng thái |
|---|---|---|---|
| S6-C13-SONG | nặng | `renderFormCard()` dùng `state.songLyrics`/`state.songMelody` (bỏ `"state.song"` rò VI ở EN/ZH) | `step6-closure-c05-c06-races.test.mjs` (`57/57` Node) + `test_step6_c01_c13_closure_chrome_e2e.py` PASS |
| S6-C05-CATCH | chặn-bán-hàng | Lỗi trễ từ `hydrateVoiceCueSheet` bị drop khi lệch epoch/route; vẫn rethrow khi current & nhả `aria-busy` | `step6-closure-c05-c06-races.test.mjs` + `C05` Chrome E2E `busyMid=true|true` / `cueCount=0` PASS |
| S6-C01..C06-E2E | chặn-bán-hàng | `C01` 7 bước, `C02` `320..1440px` (`700/701` `0` overflow/`0` dupIds/`0` contrast lỗi), `C03` `en/zh/vi` thật + validation, `C04` `14/14` `200`, `C06 O1/R1/H2/S1/editedReload` | `tests/test_step6_c01_c13_closure_chrome_e2e.py` **PASS (`34.73s`)** + `4` PNG inspected |
| S6-HISTORY | nặng | `step6-closure-history.json` (`22` records + `portal.js`) & `voice-speed-preset-display` qua toàn chuỗi | `161/161` Node + `96/96` Py PASS |

### Mốc trước đó — Step 6 Closure (C05, C06-S2, WCAG Light/Dark, CJK & Motion 7a/7b) (15/12/2026, PR #895)

Nhánh `codex/step6-closure-20261215`, BASE `e03b9989`, spec `docs/superpowers/specs/2026-12-15-step6-closure-c05-c06-visual.md`, báo cáo `docs/reports/step6-closure-readiness-20261215.md`.

| Case | Mức | Kết quả bắt buộc | Bằng chứng / Trạng thái |
|---|---|---|---|
| S6-C05 | chặn-bán-hàng | Cue-sheet sau rehydrate/route-change rỗng cueCount=0, 0 toast rò; overlap giữ busy | `step6-closure-c05-c06-races.test.mjs` + Chrome E2E `test_step6_closure_chrome_gates.py` PASS |
| S6-C06-S2 | chặn-bán-hàng | Save/update/archive/attach lỗi/xong muộn khi đổi route/phiên hoặc trùng write bị chặn, giữ `discardSubmission` | `step6-closure-c05-c06-races.test.mjs` + Chrome E2E `P0/O2/S2` PASS |
| S6-VISUAL | nặng | Light/Dark `0` low-contrast WCAG AA, CJK font fallback (`Noto Sans SC`), `0` overflow ở `390/700/701/1440px` | Chrome E2E `test_step6_closure_chrome_gates.py` PASS + PNG inspected |
| S6-M7A | chặn-bán-hàng | Scroll `.portal-workspace` và settled `>=900ms` đạt `dimCount=0`, toggle `prefers-reduced-motion` `leftover=0` | `tests/test_step6_motion_7a_7b.py` + `29 Node / 35 Py` PASS |
| S6-M7B | nặng | `CLS<0.10` (`0.0001/0`), `LCP<=2.5s` (`1096ms/328ms`), `INP<=200ms` (`34ms`), `FPS=62`, `longtasks 1/0`, micro `160ms`/`220ms` | `tests/test_step6_motion_7a_7b.py` Chrome telemetry PASS |
| S6-BLOCKERS | ranh-giới | Không giả lập `C08` admin live AC7, `C10` Safari/iPhone/SR hardware, `C11` `pwa_enabled=false`, `C06-E1` idle 24h | Giữ nguyên trạng thái `BLOCKED` / `NOT_TESTED_HARDWARE` / `UNVERIFIED` trong `step6-closure-readiness-20261215.md` |

### Mốc trước đó 15/12/2026 — C06 nhãn tốc độ (đã hợp nhất `e03b9989`)

Phiên `C06-PRESET-DISPLAY-TESTER`,Issue#689;BASE95a78c83,16filefingerprints cùngevidence. Spec/phiên15/12voice-speed-preset-display-c06.

|Case|Mức|Kết quả bắt buộc|Bằng chứng/trạng thái|
|---|---|---|---|
|C06-AC01|nặng|Số tương đương1 chọnchuẩn1.0 màgiữraw;ba mức giữ|Renderer53;6mount/30valid cục bộ|
|C06-AC02|nặng|Tùychỉnh1.1/2.0;invalid trungtính,khôngclamp|12UAinvalid/recoveryVI,hairoute|
|C06-AC03|nặng|Originalinput/change/submit→fields→RAMremount|30valid cóimmediate/action/remount|
|C06-AC04|nặng|VI/EN/ZH vàhairoute khôngchéotrạngthái|12pairedform bổsung;khônglayoutproduction|
|C06-AC05|chặn-bán-hàng|16file/protectedpins/validation/collector/quyềnkhôngđổi|History126Node87Py/partition12/broader157Node478Pygiữ|
|C06-AC06|chặn-bán-hàng|Tester/docs/provenance→PRCI6/main6/Webdeploy/runtime/signedUI|Còn cửa phát hành;khôngnhậnwholegoal hoànthành|

6/30/12/12 không60test;nhómđãgiữkhôngcộngcoverage vàkhôngrerun vìdocs/HEAD. RegressionVUI-QUOTE-01..03 giữtheoevidence nguồncũ,khôngnhậnChromechứngminhquote/integration/backend. Motion7a→7bcuối.

## C04 — lịch sử lời thoại, 14/12/2026

Cùng phiên `PHIEN-VOICE-VAULT-COPY-C04-20261213.md` vàIssue689.
Source d83a59d1/BASE563;spec `2026-12-14-voice-script-history-c04.md`.

| Case | Mức | Kết quả bắt buộc | Bằng chứng/trạng thái |
|---|---|---|---|
|CH01|chặn-bán-hàng|View đúngGET/restore thật/confirm/revision/readback/reload|RestoreVI/EN/ZH3×18checksPASS|
|CH02|nặng|100summary/50+50/keyboard/escape/noGETpaging|ClientfixtureVI/EN/ZH3×16PASS;khôngserver100|
|CH03|nặng|Lỗi/thử lại đúnglocale/giữhaieditorDOMvaluefocusselectionscroll|ReadVI/EN/ZH3×18PASS|
|CH04|chặn-bán-hàng|Oldsuccess/error không đèS2;route/logoutclearBEFORErelease;returnlazy/login thật|NativeVI21checksPASS/actualFULFILLED_STALE|
|CH05|chặn-bán-hàng|Archived/revoked:≥1oldrestorebutton,ALLdisabled/0restorePOST|NativeVI14checksPASS/ba trạng thái server thật|
|CH06|chặn-bán-hàng|Sourcepins/11PNGdecodeview/cleanup/Tester/docs/metadata/provenance/CI6/main6/deploy/runtime|Local11nativePASS;phát hành vàsignedLIVE còn mở|

278/194 và các family giữ riêng,không cộng coverage giao nhau.
Original33=22P5F6NR/diagnostic8=3P3F2NR không đổi. Không rerun vìdocs/HEAD.

## C04 — bốn nhóm thực thi, 14/12/2026

Cùngphiên `PHIEN-C04-CI-DURATION-BALANCE-20261213.md`,Issue689/PR892;
BASE95c74e43. Spec:`2026-12-14-c04-four-shard-execution.md`.

| Case | Mức | Kết quả bắt buộc | Bằng chứng/trạng thái |
|---|---|---|---|
|CX01|chặn-bán-hàng|172lệnh/flags/rawA-Bgiữ,45/45/41/41 vàxenlại đúngA90/B82|Actualnewselector/CLI/oldpins trong21PASS|
|CX02|nặng|Unknown/extraargs bịchặn,--list chỉJSON,importkhôngchạy|ActualCLI/tempfixturekhôngchạy172suite|
|CX03|chặn-bán-hàng|Bashthật-euo/pipefail,nonzero dừng trướcmarker|ActualrealBashcase/21PASS;3tempcleanupguardđãkiểmrealpath|
|CX04|chặn-bán-hàng|4presentation+Verify+Auth=6bắtbuộc,13tailstepskhôngskip|12oldcaseđạt;9badworkflowassertionreject,khôngcộngcoverage|
|CX05|chặn-bán-hàng|Exact4transfer/Tester/docs/metadata/provenance|Actual4hash/inverseđạt;Tester/metadataprovenancecònmở|
|CX06|chặn-bán-hàng|CùngPR892newHEADCI6→main6→Webdeploy/runtime|OPEN;CIcũB45m14timeoutkhôngrerun|

Các casebốnjob dướiđây giữ lịch sử. Khôngrerun283consumer/benchmark/
oldartifact chỉ vìđổi tài liệu hoặcHEAD. Motion7a→7bcuối.

## C04 — bổ sung giảm quét kiểm thử sau PR891, 13/12/2026

Cùng phiên `PHIEN-C04-CI-DURATION-BALANCE-20261213.md`,Issue689.
BASEC0B3,nhánhcodex/ci-catalog-scan-performance-c04.

| Case | Mức | Kết quả bắt buộc | Bằng chứng/trạng thái |
|---|---|---|---|
|CS01|nặng|289record/locale/order/duplicate/lexical/upstream và output giữ|13ca mới actualPASS trong nhóm283;1155optimized+17OLDsample giữ|
|CS02|chặn-bán-hàng|BASE/tamperphysicalhelper không được đánh giá|2negative từ chối ởLFpin;không cộng coverage|
|CS03|nặng|VM cũ dùnghelper thật,không sửa kỳ vọng|BASE/candidate cùng5ReferenceError;hostR1 hai record;actual17PASS/2154.3372ms|
|CS04|chặn-bán-hàng|BướcCI bắt buộc,khôngskip/ignore;172lệnh/4job/45phút giữ|Actual12PASS/950.8985ms;5workflownegative từchối;Testerđạt|
|CS05|chặn-bán-hàng|Đúngscope/hash/Tester/docs/provenance→PRCI/mainCI/runtime|Localreviewđạt;metadata/provenance/shipgatecònmở|

Latestdistinct283=266held+17current,khôngcộng278+17.
Benchmark riêng99.468% không là tốc độ toànCI hoặc WebApp.
Main49112970654 đã terminal45phút lần2; không retry nguyên trạng lần3.

## C04 — cân bằng kiểm thử trước phát hành, 13/12/2026

Phiên nguồn: [C04 CI](PHIEN-C04-CI-DURATION-BALANCE-20261213.md).
BASE634e/nhánhcodex/ci-duration-balance-c04; cùngIssue689,khôngtrackertrùng.
PR890đãmerge/PRCI4đạt nhưngmainCI49061304907timeoutA2lần;chưadeploy.

| Case | Mức | Kết quả bắt buộc | Bằng chứng/trạng thái |
|---|---|---|---|
|CB01|nặng|Đúng3cặpA47/B19,A50/B27,A52/B29,sáudòng;ngoàiđógiữ|Exact9record/hash/inverseđạt|
|CB02|chặn-bán-hàng|172uniquecommand/flags,A90/B82,kinds64/26+64/18|Actual12PASS,khôngbỏlệnh|
|CB03|nặng|Rawphysicalpostimage/wholeinverse vềorderedBASE,oldpinsgiữ|R1P2đãR2sửa5record;TesterAC03CLOSED|
|CB04|nặng|BASE/partial/foreign/flag/duplicate/drop/bytechangebịtừchối|R2actual12PASS;A/BphysicalCRLF+AnofinalLFmỗi1FAILđúng|
|CB05|chặn-bán-hàng|Bốnjob/45timeout/needs/permissions/provenance/strictBashgiữ|WorkflowSHAa39378b4nguyênbyte,realBashcase6đạt|
|CB06|chặn-bán-hàng|Tester/docs/provenance/PRCI4/mainCI4/Webdeploy/runtime|OPEN;estimatekhônglàPASS,signedUINOT_TESTED|

Copyfixnative3/PR890artefactđãkiểm giữtheofingerprint,khôngruntoànbộ
lại vìđợtCI. Actual12vàprojected12 làcùng12case,khôngcộngthành24.

## C04 — thông báo sao chép hồ sơ tại trang bản sao, 13/12/2026

Phiên nguồn: [C04 sao chép](PHIEN-VOICE-VAULT-COPY-C04-20261213.md).
BASE5478/source733476a7; cùng Issue689, không tracker cạnh tranh.
Chỉ trạng thái cục bộ đã đủ; chưa nhận phát hành hoặc signed LIVE.

| Case | Mức | Thao tác | Kết quả cần đạt | Bằng chứng/trạng thái |
|---|---|---|---|---|
|C04-COPY-CURRENT|nặng|Sao chép khi phiên/route/quyền còn hiệu lực|Đúng trang bản sao, xóa chi tiết cũ, đọc đúng ID rồi mới báo|Functional7 + capability5 đạt; view guard R1 thiếu, R2 đã sửa|
|C04-COPY-STALE|chặn-bán-hàng|Đổi phiên/route/quyền trước hoặc trong await|Không điều hướng/toast cũ; không thêm request ghi|Currentness controls đạt trong nhóm trên|
|C04-COPY-COMPAT|nặng|Physical source/inverse/trace/CI|Giữ API/payload/12 action khác/pins/172 lệnh/bốn job|JS14/Py47/runtime10/transitive154+273/CI6 đạt; negative JS/Py mỗi một FAIL đúng mong đợi|
|C04-COPY-NATIVE|chặn-bán-hàng|Native sao chép VI/EN/ZH rồi đọc lại/tải lại|Thông báo nhìn thấy tại bản sao, dữ liệu còn, cleanup đủ|3PASS0FAIL0NOT_REACHABLE; 3 PNG giải mã/xem độc lập; không chạy lại old33/8|
|C04-COPY-RELEASE|chặn-bán-hàng|Tester/docs/provenance/PR/CI/merge/Web deploy/runtime|Bằng chứng riêng từng cấp|Tester local scoped PASS; công bố/CI/phát hành đang chuẩn bị; signed production NOT_TESTED|

Mốc mới nhất C12: PR889 đã merge/runtime5478, mainCI49033065872 đủ4job,
deploy49038848753SUCCESS; retained runtime6source7asset/services/health đạt.
Ô C12-RELEASE “OPEN/chưa merge” bên dưới là lịch sử trước phát hành;
signed production và toàn goal vẫn mở.

## C12 — thông báo mở lại nháp đúng ngôn ngữ, cùng Issue689

Phiên nguồn: [C12](PHIEN-WORKSPACE-DRAFT-RESUME-COPY-C12-20261213.md).
BASEd967/sourceD07A; C06PR888đã phát hành, không tạo tracker cạnh tranh.

| Case | Mức | Thao tác | Kết quả cần đạt | Bằng chứng/trạng thái |
|---|---|---|---|---|
|C12-COPY|nặng|BốnmessageResume theoVI/EN/ZH/fallback|Đúng12leaf, inputkhách/oldkeyvalues giữ|23current+72C06=95PASS;BASE0P23Fmessageassertion|
|C12-COMPAT|nặng|Physicalsource/finiteinverse/oldconsumers|Pins/assertions/wholeBASE/172CIcommands4jobs giữ|21source seal;JS7/Py24/alias15/old104/negative4held;actualbroadgroups đạt riêng|
|C12-NATIVE|chặn-bán-hàng|MộtaccountVI→EN→ZH bằngradio/submit/reload|MỗiP0S29boolean true,ID/scalars/toast1/error0|Actual4case/3locale/8PNGexit0;khôngsignedproduction|
|C12-LATE|chặn-bán-hàng|O1ZH:Aheld→Bready→Arelease|Bgiữ nguyên,successđúng1,khôngfalseextra|ActualZHoneO1/strictorder,2fieldPNGidenticalhash|
|C12-CONSUMER-CI|nặng|HaioldDictionaryseams/source vàpostrender tuple,giữrawSUT|Document/Chat originalassertionsGREEN;finite4keyguards vàoldpins giữ|CI49021686099A/BFAIL→AG6filepatch;14guard/6partition/26file1033PASS,deltaTesterSOURCE_PASS;apphashkhôngđổi|
|C12-RELEASE|chặn-bán-hàng|Tester/docs286/provenance/CI/ship/LIVE|Bằng chứng từngcấp,khôngsuy từmerge|OPEN;PR889HEAD07bbđãpush,correctivedeltađangkiểm,chưamerge/deploy|
|C06-PRESET-DISPLAY|vừa|Đối chiếu numeric1.1 vớipreset0.85× đã thấy trênảnh|Xác địnhhànhvi/BASE, không nhãnmâu thuẫn|OBSERVED_RECHECK_BASE_REQUIRED;khôngsửa kéC12|

## C06 — mở lại bản nháp giữ nội dung, cùng Issue689

Phiên nguồn: [C06](PHIEN-WORKSPACE-DRAFT-STABLE-RESUME-C06-20261212.md).
BASE9996/source8a503e28, không tạo tracker cạnh tranh.

| Case | Mức | Thao tác | Kết quả cần đạt | Bằng chứng/trạng thái |
|---|---|---|---|---|
|C06-STABLE|chặn-bán-hàng|Native mở nháp một lần, đợi allfetch/XHR+twoframes|Immediate/stable form/ID/scalar đúng|SameP0SRED→GREENVI390;khôngsignedLIVE|
|C06-NEWEST|chặn-bán-hàng|Aheld→nativeB→Bready→Arelease|Bkhôngbịghìđè,chỉmộttoast|O1nativeGREENVI390,actualresponsecontrolled|
|C06-OWNER|nặng|Current/stale/session/route/hydrate/edit boundaries|Stalesilent,currenterrorhiện,privacycleargiữ|72functionallatestdistinct;nativeotherbranchesOPEN|
|C06-COMPAT|nặng|Physicalsource/finiteinverse/pins/CI|Giữprotectedbytes/assertions,bốnjob172commands|Actual594checksPASS;107depsheldcóoverlap,khôngcộngtrùng|
|C06-RELEASE|chặn-bán-hàng|Tester/docs/metadata/provenance→CI→merge→Webdeploy/runtime/LIVE|Bằngchứngtừngcấp|PR888/mainCI4/4/deploy49010858996/runtimeD967đạt;signedUILIVEOPEN|

## C05-D02 — phản hồi cũ khi đang đăng xuất

Phiên nguồn: [C05-D02](PHIEN-VOICE-LOGOUT-CURRENTNESS-C05-20261212.md).
BASEbdda/candidate1652; cùng Issue689, không tạo issue cạnh tranh.

| Case | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
|C05-D02-CURRENT|nặng|Cue current thành công/lỗi và logout locale|Giữ current/error identity/busyfinally,đủ9logoutcase|Nhóm63NodePASS|
|C05-D02-STALE|chặn-bán-hàng|Hold cue thật→native confirmed logout→hold logout→releasecue|Cùngdocument/logoutpending,khôngcue/toastcũ|NativeRED→GREENVI390,candidate1652;khôngsignedproduction|
|C05-D02-HISTORY|nặng|Rawsource+oneinsert,inverse/foreign/EOL/historychain|Pin/assertion/bytesngoàiownedblockgiữ|159Node+246PythonPASS|
|C05-D02-RELEASE|chặn-bán-hàng|Tester/provenance→CI→merge→Webdeploy→runtime/LIVE|Bằngchứngmỗicấp,khôngsuytừHTTP200|PR887merged9996;PRCI/mainCI4/4,deploy48994760688/runtime6source7assetPASS;signedUIOPEN|

## PUBLIC-LEGAL-PRIVACY-CLARITY-6B — một thông báo rõ và dễ đọc

Phiên nguồn: [PUBLIC-LEGAL-PRIVACY-CLARITY-6B](PHIEN-PUBLIC-LEGAL-PRIVACY-CLARITY-6B-20261212.md).
BASE`a61bffa6`;specIssue689/comment7635441581;phụlụccomment7637129385.
PR885/runtimefb60c059đãpháthànhvàPUBLICLIVE6Bđạt;khôngđóngtoànbộgoal.

| Case | Mức | Thao tác/đầu vào | Kết quả cần đạt | Bằng chứng/trạng thái |
|---|---|---|---|---|
|PC6B-COPY|nặng|Legal/privacy×VI/EN/ZH|Đúngchữ,mộtcard/notice,0panel/action|21Node+3PyGREENsauRED|
|PC6B-ESCAPE|chặn-bán-hàng|Notice.titleHTMLthửtrongRAM|Chỉhiệnchữ,khôngchènmã,rawkhôngđổi|6currentNodePASS|
|PC6B-CONTROL|nặng|Onboarding/activity×3locale|HTMLkhớpBASE;computedstylesgiữ|HTML6PASS;style12case/36samplePASS tổng hợp,khôngsignedLIVE|
|PC6B-HISTORY|chặn-bán-hàng|4delta/crossfile/EOL/old5A5B|Giữpins/assertions/erroridentity|Leaf6JS+6Py;old8Node+15PyPASS|
|PC6B-CI|nặng|Mandatory6B+partitioncũ|172lệnh90/82,bốnjob/dependency/timeoutgiữ|StructurePASS;đủ172/172command,20REDcommandđãkhép1971test;aggregateSHA1a665264|
|PC6B-NATIVE|nặng|84view/7width;48textsampleở390/1440|16px/4.5:1,0unknown/overflow/lỗi|84/84view,48/48node16px/12.352–14.396:1;6PNGdecode/hash/ảnhVIđãmở;PASS_LOCAL|
|PC6B-LIVE|nặng|Legal/privacy×VI/EN/ZH×sáng/tối×390/1440 trênwebthật|Đúngcopy/mộtcard/notice;48node16px/LH24&26px,contrast≥4.5,0unknown|24/24view48/48nodePASS,12.352–14.396:1;6PNGdecode/hash/mởđủ;reportSHA4091fcfb|
|PC6B-RELEASE|chặn-bán-hàng|ExactCI/artefact/merge/Webdeploy/runtime/publicUI|Bằngchứngtừngcấp,khôngHTTP200thayđầura|PR885/CI48919656731+48925312719 4/4;570PNG/456record;deploy48930582292/runtimefb60c059;generalLIVE84/7/6,postLIVE5source6asset/healthPASS|

## Responsive & Accessibility `5a` — cùng Issue689

Phiên `PHIEN-RESPONSIVE-A11Y-5A-20261210.md`, ID `RESPONSIVE-A11Y-5A`.
RA5A-01..02: `static/portal/portal-theme.css` (`R218-5A`) sửa `.portal-landing-locale-link` dark active/hover/focus dùng `--portal-teal-dark-ink`/`--portal-teal-dark-soft` (`4.10–4.42 -> >= 4.5`), `.portal-landing-brand` mobile `<= 420px` `38px -> 44px`, desktop `>= 1241px` `.portal-landing-nav-links` `white-space: nowrap` (`LANDING_FAIL_COUNT=0` trên 54 tổ hợp Chrome `320..1440` × `vi/en/zh` × `light/dark`, PWA inline `beforeinstallprompt` đạt ở `320`/`1440`); RA5A-03..04: `position: relative` trên `.portal-workspace` khóa `.portal-sr-only` xóa scrollbar `<html>` phụ trên mobile `/dashboard` (`1221 -> 700` ở `320`, `1050 -> 844` ở `390`) và giữ 1 cuộn phải duy nhất ở desktop `07B1`, chuẩn hóa `.portal-user-dropdown-item`/`.portal-user-dropdown-logout` `min-height: 44px` & token màu (`6.47–13.90:1`, sửa `#f87171` light `2.69:1` & `#5eead4` hover `1.45:1`), `kbd` giữ 1 dòng, bàn phím Enter/Space/Escape trả focus trigger, Admin `0` lỗi; RA5A-05H: adapter `responsive-a11y-5a-historical.{mjs,py}` nối `musicPresetCueHistoricalSource` đạt `116/116` Node + `124/124` Py, `7/7` nhóm `Verify Web App` (`418` critical + `148` route-engine + `176+22+111` realtime + `10` composer); RA5A-06 (CI/merge/VPS/live) theo dõi trên PR kế tiếp.

## Auth & Lifecycle `4a/4b/4c` — cùng Issue689

Phiên `PHIEN-AUTH-LIFECYCLE-4ABC-20261210.md`, ID `AUTH-LIFECYCLE-4ABC`.
ALC-01..02: `copyfast_auth._safe_oauth_return_path` chặn ASCII control, `.`/`..` segment và trailing slash ở `/api`/`/internal`/`/login`/`/register`/`/password-recovery`/`/onboarding`/`/admin/login`; `app.py` giữ `next` hợp lệ khi tài khoản đã đăng nhập mở `/login`/`/register`; `portal-auth.js`/`portal.js`/`integration.js` bảo toàn `next` trên OAuth anchors, tab `/login` <-> `/register` và redirect sau `auth-register` đồng thời giữ fallback `?next=/dashboard` (`6/6` JS + `3/3` Py PASS); ALC-03: `portal-auth.js` & `portal.js` ràng buộc `enabled === true` cho `google`/`apple`/`github`/`telegram` OIDC, phân biệt `Telegram Login` (OIDC) với Bot login và khóa nút Telegram Bot khi `ready !== true` (`4b-all-providers-vi-dark/light-1280.png`, `4b-disabled-bot-vi-light-390.png`); ALC-04: `clearAllTransientFormDrafts()` + `synchronizeCustomerTransientDraftSession()` xóa sạch draft khi logout/đổi tài khoản (`A -> B`), đọc `/projects` `HTTP 500` hiện `data-state="guarded"` không báo "Đã lưu"; ALC-05..06H: giữ engine/ví/CI scripts, adapter `auth-lifecycle-4abc-historical` (`22` records, `5` tệp) đạt `181/181` sweep, `50/50` shared contracts (`BOT_ROOT`), `7/7` nhóm `Verify Web App` và Chrome E2E `4a`/`4b`/`4c` PASS (`0` exceptions, `0` console errors); ALC-07: ĐÃ PHÁT HÀNH PR #879 (`3cdbb6a8`, PR CI `48520964328` / Main CI `48529135680` `4/4` PASS `570/570` PNG, VPS `48536845205` active, SHA `portal-auth.js`/`portal.js`/`integration.js`/`app.py`/`copyfast_auth.py` khớp).

## Generic `3a/3b/3c` — cùng Issue689

Phiên `PHIEN-GENERIC-FLOW-SUGGESTIONS-CONFIRM-20261210.md`, ID `GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC`.
GFC-01..02: `portal-i18n.js` thêm `197` khóa `genericUi.*` cân bằng `VI/EN/ZH` trước `verifyEqualKeysets()`, không cắt khối hậu ảnh cuối tệp; `portal.js` (`3a` flow/payload/notes/form/result/workspace) dùng `uiText("genericUi.*", ...)` bảo toàn `flow.message`/reason/source, HTML escaping và giữ byte-identical ở `/documents/*`, `/image/{edit,background-cleanup,brand-overlay,storyboard-grid,resize,history}`, `/features/image`; GFC-03..04: `3b`/`3c` suggestions, confirm, tracking `/jobs/{id}` và `integration.js` tách `severity="error"` (`.portal-toast--warning[role="alert"]`) khi `status` thuộc `failed`/`failed_no_charge`/`error`/`guarded` — Chrome cô lập (`9/9` route, `3/3` luồng `vi/en/zh` trên `/video/product`, `0` console/page/HTTP error); GFC-05..06H: giữ engine/wallet/CI scripts, adapter `generic-flow-suggestions-confirm-historical` (`42` records, `197` rows) đạt `179/179` sweep, `356/356` critical Web App, `158/158` route-engine, `160/160` realtime/auth, `110/110` Node shared/3abc/reconnect; GFC-07: ĐÃ PHÁT HÀNH PR #878 (`70f6fe12`, PR CI `48443836630` / Main CI `48449491874` `4/4` PASS `570/570` PNG, VPS `48454850218` active, SHA `portal.js`/`portal-i18n.js`/`integration.js` khớp).

## Music `2c` — cùng Issue689

Phiên `PHIEN-MUSIC-UPLOAD-COPILOT-20261209.md`, ID `MUSIC-UPLOAD-COPILOT-2C`.
MUC-01..02: `portal-i18n.js` thêm `154` khóa `VI/EN/ZH` (`63` `musicUploadUi.*` + `91` `assistantReply.*`) và dùng `localizedNumber(balanceXu)`; `/music/upload` sạch chữ kỹ thuật, khóa chọn tệp khi upload tắt, lưu bản nháp `POST /api/v1/workspace/drafts` `200` trên Chrome cô lập (`12/12` tổ hợp); MUC-03..04: Copilot bỏ route chết `/music/direction` (thay bằng `/music`, `/media-workspace/music-directions`, `/music/sfx`), `3` locale × (`8` welcome + `11` chip + free-text fallback) `0` rò VI/khẳng định sai/tự chuyển trang, `21/21` route `200`, `blocked: {}`; MUC-05..06H: giữ engine/route, adapter `music-upload-copilot-historical` đạt `177/177` sweep (`presentation-a/b`, `partition`, voice, `2c`), `57/57` Node `2c`, `32/32` Python historical/contrast; MUC-07: ĐÃ PHÁT HÀNH PR #877 (`9426407e`, PR CI `48358874292` / Main CI `48400477817` `4/4` PASS `570/570` PNG, VPS `48408685815` active, SHA `portal.js` & `portal-i18n.js` khớp).

## Music `2b3` — cùng Issue689

Phiên `PHIEN-MUSIC-SFX-FIXED-RESULT-COPY-20261209.md`, ID `MUSIC-SFX-FIXED-RESULT-COPY-2B3`.
MFR-01: `SFX_CUE_SHEET_PRESET_MAP` VI đồng bộ `07B2` (`Nhấn khi hé lộ`, `Nhấn chú thích / lời kêu gọi`); MFR-02: kết quả Music/Composer VI dùng thuật ngữ thuần Việt (`Gợi ý hướng âm nhạc`, `nhịp/phút`, `không lời hát`, `bản quyền`, `tác vụ xử lý`); MFR-03: kết quả SFX VI tự nhiên (`Bảng gợi ý hiệu ứng âm thanh`, `Mở đầu`, `Chuyển đoạn / bằng chứng`, `Kết thúc / lời kêu gọi`, `chưa có mốc thời gian hay tệp âm thanh thực`); MFR-04: EN sạch `CTA`, giữ `Opening` (`89` Py + `100` Node + `24` tổ hợp/`8` compose POST Chrome cô lập PASS); MFR-05..06H: giữ nguyên schema, `sfxCueSheetContentsAreSafe`, Memory parity, `blocked: {}`, leaf helper `music-sfx-fixed-result-copy-historical.mjs` đạt `32/32` + `218/218` pin + `177/177` Py static; MFR-07: ĐÃ PHÁT HÀNH PR #876 (`282d00e4`, CI `48322105578`/`48331039398` PASS, VPS `48340015755` active, SHA `copyfast_music_media.py` `2172956f...` khớp).

## Music07B2 — cùng Issue689/comment7437024783

Phiên `PHIEN-MUSIC-PLANNING-NATURAL-COPY-20261209.md`, ID `MUSIC-PLANNING-NATURAL-COPY-07B2`.
MNC-01: 14 hàng `portal-i18n.js` VI/EN/ZH tự nhiên, giữ `{choice}`; MNC-02..03: 24 tổ hợp form + 6 lượt compose POST thật đạt trên Chrome cô lập (`0 overflow`, `0 lỗi`); MNC-04..06: giữ 5 preset/phím/backend/no-provider; MNC-07H: helper lịch sử JS/Py + allowlist downstream đạt (`145+112+74` Node, `50+97+9` Py); MNC-08: ĐÃ PHÁT HÀNH PR #875 (`4fe305fc`, CI `48144290288`/`48178754671` PASS, VPS `48205651709` active, live bundle SHA khớp). Chuỗi backend `copyfast_music_media.py` xử lý ở `2b3`.

## RT compact extension — cùng Issue675/RT-AUDIO-CLARITY

Phiên `PHIEN-RT-COMPACT-UI-20261206.md`, IDRTCOMPACT-20261206.
CU1actualcapturegraph original/dubgain,PCMgiữ nguyên;CU2mute/change/unmute
vàduck/restore;CU3shortcaption1440/768/360area,opacity/sourcecontrols;
CU4longVI28px/400pxviewportscroll;CU5keyboardpill,contrast>=4.5;
CU6Stopfalse/reject/pending/successvàstaleStopkhôngẩnhaymởkhóaphiênkế;
CU7CAPTION_ONLYvàTTSwarningvisible;
CU8popupIDs/options/authfixture;CU9icons/ZIPexact/CI/runtime;CU10installed
Chromeidentity/reload/pin/realcapture→caption/VIvoice→Stop/export.
CU1–CU8 là offline/providerfree;CU9/10 là cổng riêng, không tick từHTTP200.
Case sửa tại nguồn này; không tạo tracker hoặc paidStart trùng.

## RT early-stop extension — cùng Issue675/RT-AUDIO-CLARITY

Phiên `PHIEN-RT-EARLY-STOP-20261206.md`, ID `RTEARLY-20261206`.
ES1 fatal event dừng capture, giữ retry data; ES2 close4410 không reconnect;
ES3 old close không tác động successor; ES4 nonfatal/current1006 giữ hành vi;
ES5 background gửi một SESSION_FAILED đúng tab; ES6 Stop/PCM/ACK/playback
comparator và test cũ; ES7 exact downloaded package/source; ES8 installed
Chrome capture→dịch/VIvoice→Stop/export thật. ES1–ES6 offline đã có bằng
chứng; ES7/ES8 vẫn mở. Không chạy provider trong test synthetic.
Sửa case tại nguồn này trước, không mở tracker/checklist cạnh tranh.

## RT pending-Start Cancel — cùng Issue675/RT-AUDIO-CLARITY

Phiên `PHIEN-RT-CAPTURE-CANCEL-20261204.md`. CC1 Cancel khi readiness/native
pending; CC2 late grant/reject không admission/ghi đè successor; CC3 hủy giữa
fetch/JSON cleanup exact session/CSRF; CC4 cleanup lỗi có explicit singleflight
Stop retry; CC5 unknown/5xx/missing ID giữ chốt, không targetStop giả; CC6 known
refusal mở lại Start; CC7 capture/Stop/playback/meter/readiness/history giữ.
Local18focused+54surrounding client test và30history/6partition đạt;10browser tổng hợp.
CC-LIVE: native chooser/capture thật/đầu raVI chưa chứng minh.

## RT snapshot/receipt — cùng Issue675/RT-AUDIO-CLARITY

Phiên `PHIEN-RT-SNAPSHOT-RECEIPT-20261203.md`, ID `RTRECEIPT-20261203`.
RS1 stale seq/audio/terminal snapshot; RS2 committed usage trước POST;
RS3 RAM không advance khi usage write lỗi; RS4 ACK rollback/restart exact-body
replay; RS5 duplicate ACK hai worker; RS6 legacy boundary và overlap conflict;
RS7 tail/block debt và HTTP pending; RS8 legacy/early WebSocket Stop không
retry tail trong outer finalizer; RS9 caller transaction rollback/schema;
RS10 old source authority/pins và protected engine/auth/route comparators.
Mỗi case có DB tạm/fixture giả, không provider; runtime/live gate riêng.

## RT socket-close follow-up — cùng Issue675/RT-AUDIO-CLARITY

Giữ Tester`PHIEN-RT-PLAYBACK-STOP-20261203.md`. SC1:currentclose
1000/1001/1006/1011/4001 cleanup track/audio,Start dùng lại,một ownedStop,
báo disconnection không raw reason. SC2:oldclose không dừng/ghi đè successor.
SC3:lateclose sau userStop không lặp Stop/status. Giữ đủ10lifecycle cũ,
late-settlement. SC-LIVE:disconnect/fulloutput còn mở,không đổi timeout/engine.

## RT-PLAYBACK-STOP-20261203 — cùng Issue675/RT-AUDIO-CLARITY

Nguồn Tester:`PHIEN-RT-PLAYBACK-STOP-20261203.md`;không mở trackertrùng.
Case PS1:actualprocessor/socket/DOM/decode kiểm normal;PS2:Stop close/reset;
PS3:pendingdecode sauStop/successor vàoldsocket bị chặn;PS4:mutegiữa decode;
PS5:closereject cleanup;PS6:Stopchồng/StarttrongStop không tạo phiênsớm;
PS7:late settlement vẫn hiện.10case executable đạt trong nhóm50.
PS-LIVE vẫn mở:physicalplayback/Stop thật,không suy từ fixture Node.

## RT-CONTEXT-WEB-20261203 — Issue675, cùng RT-AUDIO-CLARITY

Phiên READY: `PHIEN-RT-CONTEXT-20261203.md`. Sửa case tại đây trước;
không mở tracker hoặc test trả phí trùng.

| Case | Mức | Điều kiện đạt | Bằng chứng |
|---|---|---|---|
| CTX-W1 | nặng | Request2 đợi translation1, không đợi TTS1; cancellation không hủy predecessor | admission tests + cross-repo TCP5 |
| CTX-W2 | nặng | Latest3 prior turns, gồm TTS-pending, dedup/order/isolation; không current/future/empty | snapshot tests |
| CTX-W3 | nặng | Context kể cả[] đòi exact int1; legacy/Caption-only giữ nguyên | transport tests +52legacy |
| CTX-W4 | nặng | Hai PR đúng HEAD/CI; chưa deploy Web trước Bot capability | release gate còn mở; không phải LIVE |

## RT-STOP-DIAGNOSTICS — 02/12/2026, Issue675

Nguồn: [báo cáo hẹp](../docs/reports/SUBDUB_STOP_DIAGNOSTICS_20261202.md).
Sửa case phải sửa nguồn trước; dùng tracker/checkpoint hiện hữu.

| Case | Mức | Điều kiện đạt | Bằng chứng tại source checkpoint |
|---|---|---|---|
| RT-STOP-CAUSE | nặng | Lỗi trước/sau STT, dịch, TTS có một warning mã hữu hạn và media-event cuối | 4 ca thực thi pipeline thật, in-memory transport |
| RT-STOP-PRIVATE | chặn | Exception/code lạ không ghi ID/text/token/URL/traceback; chỉ UNCLASSIFIED | Sentinel privacy; không exc_info |
| RT-STOP-CLEAN | nặng | Thành công/hủy không log failure; không đổi commit, public error, close/persist | 2 ca success/cancel và 3 terminal gateway |
| RT-STOP-REGRESSION | nặng | Không đổi 2 active/4 pending, claims, wallet/accounting, transport/auth | 74 test + 4 subtest đạt; diff/semantic comparator riêng |
| RT-STOP-DELIVERY | chặn | Exact-head CI, merge/tree, Web-only deploy và runtime đúng | Chưa thực hiện ở checkpoint nguồn |
| RT-STOP-LIVE | chặn | Một replay hữu hạn sau deploy xác định first stop; không suy từ HTTP200 | Chưa chạy; không báo toàn bộ realtime PASS |

## VNF — trạng thái và kết quả Giọng nói, 02/12/2026

Nguồn `PHIEN-VOICE-FLOW-NATURAL-20261202.md`, cùng Issue689.
Case: VNF-COPY, VNF-GUARDS, VNF-HISTORY, VNF-NATIVE, VNF-EVIDENCE,
VNF-PROTECTED, VNF-DELIVERY. Sửa case phải sửa nguồn trước.
FLOW04 chỉ 24 hàng từ điển/71 giá trị VI/EN/ZH, giữ một ZH; không đổi
chức năng. Native và phát hành còn mở, không tạo Issue/Project trống.

## SubDub capture/admission — 02/12/2026, Issue675

Nguồn: [báo cáo capture](../docs/reports/SUBDUB_CAPTURE_ADMISSION_20261202.md).
Đây là kiểm tra lifecycle, không thay nghiệm thu audio/quality/live.

| Case | Mức | Điều kiện đạt | Bằng chứng tại checkpoint |
|---|---|---|---|
| RT-CAP-WAIT | nặng | Picker còn chờ không POST session; chờ hơn TTL vẫn cấp token mới sau capture | RED token age 601000ms → GREEN 0ms |
| RT-CAP-ABORT | nặng | Unsupported/cancel/no-audio không tạo session; lỗi cụ thể còn hiện; Start retry được | Test VM và Chrome component |
| RT-CAP-ADMISSION | nặng | HTTP/network/JSON lỗi dừng track; track ended khi POST pending không mở socket và dọn đúng session | Test VM; Chrome kiểm real MediaStreamTrack ended ở nhánh HTTP403 fixture |
| RT-CAP-DEDUP | nặng | Hai Start dùng một picker, một admission và một socket | Test deferred-picker; readiness/Stop-Start cũ giữ |
| RT-CAP-PROTECTED | nặng | Không đổi token/auth/ví/provider/engine/Bot/extension/worker; giữ old source pins | 23 client + 22 source/history đạt; không cộng nhóm thành live coverage |
| RT-CAP-DELIVERY | chặn | Exact-head CI, merge/tree, Web-only deploy, runtime và live smoke riêng | Chưa thực hiện ở checkpoint nguồn |
| RT-CAP-LIVE | chặn | Capture thật, ASR/dịch, tiếng Việt nghe được, Stop/artifact đúng | Owner đã trả quyền; init cũ được hủy bằng reload; chờ phát hành rồi test, chưa PASS |

## VNS — hướng dẫn biểu mẫu và thêm giọng, 01/12/2026

Nguồn `PHIEN-VOICE-STEPS-NATURAL-20261201.md`, cùngIssue689.
Library02/PR844 đã giao363ec327; các mốc chưa giao bên dưới là lịch sử.

| Case | Mức | Điều kiện đạt | Hiện trạng |
|---|---|---|---|
| VNS-COPY | vừa |11câu mớiVI/EN/ZH vàdraftNotegiữ |Primary21đạt sau18RED |
| VNS-GUARDS | nặng |Quyền/action/upload/consent/count/0/escape/quotegiữ |RawprimaryvàVoice đạt |
| VNS-HISTORY | nặng |11rowinverse/10hooks/oldpinsassertionsgiữ |Node634/Python101đạt |
| VNS-STT-SETUP | vừa |Dependencythật,khôngnớitest |STT27đạt sau1dòngAG |
| VNS-NATIVE | nặng |24ca/78chữ/24PNGthật,nativeinteraction |Đạt9keymới+1giữ;2keyunit-only |
| VNS-EVIDENCE | nặng |Ảnh/hash/host/source/POSTcounterkhớp |24ảnhđãkiểm,hostexit0/POSTkhớp/0lỗi |
| VNS-PROTECTED | nặng |Ngoài11hàngappBASEexact,provider/ví/data0 |Đã đo |
| VNS-DELIVERY | nặng |Metadata/provenance/CI/merge/Webdeploy/receipt |Mở |

## SubDub realtime early pipeline — 01/12/2026

Tracker hiện hữu: Issue675, checkpoint PR836; không mở tracker trùng.
Chỉ làm live sau source/CI/deploy đúng revision. Không gọi provider trong unit test.

| Case | Mức | Điều kiện đạt | Hiện trạng |
|---|---|---|---|
| RT-STREAM-WIRE | nặng | HMAC body, NDJSON split UTF-8, identity/order, EOF, không retry hoặc lộ lỗi | 22 test đạt |
| RT-STREAM-ORDER | nặng | Hai job/bốn outstanding; caption sau không đợi TTS trước; audio/commit không đảo hoặc vượt failed gap | 6 test đạt |
| RT-STREAM-SOCKET | nặng | Token/owner thật, real PCM/ingress/claims; Stop REST/control, reconnect, malformed-control, old-send/receive race và buffered replay order | 14 ca; chạy cùng nhóm trước push, số đo trong report |
| RT-STREAM-HISTORY | vừa | Giữ nguyên authority/151-source assertions; chỉ đảo bốn seam đã pin, chặn partial/change/duplicate | 22 Node và 5 Python trong nhóm kiểm đạt |
| RT-STREAM-LIVE | chặn | Sau deploy: video NASA đã duyệt, phụ đề, tiếng Việt nghe được, render/playback timing và Stop đúng | Chưa chạy bản mới; LIVE-A/B/C/D và quality/export/stability gốc vẫn mở |


## VNL — thư viện giọng và kết quả, 01/12/2026

Nguồn `PHIEN-VOICE-LIBRARY-NATURAL-20261201.md`, cùng Issue689/
comment7303916474. VNG01/PR843 đã giao32ae94bb; các trạng thái phát
hành mở của VNG ở bên dưới là lịch sử.

| Case | Mức | Điều kiện đạt | Hiện trạng |
|---|---|---|---|
| VNL-COPY | vừa | 18 ca render chữ Việt/Anh/Trung trên trạng thái thật | Đạt sau 18 lỗi chữ cũ |
| VNL-STATE | nặng | 3 ca bảo vệ, read-state/flags/escape/cap/không tệp giả | Đạt; read-state19 và VNG01primary15 giữ |
| VNL-REDGREEN | vừa | Primary raw21, không adapter, expected độc lập | RED3/18→GREEN21; cụm55 đạt |
| VNL-HISTORY | nặng | Leaf riêng tám dòng, giữ old assertions/BASE/pins | JS11, old Node263, cụmPython65 đạt; R1 lỗi đã được R2 sửa |
| VNL-NATIVE | nặng | 12 trang/24 chữ, ba locale/hai size, preference thật | Đạt; bốn khóa khác unit-only |
| VNL-EVIDENCE | vừa | 18 ảnh thật/hash, 0 lỗi/tràn/extra POST, host sạch | Đạt, xem ba ảnh đại diện, source5 giữ |
| VNL-PROTECTED | nặng | Ngoài tám dòng app giữ; không provider/ví/data | Đảo ngoài tám dòng về BASE LF exact |
| VNL-DELIVERY | nặng | Metadata/CI artefact/merge/deploy/đối chiếu/receipt | Mở, không nhầm với PR843 đã giao |

## VNG — tám hướng dẫn Giọng nói,01/12/2026

Nguồn `PHIEN-VOICE-NATURAL-GUIDANCE-20261201.md`, Issue689/
comment7290427857. WSH/PR842 bên dưới đã giao1d42e089, receipt33317
ký tựexact; các dòng mở phát hành cũ là lịch sử.

| Case | Mức | Điều kiện đạt | Hiện trạng |
|---|---|---|---|
| VNG-LOCALE | vừa |12source-rendercase, tám helpVI/EN/ZH và liên kết trợ năng |12đạt sau12REDwording |
| VNG-CONTROLS | nặng |3case bảo vệ input/0/consent/MIME/Unicode/không mutate |3đạtBASEvàcandidate |
| VNG-REDGREEN | vừa |15ca nguồn thật từ12lỗi chữ lên15đạt | Đạt; testRAWexactAG |
| VNG-HISTORY | nặng | CụmVoice vài18n, lỗi cũ tách riêng |81ca78đạt/3STToldFAIL; bundle16đạt;historicaldict137JS/77Pyđạt0lỗi sauCIamendment |
| VNG-NATIVE | nặng |24caVI/EN/ZH×2size×4route,60help, ngôn ngữ thật |24đạt/60help/6groupstrên9ca07c85 |
| VNG-EVIDENCE | vừa |24ảnh thật/byte/hash,0tràn/lỗi/ngoài scope, sạch nguồn/host |24PNGkiểm/hash/xemđạidiện,hostSTOP0/5hashheld/POSTkhớp |
| VNG-PROTECTED | nặng | App chỉ8dòngi18n, ngoài scope giữ |8dòng đảo toànBASELF; testRAWexact |
| VNG-DELIVERY | nặng | CIactualartifact/mergeexacttree/Webdeploy/runtime/receipt | Mở |

## WSH — phiên Workspace đã kết thúc,01/12/2026

Nguồn: `PHIEN-WORKSPACE-SESSION-HANDOFF-20261201.md`, Issue689/
comment7289759213, spec `2026-12-01-workspace-current401-handoff.md`.
Không đánh dấu ứng dụng đạt từ RED hoặc một quan sát Voice riêng.

| Case | Mức | Điều kiện đạt | Hiện trạng |
|---|---|---|---|
| WSH-EXPIRED | nặng | Owned drafts401/auth401 -> login đúng2route×3locale |6caGREEN trong25; native chờ |
| WSH-AUTHORITY | nặng | Auth200/403/5xx/network/timeout không ép logout; hữu hạn8000ms | GREEN trong25; thiếuAbortController failclosed0GET |
| WSH-NEGATIVE | nặng | Draftsnon401/schema/ready200 giữ hành vi |7BASEcontrols đạt cùng stale controls |
| WSH-OWNERSHIP | nặng | Request/route/session/token/email mới thắng; oldread không handoff | Pending/competingGREEN |
| WSH-PROTECTED | nặng | Chỉ loader; không đổi shared/auth/backend/money/provider |2đoạn đảo vềBASE, ngoài loader giữ |
| WSH-NATIVE | nặng | Native logout tabB -> hai401 -> login thật/VI/next/password rỗng/2PNG | PASS42b43c65/5hash/hostSTOP0/0lỗi |
| WSH-REGRESSION | vừa |79Node/66Python+2oldFAIL cùngID,0lỗi mới | Lịch sử khôi phục80Node/122Python latestcase;2oldFAIL giữ nguyên |
| WSH-DELIVERY | nặng | GREEN/CIartifact/merge/Web/runtime/receipt riêng | Mở |

## AUTH-PASSWORD-TOGGLE-CONTRAST-01 — Issue689/comment7263620197

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| ATC-DARK | nặng | Rê chuột/focus trên Hiện/Ẩn,login/register | Chữ nhỏ>=4.5:1,khôngđổinền/geometry | Native72,minimumdark6.146926 |
| ATC-LIGHT | nặng | Cùng thao tác ở bản sáng,3locale/3901440 | Màu/bố cục cũgiữ,ratiođạt | Native72,minimumlight5.332450 |
| ATC-NATIVE | nặng | Native CSS component với rawCSS | RED2PASS2FAIL trướcfix→4PASSsaufix |4case nằm trongaggregate167PASS |
| ATC-KEYBOARD | vừa | Tênnút/nhãn/Tab/skip/Entervàredirect | Khôngchạm phầnđúng;giữledger6views/5redirect |90names/84Tabsteps/6PNG,khôngfullAX |
| ATC-PROTECTED | nặng | Reversepair/hashes/source vàoldcontracts | Chỉ1CSSpair;JS/auth/motiongiữ;0newfail |167PASS,4FAIL3setupERRORsameBASE |
| ATC-DELIVERY | nặng | CIđúngHEAD→merge→Web→publicstates→receipt | Bằng chứngtừngbước,khôngtừlocalclaimlive | Phát hành còn mở |

PR834đãgiaoCI46314959067/Web46318351092/runtime04ff62e2;
receiptIssue7260121766/PR7263806276 đọc lại,bốn ôtick.
Cácmốc nativePENDING bên dưới làlịchsử trướcgiao.

## AUTH-NATIVE-VALIDATION-20261130 — Issue #689/comment7260121766

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| NV-MESSAGES | nặng | Thiếu thư/sai định dạng/mật khẩu ngắn, VI/EN/ZH | Lời nhắc theo ngôn ngữ Web, native flags giữ | Primary27/27 và Chrome9 ca |
| NV-CORRECT | nặng | Sửa thành thông tin hợp lệ | Xóa đúng lời nhắc, không tạo lỗi mới khi gõ | Chrome9 corrections |
| NV-BOUNDARY | nặng | Lỗi riêng/form khác/MFA/ô rời | Không sửa ngoài login/register | Chrome12 guards; fixture DOM không phải MFA thật |
| NV-RULES | nặng | Đối chiếu loại/required/min/max/form | Điều kiện nhập và gửi form giữ nguyên | Native attributes và source comparator;0submit |
| NV-HISTORY | nặng | Thiếu/đổi/lặp/cắt dở/EOL/byte ngoài vùng | Chỉ bóc đúng5record/5marker, pin/assertion cũ giữ | Pinaa928bcd…; chưa chạy aggregate |
| NV-DELIVERY | nặng | Nguồn→hồi quy→CI→merge→Web→đối chiếu | Có bằng chứng đúng bản ở mỗi bước | Chưa phát hành phần nhập liệu |

PR833 đã giao: CI46291863197, Web46312325723, runtimeb232a632;
receipt Issue7259135886/PR7262955853 đọc lại đúng. Những dòng Telegram
PENDING bên dưới là lịch sử. Không suy auth thật từ kiểm lời nhắc.

## AUTH-TELEGRAM-FEEDBACK-20261130 — Issue #689/comment7259135886

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| TG-ERRORS | nặng | Đọc lỗi hết hạn/status và chưa sẵn sàng/start, VI/EN/ZH | Chỉ đúng hai cặp endpoint/code được dịch, giữ payload | Raw candidate đúng target và 6 HTTP lỗi/DOM |
| TG-TOASTS | nặng | Start thành công và complete thành công | Hướng dẫn mở/xác nhận/quay lại; complete dùng loginSuccess, giữ route | Boundary doubles, không Telegram/Bot thật |
| TG-GUARDS | nặng | Lỗi lạ/endpoint khác/unknown resume và auth cũ | Không dịch đoán hoặc thêm thông báo; hidden pending giữ | Candidate42/42, review không finding; hồi quy sau ghép PENDING |
| TG-REAL | nặng | Xem lời HTTP qua api/resumeTelegram/toast thật trong login DOM | Phân biệt HTTP/DOM với user-driven popup hoặc auth thật | 6 ca/6 PNG, host0, 0 account/session/challenge DBtạm |
| TG-HISTORY | nặng | Thiếu/đổi/lặp/cắt dở/EOL/byte ngoài vùng | Chỉ bóc đúng9record/9marker, pin/assertion cũ giữ | Pinc958f795…; dự kiến103Node/102Python, chưa chạy |
| TG-DELIVERY | nặng | Nguồn→hồi quy→CI/ảnh→merge→Web/runtime/assets/receipt | Có bằng chứng mới đúng nguồn ở từng bước | LOCAL_BUILD_REGRESSION_PENDING; phiên TG riêng |

PR832/MFA đã giao: CI46284364909, Web46289842938, runtime
ace841722e7618420bdd4a063762f35789bb620f. Receipt Issue689/7258216101
và PR832/7259775900 đọc lại đúng, 4 ô delivery đã tick.
Các dòng PENDING của phiên MFA bên dưới là lịch sử trước giao.
Lượt Root nhầm target21/21 không tính candidate/workerfail; chỉ42PASS
đúng target được giữ. Chưa real Telegram/production; toàn goal mở, motion cuối.

## AUTH-MFA-FEEDBACK-20261129 — Issue #689/comment7258216101

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| MFA-ERRORS | nặng | Đọc bảy lỗi đã biết ở VI/EN/ZH | Đúng endpoint/locale; unavailable nói rõ chưa đăng nhập | 30 raw candidate; 3 unavailable HTTP/DOM, không form MFA |
| MFA-SUCCESS | nặng | Yêu cầu mã, hoàn tất MFA, đăng nhập mật khẩu | Required chỉ hướng dẫn; success dùng câu đúng locale, giữ cleanup/route | 9 raw candidate; 3 password-login form thật trên DB tạm |
| MFA-GUARDS | nặng | Lỗi lạ/prototype/endpoint khác và login/register cũ | Không dịch đoán, không đổi request/error.payload/quyền | Aggregate candidate 39/39, review không finding; hồi quy sau ghép PENDING |
| MFA-REAL | nặng | Xem lời thật trong DOM và toast trước điều hướng | Ghi đúng phạm vi HTTP/DOM, không nhận MFA factor hoặc trang đích đã đạt | 6 lượt/6 PNG, host exit 0; unavailable qua api/toast trích thật, dashboard chủ động chặn |
| MFA-HISTORY | nặng | Thiếu/đổi/lặp/cắt dở/EOL/byte ngoài vùng | Chỉ bóc đúng 10 record/10 marker, giữ pin/fixture/assertion cũ | Pin7569fac1…; dự kiến114Node/113Python, chưa chạy |
| MFA-DELIVERY | nặng | Nguồn→hồi quy→CI/ảnh→merge→Web/runtime/assets/receipt | Mỗi bước có bằng chứng mới đúng nguồn | LOCAL_BUILD_REGRESSION_PENDING; phiên MFA riêng |

PR831/Register đã giao: CI46278339100, Web46281970042, runtime
966d4a2b4d4e6b1bb6b50880152e4c57f114956d. Receipt Issue689/7256220861
và PR831/7258670638 đọc lại đúng, 4 ô delivery đã tick.
Các dòng “chưa phát hành” trong phiên Register bên dưới là lịch sử.
MFA thật/production/signed destination chưa thử; toàn goal mở, motion cuối.

## AUTH-REGISTER-FEEDBACK-LOCALE-20261129 — Issue689/comment7256220861

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| RFL-INVALID | nặng | Địa chỉ native chấp nhận nhưng backend từ chối,VI/EN/ZH | INVALID_EMAIL hiện lời tự nhiên đúng ngôn ngữ |3HTTPcandidate/3ảnh |
| RFL-SUCCESS | nặng | Tạo tài khoản thử mới,VI/EN/ZH | Toast trước chuyển trang và notice sau chuyển đúng lời có điều kiện;không cookie đăng nhập |3HTTPsuccess/3ảnh,3account DBtạm |
| RFL-GUARDS | nặng | LOGIN_DENIED/lỗi lạ/endpoint khác/success/HTTPfailure | Không dịch đoán hoặc đổi request/error.payload/nhánh khác |12rawAPI/submitAuth theo ledger |
| RFL-REAL | nặng | Gửi form và xem password/button/clear draft/route | Cleanup và handoff thật giữ;không giả phản hồi API |6HTTPthật,0error/egress/block,hostexit0 |
| RFL-HISTORY | nặng | Thiếu/đổi/lặp/cắt dở/EOL/byte ngoài vùng | Chỉ bóc đúng5record,pin/fixture/assertion cũ giữ |59Node/58Python,reviewriêng khôngfinding |
| RFL-DELIVERY | nặng | Nguồn→CI/ảnh→merge→Web/runtime/assets/receipt | Bằng chứng từng bước và đúngtree | Chưa phát hành;phiênRFL |

PR830 đã giao: CI46263522523,Web46266837549,runtime7fc8e31a,
456ảnh;receiptIssue689/7254875478 vàPR830/7256497713 đã đọc lại.
ALE bên dưới là lịch sử,không mở lại lượt kiểm đã đạt.

## AUTH-LOGIN-ERROR-LOCALE-20261129 — Issue #689/comment7254875478

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| ALE-LOCALE | nặng | Nhập sai thông tin trong dữ liệu thử riêng, VI/EN/ZH | Thông báo đúng ngôn ngữ, không tiết lộ có tài khoản hay không | 9 ca API, 3 lượt HTTP thật/3 ảnh |
| ALE-BOUNDARY | nặng | Endpoint/mã lỗi khác và nhánh thành công | Giữ nguyên thông điệp/dữ liệu/request; không đoán dịch | Bộ API thô đã đạt, hash candidate khớp |
| ALE-CLEANUP | nặng | Sau lần gửi thất bại | Mật khẩu xóa, nút mở lại, không chuyển trang đã đăng nhập | Ba lượt HTTP cô lập |
| ALE-HISTORY | nặng | Thiếu/đổi/trùng/cắt dở/mixed EOL/byte không sở hữu | Chỉ bóc đúng bốn record; pin và assertion cũ giữ | 48 Node/47 Python, review riêng không finding |
| ALE-DELIVERY | nặng | Nguồn → kiểm → gộp → cập nhật Web → đối chiếu | Bằng chứng từng bước | Chưa phát hành ứng viên |

PR #829 đã giao: CI46254880947, Web46258413504, runtime3decca55;
48 trạng thái công khai/12 ảnh, receipt Issue689/7254081691 và
PR829/7255668083 đã đọc lại đúng. APN bên dưới là lịch sử.

## AUTH-PUBLIC-NATURAL-20261129 — Issue689/comment7254081691

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| APN-COPY | nặng | Đọc lời đăng nhập/tạo tài khoảnVI/EN/ZH | Không câu triển khai/nội dung lẫn ngôn ngữ;giữ tên dịch vụ |49giá trị/177chuỗi;rawprimarytheoledger |
| APN-NOTICES | nặng | Năm thông báo xác minh và lý do lạ | Tiêu đề tự nhiên,hướng dẫn/cảnh báo đúng;allowlist/escaping giữ |actualqueryNoticerawtests vàbrowser |
| APN-REGISTER | nặng | Mở thông báo sau đăng ký | Vẫn xác nhận có điều kiện,không hứa thành công mọi trường hợp |raw3locale/actualHTTP |
| APN-TELEGRAM | nặng | Đọc nút và hướng dẫnTelegram | Giữ tên/handle/cách dùng/cảnh báo,không đổi đăng nhập |sourcebytecomparator/nativeviews |
| APN-BRAND | vừa | Đọc đầu trangVI/EN/ZH | Không lặpTOAN AAS hai dòng;nhãn phụ đúngngônngữ |3headerRED→GREEN+3desktopdelta |
| APN-LOCALE | nặng | BấmVI→EN/EN→ZH/ZH→VI | ĐúngURL/HTMLlang,form/fields còn đủ |3clickHTTPthật,0error/egress |
| APN-HISTORY | nặng | Thiếu/đổi/lặp/mixedEOL/unknownbytes | Chỉbóc2recordđúng;khôngnớipin/assertioncũ |73Node/72Pythonuniqueledger |
| APN-DELIVERY | nặng | Đúngnguồn→CI/ảnh→merge→Web→runtime/assets | Mỗi bước bằngchứngriêng |Chưa phát hành;phiênTester APN |

PR828 đã giao runtimece312020;phần chưapháthành SDM dưới là lịch sử.

## AUTH-DRAFT-SUBDUB-20261129 — Issue689, kiểm tại máy đã khép

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| SDM-MODES | nặng | Đổi bốn chế độ bằng nút thật | Cấu hình mới nhất/định dạng riêng/0 và200 giữ | AC1 mỗi VI/EN/ZH |
| SDM-AUDIO | nặng |35→tắt→bật;58 qua mode;số ngoài giới hạn | Khôi phục đúng mức;mute acknowledgement đúng | AC2 mỗi VI/EN/ZH |
| SDM-RETURN-RELOAD | nặng | Mở kho giọng,quay về,rồi tải lại | Trở về giữ nháp;reload về mặc định,same account | AC3/4 mỗi VI/EN/ZH |
| SDM-ACCOUNT | nặng | A→logout thật→401→B cùng trình duyệt | B không giữ giá trị hay mức khôi phục của A | AC5 mỗi VI/EN/ZH |
| LOGOUT-LANGUAGE | nặng | Logout vi/en/zh và phản hồi đổi state | Trang đăng nhập đúng ngôn ngữ được chụp trước await |9raw primary theo ledger;EN/ZH AC5 hồi phục |
| LOGOUT-PROTECTED | nặng | API lỗi;đầu vào history thiếu/đổi/lặp | Không điều hướng giả thành công;chỉ bóc đúng2edit |1affected reject;17Node/15Python pressure |
| SDM-DELIVERY | nặng | Đúng nguồn→kiểm kho→merge→Web→đối chiếu | Bằng chứng từng bước,không suy LIVE từ200 | Chưa phát hành;phiên Tester riêng |

PR827/Dịch tài liệu đã giao runtime65a58a92;phần ghi “chưa phát hành”
của DTC bên dưới là lịch sử. Không kiểm lại đợt đã giao.

## DOCUMENT-TRANSLATION-COPY-20261129 — Issue689, đang kiểm tại máy

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| DTC-LANGUAGE | nặng | Biểu mẫu/trạng thái/kết quả/theo dõi VI/EN/ZH | Lời tự nhiên, giữ dữ liệu và nội dung khách | 106 bài riêng biệt:103 gộp+3 sửa đúng phần sai |
| DTC-CONTROLS | nặng | Lưu nháp/cập nhật/báo giá/xác nhận/mã theo dõi | Nút/quyền/giá trị/liên kết/giới hạn giữ | So BASE trước kiểm lời; 12 màn sản phẩm khác giữ nguyên |
| DTC-READABLE | nặng | 390/1440 sáng/tối, nhập/chọn/Tab | Ô nhập16px, chữ>=4,5:1, không cột trống/tràn |72màn/24ảnh;min5,522:1;0lỗi/tràn/kết nối ngoài |
| DTC-DELIVERY | nặng | Kiểm nguồn→gộp→cập nhật riêng Web→đối chiếu | Có bằng chứng từng bước; không suy từ HTTP200 | Chưa phát hành; PHIEN-DOCUMENT-TRANSLATION-COPY-20261129 |

PR825 của CUSTOMER-LANGUAGE-CLEANUP dưới đã giao, bản đang chạy
`70a8fe9f`; các dòng chưa phát hành của đợt cũ là lịch sử.

## CUSTOMER-LANGUAGE-CLEANUP-20261128 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| CLC-COPY | nặng |Đọc tài khoản/thiết lập/ngôn ngữ bằng VI/EN/ZH |Lời tự nhiên,không giải thích nội bộ,nội dung khách giữ |22ca riêng biệt theo ledger10+12 |
| CLC-PROFILE | nặng |Đọc tóm tắt và gõ ô hồ sơ |Không dòng mã mặc định;trường,giá trị,quyền,dữ liệu giữ |Renderer trước/sau và trình duyệt |
| CLC-LANGUAGE | nặng |Chọn ba ngôn ngữ,Tab,kiểm trạng thái không được lưu |Tên bản địa,radio,lưu,ARIA,footer giữ;không vùng dư |42lượt xem390tối/1440sáng,0lỗi/tràn/kết nối ngoài |
| CLC-HISTORY | nặng |Thiếu/đổi/lặp record/giá trị và thêm chữ ngoài phạm vi |Chỉ bóc48record/16giá trị đúng,không nới bài kiểm tra cũ |Nhóm đang khép;phiên riêng ghi từng lượt |
| CLC-DELIVERY | nặng |Đúng nguồn→gộp→cập nhật Web→đối chiếu |Mỗi bước có bằng chứng riêng,không suy phiên khách thật |Chưa phát hành;PHIEN-CUSTOMER-LANGUAGE-CLEANUP-20261128 |

Đợt CUSTOMER-NATURAL ngay dưới đã giao PR824. Cột “chưa phát hành”
của đợt đó là lịch sử trước lần giao,không phải trạng thái CLC.

## CUSTOMER-NATURAL-20261128 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| CN-WORDING | nặng |Bắt đầu/bộ mẫu/tài khoản/bảo mật/dữ liệu/dự án39trạng tháiVI/EN/ZH |Lời tự nhiên,không mô tả triển khai;giữ nội dung khách |134đề mục theoledger gộp/recovery |
| CN-CONTROLS | nặng |So trước/sau và chọn/gõ native |Nút/quyền/tên/giá trị/giới hạn/lệnh/dữ liệu giữ |Rawrenderer và ảnh đúngkhung |
| CN-CODE-GUIDANCE | nặng |Mã liên kết hoạt động/8mã khôi phục mẫu |Không cam kết sai;không ẩn mã để làm câu đúng |Rawprimary/ảnhcục bộ |
| CN-HISTORY | nặng |Thiếu/đổi/lặp record/khóa và nội dung lạ |Chỉ2record/413giá trị đúng được bóc;lịch sử không bị nới |7pressure cuối,595lịch sử trước,18Pythonliên quan |
| CN-DELIVERY | nặng |Đúng nguồn→gộp→Webdeploy→runtime/tài nguyên |Mỗi bước có bằng chứng;không suy phiên production |Chưa phát hành;PHIEN-CUSTOMER-NATURAL-20261128 |

## DOCUMENT-NATURAL-20261128 — Issue689, kiểm tại máy

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| DOC-WORDING | nặng | Mở danh sách/tạo/thiếu quyền/thiếu bản ghi/chi tiết4trạng thái VI/EN/ZH | Chữ tự nhiên, không từ triển khai | Raw34 |
| DOC-CONTROLS | nặng | Đọc biểu mẫu, chọn loại và gõ nội dung | Nút/quyền/tên/giá trị/giới hạn/data khách giữ | Raw34;12browser+2VI-dark |
| DOC-REPLY | nặng | Lưu giả lập và phản hồi lỗi409 | Lời hiển thị tự nhiên, raw result/data/error giữ | Actual helper/transport giả tại máy, không HTTP thật |
| DOC-HISTORY | nặng | Nguồn/khóa thiếu/đổi/lặp và nội dung lạ | Chỉ60record/304giá trị đúng được đưa về lịch sử |176Node;9Python theo ledger |
| DOC-DELIVERY | nặng | CI→merge→Webdeploy→runtime/assets | Bằng chứng từng bước, không suy phiênproduction | Chưa phát hành;PHIEN-DOCUMENT-NATURAL-20261128 |

## AUTH-RETURN-01 — Issue689, phiên AUTH-RETURN-20261128

| Case | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|
| AUTH-RETURN-VALID | Đường UI/lang/trailing slash/near-prefix | Giữ đích hợp lệ | Raw primary88 |
| AUTH-RETURN-UNSAFE | API/internal/percent/dot/control | Dùng dashboard fallback | Raw primary88;mounted4flow |
| AUTH-RETURN-ACCOUNT | Sai mật khẩu→A→logout→B | Lỗi hiện,busy/secret sạch,A không còn | Actual mountedlocalhost,8ảnh |
| AUTH-RETURN-HISTORY | Sửa/lặp/partial/đặt sai owner | Fail closed,unknown bytes giữ | Node120/Python120pressure |
| AUTH-RETURN-DELIVERY | CI→merge→Webdeploy→source/assets/cache | Gate riêng,không suy LIVE từ200 | Release pending,phiên riêng |

## ADMIN-GUARD-CUSTOMER-COPY-20261127 — Issue689, ứng viên local

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| AGC-ACTION | nặng | Đọc lý do thao tác bị khóa VI/EN/ZH |Chữ tự nhiên,không nới quyền/đổi thứ tự |129native ledger,36hero cases |
| AGC-SUPPORT | vừa | Mở guarded/loading/ready |Giữ controls/ARIA,không khung giải thích dư |Actual renderer,108view matrix |
| AGC-OPERATIONS | nặng | Mở disabled/loading/unavailable,đọc partial/manager copy |Không coi lỗi tải là rỗng,giữ quyền/role/count |Native literal/renderer |
| AGC-ACTION-SET | nặng | Payment bị khóa với Web local-action set thật |Cùng nhánh ưu tiên BASE,không sửa logic ví |3targetedGREEN,BASE diagnostic |
| AGC-HISTORY | nặng | Source thiếu/sai/lặp/đặt sai owner |Chỉ22record/5owner được inverse,unknown giữ |179Node source/198Python pressure |
| AGC-SNAPSHOT | nặng | Bộ chữ full old/new,mixed/partial/foreign locale |19oldrow hoặc31newkeys exact,unknown giữ |34pressure,3consumer recovery |
| AGC-MOBILE-KEYBOARD | vừa |390/768/1440,sáng/tối,Tab/tìm kiếm |Input16,target44,escaping,không tràn/lỗi |108uniqueviews/6ảnh |
| AGC-DELIVERY | nặng |CI→merge→Webdeploy→runtime/assets/cache/receipt |Bằng chứng từng gate riêng |Chưa phát hành;PHIEN-ADMIN-GUARD-CUSTOMER-COPY-20261127.md |

## GALLERY-NATIVE-20261127 — Issue689, đã giao PR819

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| GSC-DATA | nặng | Đối chiếu117row/351value |Đúng ID/token/số/ý nghĩa,không tự dịch dữ liệu khách |Frozen receipt/420samples |
| GSC-READ-SAVE | nặng | Đọc/tìm/chi tiết/lưuVI/EN/ZH |Native prompt thống nhất,strictlang/body,legacyVI replay |14backendPASS |
| GSC-TAXONOMY | vừa | Chọn mục tiêu/nền tảng |16native labels,IDs/unknown held |54rendererPASS |
| GSC-CURRENT | nặng | Đổi locale/session/selection/cached reuse khi chờ |Không stale merge/copy/toast/unlock;retrykey/capabilityheld |55currentnessPASS |
| GSC-RESPONSIVE | vừa | Native list/detail/loading390/768/1440 |Không tràn/emptygiả;input16,target44 |54browserviews |
| GSC-HISTORY | nặng | Source/snapshot thiếu/sai/lặp/đảo/unknown |Finite inversefailclosed,oldpinheld |70pressure/135composed/51PythonPASS |
| GSC-TRANSPORT-HISTORY | nặng |11transportrecords vàstatic/mount/stale |Exactinverse,assertionsgiữ,baselinecùngID |75pressurePASS;7PASS/1BASEFAIL |
| GSC-MOUNTED | nặng |Profilelocale→signedshell→filter/detail/copy/save |Display/clipboard/newnote exact,mỗiaccount0→1note |3locale390×844PASS,0unexpected/pageerror/consoleerror |
| GSC-CONSUMER | nặng |Runtime/backend inverse và28file lịch sử từngFAIL |Khôngđổiapp/pins;khéptoàn40failure |169pressurePASS;40FAIL→40PASS;3121PASSgiữ |
| GSC-PYTHON-CI | nặng |Pythonconvergence5UI/11transport/7backend |Khôngđổiapp/pins;giữoldfailureclassification |187pressurePASS;255consumer253PASS/2BASEfail;warningtarget1GREEN |
| GSC-DELIVERY | nặng |CI→merge→deploy→runtime→assets/cache/receipt |Mỗi gate có bằng chứng riêng |PR819;CI46021673561;deploy46027449612;runtime5f316f29;receipt689/7222538286,PR819/7222538994 |

## GALLERY-CUSTOMER-COPY-20261127 — Issue #689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| GPC-COPY | nặng | Đọc chữ cố định VI/EN/ZH | 51 giá trị đúng, không thuật ngữ triển khai | Raw renderer104PASS |
| GPC-STRUCTURE | vừa | Mở danh sách/chưa chọn/chi tiết | Không ô dư; giữ mọi control và dữ liệu | Markup/control/DTO comparison |
| GPC-BOUNDARY | nặng | Thử hai chuỗi Web và chuỗi lạ/gần giống | Chỉ exact known dịch; nội dung khách escape và giữ | Exact-known/unknown acceptance |
| GPC-RECEIPT | nặng | Bốn mức ưu tiên, receipt sai/khác lựa chọn | Nhãn đúng locale; không báo lưu sai | Actual normalizer/render acceptance |
| GPC-PROTECTED | nặng | So bốn route ngoài Gallery ×ba locale | Nguyên HTML/title/description | Protected12PASS |
| GPR-COUNTS | nặng | Chưa tải, không quyền, tìm rỗng, có kết quả | Không 0 giả; số thật giữ; không cột trống | Raw/count26PASS + browser geometry |
| GPR-READABLE | nặng | 375/1440 sáng/tối ×ba locale ×năm state | Chữ≥4,5/focus≥3/input16/target44; không tràn/lỗi | Browser topology-corrected gate |
| GPR-HISTORY | nặng | Thiếu/sai/lặp/tách/đảo addition | Fail closed; unknown bytes giữ | Finite JS/Python pressure |
| GPC-DELIVERY | nặng | CI→merge/tree→Webdeploy→runtime/assets/cache/receipt | Mỗi gate có bằng chứng riêng | PR818DELIVERED29e0c154;CI45975827455/deploy45980538327/receipt7215714422 |

## FAMILY-CHROME-NATIVE-20261127 — Issue #689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| FCH-COPY | nặng | Đọc7khóa ởVI/EN/ZH |20giá trị đổi/1giữ đúngworker,khôngthuậtngữ triểnkhai | Fixture21records/raw72acceptance |
| FCH-DEDUP | vừa | Mở7familyfilled/empty | Bỏ2node lặp;hero/h2/CTA/nav/cards còn,khôngôtrống | Markup/control/contextBASEcomparison |
| FCH-PROTECTED | nặng | Sooutside/source/unknownfamily/customertext |810entryvalues/guards/escaping/dataheld | Primary541PASS |
| FCH-HISTORY | nặng | Thửsource/snapshotthiếu/sai/lặp/tách/đảo/unknown | Finiteinverse;oldguardfailureidentity/pinsheld |22Node+1composed;16Python;21oldFBCpressure |
| FCH-REGRESSION | nặng | Kiểmclosure110tệp vàPythonảnhhưởng | Khônglỗimới;baselineđòicâukỹthuậtgiữ riêng |2533NodePASS;Pythonledger181=180PASS/1BASEFAIL |
| FCR-LINK | nặng | Hover/Tablinknhómsáng | Text≥4,5;focus≥3;khôngđổinền/outline | Browser96view5196samples |
| FCR-CURRENT | nặng | Đọcnhómđangchọnnềntối | Chữrõ,span/aria-currentgiữ | FourAGYproposals/source5GREEN |
| FCR-EMPTY | nặng | Nhómrỗngnềnsáng | Hướngdẫnđọcrõ,khônghứakhảnăng | Sharedempty12view |
| FCR-EYEBROW | nặng | Nhãnnhỏđầutrangsáng | Text≥4,5;rootkhôngmatch | Rootexclusion4view;0findings |
| FCH-DELIVERY | nặng | ExactCI→merge/tree→Webdeploy→runtime/assets/cache/receipt | Mỗigatecóbằngchứngriêng;khôngnhậnLIVEtừasset | CHƯAPHÁTHÀNH;[phiênkiểmtra](PHIEN-FAMILY-CHROME-NATIVE-20261127.md) |

## CATALOGUE-FULL-BUNDLE135-20261126 — bộ chữ đầy đủ

Phiên `PHIEN-CATALOGUE-FULL-BUNDLE135-20261126.md`; chỉ dùng dữ liệu riêng.

| Mã | Mức | Phạm vi | PASS bắt buộc |
|---|---|---|---|
| FBC-COPY | nặng | 135 mục × VI/EN/ZH | Đủ 810 giá trị canonical; 290 giá trị đang đúng giữ |
| FBC-CARD | nặng | moduleCard thật, ba trạng thái hiển thị | Đúng tên/mô tả/href/SVG; không suy trạng thái thành quyền thực thi |
| FBC-DOCS | nặng | Mô tả `/documents`, hai dạng metadata | Actual consumer trả canonical cả ba locale; không sửa page input |
| FBC-FALLBACK | nặng | workspace_menu, ngoài catalog, unknown/unsafe route | Giữ nhánh riêng/fallback/escaping, từ chối unsafe href |
| FBC-HISTORY | nặng | Source và snapshot inverse hữu hạn | Khóa fixture/BASE/records/locale/order; không mất unknown bytes |
| FBC-GUARDS | nặng | Snapshot locale/array, identity/order | Guard cũ chạy trước leaf; unknown entry và identity giữ |
| FBC-REGRESSION | nặng | Consumer closure liên quan | Không lỗi mới; không lặp các nhóm đã đạt trên app không đổi |
| FBC-READABLE | nặng | 12 view, 375/1440, sáng/tối, VI/EN/ZH | Card text ≥4,5:1, focus ≥3:1, vùng bấm ≥44px; không tràn/lỗi |
| FBC-PROTECTED | nặng | Ngoài namespace dữ liệu duyệt | Portal/CSS/route/auth/backend/engine/tiền/motion giữ |
| FBC-DELIVERY | nặng | CI → merge → VPS → assets → receipt | Bằng chứng riêng từng gate; signed UI không suy từ asset |

## IMAGE-STUDIO-DETAIL-CUSTOMER-COPY-20261122 — chi tiết và trợ giúp

Phiên `PHIEN-IMAGE-STUDIO-DETAIL-CUSTOMER-COPY-20261122.md`; dùng dữ liệu giả.

| Mã | Mức | Phạm vi | PASS bắt buộc |
|---|---|---|---|
| ISD-COPY | nặng | 21 câu, VI/EN/ZH | 63 giá trị đúng, giữ nội dung khách |
| ISD-STATES | nặng | Có quyền, chưa mở được, không tìm thấy, phương án | Phản hồi đúng trạng thái, giữ thao tác |
| ISD-CONTRAST | nặng | Trợ giúp tạo/chỉnh sửa, 375/1440, sáng/tối | 96 mẫu ≥4,5:1; màu tối và bố cục giữ |
| ISD-SOURCE | nặng | Hai tệp ứng dụng | Đúng 21 dòng chữ và một rule màu |
| ISD-DELIVERY | nặng | CI, merge, VPS và asset | Chứng cứ riêng; signed UI không suy từ asset |

## IMAGE-STUDIO-PRESENTATION-20261122 — câu chữ và khung giao diện

Phiên `PHIEN-IMAGE-STUDIO-PRESENTATION-20261122.md`; chỉ dùng dữ liệu giả.

| Mã | Mức | Phạm vi | PASS bắt buộc |
|---|---|---|---|
| ISP-COPY | nặng | 19 câu, VI/EN/ZH | Đúng 57 giá trị; giữ chữ khách và key |
| ISP-BOUNDARY | vừa | Tạo/chi tiết Studio và Trung tâm ảnh | Bỏ đúng hai call, không khung trống; helper giữ |
| ISP-LAYOUT | vừa | 375/1440, sáng/tối | Form tạo một cột đầy chiều ngang, không overflow |
| ISP-CONTRAST | nặng | Ba số đếm chi tiết | Studio sáng ≥4,5:1; màu ba tổ hợp khác giữ nguyên |
| ISP-PRESERVE | nặng | Toàn DOM/controls/actions trước/sau | Chỉ khác các câu duyệt và khung bị bỏ; nhập/chọn hoạt động |
| ISP-SOURCE | nặng | Ba tệp ứng dụng | BASE cộng đúng 23 record; inverse lịch sử hữu hạn |
| ISP-DELIVERY | nặng | CI, merge, VPS, tệp giao diện | Mỗi cổng có bằng chứng, không suy signed UI từ asset |

## IMAGE-STUDIO-OPTION-LABELS-20261122 — tỷ lệ và định dạng

Phiên `PHIEN-IMAGE-STUDIO-OPTION-LABELS-20261122.md`; dùng dữ liệu giả.

| Mã | Mức | Phạm vi | PASS bắt buộc |
|---|---|---|---|
| ISO-RATIO | nặng | Tám tỷ lệ, VI/EN/ZH | Đúng nhãn, giữ keys/order/default |
| ISO-FORMAT | nặng | PNG/JPG/WebP | Bỏ hậu tố kỹ thuật, giữ giá trị |
| ISO-FALLBACK | nặng | Thiếu bộ dịch và giá trị lạ | Nhãn Việt rõ ràng, mặc định cũ giữ |
| ISO-PRESERVE | nặng | Hai form tạo/chỉnh sửa | Nhãn trường/data/limits và phần ngoài form giữ |
| ISO-DELIVERY | nặng | CI, merge, VPS, asset | Mỗi cổng có chứng cứ riêng |

## IMAGE-STUDIO-CREATE-FIELDS-20261122 — nhãn biểu mẫu ảnh

Phiên `PHIEN-IMAGE-STUDIO-CREATE-FIELDS-20261122.md`; dùng dữ liệu giả.

| Mã | Mức | Phạm vi | PASS bắt buộc |
|---|---|---|---|
| ISF-COPY | nặng | Mười trường và gợi ý ở VI/EN/ZH | Đúng ngôn ngữ, 18 khóa/54 giá trị |
| ISF-DATA | nặng | Tên trường, giới hạn, options, dữ liệu khách | Giữ nguyên ngoài chữ cố định |
| ISF-RENDER | nặng | Tạo/chỉnh sửa, điện thoại/máy tính | 12 màn đúng nhãn, không tràn ngang |
| ISF-OUTSIDE | nặng | Phần ngoài form và dữ liệu trong form | So với BASE giữ nguyên; phát hiện thay đổi giả |
| ISF-DELIVERY | nặng | CI, merge, VPS và asset | Mỗi cổng có chứng cứ riêng |

## PORTAL-REQUIRED-WARNING-20261122 — cảnh báo trường bắt buộc

Phiên `PHIEN-PORTAL-REQUIRED-WARNING-20261122.md`; chỉ dùng dữ liệu giả.

| Mã | Mức | Phạm vi | PASS bắt buộc |
|---|---|---|---|
| PRW-LOCALE | nặng | VI/EN/ZH, form không hợp lệ | Cảnh báo ứng dụng đúng ngôn ngữ; thiếu bộ dịch dùng câu Việt |
| PRW-FOCUS | nặng | Form thiết kế ảnh, điện thoại/máy tính | Chọn trường sai đầu tiên, không gửi thao tác, cảnh báo nhìn thấy |
| PRW-PRESERVE | nặng | Dữ liệu hợp lệ và nút lọc ngoại lệ | Thao tác hợp lệ và ngoại lệ vẫn được phát |
| PRW-SOURCE | nặng | Hai tệp giao diện và bộ kiểm tra lịch sử | Toàn nguồn bằng BASE cộng đúng hai thay đổi; các kiểm tra cũ giữ nguyên ranh giới |
| PRW-DELIVERY | nặng | CI, merge, VPS và UI | Bằng chứng riêng cho từng cổng; không suy giao diện sau đăng nhập từ asset |

## AUDIO-REVIEW-CURRENT-ERRORS-20261122 — lỗi rà soát âm thanh

Phiên `PHIEN-AUDIO-REVIEW-CURRENT-ERRORS-20261122.md`; dựa trên
PR789 đã triển khai. Không dùng dữ liệu khách hoặc dịch vụ trả phí.

| Mã | Mức | Phạm vi | PASS bắt buộc |
|---|---|---|---|
| ARE-CURRENT | nặng | Lỗi đến sau đổi trang, đăng xuất, revision, tắt chức năng, request mới | Phản hồi cũ im lặng; không merge, focus hay mở khóa sai |
| ARE-LOCALE | nặng | Không tìm thấy, revision đổi, bảo trì × VI/EN/ZH | Thông báo dễ hiểu đúng ngôn ngữ; lỗi vẫn là lỗi |
| ARE-PRESERVE | nặng | Lỗi hiện tại, thành công hiện tại, chuỗi khách/unknown và route sai | Giữ nguyên chữ khách, alert/focus/nút và số request |
| ARE-SOURCE | nặng | Hai tệp ứng dụng, ba record | Toàn nguồn bằng BASE cộng đúng record, backend/API/quyền giữ |
| ARE-REGRESSION | nặng | Locale, historical và server dữ liệu riêng | Không FAIL mới; báo riêng lỗi cũ và lượt khởi tạo bị chặn |
| ARE-DELIVERY | nặng | CI, merge, deploy, VPS và UI | Từng gate có bằng chứng; không suy signed UI từ HTTP/asset |

## AUDIO-REVIEW-FEEDBACK-20261121 — rà soát bộ sưu tập âm thanh

Phiên `PHIEN-AUDIO-REVIEW-FEEDBACK-20261121.md`; BASE `7cb8cb10`;
Issue689/comment7062778377. Chỉ dùng tracker/nhãn/mẫu hiện hữu.

| Mã | Mức | Phạm vi | PASS bắt buộc |
|---|---|---|---|
| ARF-FEEDBACK | nặng | VI/EN/ZH, local errors/fallback/stock server/generic errors | Đúng exact literal; truthy success được dịch; thiếu dịch dùng VI |
| ARF-RESULT | nặng | 11 stock kết quả, 11 static override, empty/mismatch | Giữ bốn check/ba caution, raw receipt/customer/escape |
| ARF-BOUNDARY | nặng | `ok:false`/HTTP200/outer catch và VM guarded | Lỗi vẫn error, không retry hoặc đổi action khác |
| ARF-CURRENTNESS | nặng | Route/session/revision/overlap/busy/finally/RAF | Phản hồi cũ im lặng, không merge/focus hoặc gỡ busy sai |
| ARF-SOURCE | nặng | 11 record 8/2/1, catalogue và151/148/21pins | Current BASE+forward độc lập, fixture/golden/negative giữ |
| ARF-NATIVE | nặng | Sáu view/6 metadata POST/12 PNG mục tiêu | Thao tác thật, đủ kết quả/scroll/focus, dữ liệu và isolation giữ |
| ARF-REGRESSION | nặng | Node/Python historical và exact BASE | Hợp nhất theo file+tên, không cộng setup/duplicate/replacement |
| ARF-DELIVERY | nặng | Tester/audit/manifest/secret/PR/CI/VPS | Mỗi gate có receipt, không suy signed UI/audio từ asset/HTTP200 |

## MEDIA-FIXED-FEEDBACK-20261121 — lời nhắc âm thanh

Phiên:[MEDIA-FIXED-FEEDBACK](PHIEN-MEDIA-FIXED-FEEDBACK-20261121.md).
BASE6f04b8449d7354ca44397c199ccdda77107f577e;Issue689/comment7060930950.
Sửa case tại đây trước; giữ tracker/nhãn/mẫu, không tạo thẻ giữ chỗ.

| Mã | Mức | Phạm vi | Kết quả cần đạt |
|---|---|---|---|
| MFF-ERROR | nặng | 35 lỗi cố định, 15 hành động, VI/EN/ZH và thiếu bản dịch | Đúng câu/đúng locale; fallback VI; không dịch nội dung khách hoặc lỗi máy chủ |
| MFF-ACTION | nặng | Tám lời nhắc nhập/lưu/chuyển bước, hai roots | Đúng câu, giữ API/DTO/thứ tự tải lại/điều hướng/focus và ưu tiên thông báo máy chủ |
| MFF-BOUNDARY | nặng | Lỗi có payload/status và hành động ngoài danh sách | Giữ raw error/identity/precedence, không thêm getter reads cho consumer khác |
| MFF-RULES | nặng | Producer, normalization, bounds, tags, safety và Music/SFX | Mười hàm chung giữ nguyên byte; không đổi luật để làm test đạt |
| MFF-SOURCE | nặng | 11 records/hai appfiles,151 nguồn, historical readers | Current forward độc lập;149 nguồn khác và golden/negative lịch sử giữ |
| MFF-NATIVE | nặng | VI/EN/ZH×320 tối/1440 sáng×hai roots×ba lỗi nhập | 36 toast mới/36 ảnh, không yêu cầu mạng; khôi phục giá trị gốc, isolation và owned0 |
| MFF-REGRESSION | nặng | 154 tệp locale trong đúng workflow block, Python liên quan | Giữ kết quả đạt; đối chiếu bốn lỗi cũ trên exact BASE, không cộng trùng ca |
| MFF-DELIVERY | nặng | Một PR/exact CI/artifacts/gộp/deploy/VPS/receipt | Đúng bản từng gate; không nhận output âm thanh, signed production UI hoặc whole goal |

## MEDIA-DETAIL-CUSTOMER-COPY-20261121 — chi tiết âm thanh

Phiên:[MEDIA-DETAIL-CUSTOMER-COPY](PHIEN-MEDIA-DETAIL-CUSTOMER-COPY-20261121.md).
BASE051b936695638a5f083396194730861dc7831da1;Issue689/comment7058931880.
Sửa case tại đây trước; dùng lại tracker/nhãn/mẫu, không tạo thẻ giữ chỗ.

| Mã | Mức | Phạm vi | Kết quả cần đạt |
|---|---|---|---|
| MDCC-PAGER | nặng | Hai detail roots, VI/EN/ZH, range/empty/offset0/50 | Chữ đúng locale; route/action/offset và chín caller khác giữ |
| MDCC-COPY | vừa | 46 hàng detail/board và ba note/khung dư | Chữ hữu dụng, không thuật ngữ nội bộ; chỉ bỏ node giải thích, đủ nút/form/kết quả thật |
| MDCC-FORM | nặng | Nhãn/ID/for/help của attach, tags trùng trước sửa | Mỗi control có đúng nhãn; không duplicate ID; names/values/options/quyền giữ |
| MDCC-DATA | nặng | Raw customer text, quyền, phiên bản, kết quả gợi ý | Dữ liệu không tự dịch/không HTML; ba receipt flags đúng mới hiện ba gợi ý |
| MDCC-CONTRAST | nặng | Nhãn/help hiện thật trên nền sáng/tối | Các lỗi đã đo hết FAIL, tỷ lệ xác định tối thiểu4.5; UNKNOWN không tự nhận PASS |
| MDCC-SOURCE | nặng |53record/baapp/151pins, history readers | Current forward độc lập;148 bảo vệ, fixture/golden/negative/error identity giữ |
| MDCC-NATIVE | nặng | Bốn form thật, VI/EN/ZH, điện thoại/máy tính | GET/UUID/nhãn/copy/ảnh/dữ liệu/isolation; chỉ chạy lại failed/changed slices |
| MDCC-DELIVERY | nặng | Một PR/exactCI/merge-tree/deploy/VPS/receipt | Đúng bản qua từng gate; không suy provider output hoặc whole goal |

## MEDIA-AUDIO-READ-FEEDBACK-20261121 — phản hồi đọc tệp âm thanh

Phiên:[MEDIA-AUDIO-READ-FEEDBACK](PHIEN-MEDIA-AUDIO-READ-FEEDBACK-20261121.md).
BASEc8b14ade33ed62f2fefb34fe0d14aca198e03a8e;Issue689/comment7049170333.
Sửa case tại đây trước; không tạo issue/PR giữ chỗ.

| Mã | Mức | Phạm vi | Kết quả cần đạt |
|---|---|---|---|
| MARF-OUTCOME | nặng | Rawreaderready/empty/failed/stale | Chỉcurrentfailed cófailedtrue, merge/returnkhác giữ |
| MARF-FEEDBACK | nặng | Filter/clear/page tại hai detailroots | Currentfailedwarning,validemptysuccess,stalesilent |
| MARF-CURRENTNESS | nặng | Counter/audio/list/detail/route/session/logout/overlap | Không thông báo từ lượt khác, không mượn collectionstate |
| MARF-COPY-GUARD | nặng | SáucâuVI/EN/ZH/fallback/plaintext/strictcapabilities | Đúnglocale,khôngHTML/nới quyền hoặc đổi dữ liệu khách |
| MARF-SOURCE | nặng | Bốnrecord/haiapp/151pins149protected | Forwardcurrentđộc lập, historicalgiữoldguards/goldens |
| MARF-NATIVE | nặng | 6view×2roots/form+nút thật | SignedGET/fault/recovery/empty/paging,48PNG/isolation/owned0 |
| MARF-DELIVERY | nặng | MộtPR/exactCI/artifacts/merge/deploy/VPS/receipt | Đúng bản từnggate,khôngsuywholegoal/output/signedLIVE |

## MEDIA-READ-FEEDBACK-20261121 — phản hồi đọc âm thanh

Phiên: [MEDIA-READ-FEEDBACK](PHIEN-MEDIA-READ-FEEDBACK-20261121.md).
BASE `fb1bbcf1fa7d36ba0745082229d9d1237d488364`; Issue689/comment7047062064.
Sửa case tại đây trước; không tạo issue/PR giữ chỗ.

| Mã | Mức | Phạm vi | Kết quả cần đạt |
|---|---|---|---|---|
| MRF-READ | nặng | Filter/clear/page/list-refresh/detail-refresh | Currentready kể cả empty success; currentfailed warning, không success |
| MRF-CURRENTNESS | nặng | Same/cross-action, route/session/logout/counter và detail secondary-await | Cũ im lặng, không lấy ready/failed của lượt khác |
| MRF-COPY | vừa | Tám câu VI/EN/ZH, thiếu/empty/hostile translator | Đúng locale/fallbackVI/plaintext, dữ liệu khách giữ |
| MRF-PAGE-GUARD | nặng | Capability strict true | Không thay biểu thức hoặc mở quyền từ giá trị truthy khác |
| MRF-SOURCE | nặng | Hai appfile,5record và151pins/149protected | Loader/API/auth/CSS/motion cùng assertion/golden cũ giữ |
| MRF-NATIVE | nặng | VI/EN/ZH×320dark/1440light, control thật | GET lỗi/phục hồi/cũ/geometry/focus/console, không POST sản phẩm |
| MRF-DELIVERY | nặng | MộtPR/exactCI/merge/deploy/VPS/assets/receipt | Đúng bản qua từng cổng, không suy fullgoal hoặc output |

## MEDIA-COLLECTION-LOCALE-20261120 — bộ sưu tập âm thanh

Phiên: [MEDIA-COLLECTION-LOCALE](PHIEN-MEDIA-COLLECTION-LOCALE-20261120.md).
BASE `4080b879ad8d6ded081aa47313bf9cac67121f0b`; Issue689/comment7041067092.
Sửa case tại đây trước; không tạo PR/thẻ giữ chỗ.

| Mã | Mức | Phạm vi | Kết quả cần đạt |
|---|---|---|---|
| MC-DEFAULTS | nặng | Bốn fallback VI/EN/ZH, falsy/truthy | Chỉ default ứng dụng dịch; general/câu VI cũ/khoảng trắng/customer giữ |
| MC-PAGINATION | nặng | Tuple bộ sưu tập, offset/route/ARIA | Câu đúng locale, offset0/50/150 giữ; mọi consumer khác bằng BASE |
| MC-CLEANUP | vừa | Danh sách/tạo mới và phần chung Audio Hub | Không aside/wrapper/span dư, đủ hai link và form/filter/list/events/quyền |
| MC-COPY | vừa | 38 dòng/114 giá trị, đổi locale cùng VM | Bảy key mới/31 key hiện có đúng, catalogue equal/frozen; không đổi key khác |
| MC-NATIVE | nặng | Hai route×VI/EN/ZH×320dark/1440light | Signed GET thật, UUID/tên/keyboard/draft/geometry/console/owned0; không gửi form |
| MC-REGRESSION | nặng | Candidate physical151/149 protected và historical leaf | Khóa nguồn mới trước inverse, giữ golden/assertions; lỗi BASE phân biệt |
| MC-DELIVERY | nặng | Một PR/exactCI/merge/deploy/VPS/assets/receipt | Đúng bản qua từng cổng; không suy provider output hoặc toàn goal |

## VAULT-PROJECT-OPTIONS-20261120 — dự án trong Kho tệp

Phiên: [VAULT-PROJECT-OPTIONS](PHIEN-VAULT-PROJECT-OPTIONS-20261120.md).
BASE `4cf8590826846a3f3336a4d7359d53df965c226f`; Issue689/comment7039622716.

| Mã | Mức | Phạm vi | Kết quả cần đạt |
|---|---|---|---|
| VPO-DISPATCH | nặng | Kho tệp mở trực tiếp, signed/flag/route cũ | Chỉ signed + flag bật + exact route có GET dự án mới; route cũ giữ |
| VPO-DATA | nặng | Tên/UUID/schema/query/list bounded | Dữ liệu nguyên vẹn, không mang filter/offset của Project Board |
| VPO-CURRENTNESS | nặng | Phản hồi muộn, logout, đổi route/session/epoch | Phản hồi cũ không merge; lỗi không giữ dữ liệu cũ |
| VPO-NATIVE | nặng | Chính Kho tệp, VI/EN/ZH, mobile/PC | GET thật, option UUID/tên đúng và chọn được bàn phím, không upload |
| VPO-REGRESSION | nặng | Nguồn hiện tại và đối chiếu lịch sử | 151 pins, một nhánh app; giữ kỳ vọng cũ và phân biệt lỗi BASE |
| VPO-DELIVERY | nặng | CI/gộp/triển khai/VPS/tài nguyên/biên nhận | Đúng bản qua từng cổng; không suy đầu ra engine hoặc toàn goal |

## SHARED-SELECT-LABELS-20261120 — nhãn bộ chọn dùng chung

Phiên: [SHARED-SELECT-LABELS](PHIEN-SHARED-SELECT-LABELS-20261120.md).
Sửa case tại đây trước; giữ Issue689/comment7033958929, không tạo PR giữ chỗ.

| Case | Mức | Thao tác | Điều kiện đạt |
|---|---|---|---|
| SSEL-COPY | vừa | VI/EN/ZH, tên chưa đặt và giọng mặc định | Bốn nhãn đúng ngôn ngữ; đổi locale không giữ nhãn cũ |
| SSEL-DATA | nặng | Tên khách/ký tự đặc biệt, chọn mục, khóa trường | Tên và giá trị giữ nguyên, không mở lựa chọn sai điều kiện |
| SSEL-REGRESSION | nặng | Bộ đối chiếu cũ và nguồn hiện tại | Không đổi kỳ vọng/negative cũ; nguồn mới được kiểm độc lập |
| SSEL-NATIVE | vừa | Trang âm thanh mới và lời nhắc, ba locale/mobile-PC | GET thật, chọn được mục, không cắt/tràn; không gửi form |
| SSEL-VOICE-LIMIT | vừa | Đối chiếu nguồn danh sách giọng | Không gọi/stub Bot; không nhận đã kiểm native khi chưa có bằng chứng |
| SSEL-DELIVERY | nặng | CI/gộp/triển khai/đối chiếu máy chủ/biên nhận | Đúng bản qua từng cổng; không suy toàn goal hoặc đầu ra engine |

## VAULT-ACTION-FEEDBACK-20261120 — phản hồi Kho tệp

Phiên: [VAULT-ACTION-FEEDBACK](PHIEN-VAULT-ACTION-FEEDBACK-20261120.md).
Sửa case tại đây trước; giữ Issue689/comment7019553829, một PR sau nghiệm thu.

| Case | Mức | Thao tác | Điều kiện đạt |
|---|---|---|---|
| V07-READ | nặng | Refresh/filter/clear/page ready/empty/failed/stale |Đúng currentness;empty không thành lỗi;failed không success |
| V07-SELECTION | nặng | Refresh với lifecycle đổi/đóng/lượt mới |Không lấy ready của lựa chọn/lượt khác để báo thành công |
| V07-COPY | vừa |VI/EN/ZH và helper missing/empty/hostile |Câu cố định đủ locale;fallback/plain text;không dịch dữ liệu khách |
| V07-WRITE | nặng |Upload/archive/restore fixed/falsy/raw/error/duplicate |Ba literal đúng;raw/error/key/revision/cleanup/busy giữ |
| V07-NATIVE | vừa |3locale×320dark/1440light,GET/empty/fault/recovery |Real temporary app;không fake success;egress/core/owned0 |
| V07-DELIVERY | nặng |OnePR/exactCI/merge/deploy/VPS/assets/receipt |Đúng bản qua từng gate;không suy blob/output/wholegoal |

## VAULT-20261119 — Kho tệp

Phiên: [VAULT-CUSTOMER-COPY](PHIEN-VAULT-CUSTOMER-COPY-20261119.md).
Sửa case tại đây trước, giữ cùng Issue689; không tạo PR trước nghiệm thu.

| Case | Mức | Thao tác | Điều kiện đạt |
|---|---|---|---|
| VAULT-FIELD | vừa | Ô nhập/bộ lọc×3locale | Nhãn/help đúng, names/options/defaults/giới hạn giữ |
| VAULT-PAGE | vừa | Ready/trống/chưa quyền/thẻ tệp/phân trang | Bỏ khung kỹ thuật/ô trống, form/nút/điều hướng thật còn |
| VAULT-LIFECYCLE | nặng | Xem loading/failed/active/archived/unavailable | Lý do/counts/revision/close/restore đúng locale và quyền |
| VAULT-RIGHTS | nặng | Sáu cap false/string/absent,UUID/revision sai | Không mở download/archive/restore ngoài điều kiện thật |
| VAULT-NATIVE | vừa | Ba locale,sáng/tối,320/414/1024/ngang768 | Đúng nguồn/keyboard/GET,owned0,không ghi sản phẩm/đọc blob |
| VAULT-DELIVERY | nặng | CI→merge→deploy→receipt | ExactHEAD/tree/VPS/assets/readback,không suy output hoặc signedLIVE |

## DOCUMENT-OCR-20261119 — đọc chữ từ ảnh/PDF

Phiên: [DOCUMENT-OCR-CUSTOMER-COPY](PHIEN-DOCUMENT-OCR-CUSTOMER-COPY-20261119.md).
Sửa case tại đây trước, dùng Issue689 hiện có.

| Case | Mức | Thao tác | Điều kiện đạt |
|---|---|---|---|
| OCR-FIELD | vừa | Ba nguồn/ngôn ngữ×3locale | Nhãn/help đúng, mã auto/vi/en không đổi |
| OCR-PAGE | vừa | Ready/trống/guard | Không panel kỹ thuật/ô trống, giữ form/history/vault |
| OCR-WORD | nặng | Đọc giới hạn | Chỉ chữ, không giữ hình/bảng/phông/bố cục |
| OCR-RIGHTS | nặng | Thiếu cờ/quyền/nguồn | Không bật form/sửa quyền bằng chuỗi boolean |
| OCR-NATIVE | vừa | 72view/phase,sáng tối,bàn phím | Đúngnguồn/locale/Tab,owned0,không product/OCR/provider |
| OCR-DELIVERY | nặng | CI→merge→deploy→receipt | ExactHEAD/tree/VPS/assetskhớp,không suy engine/outputLIVE |

## DOCUMENT-CONVERT-20261119 — PDF sang ảnh và Word

Phiên: [DOCUMENT-CONVERT-CUSTOMER-COPY](PHIEN-DOCUMENT-CONVERT-CUSTOMER-COPY-20261119.md).
Sửa case tại đây trước; dùng Issue689 hiện có, không tạo hàng loạt thẻ trống.

| Case | Mức | Thao tác | Điều kiện đạt |
|---|---|---|---|
| DCC-FIELD | vừa | Hai trang × VI/EN/ZH | Nhãn/hướng dẫn đúng locale, field contract giữ |
| DCC-PAGE | vừa | Ready/trống/chưa quyền | Không panel kỹ thuật hoặc khung trống, form/history/kho tệp còn |
| DCC-WORD | nặng | Đọc giới hạn chuyển Word | Chỉ chữ bôi chọn; không hứa bản quét hoặc giữ dàn trang |
| DCC-RIGHTS | nặng | Quyền thiếu/false/chuỗi và thiếu nguồn | Không nới capability, nút và dữ liệu giữ |
| DCC-NATIVE | vừa | 320/414/1024 và ngang 768, sáng/tối, ba locale | Nhận diện/trường/Tab/nguồn thật, không lỗi/ghi sản phẩm |
| DCC-DELIVERY | nặng | Exact HEAD CI → merge → deploy | Cây nguồn/VPS/assets/receipt khớp; không suy LIVE/output |

## REFERENCE-CURRENTNESS-20261111 — phản hồi hiện hành và khôi phục

Phiên: [REFERENCE-CURRENTNESS](PHIEN-REFERENCE-CURRENTNESS-20261111.md).

|Case|Mức|Thao tác|Điều kiện đạt|
|---|---|---|---|
|RF-CURRENT|nặng|Đổi trang, lựa chọn hoặc tài khoản khi đang chờ|Phản hồi cũ không thay nội dung hoặc mở khóa thao tác mới|
|RF-RECOMPOSE|nặng|Tạo lại gặp lỗi|Giữ nội dung đã có, có cách thử lại hợp lệ|
|RF-PENDING|nặng|Bấm lưu khi đang chờ|Không tạo thêm lần lưu khác|
|RF-RECOVERY|nặng|Mất phản hồi rồi thử lại|Cùng kế hoạch, không thêm bản ghi trùng|
|IM-RECOVERY|nặng|Các bước trên ở công cụ từ ảnh|Chỉ đóng riêng khi có bằng chứng tương ứng|

## DASHBOARD-CUSTOMER-20261111 — chữ và loại tài khoản

Phiên: [DASHBOARD-CUSTOMER-COPY](PHIEN-DASHBOARD-CUSTOMER-20261111.md).

|Case|Mức|Thao tác|PASS bắt buộc / canh lỗi cũ|
|---|---|---|---|
|DC-TYPE|vừa|3mode3locale3consumer,unknown/missing|Nhãn theo mode thật,unknownescape;không suy tier/quyền|
|DC-COPY|vừa|5readstates,2libraryheaders|Bỏ lời lặp,giữ loading/error/empty/actions/dữ liệu|
|DC-PARITY|nặng|72BASE/branchviews+catalogue|Control/role/money/rawdata/ngoài13key giữ;oldgold giữ|
|DC-NATIVE|vừa|12Dashboardviews3locale390/1440LightDark|Nhãn thật,card/headings/href/Tab/overflow/console đúng|
|DC-SAFETY|nặng|DB/evidence/source/Job|6plan18scenequickcheck/hashgiữ;0productwrite/provider/wallet/egress;Job0|

## PLAIN-LANGUAGE-20261111 — Tài khoản và Tổng quan

Phiên: [ACCOUNT-DASHBOARD-PLAIN-LANGUAGE](PHIEN-PLAIN-LANGUAGE-20261111.md).
Sửa ca tại đây trước khi cập nhật Issue689; không dùng UI PASS suy ra provider LIVE.

|Case|Mức|Thao tác|PASS bắt buộc / canh lỗi cũ|
|---|---|---|---|
|PL-ACCOUNT|vừa|3locale,hồ sơ enabled/disabled,link/success/already/denied|Chữ dễ hiểu;giữ form/quyền/correctaccount/confirm/codeprivacy|
|PL-BOT|vừa|Bot có/thiếu link,5lệnh|Lệnh/href/disabled giữ;chủ động gửi,giữ chính sách dữ liệu riêng|
|PL-DASHBOARD|vừa|guarded/loading/failed/ready|Không assurance lặp;không che lỗi/retry hoặc tạo trạng thái giả|
|PL-PARITY|nặng|BASE/branch48renderer+toàn catalogue|Không đổi dữ liệu/action/route/controls/ngoài33key|
|PL-NATIVE|vừa|2route×3locale×390/1440×2theme|24view+nhậpTabDOMkhôi phục,khôngghi;nguồn/DB/evidencegiữ,Job0|

## MOTION-NOV09-FOCUS — callback focus hiện hành

Phiên: [MOTION-NOV09-FOCUS-CONTINUATION](PHIEN-MOTION-FOCUS-20261109.md).

| Case | Mức | Thao tác | PASS / canh lỗi cũ | Evidence |
|---|---|---|---|---|
| MOTION-FOCUS-01 | nặng | Old resolve/reject sau newer pending/sync/null | Không focus ID trùng trên DOM mới | RED5/8→GREEN8/8 |
| MOTION-FOCUS-02 | vừa | Current/error/fallback/Tab/ShiftTab | Field/selection/preventScroll/values/scroll giữ | Native20/20; Node24/24 |

Không dùng adapter để khẳng định native API, production hay startup đã hoàn tất.

## MOTION-NOV09 — callback, hydration và read/write order

Phiên độc lập: [MOTION-SMOOTHNESS-20261109](PHIEN-MOTION-20261109.md).
Sửa case tại file nguồn này trước khi cập nhật Issue689.

| Case | Mức | Thao tác | PASS bắt buộc / canh lỗi cũ | Bằng chứng |
|---|---|---|---|---|
| MOTION-NOV09-ENTRY | nặng | Native A chờ, B mới dựng; đảo thứ tự callback, hai main, fallback/reduced | A không ghi đè/replay B; current main vẫn vào đúng |12Node|
| MOTION-NOV09-LANDING | vừa | Window/workspace tại0/20/21/300px | Một snapshot; geometry trước write; ngưỡng20px giữ |8Node|
| MOTION-NOV09-ARTICLE | nặng | Dashboard/Studio hydrate, Features vào trang,390/1440thường/giảm | Không mờ/trượt toàn bài lặp; entry riêng giữ |Native final gate ở phiênTester|
| MOTION-NOV09-WORKSPACE | vừa | Ba target visible/pending, reduced/unmount/noobserver | Membership giữ; geometry trước class/style; stale callbacks vô hiệu |6Node|

Không dùng lab FPS/LCP hoặc HTTP200 thay signed production/device evidence.

## LOCALE-MOTION-QA-20261108

Manifest/trạng thái: [phiên Tester](PHIEN-LOCALE-20261108.md). Sửa ca tại file
nguồn này trước khi cập nhật thẻ theo dõi.

| Case | Mức | Thao tác | PASS bắt buộc | Hiện tại |
|---|---|---|---|---|
| LOCALE-DEDICATED-01..12|nặng|3tool,3locale,trang rỗng/kết quả|Đúng chữ;giữ dữ liệu máy chủ/action/option|12/12|
| LOCALE-LIBRARY-01..24|nặng|Collection/Hub/account/campaign/tool|Giữ ID,nội dung;không nhận nhầm detail|24/24|
| LOCALE-FIRST-01..39|nặng|HTMLResponse lần tải đầu|Tiêu đề riêng đúngVI/EN/ZH|39/39|
| LOCALE-INTERACTION-01..30|nặng|Chọn mẫu,giữ nháp,chốt nút|Không tự gửi/điều hướng;giữ scalar|30/30|
| LOCALE-SWEEP-01|nặng|Full locale|Không trộn chữ;giữ dữ liệu|418/418|
| AUDIO-BROWSER-01..54|vừa|3tool×3locale×2theme×3viewport|Không overflow/error;mobile16px/min44px|54/54|

Bằng chứng: reports/ui-qa/locale-20261108 và [receipt](../docs/reports/locale-release-20261108.md).
QA authenticated456ca/responsive30ca trước đó thuộc nguồn cũ, không phải exact-source/LIVE cho đợt này.

## AP195-ACK-TRUTH-20261107 — xác nhận bản ghi lưu

BASE3de678d3a8e9707ae60514aa1b4fce8160371c4b; giữ48case lõi.

| Case | Mức | Thao tác | PASS bắt buộc | Bằng chứng |
|---|---|---|---|---|
| AP195-ACK-01 | nặng | Thiếu/sai item,11field/type/enum/revision/outer status, ID sai ở edit/status | Không success/merge/read/clear/redirect; giữ state/input và mở nút |100ACK22PASS/78RED→100/100 |
| AP195-ACK-02 | nặng | UUID server mới, extra field, empty optional, revision lớn, uppercase target | Tất cả hợp lệ vẫn nhận; currentness48không đổi |148/148combined;19protectedhelpers |
| AP195-ACK-03 | nặng |3nativeenvelopes→5clientcases;18normal-click360/1440 | API replay/CSRF/crossowner đúng; browser nhận đúng hoặc hiện alert và giữ bản gõ |2/2native;18/18browser;1.818/1.818fullNode |

ACK sai không chứng minh server chưa ghi hoặc rollback. Không gọi provider/ví,
không dùng DB tạm/bootstrap giả làm LIVE. FullCampaign locale/motion vẫn mở.

## AP195-WRITE-CURRENTNESS-20261107 — phản hồi ghi kế hoạch

BASE81374e73bcedbb1541c36a1cd79706dae55c5dc2; không thay48case lõi.

| Case | Mức | Thao tác | PASS bắt buộc | Bằng chứng |
|---|---|---|---|---|
| AP195-WRITE-01 | nặng | Giữ mutation/detail pending, đổi route/session/account/logout/quyền/CSRF | Receipt/lỗi cũ không merge/toast/clear/redirect/mở controls mới; lỗi current vẫn báo |48Node tổng,16baseline PASS/32RED→48/48 |
| AP195-WRITE-02 | nặng | Hai record/action độc lập, bấm trùng, cùng scope payload mới, `/approvals` | Scope độc lập đều giữ receipt; duplicate không vô hiệu lượt đầu; nhóm nút còn pending không mở sớm |48Node; Approvals assert busy trước/sau |
| AP195-WRITE-03 | nặng | Native3ghi DB tạm→client và12normal-click browser | Đúng method/path/body/revision/receipt/redirect; CSRF403/replay/crossowner; browser không request ngoài | Native2/2; browser12/12; fullNode1.718/1.718 |

Browser/bootstrap/API tổng hợp chỉ chứng minh UI action, không chứng minh phiên
production, đăng bài hoặc provider. Một native test lịch sử còn dừng ở kỳ vọng
title Calendar tiếng Anh đã cũ; không hạ assertion hoặc thay application để né.
Test native mới kiểm riêng quyền sở hữu thực và không phụ thuộc nhãn trang.

## CI-OBS-001-20261107 — giữ bằng chứng khi kiểm tra không đạt

BASE `a67ebbcdd8e9369bef2a264dd0e62839e668eb4c`; không thay 48 case lõi.

| Case | Mức | Thao tác | PASS bắt buộc / canh lỗi cũ | Evidence hiện có |
|---|---|---|---|---|
| CI-OBS-01 | nặng | Chạy hợp đồng workflow và đọc artifact của CI exact-head | Upload chạy kể cả matrix lỗi; JSON/ảnh được giữ, job vẫn FAIL nếu matrix không đạt; không hạ bất kỳ tiêu chí nào | RED 4/5; GREEN 5/5; review C0/I0/M0; CI artifact mới còn chờ |

Run main `42324003356` có 455/456 đạt, một lỗi Dashboard VI/sáng/768px; predicate
gây lỗi chưa biết vì artifact không được tải lên. 22 chẩn đoán giới hạn đạt không
phải bằng chứng 456/456 hay sửa nguyên nhân. Nếu lỗi lặp, đọc đúng record/ảnh trước
khi thay code; không chạy lại liên tục để lấy xanh. Không gọi provider/ví/production.

## CALENDAR-ACTION-FEEDBACK-20261107 — thông báo và quyền sở hữu lượt đọc

BASE `f70d653da80642c9a844a05179a46d3277a464ca`; nối tiếp cùng AP193 sau renderer.

| Case | Mức | Thao tác | PASS bắt buộc / canh lỗi cũ | Evidence hiện có |
|---|---|---|---|---|
| CAL-ACTION-01 | vừa | Lọc/đổi tháng/làm mới ×VI/EN/ZH; entry guard/failure/unknown/generic fallback | Tám fixed messages đúng locale, lỗi role=alert, unknown không mất nội dung | 42/42 feedback; 219 khóa cân bằng,8.950 EN cũ giữ nguyên |
| CAL-ACTION-02 | nặng | Giữ GET pending rồi đổi route/session/account/logout/selection hoặc gửi lượt mới | Không toast/mở nút ở ngữ cảnh mới; hiện hành vẫn báo lỗi và hoàn thành đúng | 66/66 currentness, gồm3 positive và9 newer-first control đã đúng trước sửa |
| CAL-ACTION-03 | nặng | Ba GET native DB tạm → full integration; normal click/submit ×3locale×2theme×360/1440 | Projection gốc giữ nguyên, đúng request/cửa sổ và toast nhìn thấy; không ghi/provider | 9/9 Python/native/contracts;36/36 browser/36 GET QA;1.670/1.670 full Node |

Không gửi token hoặc phản hồi API vào worker. Browser dùng bootstrap tổng hợp,
chặn initial auth hydration trong served QA bytes; không là signed production
flow. API/auth/CSRF/capability/DTO/retry/schema/provider/ví/Bot/motion giữ nguyên.

## CALENDAR-LOCALE-PRESENTATION-20261106 — Lịch nội dung

Candidate BASE `9137c0c037995b59e178edc1055eec825ace6f73`; kiểm tiếp sang
07/11/2026. Các case dưới không thay 48 case lõi hoặc các snapshot tracker cũ.

| Case | Mức | Thao tác | PASS bắt buộc / canh lỗi cũ | Evidence hiện có |
|---|---|---|---|---|
| CAL-LOCALE-01 | vừa | VI/EN/ZH, năm trạng thái, title HTML/JS, overflow và thiếu tên | Đúng locale, tên khách/Media/Studio/Facebook/TikTok không bị dịch | 24/24 Node locale; 3/3 first-paint |
| CAL-STATE-02 | nặng | Loading/failed/guarded/empty/ready | Không coi tải lỗi/chưa có quyền như rỗng, không số 0 khi chưa đọc; đủ title/body | 15/15 Node trình bày/trạng thái |
| CAL-COMPACT-03 | vừa | Mở Calendar, xem bộ lọc và cuối trang | Không hai tutorial container; count chỉ read_only và phải nhìn thấy thật; nguyên vẹn biểu mẫu/hai anchor | 39/39 Node;36/36 ready/empty có count visible trong90 cấu hình |
| CAL-FONT-04 | vừa | Năm trạng thái × ba locale × sáng/tối ×360/768/1440 | Input/select mobile ≥16px; không tràn trang/che focus/lỗi trang; theme/menu/palette và edit giá trị gốc | 90/90 browser,0page/console/API/external/write/unknown |
| CAL-SAFETY-05 | nặng | Đọc tháng/lọc/tháng sai và tài khoản khác, grid/agenda/URL/action | Ownership/giới hạn200/capability/currentness/CSRF/API/DTO không đổi; ba grid/bốn agenda giữ đủ | 8/8 Python/native; 1.562/1.562 full Node |

QA localhost dùng DB tạm hoặc bootstrap tổng hợp, không tài khoản/file khách,
provider, ví/PayOS, kết nối/đăng bài thật hoặc phiên production. CI exact-head,
triển khai/runtime SHA và signed production UI phải được ghi bằng chứng riêng.

## PUBLISH-REVIEW-FEEDBACK-PRESERVATION-20261106 — bổ sung không mất thông báo

BASE `5aa0683c72b79445e525d8c33c4dd0eecf8934eb`. Mục này thay kỳ vọng thiếu
bằng chứng về unknown-message trong PR-FEEDBACK-05 của phiên PR680 bên dưới.

| Case | Mức | Thao tác | PASS bắt buộc / canh lỗi cũ | Evidence hiện có |
|---|---|---|---|---|
| PR-FEEDBACK-06 | nặng | Thông báo riêng không khớp bảng qua success/guard/guarded-error/transport ở VI/EN/ZH | Giữ nguyên nội dung, không thay fallback; không dịch dữ liệu khách | 12 unknown-message ca trong 42/42 Node |
| PR-FEEDBACK-07 | vừa | Dùng thông báo native chuẩn bị gói và yêu cầu viết nguyên bản | Đúng locale, giữ đầy đủ lý do/ranh giới; bảy câu cố định, 70 khóa mỗi locale | 42/42 Node + native API→integration→toast ba locale |
| PR-FEEDBACK-08 | nặng | constructor/toString/__proto__, lỗi ranh giới và lượt phản hồi cũ | Không coi prototype là khóa dịch; validator/currentness/receipt giữ nguyên | 119/119 Node tập trung, 10/10 Python/native, 1.523/1.523 Node toàn bộ |

QA chỉ dùng DB tạm và phản hồi local; provider/ví/production mutation bằng 0.
Hai tệp kiểm tra Calendar chưa được theo dõi không nằm trong đợt phát hành này.
CI exact-head, VPS revision và signed production UI vẫn phải xác minh riêng.

## PUBLISH-REVIEW-LOCALE-20261106 — biên nhận, phản hồi và phiên hiện tại

| Case | Mức | Thao tác | PASS bắt buộc / canh lỗi cũ | Evidence hiện có |
|---|---|---|---|---|
| PR-RECEIPT-01 | nặng | API trả receipt đủ execution + 12 false flags; render lại hai lần | Customer fields nguyên vẹn/escaped; không media/job/output | 21/21 Node receipt; native API |
| PR-LOCALE-02 | vừa | Empty/valid/rejected × VI/EN/ZH | Fixed UI/feedback đúng locale; EN cũ không đổi; không dịch khách | 77/77 Node + 10/10 Python/native |
| PR-CURRENT-03 | nặng | POST pending rồi đổi route/epoch/account/logout/capability/CSRF hoặc gửi lượt mới | Response cũ không merge/toast/mở control; bridge=false vẫn chạy | 41/41 deferred-response |
| PR-SAFETY-04 | nặng | Cờ true/thiếu, execution sai, field thừa, package sai, transport lỗi | Bị loại, không tự tạo receipt; 12 flags giữ nguyên | 21 receipt safety cases |
| PR-FEEDBACK-05 | vừa | Success/guard/error VI/EN/ZH và message động lạ | Năm fixed feedback map; message không khớp giữ nguyên | 3 locale toast cases; 68×3 catalog |

QA dùng SQLite/phiên giả cô lập và deferred fetch local; không tài khoản khách,
provider, ví, thanh toán, OAuth, đăng bài hoặc production session. Full Node/CI và
runtime revision phải được đọc riêng trước khi tick phát hành.

## PUBLISH-REVIEW-LOCALE-20261106 — biên nhận, phản hồi và phiên hiện tại

| Case | Mức | Thao tác | PASS bắt buộc / canh lỗi cũ | Evidence hiện có |
|---|---|---|---|---|
| PR-RECEIPT-01 | nặng | API trả receipt đủ execution + 12 false flags; render lại hai lần | Customer title/caption/hashtags/CTA/source/checklist/copy còn nguyên; HTML escape; không media/job/output | 21/21 Node receipt; native API 1/1 |
| PR-LOCALE-02 | vừa | Empty/valid/rejected × VI/EN/ZH, form/result/boundary/scope | Fixed UI và feedback theo locale; EN cũ không đổi; dữ liệu khách không dịch | 77/77 Node + 10/10 Python/native |
| PR-CURRENT-03 | nặng | Giữ POST pending rồi đổi route/epoch/account/logout/capability/CSRF hoặc gửi lượt mới | Response cũ không merge/toast/mở control; lượt hiện tại vẫn chạy; bridge=false vẫn dùng được | 41/41 deferred-response |
| PR-SAFETY-04 | nặng | Cờ true/thiếu, execution sai, field thừa, package sai, lỗi transport | Bị từ chối, không tự tạo receipt; không đổi 12 boundary flags | 12×2 rejection + 2 unsafe trong21 receipt |
| PR-FEEDBACK-05 | vừa | Success/guard/error ở VI/EN/ZH; message động lạ | Năm feedback cố định map catalog; message không khớp giữ nguyên | 3 locale toast cases; catalog68×3 |

QA dùng SQLite/phiên giả cô lập và deferred fetch local; không tài khoản khách,
provider, ví, thanh toán, OAuth, đăng bài hay production session. Full Node/CI và
runtime revision phải được đọc riêng trước khi tick phát hành.

## CHANNEL-STRATEGY-LOCALE-20261106 — ngôn ngữ, điện thoại và định hướng

| Case | Mức | Thao tác | PASS bắt buộc / canh lỗi cũ | Evidence hiện có |
|---|---|---|---|---|
| CS-LOCALE-01 | vừa | Library/detail/archive/guarded/empty/missing ở VI/EN/ZH | Chữ cố định/gợi ý/lựa chọn/hoạt động đúng ngôn ngữ; nội dung khách và giá trị lưu nguyên vẹn | 29/29 Node; review độc lập đạt |
| CS-FIRSTPAINT-02 | vừa | Đọc title HTML trước JavaScript ở parent và detail × ba ngôn ngữ | Đúng Chiến lược kênh / Channel strategy / 频道策略, không tên chung | 6/6 Python |
| CS-FONT-03 | vừa | Library/detail/archive × ba locale × sáng/tối ×360/768/1440; gõ/Tab/menu/Escape/theme | Ô nhập điện thoại ≥16px, không tràn/che focus; website vẫn là giá trị lưu; không API/ghi/ngoại mạng | Sau font 54/54 browser, 90/90 CSS |
| CS-NAV-04 | vừa | Từ library mở detail và archive, quan sát mục Đăng bài đang chọn | Parent/detail cùng nhóm Đăng bài; nhóm khác/admin không đổi | RED nhầm Công cụ → 2/2 Node mới; active destination đúng trong54/54browser; native/CSS106/106 |

Không dùng tài khoản/file khách. Những con số này là QA cô lập; cần CI exact-SHA,
runtime revision và kiểm tra phiên production riêng. Không thử kết nối/OAuth,
đăng bài, nhà cung cấp, ví hoặc thanh toán trong các case này.

## R218-SUBDUB-D4-20261024 — công tắc âm thanh gốc

Session `R218-SDD4-TESTER-20261024`, BASEba4b2dfa, PR661/Issue664.
Source candidate là worktree có portal.js LF SHA256bb0b90fb9d45eb310127e3177c06da7ba73034bf04801fa1b9ad440d4d3c9879.
Chỉ signedlocalhost/DBtạm; không sửa48WAcase cũ hoặc sinh issue hàng loạt.

| Case | Mức | Thao tác | PASS bắt buộc / canh lỗi cũ | Evidence |
|---|---|---|---|---|
| SDD4-01 | nặng | Dub/Combo×VIENZH×lightdark×390/768/1440/844ngang |48unique/native switch cólabel/role;off0/on37;1/100/manual0/invalid;khôngđổi dubbing0ack/200 |main48raw+unit6 |
| SDD4-02 | nặng | Tắt ở37→đổi mode→Kho giọng/Thêm giọng→quay lại→bật |48modeLoops/96VoiceReturns;giữ targetja/customISO/Combo vịtrí-format-display/dub200;on37 |main48snapshot/canonicalVoiceURL+actualtheme |
| SDD4-03 | vừa | KeyboardSpace/focus/text2x hai theme |Label>=44×44,text>=4.5/focus>=3,unknown0;khôngche/clip/chồng/overflow;restore styleexact |48geometry/AX/PNG |
| SDD4-04 | nặng | Hai nonvoice modes×VIENZH×lightdark×390/1440 |24unique;0switchvisible dù2hiddenDubcontrols tồn tại;khôngemptybox mới |supplement24 |
| SDD4-05 | nặng | Giữ actualauth/me response trước ready, normalclick/Tab rồi releasecùngresponse |12unique;2switchdisabled/0enabled;readyoff0/on100;khôngforceclick/fakesession |supplement12 |
| SDD4-06 | nặng | AccountA37off→loginB→B53off→logout→realreloginB |6unique;A/Bemailkhác/projectedđúng;B100,retainedroot1/switch2disabled,loginlạion/offon100 không37/53 |supplement6;persistedhandlerdiagnostic,khôngnativeBFCache |
| SDD4-07 | nặng | Artifact/source/testdiff/negativeguards |9recordsreverseLFBASE;17helper676oldtestsunchanged;clone-invalid-badInput-disabled no privatewrite;RED6→GREEN6 |independentreview/packet/regressions |
| SDD4-08 | nặng | Delivery/giới hạn |AllrawterminalPASS/served4assetshashes;localCIdeployLIVEtáchriêng;provider/wallet/production0;motionlast |receipt/CIexactHEAD chỉ sau Tester |

QA accountcases cách31giây để tôn trọng register4/login8 mỗi60giây; không tắt
rate-limit hoặc lặp request429. Không gửi token/password vào báo cáo. Upload/
translation/dubbing/speaker/canonicalvoice/quote/output vẫn T0, không fake PASS.

## R218-SUBDUB-E3-20261024 — phiên Tester độc lập

Session `R218-SDE3-TESTER-20261024`; parentBASE79cd75d3,
candidateSOURCE26a966e25778229a0b76cfb045fa384d5d34b4eb;PR661/Issue664.
QA-only signed localhost/DBtạm, khôngproduction/provider/ví. Các case dưới
không thêm/đổi48caseWA cũ. Đây là nguồn case duy nhất, không sinh issue hàng loạt.

| Case | Mức | Bước và phạm vi | PASS bắt buộc / canh lỗi cũ | Evidence |
|---|---|---|---|---|
| SDE3-01 | nặng | Bốnmode×VI/EN/ZH×light/dark×320/375/390/414/768/1440/844landscape |168unique;source có/chưa;21target/searchkhôngđổi lựa chọn;7positions/format/line/display;query/keyboard/draft/review/Voice khớp;không errors/external/UIwrites/overflow | finalparent168raw+SD01..21crosswalk |
| SDE3-02 | nặng | HaiDubmode,4group/7lane;chọn bằngclick+nativearrow |2/1/1/3membership,3Auto distinctcallback;compactlabel nhưngfullARIA/reviewname;nonvoice không lộvoicecontrols;saved/custom→Voice→returngiữ cấu hình | GROUP84+supplement;parent168 |
| SDE3-03 | vừa | Label/contrast/range tại mọiviewport/theme;Edit từreview |2select cólabel;nondecorativeAA>=4.5/large>=3/unknown0;range>=44×44;Edit44×44/focus>=3;không clipping/text2x overlap;1218Editclick336keyboard | LC/RANGE/EDIT/READINESS+parentraw |
| SDE3-04 | nặng | Giữ lại realauth/me response trước hydrate rồinormalclick/Tab;release cùngresponse |36early0enabled/normalattemptblocked;72readycoherent/modeLoops;không force/fakepayload;permanentupload/sourceLang/CTAstilldisabled/publicanchorssame | native72SHA1851c1f9…f12de89 |
| SDE3-05 | vừa | PendingVI/EN/ZH×light/dark×390/1440 |12unique/statusonce/actualvisibleAX/AA>=4.5/unknown0;readyabsent;noemptycard;khôngsuy12ownassethashes | pending12SHA0323f956…70130fa |
| SDE3-06 | nặng | E607 blurISO→mousedownEdit;E608focusselect dướiheader | No-opreviewHTML không thaychild;click giữ focusđúng target;stickyheader khôngche;mode/URL/draft/root/requestsame,noneditable khôngnútgiả |EDITregression168SHA4598041a…1a5684e+unit8 |
| SDE3-07 | nặng | Đối chiếu sourceBASE→SOURCE/oldtests/Chat/auth/integration/CSS/motion |Exact8READINESSrecords/17helper14files674oldtests;parentonlydeclaredUIchanges;identityfenceunchanged;historicalUNKNOWNkhôngđóngngược |independentreview/comparators |
| SDE3-08 | nặng | Handoff/CI/live ranhgiới |Local/remoteCI/deployed/LIVE báo riêng;không tickupload/voiceprofile/detection/quote/job/fileoutput/reuseT0;motionlast;0provider/wallet/productionmutation |prepush/receipt/CIexactHEAD |


## R218-SUBDUB-D3-20261024 — báo cáo rỗng và dòng giá chưa có dữ liệu

TesterREADY;BASE00a34c2b9aea1c43ba387bd70004ea6a90b5b55f;PR661/Issue664.
Spec `2026-10-24-r218-subdub-empty-review.md`, contract6379928009.
Chỉ QA signed-localhost/DBtạm; không production/provider/ví. Chẩn đoán DOM
trạng thái và `0 Xu` chỉ kiểm selector, không phải giá/report/balance thật.

| Case | Mức | Thao tác | Kết quả cần thấy |
|---|---|---|---|
| SDD3-01 | vừa | Bốn mode ×VIENZH×light3901440/dark3901440/360375768844ngang | Không khung report rỗng hoặc2dòng unavailable;mode/balance/settings/guard vẫn hiện;reporttitle vàplaceholder không vàoAX |
| SDD3-02 | nặng | Diagnostic đổi childstate,errorstatus,thêm directoutput rồi hoàn nguyên | Mỗi nonemptyboundary làm wrapper hiện lại;trở về đúngempty thì ẩn;không dùng diagnostic tick engine/report |
| SDD3-03 | nặng | Chọn đủ7giọng/saved-customVoiceđivề,Nhật/custompt-BR/mix0_200 | Lane/target/customISO/mix/review/draft giữ;baAuto callbacks riêng;không mở nguồn/CTAgiả |
| SDD3-04 | nặng | So exactR1/reverseJS-CSS/protected/Node-Python/browser/receipt | Chỉ2attrs+2rules,oldtests/backend/Chat nguyên;0errors/external/UIwrites/overflow;exactHEADCI/receipt trước tickD3 |

Canh lỗi cũ: customISO hợp lệ thêm reviewrow; kiểm exactkeyset + optionalcustom,
không so count với drafttrống. E3AXreadinessUNKNOWN còn mở;D3không đóng motion,
upload/quote/job/output/SmartMulti/Botparity/LIVE. NativeiOS/OStextscale chưađo.

## R218-SUBDUB-C3-20261024 — bỏ giải thích giọng trùng, giữ7lane

TesterREADY;BASE89f6d6fe1a12047e79fa76a06f51a46c784dff95;PR661/Issue664.
Spec `2026-10-24-r218-subdub-voice-clarity.md`; evidence
`reports/audit/R218-SUBDUB-VOICE-CLARITY-QA-20261024.json`. QAđăngnhập/DBtạm,
không feature/provider calls; chỉreadyattribute CSSdiagnostic, khôngengineproof.

| Case | Mức | Thao tác | Kết quả / bằng chứng |
|---|---|---|---|
| SDC3-01 | vừa | Dubbing/Combo ×VIENZH×light3901440/dark3901440/360375768844ngang | RED24box/hintcònhiện→final48visualAX0;sharednote1/radios7/checked1;giữnoteARIA |
| SDC3-02 | nặng | Chọn lần lượt7lane và xemreview;SpacechọnNam | 336lượt đúngvalue/review;Auto2/Multi3_8/Smart3callbackkhácnhau;nguồn/CTAkhôngmởgiả |
| SDC3-03 | nặng | Saved/Custom→Voice→return;targetNhật/custompt-BR/mix0_200/B4search | 96returngiữdraft/lane/target/mix;subtitle-only/translatedkhôngcóvoicecontrols;noerrors/external/UIwrites/overflow |
| SDC3-04 | nặng | ScopedCSSreverse,non-guardeddiagnostic vàhồiquy | Exact1R1record/reversewholeCSS=BASE/JSbackendoldtestsChatunchanged;statusreadydiagnosticvisible(notcapability);Node54focused1281full/Python21/C0I0M0/144LFassets |

Canh lỗi cũ: firstgreenAX-note mismatchENdark844causeUNKNOWN;probe3cóAXnote,
final48chờ đúnglocaleDOMtrướcAXđạt;khôngclaimrootcausefix/E3closed. C3không
đóngD3/report/runtime/Smartengine/motion/LIVE. Ảnhfieldsetcófixedheadercrop,
khôngdùngảnhcropđểkhẳngđịnhtoànlayout;7laneđãkiểmbằngtươngtácthật.

## R218-SUBDUB-B4-20261024 — tìm ngôn ngữ, giữ lựa chọn

Tester READY; BASE4d66ef14aa9aa74d57cd4c3cbac1e9d35e55bb21; PR661/Issue664.
Spec `2026-10-24-r218-subdub-language-findability.md`; evidence
`reports/audit/R218-SUBDUB-LANGUAGE-FINDABILITY-QA-20261024.json`.
App QA/DB tạm, không flow/API response fixtures hoặc feature/provider call.

| Case | Mức | Thao tác | Kết quả / bằng chứng |
|---|---|---|---|
| SDB4-01 | nặng | 3 mode đích, tìm tiengnhat/Japanese/日语/zh/Đức/duc ởVI/EN/ZH | Match đúng21catalog, selected pin và count thật; source-only không cósearch;72target/24source-only states |
| SDB4-02 | nặng | Tìm Nhật khiđangchọnViệt → Tab/EndchọnNhật → no-match → xóa lọc | Querykhôngtựđổi select/URL/flow hoặc dispatchchange;no-matchgiữNhật/clear21;summaryMutationObserver0 khiinput/blur |
| SDB4-03 | nặng | Chọn Nhật/custompt-BR/Smart/volume0-200 → lọc khôngkhớp → đổi mode chọn Đức → quay lại → Voice library/return | Khôi phục21 options trướcapply/latesttargetĐức;giữcustom/giọng/mix khiVoice return;source/CTA guardednguyên |
| SDB4-04 | nặng | UnitpartialDOM/malformedARIA[/noownerDoc/missingmethod,query64+đuôi/HTML | False/no-op với chính fixture invalid;khôngnetwork/storage/timer/event/focus/HTML/draft mutation;actualhelper5unit |
| SDB4-05 | vừa | VI/EN/ZH × light3901440/dark3901440/360375768844ngang | 96configs;288newtextAAmin5.2238;input16px/46px,labelARIA/status/focusAX/2x/overflow0;288LFassetchecks;errors/external/UIwrites0 |
| SDB4-06 | nặng | Exactsource+regression và phạm vi | Original10R2records/2files;17functions/12files/oldtests/Chattailprotected;Node73focused1281full/Python111/reviewC0I0M0;Solnewtestonly |

Canh lỗi cũ: không sửa sharednormalizer/draft/Voicecontinuation/Music/quote/
API/auth/motion. Không suy UI PASS thành ngôn ngữ provider/output/LIVE PASS.

## R218-SUBDUB-B3-20261024 — cỡ chữ ô nhập

Phiên Tester READY; BASE06afc2c3abc554e69c7be36604fee310f877c8c6; PR661/Issue664.
Spec `2026-10-24-r218-subdub-input-font.md`; evidence
`reports/audit/R218-SUBDUB-INPUT-FONT-QA-20261024.json`. App QA/DB tạm,
không flow/API response fixtures hoặc gọi chức năng/provider thật.

| Case | Mức | Thao tác | Kết quả / bằng chứng |
|---|---|---|---|
| SDB3-01 | vừa | Bốn mode × VI/EN/ZH × light390/1440 và dark360/375/390/768/844ngang/1440 | 96 cấu hình,552 visible input/select mẫu đều computed16px;288 LFassetchecks;overflow0 |
| SDB3-02 | nặng | Chọn Nhật, Smart Multi, gốc0/lồng200; đổi mode rồi chọn lại tab gốc; focus ô nhập | Giữ field/draft/range đồng bộ,7lane còn đủ;sourcefile/sourcelanguage/CTA vẫn disabled;96records giữgates/focus |
| SDB3-03 | nặng | Source diff/reverseCSS, Music và hồi quy | Đúng1R1rule,reverseCSS=BASE,JS/backend/oldtests/Chat khôngđổi;Musicbrief16px;Node68focused/1276full/Python21/C0I0M0 |

Canh lỗi cũ: tab mode dùng replaceState, không tạo history riêng; Voice
continuation Back giữ lock C2. Không suy fontPASS thành native iOS/AA/LIVE.
Search21/Smartduplicate/reportempty còn mở SD-B4/C3/D3; motion làm cuối.

## R218-MUSIC-MU07A-20261024 — phương án đã nhận không mất sau báo giá

Phiên Tester READY; BASE520174941470fab34c60c26e62607ba2d4b3568f; PR661/Issue664.
App localhost đăng nhập/DB tạm; controlled client flow/capability fixtures,
không gọi draft/estimate/confirm/provider thật. Evidence:
`reports/audit/R218-MUSIC-RETAINED-OPTIONS-QA-20261024.json`.

| Case | Mức | Bước thực hiện | Kết quả cần thấy / bằng chứng |
|---|---|---|---|
| MU07A-01 | nặng | Hai route Music: draft ba prompt → Apply1 → estimate bỏ suggestions → mở history | Một disclosure đóng mặc định, đúng ba prompt thực nhận; không padding, shuffle, audio hoặc card trống; 19 unit/48 browser |
| MU07A-02 | nặng | Mở history → Apply2 → sửa brief → lấy quote mới; đổi mode và Back | Giữ tier/vocal/lyrics/duration/focus; quote cũ và F summary bị khóa khi đổi; quote mới mới mở tiếp; 48 browser |
| MU07A-03 | nặng | Session không hợp lệ/token đổi/logout; flow thiếu/sai feature/error/guarded/confirm; own suggestions rỗng/sai dạng | Xóa đúng route cache, không rò sang phiên mới; estimate đầu tiên không có cache không dựng bộ giả; unit/lifecycle browser |
| MU07A-04 | nặng | Payload inherited/unknown/object/private metadata; hơn ba items, hai routes | Chỉ own prompt + bảy scalar metadata cho phép, clone và bounds; không mutate input, storage/network/timer; 19 unit |
| MU07A-05 | vừa | VI/EN/ZH × sáng/tối × 390/1440 + tối360/375/768/844ngang; mở/đóng bằng Enter, hover/focus | 48 cấu hình; 2.304 mẫu current/retained >=5,217:1, hover48 >=5,161/focus48 >=5,2; summary44px/AX/text2x, overflow0; 144 LF asset hashes khớp |
| MU07A-06 | nặng | Chạy hồi quy/source comparator | Node1276/Python119; 9records/3productionfiles/13protectedfunctions/12protectedfiles/oldtests/Chattail không đổi ngoài spec; pageerrors/external/UIwrites0 |

Canh lỗi cũ: F/H/Apply/sessiondraftsync/quote gates/API/auth/backend/Chat/motion
khóa nguyên. Không dùng các case trên tick MU07 tổng/đổi bộ/tạo nhạc/LIVE.

## R218-MUSIC-FH-20261024 — review snapshot và bỏ output rỗng

Phiên Tester READY; BASE1e01f2417e3000a09c45186e11ee144e52a22fa5; PR661/Issue664.
Chỉ localhost/tài khoảnDBtạm. Quote/capabilityfixtures là client presentation,
không estimate/confirm/provider thật. Initial app GET không API responsefixtures.
Evidence `reports/audit/R218-MUSIC-REQUEST-REVIEW-FH-QA-20261024.json`.

| Case | Mức | Bước thực hiện | Kết quả cần thấy / bằng chứng |
|---|---|---|---|
| MU-F-01 | nặng | Hai form Music → inject quote hợp lệ có0Xu/flow.inputUnicode → xem trước xác nhận | Một review sau form/trước CTA/trong cùngcard; đúng VI/EN/ZH;fullescapedbrief/lyrics;lyrics đóng mặc định,Enter mởđóng. F172unit/final48browser |
| MU-F-02 | nặng | Quote hợp lệ → sửa brief → hoàn tác → quote hết hạn/unknown/invalid/sai feature/sessionfalse | Edit giữ snapshot cũ và khóaCTA; revert chỉ khôi phục quote còn hạn; summary absent khi invalid;focus/form không mất. Final48browser |
| MU-F-03 | vừa | Đối chiếu tier/mode/vocal/length/duration và inherited/unknown/private fields | Chỉ own scalar/enums;melody/background không lyrics/vocal;half/full không giả sốgiây;không leak extra-key;F172unit |
| MU-H-01 | vừa | Mở `/music/create`/`song` chưa cóflow ởVIENZH/sángtối/390/1440+360/375/768/844landscape | Emptyoutputheading/card0;form1/nav4/draftaction1;H12unit/54VMomissions/final48actualGET |
| MU-H-02 | nặng | Códraft3gợiý,quote0/unknown,error/guarded,report50/tracking | Giữ output và nội dung;48actualrendereroutputs+40nonMusicworkspaceoutputs bằngacceptedF;không audio/download giả |
| MU-FH-03 | vừa | Mobilekeyboard/AX/2xtext/lyricsdisclosure/lightdark | 720mẫuchữ>=4.5:1,min5.522;summary>=44px;0overflow/errors/external/UIwrites;144assethashes khớpsource |

Canh lỗi cũ: D1/D2/E/Chat/API/auth/quote/confirm/oldtests không đổi;fullNode1257,
Python119/2warningcũ. Không suy thành Bot parity/âm thanh/2tracks/LIVE PASS.

## R218-MUSIC-PRODUCT-READABILITY-E-20261023 — chữ hướng dẫn và ô nhập

BASE `e8738b5ac6078c86e8793632cab3d0f3488e3f09`; PR661 / Issue664.
Phạm vi chỉ hai form `/music/create`, `/music/song`; không phải native D1/D2.
Bằng chứng: `reports/audit/R218-MUSIC-PRODUCT-READABILITY-E-QA-20261023.json`.

| Case | Mức | Thao tác | PASS / canh lỗi cũ |
|---|---|---|---|
| MU-E-READ-01 | nặng | Đo nhãn, chữ hướng dẫn và placeholder trên cả hai form, VI/EN/ZH, sáng/tối, 390/1440 và mobile/landscape | Cả ba nhóm chữ >=4,5:1; helper sáng5,797/tối5,522, label sáng12,352/tối13,903, placeholder>=5,522; giữ association và opacity |
| MU-E-READ-02 | nặng | Nhập mô tả/lời Unicode; đổi đủ 3 gói và 4 giọng, chuyển mode rồi Back; mở/đóng hướng dẫn bằng bàn phím | Input/select/textarea 16px; giữ giá trị/lời/giọng/thời lượng; nút gửi >=44px; không có request ghi từ UI; text CSS 200% không tràn ngang |
| MU-E-READ-03 | nặng | Đối chiếu source và hồi quy Music/SFX/Chat | Đúng 4 rule/14 dòng sau R1+R2; bỏ block mới cho CSS bằng BASE sau LF-normalize; Chat, JS, i18n, API/auth/backend/ví/motion và test cũ không đổi |

Actual signed QA 48 cấu hình; không API fixtures. Phần auth/locale có ghi DB QA
tạm, còn thao tác UI chỉ GET. Không dùng CSS/viewport PASS để kết luận audio,
Bot parity, native Dynamic Type, installed PWA hoặc production/LIVE.

## R218-MUSIC-PRESENTATION-D2-20261023 — bỏ khối thừa, giữ kết quả thật

BASE3e91dbd8244c0f51b42139c86cd62cdb0e243af1;PR661/Issue664.
Chỉ2nativeMusic/SFXpages;D1/A/B/C/D0/backend/API/provider/ví/motiongiữkhóa.
Evidence `reports/audit/R218-MUSIC-PRESENTATION-D2-QA-20261023.json`.

| Case | Mức | Thao tác | PASS / canh lỗi cũ |
|---|---|---|---|
| MU-D2-01 | nặng | MởMusicDirections/SFXCueSheet ởVI/EN/ZH,sáng/tối,360..1440/landscape | Banđầu1formcard,oneH1đúnglocale;intro/stat/boundary/empty/scopeẩnkhỏiAX;khôngcộtrỗng;input16px/helperAA |
| MU-D2-02 | nặng | Chọnđủ5preset/tool/locale,composeexplicitnative | Đúng3textitems;form+result2cards,cùngcột/gap16px;giữserverdescription/cautions/review/escaping;familyenumvàtechnicalcopylặpẩn;khôngaudio/playergiả |
| MU-D2-03 | nặng | Sửa3lầnrồiremountSFX bằngpublicmountkhôngoverridecontext | CảnhbáostaleDOMđúnglocale,data/inputgiữ,pseudocũẩn;edit/remountkhôngPOST;SFXstale/draftvẫncòn;actualnativekhácunittestdoubles |
| MU-D2-04 | nặng | Validation/copyrightguard/networkfault/retry/keyboard/focus,text2x | Khôngmấtguard/error/pending/success/focus/draft;submit>=44pxởtrạngtháitĩnh;0unexpectederror/overflow/external/unapprovedwrite;intentionalnetworkerrorsghiriêng |

Mới52renderer/copytests dùngSUTthật,normalizer/inputdoubleschỉpresentation.
CSSsourcetestkhôngchứngminhcomputedlayout/AX;actualbrowsergatebắtbuộc.
HaiFlashhandoffkhôngđạtđãgiữlog;Solxhighsửađúngtest/mộtanchor,khôngAGYR3.
KhôngdùngscopedD2PASSđểđóngwholeMusic/audio/Botparity/deploy/LIVE.

## R218-MUSIC-PRESENTATION-D1-20261023 — chữ và khả năng đọc

BASE1144896dde1e957e54de7f1dee361ed927d71529;PR661/Issue664;4fileBuilder
allowlist,khôngintegration/normalizer/engine/ví. D2cardcleanupchưanằmtrongPASSD1.
Evidence `reports/audit/R218-MUSIC-PRESENTATION-D1-QA-20261023.json`.
SignedQA48configs/96states,VI/EN/ZH,sángtối,360/375/390/768/1440/844landscape.

| Case | Mức | Thao tác | PASS / canh lỗi cũ |
|---|---|---|---|
| MU-D1-01 | vừa | Mở2formởVI/EN/ZH,đọcplaceholder/help |9rowtheoUIlocale;schemarequired/textarea2..500/optionsvi/en giữnguyên |
| MU-D1-02 | nặng | Đocomputedhelpervàinputởlight/dark |Helper>=4.5:1;light5.797/dark5.522đãđo;textarea/select16px;khôngđổipalette/globalCSS |
| MU-D1-03 | vừa | NativecomposeSFXvớibrieflanguageEN,giao diệnZH/VI |3dtlabelstheoUIlocale×3cues;serverdataENkhôngbịdịch/đổi;cautions/reviewtruegiữ;escaping<>&quoteđúng |
| MU-D1-04 | nặng | 360..1440/landscape,QA-onlyCSStext2x;A/Cguard+B/D0error/focusregression |0unexpectederrors/overflow/external/unapprovedwrite;native3items;cardsvẫn4ởD1;D2mớiẩnôthừa |

Newtest5/5;fullNode1021/1021/Python21/21;review86/86,Critical0/Important0.
RendererfixturetestkhôngchứngminhDTOvalid/engine;200%CSSstresskhôngphảinative
OSDynamicType/keyboard/installedPWA. Delivery/edgegatesxemevidencehiệnhành.
CanhlỗiR2:2rulesphảiđứngtrướcFinalChatmarker,khôngđổitestChat/oldCSS.
Foundation90/90,boundedCI395portable/1POSIXdeselected;LinuxCIphảichạy396.

## R218-MUSIC-SFX-ERRORS-20261023 — B + dependency D0

BASEfc8deb6a96566021a58cdcdf8ab77ed6796539cd;PR661/Issue664. Bcopy source QA,
D0focuslocalPASS,branchdeliverypending. ChỉisolatedsignedQA, không production.
Ma trận2tools×VI/EN/ZH×light/dark×390/1440=24; Browserpluginabsent,Edgeheadless.
Evidence `reports/audit/R218-MUSIC-SFX-ERROR-FEEDBACK-QA-20261023.json`.

| Case | Mức | Bước thực hiện | PASS bắt buộc / canh lỗi cũ |
|---|---|---|---|
| MU-ERR-01 | vừa | Chọnpreset,nhậpURL/markup,clicksubmit | Localvalidation đúngVI/EN/ZH,0POST,khôngrawtechnicalcopy; validator/safety khôngnới |
| MU-ERR-02 | nặng | Chặnđúng1POSTQAconnectionreset,rồithảlỗivàgửilại | Inline/toastđúnglocale,draft/nútgiữ;1abortintentional+1nativePOSTthànhcông3texts; lỗi mạngchủđíchghiriêng |
| MU-ERR-03 | nặng | Unitunknown/null/primitive/prototype/payload.status/top-levelHTTP401/403 | Unknownretryđúnglocale;khôngrawserver;constructor/__proto__/toStringkhôngtrúngmap;nonMusicfallbackgiữnguyên |
| MU-ERR-04 | nặng | D0: focusnút→gửi→lỗitrongtrang;testinputkhác/stale/disconnected/success/guard | Priorbuttonconnected/current+BODY→focus1preventScroll;khônggiànhinputkhác,khôngfocusrequestmuộn/success/guard. Localstrictbrowser24/24đãđạt |

Đãđo B+D0strictfocus24/24,focused63/full1016/Python21;review81/Critical0/Important0.
FocusbaselinevàBcandidateđềuBUTTON→BODY→BODY;D0candidategiờBUTTON→BODY→BUTTON.
MU-ERR-04chỉđạtsaukhiD0strictbrowserxanh,khôngtừcopyPASS. DeliveryB+D0đangchờ;
Audio/Botparity/LIVEmở.

## R218-MUSIC-SFX-SUBMIT-GUARD-20261023 — phiên Tester độc lập

BASE80f12d220c83ae4febebb99ca9742560f3c2ac85; PR661; Issue664; branch
webapp-r218-billing-ui-20261022. SPEC A+C; trạng thái READY để test lại.
Chỉ signedQA localhost/DB/assets tạm; Browserplugin absent, Playwright/Edge.
VI/EN/ZH × light390/light1440/dark390/dark1440/dark375×812/dark844×390,
cảhai route `/media-workspace/music-directions` và `/media-workspace/sfx-cue-sheet`.
Evidence `reports/audit/R218-MUSIC-SFX-SUBMIT-GUARD-QA-20261023.json`;
raw `C:/Users/toann/Documents/Codex/qa/r218-music-sfx-submit-20261023`.

| Case | Mức | Bước thực hiện | PASS bắt buộc / canh lỗi cũ |
|---|---|---|---|
| MU-SUB-01 | vừa | Chọn preset, điền brief gốc; giữ request thật rồi bấm lập; thả request | Pending đúng interface locale; chỉ1POST; receipt3texts và toastsuccess đúng VI/EN/ZH, rawVIserver không thắng |
| MU-SUB-02 | nặng | Nhập yêu cầu mô phỏng tác giả/tác phẩm; gửi native thật | Copyrightguard đúng locale, draft còn nguyên, kết quả cũ bị xóa; không audio/job/provider/wallet; Music không báo nhầm kết nối |
| MU-SUB-03 | nặng | Unit realparser: đủ17keys/16false; đổi từngflag/thiếu/extra/composer/sai execution | Chỉ strictfalse hợp lệ; không bỏ key hoặc nhận0/stringfalse/null; success validator cũ vẫn giữ |
| MU-SUB-04 | nặng | Unit route/capability/stale/unsafe receipt; keyboard + screenshot/AX/DOM responsive | Không POST hoặc success giả, không late update;0page/console/external/unapprovedwrite/HTTP/overflow; palette giữ |

QA hiện có36uniqueconfigs/72POST/72pendingchecks. SFX18trướcC, Music18sauC;
SFXconsumer đã byte-equal quaC. Không ghi36lượt cùngrevision. TestA có DTO/
validator doubles, không thay thế parser thật của C hoặc browser/native.
Bvalidation/error/fieldhint/technicalcopy còn mở; audio/player/Botparity/LIVE
không nằm trong PASS này. Không dùng production hoặc gọi provider để retest.

## R218-MUSIC-SFX-INTERACTION-20261023 — phiên Tester độc lập

BASE2d6f61f3a700cea49a6c61ec1eb57a5740dae541; branchwebapp-r218-billing-ui-20261022;
PR661; trackerIssue664. Chỉ appQA signedlocalhost với DB/assets/tài khoản tạm.
VI/EN/ZH × light/dark ×375/390/768/1440/844landscape cho cảhai route.
Browserpluginabsent, PlaywrightEdgeheadless; không mở IDE/loginproduction.
Evidence `reports/audit/R218-MUSIC-SFX-INTERACTION-QA-20261023.json` và raw tại
`C:/Users/toann/Documents/Codex/qa/r218-music-sfx-interaction-20261023/`.

| Case | Mức | Bước thực hiện | Kết quả bắt buộc / canh lỗi cũ |
|---|---|---|---|
| MU-FB-01 | vừa | MusicDirections vàSFX → chưa chọn → dùngSpace/chọn lầnlượt5preset | Locale giữđúng; chỉ1cardselected; unknown/unselected/disabled khôngmởsubmit; selection khôngPOST |
| MU-FB-02 | vừa | Nhậpbrief → submitnative → kiểmresponsevàDOM | MộtPOSTđúng3field;3direction/3cue khớp; audio/provider/job/walletfalse; khôngfallback/fakemedia |
| MU-FB-03 | nặng | Giữkếtquả, sửa cùngbrief lần1/2/3 | Mỗilần cảnhbáostale đúnglocale; result/inputkhôngmất; editkhôngPOST; FAILnếuedit2hếtcảnhbáo |
| MU-FB-04 | vừa | Bấm lậplại sauedit3 → xemresult/focus/AX/mobile | Đúng1POSTmới; staleđượcbỏ; aria-livepolite; khôngconsole/page/external/overflow/unapprovedwrite; palettegiữ |

Không dùng hai công cụ text-only để tick Music generation/player/save/reuse.
Signedrequest có session.last_seen_at write; chỉ domain/production writesbịcấm.

## VNOTICE — R218-VOICE-NOTICE-20261023, local UI

BASEefbe362da9158762136820aa63112fa6882bd870; PR661/Issue662.

| ID | Thao tác | Điều kiện đạt / canh lỗi cũ |
|---|---|---|
| VNOTICE-01 | Renderer3locale, ready0/1/2/50/51 và loading/failed/guarded cóstaledata | Một notice trước list khi nonempty,0ởcard/empty/nonready; cardcount=min(n,50), không stale names |
| VNOTICE-02 | So BASE/current sau stripping đúng paragraph | Nguyên văn paragraph và mọi byte còn lại của bundle bằng nhau;7strictflags/metadata/route/guard/CSS không đổi |
| VNOTICE-03 | Signedapp30configs:3locale×2theme×5viewport, gồm375 và844x390 |300profile states/120readviews, notice1/0đúng, keyboard/AX, contrast>=4.5, noerror/overflow/external/UIwrite/noaudio |
| VNOTICE-04 | Source/tests/provenance/CI |30presentation/54focused/957fullNode/10PythonSource; CI đúngHEAD trước tickdelivery; không nhận là canonicalmanagement hoặcLIVE |

Evidence `reports/audit/R218-VOICE-VAULT-NOTICE-CLARITY-QA-20261023.json`.
Browser chỉ có READfixtures bootstrap/profile, realidentity/CSRF/role giữ;
providerexecutionfalse, serverbridge absent. Không test nghe thử/provider thật.

## VO-FLAG — phiên R218-VOICE-FLAG-20261023, local UI

BASE9d941fbd52e444d3093f781c48f49ea6dcf30350; PR661/Issue662.

| ID | Thao tác | Điều kiện đạt / canh lỗi cũ |
|---|---|---|
| VFLAG-01 | Inventory VI/EN/ZH nhận true/false/undefined/null, số, chuỗi, object/array | Chỉbooleantrue có default/ready/preview metadata; tiếngTrung so exact speech label, không regex substring |
| VFLAG-02 | RenderFields và Voice renderFormCard dựng options từ cùngDTO | ChỉID+tts_ready===true được chọn; default sai kiểu không có marker nhưng giọng true vẫn có; tên escape, input không mutate |
| VFLAG-03 | Signed localhost app ×VI/EN/ZH ×light/dark ×390/768/1440; mở details bằng phím |18configs/180states; noaudio, đúng3ready options trong fixture; page/console/dialog/error/overflow/write/external0 |
| VFLAG-04 | Rà diff và delivery | Đúng7predicate/5productionlines, không API/auth/CSS/capability/engine;951Node/10Python source; provenance và CI trên đúngHEAD trước đóng delivery |

Fixture chỉ sửa READ responses bootstrap/profile trong browser; server bridge
không có, provider execution false; giữ signed identity/CSRF/role thật. Không
claim liên kếtTelegram, backend Voice Vault, preview/output hoặc LIVE. Evidence
`reports/audit/R218-VOICE-CANONICAL-FLAG-TRUTH-QA-20261023.json`.

## C0 — PR661 tương thích main, phiên R218-C0-COMPAT-20261023

Tracker hiện hành: Issue662 trong đúng repo standalone; không tạo bộ case cạnh tranh.
BASE cb995c7809c8da086b5f3e80f09546374832ef8a, main406127e. Chưa merge/deploy.

| ID | Thao tác | Điều kiện đạt / canh lỗi cũ |
|---|---|---|
| C0A-01 | Dashboard VI/EN/ZH ×2theme ×390/768/1440 | Một H1, sáu H3, vùng tài khoản có tên; sáu route sản phẩm và ba route tài khoản không đổi |
| C0A-02 | Fixture unknown, member, VIP và server plan chứa HTML | Unknown không thành0; VIP không tự mang tên gói doanh nghiệp; HTML không thực thi |
| C0A-03 | Tab qua hai thẻ; menu mobile mở→resize→Escape; Enter vào Voice | Focus đúng, drawer không mất trạng thái sau resize, điều hướng có nội dung thật; overflow/errors/UIwrite/external0 |
| C0B-01 | Helper motion thật nhận cùng scroll0 và800 nhiều lần | Không ghi lại hai metadata attribute khi giá trị không đổi; progress thay đổi vẫn cập nhật |
| C0B-02 | Geometry/pointer leave/reveal/20teardown/reduced motion | Giữ toàn bộ hành vi upstream; không suy ra FPS/INP/LCP hay LIVE từ helper |
| C0C-01 | CI trên HEAD đã push, provenance và GitHub mergeability | Mọi check cần thiết phải thực sự kết thúc; không gọi local PASS là CI/deployed/LIVE |

Evidence local: `C:/Users/toann/Documents/Codex/qa/r218-main-compat-20261023/`.
Node Dashboard22/22, Python Dashboard6/6 và browser18/18 đã đạt; C0B đạt7/7
helper tests và11/11 Node motion contracts. C0C vẫn chờ provenance/remote CI.
Một test POSIX mode0600 không tương thích Windows: giữ test nguyên trong repo,
đối chiếu hash BASE và yêu cầu CI Linux chạy đủ; không biến lỗi nền thành PASS.

## UT-CSP và Q0 nội dung khách — 22/10/2026

| ID | Thao tác | Điều kiện đạt |
|---|---|---|
| UTCSP-01 | Mở Free Tools và đổi10tab | Không img src rỗng/inline handler; không request placeholder/CSP warning trước thao tác |
| UTCSP-02 | YouTube thumbnail load/error/retry | Chỉ ảnh load thật mới hiện; lỗi là1dòng ngắn; retry phục hồi, không khung ảnh giả |
| UTCSP-03 | Dán SRT, làm sạch, tải TXT | Văn bản bỏ timestamp, bytesTXT tải về đúng nội dung đang thấy |
| Q0COPY-01 | Voice4mode/Music/SubDub/Image/FreeTools ×VI/EN/ZH ×light/dark ×390/1440 |96initialstates không chữ thử nghiệm/demo/beta/sandbox, không hero pill, Voice không tự điền nội dungQA; overflow0 |

Evidence `R218-CUSTOMER-UI-REALITY-QA-20261022.json`;96states/12utilityflows.
Thumbnail bytes kiểm soát chỉ chứng minh lifecycle; engine/output/LIVE còn mở.

## SD-C2 — SubDub qua kho/thêm giọng rồi quay lại, 21/10/2026

| ID | Thao tác QA | Điều kiện đạt |
|---|---|---|
| SDRETURN-01 | SubDub chọn giọng đã lưu/thêm giọng, targetAnh và âm lượng0/200 → mở Voice | Cùng tài liệu, return_to chỉ đường SubDub/mode hữu hạn; không mang nội dung/tệp/token/profile ID |
| SDRETURN-02 | Chuyển tab Voice → Enter “Quay lại SubDub” → Back/Forward | Đúng chế độ, lane và bản nháp; không history trùng khi bấm tab hiện tại; không giả giọng đã được áp dụng |
| SDRETURN-03 | Đường ngoài/Admin/query lạ/duplicate return_to; Ctrl/Cmd/Shift/middle/target/download | Không đi vào handler continuation không hợp lệ; giữ hành vi native; Voice thông thường không đổi |
| SDRETURN-04 | Hồ sơ VI/EN/ZH ×2theme ×375/390/768/1440; cả saved/clone | 48 vòng hoàn tất, kiểm theme/lang thực, keyboard/AX/ảnh/overflow, page/console/UIwrite/external0; API/kho giọng/engine vẫn có gate riêng |

Evidence `reports/audit/R218-SUBDUB-VOICE-CONTINUATION-QA-20261021.json`.
Reload toàn bộ/tab mới không được hứa giữ bản nháp tab-memory; consent/profile
application, preview và giao tệp vẫn chưa được xác minh bởi continuation.

## SD-D2 — tóm tắt thiết lập và cân âm lượng, 21/10/2026

| ID | Thao tác QA | Điều kiện đạt |
|---|---|---|
| SDD2-01 | Bốn mode × VI/EN/ZH; đổi target/lane/format/vị trí/hiển thị | Bước 3 chỉ hiện hàng đúng mode, dữ liệu được escape, file/ngôn ngữ nhận diện/giá chưa xác minh không bị dựng thành kết quả |
| SDD2-02 | Nhập ô số và kéo thanh gốc0–100, lồng tiếng0–200; nhập rỗng, âm, phân số, quá giới hạn, ký tự | Hai control và summary đồng bộ, giữ giá trị hợp lệ gần nhất, báo lỗi ngay cạnh ô, giữ focus và không remount form |
| SDD2-03 | Lồng tiếng0 → xác nhận mute → rời0 → quay lại0; đổi mode/Voice-return/đổi identity | Cảnh báo và ack chỉ local; rời0 xóa ack, về0 phải xác nhận lại; đổi identity xóa draft; CTA vẫn khóa |
| SDD2-04 | VI/EN/ZH × sáng/tối ×375/390/768/1440, AX/ảnh/network | 24/24 vòng; page/console/UIwrite/external/overflow0; không upload/quote/job/provider/ví/output thật |

Evidence `C:/Users/toann/Documents/Codex/qa/r218-voice-inventory/subdub-review-volume-green-20261021.json`; case chỉ đóng UI/UX local, không đóng engine hoặc LIVE.

## SD-E2 — ngữ nghĩa và trợ năng SubDub, 21/10/2026

| ID | Thao tác QA | Điều kiện đạt |
|---|---|---|
| SDE2-01 | Mở bước 3 bằng VI/EN/ZH, đổi cả bốn mode | Vùng thiết lập có heading, `role=region`, `aria-live`, `aria-atomic`, liên kết `aria-labelledby` đúng mode |
| SDE2-02 | Kéo/nhập âm lượng và đọc bằng trình hỗ trợ | `output` có `role=status`, live polite, atomic; ô số/thanh kéo có nhãn và error reference hợp lệ |
| SDE2-03 | Dùng Tab/Arrow/Home/End giữa bốn tab | `aria-controls` trỏ đúng panel, `aria-labelledby` trỏ heading hiện hữu, panel ẩn không vào thứ tự đọc |
| SDE2-04 | VI/EN/ZH × sáng/tối ×375/390/768/1440, AX/ảnh/network | 24/24 vòng; page/console/UIwrite/external/overflow0; không mở engine/provider/CTA |

Evidence `reports/audit/R218-SUBDUB-SEMANTICS-QA-20261021.json`; control-level only.

## IM-PRESENTATION — Image control-level, 21/10/2026

| ID | Thao tác QA | Điều kiện đạt |
|---|---|---|
| IME-01 | Mở `/image/create` bằng VI/EN/ZH; đổi bốn lane | Tạo ảnh/Câu lệnh từ ảnh/Chỉnh AI/Chỉnh thủ công cùng workspace dọc; ba lane guarded, không route trùng |
| IME-02 | Fixture không có capability; nhìn prompt, trạng thái và báo cáo | Prompt giữ focus; không ready claim, media/output/download/quote/job giả |
| IME-03 | VI/EN/ZH × sáng/tối ×390/768/1440 | 18/18 vòng; page/console/UIwrite/external/unknown/overflow0 |
| IME-04 | Rà control-level Image | Node focused58/58; không suy ra upload/reference/AI/manual engine, before-after, history hoặc LIVE |

Evidence `reports/audit/R218-IMAGE-PRESENTATION-QA-20261021.json`; control-level only.

## IM-A2 — Image workspace continuity and pending projection, 21/10/2026

| ID | Thao tác QA | Điều kiện đạt |
|---|---|---|
| IM-A2-01 | `/image/create` → `/image-studio` → `/image/transform` → `/image/edit` → `/image/create`; VI/EN/ZH × sáng/tối ×390/1440 | Điều hướng cùng tài liệu, active mode đúng, không reload ngoài fallback, form đích không nhận projection cũ khi read state còn `loading` |
| IM-A2-02 | Nhập prompt/scalar ở từng mode, đổi mode, remount, Back/Forward | Bản nháp scalar giữ riêng theo mode; không giữ file/password/token/quote/receipt/job; cùng mode không nhân lịch sử |
| IM-A2-03 | Click có modifier/middle/target/download và alias `/image/new`, `/image/image-to-image` | Hành vi native được giữ; alias chuẩn hóa đúng mode; query/hash/external/record path bị từ chối |
| IM-A2-04 | Đổi identity/logout trong lúc draft hoặc estimate pending | Chỉ draft Image và estimate chưa xác nhận bị xóa; job/report đã xác nhận không bị xóa; không lộ draft tài khoản trước |
| IM-A2-05 | Delayed-auth/loading fixture; VI/EN/ZH × sáng/tối ×390/1440 | `12/12` candidate: không form/record cũ khi loading, có vùng chờ có nhãn, nav 4 mode còn dùng được; page/console/UIwrite/external/overflow `0` |
| IM-A2-06 | Review scope | `59/59` focused và full Node `894/894`; không suy ra upload/reference/AI/manual engine, before-after/history/output/delivery hoặc LIVE |

Evidence `reports/audit/R218-IMAGE-WORKSPACE-CONTINUITY-QA-20261021.json`;
control-level/local signed QA only. Sửa case phải sửa file nguồn này trước khi
sinh thẻ tester.

## SD-B2 correction — capture và đổi chế độ SubDub, 21/10/2026

| ID | Thao tác QA | Điều kiện đạt |
|---|---|---|
| SDDRAFT-01 | Lồng tiếng: target Anh, Nam, gốc0, lồng tiếng200 → Combo → Lồng tiếng → Combo → render lại | Giữ input/output0/200 và đúng một giọng được chọn; không dựa vào draft bơm sẵn |
| SDDRAFT-02 | Combo: vị trí trên-giữa, hiển thị đơn ngữ; đổi target Trung rồi quay lại; ComboVTT và phụ đề gốcTXT | Lựa chọn tương thích mới nhất theo người dùng; format riêng không ghi đè nhau; render lại giữ đúng |
| SDDRAFT-03 | Đổi identity phiên presentation/đăng xuất trong unit; file/field disabled/giá trị ngoài bounds | Xóa draft cũ đúng slot, không giữ đường dẫn file/profile/provider ID, không mở quyền xử lý |
| SDDRAFT-04 | Hồ sơ locale VI/EN/ZH × sáng/tối ×375/390/768/1440 | Guard upload/CTA giữ nguyên; AX/ảnh, input/output khớp, overflow/page/console/UIwrite/external0; không suy ra provider/LIVE |

Test21 cũ từng chỉ bơm draft nên bỏ sót capture; đã mở lại trước correction.
Kết quả mới phải dùng `R218-SUBDUB-DRAFT-RUNTIME-CORRECTION-QA-20261021.json`.

## MU-E-01 — tải và thao tác thư viện Music/SFX, 21/10/2026

| ID | Luồng | Evidence cần có |
|---|---|---|
| MULE-01 | Music/SFX/alias; locale hồ sơ VI/EN/ZH, sáng/tối, 390/768/1440 | GET đúng role, không mang query/trang khác role; loading busy/disabled và không card cũ |
| MULE-02 | Search không khớp → clear → trang sau → Enter trang trước | Query-empty khác true-empty, offsets đúng, chữ paginator/toast đúng locale, không ghi query vào URL/storage |
| MULE-03 | Transport/malformed → failed → retry; route/logout/session/capability đổi lúc pending | Không success sai, response stale không ghi đè hoặc toast; không thẻ trái role/tài khoản |
| MULE-04 | Guarded + AX/ảnh/network | Không player/tải/tệp hoặc quyền giả; lỗi trang/console/UIwrite/external0; dữ liệu tổng hợp không chứng minh backend/LIVE |

Evidence `reports/audit/R218-MUSIC-LIBRARY-READ-STATE-QA-20261021.json`;
UI copy dài và toast stacking vẫn mở ở ledger, không được gộp vào PASS này.

## R218-MUSIC-REVIEW-001 — 21/10/2026

| ID | Luồng | Evidence cần có |
|---|---|---|
| MREV-01 | VI/EN/ZH từ hồ sơ QA thật; 390/768/1440 × sáng/tối | HTTP200, đúng route/form/lang/profile; copy/apply nguyên prompt, toast đúng locale, AX + ảnh ổn định |
| MREV-02 | Quote0/unknown; thay input/revert; idle expiry | Giá trước confirm, unknown không confirm; sửa input khóa; expiry giữ nguyên form/focus, không gửi feature API |
| MREV-03 | Confirm chỉ có report/tracking hoặc data job trực tiếp | Report hiện không cần draft/estimate giả; 0 khác unknown; tracking khớp; không private URL/audio/download suy đoán |
| MREV-04 | Generic non-Music comparator | Output baseline bằng candidate, kể cả ký tự & và thẻ; Voice/Image giữ nguyên |

Evidence mới `reports/audit/R218-MUSIC-RUNTIME-REVIEW-QA-20261021.json`;
record cũ chỉ là smoke theo `R218-EVIDENCE-RECLASSIFICATION-20261021.md`.

Tracker điều phối: `manhtoangreensky-wq/toan-aas-standalone#412`.

Đây là nguồn duy nhất của case; sửa case thì sửa ở file đó trước, rồi mới đồng bộ issue.

## IMAGE-UI-TRUTH-LOCALE-001 — checkpoint 08/10/2026

| ID | Kiểm tra trên đúng candidate/source hashes | PASS cần ghi |
|---|---|---|
| IUI-01 | `/image`, `/tools/image`; VI/EN/ZH × sáng/tối × 1440/360 | 8 đích duy nhất, `/image/create` đứng đầu; Enter tới đúng trang, không submit; không hứa ready/Lossless từ route tồn tại |
| IUI-02 | `/image/create`, `/image/new`; guarded/draft/quote/task report QA | Fields `prompt/tier/format`, action/capability/receipt không đổi; copy cố định sạch; chỉ giá bán công khai, 0 khác unknown; tracking phải khớp; không giả output/download |
| IUI-03 | 48 trạng thái tạo ảnh và 24 trạng thái hub QA, sáng/tối desktop/mobile | Fields/thẻ dọc, quote trước confirm/report trước form cũ; focus và mở details bằng Enter; chữ thường ≥4.5:1, chữ lớn/viền input ≥3:1, input ≥16px, target ≥44px; tràn/clip 0 |
| IUI-04 | Source protection và browser gate official | 163 renderer đạt; protected comparator không đổi vùng ngoài Image; ghi đúng 1 failure nền Python; official gate gắn source cuối; 12 lỗi ViewTransition phải còn ghi OPEN cho tới spec motion riêng |
| IUI-05 | `/image/create`; VI/EN/ZH × sáng/tối × 1440/390/375 | Danh sách tác vụ tạo/chỉnh ảnh có hai đường dẫn dọc, trang tạo được đánh dấu `aria-current`; đường chỉnh mở công cụ tăng chất lượng hiện có và nói rõ AI edit chưa khả dụng; Enter mở đúng route, target ≥44px, không tràn ngang; không gửi biểu mẫu/đổi action/field |

Sửa case tại đây trước. Fixture tổng hợp chỉ trong QA cô lập; không gửi tác
vụ, lấy báo giá thật, dùng provider, thay ví hoặc dữ liệu production. Ghi
candidate SHA và source hashes, expected/actual, ảnh, lỗi và request. Local
PASS, CI, merge, deploy và signed live là các mức riêng.

## MUSIC-HUB-UI-CLOSEOUT-20261008

| ID | Kiểm tra trên đúng candidate SHA | PASS cần ghi |
|---|---|---|
| MUI-01 | `/music`, VI/EN/ZH × sáng/tối × 1440×900/375×812 | 6 đích duy nhất, 3 thẻ sáng tác khóa trước, 3 thư viện/công cụ sau; chữ cố định sạch, không hứa chất lượng/bản quyền không có nguồn |
| MUI-02 | Focus thẻ đầu bằng bàn phím, Enter/chạm | Đến đúng `/music/create`, form/action xử lý vẫn giữ quyền server; không submit, không tạo nhạc/job/giá/ví |
| MUI-03 | Desktop/mobile, ảnh và tương phản | Không tràn ngang/lỗi trang; chữ ≥4.5:1, target ≥44px; giữ màu xanh–teal. Voice/Video đã đóng không có thay đổi source sản phẩm |

Sửa case tại đây trước. Đây là kiểm tra UI hub; live có đăng nhập và kết quả
âm thanh thật là các gate riêng. Ghi candidate/runtime SHA, expected/actual,
ảnh, console/network và verdict; không tự gửi tác vụ production.

## VOICE-UI-CLOSEOUT-20261008 — checkpoint UI riêng

Sửa case tại mục này trước; nhận xét Tester/PR dẫn lại file nguồn. Chạy lần lượt
trên đúng candidate SHA, VI/EN/ZH, sáng/tối, 1440×900 và 375×812. Live chỉ đọc;
không submit estimate/confirm, upload mẫu, tạo job, dùng provider hay đổi ví.

| ID | Phạm vi | Thao tác | Kết quả cần ghi |
|---|---|---|---|
| VUI-01 | `/voice`, `/voice/tts`, `/voice/saved`, `/voice/clone`, `/voice/preview`, `/voice/outputs` | Kiểm tên/thứ tự trường, consent/sample và inventory; nhập lời thoại Unicode, đặt âm lượng 0 rồi kéo tăng, remount cùng phiên; đọc tên preset bằng trình đọc màn hình | Số đếm cập nhật, 0 không bị đổi, cảnh báo hiện/ẩn đúng và tương phản ≥4,5:1; draft giữ sau hydration; VI/EN/ZH sạch cả aria-label; hai link chỉ mở công cụ, không gọi là dùng lại profile; không thêm nút luôn khóa để báo đủ chức năng |
| VUI-02 | `/voice-studio`, `/voice-studio/new`, chi tiết hồ sơ QA | Kiểm tra list/filter/create, hồ sơ active/revoked/archived, lời thoại/phiên bản/cue sheet | Quyền server vẫn khóa đúng; fixed copy sạch; accordion, menu và focus dùng được |
| VUI-03 | `/voice-studio/direction-composer` | QA: trường hợp chưa có/có receipt thật từ helper local; mở kết quả bằng bàn phím | Danh mục và kết quả đúng locale; chỉ kế hoạch văn bản, không hứa hay tạo audio |
| VUI-04 | TTS/saved/clone flow-state QA | Fixture draft/quote/stale/queued/processing/completed/failed-no-charge/error; mở lại draft và kiểm tra lưu bản mới | Giá công khai hiển thị, cost-only là unknown; nút xác nhận chỉ có khi các gate hiện có đạt; tracking khớp ID/feature/status; không có audio/download suy đoán |

Mỗi case ghi candidate/runtime SHA, Tester, viewport/locale/theme, expected/actual,
ảnh, console/network, tương phản chữ ≥4.5:1, viền ≥3:1, target ≥44px và verdict.
110 renderer tests là bằng chứng tự kiểm, không thay live/runtime hay verdict
Tester. Projects chưa được đọc/gắn ở lượt này vì credential thiếu `read:project`;
không tự refresh scope. Case vẫn nằm trong repo và được dẫn từ PR Voice.

## VIDEO-UI-CHECKPOINT-20261007

Case: ba route `/tools/video`, `/video/create`, `/video/multiscene`; VI/EN/ZH,
sáng/tối, 1440×900 và 375×812. Xác nhận nội dung thật, 10 link hub duy nhất,
thẻ/form dọc, ô đầu xuất hiện ngay, hướng dẫn và thiết lập thêm mở bằng Enter,
menu mobile đóng lúc đầu/mở được/đóng bằng Escape. Không có khung RTX4090/video
mẫu hoặc nút báo trừ Xu giả; chữ nhỏ ≥4.5:1, viền input ≥3:1, không tràn ngang.
Giữ nguyên tên/value/ràng buộc field, action và quyền xử lý. Chỉ kiểm tra giao
diện; không gửi lệnh tạo video hoặc giao dịch production. Ghi lỗi về PR của
checkpoint và giữ các trang Video khác/motion ở trạng thái còn mở.

| ID | SPEC_ID | Mức | Môi trường | Route / role / viewport | Case | PASS bắt buộc | Canh lỗi cũ | Evidence |
|---|---|---|---|---|---|---|---|---|
| WA-01 | MOTION-TOANAAS-BATCH-001 | 🟡 vừa | local-render | `/dashboard` · customer · `1440×900` | Dashboard desktop | CLS, overlap, overflow, clip, console/page error và non-read request đều `0`; hydrate không replay. | Motion biến mất hoặc nội dung first paint mờ. | `evidence/motion-live-final-20260827/` và artifact mới `evidence/tester/WA-01/<runtime-sha>/`. |
| WA-02 | MOBILE-CTA-OVERLAP-001 | 🟠 nặng | local-render | `/dashboard` · customer · `768×900` | Dashboard tablet | Nội dung đủ; PWA/Copilot đạt tối thiểu `44×44`; CTA không che nội dung. | CTA từng chồng lên nội dung. | `evidence/p0-04-rendered-evidence/` và artifact mới `evidence/tester/WA-02/<runtime-sha>/`. |
| WA-03 | MOBILE-CTA-OVERLAP-001 | 🟠 nặng | local-render | `/dashboard` · customer · `390×667` | Dashboard mobile | Dock normal-flow; overflow, clip, overlap và nội dung bị che đều `0`. | Dock/CTA từng đè nội dung. | `evidence/tester/WA-03/<runtime-sha>/`. |
| WA-04 | MOBILE-CTA-OVERLAP-001 | 🟠 nặng | local-render | `/dashboard` · customer · `360×640` | Dashboard compact | Dock normal-flow; chữ và nút không chồng; tap target tối thiểu `44×44`. | Compact viewport từng chồng chữ/nút. | `evidence/tester/WA-04/<runtime-sha>/`. |
| WA-05 | MOTION-TOANAAS-BATCH-001 | 🟡 vừa | local-render | signed workspace · customer · mọi viewport | Reduced motion | Presentation animation/transition không chạy; content, focus và navigation vẫn hoạt động. | Reduced-motion cleanup từng làm mất nội dung. | `evidence/motion-live-final-20260827/` và artifact mới `evidence/tester/WA-05/<runtime-sha>/`. |
| WA-06 | AUTH-BUNDLE-SPLIT-003 | 🟠 nặng | local-render | `/login`, `/register` · guest · `390/768/1440` | Login và register | Form luôn visible; không remount khi provider hydrate; mobile form-first; provider disabled không hiện anchor giả. | Auth bundle/form từng giật và mất first paint. | `evidence/auth-contrast-001/` và artifact mới `evidence/tester/WA-06/<runtime-sha>/`. |
| WA-07 | LEGACY-WEBAPP-WA-07 | 🟡 vừa | local-static | `/features` · signed customer · desktop/mobile | Catalog feature | Đếm catalog theo source hiện hành; long task và parse ban đầu được đo, không dùng số cũ nếu source đã đổi. | Số catalog cũ có thể stale. | `evidence/tester/WA-07/<head-sha>/catalog.json`. |
| WA-08 | ADMIN-VISUAL-RESET-002 | 🔴 chặn-bán-hàng | local-render | `/admin` · signed Admin · `1440/768/390/360` | Admin shell | Route/role server-authoritative; modal focus, Escape, backdrop và return-focus đạt; customer không vào Admin. | Browser role hoặc layout từng làm Admin sai authority. | `evidence/admin-after-*` và artifact mới `evidence/tester/WA-08/<runtime-sha>/`. |
| WA-09 | PAYOS-CHECKOUT-RESTORE-001 | 🔴 chặn-bán-hàng | local-temp-only | billing API · signed customer · API | PayOS local contracts | Cùng key chỉ một order; foreign owner bị từ chối; URL ngoài allow-list fail closed; provider thật `0`. | Duplicate checkout hoặc URL không an toàn. | `evidence/payos-checkout-restore-001/` và target test của spec. |
| WA-10 | PAYOS-CHECKOUT-RESTORE-001 | 🔴 chặn-bán-hàng | live-money-gated | `/wallet/topup` · signed customer · desktop/mobile | PayOS live gate | Chỉ sau Owner gate: một click mở checkout/QR thật; không quét QR, không thanh toán, không cộng Xu. Nếu chưa có gate thì BLOCKED. | Không được suy live từ local/HTTP 200. | `evidence/tester/WA-10/<runtime-sha>/` hoặc `LIVE_MONEY_FLOW=NOT_TESTED`. |
| WA-11 | AUTH-PROVIDER-LIVE-001 | 🟠 nặng | local-render | `/login` · guest · desktop/mobile | Google readiness | `enabled=false` không có anchor; start fail closed; E2E chỉ mở lại khi cấu hình readiness đầy đủ. | Provider disabled từng trông như usable. | `evidence/tester/WA-11/<runtime-sha>/`. |
| WA-12 | AUTH-PROVIDER-LIVE-001 | 🟠 nặng | local-render | `/login` · guest · desktop/mobile | Apple readiness | `enabled=false` không có anchor; start fail closed; E2E chỉ mở lại khi readiness đầy đủ. | Provider disabled từng trông như usable. | `evidence/tester/WA-12/<runtime-sha>/`. |
| WA-13 | ADMIN-ERP-PROFESSIONAL-VI-003 | 🟠 nặng | local-render | `/admin` · signed Admin · `1440/768/390/360` | Admin shell VI/EN | App switcher, active sidebar, header/drawer và Admin static-motion đúng ở cả VI/EN. | Copy/layout Admin từng lẫn locale và lệch viewport. | `evidence/admin-erp-professional-vi-003/r6/`. |
| WA-14 | ADMIN-FOUNDATION-DATA-VIEWS-20260827 | 🟠 nặng | local-render | `/admin` · signed Admin · `1440/768/390/360` | Admin dashboard | Workload/donut khớp dữ liệu server; empty không vẽ số giả; readiness giữ đủ row. | Dashboard từng cắt row hoặc vẽ snapshot sai. | `evidence/tester/WA-14/<head-sha>/`. |
| WA-15 | ADMIN-FOUNDATION-DATA-VIEWS-20260827 | 🟠 nặng | local-render | `/admin/users/jobs/payments/providers/tickets` · signed Admin · desktop/mobile | Admin data views | Search không dấu, filter, clear/no-results, row/inspector và action isolation đạt; XSS fixture chỉ là text. | Action trong row từng hijack selection. | `evidence/tester/WA-15/<head-sha>/`. |
| WA-16 | ADMIN-ERP-PROFESSIONAL-VI-003 | 🟠 nặng | local-render | năm Admin route · signed Admin · `1440/768/390/360` | Admin whole-surface locale | Hero, guard, table, aside, notes, status và inspector thuần VI hoặc EN; server row data không tự dịch. | Fixed chrome từng lẫn ngôn ngữ. | `evidence/admin-erp-professional-vi-003/r6/`. |
| WA-17 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🔴 chặn-bán-hàng | local-temp-only | `/api/v1/payments/manual` · signed owner · API | Tạo pending manual top-up | Một owner create tạo đúng một pending deposit và invoice; credit, positive-credit, usage, revenue và audit ban đầu không đổi. | Double request hoặc cộng Xu trước duyệt. | `tests/test_p0_manual_topup_cross_repo_integration.py:380-390`. |
| WA-18 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🔴 chặn-bán-hàng | local-temp-only | customer detail/status/history · owner và foreign owner · API | Owner isolation và safe projection | Foreign owner nhận safe 404/history exclusion; owner projection không lộ Admin, token hoặc raw bridge field. | Cross-owner leak hoặc response tiết lộ record tồn tại. | `tests/test_p0_manual_topup_cross_repo_integration.py:390-420`; `tests/test_p0_manual_topup_cross_repo_integration.py:510-530`. |
| WA-19 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🔴 chặn-bán-hàng | local-temp-only | `/api/v1/admin/payments/manual` · canonical Admin · API | Admin list/detail và identity | Signed canonical Admin xem list/detail; forged query/body/header không cấp hoặc thay canonical Admin identity. | Browser từng có thể cố tự gửi Admin ID. | `tests/test_p0_manual_topup_cross_repo_integration.py:392-400`; `tests/test_p0_manual_topup_cross_repo_integration.py:545-561`. |
| WA-20 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🔴 chặn-bán-hàng | local-temp-only | Admin draft + confirm · canonical Admin · API | Draft và receipt guard | Draft không mutate tiền/audit; receipt ràng buộc session, tamper và expiry đều fail closed. | Receipt replay/cross-session từng thiếu assertion. | `tests/test_p0_manual_topup_cross_repo_integration.py:401-405`; `tests/test_p0_manual_topup_cross_repo_integration.py:562-589`. |
| WA-21 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🔴 chặn-bán-hàng | local-temp-only | Admin confirm · canonical Admin · API | Approve expected và custom | Approve expected và custom `123 Xu` kèm reason đều đi actual writer và mỗi request tạo đúng một canonical decision/mutation. | Custom approval từng thiếu full outcome proof. | `tests/test_p0_manual_topup_cross_repo_integration.py:405-445`. |
| WA-22 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🔴 chặn-bán-hàng | local-temp-only | Admin reject + replay · canonical Admin · API | Reject zero credit | Reject tạo zero credit/usage/revenue; replay cùng hoặc khác key không thêm decision/mutation. | Reject/replay từng có nguy cơ tái mutation. | `tests/test_p0_manual_topup_cross_repo_integration.py:452-476`. |
| WA-23 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🔴 chặn-bán-hàng | local-temp-only | Admin confirm · hai client · API | Concurrent confirm và idempotency | Hai client confirm đồng thời cộng đúng một lần; replay cùng key terminal; key khác bị từ chối. | Concurrent confirm từng có nguy cơ double-credit. | `tests/test_p0_manual_topup_cross_repo_integration.py:481-505`. |
| WA-24 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🔴 chặn-bán-hàng | local-temp-only | customer/Admin routes · anonymous/owner/foreign/Admin · API | Auth, CSRF, role và receipt denial | Anonymous, sai/missing CSRF, customer role, forged identity, cross-session, tamper và expiry đều bị từ chối; mutation count giữ nguyên. | Denial coverage từng chưa đầy đủ. | `tests/test_p0_manual_topup_cross_repo_integration.py:510-589`. |
| WA-25 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🔴 chặn-bán-hàng | local-temp-only | Bot owner/Admin bridge · direct TestClient · API | Bearer separation | Owner/Admin bearer khác nhau; dùng sai route trả 401; Admin token thiếu hoặc trùng owner token trả 503 trước storage. | Shared bearer từng được Tester phát hiện. | `tests/test_p0_manual_topup_cross_repo_integration.py:597-637`. |
| WA-26 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🔴 chặn-bán-hàng | local-temp-only | full create→approve→history · signed owner/Admin · API | Zero external calls và temp DB | PayOS/provider/Telegram/external HTTP đều `0`; Bot/Web DB nằm trong pytest temp, không dưới `/opt`. | Test transport không được giả business output. | `tests/test_p0_manual_topup_cross_repo_integration.py:665-698`. |
| WA-27 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🟠 nặng | local-render | `/wallet/topup` + history · customer · `1440/768/390/360` | Customer manual UI VI/EN | Form, validation, pending/approved/rejected, history, loading/error/guarded và keyboard flow không overflow/clip/error. | Customer render phải giữ protected wallet/catalog boundary. | `evidence/p0-03-primary-manager-accepted-20260829.md`. |
| WA-28 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🟠 nặng | local-render | `/admin/payments/manual` · Admin · `1440/768/390/360` | Admin manual UI VI/EN | Queue/filter/detail/draft/confirm/terminal states, keyboard, focus, Escape/back và overlay đều đạt; request ngoài ý muốn `0`. | Modal/action/focus từng có finding Important. | `evidence/p0-04-primary-manager-accepted-20260829.md`. |
| WA-29 | P0-05A-BOT-TRACKED-CREDENTIAL-REMEDIATION | 🔴 chặn-bán-hàng | security-gated | Bot Git HEAD/CI · Security reviewer · static | Tracked credential remediation | Rotate/revoke trước khi xóa đúng ba tracked path; ignore/CI name gate đạt; không in giá trị/hash; history rewrite là spec riêng. | Repo public còn tracked credential-like paths. | `specs/chat-xay-dung-webapp/P0-05A-BOT-CREDENTIAL-REMEDIATION.md`; `specs/chat-xay-dung-webapp/CHECKLIST-P0-05A-BOT-CREDENTIAL-REMEDIATION.md`. |
| WA-30 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🟠 nặng | ship-gated | GitHub→Actions→VPS · Tester · signed read-only | Ship truth | PR merge, CI, deploy, runtime SHA, service health và signed read-only output có bằng chứng riêng; một cổng không thay cổng khác. | `MERGED != DEPLOYED != LIVE`. | `specs/chat-xay-dung-webapp/CHECKLIST-P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP.md`. |
| WA-31 | P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP | 🔴 chặn-bán-hàng | live-money-gated | production manual top-up · signed customer/Admin · Owner-gated | Live money authority | Chỉ chạy khi Owner cấp quyền cụ thể; nếu chưa có thì verdict BLOCKED và `LIVE_MONEY_FLOW=NOT_TESTED`, không quét QR/thanh toán/cộng Xu. | Không suy money PASS từ HTTP 200 hay deploy. | `specs/chat-xay-dung-webapp/CHECKLIST-P0-05-MANUAL-TOPUP-INTEGRATION-TESTER-SHIP.md`. |
| WA-32 | P0-05E-WEB-MANUAL-TOPUP-PARITY-HOTLINE-SECURITY | 🔴 chặn-bán-hàng | local-temp-only | signed `/api/v1/payments/options` + billing fallback · customer/API | Payment code và Hotline server-authoritative | `payment_code` đúng canonical numeric linked ID; hotline `0898360858`; `BANK_ACCOUNT_NO=0387532320` không đổi; invalid ENV/code fail closed; Portal/integration có `0` fixed phone literal và không có bank account/QR data. | Hotline từng lấy nhầm số tài khoản; mã nạp từng không có trên Web. | `tests/test_p0_manual_topup_customer_flow.py`; `tests/test_billing_canonical_journey_contracts.py`; P0-05E evidence. |
| WA-33 | P0-05E-WEB-MANUAL-TOPUP-PARITY-HOTLINE-SECURITY | 🔴 chặn-bán-hàng | local-render | `/wallet/topup` · signed customer · `1440/1024/768/390/360` · VI/EN/ZH | Manual lane và dữ liệu sống qua hydration | Chọn manual → nhập `125000`, `bank_acb`, `TX-125` → hydration/remount: manual vẫn active, amount/method/reference còn nguyên; payment code/hotline visible; guarded không submit giả; overflow/clip/overlap/console/unintended request đều `0`. | Manual từng quay về PayOS và ẩn ô số tiền sau merge/hydration. | `tests/test_p0_manual_topup_customer_flow.py`; `evidence/tester/WA-33/<head-sha>/`. |
| WA-34 | P0-05E-WEB-MANUAL-TOPUP-PARITY-HOTLINE-SECURITY | 🔴 chặn-bán-hàng | local-temp-only | customer create/history/detail/status + Admin projector · API | Admin note confidentiality và Admin parity | Customer single/history/detail/status không có sentinel `admin_note`; customer JS không giữ field; Admin vẫn thấy request ID, Telegram ID, display name, exact amount, method và note; Web/ledger/provider mutation `0`. | Customer API từng lộ ghi chú đối soát nội bộ. | `tests/test_p0_manual_topup_customer_flow.py`; paired cross-repo evidence. |
| WA-35 | MOTION-WEBAPP-SURFACES-001 | 🟠 nặng | local-render | `/dashboard`, `/features`, `/studio`, `/wallet/topup` · signed customer · `1440×900/390×667` | Motion quan sát được | Normal motion có route/section animation `680ms`, delta `20px/.12→1`, hydration giữ entry và không replay; section ngoài viewport chỉ reveal khi cuộn; overflow/CLS/page error/request failure/foreign request đều `0`. | Motion cũ chỉ `220ms/3.5–6px`, bị hydration cắt và `/features` không tải motion bundle. | `evidence/motion-webapp-surfaces-live-reopen-v2-20260831.md`; matrix JSON; video SHA trong report. |
| WA-36 | MOTION-WEBAPP-SURFACES-001 | 🟠 nặng | local-render | bốn customer route · desktop/mobile · `prefers-reduced-motion: reduce` | Reduced motion & fail-visible | Animation name `none`, opacity `1`, transform `none`, content visible `16/16`; pending offscreen `0`; Admin/Auth/Landing protected tests không có failure mới. | Reduced-motion cleanup hoặc observer lỗi từng có thể để content pending/ẩn. | `tests/test_motion_webapp_surfaces_live_reopen_contracts.py`; independent Tester receipt. |
| WA-37 | CUST-WEB-MANUAL-TOPUP-VISIBLE-QR-001 | 🔴 chặn-bán-hàng | local-render | `/wallet/topup` · signed unlinked customer · `1440/1024/768/390/360` · VI/EN/ZH | Progressive QR: chọn 1 hiện 1 | Initial chỉ amount/method/confirm và QR/code/destination/reference/final-submit bằng `0`; selector giữ ACB/VietQR/MoMo/ZaloPay, USDT/Binance configured nhưng disabled với lý do chưa hỗ trợ đối soát VND; explicit confirm mỗi VND method enabled chỉ tải đúng 1 signed QR/instruction; back/lane-switch purge; manual POST `0`; overflow/console/bad-image `0`. | Live từng hiện guard Telegram/Core Bridge hoặc eager-render toàn bộ QR/code; lane-switch từng giữ confirmation cũ. | `tests/test_cust_web_manual_topup_visible_qr_001.py`; `tests/test_cust_web_manual_topup_progressive_disclosure_002.py`; M03B rendered evidence. |
| WA-38 | CUST-WEB-MANUAL-TOPUP-VISIBLE-QR-001 | 🔴 chặn-bán-hàng | local-temp-only | manual API + Web-local Admin queue · customer/Admin · API | Atomic pending + QR security | Same-key concurrent create trả cùng request, đúng 1 row; method thiếu config/partial ACB fail closed; malformed/bomb QR 404 có no-store/CORP/nosniff; pending xuất hiện trong Admin list/detail, Xu fields vắng. | Config mất giữa retry hoặc QR độc hại từng có thể tạo false state/500/CPU work. | `tests/test_cust_web_manual_topup_visible_qr_001.py`; final security scan receipt. |
| WA-39 | ADMIN-LOGIN-RESPONSIVE-001 | 🟠 nặng | local-render + live-after-deploy | `/admin/login` · guest · `1920/1440/1024/841/840/821/805/804/769/768/390/360` | Admin login responsive | Desktop ≥841 dùng two-column có intro ≥280px/card ≥420px; ≤840 one-column; overflow/outside/console `0`; mobile input ≥16px, target ≥44px; light/dark/system/focus đạt; `/login` và `/register` không đổi. | Main từng bị cap 560px; R1 selector ancestor đảo; R2 mobile selector thoát Admin scope; breakpoint 769 từng thiếu capacity; return link từng chỉ cao 16px. | `tests/test_admin_login_responsive_001_contracts.py`; `reports/prepush/ADMIN-LOGIN-RESPONSIVE-001.md`; `evidence/tester/WA-39/<sha>/`. |
| WA-40 | CUST-WEB-MANUAL-TOPUP-PROGRESSIVE-DISCLOSURE-002 | 🔴 chặn-bán-hàng | local-render + local-temp-only + live-read-only-after-deploy | `/wallet/topup` · signed customer · `1440/1024/768/390/360` · VI/EN/ZH · light/dark/system | Manual progressive disclosure, contrast và pending boundary | Initial chỉ amount/method/confirm; QR/destination/code/history-transfer/reference/final-submit/QR-request đều `0`; click input/select không confirm; `5/5` enabled VND method chỉ qua admission khi có canonical QR và mỗi lượt hiện đúng `1` matching QR, manual POST `0`; USDT/Binance disabled đúng lý do; back/lane-switch purge confirmation nhưng giữ lựa chọn chưa xác nhận, logout/account-switch purge toàn draft; temp final submit tạo `1 pending_admin_review`, decision/Xu/ledger/provider `0`; text `≥4.5:1`, control border `≥3:1`; overflow/overlay/console/page error `0`. | Eager-render từng lộ toàn bộ QR/code và history transfer; chữ/light border từng thiếu contrast; form click từng chặn native select; confirmation từng sống qua lane/account switch. | `tests/test_cust_web_manual_topup_progressive_disclosure_002.py`; `reports/prepush/CUST-WEB-MANUAL-TOPUP-PROGRESSIVE-DISCLOSURE-002.md`; final render receipt cùng thư mục. |
| WA-41 | A09-AUTH-ADMIN-SHELL-VERTICAL-RESPONSIVE-LOCALE | 🔴 chặn-bán-hàng | local-render + live-after-deploy | `/admin` · signed Admin · `1440/1024/768/390/360` · VI/EN · light/dark | Admin vertical IA và responsive shell | Mọi server-permitted group hiện dọc, đúng một group mở/current; app rail/high-level horizontal scroller/page overflow/clip/sidebar overlap đều `0`; desktop sidebar `256px`, mobile drawer off-canvas. | Admin từng chỉ chiếu active group và dùng app rail ngang; 1024 từng overlap `16px`. | `tests/test_a09_auth_admin_shell_vertical_responsive_locale_contracts.py`; A09 Browser JSON/screenshots. |
| WA-42 | A09-AUTH-ADMIN-SHELL-VERTICAL-RESPONSIVE-LOCALE | 🔴 chặn-bán-hàng | local-render + live-after-deploy | `/admin` · signed Admin · missing/partial/zero/real fixtures | Dashboard truth và quick access | Missing/unrelated source: metric/chart `0`, empty state `1`; explicit zero render `0`; real workload/readiness giữ panel/chart; route shortlist gọi là Truy cập nhanh và chỉ chứa server-granted route; fake task `0`. | Five dash KPI, two empty pseudo-charts và fake “Tác vụ cần xử lý” từng xuất hiện. | A09 source-truth tests; protected BASE/candidate comparator. |
| WA-43 | A09-AUTH-ADMIN-SHELL-VERTICAL-RESPONSIVE-LOCALE | 🟠 nặng | local-render + live-after-deploy | `/login`, `/admin/login`, `/admin`, `/admin/support`, `/admin/operations` · Admin responsive matrix | Locale, Auth header, drawer, logo và route Admin | VI/EN fixed chrome thuần ngôn ngữ; ZH catalogue symmetry bằng executable contract; locale receipt sống qua remount; mobile target ≥44px; drawer/focus và logo contain ratio `1.00` giữ chuẩn. Operations có hierarchy/contrast/empty state thật, overflow/clip/console/mutation `0`. | VI từng hiện `VI / EN`; Admin Support/Operations từng trộn Việt-Anh; locale receipt từng bị `profile.locale` cũ kéo ngược; caption tiếng Anh từng ép logo. | Focused A09 tests; Support Browser `40` states; Operations Browser `20` states và `14/14` assertions. |
| WA-44 | A09-OPERATIONS-READINESS-TRUTH | 🟠 nặng | local-render + live-after-deploy | `/admin/operations` · signed Admin · VI/EN/ZH | Cấu hình không phải quyền | Boolean false thành công: chưa bật; lỗi/thiếu/sai kiểu: chưa xác minh; loading ưu tiên; không tự cấp quyền hoặc hiện nút hành động; manager/operator giữ contract. | Signed Admin từng bị báo nhầm thiếu quyền khi module tắt. | `tests/test_operations_readiness_truth.py`; `tests/test_a09_admin_operations_locale_purity_contracts.py`; chi tiết WA-44 bên dưới. |
| WA-45 | A09-ADMIN-RELIABILITY-UX-LOCALE | 🟠 nặng | local-render + live-after-deploy | `/admin/reliability` · signed Admin · `1440/1024/768/390/360` · VI/EN · light/dark; ZH renderer | Reliability gọn và đúng trạng thái | Việc cần kiểm tra đứng trước số liệu; giải thích kỹ thuật mặc định thu gọn; enabled `20/20` và disabled `8/8` trạng thái đạt locale/contrast/touch/overflow/console; false config không bị báo thiếu quyền; hành động theo capability/revision giữ nguyên, write request `0`. | Trang từng trộn Việt-Anh, dùng khối rỗng xám nặng, giải thích dài đứng trước công việc và báo sai thiếu quyền khi module tắt. | `tests/test_a09_reliability_locale.py`; `evidence/a09-admin-reliability-ux-20260911/browser*/`; report prepush A09 Reliability. |
| WA-46 | A09-ADMIN-CONTENT-HANDOFFS-UX-LOCALE | 🟠 nặng | local-render + live-after-deploy | `/admin/content-handoffs` · signed Admin · `1440/1024/768/390/360` · VI/EN · light/dark; ZH renderer | Hàng chờ bàn giao dễ duyệt | Filter đứng trước bản ghi; decision form giữ transition ID/revision; quy trình thu gọn; browser `20/20` trạng thái đạt locale/contrast/touch/overflow/console, minimum contrast `7.26:1`, staff write request `0`. | Trang từng trộn `Customer Care/Content Handoff/Role/Manager/write/decision/publish/...`, nhãn form gần như trắng và guard tự suy thiếu quyền. | `tests/test_a09_admin_content_handoffs_ux_locale.py`; `tests/test_copyfast_content_handoff.py`; `evidence/a09-admin-content-handoffs-20260911/browser/`. |
| WA-47 | A09-ADMIN-WORK-QUEUE-UX-LOCALE | 🟠 nặng | local-render + live-after-deploy | `/admin/work-queue` · signed Admin/Support staff · `1440/1024/768/390/360` · VI/EN · light/dark; ZH renderer | Hàng việc điều hành task-first | Bộ lọc và việc cần xử lý đứng trước nguồn; source count guarded/unavailable giữ `—`; VI/EN/ZH fixed copy không trộn; toast success/failure/permission cũng thuần locale; hàng bảng chuyển thẻ dọc ở `≤900px`; details giới hạn đóng ban đầu; pagination/route allow-list giữ nguyên; browser `20/20`, minimum contrast `7.62:1`, overflow/clipping/framework overlay/console/write request `0`. | Trang từng phơi `Operations Desk`, `metadata`, `server-side`, `staff`, `redaction`, `control plane`, `retry`, `provider`, `delivery`, `deploy`; nguồn và giải thích đứng trước công việc; cột đầu bị ép trên mobile; toast thao tác còn hard-code. | `tests/test_a09_admin_work_queue_ux_locale.py`; `tests/test_operations_desk_portal_contracts.py`; `tests/test_operations_desk_read_model_contracts.py`; `evidence/a09-admin-work-queue-20260911/browser/`. |
| WA-48 | A09-ADMIN-CRM-LEADS-UX-LOCALE | 🟠 nặng | local-render + local-temp-only + live-after-deploy | `/admin/crm/leads` · signed Web Admin · `1440/1024/768/390/360` · VI/EN · light/dark; ZH renderer | Theo dõi khách hàng tiềm năng ẩn danh | Filter đứng trước directory; fixed copy và toast refresh/filter/page thuần VI/EN/ZH; loading khác failure; DTO không có ID/owner/name/email/opportunity/tag/note; hàng chuyển thẻ dọc ở `≤900px`; browser `20/20`, minimum contrast `5.28:1`, overflow/clipping/private leak/framework/console/write request `0`. | Renderer từng ném `PARTNER_CRM_STAGES is not defined`; bản Việt trộn `CRM Manager Directory/Server-redacted/stage/lead/metadata/...`; filter label light contrast `1.15:1`; bảng mobile nằm ngang. | `tests/test_a09_admin_crm_leads_ux_locale.py`; `tests/test_content_handoff_partner_crm_portal_contracts.py`; `tests/test_copyfast_partner_crm.py`; `evidence/a09-admin-crm-leads-20260912/browser/`. |

Evidence local đặt dưới `D:/TOANAAS/TOAN_AAS_WEB_APP/evidence/`. PASS cuối phải tách PR merge SHA, CI run, deploy run, runtime SHA và live output.

## VOICE-STT-WORKSPACE-UI-20261018

Case này chỉ kiểm tra presentation/control-level của lane STT; không upload tệp, không lấy
quote, không tạo job, không gọi provider, không đổi ví/Xu và không dùng production data.

| ID | SPEC_ID | Mức | Môi trường | Route / role / viewport | Case | PASS bắt buộc | Canh lỗi cũ | Evidence |
|---|---|---|---|---|---|---|---|---|
| VSTT-01 | R218-02 / VO-12 | 🟠 nặng | local-source | `/voice/stt`, `/voice/asr`; guest renderer; VI/EN/ZH × sáng/tối × 390/768/1440 | Workspace có bốn lane; STT có source audio/video, Tự nhận diện/ngôn ngữ nguồn và Văn bản/SRT/VTT; lane hiện tại có `aria-current` | Không trộn locale; không tràn/clip; target ≥44px; route/alias đúng; không phát sinh request ngoài phạm vi hoặc mutation; contract `4/4`, full Node `598/598` | Route STT từng chưa có trong workspace, quick-switch giữ mốc destination cũ và dễ rơi nhãn tiếng Việt trong EN/ZH | Candidate SHA, DOM/ảnh/AX nếu chạy browser, console/network, output test và ghi rõ upload/runtime chưa chạy |

VSTT-01 là case source/control-level. Browser upload, MIME/size/ownership, progress,
transcript/copy/export, delivery và LIVE là các gate riêng, không được gộp PASS.

## WA-44 — A09-OPERATIONS-READINESS-TRUTH

- Mức: nặng; route `/admin/operations`; chỉ đọc, không bấm duyệt.
- Local fixtures: successful Boolean false → chưa bật; true → cấu hình đã bật nhưng vẫn cần quyền/ready; missing/failed/malformed → chưa xác minh, không quy kết thiếu quyền.
- VI/EN/ZH không trộn fixed copy; đang tải không nhảy sang disabled; disabled không có action button. Manager/operator đã xác minh giữ nguyên hành động và giới hạn cũ.
- Live sau deploy: signed Admin khi flag vẫn false phải thấy thông báo chưa bật; ghi runtime SHA, DOM/ảnh và không phát sinh request ghi. Không đổi ENV để tạo tình huống test.
- Canh lỗi cũ: đăng nhập thành công nhưng bị báo nhầm thiếu quyền; không chấp nhận HTTP 200/CI xanh làm bằng chứng chức năng đã hoạt động.
- Nguồn test: `tests/test_operations_readiness_truth.py`, `tests/test_a09_admin_operations_locale_purity_contracts.py`.
- Trạng thái: PR #426 đã merge/deploy và signed production đã hiện đúng thông báo chưa bật; xem checkpoint A09 Operations 10/09/2026.

## WA-45 — A09-ADMIN-RELIABILITY-UX-LOCALE

- Chạy local enabled trước: kiểm bộ lọc read-only, details bằng bàn phím, VI/EN × sáng/tối × 5 viewport; không tạo follow-up giả và không submit hành động xử lý.
- Chạy local disabled riêng: VI/EN × sáng/tối × 1440/390; phải hiện đúng “chưa được bật”, một surface, không nói tài khoản thiếu quyền và có lối về trung tâm quản trị.
- Bản Việt không có `ADMIN ERP`, `Reliability Follow-up`, `sanitize`, `complaint triage`, `Support staff`, `Browser`, `role`, `metadata_followup_only` hoặc `Railway` trong nội dung nhìn thấy.
- Màn hình enabled: hàng chờ trước số liệu, metric mobile 2×2, empty state dùng teal-soft, chi tiết kỹ thuật đóng ban đầu và mở/đóng được bằng Enter.
- Bắt buộc: contrast chữ thường ≥4.5:1, target ≥44px, overflow/clipping/event/write request `0`; ZH dùng renderer contract cho tới khi header mở ZH.
- Live sau deploy chỉ đọc: production hiện đang disabled nên xác minh đúng disabled state; không đổi ENV để ép enabled và không bấm hành động ghi.

## WA-46 — A09-ADMIN-CONTENT-HANDOFFS-UX-LOCALE

- Local QA dùng đúng một bản ghi tạm `review/revision=2`; không tạo bản ghi production và không submit review.
- VI/EN × sáng/tối × 1440/1024/768/390/360; ZH kiểm renderer. Dynamic title/purpose không dịch khi đổi locale.
- Filter đứng trước card; details đóng ban đầu và mở/đóng bằng Enter; status/decision/pagination locale-pure.
- Manager review giữ đúng `approved_for_handoff` + `blocked`; record ID/revision/cursor giữ nguyên; guarded/empty không có review action.
- Bắt buộc: contrast ≥4.5:1, target ≥44px, overflow/clipping/framework overlay/relevant event/staff write request `0`.
- Live sau deploy chỉ đọc queue hiện có; cấm bấm quyết định hoặc tạo dữ liệu production chỉ để lấy ảnh.

## WA-49 — SOURCE-ADMIN-05-CUSTOMER-360-LOCALE

- Mức: 🟠 nặng; môi trường `local-render` hoặc QA cô lập; route Customer 360 trong
  `/admin/customers`; role `canonical_admin_qa`; VI/EN/ZH × sáng/tối × `1440/1024/768/390`.
- Kiểm tra: tiêu đề/thẻ an toàn tài khoản, trạng thái đăng nhập/phiên, ví/tài chính,
  tác vụ/tệp, hỗ trợ, nhật ký và safety modal đều dùng đúng một ngôn ngữ; không còn
  `Charged`, `Tier`, `Assets`, `Support Desk`, `Audit Trail` trong fixed chrome VI.
- Giữ nguyên: customer ID, role/status server, số tiền, mã case, timestamp, action,
  `admin-customer-ban-open`, `admin-customer-unban-open`, `admin-customer-safety-close`,
  `admin-customer-ban-submit`, `admin-customer-unban-submit`; không approve top-up, không
  cộng Xu, không gọi Core Bridge/provider.
- PASS bắt buộc: catalogue `adminCustomer360.*` đủ khóa ở `3/3` locale; keyboard/focus,
  target ≥44px, overflow/clip/console/request ghi ngoài phạm vi `0`; comparator action/route/
  field không đổi; canonical-admin fixture chỉ trong DB QA cô lập.
- Evidence: candidate SHA, ảnh/DOM/AX, console/network, output `node --test`, và blocker
  Python/runtime nếu chưa có `py`/`pytest`. Không coi source PASS là live PASS.

## AUTOPOST-HUB-UI-CONTROL-20261018

| ID | Kiểm tra trên đúng candidate/source hash | PASS cần ghi |
|---|---|---|
| APUI-01 | `/publishing`; VI/EN/ZH; desktop/tablet/mobile | Có đúng 7 nguồn, 5 bước theo thứ tự; thẻ và lane xếp dọc; không có nguồn trùng hoặc route ngoài allowlist |
| APUI-02 | `/publishing`; bàn phím và chuột/chạm | Handoff thương hiệu, lịch và gói rà soát mở đúng route; lane chưa có capability chỉ hiển thị trạng thái chờ quyền, không dead click hoặc báo thành công giả |
| APUI-03 | `/publishing`; light/dark và locale | Fixed chrome sạch từng locale, màu xanh/ngọc giữ nguyên, chữ và trạng thái không xen ngôn ngữ |
| APUI-04 | `/publishing`; boundary/runtime | Không tạo OAuth, lịch đăng, queue, job, provider call, số liệu Affiliate, tệp hoặc mutation; ghi rõ `control-level` và `LIVE_PASS=NOT_TESTED` khi chưa có runtime evidence |

Bằng chứng source hiện tại: `tests/autopost-hub-product-controls.test.mjs` `4/4`, full Node
`562/562`. Browser/AX/live chưa chạy; không dùng PASS source để thay cho các mức đó.

## VOICE-WORKSPACE-DRAFT-20261019

| ID | Kiểm tra | PASS cần ghi |
|---|---|---|
| VUI-DRAFT-01 | Lần đầu giọng rỗng → chọn Nữ rồi Nam; nhập TTS Unicode, tốc độ 0.85 và âm lượng 0 → Kho giọng → Back/Forward → TTS | Nhãn đúng VI/EN/ZH; giọng đã chọn/nội dung/tốc độ/0% và locale giữ nguyên, cùng document; mode active đúng, không job/provider |
| VUI-DRAFT-02 | Ctrl/Meta-click, mode hiện tại, alias `/tts`/`/voice/create`/`/voice/vault`/`/voice/asr` | Link ngoài/modified giữ hành vi gốc; không tạo history entry lặp; alias giữ draft canonical |
| VUI-DRAFT-03 | Signed session mới/đăng xuất/mất token | Xóa riêng draft Voice, không xóa draft khác; không giữ File/password, không browser storage |

Canh lỗi cũ ngày 20/10: không tự chọn hoặc thay giới tính bằng trường readiness
chưa có trong projection server. Default capability/fallback vẫn mở tại R218-02A;
không đóng bằng fixture tổng hợp. Bằng chứng UI mới nằm trong
`reports/audit/R218-VOICE-DEFAULT-SELECTION-QA-20261020.json`.

## VOICE-QUOTE-EDIT-20261020

| ID | Kiểm tra | PASS cần ghi |
|---|---|---|
| VUI-QUOTE-01 | Quote fixture hợp lệ → đổi script/giọng/speed số+preset/volume số+range | Confirm cũ ẩn ngay; note VI/EN/ZH yêu cầu báo giá mới; focus/draft/0% giữ nguyên; không tự gửi request |
| VUI-QUOTE-02 | Sửa input → Kho giọng → TTS hoặc hydration cùng phiên | Input mới còn nguyên; confirm quote cũ không được render trở lại |
| VUI-QUOTE-03 | Sửa rồi nhập lại đúng input của quote | Chỉ hiện lại control đã có nếu receipt fresh; không mở quyền hoặc đổi disabled do busy |

Evidence: `reports/audit/R218-VOICE-QUOTE-EDIT-QA-20261020.json`.
Fixture chỉ đọc, quote/capability tổng hợp; không nhấn tạo/confirm thực thi.
Idle expiry và generation/delivery thật chưa được đóng bằng các case này.

## VOICE-QUOTE-IDLE-20261020

| ID | Kiểm tra | PASS cần ghi |
|---|---|---|
| VUI-IDLE-01 | TTS có quote còn hạn → giữ trang đến hết hạn; VI/EN/ZH × sáng/tối × 390/768/1440 | Confirm cũ ẩn, thông báo đúng locale; form node/focus/field/0%/scroll giữ nguyên; 18 cấu hình có DOM và network evidence |
| VUI-IDLE-02 | Kho giọng, STT và Thêm giọng; chọn tệp QA rồi đợi deadline | Tệp và form không bị dựng lại; note hết hạn còn sau input/change/revert. STT guarded không có confirm được ghi đúng, không tạo upload/provider |
| VUI-IDLE-03 | Timer → render mới/đổi route/quote mới/missing hoặc malformed expiry; reduced-motion | Timer cũ bị hủy; callback không sửa route khác; không tự dựng deadline, lấy quote hay mở quyền; busy/disabled giữ nguyên |

Evidence: `reports/audit/R218-VOICE-QUOTE-IDLE-QA-20261020.json`.
Local behavior 8/8, focused 70/70, full Node 769/769; browser fixture 22/22,
console/overflow/write/request ngoài/unknown API 0. Chỉ khóa UI; CI của delta
sau push, quote/provider/delivery/LIVE thực tế vẫn mở.

## VOICE-INVENTORY-READ-STATE-20261019

| ID | Kiểm tra | PASS cần ghi |
|---|---|---|
| VUI-READ-01 | Chậm/lỗi/guarded/malformed/empty/ready trên `/voice/saved` | Tên giọng cũ biến mất trước lần đọc; chỉ empty hợp lệ mới hiện chưa có giọng; thông báo theo locale |
| VUI-READ-02 | Bàn phím Tab → Thử lại → Enter | Một GET mới, danh sách phục hồi khi response hợp lệ; không POST/provider/giá/tệp giả |
| VUI-READ-03 | Đổi phiên/route trong lúc GET chưa xong; lỗi readiness độc lập | Response cũ không đè dữ liệu mới; list thành công không bị lỗi readiness che mất |
| VUI-READ-04 | VI/EN/ZH × sáng/tối × 390/768/1440, 50 record | Không cắt ở 20; không claim tổng kho; thông báo giới hạn 50; ảnh/AX/overflow/console và request ngoài scope đều được ghi |

Lệnh fixture: `node ../qa/r218-voice-inventory/verify.cjs` (máy đã có Playwright/Edge).
Đây là API fixture localhost chỉ-đọc; LIVE/backend/parity management vẫn mở.

## VOICE-STT-PRESENTATION-20261019

| ID | Kiểm tra | PASS cần ghi |
|---|---|---|
| VUI-STT-01 | `/voice/stt` và `/voice/asr`; VI/EN/ZH × sáng/tối × 390/768/1440 | Tiêu đề, mô tả, kết quả rỗng và CTA nói về chép lời; không lẫn bộ đếm âm lượng/TTS hoặc audio giả |
| VUI-STT-02 | Capability chỉ có Bridge chung hoặc `voice_tts` | Tệp STT, estimate và confirm vẫn khóa; không suy diễn quyền STT từ Bridge chung |
| VUI-STT-03 | Fixture có bản nháp Web nhưng không có `voice_stt` | Ngôn ngữ/định dạng có thể chỉnh và lưu bản nháp nếu được phép; file không lưu, không tạo transcript/job/provider/charge |
| VUI-STT-04 | Bàn phím/focus/overflow/network | Chọn ngôn ngữ/định dạng giữ focus; page/console/request ngoài/write/unknown API/overflow đều `0` |

Lệnh fixture: `node ../qa/r218-voice-inventory/verify.cjs --stt-probe`.
Đây là kiểm tra presentation/control-level localhost; upload bytes, backend STT,
transcript, delivery và LIVE vẫn mở.

## MUSIC-PRESENTATION-20261019

| ID | Kiểm tra | PASS cần ghi |
|---|---|---|
| MUI-01 | `/music/create` và `/music/song`; VI/EN/ZH × sáng/tối × 390/768/1440 | Nhạc nền và bài hát dùng cùng workspace; title/description/status/handoff sạch locale sau hydration |
| MUI-02 | Hai route và field set | `lyrics`, `vocal_mode`, `song_length_mode` chỉ xuất hiện ở bài hát; nhạc nền không lộ field song-only |
| MUI-03 | Thiếu capability runtime | Có thể soạn/lưu brief Web khi được phép; không hiện audio/player/giá/download/provider giả |
| MUI-04 | Focus/responsive/network | Chọn gói giữ focus; page/console/request ngoài/write/unknown API/overflow đều `0` |

Lệnh fixture: `node ../qa/r218-voice-inventory/music-probe.cjs`.
Đã kiểm `36` cấu hình; generation, quote, player, delivery và LIVE vẫn mở.

## ADMIN-BROWSER-LOCALE-20261019

| ID | Kiểm tra | PASS cần ghi |
|---|---|---|
| AUI-01 | `/admin`, `/admin/topups`, `/admin/customers`, `/admin/operations`; VI/EN/ZH × sáng/tối × 390/768/1440 | Nội dung không rỗng, rail/module dọc, banner nạp tiền/sự cố/quick actions theo đúng locale |
| AUI-02 | canonical_admin_qa fixture | Không hiển thị nút approve/credit trong probe; dữ liệu/role vẫn theo server, không suy diễn từ URL |
| AUI-03 | Focus/responsive/network | Focus đi vào control; overflow/page/console/request ngoài/write/unknown API đều `0` |

Lệnh fixture: `node ../qa/r218-voice-inventory/admin-probe.cjs`.
Đã kiểm `72` cấu hình; approval, credit, dữ liệu production và LIVE vẫn mở.

Đính chính: 72 tổ hợp trên chỉ là smoke nội dung/focus/overflow/network. Chưa đủ
để đóng role, locale, bố cục dọc hoặc dark mode; các mục nghiệm thu đó vẫn mở.

| ID | Case bổ sung trên `/admin` | PASS cần ghi |
|---|---|---|
| AUI-04 | Manifest all/support-only/jobs-only/denied | Banner và shortcuts chỉ trỏ module được cấp; không có lối tắt không quyền hoặc section rỗng |
| AUI-05 | Aggregate total hợp lệ/0/null/thiếu/sai kiểu và list page một dòng | Chỉ aggregate nguyên không âm là total; unknown hiện `—`, không tự dựng 0 hoặc đếm trang thành tổng |
| AUI-06 | VI/EN/ZH × OS light/dark × 390/768/1440; 6 trạng thái | Nhãn unknown/diagnostics đúng locale, count note contrast ≥4,5:1, focus/overflow/page/console/external/write/unknown API 0; ghi theme thực tế khác requested scheme |

Probe `node ../qa/r218-voice-inventory/admin-probe.cjs --shortcuts`: 18 cấu hình,
108 trạng thái UI projection. Không phải backend RBAC/approval/financial/LIVE evidence.

## ADMIN-THEME-CORE-20261019

| ID | Kiểm tra | PASS cần ghi |
|---|---|---|
| AUI-07 | `/admin`, `/admin/login`; default/query/saved preference/system/media change | Default Light giữ nguyên; selected Dark/System được áp và lưu riêng; không xóa/sửa theme khách; invalid/storage denied không phá UI |
| AUI-08 | VI/EN/ZH ×375/390/768/1440; dark/light/system cycle bằng nút thật | Navy canvas `#0b132b`/card `#1c2541`, light canvas/card cũ; target≥44, keyboard/focus, không reload/mất email, reload khôi phục selected theme |
| AUI-09 | Chữ CTA/selected nav/sidebar/form, bảng chẩn đoán, drawer/Escape và meta colors | Tương phản ≥4,5:1 ở cả hai theme; mọi meta theme-color đồng bộ; page/console/external/write/unknown API/overflow0 |

Probe `node ../qa/r218-voice-inventory/admin-probe.cjs --theme`: 24 cases core,
không phải backend auth, production data, mọi module động hoặc LIVE evidence.

## ADMIN-DATA-MOBILE-20261019

| ID | Kiểm tra trên đúng candidate/source hash | PASS cần ghi |
|---|---|---|
| AUI-10 | `/admin/users`, `/admin/jobs`, `/admin/payments`, `/admin/providers`, `/admin/tickets`; signed Admin fixture; `390/560/768/1440` | Desktop/tablet giữ bảng semantic; `<=560px` mỗi dòng thành thẻ dọc có nhãn cột, filter/clear/no-results và inspector vẫn dùng được; focus/aria-selected/overflow/console không có lỗi; không thêm request ghi hoặc dữ liệu suy đoán |

Case này chỉ kiểm tra presentation/interaction của dữ liệu đã được cấp; không kết luận
RBAC server, dữ liệu production, approval tiền, provider, delivery hoặc LIVE.

## ADMIN-RECORD-REFERENCE-BRIDGE-20261020

| ID | Kiểm tra trên đúng candidate/source hash | PASS cần ghi |
|---|---|---|
| AD03-REF-01 | `/admin`, `/admin/jobs`, `/admin/assets`, `/admin/reports`, `/admin/audit`; signed Admin fixture và foreign/customer fixture; record đơn + `items[]`; VI/EN/ZH × `390/768/1440` | Admin nhận đúng `request/job/asset/report/audit`, tối đa `6` link/tập, path chỉ trong `/admin`, `/jobs`, `/assets`, `/reports`, `/audit`; foreign/customer không có trường; kind/ID sai làm cả tập biến mất; path ngoài/`//`/`\\`/dot-segment không điều hướng; console/overflow/external request/write `0` |

Evidence bắt buộc: candidate SHA, runtime/CI SHA riêng, DOM/ảnh/AX, console/network,
payload đã redaction và verdict. Contract local hiện có tại
`tests/test_copyfast_bridge.py::test_admin_record_references_cross_bridge_only_after_admin_read_guard`;
case này chưa đóng record/RBAC/bridge thật hoặc LIVE.

## SUPPORT-CENTER-UI-CONTROL-20261018

| ID | Kiểm tra trên đúng candidate/source hash | PASS cần ghi |
|---|---|---|
| SPUI-01 | `/support`, `/tickets`, `/tickets/:id`; VI/EN/ZH; desktop/tablet/mobile | Tiếp nhận, danh sách/lọc/phân trang, chi tiết/dòng thời gian, trạng thái rỗng/đang tải/lỗi/bảo vệ và phản hồi giữ đúng owner scope |
| SPUI-02 | `/tickets/:id`; Asset Vault đã có record hợp lệ | Chọn bằng chứng riêng tư, xác nhận đã che dữ liệu, giới hạn loại/kích thước, revision và signed download; không upload bytes thô tại Support |
| SPUI-03 | `/admin/support`, `/admin/support/:id`; role fixture cô lập | Phản hồi công khai/nội bộ tách riêng; cập nhật trạng thái/mức ưu tiên có ghi chú, role và revision server-gated |
| SPUI-04 | VI/EN/ZH × sáng/tối × `1440/1024/768/390` | Fixed chrome không trộn locale, màu xanh/ngọc giữ nguyên, case grid chuyển dọc ở `<=620px`, target/focus/overflow/console đạt |
| SPUI-05 | Boundary/runtime | Không tạo ticket Bot, provider, wallet/PayOS, notification ngoài Web hoặc receipt giả; nếu capability/runtime chưa có phải ghi `guarded` và `LIVE_PASS=NOT_TESTED` |

Bằng chứng source hiện tại: `tests/support-hub-product-controls.test.mjs` `4/4`, full Node
`566/566`, syntax hai file Portal và `git diff --check` đạt. Browser/AX/CI/live chưa đóng; không
dùng PASS source để thay cho các mức đó.

## R218 presentation checkpoint cases — lịch sử, đã phân loại lại 21/10/2026

Bảng dưới giữ số đo cũ, không còn là cổng hoàn tất. Áp dụng
`R218-EVIDENCE-RECLASSIFICATION-20261021.md`; locale/interaction/AX/motion
chưa kiểm không được suy ra PASS từ các lượt smoke này.

| Nhóm | Case/ma trận | Kết quả QA hiện tại | Giới hạn bắt buộc |
|---|---|---|---|
| Music | 18 cấu hình, 36 route states; draft 3 lần ghi/readback | Đạt; locale finding `0`, external/write/page-errors `0` | Không generation/player/delivery |
| SubDub | VI/EN/ZH × 4 mode × sáng/tối × 390/1440 = `48` | Đạt; 4 panel, 7 lane, report empty, confirm `0` | Không upload/ASR/dubbing/Smart Multi thật |
| Image | 4 lane × VI/EN/ZH × sáng/tối × 390/768/1440 = `72` | Đạt; media/download/fake claim `0` | Không reference/AI/manual runtime |
| Utility/Account | 10 route × VI/EN/ZH × sáng/tối × 390/1440 = `120` | Đạt; avatar remote request `0` | Không OAuth/publish/ticket/approval |
| Video | 4 lane × VI/EN/ZH × sáng/tối × 390/1440 = `48` | Đạt; audio/video/download/fake `0` | Không render/editor/delivery |
| Motion | 3 route × normal/reduced × 390/1440 = `12` | Đạt; overflow/external/write/page-errors `0` | CLS/LCP/INP trace `NOT_RUN` |

Các case trên chỉ được tick khi có artifact tương ứng; không dùng số liệu này để thay cho runtime/live evidence.
## R218-BILLING-20261022 — cases bổ sung

| Case | Mức | Điều kiện | Kết quả cần thấy | Evidence |
|---|---|---|---|---|
| BILL-01 | nặng | `/wallet/topup`, `topup_packages=[]` | 0 package radio, không có sáu tier client, empty state rõ | billing metadata test |
| BILL-02 | nặng | options GET fail rồi retry | `payment-options-refresh` gọi đúng GET; history count không đổi; state phục hồi | browser120 + metadata5/5 |
| BILL-03 | vừa | ACB + ACB VietQR cùng ready/blocked | một option theo readiness; alias/history không bị đổi | browser120 + QR24/24 |
| BILL-04 | vừa | portrait QR thật ở 375/390/768/1440 | ảnh natural ratio, transform none, overflow0 | browser-result.json |
| BILL-05 | vừa | `/packages` và `/pricing` hydrate | 24 package cards; không suy giá; public sale thiếu thì hiển thị chờ catalog | production read-only DOM/API |
| UT-YT-01 | nhẹ | Free Tools YouTube panel | nhãn không hứa kích thước chưa đo; load/error/retry giữ | free-tools7/7 |

## R218-VOICE-20261023 — phiên tester READY, source3090311

Chỉ QA SQLite/tài khoản tạm. Không dùng production hoặc giọng/file khách.
Evidence local: `C:/Users/toann/Documents/Codex/qa/r218-voice-direction-20261023/`.
Đây là phiên kiểm thử trong repo, không tạo chat/project GitHub hoặc đổi nhãn.

| Case | Mức | Bước thực hiện | Kết quả cần thấy / trạng thái |
|---|---|---|---|
| VO-META-01 | vừa | `/voice-studio/new` → tạo hồ sơ hướng đọc Unicode, đánh dấu ưu tiên → mở detail → gọi GET record | Tên/ngữ cảnh/ưu tiên khớp; revision1; metadata không trở thành audio. Đã đo6cấu hình |
| VO-META-02 | vừa | Detail → đổi tên → lưu → GET → archive → kiểm form khóa → restore → GET | Revision tăng, tên còn nguyên, archived khóa edit, restore về active. Đã đo6cấu hình |
| VO-META-03 | vừa | Danh sách → tìm từ không khớp → xóa bộ lọc | Empty thật rồi record trở lại; không output/audio. Đã đo6cấu hình |
| VO-META-04 | vừa | Filter/clear/page/refresh trên EN/ZH và VI | Locale đúng. Hiện filter FAIL ở4cấu hình EN/ZH; giữ lỗi mở theo spec VO-MANAGEMENT-FEEDBACK-LOCALE |
| VO-CLARITY-01 | nhẹ | `/voice-studio/direction-composer` → mở disclosure bằng Enter/Space | Local UI đạt18configs/36states:1summary/1paragraph,0ô kỹ thuật;5field/defaults/quyền/focus giữ. Renderer6/6, fullNode933/933; chưa LIVE |
| VO-BOUNDARY-01 | nặng | Đối chiếu `/voice-studio` với `/voice/saved` | Không dùng22endpoint metadata để tick canonical rename/default/delete/preview/SubDub reuse |

Ma trận đã đo là VI/EN/ZH × (dark390/light1440), không phải toàn bộ12 tổ hợp.
Case mới cần đủ VI/EN/ZH×light/dark×390/768/1440 trước khi đóng phạm vi tương ứng.
Rate gate120read/phút giữ nguyên; runner giãn30giây giữa cấu hình, không sửa auth/rate
hoặc thêm bypass để đạt test. Server QA34910/26491 đã dừng, exit0.

## PUBLISHING-LOCALE — candidate 06/11/2026

| Case | Mức | Bước | Kết quả bắt buộc | Bằng chứng local |
|---|---|---|---|---|
| AP-LOCALE-01 | vừa | Mở/publishingVI,EN,ZH; kiểm tiêu đề, breadcrumb và các thẻ | VI Đăng bài tự động, không chữ Anh chung; ZH自动发布中心; ENAutoPost Hub | Renderer4/4, browser18/18 |
| AP-DENSITY-02 | vừa | Xem sáng/tối ở360/768/1440 | Ba khối hướng dẫn ẩn, vùng công cụ không trống;7nguồn/6khuvực/3link/3khóa giữ nguyên; menu/theme/Escape dùng được | Browser18/18, không page/console/overflow/request ngoài |
| AP-FIRSTPAINT-03 | vừa | Xem titleHTML trướcJS ởVI/EN/ZH | Tên đúng ngôn ngữ ngay từ đầu, không genericWorkspace |3/3PythonGREEN; bội18n/boundary33/33, reviewđạt |

## WORKSPACE-LOCALE — candidate 06/11/2026

| Case | Mức | Bước | Kết quả bắt buộc | Bằng chứng hiện có |
|---|---|---|---|---|
| WS-LOCALE-01 | vừa | Mở Bản nháp ở VI/EN/ZH, có dữ liệu, rỗng và lỗi tải | VI không lẫn chữ Anh chung; tên quy trình theo locale; không lộ mã; tên khách và thao tác giữ nguyên | Renderer10/10; chưa production |
| WS-FONT-02 | vừa | Kiểm bốn ô nhập/chọn ở360/768/1440, sáng/tối; gõ rồi Tab, mở/đóng menu/tìm kiếm | 360px16px; 768/1440px15px; nhãn/focus/nội dung còn đúng, không tràn hoặc gửi yêu cầu | Browser18/18 với dữ liệu tổng hợp; chưa production |
| WS-HANDOFF-03 | vừa | Kiểm Dự án đang tải, bị giới hạn và lịch sử chuyển trang | Không báo không tìm thấy khi còn tải; giữ liên kết đăng nhập, trạng thái và lịch sử |8/8Python; bộ native41/41, chỉ đổi kỳ vọng chữ cũ |
| WS-DENSITY-04 | vừa | Xem Bản nháp sẵn sàng ở điện thoại/desktop, rồi chuyển loading/failed/guarded | Không có hai ô giải thích dư; nút thư viện đủ rộng/≥44px trên điện thoại; trạng thái lỗi/tải và form không bị ẩn |18/18browser+54readstate checks đạt; chưa production |

## LOCALE-183 — nhãn tiếng Việt Studio và SubDub — candidate 2026-11-05

06/11: case Studio đã có browser candidate `18/18`; Node liên quan `89/89`, Python
`16/16`. Đây là trình bày với bootstrap giả; trạng thái production của hai case
vẫn chờ exact-SHA CI/deploy/live trong PR. Hồ sơ: `R218-LOCALE-183-RELEASE-20261106.md`.

| Case | Mức | Bước | Kết quả cần thấy | Trạng thái candidate |
|---|---|---|---|---|
| LOCALE-183-STUDIO-01 | vừa | Chọn VI, mở `/studio`; kiểm tiêu đề, breadcrumb, giới thiệu, sáu thẻ; mở lại EN/ZH | VI dùng “Xưởng sáng tạo”, toàn bộ fixed copy của sáu bước thuần VI; đủ sáu route/link; EN “Media Studio”, ZH “媒体工作室” và nội dung tương ứng không đổi | Renderer `7/7`; browser/live sau deploy chưa chạy |
| LOCALE-183-SUBDUB-02 | vừa | Chọn VI, kiểm menu trái, chip trợ lý, dashboard, link quay lại Voice và link từ kho giọng; mở EN/ZH | VI hiển thị “Phụ đề & Lồng tiếng”; EN/ZH vẫn `SubDub`; chỉ chữ thay đổi, route `/subdub` và nội dung người dùng giữ nguyên | Nhóm `89/89`; browser/live sau deploy chưa chạy |

## Motion — 08/11/2026

| Case | Mức | Bước | Kết quả cần thấy | Bằng chứng hiện tại |
|---|---|---|---|---|
| MOTION-PUBLISHING-001 | vừa | Mở Đăng bài thường/giảm trên390/1440px | Toàn vùng main không co/dịch xuất hiện; vẫn có nội dung/điều khiển | PR691 đã deploy; Chrome8cấu hình; signed LIVE còn mở |
| MOTION-LANDING-REDUCED-001 | vừa | Trang chào thường bấm phát lại, đổi sang giảm chuyển động; so với tải đầu giảm | Nút thường chạy; khi giảm nút ẩn+disabled+không focus | QA đạt; [phiên motion](PHIEN-MOTION-20261108.md) |
| MOTION-MOBILE-HYDRATION-001 | nặng | Mở menu390px, focus link, cập nhật nền cùng phiên; Escape; lặp đổi trang/phiên/đăng xuất/Admin/locale/tên | Cùng phiên giữ menu/focus; Escape đóng/trả nút; các đổi trạng thái vẫn đóng/nền hết inert | Chrome8/8; CI/ship/signed LIVE còn mở |

## Voice mobile — 09/11/2026

| Case | Mức | Bước | Kết quả cần thấy | Bằng chứng hiện tại |
|---|---|---|---|---|
| VOICE-MOBILE-INPUT-16-001 | vừa | TTS/STT/Clone/Saved/Outputs ở320/414/1024/1440, VI/EN/ZH, light/dark | Ô nhập mobile16px; desktop từng field giữ baseline; không overflow/errors, không gọi provider | Native120cases/font acceptance; [phiên Voice](PHIEN-VOICE-MOBILE-20261109.md); CI/ship/LIVE riêng |
| VOICE-CLONE-TOUCH-001 | vừa | Mở “Quy trình thêm giọng” ở320/414, click/Space/Enter, lặpVI/EN/ZH light/dark | Summary tối thiểu44px; marker/toggle/focus native; bảy bước không đổi | Native Clone12RED→green; cùng phiên Voice; CI/ship/LIVE riêng |

## Saved-plan system copy — 11/11/2026

| Case | Mức | Bước | Kết quả bắt buộc | Bằng chứng |
|---|---|---|---|---|
| SPC-LANGUAGE | vừa | Tạo và lưu Image vi/en/zh, Reference vi/en với mọi lựa chọn hiện có | Chữ hệ thống lưu theo ngôn ngữ nội dung, không theo UI; raw language giữ | [Phiên SPC](PHIEN-SAVED-PLAN-SYSTEM-COPY-20261111.md) |
| SPC-CUSTOMER | nặng | Dùng tên/chủ đề/audience có literal {p0}/{p1}; lưu rồi GET/mở | Dữ liệu khách, ID, timing, tags, scene roles và giới hạn không đổi | Phiên SPC; không production data |
| SPC-USEFUL | vừa | Mở kế hoạch mới và cảnh đã lưu | Không audience bịa; brief3dòng và4dòng ghi chú có dữ liệu thật, không đoạn giải thích lặp | Phiên SPC |
| SPC-BOUNDARY | nặng | So40biên độ dài với BASE, gồm EN Reference có tên tệp |0newrejection; không đổi guard URL, không cắt dữ liệu khách | Phiên SPC;11giới hạn cũ vẫn mở |
| SPC-NATIVE | nặng |6luồng thật tạo–xác nhận–lưu–đọc lại–mở ởlocalhost |6plan18scene đúng; field được mở lại bằng dữ liệu đã lưu; dọn Job về0 | Phiên SPC; signedproduction/device riêng |
| SPC-DARK | vừa | Mở6kế hoạch đã lưu trên bản sao DB QA, bật tối bằng công tắc thật | DOMtheme/palette tối thực tế; field còn đúng;0compose/0save, không suy từ URL | Phiên SPC; không lặp luồng lưu đã đạt |

## Saved-plan detail UI — 11/11/2026

|Case|Mức|Bước|Kết quả bắt buộc|Bằng chứng|
|---|---|---|---|---|
|VDUI-CONTENT|vừa|Mở list/detailVI/EN/ZH,ready/readonly/archived/guarded/loading/failed|Không intro/boundary/boilerplate thừa; đủ forms/actions/history/states|[Phiên VDUI](PHIEN-SAVED-PLAN-DETAIL-UI-20261111.md)|
|VDUI-TAGS|vừa|Dùng2autoorigins,custom/lookalike/prototype/bothmarkers|Chips metadata hữu hạn được bỏ; custom/unknown/raw fields giữ nguyên|76Nodecumulative;khôngblankcontainer|
|VDUI-READABILITY|nặng|320/360/1440,light/dark,3locale|Labels/support/meta>=4.5;mobileinput>=16;khôngoverflow/focusloss|15retained+39rechecked,2718samplesmin5.3313|
|VDUI-DENSITY|vừa|Xem summary320 và form tạo desktop|3facts vẫnđủ,maxheight72px;onecolumn,noemptylane/eyebrowbox|Nativeactualmax54px|
|VDUI-PROTOCOL|nặng|SoBASEcontrolcontracts vàcopiedDBactualGET/reopened|1392attrs/48views và1332fieldvalues khôngđổi,6plan18scene/hash/quickcheckgiữ|0compose/save;source/evidencebinding|
|VDUI-SECTION|vừa|MởUUIDdetail tại320/1440 ở3locale|Nhómnavigation đúnglocale,khôngrawVideoProductionStudio;h1/route/overflow giữ|3RED->GREEN+6headernative|
|VDUI-ID-FOLLOWUP|nặng|Kiểmlabel.control của scene-title vàduplicateIDs|NEXT:namespace5forms,khôngđổi name/actions/data;chưađạt ởBASE|9duplicateIDgroups,sceneLabel.control=false;fullgoalopen|

## Video form ID namespace — 11/11/2026

|Case|Mức|Bước|Kết quả bắt buộc|Bằng chứng|
|---|---|---|---|---|
|VFID-UNIQUE|nặng|Mở5forms/3scenes ở3locale/draft/readonly/approved/archived|Control/helpIDs unique,label.for trỏ đúng ownformcontrol,describedby tồn tại|[Phiên VFID](PHIEN-VIDEO-FORM-ID-20261111.md)|
|VFID-PROTOCOL|nặng|So24BASE/candidateviews|Chỉid/for/aria-describedby khác;names/values/actions/labels/state/records exact|27NodeGREEN;sourceonly4calls|
|VFID-NATIVE|nặng|Bấm thật mọienabledlabel tại320/1440 ở3locale,list/detail|Native.control vàfocus đúngowninput,khôngfocusJSbù,khôngthaygiátrị|Phiên VFID;12view gate|
|VFID-SAFETY|nặng|GET/reopenedtrêncopiedQA6plan18scene|Hash/count/evidence/source giữ,0compose/save/provider/wallet/egress/.env/media,Job0|Phiên VFID;production/device riêng|

## Membership/product emphasis — 11/11/2026

|Case|Mức|Bước|Kết quả bắt buộc|Bằng chứng|
|---|---|---|---|---|
|APE-MEMBER|vừa|3locale,missing/unlinked/zero/standard/VIP|Tierblocknewlinenofiller/noblankbalance,true0/realpackage/hrefskeep|[Phiên APE](PHIEN-ACCOUNT-EMPHASIS-20261111.md)|
|APE-COLOR|vừa|Account/dashboard/studio/features/welcome,390/1440,Light/Dark|PurposefulfamilySVG/edge/headline,6distinctlandingcolors,neutralcopy/nocontrolchange|60uniqueaggregateviews|
|APE-READABILITY|nặng|Đotext/thẻthànhviênvàSVGroles thực|Ordinarytext>=4.5/iconsknown>=3,unknowntextblocks,overflow0|84membernormaltextsmin5.2166/408knownSVGmin4.6673|
|APE-PROTOCOL|nặng|SoBASEmarkup/rawrecords,GETcácmànthật|24viewsnonaccountHTML/accountcontrolsdatasame,realanonymousloginhandoffkeep|18protectedpaths/sourcebinding,0productwrites|
|APE-TECHNICAL|vừa|Ràchữprotocoltheoactualsource/render|Scopemembership+2paragraphsremoved;otheractualtechnicalcandidatesqueued,notblanketfilter|[Inventory](../docs/reports/TECHNICAL-COPY-CLEANUP-20261111.md)|

## FEEDBACK-CLUTTER-20261111 — phạm vi kế tiếp, Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|FC-RECOVERY|nặng|Tạo và lưu kế hoạch tham chiếu, làm mất phản hồi lưu trong QA|Thông báo thật và nút khôi phục cùng hiện, không che nội dung hoặc điều hướng|24 trạng thái Việt/Anh/Trung, 390/768/1440 sáng/tối|
|FC-LIFECYCLE|nặng|Đổi chiều cao dock, remount, focus, rời trang|Cùng node thông báo; observer được dọn; không mất focus hoặc nội dung|10 ca chạy helper thật; 3 lượt mount rời trang|
|FC-MEMBERSHIP|vừa|Mở Hội viên khi thiếu ví/0/VIP/có gói|Chỉ bỏ khối giải thích tĩnh, giữ dữ liệu và hành động thật; không ô trống|12 ca renderer thật, 6 lượt xem|
|FC-LANDING|vừa|Xem phần quy trình ở Việt/Anh/Trung|Câu hướng dẫn dễ hiểu, mọi bước và liên kết khác giữ nguyên|3 ca renderer thật, 6 lượt xem|
|FC-PROTECTED|nặng|Chạy hồi quy và đối chiếu nguồn|Không đổi xử lý lưu/khôi phục, auth, API, tiền, provider, motion|94 ca Node, 12 ca Python; các tệp bảo vệ không đổi|

Phiên và giới hạn: [FEEDBACK-CLUTTER-20261111](PHIEN-FEEDBACK-CLUTTER-20261111.md).

## MEMBERSHIP-PLAIN-LANGUAGE-20261111 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|MPL-COPY|nặng|Mở Hội viên ở VI/EN/ZH, missing/0/VIP/catalog|Đúng 14 khóa và bốn đoạn hộp dẫn; thông tin thiếu không bịa gói|12 ca renderer, exact raw-data/control parity|
|MPL-DATA|nặng|Dữ liệu có các từ kỹ thuật, giá và số dư 0|Dữ liệu khách giữ nguyên, không lọc/dịch toàn trang|12 ca, giá425/875 và 0Xu giữ|
|MPL-NOTES|vừa|Xem nguyên tắc quyền lợi|Không còn hai đoạn triển khai tĩnh; tiêu đề/nguyên tắc/nút giữ|12 ca RED->GREEN|
|MPL-READ|nặng|Xem callout/nút/link thường, hover, focus|Sáng/tối390/1440, >=4,5:1, không tràn|12view/240mẫu, min5,216649621048673:1|
|MPL-REGRESSION|nặng|Đối chiếu snapshot/source và rời trang|Ngoài 19khóa strict và UI đã duyệt giữ nguyên; không ví/provider/production|556Node/67rerun/5Python,3rời trang/0write|

Phiên: [MEMBERSHIP-PLAIN-LANGUAGE-20261111](PHIEN-MEMBERSHIP-PLAIN-LANGUAGE-20261111.md).

## MEMBERSHIP-FALLBACK-ORIGIN-20261113 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|MFO-LOCALE|vừa|Xem gói ở VI/EN/ZH|Loại gói mặc định theo locale, giữ nhãn và giá thật|60 ca renderer|
|MFO-ABSENT|nặng|Nguồn ghi chú thiếu/rỗng/sai/qua giới hạn|Không mô tả tự sinh hoặc paragraph rỗng|Baseline12đạt/48lỗi; sau60đạt|
|MFO-PROVIDED|nặng|Ghi chú thật trùng câu mặc định, chữ kỹ thuật, legacy, giống script|Giữ đúng normalized/escaped text, không lọc chữ khách|So raw/context/HTML/control|
|MFO-IDENTITY|nặng|Duplicate, invalid predecessor, combo, code+label và100dòng|Dòng hợp lệ đầu tiên, không cho mượn ghi chú|20tìnhhuống×3locale|
|MFO-VISUAL|vừa|390/1440 sáng/tối, component và trang đăng nhập QA|12component/12native/3rời trang, khôngtràn/lỗi/ghi sản phẩm|[Phiên MFO](PHIEN-MEMBERSHIP-FALLBACK-ORIGIN-20261113.md)|
|MFO-DELIVERY|nặng|Kiểm nguồn và phát hành|240Node/51Pythonđạt,1Windowsbaseline; CI/runtime/assets riêng|18tệpbảovệ,receiptIssue689/PR|

## NAV-LEGACY-WORKBENCH-20261113 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|NAL-ALIAS|vừa|Bảy nhóm và renderer root cũ VI/EN/ZH|Alias cố định theo locale; tên khách/unknown giữ|27ca,khôngsuyrootUIthật|
|LWR-EMPTY|nặng|18đầu vào helper, gồm video/tài liệu/nội dung/Image/Music/unknown|Không panel/giá/claim/success/outputđiềnsẵn|18helpercases|
|LWR-PARITY|nặng|20route×3locale×2state|Form/data/HTML/control ngoài đúng panel giữ nguyên|120renderer,inversebundle/18protected|
|LWR-NATIVE|nặng|18view390/1440,3locale và18click video|0panelgiả/CSP/console/pageerror/overflow|[Phiên NAL/LWR](PHIEN-NAV-LEGACY-WORKBENCH-20261113.md)|
|LWR-SAFETY|nặng|Đối chiếu copiedQA và cleanup|6plan18scene/versions/evidencegiữ,0provider/ví/productwrite,21process→0|Guard thật,không sửaCSP|
|LWR-DELIVERY|nặng|CIexactHEAD và deploy/runtime/assets|Một tracker/PR,khôngđóngwholegoal/motion|ReceiptIssue689/PR|

## CHAT-DOC-ROOT-ACCESS-20261114 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CDH-ROOT|vừa|Hai rootVI/EN/ZH|Title/description theo4keycũ,khôngdịchtênkhách|72finalcases|
|CCA-GUARD|nặng|Chat!canView enabledfalse/true|Hai lýdo thật khác nhau,3keymới khôngjargon/claimAI|57baseline18PASS/39RED→57PASS|
|DCA-GUARD|nặng|Documents!canView vàloading/failed/ready|2keymới,bỏ3tag,khôngđổiquyền/controls/realstate|EntireHTML/data/contextparity|
|CDA-KEYS|nặng|Khởi tạoi18n vàmutation|5key15value,trướcverify/freeze,oldvaluesexact,unknownkhôngbịbỏ|Strictsnapshot/mutationcases|
|CDA-NATIVE|nặng|24rootview+12cardview/12click390/1440,3locale|Đúngroot/entryưu tiên,theme thật,0error/overflow/productwrite|[PhiênCDA](PHIEN-CHAT-DOC-ROOT-ACCESS-20261114.md)|
|CDA-DELIVERY|nặng|Hồiquy/provenance/CI/merge/deploy/runtime|358affected/72targetoverlap,32Python/1BASEfailure,cổnggiao riêng|ReceiptIssue689/PR|

## CHAT-ROOT-DOC-READ-20261114 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CRD-COPY|vừa|RootChat vàDocread3locale|19+8+5chữ theo locale,khôngthuậtngữ trongphiếu|55ca mới|
|CRD-FORM|nặng|CanCreatefalse/true,danh sáchnháp/rỗng|Controls/data/counts/rights/tênkháchexact|Whole-nonfiniteHTMLparity|
|CRD-KEYS|nặng|Khởi tạo32key/96value vàmutation|Oldkeys/hash/freeze giữ,unknownkhôngẩn|Strict32adapter|
|CRD-READ|nặng|Loading/failed/ready,retryfalse/true|Chỉ5chữđổi,ready/hiddentag/quyềngiữ|36rendererstatecases|
|CRD-NATIVE|nặng|48view390/1440VI/EN/ZHsáng/tối|Cóảnh/cùngsourcehash,khôngtràn/lỗitrang|[PhiênCRD](PHIEN-CHAT-ROOT-DOC-READ-20261114.md)|
|CRD-ACTIONS|nặng|24lọc/12thửlạithật|GET200/giữgiátrị/chuyểnlỗisàngmới|Khôngfake successfulresponse|
|CRD-SAFETY|nặng|QA/evidence/process|6plan18scene giữ,0provider/ví/productwrite,process→0|429phaZHgiữriêng,khôngtắtguard|
|CRD-DELIVERY|nặng|CIexactHEAD vàVPS|Merge/deploy/runtime/assets/receipt táchbiệt|Khôngđóngwholegoal/motion|

## TTS-OUTPUT-STATE-20261114 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|TOS-CONFIRM|nặng|ok:true nhưngpending/noaudio/wrongflag|Khôngcompleted/output/time/moneyupdate|8newcases|
|TOS-READ|nặng|GEToldcompletedthiếutệp|Cóđọclạivànhậncanonicalartifact|10read/repaircases|
|TOS-MONOTONIC|nặng|Validcompletedvàphản hồitrễ|Khôngconfirmlại/hạvalidoutput|5cases+28regressions|
|TOS-SCOPE|nặng|SoAST/sourcephầnkhóa|Auth/prepare/tiền/route/schemaBotgiữ|3workerchanges,16protectedpaths|
|TOS-DELIVERY|nặng|CI/merge/deploy/runtime|EvidencecùngIssue689/PR,khôngfakeaudio|[PhiênTOS](PHIEN-TTS-OUTPUT-STATE-20261114.md)|
|TOS-REAL|nặng|Webjobthật→Bot→âmthanh|Tệpcóbytes/giảimãđược|NOT_OBSERVED,quyềnprovider riêng|

## CHAT-DOCUMENT-USABLE-20261114 — Issue689

|Mã|Mức|Thao tác|Kếtquảcầnđạt|Bằngchứng|
|---|---|---|---|---|
|CDU-FIELDS|vừa|8fieldroot/detail3locale|19text,mode/constraints/customeroptionsgiữ|12consumer+24nativefield|
|CDU-COUNTS|vừa|Missing/zero/negative/invalid/positive/fallback|Chỉallnonpositivedlbiếnmất|24cases+nativemobile|
|CDU-DOC|vừa|9tool3group/2roots/stateflags|48textlocale,hrefrights/dataexact|36readycases|
|CDU-FOOTER|vừa|ReadyDocfooter|1linebỏ,noblankreplacement/sharedhelperchange|Exactworker/sourceparity|
|CDU-ADAPTER|nặng|67newkeys+5span/mutation|Oldkey/golden/order/unknownsourcegiữ|4newstrictcases|
|CDU-NATIVE|nặng|48view3locale390/1440lightdark|24field24filter12retry12nav,0overflow/error|[PhiênCDU](PHIEN-CHAT-DOCUMENT-USABLE-20261114.md)|
|CDU-SAFETY|nặng|Soappsource/QA/process|8workerchanges/15protected,6plan18scene/evidencegiữ|14process×3→0,0provider/ví|
|CDU-DELIVERY|nặng|CIexactHEAD→VPS|Giao hàngriêng,sameIssue/PR|Khôngđóngfullgoal/motion|

## DOCUMENT-REFRESH / CHAT-LABELS-20261114 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|DCL-READ|nặng|Làm mới lỗi/rỗng hợp lệ ở bảng và công cụ|Chỉ current array+ready báo cập nhật|42 handler/loader cases|
|DCL-CURRENT|nặng|Đổi trang/phiên/yêu cầu/đăng xuất khi chờ|Không thông báo cũ,không request thừa|24 stale cases trong42|
|DCL-GUARD|nặng|Sai trang/thiếu quyền|Không gửi yêu cầu,thông báo đúng locale|6 guard cases trong42|
|DCL-KEYS|nặng|4 khóa/12 giá trị và mutation|Giữ oldkeys/order/hash,không ẩn khóa lạ|3 exact adapter cases|
|DCL-LABEL|vừa|375dọc/812ngang/1440 sáng/tối|66nhãn,8.64385:1sáng,tối11.52797:1giữ|[PhiênDCL](PHIEN-DOCUMENT-REFRESH-CHAT-LABELS-20261114.md)|
|DCL-NATIVE|nặng|VI/EN/ZH,Docroot375light/child1440dark|6lỗi+6phục hồi đúng phản hồi,0tràn/lỗi bất ngờ|12states/24controlledabort|
|DCL-SAFETY|nặng|So nguồn/QA/process|3workerchanges/16protected,6plan18scene giữ|13Chat+20Doc owned→0,0provider/ví|
|DCL-DELIVERY|nặng|ExactCI/merge/deploy/runtime/assets|EvidencecùngIssue689/PR,khôngđóngwholegoal|Không suy source thành audio thật|

## CHAT-CARDS-CUSTOMER-20261114 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CCC-COPY|vừa|Empty/5states/4modes3locale|20nhãnđúnglocale,khôngtechnicalfixedcopy|38cases3PASS35RED→38PASS|
|CCC-DATA|nặng|Permission/invalidID/numeric/hostilecustomer|Tên/tags/counts/rawcodes/links/escape giữ|Actualrendererandattrsparity|
|CCC-BOUNDARY|vừa|Root/detailhai quyền|Khôngaside/emptyreplacement,executionpanelgiữ|Consumer+actualoutput|
|CCC-KEYS|nặng|20newkeys/2spansvàmutation|Oldhash/ordergiữ,unknown/partial/reorderFAIL|Strictfiniteadapter|
|CCC-NATIVE|nặng|VI/EN/ZH375/1440sáng/tối|12root+12detailclickrealGETsameowner|[PhiênCCC](PHIEN-CHAT-CARDS-CUSTOMER-20261114.md)|
|CCC-GRID|vừa|375/1440VIlightdark+detailsentinel|Form343/343và1088/1088,khôngtrốngtrack|4root+1detailgeometry,norun24again|
|CCC-SAFETY|nặng|QAseed/source/processcomparators|15row3owner/6plan18scene/evidence giữ|4workerchanges/16protected,19+13→0|
|CCC-DELIVERY|nặng|ProvenanceexactCI/merge/deploy/runtimeassets|ReceiptcùngIssue/PR,khôngfakeaudio|Toàngoal/motionvẫnmở|

## CHAT-DATES-PAGES-20261114 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CDP-DATE|vừa|UTC/offset/Dateobject3locale|Intlmedium/short,dữliệukhách/dateatrestgiữ|31newBASE3PASS28RED→31PASS|
|CDP-INVALID|nặng|Null/space/invalid/formatterthrowempty|—khôngrawexception/ISO|ActualVMdates|
|CDP-PAGES|nặng|First/middle/last/disabled/nullinvalidoffset|Range/math/data/actions/controls giữ|Localizedaria/summary/buttons|
|CDP-STRICT|nặng|4newkeys/2spans+mutation|Oldhash/order/frozen giữ,unknownkhônglọc|4harnessfixedchecks riêng|
|CDP-NATIVE|nặng|375light1440darkVI/EN/ZH|6views18statesGET0→50→0,50→5→50|[PhiênCDP](PHIEN-CHAT-DATES-PAGES-20261114.md)|
|CDP-DATA|nặng|SoIDs/order/owner/rawdata/dateIntl|165validQArows/3owner/6plan18scenegiữ|0fakeAPI/boot/external/productwrite|
|CDP-SCOPE|nặng|Replayworker/protectedsource/process|3changes2files/17protected,22owned→0|ReviewC0I0M0,0provider/ví|
|CDP-DELIVERY|nặng|ExactCI/merge/deploy/runtimeassets|ReceiptcùngIssue/PR,khônggoalcomplete|MotionM-FINALvẫncòncuối|

## CHAT-DETAIL-CONTROLS-20261114 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CDC-FIELDS|vừa|19fieldcopy4context3turnkinds3locale|Names/type/constraints/optionsorder/namespacegiữ|34new0PASS34RED→34PASS|
|CDC-LIFECYCLE|nặng|4state/default×captruefalseother|10copyđúng,targets/actions/order/disabled giữ|Actualrenderedbuttons/confirmescape|
|CDC-CUSTOMER|nặng|Hostileliteral/selectedvalues/detailconsumer|Kháchkhôngdịch/filtered,escapeđúng|103new+priorPASS|
|CDC-STRICT|nặng|29key/2spanhashmutation|Oldkeys/order/frozen/unknowngiữ|286affected,17protectedpaths|
|CDC-NATIVE|nặng|24uniquestate3locale375light1440dark|Realhref/detailGET/forms/lifecycleattrsđúng|[PhiênCDC](PHIEN-CHAT-DETAIL-CONTROLS-20261114.md)|
|CDC-QUOTA|nặng|13prefix+3ENtail+8ZH|0repeat/rateguardunchanged/r1FAILgiữ|2actual429excludednextphaseonly|
|CDC-SAFETY|nặng|FakeQAidentity/15rows/6plan18scene/evidence|Noexposedid/authchange,owned22+13+15→0|0provider/ví/product/prodwrite|
|CDC-DELIVERY|nặng|ExactCI/merge/deploy/runtimeassets|ReceiptcùngIssue/PR,khôngactualaudio/goalclaim|Otherdetail/motionvẫnmở|

## CHAT-DETAIL-SUMMARY-EDITOR-20261114 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CSE-ACCESS|nặng|Thiếu/không quyền/ID sai3locale|Guard và backlink giữ, thông báo dễ hiểu|22 permanent RED →125 target+prior PASS|
|CSE-SUMMARY|vừa|State/mode/unknown/ghim/count/revision/fallback|Đúng locale, tên/nội dung khách giữ|Actual VM bundle|
|CSE-EDITOR|nặng|Badge/năm chữ/tám fields/lifecycle|Chỉ đổi chữ, rights/attrs/disabled không đổi|Escaping và language-switch checks|
|CSE-STRICT|nặng|11keys/whole-detail hash/mutation|Old values/order/freeze giữ,unknown không bị lọc|286 affected Node/9 Python PASS|
|CSE-NATIVE|nặng|375 sáng/1440 tối3locale×4states|24 unique actual GET states,13 ảnh|[Phiên CSE](PHIEN-CHAT-DETAIL-SUMMARY-EDITOR-20261114.md)|
|CSE-SAFETY|nặng|So schema/owners/15QArows/6plans18scenes|Source/evidence giữ,owned Jobs về0|0 provider/ví/request ngoài/product write|
|CSE-REVIEW|vừa|Đối chiếu năm worker changes|C0/I0/M1;ba dòng trống ghi amendment|17 protected paths giữ BASE|
|CSE-DELIVERY|nặng|Exact CI/merge/deploy/runtime/assets|Receipt cùng Issue/PR,không whole-goal claim|Checkbox EN/context/history/motion vẫn mở|

## CHAT-CONTEXT-SECTION-20261114 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CCS-CREATE|nặng|Hai createforms3locale4state×caps|10keys đúng,controls/attrs/rights giữ|10RED→135target131+4PASS|
|CCS-SECTION|vừa|Sáu headings và thứ tự khối|Chỉ đổi chữ,customerdata giữ|Exact6workerchanges/2files|
|CCS-PINNED|nặng|Root/detailcheckedfalse/true×caps|Nhãn đúng,ID/value/disabled không đổi|ActualVM+native toggle/restore|
|CCS-STRICT|nặng|17keys/hash/mutation/marker-free|Freeze thật/order/oldgate giữ|1newregressionPASS|
|CCS-NATIVE|nặng|3locale375 sáng1440 tối×4state|24uniqueGETstates13ảnh|[Phiên CCS](PHIEN-CHAT-CONTEXT-SECTION-20261114.md)|
|CCS-HARNESS|vừa|Lỗi historical mutation/no-op|Giữ failedreports, chỉ rerunaffected|286affected285+1finalPASS|
|CCS-SAFETY|nặng|15QArows6plans18scenesschema/evidence|17protected paths/ownedJobs0|0provider/ví/productwrite|
|CCS-DELIVERY|nặng|ExactCI/merge/deploy/runtime/assets|Receipt cùng Issue/PR,khôngwholegoalclaim|History/run/motion vẫn mở|

## CHAT-CARDS-TURN-20261114 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CCT-CARDS|nặng|4kind+unknown/activearchived4threadstates×caps|Nhãn đúng,rawdata/rights/controls giữ|11BASE1PASS10RED→147PASS|
|CCT-TURNS|nặng|3kind+unknown/ordinal0/rev0/literaldate|Chỉ đổi chữ,khách không bị lọc|FullVM3locale/escaping|
|CCT-OPTIONS|nặng|4options/null/empty/unknownselection|Order/value/selectedfallback giữ|Helper hash/select change restore|
|CCT-STRICT|nặng|16keys/fullDetail+optionshashmutation|Oldorder/freeze/unknown giữ|286affectedPASS|
|CCT-NATIVE|nặng|3locale375sáng1440tối4states|24uniqueGETstates13ảnh|[Phiên CCT](PHIEN-CHAT-CARDS-TURN-20261114.md)|
|CCT-DATA|nặng|15threads24contexts18turns/8tables|Allrows/schema/evidence/6plans18scenes giữ|OwnedJobs0/0productwrites|
|CCT-SAFETY|nặng|Exact5workerchanges/protectedpaths|17LFcontentpaths/allPython giữ|ReviewC0/I0/M0/9PythonPASS|
|CCT-DELIVERY|nặng|ExactCI/merge/deploy/runtime/assets|Receipt cùngIssue/PR,khôngwholegoalclaim|History/run/motion vẫn mở|

## CHAT-CONTEXT-LABEL-CONTRAST-20261115 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CCL-SOURCE|vừa|EOFone-rule/historicalCSSprojection|OutsideCSS/JS/Python giữ,unknown khônglọc|2BASE1PASS1RED→5CSSPASS|
|CCL-LIGHT|nặng|375sángactualcomputedlabel|1.26533→12.35155:1,nhãn cònhiện|[Phiên CCL](PHIEN-CHAT-CONTEXT-LABEL-20261115.md)|
|CCL-DARK|nặng|Cùngtrang1440tối/sentinel|11.52797:1exact,font/layout/data/attrs giữ|BASEr3/GREENr2nativeaccepted|
|CCL-SAFETY|nặng|19sourcepaths/8tables/schema/evidence|6plans18scenes giữ,Jobs0/0productwrites|Giữfailedharnessreports,khôngwholeAXclaim|

## CHAT-HISTORY-COPY-20261115 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CH-VERSIONS|nặng|Revision7/'7'/0/invalid×4state×caps|Current/restoreattrs/rights/title/time giữ|BASE11=1PASS10RED→158PASS|
|CH-ACTIVITY|nặng|15known+unknown/prototype/rỗng|22keys đúnglocale/VI fallback,không mất hàng|ActualVM3locale|
|CH-STRICT|nặng|22orderedkeys/hash/mutation/frozen|Oldhash/order/unknown guards giữ|286affectedPASS|
|CH-NATIVE|nặng|3locale375sáng1440tối4states|24uniqueGET/13ảnh/15actionsperlocale|[Phiên CH](PHIEN-CHAT-HISTORY-20261115.md)|
|CH-DATA|nặng|15threads24context18turn24version45event|8tables allrows/schema/evidencegiữ|6plans18scenes/Jobs0|
|CH-SAFETY|nặng|19protectedLF/allPython/khôngrestoreclick|C0/I0/M0/Python9PASS/0productwrites|KhôngwholeAX/signedUIclaim|
|CH-DELIVERY|nặng|ExactCI/merge/deploy/runtime/assets|Receipt cùngIssue/PR,wholegoalactive|Rawdates/requestpanel/timeline/motionmở|

## CHAT-REQUEST-PANEL-20261115 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CR-PANEL|nặng|Projection/read/flag/state/caps/form|Chỉ2statusmeaningful,rawattrs/disabled giữ|ActualVM/29keys|
|CR-TIMELINE|nặng|7state+unknown/empty/invalid/50+|Những hàng hợp lệ/thứ tự/time vẫn giữ|12targettests|
|CR-LOCALE|nặng|VI/EN/ZH/fallback/freeze/hostile|87values/escapeonce/oldcatalog giữ|BASE11RED→461groupPASS|
|CR-WRAP|nặng|375VI/ENvalue147/133/101/112px|Không86pxcap/ellipsis,wrapđủchữ|RED11PASS1RED→affected17PASS|
|CR-NATIVE|nặng|3locale375sáng1440tối4state|24uniqueGET/13ảnh/twocolumns/mobile1|[Phiên CR](PHIEN-CHAT-REQUEST-PANEL-20261115.md)|
|CR-DATA|nặng|21fakeuser+21run/0assistant/runevent|8tables/allrows/schema/FK/evidence giữ|6plans18scenes/Jobs0|
|CR-SAFETY|nặng|18protectedLF/Pythonexceptexactneedle|NoappPython/provider/money/motionchange|Exact8workerreplay|
|CR-REGRESSION|nặng|Strict3function/fullCSS3ruleprojection|Unknown/partial/value/order khôngbịlọc|Mutationguards/actualVM|
|CR-DELIVERY|nặng|ExactCI/merge/deploy/runtime/assets|KhôngclaimLIVEtừlocal/HTTP200|Rawdates/header/wholegoalactive|

## CHAT-PAGE-META-20261115 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CM-CLIENT|nặng|Root/detailtitle/desc/header/hero/tab|VIENZH/per-render/fallback/escape|14targetVM|
|CM-SSR|nặng|HTMLResponse2routes×3locale|Firstpainttitle/bootstrap/lang đúng|69PythonPASS|
|CM-CUSTOMER|nặng|Productnames/script/brandsasuserdata|H2/input/tag/DTO/attrs giữ|WholeHTMLcustomerassertions|
|CM-CATALOG|nặng|Exact/chatcardh3+p|Chỉ2fixednodes đổi,restexact|473+3affectedNodePASS|
|CM-NATIVE|nặng|3signedlocale×rootdetail×3751440|12unique/6ảnh/SSR+hydrated|[Phiên CM](PHIEN-CHAT-PAGE-META-20261115.md)|
|CM-DATA|nặng|ExistingownedQA/khôngreseed|8tables/schema/6plans18scenes giữ|Source/evidence/Jobs0|
|CM-SOURCE|nặng|7workerchanges/18protectedLF|Unknown/partial/mutation khôngche|Strictmetadataadapter|
|CM-DELIVERY|nặng|ExactCI/merge/deploy/runtime/assets|Nowholegoalclaimtừmetadata|Rawdates/Doc/M-FINALmở|

## CHAT-DATE-20261115 — Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CD-DATE|nặng|4systemdateslots/3locale/actualIntl|Mediumshort đúng môi trường,storedtimegiữ|10RED→625groupPASS|
|CD-INVALID|nặng|Date/numeric/blank/bool/invalid/hostile|Parsing/fallbackdash/escapeonce|Actualhelper/fullDetail|
|CD-LOCALE|nặng|Đổi locale SAMEVM/catalogfreeze|Ngày render lại,catalogorder/valuesgiữ|IndependentIntltimezone|
|CD-CUSTOMER|nặng|Nội dung có ISO/media/brands/script|WholeHTMLngoài4dates/rawDTO/controlsexact|Nodate/customerfilter|
|CD-PROJECTION|nặng|5literalDATE trướcMETA/REQUEST/HISTORY|Unknown/partial/duplicate khôngche|Oldhashesgiữ|
|CD-NATIVE|nặng|3signedlocale375light1440darkdraft|6unique/sixusefulviewportshotsR2|[Phiên CD](PHIEN-CHAT-DATE-20261115.md)|
|CD-DATA|nặng|CopyclosedQA/khôngreseed|8tables/schema/6plans18scenes/source/evidencegiữ|Jobs0/productwrites0|
|CD-DELIVERY|nặng|ExactCI/merge/deploy/runtime/assets|Receipt riêng,wholegoalvẫnmở|Document/AX/auth/M-FINALmở|

## DOCUMENT-CARD-COPY-20261115 —Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|DC-PENDING|nặng|7branches/failed/unavailable/waiting|23keys69values/VIENZHsafeescape|10RED→635accepted632+3|
|DC-ACTIONS|nặng|9kinds/singlemulti/strictreadycaps|CanonicalURL/attrs/state/metricsgiữ|ActualfullbundleVM|
|DC-EMPTY|nặng|Default/customargs/SAMEVMlocale|Plainemptydefaults/customergiữ|Native/splitactualempty|
|DC-CUSTOMER|nặng|Filenamecótechnical/script/brands|Wholecardngoàiapprovedslots/rawDTOgiữ|Noarbitrarywordfilter|
|DC-CATALOG|nặng|Order/freeze/unknown/missing/value|Finite23keys/3additionblocks/oldhashgiữ|Mutationguards|
|DC-NATIVE|nặng|3signedprofiles375light1440dark|6observations/3mobilecrops,nofakecards|[Phiên DC](PHIEN-DOCUMENT-CARD-COPY-20261115.md)|
|DC-DATA|nặng|Wholeoperationstable0/noreseed|9tables/schema/6plans18scenes/sourcegiữ|Jobs0/productwrites0|
|DC-DELIVERY|nặng|ExactCI/merge/deploy/runtime/assets|Receipt riêng,khôngwholeDocumentclaim|Othercopy/AX/auth/M-FINALmở|

## DOCUMENT-PDF-UI-20261115 —Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|DP-PAGES|nặng|Range/empty/next/previous/invalidcounts|Locale/offset/attrs/controlstate giữ|1PASS9RED→645PASS|
|DP-FIELDS|nặng|Split/Optimize7copykeys|Validation/limits/options/refpicker exact|Actualdescriptors+renderFields|
|DP-NOTICES|nặng|3fullPDFpagesblankfilled/rights/notes|Chỉ3wrapperbỏ/renderNotesexact/asideformsgiữ|WholeHTMLactualVM|
|DP-LOCALE|nặng|VIENZH/fallback/SAMEVM/freeze|13keys39values/escapeonce/ordergiữ|Unknown/missing/sourceguards|
|DP-SOURCE|nặng|PDFinverseFIRST CARD/DATE/META|8replay/20LF/oldhash/assertionsgiữ|WholeoutsideDelta|
|DP-NATIVE|nặng|3localeSplit375/Compress1440/Merge375|9unique/3Splitfieldcrops/nooutputfake|[Phiên DP](PHIEN-DOCUMENT-PDF-UI-20261115.md)|
|DP-DATA|nặng|Wholeoperations0/noseed/productGET|9tables/schema/6plans18scenes/source/evidencegiữ|Jobs0/0productwrites|
|DP-DELIVERY|nặng|ExactCI/merge/deploy/runtime/assets|Receipt riêng,wholePDF/AXmở|LIGHTreadabilitychưađocontrast|

## DISPLAY-CLUTTER-20261115 —Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CL-DOC|nặng|Loading/failed/ready+strictviewrefresh|2rowsbỏ/paragraphretryexact|10RED→490NodePASS|
|CL-CAT|nặng|Descriptorthreestates/catalogcards|Noticeempty/normalizer/routesgiữ|Actualfullrenderer|
|CL-FAMILY|nặng|Familyavailable/null/missing|Detailsbỏ/aside3metricsgiữ|WholeHTML+nativefamily|
|CL-LOCALE|nặng|VIENZH/customerliteral|0dịchnộidungkhách/0inputmutation|ActualVM+nativeprofiles|
|CL-SOURCE|nặng|4literalproposalchanges|Inverse/outside/protectedexact|[Phiên CL](PHIEN-DISPLAY-CLUTTER-20261115.md)|
|CL-NATIVE|nặng|Catalogue375/family1440×3locale|2actualowners,R4one+R5five|KhôngfakeAPI/khôngcleansixclaim|
|CL-DATA|nặng|9tables/schema/6plans18scenes|0productwrites/reseed/egress|Jobs0/sourceevidenceexact|
|CL-DELIVERY|nặng|ExactCI/merge/deploy/runtime/assets|Receipt riêng|Wholelocale/AX/auth/M-FINALmở|

## PDF-SPLIT-READABILITY-20261116 —Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|SR-RED|nặng|ThiếuhaiLIGHTrules|RED1PASS1FAIL/nativeBASE3|Lỗitrướcsửađãđo|
|SR-SCOPE|nặng|Exact2ruleEOFworkerpatch|MọibyteCSSngoàiphạmvinguyên|Inverse/protectedsource|
|SR-LIGHT|nặng|4Splitlabel/help375LIGHT|Contrast12.351555/5.797099:1|Actualpaintchain/RGB|
|SR-PROTECT|nặng|SplitDARK/Compresssentinel|Font/geometry/controls/stylesexact|[Phiên SR](PHIEN-PDF-SPLIT-READABILITY-20261116.md)|
|SR-CHAIN|nặng|PDFinverseFIRSTChatCSS|7NodePASS/oldhashunknownsretained|Khôngmaskoutside|
|SR-DATA|nặng|9tables/6plans18scenes/source|0productwrites/reseed/egress/Jobs0|NativeBASE3/GREEN3|
|SR-DELIVERY|nặng|ExactCI/merge/deploy/runtimeassets|Receipt riêng|WholePDF/AX/auth/M-FINALmở|

## DOCUMENT-CARD-DISPLAY-20261116 —Issue689

|Mã|Mức|Thao tác|Kết quả cần đạt|Bằng chứng|
|---|---|---|---|---|
|CD-NAMES|nặng|9kindfallback/icon/customername|6names2iconlabelsVIENZH/customerliteral|13RED→503NodePASS|
|CD-SELECTED|nặng|Count/range/languagebranches|11keys/coercionsbranchordergiữ|Actualfullbundle|
|CD-DATE|nặng|Priority/empty/invalid/formattererror|Locale/datehelperunchanged/0datachange|IndependentIntl/oneescape|
|CD-LOCALE|nặng|SAMEVM/fallback/frozenkeyorder|19keys57values/unknownmissingrejected|[Phiên CD](PHIEN-DOCUMENT-CARD-DISPLAY-20261116.md)|
|CD-CONTROLS|nặng|9kinds/4states/4strictcaps|WholeHTMLoutside4slots/metrics/actions exact|No customertranslation|
|CD-SOURCE|nặng|6workerreplayDATEfirst|2files/inverse/outside/22LFgiữ|CI+1commandonly|
|CD-NATIVE|nặng|3signedlocale/docshistory375|ActualemptyGET/1VIcrop/0fakecards|FilledfieldsVM-only|
|CD-DATA|nặng|9tables/6plans18scenes/source|0productwrites/reseed/egress/Jobs0|15parenthashesretained|
|CD-DELIVERY|nặng|ExactCI/merge/deploy/runtimeassets|Receipt riêng|WholePDFlocaleAXauthM-FINALmở|

## DOCUMENT-CARD-METRICS-20261116 — Issue #689

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| CM-SOURCE | nặng | Chín kind, count/pages ở ba locale | Số liệu theo locale, coercion giữ |16RED→521NodePASS |
| CM-OUTPUT | nặng | Completed/failed/guarded và download_ready | Không nhận có tệp từ trạng thái giả | Strict paths/rights unchanged |
| CM-BYTES | nặng | Bytes/savings/percent hợp lệ và bất thường | Format và nhánh số giữ | Actual full renderer |
| CM-CUSTOMER | nặng | Tên chứa private/media/brand/HTML | Không dịch, chỉ escape một lần | Literal name/hostile translations |
| CM-LOCALE | nặng | Same-VM/fallback/frozen catalogue |13orderedkeys39values/missingunknownrejected | [Phiên CM](PHIEN-DOCUMENT-CARD-METRICS-20261116.md) |
| CM-CONTROLS | nặng | Chín kind/năm trạng thái/quyền strict | Whole HTML ngoài ba ô số liệu bằng BASE | Date/name/actions giữ |
| CM-SOURCE-GATE | nặng | Bốn patch Antigravity R1A | Exact replay/inverse/22LF/all appPython | CI chỉ thêm một command |
| CM-NATIVE-DATA | nặng | Ba signed empty histories375light | Actual GET/9tables/6plans18scenes giữ |0productwrites/reseed/egress/Jobs0 |
| CM-DELIVERY | nặng | Exact CI/merge/deploy/runtime/assets | Receipt riêng đúng revision | Full locale/AX/auth/M-FINAL mở |

## PDF-USABILITY-20261116 — Issue #689

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| PU-CONTRAST | nặng | Compress light label/help | Hai targets≥4.5:1, không đổi vị trí/font |12.351555/5.797099:1 |
| PU-GUARDS | nặng | Ba PDF tools/ba locale/strict view | Chỉ hai text slots và metadata đổi | BASE12RED→536NodePASS |
| PU-RIGHTS | nặng | View/run/refresh độc lập | Ready HTML/controls/validation bằng BASE | Actual full renderer |
| PU-CUSTOMER | nặng | Tên/notes kỹ thuật/brand/HTML | Literal, immutable, escape một lần | No customer translation |
| PU-LOCALE | nặng | Same-VM/fallback/frozen catalogue |2orderedkeys6values/unknownmissingrejected | [Phiên PU](PHIEN-PDF-USABILITY-20261116.md) |
| PU-SOURCE | nặng | Five exact worker replacements | Whole outside/inverse/22LF/allappPython | CI chỉ thêm một command |
| PU-NATIVE | nặng | Compress target/Split sentinels | Three GREEN observations, BASE theme exact reused |10samples/2targets/1crop |
| PU-DATA | nặng |9tables/6plans18scenes/source/evidence |0productwrites/reseed/egress/Jobs0 | Guarded copy VM-only |
| PU-DELIVERY | nặng | Exact CI/merge/deploy/runtime/assets | Receipt riêng đúng revision | Whole PDF/AX/auth/M-FINAL mở |

## PDF-CUSTOMER-CLEANUP-20261116 — Issue689

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| PC-READY | nặng | BaPDFready/guarded | Bỏintro/aside,mộtcột;guardedHTMLexact |556NodePASS |
| PC-LIMITS | nặng | VI/EN/ZHdescription | Useful20MB30trang/Mergelimitsgiữ | AntigravityAMEND2 |
| PC-RIGHTS | nặng | View/run/refreshđộclập | Stricttrue/nguồn0,1,2/controls giữ | Actualfullrenderer |
| PC-REFERENCE | nặng | Query/offset/readstates | Gap6px/status14px/Previous hữuíchgiữ | EmptylaterpageVM-only |
| PC-CUSTOMER | nặng | Tên/notes/HTML | Literal/immutable/escape1lần | Khônglọctừkhách |
| PC-LOCALE | nặng | SameVM/fallback/freeze |19newkeys57values/6editedrows18values | [PhiênPC](PHIEN-PDF-CUSTOMER-CLEANUP-20261116.md) |
| PC-SOURCE | nặng |21workerchanges | Exactinverse/outside/22LF/allPython | CI+1/oldassertionsgiữ |
| PC-NATIVE | nặng |6owned375light1440dark | VI Split/EN Merge/ZH Compress/2crops | Khôngwholelocale/AX |
| PC-FIND-CLEAR | nặng | QueryPDF→Find→Clear | RealGETq rồiomitq,Tab→Find | Fields/history/notesexact |
| PC-DATA | nặng |9tables/6plans18scenes |0productwrites/reseed/egress/Jobs0 | Source/evidenceexact |
| PC-LEGACY | nặng | Python/Nodecomparators |29PythonPASS/3NodePASS1sameBASEFAIL | Khôngnới/lossless |
| PC-DELIVERY | nặng | CI/merge/deploy/runtime | Receiptđúngrevision | Font16/M-FINAL/goalvẫnmở |

## PDF-INPUT-FONT16-20261116 — Issue689

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| PF-MOBILE | nặng | BaPDFforms375/390/767 | Chỉ controlfont16px |42actualsamples |
| PF-DESKTOP | nặng | BaPDFforms768/1440 | Font15px giữ |28actualsamples |
| PF-SCOPE | nặng | OneCSSreplacement | Exactforward/inverse/outside | Baselectors/onefontdeclaration |
| PF-PROTECT | nặng | Portal/i18n/allPython | WholeLFtext/24protectedpaths giữ | CI chỉ+1command |
| PF-HISTORY | nặng | CSS historical comparators | Finiteinverse,oldassertions giữ |564NodePASS |
| PF-NATIVE | nặng |15ownedcases/2viewedcrops | Khôngoverflow/overlap | KhôngSafari/iOS/wholeAXclaim |
| PF-SEARCH | nặng | OneFindClearGET/Tab→Find | Controls/history/notesexact |0productwrites |
| PF-DATA | nặng |9tables/6plans18scenes | Source/evidence/Jobs0 giữ | [PhiênPF](PHIEN-PDF-INPUT-FONT16-20261116.md) |
| PF-DELIVERY | nặng | ExactCI/merge/deploy/runtime | Receipt riêng đúngrevision | Fullgoal/M-FINAL cònmở |

## PDF-MERGE-FIELDS-20261116 — Issue689

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| PM-FIELDS | nặng |8fields/3locale | Label/empty/helpđúng |48nativefields144copyslots |
| PM-POSITION | nặng | Positions/first2required | Names/order/options/referencePicker giữ | Actualfactory24calls |
| PM-RIGHTS | nặng | Strictview/run/refresh×0,1,2sources | WholeguardedHTML/controls giữ |576NodePASS |
| PM-CUSTOMER | nặng | Filename/notes/query/HTML | Literal/immutable/escapeonce | Nofiltercustomertext |
| PM-LOCALE | nặng | SameVM/fallback/freeze |7orderedkeys21values | [PhiênPM](PHIEN-PDF-MERGE-FIELDS-20261116.md) |
| PM-SOURCE | nặng |3exactworkerchanges | Ownerinverse/outside/23LF/allPython | CI+1/oldassertionsgiữ |
| PM-AX | nặng | First2requiredmarkers | Star+screenreaderVI/EN/ZHgiữ | NativeR3/khôngwholeAXclaim |
| PM-NATIVE | nặng |6owned375light1440dark | Nooverflow/overlap/54fontsentinels |2viewedcrops |
| PM-SEARCH | nặng | FindClearGET/Tab→Find | Fields/history/notesexact |0productwrites |
| PM-DATA | nặng |9tables/6plans18scenes | Source/evidence/Jobs0giữ | Noreseed/egress/provider/wallet |
| PM-DELIVERY | nặng | ExactCI/merge/deploy/runtime | Receiptđúngrevision | Contrast/toast/M-FINALcònmở |

## PDF-MERGE-CONTRAST-20261116 — Issue689,local17/11

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| MC-TARGET | nặng |32Mergelighttargets | Foreground≥4.5:1 | Label12.351555/help5.797099:1 |
| MC-BASE | nặng | TrueMergeBASE3cases |32existingREDđođúng |1.265330/2.021153:1,nobaselinereuse |
| MC-PAINT | nặng | Actualalpha/filter/blend/image | Opaquebacking trướcSRGBratio |48textsamplesmỗiphase |
| MC-SENTINEL | nặng |16darksamples24controls | Fonts/geometry/otherstylesexact | No dark/style regression |
| MC-SCOPE | nặng | OneCSSreplacement | Wholeoutside/24LF/allPython | Exactworkerreplay/inverse |
| MC-HISTORY | nặng | NewtestrawCSS/oldhashes | ThreefiniteCSSadapters/assertionsgiữ |582NodePASS |
| MC-DATA | nặng |9tables/6plans18scenes | Source/evidence/Jobs0giữ | [PhiênMC](PHIEN-PDF-MERGE-CONTRAST-20261116.md) |
| MC-VISUAL | nặng | Help-regioncrop | Khôngnhậnlabel/selectvisualtừcropoccluded | FullUX/AXvẫnmở |
| MC-DELIVERY | nặng | ExactCI/merge/deploy/runtime | Receiptđúngrevision | Referencefeedback/M-FINALcònmở |

## OPERATION-REFERENCE-FEEDBACK-20261117 — Issue689

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| RF-COPY | nặng | Find/Clear/Page/lỗi ởVI/EN/ZH | Chỉfixedcopydịch |4keys12values |
| RF-GET | nặng | Hai route/baaction/haioutcome | GETshape/truthfultoast |36VMscenarios |
| RF-LOCALE | nặng | Localeđổi/missing/empty/hostile | Fallbacktext/plaintext | Frozenexportgiữ |
| RF-DATA | nặng | Chọn/ghim/tênkhách | UUID/metadata/literalgiữ | NoHTMLexecution |
| RF-GUARDS | nặng | Strictpermission/route | ExactBASE/zeroGET | Noauthchange |
| RF-STALE | nặng | So hànhvicũ | Khônggánsilencevàocopy | Separatecontract6924139241 |
| RF-SOURCE | nặng | Sixexactedits | Forward/inverse/outside | AllPythonprotected |
| RF-HISTORY | nặng | Oldhashes/catalogues | Finiteinverse/noassertionloss |582unaffectedonce |
| RF-NATIVE | nặng |12locale/route/viewportcases |24realFindCleartoasts | [PhiênRF](PHIEN-OPERATION-REFERENCE-FEEDBACK-20261117.md) |
| RF-ISOLATION | nặng | FreshownedQA | Setupseparate/productwrites0/Jobs0 | Noprovider/wallet |
| RF-DELIVERY | nặng | CI/merge/deploy/runtime | Exactrevisionreceipt | SignedUI/fullgoal/M-FINALriêng |

## OPERATION-REFERENCE-STALE-20261117 — Issue689

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| RS-OLD | nặng | Route/session/request/logout oldGET | Khôngobsoletealert/status |16VMcases |
| RS-ORDER | nặng | Newcomplete→oldcomplete | Chỉcurrenttoast/data |8orders |
| RS-CURRENT | nặng | Current success/failure | Truthfulstatus/alertgiữ |4sentinels |
| RS-RAW | nặng | Actualguardedsource | Newrawtests/khôngprojection |30newtests |
| RS-COPY | nặng | Previouscopycontracts | Oldhashes/assertionsgiữ |13comparators |
| RS-SOURCE | nặng |2exactworkeredits | Wholeoutside/guards/hydratorsgiữ | Noepochmutation |
| RS-PYTHON | nặng | Reference/lifecyclecontracts | Sourceprotectiongiữ |8PythonPASS |
| RS-NATIVE | nặng |6actualtwo-searchorders | Same-document/noobsolete toast | [PhiênRS](PHIEN-OPERATION-REFERENCE-STALE-20261117.md) |
| RS-DATA | nặng | FreshownedQA | Scopedauthaudit/nootherwrites/Jobs0 | Noegress/provider/wallet |
| RS-DELIVERY | nặng | CI/merge/deploy/runtime | Exactrevisionreceipt | Fullgoal/M-FINALriêng |

## IMAGE-RESIZE-GUIDANCE-20261117 — Issue689

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| IRG-COPY | nặng | Form chạy được VI/EN/ZH | Ba câu hướng dẫn đúng chín giá trị | Renderer vật lý |
| IRG-OUTSIDE | nặng | So toàn trang với BASE | Ngoài ba chỗ chữ,HTML/control/metadata giữ |20ca mới+61ca bảo vệ |
| IRG-STATE | nặng | Loading/failed/denied/empty/noRun | Giữ quyền/khóa nút,không hứa sẵn sàng | So hành vi BASE |
| IRG-CATALOG | nặng | So danh mục đầy đủ | Key/order/outside/freeze giữ | Finite inverse/mutation guards |
| IRG-SOURCE | nặng | So nguồn và proposal | Đúng ba dòng worker;app khác giữ | SHA/forward/inverse |
| IRG-NATIVE | nặng |375sáng/1440tối,VI/EN/ZH | Chọn ảnh/nhập kích thước/Tab,không submit | [PhiênIRG](PHIEN-IMAGE-RESIZE-GUIDANCE-20261117.md) |
| IRG-ISOLATION | nặng | Fresh owned QA | Product/schema/source giữ,auth audit đúng | Không provider/ví/production |
| IRG-DELIVERY | nặng | CI/merge/deploy/runtime | Exact revision/receipt | SignedUI/output/fullgoal riêng |

## PDF-SPLIT-OUTER-META-20261117 — Issue689

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| PSM-SERVER | nặng | Mở HTML đầu VI/EN/ZH | Title/bootstrap/description đồng nhất | Actual render_portal |
| PSM-CLIENT | nặng | Dựng giao diện ba ngôn ngữ | Header/hero/documenttitle đúng | Raw physical bundles |
| PSM-OUTSIDE | nặng | So route khác và tên khách | HTML/title/data không đổi | BASE/current comparators |
| PSM-CATALOG | nặng | So hai key mới | Frozen/order/outside/mutation giữ | Finite source/catalogue inverses |
| PSM-SOURCE | nặng | So năm worker substitutions | Ba appfiles,ngoài phạm vi byte-exact | Fixture/proposal SHA |
| PSM-NATIVE | nặng |375sáng/1440tối,VI/EN/ZH | HTML thật→hydrate→select/range/Tab | [PhiênPSM](PHIEN-PDF-SPLIT-META-20261117.md) |
| PSM-DATA | nặng | Fresh owned QA | Audit chính xác/product/schema/source giữ | No submit/provider/ví |
| PSM-DELIVERY | nặng | CI/merge/deploy/runtime | Exact revision và receipt | SignedUI/output/fullgoal riêng |

## IMAGE-RESIZE-POLISH-20261117 — Issue689

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| IRP-META | nặng | HTML đầu và giao diện VI/EN/ZH | Title/bootstrap/header/hero/description đúng | Raw client/server và native6/phase |
| IRP-FOOTER | nặng | Trang Resize chạy được | Bỏ nguyên notice/notes,không section rỗng,lịch sử cuối | Actual DOM và source inverse |
| IRP-CONTRAST | nặng |375sáng,ba ngôn ngữ | Từng label/help≥4.5:1,không đoán nền |30actuallightpainttargets |
| IRP-KEEP | nặng |1440tối và control hai theme | Dark/font/geometry/options/actions giữ |30darkpairs/30controlpairs |
| IRP-STATE | nặng | Denied/loading/failed/empty/noRun | Khóa nút và trạng thái không đổi | RawrendererBASE/current |
| IRP-SOURCE | nặng | So nguồn và bảy substitutions |4appfiles,ngoài phạm vi giữ,oldassertions/hashes giữ | Fixture/proposal/scope proof |
| IRP-NATIVE | nặng | Fresh owned QA,select/1080×1920/Tab | No submit/egress,DB/audit/source giữ,owned0 | [PhiênIRP](PHIEN-IMAGE-RESIZE-POLISH-20261117.md) |
| IRP-DELIVERY | nặng | CI/merge/deploy/runtime | Exact revision/receipt | SignedUI/finalPNG/fullgoal riêng |

## IMAGE-RESIZE-PLAIN-COPY-20261117 — Issue689

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| IRPC-COPY | nặng | Guard/read/form/field/result ba ngôn ngữ |33reviewedrows đúng99consumer slots | Rawphysicalrenderer |
| IRPC-STATE | nặng | Denied/loading/failed/empty/noRun/disabled | State/control/permission giữ | BASE/currentsemantics |
| IRPC-SELECT | nặng | Chọn9:16 rồicustom | Scalaroptions/128–4096/required/disabled đúng | Rawcontrols vànative |
| IRPC-HISTORY | nặng | Lịch sử có tác vụResize | Ba labels đồng bộ,ngoài chữ nguyên |3wholeHTMLcomparators |
| IRPC-CATALOG | nặng | So toàn danh mục | Key/order/freeze/outside/custtext giữ | Finiteinverse/mutations |
| IRPC-SOURCE | nặng |33substitutions/mọi appfile khác | Onlyi18nchanged,143protectedfiles | Fixture/proposal/scope |
| IRPC-NATIVE | nặng | VI/EN/ZH375sáng1440tối,select/Tab |144copy/120visibletext,no submit/egress/owned0 | [PhiênIRPC](PHIEN-IMAGE-RESIZE-PLAIN-COPY-20261117.md) |
| IRPC-DELIVERY | nặng | ExactCI/merge/deploy/runtime | Receipt và bản chạy đúng | SignedUI/output/goal riêng |

## IMAGE-SHARED-PLAIN-COPY-20261118 — Issue689

| Mã | Mức | Thao tác | Kết quả cần đạt | Bằng chứng |
|---|---|---|---|---|
| ISPC-COPY | nặng | Chọn/tải/lưu/chuyển tiếp ảnh VI/EN/ZH | 21 hàng có sẵn rõ nghĩa, 63 giá trị đúng | Frozen catalogue và consumer thực |
| ISPC-STATE | nặng | Resize chưa mở/đang tải/tải lỗi | Bỏ hai div ba nhãn, giữ thông báo/quyền/retry | Chín ca renderer |
| ISPC-KEEP | nặng | Ready/empty/noRun/disabled/card | Route/control/giới hạn/tên tệp khách không đổi | BASE/current đầy đủ |
| ISPC-SOURCE | nặng | Đối chiếu hai proposal và mã ngoài | 21 hàng + hai dòng,149 tệp ứng dụng bảo vệ | SHA/forward/inverse |
| ISPC-HISTORY | nặng | Chạy kiểm tra lịch sử có liên quan | Old assertions/hash/order giữ, không che mã lạ | 304 ca liên quan |
| ISPC-NATIVE | nặng | VI/EN/ZH375sáng1440tối,select/1080×1920/Tab | Nhãn mới thấy được, không submit/egress | [PhiênISPC](PHIEN-IMAGE-SHARED-PLAIN-COPY-20261118.md) |
| ISPC-ISOLATION | nặng | QA mới riêng biệt | Dữ liệu/lược đồ/source giữ,tiến trình sở hữu về0 | Không production/provider/ví |
| ISPC-DELIVERY | nặng | CI/merge/deploy/runtime | Đúng revision/tệp công khai/receipt | SignedUI/finaloutput/goal riêng |

## RESIZE-CONTROL-HEIGHT-20261118 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| RCH-RED | vừa | BASE3locale×375/1440×2theme |6desktopRED đúng chiều cao,6mobilePASS | [PhiênRCH](PHIEN-RESIZE-CONTROL-HEIGHT-20261118.md) |
| RCH-GEOMETRY | vừa | Candidate12tổ hợp |5control44–48px/options/width/limits giữ | [Báo cáo](../docs/reports/image-resize-control-height-20261118.md) |
| RCH-SCOPE | nặng | Exactaddition/inverse/protected |1CSSrule,150appgiữ,unknownmutationkhông bị che | [PhiênRCH](PHIEN-RESIZE-CONTROL-HEIGHT-20261118.md) |
| RCH-NATIVE | vừa |6READYVI/EN/ZH375sáng1440tối |30control44–44,5px/chọnảnh/1080×1920/Tab/nosubmit | [PhiênRCH](PHIEN-RESIZE-CONTROL-HEIGHT-20261118.md) |
| RCH-ISOLATION | nặng |DB/schema/source/ownedprocess |productcoregiữ/exact3loginaudit/0egress/22ownedstopped0 | [PhiênRCH](PHIEN-RESIZE-CONTROL-HEIGHT-20261118.md) |
| RCH-DELIVERY | nặng |CI/merge/deploy/runtime/assets |ĐúngHEAD/SHA,không suy signedUI/PNG/wholegoal |ReceiptIssue689/PR |

## PDF-COMPRESS-OUTER-META-20261117 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| PCM-FIRST | vừa | Tải đầuVI/EN/ZH | Title/description/bootstrapđúngNénPDF,khôngtêngiớithiệuchung |3HTMLResponse |
| PCM-RENDER | vừa |3locale×5state | Header/hero/title/descriptionđúng,nguồn/control/quyềngiữ |22Node |
| PCM-SOURCE | nặng |5additiontrong3file | Exactproposal,148nguồnkhácgiữ,kểcảResizeCSS |Scope/comparator |
| PCM-HISTORY | nặng |13fileảnh/PDF/tàiliệu | Oldhash/assertion/outside/mutationgiữ |127PASS+1readerrecheck |
| PCM-BROWSER | vừa |375sáng/1440tốiVI/EN/ZH | Chữđúng/chọnPDF/nosubmit;offlinekhôngthaynative |6Chromeviews |
| PCM-DELIVERY | nặng |Native/CI/merge/deploy/runtime |ĐúngHEAD,từngphầngộpvàdeploydứtđiểm |ReceiptIssue689/PR |

## IMAGE-TO-PDF-GUARD-CUSTOMER-COPY-20261118 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| IPG-RED | vừa | GuardVI/EN/ZH | BASE3copyRED/6protectedPASS | [PhiênIPG](PHIEN-IMAGE-TO-PDF-GUARD-20261118.md) |
| IPG-COPY | vừa | Ba ngôn ngữ guard | Đúng1title/1body,0chips/ô rỗng/form | Chín renderer tests |
| IPG-PRESERVE | nặng | READY/disabled/empty | FullHTML/control/context/customer/quyền/támnguồngiữ | [Báo cáo](../docs/reports/image-to-pdf-guard-20261118.md) |
| IPG-SOURCE | nặng | Exactreturn/inverse | Mộtappđổi/150giữ,oldhash/assertion/outsidekhôngche | Source/scope/affectedgroup |
| IPG-NATIVE | vừa |6guardedlocalhost | Actualserverdeny,3locale375/1440,0errors/egress;owned0 | PhiênIPG |
| IPG-DELIVERY | nặng |CI/merge/deploy/runtime/assets | ĐúngHEAD/từngphầngiaoxong;khôngnhậnmetadata/PDFcuối | ReceiptIssue689/PR |

## IMAGE-ENHANCE-STATIC-HELP-20261118-R1A — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| EHH-RED | vừa | Fullrenderer3locale | BASE8PASS/4copyRED,khôngnhậnGREENgiả | [PhiênEHH](PHIEN-IMAGE-ENHANCE-HELP-20261118.md) |
| EHH-COPY | vừa | Sáu đoạn/18giá trị | ĐúngNEW,đủcontrols/PNG/gốc/order/limits,nokỹthuậtthừa |12tests |
| EHH-PRESERVE | nặng |3locale×8state | FullHTML/context/customer/options/actions/downloadgiữ ngoài6bodies | [Báo cáo](../docs/reports/image-enhance-help-20261118.md) |
| EHH-SOURCE | nặng | Exactrows/inverse | Mộtappđổi/150giữ,oldhash/assertion/unknownkhôngche |385affectedPASS |
| EHH-NATIVE | vừa |6localhostviews | Actualhelp/capability/source/layout/noegress/audit/owned0 | PhiênEHH |
| EHH-DELIVERY | nặng |CI/merge/deploy/runtime/assets | ĐúngHEAD,từngphầnchốt;khôngsuyPNG/cuốingoal | ReceiptIssue689/PR |

## IMAGE-TO-PDF-OUTER-META-20261118 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| IPM-RED | vừa |3locale/firstpaint+renderer | BASE15Node+3PythonRED/7protectedPASS | [PhiênIPM](PHIEN-IMAGE-TO-PDF-META-20261118.md) |
| IPM-META | vừa |5stateVI/EN/ZH | Title/description/header/hero/bootstrapđúng |22Node/3Python |
| IPM-SCOPE | nặng | Exact5addition3file |148appfilesgiữ/oldguard+8fields+rights giữ | [Báo cáo](../docs/reports/image-to-pdf-meta-20261118.md) |
| IPM-HISTORY | nặng |Affectedsource/readers |399PASS+failedreader22PASS,oldhash/assertion/outside giữ | PhiênIPM |
| IPM-NATIVE | vừa |6actualguardedviews | Firstpaint/header/hero/realpaint/noform/egress/owned0 | PhiênIPM |
| IPM-DELIVERY | nặng |CI/merge/deploy/runtime/assets | ĐúngHEAD/từngphầnchốt,khôngsuyPDFcuối | ReceiptIssue689/PR |

## IMAGE-ENHANCE-OUTER-META-20261118 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| EHM-RED | vừa |3locale/firstpaint+renderer | BASE15Node+3PythonRED/7protectedPASS | [PhiênEHM](PHIEN-IMAGE-ENHANCE-META-20261118.md) |
| EHM-META | vừa |5stateVI/EN/ZH | Title/description/header/hero/bootstrapđúng |22Node/3Python |
| EHM-SCOPE | nặng | Exact5addition3file |148appfilesgiữ/sáuhelp/form/rights/customer giữ | [Báo cáo](../docs/reports/image-enhance-meta-20261118.md) |
| EHM-HISTORY | nặng |Affectedsource/readers |423Node/30Python,oldhash/assertion/outside giữ | PhiênEHM |
| EHM-NATIVE | vừa |6actualreadonlyviews | Firstpaint/header/hero/realpaint/noerrors/egress/owned0 | PhiênEHM |
| EHM-DELIVERY | nặng |CI/merge/deploy/runtime/assets | ĐúngHEAD/từngphầnchốt,khôngsuyPNGcuối | ReceiptIssue689/PR |

## IMAGE-ENHANCE-LIGHT-STEP-COLOR-20261118 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| EHC-BASE | vừa |6actualviews |18lightmismatchesđo,36known/0unknown;darkcaptured | [PhiênEHC](PHIEN-IMAGE-ENHANCE-STEP-COLOR-20261118.md) |
| EHC-COLOR | vừa |3locale375light1440dark |6lightnodes/viewđúngtoken,darkcolorsgiữ | NativeBASE/GREEN |
| EHC-PRESERVE | nặng |Capturedstyle/geometry/form |Textfontdocgeometrylayout/rights/controls giữ | [Báo cáo](../docs/reports/image-enhance-step-color-20261118.md) |
| EHC-SOURCE | nặng |1CSSaddition |150appfiles/outsidebytes/goldenassertions giữ | Source/affectedchecks |
| EHC-DELIVERY | nặng |CI/merge/deploy/runtime/assets |ĐúngHEAD,từngphầnchốt;khôngsuywholeAX/PNGcuối |ReceiptIssue689/PR |

## IMAGE-RESIZE-CUSTOM-SUBTITLE-20261118 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| RSC-RED | vừa |8actualrenderer cases | BASE4PASS4RED đúngcustomfallback | [PhiênRSC](PHIEN-IMAGE-RESIZE-SUBTITLE-20261118.md) |
| RSC-CUSTOM | vừa |2routes3locale | Custom/rỗng/thiếu→Tùy chỉnh/Custom/自定义 |8Nodecases |
| RSC-PRESERVE | nặng |Ratio/unknown/nonResize/frozen | Chíntỷlệ/customer/UUID/state/geometry/downloads/wholeHTML giữ | [Báo cáo](../docs/reports/image-resize-subtitle-20261118.md) |
| RSC-SOURCE | nặng |Exact2JS+1scopedCSS |2appchanged149protected/oldhash/assertionsgiữ |Source/affectedgroup |
| RSC-WRAP | vừa |Hai route/actualsubtitle |Khôngcắtcuối,normal/anywhere/visible/clip;naturalheightgrowth |NativeR5:12views/48captions/source56PASS |
| RSC-NATIVE | vừa |12actualviews4failedmetadata/account |Nooutput/cardpaint/ownership/egress/audit/owned0 |R5:48shots/28ownedstopped0/PhiênRSC |
| RSC-DELIVERY | nặng |CI/merge/deploy/runtime/assets |ĐúngHEAD/từngphầnchốt,khôngsuyPNGcuối |ReceiptIssue689/PR |

## IMAGE-ENHANCE-PLAIN-HEADINGS-20261118 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| EPH-RED | vừa |21actualrenderer cases |BASE7headingRED14protectedPASS |[PhiênEPH](PHIEN-IMAGE-ENHANCE-HEADINGS-20261118.md) |
| EPH-COPY | vừa |3locale5states/sameVM |Sáuheading mới chỉ hiện đúng empty/ready |21actual+3source trong1525PASS |
| EPH-PRESERVE | nặng |WholeHTMLoutside6fixednodes |Sáubody/control/meta/context/customerliteral giữ |[Báo cáo](../docs/reports/image-enhance-headings-20261118.md) |
| EPH-SOURCE | nặng |Exact6i18nrows |1appchanged150protected/goldenassertions/outsidebytes giữ |Scope/source/affectedchecks |
| EPH-NATIVE | vừa |6actualviews/36headings |Fulltextpaint/clipping/hit/ancestor/formrights/audit/owned0 |R2:54metadatahelp+36headings/18shots/22ownedstopped0 |
| EPH-DELIVERY | nặng |CI/merge/deploy/runtime/assets |ExactHEAD/từngcổngđạt,khôngsuyPNGcuối/wholegoal |ReceiptIssue689/PR |

## IMAGE-RESIZE-PLAIN-RESULT-COPY-20261118 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| RRL-RED | vừa |14 ca renderer vật lý |BASE 7 RED/7 PASS đúng nhãn cũ |[Phiên RRL](PHIEN-IMAGE-RESIZE-RESULT-LABEL-20261118.md) |
| RRL-COPY | vừa |VI/EN/ZH, hai trang, cùng VM |Nhãn mới đúng; fallback/tỷ lệ/fit giữ |14 ca mới trong nhóm 1566 PASS |
| RRL-PRESERVE | nặng |So toàn HTML ngoài prefix/ô loại |Customer/state/UUID/geometry/download/controls giữ |[Báo cáo](../docs/reports/image-resize-result-label-20261118.md) |
| RRL-SOURCE | nặng |Đúng hai dòng i18n |1 tệp đổi/150 bảo vệ; golden/assertions giữ |Scope/3 source/59 tệp ảnh hưởng |
| RRL-NATIVE | vừa |12 màn, 48 phụ đề |Đọc đủ chữ/History type/ownership/audit/egress/owned0 |48 ảnh;28 tiến trình dừng về0 |
| RRL-DELIVERY | nặng |CI/merge/deploy/runtime/assets |Đúng HEAD, không suy đầu ra thật hoặc toàn goal |Receipt Issue689/PR |

## IMAGE-HISTORY-PLAIN-STATE-COPY-20261118 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| HSC-RED | vừa |21 ca renderer vật lý |BASE13RED/8PASS đúng nhãn cũ |[Phiên HSC](PHIEN-IMAGE-HISTORY-STATE-COPY-20261118.md) |
| HSC-COPY | vừa |VI/EN/ZH guard/loading/failed±refresh |Sáu dòng mới đúng; cùng VM đổi locale |21ca mới trong1590PASS |
| HSC-PRESERVE | nặng |Toàn HTML ngoài h2/p trạng thái |Stale rows ẩn; retry/rights/customer/ready/neighbor giữ |[Báo cáo](../docs/reports/image-history-state-copy-20261118.md) |
| HSC-SOURCE | nặng |Đúng6rowi18n |1appđổi150bảo vệ/goldenhash/assertions giữ |3source/61tệpảnhhưởng |
| HSC-NATIVE | vừa |Loading→4failedGET→retryfifthGET200 |18state/36paint/ownership/audit/egress/owned0 |NativeR3đạt6pages/18states/36paint/18shots;guardunitonly |
| HSC-DELIVERY | nặng |CI/merge/deploy/runtime/assets |ExactHEAD/từngcổngđạt,không suy ảnh đầu ra hoặc toàn goal |ReceiptIssue689/PR |

## IMAGE-HISTORY-CUSTOMER-CLEANUP-20261119 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| HCC-BASE | vừa |94Node/3Python trước sửa |TargetRED rõ,QA fallback giữ riêng |[Phiên HCC](PHIEN-IMAGE-HISTORY-CUSTOMER-CLEANUP-20261119.md) |
| HCC-COPY | vừa |READY/META/RETRY/FEEDBACK ởVIENZH |Chữ cố định đúng locale,customerliteral giữ |[Báo cáo](../docs/reports/image-history-customer-cleanup-20261119.md) |
| HCC-STRUCTURE | vừa |Empty/full,metric/footer |Một số đếm,không boundarycard,đủ3toolhrefs |15physicalstructurecases |
| HCC-SOURCE | nặng |19canonicaledits/4files |147protected/oldhash/assertions/currentness giữ |Source151/finiteinverse/1904+3Node/12Python |
| HCC-EMPTY | vừa |6trangVIENZH375light1440dark |90witness/12ảnh,0errors/egress/22owned0 |NativeEMPTYR2 |
| HCC-FULL | vừa |4GETlỗi→retry4GETlỗi→alert→retryGET9success |Hai toast dịch/tự tắt,4ownedfailedrows,nooutput/cleanup |FULLR6:6pages24states162witness+12toast78ảnh27owned0;filenameellipsis khôngfullpaint |
| HCC-DELIVERY | nặng |CI/merge/treeeq/deploy/runtime/assets |ĐúngHEAD,từngcổng riêng,không nhận wholelocale/PNG/motion |PR772/CI44411124561/deploy44414112861/runtimebb3c5657;Issue6992184830/PR6993378170closed |

## IMAGE-HISTORY-TECHNICAL-CLEANUP-20261119 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| HTC-BASE | vừa |24physicalca trước4removals |16targetRED,QAloader/negativefaultgiữriêng |[Phiên HTC](PHIEN-IMAGE-HISTORY-TECHNICAL-CLEANUP-20261119.md) |
| HTC-SCOPE | nặng |1appfile/4AGYedits |150protected,unknownoutside/negative/sourcegiữ |Scope5decd09c…/2sourcecases |
| HTC-PHYSICAL | vừa |VIENZH×5states/refresh±/pagination |0notes0state-meta/noempty;rights/customer/cards/downloadgiữ |24PASS/1632+3targetretests |
| HTC-NATIVE | vừa |Actualsignedlocalhostsixviews |0notes0state-meta/loading/error/retry/toast/ownership/audit/owned0 |FULL6pages24samples162witness+12toast78ảnh27owned0;empty/guardunitonly |
| HTC-DELIVERY | nặng |OnePR/exactCI/merge/deploy/runtime/assets |Bảnđãkiểmkhớpbảnđãgiao,từngcổngriêng |PR773/CI44466426934/deploy44468185148/runtime513557a9/receipts closed |

## PDF-UTILITIES-CUSTOMER-COPY-20261119 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| PUC-BASE | vừa | Renderer vật lý trước sửa |9targetRED/4protectedPASS,Root-specfault riêng |[Phiên PUC](PHIEN-PDF-UTILITIES-CUSTOMER-COPY-20261119.md) |
| PUC-COPY | vừa |VI/EN/ZH hai route |Không panel kỹ thuật;15khóa/tám trường đúng locale |Physical14PASS |
| PUC-PRESERVE | nặng |Quyền/nguồn/escape/frozen/wholeoutside |Tám names/IDs/required/action/history/customer giữ |Source11PASS/scope151 |
| PUC-LEGACY | nặng |Bốn inverse hữu hạn |Golden/assertions/negative/outside bytes giữ |285retained+1430unexecuted+19retestPASS |
| PUC-NATIVE | vừa |Hai route×24views,keyboard thật |Noerrors/overflow/egress/writes;core/audit/source/owned0 |48view/96PNG/192nhãn/87owned0;hai startupfail giữ riêng |
| PUC-DELIVERY | nặng |MộtPR/CI/merge/treeeq/deploy/runtime/assets |Đúngbản/từngcổng/receipts;không nhận output |PR774/CI44487050618/deploy44489322829/runtimef8932643/receipts closed |

## IMAGE-EDIT-CUSTOMER-CLEANUP-20261119 — Issue689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| IEC-RED | vừa |14physicalcases trước áp dụng |3protectedPASS11targetRED |[Phiên IEC](PHIEN-IMAGE-EDIT-CUSTOMER-COPY-20261119.md) |
| IEC-COPY | vừa |20rowVI/EN/ZH và bỏ khung dư |Không chữ kỹ thuật/ôtrống;customer giữ |Portable14PASS/source14PASS |
| IEC-FORM | nặng |Strictboolean/allstates/sourceempty/custom/bounds |Támfield/action/rights/escape/inputfrozen giữ |14physical/1776affected/12ChatPASS |
| IEC-NAV | vừa |Bốnmobilelinks mỗi view |48rows≥44px/minwidth262,tên/href/current/tabIndex0 |Native24view48PNG45owned0 |
| IEC-SCOPE | nặng |Exact22edits/3app148protected |Finiteoutside/golden/negative giữ,currentrenderer thật |Source14PASS/scopec4de6d42… |
| IEC-DELIVERY | nặng |OnePR/exactCI/merge/deploy/runtime/receipt |Đúng bản/từngcổng,không nhận ảnh cuối |PENDING |

## IMAGE-STUDIO-READ-FEEDBACK-20261122 — Issue #689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| ISRF-OUTCOME | nặng | Làm mới, lọc, xóa lọc, chuyển trang khi đọc thành công hoặc lỗi | Thành công chỉ khi dữ liệu sẵn sàng; danh sách rỗng không bị coi là lỗi | [Phiên kiểm tra](PHIEN-IMAGE-STUDIO-READ-FEEDBACK-20261122.md) |
| ISRF-CURRENT | nặng | Đổi trang, đăng xuất, bắt đầu lượt mới trước khi lượt cũ trả về | Không hiển thị phản hồi của lượt cũ | Kiểm thử mã vật lý và tình huống chồng lượt |
| ISRF-VALIDATION | nặng | Bộ lọc đã lưu không hợp lệ khi lượt cũ đang chờ | Giữ lỗi cụ thể, lượt cũ không ghi đè hoặc báo thành công | Kiểm thử chồng lượt |
| ISRF-LOCALE | vừa | Chạy các hành động bằng Việt, Anh, Trung | Thông báo đúng ngôn ngữ | Kiểm thử từ điển và mã giao diện |
| ISRF-DELIVERY | nặng | Kiểm tra CI, bản merge, triển khai và giao diện sau đăng nhập | Từng cổng phải có bằng chứng riêng | CHƯA HOÀN TẤT |

## IMAGE-STUDIO-DETAIL-LOADING-20261122 — Issue #689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| ISDL-PENDING | nặng | Mở chi tiết từ danh sách hoặc bảng khác | Có trạng thái chờ đúng ngôn ngữ, không lộ nội dung bảng trước | [Phiên kiểm tra](PHIEN-IMAGE-STUDIO-DETAIL-LOADING-20261122.md) |
| ISDL-ACCESS | nặng | Mất quyền hoặc phiên thay đổi trong lượt vẽ | Giữ kiểm tra quyền, không đưa nội dung gõ từ phiên cũ sang phiên mới | 12 tình huống trình duyệt và kiểm tra nguồn |
| ISDL-FORMS | nặng | Gõ riêng trong sửa bảng, tạo và sửa hai phương án rồi cập nhật dữ liệu cùng phiên bản | Cả bốn biểu mẫu giữ đúng nội dung riêng | Trình duyệt thực với dữ liệu giả |
| ISDL-AMBIGUOUS | nặng | Hai phương án có cùng mã | Không khôi phục nội dung sang nhầm biểu mẫu | Hai ca trình duyệt và ca hồi quy |
| ISDL-OPTIONS | nặng | Lựa chọn bị xóa hoặc vô hiệu | Không thêm lại lựa chọn, không khôi phục lựa chọn vô hiệu | Sáu ca trình duyệt |
| ISDL-CONTRAST | vừa | Xem màn chờ ở sáng/tối, 375/1440 | Chữ chờ đọc rõ và không tràn | 36 màn, đo bốn mẫu màu |
| ISDL-SCOPE | nặng | Kiểm trang khác và nguồn ứng dụng | Không thêm xử lý bản nháp ở trang khác; đúng bốn thay đổi đã xét | Đối chiếu 20 lượt vẽ trang tổng quan |
| ISDL-DELIVERY | nặng | CI, merge, triển khai, bản thực tế và giao diện production | Có bằng chứng riêng cho từng cổng | ĐANG THỰC HIỆN |
| ISDL-OPEN | nặng | Lỗi đọc làm mất biểu mẫu, đổi phiên bản, rời trang | Giữ mở đến khi có thiết kế và kiểm chứng riêng | Chưa giải quyết trong đợt này |

## IMAGE-STUDIO-LOCALE-COPY-20261123 — Issue #689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| ISLC-META | vừa | Mở chi tiết Studio/Hub ở Việt/Anh/Trung | Hero/title/description/breadcrumb đúng ngôn ngữ | [Phiên kiểm tra](PHIEN-IMAGE-STUDIO-LOCALE-COPY-20261123.md) |
| ISLC-LIBRARY | vừa | Thư viện rỗng/có dữ liệu/lọc/tham chiếu không chọn được | 24 câu đúng, trạng thái thật và chuỗi khách giữ | Renderer/từ điển |
| ISLC-FIELDS | nặng | Xem và nhập chín trường phương án | Nhãn đúng locale, names/options/required/limits giữ | So sánh trường và Chrome |
| ISLC-SOURCE | nặng | So nguồn với BASE và thử thay đổi ngoài phạm vi | Đúng 32 record; inverse hữu hạn không che thay đổi khác | Contract/test nguồn |
| ISLC-PRESERVE | nặng | Gõ riêng trong bốn biểu mẫu rồi làm mới | Cơ chế giữ nội dung của PR797 vẫn hoạt động | Hai ca Chrome trường dài/lựa chọn |
| ISLC-CONTRAST | vừa | Tiêu đề thẻ chi tiết sáng/tối | 32/32 mẫu ≥4,5:1; hình học và màu tối giữ | Đo trình duyệt |
| ISLC-DELIVERY | nặng | CI/merge/deploy/runtime/assets | Từng cổng có bằng chứng riêng | ĐANG THỰC HIỆN |

## IMAGE-STUDIO-ROOT-METADATA-20261123 — Issue #689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| ISRM-META | vừa | Hai trang gốc, ba locale, ba trạng thái đọc | Title/description đúng ngôn ngữ | [Phiên kiểm tra](PHIEN-IMAGE-STUDIO-ROOT-METADATA-20261123.md) |
| ISRM-DATA | nặng | Xem tên khách giống nhãn UI và ký tự đặc biệt | Nội dung khách nguyên vẹn/escape; controls/options giữ | Renderer và Chrome |
| ISRM-DICT | vừa | Đọc từ điển và nhãn phân trang | Hai key thêm/bốn hàng đổi, cân bằng và khóa | Kiểm từ điển |
| ISRM-OTHER | nặng | Sáu route khác ở ba locale | Metadata không đổi | 18 đối chiếu |
| ISRM-CARDS | vừa | Thẻ liên kết hai không gian trên danh mục ảnh | Tiêu đề/mô tả mới đúng ba locale, controls giữ | Kiểm raw renderer độc lập và legacy markup |
| ISRM-SOURCE | nặng | So BASE+7record, chèn thay đổi ngoài phạm vi | Chỉ hai app files; projection hữu hạn không che thay đổi lạ | Source/pressure checks |
| ISRM-MOBILE | vừa | Xem375/1440 và nhập tên bảng | Không tràn/lỗi, nhập và giữ tên đúng | Chrome12 màn |
| ISRH-CONTRAST | vừa | Tiêu đề thẻ hai trang gốc375/1440 sáng/tối | 36/36 mẫu≥4,5:1; nền/hình học/màu tối giữ | Đo CSS nguồn vật lý |
| ISRM-DELIVERY | nặng | CI/merge/deploy/runtime/assets | Từng cổng có bằng chứng riêng | ĐANG THỰC HIỆN |

## IMAGE-STUDIO-VALIDATION-COPY-20261123 — Issue #689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| ISVC-VALID | nặng | Nhập hợp lệ và chuẩn hóa các payload ảnh |Giữ dữ liệu/kiểu/normalization, không gọi dịch hoặc sửa input |[Phiên kiểm tra](PHIEN-IMAGE-STUDIO-VALIDATION-COPY-20261123.md) |
| ISVC-ERROR | nặng | Nhập sai/thiếu ở line/body/reference/tags/board/direction/filter/Composer |Cùng điều kiện từ chối, câu đúng VI/EN/ZH và số theo locale |213ca nguồn vật lý |
| ISVC-LABEL | vừa |25nhãn tĩnh, nhãn khách lạ và thiếu I18n |Dịch chỉ nhãn tĩnh trong lỗi; nội dung khách/fallback giữ |Kiểm hàm vật lý |
| ISVC-LINK | nặng |Dán liên kết vào metadata và Composer chỉ nhập chữ |Bảo bỏ liên kết, không hứa chọn ảnh không có |Ba locale và Chrome |
| ISVC-DICT | vừa |Đọc catalogue hiện tại và lịch sử |Đúng51key thêm/khóa, mọi giá trị cũ giữ |Dictionary/inverse pressure |
| ISVC-SOURCE | nặng |So BASE+30record và thêm thay đổi lạ |Đúng2app files, inverse không che bytes lạ/thiếu/lặp |Source/pressure checks |
| ISVC-MOBILE | vừa |Nhập sai trên375/1440 Việt/Anh/Trung |Thông báo thấy được, không tràn, input giữ, không ghi/mạng |12màn Chrome |
| ISVC-DELIVERY | nặng |CI/merge/deploy/runtime/assets/receipt |Từng gate có bằng chứng riêng |PR800; CI45551291541; deploy45553790822; runtime a8cf0749; receipt689-7153868208; signed UI còn kiểm riêng |

## FREE-TOOLS-READABLE-COLORS-20261125 — Issue #689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| FT-RC-TOP | nặng | Mở Công cụ miễn phí ở 360/375/768/1440, sáng/tối | Chữ đầu trang đọc rõ; 640/640 mẫu ≥4,5:1, chữ/hình học/font giữ | [Phiên kiểm tra](PHIEN-FREE-TOOLS-READABLE-COLORS-20261125.md) |
| FT-RC-TABS | nặng | Hover, focus và chọn tab bằng bàn phím | Bốn trạng thái ở tám màn giữ tên/tab/selection; không tràn/lỗi | 32 trạng thái Chrome nguồn vật lý |
| FT-RC-KEYBOARD | nặng | Dùng phím mũi tên chuyển tab | Focus thật nhìn thấy, vòng 3px đạt ≥3:1 ở tám màn | Thấp nhất 11,7725:1; không sửa focus bổ sung |
| FT-RC-PANELS | nặng | Xem nội dung ban đầu của mười công cụ ở sáng/tối | 278/278 mẫu đang bật và đo được ≥4,5:1 | 20 màn; tám mẫu disabled giữ, bốn chưa kết luận là disabled |
| FT-RC-QR | nặng | Xem vỏ bản xem trước QR, không tạo mã | Nền/chữ bên ngoài rõ; nền trắng ảnh bên trong và thuật toán giữ | Source/comparator; không gọi tạo QR |
| FT-RC-CONTROLS | nặng | Đối chiếu input, lựa chọn và điều khiển bị vô hiệu | IDs/giá trị/chữ/hình học/độ mờ và hành động giữ nguyên | So baseline cùng ngữ cảnh và test nguồn |
| FT-RC-SOURCE | nặng | So nguồn với BASE và gây thiếu/lặp/thay đổi lạ trong dữ liệu kiểm | Đúng chín record/hai app files; inverse không che bytes lạ | Source/inverse pressure; nhóm ảnh hưởng 398 đạt |
| FT-RC-REGRESSION | nặng | Chạy các nhóm hồi quy đã khai báo | Không có lỗi mới; báo riêng quan sát và ca duy nhất, không cộng lặp | Node gộp 176 tệp/5.146 lượt/4.936 khóa duy nhất, 0 lỗi/bỏ qua; Python hai nhóm 9/142 đạt |
| FT-RC-DELIVERY | nặng | CI/merge/deploy/runtime/health/assets/receipt | Mỗi cổng có bằng chứng riêng; không nhận signed UI từ HTTP/asset | PR809; CI45662670051; deploy45667062174; runtime6ec003db; receipt689/7169893110 và PR809/7169894142 đọc lại; signed UI chưa kiểm |

## IMAGE-COMPOSER-NATIVE-LOCALE-20261126 — Issue #689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| ICNL-UI | nặng | Mở trang và kết quả bằng Việt/Anh/Trung | Chữ cố định đúng ngôn ngữ, không ô/cột dư; giữ bảy trường và 20 giá trị lựa chọn | [Phiên kiểm tra](PHIEN-IMAGE-COMPOSER-NATIVE-LOCALE-20261126.md), raw acceptance và renderer258 |
| ICNL-TEXT | nặng | Soạn ba mục tiêu, phong cách gợi ý/riêng, đầu ra VI/EN | Câu Việt được dịch; EN bằng BASE; nội dung khách/tên riêng giữ nguyên | Builder thật26 tổ hợp, fixture gắn source hash |
| ICNL-RECEIPT | nặng | Chạy biên nhận qua integration, bootstrap và renderer | Biên nhận hợp lệ còn hiển thị; sai whitelist/facts vẫn bị từ chối | Portal150, pipeline13; không ghi production |
| ICNL-FEEDBACK | nặng | Chạy các nhánh chờ/lỗi/cũ/chưa xác nhận/thành công | 15 nhánh × ba locale đúng phản hồi; không báo thành công nhầm | 45 nhánh hành động thực |
| ICNL-NOTE | nặng | Dựng ghi chú mới từ 26 kết quả và bốn lựa chọn | Nhãn theo ngôn ngữ mô tả; giữ nội dung, tags/index; không sửa note cũ | 110 ca formatter, không DB/mạng |
| ICNL-GOAL | nặng | Chọn Mục tiêu riêng, gõ, đổi mục tiêu rồi mở lại | Ẩn thì disabled/not required/không FormData; mở lại giữ giá trị và required | 24 view trống của matrix48, helper thật |
| ICNL-READABLE | nặng | Xem 360/375/768/1440 sáng/tối ba ngôn ngữ; đi Tab | Chữ/placeholder ≥4,5:1; focus ≥3:1, dày2px; ô nhập16px và cao≥44px | Matrix48: 2.112 mẫu đang bật; 0 lỗi/request ngoài/tràn |
| ICNL-PROTECTED | nặng | So source/inverse và sáu route khác ở ba locale | Đúng39+14record/năm source; giữ byte/key lạ và controls ngoài Composer | Raw/history19; other-routes18; nhóm Python lịch sử18 |
| ICNL-HTTP | nặng | Chạy API contracts trên SQLite QA tạm tại CI Ubuntu | Auth/CSRF/ownership/idempotency/không persistence ngoài hợp đồng đạt | Local300s/0completed chưa PASS; gate Ubuntu tám phút bắt buộc |
| ICNL-DELIVERY | nặng | CI đúng HEAD → merge/tree → deploy/runtime/health/assets/receipt | Mỗi cổng có bằng chứng riêng, không nhận signed UI từ asset | PR811; CI45762823823/API10pass; deploy45765839822; runtime1a57e621; receipt689/7184206269 vàPR811/7184206373 đọc lại |

## UI-NATIVE-LABEL-RECOVERY-20261126 — Issue #689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| NLR-IDENTITY | nặng | Mở header/dashboard với tên trống và tên thật ở ba locale | Không lấy câu trạng thái kỹ thuật làm tên; tên thật/escape giữ | [Phiên kiểm tra](PHIEN-NATIVE-LABEL-RECOVERY-20261126.md),actualrenderer |
| NLR-RANGE | nặng | Xem nhãn truy cập slider ở TTS và giọng đã lưu | Việt/Anh/Trung đúng;0–200,bước10,100mặc định,một payloadfield giữ | Sáu actualrenderer cases |
| NLR-BANNER | nặng | Mở SubDub ba locale | 13nhãn/39giá trị native,3bước,không chữ Việt cố định ởEN/ZH | Actuali18nVM3case |
| NLR-DOWNLOAD | nặng | Kiểm link tải hiện có và link Store cũ | Chỉ bỏ Store301homepage;ZIP download200/CRC/manifest vàfilename giữ | GET chỉ đọc,không cài/chạy |
| NLR-READABLE | nặng | Xem375/1440 sáng/tối ba locale | Chữ≥4,5:1,focus≥3:1,vùng bấm≥44px;không tràn/lỗi/requestngoài | 12view/168samples,min5,4733 |
| NLR-GUIDE | vừa | Tab đến Hướng dẫn cài đặt rồi Enter | Details đóng ban đầu,mở bằng phím,focus rõ;không submit/download | Browser12view,native details |
| NLR-PROTECTED | nặng | So nguồn và các test guard/draft/ARIA SubDub | Đúng8+2record/3source,oldpins/assertions/unknownbytes giữ | Raw/history9;affected83/recovery56;Python16 |
| NLR-DELIVERY | nặng | CI exactHEAD→merge/tree→deploy/runtime/assets/receipt | Từng bằng chứng riêng;không nhận signed UI từHTTP/asset | PR812;CI45801754797/deploy45805852583;runtimeccf824a1;receipt689/7190141777 vàPR812/7190142542 đọc lại; signedUI chưa kiểm |

## CATALOGUE-VIDEO-NATIVE-20261126 — Issue #689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| CVN-A | nặng | Mở chín mục quy trình/kịch bản bằngVI/EN/ZH | Đúng tên/mô tả đã duyệt,không thuật ngữ triển khai | [Phiên kiểm tra](PHIEN-CATALOGUE-VIDEO-NATIVE-20261126.md),87rendererchecks |
| CVN-B | nặng | Mở chín mục ý tưởng/tham khảo/tạo video | Không cam kết từ gợi ý mơ hồ;giữ giới hạn tham khảo | Frozen162values/R2delta35 |
| CVN-C | nặng | Mở chín mục công cụ/điều phối | Không gán planning-only khi chưa được chứng minh;MP4/WebM đúng nghĩa | Actualrenderer vàreview gộp |
| CVN-INVENTORY | nặng | Kiểm danh sách vàchuyển ngôn ngữ | Đúng135=108+27,108oldcopy/3locale giữ nguyên,không keythừa/lặp | Strictinventorytest+rawsourcepin |
| CVN-STATE | nặng | Tìm bằng chữ native/từ gốc,key;clear;Tab;đối chiếu trạng thái | href/key/route/input/states giữ;khóa lạ giữ chữ nguồn | 3statesmỗi thẻ,3unknowncases;browser12view |
| CVN-READABLE | nặng | Xem375/1440 sáng/tối ba locale | Text≥4,5/focus≥3,target44;đúngbodyclass/normalizer/customerShell | 12view5220samples,min5,0856;0error/overflow/external/unknown |
| CVN-PROTECTED | nặng | So fullsource vớiBASE và9records | Mộtappfile,renderer/CSS/auth/API/Bot/tiền/data/motion giữ | Sourcehash8680e808;97+31Node/9Python;không cộng lượt trùng |
| CVN-HISTORY | nặng | Đảo exact9records qua QA entry; thử thiếu/sai/lặp/tách/đảo vàbyte lạ | Giữ151pins/fixture cũ/rawacceptance;OLDpass,unknownbytesgiữ,malformedfail | RED8=6fail/2pass;GREEN34direct+216consumer,finalpressure8pass không cộng trùng;Issue689/7191526718 |
| CVN-DELIVERY | nặng | CI→merge/tree→Webdeploy/runtime/assets/receipt | Từng gate độc lập,kiểm thêmbundlecopy nhẹ;không nhận signedUI từassets | PR813CI45817536627haiSUCCESS;deploy45821431028/runtime de870867/tree/14assetskhớp;receipt689/7192334539 vàPR813/7192334547readbackexact;signedUI chưa kiểm |

## CATALOGUE-DESCRIPTIONS108-20261126 — Issue #689

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| D108-COPY-A | nặng | Đọc36mục nhómA bằngVI/EN/ZH | Câu khách hàng đúngnghĩa/khôngnarrativekỹthuật | 3R1/3R2/324reviewedvalues,rawrenderer |
| D108-COPY-B | nặng | Đọc36mục nhómB | Khôngtựhứaoutput/khảdụng/tảitệp | Fixtuređóngtrướcappedit;32exactR2delta |
| D108-COPY-C | nặng | Đọc36mục nhómC | Giữgiớihạnthực;khôngđổi title/key/route | 322changed/2held |
| D108-STATE | nặng | Baengine/readinessstatesmỗithẻ,tìmchữmới/từgốc | Input/href/key/route/state/searchgiữ | 329newrawcases/unknownfallback |
| D108-INVENTORY | nặng | So135thẻ/3locale | 405title và81Videoentries giữ | Rawfixture/record comparison |
| D108-HISTORY | nặng | Thiếu/sai/lặp/tách/đảorecord,OLD/unknownbytes | Finite322inverse/boundlocale;151pins/fixturesgiữ | RED8=7fail/1pass;recovery112/source233 |
| D108-READABLE | nặng | 12viewVIENZH/sángtối375/1440 | Text≥4,5/focus≥3,target44,0overflow/error/external | Browser5220samples,min5,0856/focus5,8601 |
| D108-PROTECTED | nặng | SoBASE+exactrecords,source/provenance | Mộtappfile;auth/API/Bot/tiền/data/CSS/motionheld | Afterhash6ca65ab5…c74b1a6;QA2/2recovery |
| D108-DELIVERY | nặng | ExactCI→merge/tree→Webdeploy→runtime/assets/receipt | Từnggateđộc lập;khôngclaimsignedUI từassets | CHƯA PUSH/PHÁT HÀNH |

## RT-STOP-DIAGNOSTICS / RT-EXPORT-MULTIWORKER — Issue #675

Nguồn case và evidence: [phiên kiểm thử riêng](PHIEN-RT-EXPORT-MULTIWORKER-20261203.md).

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| RTEXP-CACHE | nặng | Persist cue thật trên SQLite QA, cache cũ ở 5 trạng thái | SRT/VTT giữ đủ cue DB | 5 behavioral cases |
| RTEXP-PARTIAL | nặng | Cache chỉ có cue đầu, DB có cue sau | Không mất cue sau | Behavioral test |
| RTEXP-ACTIVE | nặng | Active RAM có committed cue mới hơn DB | Cue mới giữ; object/state/ingress/counters không đổi | Behavioral preservation |
| RTEXP-OWNER | chặn-bán-hàng | Request khác owner, cả cache/DB owner conflict | 403, không lộ transcript | 2 owner cases |
| RTEXP-READONLY | nặng | Export chỉ từ DB, hoặc row vắng/DB lỗi | Không ghi registry; fallback cache đúng khi có | 3 fallback/side-effect cases |
| RTEXP-HISTORY | nặng | Đảo đúng block sửa, thử xóa/lặp/sai predicate/owner/query/state/marker | Nguồn ngoài export bằng BASE, pin cũ giữ | Python8 + Node8 history cases |
| RTEXP-DELIVERY | nặng | CI exact-head → merge/tree → Web-only deploy/runtime | Không đưa Bot/worker/engine delta lên | CHƯA TRIỂN KHAI |
| RTEXP-LIVE | nặng | Đọc export chính chủ nhiều lần sau deploy, parse artifacts thật | SRT/VTT cùng cue/timeline, không provider retry | CHƯA KIỂM |

## RT-CAPTURE-SIGNAL-20261204 — Issue #675

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| RTSIG-PCM | nặng | Chạy IIFE thật với PCM 0/16383/1 | Số mẫu, RMS, peak đúng; packet 6404 byte nguyên vẹn | 4 actual-client cases |
| RTSIG-STATE | nặng | Chưa callback, track muted/disabled/ended, context suspended, mẫu cũ | Trạng thái thật; không gọi đó là speech/translation | 6 actual-client cases |
| RTSIG-STOP | nặng | Stop, timer cũ, socket mở muộn, phiên kế tiếp | Không timer/graph thừa hoặc ghi đè phiên mới | 3 actual-client cases |
| RTSIG-OPTIONAL | nặng | Làm render diagnostic lỗi, nhận ACK | Packet vẫn gửi; ACK chỉ nói đã nhận | 2 assertions in focused cases |
| RTSIG-UI | vừa | Oscillator qua WebAudio thật ở 390/1280 | 0→nonzero, Stop, không tràn/lỗi/request ngoài | [Phiên kiểm tra](PHIEN-RT-CAPTURE-SIGNAL-20261204.md) |
| RTSIG-DELIVERY | nặng | Exact-head CI/merge/tree/Web-only deploy/runtime | Chỉ phạm vi client đã duyệt | PENDING |
| RTSIG-LIVE | nặng | Kiểm nguồn audio thật trước retry provider | Chứng minh mẫu nguồn/context/track; không tự nhận full LIVE | PENDING |

## RT-EXTENSION-PLAYBACK-20261204 — Issue675

Phiên nguồn: [RT-EXTENSION-PLAYBACK](PHIEN-RT-EXTENSION-PLAYBACK-20261204.md).

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| RTPLAY-MUTE | nặng | Mute khi decode pending/đang phát/đã xếp lịch | Không audio cũ phát sau mute/unmute | Focused4behavioral cases, realDSP2mute cases |
| RTPLAY-STOP | nặng | Stop force/failure, successor, stale ended | Không tiếng cũ; failedStop vẫn failure | FocusedStop/context cases |
| RTPLAY-SOCKET | nặng | Oldsocket TTS/ACK rồi currentACK | Không tác động phiên kế; currentACK giữ | ReviewRED rồi regression |
| RTPLAY-ORDER | nặng | Decode2xongtrước1; decoder throw | Phát theo arrival; lỗi không duck giả | Focusedorder/error cases |
| RTPLAY-PROTECTED | chặn-bán-hàng | PCM/replay/ACK/Stop authority/ZIP | Bảy helper exact,9archiveentries exact | Scope comparator/legacy executable suite |
| RTPLAY-DELIVERY | nặng | CI→merge/tree→Webonly→archive hash | Bằng chứng từng gate | PENDING |
| RTPLAY-LIVE | nặng | Extension đã cài, audio thật và controls | Output/nghe/latency/receipts riêng | NOT_RUN |

## RT-AUDIO-CLARITY — auth-read status05/12, Issue675

Phiên nguồn: [RT-AUTH-READ-STATUS](PHIEN-RT-AUTH-READ-STATUS-20261205.md).
Sửa case tại bảng nguồn này trước; không tạo checklist sản phẩm cạnh tranh.

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| RTAR-TRANSIENT | nặng | 503cold/warm,networkcold/warm,429,JSONparseerror | Báo chưa kiểm tra được,không login/capture/session;Start dùng lại | 6ca actualIIFE |
| RTAR-REJECTION | chặn-bán-hàng | 401/403 và signedoutbootstrap sau lỗi | Giữ login/thẩm quyền;bootstrap không gọi lạiauth | 3ca actualIIFE |
| RTAR-WALLET | nặng | Auth200 rồi riêngwalletnetworkfail | Báo số dư chưa biết,không nhầm login | 1ca actualIIFE |
| RTAR-RETRY | nặng | Sau503/network,Start tiếp theo với auth hợp lệ | CùngVM,khôngreload;đến fakecapture1lần/session0 | 2ca actualIIFE |
| RTAR-SHAPE | nặng | Auth200 JSONnull/thiếuaccount | Giữ unknown,không login/capture/session | 2ca actualIIFE |
| RTAR-DELIVERY | nặng | Exact-headCI rồi gate runtime riêng | Không ngắt phiên đang chờ;không nhận unit là LIVE | PENDING |

## RT-AUDIO-CLARITY — latency trace05/12, Issue675

Phiên nguồn: [RT-LATENCY-TRACE](PHIEN-RT-LATENCY-TRACE-20261205.md).

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng |
|---|---|---|---|---|
| RTLAT-DEFAULT | nặng | Không query hoặc query khác1 | Không collector/log, packet/playback giữ | actual-IIFE/default gate |
| RTLAT-CLOCK | nặng | Clock literal, send/receive/decode/schedule | Phân biệt từng mốc, không giả E2E/audible | helper+IIFE13cases |
| RTLAT-BOUNDS | nặng | Vượt512stamp/128row/180s, nonfinite/overflow | Bộ nhớ hữu hạn, publish1lần, lỗi đo không ảnh hưởng | helper numeric/boundary cases |
| RTLAT-PRIVACY | chặn-bán-hàng | Event có ID/text/audio/token/URL fixture | JSON chỉ allowlist numeric/kind/reason | helper+IIFE leakage assertions |
| RTLAT-OLD | nặng | Stop rồi oldsocket/decode và Start mới | Không nhiễm collector phiên kế | actual-IIFE isolation case |
| RTLAT-PROTECTED | chặn-bán-hàng | Strip đúng hook/helper, hồi quy client | SourceBASE exact, routes/engine/auth/ví không đổi | comparator+99clientpass |
| RTLAT-DELIVERY | nặng | CI→merge/tree→Web-only→runtime | Exact-source, capture-idle, không Bot/worker delta | PENDING |
| RTLAT-LIVE | nặng | Một lượt video visible, timing bật, Stop đúng trần | Trace thật; chọn khâu chậm, không nhận hết trễ | PENDING |

## ADMIN-CUSTOMER-LOCALE-5B — ngôn ngữ và danh sách khách hàng

Phiên nguồn: [ADMIN-CUSTOMER-LOCALE-5B](PHIEN-ADMIN-CUSTOMER-LOCALE-5B-20261210.md).
Tracker duy nhất: Issue #689; không tạo thẻ hoặc checklist sản phẩm trùng.
Mốc nguồn bắt đầu: `bf23f517bf8010f868a49b5581174c6be7c9ec68`.
Sửa case tại bảng nguồn này trước; local đạt không thay bằng chứng phát hành.

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng/trạng thái |
|---|---|---|---|---|
| AD5B-LOCALE | nặng | Đổi VI/EN/ZH trên list/detail/loading/empty/error | Chữ cố định đúng ngôn ngữ; dữ liệu khách/lỗi tùy ý không bị dịch | Module6 + flow6 Node; renderer60 và mounted61 đã đo trước hero-final |
| AD5B-DATA | chặn-bán-hàng | Đọc dữ liệu và render tên/email/ID/nhãn tùy ý chứa HTML | Raw data giữ nguyên; escape; data-role/type và validator không đổi | Module6, API/360+module33Python; fixture25 exactBASE |
| AD5B-ENTRY | chặn-bán-hàng | Đăng nhập QA khi bridge không sẵn sàng; list→detail | Có hàng dữ liệu thật, detail đúng ID; không đứng loading hay gọi hai hydrator | RED15s→GREEN;finalnative12/24PNG;6darkdetailđãđoactualtheme |
| AD5B-MODALS | chặn-bán-hàng | Mở/đóng hộp tạo và hộp khóa đúng khách, không submit | Hộp xuất hiện/đóng thật; form đúng accountId; focus reason nằm trong hộp | Native12tổ hợp; không có production writes |
| AD5B-STALE | chặn-bán-hàng | Đổi route/phiên hoặc có lượt tải mới trước phản hồi CRM | Không merge dữ liệu cũ; reset đóng hộp; modal không nhắm khách trước | Currentness5Node GREEN; inverse app trongRAM làm5ca RED |
| AD5B-ROLE | nặng | Fixed “Vai trò khác” trong EN/ZH, nhãn tùy ý chứa HTML | Other role/其他角色; raw role_label vẫn nguyên; nhãn tùy ý escape | Module6Node; inverse mapping làm đúng1ca RED |
| AD5B-SCOPE | chặn-bán-hàng | Native và noncustomer/invalid/missingpath, có/không3rawcustomerfields | Noncustomer toànJSON/ownkeys khớp original5aBASE;nativegiữđúng3trường;không sửaoldtest | CIđầufail246;R2newRED1→GREEN2;oldcomposer506/506GREEN;native12GREEN |
| AD5B-LAYOUT | nặng | List/detail/create/ban/unban ở390/1440, sáng/tối,3ngôn ngữ | Không tràn; input mobile≥16px; nhãn/ID không lỗi; Tab hoạt động | Mounted61view0targetfailure;2keyboardcase. Shell không chứng minh actualclose; native kiểm riêng |
| AD5B-HERO | vừa | Xem dòng đầu trang list và fallback trong3ngôn ngữ | Không còn ADMIN ERP; không sửa hero dùng chung | HeroRED1→GREEN1;finalnative12list/detailđúngsection |
| AD5B-CI | nặng | Chạy bộ kiểm mới trong pipeline giữ nguyên172lệnh/4job | Bước5b bắt buộc; không skip; gate cũ vẫn bắt đổi command | Partition6Node; remove/skipnewstep hoặc đổioldcommand đềuRED;9Node/2Pyfileđãđăngký sauR2 |
| AD5B-RELEASE | chặn-bán-hàng | ExactHEAD→PR→CI/artifacts→merge→VPS→đọc giao diện | Nguồn/runtime/assets khớp; dịch vụactive; scopedlive có chứng cứ riêng | PR881/runtimead6bccf3,CI48656848492+48665348183/4job,deploy48665624099; signedproductionAC7 NOT_TESTED giữstep6; Issue689/7594600750 |

## OFFLINE-PWA-CONTINUITY-5C — mất mạng và quay lại đúng trang

Phiên nguồn: [OFFLINE-PWA-CONTINUITY-5C](PHIEN-OFFLINE-PWA-5C-20261211.md).
Tracker duy nhấtIssue689; BASE`ad6bccf3`; sửa case ở nguồn này trước.
Nativeonlinepage là fixturelocalhost; không thay bằng chứngsigned/LIVE.
PR882 đã phát hành; receiptIssue689/comment7620347008. Publicnotice UI
đã kiểm riêng; fullproductionoffline vẫn BLOCKED_FLAG_FALSE, không tick
từ direct-notice/hash/CI hoặc ảnh lịch sử.

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng/trạng thái |
|---|---|---|---|---|
| OF5C01 | nặng | URLvi/en/zh khác browser | Ngôn ngữ URL hợp lệ được ưu tiên | ActualsourceVM/native; LOCAL_PASS |
| OF5C02 | nặng | Không hỗ trợ/thiếu lang, browser hoặc URLglobal | Browserbase/vi fallback, không throw |33literal matrix+legacy; LOCAL_PASS |
| OF5C03 | nặng | Login/register/next/hash/duplicatequery; thử lạionline | Giữpubliccontext/opaque next, chỉđổilang | DOM/nativeclick đúngroute; LOCAL_PASS; productionoffline BLOCKED_FLAG_FALSE |
| OF5C04 | chặn-bán-hàng | Private/API/pathlookalike/malformed/crossorigin | Retryexact/welcome, khôngexternal/privatehref | Negativematrix/nativefailure; LOCAL_PASS |
| OF5C05 | chặn-bán-hàng | Mount/click khistorage/network/history bị chặn | Không gọi/lưu/đổi history | Throwingsentinels/unchangedcache; LOCAL_PASS |
| OF5C06 | chặn-bán-hàng | Installedworker/onlineprobe rồi offline |17publicentries,private/API/POST khôngcached/failoffline | NativeChromeLOCAL_PASS; production BLOCKED_FLAG_FALSE |
| OF5C07 | nặng |2tabA,registerB,đónglầnlượt,otherappcache | Bwaiting đến tabcuốiđóng; xóaA,giữB+other | NativeChromeLOCAL_PASS; production BLOCKED_FLAG_FALSE |
| OF5C08 | nặng | VI/EN/ZH×390/1440,Space/Tab/Enter |0overflow/error,44px,contrast>=4.5,pressedđúng | Local6PNG+publicnotice6PNG/4checkpoint;5,4732500812:1; NOTICE_UI_PASS_ONLY |
| OF5C09 | chặn-bán-hàng | ExactHEADCI/artifacts/merge/Webdeploy/runtime/publiclive | Mỗi cấp có bằng chứng riêng | PR882/318c29a9;PRCI48770825445+mainCI48779674694 SUCCESS4/4;deploy48779736077;474currentPNG/96historical;public3hash/noticePASS;fullproductionofflineBLOCKED |

## PUBLIC-LEGAL-PRIVACY-LOCALE-6A — ngôn ngữ trang thông tin công khai

Phiên nguồn: [PUBLIC-LEGAL-PRIVACY-LOCALE-6A](PHIEN-PUBLIC-LEGAL-PRIVACY-LOCALE-6A-20261211.md).
BASE1901dcc5;trackerIssue689/7622443211. Chỉlocaleonline của2route;
không đổi nội dung pháp lý,auth/quyền/route/API/PWA/ENV/provider/tiền/data.

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng/trạng thái |
|---|---|---|---|---|
|PL6A-ROUTE|nặng|Legal/privacy×10queryliteral|Vi/en/zhđúng;invalid/missing→vi,nextkhôngthựcthi|20actualsourcecases;BASE8localeRED→GREEN|
|PL6A-CONTROL|nặng|Welcome/recovery×cùng10query|Khôngđổilocale/quyền,khôngđọcsession|20controlcasesPASS|
|PL6A-SCOPE|chặn-bán-hàng|SoASThandler/helpervàexactproposal|Ngoàinhánhmớibyte/ASTgiữ;2deltaapp.py|2comparatorPASS;handlerBASEmissingbranchRED|
|PL6A-HISTORY|chặn-bán-hàng|Leaf2record/hook5b/negative/composition/old151pins|Oldfixture/assertion/FAILidentitynguyên|Node32/Py65/DocumentConvert33GREENsauhookR1A|
|PL6A-CI|nặng|Remove/skip/saiNode/saiPythonstepmới trongRAM|Mỗi biến thểbịtừchối,172lệnhcũ/4jobgiữ|Partition6PASS;4mutantseach5P1F/exit1|
|PL6A-NATIVE|nặng|2route×3locale×2theme×390/1440,reload/fallback/keyboard|Chữ/heading/title/langđúng,khôngtràn/lỗitrang|R1BsmokePASS→24view/6checkpoint/keyboardPASS;6PNGdecode;0error/overflow;facadekhôngthayfullASGI/signed/offlineproof|
|PL6A-RELEASE|chặn-bán-hàng|Exactsource/CI/artefact/merge/Webdeploy/runtime/publicUI|Mỗicấpbằngchứngriêng;khôngHTTP/hashthayUI|PR884/PRCI48812412292+mainCI48822330815SUCCESS4job/deploy48822659044/runtimea61b/15hash/REAL84view7checkpoint6PNG;WHOLE_GOAL_OPEN|

## SHELL-METADATA-NATURAL-COPY-6C1 — tiêu đề và mô tả tự nhiên

Phiên nguồn: [TESTER-6C1-20261212](PHIEN-SHELL-METADATA-6C1-20261212.md).
BASEfb60c059;Issue689. Sửa case ở nguồn này trước;không coi local làLIVE.

| Case | Mức | Thao tác | Điều kiện đạt | Bằng chứng/trạng thái |
|---|---|---|---|---|
|SM6C-01|nặng|Rà90leaf/title/meta/bootstrapVI/EN/ZH|Authorityexact,locale/escapingđúng;ngoài90leafASTgiữ|Current427PASSsauRED407F20P|
|SM6C-02|nặng|Generic title cũ/mới vàtitle riêng|Giữpage.title khigeneric,không che tên trang|ActualNodeVM+BASEone-literalPASS|
|SM6C-03|nặng|Physical/fallbackvàwholeHTMLcontrols|Chỉmetadata/commentJSONxác định thay;byte khác giữ|44unit+21legacyshellPASS|
|SM6C-04|chặn-bán-hàng|Historypin/partial/duplicate/outsidebyte/EOL|Oldpin/fixture/assertions nguyên,delta lạ không bị che|NewNode5/Py5;6BNode6/Py6;28file590casePASS0FAIL,18resumecommandexit0;initialtimeoutkhôngfullcommandPASS|
|SM6C-05|nặng|17selector regressionvớiarchiveBASE|Phânloại đúng từngID,khônggiảfullPASS|BASEvàbranch133P22F/cùng22ID/NEW0|
|SM6C-06|nặng|CImandatoryvà172command cũ|8tailgate/exactrun,4job/dependency/permissionsgiữ|Partition6/6PASS;remoteCIchưa chạy|
|SM6C-07|nặng|Tester/provenance/prepushdoc|Nguồn fingerprintđúng,hồsơkhônggiấu gate cònmở|TesterđộclậpNO_NEW_P0_P1_P2;sourceprovenance/prepushcònmở|
|SM6C-08|chặn-bán-hàng|Merge→deploy→runtime→outputthật|Bằngchứngriêng từngcấp,đúngphiên/quyền|NOT_RUN_FOR_6C1;WHOLE_GOAL_OPEN|
