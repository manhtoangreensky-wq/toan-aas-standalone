# TOAN AAS Live Translate & Dub — tiện ích Chrome máy tính

Bản mã nguồn 1.1.0: phụ đề gọn, biểu tượng xanh, chỉnh riêng âm gốc/
lồng tiếng và độ đậm nền. Đây là gói Load unpacked; chưa phải bản đã
được duyệt trên Chrome Web Store. Cài thật và thử video liên tục vẫn là
cổng nghiệm thu riêng; không suy từ tải ZIP thành đã cập nhật tiện ích.

---

## 1. Cấu trúc thư mục

```text
extensions/chrome-live-translate/
├── manifest.json       # Khai báo Manifest V3 (tabCapture, offscreen, content_scripts)
├── background.js      # Service worker điều phối phiên và tabCapture streamId
├── offscreen.html     # Worker offscreen giữ AudioContext
├── offscreen.js       # Bắt audio tab, resample 16kHz PCM, Audio Ducking & TTS playback
├── content.js         # Bảng phụ đề gọn, mặc định dưới màn hình của tab
├── content.css        # Nền điều chỉnh được, chữ luôn rõ
├── icons/             # SVG nguồn và PNG 16/32/48/128
├── popup.html         # Menu điều khiển nhanh trên thanh công cụ trình duyệt
├── popup.js           # Xử lý sự kiện Bắt đầu / Dừng dịch
└── README.md          # Tài liệu hướng dẫn
```

---

## 2. Hướng dẫn cài đặt vào Chrome / Edge

1. Kết thúc phiên dịch cũ bằng **Dừng dịch trực tiếp** và chờ xác nhận.
   Nếu chưa xác nhận được Stop, giữ quyền thử lại; không cài đè rồi đoán
   rằng phiên trên máy chủ đã kết thúc.
2. Tải ZIP từ mục SubDub trên Web, giải nén vào thư mục cố định của anh.
   Gói phải có `manifest.json`, `popup.html` và thư mục `icons/`.
3. Mở `chrome://extensions/`, bật **Developer mode**.
4. Chưa cài: **Load unpacked** → chọn đúng thư mục chứa `manifest.json`.
   Đã cài: đối chiếu thư mục đang dùng, cập nhật đúng thư mục đó rồi bấm
   **Reload** trên tiện ích hiện có; không tạo thêm một bản trùng.
5. Kiểm tra phiên bản **1.1.0**. Mở biểu tượng mảnh ghép trên thanh Chrome,
   ghim **TOAN AAS Live Translate & Dub**.
6. Tải lại tab video sau khi cập nhật để content script mới được nạp.
   Đừng xóa hồ sơ, cookie hay đăng xuất GitHub để cập nhật tiện ích.

---

## 3. Cách sử dụng

1. Mở một tab video có âm thanh mà anh được phép sử dụng.
2. Bấm vào biểu tượng extension trên thanh công cụ:
   - Chọn chế độ dịch: `Lồng tiếng + Phụ đề song ngữ` hoặc `Chỉ phụ đề dịch`.
   - Chọn ngôn ngữ: `Tiếng Việt`.
   - Chọn giọng trước khi Start. Nhãn giọng không bảo đảm provider đang
     sẵn sàng; popup hiện chưa đổi giọng giữa phiên.
3. Bấm **▶ Bắt đầu dịch tab này**.
4. Widget nổi gọn màu xanh đậm/bóng mờ sẽ xuất hiện ở góc dưới màn hình:
   - Bảng ưu tiên chữ dịch. **Âm lượng → Hiện chữ gốc** để bật thêm chữ gốc.
     Chế độ chỉ nhận diện phụ đề gốc dùng chữ gốc ở vùng phụ đề chính.
   - **Âm lượng → Gốc / Lồng tiếng**: chỉnh riêng 0–100%. Có thể thử
     Gốc 25%, Lồng tiếng 100% để giảm tiếng Anh đè tiếng Việt.
     100% là âm lượng gốc của audio, không phải khuếch đại vượt mức.
   - Trong lúc TTS phát, âm gốc giảm còn 25% mức anh đã chọn; hết câu
     trở về đúng mức đã chọn, không tự nhảy về 100%.
   - **Độ đậm nền** 35–100% chỉ đổi nền; chữ không bị làm trong suốt.
     **A− / A+** đổi cỡ chữ. Câu dài cuộn bên trong bảng, không cắt nội dung.
   - Nút **Lồng tiếng** chỉ bật/tắt phát giọng; không dừng capture hay dịch.
   - Bạn có thể kéo thả widget đến bất kỳ vị trí nào trên màn hình.
   - **−** thu nhỏ; bấm nút **TOAN AAS Live** hoặc Enter để mở lại.
   - Bấm **SRT** để tải các câu dịch đang có trong lịch sử của tab.
     Không coi đây là export toàn bộ phiên đã khôi phục hoặc phụ đề gốc
     khi không có câu dịch. Export máy chủ trên Web là luồng riêng.
   - **× Dừng và đóng** chỉ ẩn bảng khi Stop được xác nhận; nếu báo lỗi
     hãy thử dừng lại. Thu nhỏ bảng không dừng thu âm.

## Khi dịch được một lúc rồi dừng

Đọc thông báo lỗi trên bảng/popup, không bấm Start liên tục. Lỗi terminal
không tự reconnect phiên đã hỏng. Bản sửa Web PR869 và Bot PR1485 đã được
triển khai, nhưng chưa chứng minh mọi provider hoặc phiên cài thật đều
ổn định. Nếu còn lỗi, ghi giờ +07, tên website và thông báo; không gửi
mật khẩu, token, audio riêng tư hoặc số dư.

## Phạm vi đã kiểm chứng

- Tiện ích bắt audio tab Chrome qua `tabCapture`; không tự bắt audio của ứng dụng
  native, Telegram desktop, TikTok mobile hay toàn bộ hệ điều hành.
- YouTube/Facebook/Coursera và các trang cho phép tabCapture là mục tiêu web;
  từng website vẫn cần kiểm tra riêng vì DRM/chính sách trình duyệt có thể chặn capture.
- Điện thoại/tablet chưa được nhận là đã hỗ trợ; cần client/native hoặc browser
  capability riêng, không dùng hướng dẫn Load unpacked của desktop.
- Edge chưa có lượt cài/live riêng trong đợt này. Bảng Google Live Caption
  là chức năng của Chrome, không phải kết quả của TOAN AAS.
- Nút Stop phải chờ xác nhận server; `SESSION_FAILED` là trạng thái lỗi, không
  phải xác nhận thanh toán hay settlement.
