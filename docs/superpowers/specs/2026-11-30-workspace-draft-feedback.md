# WDR-DOCS R1 — Đặc tả phạm vi lỗi và hướng sửa phản hồi Bản nháp Workspace

## Kết quả mới nhất — 30/11/2026, đã kiểm tra tại máy, chờ phát hành

**Bổ sung cùng PR #838:** lượt CI `46403682137` dừng ở ba phép so sánh
toàn nguồn cũ của đăng xuất; chưa merge/deploy. Antigravity viết riêng
các bộ chuyển đổi hữu hạn cho đúng ba cặp sửa và kiểm tra JS/Python,
giữ nguyên mọi kỳ vọng/mẫu cũ. Chuỗi ảnh hưởng đạt374 Node/251 Python,
0 lỗi/0 skip trong một lượt; ứng dụng giữ nguyên mã đã kiểm. Đang chờ
metadata/provenance và CI mới. Đây không phải hai lần worker sửa sai.

Phần đề xuất R1/R2 bên dưới được giữ làm lịch sử. Mốc này thay thế riêng
các câu “chưa sửa/chưa chạy” của đề xuất, không đóng các giới hạn còn mở.

- Candidate `a98cd6a03a6e642861caeeff13d1ab3b1dc5f4b2`, tree
  `e35ba6463cb551d843fda72196f5f6cff232227a`.
- Antigravity 4.0 Extra High viết đúng ba cặp thay thế, thêm 36 dòng tại
  các caller; giữ nguyên toàn bộ nguồn ngoài ba cặp khi đảo so với BASE.
  Tệp kiểm tra mới 211 dòng cũng do Antigravity viết; Root chỉ áp chính xác.
- `node --test tests/workspace-draft-current-feedback.test.mjs`: BASE
  5 đạt/21 lỗi thông báo sai, không lỗi thiết lập; candidate 26 đạt/0 lỗi.
  Bốn tệp kiểm tra liên quan đạt 31/0; tổng 57 ca riêng biệt đạt.
- Tình huống trình duyệt thật VI 390×844, tối/giảm chuyển động: ngắt bốn
  lượt GET thuộc cùng một thao tác để cạn ba lần tự thử lại; thẻ tải lỗi
  có thật, không còn toast thành công; nút Làm mới khôi phục được danh sách.
  Không lỗi ngoài dự kiến; máy chủ thử thoát 0 và mã nguồn giữ nguyên.
- Hai ảnh đã kiểm hash và xem: lỗi
  `b2602ace7fd4cffdee2504b9f596f60920ff9fbf49e43dd7460b20a54c370418`,
  phục hồi `32f2fc2b97b3ca38256a689c5fcd48bf500b4f8410fa5e65bcb752d9e218c1b3`.
- [x] Kiểm tra bắt lỗi trước sửa và cùng kiểm tra sau sửa.
- [x] Giữ danh sách rỗng hợp lệ; chặn thông báo từ kết quả lỗi/cũ.
- [x] Tình huống tải lỗi và Làm mới thực tế tại máy; so sánh vùng bảo vệ.
- [ ] Hồ sơ trước push, phiên Tester và số đo metadata cuối.
- [ ] CI đúng HEAD, merge, Web-only deploy, runtime và biên nhận.

Không thay cho phân trang thực tế, thứ tự phản hồi, cuộc đua đổi phiên/
route, đầy đủ trợ năng/thiết bị/Safari/offline hay production có đăng nhập.
Toàn bộ goal vẫn mở; Motion cuối cùng. Provider/ví/dữ liệu production = 0.

- Ngày: 30/11/2026 | Trạng thái: `OPEN` (đề xuất tài liệu, `verify: NOT_RUN`)
- Repo / Branch / BASE: `manhtoangreensky-wq/toan-aas-standalone` | `codex/workspace-current-read-feedback-20261130` | `a1f62392024f1d567c80e2e82efd778c2d27ccb8`
- Tham chiếu: Issue `#689` / comment `7272883952`; PR `#837` (`DOCS_ONLY`, tested `f2c385c4`, merged `a1f62392`, CI `46381596156` gồm 2 jobs / 18 pages / 456 records / 456 PNG hashes, không deploy/restart — runtime giữ `PR83588e`)

