# AUTH-WORKSPACE-SAVED-DRAFT-01 — Alias route native `/voice/tts` cho bản nháp đã lưu

- **ID:** `AUTH-WORKSPACE-SAVED-DRAFT-01`
- **STATUS:** `LOCAL_ALIAS_NATIVE_PASS_RELEASE_PENDING`
- **Cập nhật kiểm nhận cuối:** metadata214 tệp/kiểm riêng1 đạt, giữ đầy đủ
  WDR/ATC/WLE. Công cụ metadata có hai lần sai cùng literal HEAD của biên
  nhận WLE; Root chỉ sửa đúng một hằng sau đủ hai lần. Không viết logic
  ứng dụng/test/công cụ thay Antigravity; CI/merge/deploy vẫn chờ.
- **Issue / Tham chiếu:** Issue `#689` (comment `7278444064`); không kèm thay đổi chữ UI khách hàng.
- **Repo / Nhánh:** `manhtoangreensky-wq/toan-aas-standalone` — `codex/workspace-draft-native-alias-20261130`
- **BASE / Candidate / Tree:** `0855b7ca7840a4420fd437397a00bba804092ff8` / `3ac2577817401fa4a330437d226b4407768e18d8` / `632f6f39673d9fae71dd6fb3a553afba03419533`
- **Trạng thái giao hàng:** Chưa push/PR/CI/merge/deploy cho đợt SDF; runtime đã triển khai giữ `c9200c31` (bản ứng dụng PR `#838`).
- **Tài liệu liên quan:** [Kế hoạch tổng R217](../plans/2026-10-16-webapp-uiux-product-parity-master-plan-r217.md) · [Checklist R218](../../../reports/audit/WEBAPP-BOT-PARITY-UIUX-MASTER-CHECKLIST-R218.md) · [Spec R217-03](./2026-10-16-r217-03-auth-accessibility.md)

## 1. Lỗi thực tế (Actual RED) và nguyên nhân gốc

- **Tái hiện thực tế:** Trên bản trước sửa (`VI`, `390x844`, `light/reduced`) tại màn `/voice/tts`, người dùng nhập 4 trường vô hướng hợp lệ (`male`, `speed=0.85`, `volume=0`, `script` có Unicode + xuống dòng) và bấm nút `Save` thật.
- **Biểu hiện:** Sau `12s` ghi nhận `0` request `POST` tạo draft; `0` lỗi page/console/host block; `STOP 0` / mã nguồn giữ nguyên; ảnh chụp lỗi thực tế đã xem và kiểm tra hash (không suy đoán lỗi backend).
- **Nguyên nhân gốc:** Catalog trả `voice_tts.route = "/voice/create"`, trong khi form native chạy ở `/voice/tts`. Hàm `workspaceDraftFeatureForRoute` chỉ đối chiếu khớp route chính xác nên `Save` không tìm thấy feature trong catalog; đồng thời DTO `Resume` canonical create dùng alias RAM key trong khi form TTS chính yêu cầu key của TTS.

## 2. Bản vá tối thiểu (2 block trong `static/portal/integration.js`, `+10 / -5`)

- **Block 1 (khớp catalog theo route alias):** Giữ ưu tiên khớp route catalog chính xác; chỉ khi không khớp mới phân giải key qua `FEATURE_BY_PATH` đóng sẵn rồi tìm lại đúng dòng catalog theo key đó, giữ nguyên điều kiện `web_workspace_draft_supported === true` và kiểm tra regex key.
- **Block 2 (Resume `voice_tts` về primary TTS):** Chỉ áp dụng khi `Resume` cho `voice_tts` có route chính xác `/voice/create` → quy về primary `/voice/tts` nhất quán cho `restore` / `history` / `merge`; mọi DTO và route khác giữ nguyên.
- **Bất biến phạm vi:** Không đổi chữ ký hàm, giá trị trả về, export; không thêm helper/map/registry/portal mới; không sửa `copyfast_auth.py`, backend, auth, CSRF, API, retry, provider, wallet, Bot, engine, ENV hay workflow. Hoàn tác 2 cặp chỉnh sửa khôi phục chính xác BASE theo từng LF.

## 3. Tác giả & quá trình soát (Authorship)

- **App code:** Antigravity (`AG app R1`, CLI hiện có không relogin) thực hiện đúng 2 block (`+10/-5`) trong `static/portal/integration.js`.
- **Test mới (cộng dồn thành phần):** `AG test R1` vượt trần `280` dòng (`289`); `AG test R2` đạt ngữ nghĩa/schema nhưng còn `282` dòng (cùng 2 lỗi thật `FILE_LINE_CAP`). Root chỉ xóa đúng `2` dòng trống để đạt `280` dòng (Root không viết logic app/test; các thiếu sót ban đầu về schema công khai/cờ/mặc định gender rỗng/oracle route DTO thuộc phía Root).
- **Cổng hồi quy JS/Python:** `AG JS` viết bộ kiểm tra nghịch đảo 2 cặp cho reader cũ + pressure vào helper/test đọc WDR sẵn có (giữ nguyên fixture/kỳ vọng cũ). `AG Python R1` vấp 1 lỗi thật `BASE_NOOP_FALSE_SIGNAL`; `AG Python R2` chỉnh đúng 1 mảnh tín hiệu và được chấp nhận.

## 4. Bằng chứng đo được (tách bạch, không cộng gộp)

