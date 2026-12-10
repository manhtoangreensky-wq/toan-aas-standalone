Đang đọc và áp dụng skill owner-governed-codex cho task này.

# Spec `3a` + `3b` + `3c` — Chuẩn hóa Flow, Payload, Suggestions & Confirm/Tracking chung (`GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC`)

- **SPEC_ID**: `GENERIC-FLOW-SUGGESTIONS-CONFIRM-3ABC`
- **BASE_SHA**: `9426407e23116ff9159b6ffa881d194ef348e348`
- **BRANCH**: `codex/generic-flow-suggestions-confirm-3abc`
- **SCOPE FILES**:
  - `static/portal/portal-i18n.js` (`GENERIC_UI_COPY_ROWS`: `197` khóa `genericUi.*` đồng bộ đủ `vi` / `en` / `zh` trước `verifyEqualKeysets()`)
  - `static/portal/portal.js` (`statusMessage`, `renderNotes`, `renderFormCard`, `resultLabel`, `renderCanonicalValue`, `canonicalDraftActions`, `renderCanonicalSuggestions`, `renderCanonicalFlow`, `renderFeatureTracking`, `renderFeatureBotHandoff`, `renderWorkspace`, `copyCanonicalDraftText`, `applyCanonicalDraftToForm`, `dispatchAction`)
  - `static/portal/integration.js` (`GENERIC_FEATURE_FEEDBACK_KEYS`, `genericFeatureFeedbackText`, nhánh toast `feature-draft` / `feature-estimate` / `feature-confirm` tách `severity` lỗi khỏi thành công)
  - Bộ test mới & chuỗi adapter lịch sử (`tests/generic-flow-suggestions-confirm-3abc.test.mjs`, `tests/fixtures/generic-flow-suggestions-confirm-history.json`, `tests/helpers/generic-flow-suggestions-confirm-historical.{mjs,py}`, `tests/generic-flow-suggestions-confirm-history.test.mjs`, `tests/test_generic_flow_suggestions_confirm_historical.py`, và chuỗi tương thích `music-upload-copilot-historical` / `music-planning-copy-historical` / `voice-studio-action-feedback-historical` / `membership-static-clutter.test.mjs`)
  - Ngoài phạm vi: SubDub extension runtime, Bot repo, `copyfast_web_engine.py`, `app.py`, pricing/wallet/PayOS, ENV/secrets, `scripts/ci/presentation-{a,b}.sh`, `.github/workflows/webapp-quality.yml`, 10 file `.agents/state/*.yaml`.

## Lỗi đã xác nhận trên bản `9426407e`

1. **`3a` Generic flow + payload (`portal.js`)**:
   - Lời bao quanh trạng thái, nhãn kết quả, ranh giới biểu mẫu, cột lưu ý xử lý, handoff bot, và giá trị cấu trúc trong `renderNotes`, `renderFormCard`, `resultLabel`, `renderCanonicalValue`, `canonicalDraftActions`, `renderCanonicalFlow`, `renderWorkspace` còn chữ cố định tiếng Việt lẫn thuật ngữ kỹ thuật (`canonical`, `core bridge`, `adapter`, `payload`, `staging`, `capability`, `bot companion`, `backend`, `mux`), không đổi theo `vi` / `en` / `zh`.
2. **`3b` Generic suggestions (`portal.js`)**:
   - `renderCanonicalSuggestions`, `applyCanonicalDraftToForm`, `copyCanonicalDraftText` còn nhãn chọn/nút áp dụng/thông báo toast cứng tiếng Việt và lẫn thuật ngữ kỹ thuật; khi áp dụng gợi ý hoặc sao chép bản nháp cần giữ nguyên tên, prompt, mood, tempo từ dữ liệu máy chủ mà không tự chọn thay khách.
3. **`3c` Generic confirm / tracking / status (`portal.js`, `integration.js`)**:
   - `integration.js` (line `40009`) trước đây gọi `toast(flowMessage)` luôn dùng mức mặc định thành công ngay cả khi `result.status` là `"failed"`, `"failed_no_charge"`, `"error"`, hoặc `"guarded"`, và trả chuỗi kỹ thuật thô ở nhánh bắt lỗi.
   - Cần tách `severity` (`"error"` khi `["failed", "failed_no_charge", "error", "guarded"].includes(result.status)`), chuẩn hóa thông điệp phản hồi qua `genericFeatureFeedbackText`, bảo toàn `flow.message`, reason, điều kiện thực thi/báo giá, tracking `/jobs/{id}` đúng identity tính năng, và giữ nguyên literal fallback trong `uiText` phục vụ contract an toàn hiện hữu.

## Hợp đồng sửa tối thiểu (Acceptance Criteria)

- `AC01`: Toàn bộ bề mặt `3a` / `3b` / `3c` đọc qua `uiText("genericUi.*", fallback)` với bảng `GENERIC_UI_COPY_ROWS` (`197` khóa `vi`/`en`/`zh` cân bằng) trong `portal-i18n.js`; không chứa từ kỹ thuật nội bộ trong text hiển thị khách hàng; giữ nguyên dữ liệu động (`flow.message`, reason, source, suggestions) từ máy chủ và không tự ý chọn thay khách.
- `AC02`: `integration.js` phân biệt đúng mức `"error"` cho `result.status` thuộc `["failed", "failed_no_charge", "error", "guarded"]`, bảo toàn validation/quote receipt/feature execution gate và khớp tracking `/jobs/{id}`.
- `AC03`: `generic-flow-suggestions-confirm-history` (`42` records, `197` added rows) nối sạch qua chuỗi historical upstream hiện hữu (bảo toàn allowlist import `voice-studio-form-copy-history.test.mjs`), đạt đủ bộ sweep `presentation-a/b`, syntax, contract safety, và Chrome E2E cô lập (`vi`/`en`/`zh`, `light`/`dark`, `390`/`1280`, `/video/product`, `/subtitle`, `/caption`, `draft` → `apply suggestion` → `estimate` → `failed_no_charge` error alert toast + tracking mismatch guard → `queued` `/jobs/job-99`).
- `AC04`: `PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0`.
