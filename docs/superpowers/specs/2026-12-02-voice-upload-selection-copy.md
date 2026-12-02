# VOICE-UPLOAD-SELECTION-COPY-05 — câu báo tệp đã chọn

Đang đọc và áp dụng skill owner-governed-codex cho task này.

Issue689 contracts:7323041054; test-only amendments7324034644/7325835898.
BASE app/release `ebd5a96712529995b062655d31f922529fc7e8a2`;
local documentation checkpoint `322a0e5c3249d1adce905fb5adf1b34684a41367`.
Scope05chưa phát hành. Checkpoint đã gộp mainPR848:
`d3777534b35bbef074f03100920a3a5cb6e7eb94`. Mốc runtime gần nhất
do phiên này xác minh là PR847; không suy runtime từ GitHubmain.
Motion giữ cuối.

## Yêu cầu và nguyên nhân

Khách chọn Việt/Anh/Trung phải thấy thông báo tệp theo đúng ngôn ngữ,
không có thuật ngữ cấu trúc nội bộ. Trên `/voice/stt`, `/voice/clone`,
Voice mapper không gắn `stagedHelpKey`; shared renderFields có sẵn nhánh
dịch nhưng rơi về literalVI “staging canonical…estimate/confirm” khi
`flow.input.upload_ids` có chuỗi không rỗng. Lỗi được tái hiện bằng
renderer thật, không chỉ tìm source hoặc suy từ worker report.

## Thay đổi ứng dụng — đúng hai dòng thêm

`static/portal/portal.js`: thêm `stagedHelpKey` cho filefield trong
mapper riêng Voice của renderFormCard. Không sửa shared renderFields,
đếm/filter/input/upload/API, quyền, báo giá, xác nhận hoặc chức năng.
`static/portal/portal-i18n.js`: thêm row `voiceUi.form.staged`:

|VI|EN|ZH|
|---|---|---|
|Đã chọn {count} tệp. Bạn không cần chọn lại khi tiếp tục.|Files selected: {count}. You do not need to select them again to continue.|已选择 {count} 个文件。继续时无需重新选择。|

Chỉ nội dung cố định; tên, ID và nội dung tùy ý không bị dịch.
Không thay đổi schema/auth/ENV/credential/Bot/engine/provider/ví/PayOS/
dữ liệu khách/CSS/motion. Không cấp quyền tải tệp hoặc xử lý.

## Acceptance và bằng chứng hiện tại

|AC|Điều kiện|Bằng chứng|
|---|---|---|
|AC1|STT/Clone ×3locale,1/2/filteredID hiện đúng count và chữ; không lộID/thuật ngữ|18test mới trong combined51PASS|
|AC2|Missing/invalid/emptyupload_ids không có span hoặc describedBytreo|6absencecasesPASS|
|AC3|Đang khóa vẫn đọc được thông báo; inputfilekhóa, noaudio/download/confirm mới; inputkhôngmutation|Các ca blocked cùng renderer/canAct thật, networktrap0|
|AC4|Ngoài2insertion app đúng nguyênBASE|Đảo exact worker records khôi phục fullLFhash, không chỉ vùngowned|
|AC5|Test đọc rawcurrent, khônginverse testUI; existingtests/BASE/pins giữ nguyên|TestcontentexactAG; oldsourcehooksmechanicalinverseexact; pressureJS8/Py10PASS|
|AC6|Giao diện trình duyệt, Tester/provenance, CI/artifact/merge/Webdeploy/runtime/receipt|OPEN ở checkpoint này; không dùng unitPASS thay|

## Đo thực tế

Antigravity model `gemini-4-hydrogen-xhigh` authors app/test/helper;
Root chỉ plan/review/ghép cơ học/verify/Git/VPS. Không Rootsubstitute.
TEST-R1rawRED18=6PASS/12lỗi đúng chữ/0skip268.9731ms.
Sau app proposal: combined new18+existing33=51PASS/0FAIL/0SKIP
474.2469ms. Hai node syntaxcheck và diffcheck exit0.

Exact LFhash:

- PortalBASE `3505df3b9e2cf991f97a2380364ceebab7f624795f2305fe085d62a6769a4b44`;
  current `32ef99acb965fe48a52e1a2bdc1667c507c1946bb83e0c024b48391b2a74a657`.
- i18nBASE `9cc0380c5b82ca003255951eb0c1312fe936abcef04489b17bdbd2701f52f72a`;
  current `06c57f7ed40931c4ad6dabb0d282d2961a18a17df0c412434396e073f7c70fc4`.

