# WebApp — đối chiếu bản đang chạy và phần còn thiếu, 17/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

## Phạm vi và mốc nguồn

Tiếp tục đúng kế hoạch WebApp standalone. Không sửa Bot, SubDub,
route-engine, provider, ví, PayOS, ENV, thông tin đăng nhập hoặc dữ liệu
production. Không dùng một bộ kiểm thử hẹp để đóng toàn bộ yêu cầu.

BASE của lượt tiếp tục: `41166e08aec971593246eb57baab662e437c28c2`.
GitHub main được đọc trực tiếp ngày 17/12; PR #895–#899 đều đã merged.
Main CI `49853374256` và Web-only deploy `49864385536` đều có trạng thái
terminal `success`. Không dispatch lại, không chạy lại pipeline cũ.

Receipt nguồn: Issue #689 comment `7780442625`. Receipt đó báo runtime
SHA và public assets khớp main. Lượt này chưa kiểm SSH/asset parity lại;
không biến receipt cũ thành phép đo mới.

## Kết quả kiểm trực tiếp trong lượt này

Trình duyệt mở `https://app.toanaas.vn/?lang=vi` về `/login`: chưa có
phiên tài khoản để kiểm các khu vực cần đăng nhập.

| Thao tác thật | Quan sát | Giới hạn |
|---|---|---|
| Đăng nhập VI → chọn EN → chọn ZH | Nhãn/trang đổi đúng ngôn ngữ; ZH có `lang=zh-CN` | Không nhập hoặc gửi thông tin đăng nhập |
| Đăng nhập ở 390px | Document scrollWidth=390; input email/password=16px | Không thay kiểm thiết bị iPhone/Safari thật |
| Trang giới thiệu VI | H1 hiện opacity=1 sau chuyển cảnh; không có console error/warning trong tập log đọc | Không chứng minh toàn bộ hiệu năng motion |
| Mở công cụ nội dung → Đăng nhập → Tạo tài khoản → chọn EN | URL giữ `next=%2Fcontent-studio` qua hai màn và đổi ngôn ngữ | Không tạo tài khoản, không xác nhận đăng nhập thành công |
| Đọc nội dung trang giới thiệu | Còn câu giải thích phiên/kiểm quyền/khóa dịch vụ/liên kết đã ký và nút “Xem lại chuyển cảnh” | Đây là lỗi câu chữ khách hàng, không phải lỗi auth/engine |

Các từ ngữ còn sót được khóa vào spec
`LANDING-CUSTOMER-NATURAL-COPY`: 26 khóa × VI/EN/ZH = 78 giá trị.
Giữ nguyên renderer, đường dẫn, hành động, kiểm quyền và motion;
chỉ đổi lời hiển thị. Bản đề xuất Antigravity đã đủ 78 hàng và đã được
áp dụng chính xác trên nhánh riêng: `portal-i18n.js` chỉ đổi78dòng;
đảo delta khớp nguyên bản từng byte. Chưa phát hành, chưa nhận LIVE.

### Cập nhật nghiệm thu cục bộ trong cùng lượt

- Baseline trên checkout mới: Node16/16 và Python3/3 đạt.
- Test mới RED bắt đúng câu chữ cũ ở cả ba locale và nguồn chưa đổi.
  Một lỗi assertion Node được trả Antigravity sửa đúng một dòng;
  ca đó sau sửa đạt1/1, không tính thành lỗi ứng dụng.
- Sau exact transfer: Node19/19 và Python7/7 đạt qua các entry point
  đã đăng ký; không chạy lặp riêng suite đã được import.
- Nhóm phụ thuộc: Node109/109 đạt; Python165 có163đạt/2lỗi.
  Hai lỗi ở helper mới khóa cả tệp/EOL bên ngoài, xung đột với tiêu
  chuẩn giữ byte ngoại vi của chuỗi cũ. Đây là thiếu sót của phiếu điều
  phối, không phải lỗi câu chữ/ứng dụng. Không sửa hai test cũ hoặc
  thay hash để lấy xanh; đã giao amendment chỉ bốn helper/test mới,
  đảo đúng khối LANDING_MESSAGES và giữ byte ngoài khối.