## 1. Lỗi thực đo duy nhất (tại `f2c385c4`, cùng cây mã `a1f62392`)
- Điều kiện tái hiện có kiểm soát: 1 lần thao tác native filter (`workspace-drafts-filter`) ở locale `VI`, viewport `390x844`, dark mode, `prefers-reduced-motion: reduce`, kèm ngắt mạng trình duyệt có kiểm soát làm cạn 3 lần tự động thử lại `GET` (4 lần aborted thuộc scope sở hữu / 4 lỗi mạng dự kiến).
- Biểu hiện lỗi: thẻ lỗi hiện tại `"Chưa thể tải bản nháp"` hiển thị đồng thời với toast thành công `"Đã áp dụng bộ lọc thư viện bản nháp."`.
- Phục hồi native: bấm thử lại trực tiếp trên UI native thành công.
- Giới hạn bằng chứng đo: `2` PNG hash đã xem/xác minh, `0` lỗi runtime ngoài sở hữu, `0` request ngoài dự kiến, `ownedhostblocks = 0`, exit `0`, mã nguồn giữ nguyên (`source held`). Không phải sự cố backend tự nhiên hay production smoke.

## 2. Nguyên nhân gốc (`static/portal/integration.js`)
- Hàm `hydrateWorkspaceDrafts(filterValue, offsetValue)` merge `loading` trước `GET`, trả về danh sách item (gồm `[]` hợp lệ) khi `ready`, trả về `[]` không merge khi response cũ (`stale`), và merge `failed`/projection rỗng rồi trả về `[]` trong `catch`. Chính sách transport `GET` giữ 3 lần tự động retry (4 attempts), không retry mutation.
- Guard có sẵn: `workspaceDraftRequestIsCurrent(requestEpoch, sessionEpoch, expectedPath)` kiểm tra `requestEpoch === workspaceDraftHydrationEpoch`, `sessionEpoch === workspaceDraftSessionEpoch`, `currentPortalPath() === expectedPath`, `expectedPath` thuộc `["/workspace", "/dashboard"]`, và `Boolean(base().session && base().session.authenticated === true)`.
- Điểm lỗi: 3 khối caller gọi `toast(...)` vô điều kiện ngay sau `await hydrateWorkspaceDrafts(...)` dù kết quả `[]` phát sinh từ nhánh `failed` hoặc `stale`:
  1. `action === "workspace-drafts-filter" || action === "workspace-drafts-filter-clear"`
  2. `action === "workspace-drafts-page"`
  3. `action === "workspace-drafts-refresh"`

## 3. Phạm vi sửa đề xuất và vùng được bảo vệ
- Chỉ sửa đúng 3 khối caller trên trong `static/portal/integration.js`:
  - Trước `await hydrateWorkspaceDrafts(...)`: lưu `nextRequestEpoch = workspaceDraftHydrationEpoch + 1`, `sessionEpoch = workspaceDraftSessionEpoch`, `expectedPath = currentPortalPath()`.
  - Sau `await`: chỉ gọi `toast(...)` khi đồng thời thỏa `workspaceDraftRequestIsCurrent(nextRequestEpoch, sessionEpoch, expectedPath)` VÀ trạng thái đã merge trong `base()` bắt buộc thỏa `base().workspaceDraftReadState === "ready"` (dùng cùng một khóa `workspaceDraftReadState` trên cả `/workspace` và `/dashboard`).
  - Danh sách rỗng `[]` khi request vẫn current và `ready` tiếp tục hợp lệ để hiện toast tương ứng.
- Vùng bảo vệ (KHÔNG thay đổi):
  - Không đổi hàm/chữ ký/giá trị trả về của `hydrateWorkspaceDrafts(...)` hoặc `workspaceDraftRequestIsCurrent(...)`; không thêm helper mới, không đổi tên hàm, không lộ private symbol, không gắn test hook production.
  - Không thêm chữ UI hiển thị mới; giữ nguyên thẻ lỗi `"Chưa thể tải bản nháp"` và luồng native retry.
  - Không đổi transport/retry policy, API/DTO/bridge (`copyfast_api.py`, `copyfast_bridge.py`), auth/CSRF (`copyfast_auth.py`), backend/DB/ví (`billing.py`), provider/Bot/route-engine, ENV/secrets hay workflow deploy.

