# PHIÊN KIỂM THỬ SDF — AUTH-WORKSPACE-SAVED-DRAFT-01

Kiểm nhận cuối local: metadata214 tệp/kiểm riêng1 đạt/0 lỗi, các phiên
WDR/ATC/WLE giữ nguyên. Root sửa duy nhất một literal HEAD biên nhận
trong công cụ metadata sau hai lần cùng tiêu chí không đạt; logic vẫn
do Antigravity viết. Không chạy lại72/380/283 hay3 AC native.
Các mục CI/merge/deploy/signed production bên dưới vẫn chờ.

## 1. Định danh & trạng thái phiên
- **Spec / Task ID**: `AUTH-WORKSPACE-SAVED-DRAFT-01`
- **Spec tài liệu**: `docs/superpowers/specs/2026-11-30-workspace-draft-native-alias.md`
- **Repo / Nhánh**: `manhtoangreensky-wq/toan-aas-standalone` · `codex/workspace-draft-native-alias-20261130`
- **BASE**: `0855b7ca7840a4420fd437397a00bba804092ff8`
- **Candidate (private)**: `3ac2577817401fa4a330437d226b4407768e18d8`
- **Tree**: `632f6f39673d9fae71dd6fb3a553afba03419533`
- **Issue / Comment / Runtime live**: `#689` / `7278444064` / `c9200c31` (PR #838 app; PR #839 `0855b7ca` là `DOCS_ONLY`)
- **Trạng thái hiện tại**: `READY_LOCAL_PASS_DELIVERY_PENDING`
  - Mốc `LATEST_BEFORE_DISPATCH` xác nhận 5 tệp Python đạt `283 PASS / 0 FAIL`, thay thế trạng thái chờ Python cũ của `READY_LOCAL_PASS_HISTORY_AND_DELIVERY_PENDING`.
  - Giao hàng (`CI/PR/merge/deploy/signed-live/receipt`) vẫn `PENDING`; mục tiêu tổng `ACTIVE / R21703 SOURCE_GREEN_RUNTIME_OPEN / W3 OPEN / Motion LAST`; đề xuất này `verify=NOT_RUN`.

## 2. Lỗi thực tế & phạm vi sửa tối giản (theo MAP)
- **Hiện trạng trước vá (Chrome VI `390x844` light/reduced tại `/voice/tts`)**:
  - Điền 4 trường hợp lệ (`male`, `speed 0.85`, `volume 0`, `script` Unicode+xuống dòng) và bấm Lưu cho `0` draft POST sau `12s`; `0` lỗi trang/console/host; host STOP `0`; source giữ nguyên.
  - PNG lỗi đã xem & kiểm hash; không suy diễn sập backend.
  - Nguyên nhân: catalog `voice_tts.route="/voice/create"` còn form native chạy `/voice/tts`; `workspaceDraftFeatureForRoute` chỉ khớp route tuyệt đối và DTO Resume `/voice/create` dùng alias key thay vì primary TTS key.
- **Bản vá (`static/portal/integration.js`, 2 khối, `+10 / -5` dòng)**:
  - Ưu tiên khớp route tuyệt đối; chỉ khi không có mới phân giải qua `FEATURE_BY_PATH` và kiểm `web_workspace_draft_supported === true` + regex key.
  - Chỉ nhánh Resume `voice_tts` + route `/voice/create` đổi về `/voice/tts` cho restore/history/merge; các DTO/route khác giữ nguyên.
  - Giữ T0 cho chữ ký/return/export, `portal.js`, `copyfast_auth.py` (`require_account`, `require_csrf`), `billing.py`, `copyfast_api.py`, `.github/workflows/*`, provider/Bot/ENV; đảo 2 cặp tái tạo nguyên văn LF của `BASE`.

## 3. Ma trận 6 ca kiểm thử cố định (SDF)
| Ca ID | Phạm vi kiểm | Bằng chứng quan sát (Root & `LATEST_BEFORE_DISPATCH`) | Kết quả | Giới hạn chính xác |
|---|---|---|---|---|
| `SDF-LOOKUP` | Tra cứu `voice_tts` cho `/voice/tts` & guard khóa | `tests/workspace-draft-native-alias.test.mjs`: trước vá `11 PASS / 4 FAIL` (lỗi hành vi thật, 0 lỗi VM/cú pháp); sau vá `15 PASS` + `57` ca cũ (`26` WDR read + `31` draft/nav) = `72 PASS / 0 FAIL / 0 SKIP`, exit `0`, `1630.5458ms` | `LOCAL_PASS` | Batch contract Node cục bộ; không thay full pytest hay bằng chứng toàn goal |
| `SDF-SAVE` | Lưu bản nháp UI Chrome VI `390x844` light/reduced | AC1 (terminal `0`): `1` draft POST thật từ UI Save, lưu DB Web-owned, thẻ list hiện ID tạo mới (list metadata only, không seed DB/POST trực tiếp); `0` provider/quote/confirm/PATCH/archive/attach/Bot/wallet/prod; `0` lỗi/block, STOP exit `0`, source witness sạch | `LOCAL_PASS` | Web-only safe text VI `390x844`; chưa chứng minh output Bot hay production |
| `SDF-RESUME` | Resume từ DTO `/voice/create` về form `/voice/tts` | AC2: phát `GET detail #1`; backend trả `/voice/create`, UI mở đúng form `/voice/tts` + ID bản nháp, khôi phục đủ `script` Unicode+xuống dòng, `male`, `speed 0.85`, `volume 0` | `LOCAL_PASS` | Ngữ cảnh VI `390x844` light/reduced; EN/ZH saved-drafts và Safari còn MỞ |
| `SDF-RELOAD` | Hard reload (không xóa tay storage) & mở lại | AC3: reload xóa RAM/mặc định, server list vẫn còn thẻ, Resume phát `GET detail #2` khôi phục đúng giá trị. Tổng luồng native: `1` POST + `2` detail GET, `2` PNG (`38834` B/ảnh, signature+hash verified: `baf1e36a6d4b8b0b7e6812b06a5dd371d80eaa3574ea881794ceab22d1173c55`, `1` ảnh đại diện đã xem) | `LOCAL_PASS` | `2` PNG cùng trạng thái cuối (không phải `3` view mới hay bằng chứng contrast/motion); artifact ngoài checkout, chỉ mô tả luồng thực tế |
| `SDF-PROTECTED` | Cổng hồi quy lịch sử, rào auth/CSRF & biên sạch | Auth/CSRF/billing/provider/Bot giữ T0; `0` dữ liệu thật/raw marker/UUID/account/token/API body. Lịch sử tách riêng: Node 5 tệp (finite 2-pair inverse + pressure trong helper WDR/`testcurrentread`, fixture cũ giữ nguyên) `380 PASS / 0 FAIL / 0 SKIP` (`2868.8613ms`, exit `0`); Python 5 tệp theo `LATEST_BEFORE_DISPATCH` (R2 1-signal được nhận) `283 PASS / 0 FAIL`, exit `0`, `11.14s` (không rerun app/native/Node) | `LOCAL_PASS` | Không cộng `380`/`283` vào `72` ca app hay `3` AC native; full auth / race / `401` còn MỞ |
| `SDF-DELIVERY` | PR, CI, merge, deploy Web-only, signed live, biên nhận | Chưa push/PR/CI/merge/deploy; VPS `toanaas-web.service` vẫn ở `c9200c31`. Root kiểm `git diff --check` (`0`), metadata/provenance, tài liệu spec/vận hành/đối chiếu/Tester, 1 PR -> CI/artifacts -> merge -> deploy `/opt/toanaas/webapp` -> runtime/assets/signed live -> biên nhận `#689` | `PENDING` | `NOT_RUN` / `SIGNED_UI_LIVE_NOT_TESTED`; cấm kết luận live/phát hành trước khi giao thật |

## 4. Tách biệt số liệu lịch sử & nền đã giao
- **Không trộn đếm**: `72` ca app duy nhất (`15` mới + `26` WDR read + `31` draft/navigation) và `3` AC native tách biệt hoàn toàn với `380` ca Node và `283` ca Python; giữ nguyên toàn bộ mốc WDR/WLE trước đây.
- **Nền đã giao trước (không tính là SDF AC mới)**:
  - PR #839 `DOCS_ONLY` (merged `0855b7ca`, tested `ec52830c`, CI `46417595207`: 2 jobs / 18 pages / 456 records / 456 PNG hashes, artifacts `15380330045`, `15378928605`; Issue `#689` `7275406471` / 6379 chars; PR #839 `7279192654` / 1228 chars; body 1718 chars, 3 checked).
  - Mốc cũ: WDR `57` Node / `374` Node / `251` Python / `205` metadata; VoiceMusic EN/ZH `12` AC / `16` PNG / `60` obs / `8` cảnh báo.

## 5. Lệnh tái lập tham chiếu trong repo
- `node --test tests/workspace-draft-native-alias.test.mjs`
- `node --test tests/workspace-draft-current-feedback.test.mjs tests/workspace-draft-save-contract.test.mjs tests/workspace-drafts-vietnamese-purity.test.mjs tests/voice-workspace-draft-navigation.test.mjs tests/music-workspace-draft-navigation.test.mjs`
- *Ràng buộc*: Root đã chạy gộp batch `72` ca (`1630.5458ms`); hai lệnh trên chỉ là lệnh tái lập sẵn có trong repo, **không** yêu cầu chạy lại nhóm đã đạt và **không** phải kết quả thực thi mới (`verify=NOT_RUN`).

## 6. LỆCH & Phạm vi còn MỞ (`goal ACTIVE`)
- **LỆCH**:
  - `AG test R1` (`289` dòng) & `R2` (`282` dòng) vượt `FILE_LINE_CAP` `280` dòng -> Root bỏ `2` dòng trống về `280` dòng (lỗi thiếu schema công khai/flags/gender mặc định/DTO oracle ban đầu thuộc Root).
  - `Python R1` lệch `229 PASS / 54 FAIL` (lỗi giả `BASE_NOOP_FALSE_SIGNAL` do `"restoreRoute"` khớp `"restoreRouteRequired"`) -> `LATEST_BEFORE_DISPATCH` xác nhận `Python R2` đạt `283 PASS / 0 FAIL` (`11.14s`).
  - `2` PNG native trùng SHA-256 vì cùng chụp trạng thái form cuối (`1` ảnh đại diện đã xem); không suy diễn đã đạt contrast, responsive hay motion.
  - Phiên đề xuất hiện tại `verify=NOT_RUN`; production chưa chạy signed Save/Resume (`SIGNED_UI_LIVE_NOT_TESTED`).
- **Phạm vi còn MỞ**: EN/ZH saved-drafts, full auth / race / `401`, Safari/thiết bị, full AX / responsive, offline cache, đầu ra provider/Bot, **Motion (`LAST`)**, và toàn bộ cổng giao hàng `SDF-DELIVERY`.
