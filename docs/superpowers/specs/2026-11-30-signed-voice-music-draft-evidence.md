# Đặc tả bằng chứng cục bộ bản nháp RAM có đăng nhập (Voice & Music EN/ZH)

- **Spec ID:** `AUTH-VOICE-MUSIC-SIGNED-LOCALE-EVIDENCE-01`
- **Trạng thái:** `LOCAL_BOUNDED_PASS_NOT_SIGNED_PRODUCTION` (KHÔNG phải đạt toàn mục tiêu)
- **Kho mã / Nhánh tài liệu:** `manhtoangreensky-wq/toan-aas-standalone` — `codex/workspace-locale-evidence-20261130`
- **BASE:** `c9200c31a98ab3d6e1410b7d082701cb43be683c` | **Issue:** `#689` (bình luận locale `#7275406471`, `3337` ký tự; WDR `#7272883952`)
- **Mã nguồn & cây đã đo:** `7b3818e9eb87bd2700887c3681bf1c1acff94ddc` / whole-tree `7c2201979dc1f5da4d41accfd037eb3326a358bb` (khớp runtime PR `#838`)
- **Phạm vi đợt này:** `DOCS_ONLY` — không chức năng mới, không đổi mã app/test/workflow, không deploy/restart/chạy LIVE mới.

## 1. Bối cảnh và ma trận 4 hàng × 3 AC (= 12 AC mới)

Bốn lượt chạy độc lập trên localhost bằng Chrome thật, viewport di động `390x844`, dùng tài khoản QA dùng một lần (disposable QA accounts) lưu tùy chọn ngôn ngữ qua luồng CSRF bình thường và đọc lại danh tính/locale hồ sơ (`2` lần kiểm tra preference/lượt = `8` lần). Mỗi lượt dừng host với mã thoát `0`, nguồn đối chiếu khớp, cây Git sạch và không lỗi phát sinh.

| Sản phẩm | Locale | Theme thực tế | Số AC mới | Kết quả cục bộ | Ghi chú bằng chứng |
|---|---|---|--:|---|---|
| `Music` | `EN` | `dark` | `3` | `LOCAL_BOUNDED_PASS` | AC1–AC3 đạt; lyric Unicode/newline khớp từng byte |
| `Music` | `ZH` | `dark` | `3` | `LOCAL_BOUNDED_PASS` | AC1–AC3 đạt; lyric Unicode/newline khớp từng byte |
| `Voice` | `EN` | `light` | `3` | `LOCAL_BOUNDED_PASS` | AC1–AC3 đạt; ảnh chụp đang chuyển động (`in-flight presentation`) |
| `Voice` | `ZH` | `light` | `3` | `LOCAL_BOUNDED_PASS` | AC1–AC3 đạt; giữ `volume=0` và cảnh báo âm lượng |

- **Tổng hợp số AC:** đúng `12` AC mới (`4` hàng × `3` AC). Ba tiêu chí `VI` trước đây của mỗi sản phẩm giữ trạng thái `PASSED_HELD`, không chạy lại và không cộng vào `12` AC này.

## 2. Định nghĩa chính xác 3 tiêu chí chấp nhận (AC1–AC3)

1. **AC1 — Nháp RAM tách biệt theo phiên biên tập:** Các trường vô hướng (scalar) tự nhập trong nháp RAM giữ nguyên chế độ và lịch sử hiện tại mà không làm reload trang (`no document reload`); ở `Voice` giữ `volume=0`; ở `Music` giữ nguyên từng byte ký tự Unicode và dấu xuống dòng trong lời bài hát.
2. **AC2 — Reload trang xóa sạch nháp RAM:** Khi reload trang, nháp RAM được đưa về mặc định nhưng vẫn giữ nguyên tài khoản đăng nhập hiện tại, không xóa storage thủ công.
3. **AC3 — Đăng xuất UI thật và chuyển tài khoản B cùng ngữ cảnh trình duyệt:** Sau đăng xuất UI thật và đăng nhập tài khoản dùng một lần B trong cùng browser context, không có giá trị nào của tài khoản A lọt sang ở cả hai chế độ; nháp mới của tài khoản B vẫn giữ khi chuyển chế độ. Không gọi `save`, `estimate`, `confirm` hay đầu ra nhà cung cấp (`provider output`).

## 3. Ranh giới bằng chứng ảnh, quan sát lặp và xác thực ngôn ngữ

