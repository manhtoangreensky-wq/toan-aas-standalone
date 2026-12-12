# Phiên Tester — SHELL-METADATA-NATURAL-COPY-6C1

## Mốc phát hành mới hơn — 12/12/2026

PR886/runtimebdda đã phát hành:PRCI48963758792/mainCI48969285116 đủ4/4,
deploy48973727188 SUCCESS,năm source/sáu asset/services/health khớp.
570PNG đã kiểm,474ảnh hiện hành/96lịch sử tách riêng,456auth+18browser.
27GET không cookie trên Web đều AUTH_REQUIRED,0metadata matched;
signed initialHTML/consumer LIVE còn mở,không nhận fullSM6C-08.
Closure: `docs/reports/shell-metadata-6c1-release-20261212.md`.
Các dòng HEAD/chưaCI/chưapháthành bên dưới là hồ sơ trước PR886,
không phải trạng thái runtime hiện hành và không được chạy lại vì chúng.

## Hồ sơ review cục bộ trước PR886

Đang đọc và áp dụng skill owner-governed-codex cho task này.

PROJECT_ID=TESTER-6C1-20261212
PROJECT_STATUS=INDEPENDENT_STATIC_REVIEW_DONE_NO_NEW_P0_P1_P2_NOT_RELEASE_ACCEPTANCE
PRODUCT=Standalone WebApp
REPOSITORY=manhtoangreensky-wq/toan-aas-standalone
BRANCH=codex/step6-live-reconciliation-6c
BASE_SHA=fb60c059c42465a2a4f0cc065ad0b70c26697e64
HEAD_SHA=LOCAL_DELTA_NOT_COMMITTED
TRACKER=Issue689
CASE_SOURCE=KIEM-THU/DANH-SACH-CASE.md

## Phạm vi khóa

Chỉ90stringleaf metadata trong `copyfast_pages.py` và một literal Set
trong `portal.js`; không đổi route/guard/payload/auth/API/DB/CSS/motion.
Hồ sơ6B hậu phát hành đi cùng batch sau review, không thay kết quả6B.
Mười YAML Owner cũ phải ngoài staging. Không Bot/SubDub/route-engine,
provider/wallet/PayOS/ENV/dữ liệu production.

Fingerprint nguồn ứng dụng bắt buộc:

- copyfast_pages.py:
  `a5d03412a4c72bb4df574b020a15c95e4f6ad7e3c08cf618b6c88192fd10fb38`
- static/portal/portal.js:
  `cef345cfe4932e914d8aa488e575475c546964ad63dbb6437ac1aab8e3663602`

## Checklist nhận độc lập

| Case | Tiêu chí | Bằng chứng hiện có | Gate còn thiếu |
|---|---|---|---|
| SM6C-01 |90leaf đúng authority, không còn thuật ngữ cũ ở các leaf đã nêu|RED407/20→current427PASS;whole AST sau đảo90leaf bằngBASE|Review source/caller độc lập|
| SM6C-02 |Generic title mới không che tên trang|NodeVM actualfunction vàBASE+one-literal trong current427|Review coverage/negative|
| SM6C-03 |Template thật/dự phòng đúng title/meta/bootstrap/locale/escaping|Current427;control44PASS sau bổ sung commentJSONbất hoạt exact|Không dùng isolated renderer làm signedLIVE|
| SM6C-04 |Pins/assertions lịch sử giữ, finite delta không che byte ngoài|HISTORY-CORE Node5/Py5;6BNode6/Py6;legacyHTML21PASS;downstream590case/28file|240caseđầulượttimeoutkhôngcótổngcommand;18resumesuiteexit0|
| SM6C-05 |Expected-copy không đổi operator/logic|17file/50constant AST-only;compile18;BASEvàbranch133P22F,cùng22ID|Không gọi133/155 làfullPASS hoặc sửa22case ngoài delta|
| SM6C-06 |CI mới mandatory,172lệnh cũ/4job/dependency giữ|Partition6/6PASS sau exact8gate/controlsfilepath|CI remote và artefact chưa chạy|
| SM6C-07 |Tài liệu hiện trạng/gốc đúng cấp bằng chứng|TAI-LIEU01/02 vàreadiness bổ sung local,khôngdeployed|Prepush report/provenance còn mở|
| SM6C-08 |Merge/deploy/runtime/public+signedLIVE có bằng chứng riêng|Chưa thực hiện6C1|Giữ mở,không suy từlocalCI/hash|

## Nơi xem bằng chứng

Source/contract/readiness:
`docs/superpowers/specs/2026-12-12-shell-metadata-natural-copy-6c1.md`,
`docs/reports/shell-metadata-natural-copy-6c1-readiness-20261212.md`,
`docs/reports/shell-metadata-6c1-dependency-audit-20261212.md`.
Các phạm vi bổ sung đã ghi cùng Issue689 trước mutation.

Trong thư mục bằng chứng local của chat, không đưa DB/log đăng nhập lên GitHub:

- `shell-metadata6c1-final-local-gate-r1/receipt.json` và Node/Python stdout:
  Node5PASS/Python476PASS (current427+history5+controls44).
- `shell-metadata6c1-legacy-controls-qa-r1/receipt.json`:21PASS.
- `shell-metadata6c1-expected-qa/receipt.json`:133PASS22FAIL.
- `shell-metadata6c1-baseline-qa/receipt.json`:cùng17selector/runtime,
  BASE133PASS22FAIL,cùng22ID,NEW_FAILURES0.
- `shell-metadata6c1-downstream-node-r1/receipt.json`:đọc trạng thái thật;
  RUNNING không thay kết quả terminal.

Không đọc/thu/chia sẻ SQLite, ENV, session/cookie, credential, source Bot,
API/đăng nhập hoặc dữ liệu khách. Chỉ cần output đã rút gọn và source.
Reviewer không sửa mã, không chạy lại nhóm đã đạt khi source không đổi.
Finding mới ghi đúng AC/đường dẫn; chưa đủ gate thì không nhận RELEASE/
LIVE/WHOLE_GOAL_COMPLETE. Biên bản review độc lập được nối vào phiên này.

Review độc lập đã hoàn tất:
`docs/reports/shell-metadata-6c1-tester-review-20261212.md`.
KhôngcófindingmãP0/P1/P2;P3summaryreadinessđãhòagiải,khôngđổiứngdụng.
Nhómdownstreamđầuđãtimeout900s,SIGTERM,240caseđạt/0failkhôngcó
tổngkếtcuối.18filecòn lại chia3nhóm6file,khôngchạy lại10fileđầu.
Ba nhóm resumeđãterminalvàcollect18/18exit0,350testPASS0FAIL;
giữ240caseđầuthành590case/28file,khôngnhậntổngcommandlượttimeout.
Aggregatehash330a84422cde705aa8ae0d36ab984e314fa05d120b14a358ae05c149015f6f52.
ReleaseacceptancevẫnNOT_GRANTEDđếnkhiđủcácgateriêng.
