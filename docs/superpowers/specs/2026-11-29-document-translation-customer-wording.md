# DOCUMENT-TRANSLATION-COPY — lời hướng dẫn trang Dịch tài liệu

Ngày: 29/11/2026. Sản phẩm: standalone WebApp.
BASE: `70a8fe9fd96005e034e5923588ddc6f63961340a`.
Nhánh: `codex/customer-workspace-wording-20261129`.
Theo dõi duy nhất: Issue #689, kho
`manhtoangreensky-wq/toan-aas-standalone`.

## Yêu cầu và phạm vi

Owner: “tiếng việt ra tiếng việt, anh ra anh”, không để khách phải đọc
lời giải thích nội bộ. Giữ tên riêng, định dạng tệp, lệnh thật, nội dung
khách và mọi chức năng có ích. Không biến một chức năng chưa sẵn sàng
thành đã hoạt động.

Chỉ sửa lời cố định và bỏ các khối giải thích không có thao tác trên
`/documents/translate`. Không coi các trang tài liệu khác hoặc các bản
phát hành đã giao là lỗi mới.

READ đã có bằng chứng dựng giao diện thật tại đúng BASE: ba ngôn ngữ,
mỗi màn mặc định 29 thành phần biểu mẫu/liên kết. Đây chưa phải bằng
chứng trang chạy bằng tài khoản thật. Mốc PR #825 đã giao được giữ nguyên.

## Thứ tự và checklist mẹ

Chia plan chi tiết thành từng spec kèm kết quả cần đạt để qua spec khác;
spec độc lập có thể nhận đề xuất song song, spec phụ thuộc chỉ mở khi
prerequisite đã đạt. Ba phiên đề xuất không được ghi chung mã ứng dụng.

| Thứ tự | Spec | Kết quả chính | Phụ thuộc | Trạng thái |
|---|---|---|---|---|
| 1A | DOC-FORM-COPY | Biểu mẫu và mọi lời nhắc của nút dùng đúng ngôn ngữ | RED/raw fixture hợp lệ | ACCEPTED_LOCAL |
| 1B | DOC-WORKSPACE-DEFAULT | Đầu trang/trạng thái/kết quả trống gọn, không có thẻ giải thích nội bộ | RED/raw fixture hợp lệ | ACCEPTED_LOCAL |
| 1C | DOC-FLOW-COPY | Bản nháp/báo giá/kết quả/theo dõi dùng lời tự nhiên | RED/raw fixture hợp lệ | ACCEPTED_LOCAL |
| 2 | DOC-REVIEW | Ghép cơ học, nghiệm thu gộp một lần, chỉ sửa phần sai | 1A–1C đạt | ACCEPTED_LOCAL |
| 3 | DOC-BROWSER | Mở trang ở 390/1440, sáng/tối, VI/EN/ZH; kiểm nút và hiển thị | 2 đạt | ACCEPTED_LOCAL |
| 4 | DOC-RELEASE | Tài liệu/Tester, nguồn cố định, kiểm trên kho, gộp, cập nhật riêng Web | 3 đạt | PREPARING |
| 5 | DOC-DELIVERY | Bản chạy/tệp công khai đúng nguồn, biên nhận đọc lại | 4 đạt | LOCKED |

- [x] AC1: VI/EN/ZH đúng ngôn ngữ tại biểu mẫu khóa, lưu mới, cập nhật,
  thao tác được bật, tệp đã chọn, báo giá mới/cũ/thiếu lựa chọn/chờ xử lý.
- [x] AC2: Giữ thứ tự/định danh trường, giá trị, giới hạn, loại tệp,
  thuộc tính bắt buộc, nút, liên kết, điều kiện bật/tắt và lời xác nhận.
- [x] AC3: Đầu trang, trạng thái và mọi trạng thái kết quả dùng câu tự nhiên.
  Bỏ riêng thẻ bảo đảm vận hành và thẻ giải thích tích hợp không có nút.
  Vẫn giữ liên kết Dự án và các nút/lệnh Telegram thực sự đang tồn tại.
- [x] AC4: Kết quả có trường lồng nhau, danh sách, boolean, rỗng, lỗi,
  gợi ý và theo dõi hợp lệ/thiếu/sai phải giữ dữ liệu, dấu thoát và hàng rào
  kiểm mã. Không đoán mã công việc.
- [x] AC5: Voice/Image/Music/Video và các hàm dùng chung không đổi hành vi;
  ngoài phạm vi đề xuất phải giữ nguyên từng byte.
