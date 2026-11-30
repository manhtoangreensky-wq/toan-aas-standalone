# Trước phát hành — Nhãn tốc độ đọc đúng ngôn ngữ

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=VOICE-SPEED-PRESET-LOCALE-01
BASE_SHA=c87640a67481b6e3e48ef0e93b90acdee2961933
APPLICATION_CANDIDATE=644fd1c9d73807c9092c525fc5e1363fe921dd4d
APPLICATION_CANDIDATE_TREE=52099156f7958a35f521fbe5c9f1aea52ba79cf2
BRANCH=codex/voice-speed-preset-locale-20261130
TRACKER=Issue689/comment7284086417
PUSH_GATE=LOCAL_CODE_NATIVE_HISTORY_DOCS_READY_METADATA_AND_PROVENANCE_REQUIRED
DEPLOY=NO_NEW_DEPLOY
SIGNED_UI_LIVE=NOT_TESTED
WHOLE_GOAL_COMPLETE=false; ACTIVE, Motion LAST.

## Phạm vi và review nguồn

Ảnh thật tiếng Anh/Trung lộ các lựa chọn tốc độ còn tiếng Việt.
Chín bản dịch `voiceUi.option.speed.*` đã tồn tại; metadata giữ khóa
tương đối `option.speed.*` nhưng bộ hiển thị chung đọc khóa đầy đủ.
Antigravity4.0 Extra High sửa đúng sáu dòng trong nhánh Voice của
`renderFormCard`, chỉ ba khóa hữu hạn trên trường `speed`, tạo object
mới và giữ nguyên nhãn fallback/giá trị/thứ tự.

Đảo đúng đề xuất khớp toàn bộ `portal.js` BASE ngoài sáu dòng thêm.
Không đổi `renderFields`, các helper/chữ ký, metadata gốc, dictionary,
route/action, field/payload, điều kiện quyền, auth/CSRF, draft, API,
backend, Bot/engine/provider/ví/PayOS/ENV hay dữ liệu production.
Khóa đã đủ tiền tố/khóa lạ/object không khóa/tuple/chuỗi/số/preset ngoài
speed đều được giữ. Chỉ bổ sung một lệnh CI chạy bài kiểm mới, không
đổi các job/quyền/lệnh cũ hoặc workflow deploy.

Mọi logic ứng dụng/test/helper mới do Antigravity viết; Root ghép đúng
đề xuất và cập nhật báo cáo theo số đo. Lỗi thiếu nguồn trong phiếu,
oracle đòi đồng bộ ngược không tồn tại, mô tả giới hạn cũ thiếu literal
và lỗi chép thứ tự vài dòng được phân loại riêng là lỗi điều phối;
không tính thành hai lần worker sai hoặc tự mở quyền viết logic.

## Bằng chứng đã đo, không chạy lại nhóm đã đạt

| Nhóm | Kết quả thực tế | Giới hạn |
|---|---|---|
| Bài kiểm mới, mã nguồn thật | BASE9ca:3đạt/6lỗi nhãn → candidate9đạt; nguồn229dòng | Mapper/renderer/helper/dictionary thật; literal độc lập, không mock dịch |
| Nhóm7tệp Voice liên quan | 66ca:63đạt/3lỗi/0skip,exit1,1361.0542ms | Không gọi cả nhóm xanh |
| Đối chứng ba lỗi STT | BASE bất biến27ca:24đạt/3lỗi cùngID/error/frame,exit1,140.2459ms | VMfixture cũ thiếu normalizePath;0lỗi mới trong nhóm so sánh |
| Đối chiếu lịch sử Node | RED60ca:57đạt/3lỗi → recovery71đạt/0lỗi/0skip,exit0,15229.2639ms | Có11pressure mới; không cộng vào9ca ứng dụng |
| Đối chiếu lịch sử Python | RED35ca:33đạt/2lỗi → recovery51đạt/0lỗi,exit0,15.95s | Fixture/pin/kỳ vọng cũ giữ; không cộng vào66ca ứng dụng |
| Giao diện thật | VI/EN/ZH×tts/saved=6góc nhìn/6tương tác/6PNG đạt;3hostSTOP0 | Chrome localhost390×844 sáng/giảm chuyển động, không fullAX/contrast/device/Safari/production/motion |

