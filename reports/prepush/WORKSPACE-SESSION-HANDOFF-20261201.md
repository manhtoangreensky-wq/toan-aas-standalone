# Báo cáo trước phát hành — tab bản nháp sau khi đăng xuất

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=`AUTH-WORKSPACE-STALE-SESSION-01`.
Repo=`manhtoangreensky-wq/toan-aas-standalone`.
Branch=`codex/workspace-session-handoff-20261201`.
BASE=`d987a9f8817bdf77991a1fa06f10d710b433ae4f`.
Application/native checkpoint=`42b43c65b9cb677b1901038555b2cd990eb988fb`.
Application source SHA256=
`534f18e483bb57402ad6e528ca17d9be23eededbe42c60fddb11ed6f5b2593bd`.

## 1. Review và vận hành hiện tại

Khách đăng xuất ở tab khác rồi làm mới thư viện ở tab cũ trước đây thấy
lỗi tải nhưng UI vẫn giữ cờ đăng nhập. Hai đoạn Antigravity sửa trong
`hydrateWorkspaceDrafts()` nay đọc lại auth/me một lần hữu hạn, chỉ
chuyển đăng nhập khi current authority401; giữ locale/nơi quay lại.
Lỗi mạng/quyền/account còn hợp lệ không bị ép logout.

Ứng dụng chỉ40dòng thêm/1dòng thay trong một hàm. Đảo đúng hai record
trả toàn nguồn BASE từng byte. api/hydrate/merge/guard/caller/renderers/
Voice/motion/locale/backend/authCSRF/Bot/engine/provider/ví/PayOS/ENV/
dữ liệu thật không đổi. Các adapter/test lịch sử chỉ thuộc tests/.
Ba lệnh CI mới, mọi trigger/quyền/môi trường/deploy cũ giữ nguyên.

Tài liệu hiện tại: hai tệp `TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`,
`TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md` có mốc mới và giữ lịch sử.
Không đọc DB/thông tin khách hoặc kiểm kê tài chính ngoài phạm vi.

## 2. Đối chiếu yêu cầu gốc

Nguồn gốc `docs/superpowers/specs/2026-10-16-r217-03-auth-accessibility.md`
đòi route chưa đăng nhập về login an toàn/giữ next, không đổi backend.
Yêu cầu này không có nghĩa mọi signed-read401 được phép ép logout.
Luồng cũ chỉ xử lý tải lỗi; current correction phân biệt owned drafts401
với authority401, giữ tối đa một lần đọc hữu hạn và quyền sở hữu mới nhất.
Không đổi danh sách sản phẩm, DTO, chính sách role/session hay auth routes.

Kế hoạch/spec mới:
`docs/superpowers/plans/2026-12-01-workspace-current401-handoff.md`,
`docs/superpowers/specs/2026-12-01-workspace-current401-handoff.md`.
Các dòng tài liệu cũ VSP “chưa phát hành/PR840” được đánh dấu lịch sử:
PR841 đã có CI46493948101/deploy46499526611/runtime d987a9f8 riêng.
Không dùng bằng chứng PR841 thay current correction hoặc full goal.

## 3. Tester và số đo

Tái sử dụng Issue689/comment7289759213, nhãn hiện có đang-test/case-test/
codex; hai mẫu case/lỗi hiện có. Không tạo Issue/PR/project trống.
Đọc Projects bị thiếu read:project, không đăng nhập lại/đổi quyền.
Phiên riêng `KIEM-THU/PHIEN-WORKSPACE-SESSION-HANDOFF-20261201.md`,
tám WSH case trong DANH-SACH-CASE là nguồn; phạm vi và evidence rõ.

- Newbehavior25: BASE7đạt/18lỗi thiếuauthread, sau sửa25đạt0lỗi.
- Hồi quy nền:79Node đạt; Python66đạt/2oldFAIL
  (renderer VM thiếu featureCatalogText; exacttext Dashboard cũ).
- Sau sourcechange4Node/6Python history mismatch đã khôi phục bằng
  inverse exact2records, fixture/BASE/assertion cũ nguyên vẹn.
  Newpressure+oldfeedback đạt; chỉ directreader oldaliasfile cần chạy
  lại31Node/32Python. Kết quả cuối từngcase80Node/122Python, không cộng
  lần chạy lặp thành sốcase mới. HaioldFAIL ngoài nhóm giữ nguyên.
- Thiếu AbortController ->0fetch/0timer/0navigation/failed (real source
  qua diagnostic boundary riêng, không đổi file).
- Compileapp.py, syntax7JS/AST4Python, YAMLparse và diffcheck đạt;
  concrete credentialpatterns0 trên14tệp mới/ảnh hưởng được kiểm.
  Mười state YAML cũ không đọc/sửa/stage.

## 4. Native đã nghiệm thu có giới hạn

Một Chrome localhost VI390×844/light/reduced trên checkpoint42b43c65:
positive drafts200, native logout tabB200, tabA owned drafts401/auth401,
chuyển document thật tới login cùng origin/đúngnext+lang/nohash.
Formlogin/password thấy được/rỗng, tài khoản cũ hết, khôngfalse-success.
AuthPOSTregister/login/logout1mỗi loại, POSTkhác0; hostSTOP0/blocks0/
page0/unexpected0/unclassifiedconsole0; five sourcehashesheld.

Hai PNG390×844 thực đã kiểm và xem:
positive52863B SHA
`e1b7a3e6e5840dbfb300413065b565f289de9dcd10d41715fd9cfe89ebc9987f`;
negative37772B SHA
`90850a6476226340a9f0a011a9b598f40d5656b6e3e1fe71151927df910ccc83`.
Positiveảnh có thể hiện toast200 hợp lệ trước bước logout; toast đó
đãdetach tự nhiên trước negativeaction, không dùng opacity để giấu.
401body/networkcompletionNOT_PROVEN, không suy từ redirect.

## 5. Cửa còn mở trước push

Local code/test/native đã đủ trong scope. Metadata235finitepaths/
provenanceWeb-only còn chờ đo thực, không tự ghi READY.
PUSH_GATE=`PENDING_METADATA_PROVENANCE`.
CI/PR/merge/deploycurrent=`NOT_RUN`; signedproduction=`NOT_TESTED`.
Không chạy lại native/Voice/VSP đã đạt cho docs/metadata.

Sau đo: exactsource/metadata commit, Web-only provenance, push remote
github/mộtPR, actualCIartifacts trướcmerge, Web-only deploy/runtime
và boundedlive riêng. Không dùng HTTP200/CI/deploy thành toàngoalPASS.
Fullauth/races/expiry/device/Safari/offline/fullAX/contrast/wholelocale/
motion vẫn mở; câu hướng dẫn và hình thức Workspace ngoài correction
không được coi đã dọn chỉ nhờ hai ảnh này. MotionLAST.

PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
WHOLE_GOAL_COMPLETE=false; LESSON_CANDIDATE=NONE.
