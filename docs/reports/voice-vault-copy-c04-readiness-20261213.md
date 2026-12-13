# C04 sao chép hồ sơ — báo cáo trước khi công bố

Đang đọc và áp dụng skill owner-governed-codex cho task này.

Ngày 13/12/2026; standalone; cùng Issue689.
BASE `5478ebad25378cadfadd85aaaeabd9d12db80ddf`.
REVIEWED_SOURCE_HEAD `733476a73504d099b8d38c3c732a155c5febd0df`.
Branch `codex/step6-voice-vault-copy-feedback-c04`.
PUSH_GATE=READY_AFTER_DOCUMENT_AND_WEB_PROVENANCE_SEAL.
PUSH/PR/MERGE/DEPLOY=NOT_YET_AT_THIS_DOCUMENT_SNAPSHOT.
SIGNED_PRODUCTION_LIVE=NOT_TESTED; WHOLE_GOAL=OPEN.

## 1. Review đúng phạm vi

Đã commit đúng15 tệp, +1510/-21; ứng dụng chỉ +60/-2
`static/portal/integration.js`. Helper/snapshot/callsite chuyển tới đúng
bản sao, clear old projection, đợi read current/ready rồi mới toast.
Không đổi API, quyền, payload, CSRF, revision, idempotency, mutation helper,
engine, dữ liệu sao chép, motion hoặc catalogue.

| Tệp source/test/CI | Vai trò |
|---|---|
|static/portal/integration.js|Helper và action duplicate|
|tests/voice-vault-duplicate-destination.test.mjs|Functional current/failure/fallback/locale|
|tests/fixtures/voice-vault-duplicate-destination-history.json|Ba record inverse hữu hạn|
|tests/helpers/voice-vault-duplicate-destination-historical.mjs|JS leaf/inverse|
|tests/voice-vault-duplicate-destination-history.test.mjs|JS physical source/history|
|tests/helpers/voice_vault_duplicate_destination_historical.py|Python leaf/inverse|
|tests/test_voice_vault_duplicate_destination_historical.py|Python physical source/history|
|tests/helpers/workspace-draft-resume-copy-historical.mjs|C12 private pre-peel seam|
|tests/workspace-draft-resume-copy-history.test.mjs|C12 JS physical input seam|
|tests/helpers/workspace_draft_resume_copy_historical.py|C12 Python private seam|
|tests/test_workspace_draft_resume_copy_historical.py|C12 Python physical input seam|
|tests/helpers/voice-studio-action-feedback-runtime.mjs|Same-document projection oracle|
|tests/voice-studio-action-feedback.test.mjs|Full trace intentional delta|
|.github/workflows/webapp-quality.yml|Mandatory new C04 tests|
|tests/webapp-presentation-partition.test.mjs|Tail11, giữ172commands/bốnjob|

Source SHA256 LF:
`73aafafde56d8df0ef137b85dcceda454ec4fc90188ba61c832435b4a181ec49`.
Functional test:
`5670608c5679b349c8ac1229486d5f5efd369fc752f8242189a80ad36a1f8f10`.
Fixture:
`966202288aa3898dd06286aa138d4357cd28a17bfad0d91287e614516e229e3b`.
Fixture BASE677f là immutable source authority; không thay pin sang5478
chỉ vì parent branch mới, hai tree đã đối chiếu giống nhau.

## 2. Các nhóm đã đo — giữ theo fingerprint

| Nhóm | Output thật đã thu | Receipt trong QA root |
|---|---|---|
|Functional R2|7PASS0FAIL exit0; BASE RED exit1|c04-duplicate-destination-r1/proposal-review-r2.json|
|Independent view controls|5PASS0FAIL exit0|cùng receipt functional|
|JS leaf + C12|14PASS0FAIL exit0|c04-duplicate-dependencies-r1/js/projection-review-r1.json|
|Python leaf + C12|47PASS0FAIL exit0|c04-duplicate-dependencies-r1/py/projection-review-r1.json|
|Runtime13writes×3locale×4scenario|10PASS0FAIL exit0;153 unchanged trace,3 duplicate-success intentional delta|c04-duplicate-dependencies-r1/runtime/projection-review-r1.json|
|Sai nguồn vật lý đối chứng|JS1FAIL/Py1FAIL exit1 đúng mong đợi trước inverse|c04-duplicate-dependencies-r1/physical-negative-r1.json|
|Transitive Node15file/Python13file|154PASS/273PASS,0FAIL,exit0|c04-duplicate-dependencies-r1/transitive-r1/receipt.json|
|CI partition|RED test5 10≠11;GREEN5+Bashcase6held=6distinctPASS|c04-duplicate-ci-r1/real-root-projection-review-r1.json|
|Native chuẩn bị|46finitecontrolsPASS,wholeinverse3bases/physical3seal/3CLIprepareexit0|c04-copy-native-prep-r1/finite-controls-r1a.json;physical-prepare-seal-r1a.json|
|Native thao tác|3PASS0FAIL0NOT_REACHABLE,exit0;3cleanup|c04-copy-native-r1/artifact-verification.json|