- [x] AC6: Màn nhỏ/lớn, sáng/tối, ba ngôn ngữ không lỗi/tràn; tiêu điểm,
  nhãn, thao tác mở danh sách ngôn ngữ và nội dung đang nhập được giữ.
- [ ] AC7: Có bằng chứng kiểm trên kho, gộp, cập nhật riêng Web, bản chạy
  và tệp công khai đúng nguồn; không dùng HTTP 200 thay đầu ra.

## Ranh giới mã nguồn

Hai tệp ứng dụng duy nhất: `static/portal/portal.js` và
`static/portal/portal-i18n.js`. Chỉ thêm khóa `docTranslate.*`;
mọi khóa/giá trị cũ giữ nguyên.

1A sở hữu nhánh Documents trong `renderFormCard` và đúng một mở rộng
tùy chọn cho lời tệp đã chọn trong `renderFields`. Khóa/lời chỉ áp dụng
trường Documents; nhánh cũ mặc định phải nguyên vẹn. Không đổi chữ ký.
Giữ danh sách ngôn ngữ bằng tên bản địa; chỉ dịch mục tự nhận diện.

1B sở hữu các nhánh riêng Documents trong tiêu đề/mô tả trang,
`statusMessage`, `renderFeatureBotHandoff`, và phần mặc định/bố cục của
`renderWorkspace`. Không sở hữu nhánh có flow trong `flowOutput`.
Giữ nguyên predicate trạng thái, dữ liệu, giá trị/quyền và thứ tự nội dung.
Không hiển thị mã `documents_translate` hoặc bảng mô tả đường kết nối.
Không bỏ liên kết/nút thật, không thêm khối trống.

1C sở hữu helper trình bày chỉ dùng Documents và đúng nhánh flow của
`renderWorkspace`. Không đổi `renderCanonicalValue`, `RESULT_LABELS`,
`renderCanonicalSuggestions`, `canonicalDraftActions`,
`renderFeatureTracking` hoặc chữ ký của chúng cho sản phẩm khác.
Tái dùng nguyên `safeFeatureTracking` để quyết định đích liên kết.
Giữ đúng giới hạn độ sâu/số hàng và bộ lọc dữ liệu hiện có.
Các khóa nhãn kết quả đã biết có bản dịch hữu hạn; khóa/giá trị lạ,
`flow.message`, `reason`, `source`, nội dung khách được giữ và thoát đúng.
Không dùng biểu thức thay chữ trên HTML hay dịch dữ liệu tùy ý.

Nguồn được gửi worker: chỉ đoạn UI công khai thuộc allowlist, yêu cầu
đích, schema trả đề xuất và toàn bộ MAP.md thực tế. Không gửi test,
fixture, phản hồi API/đăng nhập, ENV, token, dữ liệu khách hay tài chính.
Worker: Gemini 4.0 Extra High, CLI đã có, không đăng nhập hay đổi cài đặt.
Root chỉ ghép cơ học đề xuất đã kiểm. Sai cùng AC hai lượt mới được tự
sửa đúng phần đó; thiếu phiếu của Root không tính lỗi worker.

## Câu chữ chủ đạo

- Tên trang: **Dịch tài liệu**. Mô tả: **Chọn tài liệu và ngôn ngữ bạn
  muốn dịch, rồi kiểm tra yêu cầu trước khi tiếp tục.**
- Tệp: **Tài liệu nguồn**; **Chọn tệp PDF, DOCX, TXT, SRT hoặc VTT.**
- Ngôn ngữ: **Dịch sang**; **Chọn ngôn ngữ**; **Tự nhận diện**.
- Ghi chú: **Yêu cầu dịch**; **Ví dụ: giữ tên thương hiệu và cách trình bày.**
- Biểu mẫu: **Yêu cầu dịch tài liệu**; **Lưu bản nháp**;
  **Cập nhật bản nháp**; **Lưu thành bản mới**; **Tiếp tục**;
  **Xem chi phí dự kiến**; **Xác nhận dịch**.
- Chỉ lưu nháp: **Bạn có thể soạn và lưu yêu cầu. Chức năng dịch hiện
  chưa sẵn sàng.** Lưu nháp không giữ tệp đã chọn, không tự bắt đầu dịch.
- Chờ xác nhận: **Đã có chi phí dự kiến nhưng hiện chưa thể bắt đầu
  dịch. Hãy thử lại sau.** Không tự khẳng định đã trừ hay chưa trừ Xu.
- Kết quả trống: **Chưa có kết quả dịch**; **Kết quả sẽ xuất hiện tại
  đây khi yêu cầu của bạn được xử lý.**
