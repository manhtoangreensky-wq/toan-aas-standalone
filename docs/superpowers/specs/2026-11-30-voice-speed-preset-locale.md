# Đặc tả hẹp: Bản địa hóa nhãn gợi ý tốc độ đọc Voice (`VSP`)

> **Cập nhật nghiệm thu sau đề xuất:** Sáu góc nhìn native `VI/EN/ZH × /voice/tts,/voice/saved` đã đạt trên candidate `644fd1c9` trong Chrome localhost `390x844`, sáng/giảm chuyển động. Cả sáu có nhãn/ARIA đúng locale, ba giá trị đúng thứ tự, thao tác chọn thật và giữ hành vi một chiều cũ. Ba host `STOP exit0`, 0 lỗi trang/console/request ngoài phạm vi; 5 hash nguồn/HEAD/tree giữ nguyên mỗi lượt. Sáu PNG đã kiểm chữ ký/bytes/hash, xem ba ảnh đại diện. Biên nhận `VSP-NATIVE-SIX-20261130`, Issue689/comment7284086417. Không chạy lại sáu AC Save/Resume SDFL.
>
> Phần native chờ bên dưới là checkpoint lịch sử trước khi chạy, nay được thay bằng kết quả trên. Lịch sử nguồn cũ, metadata/prepush, CI/merge/deploy và signed production vẫn mở; runtime phục vụ khách vẫn PR840 `c87640a6`. Root chỉ cập nhật số đo/báo cáo và gỡ định danh tiến trình khỏi tài liệu công khai; logic ứng dụng/test/helper do Antigravity soạn.

> **Đối chiếu lịch sử đã khép:** Sau adapter hữu hạn một record của6dòng mới, Node71đạt/0lỗi/0skip (15229.2639ms,exit0), Python51đạt/0lỗi (15.95s,exit0). Giữ mọi fixture/pin/kỳ vọng cũ, canonicalLF tương thíchWindows/Linux, không thay app hay chạy lại nhóm9/63ca và6native. Chỉ metadata/provenance/CI/phát hành còn chờ.

- **Phạm vi & danh tính**: Standalone WebApp (`manhtoangreensky-wq/toan-aas-standalone`, Issue 689), BASE `c87640a67481b6e3e48ef0e93b90acdee2961933`, nhánh `codex/voice-speed-preset-locale-20261130`, candidate `644fd1c9d73807c9092c525fc5e1363fe921dd4d` (tree `52099156f7958a35f521fbe5c9f1aea52ba79cf2`).
- **Trạng thái mục tiêu**: Toàn bộ mục tiêu chưa hoàn tất (`ACTIVE`), Motion xếp cuối (`LAST`); `PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`, `PRODUCTION_DATA_WRITES=0`; không chi trả hay ghi dữ liệu production.
- **Hiện trạng candidate & production**: Candidate sạch gồm đúng 2 tệp (`static/portal/portal.js` +6 dòng trong mapper; `tests/voice-speed-preset-locale.test.mjs` 229 dòng, ghép từ đề xuất R1A + R2 của AG với 1 literal escaping độc lập do AG cung cấp); Root không tự viết code app/test/helper mới. Chưa push, chưa tạo PR, chưa chạy CI/merge/deploy mới; runtime production vẫn giữ PR 840 (`c87640a6`).

## 1. Lỗi tái hiện được

- Trên cả hai form Voice TTS (`voice` và `voiceSaved`), cả giao diện tiếng Anh (`en`) và tiếng Trung (`zh`) đều hiển thị nhãn tiếng Việt `"Chậm (0,85×)"`, `"Chuẩn (1,0×)"`, `"Nhanh (1,2×)"`.
- Nguyên nhân gốc: định nghĩa trường `speed` trong `static/portal/portal.js` lưu `presets[].labelKey` dạng khóa tương đối (`option.speed.0.85`, `option.speed.1.0`, `option.speed.1.2`), còn `renderFields` gọi `uiText(preset.labelKey, ...)` yêu cầu khóa đầy đủ `voiceUi.option.speed.*` đang có sẵn trong `static/portal/portal-i18n.js`.
- Bằng chứng RED trên BASE `c87640a6` (`node --test tests/voice-speed-preset-locale.test.mjs`): exit 1; 9 ca kiểm thử (3 PASS / 6 FAIL / 0 skip / 0 cancel, 998.078 ms). Cả 6 lỗi là `ERR_ASSERTION/deepStrictEqual` tại dòng 112 cho `vi`/`en`/`zh` × `voice`/`voiceSaved` (thực tế đều trả về mảng tiếng Việt thay vì mảng kỳ vọng độc lập: `vi` `["0,85× — chậm hơn","1,0× — mức chuẩn","1,2× — nhanh hơn"]`, `en` `["0.85× — slower","1.0× — standard","1.2× — faster"]`, `zh` `["0.85× — 较慢","1.0× — 标准","1.2× — 较快"]`).

## 2. Phạm vi sửa hẹp (Allowlist) và bất biến bảo vệ

