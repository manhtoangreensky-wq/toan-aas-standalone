# SDFL Evidence — AUTH-WORKSPACE-SAVED-DRAFT-LOCALE-01 (2026-11-30)

> **Phạm vi thời gian:** Sáu AC SDFL của tài liệu này được giữ nguyên. Lỗi nhãn “Chậm” được phát hiện riêng sau đó đã sửa local bằng6dòng Antigravity,9ca mới và6góc nhìn VSP đạt; history71Node/51Python đạt. Các đoạn VSP đang chờ bên dưới là lịch sử của lần soạn bằng chứng SDFL. Xem [spec VSP](2026-11-30-voice-speed-preset-locale.md); CI/PR/deploy VSP chưa hoàn tất, không nhận production hay toàn goal đã đạt.

> Tài liệu bằng chứng độc lập theo gói `VSP-DOC-EVIDENCE R1A`. Toàn bộ số liệu lấy từ kết quả đã đo công khai; không chạy test/lệnh mới, không suy diễn `ĐẠT` cho phần chưa đo.

## 1. Phạm vi, nguồn mã và ngữ cảnh kiến trúc

- **Contract**: `AUTH-WORKSPACE-SAVED-DRAFT-LOCALE-01` — kiểm chứng bản địa (`localhost`, `390x844`, `light` + `reduced motion`) trên tài khoản tạm ký thật và DB tạm cô lập cho luồng lưu/khôi phục bản nháp `voice_tts` (alias `/voice/create -> /voice/tts`).
- **Nguồn & cây thư mục (tree)**: HEAD kiểm thử `574e9f6b2226af6b4a521023eff0d9ec3831a947` (`574e9f6b`), trùng hoàn toàn whole tree `34e64d77541699cbe3a0348863bed1797dd1415e` (`34e64d77`) với nhánh hiện tại `codex/voice-speed-preset-locale-20261130` tại `c87640a67481b6e3e48ef0e93b90acdee2961933`.
- **Kiến trúc liên quan (`MAP.md`)**: WebApp độc lập FastAPI/Python + vanilla JS/CSS (`app.py`, `copyfast_auth.py`, `static/portal/portal.js`, `static/portal/integration.js`, `static/portal/portal-i18n.js`). Khối máy sinh trong `MAP.md` mốc `20/11/2026` (`e49427e5`) giữ nguyên để tham chiếu cấu trúc module.
- **Biên an toàn & giữ nguyên trạng**: Đã chạy `2` host tạm thật (mỗi host `server.exitCode=0`, `0` boundary/host blocks), `STOP=0`, `0` lỗi outside/page/console; giữ nguyên `5` source hashes, tree và working tree sạch (`source held`). Không chạy lại `VI`, bộ `72` test kết hợp, lịch sử `380`/`283`, hay `CI 456`. `PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`, `PRODUCTION_DATA_WRITES=0`.
- **Không thay đổi ngoài phạm vi**: Không đổi Bot, engine, provider, wallet, PayOS, ENV, backend, auth, workflow, dữ liệu, login, tài khoản hay settings.

## 2. Bảng 2 locale × 3 AC đã quan sát (6 hàng mới)

| Locale | AC | Trạng thái | Quan sát chức năng đã đo tại `localhost` (`390x844`, light/reduced-motion) |
|---|---|---|---|
| EN | AC1 `NATIVE_SAVE_PERSISTED` | PASS | Nút Save thật → `draft POST` 1 → card/metadata danh sách thật chứa đúng mục đã lưu đúng `1` lần |
| EN | AC2 `NATIVE_RESUME_EXACT` | PASS | Nút Resume thật → `detail GET` 1 → form TTS chính khôi phục chính xác script/newline/`male`/`speed 0.85`/`volume 0` |
| EN | AC3 `PERSISTED_AFTER_DOCUMENT_RELOAD` | PASS | Hard reload xóa RAM/defaults, card lưu trữ thật vẫn còn, Resume `detail GET` 2 khôi phục chính xác các trường |
| ZH | AC1 `NATIVE_SAVE_PERSISTED` | PASS | Nút Save thật → `draft POST` 1 → card/metadata danh sách thật chứa đúng mục đã lưu đúng `1` lần |
| ZH | AC2 `NATIVE_RESUME_EXACT` | PASS | Nút Resume thật → `detail GET` 1 → form TTS chính khôi phục chính xác script/newline/`male`/`speed 0.85`/`volume 0` |
| ZH | AC3 `PERSISTED_AFTER_DOCUMENT_RELOAD` | PASS | Hard reload xóa RAM/defaults, card lưu trữ thật vẫn còn, Resume `detail GET` 2 khôi phục chính xác các trường |

- **Ghi chú bằng chứng**: Mỗi locale `EN` / `ZH` đạt đủ cả `3` AC chức năng (`EN 3 PASS` rồi `ZH 3 PASS`; `6` hàng mới). Ảnh PNG chỉ là bằng chứng quan sát (đã xem ảnh đại diện cho `EN`/`ZH`), không phải bản thân `AC3`.
- **VI nền trước đó**: `3` hàng `VI` giữ trạng thái `PASSED_HELD`, không chạy lại trong đợt SDFL.

## 3. Guard thật, số lượt POST/GET, phân biệt RAM/reload và PNG

