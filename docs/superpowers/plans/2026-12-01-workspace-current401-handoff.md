# Workspace current401 handoff Implementation Plan

> **For agentic workers:** Execute the current contract with Antigravity
> proposal-only authoring and one coordinator review per returned batch.
> Read the spec and this plan together. Root integrates exact proposals;
> no self-written application/test/helper repair before two genuine
> failures of the same criterion.

**Goal:** Tab bản nháp cũ về đăng nhập đúng ngôn ngữ/nơi quay lại chỉ khi
máy chủ xác nhận phiên đã kết thúc.

**Architecture:** Giữ loader/caller/backend hiện tại. Chỉ current401
trong loader đọc auth/me một lần hữu hạn, so sánh quyền sở hữu trước
native login handoff. Bộ đọc lịch sử đảo hữu hạn hai đoạn mới cho
kiểm thử cũ, không ảnh hưởng ứng dụng.

**Tech Stack:** FastAPI, vanilla JS, Node builtins, pytest; existing
isolated Playwright/Chrome for native verification, no new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-01-workspace-current401-handoff.md`.

## Global Constraints

- SPEC_ID=`AUTH-WORKSPACE-STALE-SESSION-01`, Issue689/comment7289759213.
- BASE=`d987a9f8817bdf77991a1fa06f10d710b433ae4f`.
- Chỉ application function `hydrateWorkspaceDrafts()`; không chữ ký mới.
- Giữ api/hydrate/merge/guard/caller/renderer/locale/Voice/motion/authbackend.
- Bot/route-engine/provider/wallet/PayOS/ENV/production data ngoài phạm vi.
- Không đọc/sửa mười state YAML cũ; không gộp code khác, không `git add .`.
- Motion LAST; merged/deployed/live là ba mức bằng chứng riêng.

## Task 1 — Test hành vi và sửa một hàm

Files:
`tests/workspace-draft-stale-session.test.mjs`,
`tests/helpers/workspace-draft-stale-session-harness.mjs`,
`static/portal/integration.js`.

Interface giữ nguyên:
`hydrateWorkspaceDrafts(filterValue, offsetValue) -> Promise<Array>`.
Inputs là filter/offset cùng session/request/route hiện tại; outputs là
items hoặc[] và trạng thái UI, không đổi DTO/API.

- [x] Antigravity viết test thực thi source loader/guard, không sao chép
  implementation. R1 trả lại vì cap và cross-realm; R2 sửa đúng lỗi.
- [x] Root chạy `node --test tests/workspace-draft-stale-session.test.mjs`:
  BASE25ca =7đạt/18lỗi thiếu auth-read,0skip/setup/hang.
- [x] Antigravity viết hai exact OLD/NEW; R1 bị trả lại nhánh fallback
  unbounded, R2 sửa failclosed. Root tích hợp nguyên,40thêm/1thay.
- [x] Cùng command sau sửa25đạt0lỗi,294.7405ms,exit0. Nội dung sửa:
  snapshot token/email RAM, chỉ owned401 -> boundedGET/auth/me, chỉ
  ownedauthority401 -> safe `/login?next=...&lang=...`.
- [x] Đảo đúng hai record trả nguồn BASE từng byte; không logic ngoài
  loader. Thiếu AbortController:0fetch/0timer/0navigation/failed.

## Task 2 — Giữ nguyên kiểm thử lịch sử

Files mới:
`tests/fixtures/workspace-current401-history.json`,
`tests/helpers/workspace-current401-historical.mjs`,
`tests/helpers/workspace_current401_historical.py`,
`tests/workspace-current401-history.test.mjs`,
`tests/test_workspace_current401_historical.py`.

Hai file reader cũ chỉ import/gọi inverse mới:
`tests/helpers/workspace-draft-native-alias-historical.mjs`,
`tests/helpers/workspace_draft_native_alias_historical.py`.

Interfaces:
`workspaceCurrent401HistoricalSource(source,file) -> string`,
`workspace_current401_historical_source(source,file) -> str`.
Chỉ đảo hai record immutable của ứng dụng hiện tại; foreign/no-signal
identity, lỗi ownedslice phải failclosed, byte ngoài record giữ nguyên.

- [x] Đo cùng baseline:75/79Node,60/68Python (2old+6newhistoryFAIL).
- [x] Fixture2records đóng gói nguyên AG, SHA
  `af4d492e1851952ae8c54a16324adb5eb5a835e125282dc19c84b8330951cf92`.
- [x] Hai AG proposal độc lập đã trả và được Root đọc đủ một lượt;
  helper83dòng mỗi ngôn ngữ, pressure test256/260dòng, không app change.
- [x] Tích hợp đúng; chạy
  `node --test tests/workspace-current401-history.test.mjs tests/workspace-draft-native-alias-history.test.mjs tests/workspace-draft-feedback-history.test.mjs`
  và
  `python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_workspace_current401_historical.py tests/test_workspace_draft_native_alias_historical.py tests/test_workspace_draft_feedback_historical.py`.
  Newpressure/oldfeedback đạt, riêng haioldalias directreader cần bọc
  bằng current401inverse (thiếu scope do Root, không tính workerfail).
  Sau bọc đúng4record, chỉ chạy haioldaliasfile:31Node/32Python đạt.
  Kết quả cuối theo từngcase80Node/122Python; fixture/kỳ vọng cũ giữ.
- [x] HaioldfailureID hành vi Python nền giữ nguyên, ngoài scope; không
  đổi renderer/Dashboard/test của chúng hoặc gọi toànpytest xanh.

## Task 3 — Native và phát hành một đợt

- [x] Sau hồi quy, thêm ba lệnh CI cho newbehavior/Nodehistory/Pythonhistory,
  giữ mọi trigger/permission/runner/ENV/deploy và lệnh cũ.
- [x] Cập nhật spec/Tester/ops theo kết quả thật; checkpoint42b43c65
  đúng20tệp, native chạy trên trackedclean/sourcehash đã đo.
- [x] Một native Workspace đã được AG đề xuất, syntax/static/prepare0:
  positive200, siblingtab logout, hai owned401headers, full-document
  login đúngnext/lang/passwordrỗng/nooldname, haiPNG390×844, noextras.
  Không chạy Voice/VSP hoặc quan sát trước sửa lần nữa.
- [x] Kiểm ảnh/chữ ký/hash, actualPOST/hostSTOP/source/error gates;
  chưa chứng minh body401/fullauth/alllocale/signedproduction.
  Nativeexit0,2PNG52863B/37772B,hostSTOP0/0lỗi,authPOST1mỗi loại.
- [ ] Báo cáo trước push, Tester cùngIssue, source provenance/metadata
  đúng sourcecommit. Không gửi ENV/token/rawAPI/auth/dữ liệu khách.
- [ ] Push đúng remote `github`, mộtPR; CIđúngHEAD, đọc actualartifacts
  trướcmerge. Không đẩy `origin` là localbundle.
- [ ] Merge, Web-only deploy, runtimeSHA/source/service/health/assets và
  boundedlive từngbước; không đóng wholegoal từ local hoặc HTTP200.

Các bước chưa đánh dấu vẫn mở. Tài liệu lịch sử không bị xóa hay viết
lại thành PASS. Không tạo Issue/PR trống cho các proposal đang giữ.
