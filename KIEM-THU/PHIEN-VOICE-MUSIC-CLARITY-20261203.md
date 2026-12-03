# Phiên kiểm thử Hồ sơ giọng đọc / Âm nhạc — 03/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ID: `VOICE-MUSIC-CLARITY-20261203`.
BASE: `c9e266f1c83080e1f379a3b20e5458616f868188`.
Ứng viên: nhánh `codex/voice-music-clarity-20261203`, chưa chốt commit.
Tracker hiện hữu: Issue #689; không tạo thêm project/issue cạnh tranh.
Spec: `docs/superpowers/specs/2026-12-03-voice-music-ui-clarity.md`.
Trạng thái: `READY`; chưa phải xác nhận đạt toàn phiên.

## Checklist và bằng chứng cần giữ

| Case | Kết quả cần thấy | Bằng chứng |
|---|---|---|
| VM-01 | Chữ VoiceStudio/Music đúng VI/EN/ZH, không dịch nội dung khách | Renderer + trang thật đã tải xong |
| VM-02 | Hồ sơ lưu và đọc lại đúng | Thao tác thật trên DB tạm |
| VM-03 | Lời thoại lưu/đọc lại và bảng nhịp đọc có số liệu thật | Form, thẻ và kết quả đọc |
| VM-04 | Nhãn/help giải đúng một control trong cùng form, hai lời thoại không ID trùng | Test và bấm nhãn/focus |
| VM-05 | Ô nhập 390/700px dùng 16px; 701/1280px giữ desktop | Computed style, không tràn, focus |
| VM-06 | Không mở thêm quyền, không đổi field name/action/UUID/disabled | Diff và comparator |
| VM-07 | LF/CRLF, input cũ giữ nguyên, delta lạ không bị nuốt | Test helper hữu hạn |
| VM-08 | Không gọi provider/ví/production data; server thử dừng sạch | Counter và exit code |
| VM-09 | CI, artifact, merge, deploy, runtime và live riêng biệt | Receipt PR/Issue |

## Kết quả đã có trước khi chốt ứng viên

- Renderer VoiceStudio/Music: 53 đạt, không lỗi.
- Python chức năng: 10 đạt, hai cảnh báo dependency; không đổi backend.
- CSS history rule06A ban đầu: 56 Node và 56 Python đạt.
- Lượt localhost trước bản sửa nhãn: tạo hồ sơ, thêm lời thoại, đọc lại
  và bảng nhịp đọc thật đều tới được; bảng nhịp có 18 từ, hai câu, ước
  lượng tám giây. Đây không phải kết quả âm thanh.
- List/new 390×844: input 16px, không tràn ngang.
- Detail 390×844: input còn 15px; nhãn tạo lời thoại trỏ sang form
  sửa hồ sơ. Hai finding này còn mở cho 06B/06C.
- Tiếng Anh đã kiểm tiêu đề và giữ nội dung khách. Lượt tải lại tiếng
  Trung mới thấy trang bảo vệ trước khi xác minh tải dữ liệu xong;
  không nhận đây là kiểm trang chi tiết ZH đạt hoặc lỗi auth.
- Server thử đã nhận STOP, exit0, blocked counters rỗng. Chỉ DB/asset tạm.

Không lấy các kết quả trên thay cho bản vá cuối chưa kiểm.
VM-04/05/07/09 còn mở; VI/EN/ZH đầy đủ phải kiểm trên ứng viên cuối.
05A full108ca/36ảnh sau phát hành giữ riêng trong phiên 05A, được gom live.

## Lượt ứng viên cuối

- Native sau sửa: VI/EN/ZH trên trang chi tiết đã tải xong, nội dung khách
  không đổi; bấm nhãn tạo/sửa lời thoại đưa focus đúng form.
- Detail ở390/700px có mọi input/select/textarea16px; yêu cầu viewport701
  cho actual innerWidth702, ởactual702/1280px là15px. Không nhận đã đo
  chính xác innerWidth701. Không tràn ngang ở bốn phép đo.
- Không ID trùng, không label trỏ sai; focus solid nhìn thấy trong ảnh
  tiếng Việt390px. Unit với hai lời thoại và ba locale:18/18 gồm12ca cũ.
- Trang new390px:16px; Music/createVI đã hydrate và hiển thị câu mới,
  không tràn. MusicEN/ZH chỉ có renderer evidence, chưa native trong lượt này.
- Nhịp đọcZH:18từ/hai câu/khoảng8giây, hai đoạn giữ nguyên tiếng Việt;
  không có audio/player hoặc lời khẳng định đã tạo âm thanh.
- Console/warn của lượt:0. STOP host exit0, blocked counters rỗng;
  POST chỉlogin3 vàlocale2, không write sản phẩm trong lượt cuối.
- Hai helper i18n mới:9Node/10Python đạt sau sửa hẹp cùng lỗi worker
  hai lượt; fixtureCRLF/no-signal/changed-value giữ, không đổi oldhash.
- Python hợp đồng VoiceStudio/theme:94đạt, một cảnh báo dependency.
- CSS historyJS:60đạt; Python trong lô92:60ca củaCSSđạt.
- Reviewer độc lập không có Critical/Important ở3call/CSS/helpernhãn.

Chưa tick VM-09: chưa CI/merge/deploy/live ứng viên cuối. Toàn goal mở.
