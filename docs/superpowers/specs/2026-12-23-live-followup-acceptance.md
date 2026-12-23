# WEBAPP-LIVE-FOLLOWUP-20261223 — tiêu chí giữ toàn phạm vi

## 1. Hợp đồng

GOAL: hoàn thiện WebApp standalone về UI/UX, motion, locale, responsive,
accessibility, auth lifecycle và live verification theo plan mẹ, không
thay toàn goal bằng các ca vừa đạt.

BASE tài liệu: `379e8a6b662048c9d180cdf4f800929bb137501f`.
Đây là đặc tả nghiệm thu sau kiểm trực tiếp, **không phải payload worker
đã gửi, patch ứng dụng hay tuyên bố đã phát hành**.

Nguồn:

- [Plan/checklist mẹ](../plans/2026-12-03-webapp-reconciled-uiux-checklist.md).
- [Báo cáo live23/12](../../reports/webapp-direct-live-audit-20261223.md).
- [Đối soát Step6](../plans/2026-12-12-step6-evidence-reconciliation.md).
- Chỉ mục C14 đã có trên Issue #689, comment7660649452; giữ yêu cầu gốc,
  receipt cũ và giới hạn từng chứng cứ, không tạo tracker thay thế.

Ngoài phạm vi thi công: Bot, SubDub, route-engine, provider, wallet, PayOS,
ENV, credentials, quyền bảo mật và dữ liệu production. Không gọi API trả phí,
không tạo job thật hay dùng ghi dữ liệu production để làm ca nghiệm thu UI.

## 2. Định nghĩa bằng chứng

- `OBSERVED`: thao tác/trạng thái thật đã được quan sát ở thời điểm ghi.
- `PROVES_SCOPED`: chứng minh đúng lát ghi, không đóng toàn tính năng.
- `CONFIRMED_DEFECT`: expected/actual khác nhau trong ca có căn cứ.
- `UNAVAILABLE`: nội dung/quyền/dữ liệu/công cụ chưa cung cấp; không tự suy
  nguyên nhân hoặc coi đây là lỗi ứng dụng.
- `NOT_TESTED`/`UNKNOWN`: thiếu phép kiểm hoặc phép kiểm không đủ mạnh.

Một dòng nghiệm thu phải có requested/resolved route, role, locale,
viewport yêu cầu/đo thật, theme, data state, action, expected, actual,
evidence, source/runtime identity khi có và disposition. Trạng thái trung
gian/hydration/animation không được dùng làm kết quả cuối.

Entry view, candidate-control count, HTTP200, CI/merge/deploy/hash và PNG
decode không thay kết quả chức năng. Không cộng các nhóm kiểm chồng nhau.
Tái dùng bằng chứng trên byte không đổi; chỉ kiểm mới phần thay đổi hoặc
tiêu chí còn thiếu. Không chạy lại toàn bộ bộ kiểm để lấy lại ngữ cảnh.

## 3. Tiêu chí cho19mục live

Mỗi hàng là nghĩa vụ nghiệm thu, chưa phải task code sẵn sàng giao.
Trước BUILD phải đọc source thật, ràng buộc file/hunk, so với bản sửa local/
PR đã có, chốt comparator và lệnh kiểm phù hợp trong contract riêng.

