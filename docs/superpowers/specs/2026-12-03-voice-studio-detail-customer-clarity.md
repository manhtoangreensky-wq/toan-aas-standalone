# Hồ sơ giọng đọc — gọn phần chi tiết, giữ chức năng thật

Đang đọc và áp dụng skill owner-governed-codex cho task này.

BASE: `baed92da19ddf663e7f0fb226e0c25cd17265864` đã phát hành qua PR857.
Nhánh: `codex/voice-studio-detail-cleanup-20261203`. Tracker: Issue689.
Đây là phần kế tiếp06D, không mở lại phần nhãn/cỡ chữ đã được giao.

## Hiện trạng và kết quả cần đạt

Đã thấy trên trang chi tiết trong môi trường thử thật VI/EN/ZH:
breadcrumb còn “Voice Studio & Consent Vault”; mô tả editor nhắc máy
chủ; các khối riêng lặp lại việc không tạo âm thanh, có tiêu đề “Không
tạo âm thanh giả”. Thông báo lập bảng nhịp đọc còn trộn chữ Anh.
Không lấy một literal fallback hoặc khối đang ẩn làm lỗi hiển thị.

Màn hình phải ưu tiên hồ sơ và lời thoại. Giữ một lời giải thích đúng
chức năng và cảnh báo quyền tự khai báo; bỏ các khối phòng vệ trùng lặp.
Không thay palette, font, bố cục toàn app hoặc hiệu ứng trong đợt này.

## Các spec theo thứ tự

| Spec | Phạm vi | Điều kiện nghiệm thu |
|---|---|---|
| `VOICE-STUDIO-DETAIL-CUSTOMER-CLARITY-06D1` | Breadcrumb, card hướng dẫn và bốn hàng chữ | Ba locale; không breadcrumb Anh lẫn vào VI/ZH; không card boundary/trùng runtime; cảnh báo quyền vẫn đầy đủ; form/quyền/ID không đổi |
| `VOICE-STUDIO-CUE-CURRENT-FEEDBACK-06D` | Chặn báo thành công khi lượt đọc bị coi là cũ | Test boundary đã RED1/3; null/throw không báo thành công; finally luôn trả busyfalse; kết quả thật vẫn báo một lần |
| `VOICE-STUDIO-ACTION-FEEDBACK-06D2` | Chữ cố định của action/loader VoiceStudio | Gom lỗi/fallback theo caller, dùng VI/EN/ZH; giữ dữ liệu tùy ý, quyền và lỗi nguyên gốc không thuộc danh sách chữ cố định |
| Release/live | Một PR cho các phần đã đủ bằng chứng | Local, CI, ảnh, merge, Web deploy, runtime và live tách biệt; không đóng các phần chưa kiểm |

Có thể chuẩn bị đề xuất trong gói riêng song song; tích hợp lần lượt.
Không sửa chữ action ở06D1, không tự mở rộng sang Voice engine/SubDub.

## Thiết kế06D1 tối thiểu

- Chỉ `section` của route detail dùng `voiceStudioText("page.title",...)`
  đã có; không sửa shared breadcrumb/header/route parser.
- `renderVoiceStudioPolicy` giữ chữ ký, card và toàn bộ
  `policy.consent.title/description`; tiêu đề dùng `policy.toggle` có
  sẵn. Bỏ badge guarded và phần runtime-summary lặp. Không đọc hoặc
  thay quyền để làm giao diện trông có thể thao tác.
- Bỏ riêng section `.portal-voice-studio-boundary` ở cuối detail.
  Các cảnh báo quyền bị thu hồi, chống mô phỏng, metadata và no-audio
  guard vẫn giữ. Phạm vi “không tạo âm thanh” vẫn có ở mô tả đầu trang
  và bảng nhịp đọc, không cần nhắc thành một card riêng.
- Bốn key `detail.editor.description`, `composer.description`,
  `composer.note`, `script.form.note` dùng câu tự nhiên, không mô tả
  máy chủ/tác vụ xử lý. Không đổi18hàng đã chốt trong PR857.

File ứng dụng cho06D1 chỉ `portal.js`, `portal-i18n.js`.
Test mới tập trung renderer/cảnh báo/quyền/breadcrumb, sau đó chạy nhóm
VoiceStudio cũ; không rewrite shared renderer hoặc nới snapshot.
Trần test renderer170dòng không trống để giữ dễ đọc; R1 có167dòng,
không ép gộp câu lệnh. R2 chỉ sửa cách cắt đủ nhánh route trong test:
R1 dừng ở dấu đóng object nên VM báo SyntaxError trước khi chạy ca.
Nếu có phép so lịch sử bị ảnh hưởng, giao inverse hữu hạn riêng và giữ
nguyên kỳ vọng/hash gốc. Không cập nhật metadata giữa từng sửa.