- Ứng dụng localhost thật với DB QA tạm:12tổhợp VI/EN/ZH × sáng/tối
  ×390/1440 hiện đúng câu mở đầu/nhãn xem lại, document.lang đúng,
  không tràn ngang và không còn các cụm kỹ thuật trong danh sách khóa.
  Log console error/warning rỗng. Đã bấm xem lại ở ZH/tối/1440;
  nút còn dùng được và route giữ nguyên.
- Đã xem ảnh VI/sáng/390 và ZH/tối/1440, cuộn tới phần riêng tư/cuối
  trang. Không nhận đây là full WCAG/motion/INP hay signed production.
- Server QA đã dừng đúng PID/port; giữ bằng chứng tạm, không chạm
  dịch vụ production.

Amendment boundary đã được Antigravity trả và exact transfer: helper
chỉ đảo khối LANDING_MESSAGES, giữ byte ngoài khối và stage cũ.
Trên mã cuối, target Node19/19, phụ thuộc Node109/109 và Python9/9
(target7 + hai regression từng thất bại) đều đạt. Hai regression cũng
đã được kiểm trên BASE cùng môi trường,2/2đạt. Không chạy lại163ca
Python trước đó chỉ để cộng tổng; không gọi đây là full165 trên mã cuối.
Ảnh/bằng chứng native được giữ theo hash ứng dụng25fdd0a2, vì amendment
chỉ đổi helper/test, không đổi ứng dụng.

Gate: `LOCAL_FUNCTIONAL_AND_SCOPED_HISTORY_PASS; TESTER_SCOPED_ACCEPTED`.
Review độc lập hoàn tất: `ACCEPTABLE_FOR_PREPUSH_CI_SCOPED_ONLY`,
blocking findings=0. Báo cáo công khai được lược bỏ đường dẫn máy và
thông tin phiên worker tại
`docs/reports/landing-customer-natural-copy-tester-20261218.md`.
Tester kiểm11tệp code/test, ba tài liệu, hash ứng dụng/khối/fixture và
artifact Node109/Python9/nativeJSON; không chạy lặp test hay browser.
Target19 được ghi rõ là Root-reported trong review, không biến thành
một lượt Tester chạy mới.

AC05 đã đạt phần review nguồn/bằng chứng cục bộ, còn CI. AC06 giữ
PARTIAL/unchecked:12trạngthái và một lần replay, không phải mọi liên
kết hay12lần replay. AC07 release/runtime/live vẫn mở. Metadata/
provenance và commit candidate được chốt riêng trước push.

## Báo cáo trước push, 18/12/2026

- Nghiệp vụ hiện tại đã cập nhật tại `TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`;
  không đọc DB production để đo lại số tài khoản/dữ liệu ngoài scope.
- Đối chiếu chức năng tại `TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`.
  `INITIAL_FEATURE_DOC=NOT_FOUND` trong giới hạn10tài liệu đã đọc;
  không tạo danh sách gốc giả hoặc coi contract về sau là tài liệu khởi tạo.
- Nơi làm việc Tester đã có: nhãn/mẫu/case/tracker kế thừa; bổ sung
  LNC-01..05 trong nguồn case và phiên LNC-20261217. Không tạo issue/
  project hàng loạt hoặc đổi số liệu lịch sử của tracker412.
- Ứng dụng giữ nguyên hash LF
  `25fdd0a2501e3a928b60b51e52519d140045f3179a45465b819b46260296f4a1`.
  Chỉ78giátrị; không đổi renderer/routes/auth/backend/CSS/motion.
