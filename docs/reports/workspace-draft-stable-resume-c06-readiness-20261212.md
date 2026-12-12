# C06 — bằng chứng cục bộ và gate phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=STEP6-ISOLATED-DELTA/C06-STABLE-RESUME.
BASE_SHA=9996727e44e584452c67b3f90b5e3af7cd4a9d2e.
SOURCE_SNAPSHOT=8a503e28a55c436d26e97fae748a1ca15092e6eb.
LOCAL_RESULT=SCOPED_GREEN;PUSH_GATE=PENDING_FINAL_PROVENANCE_AND_PAYLOAD_SEAL.

Independent Tester: `SCOPED_LOCAL_REVIEW_PASS_NO_NEW_P0_P1_P2`.
Báo cáo `workspace-draft-stable-resume-c06-tester-20261212.md`,
LF-SHA256 `a23908d52336cc3a1411f75c2ad6a2bdc100c09d1fd21f43af0382b49ac78e21`.
Đúng một lượt đọc source/diff/output, không test/native/network rerun.
Root vẫn phải khóa provenance/finalHEAD/payload trước push.

## Source và vai trò

Antigravity Gemini4XHigh/effortxhigh trả appR2; Root chuyển đúng hai
record, không viết lại logic. R1 có một lỗi thực chất: current early
hydrate error bị nuốt; R2 sửa đúng cùng AC, controls đạt. App failure
vẫn1. Lỗi thiếu context/transport và lỗi oracle của test không tính
thành app failure.

Exact16LFhash khớp; whole app inverse trả BASE6407. Source ứng dụng
8b3a27303ef97830654b8e26d05fb136a40733fb6033316843219db8b0756e56.
Chín protected source và mười YAML Owner không đổi; không thêm import,
backend/API/provider/ví/ENV/data mutation. Bounded secret-pattern
comparison có0literal mới; marker cũ không bị gọi là scan-no-match.

## Output terminal thật, không phải worker self-report

| Nhóm | Command | Output |
|---|---|---|
|Current/privacy11file|`node --test --test-reporter=tap --test-concurrency=2 <11file trong phiên Tester>`|exit0,120tests/120pass,0fail/skip/cancel|
|Historical10file|`node --test --test-reporter=tap --test-concurrency=2 <10file>`|exit0,173tests/173pass,0fail/skip/cancel|
|Python11file|`python -B -m pytest --noconftest -o addopts= -p no:cacheprovider -q <11file>`|exit0,295passed,134.10s|
|Actual CI partition|`node --test tests/webapp-presentation-partition.test.mjs`|exit0,6pass,0fail/skip/cancel,849.3463ms; Git Bash probes thật|
|Syntax|`node --check static/portal/integration.js`; runtime helper tương ứng|exit0|

594 kiểm tra thuộc các nhóm đã khai báo, không phải toàn repository.
72functional latest distinct và107dependency latest distinct được giữ
theo fingerprint từ projection đã kiểm; không cộng các lần chạy lại.
Wrong physical6407 negative comparator đã FAIL ở cả Node/Python sau
R2 test-only correction; positive8b3a đạt. Old pins/assertions không đổi.

## Native cùng oracle, không giảm điều kiện để nhận đạt

P0S:
`node step6-c06-single-resume-adapter.cjs 8a503e28a55c436d26e97fae748a1ca15092e6eb vi`.
Chuẩn bị đúng adapter/case pins rồi actual exit0. Một native clickB,
một detailGET, same document; immediate và allfetch/XHR+twoframes đều
đúng form/draftID/path/script/gender/speed/volume. Hostexit0/blocked{},
unexpected/page/consoleerror0.
SummarySHA `2566f1e8ea5060ec4e0668c2faf46083d049ca4abc729fe6e8554b229fae7752`.

O1 chỉ chạy sau P0S GREEN:
`node step6-c06-native-adapter.cjs 8a503e28a55c436d26e97fae748a1ca15092e6eb vi`.
Exit0; clickA→Aheld→clickB→Bfulfilled→BUIready→Arelease→Afulfilled→settled.
B exact fields/ID trước và sau A muộn; finalFieldsMatchA=false,
sameDocument=true, toastDeltaOne=true, không extra toast.
Hostexit0/blocked{}, unexpected/page/consoleerror0.
SummarySHA `ec29dfe005bc02e46b42a0ba2316ef76298b3097d1526761715462f12082ac42`.
Hai O1 PNG byte-identical SHA
`7b9b94dcab4c0b5156711646b64a16e55c59e6d2d3a6b0ebbdb3df644176dd86`.

Root mở hai P0Sảnh và một O1ảnh đại diện hai byte-identical files.
Ảnh ở viewport đầu trang, form bên dưới không nằm trong ảnh; DOM
assertions mới chứng minh field output. Câu kỹ thuật xuất hiện trong
O1/stableP0Sảnh, C12 vẫn mở; không nhận đây là copy/UX sweep PASS.
Hai lượt native dùng SQLite/tài khoản giả localhost, VI390×844/light/
reduced-motion; không provider, không signed production. Không chạy
lại BASERED hoặc các native matrix cũ chỉ để tăng số.

## Gate còn mở

Toàn bộ286registered metadata rows đã đo và khớp; đúng sáurow cộng
hai trường local refresh được cập nhật. Inverse trả nguyên JSON BASE,
historical remote/status facts giữ. Metadata assertion exit0,
1passed/1.03s; không cộng vào594 để nhận fullrepository coverage.

Independent Tester đã xong; provenance và payload seal phải xong trước push.
Tài liệu hiện trạng/gốc, plan/case/spec và phiên Tester đã có.
Sau đó một draftPR, remoteCI4job,
artefact CRC/JSON/PNG, mergeguard, mainCI, Web-onlydeploy, runtime và
signed output là các cấp riêng. Chưa có cấp nào được suy từ594local.

BASELINE_FAILURES=P0S_STABLE_FORM_LOSS_ON_HELD_RAW_BASE;
BRANCH_FAILURES=0_IN_DECLARED_GROUPS_AND_NATIVE_P0S_O1;
NEW_FAILURES=0_IN_DECLARED_COMPARABLE_SCOPE_NOT_FULLREPO;
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0;
ENV_CONFIG_MUTATIONS=0;DEPLOY=NO_FOR_C06;SIGNED_UI_LIVE_PASS=NOT_TESTED;
WHOLE_GOAL_COMPLETE=false.
C01–C14 và motion7a→7b giữ mở theo plan mẹ.
