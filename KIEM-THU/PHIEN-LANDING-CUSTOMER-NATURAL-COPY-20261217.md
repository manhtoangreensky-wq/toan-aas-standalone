# Phiên Tester — LANDING-CUSTOMER-NATURAL-COPY

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TESTER_PROJECT_ID=`LNC-20261217`
TESTER_PROJECT_STATUS=`SCOPED_REVIEW_ACCEPTED_PREPUSH_CI_PENDING`
BASE_SHA=`41166e08aec971593246eb57baab662e437c28c2`
HEAD_SHA=`6c17c740a880d39544c0b0c2f383926be0b4b1e3_WITH_SCOPED_UNCOMMITTED_PERFORMANCE_DIFF`
APPLICATION_LF_SHA256=`25fdd0a2501e3a928b60b51e52519d140045f3179a45465b819b46260296f4a1`

Nguồn case duy nhất: `DANH-SACH-CASE.md`, mục LNC-01..05.
Spec: `docs/superpowers/specs/2026-12-17-landing-customer-natural-copy.md`.
Report: `docs/reports/webapp-live-followup-20261217.md`.
Issue theo dõi duy nhất: #689, comment7809959498.

## Phạm vi nghiệm thu độc lập

- Một tệp ứng dụng chỉ đổi78giátrị landing, 26/locale.
- Fixture mới và helper/test JS/Py hỗ trợ đảo delta hữu hạn, không sửa
  fixture/hash cũ, không che thay đổi key khác hoặc dữ liệu khách.
- Hai hook vào Step6historical và hai import đăng ký CI phải hẹp;
  old workflow assertions giữ nguyên ý, chạy trên projection được nêu
  tên; test current-source vẫn đọc nguồn vật lý không đảo.
- Kiểm bằng chứng RED/GREEN, negative controls, raw inverse, scope và
  kết quả native được Root cung cấp. Không nhận localhost là production.

## Bằng chứng đã có, không chạy lại chỉ để review

- Baseline Node16/Python3; new RED bắt đúng câu chữ cũ.
- Mã cuối: target Node19/19, phụ thuộc Node109/109, Python9/9 gồm
  target7 và hai regression từng thất bại.
- Broader Python trước boundary:163PASS/2FAIL; hai lỗi được đo trên
  BASE cùng môi trường đềuPASS, sửa helper mới rồi hai lỗiPASS.
  Không gọi đây là một lượt mới chạy đủ165 trên helper cuối.
- Native12tổhợp public cục bộ, screenshot/DOM trong lịch sử chat;
  không có tệp PNG export/decode hoặc bằng chứng visual độc lập của Tester.
- App hash25fdd0a2; native giữ theo hash ứng dụng vì chỉ helper/test đổi
  sau lượt duyệt giao diện. Server QA đã dừng, không rerun browser.

## Checklist

- [x] Tester kiểm source/diff/fixture độc lập và ghi finding.
- [x] Đối chiếu mọi AC/checklist với đúng scope bằng chứng.
- [x] Không có blocking finding hoặc sai khác evidence chưa giải thích.
- [ ] Báo cáo prepush, metadata/provenance và commit candidate đúng SHA.
- [ ] PR/main CI/Webdeploy/runtime/LIVE sau phát hành có evidence riêng.

Không Git/VPS mutation, không truy cập tài khoản/ENV/cookie/DB thật,
không Bot/SubDub/engine/provider/ví/PayOS. Thiếu evidence ghi OPEN.
Chỉ Root được cập nhật trạng thái nghiệm thu và mở cổng push.

## Review độc lập đã nhận, 18/12/2026

Kết luận `ACCEPTABLE_FOR_PREPUSH_CI_SCOPED_ONLY`, blocking findings=0.
Báo cáo công khai:
`docs/reports/landing-customer-natural-copy-tester-20261218.md`.
Tester đọc source và artifact Node109/Python9/nativeJSON, không chạy
lặp kiểm thử; target19 do Root báo, không nhận Tester đã tự đọc log đó.
AC05 mới đạt phần review cục bộ, còn CI. AC06 giữ PARTIAL/unchecked:
12 trạng thái public và một lần replay không chứng minh mọi liên kết
hoặc đủ12 tương tác replay. AC07 còn mở đến phát hành và kiểm live.

## Delta sau PRCI timeout

PR #900 đã mở; PRCI50201469869 bị hủy do b1vượt45phút, không là
application assertionFAIL. Cùng spec thêm AC-HISTORY-PERFORMANCE,
AntigravityR1 trả ba tệp test/helper; Root exact-transfer và kiểm delta.
Ứng dụng78giátrị/native/review nguồn gốc giữ theo hash không đổi.
Memo chỉ lưu hai cặp exactsource/cùng compiledfixture, fixture vẫn
đọc/validate trước hit, lỗi khôngcache. Thêm test trước cho RED2/3,
sau helper targetNode22/22,consumer109/109,Python9/9đạt.
Root review delta độc lập với Builder; không gán review Tester cũ cho
memo mới. Chưa có CI mới đạt, chưa merge/deploy/live.
