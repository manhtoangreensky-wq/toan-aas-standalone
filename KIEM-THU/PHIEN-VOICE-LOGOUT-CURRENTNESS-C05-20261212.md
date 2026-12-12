# Phiên Tester — C05-D02 Voice read khi đang đăng xuất

Đang đọc và áp dụng skill owner-governed-codex cho task này.

PROJECT_ID=TESTER-C05-D02-20261212
PROJECT_STATUS=INDEPENDENT_LOCAL_REVIEW_DONE_NO_NEW_P0_P1_P2
REPOSITORY=manhtoangreensky-wq/toan-aas-standalone
BRANCH=codex/step6-voice-read-currentness-c05
BASE_SHA=bdda71d7da4cdad7f1d2583e1e73f63e42ebc548
SOURCE_SNAPSHOT=1652ee2f83e6bf91e8576eacd046af13afc88c57
TRACKER=Issue689; CASE_SOURCE=KIEM-THU/DANH-SACH-CASE.md

Scope:13tệp code/test/CI của candidate, app chỉ oneinsert Voice epoch.
Spec: `docs/superpowers/specs/2026-12-12-voice-logout-currentness-c05-d02.md`.
Evidence: `docs/reports/voice-logout-currentness-c05-d02-readiness-20261212.md`.
Không Bot/SubDub/auth backend/CSRF/API/ENV/dữ liệu thật/provider/ví/PayOS.

## Checklist nhận độc lập

- [x] Exact proposal transfer, chỉ oneinsert trong raw integration.
- [x] Không app import hoặc broad normalization trong leaf helper.
- [x] Chín logout assertion cũ giữ nguyên, thêm Voice seed40→41.
- [x] Mandatory test files thực có, giữ172lệnh/bốnjob/needs/timeout.
- [x] Root output474vàsame nativeRED→GREEN đúng phạm vi; không builder
  self-report thay thực nghiệm, không gọi một case là fullmatrix.
- [x] Source/locale/response/error/cleanup guards không nới; no paidcalls.
- [x] Tài liệu nghiệp vụ/gốc đúng current code versus deployed6C1.
- [ ] Pre-push provenance và Bot evidence comparator giữ nguyên.

Review độc lập:
`docs/reports/voice-logout-currentness-c05-d02-tester-20261212.md`.
Verdict không cóP0/P1/P2 mới trong scope; không thay final pre-push,
remoteCI/artifact/deploy/runtime hoặc signed LIVE.

Reviewer chỉ read-only, không chạy lại474test hoặc native đã đạt; đọc raw
logs/receipt và diff thực, yêu cầu bổ sung khi evidence không đủ.
Không thu DB/login/cookie/session/token hoặc ảnh có thông tin thật.

## Lệnh hữu hạn đã chạy

Current/protected:
`node --test --test-reporter=tap --test-concurrency=2 tests/voice-studio-logout-currentness.test.mjs tests/logout-locale-return.test.mjs tests/voice-studio-cue-current-feedback.test.mjs tests/voice-studio-cue-feedback-locale.test.mjs tests/voice-studio-feedback-locale.test.mjs tests/voice-studio-logout-fence-history.test.mjs tests/music-library-runtime-state.test.mjs tests/voice-studio-action-feedback.test.mjs`

History:
`node --test --test-reporter=tap --test-concurrency=2 tests/admin-customer-locale-5b-history.test.mjs tests/auth-lifecycle-4abc-history.test.mjs tests/voice-studio-cue-integration-history.test.mjs tests/workspace-current401-history.test.mjs tests/workspace-draft-native-alias-history.test.mjs tests/workspace-draft-feedback-history.test.mjs tests/logout-locale-historical.test.mjs tests/document-translation-history-pressure.test.mjs`

Python:
`python -B -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_studio_logout_fence_historical.py tests/test_admin_customer_locale_5b_historical.py tests/test_auth_lifecycle_4abc_historical.py tests/test_voice_studio_cue_integration_history.py tests/test_workspace_current401_historical.py tests/test_workspace_draft_native_alias_historical.py tests/test_workspace_draft_feedback_historical.py tests/test_logout_locale_historical.py tests/test_document_translation_copy_historical.py tests/test_voice_studio_portal_contracts.py`

Partition: `node --test tests/webapp-presentation-partition.test.mjs`.
Native: candidate command và SHA ở readiness; một localeVI/390×844,
không phải production/EN/ZH hoặc toàn13action. Runtime/public signed
gates giữ mở cho đến có bằng chứng riêng.

Evidence local để Reviewer đọc: `step6-c05-local-gates-r1/receipt.json`
và ba stdout logs; `step6-c05-exact-integration-receipt.json`;
`auth-mounted-CmVEes/summary.json` và hai PNG đã Root mở.
Không upload nguyên QA directory hoặc login/database artifacts.