- Mã theo dõi thiếu/sai: **Chưa có mã theo dõi**;
  **Mở danh sách công việc để kiểm tra yêu cầu của bạn.**
- Các lời còn lại phải diễn đạt cùng ý của trạng thái hiện có, không
  chứa giải thích triển khai, không hứa xử lý/tải xuống khi chưa có.

## Kiểm chứng và chốt an toàn

Primary mới chạy nguồn thô hiện tại, không qua lớp lịch sử:
`node --test tests/document-translation-customer-wording.test.mjs`.
Trước sửa phải thấy fail đúng lời đang lẫn ngôn ngữ, không lỗi fixture.
So sánh với BASE về dữ liệu, controls và các route được bảo vệ.
Sau ghép kiểm gộp một lần; lỗi nào mới chỉ kiểm lại phần liên quan.

Sau đó chạy trình duyệt qua HTTP và các consumer liên quan đã đo.
Mọi reader lịch sử mới bị ảnh hưởng phải có đầu vào lịch sử hữu hạn,
không đổi pin/fixture/assertion cũ, không đưa lớp lịch sử vào primary.

RED đã chạy nguồn thô: 106 bài kiểm, 12 đạt và 94 chưa đạt đúng yêu cầu.
93 màn Documents dừng ở lời `workflow`; một bài dừng vì chưa có khóa mới.
Tất cả kiểm tra đường đi/nút, dữ liệu và controls trước điểm dừng đều đạt;
12 màn Voice/Image/Music/Video giữ nguyên. Không có lỗi nạp/fixture.
Do đó 1C được mở READY cùng hai phiếu còn lại.

Phụ lục hữu hạn cho nguồn kết quả: chỉ mã nguồn hiển thị
`canonical_bot` hoặc nguồn vắng mặt được đặt tên **Dịch tài liệu**.
Nguồn lạ vẫn được hiển thị nguyên văn và thoát đúng; không sửa payload.
Không dùng metadata để tự khẳng định chưa gọi dịch vụ hay chưa trừ Xu.

Ba phiếu R1 đã gửi 29/11 qua CLI sẵn có, model
`gemini-4-hydrogen-xhigh`, ba thư mục đề xuất độc lập. Chưa ghép ứng dụng.
Gói nguồn được kiểm ẩn danh từ kho công khai: đúng blob UI/MAP tại BASE,
đúng contract Issue #689/comment `7251412063`; đã bỏ đường dẫn máy.
22 + 43 + 93 khóa mới được giao riêng, không có khóa cũ được sửa.
Lần chặn gửi đầu không chạy worker và không tính lỗi mã.
Root bổ sung kiểm số lần xuất hiện của nội dung khách và nhãn trường lạ,
không sửa fixture/pin, không tính thiếu kiểm này thành lỗi worker.

R1 kết thúc bằng ba phản hồi BLOCKED, không edit; Root đã công bố phụ
lục `7251512031` và giao R1A. Phiếu bổ sung route, đầy đủ hàm/ngữ cảnh và
chữ ký `uiText`, giữ nguyên 115 dòng dịch đã nhận. Cả ba bộ đếm lỗi mã
worker vẫn 0. Lượt này chưa có kiểm GREEN hoặc ghép vào ứng dụng.

### Phụ lục hiển thị, 29/11

R1A gộp đạt 103/106 bài; ba bài EN/theo dõi vướng `Job`. DOC-FLOW-COPY
lượt R2 chỉ trả tám dòng EN đổi sang `task`, giữ VI/ZH/mã. Ba bài sai
được chạy lại và đạt 3/3; ledger duy nhất 106/106, không lặp 103 bài đạt.

Lượt trình duyệt dừng trước màn đầu hoàn thành vì ba ô nhập đều 15px.
Đối chiếu bốn màn BASE/ứng viên 390/1440 xác nhận đây là lỗi có sẵn.
Nhãn sáng đo RGB(220,230,238), trợ giúp RGB(170,184,199) trên nền trắng.
Ứng viên còn cột trống 348,406px ở 1440 vì bỏ thẻ nhưng giữ lưới hai cột.
Không công nhận các lượt đó là browser PASS.

Mở DOC-READABILITY riêng: thêm đúng lớp trang Documents trong
`renderWorkspace` và bốn rule ở cuối `static/portal/portal-theme.css`:
lưới một cột, chữ theo `--portal-text`, ô nhập 16px, placeholder theo
`--portal-muted-strong`. Đây là tệp ứng dụng thứ ba được phép thêm;
không đổi theme chung, màu thương hiệu, quyền hoặc dữ liệu.
Antigravity R1 đề xuất, Root không tự sửa ứng dụng.
Gate: ô nhập >=16px, chữ/nhãn/trợ giúp >=4,5:1 trên cả hai nền,
không cột trống/tràn; giữ mọi controls và các route được bảo vệ.
Sau prerequisite này mới tiếp tục lượt trình duyệt chưa đạt.