- Test giữ theo source hash: Node19 target, Node109 phụ thuộc, Python9
  cuối; không cộng nhóm có giao nhau, không nói fullPython165đạt.
  Hai regression helper từng phát sinh đã được sửa bởi Antigravity
  và xác minh đúng hai identity; không ghi chúng thành lỗi BASE.
- Baseline đã đo: Node16/Python3; hai regression cũ2/2đạt trên BASE.
  Bộ kiểm thử mới từng RED đúng copy cũ trước chuyển78giátrị.
- Protected comparators: diff ứng dụng chỉ i18n78/78; không fixture/
  pin cũ đổi; historical consumers và raw inverse đã kiểm. Bot/SubDub/
  engine/provider/ví/PayOS/ENV/dữ liệu production không đổi.
- Server QA tạm đã dừng. `PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0`,
  `PRODUCTION_DATA_WRITES=0`, `ENV_MUTATIONS=0`.
- Chưa có commitcandidate/PR/deploy mới tại lúc viết phần này; không
  dùng HEAD BASE làm định danh bản sửa. Commit và provenance tiếp theo
  phải khóa đúng source hash trên, rồi CI/main/deploy/live riêng.

## Hòa giải acceptance, không thu hẹp tiêu chuẩn

### Phụ lục phát hành 18/12 — PR #900, CI đầu vượt thời gian

Đã push source `e6f12c2f` và provenance `6c17c740`, mở PR #900 draft.
Run `50201469869`: a1/a2/b2SUCCESS, b1 vượt45phút và bị hủy,
Verify/AuthSKIPPED. Không có phát hành mới và không gọi hủy là lỗi
assertion của ứng dụng. Giữ nguyên workflow/bốn shard/172lệnh/45phút.

Cùng spec bổ sung AC-HISTORY-PERFORMANCE, phiếu Antigravity4XHigh R1:
JS helper giữ tối đa hai cặp exactsource/kếtquả thành công nhưng vẫn
đọc/validatefixture trước mọi lookup; thêm ba ca pressure/negative và
một import. Source ứng dụng/fixture/Python/oldassertions giữ nguyên.
Root exact-transfer theo RED→GREEN, không tự sửa logic.

Mã sau memo: targetNode22/22, consumerNode109/109, Python9/9đạt.
Diagnostic current10lần từ465.0648ms→2.8872ms; legacy10lần từ
408.7922ms→49.2086ms. Đây không là bằng chứng CI45phút đã sửa.
Nguyên bài Image trên BASE và candidate cùng chạm180giây diagnostic,
chưa có assertionoutput, nên đối chiếu đóINDETERMINATE.

Root đã đọc delta/helper/ba test, kiểm cache và giữ boundary/tamper
fail-closed; review độc lập trước vẫn đúng phạm vi gốc, không giả nó
đã review memo mới. Chi tiết:
`docs/superpowers/specs/2026-12-18-landing-history-performance-amendment.md`.
Metadata/provenance/newCI6 rồi main/deploy/runtime/live vẫn là gate riêng.