## Phụ thuộc kiểm thử lịch sử — không bỏ qua lỗi mới

Hai phần chèn làm oldfullsource/hashcomparators sai. Python6suites đo
43PASS/25FAIL69.31s; Node7suites lần đầu không hoàn tất do128MiBcapture
limit/SIGTERM sau34failureheaders. Không có tổngNodePASS/FAILhợp lệ
ở lượt đầu và không gọi đó là lỗinền hoặc quota.

Amendmenttest-only đã đăng trước khi sửa. Hai helper mới chỉ bóc exact
hai record05 trước oldchains. Không đổi fixture/hash/GitBASE/assertion/
negativevector/leafalgorithm cũ; rawtestUI05không đi qua inverse.
JShelperR1 có1falsepositiveoldsource; AG R2 sửa đúng scope, pressure8
PASS5765.6731ms. PythonR1test204nonblank được AGformat167,AST/comments
exact; helperR1 có1commented-rowacceptancefailure, AG R2 thêm physical
lineanchors, pressure10PASS11.30s. Mỗi lỗi có một lượt sửa đúngcriterion,
không đủ hai lầnfail để Root tự làm.

JS20hookrecords trên10oldfiles; Python22records trên8oldfiles, Root ghép
exact. JS7oldsuites chạy gộp dotreporter70dấuPASS/0failmarker,exit0;
Python6oldsuites68PASS54.66s,1Pydanticdeprecationcũ. Không cộng lại
focused51/newpressure8/10 thành kết quả fullrepo.
Ba snapshotlocale lân cận cần thêm inputhook theo amendment7325835898;
file đó sau sửa7PASS3971.4129ms. Nhóm11fileNode447PASS23997.8091ms
là lượt đếm lại không cần thiết của11file đã đạt; không cộng coverage.
Hai filePython lân cận53PASS51.25s, tách riêng các nhóm trước.

## Ranh giới kiểm tra trình duyệt

Native cuối controller74448 exit0, summary auth-mounted-fStPO2:
3locale×2viewport×2route×3countstate=36ca thực tế đạt,12PNG.
Tất cả12ảnh đã kiểm byte/signature/dimension/SHA;3ảnh đại diện đã mở.
Console/page/unexpected0, hostSTOPexit0, nguồn5giữ nguyên;
register1/login3/logout0/locale2 khớp cả Node/host với MATCHED.
Actualmounted renderer dùng stategiả lập chỉtrongRAM trênlocalhost,
`CONTROLLED_RENDER_STATE_ONLY`. Đây không phải thật sự upload tệp,
provider/engine/audiooutput, persistedfile hoặc E2Eauthorization.
Không ép quyền/capability; no productPOST. RawFAIL cũ giữ nguyên:
crop/readiness và lượt36ca/12PNG nhưng thiếu localePersistence ở
report tổng kết. Sau hai lỗi thật cùngcriterion AG, Sol xhigh chỉ sửa
wrapper chờ DOM/hit-test; mountPortal không trả promise, không được
await undefined rồi đọc formcũ. AG sửa riêng đúng một record schema,
không hạ reconciler. Wrapper cuối SHA256
`e7e8e0dba651e416355083ec281feac95603eb0969a4d1ef0240135f90227813`,
200nonblank, source/pins/prepare giữ nghiêm.
Ảnh cho thấy style staged cũ10px/#9acfc6 nhạt trên nền sáng;05không
đổi CSS. Ghi theo dõi hẹp về cỡ/màu trước06; không nhận contrastPASS.
Fullauth/race/AX/thiếtbị/Safari/offline/signedproduction/motion còn mở.

## Checklist phát hành

- [x] READ/contract/sourcecause/validRED trước app.
- [x] App2insertion,18new +33old focusedPASS,exactinverseBASE.
- [x] Hai pressurehelpers và18oldinputhookfiles được AG làm, oldgates giữ.
- [x] JS70/Python68 oldhistoricalPASS; snapshot7/adjacent447/53 tách nhóm.
- [x] Nativeprepare và boundedruntime36ca/12PNG trêncleancheckpointd377.
- [ ] Tester/currentops/originalfeaturecomparison/metadata/provenance/review.
- [ ] ExactHEADCI và artefact thật; mộtPRcoherent; merge/Webonlydeploy.
- [ ] RuntimeSHA/source/services/health/publicbytes và sameIssue receipt.

PROVIDER_CALLS=0; WALLET_MUTATIONS=0; productiondatawrites0;
DEPLOY=NOcho05; LIVE_PASS=NOT_TESTED; wholegoalcompleteNO.
