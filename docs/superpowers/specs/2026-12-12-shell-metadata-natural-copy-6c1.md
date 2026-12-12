# SHELL-METADATA-NATURAL-COPY-6C1

Đang đọc và áp dụng skill owner-governed-codex cho task này.

Bản lưu trong repo dùng lệnh Python không kèm đường dẫn máy cá nhân.
Authority và tiêu chí giữ nguyên contract Issue689/comment7647273643;
không sửa nội dung comment đã công bố.

## Contract

GOAL: tiêu đề và mô tả HTML ban đầu dùng câu chữ tự nhiên, không để
thuật ngữ triển khai lẫn vào tiếng Việt hoặc tiếng Trung.
BASE_SHA: `fb60c059c42465a2a4f0cc065ad0b70c26697e64`.
Repo standalone; branch `codex/step6-live-reconciliation-6c`;
tracker Issue689; một PR cuối sau mọi gate.
Owner yêu cầu: “tiếng việt ra tiếng việt, anh ra anh”, giữ tên riêng;
Antigravity làm trước, chỉ tự sửa cùng lỗi sau hai lần sai thực chất.

ALLOWED_APPLICATION: chỉ các string leaf được liệt kê dưới đây trong
`copyfast_pages.py`. Không đổi signature, điều kiện, regex, route,
escaping, payload key, build stamp, auth hoặc khả năng thực hiện.
ALLOWED_NEW_TESTS: `tests/test_shell_metadata_natural_copy_6c1.py`,
`tests/helpers/shell_metadata_6c1.py`,
`tests/fixtures/shell-metadata-natural-copy-6c1.json`.
Test consumer/history hiện hữu chỉ được audit; cần phụ lục exact
allowlist trước sửa, không nới assertion để nhận PASS.

PROTECTED: mọi nguồn khác; `/subdub`; legal/privacy đã đóng 6B;
template, registry và route-policy; mọi ENV/DB/API/auth/payment/provider.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
Worker: proposal-only JSON, không tools/Git/VPS/network/browser/login.

## Chuỗi đích bắt buộc

Mỗi giá trị là toàn bộ leaf thay thế, không thêm chú thích kỹ thuật.
Các locale/route không được liệt kê giữ nguyên byte/AST.

