# Phiên kiểm thử — hướng dẫn biểu mẫu và các bước thêm giọng

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=`VOICE-NATURAL-STEPS-03`, cùng Issue #689.
BASE=`363ec327e1fd409cd43576add658b52acb5da5c5`.
Nhánh `codex/voice-natural-steps-20261201`.
Nguồn ứng dụng SHA256
`72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de`.
Trạng thái `LOCAL_SOURCE_HISTORY_NATIVE_PASS_RELEASE_PENDING`.
Sourcecheckpoint `fbb8f62af16f3c2633f71ae28365171135c801e0`,
tree `610bebeedc610a695f00aaae91c90e410f04cdbf`.
Nativeđạt có giới hạn;CI/merge/deploy mới chưa có.

| Case | Mức | Điều kiện đạt | Bằng chứng hiện tại |
|---|---|---|---|
| VNS-COPY | vừa |11câu/33giá trị VI/EN/ZH tự nhiên,1hàng draftNote giữ | Primary21đạt sau18lỗi chữ |
| VNS-GUARDS | nặng |Giữ quyền/nút/consent/MIME/zero/count/Unicode/escape/quote |3ca bảo vệ và các rawVoice test đạt |
| VNS-HISTORY | nặng |Leaf11hàng riêng,10inputhooks,không sửa oldassertions/pins |Node634/Python101đạt trong phạm vi đã liệt kê |
| VNS-STT-SETUP | vừa |Bộ kiểm STT dùng dependency thật, giữ27assertions |Antigravity1dòng,27đạt;3lỗi nền cũ đã khóa |
| VNS-NATIVE | nặng |VI/EN/ZH×2size×4route, chữ thật/tương tác, không ép dịch vụ |24ca/78quan sát/24ảnhđạt,9keymới+1giữ |
| VNS-EVIDENCE | nặng |Ảnh thật/hash,0lỗi/tràn/extraPOST,host/source/POSTkhớp |24PNGsignature/byte/hashđãkiểm,3ảnhđại diệnđãxem,hostexit0 |
| VNS-PROTECTED | nặng |Ngoài11hàng app đúngBASE,provider/ví/data0 |Đã đo đảo toànsourceLF exact |
| VNS-DELIVERY | nặng |Tài liệu/metadata/provenance/CIartefact/merge/Webdeploy/receipt |Chưa đạt, không nhầmPR844 |

## Phạm vi kiểm thật

Chrome localhost với tài khoản/SQLite tạm, mobile390×844 và
desktop1440×900. TTS/saved draft-only: đọc subtitle/footer/count note;
gõ nội dung và kiểm bộ đếm, không gửi form. Clone: mở details native,
giữ7bước và lời điều kiện; STT: no-flowwaiting thực, không file giả.
Chín key thay đổi dự kiến tới được; form.guarded/processingNote
giữ UNIT_ONLY_NOT_NATIVE nếu execution không mở, không ép bật dịch vụ.

Chỉ bốn POST auth được phép ở host tạm: register/login/logout/
interface-locale; phải đối chiếu counter giữa Node và host đã dừng.
Không mẫu/tạo giọng/báo giá/provider/ví/PayOS/dữ liệu thật.
Không fake DOM/locale/voices/flow/output/manual mount.

## Kiểm local đã đo

- Primary raw21đạt0lỗi0skip5436.8503ms; RED3đạt18lỗi4144.3503ms.
-22tệpNode634đạt0lỗi0skip53677.3163ms. Lượt trước633/634
  bắt lỗi comment prose mới không kích hoạt sourceguard.
-11tệpPython101đạt0lỗi97.87s; không rerun sau sửa JS-only.
-AntigravityJS R1/R2 cùngfail-closedcriterion chưa đạt; escalation
  CodexSolxhigh sửa đúng1dòng leaf mới, không nới test/fixture/counter.
-Native R1A317dòng vượt300, trả AntigravityR2 chỉ định dạng, chưa
  cài/chạy tại checkpoint banđầu. R2ghép275dòng/5hunk nguyên;
  lần chạy1bắt công cụ chờ draftlisting khôngđọcởVoice,khônglỗiapp.
  Antigravity sửa1hunk routewait; preparevàlượtthật sauđóđạt.
  Quota transport cũ không tính là lỗi thực thi code.
-Native24cađềuattempt1,lượtđạt0failurescreens/attemptscreens;
  0console/pageerror/requestngoàiphạmvi/hostblock/overflowngang.
  Source5hash/HEAD/treegiữ;POSTregister1/login3/locale2/logout0/khác0
  khớpNodevàhostđãSTOPexit0. KhôngproductPOST hoặcprovider.
-Ảnhcropkhôngphảibằngchứngmọivùngkhôngbịthanhcốđịnhcheởmọivịtrí
  cuộn; không dùngbộnàyđểđóngtoànresponsive/AX/motion.

Không chứng minh toàn suite/full auth/race/account switch/thiết bị/
Safari/AX/offline/motion/provideroutput/signed-production hoặc fullgoal.
Giữ riêng deliverygate; metadata/prepush còn mở. Dùng lại Issue/nhãn/
mẫu có sẵn, không tạo Issue/Project/PRtrống.