## Giới hạn bất biến

Không Bot/route-engine/provider/ví/PayOS/ENV/production data/auth/backend/
motion. Không tạo hồ sơ giả lên production để đóng gate detail.
Lưu/đọc lại hồ sơ/lời thoại và nhịp đọc kiểm trên DB tạm; live dùng phần
giao diện có thể mở bằng phiên hiện hữu và ghi rõ phần chưa kiểm.
SubDub giữ chat riêng; toàn goal/motion/lifecycle/AX/offline vẫn mở.

## Phụ lục kiểm lịch sử, 04/12 giờ Việt Nam

Adapter chỉ đảo đúng ba đoạn portal và bốn hàng i18n của06D1 vềBASEbaed.
R1A/R2 cùng bỏ lọt tuple mới đã đổi khóa; Root đã chạy cả hai phiên bản
trongRAM trênJS/Python, bốn kết quả đềuidentity thay vìthrow. Root tiếp
quản đúng guard nhận diện tuple đãparse và test hồi quy, không sửaapp.
Giá trị escapeUnicode không né guard; chuỗi khách không nhận diện giữ.

Trần haihelper nâng từ140lên150dòng không trống để giữ guard dễ đọc,
không ép gộp dòng: số đoJS145/Python141; hai test mới đều115, dưới160.
Hai falsepositive classactivity/chuỗiVI phổ thông và maxBuffer đọcGit
được Antigravity sửa, không phải Root tự vá. Hash/BASE/assertion cũ giữ.
Rawreader của phép so22hàng cần import/callclarity riêng, không đổi
logic inverse22. Đây là phụ thuộc kiểm thử, không thêm chức năng app.

Chi tiết môi trường thử giữ cục bộ. Gói công bố chỉ có phạm vi mã,
hành vi và kết quả kiểm tra có thể lặp lại; không kèm định danh tài khoản thử.

## 06D2A — thông báo bảng nhịp đọc

Gói đầu06D2 chỉ đổi ba ý ở loader/action bảng nhịp đọc: kết quả đã hiện,
không tải được và lựa chọn hồ sơ/lời thoại không hợp lệ. Ba key mới
VI/EN/ZH dùng catalogue tập trung, không thêm bảng dịch trongintegration.
Giữ helperlookup hiện có, nullguard06D, epoch/API/merge/finally và lỗi
không thuộc ba câu. Thông báo thành công không nhắc lại giới hạn âm thanh.

Hai phiếu proposal-only độc lập: UI/test hành vi và inverse hữu hạn3row
cho các phép so lịch sử. Hook duy nhất ở adapterclarity đã có, không đổi
hash/assertion cũ. Trước áp dụng phải REDtest; sau áp dụng phải locale
test, protected comparator và thấy toast thật trên môi trường tạm.
Không nhận chỉ cataloguePASS là thao tác thật hoặcproduction đãđạt.

Adapter3row đã có16Node/16Pythonđạt cùng adapterclarity; kiểm lại lịch
sử05/22đạt13Node/16Python. Bốn file3row được đối chiếu byteexact với
đề xuất Antigravity; chỉ haihookclarity, không mở thêmhooktest cũ.
Sau hook, helperclarityJS147/Python151dòng khôngtrống; trần chung160
để giữimport tương thích dễđọc. Haihelper3row115/115 vàtests93/96,
đều trong trần phiếu. Không dùng kết quả trước khâu tích hợp cuối thay
cho bằng chứng này.

## Phụ lục PR859 — ranh giới lịch sử của bảng nhịp đọc

CI47180780867 dừng ở 9/80 ca lịch sử workspace: một ca current401,
bốn ca native-alias và bốn ca draft-feedback. Các phép so toàn tệp
chưa đảo phần thông báo/guard mới trong `integration.js`; adapter ba
hàng catalogue phía trên không xử lý tệp này. Đây là thiếu sót của
phiếu điều phối trước, không phải bằng chứng lỗi giao diện hay lý do
đổi hash/BASE/kỳ vọng cũ.

`VOICE-STUDIO-CUE-INTEGRATION-HISTORY-06D2A` chỉ cho phép:

- Hai adapter JS/Python mới, chỉ đảo đúng hàm tải bảng nhịp đọc và
  nhánh thao tác đã được duyệt; tối đa 140 dòng không trống mỗi tệp.
- Hai tệp kiểm thử mới, mỗi tệp tối đa 150 dòng không trống.
- Import và một lời gọi ở mỗi helper current401 và đầu đọc nguồn thật
  của hai tệp kiểm current401. Các phép so toàn tệp hiện hữu giữ nguyên.

