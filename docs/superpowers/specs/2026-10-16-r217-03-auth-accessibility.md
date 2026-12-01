# R217-03 — Auth lifecycle, first paint và accessibility

## Checkpoint01/12/2026 — current Workspace401, phạm vi hẹp

`AUTH-WORKSPACE-STALE-SESSION-01` đã25unitGREEN và một nativeVI390×844
trên checkpoint42b43c65: native logout tabB, drafts401/authme401 tabA,
documentlogin thật đúnglang/next/passwordrỗng/nooldactor/nofalse-success.
HaiPNG/5sourcehash/hostSTOP0/0unexpected đã kiểm. Test lịch sử khôi
phục80Node/122Python theo latestcase, haioldPythonfail ngoài nhóm giữ.
Spec `2026-12-01-workspace-current401-handoff.md` có ranh giới cụ thể.
ChưaCI/merge/deploycurrent/signedproduction; không đóng R217-03/W3,
fullauth/race/expiry/alllocale/fullAX/contrast/device/Safari/offline/motion.
Các dòng VSPpending/PR840 bên dưới là lịch sử: PR841 đã giao riêng
CI46493948101/deploy46499526611/runtimed987a9f8. Không chạy lặp VSP.

> **Cập nhật số đo VSP:** Candidate `644fd1c9` đã có9ca mới đạt,6góc nhìn/tương tác thực tế `VI/EN/ZH × tts/saved`,6PNG/3hostSTOP0/0lỗi; history71Node/51Python đạt. Bản sửa chỉ6dòng chuyển khóa nhãn Voice, không đổi auth/backend/draft. Các câu VSP chưa đo bên dưới là lịch sử, xem [spec VSP](2026-11-30-voice-speed-preset-locale.md).
>
> Không đóng `SOURCE_GREEN_RUNTIME_OPEN`, W3, fullAX/contrast/responsive/auth/race/401/device/Safari/offline/production/motion bằng các số đo hẹp này. Metadata/CI/PR/deploy VSP còn chờ; runtime vẫn PR840, toàn goal ACTIVE/Motion LAST.

## Checkpoint mới nhất — 2026-11-30 (SDFL `AUTH-WORKSPACE-SAVED-DRAFT-LOCALE-01` & ranh giới PR840)

- **Tài liệu bằng chứng kèm theo**: [2026-11-30-saved-draft-locale-evidence.md](2026-11-30-saved-draft-locale-evidence.md) (`docs/superpowers/specs/2026-11-30-saved-draft-locale-evidence.md`).
- **Trạng thái giữ nguyên**: `SOURCE_GREEN_RUNTIME_OPEN`, `W3 OPEN`, toàn mục tiêu `ACTIVE`, `Motion LAST`; giữ nguyên toàn bộ lịch sử bên dưới.
- **Phạm vi hẹp mà 6 hàng mới chứng minh**: `EN 3 PASS` rồi `ZH 3 PASS` tại `localhost` (`390x844`, light/reduced-motion, tài khoản/DB tạm ký thật; `VI` 3 hàng giữ `PASSED_HELD`, không chạy lại) trên nguồn `574e9f6b` / tree `34e64d77` (`SDFL-NATIVE-SIX-20261130`, Issue `#689` comment `7278444064`). Mỗi locale xác nhận đủ 3 AC chức năng của bản nháp `voice_tts` (`/voice/create -> /voice/tts`) kèm guard (`CSRF locale POST 1`, readback actor/profile + từ điển + `HTML lang`): `AC1 NATIVE_SAVE_PERSISTED` (Save thật → `draft POST 1` → list card chứa mục lưu đúng 1 lần), `AC2 NATIVE_RESUME_EXACT` (Resume thật → `detail GET 1` → form TTS chính khôi phục script/`newline`/`male`/`speed 0.85`/`volume 0`), `AC3 PERSISTED_AFTER_DOCUMENT_RELOAD` (hard reload xóa RAM/defaults, card lưu trữ vẫn còn, Resume `detail GET 2` khôi phục chính xác); `2` host tạm `server.exitCode=0`, `0` boundary/outside/page/console blocks, `STOP=0`, `PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`, `PRODUCTION_DATA_WRITES=0`.
- **Giới hạn ảnh & deploy**: `4` PNG chỉ là bằng chứng quan sát (không phải bản thân `AC3`), chứng minh `2` tổ hợp locale/viewport (`EN` `37284` B; `ZH` `38646` B — mỗi locale 2 ảnh trùng trạng thái đích). PR840 (merge `c87640a6`, `22` files, CI `46435311598`, Web deploy `46442156577` là deploy/restart Web-only thật với hậu kiểm runtime/assets/health read-only) là bằng chứng giao hàng tách biệt trước đó; SDFL không deploy mới.
- **Không đóng các hạng mục chưa chứng minh**: không đóng auth lifecycle đầy đủ, `W3`, broad accessibility / full AX / contrast / responsive, signed production (`signed UI LIVE`), thiết bị thật / Safari, offline / races / `401` / canonical ordering, whole locale hay full motion.
- **Lỗi trộn nhãn đang OPEN & VSP mới chưa đo**: ảnh thật `EN`/`ZH` vẫn hiển thị `“Chậm (0,85×)”` (preset dùng `option.speed.*` thay vì `voiceUi.option.speed.*`). Hợp đồng `VOICE-SPEED-PRESET-LOCALE-01` (Issue `#689` comment `7284086417`) vẫn đang ở pha test (`BLOCKED` R1 không phải implementation; R1A đã được Root bổ sung dữ kiện public), chưa có app patch/RED/GREEN/native/CI/delivery; không tuyên bố thành công/production/motion mới cho VSP. Việc dọn `technicalhelp` tách riêng.

