# Phiên kiểm thử nhãn chọn mẫu âm nhạc

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ID=MUSIC-PLANNING-CUE-READABILITY-07B1
BASE_SHA=f641378bb6b143866d5bba6f7e8cfe0b549abc68
BRANCH=codex/music-preset-readability-20261205
TRACKER=Issue689/comment7431224773
STATUS=ACCEPTED_SCOPED_VI_LIVE
SPEC=docs/superpowers/specs/2026-12-05-music-preset-cue-readability.md

| Case | Kết quả bắt buộc | Bằng chứng hiện hành |
|---|---|---|
| MP-01 | Nhãn năm mẫu mỗi trang đủ lớn/rõ |24tổhợp/120cue12px;contrast10,97698sáng/11,68802tối |
| MP-02 | Năm lựa chọn ID/thứ tự và trạng thái chọn giữ |120checkedID/cardID/announcementkhớp;khôngchỉđếmlabel |
| MP-03 | Bàn phím/focus hoạt động |24ArrowLefttừmẫu5sang4;checked/focusđúng,solid2,4px |
| MP-04 | Không tự tạo yêu cầu hoặc đổi route |Hostcounter0compose,POSTchỉfakeauth/locale;khôngsubmit |
| MP-05 | Điện thoại/máy tính không tràn |VI/EN/ZH×light/dark×390/1280;textarea/select16px;log0 |
| MP-06 | Giữ nền/border/sibling/JS/motion |FullCSSexactBASE+oneinsert2decl;oldgroupbytegiữ,0JS/backenddiff |
| MP-07 | Regression không bị làm yếu |54Node+42Node+13Pyđạt;oldassertion/hash/BASEkhôngđổi |
| MP-07H | Historicalreader hiểu đúng delta07B1, không nhận nested/sai scope | R1Python85pass1fail;R2exact4tệp,71+151Node/172Py0fail;oldfixture/pin/assertiongiữ;appkhôngđổi |
| MP-08 | Release và bản thật đúng thay đổi |PR867/CI47504682424/474PNG;runtime3cbb/deploy47508562821;10sourcehash/8+8assets/17cache;VI8/8/40cue/40selection/8keyboardđạt |

Reviewđộclập:0Critical/0Important;minorLF/CRLFhashđãlàmrõ.
Reviewcorrection4helper/testR2riêng:0Critical/0Important/0Minor,
oldfixture/pin/assertionnguyên;khônglặplạiapp/nativeđãkhóa.
Testerrawnative/hash/stopreceiptgiữtrongartifactcụcbộ,khôngcôngbố
loginresponse/token/cookie/emaildữliệuthật. KhôngdùngnativeCSSđểnhận
đãlậpkếtquảvănbản/tạoâmthanh/providerhoặcmọiUIđãđạt.

Nếu bản phát hành làm mất chọn mẫu, tràn hoặc nhãn không đọc được,
mở lại cùngSPEC_ID, ghi đúng viewport/locale/theme/runtimeSHA.
Không đổi test cũ để làm xanh; không sửa template hoặc chức năng khác.
Chi tiết: `docs/reports/music-preset-readability-readiness-20261205.md`.
