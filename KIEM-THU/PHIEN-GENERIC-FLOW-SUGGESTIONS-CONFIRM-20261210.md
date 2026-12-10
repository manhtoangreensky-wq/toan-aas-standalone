# Phiên kiểm thử chuẩn hóa Generic flow, suggestions & confirm/tracking (`3a` / `3b` / `3c`)

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ID=GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC
BASE_SHA=9426407e23116ff9159b6ffa881d194ef348e348
BRANCH=codex/generic-flow-suggestions-confirm-3abc
TRACKER=Issue689
STATUS=VERIFIED_LOCAL_PRE_PR
SPEC=docs/superpowers/specs/2026-12-10-generic-flow-suggestions-confirm.md

| Case | Kết quả bắt buộc | Bằng chứng hiện hành |
|---|---|---|
| GFC-01 | `portal-i18n.js` bổ sung đủ `197` khóa `genericUi.*` cân bằng `VI/EN/ZH` (đặt trước `verifyEqualKeysets()`, không cắt hậu ảnh cuối tệp); sạch thuật ngữ kỹ thuật (`canonical`, `core bridge`, `adapter`, `payload`, `staging`, `capability`, `bot companion`, `backend`, `mux`) | `+203/-0` dòng `portal-i18n.js`; `node --test` `3abc` PASS |
| GFC-02 | `3a` Generic flow/payload (`portal.js`: `statusMessage`, `renderNotes`, `renderFormCard`, `resultLabel`, `renderCanonicalValue`, `canonicalDraftActions`, `renderCanonicalFlow`, `renderWorkspace`) bản địa hóa chữ cố định `VI/EN/ZH`, bảo toàn `flow.message`/reason/source và HTML escaping; giữ nguyên các route tài liệu/ảnh/lân cận được bảo vệ | `+85/-59` dòng `portal.js`; `tests/generic-flow-suggestions-confirm-3abc.test.mjs` PASS; `preserveLegacyNotes` & `preserveLegacyReadOnly` giữ `100%` `pdf-utilities`, `document-convert`, `document-ocr`, `gallery-protected-routes` PASS |
| GFC-03 | `3b` Generic suggestions (`renderCanonicalSuggestions`, `applyCanonicalDraftToForm`, `copyCanonicalDraftText`) bản địa hóa nhãn/tiêu đề/nút sao chép/điền form/toast `VI/EN/ZH`, giữ nguyên dữ liệu item từ server, không tự chọn thay khách và khớp `test_light_canonical_suggestions_keep_generated_text_readable` | Chrome cô lập `3/3` locale (`vi/en/zh`) điền `APPLIED_SUGGESTION_TEXT` vào `[name="brief"]` với toast bản địa hóa không chứa thuật ngữ nội bộ; `356/356` critical Web App contracts PASS |
| GFC-04 | `3c` Generic confirm/tracking/status (`renderFeatureTracking`, `renderFeatureBotHandoff`, `integration.js` `GENERIC_FEATURE_FEEDBACK_KEYS` + `genericFeatureFeedbackText`): tách `severity` `"error"` (`.portal-toast--warning[role="alert"]`) khi `status` thuộc `failed`/`failed_no_charge`/`error`/`guarded`; giữ cổng xác nhận/giá/identity `/jobs/{id}` | Chrome cô lập trên `/video/product` (`vi/light/1280`, `en/dark/1280`, `zh/light/390`): `failed_no_charge` bật alert toast đúng class/role và chặn `/jobs/job-bad`; `queued` hiện liên kết `/jobs/job-99`; `consoleErrors=0`, `pageErrors=0`, `badResponses=0` |
| GFC-05 | Bảo toàn boundary (`PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`, `PRODUCTION_DATA_WRITES=0`), không sửa `copyfast_web_engine.py`, `app.py`, Bot, SubDub hoặc CI script | `158/158` `route-engine` & `R37-R40`; `160/160` realtime & auth throttle; `16/16` bridge identity & auth contrast; `110/110` Node shared/Copilot/extension/realtime; `54/54` + `8/8` + `24/24` isolated i18n/portal/realtime PASS |
| GFC-06H | Adapter lịch sử `generic-flow-suggestions-confirm-historical.{mjs,py}` (`42` records, `197` added rows) nối qua chuỗi `music-upload-copilot-historical` / `music-planning-copy-historical` / `voice-studio-action-feedback-historical` (giữ allowlist import) | Sweep song song toàn cục `179/179` lệnh (`presentation-a`, `presentation-b`, `partition`, `voice-form`, `2c`, `3abc`) PASS (`0` lỗi) |
| GFC-07 | Cổng PR CI, main CI, deploy VPS (`tg.toanaas.vn`) và kiểm tra live `https://app.toanaas.vn` | Theo dõi sau khi mở PR trên `manhtoangreensky-wq/toan-aas-standalone` |
