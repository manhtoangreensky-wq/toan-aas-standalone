# AUTH-DRAFT-SUBDUB-01 — bản nháp trên trang đang chạy thật

BASE/runtime: `65a58a9292ffed64729e3005c480aa2a991f6397`.
Nhánh: `codex/subdub-mounted-lifecycle-20261129`.
Sản phẩm standalone, cùng Issue #689. Goal vẫn mở, motion cuối.
PR827 prerequisite đã giao: CI46240984685/456ảnh,
Webdeploy46243883299;receipt689/7251412063 và827/7253307320.
Không kiểm lại PR827 hoặc ba ca Voice/Music ở CF94.

## Trọng tâm

Đo việc giữ cấu hình và xóa bản nháp của Phụ đề & Lồng tiếng trên ứng
dụng FastAPI thật, trình duyệt thật và thao tác thật. SD-B2 cũ có bằng
chứng helper/projection, chưa chứng minh đăng xuất thật và đổi tài khoản.
Không suy lỗi từ việc chưa có bằng chứng; nếu đã đúng thì chỉ ghi kết quả.

Đợt này chưa có sửa ứng dụng. Root viết/kiểm runner, không dùng việc
thiếu runner làm lý do tự sửa ứng dụng. Nếu lộ lỗi ứng dụng, tạo phiếu
Antigravity4ExtraHigh đúng phần sai, RED trước, giữ đủ hai lượt cùng AC.

## Thứ tự và cổng

1. READ/contract: đúng source, trường/điều kiện hiện có và boundary.
2. Preflight: tài khoản thử đã đăng nhập, trang `/subdub` thực có các
   control biên tập bật; upload/xác nhận/xử lý vẫn khóa.
3. AC1–AC5 theo thứ tự dưới; case phụ thuộc chỉ chạy sau case trước.
4. Root đọc report/ảnh/network/điều kiện cleanup, không chỉ mã thoát.
5. Nếu FAIL phân loại runner/fixture hay ứng dụng; sửa đúng phần.
6. Cập nhật cùng checklist và bằng chứng; không đóng toàn goal.

## Checklist nghiệm thu

- [x] AC1 — Thao tác bốn chế độ bằng nút thật. Định dạng riêng mỗi chế
  độ được giữ; ngôn ngữ/ghi chú ngôn ngữ riêng/cấu hình tương thích theo
  giá trị mới nhất. Âm lượng gốc0 và lồng tiếng200 không mất. Chỉ một
  tab được chọn, URL đổi đúng mode, không tải tài liệu HTML mới.
- [x] AC2 — Công tắc âm thanh gốc: nhập35→tắt0→bật35; nhập58→bật;
  tắt rồi đổi mode vẫn0, bật khôi phục58. Mức lồng tiếng0 kèm xác nhận
  tắt tiếng giữ; nhập số dương xóa xác nhận. Giá trị ngoài khoảng không
  thay bản nháp hợp lệ. Không gửi yêu cầu xử lý.
- [x] AC3 — Chọn kho giọng bằng liên kết thật và quay lại bằng nút thật:
  mode/ngôn ngữ và cấu hình RAM tương thích được giữ, sourceupload
  không được bật, không chuyển ID hồ sơ/provider hoặc tệp.
- [x] AC4 — Tải lại trang khôi phục mặc định, không lưu lại sentinel/
  lựa chọn RAM; tài khoản A vẫn đúng qua `/auth/me`. Không xóa cookie
  hoặc storage để làm cho kết quả đúng.
- [x] AC5 — Nhập lại cấu hình A→đăng xuất bằng UI thật→`/auth/me`401→
  đăng nhập B cùng browser context. Không có dữ liệu/lựa chọn A trong
  DOM/controls/localStorage/sessionStorage. B đặt cấu hình riêng và
  đổi mode vẫn giữ; không dùng storage clearing hoặc sửa auth để đạt.

