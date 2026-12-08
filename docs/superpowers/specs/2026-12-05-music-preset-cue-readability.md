# Music/SFX — nhãn chọn mẫu đọc rõ

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=MUSIC-PLANNING-CUE-READABILITY-07B1
BASE_SHA=f641378bb6b143866d5bba6f7e8cfe0b549abc68
BRANCH=codex/music-preset-readability-20261205
TRACKER=Issue689/comment7431224773; STATUS=ACCEPTED_SCOPED_VI_LIVE
DEPENDENCY=Voice06D2 đã phát hành PR866/runtimef641, scopedVI4/4

Đã phát hành PR867, CI47504682424/474PNG đạt; Webdeploy47508562821,
runtime3cbbf38c đúngtestedtree; scopedVI8/8/40cue/40selection/
8keyboard đạt. Receipt:
`docs/reports/music-preset-readability-release-20261205.md`.
Các phụ lục CI bên dưới giữ lịch sử, không phải trạng thái chờ hiện tại.

## Kết quả cần đạt

Năm nhãn chọn mẫu trên từng trang Hướng âm nhạc và Gợi ý hiệu ứng âm
thanh đủ lớn, rõ trên cả nền sáng và tối, vẫn giữ điểm nhấn màu hiện có.
Không thay chức năng, nội dung, bố cục, lựa chọn hoặc hiệu ứng.

Owner: “trọng tâm là xử lý giao diện đẹp mắt dễ dùng, chức năng hoạt
động được, hiệu ứng đẹp mắt nhẹ nhàng”.

RED native đã đo: Music8px, SFX11px; dark foreground rgb(13,148,136),
nền opaque color(srgb0.0431373 0.23098 0.252157),
contrast3.2751320097044014:1. Có đủ5mẫu mỗi trang; không nhầm với3kết quả.
Đây là lỗi đọc rõ, không phải yêu cầu redesign hoặc tạo âm thanh.

## Phạm vi và thiết kế tối thiểu

Ứng dụng chỉ `static/portal/portal-theme.css`: giữ nguyên rule nhóm
hiện có, thêm ngay sau nó đúng một rule:

```css
:root .portal-page.portal-music-directions .portal-music-directions-preset-cue,
:root .portal-page.portal-sfx-cue-sheet .portal-sfx-cue-sheet-preset-cue {
  color: var(--portal-ink);
  font-size: 12px;
}
```

Specificity[0,4,0] vượt rule nhóm[0,3,1]. Token kế thừa theo theme;
không thêm màu hex, !important hoặc sửa token toàn cục. Nền, border,
spacing, grid, padding, weight, line-height, letter-spacing và transition
giữ nguyên. Không ẩn nhãn, không unhide các ghi chú đang ẩn.

Test chỉ append một test22nonblank trong
`tests/music-sfx-presentation-layout.test.mjs`; mọi test/assertion cũ
giữ nguyên. Test mới là cổng wiring/phạm vi, không thay đo màu thực.
Đã thực thi candidate exact trong RAM trên cùng tree:
53tests/52pass/1RED vì thiếu override,268.1208ms. Không lỗi dựng test.
Đổi từ HEAD3c sang squashf641 không đổi hai tệp liên quan; không chạy
lại cùng RED chỉ để mất thêm thời gian.

Antigravity4ExtraHigh/xhigh đã trả hai proposal R1 độc lập trong capsule,
Root đã review một lần; OLDunique, app/test không chồng lấn.
Không tự viết mã ứng dụng; chuyển nguyên proposal bằng apply_patch.
HANDOFF_ROUND=1; SAME_DEFECT_FAILED_HANDOFFS=0.

## Acceptance và bằng chứng

- AC01: 2route×VI/EN/ZH×sáng/tối×390/1280=24tổ hợp;120nhãn
  có font≥12px và contrast≥4.5:1, đo computed foreground/background.
  Không dùng màu token dự đoán để nhận PASS.
- AC02: đủ5mẫu/route, ID/value/thứ tự nguyên; chọn bằng chuột/bàn
  phím cập nhật trạng thái chọn đúng, không tự gửi biểu mẫu.
