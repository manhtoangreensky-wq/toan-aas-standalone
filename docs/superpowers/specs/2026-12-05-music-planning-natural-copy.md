# Âm nhạc — câu chữ tự nhiên trên biểu mẫu và đầu kết quả

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=MUSIC-PLANNING-NATURAL-COPY-07B2
BASE_SHA=3cbbf38cd745e9f203fdf02c52b4f69fec672f11
BRANCH=codex/music-planning-copy-20261205
TRACKER=Issue689/comment7437024783; trạng thái trước BUILD là CONTRACT
DEPENDENCY=07B1 đã phát hành PR867/CI47504682424/deploy47508562821,
runtime3cbbf38c, scopedVI8/8; receipt đã đọc lại ởcomment7431224773

## Kết quả chính

Biểu mẫu và các nhãn đầu kết quả Music/SFX dùng lời tự nhiên theo
VI/EN/ZH; bỏ“Web preset”,“máy chủ”,“CTA”,“mở lộ”ở đúng14hàng đã xác
định. Giữ nguyên danh từ riêng nhưReels/Shorts, nội dung người dùng,
ngôn ngữ kết quả mà người dùng chọn và toàn bộ chức năng hiện có.
Không gọi sản phẩm lập gợi ý bằng chữ là sản phẩm tạo âm thanh.

Đây là thay đổi hữu hạn, không redesign, không thêm chức năng và
không làm lại kiến trúc. Giao Antigravity4ExtraHigh/xhigh bằngCLI đã có;
Root chỉ lập contract, chuyển exact proposal, kiểm và vận hành Git/VPS.
Hai lỗi code thực chất cùngAC mới được tự sửa đúng phần đó; thiếu
context/spec hoặc lỗi driver/transport củaRoot không tính.

## Phạm vi khóa

Ứng dụng chỉ `static/portal/portal-i18n.js`:10record exact/14hàng,
không đổi key, thứ tự, cấu trúc mảng hoặc `{choice}`.
MUSIC_DIRECTION_COPY_ROWS có5hàng; SFX_CUE_SHEET_COPY_ROWS có9hàng.
Không thay `portal.js` fallback, CSS, motion, API, auth hoặc backend.

Code/test allowlist:

```text
static/portal/portal-i18n.js
tests/music-sfx-presentation-layout.test.mjs
tests/music-sfx-interaction-feedback.test.mjs
tests/test_music_directions_portal_contracts.py
tests/helpers/music-planning-copy-historical.mjs             NEW
tests/helpers/music_planning_copy_historical.py              NEW
tests/helpers/voice-studio-action-feedback-historical.mjs
tests/helpers/voice_studio_action_feedback_historical.py
tests/voice-studio-action-feedback-history.test.mjs
tests/test_voice_studio_action_feedback_historical.py
```

Hai tệp mới là test utility, không được import vào app. Không sửa
fixture/hash/BASE/assertion lịch sử cũ. Chỉ một literal kỳ vọngVI
`Điểm nhấn mở lộ`→`Nhấn khi hé lộ`trong test tương tác hiện hành được
đổi có chủ đích; giữ mọi assertion chọn mẫu/event/stale/no-submit.
Không chiếu dữ liệu cũ vào testUI hiện tại để giữ một nhãn đã lỗi thời.

Tài liệu được cập nhật: spec/plan/checklist mẹ, report07B1/07B2,
TAI-LIEU01/02, phiênTester và metadata/provenance đã có.
10YAML cũ không đọc/sửa/stage/xóa. Không cài package, sửa workflow,
đổi ENV/secret, dữ liệu thật, Bot/SubDub/route-engine/provider/ví/PayOS.