Lượt đầu VI/390×844 theo đúng thứ tự. Sau khi preflight/cases đạt,
phần locale/viewport còn thiếu bổ sung theo checklist tổng; không suy
VI/390 thành toàn bộ ngôn ngữ, thiết bị thật, Safari hoặc motion.

## Boundary của runner

- Dùng host auth cô lập đã đọc đầy đủ, thêm GET `/subdub`,
  `/voice/saved`, `/voice/clone` khi thật sự cần. Không cho phép API
  prefix rộng. Chỉ POST register/login/logout của tài khoản thử.
- SQLite/asset/TEMP/HOME ở thư mục artefact con mới, secret giả sinh
  riêng trong tiến trình con, không đọc/sửa `.env` hoặc môi trường máy.
- Cờ provider/payment/job adapter/autopilot/automation tắt; giữ chặn DNS,
  socket/datagram ngoài loopback và middleware endpoint chính xác.
- Browser chỉ origin localhost được tạo; chặn mọi request khác trước
  khi gửi; service worker bị chặn trong phiên thử.
- Không upload, estimate, confirm, provider, ví/PayOS, Bot/route-engine,
  dữ liệu production. Không sửa auth hay bộ xử lý để chạy test.
- Cleanup đóng browserServer, STOP host do runner tạo, đọc exit0 và
  blocked counters0; không dừng server hoặc browser của người dùng.
- Hạn hữu hạn cho startup/từng thao tác/toàn lượt; khi timeout quan sát,
  kiểm handle/PID thật trước khi quyết định terminal/chạy lại.

## Bằng chứng bắt buộc

HEAD/tree/hash source trước/sau giữ đúng; danh sách request đã ẩn email/
password/CSRF, counters, bản ghi từng AC, `/auth/me`401 sau UIlogout,
ảnh nhận diện đúng trang, không lỗi console/page và không request lạ.
Không ghi thông tin đăng nhập thử hoặc token vào report công khai.
Ảnh chứng minh trạng thái thao tác, không thay bằng chứng motion/contrast.

Allowed: runner/host/checks riêng trong artefact; spec/plan/checklist.
Protected: mọi tệp ứng dụng, backend/auth/ENV/schema/data/engine/Bot/
provider/ví/PayOS/CSS/motion. Không gửi runner/API/fixture/auth response
cho Antigravity; chỉ UI source công khai nếu thực sự cần phiếu sửa.

Lệnh dự kiến sau preflight:
`node auth-draft-subdub-mounted-nov29.cjs <exactBASE> vi`.
Mong đợi report `PASS` đủ5AC, requests chỉ trong allowlist, provider/
wallet/production writes0, source unchanged, server exit0/blocks0.
Chưa có output thực thì mọi checkbox vẫn mở.

## Kết quả thực tế — VI/390, không sửa ứng dụng

Ledger `auth-draft-subdub-ledger-nov29.json`:5AC đã đạt,4ảnh thật
được kiểm PNG/hash;không lỗi console/page/request lạ,hai host exit0,
blocked counters0. Source trước/sau đúngBASE65a58a92,không appwrite.

Lượt `auth-mounted-tXb48y`:AC1/2/3 đạt;AC4 bị sai bộ so mặc định của
Root vì lượt đầu đi từ Subtitle-only còn tải lại vào Combo. Default
display `single`/`bilingual` khác theo entrymode;không phải lỗi sản phẩm.
Lượt `auth-mounted-34OSSR` chỉ chạy tiếp AC4/5,so cùngentrymode/thứ tự:
2/2đạt,khônglặp3caseđãđạt. Đã có UIlogout thật,/auth/me401 vàB cùng
browsercontextkhôngAvalue/privateRestore58;Btogglekhôiphụcmặcđịnh100.

Không upload/estimate/confirm/provider/ví/PayOS/Bot/route-engine hoặc
productiondata;chỉ auth thử trênDBtạm. Không suy VI390 thànhEN/ZH/
thiếtbị/Safari/offline/motion hoặc signedproduction. Các mục tổng vẫn mở.

