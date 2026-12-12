# 6C1 — audit phụ thuộc trước tích hợp, 12/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

BASE `fb60c059c42465a2a4f0cc065ad0b70c26697e64`;
nhánh `codex/step6-live-reconciliation-6c`; Issue689.
Đây là kết quả đọc source/assertion, **không phải test PASS**.
Reviewer `review_6c_metadata_dependencies` chỉ đọc; không test/network/edit.
Root chưa sửa ứng dụng. Count authority đúng90stringleaf:
defaults4 + title36 + dynamicTitle2 + description42 + dynamicDescription6.

## Dependency ứng dụng đã khóa phạm vi riêng

`portal.js:10097` Set trong `displayPageTitle` chỉ nhận hai tên chung cũ.
Tên chung VI mới cần một literal thứ ba để không che `page.title`,
ví dụ ở `/analytics`. Phụ lục exact2086ký tự đã đăng và đọc lại tại
Issue689/comment7647394248. Không đổi condition/caller/signature.
Hai test exact Set cần giữ assertion, chỉ đổi expected literal:
`tests/test_account_security_app_ux_contracts.py:105` và
`tests/test_portal_safety_contracts.py:443`.
Audit frozen portal.js consumer của literal này chưa exhaustive.

## Kỳ vọng copy hiện hành cần exact amendment trước sửa

Chỉ đổi expected authority, không bỏ assertion/locale/route/security check.

| Tệp trong tests/ | Dòng / giá trị |
|---|---|
| test_admin_automation_monitor_locale_contracts.py |125:VI title automation|
| test_admin_delivery_runtime_navigation_locale_contracts.py |35/38/41:recovery/workers/runtime titles|
| test_admin_job_recovery_guide_locale_contracts.py |96:VI title|
| test_admin_postback_readiness_locale_contracts.py |61:VI mapping|
| test_admin_security_access_locale_contracts.py |51/52:VI mappings|
| test_admin_system_data_stewardship_locale_contracts.py |54:VI mapping|
| test_billing_catalog_locale_contracts.py |177/181/185/191/195/199/205/209/213:9 descriptions|
| test_chat_page_meta_locale_shell.py |45:VI fallback title /chat/new|
| test_data_controls_locale_contracts.py |212:title;217–219:descriptions|
| test_delivery_center_locale_contracts.py |117–126:6 descriptions|
| test_job_detail_locale_contracts.py |87:title;88/92/96:descriptions|
| test_onboarding_locale_contracts.py |177/181/185:descriptions|
| test_support_ticket_locale_contracts.py |338–350:9 descriptions|
| test_portal_i18n_bundle_contracts.py |921:project-packages VI mapping|
| test_copyfast_autopilot.py |968/976:operations metadata expectations|

Không tự sửa `test_portal_i18n_bundle_contracts.py:887`: dynamic EN
Project Workspace còn nguyên. Không sửa feature aliases ở
`test_portal_safety_contracts.py:429` hoặc `_title_for`; ngoài authority.

## Frozen history — tuyệt đối giữ fixture/hash/assertion

Các reader sau kiểm toàn nguồn/pin lịch sử nên sẽ thấy delta hợp lệ6C1.
Đây là dependency cần adapter hữu hạn ở đúng reader boundary, không
phải lý do cập nhật immutable hash theo working tree. Không loại nguồn
khỏi pin set, không bỏ equality/fail-closed/duplicate/partial vectors.
Current renderer/current6C1 luôn dùng raw physical source.

Whole source comparators:

- `tests/public-legal-privacy-clarity-6b-history.test.mjs:58`
- `tests/test_public_legal_privacy_clarity_6b_historical.py:70`
- `tests/document-convert-customer-copy-source.test.mjs:38`
- `tests/document-ocr-customer-copy-source.test.mjs:40`
- `tests/vault-customer-copy-source.test.mjs:37`
- `tests/document-convert-customer-copy.test.mjs:135`
- `tests/image-edit-customer-copy.test.mjs:33` và102
- `tests/pdf-utilities-customer-copy.test.mjs:44` và123
- `tests/chat-page-meta.test.mjs:122`
- `tests/pdf-split-meta.test.mjs:70`
- `tests/image-resize-polish.test.mjs:96`
- `tests/image-resize-plain-copy.test.mjs:92`
- `tests/image-shared-plain-copy.test.mjs:110`
- `tests/image-enhance-meta-source.test.mjs:17`
- `tests/image-to-pdf-meta-source.test.mjs:16`
- `tests/pdf-compress-meta-source.test.mjs:27`
- `tests/image-history-customer-cleanup-source.test.mjs:32`

Vòng151application pins gián tiếp:

- `tests/vault-customer-copy.test.mjs:128`
- `tests/vault-action-feedback-source.test.mjs:68`
- `tests/shared-select-labels-source.test.mjs:71`
- `tests/shared-select-reminder-title-source.test.mjs:32`
- `tests/vault-project-options-source.test.mjs:38`
- `tests/media-collection-locale-source.test.mjs:55`
- `tests/media-read-feedback-source.test.mjs:64`
- `tests/media-audio-read-feedback-source.test.mjs:77`
- `tests/media-detail-customer-copy-source.test.mjs:40`
- `tests/media-fixed-feedback-source.test.mjs:53`
- `tests/media-fixed-feedback-snapshot.test.mjs:76`
- `tests/audio-review-feedback-source.test.mjs:59`
- `tests/audio-review-snapshot.test.mjs:133`

Chưa cho phép sửa các file trên chỉ vì đã được audit. Phải ghi exact
allowlist/đặt hook trước mutation; Antigravity đề xuất trước.
Không sửa hàng loạt helper hoặc đổi thứ tự history bằng suy đoán.

## Whole HTML comparators

Ba consumer render nguồn hiện hành rồi so whole body với source cũ:

- `tests/test_document_convert_locale_shell.py:69`: `/documents/merge`
  nhận default description cả3locale và VI default title mới; `/login`
  nhận default description. Sentinel khác vẫn byte-exact.
- `tests/test_document_ocr_locale_shell.py:70`: `/login` description.
- `tests/test_vault_locale_shell.py:58`: `/login` description.

Cách giữ coverage: assert title/meta mới của đúng sentinel rồi đảo
đúng text node metadata đã duyệt để so toàn body; không bỏ sentinel,
không đổi sang HTTP200 hoặc historical renderer làm current proof.
Dashboard/chat cũng đổi generic description chủ đích; `/chat/new` đổi
VI generic title. SubDub có title/description riêng, giữ nguyên đủ HTML.

## CI và gates

- Workflow:92–93 chạy 6B history; presentation-a:49–64 và b:17–42/50
  chạy các consumer frozen trên. Đăng ký test6C1 mới phải là bước CI
  bắt buộc, không suy CI tự discovery bài mới.
- `scripts/migration/audit_bot_to_web.py:6196–6206` fingerprint eligible
  source;14492–14502 so committed reports. Cần refresh evidence đúng
  revision sau review, không gọi docs6Bdirty là lỗi ứng dụng.
- Compile standalone dùng `copyfast_pages.py`; `bot.py` không tồn tại,
  NOT_APPLICABLE và không nhảy sang repo Bot.

TESTS=NOT_RUN; BASELINE_FAILURES=NOT_RUN; BRANCH_FAILURES=NOT_RUN;
NEW_FAILURES=UNKNOWN; APPLICATION_WRITES=0; PROVIDER_CALLS=0;
WALLET_MUTATIONS=0; DEPLOY=NO; LIVE_PASS=NOT_TESTED.
WHOLE_GOAL_COMPLETE=false.
