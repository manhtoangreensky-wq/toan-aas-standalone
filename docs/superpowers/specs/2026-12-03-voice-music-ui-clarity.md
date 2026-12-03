# Hồ sơ giọng đọc và Âm nhạc — đợt giao diện 03/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

## Mục tiêu và giới hạn

Chữ rõ, dễ hiểu; nhãn trỏ đúng ô; ô nhập trên điện thoại dễ đọc.
Giữ giao diện xanh/navy/ngọc đang dùng, không dựng lại toàn bộ trang.
Luồng soạn hồ sơ và lời thoại phải lưu, đọc lại và lập bảng nhịp đọc
được trên môi trường thử riêng. Bảng nhịp đọc không phải âm thanh.

BASE: `c9e266f1c83080e1f379a3b20e5458616f868188`.
Nhánh: `codex/voice-music-clarity-20261203`.
Theo dõi bằng checklist mẹ ngày 03/12 và Issue #689.
Một PR cuối cho các phần đủ bằng chứng; không tạo PR rỗng.

Không sửa SubDub, Bot, route-engine, provider, ví, PayOS, ENV, dữ liệu
production, auth/backend, điều kiện thực thi hoặc hiệu ứng chuyển động.
Các phần đã có bằng chứng được khóa; motion vẫn làm cuối.

## Thứ tự và điều kiện

| Spec | Kết quả chính | Bằng chứng bắt buộc |
|---|---|---|
| `VOICE-STUDIO-NATURAL-COPY-06` | 18 hàng VI/EN/ZH tự nhiên hơn | So khớp đề xuất đã chốt; renderer và lưu/đọc lại hồ sơ/lời thoại; giữ nguyên nội dung khách |
| `VOICE-STUDIO-MOBILE-FIELDS-06A` | List/new trên điện thoại dùng chữ 16px | Đo ô nhập thật ở 390px; desktop giữ nguyên |
| `VOICE-STUDIO-DETAIL-LABEL-TARGET-06B` | Mỗi nhãn dẫn tới đúng ô trong cùng form | Hai lời thoại không ID trùng; kiểm label/help/disabled; bấm nhãn thật |
| `VOICE-STUDIO-DETAIL-MOBILE-FIELDS-06C` | Trang chi tiết cũng dùng chữ 16px trên điện thoại | 390/700/701/1280px; không tràn; focus thấy rõ; giữ list/new |
| Music product, bốn khóa | Chờ/giải thích/chất lượng dễ hiểu | VI/EN/ZH; dữ liệu, lựa chọn, giá và điều kiện thực thi giữ nguyên |
| Historical comparators | Mã mới đi qua phép so hồi quy cũ mà không đổi kỳ vọng cũ | Fixture pin, LF/CRLF, no-signal identity, fail-closed; toàn bộ lỗi mới phải được phân loại |
| Release | Bản trên web đúng bản đã kiểm | CI/artifact, merge, deploy Web-only, runtime/source/services và kiểm trình duyệt tách riêng |

06B/06C là lỗi nền đã tái hiện trên trang thật, không phải bằng chứng
18 hàng chữ mới gây lỗi. Đề xuất có thể chuẩn bị song song trong thư mục
riêng; Codex tích hợp và nghiệm thu theo thứ tự, không nhiều writer.

## Phạm vi tệp dự kiến

- `static/portal/portal-i18n.js`: đúng 18 hàng VoiceStudio + 4 hàng Music.
- `static/portal/portal.js`: chỉ ba callsite truyền namespace của 06B;
  không đổi chữ ký hay thân `renderFields`.
- `static/portal/portal-theme.css`: một rule mobile có phạm vi list/detail.
- Test/helper/fixture hữu hạn cho các delta trên; không sửa kỳ vọng lịch sử.
- Spec, checklist, phiên kiểm thử và báo cáo vận hành của đợt này.

## Kiểm thử và ranh giới kết luận

Chạy nhóm renderer VoiceStudio/Music, kiểm tra nhãn mới, bộ so lịch sử,
syntax và hợp đồng Python liên quan. Lượt chức năng đã có:
`tests/test_copyfast_voice_studio.py` và
`tests/test_copyfast_music_directions.py`: 10 đạt, hai cảnh báo dependency.
Không chạy lại nếu backend bất biến và chưa có rủi ro mới.

Trên localhost với SQLite/asset tạm, đi qua form thật:
tạo hồ sơ → đọc lại → thêm lời thoại → đọc lại → lập bảng nhịp đọc.
Không tạo âm thanh, upload, gọi provider hoặc thao tác tài chính.
Chỉ ghi kết quả ngôn ngữ khi dữ liệu và phiên đăng nhập đã tải xong.
Trang ở trạng thái đang tải hoặc bị bảo vệ không thay cho kiểm chi tiết.

Sau phát hành, gom kiểm live 05A còn mở và giao diện của đợt này.
Không đổi kết quả cục bộ thành LIVE; không suy thành xử lý âm thanh thật.
Toàn goal chỉ đóng khi checklist mẹ và các điều kiện gốc đều có bằng chứng.
