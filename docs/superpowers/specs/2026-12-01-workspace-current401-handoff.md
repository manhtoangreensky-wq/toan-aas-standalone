# Workspace — trở lại đăng nhập sau khi phiên đã kết thúc

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID: `AUTH-WORKSPACE-STALE-SESSION-01`.
Issue theo dõi: `#689`, comment hợp đồng `7289759213`.
Nhánh: `codex/workspace-session-handoff-20261201`.
BASE: `d987a9f8817bdf77991a1fa06f10d710b433ae4f`.
Tree: `cbf41d0385c1b1f40ffbb9952719509f66a928e0`.

## Mục tiêu duy nhất

Khi khách đã đăng xuất ở tab khác và làm mới thư viện bản nháp ở tab
cũ, tab cũ phải trở về màn hình đăng nhập nếu máy chủ xác nhận phiên đã
kết thúc. Giữ đúng ngôn ngữ và nơi khách định quay lại. Một lỗi tải danh
sách, lỗi mạng hoặc lỗi quyền không được tự làm mất phiên còn hợp lệ.

Không thêm sản phẩm, nội dung khách hàng, màn hình hay cơ chế xác thực
mới. Chỉ sửa nhánh lỗi trong `hydrateWorkspaceDrafts()`; không dùng cách
gọi lại toàn bộ `hydrate()` vì có đường quay lại cùng loader và có thể
đọc thêm nhánh canonical khi tài khoản vẫn hợp lệ.

## Bằng chứng trước sửa

Hai quan sát trình duyệt thật đã được giữ riêng, không chạy lặp:

- Workspace: trước đăng xuất, làm mới nhận 200 và danh sách ở trạng thái
  ready. Sau đăng xuất native ở tab bên cạnh, làm mới nhận 401, thẻ lỗi
  hiện, danh sách rỗng và không có thông báo thành công mới; tuy nhiên
  bootstrap vẫn giữ authenticated/email của phiên cũ, không có đường
  đăng nhập trong vùng quan sát. Đây là lỗi UI cần sửa.
- Voice: kiểm tra tiếp nối riêng ngày 01/12/2026 đạt, source không đổi.
  Làm mới khi còn phiên giữ nguyên script/tốc độ/âm lượng cùng document.
  Sau đăng xuất native và auth/me401, bốn metadata200 hoàn tất; quan sát
  thấy authenticated=false, tài khoản/script cũ hết, form disabled,
  tốc độ 1.0/âm lượng100, không có thông báo thành công mới.
  Không coi quan sát này là toàn bộ vòng đời xác thực đạt.

Voice tiếp nối có hai PNG thực 390×844 đã kiểm chữ ký, byte, SHA và xem:
positive38,845 byte SHA
`fa77f25e0c0d53e18e47ae9be49c026ff7deef92736cc68a6208d7176b844622`;
negative31,698 byte SHA
`bb2f9968839b43e9b70dc5f6fd40a38984e92fa9aa73f9332ab6e8639727031c`.
Host kết thúc0, không chặn yêu cầu, không lỗi page/console ngoài401
được sở hữu; auth POST register/login/logout mỗi loại1, POST khác0.

Các lần quan sát cũ chưa hoàn tất vẫn là bằng chứng chưa hoàn tất,
không xóa hoặc đổi thành PASS. Không chờ phần body của auth/me401 mà
ứng dụng không đọc; kết thúc body/mạng401 là NOT_PROVEN.

## Phạm vi

Được sửa:

- `static/portal/integration.js`, chỉ `hydrateWorkspaceDrafts()`.
- Hai tệp kiểm thử mới cho chính loader và quyền sở hữu phản hồi.
- Một lệnh test mới trong workflow chất lượng, không đổi logic workflow.
- Tài liệu, thẻ kiểm thử, metadata và provenance chỉ theo đợt đã xác minh.

Giữ nguyên: `api()`, `hydrate()`, `merge()`, guard dùng chung, chữ ký
loader, ba khối caller chặn thông báo thành công sai, renderer/locale/
motion/Voice, backend auth/CSRF, Bot/route-engine/provider/ví/PayOS,
ENV và dữ liệu production. Không đọc hay sửa mười state YAML cũ.

## Hành vi chấp nhận

1. Giữ nguyên xóa danh sách và trạng thái failed sau lỗi đọc.
2. Chỉ drafts401 hiện tại mới được đọc lại `/api/v1/auth/me` đúng một
   lần trong invocation. Cùng origin, GET, credentials same-origin,
   cache no-store, Accept application/json. Không gửi email/token trong
   URL/header/body và không có retry/bootstrap/canonical.
