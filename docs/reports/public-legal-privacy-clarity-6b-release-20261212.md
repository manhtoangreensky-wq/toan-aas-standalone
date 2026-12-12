# 6B — đã phát hành và nghiệm thu hai trang công khai — 12/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=PUBLIC-LEGAL-PRIVACY-CLARITY-6B; ACCEPTED_SCOPED_ANONYMOUS_PUBLIC_LIVE
BASE_SHA=a61bffa647d860b4ee28444ef491a49872e2db48
SOURCE_SHA=3a09c95fff41489d73accd6b1dfbf087af7df13e
CANDIDATE_HEAD=40a761ac82a0d6b494a71c0af27c147f7a612592
MERGE_RUNTIME_SHA=fb60c059c42465a2a4f0cc065ad0b70c26697e64
WHOLE_GOAL_COMPLETE=false

## Checklist nghiệm thu 6B

- [x] Current/history/regression/native và các đối chiếu bảo vệ có bằng chứng.
- [x] PR/main CI đúng revision; artefact thật đã đọc, giải mã và đối chiếu.
- [x] Merge/Web-only deploy/runtime/source/service/health xác minh riêng.
- [x] Nội dung và độ rõ chữ trên hai trang công khai thật đạt đủ24view/48node/6PNG.
- [x] Giữ rõ các giới hạn và phần goal còn mở; không tự tạo chính sách pháp lý.

## Kết quả khách nhìn thấy

Hai trang Điều khoản và Quyền riêng tư giữ tiêu đề, giới thiệu và
đúng một thông báo ngắn bằng Việt/Anh/Trung khi văn bản chính thức
chưa được công bố. Ba khung giải thích kỹ thuật được bỏ. Chữ thông báo
16px, rõ trên cả nền sáng/tối; không thêm hành động hoặc thay quyền.

Đây là nghiệm thu **cách hiển thị thông tin**, không phải xác nhận
đã công bố văn bản pháp lý hoặc ứng dụng đã đáp ứng mọi nghĩa vụ pháp lý.
Không tự viết chính sách, cam kết bảo mật, thời hạn hoặc phí/hoàn tiền.

## Nguồn, kiểm tra và phát hành

| Mốc | Bằng chứng |
|---|---|
|Phạm vi ứng dụng|Bốn tệp: renderLegal, catalogue legal/privacy, sáu description, ba rule CSS scoped|
|Current 6B|Node BASE13 đạt/8 lỗi → 21/21 đạt; Python3 lỗi → 3/3 đạt|
|Lịch sử|Leaf6JS+6Py; old5A5B8Node+15Py đạt; giữ pin/assertion/error identity|
|Hồi quy|172/172 lệnh hiện hành đạt; 20 lệnh từng lỗi kiểm lại 1.971 test đạt|
|Native cục bộ|84 view/48 node; 12 control case/36 style sample; không thay signed production|
|Kiểm cuối|286 metadata identity/8 row đo lại, build/cache7/7; scope/secret gates đạt|
|PR #885|Merged `2026-12-12T03:28:43Z`; toàn bộ merge tree khớp candidate|
|PR CI|`48919656731`, SUCCESS4/4 đúng candidate HEAD|
|Artefact PR|`16594876146`, `16594817418`; ZIP digest/CRC/JSON đạt|
|Ảnh CI|570 PNG giải mã;474 hiện hành khớp manifest;96 lịch sử không dùng làm current proof|
|Ma trận có đăng nhập CI|456/456 danh tính route/role/locale/theme/viewport đạt trong môi trường cô lập|
|Main CI|`48925312719`, SUCCESS4/4 đúng merge SHA|
|Web-only deploy|`48930582292`, SUCCESS đúng merge SHA; không triển khai Bot|

Aggregate hồi quy SHA256:
`1a665264e590791b205c5d69b673c4758ac32b20a544588e7c018266673932b9`.
Báo cáo kiểm artefact PR SHA256:
`3eab99631b9728fbb91d16c70904baeef7e5d6e42005103ff72306d569c05e52`.

## Kiểm trên tên miền thật sau phát hành

Không dùng host cục bộ, fixture hoặc ảnh cũ để nhận LIVE.