| ID | Kết quả bắt buộc |
|---|---|
|L23-01|Mọi link tiện ích được rà mở đúng trang thật, kể cả menu nhanh/sidebar; không chữa bằng route giả hoặc bỏ guard.|
|L23-02|JSON lỗi không để kết quả cũ bị hiểu là kết quả của input hiện tại; trạng thái sao chép/tải nhất quán.|
|L23-03|URL decode lỗi có cùng nguyên tắc đầu ra hiện tại; giữ Unicode roundtrip hợp lệ.|
|L23-04|Viết hoa đầu câu nhận Unicode tiếng Việt, dấu câu và xuống dòng; các chuyển đổi đã đạt không bị thay đổi ngoài tiêu chí.|
|L23-05|Ô đang focus ở390px nằm trong vùng dùng được giữa header/dock, cả khi nội dung/thông báo dài; không đổi voice engine.|
|L23-06|Mỗi form Image có ID/label riêng; nhấp Tìm ảnh focus đúng ô, AX name và thứ tự bàn phím không nhập nhằng.|
|L23-07|Tìm tham chiếu không xóa bản gõ chưa áp dụng ở form khác; giữ applied filters, guard route/session và nguyên tắc không lưu dữ liệu tìm vào nơi khác.|
|L23-08|Hộp khách hàng mở nhận focus, Tab/ShiftTab không thoát sai, Esc đóng, đóng trả focus; rà candidate PR905 trước khi sửa thêm.|
|L23-09|Hủy bỏ đóng thực sự, không submit hay ghi; cùng ràng buộc dùng lại candidate hiện có.|
|L23-10|Từ khóa/trạng thái tìm khách hàng thu hẹp đúng và có trạng thái không khớp; không nới quyền, dữ liệu, API/auth contract.|
|L23-11|Các trường/nút Content nằm trong khung và dễ đọc ở desktop/mobile; không ảnh hưởng form khác dùng cùng class.|
|L23-12|Text input/select/textarea mobile theo chuẩn16px; kiểm tất cả editor liên quan, không bỏ sót công cụ không dùng form.|
|L23-13|VI/EN/ZH tự nhiên và không pha ngôn ngữ trong fixed DOM/AX, tiêu đề, option, placeholder, tooltip và trạng thái động; giữ tên riêng/định dạng tệp/dữ liệu người dùng.|
|L23-14|Jobs/History và các surface còn thiếu dùng tên tính năng/ngày giờ/câu giải thích cho khách; không lộ P0/canonical/engine/ledger hoặc thay dữ liệu/ý nghĩa giới hạn.|
|L23-15|Điều khoản chỉ có thể công bố sau khi có nội dung chính thức do Owner cung cấp/phê duyệt; thiếu nội dung vẫn ghi trung thực.|
|L23-16|Chính sách riêng tư có cùng nguyên tắc; không dùng AI bịa lời cam kết để đóng ô.|
|L23-17|Tìm không khớp trong danh mục có hướng dẫn rõ và cách đổi/bỏ lọc, đúng cả3locale.|
|L23-18|Nút phân trang dự án phản ánh đúng biên/empty/loading; không bật thao tác vô nghĩa.|
|L23-19|Trang không nhận nhập rồi làm mất nội dung trong lúc hoàn tất khởi tạo; dùng dữ liệu giả cô lập để tách hydration/input loss khỏi thuật toán xử lý.|

## 4. C01–C14 không được thu nhỏ

Các dòng dưới giữ nguyên nghĩa vụ gốc. Chỉ ghi evidence mới phù hợp,
không đánh lại hàng đã đạt, không xóa phần còn thiếu.