Native test artifact duy nhất được thêm ngoài repo:
`auth_music_natural_copy_qa_dec05.py` trong thư mục artefact của chat.
Dùng nguyên wrapper đã kiểm hash6fe99f5b…62cae, chỉ thêm hai POST
`/api/v1/media-workspace/tools/music-directions/compose` và
`/api/v1/media-workspace/tools/sfx-cue-sheet/compose` vàoEXTRA_POSTS.
Parentauth_workspace_host_nov30.py/hash0fe142b7…2b2f1/fence/dotenv
stub/randomloopbackport giữ nguyên. Chuẩn bị wrapper không khởi host.

## Giá trị đích —14hàng,42giá trị được duyệt, không phải42giá trị đều đổi

| Namespace/key | VI | EN | ZH |
|---|---|---|---|
| musicDirectionUi.form.presetLegend | Mẫu âm nhạc | Music preset | 音乐风格 |
| musicDirectionUi.form.presetHelp | Chọn một mẫu để bắt đầu. Bạn có thể đổi trước khi lập hướng. | Choose a preset to start. You can change it before creating the directions. | 选择一种风格开始。生成方向前可以更改。 |
| musicDirectionUi.field.languageHelp | Ngôn ngữ của ba hướng âm nhạc bằng văn bản; không phải ngôn ngữ giọng hát. | Language of the three written music directions, not the vocal language. | 三个文字音乐方向使用的语言，不是演唱语言。 |
| musicDirectionUi.result.kicker | Ba hướng âm nhạc | Three music directions | 三个音乐方向 |
| musicDirectionUi.result.selected | Hướng {choice} theo mẫu đã chọn | Direction {choice} for your selected preset | 所选风格对应的方向 {choice} |
| sfxCueSheetUi.form.presetLegend | Mẫu hiệu ứng âm thanh | Sound effect preset | 音效风格 |
| sfxCueSheetUi.form.presetHelp | Chọn một mẫu để bắt đầu. Bạn có thể đổi trước khi lập bảng gợi ý. | Choose a preset to start. You can change it before creating the suggestions. | 选择一种风格开始。生成建议前可以更改。 |
| sfxCueSheetUi.field.languageHelp | Ngôn ngữ của ba gợi ý hiệu ứng bằng văn bản; không phải ngôn ngữ giọng đọc. | Language of the three written effect suggestions, not the narration language. | 三个文字音效建议使用的语言，不是旁白语言。 |
| sfxCueSheetUi.result.kicker | Gợi ý hiệu ứng âm thanh | Sound effect suggestions | 音效建议 |
| sfxCueSheetUi.result.positions | Ba vị trí gợi ý; chưa gắn mốc thời gian | Three suggested placements, without timestamps | 三个建议位置，尚未标注时间 |
| sfxCueSheetUi.preset.reveal_impact.label | Nhấn khi hé lộ | Reveal impact | 揭示强调 |
| sfxCueSheetUi.preset.reveal_impact.detail | Nhấn vừa phải ở khoảnh khắc hé lộ thông tin hoặc kết luận. | A measured accent for a reveal or conclusion. | 用于揭示或结论时的适度强调。 |
| sfxCueSheetUi.preset.reveal_impact.cue | Hé lộ | Reveal | 揭示 |
| sfxCueSheetUi.preset.caption_emphasis.cue | Chú thích / lời kêu gọi | Caption / call to action | 字幕 / 行动号召 |

Không unhide bodySuffix/result.note/boundary cards đang ẩn. Không đổi
selected_suggestion/choice, năm opaqueID hoặc ba kết quả thành năm.

## Cổng nguồn lịch sử — hữu hạn, không nới phép so sánh

READ đã xác nhận8tệp dùng trực tiếp action-history API; downstream
form→cue→detail→VoiceMusic/selection→Document/Gallery/FBC/Composer/
Media/Vault và snapshotflow/steps/library đều đi qua boundary này.
Không đổi chữ ký các hàm cũ hoặc chạm các downstreamconsumer.
Hai rawreader action-history so physicalsource trướcinverse nên cần
preprocess riêng chỉ delta07B2, không chạy toàn bộ inverse cũ ở reader.