## 4. Tiêu chí nghiệm thu quan sát được (AC)
- **AC-1 (Current ready, gồm `[]` hợp lệ)**: Thao tác `filter`, `filter-clear`, `page`, hoặc `refresh` còn hiệu lực (`workspaceDraftRequestIsCurrent === true`) và sau `await` đạt trạng thái `ready` -> hiển thị đúng toast thành công của thao tác đó; không hiện thẻ lỗi.
- **AC-2 (Current failed)**: Request hiện tại thất bại sau khi cạn retry `GET` và UI hiện thẻ lỗi `"Chưa thể tải bản nháp"` -> KHÔNG hiển thị bất kỳ toast thành công nào trong 3 khối caller.
- **AC-3 (Stale / mất hiệu lực)**: Sau `await`, có request mới hơn (`workspaceDraftHydrationEpoch` đổi), đổi phiên (`workspaceDraftSessionEpoch` đổi), chuyển đường dẫn khiến đường dẫn hiện tại khác với đường dẫn đã chụp trước khi đọc (bao gồm cả trường hợp chuyển giữa `/workspace` và `/dashboard`; danh sách route được phép không phải là quyền cho phép hiển thị toast của route cũ), hoặc `session.authenticated !== true` -> KHÔNG hiển thị toast thành công (phản hồi cũ im lặng).
- **AC-4 (Phục hồi native thực tế)**: Từ thẻ lỗi `"Chưa thể tải bản nháp"`, người dùng bấm thử lại trực tiếp trên UI native thành công và chuyển về trạng thái sẵn sàng mà không cần tải lại trang.

## 5. Cổng Test-First độc lập & Yêu cầu bàn giao (`NOT_RUN`)
- Đề xuất `26` behavior unit tests độc lập chạy thật logic caller + guard (không kiểm tra chuỗi nguồn, không dùng production hook): `4` thao tác (`filter`, `filter-clear`, `page`, `refresh`) × `6` tình huống (`current ready empty []`, `current failed`, `newer request`, `session change`, `route left`, `auth revoked`) + `2` case cho ngữ cảnh `refresh` / `/dashboard`.
- Bắt buộc viết và chạy test fail trước trên BASE `a1f62392` cho nhánh failed/stale trước khi tích hợp vá 3 khối; Root review trước khi tích hợp.
- Checklist triển khai & bàn giao (giữ chưa tích ở vòng đề xuất):
  - [ ] Root duyệt đặc tả `WDR-DOCS R1` trước khi mở phiếu sửa code.
  - [ ] Chạy `26` behavior unit tests (test-first fail trước trên BASE, pass đủ sau khi vá 3 khối).
  - [ ] Đo trình duyệt native có kiểm soát ở VI `390x844` (dark/reduced): hết song song thẻ lỗi + toast thành công, native retry PASS.
  - [ ] Qua CI `webapp-quality.yml`, merge SHA mới và tách riêng bằng chứng deploy/health/live VPS nếu phát hành.

## 6. LỆCH & Giới hạn bằng chứng (`NOT_RUN`)
- **LỆCH đo trước đó**: lần chạy single-abort trước là `NOT_MEASURED` do Root bỏ sót chính sách 3 retry `GET` của app (không phải lỗi worker thật).
- **Giới hạn bằng chứng**: chẩn đoán `f2c385c4` chỉ chứng minh 1 ca filter ngắt mạng + native retry; KHÔNG chứng minh `2` response-order gốc, pagination thực tế, cross-account native, route races, full auth/AX/responsive/device/Safari/offline/cache hay signed production.
- **Mốc giữ nguyên**: `keyboard 30` và `hydration 6` scenarios tiếp tục `PASSED_HELD` có giới hạn; hạng mục Motion thực hiện `LAST`.
- **Trạng thái vòng này**: `NOT_RUN` cho mọi lệnh, test, build, CI, merge và deploy; không tự suy ra ĐẠT.