| ID | Nghĩa vụ và bằng chứng còn cần |
|---|---|
|C01|Voice05A đủ trạng thái0/1/2tệp và độ đọc thông báo; local108/36 hoặc live0tệp không thay full LIVE. Không upload production để đủ mẫu.|
|C02|Voice detail label/focus/ID và mobile16px, exact701khi có yêu cầu; đích alias/viewport thực phải ghi riêng. L23-05 bổ sung, không xóa detail gap.|
|C03|Validation/lane/error branches và readability VI/EN/ZH; locale thật và signed detail còn thiếu phải ghi riêng, không lấy một heading làm đầy đủ.|
|C04|Voice write-action feedback, lịch sử và các nhánh UI còn thiếu; thao tác ghi chỉ dùng môi trường giả cô lập. Giữ receipt cũ và không cộng các matrix khác nhau.|
|C05|Cue/read chậm, route/session/action ownership và phản hồi cũ; scoped fix không chứng minh mọi race. Không đổi auth/backend trong task UI.|
|C06|W3lifecycle/draft/current-owner/order/association và idle thật; khởi tạo không mất input, không stale ghi đè. L23-07/19 chỉ là hai lát mới.|
|C07|Grouped signed product UI/flow theo từng AC Music/generic/lifecycle; tách6trạng thái input/preflight/confirm/progress/result/recovery, không dùng provider output giả.|
|C08|Admin5bAC7 list có dữ liệu→detail→dialog/focus/close;23/12 chỉ list/filter/create dialog, chưa đóng toàn AC7 hoặc mọi role. Không submit live.|
|C09|Responsive/contrast/AX và từng state; giữ320/375/390/414/768/1024/1440, target44px, text16px, AA4.5:1/large3:1, keyboard/label/focus. Các mẫu23/12 không thay ma trận đầy đủ.|
|C10|Safari/iPhone/VoiceOver/NVDA thật; Chrome viewport không chứng minh thiết bị/reader vật lý. Giữ NOT_TESTED_HARDWARE nếu chưa có công cụ.|
|C11|PWA/install/offline/cache/reconnect theo5c; flagfalse không được tự bật hoặc bỏ guard; noticeUI đạt không thay continuity.|
|C12|Rà cuối fixed DOM/AX VI/EN/ZH, CJK, error/loading/empty/disabled/result; giữ tên riêng và user text, source grep không thay render.|
|C13|Nghi vấn Music về đồng bộ state/menu/status chỉ mở fix sau khi có RED thật; không sửa vì thấy literal trong source.|
|C14|Mỗi AC gốc R217/R218→receipt/scope/disposition, gồm transition/role/control/release/live/device/offline/motion;14hàng index không phải toàn AC đã đạt.|

Đối soát R217-01/02/03/11/12 và các spec sản phẩm/13còn thiếu tiếp tục ở
cùng plan mẹ. Không nâng fixture456record hay19shared contracts thành
whole-goal/functionality/live result.

## 5. Motion và tốc độ — 7a rồi7b cuối

Giữ [spec motion gốc](2026-10-16-r217-10-motion-performance.md).
7a kiểm navigation/scroll/focus/normal-reduced/cleanup;7b dùng trace thực
cho CLS/LCP/INP/FPS/long tasks. Giữ CLS<0.10, LCP≤2.5s, INP≤200ms và
các tiêu chí còn lại trong spec gốc; không tự nới ngưỡng.

Thời gian điều khiển tự động của3lần tìm/xóa không phải INP. Mẫu opacity
hoặc key-scroll không phải FPS/mượt toàn site. Không tắt chuyển động, ép
hiện node hoặc bỏ kiểm để lấy xanh. Nếu công cụ không đo được, ghi UNKNOWN.

## 6. Giao sửa, phát hành và chốt

- Codex kiểm live; Antigravity chỉ nhận gói sửa được giới hạn rõ. Dùng
  CLI/phiên có sẵn và model theo chỉ định Owner, xác minh khả dụng khi giao.
- Không tự gửi lại gói nguồn bị chặn. Mọi payload mới phải giữ chốt dữ liệu/
  quyền; không có source Bot, ENV, credential hay phản hồi dữ liệu thật.
- Mỗi phiếu đủ source cụ thể, expected/actual, file/hunk allowlist, fullMAP,
  protected comparator, lệnh verify/kết quả mong đợi; không dựa vào trí nhớ chat.
- Proposal-only độc lập có thể song song; file dùng chung tích hợp tuần tự.
  Codex kiểm một lần cho nhóm xong; chỉ tự sửa sau hai lần sai thực chất cùng AC.
- Kiểm local cô lập trước, giữ thất bại thật và gate CI/release hiện có.
  Không dùng gói tài liệu này để merge/deploy bản ứng dụng chưa đạt.
- Sau phát hành được phép, đối soát runtime/source rồi tự kiểm live đúng
  thao tác đã đổi. Merged≠deployed≠LIVE; không làm mới receipt cũ bằng lời kể.
- Goal chỉ đóng khi từng yêu cầu có bằng chứng đủ hoặc disposition được
  Owner chấp nhận; mọi mục thiếu/blocked/unverified giữ mở.

Tài liệu được push trước; chỉ tiếp tục thi công khi Owner ra lệnh theo
objective hiện hành. Gói này không có app/test/CI/config change.
