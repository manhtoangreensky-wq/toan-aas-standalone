# LANDING-CUSTOMER-NATURAL-COPY — đặc tả 17/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

## Mục tiêu và bằng chứng RED

BASE `41166e08aec971593246eb57baab662e437c28c2`, repo standalone,
Issue #689, nhánh `codex/webapp-live-followup-20261217`.

Owner yêu cầu kiểm trực tiếp và xử lý dứt điểm, câu chữ tự nhiên cho
khách. Trên `/welcome?lang=vi` bản đang chạy vẫn có các mô tả “phiên
đăng nhập đã xác thực”, “kiểm tra quyền sở hữu”, “khóa truy cập”,
“thông tin gọi lại từ PayOS”, “đường dẫn tạm thời đã ký”, “trạng thái
hoàn tất giả” và “Xem lại chuyển cảnh”.

Đây là lỗi lời hiển thị. Không thay đổi cơ chế bảo mật, mức sẵn sàng,
khả năng xử lý hay trạng thái kết quả để làm câu chữ dễ nghe hơn.

## Allowlist và nội dung đích

Ứng dụng chỉ sửa 26 giá trị trong mỗi locale VI/EN/ZH thuộc
`static/portal/portal-i18n.js:LANDING_MESSAGES`, tổng cộng 78.
Giữ đủ 92 landing keys và toàn bộ keys/order/values khác.

| Khóa | Đích tiếng Việt |
|---|---|
| landing.hero.body | Sắp xếp ý tưởng, chuẩn bị nội dung và quản lý dự án tại một nơi. |
| landing.hero.productBody | Tập hợp yêu cầu, lên kế hoạch và xem lại nội dung trước khi tiếp tục. |
| landing.motion.replay | Xem lại giới thiệu |
| landing.proof.webOwned | Dự án và tài liệu được sắp xếp tại một nơi |
| landing.proof.noFakeOutput | Theo dõi tiến độ rõ ràng ở từng bước |
| landing.preview.guardedTitle | Chủ động ở từng bước |
| landing.preview.guardedBody | Xem lại nội dung và các lựa chọn hiện có trước khi bắt đầu. |
| landing.featureStrip.security.title | Nội dung riêng tư |
| landing.featureStrip.security.body | Dự án và tài liệu riêng tư gắn với tài khoản của bạn. |
| landing.featureStrip.delivery.title | Dễ dàng theo dõi tiến độ |
| landing.featureStrip.delivery.body | Biết việc đang ở bước nào và khi nào cần bạn tiếp tục. |
| landing.spotlight.audio.body | Sắp xếp giọng đọc, bộ sưu tập nhạc và các gợi ý hiệu ứng âm thanh. |
| landing.studios.body | Chọn nhóm công cụ phù hợp rồi chuẩn bị nội dung theo hướng dẫn. |
| landing.studio.image.body | Chuẩn bị mô tả, phương án và nội dung cho hình ảnh bạn muốn tạo. |
| landing.studio.audio.body | Chuẩn bị lời thoại, âm nhạc và hiệu ứng âm thanh theo từng bước. |
| landing.workflow.title | Từ ý tưởng đến nội dung, theo từng bước rõ ràng. |
| landing.workflow.plan.body | Chọn công cụ phù hợp với nội dung bạn muốn làm. |
| landing.workflow.confirm.body | Xem lại nội dung, chi phí và các lựa chọn trước khi xác nhận. |
| landing.workflow.delivery.body | Xem và tải kết quả của bạn khi đã sẵn sàng. |
| landing.trust.title | Rõ ràng khi sử dụng, riêng tư cho nội dung của bạn. |
| landing.trust.body | Dự án và tài liệu gắn với tài khoản của bạn. Chỉ liên kết Telegram khi bạn muốn. |
| landing.trust.workspace.title | Mọi việc tại một nơi |
| landing.trust.workspace.body | Sắp xếp dự án, tài liệu và tiến độ mà không cần dùng Telegram. |
| landing.trust.guarded.title | Bạn luôn chủ động |
| landing.trust.guarded.body | Chọn công cụ, xem lại nội dung và quyết định khi nào tiếp tục. |
| landing.trust.private.body | Đăng nhập để xem và tải kết quả thuộc tài khoản của bạn. |