3. Đọc lại bị giới hạn8000ms bằng AbortController; timer luôn được dọn.
   Chỉ đọc status header, không chờ/đọc body401.
4. Chỉ auth/me401 hiện tại, cùng request/session/route và cùng token/
   email RAM lúc vào loader mới được `location.assign` một lần.
   Không tự sửa session/profile/quyền thành đã đăng xuất.
5. Nơi quay lại chỉ là `/workspace` hoặc `/dashboard` cùng locale
   đã có trong allowlist VI/EN/ZH. Không sao chép URL/query/hash tùy ý.
   Ví dụ:
   `/login?next=%2Fworkspace%3Flang%3Dvi&lang=vi`.
6. auth/me200/403/5xx/lỗi mạng/timeout giữ trạng thái tải lỗi, không
   chuyển đăng nhập. Request/route/session/token/email mới hơn luôn thắng.
7. Không có toast/chữ kỹ thuật/bố cục mới. Thành công vẫn chỉ được báo
   khi caller sở hữu kết quả ready hiện tại.

## Thứ tự và bằng chứng bắt buộc

- [x] Đọc source, khoanh lỗi và giữ bằng chứng Workspace/Voice riêng.
- [x] Hợp đồng cùng Issue #689, không tạo hàng đợi cạnh tranh.
- [x] Antigravity4.0 Extra High đề xuất test R1, Root kiểm tra một lần.
  R1 bị trả lại vì helper325>300 và so sánh mảng giữa hai VM gây false RED.
  Không dùng lỗi packet thiếu API binding để tính worker sai thêm.
- [x] Antigravity R2 đề xuất test đã được Root đọc đủ; chưa coi là test đạt.
- [x] Tích hợp đúng test và chạy BASE RED:25ca,7đạt/18lỗi thiếu auth-read,
  exit1,278.5354ms; không lỗi thiết lập/cross-realm/hang/skip.
- [x] Antigravity đề xuất mã sửa R2; Root kiểm tra một lần/tích hợp nguyên.
  R1 có fallback đọc không hữu hạn, được trả lại đúng tiêu chí trước cài.
- [x] Test mới GREEN25/25,294.7405ms; đảo2đoạn trả lại toàn nguồn BASE.
- [x] Hồi quy lịch sử đã khôi phục bằng adapter hữu hạn đúng2đoạn mới.
  Newpressure/oldfeedback giữ kết quả đạt; haioldaliasfile cuối đạt
  31Node/32Python. Hợp nhất kết quả mới nhất từngcase:80Node/122Python,
  không cộng số lần chạy lặp. Hai lỗi Python nền ngoài phạm vi giữ nguyên.
  Không sửa fixture/kỳ vọng cũ; app và25test mới giữ nguyên.
- [x] Một lượt native Workspace sau sửa: 200 trước đăng xuất, hai401
  được sở hữu, chuyển document thật tới login đúng next/lang, form
  đăng nhập và password rỗng, không tên cũ/thông báo thành công sai.
  Checkpoint42b43c65,5sourcehash/hostSTOP0/0lỗi;2PNG đãkiểm/xem
  (positive52863B/e1b7a3e6...,negative37772B/90850a64...). Không lặp.
- [ ] Báo cáo trước push, nơi làm việc Tester và bằng chứng nguồn.
- [ ] CI, đọc artifact thực, PR merge, Web-only deploy và runtime riêng.

## Hồi quy nền

Trước sửa, ba tệp Node liên quan đạt79/79, exit0.
Bốn tệp Python liên quan cho66 đạt/2 lỗi nền, exit1:

- `test_customer_workflow_states_001_contracts.py::test_workspace_renderer_never_turns_nonready_reads_into_an_empty_library`:
  VM renderer cũ thiếu `featureCatalogText`.
- `test_dashboard_decision_hierarchy_contracts.py::test_dashboard_decision_helper_chooses_one_safe_route_from_web_owned_records`:
  kỳ vọng chính xác chuỗi source cũ không còn khớp Dashboard hiện tại.

Sau sửa phải đối chiếu cùng command và cùng ID; không sửa renderer/
Dashboard đã khóa để làm tổng số xanh.

## Giới hạn

PR841 đã giao trước đợt này: CI `46493948101`, deploy `46499526611`,
merge/runtime `d987a9f8`; 18 trang/456 bản ghi456 PNG CI, runtime/hash/
health/assets đã có receipt riêng. Không chạy lặp hoặc gán thành kết
quả bản sửa Workspace chưa tồn tại.

Đợt này chưa push/merge/deploy khi soạn spec. Full auth/races/expiry/
thiết bị/Safari/offline/full AX/signed production và Motion LAST vẫn mở.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
