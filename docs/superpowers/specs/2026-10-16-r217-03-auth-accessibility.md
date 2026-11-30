# R217-03 — Auth lifecycle, first paint và accessibility

## Bằng chứng bổ sung có giới hạn — 30/11/2026

- **Trạng thái tổng thể:** Giữ nguyên `R217-03` ở mức `SOURCE_GREEN_RUNTIME_OPEN`, toàn bộ mục tiêu vẫn ở trạng thái `ACTIVE`.
- **Bằng chứng bàn phím (`KEYBOARD-02`, Issue #689 bình luận `7264657626`):** Đã kiểm tra 30 góc nhìn mới trên localhost gồm 3 ngôn ngữ VI, EN, ZH cho cả đăng nhập (`login`) và đăng ký (`register`) tại độ rộng 390 (`light`) cùng 768 và 1440 (`light` và `dark`), chiều cao 844, chế độ giảm chuyển động (`reduced motion`). Ghi nhận 462 quan sát tên trợ năng (AX-name), 432 bước phím Tab và 30 ảnh PNG với 0 phát hiện lỗi (`findings`) và 0 lỗi (`errors`), máy chủ tạm dừng với mã thoát 0 và giữ nguyên mã nguồn. Bằng chứng cũ gồm 6 góc nhìn 390 `dark` và 5 chuyển hướng phía máy chủ được giữ tách riêng, không chạy lại.
- **Bằng chứng hydrate (`HYDRATION-01`, bình luận `7264753188`):** Đã chạy 6 kịch bản (lưu ý đây là 6 kịch bản, không phải 6 góc nhìn duy nhất mới): giữ tạm yêu cầu `GET` providers thực tế ở cục bộ rồi cho tiếp tục nguyên trạng, không giả lập thành công. Vùng chính (`primary`), biểu mẫu (`form`), tiêu điểm (`focus`) cùng 18 ô nhập liệu, giá trị, thuộc tính, vùng chọn `[3, 8]` và sai lệch hình học `<= 1 px` được giữ nguyên; vùng social (`social region`) được cập nhật; thu được 6 ảnh PNG, 0 lỗi, 0 lượt submit và máy chủ tạm dừng với mã thoát 0.
- **Tách biệt phạm vi bằng chứng:** Kết quả kiểm tra độ tương phản công khai của PR #835 (8 góc nhìn, 24 mẫu) là tách biệt với bằng chứng W3 trên localhost ở trên.
- **Phần còn lại:** Cần mở rộng kiểm chứng cho auth, bản nháp (`draft`), tranh chấp đồng thời (`race`), cùng `reservation`, `first paint` và `normal motion`; trợ năng đầy đủ (`full AX`), trình đọc màn hình (`screen reader`), thiết bị thật, trình duyệt Safari, ngoại tuyến (`offline`) và các trang thật sau đăng nhập trên Web phục vụ khách. Hạng mục chuyển động (`motion`) thực hiện sau cùng.

---

**Status:** `SOURCE_GREEN_RUNTIME_OPEN`
**Wave:** W3

## File có thể sửa

- `static/portal/portal-auth.js`
- `static/portal/portal.js`
- `static/portal/portal-first-paint.css`
- `templates/portal_shell.html`
- auth/accessibility regression tests.

## Cấm sửa

Không đổi cơ chế session/signature/CSRF, provider call, user data, route policy hoặc
thực hiện đăng nhập production.

## Thi công cụ thể

1. Chỉ một auth entry lifecycle; Promise hydrate không gọi render làm cắt animation hoặc
   đổi chiều cao provider.
2. Unauthenticated direct route redirect trước khi hiển thị dashboard shell; giữ `next`
   an toàn và không open redirect.
3. Skeleton mô phỏng sidebar/header/KPI; không dùng spinner trống duy nhất.
4. Skip link tới `#portal-main`, main `tabindex=-1`, label/aria-busy/autocomplete/focus
   và lỗi gần field.
5. Modal/drawer có focus management, Escape/Back, disabled/loading/success/failed state.

## Acceptance

- Route chưa auth không chớp nội dung protected trước redirect.
- Auth hydrate giữ layout ổn định, provider card không nhảy chiều cao.
- Tab order theo visual order; mọi interactive control có accessible name.
- `prefers-reduced-motion` vẫn hiển thị nội dung ngay.

## Verify

```powershell
python -m pytest tests/test_auth_entry_motion_contracts.py tests/test_auth_first_paint_cls_contracts.py -q
node --test tests/auth-telegram-popup-order.test.mjs tests/auth-pwa-install-control.test.mjs
node --check static/portal/portal-auth.js
```

Nếu bundled Python không chạy, ghi lỗi harness thật và giữ `RUNTIME_UNAVAILABLE`; không
đổi lệnh thành PASS giả.

## Source closeout 2026-10-16

- Auth entry layout contract fixed: `.portal-auth-page` starts content at the top with
  `align-items:start`, `align-content:start`, and `padding-top:68px`.
- Responsive contract boundary now stops before the later Admin drawer layer, so the
  auth three-row `brand → locale → actions` check does not inspect unrelated CSS.
- Direct source checks for the entry layout and responsive three-row contract pass.
- Node auth/customer/motion regression: `31/31`; auth/PWA focused: `16/16`.
- Authenticated browser route matrix and runtime AX/console/network evidence remain open.

## Bounded runtime evidence —30/11/2026,notwhole-speccloseout

AUTH-ENTRY-KEYBOARD-01 trênactualFastAPI/Chrome,VI/EN/ZH,
login/register,390×844dark/reducedmotion:6views,90namedfocuscontrol
observations,84post-skipTabsteps,skipEnterfocusmain,Entershow/hide6forms.
NămprotectedGET(/dashboard,/studio,/subdub,/voice/tts,/music)trả307
về/login?next=...,khôngprotectedHTML.6PNGhashes,hostexit0,
0finding/pageerror/consoleerror/unexpected,sourceheld.

Chưa đo hydrationreservation/focusrace,tablet/desktop/lightAX,
screenreaderthật/device/Safari/signedproduction/fullmotion.
Khôngsuyserverredirectthànhtoànclientflash/lifecycle.
ẢnhfocuslộcontrastHiện/Ẩn3.055997:1;phiếu riêng30/11auth-password-
toggle-contrast xửlý1rule,native72PASSlight/dark3901440,khôngđổi
semantics/layout/ring/motion. Cảspecvàparentgoalvẫnmởphầnchưacóbằngchứng.
