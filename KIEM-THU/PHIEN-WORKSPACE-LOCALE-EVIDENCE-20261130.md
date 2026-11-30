# Phiên kiểm thử tài liệu bằng chứng WLE Locale

- **Tester ID:** `WORKSPACE-LOCALE-EVIDENCE-DOCS-01`
- **Trạng thái:** `READY_FOR_DOCS_ONLY_REVIEW` (`builder verify = NOT_RUN`)
- **Kho mã / Nhánh:** `manhtoangreensky-wq/toan-aas-standalone` — `codex/workspace-locale-evidence-20261130`
- **BASE:** `c9200c31a98ab3d6e1410b7d082701cb43be683c` | **Issue:** `#689` (WDR `#7272883952`, locale `#7275406471`, PR `#838`)
- **Đặc tả liên kết:** `docs/superpowers/specs/2026-11-30-signed-voice-music-draft-evidence.md` (`AUTH-VOICE-MUSIC-SIGNED-LOCALE-EVIDENCE-01`)
- **Phạm vi đợt này:** `DOCS_ONLY` — không chạy native mới, không tự bịa bài test tiện ích chạy được cho script cục bộ ngoài repo, không deploy/restart cho pure evidence. Toàn mục tiêu vẫn `ACTIVE`.

## 1. Bảng 6 Case IDs kiểm thử

| Case ID | Trạng thái / Kết luận | Bằng chứng đã đo / Điều kiện thực tế |
|---|---|---|
| `WLE-WDR-DELIVERY` | `ĐỐI CHIẾU TỪ CAPSULE ROOT` (signed prod `NOT_TESTED`) | PR `#838` (`HEAD` `7b3818e9eb87bd2700887c3681bf1c1acff94ddc`, merge/runtime `c9200c31a98ab3d6e1410b7d082701cb43be683c`, whole-tree `7c2201979dc1f5da4d41accfd037eb3326a358bb`): `21` file (`3` caller blocks / `36` dòng chèn ở `static/portal/integration.js`); `57` Node app test ĐẠT (`26` mới do AG viết + `31` cũ; tách riêng với `374` Node / `251` Python kiểm áp lực & reader cũ sau khi CI đầu `46403682137` có `23 PASS 3 FAIL` ở comparator logout cũ). Thực chạy `1` lượt VI `390x844` dark/giảm motion: ngắt mạng bộ lọc vượt `3` retry/`4` lần thử -> thẻ lỗi thật, `falseSuccess=false`, `Làm mới` thành công, `2` PNG. CI cuối `46406762781` ĐẠT (`18` trang, `456/456` bản ghi xác thực ĐẠT, `456` PNG, artifacts `15373154745`/`15375345724`); deploy web-only `46412844593` ĐẠT (backup+forward từ `88e3a630`, `7` hash VPS khớp, Web/Bot/nginx hoạt động, `8` direct/`8` versioned/`17` cache asset bytes khớp, chỉ restart Web); receipt PR `#838` `#7277709561` (`1952` ký tự), PR body `2753` ký tự (`4` checked, `1` signed prod open), Issue `#689` `#7272883952` (`9783` ký tự). Metadata `202` hàng, `1` Python PASS; ATC cũ `167/4/3` và `601/52` giữ nguyên. |
| `WLE-MUSIC-EN` | `ĐỐI CHIẾU TỪ CAPSULE ROOT` (`LOCAL_BOUNDED_PASS`) | Chạy Chrome `390x844` localhost trên `7b3818e9eb87bd2700887c3681bf1c1acff94ddc`, theme `dark`. Đạt `3 AC` (`AC1` lyric Unicode/newline khớp byte; `AC2` reload xóa RAM giữ tài khoản; `AC3` UI logout sang tài khoản B không rò dữ liệu A, không gọi save/estimate/confirm/provider). Khớp `2` lần đọc/ghi preference, `15` quan sát trạng thái sẵn sàng và bản dịch (không phải AC mới), kiểm PNG trong bộ `16` ảnh (`8` sản phẩm + `8` auth, `4` đã xem), host STOP exit `0`. |
| `WLE-MUSIC-ZH` | `ĐỐI CHIẾU TỪ CAPSULE ROOT` (`LOCAL_BOUNDED_PASS`) | Chạy Chrome `390x844` localhost trên cùng nguồn, theme `dark`. Đạt `3 AC` (`AC1`–`AC3`, lyric Unicode/newline khớp từng byte), `2` lần đọc/ghi preference, `15` quan sát trạng thái sẵn sàng và bản dịch, kiểm PNG tương ứng, host STOP exit `0`. |
| `WLE-VOICE-EN` | `ĐỐI CHIẾU TỪ CAPSULE ROOT` (`LOCAL_BOUNDED_PASS`) | Chạy Chrome `390x844` localhost trên cùng nguồn, theme `light`. Đạt `3 AC` (`AC1`–`AC3`, giữ `volume=0`), `2` lần đọc/ghi preference, `15` quan sát trạng thái sẵn sàng và bản dịch, `4` quan sát cảnh báo âm lượng `0`, host STOP exit `0`. Lưu ý ảnh đại diện `Voice EN` chụp lúc chuyển động đang chạy (`in-flight presentation`). |
| `WLE-VOICE-ZH` | `ĐỐI CHIẾU TỪ CAPSULE ROOT` (`LOCAL_BOUNDED_PASS`) | Chạy Chrome `390x844` localhost trên cùng nguồn, theme `light`. Đạt `3 AC` (`AC1`–`AC3`, giữ `volume=0`), `2` lần đọc/ghi preference, `15` quan sát trạng thái sẵn sàng và bản dịch, `4` quan sát cảnh báo âm lượng `0`, host STOP exit `0`. |
| `WLE-TRUTH-AND-DOCS-DELIVERY` | `NOT_RUN` (chờ review tài liệu) | Chưa kiểm tra review 2 tài liệu mới, kiểm chứng `metadata/provenance`, kết quả CI nhánh docs `codex/workspace-locale-evidence-20261130`, merge PR và biên nhận giao nhận mới. |

