# WebApp — kết quả kiểm trực tiếp ngày23/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

## Kết luận và phạm vi

**Web còn lỗi thao tác và khoảng trống nghiệm thu; toàn goal chưa hoàn tất.**
Codex tự thao tác trên web thật bằng phiên đăng nhập hiện có; không dùng
Antigravity cho việc kiểm tra, không sửa source trong lượt audit.

Đây là bản công khai đã lược bỏ đường dẫn máy, thông tin phiên, dữ liệu
khách hàng và các giá trị tài chính. Raw private evidence không được đăng.
Source/runtime SHA của lượt browser này UNKNOWN; không quy các quan sát
cho một revision chỉ từ receipt local hoặc trạng thái GitHub.

Tại lần đối soát repository sau audit:

- Main: `379e8a6b662048c9d180cdf4f800929bb137501f`.
- PR905: OPEN, head `2b6b087447af77c13bf556a3f3e0dcb6fb3cf833`,
  merge state UNSTABLE. Đây không phải kết quả CI/deploy mới.
- Các bản sửa chưa phát hành ở PR905/local phải được dùng lại đúng cổng;
  lỗi modal vẫn thấy trên live không tự là một lần worker thất bại mới.
- Hai thông báo pháp lý chưa có nội dung chính thức phù hợp giới hạn6B
  đã ghi; đây là readiness gap, không phải bằng chứng6B bị hồi quy.

## 1. Số liệu và giới hạn đếm

| Bằng chứng | Số đo | Không được suy ra |
|---|---|---|
|URL danh mục đã mở|135requested,131unique final path|135chức năng đạt|
|Danh sách menu nhanh|230URL,97ngoài danh mục; union232listedURLs|232lần điều hướng độc lập/232functionalPASS|
|Snapshot bổ sung|93entry=44customer+47Admin từ menu+2Admin khác|Mỗi entry đã tải xong mọi trạng thái|
|Thao tác đã ghi|58grouped records|58tính năng hoàn chỉnh hoặc toàn bộ nút đã thử|
|Responsive|6route×2viewport đo thật390x844/768x1024|Toàn bộ responsive/device thật đạt|
|Contrast|8nhóm route/theme;336evaluable text samples,2skipped|Chứng nhận WCAG toàn site/mọi trạng thái|
|Thư viện mẫu|140mẫu,7nhóm,20ngành; một bộ lọc ra đúng1mẫu|Mọi tổ hợp lọc/mọi nội dung đã kiểm|

Sáu đích menu không có trong93snapshot được giữ bằng ca riêng:
`/free-tools`, `/publishing`, `/calendar`, `/projects/new`, `/features`;
`/subdub` là đích alias đã quan sát, không có functional credit trong chat này.
Do đó union232là inventory discovery, không phải denominator direct visits.
Hai Admin entry bổ sung nằm ngoài union232. Legal/privacy/root/login được
ghi riêng, không cộng để tạo một con số “toàn website đã đạt”.

1473control candidates ban đầu dùng visibility heuristic có thể gồm phần
collapsed/zero-size; tên cột đã được sửa, không dùng làm mẫu số nút đã kiểm.
Security ban đầu đang tải với6candidate; sau ổn định có password form/
14candidate. Không coi loading shell là lỗi đăng nhập.

## 2. Danh sách19mục

Mức ưu tiên là ảnh hưởng dự kiến, không kết luận nguyên nhân. Tiêu chí
nghiệm thu đầy đủ ở [spec follow-up](../superpowers/specs/2026-12-23-live-followup-acceptance.md).

