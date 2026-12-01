# Điểm tiếp tục giao việc Antigravity

## Điểm dùng hiện tại — 30/11/2026

- **CLI & model giao việc hiện hành**: Trên repo `manhtoangreensky-wq/toan-aas-standalone`, sử dụng Antigravity CLI đã đăng nhập sẵn và chỉ định rõ model `gemini-4-hydrogen-xhigh` (tức Antigravity 4.0 Extra High), thay cho các tham chiếu model 3.8 mang tính lịch sử ở phần dưới. Không nêu hoặc khẳng định số phiên bản CLI vì phiên bản chưa được đo lại tại thời điểm cập nhật.
- **Kỷ luật tài khoản & môi trường**: Không thực hiện đăng nhập lại, đổi tài khoản, chỉnh cài đặt (settings) hay dò tìm thông tin xác thực/credential chỉ để phục vụ giao việc.
- **Ranh giới thực thi của worker**: Các tác vụ độc lập chạy trong thư mục artifact cô lập và trả về đề xuất (proposal); worker không sửa trực tiếp kho mã nguồn hay tệp dùng chung và không chạy lệnh Git, VPS hoặc trình duyệt.
- **Vai trò của Root**: Root chịu trách nhiệm lập kế hoạch, rà soát và tích hợp các đề xuất chính xác, chạy các bộ kiểm tra hiện có và thực hiện bước giao/deploy cuối cùng.
- **Quy tắc giao code & xử lý lỗi**: Mọi phần code triển khai, test hoặc công cụ mới phải được giao (delegate) trước; chỉ sau 2 lần thất bại thực chất trên cùng tiêu chí nghiệm thu (same AC) thì Root mới tự sửa đúng phần đó. Lỗi phát sinh từ phiếu giao việc (packet), oracle hoặc đường truyền (transport) của Root không tính là lỗi code của worker.
- **An toàn tài liệu công khai**: Không ghi địa chỉ Gmail, conversation ID, CLI logs hay đường dẫn credential nội bộ vào tài liệu công khai trong repo.

## Địa chỉ làm việc

Dùng CLI Antigravity đã có trên máy điều phối. Bản đã xác minh cho đợt này:
agy1.5.3, model `gemini-3.8-flash-high`. Không tự đăng nhập lại, sửa credential
hoặc đổi settings chỉ vì thấy một cảnh báo giao diện.

```powershell
$agy = (Get-Command agy -ErrorAction SilentlyContinue).Source
if (-not $agy) { $agy = Join-Path $env:USERPROFILE '.gemini\bin\agy.exe' }
& $agy --help
& $agy models
```

Luôn truyền model đã được Owner yêu cầu trong từng lệnh giao việc; không dựa vào
model mặc định có thể đổi ngầm. Không tự hạ phiên bản để lấy kết quả.

## Bộ nhớ điều phối local

Mã conversation và trạng thái tiến trình nằm trong sổ local của máy điều phối:

- `_giao-viec/ANTIGRAVITY-DISPATCH-POINT.md`: điểm tiếp tục và hàng đợi.
- `.agents/state/LOCALE-CAMPAIGN-20261108.yaml`: stage, handle, bằng chứng và việc kế tiếp.
- `_giao-viec/AGY-DISPATCH-PRIVATE-20261108.md`: lịch sử phục hồi giữ local.

Đây là vị trí dữ liệu local, không phải liên kết công khai hoặc dữ liệu đi kèm
checkout GitHub. Không công bố conversation ID, đường dẫn credential, log CLI,
bootstrap, API response, ENV hay dữ liệu khách.

## Quy trình tiếp tục

1. Đối chiếu repo/branch/BASE_SHA và source thật; đọc MAP.md.
2. Xác minh handle hiện còn chạy trước khi chờ hoặc khởi động lại. Conversation
   ID hay ảnh Generating cũ không phải bằng chứng tiến trình hiện tại.
3. Viết phiếu đủ OLD/NEW, phạm vi, bảo vệ và lệnh kiểm; đính kèm nguyên MAP.
4. Worker chỉ trả patch văn bản. Điều phối viên kiểm exact anchors, syntax,
   diff và chạy lại tests/browser; áp các phần dùng chung file theo thứ tự.
5. SPEC_MISSING hoặc transport timeout không phải code failure. Cùng lỗi code
   sai hai vòng mới chuyển sửa trực tiếp đúng lỗi đó; không mở rộng phạm vi.
6. Không giao Git/VPS, quyền, ENV, dữ liệu thật, provider hay tiền cho worker.

## Bằng chứng đợt locale hiện tại

F/G/H/I đã trả được patch qua CLI hiện có; không cần OAuth hay đổi tài khoản.
Kết quả hiện tại và trạng thái phát hành nằm ở
[receipt locale](reports/locale-release-20261108.md) và
[phiên Tester](../KIEM-THU/PHIEN-LOCALE-20261108.md).

Chữ giao diện sạch không phải tuyên bố đã chạy provider, đã deploy hoặc LIVE.

## Đối chiếu CLI ngày 10/11/2026

Đợt kết quả kế hoạch video đã nhận được mã qua CLI hiện có với model
`gemini-3.8-flash-high`, không đăng nhập lại hoặc sửa settings; phát hành qua
PR #704, CI42668319118 và deploy42670123474. Đợt tiếp theo vẫn dùng cùng điểm
giao việc này; không tìm OAuth chỉ vì lệnh in hết thời gian chờ.