- AC03: không tràn ngang, ô nhập mobile16px, focus nhìn thấy; nền/
  border/sibling metadata và motion không đổi. So source và native
  baseline/branch đúng phạm vi.
- AC04: test mới GREEN cùng regression Music/SFX và CSS liên quan;
  không sửa assertion/hash/BASE/fixture cũ để làm xanh.
- AC05: review/tài liệu hiện tại/đối chiếu chức năng gốc/phiên Tester/
  metadata/provenance trước push. Một PR, CI đúng HEAD,474ảnh hiện hành,
  merge exact tree, Web-only deploy/runtime/assets và scopedLIVE.

## Checklist theo thứ tự

- [x] Dependency đã có bằng chứng merge/deploy/scopedLIVE; cùng Issue689.
- [x] Source/token/specificity và RED đã xác định; hai proposal review.
- [x] Contract/checklist Issue689/comment7431224773 readbackEXACT4219chars.
- [x] Exact test/app;54Node+42Noderelated/13Pythonđạt,0lỗi.
- [x] Native24tổhợp/120nhãn12px,contrast10,97698/11,68802;120selection,
 24keyboard/nooverflow/logs0. HostSTOPexit0/blocked{}/0compose.
 ReviewđộclậpnoCritical/Important;minorhashLF/CRLFđãghi cảhai.
- [x] Review ứng dụng, ba phần trước push, metadata/provenance lần đầu đạt;
  đã push0afa và mở mộtPR867. Không nhận initialCI47477428831FAIL là đạt.
- [x] Amendment4tệp: scopepressureJS/Py và downstreamCSSđạt; cập nhật
  báo cáo/metadata/provenance rồi push lại đúngPR867.
- [x] CIHEADmới/ảnh/merge/Webdeploy/scopedLIVE/receipt đọc lại.

## Phụ lục CI47477428831 — trước sửa lịch sử

CIđúngHEAD0afaterminalFAIL:partitiona3lỗitrongauth-toggle-contrast-
history.test.mjs(physicalreconstruction/unknownbytesLFvàCRLF),
partitionb1lỗitrongimage-composer-native-locale.test.mjs(CSSoldhash).
Đây là phép so nguồn lịch sử đọc CSSmới mà chưa đảo đúng delta07B1,
khôngphải lỗi hiểnthị/native hoặc quyền/auth ứngdụng. Không đổi CSS,
testexpectation/hash/BASE/fixture hoặc bỏ gate để làm xanh.

Scopeamendmentđúng4tệp test-only:
`tests/helpers/auth-toggle-contrast-historical.mjs`,
`tests/helpers/auth_toggle_contrast_historical.py`,
`tests/auth-toggle-contrast-history.test.mjs`,
`tests/test_auth_toggle_contrast_historical.py`.
Hai helper thêm finiteinverse chỉ đảo block07B1 cùng fullgroupanchor;
gọi trước logic cũ, giữ signature/typeguard/fixturepin. Hai rawreader
preprocesschỉdelta07B1 trước assertion cũ, giữ toàn bộ expected cũ;
thêm pressurecases cho identity/EOL/duplicate/partial/changed/detached.
Không thêm appcode, importcycle, genericstripper hoặc thay dữ liệu test.

Impactscan `git grep -n -E
'authToggleContrastHistoricalSource|auth_toggle_contrast_historical_source'
-- tests`:6files/8occurrences. DefinitionsJS43/Py48;directreadersJS5/
Py8;document-translation-copy-historical.mjs7/37 vàPython8/37 là
consumers dùngchung, khôngsửahai consumer ấy. API cũ khôngđổi.
DownstreamImageComposerđãchohashFAILnênphảichạy lại đúngconsumer
vànhómCSSoldhistorysautíchhợp;không dùngnativePASSđểbỏ qua.

Workerhai capsuleJS/Pyđộc lập, chỉđềxuất trong artifact;Roottích hợp
tuần tự. CùngSPEC07B1,đâylà thiếu trace củaRoottrướcpush,khôngCODEfail
củaworkerapp. HANDOFF_ROUNDhistory=1,SAME_DEFECT_FAILED_HANDOFFS=0.
CIrunfailedgiữlịch sử,khôngrerun cùngsource;chỉpushsaukhihelper/
pressure/downstream đạt,provenancerefresh đúngsource mới.

