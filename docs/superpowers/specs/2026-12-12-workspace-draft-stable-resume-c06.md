# C06 — mở lại bản nháp giữ nội dung sau khi tải trang

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=STEP6-ISOLATED-DELTA/C06-STABLE-RESUME.
BASE_SHA=9996727e44e584452c67b3f90b5e3af7cd4a9d2e.
SOURCE_SNAPSHOT=8a503e28a55c436d26e97fae748a1ca15092e6eb.
BRANCH=codex/step6-workspace-stable-resume-c06.
TRACKER=Issue689 của kho standalone.

## Một kết quả chính và lỗi đã đo

Khi khách mở lại bản nháp hiện hành, nội dung và liên kết bản nháp phải
còn đúng sau khi hydrate của chính thao tác đó kết thúc. Thao tác cũ
không được ghi đè ý định, phiên hoặc trang mới.

BASE native C06-P0S đã tái hiện: form xuất hiện ngay sau bấm nhưng mất
sau các GET/hydrate và hai frame. Physical `clearAllTransientFormDrafts`
xóa Map nội dung/ID trong hydrate; kiểm alias dùng hydrate stub không
phát hiện lỗi này. Không chạy lại BASE RED chỉ vì HEAD đổi.

## Delta ứng dụng được phép

Chỉ `static/portal/integration.js`: một counter riêng và nguyên nhánh
`workspace-draft-resume`, đúng hai record của Antigravity R2.
LF-SHA trước `6407eb141e41fc0b476562474a20eb3f53189319c299084e392864aa37c9b762`;
sau `8b3a27303ef97830654b8e26d05fb136a40733fb6033316843219db8b0756e56`.
Inverse cả hai record trả nguyên toàn source BASE, không chỉ đoạn trích.

Snapshot scalar được kiểm và đóng băng; guard giữ request hiện hành,
identity RAM, path và generation trước/sau GET, trước/sau owned hydrate.
Reapply chỉ khi vẫn sở hữu thao tác và người dùng chưa sửa nội dung.
Current early-hydrate error vẫn phải hiện; stale error phải im lặng.
Không phục hồi ID cũ sau khi người dùng đã sửa/hủy ý định.

Giữ nguyên `hydrate`, `clearAll`, restore/remember, API/merge và chữ ký
dùng chung; giữ C05 logout epoch. Không sửa portal renderer, i18n,
CSS/motion, backend/auth/CSRF, endpoint/payload, Bot/SubDub/engine,
provider, wallet/PayOS, ENV/secrets hoặc dữ liệu production.

## Hợp đồng kiểm thử và tương thích

16 tệp code/test/CI trong source snapshot:

- 1 ứng dụng: `static/portal/integration.js`.
- 3 functional: runtime helper, stable-resume và ownership Node suites.
- 5 history mới: fixture JSON, helper/test Node và helper/test Python.
- 4 seam cũ: helper/test C05 logout history ở Node và Python.
- 3 dependency: native-alias suite, workflow `webapp-quality.yml`,
  presentation-partition suite.

Fixture khóa BASE và cả hai source hashes cùng hai exact record có LF
cuối. Leaf mới không import old-history; old C05 helper gọi leaf mới
tại một điểm hội tụ sau type/path guard. Public surface Python, old
pins, fixtures, assertions và lỗi fail-closed được giữ.

New history tests phải đọc source vật lý thật, so exact expected và
hash trước inverse. Negative control source6407 phải FAIL dù proposal
đúng; không dùng output của inverse làm oracle cho source hiện tại.
Alias fixture chỉ chứng minh alias/value/immutable input, không được
nhận là bằng chứng physical hydrate.

CI thêm một bước bắt buộc trước presentation partition, không skip,
không continue-on-error. Giữ172command split90/82, bốn job, needs,
permissions và timeout. Tail expectation8→9 khớp exact command block.

## Acceptance và bằng chứng

| AC | Điều kiện | Evidence hiện có |
|---|---|---|
|C06-AC1|Resume hiện tại giữ form/ID/scalar qua physical hydrate|72 functional latest distinct ngoài checkout; strict nativeP0S GREEN trên source8b3a|
|C06-AC2|Request/route/session/logout/new hydrate/new edit không cho stale reapply/toast|Functional boundary/ownership cases; không nhận mọi race đã có native|
|C06-AC3|Hai native Resume A/B, B xong trước A, A muộn không ghi đè|C06-O1 GREEN; actual response giữ/nhả, không giả payload|
|C06-AC4|Current early error hiện, stale error im lặng, listener dọn|R2 finite controls + functional suites; appR1 đã fail1, không reset|
|C06-AC5|Protected bytes/pins/CI giữ và physical provenance fail-closed|Exact16seal,594 physical checkout checks,107 dependency latest distinct|
|C06-AC6|Tester, metadata/provenance, remoteCI/artefact, merge/deploy/runtime được kiểm riêng|OPEN ở mốc source snapshot; không suy từ localPASS|

Các con số projected/physical có giao nhau; không cộng thành unique
fullrepo coverage. Full command lists ở phiên Tester, raw outputs được
Root giữ ngoài repo. Không đưa DB, tài khoản giả, login/cookie/token
hoặc QA directory lên GitHub.

## Giới hạn và bước tiếp theo

Native mới VI390/light/reduced-motion. EN/ZH, O2/S1/S2/R1/H1/H2/E1,
edited Update association qua đầy đủ Portal event order, signed
production, thiết bị thật/Safari/screen reader/PWA vẫn mở.
Physical R16 remember kiểm giá trị mới nhưng không chứng minh liên kết
Update sau clear. Không phục hồi stale ID để che thiếu bằng chứng.

Bốn câu Resume còn kỹ thuật/VI-hardcoded được giữ nguyên trong C06,
đã thấy thật ở ảnh; proposal C12 có12leaf sẵn, tích hợp bằng contract
copy/i18n/history riêng sau gate chức năng. CJK font readability không
được đóng bằng hash hoặc ảnh lỗi cũng xuất hiện ở BASE.

PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0;
ENV_CONFIG_MUTATIONS=0;DEPLOY=NO_FOR_C06_AT_SNAPSHOT;
SIGNED_UI_LIVE_PASS=NOT_TESTED;WHOLE_GOAL_COMPLETE=false.
Giữ C01–C14, motion7a→7b làm cuối.