| ID | Phần được giữ | Phần còn cần chứng minh |
|---|---|---|
| C01 | Guard upload và hướng dẫn Clone đã có bằng chứng theo scope | 108 trạng thái/36 ảnh gốc; không thay bằng phép đếm 7 bước |
| C02 | Detail QA/breakpoint 700/701 và các fix label/mobile đã phát hành | Đối chiếu đủ label/focus/16px/từng trạng thái và hồ sơ thật chỉ đọc |
| C03 | Validation một nhánh VI/EN/ZH trong QA | Các nhánh lỗi/lane chưa có mapping; locale thật của phiên |
| C04 | Fix sao chép/lịch sử đã phát hành | Hòa giải 11 thao tác × 3 locale với receipt; 14 HTTP200 không thay UI/output |
| C05 | Các fix epoch/catch/busy đã phát hành | Crosswalk từng race, overlapping action và bằng chứng UI đúng phạm vi |
| C06 | Preset, bản nháp và các race QA đã có | Assertion không-vacuous/đúng route; idle 24h VPS thật vẫn chưa chứng minh |
| C07 | Các bundle Music/generic đã giao | Ma trận signed/product theo AC/role/locale/data-state, không suy từ public smoke |
| C08 | 5b đã giao | Admin AC7 chỉ đọc list → detail → mở/focus/đóng dialog; không submit |
| C09 | Các lỗi contrast đã sửa | Denominator/unsupported colors, keyboard/focus/touch, empty/error/loading và full AX theo hàng |
| C10 | Chrome/emulation giữ đúng giới hạn | Safari/iPhone, VoiceOver/NVDA thực tế chưa có bằng chứng đầy đủ |
| C11 | Thông báo mất mạng đã phát hành | Offline production đang tắt; không đổi ENV để đóng checklist |
| C12 | Các locale bundle đã giao | Câu chữ trang giới thiệu vừa tái hiện; full fixed-copy/dynamic-state/CJK/signed mapping |
| C13 | `state.song` đã sửa qua #896 | Membership/failed-label giữ RECHECK_REQUIRED nếu chưa có disposition; không sửa từ nghi vấn |
| C14 | Receipt/release chain đã có | Nối từng yêu cầu gốc → case → artifact → source → môi trường → disposition |
| Motion 7a | Fix scroll/fallback đã phát hành | Ma trận navigation/focus/draft/role và trace còn thiếu, không nói “hết khựng toàn app” |
| Motion 7b | CLS/LCP/longtask cục bộ theo probe hiện có | ≥3 lượt tương đương, viewport/landscape/mode/trace theo yêu cầu gốc; đo tương tác đúng phương pháp |

### Hiệu chỉnh cách diễn giải bằng chứng

- `inpMs` trong `tests/test_step6_motion_7a_7b.py` hiện đo thời gian
  synthetic hover cộng hai animation frame. Số 34ms trong receipt cũ
  là **proxy**, không phải bằng chứng INP. Không xóa lịch sử và không
  suy ra ứng dụng thất bại INP; cần bổ sung phương pháp đo đúng.
- Bộ audit contrast hiện parse rgb(a), bỏ màu không parse được và không
  mô hình đầy đủ gradient/ảnh nền. `lowCount=0` áp dụng tập kiểm được,
  không đồng nghĩa toàn bộ WCAG/accessibility đã đạt.
- Bốn gate C08/C10/C11/C06-E1 vẫn mở, nhưng không phải danh sách đầy đủ
  mọi acceptance chưa được chứng minh. Các khoảng trống tự xử lý được
  phải giữ nhãn `EVIDENCE_GAP`, không giấu dưới blocker phần cứng.

## Hàng đợi đúng thứ tự

1. Hòa giải các receipt #895–#899 vào checklist hiện có, giữ các fix đã khóa.
2. Khóa lỗi câu chữ trang giới thiệu bằng 78 giá trị, test/historical
   adapter hữu hạn, kiểm tương tác cục bộ và sau phát hành.
3. Hòa giải C01/C04 bằng đúng row gốc, chỉ kiểm các tổ hợp thực sự thiếu.
4. Kiểm C02/C03/C07/C08/C09/C12 bằng phiên/dữ liệu sẵn có theo quyền
   chỉ đọc; ghi rõ gate chưa có phiên, không giả phiên hoặc tạo dữ liệu.
5. Giữ C10/C11/C06-E1 theo điều kiện thực tế; không nâng quyền để đóng.
6. Motion 7a rồi 7b cuối: sửa nhãn bằng chứng, đo đúng matrix/trace;
   chỉ giao sửa animation khi có finding runtime tái hiện rõ.

`WHOLE_GOAL_COMPLETE=false`. `PROVIDER_CALLS=0`.
`WALLET_MUTATIONS=0`. `PRODUCTION_DATA_WRITES=0`.
`ENV_MUTATIONS=0`. Lượt này không deploy/restart production.