- **Sửa duy nhất ở mapper**: trong nhánh `if (voiceTask)` của `renderFormCard` thuộc `static/portal/portal.js` (từ 20 lên 26 dòng, +6 dòng chèn), chỉ khi `field.name === "speed"` và có `presets`, ánh xạ đúng 3 khóa tương đối hữu hạn `option.speed.*` sang tiền tố `voiceUi.` trong các object mới (`fresh objects`), giữ nguyên object field/preset gốc.
- **Giữ nguyên ngoài allowlist**: khóa đã đủ tiền tố (`voiceUi.option.speed.0.85`), khóa lạ/không rõ, object không có `labelKey`, tuple `[value, label]`, chuỗi/số thuần, cùng mọi trường/preset khác đều giữ nguyên. Không sửa `renderFields`, `safeText`, `uiText`, `voiceUiText`, `portal-i18n.js`, metadata, giá trị, route, actions, state, auth/CSRF, API, draft, backend hay engine. Đảo ngược đúng 6 dòng chèn khôi phục nguyên bản `portal.js` BASE (`c87640a6`, chuẩn hóa LF).
- **Bất biến được bảo vệ**: giá trị và thứ tự `["0.85","1.0","1.2"]`, lựa chọn `0.85`/`1.0`/`1.2`, `min: 0.1`, `max: 2`, `step: 0.05`, trạng thái `disabled`, duy nhất 1 input gửi form `name="speed"` và không gắn `name` cho `select[data-portal-field-preset="speed"]`, nhãn ARIA `presetLabel` (`vi`: `"Tốc độ đọc gợi ý"`, `en`: `"Suggested reading speed"`, `zh`: `"建议语速"`), `volume_percent` (`min` 0 / `max` 200 / `step` 10 / `default` 100, bảo toàn giá trị 0), thoát HTML/Unicode qua `safeText`, và không đột biến dữ liệu tại chỗ.

## 3. Kết quả kiểm tra cục bộ và lỗi nền đã biết

- `node --check static/portal/portal.js`: exit 0.
- `tests/voice-speed-preset-locale.test.mjs` dùng `portalI18n`/`uiText`/`voiceUiText`/`renderFields` và từ điển `portal-i18n.js` thật: từ BASE 3 PASS / 6 FAIL lên candidate `644fd1c9` đạt 9/9 PASS.
- Chạy gộp 1 lệnh 7 tệp Node (`voice-speed-preset-locale`, `voice-controls-contract`, `voice-default-gender-capability`, `voice-input-feedback`, `voice-workspace-draft-navigation`, `voice-clone-touch-contract`, `voice-stt-form-presentation`): 66 tổng / 63 PASS / 3 FAIL / 0 skip / 0 cancel (1361.0542 ms, exit 1). Không kết luận cả batch này ĐẠT.
- **Lỗi nền đã biết**: cả 3 ca FAIL đều ở `tests/voice-stt-form-presentation.test.mjs` (`"STT empty results describe a transcript, not a missing audio output"` cho `vi`/`en`/`zh`) do `ReferenceError: normalizePath` chưa được định nghĩa trong VM fixture cũ. Chạy đối chứng riêng tệp đó trên `portal.js` BASE bất biến (`git show c87640a6`): 27 tổng / 24 PASS / 3 FAIL y hệt (140.2459 ms, exit 1) -> 0 lỗi mới trong cụm ảnh hưởng. Không sửa fixture STT cũ; 6 dòng Save/Resume SDFL gốc giữ riêng, không chạy lại.

## 4. Thay đổi CI duy nhất (1 dòng)

- Trong `.github/workflows/webapp-quality.yml`, tại bước `Video Studio locale and navigation presentation regressions`, chỉ thêm 1 dòng lệnh sau `run: |` (trước `node --test tests/auth-toggle-contrast-history.test.mjs`):
  `node --test tests/voice-speed-preset-locale.test.mjs`
- **Lý do**: bước này liệt kê tường minh từng tệp hồi quy trình bày; nếu không bổ sung dòng lệnh trên, ca kiểm thử mới `tests/voice-speed-preset-locale.test.mjs` sẽ không được thực thi trong CI. Không sửa bất kỳ lệnh, assertion, pin, fixture, quyền hay job nào khác.

## 5. Trình tự thực hiện và các cổng đang chờ

- **Trình tự chuẩn**: test RED -> bản vá AG -> review & kiểm tra hồi quy -> kiểm tra native -> cập nhật lịch sử/metadata/phiên Tester/pre-push -> CI chính xác -> merge / deploy Web-only / kiểm tra runtime, assets và biên nhận.
- **Đã hoàn thành**: (1) test RED trên BASE (`tests/voice-speed-preset-locale.test.mjs`), (2) bản vá AG 6 dòng trên `portal.js`, (3) review nguồn & chạy cụm hồi quy 7 tệp.
- **Đang chờ (PENDING — chưa có bằng chứng, không tự suy ĐẠT)**:
  - Chụp/kiểm tra 6 màn hình preset native mới (`VI/EN/ZH × tts/saved`, helper đang chuẩn bị; `NOT_RUN`, chưa có PASS native).
  - Cập nhật lịch sử, metadata/task manifest phía Root, tích hợp phiên Tester `KIEM-THU/PHIEN-VOICE-SPEED-PRESET-LOCALE-20261130.md` và rà soát trước push.
  - Chạy CI chính xác (YAML parse + 1 dòng lệnh mới trong `.github/workflows/webapp-quality.yml`) khi mở PR.
  - Merge -> deploy Web-only (`.github/workflows/deploy-vps.yml`) -> kiểm tra runtime, assets và biên nhận sau deploy (Motion xếp cuối).
