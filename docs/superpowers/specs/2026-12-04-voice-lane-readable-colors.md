# Thẻ chọn giọng — chữ rõ ở giao diện sáng và tối

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=VOICE-STUDIO-LANE-READABILITY-06E1
BASE_SHA=7307323b5e92f6457ebed209b96af6b6ecd23989
BRANCH=codex/voice-validation-lane-copy-20261204
TRACKER=Issue689
STATUS=LOCAL_ACCEPTED_RELEASE_GATES_OPEN
DEPENDENCY=Phần câu chữ06E đã áp chính xác; chưa được nghiệm thu giao diện.

## Lỗi đã tái hiện

Kiểm ứng dụng thật trên môi trường tạm, tiếng Anh, sáng,1280×900:
ba thẻ chọn giọng có nền `rgb(255,255,255)` nhưng tiêu đề
`rgb(234,247,255)`, mô tả `rgb(183,206,221)` và liên kết
`rgb(131,197,255)`. Mô tả/liên kết chỉ10px. Ảnh và computed style đã
quan sát cùng lượt. Không quy lỗi này cho bản đổi chữ: CSS vẫn đúng BASE.

Nguyên nhân: portal.css đặt chữ sáng cho thẻ nền tối; portal-theme.css
đổi nền các class kết thúc bằng `-card` sang nền theo theme nhưng không
đổi màu các con của thẻ chọn giọng. Không sửa bộ theme dùng chung.

## Phạm vi

Ứng dụng chỉ `static/portal/portal.css`, chèn hai rule ngay sau rule
`.portal-voice-lane-action` và một rule dòng chữ nhỏ ở heading. Bảo vệ mọi declaration cũ, nền, border,
grid, padding, hover/transform/transition/focus ring và breakpoints.
Không đổi JS/i18n/link/quyền, auth/API/backend/Bot/SubDub/provider/
wallet/PayOS/ENV/dữ liệu production. Chỉ Antigravity trả proposal.

1. Trong `.portal-page.portal-voice-studio .portal-voice-lane-card`,
   các con strong/mô tả/em/hành động/biểu tượng dùng `var(--portal-ink)`.
   Selector có `:root`, chỉ áp đúng cụm này.
2. Mô tả trực tiếp trong `.portal-voice-lane-copy` và
   `.portal-voice-lane-action` có font-size12px. Không đổi font khác.
3. Phụ lục sau native: dòng kicker của chính rail đang11px, màu
   `rgb(69,107,119)` trên gradient tối; dùng `--portal-rail-text` và12px.
   Thêm đúng một rule sau `.portal-voice-lane-heading p`; không đổi
   tiêu đề/mô tả hoặc bố cục. Đây là thiếu sót phạm vi của Root.

## Checklist và nghiệm thu

- [x] RED từ ảnh và computed styles thật; mã ứng dụng CSS chưa sửa.
- [x] Phiếu tự chứa source/MAP giao Gemini4ExtraHigh/xhigh proposal-only.
- [x] Patch đúng hai rule của thẻ, declaration cũ giữ byte-equivalent.
- [x] Giao diện sáng/tối,390/1280,VI/EN/ZH: tiêu đề/mô tả/hành động
  có contrast≥4.5:1 trên nền thực, mô tả/hành động≥12px.
- [x] Không tràn ngang; ba link giữ href/thứ tự, Tab focus nhìn thấy.
- [x] Rule kicker bổ sung do Antigravity trả và native sáng/tối đạt.
- [x] Nhóm kiểm liên quan không có lỗi mới; không sửa expected/hash cũ.
- [ ] Phát hành cùng đợt biểu mẫu chỉ sau khi đủ các cổng.

Đây là prerequisite khả năng đọc của06E, không phải đợt thiết kế lại.
Native12thẻđạt:contrastmin12,3516sáng/13,9028tối,mô tả12px.
KickerR1Afont12nhưngmàubịrule5-classcủathemeghiđè;R2thêmrailancestor
đúngmộtselector→native4trạngtháiđạt,màutheorailtext.
Sángcontrast7,0392/17,3455; tối14,4376/18,0159đốihaigradientendpoint
đãalpha-composevớinềnthực. Khôngtăng!importanthoặcsửathemechung.
Rootápnguyênproposal,khôngtựauthorfix;12cardcasesnguồnkhôngđổi
khôngchạylại. HostSTOPexit0,blocked{};consoleerror/warntrống.
Giữ mọi việc còn mở của kế hoạch mẹ; motion làm cuối.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_MUTATIONS=0.
DEPLOY=NO;LIVE_PASS=NOT_TESTED;WHOLE_GOAL_COMPLETE=false.

## Phụ lục CI47252099772 — không đổi ứng dụng

Joba tại144770166160 phát hiện3/15ca ImageEdit cũ còn so nguyênCSS
trước3ruleVoice. Không đổiCSSđãnativeđạt,hash/BASE/fixture/assertion cũ.
Jobb144770165870cùngnguyênnhân2/42caChatrequestpanelCSS;đi qua
cùnghookdocumentConvert,khôngcầnthêmhookhayphạmviứngdụng.
Thêm helperJS `voice-lane-readability-historical.mjs` vàtestmới
`voice-lane-readability-history.test.mjs`. R1hooktạiDocumentConvertđã
giải46ca,nhưng151sourcepinreaderbỏqualớpnày. Read-onlytracechốthook
duynhất ở `image-studio-presentation-historical.mjs` sau typeguard
trướcdelegateImageDetail;đưaDCCvềnguyênHEADđểkhôngquétCSShai lần.
Helpernewchỉimportnodeassert,khôngchu kỳ;chuỗicũ/fixture/guardgiữ.
CIstep/partitionexpectation chỉthêmnewtest vào lệnh hiện có.
Allowlist5tệpkiểm/CI,khôngPython/app. Đảo hữu hạn đúnghai record/
barule;unknownbytesgiữ,partial/changed/duplicate/detachedfailclosed.
Đây là thiếu gate staging của Root, không phải lỗi chức năng hay
quyền tự author. Antigravity trả proposal; còn phải targetedGREEN,
consumerregression,metadata/provenancevàCI4jobmới trướcpháthành.

Localgateđãđạt:exactR1+R1A;46testR1PASS,partition6PASS;commonhook
đãreviewvà17pinreaderfiles19PASS+2predicatekhác tên2PASS;
ImagePresentation/AudioReadability11PASS. AppCSS/JSvàoldfixturesdiff0
sovớiHEAD2168. CI47252099772giữFAIL/khôngđượcdùngđểmerge.
