# Web boot live check — 2026-12-08 (Asia/Saigon)

Đang đọc và áp dụng skill owner-governed-codex cho task này.

## Phạm vi

Xác minh lỗi Web bị kẹt ở `Đang khởi tạo giao diện…` trên `/dashboard` và
`/subdub` sau đợt Web-only đã triển khai. Đây là kiểm tra runtime/UI; không
đổi route, engine, provider, model, ENV, ví, worker hoặc dữ liệu.

## Bằng chứng runtime

- VPS Web source SHA: `532f838b5f1d6671a6c97437ddf4e75d0f0bf136`
  (`fix(deploy): rotate VPS webapp backup directories to keep 5 newest (#874)`).
- SHA trên `main` bao gồm các bản SubDub customer-copy trước đó, trong đó có
  `e404f0515a23cb92125c941fa4ba30ea6d06017d`.
- `toanaas-web.service`: `active`.
- `nginx.service`: `active`.
- `toanaas-web.service` `NRestarts`: `0`.
- `/health` trả:

  ```json
  {"ok":true,"app":"TOAN AAS Web App","entrypoint":"app.py","version":"P0.WEBAPP.COPYFAST1"}
  ```

- Public static endpoints:
  - `/static/portal/portal.js` → HTTP `200`, JavaScript.
  - `/static/portal/integration.js` → HTTP `200`, JavaScript.
  - `/static/portal/service-worker.js` → endpoint tồn tại trong source/runtime
    (curl probe riêng bị lỗi ký tự newline ở wrapper, không dùng làm bằng chứng
    PASS).

## Bằng chứng live UI

### `/subdub`

Authenticated browser tab đã render đầy đủ:

- Tiêu đề `Trung tâm Phụ đề & Lồng tiếng · TOAN AAS`.
- Bốn tab chế độ: phụ đề, dịch phụ đề, lồng tiếng, phụ đề + lồng tiếng.
- Các giai đoạn nguồn dữ liệu, thiết lập, kiểm tra trước khi tạo.
- Khu vực tiện ích Chrome và các nút:
  `Dịch & Lồng tiếng Tab Chrome ngay`, `Phụ đề nổi (PiP)`,
  `Âm thanh lồng tiếng: Bật`.
- Sau hydration, tài khoản hiển thị `admin`, số dư `500 Xu`, nút live được
  bật.
- Console log của tab sau boot: `[]` ở mức `error`/`warn`.
- Không còn trạng thái treo `Đang khởi tạo giao diện…`.

### `/dashboard`

Authenticated browser tab đã render đầy đủ:

- Tiêu đề `Tổng quan · TOAN AAS`.
- Các launcher Video AI, Ảnh AI, Giọng đọc AI, Phụ đề & Lồng tiếng,
  Nội dung và Âm nhạc AI.
- Các khu vực tài khoản, dự án, bản nháp và kết nối Telegram.
- Trang đã đi qua bootstrap/hydration; trạng thái tải dữ liệu tài khoản có thể
  hiện `Thử lại` khi API dữ liệu riêng không trả đủ, nhưng không còn kẹt ở
  màn hình khởi tạo.

## Kết luận

```text
WEB_BOOT_SUBDUB=PASS
WEB_BOOT_DASHBOARD=PASS
WEB_RUNTIME_HEALTH=PASS
WEB_SERVICES=PASS
WEB_RESTARTS=0
CONSOLE_ERROR_WARN=0 (SubDub live tab)
PROVIDER_CALLS=0
WALLET_MUTATIONS=0
ROUTE_ENGINE_PROVIDER_SCOPE=UNCHANGED
```

Nút live capture đã hiện và có thể bắt đầu quy trình chọn tab, nhưng chuỗi
native tab capture → ASR → dịch → TTS → Stop → SRT không thuộc acceptance gate
của lỗi boot này; không tuyên bố C2 live acceptance từ kiểm tra này.

## GitHub checkpoint

- Báo cáo đã được khóa bằng commit docs-only
  `3b7006b9` (`docs(web): record live boot verification`).
- Nhánh đã push thành công:
  `codex/web-boot-live-check-20261208`.
- PR #873 vẫn giữ checkpoint triển khai trước đó. GitHub CLI/browser session
  hiện chưa xác thực để đăng thêm comment trực tiếp vào PR; vì vậy chưa tạo PR
  mới hoặc merge docs-only. Không có thay đổi runtime nào chờ deploy.