### Chốt local

AC1–5:106bài riêng biệt,195consumer giữ đạt và2dictionary/21source
recovery;reviewứng dụngtái dựngBASE+recordexactkhôngfinding.
AC6:72màn/24ảnh thật,mincontrast5,522:1,font16,cột trống0,tràn/lỗi/
kết nối ngoài0. Nguồn ứng dụng ba file đã ghép đúng LFhash ứng viên.
Historytest21record/158key:50uniqueNode và31Python;review phát hiện
partialepochđãRED4,sửaactivation,10affectedGREEN;reviewrecoverykhép.
Hai oldPyleaf sai đãkhép2/2;15staticPythonfailcùng15IDởBASEkhôngsửa.
Khônggọiapp-provider/ví/PayOS,khôngghi productiondata. AC7vàtoàngoal
vẫn mở;khôngcoi bảng local làđãmerge/deploy/LIVE.

### PR827 — kiểm trên kho lượt1

HEAD `f2f7f693d4ca4cbd103d2e9d1587138e1a209006`,
run `46235552030`: bước provenance/compile/syntax đạt;31/32 bài của
nhóm CL đạt, một bài kiểm source i18n cũ fail `Unique record47`.
Nguyên nhân: oldtest kiểm record trước khi bóc epoch Documents.
Chỉ thêm đầu vào hữu hạn vào `customer-language-cleanup-history.test.mjs`;
không đổi fixture/hash/assertion, không đổi ứng dụng. Lượt kiểm sau phải
dùng HEAD mới; không rerun run cũ hoặc bỏ qua bước fail.

### PR827 — lượt2, reader CSS

HEAD7222c7ca/run46236116213 đi qua CL và các nhóm trước, dừng đúng một
bài FCR khóa toàn bộ CSS lịch sử. Chỉ bổ sung epoch Documents trước
galleryReadabilityHistoricalSource;failed-only1PASS,37historyliên quanPASS.
Rà tiếp sourceguardGPR đã tái hiện một bài rawCSS tương tự rồi thêm
đầu vào hữu hạn,failed-only1PASS.60PythonCSS/historyliên quanPASS,
không sửa helperPython. Mọi fixture/pin/assertion cũ giữ nguyên;
ba apphash không đổi. Không tính lỗi reader thành lỗi Antigravity.

### PR827 — lượt3, input của bài thử sai chủ sở hữu

HEAD7280dc8f/run46237393887 đi tiếp đến nhóm shared-select;4/5đạt,
một bài mutation đổi tên renderFields/statusMessage đã bị lớp Documents
bắt trước nên thông báo đúng-epoch khác kỳ vọng cũ. Chỉ bóc Documents
khỏi biến input `current` trước khi oldtest tạo mutation;pin/fixture/
assertion giữ,failed-only1PASS. Baapphashkhôngđổi. Root đang kiểm gộp
những file ở phần workflow chưa từng chạy tới,loại18file đã đạt local,
để tìm hết reader còn ảnh hưởng trước khi mở lượt kiểm trên kho tiếp.

Nhóm chưa chạy tới đã khép:110fileNode/3129bài đạt0fail.
Python6fileđầu22recordđãphát kết quả;phép Chrome ởfilekếbịkẹt
trong tiến trình thử Windows,đãdừng riêngPIDtask21400/19904,sauđó
chạy12filechưaxongvớiTEMPchild-only/Chromeđúngmôi trường:76/76đạt.
Khônglặp22recordđầu. Nhóm tĩnh bổ sung:16recordbundleđãphátđạt,
testlocaleTestClientWindowskẹt,dừngriêngPIDtask17784/19716;
nămfiletĩnhcònlại125/125đạt. TestClientđểLinuxCIkiểm,khôngsửa/
bỏtesthaydùngkẹtWindowslàFAILứngdụng. Khônggọiprovider/tiền/
production. Sổđếmtheotừngnhóm,khôngcộngtrùngthànhmộtfullsuite.

Không đổi backend/auth/schema/ENV/secret/provider/wallet/PayOS/Bot/
route-engine/motion. Không gọi dịch vụ trả phí, không tạo yêu cầu thật,
không ghi dữ liệu production. Cập nhật chỉ Web qua quy trình đang dùng.
`MERGED != DEPLOYED != LIVE`; trạng thái chưa có bằng chứng giữ mở.
