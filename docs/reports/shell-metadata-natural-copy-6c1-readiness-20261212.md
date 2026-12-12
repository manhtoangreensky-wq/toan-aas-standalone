# 6C1 — nghiệm thu cục bộ đang tiếp tục, 12/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=SHELL-METADATA-NATURAL-COPY-6C1; IN_PROGRESS_NOT_RELEASED
BASE_SHA=fb60c059c42465a2a4f0cc065ad0b70c26697e64
SOURCE_SHA=5c955131f477ccaa0b3f8153a6674cbf9cdccb31
HEAD_SHA=SOURCE_SNAPSHOT_PLUS_DOCUMENTED_PROVENANCE_FOLLOWUP
BRANCH=codex/step6-live-reconciliation-6c
TRACKER=Issue689

## Nguồn đã tích hợp

Chuyển nguyên văn đề xuất Antigravity, không sửa ứng dụng thay worker:

- `copyfast_pages.py`:54block, đúng90stringleaf theo authority;
  LF SHA256 `a5d03412a4c72bb4df574b020a15c95e4f6ad7e3c08cf618b6c88192fd10fb38`.
- `static/portal/portal.js`:đúng một literal trong generic title Set;
  LF SHA256 `cef345cfe4932e914d8aa488e575475c546964ad63dbb6437ac1aab8e3663602`.
- 17tệp expected-copy:19block/50stringconstant. So toàn AST với BASE
  sau đảo đúng50constant: identical, không đổi operator/assertion.
- Helper/test/fixture current6C1 và HISTORY-CORE đã chuyển đúng bytes.
  Fixture current SHA256 `ab4dd258f1c26418d55e25992fb09fbdf102eea81cae4b5b636a1ed2ce6f13a8`.
  Fixture history SHA256 `0a74b0c8a20744bd11ce8292c9c16aca5627e5a55005c1589dfd640a20cf40a0`.
- Bốn history-entry và bốn dòng workflow đã tích hợp đúng proposal;
  mọi fixture/hash/pin6B cũ giữ nguyên.

## Bằng chứng đã đo

| Kiểm tra | Output thực tế |
|---|---|
| Helper AST isolated |12/12 HTMLResponse thật, hai template, duplicate guard; không import app/auth|
| Current6C1 RED trước app |pytest target:407failed/20passed, exit1; gồm90leaf cũ và metadata/consumer còn cũ|
| Current6C1 GREEN sau app |pytest target:427passed in3.45s, exit0|
| Synthetic AST guards riêng |1passed in1.49s trước app; không nới kiểm để đạtGREEN|
| Expected-copy AST/compile |17/17AST chỉ50constant;compile18/18;assertion operators unchanged|
| HISTORY-CORE Python |5passed in1.78s,exit0|
| HISTORY-CORE Node |4case không dùngTEMP đạt;caseTEMP1/1 đạt khi dùng child-onlyTEMP ngoài sandbox; cùng code R2|
| 6B history RED trước hook |canonical case Node/Python mỗi bên1fail do hash portal mới khác pin cũ|
| 6B history GREEN sau hook |Node6/6,Python6/6 (5.38s),exit0; mọi vectors/pins/assertions giữ|
| Syntax |node --check portal.js;py_compile pages và hai tệp historyPython:exit0|
| CI partition hiện hành |6/6PASS ngoài sandbox sau exact8gate+controlsfilepath;khôngđổi172command/4job|
| CI lịch sử môi trường |Case6sandboxDLL3221225794;đúngcodeđó1/1PASS ngoài sandbox trướcfull6/6;khôngsửađểche lỗi|
| Proposal comparators |entry4/4,workflow1/1 exact;CI chỉthêm4dòng,khôngđổi jobs/dependencies/permissions|

Lệnh target current:
`python -m pytest --noconftest -o addopts= -p no:cacheprovider -q --tb=short tests/test_shell_metadata_natural_copy_6c1.py`.
RED cùng suite không có `--tb=short`; chỉ khác định dạng báo lỗi.
Số427 là tổng case của suite, không phải427route hay proof LIVE.

Lệnh history:
`node --test tests/public-legal-privacy-clarity-6b-history.test.mjs`;
`python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_public_legal_privacy_clarity_6b_historical.py`.

## Lỗi điều phối và lượt worker

TestsR1/R1A trả SPEC_MISSING, không patch; thiếu ngữ cảnh do điều phối,
không tính lỗi worker. R1B có đủ path/literal/bootstrap mới trả bộ kiểm.
HISTORY-CORE R1 có regex Node thiếu `Error:` và vượt2dòng helper;
R2 sửa đúng3điểm, không sửa thuật toán. Count cùng AC history-guard=1,
hiện đã sửa; app implementation failures=0.

Một lỗi chuyển proposal của điều phối do `String.replace` diễn giải
`$` trong replacement đã được tái hiện và sửa bằng callback literal.
Chỉ sửa đúng output cơ học do task tạo, kiểm bytes khớp proposalR1+R2.
Không tính lỗi điều phối/sandbox TEMP thành worker failure.

## Gates còn mở

- WHOLE-HTML-CONTROLS R1A đã đạt44/44; ba legacy suite đạt21/21.
  Chỉ thêm vùng JSON trong comment bootstrap xác định,không sửa app/template
  hoặc bỏ byte khỏi so toàn body. R1 có42pass/1fail do contract điều phối
  thiếu comment,lần sửa ngữ cảnh này không tính lỗi implementation.
