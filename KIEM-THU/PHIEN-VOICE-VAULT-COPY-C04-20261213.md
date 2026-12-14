# Phiên kiểm thử — sao chép hồ sơ giọng C04

Đang đọc và áp dụng skill owner-governed-codex cho task này.

## Tiếp tục cùng phiên 14/12 — lịch sử lời thoại

TESTER_SESSION=TESTER-C04-HISTORY-20261214; cùng Issue689/project hiện có,
không tạo Project hoặc tracker khác. BASE563187503e15939f6353d73aa172cde4db20f335;
source d83a59d1e7562003a3b0606780d4c8e318d7c4af,
nhánh codex/voice-script-history-c04.
Spec `docs/superpowers/specs/2026-12-14-voice-script-history-c04.md`.

- [x] CH01 xem đúng lời thoại/GET và locale; restore3×18checks.
- [x] CH02 client100/50+50/keyboard/escaping; paging3×16checks.
- [x] CH03 lỗi hiện tại/thử lại/giữ hai editor; read3×18checks.
- [x] CH04 phản hồi success/error cũ, route clear trước release,
      logout chờ cùng tài liệu, login thật: currentnessVI1×21checks.
- [x] CH05 archived-script/revoked-consent/archived-vault: ba vùng thật
      có ít nhất một nút khôi phục cũ, tất cả disabled;0restorePOST,
      rightsVI1×14checks.
- [x] 11PNG parse/fullDecode/Rootview;24source/QA pins/Owner10names,
      STOP/serverexit0/no forcedcleanup/pageconsole/unexpected/blocked0.
- [x] Đánh giá độc lập delta cuối:115assertions0mismatch,khôngP0/P1/P2mới.
- [ ] Metadata/provenance và seal trước push;docs/featurecomparison đã cập nhật.
- [ ] PRCI6/mainCI6/Web-onlydeploy/runtime; signed production UI riêng.

Các lệnh chạy thật mới, mỗi family đúng một lần:
`node <QA>/run-c04-history-remaining-native-r1.cjs currentness|rights
--run-reviewed-isolated-native` → cả hai exit0.
Artifact verifier retained-only cho từng family → exit0.
Currentness summary SHA2fb286ed7adaee4e2306bc726cab57dfa4daf02ae9b506d62e80ffe70322d2ce;
rights SHAafb0393314874862622bc5ed850252da8634a0bda403351dbe817acabbd28bbd.
Artifact final SHA0088dae2c8bf0716f99e5b5f52670aeaafe30abad38c4c0b72885dbdc4bc30a1
và13085a158e3061d76039dbc896305352f13affe12684174c84553180cb7ccc91.
Không chạy lại278/194 hoặc9native trước khi hoàn tất hai family này.
Giữ original33/diagnostic8 bên dưới,không đổi kết quả cũ hồi tố.
FullC01–C14/signed/device/Safari/motion vẫn mở.

## Lịch sử phiên sao chép 13/12 — giữ nguyên bằng chứng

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