Interfaces mới:

```text
JS musicPlanningCopyHistoricalSource(source, file) -> string
JS musicPlanningCopyHistoricalSnapshot(entries, locale) -> entries
Py music_planning_copy_historical_source(source, file) -> str
```

Source utility:

- Pure/noIO/noeval/noappimport; source/file phải làstring, saiTypeError.
  Chỉ exact`static/portal/portal-i18n.js`; foreignfile trả nguyênsource.
- Dùng14literal before/after rowlines độc lập từ10apprecords đã chốt,
  kèm owner/key; không lấy authority từ app hiện hành hoặc helper khác.
- Chỉ xét hai array declaration đã nêu, mỗi owner hiện diện tối đa1.
  Không có owner nào thì exactidentity, kể cả chữ trông tương tự trong
  namespace/mảng khác. Không globalstrip theo từ“Music”hoặc giá trị.
- Trong mỗi owner hiện diện: đủ5hoặc9targetrow, đúng thứ tự, duy nhất;
  chỉ chấp nhận toàn bộbefore hoặc toàn bộafter. Before→identity;
  after→đảo đúng rowline sangbefore. Partial/mixed/missing/duplicate/
  changedkey/value/escaped-unapproved/order phải failclosed.
- Giữ nguyên mọi byte ngoài14rowline, kể cả row lạ trong owner và
  prefix/suffix/interior. LF/CRLF giữ nguyên; không normalize toànfile.
  WholephysicalEOL/hash/pin cũ tiếp tục do các test cũ kiểm.
- Đây là projection của test với wholefile comparators, không phải
  parser hoặc hàng rào bảo mật của app; không xây framework tổng quát.

SnapshotJS:

- Chỉ entriesArray/localeString VI/EN/ZH; saiTypeError/RangeError.
- Sở hữu đúng14namespacedkeys, không sở hữu toàn namespace. Foreign
  entry/reference giữ nguyên, không mutateinput và không deepclone.
- Oldvalue/subsetold→cùng reference. Unknownvalue/ownedshape sai/
  duplicateownedkey→fail. Khi một group có giá trịnew khácold, đủ5/9
  keys của group và tất cả đúngnew mới được đảo; partial/mixed→fail.
  Các giá trị không đổi giữa before/after không được dùng làm witness.
- New→old giữ thứ tự/non-ownedreferences; gọi lại idempotent.

HookJS sau guard/file normalization cũ: sourceI18N đi qua utility mới
trướcreverseGroup. Snapshot sau type/locale guards có`musicEntries`;
vòngfor và nhánh`!hasOwned`cùng dùngmusicEntries, không trả lạientries
gốc khi chỉ có deltaMusic mà không có44rowVoiceaction. Không đổi
fixture authority/hash/12records/44rows hoặc oldlogic khác.
HookPython sau loadfixture cũ, trước`_has_owned_signal`; chỉI18N.

Newpressure thêm vào tệp đã có trongCI, không thêm workflow entry:
JS vào layouttest tại anchortrước`const unsafe`, importsriêng;
frontendacceptance append cuối tệp là proposal khác, không chồng lấn.
Python append cuối portalcontracts, importsriêng. Expectedliteral không
derive từ helper output. Currentwholephysical→gitshowfullBASE3cbb,
identity/idempotence/EOL/foreign/type, unknownbytes, từng mutation,
snapshot3locale/noinputmutation và cả oldhook không mấtprojection.

Footprint: JShelper≤220nonblank/300physical; Pyhelper≤180/300.
JSpressure≤180physical, Pythonpressure≤185physical gồm imports;
layout và portalcontract tổng≤500dòng. Không nén statement hoặc bỏ
assertion để vừa trần; thiếu trần là LỆCH/specgap, không giấu.

## Acceptance và thứ tự kiểm

- AC01: app chỉ14row, key/order/placeholder/foreigntext/ngôn ngữ đầu
  ra không đổi; 42expectedvalues đúng trực tiếp rawcatalogue.