- CI-CONTRACT và CI-controls đã khép đúng8gate/exactrun;fullpartition6/6
  ngoài sandbox đạt. Workflow chỉ thêm4dòng mandatory,commandPython có đủ
  current/history/controls. Không đổi172command cũ,job/dependency/permissions.
- Gate cuối đã lưu output:Node5/5;Python476/476=427current+5history+
  44controls. Nguồn app vẫn đúng hai fingerprint ở trên.
- QA17selector đã hoàn tất:branch133pass/22fail. ArchiveBASE cùng selector
  và runtime cũng133pass/22fail,cùng22ID;NEW_FAILURES0 trong nhóm này.
  Không sửa các yêu cầu cũ ngoài delta hoặc gọi nhóm nàyfullPASS.
- Full downstream history/presentation, native/local UI cần thiết,
  metadata provenance refresh, Tester/pre-push report còn chưa khép.
- Source snapshot6C1đãcommit;chưapush/PR/CIremote/merge/deploy.
  Không nhận427PASS làwhole release hoặcwholegoalcomplete.
- Signed production session hiện chuyển về login; không tự đăng nhập/
  đổi profile/giả phiên. Giới hạnPWA/device và motion7a→7b vẫn theo plan.

Biên bản có output lưu riêng:
`shell-metadata6c1-final-local-gate-r1/receipt.json`,
`shell-metadata6c1-legacy-controls-qa-r1/receipt.json`,
`shell-metadata6c1-baseline-qa/receipt.json`.
Testerproject: `KIEM-THU/PHIEN-SHELL-METADATA-6C1-20261212.md`;
independent static review đã hoàn tất khôngcóP0/P1/P2,khôngchạytrùngtest;
biênbản `shell-metadata-6c1-tester-review-20261212.md`.
P3summarypartitioncũđãhòagiảivàgiữlỗimôitrườngởbảngtrên.
Lượt28suiteNode handle84109 đãterminalSIGTERMdo900sthờigian,khôngphảiPASS.
Logcó240caseđạt/0failqua10fileđầu theo thứtựNode;khôngcótổngsuite
cuốinênkhônggọilà28commandPASS. Chỉ18filecòn lại được chia3nhóm
6filechạysong song,córeceipt/outputriêngmỗifile;khôngrerun240casecũ.
Mốcthuhiệnhành:cảbangroup0/1/2đãterminalvàcollect6/6commandmỗi
nhóm. Tổng18/18commandmớiexit0,350testpass0fail. Thêm240caseđầu
đãquan sátthành590case/28file,khônggọiđâyfull172commandPASS.
Reportaggregate đãparse/hashmọireceipt/stdout:
`shell-metadata6c1-downstream-aggregate.json`,SHA256
`330a84422cde705aa8ae0d36ab984e314fa05d120b14a358ae05c149015f6f52`.
Khôngcònprocessworker/testđangchạy;khônggọilạisessionterminal.

BASELINE_FAILURES=EXPECTED_RED407_FOR_NEW_AC; LEGACY22_PROVED_ON_ARCHIVED_BASE
BRANCH_FAILURES=0_IN_FINAL476; LEGACY22_MATCHED_BASE; DOWNSTREAM590_OBSERVED_PASS0FAIL
NEW_FAILURES=0_IN17SELECTOR_GROUP; UNKNOWN_FOR_FULL_REGRESSION
PROTECTED_COMPARATORS=PY_WHOLE_AST90_AND_JS_BASE_PLUS_ONE_LITERAL_PASS
PROVIDER_CALLS=0
WALLET_MUTATIONS=0
PRODUCTION_DATA_WRITES=0
ENV_FILE_MUTATIONS=0; WINDOWS_ENV_MUTATIONS=0; QA_ENV=CHILD_ONLY_SYNTHETIC
DEPLOY=NO_FOR_6C1
LIVE_PASS=NOT_TESTED_FOR_6C1
BLOCKERS=REMAINING_DECLARED_VERIFICATION_AND_SIGNED_SESSION
WHOLE_GOAL_COMPLETE=false

## Mốc source snapshot và cổng trước push

Sourcecommit55tệpđãtạo:5c955131f477ccaa0b3f8153a6674cbf9cdccb31.
Chưapush/merge/deploy6C1.10OwnerYAMLgiữngoàiindex,khôngxóahoặcsửa.
OnlyWebrefresh+verify trênsourceSHAđãexit0,fingerprintdb98946a4fd87c530b22cc417e9572c340fef01fc810129019e9f717171b7081.
Only2reportprovenancethayđổi;non-WebpreflightvàBotevidencephảiso
nguyêndữliệu trướccommitcuối. Metadata286caseđúngdữliệumớiđã
kiểmlại1/1PASS(0.98s),khôngchạylạinhóm32đãđạt.
ReportprepushlocalREADY;HEADđónghồsơsẽđượcrefresh/verifyfreshlần
cuốitrướckhipush,mọigaterelease/LIVEvẫnmở. Specbảnrepođãbỏđường
dẫninterpretercánhân;authority/ACkhôngđổi,commentcontractgốcgiữ.