- **Guard profile / dictionary / HTML**: Mỗi locale thực hiện `1` `CSRF locale POST` thật, kèm đối chiếu đọc lại cùng actor/profile (`same-actor/profile readback`), kiểm tra từ điển và thuộc tính `HTML lang` theo đúng mục tiêu `EN`/`ZH`.
- **Số lượt request & phân biệt reload/RAM**: Mỗi locale ghi nhận `Save POST = 1` (tạo card metadata trong danh sách) và `Resume detail GET = 2`. `Resume detail GET 1` đọc đúng Unicode + xuống dòng (`newline`), `male`, `speed 0.85`, `volume 0`. Sau **hard reload** (xóa trạng thái RAM và đưa UI về mặc định), card đã lưu trong DB vẫn còn và `Resume detail GET 2` khôi phục chính xác toàn bộ giá trị trên.
- **Kiểm tra PNG & giới hạn trùng trạng thái**: Đã xác minh chữ ký/dung lượng/hash của `4` file PNG thật và xem ảnh đại diện `EN`, `ZH` (bước AC3; ảnh PNG chỉ là bằng chứng, không phải bản thân `AC3`). Trong mỗi locale, `2` ảnh có trạng thái đích giống hệt nhau:
  - **EN**: `37284` bytes — SHA-256 `53707c41775bad7eb96c1e34d27806dbabdf92587bfff62cf54d9006d4cb2dc0`
  - **ZH**: `38646` bytes — SHA-256 `706a3902237c46abf6a32fda4628069c0ce2b67f5fab52f49f60793d48144e83`
  - **Giới hạn**: `4` file PNG ≠ `4` tổ hợp góc nhìn độc lập; chỉ chứng minh `2` tổ hợp locale/viewport (`EN` và `ZH` tại `390x844`), không chứng minh motion, full contrast, full AX hay signed production.

## 4. Bằng chứng giao hàng PR840 tách biệt (không phải deploy SDFL mới)

- **Code & kiểm thử PR840**: `22` files (phần app chỉ sửa 2 khối `integration.js` `+10/-5`, feature `voice_tts`, route alias `/voice/create -> /voice/tts` và save/resume), HEAD kiểm thử `574e9f6b`, merge/runtime `c87640a6`, chung whole tree `34e64d77`. Test local: `15` mới (`BASE 11 PASS 4 FAIL` → `15 PASS`), tổng hợp `72 PASS`; lịch sử Node `380` / Python `283 PASS`, metadata `214` files + `1` target `PASS` (không cộng gộp thổi phồng).
- **CI & Deploy**: CI run `46435311598` `SUCCESS` (`2` jobs / `18` pages / `456` records / `456` PNG hashes thật). Web deploy run `46442156577` `SUCCESS` là đợt triển khai/khởi động lại Web-only thật theo exact merge; chỉ phần hậu kiểm sau đó là read-only (không gọi CI/deploy là read-only): kiểm tra runtime/source `7` hashes, tracked clean, `3` dịch vụ active (`toanaas-web.service`, `toanaas-bot.service`, `nginx.service`), health valid; public `8` direct + `8` versioned + `17` cache khớp chính xác từng byte / `0` errors (hậu kiểm read-only này không phải signed UI LIVE).
- **Không có deploy mới** cho đợt kiểm chứng SDFL sau đó.

## 5. Phân tách worker/Root & tham chiếu Issue #689

- **Phân tách builder/reviewer**: `2` worker `AG4ExtraHigh` thực thi và SDFL có thêm `2` helper artifact local ngoài repo do Antigravity soạn (`host 28` dòng sau `host R1`; `runner 188` dòng do `worker R2` sửa sau khi `runner R1` thất bại `229>220` và loại bỏ boolean network). Không có file ứng dụng nào thay đổi trong SDFL. Các lỗi thiếu anchor `host`/`TASK_ID` và `schema 400 empty enum` là **lỗi packet/transport của Root**, không xếp nhầm thành lỗi code lần 2 của worker (`worker failure 2`). Kết quả có cấu trúc cũ của R1 bị bác bỏ; Root chỉ tích hợp cơ học chính xác, không tự soạn logic app/helper/test mới.
- **Biên nhận GitHub (không lộ machine path / PID / Gmail / API response)**:
  - Issue `#689`, comment `7278444064`: biên nhận cuối PR840 (cùng nội dung với PR840 comment `7282790696`) nối thêm biên nhận `SDFL-NATIVE-SIX-20261130` (đúng `12168` ký tự).
  - Issue `#689`, comment `7284086417`: hợp đồng mới `VOICE-SPEED-PRESET-LOCALE-01`.

## 6. Lỗi trộn nhãn “Chậm” giữ nguyên OPEN & giới hạn còn mở

- **Lỗi tách biệt đang OPEN**: Trên cả ảnh thật `EN` và `ZH`, ô chọn tốc độ vẫn hiển thị `“Chậm (0,85×)”` do preset Voice dùng key tương đối `option.speed.*` trong khi renderer dùng chung cần key đầy đủ (`9` bản dịch `voiceUi.option.speed.*` đã tồn tại, các bare key không có).
- **Tác vụ VSP mới chưa có số đo**: `VOICE-SPEED-PRESET-LOCALE-01` (Issue `#689` / comment `7284086417`) vẫn đang trong pha test (bản trả về `BLOCKED` R1 không phải implementation; Root đã bổ sung dữ kiện public về renderer/field cho R1A); **chưa có** app patch, kết quả test RED/GREEN, native, CI hay bằng chứng delivery. Không được dùng 6 hàng lifecycle để che lấp lỗi trộn nhãn hay đưa ra tuyên bố thành công/production/motion mới cho VSP.
- **Giữ OPEN & tách việc**: Toàn mục tiêu `ACTIVE`, `Motion LAST`, `SOURCE_GREEN_RUNTIME_OPEN`, `W3 OPEN` và mọi phần chưa chứng minh (auth lifecycle đầy đủ, `401`/races/canonical ordering, full AX/contrast/responsive, device/Safari, offline, signed production, whole locale, full motion) vẫn OPEN. Việc dọn `technicalhelp` là tác vụ tách riêng.
