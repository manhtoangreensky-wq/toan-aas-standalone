# Hướng dẫn biểu mẫu, bộ đếm và các bước thêm giọng

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=`VOICE-NATURAL-STEPS-03`, Issue #689.
Mốc cuối: DELIVERED_BOUNDED bằng PR845/runtime
`e05f3a3410ad5c562016d7c36e51c2eff9569e54`; CI46672201919
haiSUCCESS/actual18trang456records456PNGđãkiểm;Web46679003135
đạt,8sourcehash/3dịchvụ/health/public8+8+17khớp. Receiptcùng
comment7307520576đọc lại10286ký tự,PRbody6907exact.
Các dòng đang kiểm bên dưới là lịch sử, khôngđóngtoàngoal.
BASE=`363ec327e1fd409cd43576add658b52acb5da5c5`,
tree=`8a540c28f44313e1704939983698420a299f1d46`.
Nhánh `codex/voice-natural-steps-20261201`.
Tiền đề Library02/PR844 đã merge, phát hành và đối chiếu thực tế.

## Kết quả dành cho khách

Khách đọc hướng dẫn tự nhiên Việt/Anh/Trung khi soạn/lưu bản nháp,
chưa gửi được yêu cầu, xem số từ/ký tự và các bước thêm giọng.
Không diễn giải máy chủ/phiên/quy trình nội bộ. Giữ quyền mẫu, điều kiện
được mở và xác nhận, bước nghe thử có điều kiện, không hứa tạo kết quả.
Hướng dẫn clone xuất hiện ở mọi trạng thái, không được nói tính năng
hiện đang khóa một cách vô điều kiện. Bộ đếm giúp kiểm nội dung, không
phải báo giá; không thêm giảng giải hóa đơn hay tính phí vào lời hướng dẫn.

## Phạm vi khóa và nguồn đề xuất

Ứng dụng chỉ thay giá trị của11dòng trong VOICE_UI_COPY_ROWS ở
`static/portal/portal-i18n.js`;12khóa được kiểm, trong đó
`form.draftNote` hiện đã giống đích ở cả3ngôn ngữ, giữ nguyên làm bảo vệ.
Nội dung lấy nguyên Antigravity R1→R2→R3, thay clone.stepsGuarded bằng
R4 và form.textCountNote bằng counter-R1 đã đọc một lượt. Không Root
sáng tác lại lúc tích hợp.

Không đổi renderer/đầu vào/lựa chọn/giới hạn/đếm từ/route/quyền/
consent/upload/quote/API/auth/backend/CSS/motion/Bot/route-engine/
provider/ví/PayOS/ENV hoặc dữ liệu thật. Không đọc/sửa/stage/xóa10YAMLcũ.
Application source ở ngoài11dòng phải đảo về BASE LF nguyên vẹn.

## Mười hai nội dung đích

Thứ tự:khóa tương đối,VI,EN,ZH.

