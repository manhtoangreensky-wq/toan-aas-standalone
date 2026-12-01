# PHIEN KIEM THU — WDR-FAILURE-FEEDBACK-01 (`WDR-TESTER R1`)

> **Mốc cập nhật phiên kiểm thử — 30/11/2026 (`WORKSPACE-LOCALE-EVIDENCE-DOCS-01`, `DOCS_ONLY`)**: giữ nguyên toàn bộ `6` mã case và lịch sử kiểm thử gốc bên dưới; cập nhật biên nhận thực tế của `PR #838`, bằng chứng locale EN/ZH mới và phần `WDR-DELIVERY` còn chưa đo.

- **Biên nhận thực tế đã đo cho WDR (`PR #838`, Issue `#689` comment `7272883952`, biên nhận `7277709561`)**: HEAD `7b3818e9eb87bd2700887c3681bf1c1acff94ddc` đã merge vào `c9200c31a98ab3d6e1410b7d082701cb43be683c` (tree `7c2201979dc1f5da4d41accfd037eb3326a358bb`); unit app đạt `57` Node test (`26` mới thay cho `5 PASS / 21 FAIL` trên `a1f62392` + `31` sẵn có); CI đầu `46403682137` có `23 PASS / 3 FAIL` ở bộ so sánh logout cũ và vượt qua ở CI sau với `374` Node / `251` Python `PASS 0 FAIL 0 SKIP` (không cộng gộp vào `57`, metadata `202` dòng / `1` Python target `PASS`).
- **Browser witness, CI cuối & deploy Web-only đã đo**: `1` lượt Chrome `390x844` VI ngắt mạng đọc filter qua `3` GET retry / `4` lượt thử hiện card lỗi thật (`falseSuccess = false`), `Làm mới` phục hồi đạt (`2` PNG, `0` unowned/host error); CI cuối `46406762781` đạt cả 2 job (`18` trang, `456/456` bản ghi auth, `456` PNG, artifact `15373154745` / `15375345724`); deploy `46412844593` `SUCCESS` từ `88e3a630` (khớp `7` hash nguồn trên VPS, chỉ restart Web, Web/Bot/nginx hoạt động, health hợp lệ, tài sản `8` direct / `8` versioned / `17` cache khớp).
- **Bổ sung bằng chứng locale EN/ZH cục bộ (`Issue #689` comment `7275406471`)**: trên cùng mã `7b3818e9eb87bd2700887c3681bf1c1acff94ddc` (`Chrome 390x844`), đạt đúng **12 dòng AC mới** (`Music EN/ZH` × `3` AC nền tối, `Voice EN/ZH` × `3` AC nền sáng; `16` PNG = `8` sản phẩm + `8` auth scaffold, xem mắt `4` ảnh; `8` kiểm tra preference QA tạm, `60` quan sát sẵn sàng/copy và `8` quan sát `volume 0` không phải AC độc lập; chỉ xác minh bản nháp RAM hiện có). Các phần VI `3`/sản phẩm, keyboard (`30/462/432/30`), hydration (`6/18/6`) giữ mốc `PASSED_HELD` (không chạy lại).
- **LỆCH & phần `WDR-DELIVERY` chưa đo (`NOT_TESTED` / `NOT_RUN`)**: **`SIGNED_WORKSPACE_PRODUCTION = NOT_TESTED`** (bằng chứng byte/source/HTTP/CI/deploy không thay cho kiểm thử đọc lỗi đã đăng nhập trên production thật); `2` test thứ tự phản hồi gốc vẫn `NOT_REACHABLE_BY_FILTER_UI / NOT_MEASURED`; ảnh Voice EN là khung đang chuyển động và ảnh chỉ chứng minh identity/locale/RAM (không chứng minh contrast/AX/motion); chưa đóng server-saved draft, expiry/401, session/route races, scaffold auth VI vs full auth EN/ZH, full AX/device/Safari/provider, `R21703 SOURCE_GREEN_RUNTIME_OPEN`, `W3 OPEN`, `Motion LAST`. Nhánh `codex/workspace-locale-evidence-20261130` là `DOCS_ONLY` trên `BASE c9200c31a98ab3d6e1410b7d082701cb43be683c`, chưa chạy CI/merge/deploy mới và chưa cập nhật metadata ở bước này (`verify = NOT_RUN`).

