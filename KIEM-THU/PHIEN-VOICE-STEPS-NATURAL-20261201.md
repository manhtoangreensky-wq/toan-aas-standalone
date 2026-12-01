# Phiên kiểm thử — hướng dẫn biểu mẫu và các bước thêm giọng

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=`VOICE-NATURAL-STEPS-03`, cùng Issue #689.
BASE=`363ec327e1fd409cd43576add658b52acb5da5c5`.
Nhánh `codex/voice-natural-steps-20261201`.
Nguồn ứng dụng SHA256
`72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de`.
Trạng thái `CI1_FAILED_NOOP_IDENTITY_FIXED_LOCAL_CI2_PENDING`.
Sourcecheckpoint `fbb8f62af16f3c2633f71ae28365171135c801e0`,
tree `610bebeedc610a695f00aaae91c90e410f04cdbf`.
Nativeđạt có giới hạn; PR845 đã mở, CI đầu thất bại đã sửa local;
CI mới/merge/deploy còn mở.

| Case | Mức | Điều kiện đạt | Bằng chứng hiện tại |
|---|---|---|---|
| VNS-COPY | vừa |11câu/33giá trị VI/EN/ZH tự nhiên,1hàng draftNote giữ | Primary21đạt sau18lỗi chữ |
| VNS-GUARDS | nặng |Giữ quyền/nút/consent/MIME/zero/count/Unicode/escape/quote |3ca bảo vệ và các rawVoice test đạt |
| VNS-HISTORY | nặng |Leaf11hàng riêng,10inputhooks,không sửa oldassertions/pins |Node634/Python101 ởcheckpoint cũ; bổ sungPython106đạt sau lỗi identity |
| VNS-STT-SETUP | vừa |Bộ kiểm STT dùng dependency thật, giữ27assertions |Antigravity1dòng,27đạt;3lỗi nền cũ đã khóa |
| VNS-NATIVE | nặng |VI/EN/ZH×2size×4route, chữ thật/tương tác, không ép dịch vụ |24ca/78quan sát/24ảnhđạt,9keymới+1giữ |
| VNS-EVIDENCE | nặng |Ảnh thật/hash,0lỗi/tràn/extraPOST,host/source/POSTkhớp |24PNGsignature/byte/hashđãkiểm,3ảnhđại diệnđãxem,hostexit0 |
| VNS-PROTECTED | nặng |Ngoài11hàng app đúngBASE,provider/ví/data0 |Đã đo đảo toànsourceLF exact |
| VNS-DELIVERY | nặng |Tài liệu/metadata/provenance/CIartefact/merge/Webdeploy/receipt |PR845;CI46664462789fail, bản sửalocal đạt106, chờCI mới |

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

## Bổ sung CI no-op identity

Public main đã có bản Subdub d1e8d017; nhánh Voice ghép đúng phần đó,
giữ12tệp upstream/27tệp feature ngoài4đườngdẫn giao nhau. Nămhash
nguồn vật lý của native vẫn giữ. Không suy số đo cũ thành CI cây mới.

CI46664462789 tại HEADf588bdd6:13m04s/failure; FBC Python cũ
`test_python_leaf_restores_exact_frozen_base_and_is_idempotent`
không đạt `project(BASE,FILE) is BASE`,1fail/21pass11.07s.
Local tái hiện1fail/21pass34.95s. Không sửa testFBC hoặc nới assertion.

Antigravity ExtraHigh hai phiên độc lập trả helper1dòng và test158dòng
khôngtrống; Root ghép exact. Test mới
`tests/test_voice_steps_noop_identity.py` RED5fail/3pass5.57s;
sau sửahelper,8tệpPython gồm FBC/Steps/Library/VNG/document/customer/
gallery và testmới đạt106/106trong70.22s,exit0. Giữ max2memo,
type/fileguard và mọi pin/owner/EOL/oldassertion.
Test ngoại lệ có kiểm lặpraise/bound; riêng size không chứng minh toàn
nội dungcache bất biến. Controlflow helper giữ throw trước insertion,
không dùng số đo này để nhận đã pressure mọi thay đổi memo có thể có.

Không chạy lại Node/native không đổi; toàn ứng dụng giữ hash đã nêu.
Đây là sửa đúng criterion Python mới, không cộng vào lịch sử Sol JS.
Vẫn cần metadata/provenance/CI exactHEAD mới và artefactthật trướcmerge.