Không cộng các nhóm giao nhau hoặc expected-negative thành tổng PASS.
Không rerun để có log mới khi docs/branch/HEAD đổi nhưng source pins giữ.
Lỗi harness thiếu Gitroot ở projection CI và thiếu schema ở QA prep đã
được ghi là lỗi điều phối, không đổ cho ứng dụng/worker.

## 3. Bằng chứng native và Tester

Đã chạy:
`node <QA>/run-c04-copy-native-r1.cjs --run-reviewed-isolated-native`
→ handle45070 collected exit0, đúng vi-duplicate/en-duplicate/zh-duplicate.
Validator `<venv-python> -I -B <QA>/verify-c04-copy-native-artifacts-r1.py`
→ exit0.

Sanitized artifact receipt SHA256:
`6c7ccf0ce59940a5b65d9b83e18650fc3e540c92c8a6652f0e1898994b5d4344`.
Mỗi locale: reachable/confirm/response/safe flags/request count/toast/
readback/reload đều đạt; không lỗi page/console/observer/blocked request.
Ba tài khoản tạm, SQLite/assets cô lập, ba cleanup và source/QA pins giữ.
Ba PNG390×844 fully decoded; Root và Tester độc lập đều mở và kiểm hash.

Tester `TESTER-C04-COPY-20261213` đã review15/15 source pins và native
addendum; SOURCE_REVIEW_PASS, không P0/P1/P2 mới,
SCOPED_BATCH_LOCAL_ACCEPTANCE=PASS. TESTS=NOT_RUN_BY_TESTER; Tester đọc
receipt và ảnh, không tự chạy lại. Báo cáo:
`docs/reports/voice-vault-copy-c04-tester-20261213.md`.
Phiên/checklist: `KIEM-THU/PHIEN-VOICE-VAULT-COPY-C04-20261213.md`.

## 4. Tài liệu vận hành và chức năng gốc

Đã cập nhật `TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`,
`TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`, nguồn case, hướng dẫn Tester,
MAP và hai plan hiện hành. Tài liệu gốc có thật:
`docs/migration/VOICE_STUDIO_CONTRACT.md`, nguyên văn:
“Tạo, sửa, archive, restore, duplicate và restore-version cho voice direction vault.”
Chức năng metadata-only vẫn còn; chỉ cách thấy phản hồi sau duplicate đổi.
Không tạo âm thanh hoặc sao chép script con; không thêm/bỏ sản phẩm.
Số dữ liệu/account production chưa đo, không mở DB production cho báo cáo.

Tracker/mẫu/nhãn hiện có được tái sử dụng; không tạo hàng loạt Issue hay
Project cạnh tranh. Phiên Tester độc lập đã có trước push và đã nghiệm thu.
Các báo cáo C12 trước phát hành giữ làm lịch sử; mốc hiện hành PR889/runtime
5478 đã delivery, không chạy lại pipeline C12 vì đợt sửa này.

## 5. Phát hành và việc còn mở

Checklist cục bộ copy fix đạt; còn Web-only provenance/prepush seal,
push github/draft PR/CI/current artifact/merge/deploy/runtime.
Phải ghi kết quả phát hành bằng receipt sau, không sửa lịch sử để giả đã
kiểm trước khi bằng chứng tồn tại. Không suy signed UI LIVE từ hash/HTTP200.

Giữ oldnative33=22PASS5FAIL6NR;diagnostic8=3PASS3FAIL2NR, không rerun/cộng
ba lượt mới vào đó. Lịch sử script C04, VI seed prerequisite, C06 preset,
hậu tố backend “(bản sao)” EN/ZH, signed/device/Safari/PWA/CJK và các mục
C01–C14 khác còn mở. Motion7a→7b cuối. Whole goal chưa hoàn thành.

TASK=C04-DUPLICATE-DESTINATION-FEEDBACK_LOCAL_SCOPED_PASS;
BASE_SHA=5478ebad25378cadfadd85aaaeabd9d12db80ddf;
HEAD_SHA=733476a73504d099b8d38c3c732a155c5febd0df;
FILES_CHANGED=15_SOURCE_TEST_CI_PLUS_DECLARED_DOCS_AND_WEB_EVIDENCE;
TESTS=HELD_GROUPS_ABOVE_AND_NATIVE3_EXIT0;
BASELINE_FAILURES=RETAINED_EXPECTED_RED_AND_PREEXISTING_C04_FINDINGS;
BRANCH_FAILURES=0_IN_SCOPED_COPY_CHECKS;
NEW_FAILURES=0_SCOPED_WHOLEAPP_UNKNOWN;
PROTECTED_COMPARATORS=SOURCE15PINS_FINITEINVERSES_TRACE153_NONAPP_DIFF_OWNER10_NAMES;
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;ENV_MUTATIONS=0;PRODUCTION_DATA_WRITES=0;
ROOT_IMPLEMENTATION_REPAIRS=0;DEPLOY=NO;LIVE_PASS=NOT_TESTED;
BLOCKERS=RELEASE_GATES_PENDING_NOT_LOCAL_COPY_FAILURE;
LESSON_CANDIDATE=NONE.
