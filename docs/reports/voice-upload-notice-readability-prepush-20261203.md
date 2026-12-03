# Voice notice readability 05A — báo cáo trước khi đẩy

Đang đọc và áp dụng skill owner-governed-codex cho task này.

PUSH_GATE=READY_LOCAL; CI, merge, deploy và live là các cổng tiếp theo.
SPEC_ID=VOICE-UPLOAD-NOTICE-READABILITY-05A.
BASE_SHA=80d180677cdec3859fae6c868e868bd75dabc818.
HEAD_SHA=0e418e6a010f98034521b9e71a88ec36558317d6.
BRANCH=codex/voice-upload-notice-readability-20261202.

Ứng dụng chỉ thêm một rule trong `static/portal/portal-theme.css`, giới
hạn cho form `/voice/stt` và `/voice/clone` trong Voice workspace:
`--portal-ink`,14px và line-height1.6. Không đổi renderer, câu chữ,
đếm tệp, aria-describedby, trạng thái disabled, quyền, báo giá, xác nhận,
API, auth, provider, Bot, ví, PayOS, dữ liệu, ENV hoặc motion.

RED trên phiên đã đăng nhập:10px, line-height1.45, tương phản sáng
1.733448773705032 và tối8.414837210959583. GREEN ứng viên:
108/108ca,36/36ảnh, chữ tối thiểu14px, line-height1.6, tương phản thấp
nhất12.3516 và cao nhất13.9028; console/page/failed-request/http-error/
mutation đều0. Route khôi phục, trạng thái disabled, bootstrap, riêng tư
và probe ngoài Voice đều đạt.

Các hồi quy vừa chạy lại trên HEAD hiện tại:

- Node CSS history:28/28.
- Python CSS history:28/28.
- Các nhóm Voice copy đã giao trước đó vẫn được giữ trong PR850.
- `node --check` các bundle liên quan đạt.

Tester dùng `KIEM-THU/PHIEN-VOICE-NOTICE-READABILITY-20261202.md`,
Issue689 hiện hữu và 22 nhãn/12 nhãn bắt buộc đã có. Không tạo issue/
project mới. Mười tệp trạng thái YAML cũ không đọc, sửa, stage hoặc xoá.
Quét đường dẫn phát hành và chuỗi credential không phát hiện mục mới.

Số đo 05A là controlled render với mã tệp giả trong RAM, không upload thật,
không tạo job, không gọi provider, không ghi ví/dữ liệu production và
không chứng minh E2E/auth đầy đủ. Cần chạy exact-head CI, kiểm artifact,
merge, deploy Web-only, đối chiếu runtime/source/services/health/public
bytes, rồi kiểm live108ca/36ảnh và ghi receipt Issue689.

PROVIDER_CALLS=0
WALLET_MUTATIONS=0
PRODUCTION_DATA_MUTATIONS=0
DEPLOY=NO
LIVE_PASS=NOT_TESTED
