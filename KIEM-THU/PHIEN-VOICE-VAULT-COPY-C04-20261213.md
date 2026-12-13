# Phiên kiểm thử — sao chép hồ sơ giọng C04

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TESTER_PROJECT_ID=TESTER-C04-COPY-20261213.
Ngày 13/12/2026; standalone; Issue689, không tạo Project/tracker trùng.
BASE `5478ebad25378cadfadd85aaaeabd9d12db80ddf`.
SOURCE_HEAD `733476a73504d099b8d38c3c732a155c5febd0df`.
Nhánh `codex/step6-voice-vault-copy-feedback-c04`.

## Kết quả cần thấy

Khách bấm sao chép hồ sơ và xác nhận. Trang mở đúng bản sao, không giữ
chi tiết hồ sơ cũ. Chỉ khi đọc được bản sao mới hiện thông báo:

| Ngôn ngữ | Thông báo |
|---|---|
| Tiếng Việt | Đã tạo bản sao hồ sơ giọng. |
| Tiếng Anh | Voice profile copied. |
| Tiếng Trung | 已复制语音档案。 |

Nội dung khách nhập giữ nguyên, không tự dịch. Không tạo âm thanh.
Trường hợp phiên/route/quyền đã đổi hoặc đọc lỗi không được báo thành công.
History API không dùng được thì chuyển trang an toàn, không báo sớm.

## Checklist và bằng chứng

- [x] AC01: phiên/route/enabled/view capability trước và sau await; functional7/capability5.
- [x] AC02: đúng ID bản sao, clear chi tiết/cue cũ, ready rồi mới toast; functional và native.
- [x] AC03: catalogue VI/EN/ZH thật; ba ảnh trực tiếp thấy chữ.
- [x] AC04: giữ API/payload/CSRF/idempotency/revision/12 action khác; runtime10 và 153 trace.
- [x] AC05: giữ pin/whole inverse hữu hạn, sai physical source bị từ chối; JS14/Py47/transitive154+273.
- [x] AC06: CI bắt buộc; 172 partition commands, bốn job và dependency giữ; sáu mục CI phân biệt đạt.
- [x] AC07: ba thao tác native thật ở localhost390×844, đọc lại/tải lại/dọn sạch; 3PASS0FAIL0NOT_REACHABLE.
- [x] Đánh giá độc lập nguồn và ba ảnh: scoped local acceptance PASS.
- [ ] Công bố/PR/CI/merge/Web-only deploy/runtime: gate riêng sau tài liệu.
- [ ] Signed production UI: NOT_TESTED, không ghi dữ liệu production để đủ case.

Native command đã chạy đúng một lần:
`node <QA>/run-c04-copy-native-r1.cjs --run-reviewed-isolated-native`
→ exit0. Validator:
`<venv-python> -I -B <QA>/verify-c04-copy-native-artifacts-r1.py`
→ exit0. Không chạy lại do docs hoặc HEAD đổi khi 15 source pins giữ.

Sanitized receipt `c04-copy-native-r1/artifact-verification.json`, SHA256
`6c7ccf0ce59940a5b65d9b83e18650fc3e540c92c8a6652f0e1898994b5d4344`.
Ba ảnh đã giải mã; Root và Tester đều mở, byte/hash khớp.
Không gửi raw log, dữ liệu tài khoản hoặc API body lên GitHub/worker.

## Điều không được kết luận

Đây không phải toàn bộ C04, locale, responsive, accessibility hoặc goal.
Ma trận33 cũ giữ22PASS5FAIL6NOT_REACHABLE; chẩn đoán8 giữ3PASS3FAIL2NR.
Không cộng ba lượt mới vào ma trận cũ. Lịch sử lời thoại, chuẩn bị dữ liệu
VI và hậu tố tên bản sao EN/ZH còn mở; motion 7a→7b cuối.

Provider calls0, wallet mutations0, production data writes0, ENV mutations0.
Host/browser thử đã dọn sạch. Báo cáo độc lập:
`docs/reports/voice-vault-copy-c04-tester-20261213.md`.
