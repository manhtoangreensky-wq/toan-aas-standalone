# C05-D02 — không hiện lại phản hồi cũ khi đang đăng xuất

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=STEP6-ISOLATED-DELTA/C05-D02.
BASE=`bdda71d7da4cdad7f1d2583e1e73f63e42ebc548`;
code candidate=`1652ee2f83e6bf91e8576eacd046af13afc88c57`.
Repo standalone, Issue689; branch `codex/step6-voice-read-currentness-c05`.
Owner yêu cầu hoàn thiện đúng thứ tự, Antigravity build trước và chỉ tự
sửa đúng AC sau hai lỗi triển khai thực chất.

## Lỗi và kết quả cần đạt

Trong Chrome390×844/VI với tài khoản/SQLite giả riêng, cue GET thật đang
chờ; người dùng bấm đăng xuất và xác nhận thật; cue trả trước logout POST.
BASE tái hiện nội dung cue và toast thành công cũ xuất hiện lại trong cùng
document khi logout còn pending. Không giả response, epoch hoặc bootstrap.

Chỉ thêm `++voiceStudioSessionEpoch;` sau canonical epoch ở entry
`auth-logout` trong `static/portal/integration.js`. Guard đọc hiện hữu
loại phản hồi cũ; không hủy request, đổi auth/CSRF/API/server session,
quyền, dữ liệu, chức năng tạo âm thanh hoặc motion.

Counter dùng chung list/detail/cue reads; bộ kiểm mới thực thi cue caller/
loader/guard/logout thật với transport/DOM seam. Không nhận đã fence
13 write callbacks, ngăn mọi request mới, hoặc xóa ngay projection có sẵn.

## Phụ thuộc giới hạn

- Harness logout giữ chín case cũ, chỉ thêm lexical Voice counter và kỳ
  vọng tăng1. Giữ POST/body/header/locale/capture/rejection assertions.
- Hai helper lịch sử test-only đảo đúng một postimage, pin BEFORE/AFTER,
  giữ LF/CRLF/ngoại vi; không đổi BASE/hash/assertions lịch sử cũ.
- Hai helper admin5b nối leaf sau type guards; hai raw readers chỉ nối
  leaf, không gọi full admin5b inverse làm mất delta đang kiểm.
- Mandatory CI nối đúng hai test Node và một test Python vào step Voice;
  partition contract cập nhật command tương ứng,172 lệnh90/82 và bốn job giữ.

Mã ứng dụng chỉ một dòng;13tệp code/test/CI trong candidate, năm tệp mới
đều là test/helper. Không đổi portal.js/i18n/CSS/template/backend.
Antigravity applicationR1 không có implementation failure. Dependencies
mỗi ngôn ngữ R1 thiếu terminal LF đã fail1; R2 thêm đúng LF và giữ pin.
Không tính lỗi locator/transport/điều phối là lỗi sửa ứng dụng.

## Acceptance và gate

- [x] AC1: native BASE RED và current cue positive có bằng chứng.
- [x] AC2: raw source unit RED2đạt/2lỗi → candidate4đạt; không stub loader
  hoặc currentness guard, không dùng source lịch sử làm current oracle.
- [x] AC3: current/error/logout/cleanup và protected flows đạt63case.
- [x] AC4: chain lịch sử159Node và246Python/static đạt, không nới pins.
- [x] AC5: mandatory CI/partition6case đạt, syntax Node exit0.
- [x] AC6: cùng native D02 trên candidate đạt: logout pending, sameDocument,
  staleCueVisible=false và newCueSuccessObserved=false; host/lỗi trang0.
- [ ] AC7: independent Tester và pre-push/provenance được đóng.
- [ ] AC8: PR/CI/artifact/main/deploy/runtime và LIVE được ghi riêng.

Local có474 kiểm tra đạt. Native mới chỉ VI390; không thay EN/ZH, các
race khác,13action coverage, signed production hoặc toàn goal. Busy
finally được unit kiểm; case native không có assertion terminal-busy riêng.

## Tài liệu và provenance

Scope báo cáo đi cùng batch: spec này; báo cáo readiness/Tester; case
registry; hai tài liệu nghiệp vụ/đối chiếu gốc; plan mẹ; closure phát hành
6C1. Refresh Web-only bằng CLI hiện hữu chỉ được đổi
`reports/migration/web_inventory.json` và `reports/migration/preflight.json`.
Không đọc/rewrite Bot evidence; `bot_inventory.json` và `parity_gap.json`
giữ hash trước/sau. Refresh không sửa source hoặc chạy runtime.

PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0;
ENV_MUTATIONS=0. Không Bot/SubDub/route-engine/provider/ví/PayOS.
Mười YAML Owner ngoài stage; chưa đủ gate thì không push/merge/deploy C05.
Các C01–C14 và motion7a→7b vẫn theo plan mẹ, không tick gộp từ lát D02.
