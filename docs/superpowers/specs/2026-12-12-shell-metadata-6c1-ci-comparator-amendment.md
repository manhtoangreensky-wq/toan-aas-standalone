# 6C1 — phụ lục kiểm tra lịch sử sau CI

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=SHELL-METADATA-NATURAL-COPY-6C1.
Repository: `manhtoangreensky-wq/toan-aas-standalone`.
Branch: `codex/step6-live-reconciliation-6c`; Issue #689; PR #886.
Original BASE: `fb60c059c42465a2a4f0cc065ad0b70c26697e64`.
Candidate trước phụ lục: `66c43bf2d701205572cc3f5526c03fcceac47b1d`.
Contract đã công bố ở Issue #689, comment `7649092235`.

## Lỗi đã quan sát và phạm vi

CI `48956387688` kết thúc với hai job presentation thất bại ở cùng
bài `portal.js outside renderLegal is identical to frozen BASE`.
Nhóm Node tại bước đó có 26 bài đạt và một bài lỗi; các bước sau bị bỏ qua.
Không có cơ sở nhận CI đạt, merge hoặc triển khai ứng viên này.

Đây là thiếu một điểm nối khi cập nhật bộ kiểm: nhãn tiêu đề chung mới
của 6C1 nằm ngoài `renderLegal`, nhưng bài so sánh toàn bộ phần còn lại
vẫn đối chiếu trực tiếp với nguồn trước 6B. Không phải lỗi mới của ứng dụng,
không tính thành lần triển khai sai của Antigravity và không đặt lại bộ đếm
guard lịch sử đã ghi trước đó.

Allowlist triển khai chỉ có `tests/legal-privacy-clarity-6b.test.mjs`:

1. Thêm import helper lịch sử 6C1 đã có, đã ghim fixture.
2. Chỉ tại biến `curNorm` của bài so sánh lịch sử, đảo đúng thay đổi 6C1
   trước khi chuẩn hóa CRLF như cũ.

Giữ nguyên nguồn `currentPortal` vật lý, mọi lời gọi renderer hiện tại,
BASE của bài kiểm, điều kiện, toán tử assert, marker, hai phép bằng chính xác,
fixture, hash, helper, workflow và toàn bộ ứng dụng.

Antigravity CLI hiện có dùng `gemini-4-hydrogen-xhigh`, effort `xhigh`,
phiên `0e4bb9b3-b186-4283-b104-81d6fbf2b20e`, proposal-only.
Worker trả đúng hai thay thế, không tệp mới, verification `NOT_RUN`.
Codex xác nhận mỗi đoạn cũ khớp đúng một lần và tệp sau tích hợp bằng
chính xác hai thay thế đã trả; không tự thêm thay đổi ứng dụng.

## Kiểm tra đã thực hiện

- RED: `node --test --test-reporter=dot --test-name-pattern='portal.js outside renderLegal is identical to frozen BASE' tests/legal-privacy-clarity-6b.test.mjs`
  → exit 1, đúng bài so sánh nêu trên.
- GREEN: `node --test tests/legal-privacy-clarity-6b.test.mjs tests/public-legal-privacy-clarity-6b-history.test.mjs`
  → exit 0, 27 đạt, 0 lỗi.
- `python -B -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_legal_privacy_locale_contracts.py tests/test_public_legal_privacy_clarity_6b_historical.py`
  → exit 0, 9 đạt.
- `node --test --test-reporter=tap tests/shell-metadata-natural-copy-6c1-history.test.mjs tests/webapp-presentation-partition.test.mjs`
  → exit 0 ngoài sandbox, 11 đạt, 0 lỗi.
- Smoke dùng chính callback so sánh hiện tại trong RAM: LF và CRLF đạt.
  Cả bốn vector prefix ngoài phạm vi, suffix ngoài phạm vi, nhãn Set không
  được duyệt và block được duyệt bị lặp đều bị từ chối. Không ghi nguồn giả.

Lượt history/partition trong sandbox lỗi `mkdtemp` do đường dẫn TEMP bị
lồng và Git Bash exit `3221225794`. Chỉ chạy lại nhóm này ngoài sandbox;
không sửa ENV, test hay assertion để bỏ qua. Giữ kết quả 27+9 đã đạt,
không chạy lại chúng.

Hash ứng dụng sau kiểm giữ nguyên:

- `copyfast_pages.py`:
  `a5d03412a4c72bb4df574b020a15c95e4f6ad7e3c08cf618b6c88192fd10fb38`.
- `static/portal/portal.js`:
  `cef345cfe4932e914d8aa488e575475c546964ad63dbb6437ac1aab8e3663602`.

## Review độc lập và cổng trước push

TESTER_PROJECT_ID=TESTER-6C1-20261212, phụ lục CI comparator R1.
Tester chỉ đọc source/amendment/helper; không phát hiện blocker trong
seam hai-edit. Yêu cầu giữ raw renderer, exact assertions, hash và bốn
negative đã được Codex đối chiếu bằng kết quả trên. Đây không phải
nghiệm thu RELEASE hoặc LIVE.

CODE_REVIEW=EXACT_TWO_EDITS_AND_NEGATIVES_PASS.
OPERATIONS_DOCS_UPDATED=Không đổi hành vi ứng dụng; tài liệu vận hành tại
`TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md` và bảng đối chiếu
`TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md` của ứng viên vẫn đúng.
INITIAL_FEATURE_DOC=FOUND_IN_EXISTING_R217_R218_AND_SOURCE_BASE.
INITIAL_FEATURE_COMPARISON=Không thêm hoặc bỏ chức năng; giữ bảng đối chiếu
trong TAI-LIEU/02, không mở rộng sang dữ liệu hay các luồng được bảo vệ.
TESTER_PROJECT_STATUS=READ_ONLY_REVIEW_DONE_NO_BLOCKER_FOR_TWO_EDIT_SEAM.
PUSH_GATE=LOCAL_READY_SUBJECT_TO_FRESH_PROVENANCE_AND_PAYLOAD_SCAN.

Phụ lục nằm trong `docs/superpowers/specs`; không sửa hồ sơ nguồn đã niêm
phong ở `docs/reports` hay biên bản phát hành 6B. Bộ kiểm nguồn bắt buộc
phải xác nhận fingerprint không đổi trên HEAD mới trước push.

## Checklist và ranh giới

- [x] AC1 — nguyên hai thay thế của worker; ngoài allowlist không có delta.
- [x] AC2 — lỗi mục tiêu tái hiện; nhóm 6B 27 Node và 9 Python đạt.
- [x] AC3 — renderer hiện tại vẫn dùng nguồn thật; bốn negative bị từ chối.
- [x] AC4 — 11 history/partition đạt; hash ứng dụng không đổi.
- [x] AC5 phần local — review độc lập và đối chiếu tài liệu/tester hiện có.
- [ ] AC5 phần phát hành — xác minh provenance, payload và HEAD trước push.
- [ ] AC6 — CI mới, artifact, merge, deploy, runtime và LIVE kiểm riêng.

Không sửa mười YAML riêng của Owner, không làm lại 6B đã phát hành,
không mở motion trước các mục Step6 còn lại.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
DEPLOY=NO_FOR_THIS_AMENDMENT; LIVE_PASS=NOT_TESTED.
WHOLE_GOAL_COMPLETE=false.