```json
[
["form.draft","Bạn có thể soạn và lưu bản nháp. Hiện không thể gửi xử lý.","You can compose and save a draft. Processing is unavailable right now.","你可以编写并保存草稿，目前无法提交处理。"],
["form.guarded","Bạn chưa thể gửi yêu cầu lúc này. Hãy kiểm tra đăng nhập và quyền sử dụng giọng.","You cannot submit requests right now. Check your sign-in and voice access.","暂时无法提交请求，请检查登录状态和声音使用权限。"],
["form.draftNote","Bản nháp chưa tạo âm thanh hoặc trừ Xu. Tệp mẫu và quyền sử dụng cần kiểm tra lại khi gửi xử lý.","A draft does not create audio or spend Xu. Recheck sample files and usage rights before processing.","草稿不会生成音频或扣除 Xu，处理前需重新检查样本文件与使用权。"],
["form.processingNote","Chỉ có thể tạo âm thanh sau khi bạn xem lại lựa chọn và đồng ý báo giá.","Audio can be created only after you review your choices and accept the quote.","只有在你核对所选内容并同意报价后，才能生成音频。"],
["form.textCountNote","Số từ và ký tự giúp bạn dễ dàng kiểm tra lại nội dung.","Word and character counts help you review your text at a glance.","字数和字符数方便你快速检查内容。"],
["clone.step.sample","Tải mẫu giọng lên khi mục tải lên đang mở","Upload a voice sample when upload is open","开放上传时上传声音样本"],
["clone.step.name","Đặt tên cho giọng nếu cần","Name the voice if needed","需要时为声音命名"],
["clone.step.preview","Nghe thử khi được phép và đã sẵn sàng","Preview when available and ready","可用且就绪后试听"],
["clone.step.save","Lưu giọng khi được xác nhận","Save when the voice is confirmed","声音确认后保存"],
["clone.step.back","Quay lại biểu mẫu với bản nháp còn nguyên","Return to the form with the draft intact","返回表单并保留草稿"],
["clone.stepsGuarded","Các bước này chỉ chạy khi tính năng này đang mở và bạn xác nhận; khi chưa xác nhận sẽ không tạo âm thanh hay trừ Xu.","These steps only run when this feature is open and you confirm; without your confirmation, no audio is created and no Xu is charged.","这些步骤仅在功能开放且经你确认后才会进行；未经确认不会生成音频，也不会扣除 Xu。"],
["stt.output.waiting","Bản chép lời và tệp tải xuống chỉ hiện khi có kết quả sẵn sàng cho bạn.","The transcript and downloads appear only when a result is ready for you.","转写文本和下载文件只会在结果确实为你准备好时显示。"]
]
```

## Điều kiện nghiệm thu

- AC1: Test mới đọc raw source thật, actual renderFormCard/
  renderVoiceFormFeedback/renderWorkspace và i18n; không normalize
  lịch sử, sao chép renderer hoặc dùng từ điển làm expected của chính nó.
  Dự kiến21ca=3locale×6nhánh chữ+3bảo vệ; phải đo RED hợp lệ trước app.
- AC2: Phân biệt form draft-only/guarded/enabled đúng context thật;
  stt/clone có prefix riêng. Clone steps giữ đủ thứ tự7bước, note đúng
  cả3trạng thái. Bộ đếm/0âm lượng/quyền/consent/MIME/giới hạn/Unicode/
  escape/form actions/quote conditions/inputimmutability giữ nguyên.
- AC3: Không ordinary English trong VI hay ngôn ngữ khác lẫn EN/ZH,
  trừ proper names; form.draftNote nguyên vẹn. Không hứa có tệp,
  đang chạy/xong xử lý, giá/tính phí hoặc quyền chưa được chứng minh.
- AC4: Hồi quy liên quan giữ old assertions/BASE/pins/fixtures/leaf;
  input tương thích lịch sử phải được rà và ghi allowlist trước sửa.
  Fixture mới chỉ sở hữu11dòng thực sự đổi, không12dòng.
- AC5: Native thật trên Chrome localhost tài khoản/SQLite tạm,
  VI/EN/ZH×390×844/1440×900; route TTS/saved/clone/STT.
  Tới được nhánh nào đo rõ nhánh đó; không fake DOM/locale/dữ liệu
  hoặc mở backend/provider để ép đủ. Phiếu observer phải pin source,
  giữ auth4POSTallowlist, host cleanup, ảnh/byte/hash/actual POSTreadback.
- AC6: Tester/currentdocs/metadata/provenance/secret/diff trước push,
  một PR/CI exactHEAD và artefact thật; merge đúng tree, phát hành riêng
  Web đúng mergeSHA, đối chiếu sau phát hành và receipt cùngIssue/PR.

## Checklist theo thứ tự

- [x] PR844 tiền đề đã giao363ec327, CI46614298606 có18/456/456
  artefact thật đạt; Web46620932284/mã thực tế/tài nguyên8+8+17khớp.
- [x] Đề xuất chữ được đọc một lượt;12target/11delta/1held đã đo.
- [x] Contract cùngIssue689/comment7307520576, readback6295ký tự đúng
  nguyên spec, source binding trước BUILD.