### History R2 — khóa phạm vi CSS, không đổi giao diện

R1 chuyển exact7records vào4tệp. JS71/71đạt5883,5812ms;Python85đạt/
1fail13,06s:case`@media(max-width:700px){A+B}`khôngnémAssertionError.
DirectJSprobe cùngcasecũngREDexit1,rejected=false. Rootcause:đếm đúng
combo/markernhưngchưaxácminhcomboởtoplevel. SameACscopefail1của
historyhelperhai ngônngữ;khôngphải lỗiCSSứngdụng/native.

R2 chỉ sửa helper mới và pressure mới trong cùng4tệp. Phải từchối
reviewedcombo bị bọc trong media/supports/selector block; xácminh
lexicalbracecontext tại combo, bỏ qua comment/string khi xác định
depth, không đổi byte nguồn trả về. Không parser/framework/dependency
mới, không sửa oldinverse/fixture/hash/BASE/assertion. Giữ positive
unknownprefix/suffix/interior/EOL/idempotence và thêm balancedCSS,
comment/string có ngoặc vào pressure. JS thêm case nested nhưPy;
Py giữ nguyên case đangRED. Helper≤60/test≤90addednonblank soHEAD0afa.

RootphiếuR1chỉ ghi `f641` cho newauthority nên haiworker dùng shortpin.
R2 ghi rõ fullpin `f641378bb6b143866d5bba6f7e8cfe0b549abc68` chỉ trong
hai test mới;old04ff/fixturepinsgiữ nguyên. Đây là thiếu độchínhxác
phiếuRoot, khôngtính thêmCODEfail. AppCSS/layouttest/nativehashkhóa.
HANDOFF_ROUNDhistory=2;SAME_DEFECT_FAILED_HANDOFFS=1 mỗi language.
Chỉ tiếp quản đúnglỗi nếuR2còn saicùngAC,khônggiao vòngba.

R2hai capsuleterminal0;Rootđọc proposal1lần,8recordOLDunique/
nonoverlap,applyexact và táidựng từHEAD+R1+R2trùng cả4tệp.
AddednonblankđoJShelper56/test89,Pyhelper57/test89,đềuđúngtrần.
TargetedJS71pass0fail11917,4694ms;downstreamJS151pass0fail
62777,9482ms;Python4tệp172pass0fail114,74s,1Pydanticwarningcũ.
Pythoncompile2tệp/Nodesyntax2tệp/diffcheckexit0. AppCSS/layouttest
vẫnexactHEAD0afa,cùnghashnativeđãghi;fixture/oldpins/oldassertionsgiữ.
SAME_DEFECT_FAILED_HANDOFFS=1;R2đạt,khôngCodexselfrepair/vòngba.
Tổng394ca trong3lệnhkhônggiaonhau,khôngcộngvới96caNode/13Py
ứngdụngđãđotrướckhiCI. Metadata/provenance/CI/merge/deploy/LIVE
mới vẫnphảicó bằngchứngriêng.
Metadatađãđolại286đườngdẫn,6rowchanged(TAI01/02và4helper/test);
targettest_readiness_json_has_explicit_truth_and_file_metadata
1pass/0fail0,92s. Finalreviewđộc lậpcorrectionC0/I0/M0; chỉđọc4tệp,
khôngrerunapp/native/test. Provenancerefreshvàreleasegatescònmở.

Native dùng SQLite/account/asset tạm và secret giả child-only; không
sửa ENV máy hoặc .env. Chỉ thêm GET hai trang vào host kiểm cô lập,
giữ fence loopback/HTTP và mọi parent code. Không cho phép compose,
Voice writes, provider hoặc thao tác tài chính trong host này.
Không gửi phản hồi đăng nhập, cookie/token, fixture/API response hoặc
dữ liệu thật tới worker. Worker chỉ trả proposal; Root vận hành.

PROTECTED=JS/i18n/route/auth/API/backend/Bot/SubDub/engine/provider/
wallet/PayOS/ENV/productiondata;10YAML cũ giữ nguyên.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
WHOLE_GOAL_COMPLETE=false. Music07B2/C tiếp theo; motion sau cùng.