| ID | Mức | Quan sát thực tế |
|---|---|---|
|L23-01|P1|Liên kết tiện ích đưa từ `/tools/free` sang `/free-tools`, hiện JSON trang không tồn tại.|
|L23-02|P2|Sau input JSON lỗi `{`, kết quả thành công cũ vẫn hiện/copy được; còn inline error tiếng Anh.|
|L23-03|P2|URL decode `%E0%A4%A` báo lỗi nhưng giữ kết quả thành công trước.|
|L23-04|P2|Sentence case cho chuỗi tiếng Việt không viết hoa đúng đầu câu Đà/Ổn; giữ lỗi này riêng với các phép đổi chữ đã đạt.|
|L23-05|P1|390x844: focus language bottom780.0000 vượt docktop778.6000; style textarea top810.7000/bottom942.7000 nằm dưới dock.|
|L23-06|P1|Image Hub có3ID qtrùng; nhấp nhãn Tìm ảnh focus qở formindex1thay vì image-reference formindex3.|
|L23-07|P1|Ba bản gõ tìm kiếm giả đã xác nhận; gửi tìm tham chiếu dự án giữ projectquery nhưng xóa board/image drafts chưa áp dụng.|
|L23-08|P1|Modal khách hàng mở focusBODY; Tab ra skip-link ngoài modal; Esc không đóng; X không trả focus về opener. Candidate fix chưa phát hành.|
|L23-09|P1|Hủy bỏ không đóng modal còn nhìn thấy520x635; Xđóng được. Không nhập/gửi hồ sơ.|
|L23-10|P1|Từ khóa giả không khớp đã thấy trong ảnh và URL; chờ loading gone và signed header, vẫn4hàng không khớp. Không ghi dữ liệu/giá trị hàng.|
|L23-11|P1|1280x720: Content formright821.6000, Clear right852.5375, Search right948.0000; ảnh xác nhận tràn khung/narrow fields.|
|L23-12|P2|390px: Content4/Projects2/Image14text fields15px; utility subtitle input12px/output13px. Không suy ra kết quả iPhone thật.|
|L23-13|P1|VI còn Artboard/Lead/Content Handoff/Prompt/Frame Video Lab; EN/ZH free-tools còn mô tả và nút tiếng Việt.|
|L23-14|P2|Jobs/History còn P0/canonical/engine/ledger/Core Bridge, feature keys và thời gian kiểu máy; không lưu giá trị riêng tư vào báo cáo.|
|L23-15|P1readiness|Điều khoản báo chưa công bố nội dung chính thức; không có quyền tự tạo lời cam kết.|
|L23-16|P1readiness|Chính sách riêng tư có cùng thiếu nội dung chính thức.|
|L23-17|P3|Danh mục tìm không khớp chỉ0item, chưa có hướng dẫn hữu ích.|
|L23-18|P3|Projects empty first page vẫn bật Trang trước; bấm vẫn ở empty page.|
|L23-19|P1|Utility đã nhận và hiển thị đúng SRT giả, thao tác Clean kế tiếp sau khởi tạo làm input/output cùng trống. Chưa xác định nguyên nhân; không gọi thuật toán clean thất bại.|

Duplicate IDs ở một số new-form entry khác chỉ là follow-up candidates;
chỉ nhấp nhãn Image Hub đã chứng minh misfocus. Không nhân số lỗi từ grep.

## 3. Những đầu ra đã xác nhận

- Subtitle cleaner: hai cue giả được bỏ timestamp/tag và giữ xuống dòng;
  tùy chọn nối thành một đoạn đúng; Clear xóa input/output.
- JSON hợp lệ2space/4space/minify khớp oracle độc lập; Unicode upper/lower/
  title/trim/remove-diacritic/slug đạt trong ca ghi. Base64 và URL encoding
  hợp lệ roundtrip đúng; đây là chuyển đổi dữ liệu, không công việc mật mã.
- Copy chỉ đọc clipboard SAU thao tác sao chép dữ liệu giả của lượt này:
  exact `Xin chào.`,9ký tự. Không đọc clipboard sẵn có.
- Download có event thật; file .txt được đọc lại độc lập, exact9ký tự/
  10byte. Setup bị mất input sớm được ghi riêng; không chạy lại accepted
  cleaner suites chỉ để đổi số liệu.
- Jobs: thực sự bấm7status filters; số hàng khớp từng count/selected state.
  Assets6filters đổi selection đúng nhưng không có handoff file để thử mở.
- Gallery: Next page2→Previous page1, chọn Image/Cosmetics→1mẫu đúng,
  View detail mở INLINE toàn văn. Không bấm Save.
- Projects search/reset, Image reference search/reset, Calendar previous/
  next/filter có phản hồi; không có positive records để chứng minh matching.
- Account menu và command palette mở/đóng; palette search bảo mật ra3entry
  và Esc trả focus đúng. Security chỉ quan sát, không nhập/reveal/đổi mật khẩu.

## 4. Responsive, màu sắc, ngôn ngữ và tốc độ

12entrysamples ở390x844/768x1024 gồm Content/Projects/Image/Free-tools/
Calendar/Admin customers không tràn ngang document. Phép form-only không
bao gồm standalone utility editors, nên fonts12/13px được kiểm riêng.
Document overflowfalse không che finding component containment L23-11.

| Route | Theme | Evaluable | Skipped | Lowest ratio | Below threshold |
|---|---|---:|---:|---:|---:|
|Content|dark|43|0|5.217|0|
|Content|light|42|1|4.987|0|
|Image|dark|67|0|5.217|0|
|Image|light|67|0|4.987|0|
|Projects|dark|26|0|5.217|0|
|Projects|light settled|25|1|4.987|0|
|Free-tools|dark settled|33|0|8.743|0|
|Free-tools|light|33|0|5.473|0|

