# Phiên Tester AUTH-DRAFT-SUBDUB-20261129

Đang đọc và áp dụng skill owner-governed-codex cho task này.

Sản phẩm standalone;repo `manhtoangreensky-wq/toan-aas-standalone`.
Issue689/comment7253371352;nhánh `codex/subdub-mounted-lifecycle-20261129`.
BASE65a58a9292ffed64729e3005c480aa2a991f6397.
Nguồn case duy nhất:KIEM-THU/DANH-SACH-CASE.md,bảy caseSDM/LOGOUT.
Spec:docs/superpowers/specs/2026-11-29-auth-draft-subdub-mounted.md.
Trạng thái:kiểm tại máy đạt trong phạm vi;phát hành vẫn mở.
Không dùng phiên này thay kết quả kiểm đúng HEAD trên kho.

## Người kiểm và phạm vi

Antigravity4ExtraHigh chỉ trả hai cặp edit UI,lượt1,failures0.
Root viết runner/test,ghép cơ học và kiểm riêng;reviewer độc lập chỉ đọc.
Ứng dụng chỉ `static/portal/integration.js`:chụp locale bằng helper
sẵn có trước cleanup/await;rồi thêm lang vào đích sau POST thành công.
Helper/backend/auth/CSRF/cleanup/epochs/body/header/error giữ nguyên.
Không đổi Bot/engine/provider/ví/PayOS/ENV/dữ liệu production/motion.

## Sổ bằng chứng cục bộ

| Cổng | Kết quả thực |
|---|---|
| VI mounted | AC1–3 lượt đầu giữ;AC4/5 affected-only đạt;sai bộ so entrymode của Root không phải app |
| EN/ZH mounted trước sửa | Mỗi localeAC1–4 đạt;AC5 lộ logout về VI |
| Phiếu và ghép | auth-logout-locale-integration-nov29.json;đúng2edit/1appfile;Root không tự viết logic |
| Raw primary RED |8fail/1pass đúng lỗi thiếu lang |
| Raw primary GREEN |9ca riêng biệt theo8giữ+1reject chạy lại sau bổ sung recorder |
| EN/ZH AC5 hồi phục |auth-mounted-eKBHOx và auth-mounted-M70Dlp;đúng firstpaint/401/B cùngcontext |
| Ledger mounted |auth-draft-subdub-three-locales-ledger-nov29.json;15AC/12PNG/sáuhostexit0;0lỗi/block/request lạ |
| Related input |211ca ban đầu:208đạt giữ;đúng3full-source fail được chạy lại riêng đạt3/3 |
| History pressure |logout-locale-history-gates-nov29.json;17Node/15Python đạt;fixtureSHA c919d97d… |
| Review |Ứng dụng không Critical/Important;Minor recorder đã khép;history mới không finding |
| Source readers cuối |891Node theo296giữ+595resume19file;466Python;0testfail |
| Metadata/compile |113tệp,32PASS/1WindowsPOSIXunchanged/0mới;app.py và2Python mới compileexit0 |
| Delivery |CI/merge/Webdeploy/runtime/assets/receipt chưa có cho bản sửa mới |

Báo cáo runner gốc giữ nguyên để không che lỗi. Các trường parent
signedDashboardLocale=vi/No profile writes là metadata kế thừa;
wrapper thực lưu locale trên tài khoản thử và kiểm profile/dictionary/
HTMLlang. Không lấy những trường kế thừa làm bằng chứng trái ngược.
Không cộng suite chồng nhau thành tổng whole-app.
Lượt source-reader gộp của Root chạm deadline180giây sau296record
đã đạt. Chỉ chạy tiếp19file chưa tới,595record đạt;không lặp10file đầu
và không tính deadline là lỗi sản phẩm hoặc worker.

## Kiểm bảo vệ và giới hạn

Các runner dùng FastAPI thật,SQLite/asset tạm,secret giả child-only;
allowlist endpoint cụ thể,chặn network lạ;service worker bị chặn.
Chỉ auth đăng ký/đăng nhập/đăng xuất và locale preference tài khoản thử.
Không gửi upload/estimate/confirm hoặc gọi dịch vụ có phí.
Không xóa cookie/storage để ép A→B hoặc reload đạt.

Chrome390×844,VI/EN/ZH;không phải thiết bị thật/Safari/production,
không kiểm offline/CacheStorage,mọi responsive/AX/race hoặc motion.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0.
DEPLOY=NO;LIVE_PASS=NOT_TESTED;WHOLE_GOAL_COMPLETE=NO.

## Thứ tự còn lại

Kiểm ảnh hưởng/metadata/provenance→một PR đúng nguồn→CI và ảnh thực
trên kho→merge→cập nhật riêng Web độc quyền→runtime/dịch vụ/tài nguyên
→biên nhận cùngIssue. Sau đó tiếp tục checklist tổng,motion cuối.