- **15 test JS thực thi mới** (helper / map / UUID guard / Resume caller): trên `BASE` đạt `11 PASS, 4 FAIL` (lỗi hành vi thật, `0` lỗi VM/setup/syntax); sau patch đạt `15 PASS`.
- **Batch JS ảnh hưởng (`app72`):** `15` mới + `26` WDR read + `31` draft/navigation sẵn có = **`72 PASS, 0 FAIL, 0 SKIP`** (`exit 0`, `1630.5458ms`). Không phải full pytest hay bằng chứng hoàn tất toàn mục tiêu.
- **Nghiệm thu Chrome native thực tế (`VI 390x844 light/reduced`, `terminal 0`, `3 AC PASS`):**
  - `AC1`: Bấm `Save` UI thật → `1` draft `POST` → DB sở hữu bởi Web lưu và list chỉ trả metadata; card thực tế chứa `id` vừa tạo (không chèn fixture DB hoặc POST trực tiếp).
  - `AC2`: Bấm `Resume` native → `GET` chi tiết lần 1 → khôi phục đúng `script` (Unicode + xuống dòng), `male`, `speed=0.85`, `volume=0` và đúng route/form/draft id của primary TTS.
  - `AC3`: Hard reload (xóa RAM/defaults, cùng tài khoản, không xóa storage thủ công) → danh sách từ server vẫn giữ card; `Resume` → `GET` chi tiết lần 2 khôi phục nguyên giá trị đã lưu.
  - **Chi tiết mạng & ảnh:** Đúng `1` draft `POST` + `2` detail `GET`; `0` provider/quote/confirm/PATCH/archive/attach/Bot/wallet/dữ liệu production. Backend DTO trả route `/voice/create`, UI về đúng primary TTS. `2` file PNG (`38834` bytes/file, SHA-256: `baf1e36a6d4b8b0b7e6812b06a5dd371d80eaa3574ea881794ceab22d1173c55`) trùng hash do chụp cùng trạng thái kết thúc (không phải 2 tổ hợp view mới; đã xem 1 ảnh đại diện; không chứng minh contrast/motion). `0` page/console/host block, `STOP exit 0`, source witness sạch.
- **Cổng hồi quy Node (riêng biệt, không cộng vào `72`):** `5` file Node bị ảnh hưởng đạt **`380 PASS, 0 FAIL, 0 SKIP`** (`exit 0`, `2868.8613ms`).
- **Cổng hồi quy Python (riêng biệt, cập nhật theo `LATEST_BEFORE_DISPATCH`):**
  - *Mốc lịch sử trước đó:* `AG Python R1` đạt `229 PASS, 54 FAIL` trên `283` ca vì tín hiệu `"restoreRoute"` khớp nhầm token cũ `"restoreRouteRequired"` (`1` lỗi thật `BASE_NOOP_FALSE_SIGNAL`); `AG Python R2` từng ở trạng thái `PENDING`.
  - *`LATEST_BEFORE_DISPATCH` (chỉ thay thế đúng cổng Python pending đó, không chạy lại app/native/Node):* Bản sửa đúng 1 tín hiệu của `AG Python R2` được chấp nhận; **`5` file Python bị ảnh hưởng: `283 PASS, 0 FAIL`**, `exit 0`, `11.14s`.
- **Bằng chứng đã giao trước đó (giữ mốc riêng, không tính thành SDF AC mới):** PR `#839` (`DOCS_ONLY`) đã merge tại `0855b7ca` (test tại `ec52830c`, CI `46417595207`: 2 jobs, 18 pages, 456 records, 456 PNG hashes thật; artifacts `15380330045` / `15378928605`; Issue `#689` comment `7275406471`, PR `#839` comment `7279192654`, body 1718 chars). Các mốc WDR (`57 Node / 374 Node / 251 Python recovery / 205 metadata`) và Voice/Music EN/ZH (`12 AC / 16 PNG / 60 obs / 8 warning`) giữ nguyên tách biệt.

## 5. Giới hạn phạm vi, LỆCH và phần còn mở

- **LỆCH / Chưa kiểm thử:** Proposal tài liệu hiện tại chưa chạy lệnh kiểm chứng (`verify=NOT_RUN`); chưa có push/PR/CI/merge/deploy cho candidate `3ac25778`.
- **Ranh giới chứng minh:** Mới chứng minh text an toàn lưu trữ phía Web ở chế độ local `VI`; chưa chứng minh đầu ra chuẩn của Bot, tranh chấp đồng thời (race), hay toàn bộ luồng auth. Tuyệt đối không gộp các ca baseline ATC cũ thất bại vào trạng thái PASS.
- **Trạng thái mở (`OPEN` / `NOT_TESTED`):** `SIGNED_UI_LIVE=NOT_TESTED` (chưa Save/Resume trên tài khoản ký production); `R217-03=SOURCE_GREEN_RUNTIME_OPEN`; `W3=OPEN`; toàn mục tiêu=`ACTIVE`; `Motion=LAST`. Còn mở: saved-drafts `EN`/`ZH`, full auth lifecycle, race conditions, `401`, thiết bị/Safari thật, full AX, responsive ngoài `390x844`, offline cache, đầu ra provider thật.

## 6. Thứ tự đóng gói & kiểm tra sau khi áp sửa (chưa thực thi)

1. Áp đúng 4 chỉnh sửa tài liệu (spec mới này + chèn mốc đầu tài liệu vào `r217`, `R218`, `r217-03`, giữ nguyên toàn bộ lịch sử cũ; không tạo thêm file app/test/utility).
2. Root kiểm tra neo tiêu đề duy nhất, giữ nguyên lịch sử cũ, đọc đối chiếu số liệu thật và chạy `git diff --check` đạt `0`.
3. Hoàn thiện tài liệu vận hành / đối chiếu gốc-hiện tại / Tester / metadata / provenance / `1` PR duy nhất → chờ CI xanh + artifacts + merge + deploy Web-only đúng SHA + runtime/assets/receipt rồi mới cập nhật trạng thái phát hành.