---


> **Checkpoint `2026-11-30` — `AUTH-WORKSPACE-SAVED-DRAFT-01`** · `STATUS: LOCAL_ALIAS_NATIVE_PASS_RELEASE_PENDING` · **`R217-03: SOURCE_GREEN_RUNTIME_OPEN`**
> Xem chi tiết ranh giới tại [spec `2026-11-30-workspace-draft-native-alias.md`](./2026-11-30-workspace-draft-native-alias.md) (Issue `#689` / `7278444064`).
>
> - **Ranh giới thay đổi auth/a11y:** Bản vá chỉ sửa `2` block (`+10/-5`) trong `static/portal/integration.js` cho alias `/voice/create` ↔ `/voice/tts` của `voice_tts` (giữ chặt `web_workspace_draft_supported === true` và regex key). Không đụng `copyfast_auth.py`, signed session, CSRF, backend, API, `401` handling, provider hay Bot.
> - **Mức đã chứng minh:** Chrome `VI 390x844 light/reduced` `3 AC PASS` (cùng tài khoản, hard reload không xóa storage thủ công; chỉ chứng minh lưu/khôi phục text an toàn phía Web); `72 PASS` JS, `380 PASS` Node riêng, và theo **`LATEST_BEFORE_DISPATCH`** (thay thế riêng cổng Python R2 `PENDING` trước đó) `5` file Python đạt **`283 PASS, 0 FAIL`** (`exit 0`, `11.14s`).
> - **Chưa chứng minh trong R217-03 (vẫn `OPEN`):** `SIGNED_UI_LIVE=NOT_TESTED` (chưa thử Save/Resume trên tài khoản ký production; Bản đã triển khai giữ `c9200c31`), full auth lifecycle, race conditions, `401`, full accessibility (`AX`), contrast/motion (2 PNG cùng endstate `baf1e36a...` không phải bằng chứng contrast/motion), Safari/device thật, `EN`/`ZH`, `W3=OPEN`, `Motion LAST`.
> - **Nguyên tắc lịch sử:** Không gộp lỗi ATC baseline cũ thành PASS; giữ nguyên toàn bộ tài liệu R217-03 bên dưới.

## Checkpoint mới nhất — 30/11/2026 (`WORKSPACE-LOCALE-EVIDENCE-DOCS-01`)

> Phạm vi lịch sử: nội dung chờ bên dưới là lịch sử gốc; checkpoint này chỉ cập nhật bằng chứng 12 AC cục bộ cho Voice/Music EN/ZH và giữ trạng thái `R217-03` ở `SOURCE_GREEN_RUNTIME_OPEN`. Nhánh tài liệu `codex/workspace-locale-evidence-20261130` (BASE `c9200c31a98ab3d6e1410b7d082701cb43be683c`) là `DOCS_ONLY` / giao nhận `PENDING`, không đổi runtime.