- **Khớp đa lớp locale thực tế:** Hồ sơ gốc, từ điển giao diện, thuộc tính `<html lang>` và URL đích đều khớp ngôn ngữ mục tiêu sau khi chuyển tab, đổi lịch sử, reload và chuyển tài khoản B. Chỉ riêng `lang` trên URL **không** phải là bằng chứng locale.
- **Giới hạn ghi dữ liệu & auth:** Việc ghi locale tạm thời chỉ tác động trên tài khoản QA dùng một lần mới tạo, không chạm hồ sơ thật hay production. Bootstrap bảng điều khiển đăng nhập gốc là khung `VI` (`VI scaffold`), **không** phải bằng chứng xác thực EN/ZH đầy đủ.
- **Chống thổi phồng số lượng:** `60` quan sát trạng thái sẵn sàng và bản dịch (`15`/lượt × `4` lượt) là quan sát lặp, **không phải** `60` AC độc lập và không phải kiểm tra thao tác sao chép. `8` quan sát cảnh báo âm lượng `0` hiển thị trên `Voice` (`4`/locale) là quan sát phụ trợ, không tính thêm AC.
- **Bằng chứng ảnh PNG:** Đã kiểm tra chữ ký, dung lượng byte và mã băm `16` ảnh PNG (`8` ảnh sản phẩm + `8` ảnh khung auth) và xem trực quan `4` ảnh đại diện sản phẩm. Ảnh chỉ chứng minh danh tính, locale và nháp RAM — **không** chứng minh tương phản màu, khả năng tiếp cận (`AX`) hay đạt chuyển động (`motion PASS`). Ảnh `Voice EN` đang ở trạng thái `in-flight presentation`, cấm suy diễn thành khung hình đứng yên hoặc chuyển động bình thường.
- **An toàn công bố:** Không xuất đường dẫn hay định danh nội bộ của máy điều phối, thông tin đăng nhập hoặc dữ liệu thật; bằng chứng công khai tóm tắt tại Issue `#689` bình luận `#7275406471`.

## 4. Sự thật về quyền tác giả và xử lý leo thang

- Antigravity (`AG`) viết toàn bộ host, helper và các phân mảnh strict schema.
- Lượt `R1` của runner dừng `BLOCKED` đúng quy định do packet từ Root thiếu thân wrapper và giao diện đầu vào — đây là thiếu sót của packet Root, **không phải** lỗi của worker.
- Lượt `R2` gặp `1` lỗi fallback strict schema (được `AG-R3` sửa đúng phân mảnh sản phẩm) và tạo helper hash `Voice` sai độ dài `48` ký tự hex; lượt `R3` nhận nhầm là đã có chuỗi `64` hex (cùng lỗi gốc `PIN_HELPER_HASH`, `2` lần thất bại thật).
- Sau khi lệnh prepare thực tế trả `RED` (exit `1`), Root chỉ sửa **duy nhất một** chuỗi literal hash từ `48` thành `64` ký tự hex, giúp bước prepare `EN/ZH` đạt `GREEN 0` và lượt chạy native thật đạt chuẩn. Không tuyên bố Root viết toàn bộ hạ tầng hay có `0` lượt can thiệp triển khai từ Root.

## 5. Giới hạn lịch sử và phạm vi toàn mục tiêu còn mở

- **Toàn mục tiêu vẫn `ACTIVE`:** `R21703` ở trạng thái `SOURCE_GREEN_RUNTIME_OPEN`, `W3` vẫn `OPEN`, `Motion` xếp sau cùng (`LAST`).
- **Hạng mục chưa được đóng bởi bằng chứng mới:** Đọc/ghi/thứ tự/tranh chấp (`race`) của bản nháp lưu chuẩn trên máy chủ; hết hạn phiên/`401` và tranh chấp phiên/tuyến; kiểm thử tiếp cận đầy đủ (`full AX`), trình đọc màn hình thật, thiết bị thật, Safari, bộ nhớ đệm ngoại tuyến, toàn bộ responsive, toàn bộ motion, đầu ra provider và `SIGNED_WORKSPACE_PRODUCTION = NOT_TESTED`.
- **Giữ nguyên mốc cũ & lịch sử:** `2` bài kiểm thử gốc về thứ tự phản hồi của WDR vẫn `NOT_REACHABLE_BY_FILTER_UI / NOT_MEASURED` (không ép thao tác ẩn khi bộ lọc bị gỡ lúc đang tải). Bằng chứng bàn phím (`30` case / `462` tên / `432` Tab / `30` PNG) và hydration (`6` case / `18` trường / `6` PNG) giữ `PASSED_HELD`, không chạy lại và không cộng thành lượt xem mới.
- **Nguyên tắc lịch sử:** Các đoạn pending cũ chỉ được cập nhật bằng mốc mới nhất tương ứng, bảo toàn toàn bộ lịch sử và không đóng checkbox hàng loạt. Nhánh tài liệu `codex/workspace-locale-evidence-20261130` hiện đang chờ review tài liệu, CI và merge mới.