```json
{
  "defaults": {
    "description": {
      "vi": "Không gian làm việc TOAN AAS.",
      "en": "Your TOAN AAS workspace.",
      "zh": "您的 TOAN AAS 工作台。"
    },
    "workspace_title": {"vi": "Không gian làm việc · TOAN AAS"}
  },
  "titles": {
    "/admin/customers": {"vi": "Khách hàng · TOAN AAS"},
    "/admin/growth/postback-readiness": {"vi": "Theo dõi chuyển đổi · TOAN AAS"},
    "/admin/job-recovery-guide": {"vi": "Hướng dẫn khôi phục công việc · TOAN AAS"},
    "/admin/workers": {"vi": "Xử lý công việc · TOAN AAS"},
    "/admin/runtime": {"vi": "Tình trạng hệ thống · TOAN AAS"},
    "/app": {"vi": "Không gian làm việc · TOAN AAS"},
    "/tools": {"vi": "Công cụ · TOAN AAS"},
    "/growth/ai": {"vi": "Đánh giá tăng trưởng · TOAN AAS"},
    "/campaign/report": {"vi": "Báo cáo chiến dịch · TOAN AAS"},
    "/features/content": {"vi": "Nội dung & trò chuyện · TOAN AAS"},
    "/features/image": {"vi": "Thiết kế ảnh · TOAN AAS"},
    "/features/video": {"vi": "Sáng tạo video · TOAN AAS"},
    "/features/voice": {"vi": "Giọng nói · TOAN AAS"},
    "/features/music": {"vi": "Âm nhạc & hiệu ứng · TOAN AAS"},
    "/features/documents": {"vi": "Tài liệu & PDF · TOAN AAS"},
    "/music/sfx-library": {"vi": "Thư viện hiệu ứng âm thanh · TOAN AAS"},
    "/image/upscale": {"vi": "Nâng chất lượng ảnh · TOAN AAS"},
    "/image/transform": {"vi": "Biến đổi ảnh · TOAN AAS"},
    "/account/data-controls": {"vi": "Quản lý dữ liệu · TOAN AAS"},
    "/workspace/setup": {"vi": "Thiết lập không gian làm việc · TOAN AAS"},
    "/workspace-menu": {"vi": "Chuyển không gian làm việc · TOAN AAS"},
    "/project-packages": {"vi": "Gói dự án · TOAN AAS"},
    "/starter-kits": {"vi": "Bộ mẫu khởi đầu · TOAN AAS"},
    "/projects": {"vi": "Dự án · TOAN AAS"},
    "/projects/new": {"vi": "Dự án mới · TOAN AAS"},
    "/admin/security": {"vi": "Tình trạng bảo mật · TOAN AAS"},
    "/admin/access": {"vi": "Quyền truy cập · TOAN AAS"},
    "/admin/automation": {"vi": "Theo dõi tự động hóa · TOAN AAS"},
    "/admin/system-stewardship": {"vi": "Quản lý hệ thống và dữ liệu · TOAN AAS"},
    "/operations": {"vi": "Điều phối công việc · TOAN AAS", "en": "Work coordination · TOAN AAS", "zh": "工作协调 · TOAN AAS"},
    "/admin/operations": {"vi": "Điều phối công việc · TOAN AAS", "en": "Work coordination · TOAN AAS", "zh": "工作协调 · TOAN AAS"},
    "/tools/image": {"vi": "Công cụ hình ảnh · TOAN AAS"}
  },
  "dynamicTitles": {
    "JOB_DETAIL_PATH": {"vi": "Chi tiết công việc · TOAN AAS"},
    "PROJECT_PATH": {"vi": "Chi tiết dự án · TOAN AAS"}
  },
  "descriptions": {
    "/admin/commercial": {"vi": "Quản lý sản phẩm, bảng giá, gói dịch vụ, khuyến mãi và gói nạp Xu.", "en": "Manage products, prices, service packages, promotions and credit top-up packages.", "zh": "管理产品、价格、服务套餐、优惠和积分充值套餐。"},
    "/wallet": {"vi": "Xem số dư Xu và lịch sử giao dịch của bạn.", "en": "View your credit balance and transaction history.", "zh": "查看您的积分余额和交易记录。"},
    "/wallet/topup": {"vi": "Xem các cách nạp Xu và hướng dẫn thanh toán.", "en": "View credit top-up options and payment instructions.", "zh": "查看积分充值方式和付款说明。"},
    "/wallet/history": {"vi": "Xem lịch sử thay đổi số dư và nạp Xu của bạn.", "en": "View your balance changes and credit top-up history.", "zh": "查看您的余额变动和积分充值记录。"},
    "/history": {"vi": "Xem lịch sử công việc, giao dịch Xu, hoạt động tài khoản và tạo ảnh.", "en": "View your work history, credit transactions, account activity and image creation history.", "zh": "查看您的工作记录、积分交易、账户活动和图像创建记录。"},
    "/membership": {"vi": "Xem quyền lợi và trạng thái gói thành viên của bạn.", "en": "View your membership benefits and plan status.", "zh": "查看您的会员权益和方案状态。"},
    "/packages": {"vi": "Xem các gói dịch vụ và thông tin chi tiết. Trang này không thực hiện mua gói.", "en": "Browse service packages and their details. Purchases are not made on this page.", "zh": "浏览服务套餐和详情。此页面不办理套餐购买。"},
    "/pricing": {"vi": "Xem bảng giá dịch vụ hiện có.", "en": "View current service prices.", "zh": "查看现有服务价格。"},
    "/jobs": {"vi": "Theo dõi tiến độ công việc và xem kết quả khi đã hoàn tất.", "en": "Track work progress and view results when complete.", "zh": "跟踪工作进度，并在完成后查看结果。"},
    "/assets": {"vi": "Xem và tải các tệp đã hoàn tất thuộc tài khoản của bạn.", "en": "View and download completed files belonging to your account.", "zh": "查看并下载属于您账户的已完成文件。"},
    "/support": {"vi": "Gửi và theo dõi yêu cầu hỗ trợ của bạn trong ứng dụng.", "en": "Send and track your support requests in the app.", "zh": "在应用中发送并跟踪您的支持请求。"},
    "/tickets": {"vi": "Xem các yêu cầu hỗ trợ và phản hồi thuộc tài khoản của bạn.", "en": "View support requests and replies belonging to your account.", "zh": "查看属于您账户的支持请求和回复。"},
    "/onboarding": {"vi": "Bắt đầu sử dụng TOAN AAS. Bạn có thể liên kết Telegram khi cần.", "en": "Get started with TOAN AAS. You can link Telegram when needed.", "zh": "开始使用 TOAN AAS。您可以在需要时关联 Telegram。"},
    "/account/data-controls": {"vi": "Xuất dữ liệu đã tạo trong ứng dụng hoặc gửi yêu cầu xem xét xóa dữ liệu. Tài khoản Telegram và dữ liệu ở các dịch vụ khác không thay đổi.", "en": "Export data created in the app or request a review for its deletion. Your Telegram account and data in other services stay unchanged.", "zh": "导出在应用中创建的数据，或申请审核删除这些数据。您的 Telegram 账户和其他服务中的数据保持不变。"}
  },
  "dynamicDescriptions": {
    "JOB_DETAIL_PATH": {"vi": "Xem tiến độ và kết quả của công việc thuộc tài khoản của bạn.", "en": "View progress and results for work belonging to your account.", "zh": "查看属于您账户的工作进度和结果。"},
    "TICKET_DETAIL_PATH": {"vi": "Xem nội dung, phản hồi và trạng thái yêu cầu hỗ trợ của bạn.", "en": "View the content, replies and status of your support request.", "zh": "查看您的支持请求内容、回复和状态。"}
  }
}
```