Phiếu phải có source thật và OLD/NEW đầy đủ, không chỉ một danh sách nhãn.
Lệnh giao chỉ cho phép thư mục gói mã công khai, không phải toàn repository.
Ghi rõ **đường dẫn tuyệt đối tới đúng phiếu** trong prompt: khi nối conversation,
thư mục cũ có thể khiến tên tương đối `packet.md` trỏ sang phiếu trước.
Đối chiếu SPEC_ID, schema hiện tại, OLD anchor và thay đổi thực tế trước áp dụng.
Nếu trả lại nguyên đề xuất cũ, đó chưa phải bằng chứng đã sửa phiếu mới.

Giữ kết quả đầy đủ của tiến trình (mã thoát, handle, response, structured output),
không chỉ in trường output rồi bỏ handle. Timeout chưa có patch không được tính
là lỗi nghiệm thu code. Xác minh phiên hiện có trước khi mở lượt mới; không gửi
vòng đăng nhập mới để chữa lỗi định dạng/đường dẫn phiếu.

Các tệp test, dữ liệu tổng hợp/API response và log chẩn đoán ở máy điều phối
không tự đi kèm gói gửi worker. Chỉ đưa source công khai đúng allowlist, đặc tả
và toàn bộ MAP đã kiểm tra. Worker trả mã; điều phối viên chạy cả luồng thật,
không công nhận source-render xanh là chứng minh thao tác lưu trên ứng dụng.

## Quy tắc nghiệm thu tiết kiệm usage Codex — Owner 10/11/2026

Owner yêu cầu: sau khi một task Antigravity xong, kiểm tra đúng phần đó một lần;
hoặc gom các task đã xong để kiểm tra chung một lần, tránh dùng Codex lặp việc.

- Chốt phạm vi và các cổng cần thiết trước khi giao. Gom các bản vá hoàn tất,
  không xung đột vào một lượt nghiệm thu có bằng chứng.
- Mỗi phiên bản mã ổn định chỉ chạy một lượt các kiểm tra đã chốt. Không đọc
  lại toàn bộ nguồn, gọi thêm reviewer hoặc chạy lại bộ lớn khi mã không đổi.
- Nếu phát hiện lỗi, ghi đúng finding và trả worker; sau bản sửa mới chỉ chạy
  lại các kiểm tra cần thiết cho finding và rủi ro hồi quy của thay đổi đó.
- Mất ngữ cảnh thì đối chiếu SHA/hash và receipt hiện có; bằng chứng đúng mã
  được dùng lại, không tự làm lại từ đầu.
- CI và đối chiếu sau deploy là cổng ở môi trường mới, không phải lý do lặp lại
  toàn bộ kiểm tra local. Dùng các cổng tối thiểu đã định, không suy LIVE từ CI.
- Tiến trình đang chạy được theo dõi bằng handle/log thật; không mở thêm model
  chỉ để hỏi lại trạng thái hoặc kiểm tra cùng một phần chưa đổi.
- Runner giao diện mới phải qua một ca đại diện trước khi mở matrix. Khi gặp
  lỗi chặn chung hoặc timeout chưa phân loại, dừng ở ca đầu và lưu witness;
  không lặp cùng lỗi qua mọi locale/viewport. Sửa bộ chạy chỉ khi đã chứng minh
  nguyên nhân thuộc harness, không ép thao tác hay giả phản hồi để đạt.
- Phiếu CSS phải ghi cả quy tắc đang thắng trong cascade (selector, theme,
  priority, nền thực tế), không chỉ màu đích; phiếu dữ liệu phải kèm đúng cấu
  trúc công khai đang được consumer đọc. Tránh giao thiếu context rồi nghiệm
  thu lại nhiều vòng. Việc này là trách nhiệm điều phối, không tính lỗi thợ.

Đây là quy tắc điều phối trong dự án theo lệnh Owner, không tự sửa skill hay
thăng cấp thành luật toàn cục. Các chốt ENV/secret, dữ liệu, provider, ví và
production vẫn giữ nguyên.

## Xác minh nguồn công khai trước khi giao — 22/11/2026

Đã đối chiếu GitHub API: repo standalone có `private=false`,
`visibility=public`. Tại commit `f4c5b6a9821cf957ce107778fd9abd884075fd50`,
MAP.md, portal.js, portal-i18n.js và portal-theme.css tải được từ địa chỉ
raw công khai mà không gửi thông tin xác thực; cả bốn hash trùng Git.
Đây là bằng chứng của phiên bản nêu trên, không tự chứng minh mọi tệp
hoặc mọi thay đổi chưa công bố đều công khai.

Trước khi mô tả một gói là mã riêng hoặc hỏi lại quyền gửi: kiểm visibility
và đối chiếu đúng nội dung allowlist với commit công khai. Gói worker chỉ
chứa các đoạn đã đối chiếu, bản đồ công khai và đặc tả; không thêm ENV,
credential, log phiên, phản hồi API hoặc dữ liệu khách. Đưa chứng cứ commit/
hash vào yêu cầu thực thi để bộ duyệt có đủ dữ kiện. Nếu bộ duyệt vẫn từ
chối, lưu nguyên lý do và xử lý theo quyết định đó; không đổi đường gửi
để vượt chặn.