Sáu góc nhìn kiểm profile/dictionary/HTML lang cùng người dùng thật
trong DB tạm, ba giá trị/thứ tự, ARIA/khóa, một ô tốc độ gửi, chọn0,85
đưa vào số và nhập1,2 giữ hành vi một chiều cũ. Mỗi lượt chỉ ba POST
tài khoản tạm: register/login/locale, mỗi loại1; không Save/quote/confirm.
Không page/console/unexpected/hostblock;5hash nguồn/HEAD/tree giữ.
Sáu PNG đã kiểm chữ ký/bytes/hash; ba ảnh đại diện đã xem.
Biên nhận `VSP-NATIVE-SIX-20261130` cùng Issue689.

Sáu AC Lưu/mở lại SDFL và bản PR840 đã triển khai giữ nguyên bằng
chứng riêng. Đợt này không lặp SDFL6, app72, history380/283 hoặc CI456
cũ để tăng số đếm. Thao tác trên tài khoản production chưa chạy.

## Tài liệu vận hành, chức năng gốc và Tester

Tài liệu hiện tại cập nhật qua đề xuất Antigravity và báo cáo số đo:
`TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`,
`TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`, plan/checklist mẹ,
spec auth, spec SDFL, spec VSP và phiên Tester VSP. Toàn bộ lịch sử
gốc giữ nguyên ngoài prefix được phép; các mốc pending cũ không còn
được dùng làm trạng thái hiện tại khi checkpoint mới đã có bằng chứng.

INITIAL_FEATURE_DOC=docs/superpowers/specs/2026-10-18-r218-02-03-voice-music-controls.md
Chức năng gốc liên quan VO-04 quy định speed number+presets0,1–2,0×,
default1,0; mục VO-03/04/05 yêu cầu nhãn preset theo locale cả trong
accessibility tree. Kết quả mới sửa đúng khoảng trống ở yêu cầu đó.
Không dùng source/ảnh cũ có dữ liệu mẫu để nhận wholelocale hoặc LIVE.
Nguồn rộng hơn `2026-10-16-r217-05-voice-lane.md` vẫn giữ
SOURCE_GREEN_RUNTIME_OPEN cho preview/clone/output/guarded contracts.
Đối chiếu cụ thể trong tài liệu chức năng gốc-hiện tại; không bịa một
master feature list mới hoặc sửa lại lịch sử yêu cầu.

TESTER_PROJECT_ID=VSP-TESTER-20261130
TESTER_PROJECT_STATUS=READY_SOURCE_NATIVE_HISTORY_PASS_METADATA_DELIVERY_PENDING
TESTER_MANIFEST=KIEM-THU/PHIEN-VOICE-SPEED-PRESET-LOCALE-20261130.md
CASE_IDS=VSP-CAPTIONS,VSP-PROTECTED,VSP-BASELINE,VSP-NATIVE,VSP-HISTORY,VSP-DELIVERY
Mẫu case/bug, danh sách case48 và hướng dẫn Tester hiện có được giữ.
Không tạo tracker/PR rỗng hoặc tự mở OAuth quyền Projects.

## Chốt còn phải qua trước push/phát hành

Metadata phải đo lại danh sách hữu hạn, giữ214đường cũ và bổ sung đúng
10đường mới; kiểm riêng phải thực sự exit0 trước push. Công cụ metadata
do Antigravity đề xuất, Root review trước khi chạy. Sau source commit,
refresh/verify Web-only provenance bằng công cụ đã có; non-Web preflight,
bot_inventory và parity_gap phải giữ nguyên. Kết quả cuối được đăng
cùng Issue/PR, không sửa số đo trong báo cáo để suy ra một gate chưa chạy.

Sau đó chỉ một PR cùng nhánh → CI đúng HEAD/artefact ảnh thực →
merge đúng cây nguồn đã kiểm → Web-only deploy đúng SHA → đối chiếu
runtime/nguồn/dịch vụ/health/tài nguyên → biên nhận đọc lại chính xác.
Không báo xong từ merge/deploy/HTTP200; goal và signed-production còn mở.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
