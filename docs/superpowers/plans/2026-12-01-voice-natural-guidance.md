# Voice natural guidance Implementation Plan

> **For agentic workers:** Execute task-by-task through Antigravity
> proposal-only authoring. Root reviews each returned proposal once,
> mechanically integrates, executes evidence gates and ships.
> No Root application/test/helper repair before two genuine same-criterion
> worker failures. Transport/spec omissions are not worker failures.

**Goal:** Tám lời hướng dẫn Giọng nói hiển thị tự nhiên, đúng VI/EN/ZH,
giữ nguyên lựa chọn và chức năng.

**Architecture:** Chỉ đổi tám giá trị từ điển hiện có. Bộ kiểm mới thực
thi mapper/renderer nguồn thật; kiểm native dùng host/DB/tài khoản tạm,
khóa mọi hành động tạo việc và bên trả phí.

**Tech Stack:** FastAPI, vanilla JS, Node builtins, pytest, Playwright/
Chrome có sẵn. Không cài gói mới.

**Spec:** `docs/superpowers/specs/2026-12-01-voice-natural-guidance.md`.

## Global Constraints

BASE1d42e089ff752ac0845bc0595252bde36775521c; Issue689/comment7290427857.
App allowlist đúng tám dòng `static/portal/portal-i18n.js`, nội dung đầy
đủ tại spec mục3. Không đổi API/chữ ký/field/route/giới hạn/quyền/dữ liệu.
Bot/engine/provider/ví/PayOS/ENV/production ngoài phạm vi. Motion LAST.
Mười state YAML cũ giữ nguyên, không đọc. Một branch/PR có đầy đủ hồ sơ.

## Task 1 — Kiểm hành vi từ nguồn thật trước sửa

Create: `tests/voice-natural-guidance.test.mjs`, tối đa300dòng.
Consumes: i18n thật, FIELD_SETS bốn nhóm, mapper Voice, renderFields.
Produces:15ca gồm12rendering và3protection; không sửa test cũ.

- [x] Giao Antigravity R1A transport-corrected; lần đầu API từ chối enum
  rỗng trước model chạy (0token), không phải worker viết sai.
- [x] Đọc toàn bộ đề xuấtR2 một lượt; realm arrays được normalize,
  MIME/output literal độc lập; đúng allowlist vàkhông sao chép app.
- [x] Tích hợp nguyên văn rồi chạy
  `node --test tests/voice-natural-guidance.test.mjs`.
  Đã đo BASE12lỗi wording/3bảo vệ đạt,0setup/realm/hang/skip,
  exit1,2675.0234ms.
- [x] Chỉ khi RED đúng: đổi nguyên tám dòng đích trong spec mục3.
- [x] Chạy cùng ca trong cụm hồi quy:15mới đạt/0lỗi/0skip.
  Đảo tám dòng trả nguyên BASE(LF);
  ngoài tám dòng giữ byte/chức năng.

## Task 2 — Hồi quy và giao diện thật

App/Test task1 không mở thêm phạm vi. Helper Node/Python do Antigravity
soạn ngoài repo, chỉ cho auth và preference ngôn ngữ localhost.

- [x] Chạy một lượt cụm liên quan đã có:
  `node --test tests/voice-speed-preset-locale.test.mjs tests/voice-controls-contract.test.mjs tests/voice-default-gender-capability.test.mjs tests/voice-input-feedback.test.mjs tests/voice-workspace-draft-navigation.test.mjs tests/voice-clone-touch-contract.test.mjs tests/voice-stt-form-presentation.test.mjs`.
  Mốc cũ66ca/63đạt/3lỗi STT VM thiếu normalizePath được giữ riêng;
  so đúngID, không tự sửa luồng STT ngoài scope. Candidate81ca gồm
  15mới+66cũ:78đạt/3lỗi cũ/0skip,4195.0864ms,0lỗi mới.
- [x] Syntax i18n/test/compileapp/YAML/diff0; localePython16đạt;
  kiểmsecret trướcpush giữcổngriêng.