---

## Cập nhật cùng PR #838 — 30/11/2026

CI đầu `46403682137` có ba lỗi so sánh toàn nguồn ở kiểm tra đăng xuất
cũ; phần kiểm có đăng nhập phía sau bị skip, không coi là đạt.
Hai phần test-only từ Antigravity đã kiểm nhận:374 Node/251 Python
đạt,0 lỗi/0 skip. Giữ toàn bộ ứng dụng, mọi mẫu/kỳ vọng cũ và workflow.
Sáu case bên dưới giữ nguyên ID; WDR-DELIVERY tiếp tục chưa đánh dấu.
Không chạy lại57 ca ứng dụng hoặc tình huống native đã đạt chỉ để đếm.

- **Spec / ID**: `WDR-FAILURE-FEEDBACK-01` (`docs/superpowers/specs/2026-11-30-workspace-draft-feedback.md`)
- **Repo / Branch**: `manhtoangreensky-wq/toan-aas-standalone` | `codex/workspace-current-read-feedback-20261130`
- **BASE / Candidate**: `a1f62392024f1d567c80e2e82efd778c2d27ccb8` -> `a98cd6a03a6e642861caeeff13d1ab3b1dc5f4b2` (tree `e35ba6463cb551d843fda72196f5f6cff232227a`)
- **Tracker**: Existing Issue `#689` (contract comment `7272883952`) + local manifest `KIEM-THU/PHIEN-WORKSPACE-READ-FEEDBACK-20261130.md` (historical prior session stays)
- **Session State**: `WDR-TESTER R1` **READY** (bounded local result on Root-measured capsule; not complete delivery or whole goal)
- **Flags**: `worker_verify=NOT_RUN` | `genuine_fail=0` | `delivery=pending` | `whole_goal=false` (`Whole goal ACTIVE; motion LAST`)

## 1. Local Test Groups (Root-Measured Capsule; Worker `NOT_RUN`)

- **Group 1 — New WDR current-feedback contract (`26` cases: `filter`, `filter-clear`, `page`, `refresh`)**:
  `node --test tests/workspace-draft-current-feedback.test.mjs`
  - BASE `exit 1`: `26` total, `5 PASS`, `21 FAIL` (all 21 wrong-toast assertions; 0 setup/syntax errors).
  - Candidate `exit 0`: `26 PASS`, `0 FAIL`.
- **Group 2 — Existing workspace-draft contracts & navigation (`31` cases)**:
  `node --test tests/workspace-draft-save-contract.test.mjs tests/workspace-drafts-vietnamese-purity.test.mjs tests/voice-workspace-draft-navigation.test.mjs tests/music-workspace-draft-navigation.test.mjs`
  - Candidate `exit 0`: `31 PASS`, `0 FAIL`.
- **Combined unique WDR Node total**: **`57 PASS` / `0 FAIL`** (`26 + 31`).
  - Root checks: `node --check` (`integration.js`/test) `exit 0`, `git diff --check` `exit 0`, reverse 3 replacements matches BASE remainder byte-exact.
  - Historical ATC counts (`167 PASS / 4 FAIL / 3 setup ERROR` on same BASE; `601 Node / 52 Python` test-only recovery) are excluded and not relabeled as WDR or worker-authored.

## 2. Six Acceptance Gates