EN/ZH phải diễn đạt cùng ý, tự nhiên trong ngôn ngữ tương ứng; không
thêm cam kết tạo tức thì, miễn phí, không giới hạn, mã hóa hay kết quả
đã hoàn tất. Telegram và các danh từ riêng giữ nguyên.

Không đổi `landing.hero.title`, `titleEmphasis`, `workflow.body`,
`proof.companionOptional`, renderer, URL, ID, handler, replay behavior,
CSS/theme hoặc motion. Không sửa Bot/SubDub/engine/provider/ví/PayOS.

## Kiểm thử và tương thích hữu hạn

Fixture mới giữ đúng 78 OLD/NEW và BASE, hash nguồn trước/sau. Hai helper
JS/Python chỉ đảo đúng delta này cho test lịch sử. Không đổi hash/fixture
cũ, bỏ assertion, bỏ key hoặc dùng normalizer chung chấp nhận chữ tùy ý.

Được bổ sung:

- `tests/fixtures/landing-customer-natural-copy.json`
- `tests/helpers/landing-customer-natural-historical.mjs`
- `tests/helpers/landing_customer_natural_historical.py`
- `tests/landing-customer-natural-copy.test.mjs`
- `tests/test_landing_customer_natural_copy.py`

Được nối đúng import/call tại hai helper Step6 hiện có, historical-after
projection trong `landing-workflow-plain-language.test.mjs`, và import
đăng ký tại `landing-hero-emphasis-locale.test.mjs` /
`test_step6_closure_historical.py`. Không đổi workflow/presentation
commands. Mỗi thay đổi phải có OLD/NEW do Antigravity trả về.

## Acceptance và checklist

- [x] AC01: đúng 78 giá trị, 26/locale; ngoài allowlist không đổi byte.
- [x] AC02: tiếng Việt khớp bảng; EN/ZH tự nhiên, không lời kỹ thuật
  hoặc cam kết xử lý/thanh toán/kết quả chưa được chứng minh.
- [x] AC03: test current-source RED trên BASE và GREEN sau exact transfer.
- [x] AC04: historical LF/CRLF inverse khớp BASE, reject partial,
  duplicate, mutation, wrong-locale/order và thay đổi ngoài allowlist
  BÊN TRONG LANDING_MESSAGES. Giữ nguyên byte ngoại vi/stage lịch sử;
  test physical-current-source riêng khóa hash toàn tệp và đúng78delta.
- [ ] AC05: test/regression/CI/Tester đạt, các flow được bảo vệ không đổi.
- [ ] AC06: native `/welcome` VI/EN/ZH, Light/Dark, 390px/desktop:
  chữ đúng, không tràn ngang, replay và liên kết còn hoạt động.
- [ ] AC07: PR/main CI, merge, Web-only deploy, runtime identity và
  live customer-copy acceptance được chứng minh riêng.

Target:

```text
node --test tests/landing-hero-emphasis-locale.test.mjs tests/step6-closure-historical.test.mjs
python -m pytest tests/test_step6_closure_historical.py -q
```

Codex điều phối/kiểm; Antigravity Gemini 4 XHigh trả đề xuất. Chỉ sửa
trực tiếp một lỗi sau hai lần worker sai thực chất cùng AC; thiếu spec
hoặc transport không tính. Trạng thái hiện tại: đã exact transfer.
Target Node19, Node109phụ thuộc và Python9liên quan trên helper cuối
đạt; native12tổhợp giữ theo hash ứng dụng. Amendment boundary đã đóng
hai regression, không sửa test/hash cũ. Hai lệnh trên thu đủ suite mới
qua import, tránh chạy trùng identity. Review Tester độc lập đã chấp
nhận đúng phạm vi prepush/CI, không có blocking finding. AC05 còn CI;
AC06 giữ PARTIAL/unchecked; AC07 release/live vẫn mở.

Không có provider call, wallet mutation, production data write hoặc
ENV mutation. Spec không thay thế C01–C14 hoặc nghiệm thu motion cuối.
