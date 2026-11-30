# Phiên kiểm thử — trở lại đăng nhập khi phiên Workspace đã kết thúc

SPEC_ID=`AUTH-WORKSPACE-STALE-SESSION-01`.
Tracker=`Issue689/comment7289759213`, kho standalone.
Branch=`codex/workspace-session-handoff-20261201`.
BASE=`d987a9f8817bdf77991a1fa06f10d710b433ae4f`.
Spec=`docs/superpowers/specs/2026-12-01-workspace-current401-handoff.md`.
Trạng thái=`LOCAL_NATIVE_HISTORY_PASS_RELEASE_PENDING`, không phải live đã đạt.

## Phạm vi đã khóa

Chỉ `hydrateWorkspaceDrafts()` và test của luồng. Không đổi backend
auth/CSRF/api/hydrate/guard/caller-success/renderer/Voice/motion/locale/
Bot/engine/provider/ví/PayOS/ENV/dữ liệu thật. Không tạo tài khoản hoặc
dùng mật khẩu khách trên production. Mọi native run dùng DB/tài khoản tạm.

## Case nguồn

| Case | Điều kiện đạt | Bằng chứng hiện tại |
|---|---|---|
| WSH-EXPIRED | Current drafts401 + auth/me401 -> native login, đúng next/lang cho hai route×ba locale |6ca đãGREEN trong25ca, native chưa chạy |
| WSH-AUTHORITY | auth/me200/403/503/network/timeout không ép đăng xuất; request hữu hạn8000ms, không đọc body401 | Các ca đãGREEN, thiếuAbortController failclosed0GET qua diagnostic riêng |
| WSH-NEGATIVE | drafts403/network/schema lỗi không đọc auth-me, không redirect; ready200 giữ nguyên | BASE7controls đạt cùng nhóm stale |
| WSH-OWNERSHIP | Request/route/session/token/email mới hơn thắng; old401 không handoff | Pending/competing đãGREEN trong25ca |
| WSH-PROTECTED | Bên ngoài loader nguyên byte; ba caller false-success và backend/money/provider giữ | Đảo đúng2đoạn trả nguồnBASE; ngoài loader giữ |
| WSH-NATIVE | Positive200 -> native logout tabB -> hai owned401 -> login document thật, VI/next đúng, không tên cũ/password, haiPNG | PASS42b43c65/2PNG/5hash/hostSTOP0/0lỗi;khôngalllocale/fullauth |
| WSH-REGRESSION | So sánh cùng command/ID với baseline;0lỗi mới | Lịch sử khôi phục80Node/122Python theo latestcase;2oldFAIL ngoài nhóm giữ nguyên |
| WSH-DELIVERY | Test GREEN + CI artifact thật + merge + Web deploy + runtime/biên nhận riêng | Chưa chạy, không đánh dấu |

Nguồn case duy nhất: mục WSH trong `DANH-SACH-CASE.md`; sửa case phải
sửa nguồn đó trước. Phiên này không tạo Issue mới cạnh tranh.

## Lệnh tái hiện RED và sau sửa

`node --test tests/workspace-draft-stale-session.test.mjs`

BASE: exit1,25ca,7đạt/18lỗi,0skip/hang/setup,278.5354ms. Các lỗi
đều actual0expected1 cho auth-read mới chưa có. Sau sửa đã25đạt0lỗi,
exit0,294.7405ms; không chạy lại nhóm25chỉ để đếm.
Hai tệp test/harness Antigravity R2 được cài nguyên văn, ngoài LF cuối.

Hồi quy Node:
`node --test tests/workspace-draft-current-feedback.test.mjs tests/workspace-draft-feedback-history.test.mjs tests/workspace-drafts-vietnamese-purity.test.mjs`
BASE79đạt,exit0.

Hồi quy Python:
`python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_account_private_read_stale_response_contracts.py tests/test_customer_workflow_states_001_contracts.py tests/test_dashboard_decision_hierarchy_contracts.py tests/test_workspace_draft_feedback_historical.py`
BASE66đạt/2lỗi,exit1; haiID ở spec, không giấu hoặc sửa ngoài phạm vi.

Đợt sau code phát hiện4Node/6Python lệch toànnguồn lịch sử; adapter
hairecord và haiđiểm đọc trực tiếp đã khôi phục. Kết quả mới nhất từng
case80Node/122Python đạt; chỉ haioldaliasfile bị tác động sau cùng được
chạy lại31Node/32Python. Không cộng lại các lượt thành tổngcase mới,
không chạy lại25app/Voice/VSP hoặc biến2lỗi nền ngoài nhóm thànhPASS.

## Không chạy lại để đếm

Giữ quan sát Workspace trước sửa và Voice cleanup đã đo; chỉ một native
Workspace sau sửa. Không lặp VSP/PR841 CI/deploy/assets. Không cộng
haiPNG/khung nhìn thành full AX/motion/device/alllocale.
Body/mạng của401 trước đó NOT_PROVEN, signed production NOT_TESTED.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; whole goal ACTIVE; Motion LAST.
