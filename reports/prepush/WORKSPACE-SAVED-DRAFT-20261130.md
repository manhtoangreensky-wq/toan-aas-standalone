# Trước phát hành — Lưu và mở lại bản nháp Giọng nói

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=AUTH-WORKSPACE-SAVED-DRAFT-01
BASE_SHA=0855b7ca7840a4420fd437397a00bba804092ff8
CANDIDATE_SHA=3ac2577817401fa4a330437d226b4407768e18d8
BRANCH=codex/workspace-draft-native-alias-20261130
TRACKER=Issue689/comment7278444064
PUSH_GATE=LOCAL_GATES_READY_FINAL_PROVENANCE_REQUIRED_BEFORE_PUSH
DEPLOY=NO
SIGNED_UI_LIVE=NOT_TESTED
WHOLE_GOAL_COMPLETE=false

## Lỗi và phạm vi sửa

Thao tác Lưu thật ở `/voice/tts` không gửi POST bản nháp trong12 giây,
dù bốn trường đã nhập hợp lệ. Danh mục dùng đường `/voice/create`,
còn hàm tìm mục chỉ so đúng đường dẫn. Khi mở lại, đường từ danh mục
cũng cần đưa về biểu mẫu TTS chính để giữ đúng bản nháp trong RAM.

Antigravity 4.0 Extra High viết đúng hai cặp sửa tại `integration.js`:
giữ ưu tiên mục trùng đường dẫn, chỉ tìm alias trong bảng đóng có sẵn
khi không có mục trực tiếp; giữ cổng hỗ trợ và khóa hợp lệ. Chỉ riêng
Resume TTS chuyển `/voice/create` về `/voice/tts` nhất quán cho phục hồi,
lịch sử và đường dẫn trang. Không đổi registry, bản đồ alias, portal,
backend, auth/CSRF, API/retry, provider, ví, Bot/engine, ENV hay workflow.
Phần ứng dụng thêm10 dòng/xóa5 dòng; đảo hai cặp khớp nguồn ngoài phạm vi.

## Kiểm chứng trước phát hành

| Nhóm | Kết quả đã đo | Giới hạn |
|---|---|---|
| Bài kiểm hành vi mới,15 ca | BASE11 đạt/4 lỗi hành vi; candidate15 đạt | Chạy helper/map/UUID guard/Resume caller từ nguồn thật |
| Nhóm ứng dụng liên quan |15 mới+57 cũ=72 đạt/0 lỗi/0 skip | Không phải full pytest hoặc toàn goal |
| Một luồng ứng dụng thực tế |3 tiêu chí đạt,1POST/2GET chi tiết,2 ảnh | VI390×844 sáng/giảm chuyển động,localhost/DB tạm |
| Đối chiếu nguồn cũ Node |380 đạt/0 lỗi/0 skip | Không cộng vào72 ca ứng dụng |
| Đối chiếu nguồn cũ Python | Lượt đầu229 đạt/54 lỗi nhận diện; Antigravity sửa1 tín hiệu,283 đạt/0 lỗi | Chỉ chạy lại Python bị ảnh hưởng |

Luồng thực tế: Lưu một lần → danh sách có thẻ metadata → Tiếp tục trả
đúng lời thoại xuống dòng/giọng nam/tốc độ0,85/âm lượng0 → tải lại trang
xóa RAM nhưng không đổi tài khoản → thẻ đã lưu vẫn Tiếp tục được đúng
giá trị. Không lỗi trang/console/request ngoài dự kiến, máy thử thoát0,
nguồn giữ nguyên. Hai ảnh có cùng hash vì cùng trạng thái cuối; không
tính thành hai tổ hợp giao diện độc lập, không chứng minh motion/contrast.
Không có thao tác tạo âm thanh, báo giá, xác nhận, attach/archive hay ví.

## Nguồn tác giả và giới hạn

App, logic test, host/native và các adapter nguồn cũ do Antigravity viết.
Test hai lần vượt cùng giới hạn280 dòng (289 rồi282); Root chỉ bỏ đúng
hai dòng trắng sau đủ hai lần, không viết logic hoặc nới kỳ vọng.
Python nhận diện nhầm từ cũ được worker sửa lượt2; Root không tự sửa.
Riêng công cụ metadata hai lần không đạt cùng mã HEAD của biên nhận WLE
(39 ký tự thay vì40); Root chỉ sửa đúng một hằng sau đủ hai lần. Toàn
bộ logic công cụ vẫn là đề xuất Antigravity; không tự viết lại công cụ.
Các thiếu sót tên trường/default/route DTO của phiếu được phân loại riêng
là lỗi điều phối/oracle, không tính thành worker sửa ứng dụng sai hai lần.

- [x] Có RED trước sửa, GREEN cùng hành vi và luồng thực tế sau sửa.
- [x] Bộ đối chiếu nguồn cũ giữ mọi fixture/kỳ vọng cũ; không skip test.
- [x] Tài liệu vận hành/đối chiếu chức năng gốc và spec/checklist cập nhật.
- [x] Phiên Tester riêng READY, sáu case gắn đúng bằng chứng/giới hạn.
- [x] Metadata đo thực214 tệp, kiểm riêng1 đạt/0 lỗi; giữ nguyên
  WDR/ATC/WLE và lịch sử trước.
- [ ] Review cuối, phạm vi bảo vệ, provenance và một PR đúng HEAD.
- [ ] CI/artefact/merge/Web-only deploy/runtime/tài nguyên/biên nhận.

Review local đã xác nhận nguồn ứng dụng giữ đúng hai cặp đã duyệt,
mọi vùng bảo vệ không đổi, lịch sử năm tài liệu cha giữ nguyên. Chỉ mở
push sau khi Web-only provenance refresh/verify thoát0 trên source commit
và final HEAD; lệnh/bằng chứng được ghi trong biên nhận cùng Issue689.

Trạng thái local đạt không thay thế phát hành hay kiểm tra signed production.
Chỉ tick các cổng cuối sau khi lệnh/bằng chứng thực tế tương ứng đạt.
EN/ZH bản nháp đã lưu, tranh chấp phản hồi/phiên, auth đầy đủ, thiết bị
thật/Safari/trợ năng/offline và toàn goal còn mở; chuyển động cuối.