## Checklist / acceptance

- [ ] AC1: đúng mọi leaf trong authority; không duplicate key, không đổi
  leaf ngoài bảng; dynamic functions chỉ khác string leaf đã liệt kê.
- [ ] AC2: chạy chính `render_portal` từ AST nguồn vật lý trong namespace
  cô lập, không import chuỗi DB/auth; chứng minh title/meta/bootstrap,
  locale/escaping ở template thật và fallback; không giả LIVE.
- [ ] AC3: đối chiếu AST toàn file với BASE sau đảo đúng leaf; toàn bộ
  routes/regex/guards/payload/escaping/build/auth không đổi.
- [ ] AC4: control legal/privacy 6B, dashboard, chat và SubDub không đổi;
  generic description/title thay theo bảng là delta chủ đích.
- [ ] AC5: targeted RED trước tích hợp → GREEN sau tích hợp; compile;
  test consumer cũ giữ assertion, cần sửa kỳ vọng chính đáng có phụ lục.
- [ ] AC6: release/CI/Tester/publication/runtime và signed LIVE phải ghi
  riêng; thiếu phiên không được suy PASS. Chưa mở motion.

Tests do Codex chạy:
`python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_shell_metadata_natural_copy_6c1.py`
Expected: BASE fail đúng leaf cũ; candidate zero failures.
Không import app hoặc đọc ENV/DB. Không dùng historical adapter để
kiểm ứng dụng hiện hành; comparator phải đọc raw physical source.

STOP: HEAD/nhánh lệch, source ngoài allowlist, secret/customer data,
cần đổi logic để đạt test, hoặc bản sửa đụng protected domain.
HANDOFF_ROUND=1; SAME_AC_APPLICATION_FAILURES=0.