- AC02: actualform/preset/field.help/result renderer hiển thị đủ14row
  ởVI/EN/ZH; server/usertext escaping giữ. Fieldlanguage là descriptor
  `name==="language"`và`help`, không chỉ tìm giá trị ở property bất kỳ.
- AC03: nămID/order/chọnchuột/phím/lời xácnhận/stale/noautosubmit giữ;
  cuefont/color07B1 và toànCSS/motion đã khóa không đổi.
- AC04: oldphysical/hash/snapshot tests không bị nới; helperpressure
  và downstream đều đạt sau RED trên thựcsource. Không nhận RAMprep
  thay physicalGREEN hay runtime.
- AC05: realapp/SQLite/account/asset tạm, baUIlocale×hai trang×sáng/tối×
  390/1280. Form và đầu kết quả được mở từ hai POST lập text cục bộ đã
  kiểm callgraph, không provider/engine/data thật. Host mới giữ toàn
  fence parent/hash, chỉ mở đúng hai path; secret giả child-only.
  Đo label/contrast/overflow/focus/select, giữ mọi server/user giá trị;
  chụp ảnh và log. Không đổi hàm tạo kết quả hoặc gọi productionPOST.
- AC06: review một lượt mỗi proposal/nhóm, prepush3phần, metadata/
  provenance, mộtPR/CI/474currentPNG, mergeexacttree/Web-onlydeploy/
  runtime/assets/PID/scopedVI LIVE và receipt cùngIssue689.

Preparation đã đạt: app10record/14row unique/nonoverlap; frontendR1
hai record,65addednonblank≤90. LayoutRAMRED56/53pass3targetfail;
interaction30/29pass1expectedVIfail sau sửa driverrootpath trongRAM.
Sourcei18nLFsha295740f8…2d325 vàlayout550a1881…5e40 bằngBASE3cbb,
không chạy lại cùngRED chỉ vìsquash. Minorfield.help cần làm chặt qua
Antigravity, không tự sửacode; app chưa được tích hợp.

## Checklist và điều kiện mở khóa

- [x] 07B1đãCI/merge/deploy/scopedVI; nguồnBASE/branch/impact rõ.
- [x] Appproposal và frontendproposal đãreview; REDprep giữ nguyên.
- [x] Contract/checklist này xuất hiện trênIssue689/comment7437024783,
  bản đầu đọc lại khớp11219ký tự trước BUILD.
- [ ] Ba phiếu độc lập(JS/Pyhistory và frontendhelp) trả proposal,
  reviewscope; Root chuyển tuần tự, không worker ghi sharedworktree.
- [ ] Frontendtest→14row app→physicalUI GREEN; oldhistories RED đúnglỗi.
- [ ] Helpers/hooks/pressure→GREEN; source/snapshot downstream đạt.
- [ ] Native24tổhợp có cả đầu kết quả, hoststop/cleanup/fences đạt.
- [ ] Review/prepush/metadata/provenance; PR/CI/merge/deploy/LIVE/receipt.

## Điều chưa được đóng bởi spec này

Kết quảSFX doWeb dựng có fixedVI“cue sheet/receipt/timeline/preview/
asset…”, sourceconfirmed trongcopyfast_music_media.py:2068.
Không đổi backend này ở07B2. Native phải ghi phần thực nhìn thấy,
sau đó lập contract riêng cho fixedWebcopy; không blankettranslate
nội dung khách/server tùy ý. ẢnhLIVE07B1 đã thấyCTA/Mởlộ củaform;
không nhầm với đã mở kết quả.

Generic/lifecycle/auth/responsive/accessibility/offline/live và
motion-last trong checklist mẹ vẫn mở. Không đụngSubDub chat khác.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0.
WHOLE_GOAL_COMPLETE=false; không tự merge/deploy khi gate chưa đạt.