## Mở phần EN/ZH — preference chỉ trên tài khoản thử

Sau5ACVIđạt,mởhai lượt độc lập EN/ZH,cùng5AC ở390×844.
Để chứng minh ngôn ngữ tài khoản đã đăng nhập thật,cho phép thêm duy
nhất POST `/api/v1/auth/profile/interface-locale` vớiCSRFtạm và body
`{"locale":"en"}` hoặc`{"locale":"zh"}` lênDBtạm. Không profilewrite
production,không đổi tên/múi giờ/identity. Chặn mọiPOSTkhác như cũ.

Mỗi tài khoản thử A/B đổi preference bằng APIthật,rồiGET`/auth/me`
xác nhận locale và danh tính trước khi mởSubDub. Shell/currentstate/
dictionary/htmllang phải theoEN/ZH sauhydrate vàreload;mode/Voice
return vẫngiữlang. Publiclogoutphảivề đúnglocalehiệntại. Cácbước
mặcđịnhso cùngentryCombo/thứtựđểtránhnhầmviệc capturedefault.
Chạyhaihost/DB/browsercontextriêng;khôngchungmutablestate,không
lặpVIvàkhôngmởengine. Giới hạn bằngchứngvẫn390desktopChrome,
không thiếtbịthật/Safari/offline/motion/toàngoal.

## AUTH-LOGOUT-LOCALE-01 — prerequisite EN/ZH AC5

Hai lượt thật `auth-mounted-eFct1r` EN và`auth-mounted-Zz9Tip` ZH đã
đạt AC1–4,đúngprofilelocale/currentdictionary/HTMLlang. UIlogoutPOST
thực hiện nhưng điều hướng `/login` khônglang làm firstpaint tiếng Việt.
Hai host exit0/blocks0,khôngrequestlạ/pageerror,khôngappwrite.
Đây là lỗi giao diện thật,không tự xem là runner vì EN/ZH đã có profile.

Rootcause: `integration.js` nhánh `auth-logout` gọi
`window.location.assign("/login")`. Cho phép thêm đúngmộtbiến
`const logoutLocale = publicAuthInterfaceLocale();` trước cleanup/await,
rồi đổi đích thành `` `/login?lang=${logoutLocale}` ``. Helper sẵn có
chỉcho VI/EN/ZH,mặcđịnhVI;không sửa helper/chữ ký hay đọc query tùy ý.
Lưu snapshottrướcresponse để stateclearing không làm mất lựa chọn.

Allowed ứng dụng: đúnghai replacement trong `static/portal/integration.js`.
Protected: toàn bộ clearSessionScopedTransientDrafts,epochincrement,
stateinvalidations/merge,POST/path/body/headers,toast/result/error,
authbackend/session/CSRF/quyền/dữliệu. Không đổi cách logout hoặc cho
phép điều hướng khiPOSTlỗi. Không app khác,motion/CSS/ENV/tiền/provider.
Antigravity4ExtraHigh lượt1 chỉ trả cặpedit,fullMAP,côngkhaisource;
khônggửi test/fixture/API/authreply/token hoặc tài khoản thử.

RED mới `node --test tests/logout-locale-return.test.mjs`:bắt mấtlang,
giữcleanup/POST,unknownfallback,capturebeforeawait,logoutreject.
Sau đề xuấtRoot kiểm một lượt;chỉsaiđúngACmới tính workerfail,haivòng
mớiRoottựsửađúngphần. Sau helperGREENchỉchạytiếpAC5EN/ZH,
khônglặpAC1–4đãđạt. Rồikiểmliênquan/CI/pháthànhđúngquytrình.

## Kết quả gộp VI/EN/ZH và bản sửa đăng xuất