Chỉ đo fixed main text trên nền solid xác định được, có alpha composition;
bỏ disabled/gradient/unknown background/ancestor opacity. Threshold normal4.5,
large3. Initial Projects26vàFree-tools33còn animation bị bỏ qua toàn bộ,
không cộng vào336. Không chứng minh mọi placeholder/hover/focus/badge/icon.

EN/ZH đã chọn bằng menu thật và áp dụng; Content/Image/Projects/Legal headings
đổi đúng, Free-tools vẫn pha VI. CJK fallback stack có Noto/PingFang/YaHei/
Hiragino, không phải bằng chứng đã thử mọi glyph hoặc thiết bị thật.
Các giá trị input Admin trong DOM bị redact; screenshot và final URL mới
là bằng chứng từ khóa. Không báo mất input Admin từ phép so sánh redacted.

Catalogue3warmtrials cùng query `giọng`: search113/71/64ms, Clear383/365/355ms,
12matches→135links/qempty mỗi lượt. Đây là automation-inclusive wallclock,
không phải INP. Key scrolling đã quan sát và CtrlHome cuối về0; các vị trí
trung gian đang chuyển động bị loại, không gọi là FPS/smoothness PASS.
Một console ViewTransition error đi cùng navigation broken alias; chưa
có bằng chứng nguyên nhân hoặc một lỗi motion toàn site.

## 5. Những phần chưa thể công nhận đạt

- Các luồng có trả phí/final provider output, tạo job thật, ví/PayOS và mọi
  ghi/xóa/upload/đổi quyền/mật khẩu trên production không được thực hiện.
- Avatar/rate/weather/downloader có nút disabled; nhiều công cụ khác
  guarded/no data. Giữ UNAVAILABLE/NOT_TESTED, không bypass guard.
- C08list/detail/role states, mọi action/error/currentness/first-paint chưa
  đủ evidence. Các ca trống hoặc một ngôn ngữ không thay toàn ma trận.
- Root/login trong phiên signed đưa vềdashboard; anonymous landing/login
  chưa được thử trong bối cảnh này, không logout hoặc xóa cookie.
- C10hardware, C11PWA flagfalse và C06idle24h giữ các gap cũ.
- SubDub functional work ở chat khác, không nhận credit từ entry/alias.
- Source/runtime join và đầy đủ C01–C14/motion vẫn mở.

## 6. Bước tiếp theo

Theo [plan mẹ](../superpowers/plans/2026-12-03-webapp-reconciled-uiux-checklist.md):
đối soát live/local/PR trước, dùng lại các bản sửa đã có, khóa lỗi có bằng
chứng rồi giao Antigravity proposal-only theo nhóm độc lập; Codex nghiệm thu.
Không nhân lỗi đang chờ phát hành thành lần worker fail mới. Motion7a→7bcuối.
Không triển khai ứng dụng từ gói tài liệu này; thi công khi Owner ra lệnh.

## 7. Trạng thái thực thi

TASK=WEBAPP_DIRECT_LIVE_AUDIT_AND_DOCUMENT_RECONCILIATION.
BASE_SHA=379e8a6b662048c9d180cdf4f800929bb137501f_for_docs_only.
HEAD_SHA=recorded_by_Git_commit_receipt_not_runtime_claim.
FILES_CHANGED=three_documentation_paths_only;application/tests/workflows_unchanged.
TESTS=retained_browser_evidence_above;docs_validation_separate;app_suites_NOT_RERUN.
BASELINE_FAILURES=retained_open_gates;no_new_baseline_suite.
BRANCH_FAILURES=NOT_RUN_application_suites_docs_only.
NEW_FAILURES=UNKNOWN_application_runtime;no_source_change_claim.
PROTECTED_COMPARATORS=exact_document_allowlist_and_original_dirty_tree_fingerprint.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_BUSINESS_WRITES=0.
DEPLOY=NO;LIVE_PASS=SCOPED_OBSERVATIONS_ONLY_NOT_WHOLE_APP.
BLOCKERS=each_missing_requirement_above;WHOLE_GOAL_COMPLETE=false.
LESSON_CANDIDATE=NONE.

Browser restored to VI/Dark/default1280x720 and original content page.
Temporary tab closed; synthetic inputs cleared, synthetic clipboard/file
retained. No new login, worker, server, app source change or production restart.