## 2. Xác minh và điều kiện thực thi

- **Xác minh của Builder cho 2 tài liệu mới:** `NOT_RUN` (chỉ xuất đề xuất tài liệu; chưa đọc lại tệp sau ghi, chưa chạy CI mới cho nhánh tài liệu).
- **Bằng chứng lịch sử Root đã chạy ở mốc `202` hàng metadata (trước đợt tài liệu này):**
  - `python -m pytest tests/test_p0_05d_tester_workspace.py::test_readiness_json_has_explicit_truth_and_file_metadata -q` -> `1 PASS, 0 FAIL`.
  - `git diff --check` -> `0`; phần diff ở mã app/test được bảo vệ là rỗng.
- **Quy tắc script cục bộ ngoài repo:** Các script cục bộ không nằm trong checkout này không được công bố đường dẫn máy cục bộ hay tạo lệnh chạy lại không có sẵn; chỉ mô tả hành vi thực tế và điều kiện chạy localhost `390x844` như trên. Không có lệnh nào tự suy ra `ĐẠT` khi chưa chạy (`NOT_RUN`).
- **Cổng mới của đợt tài liệu:** sau khi tích hợp và đo lại các tệp hiện tại, Root phải chạy đúng phép kiểm metadata trên cùng nguồn mới. Kết quả lịch sử `202` hàng không thay cho cổng này; bằng chứng lệnh mới được lưu ở biên nhận kiểm nhận.

## 3. LỆCH và giới hạn còn mở cần giữ nguyên

- **LỆCH — `SIGNED_WORKSPACE_PRODUCTION = NOT_TESTED`:** Chưa kiểm thử đọc lỗi thật hay nháp có đăng nhập trên production; không chuyển bằng chứng byte/source/HTTP/CI/deploy thành `LIVE PASS`.
- **LỆCH — Bootstrap xác thực gốc là `VI scaffold`:** Chưa chứng minh xác thực EN/ZH đầy đủ trên toàn bộ dashboard.
- **LỆCH — Ảnh `Voice EN` ở trạng thái `in-flight presentation`:** Không kết luận khung hình ổn định hay chuyển động bình thường; `16` PNG (`8` sản phẩm + `8` auth, `4` đã xem) chỉ chứng minh danh tính/locale/RAM, không chứng minh contrast, `AX` hay `motion PASS`.
- **LỆCH — Tránh cộng gộp số liệu:** Chỉ có `12` AC mới (`4` hàng × `3` AC); `60` quan sát trạng thái sẵn sàng và bản dịch và `8` cảnh báo âm lượng `0` không phải AC mới; Ba tiêu chí VI cũ của mỗi sản phẩm giữ `PASSED_HELD`; `57` app Node tests không cộng `374` Node/`251` Python kiểm áp lực.
- **LỆCH — `2` test thứ tự phản hồi gốc WDR (`NOT_REACHABLE_BY_FILTER_UI / NOT_MEASURED`):** Bộ lọc gốc bị gỡ khi đang tải nên không ép thao tác ẩn; `30` bàn phím (`462` tên/`432` Tab/`30` PNG) và `6` hydration (`18` trường/`6` PNG) giữ `PASSED_HELD`, không tính mới.
- **LỆCH — Phạm vi toàn mục tiêu vẫn `ACTIVE`:** `R21703` giữ `SOURCE_GREEN_RUNTIME_OPEN`, `W3` vẫn `OPEN`, `Motion` xếp `LAST`; bản nháp lưu máy chủ (đọc/ghi/thứ tự/race), hết hạn/`401`, tranh chấp phiên/tuyến, `full AX`, real reader, thiết bị thật, Safari, offline cache, toàn bộ responsive/motion, đầu ra provider, cùng CI/merge nhánh tài liệu hiện đều `NOT_RUN` / còn mở.