Native-alias/draft-feedback nhận việc xử lý qua chuỗi helper đã có,
không thêm hook rải rác vào các bài kiểm khác. Phải giữ byte ngoài hai
đoạn, LF/CRLF, Unicode, identity của nguồn cũ và từ chối bản thiếu,
trùng, sửa hoặc sai tín hiệu. Mã ứng dụng không thay đổi trong phụ lục.
Chỉ mở lại cổng phát hành khi các ca thất bại và nhóm phụ thuộc đạt.

Bổ sung đã được áp dụng: bốn tệp mới khớp nguyên đề xuất; số dòng
không trống đo được lần lượt128/111/126/130, trong các trần đã nêu.
Nhóm workspace kèm test mới84Node/148Python đạt, không lỗi; các phép
so qua chuỗi logout/document/auth-return/gallery/media/vault và cue
đạt360Node/397Python. Cổng CI mới vẫn phải đạt trước merge/deploy.

## Phụ lục từ điển sau lượt CI47188176276

Lượt mới xác nhận80/80ca workspace cũ đạt, rồi dừng ở phép so toàn
từ điển của Tài liệu:49/50ca ghép đạt. Chạy riêng tệp đó trên local
cho33/34đạt. Các đầu đọc snapshot khác cùng chuỗi cũng cần giữ
đúng thời điểm từ điển cũ; không sửa lần lượt các kỳ vọng.

`VOICE-STUDIO-DICTIONARY-HISTORY-06D2A` cho phép đúng một helper
snapshot mới(tối đa100dòng không trống), một tệp test mới(150dòng),
và import/một lời gọi ở `voiceMusicUiHistoricalSnapshot` sau guard.
Chỉ đảo4hàng06D1 và bỏ3khóa cue theoVI/EN/ZH; dùng các record hữu
hạn đã có, giữidentity/entrylạ/thứtự, từ chối thiếu/trùng/sai giá trị.
Hai nhóm độc lập; không thay22record cũ, hàm source-inverse, fixture,
hash,BASE,assertion hoặc mã ứng dụng. Cần kiểm nhóm từ điển/planner/
landing/Gallery/Media/sharedselect trước khi cập nhật lại cùngPR859.

Bổ sung từ điển đã áp đúng đề xuất: helper89/test136dòng không trống,
chỉ import/một lời gọi trong helper hiện hữu. Nhóm65ca cho64đạt và
một ca tạo thư mục tạm lỗi môi trường sandbox; chính ca đó chạy nguyên
vẹn trênhost đạt1/1. Mười nhóm planner/landing/Gallery/Media/sharedselect
đạt706/706. Giữ nguyên mọi kỳ vọng/fixture và mã ứng dụng; chờCI mới.

## Cổng thời lượng sau CI47196166189

Job dừng vì giới hạn45phút, thời lượng45phút16giây;81nhómNode đã
hoàn tất đều0lỗi. Nhóm cuối đủ14/14, sau đó chưa có kết quả nhóm
kế tiếp khi bị hủy; chưa chạy cổng ảnh hoặc đăng nhập.

`VOICE-HISTORY-PERFORMANCE-06D2A` chỉ mở bước chẩn đoán: đối chiếu
thời lượng nhóm trùng với lượt thành công47136753441, đo các helper
mới trên cùng đầu vào. Không tăng timeout, chạy lại mù, bỏ test,
nới assertion, thay hash/BASE hoặc thêm memo/cache. Mã ứng dụng và
workflow giữ nguyên. Chỉ giao bản sửa helper/test hữu hạn sau khi có
hotspot thực nghiệm, allowlist và phép so bảo toàn các ca âm đầy đủ.

R1 đã tối ưu đúng vòng lọc ứng viên trướcJSONparse trong hai helper
JS/Python. Dòng không thể là mảngJSON được bỏ qua; mảng có dấu
backslash vẫn parse đầy đủ; mảng thuần chỉ parse khi chứa một bộ ba
giá trị mới hữu hạn. Kiểmtuple/owner/dòngnguyênvăn và mọi guard khác
giữ nguyên. Khôngcache/memo hoặc đổi lexer cue.

Hai test thêm ca escape toàn bộASCII/Unicode/surrogate, đổi khóa,
khoảng trắng, owner sai và800hàng không liên quan. R2 mở rộng đúng
cả4record, giữtestcũ;Python dùng cú pháp phù hợp3.11. Số dòngkhông
trốngJShelper150/Pyhelper154/JStest155/Pytest158, trong trần160.
Đầu ra/hash/identity trên current/old giữ nguyên;medianJScurrent
454,4965→115,4809ms,old406,4287→95,3854ms đạt mục tiêu giảm còn
không quá50%. Nhóm kiểm34Node gồm33đạt và1fixturetạm đạt riênghost;
33Python/28ImageEdit đạt,hai testpressure mở rộng đạt riêng. Không
cộng các nhóm giao nhau. Kết quảlocal không tự chứng minhCI45phút đạt.