- [x] Đọc một lượt mỗi proposal native: giữ start/cleanup/deadline/pin nguồn,
 24ca/60help, cấm fake mount/locale/response, chuẩn bị tĩnh trước chạy.
- [x] Checkpoint nguồn sạch9ca07c85; native đầu DOMdetach được khóa ở
  observer, R3đúng2record/349dòng retry<=3/4000ms,khôngđổicodeapp.
  Lượt tiếp native đạt trên cùng HEAD,
  VI/EN/ZH×mobile/desktop×bốnroute, ảnh thật và0lỗi ngoài phạm vi.
  Đã đo24case/60help/24PNG,0errors/hostSTOP0/5sourcehashheld,
  POSTregister1/login3/locale2/other0khớpNode/host.
  Nếu deadline không đủ thì giữ kết quả riêng, sửa phiếu có bằng chứng;
  không nới timeout hoặc đếm ca thiếu thành đạt.

## Task 3 — Phát hành một đợt

- [ ] Cập nhật hiện trạng nghiệp vụ, Tester cùngIssue, tài liệu gốc/
  checklist/metadata/provenance bằng số đã đo; review trước push.
- [ ] Commit đúng file; push remote github, không origin(local bundle).
- [ ] Một PR; CI exactHEAD và đọc artifact18trang/456bản ghi/ảnh thật.
- [ ] Merge đúng tree; workflow Web-only exactSHA, runtime/services/
  health/public assets và biên nhận đọc lại chính xác.
- [ ] Giữ whole goal và mọi giới hạn chưa chứng minh OPEN.

## Task 4 — Khép đúng lỗi lịch sử do CI chỉ ra

CI đầu46560028771head70a4d5e1red vì3full-dictionaryoldDoccomparators;
new15pass. Khôngmerge/deploykhicổnglịch sửchưađạt,khôngđổicodeapp.

- [x] Local táihiệnoldDoc50=47/3 vàbroaderoldJS66=59/7;
  purePython34đạt;fixture8recordimmutableđãtạođúngapproveddelta.
- [x] AG JSinverse+11pressurecase+3tinyhooks vàPyinverse+8case+2hooks
  quaRootreview1lượt/proposal,giữoldassertions/BASE/fixtures.
- [x] New11JS/8Pyvàold66JS/34Pyđạt;no-signal/foreignEOL/partialguards
  đúngcontract. Thêmlower60JS/35Pyqua2oldhelperleafhooksmớivẫn
  giữoldassertions;final137JS/77Pyđạt0lỗi/0skip. Rootchỉsửa1dòng
  partialguard+1vectorregression sau2AGfailurecùngcriterion,RED→GREEN.
  Chỉlặpđúngcasebịảnhhưởng,khôngnativelại.
- [ ] Docs/CI2commands/finalsourcecommit;AGmetadata245vớireceiptthật,
  Web-onlyproof/finalreview/provenance,đẩytiếpcùngnhánhPR843.
- [ ] CIexactnewHEADactualartifacts→merge→Webdeploy/runtime/assets/
  receipt;khôngđóngwholegoal.

FindingdeltaP2JSpartial-onlyđãđượcAG-R3sửađúng2record/new11đạt
4052.7127ms;126oldNode/77Pygiữ,tổngdistinct137/77khôngcộngrerun.
Chờconfirmđóngfinding+remeasure245/provenanceheadmớitrướcđẩytiếpPR843.

CI2còn4oldcurrentDoccopyVoice-neighbor/dictcomparatorsqua1runtime
readerbypass. AG2recordleafwraptrongtests/helpers/document-translation-
runtime.mjsđãghép;local156PASS0FAIL0skip12723.0523ms,oldassertionsgiữ.
New106consumercoverage+old137trừoverlap50=distinct243Node;Py77giữ.
Khôngrerunprimary/native. Chờlook-aheadcácphépsocùngloạicònlại,
doc/sourcecheckpoint/245remeasure/proof/samePRpushCI3.