Ledger `auth-draft-subdub-three-locales-ledger-nov29.json` xác minh
15 cặp ngôn ngữ/AC riêng biệt: VI5; EN4 giữ + AC5 chạy lại riêng;
ZH4 giữ + AC5 chạy lại riêng. Mười hai ảnh PNG thật được kiểm chữ ký
và SHA256; sáu host thoát0, blocked/console/page/unexpected đều0.
Không chạy lại những ca đã đạt để cộng số lượng.

Hai báo cáo EN/ZH ban đầu giữ nguyên lỗi AC5. Hai báo cáo affected-only
`auth-mounted-eKBHOx` và `auth-mounted-M70Dlp` đạt AC5 sau bản sửa:
đăng xuất thật, trang đăng nhập đầu tiên đúng ngôn ngữ, `/auth/me`401,
B cùng browser context không còn dữ liệu/lựa chọn A.
Wrapper đã lưu và đọc lại preference trên tài khoản thử; trường
`signedDashboardLocale=vi` và câu “No profile/DB locale writes” được
kế thừa từ runner cha, không phải kết luận locale của lượt SubDub này.
Các assertion thực của wrapper kiểm profile/dictionary/HTML lang.

Antigravity `gemini-4-hydrogen-xhigh` lượt1 trả đúng hai edit;
Root chỉ ghép cơ học. Bản sửa chỉ thêm snapshot locale trước cleanup/
await và thêm `lang` vào đích đăng nhập. Một tệp ứng dụng, failures0.
Raw primary9 ca đạt theo ledger: tám ca đạt giữ nguyên và một ca
reject được bổ sung recorder ngoài, chạy lại riêng đạt1/1.
RED ban đầu8fail/1pass; không đổi helper/backend/cleanup/POST/error.
Reviewer ứng dụng không Critical/Important; Minor test recorder đã khép.

Related run ban đầu211 ca,208 đạt và ba comparator full-source fail
do epoch logout mới. Chỉ thêm inverse hữu hạn hai record đã ghim
trước epoch Documents, không đổi fixture/hash/assertion cũ.
Ba ca fail chạy lại riêng đạt3/3; pressure mới17Node/15Python đạt;
review độc lập lớp input mới không finding. Primary mới vẫn đọc nguồn
thô, không dùng inverse. Không cộng các nhóm chồng nhau thành toàn app.

### Checklist phát hành riêng — vẫn mở

- [x] Hai edit ứng dụng đúng phiếu, ngoài phạm vi byte-exact.
- [x] Chín ca raw primary và15AC mounted có ledger; ảnh/network/cleanup đạt.
- [x] Lớp input lịch sử mới:32pressure, ba comparator hồi phục; pin cũ giữ.
- [x] Kiểm ảnh hưởng cuối và tài liệu vận hành/Tester/metadata tại máy.
- [ ] Sinh lại đúng hai báo cáo provenance Web sau commit nguồn.
- [ ] Một PR, kiểm đúng HEAD và artefact trên kho.
- [ ] Merge, cập nhật riêng Web, đối chiếu runtime/dịch vụ/tài nguyên.
- [ ] Đăng biên nhận và đọc lại trên cùng Issue #689.

Các ca này chỉ trên Chrome390×844 và DBtạm. Chưa chứng minh thiết bị
thật, Safari, toàn bộ lifecycle/races/AX/responsive, offline/CacheStorage,
phiên khách trên production hoặc motion. Toàn goal vẫn active; motion cuối.

Source-reader cuối:891Node theo296record hoàn tất trước deadline
lượt gộp của Root +595record của19file còn lại;466Python đạt.
Không lặp10file đã chạy xong,không appwrite hoặc testfail trong phần này.
Metadata113tệp đo lại:32PASS/1WindowsPOSIXunchanged/0mới,test và
script giữ byte-exact BASE;LinuxCI phải đạt trước merge. Biên dịch
app.py và hai Python mới exit0,không có bot.py trong standalone.
