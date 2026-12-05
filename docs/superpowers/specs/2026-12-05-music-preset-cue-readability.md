# Music/SFX — nhãn chọn mẫu đọc rõ

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=MUSIC-PLANNING-CUE-READABILITY-07B1
BASE_SHA=f641378bb6b143866d5bba6f7e8cfe0b549abc68
BRANCH=codex/music-preset-readability-20261205
TRACKER=Issue689/comment7431224773; STATUS=LOCAL_NATIVE_PASS_RELEASE_OPEN
DEPENDENCY=Voice06D2 đã phát hành PR866/runtimef641, scopedVI4/4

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
- [ ] Review cuối, ba phần trước push, metadata/provenance đạt.
- [ ] Một PR/CI/ảnh/merge/Webdeploy/scopedLIVE/receipt đọc lại.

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