- [x] `WDR-CURRENT-READY` — **Checked (local capsule)**: `+36` lines across 3 caller blocks in `static/portal/integration.js` capture next request epoch, session epoch, and current path before `await`, requiring `workspaceDraftRequestIsCurrent === true` and `workspaceDraftReadState === "ready"` after `await` (`hydrateWorkspaceDrafts` returns `[]` for `ready-empty`, `failed`, `stale`). Verified in `57 PASS / 0 FAIL` unique local Node cases. **Limits**: 26 new unit cases use a controlled hydration boundary, not actual route/session races, pagination, or response ordering.
- [x] `WDR-CURRENT-FAILED` — **Checked (local capsule)**: Failed read suppresses false-success toast (`26 PASS / 0 FAIL` vs `21` BASE wrong-toast failures). Native `exit 0` (VI `390x844` dark/reduced): controlled browser network abortion exhausts `3` GET retries (`4` attempts); failed card observed, `falseSuccess=false`, pre-retry toast list empty; `4` owned request failures, `4` expected console errors, `0` unowned/page/unexpected/host blocks, host STOP `exit 0`, source held. Verified `failed` PNG SHA-256: `b2602ace7fd4cffdee2504b9f596f60920ff9fbf49e43dd7460b20a54c370418`. Earlier BASE native (`exit 1`, cục bộ) reproduced `MISLEADING_SUCCESS_AFTER_FAILED_READ`. **Limits**: Native measurement covers only 1 filter failure scenario.
- [x] `WDR-STALE` — **Checked (local capsule, bounded)**: Superseded/stale read (`workspaceDraftRequestIsCurrent !== true`) suppresses false-success toast under controlled hydration boundary (`26 PASS / 0 FAIL`); prior keyboard `30` / hydration `6` evidence remains `PASSED_HELD`. **Limits**: Actual route/session races and pagination unmeasured; 2 original response-order tests remain `NOT_REACHABLE_BY_FILTER_UI` / `NOT_MEASURED` (`OPEN`).
- [x] `WDR-NATIVE-RETRY` — **Checked (local capsule, bounded)**: After the `3`-retry (`4`-attempt) aborted GET failure (cục bộ), pre-retry toast list stayed empty and native retry succeeded (`falseSuccess=false`, `0` unowned/page/unexpected/host errors, host STOP `exit 0`, source held). Verified `retry` PNG SHA-256: `32f2fc2b97b3ca38256a689c5fcd48bf500b4f8410fa5e65bcb752d9e218c1b3`. **Limits**: Only 1 filter failure/retry measured natively; signed EN/ZH Voice/Music prep is separate and does not prove coverage; broader auth, AX, responsive, real-device, Safari, offline, cache, and signed production remain `OPEN`.
- [x] `WDR-PROTECTED` — **Checked (local capsule)**: Patch touches only the 3 action caller blocks (`+36` lines) in `static/portal/integration.js` and `tests/workspace-draft-current-feedback.test.mjs`; no helper/return/API/retry/auth/copy/CSS/backend/provider/wallet/Bot/route-engine/PayOS/workflow mutation. Reverse 3 replacements match BASE byte-exact; protected comparisons (`app.py`, `copyfast_*.py`, `billing.py`, `copyfast_auth.py`, `templates/portal_shell.html`, `.github/workflows/`, `static/portal/portal.js`, `static/portal/portal-i18n.js`, `static/portal/portal.css`, `portal-theme.css`) empty / `exit 0`; `git diff --check` `exit 0`. **Limits**: Root owns final source review, `git diff --check`, and existing metadata selector check.
- [ ] `WDR-DELIVERY` — **Unchecked (PENDING)**: `delivery=pending`, `whole_goal=false`. No new WDR PR, CI (`.github/workflows/webapp-quality.yml`), merge, Web-only deploy (`.github/workflows/deploy-vps.yml`), runtime check, or final Issue `#689` receipt yet. Runtime still holds PR `#835` (`8e3a630`); `main` (`a1f62392`) legitimately differs by docs-only PR `#837`.

## 3. LỆCH / Discrepancies & Remaining Root Gates

- **Worker execution**: `NOT_RUN` (zero worker commands, writes, git, browser, or API calls; no claimed worker-run tests).
- **LỆCH / Unmeasured items**: 2 original response-order tests remain `NOT_REACHABLE_BY_FILTER_UI` / `NOT_MEASURED` (`OPEN`); earlier first single-abort native attempt was `NOT_MEASURED` (Root missing retry-policy spec); Regression R1 missing state key was Root omission (`genuine_fail=0`).
- **Next Root gates**: source review + `git diff --check` (`exit 0`) + existing metadata selector -> one coherent WDR PR -> exact-HEAD CI -> merge -> Web-only deploy -> runtime/live receipt on Issue `#689`.
