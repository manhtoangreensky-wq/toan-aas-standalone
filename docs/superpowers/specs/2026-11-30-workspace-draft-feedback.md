# WDR-DOCS R1 — Đặc tả phạm vi lỗi và hướng sửa phản hồi Bản nháp Workspace

> **Mốc cập nhật bàn giao — 30/11/2026 (`WORKSPACE-LOCALE-EVIDENCE-DOCS-01`, `DOCS_ONLY`)**: chỉ đánh dấu các điều kiện cục bộ, tài liệu, CI, merge và deploy đã đạt thực tế sau khi lập đặc tả; giữ nguyên toàn bộ các đoạn chờ lịch sử bên dưới và **không** đóng toàn bộ đặc tả WDR hay `native-races`.

- **Đã đạt ở mức cục bộ, CI, merge & deploy Web-only (`PR #838`)**: HEAD `7b3818e9eb87bd2700887c3681bf1c1acff94ddc` đã merge về `c9200c31a98ab3d6e1410b7d082701cb43be683c` (tree `7c2201979dc1f5da4d41accfd037eb3326a358bb`), đúng `21` tệp (phạm vi app chỉ `3` khối caller + `36` dòng trong `static/portal/integration.js` + `26` unit test mới; không đổi helper/return/API/retry/auth/CSS/locale/backend/workflow). Unit app đạt `57` Node test riêng (`26` mới + `31` sẵn có), tách riêng với bộ kiểm khôi phục cục bộ `374` Node / `251` Python `PASS 0 FAIL 0 SKIP` (sau lượt đầu `46403682137` có `23 PASS / 3 FAIL` ở bộ so sánh logout cũ) và metadata `202` dòng / `1` Python target `PASS`.
- **Đã đạt browser witness, CI cuối, deploy & biên nhận**: `1` lượt Chrome `390x844` VI (nền tối/giảm chuyển động) ngắt mạng đọc filter qua `3` GET retry / `4` lượt thử hiện card lỗi thật (`falseSuccess = false`), `Làm mới` phục hồi đạt (`2` PNG, `0` unowned/host error); CI cuối `46406762781` đạt cả 2 job (`18` trang, `456/456` bản ghi auth, `456` PNG, artifact `15373154745` / `15375345724`); deploy `46412844593` `SUCCESS` từ `88e3a630` (khớp `7` hash nguồn trên VPS, chỉ restart Web, Web/Bot/nginx hoạt động, health hợp lệ, tài sản `8` direct / `8` versioned / `17` cache khớp); biên nhận Issue `#689` (`7272883952`) và `PR #838` (`7277709561`).
- **Bổ sung bằng chứng locale EN/ZH cục bộ (không thêm tính năng mới)**: trên cùng nguồn `7b3818e9eb87bd2700887c3681bf1c1acff94ddc` (`Chrome 390x844`, Issue `#689` comment `7275406471`), đạt đúng **12 dòng AC mới** (`Music EN/ZH` × `3` AC nền tối, `Voice EN/ZH` × `3` AC nền sáng) xác minh hành vi bản nháp RAM hiện có (`16` PNG chữ ký/byte/hash = `8` sản phẩm + `8` auth scaffold, xem mắt `4` ảnh; `8` kiểm tra preference QA tạm, `60` quan sát sẵn sàng/copy và `8` quan sát `volume 0` không phải AC độc lập; `1` cấu hình hash 64-hex trong helper cục bộ đã được sửa từ 48-hex sau khi `prepare` báo lỗi).
- **LỆCH & hạng mục bắt buộc giữ mở (CẤM tuyên bố đạt toàn spec)**: **`SIGNED_WORKSPACE_PRODUCTION = NOT_TESTED`** (chưa đo thao tác đọc lỗi đã đăng nhập trên production thật); `2` test thứ tự phản hồi gốc vẫn `NOT_REACHABLE_BY_FILTER_UI / NOT_MEASURED`; chưa đóng toàn bộ WDR / `native-races`, server-saved draft (read/write/order/race), expiry/401, session/route races, scaffold auth VI vs full auth EN/ZH, full AX/screen-reader/Safari/thiết bị thật/offline cache/full motion (ảnh Voice EN đang chuyển khung; ảnh chỉ chứng minh identity/locale/RAM), `R21703 SOURCE_GREEN_RUNTIME_OPEN`, `W3 OPEN`, `Motion LAST`. Đợt tài liệu `codex/workspace-locale-evidence-20261130` là `DOCS_ONLY`, chưa có CI/merge/deploy mới (`verify = NOT_RUN`).

---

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