- [x] Antigravity primaryR1A+R2 ghép nguyên: RED18lỗi chữ/3bảo vệ đạt,
  rồi11dòng nguyên→21ca mới đạt trong lượt kiểm gộp.
- [x] Hồi quy/input lịch sử có giới hạn:634Node/101Python đạt,
  oldguards/pins/fixtures giữ; một finalLF cơ học ở test cũ ghi riêng.
- [x] Native đúng nhánh tới được24ca/78chữ/24PNG,host/source/POSTkhớp;
  9keymới+1giữ native,2keykhácunit-only;khôngfullresponsive/AXclaim.
- [x] Tài liệu/Tester/metadata266/provenance/review.
- [x] PR845/CI46672201919/artefact/merge/Web46679003135/đối chiếu/receipt.

Phiếu test chuẩn bị trước bị ngắt cùng phiên điều phối: handle/PID mất,
filekếtquả0byte,không exit receipt. Chưa có code để chấm; không tính
lỗi worker/OAuth/quyền hay buộc đăng nhập. Giữ cùngSPEC và phát R1A
để tiếp tục, không reset lỗi thật. Antigravity4.0ExtraHigh tác giả mọi
application/test/helper logic; Root chỉ tích hợp/nghiệm thu/Git/VPS.

Provider calls0,wallet mutations0,productiondatawrites0.
Goal ACTIVE; Motion LAST. Không suy bounded evidence thành toàn goal.

## Bằng chứng local đang thực hiện

R1A trả21ca,18lỗi đúng câu cũ,3ca bảo vệ kỳ vọng sai nút lưu bản nháp
STT. AntigravityR2 sửa đúng một block; giữ uploadDisabled nhưng cho lưu
bản nháp an toàn. Root ghép nguyên285dòng không trống, RED thực tế
3đạt/18lỗi/0bỏqua4144.3503ms. Sau11hàng,21ca mới đều đạt.
Toàn lượt kiểm gộp163ca:160đạt/3lỗi/0bỏqua6191.6545ms.
Ba lỗi thuộc test STT cũ thiếu `normalizePath`; chạy bản BASE vật lý
riêng27ca xác nhận24đạt/3lỗi cùngID/cùngReferenceError466.9441ms.
Không suy cả lượt kiểm gộp xanh; cần xử lý đúng prerequisite kiểm thử.
Toàn source ngoài11hàng đảo về BASE LF đúng; source mới SHA256
`72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de`.

Bổ sung prerequisite AC4: Antigravity sửa riêng setup
`tests/voice-stt-form-presentation.test.mjs`, chỉ nạp dependency thật còn
thiếu của `renderWorkspace`; giữ nguyên assertions/BASE/fixture, không
mock renderer hoặc sửa app để làm test đạt. Root phải đo27đạt/0lỗi và
kiểm lại ca mới. Không liên quan chức năng STT/provider thực tế.

## Mốc hồi quy sau nghiệm thu đề xuất

Antigravity sửaSTTsetup đúng1dòng nạp dependency thật;27ca cũ nay đạt.
JSR1/R2 cùngcriterionfail-closed còn sai một vector rawprose comment
trongowner; sau2lượt lỗi thật chuyển CodexSolxhigh đúng1dòng newleaf.
Không đổi test/fixture/oldleaf/counter để làm xanh. Cụm22Node lầncuối
634đạt/0lỗi/0skip53677.3163ms; cụm11Python101đạt97.87s.
Primary21 vẫn đạt. Một test cũ `voice-natural-guidance-history.test.mjs`
được công cụpatch thêm LF cuối; ngoài inputhook và LF này, đối chiếu
nội dung cũ giữ nguyên, không sửa assertions hay pins.
NativeR1A đãreview1lượt, chỉ317>300dòng; AG R2 trả5hunk định dạng,
ghép275dòng. Lầnthậtđầubắtwaitunrelateddraftlisting;AGsửa1hunk,
preparevàlượtthậtsauđạt24ca/78chữ/24PNG,0lỗi/hostexit0/POSTkhớp/
5hashgiữ. Ảnhđãkiểmbyte/hash/xem3đại diện,khôngfullAX/overlayclaim.