| Cổng | Kết quả thực đo |
|---|---|
|Nguồn thực VPS|HEAD đúng merge; `app.py` và bốn tệp 6B có hash vật lý khớp Git release|
|Dịch vụ/health|Web/nginx active; JSON `ok=true`, app/entrypoint đúng|
|Kiểm công khai tổng quát|84/84 view ở320/375/390/414/768/1024/1440,VI/EN/ZH,sáng/tối|
|Tải lại/fallback/bàn phím|7/7 checkpoint đạt;6/6 public asset khớp release|
|Notice hiện hành|24/24 tổ hợp2route×3locale×2theme×390/1440 đạt,đúng copy/description/structure|
|Độ rõ chữ|48/48 node đang kết nối/hiện/stable;16px,strongLH24px/pLH26px|
|Tương phản|48/48 đạt;12.352–14.396:1;0 fail/unknown|
|Ảnh mới|6/6 PNG notice giải mã/hash và mở xem;6 PNG tổng quát giải mã/hash riêng|
|Lỗi ngoài dự kiến|0 page/console/HTTP/request/block/overflow;anonymous auth/me401 tách riêng|
|Dọn tài nguyên|24/24 context đóng,browser ngắt kết nối;không có host QA cho phép đo LIVE|
|Đối chiếu cuối|Sau đo LIVE,VPS/GitHub main/5 physical source/6 public asset vẫn đúng release|

Hai nhóm LIVE là bằng chứng khác nhau, **không cộng thành 108 ca duy nhất**:
nhóm tổng quát kiểm hình học/ngôn ngữ/điều hướng; nhóm24 kiểm notice/độ rõ chữ.
Smoke1view/2node/1PNG là cổng trước full, không cộng vào full24/48/6.

- General LIVE report SHA256:
  `46ccbcf73bacffcb82efb1f54ac992c8c76e9310c24e35890b17ec9cfabbdc36`.
- Notice LIVE report SHA256:
  `4091fcfb463cfdf406aa17735c116599f0a0249e4c6e015a06a1b413d011fda2`.
- Notice LIVE tool SHA256:
  `77c317778c1c18d7fd6bd6fca7ce7a424bd5c953851430195d17294a2756eed8`.
- Final runtime/source/public-asset report SHA256:
  `e1183aa47c95ddbd4c7e52ea4d8ed85ec21d11b1a19cfa8cf84a4fd26420d180`.

Tool notice ghi release chỉ là **nhãn kỳ vọng**, không giả đã đọc runtime.
Hash/runtime được điều phối viên kiểm riêng trước và sau phép đo.
Build ID quan sát `local-1bf0a39a8a9d31451bf4` không được đồng nhất với SHA.

## Lịch sử công cụ và ranh giới

Antigravity Gemini4XHigh chỉ trả đề xuất, không Git/VPS/browser/ENV/data.
Live-tool R1 giữ nguyên các hàm đo đã kiểm nhưng bỏ sót receipt ở lỗi
khởi động; bị loại trước thực thi. R2 chỉ hai khối startup/outercatch,
441 dòng; phần còn lại và COPY/guard/measure/validate/runView byte-exact.
Hai invalidCLI trả exit1, một stdout FAIL và explicit null report khi
temp của sandbox không tồn tại; không mở browser. Lỗi assertion của
Root ban đầu đòi temp ghi được đã được phân loại đúng là lỗi cổng,
không tính worker sai thêm. Smoke rồi full trên web thật đều exit0.
Không sửa trực tiếp ứng dụng hoặc gọi lại worker cho phần đã đạt.

19 protected path và mười YAML Owner không liên quan được bảo toàn.
Không stage raw model output, ảnh/log, runtime handles hoặc continuation.
Hồ sơ hậu phát hành lưu local cho batch tiếp theo như6A; receipt và
checkbox PR/Issue là bằng chứng GitHub hiện hành, không mở PR ứng dụng mới.
Spec và các phụ lục đã công bố giữ nguyên bytes lịch sử.

5b AC7 signed production, grouped LIVE còn thiếu và giới hạn PWA đang
tắt vẫn mở trong checklist mẹ. Kiểm cuối toàn ngôn ngữ và motion7a→7b
còn phải theo thứ tự; không nhận toàn bộ goal đã hoàn tất từ6B.

PROVIDER_CALLS=0; WALLET_MUTATIONS=0; ENV_MUTATIONS=0; PRODUCTION_DATA_WRITES=0
DEPLOY=SUCCESS_48930582292_WEBONLY
LIVE_PASS=ANONYMOUS_PUBLIC_LEGAL_PRIVACY_CLARITY_READABILITY_ONLY
NEW_FAILURES=0_IN_COMPLETED_COMPARABLE_6B_GATES
BLOCKERS=NONE_FOR_SCOPED6B; BROADER_GOAL_ITEMS_REMAIN_OPEN
LESSON_CANDIDATE=NONE
