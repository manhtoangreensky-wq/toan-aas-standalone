# Phiên Tester — RECOVERY-NATURAL-COPY-20261218

Đang đọc và áp dụng skill owner-governed-codex cho task này.

PROJECT_ID=RECOVERY-NATURAL-COPY-TESTER-20261218

STATUS=INDEPENDENT_SOURCE_ACCEPTABLE_FOR_PREPUSH_CI_ONLY

BASE `bd2cddbd9c02577a63a77140c3992cf935c6e9c2`; branch `codex/recovery-natural-copy-20261218`; Issue #689, cùng comment7809959498. Candidate là dirty diff ngoài HEAD BASE tại lúc lập hồ sơ, được khóa bằng source hash; chưa phải commit/phát hành.

## Nguồn và tiêu chí

- Spec: docs/superpowers/specs/2026-12-18-recovery-natural-copy.md.
- Source pins: portal-i18n.js `9ae7b436d42a05d4514e7f0d0df474d7da15e6f7b6706fb0560c4676ccc60e96`; portal.js `3b0fb181867bf42ec87daac154fc3683bed6b08143fd0f0a2cefc91b1ba6cc2b`.
- Sáu case RN-COPY/RN-GUARDS/RN-HISTORY/RN-BASELINE/RN-BROWSER/RN-DELIVERY trong DANH-SACH-CASE.md là nguồn chính.
- Code15paths:2app+8existingtest/helper+5newtest/fixture, trước docs. Không tự đổi app hoặc protecteddomain.
- Tester đọc capsule nguồn công khai/MAP/diff/fixture/test và terminal receipts; chỉ trả findings. Không dùng báo cáo Builder làm Tester PASS, không chạy lại test/network/commands/Git/VPS/ENV hoặc đọc CLIlogs/settings.

| Gate | Kết quả thực đo | Giới hạn |
|---|---|---|
| RED trước sửa ứng dụng | Node26P/3F trong29; Python9P/1F trong10 | Đúng copy/raw hash còn thiếu; không sửa app lúc RED |
| Sau exact transfer | Node28P/1F; Python9P/1F | Mọi7test recoveryNode và3test recoveryPy PASS; chỉ hai old physical reads thiếu peel |
| Hai old physical reads sau bổ sung | Node1/1 và Python1/1 PASS, exit0 | Chạy lại đúng hai testID; giữ28/9 cũ, không gọi fresh29/29 hoặc10/10 |
| Consumer đúng ảnh hưởng | Node153/153 và Python93/93 PASS, exit0 | Không cộng nhóm chồng lặp thành tổng độ phủ |
| Public-auth static | BASE5P1F -> candidate5P1F, NEW_FAILURES=0 | Cùng ID/cause thiếu notice.defaultProfileTitle, không sửa/skip |

## Bằng chứng đang có / còn thiếu

Root đã chạy thật các lệnh Node/Python nêu trong prepush report. Capsule gồm RED/postcopy/focused/consumer logs và XML theo đúng nguồn. Reviewer kiểm source semantics và tính trung thực của retention, không tự nhận mình đã thực thi lại.

Tester độc lập đã kết luận ACCEPTABLE_SOURCE_FOR_PREPUSH_CI, 0findings, verificationNOT_RUN_BY_TESTER; xem docs/reports/recovery-natural-copy-tester-20261218.md. Project giữ READY cho prepush; RN-BROWSER/RN-DELIVERY vẫn OPEN. Commit/docs/metadata không yêu cầu review/test lại nếu bytes nguồn không đổi; source checkpoint sẽ ghi ở metadata/PR.

Chưa có browser sau thay đổi, native UI mới, CI, merge, deploy hoặc LIVE. C09 trước sửa có24trạng thái VI;293mẫu màu đo được không thấp/193UNKNOWN, không phải fullWCAG. Không dùng số này để nhận copy mới hoặc mọi browser đã đạt. Không gửi yêu cầu khôi phục, đăng nhập/Telegram, email thật, provider/ví hoặc ghi production. C01-C14 vẫn ACTIVE, motion7a->7b cuối.