| Sản phẩm × Locale | Giao diện & Viewport | AC1 (Tách nháp RAM & giữ mode/history) | AC2 (Reload xóa RAM, giữ phiên) | AC3 (UI logout/tài khoản B sạch A, giữ nháp B) |
|---|---|---|---|---|
| `Music EN` | `dark` · `390x844` | `LOCAL_PASS` (Unicode/newline byte-exact, không reload) | `LOCAL_PASS` (cùng tài khoản, không xóa storage tay) | `LOCAL_PASS` (không gọi save/estimate/confirm/provider) |
| `Music ZH` | `dark` · `390x844` | `LOCAL_PASS` (Unicode/newline byte-exact, không reload) | `LOCAL_PASS` (cùng tài khoản, không xóa storage tay) | `LOCAL_PASS` (không gọi save/estimate/confirm/provider) |
| `Voice EN` | `light` · `390x844` | `LOCAL_PASS` (giữ `volume 0`, không reload) | `LOCAL_PASS` (cùng tài khoản, không xóa storage tay) | `LOCAL_PASS` (không gọi save/estimate/confirm/provider) |
| `Voice ZH` | `light` · `390x844` | `LOCAL_PASS` (giữ `volume 0`, không reload) | `LOCAL_PASS` (cùng tài khoản, không xóa storage tay) | `LOCAL_PASS` (không gọi save/estimate/confirm/provider) |

- **Nguồn & xác thực locale thật**: chạy trên `7b3818e9eb87bd2700887c3681bf1c1acff94ddc` (cùng tree `7c2201979dc1f5da4d41accfd037eb3326a358bb` / runtime `c9200c31a98ab3d6e1410b7d082701cb43be683c`), `4` lượt Chrome localhost cô lập (`Voice` thật nền `light`, `Music` thật nền `dark`, chỉ `390x844`); mỗi lượt thoát sạch host `exit 0`, không lỗi console/request. Tài khoản QA tạm đăng nhập thật ghi profile preference qua CSRF bình thường và đọc lại identity/profile locale (chỉ ghi cho actor QA tạm, không chạm hồ sơ thật hay production); native profile, từ điển giao diện, `HTML lang` và `URL lang` đều khớp sau đổi tab, lịch sử trình duyệt, reload và đăng nhập tài khoản B. Riêng `URL lang` không đủ làm bằng chứng locale, và bootstrap VI trên auth dashboard vẫn chỉ là scaffold, không phải full signed EN/ZH auth.
- **Số đo chống thổi phồng & giới hạn ảnh**: tổng đúng `12` hàng AC mới (`8` kiểm tra preference thực = `2`/lượt; `60` quan sát ready/copy = `15`/lượt — không tính thành `60` AC riêng; `8` quan sát cảnh báo Voice `volume 0` = `4`/locale). Đã kiểm tra chữ ký/bytes/hash `16` ảnh PNG (`8` product + `8` auth scaffold) và xem trực tiếp `4` ảnh đại diện product: ảnh chỉ chứng minh danh tính, locale và trạng thái RAM, không chứng minh contrast/AX/motion đạt; ảnh `Voice EN` là khung hình đang chuyển động nên không suy ra settled frame hay normal motion. Mốc VI `3`/product, keyboard (`30`/`462` names/`432` Tabs/`30` PNG) và hydration (`6`/`18` fields/`6` PNG) giữ `PASSED_HELD`, không chạy lại.
- **Tài liệu & trạng thái còn mở**: xem Issue `#689` bình luận `7275406471` (`3337` ký tự) và [docs/superpowers/specs/2026-11-30-signed-voice-music-draft-evidence.md](./2026-11-30-signed-voice-music-draft-evidence.md). `R217-03` giữ nguyên `SOURCE_GREEN_RUNTIME_OPEN` (`W3` `OPEN`, `Motion` `LAST`, `SIGNED_WORKSPACE_PRODUCTION=NOT_TESTED`); vẫn mở đối với canonical server-saved draft/order/race, expiry/`401`, session/route races, full AX/screen reader/thiết bị thật/Safari/offline cache/all responsive/full motion/đầu ra provider.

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
