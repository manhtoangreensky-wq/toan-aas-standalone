# WebApp — đối soát tiến độ hiện hành, 27/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=WEBAPP-PROGRESS-RECONCILE-20261227.
BASE_SHA=f723877fe42e4cdf098f1600a3fe006cab2282a3.
STATUS=Toàn goal ACTIVE, chưa hoàn thành.
Lượt này chỉ sửa tài liệu; không đổi ứng dụng hoặc triển khai production.

## Nguồn và giới hạn

- [Plan mẹ](../superpowers/plans/2026-12-03-webapp-reconciled-uiux-checklist.md).
- [Spec nghiệm thu toàn phạm vi](../superpowers/specs/2026-12-23-live-followup-acceptance.md).
- [Báo cáo kiểm trực tiếp23/12](webapp-direct-live-audit-20261223.md).
- [PR906](https://github.com/manhtoangreensky-wq/toan-aas-standalone/pull/906)
  và [sổ bằng chứng duy nhất](https://github.com/manhtoangreensky-wq/toan-aas-standalone/issues/689#issuecomment-7996886144).
- Các số kiểm cũ dưới đây được giữ từ receipt đã ghi, không được gọi là
  phép chạy mới27/12. Không cộng nhóm chồng nhau thành coverage mới.

GitHub main vừa đọc là BASE trên. PR905 vừa đọc là OPEN/DRAFT,
head `2b6b087447af77c13bf556a3f3e0dcb6fb3cf833`, mergeStateStatus UNKNOWN.
Không suy UNKNOWN thành CI đạt hoặc nguồn xung đột. Không chạy lại CI cũ.

## Phát hành thực tế và bản riêng chưa phát hành

PR906: head `dff519275fe9667657459c1f8701d119619bddf8`,
merge/runtime `f723877fe42e4cdf098f1600a3fe006cab2282a3`.
Receipt đã ghi PRCI51481502335/MainCI51489745516 đều6SUCCESS,
Web-only deploy51955448785 SUCCESS và runtime/source/assets khớp.
Ba asset public đối soát27/12 cũng khớp main; không suy hash thành nghiệm
thu chức năng. Tiếng Việt đã quan sát18trạng thái đầu ra; EN/ZH NOT_RUN.
Một lỗi kỳ vọng của người kiểm được giữ, không gọi đây là fresh18/18PASS.

Unicode R2 đã có bản riêng và review độc lập; nav có source/helper/reader
integration riêng; font có CSS339byte/helper/consumer evidence riêng.
Tất cả vẫn chưa cài vào nhánh phát hành. Một nav assertion cũ thất bại
giống BASE, harness output39route giống nhau; không sửa assertion để xanh.
Thứ tự cài/phát hành giữ PR906 scopedLIVE→Unicode→nav→font.

Ngôn ngữ profile đang lưu vẫn VI; phiên đăng nhập được giữ. Không có
session-only native preview theo đối soát đã ghi. Agent không tự lưu
profile/đăng xuất/reset storage/giả locale. Điều kiện này chỉ chặn các
phép kiểm phụ thuộc nó, không biến toàn goal thành chỉ còn đổi ngôn ngữ.

## Bằng chứng mới: exact761 CSS fixture

Full CSS candidate
`bbfef11d3d62eb1f6a3f89c6c76746350a6859ed10ad81592819f8ed9e032d30`
được đo bằng CUA trong khung con thật rộng761px. Bốn trạng thái:
BASE/candidate × sáng/tối; innerWidth761, clientWidth746 (có scrollbar),
`(max-width: 760px)` false. Không lấy clientWidth thay viewport.

Hai mảng đầy đủ27ô (24thuộc phạm vi +3đối chứng) giống BASE/candidate
theo từng theme, gồm7thuộc tính và18computed properties.48so sánh thuộc
phạm vi +6đối chứng không có khác biệt ngoài ý muốn; console warn/error[].
Cỡ chữ desktop12/13/15px giữ theo BASE; quy tắc mobile16px không lọt qua760.

[Transcript chuẩn hóa](evidence/2026-12-27-utility-font-exact761.json).
Không phải ảnh chụp, trace tốc độ, full-app, iPhone, locale hay LIVE proof.
Các phép390/760/actual762/1280 cũ không chạy lại; mốc761→762 cũ giữ nguyên
như một phép đo không đủ, không sửa hồi tố thành PASS.

Lần server tạm đầu bị timeout và API readonly không đọc trực tiếp
iframe.contentDocument được giữ là lỗi môi trường/cách đo. Server cuối
phục vụ4fixture rồi dừng đúng tiến trình, exit0; chỉ đóng tab kiểm riêng.
Không tính các lỗi này là Antigravity sửa sai.

## L23-01..19 — không bỏ sót yêu cầu

| ID | Hiện trạng và bằng chứng còn cần |
|---|---|
|L23-01|Nav proposal/helper riêng đã kiểm; native entry/sidebar/menu→trang thật, cài/release/LIVE còn mở.|
|L23-02|JSON current-output đã phát hành PR906; VI có quan sát, EN/ZH production chưa nghiệm thu.|
|L23-03|URL decode cùng trạng thái PR906; giữ roundtrip Unicode và matrix locale còn thiếu.|
|L23-04|Unicode sentence initials bản riêng R2 đã kiểm/review; chưa cài hoặc phát hành.|
|L23-05|Focus390px bị header/dock che còn mở; cần chứng minh vùng dùng được với nội dung/thông báo dài.|
|L23-06|Image ID/label/focus và keyboard còn mở; cần đối soát factory/caller và bản sửa đã có.|
|L23-07|Bản gõ tìm chưa áp dụng bị mất giữa form còn mở; cần giữ applied filter và guard route/session.|
|L23-08|Hộp khách hàng focus/trap/Esc/restore chưa khép; đối soát PR905 trước khi sửa tiếp.|
|L23-09|Hủy bỏ đóng không submit/ghi chưa khép; cùng candidate PR905, không tính lại lỗi chưa phát hành.|
|L23-10|Tìm khách hàng cần lọc đúng và empty state; không nới API/auth/quyền/dữ liệu.|
|L23-11|Khung con Content vẫn cần đo; document overflow=false không đủ.|
|L23-12|FreeTools24ô có font/helper +exact761 fixture; còn editor Content/Projects/Image, full-app và release/LIVE.|
|L23-13|Fixed DOM/AX/title/options/placeholder/tooltip/dynamic VI/EN/ZH toàn site còn mở; giữ tên riêng/user text.|
|L23-14|Jobs/History tên tính năng/ngày giờ/lời khách hàng còn mở; không đổi dữ liệu hoặc ý nghĩa giới hạn.|
|L23-15|UNAVAILABLE: cần nội dung điều khoản chính thức được Owner phê duyệt; không để AI bịa cam kết.|
|L23-16|UNAVAILABLE: cùng điều kiện với chính sách riêng tư.|
|L23-17|Catalog no-match cần hướng dẫn đổi/bỏ lọc cả3locale.|
|L23-18|Projects Previous/empty/loading/biên trang còn cần kiểm và sửa đúng UI.|
|L23-19|Mất input lúc khởi tạo còn mở; tách hydration khỏi thuật toán bằng dữ liệu giả cô lập.|

## C01..C14 và motion — giữ đủ nghĩa vụ gốc

| ID | Phần còn thiếu ở phạm vi đầy đủ |
|---|---|
|C01|Voice05A0/1/2tệp và độ đọc feedback; local108/36 hoặc một trạng thái live không thay toàn LIVE.|
|C02|Detail label/focus/ID/16px và exact701 khi yêu cầu; L23-05 chỉ bổ sung.|
|C03|Validation/lane/error/readability locale thật và signed detail; heading không thay cả matrix.|
|C04|Write-action/history UI gốc; thao tác ghi chỉ ở môi trường giả cô lập.|
|C05|Slow-read/route/session/detail/action ownership/race ngoài các fix đã chứng minh.|
|C06|Lifecycle/draft/current-owner/order/association/startup và idle thật; L23-07/19 là hai lát.|
|C07|Signed product6trạng thái input/preflight/confirm/progress/result/recovery, không giả provider result.|
|C08|Admin populated list→detail→dialog/focus/close và role/AC7; mẫu list/filter/dialog chưa đủ.|
|C09|Viewport/state/target44px/text16px/contrast/keyboard/label/focus theo matrix gốc.|
|C10|Safari/iPhone/VoiceOver/NVDA thật chưa có evidence; Chrome không thay phần cứng.|
|C11|PWA continuity chưa chứng minh khi flagfalse; không tự bật hoặc bỏ guard.|
|C12|Final fixed DOM/AX VI/EN/ZH/CJK và error/loading/empty/disabled/result.|
|C13|Music suspicion chỉ sửa khi có RED thật; literal trong source chưa đủ.|
|C14|Mỗi AC R217/R218→receipt/scope/disposition; bảng14hàng không thay crosswalk đầy đủ.|

Motion7a→7b giữ CUỐI: navigation/scroll/focus/cleanup/normal-reduced rồi
trace CLS/LCP/INP/FPS/long tasks thật. Automation wall-time không phải INP.
Không tắt motion/ép opacity hoặc nới ngưỡng để đóng mục.

## Bước tiếp theo theo thứ tự

1. Giữ PR906 EN/ZH gate mở; chỉ chạy khi native locale thật phù hợp, không
   hỏi lại routine approval hoặc tự ghi profile. Không redeploy PR906.
2. Trong khi chờ, đối soát read-only source/candidate cho L23-06/07/19,
   rồi viết từng phiếu sửa source-bound nếu chứng minh lỗi chưa có patch.
   Không giao lại cho worker những byte đã đạt vì chưa được phát hành.
3. Phiếu proposal độc lập có thể chuẩn bị song song; file/state dùng chung
   ghép tuần tự. Codex test, Antigravity sửa; chỉ tự sửa cùng AC sau2lần
   worker thực sự không đạt. Giữ lỗi spec/host/coordinator riêng.
4. Khép cổng trước rồi cài Unicode→nav→font, Tester/provenance/CI/release
   và kiểm output thật. Không dùng tài liệu này làm quyền vượt cổng.
5. Tiếp L23 còn lại/C01–C14/motion đúng plan. Goal chỉ đóng khi từng nghĩa
   vụ có evidence đủ hoặc disposition được Owner chấp nhận.

## Báo cáo phạm vi

FILES_CHANGED=MAP, plan mẹ, báo cáo này, transcript JSON, hai tệp đối soát
Web sinh bởi công cụ có sẵn (preflight.json/web_inventory.json) và bảng kê
tài liệu p0-05d-tester-workspace.json được cập nhật đúng số đo.
TESTS=Kiểm tài liệu/JSON/diff/link đã exit0;19L23/14C, lịch sử giữ nguyên,
link mới hợp lệ, transcript công khai khớp phép đo. Không chạy lại suite
ứng dụng trên byte không đổi. Cổng dấu kiểm nguồn sẽ chạy đúng HEAD cuối
sau khi sinh hai tệp Web; kết quả phát hành ghi ở cùng sổ bằng chứng.
BASELINE_FAILURES=Giữ nguyên lịch sử timeout/assertion/thiếu evidence.
BRANCH_FAILURES=Không tuyên bố trước output kiểm tài liệu.
NEW_FAILURES=Không suy từ tài liệu sang ứng dụng.
PROTECTED_COMPARATORS=Diff ngoài4tệp tài liệu và3tệp metadata phải rỗng;
mọi phần ngoài webapp trong preflight và4report migration khác giữ nguyên.
Trong bảng kê chỉ metadata tài liệu sở hữu và2trường refresh cục bộ đổi;
48case/remote/history cùng các dòng không liên quan giữ nguyên.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PROFILE_SAVES=0;LOGOUTS=0.
DEPLOY=NO;LIVE_PASS=NOT_RUN_FOR_THIS_DOCUMENTATION_BATCH.
BLOCKERS=Những dòng còn mở phía trên; không thu hẹp goal.
LESSON_CANDIDATE=NONE.

### Phụ lục lỗi CI thực tế và sửa hồ sơ kiểm

PR907 CI52092469746 đã kết thúc FAILURE. Bốn nhóm presentation đạt;
critical contracts dừng ở1FAIL301PASS: bảng kê MAP còn183dòng thay vì198
ở test_readiness_json_has_explicit_truth_and_file_metadata. Auth QA bỏ qua.
Đây là thiếu cập nhật metadata của người điều phối, không phải lỗi ứng
dụng hoặc worker. Giữ run lỗi, không retry nguyên bản hoặc sửa assertion.
Phụ lục mở đúng1tệp bảng kê: cập nhật2dòng sẵn có và thêm2dòng mới, tổng
4tài liệu; rồi verify/provenance và push HEAD sửa lên cùng PR. Không deploy.
