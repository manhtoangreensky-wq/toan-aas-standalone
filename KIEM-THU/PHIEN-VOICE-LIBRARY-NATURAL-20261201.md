# Phiên kiểm thử — thư viện giọng và kết quả

SPEC_ID=`VOICE-NATURAL-LIBRARY-02`; Issue #689/comment7303916474.
Nhánh `codex/voice-natural-library-20261201`.
BASE=`32ae94bb718ac47f6a8e56ee5ee5dc7a73809e56`.
Nguồn đã kiểm giao diện=`38e10da30f267e255208d9d3f69a6964a42ada9e`.
Spec=`docs/superpowers/specs/2026-12-01-voice-library-natural-guidance.md`.
Trạng thái: nguồn, giao diện giới hạn và hồi quy liên quan đạt;
chưa phát hành đợt Library02.

Ứng dụng chỉ tám dòng từ điển/24 giá trị VI/EN/ZH. Giữ nguyên quyền,
route, bộ chọn, trạng thái và điều kiện tệp âm thanh thực sự tồn tại.
Không dùng tài khoản/dữ liệu production hay gọi dịch vụ trả phí.

| Case | Điều kiện và bằng chứng | Hiện trạng |
|---|---|---|
| VNL-COPY | Renderer thật ở loading/guarded/ready-empty/ready-preview và outputs no-flow, ba ngôn ngữ | 18 ca chữ đạt sau 18 lỗi đúng câu cũ |
| VNL-STATE | Không lộ giọng cũ; flags strict true; escape tên; 50 thẻ; không tự tạo player/tải/handoff | 3 ca bảo vệ đạt; 19 read-state và 15 VNG01 primary giữ đạt |
| VNL-REDGREEN | Đọc raw source, literal độc lập, không dùng adapter lịch sử trong primary | BASE3/18 → 21 đạt; toàn cụm55 đạt/0 lỗi/0 skip |
| VNL-HISTORY | Fixture tám dòng bất biến; chỉ hook input cũ, giữ assertions/BASE/pin/leaf VNG01 | JS mới11 và Node cũ263 đạt; Python R1 bị từ chối, R2 sửa đúng; cụm65 đạt |
| VNL-NATIVE | VI/EN/ZH × 390×844/1440×900 × saved/outputs, preference thật | 12 trang/24 quan sát chữ đạt; bốn khóa còn lại unit-only |
| VNL-EVIDENCE | 18 ảnh thực, signature/byte/hash, không tràn/lỗi/extra POST, host và nguồn giữ | 18 ảnh đã kiểm, 3 ảnh đại diện đã xem; mọi ca ngay lần đầu; host exit0 |
| VNL-PROTECTED | Chỉ tám dòng app, không thay chức năng hay nội dung khách | Ngoài tám dòng đảo về toàn BASE LF nguyên vẹn; native giữ năm hash nguồn |
| VNL-DELIVERY | Tài liệu/metadata/provenance, CI artefact thật, merge/deploy/đối chiếu và receipt | Chưa chạy; không dùng bản #843 làm bằng chứng phát hành Library02 |

Actual localhost POST: register1/login3/interface-locale2/logout0/khác0,
khớp giữa trình duyệt và host đã dừng; không lộ tài khoản vào ảnh.
Bốn khóa tới được thực tế: description, guarded.body, output.waiting,
output.help. EmptyHelp/loading.body/previewMetadata/actionsDescription
không được ép tới bằng giả dữ liệu hoặc bật backend/provider.

Không chứng minh full auth/logout/account-switch/race, toàn bộ trợ năng,
thiết bị thật/Safari/offline/motion, đầu ra provider hay signed-production.
Toàn goal ACTIVE, Motion LAST. Dùng lại nhãn/mẫu/Issue có sẵn, không
tạo tracker hay PR trống. Các phiếu Antigravity chỉ trả đề xuất.
