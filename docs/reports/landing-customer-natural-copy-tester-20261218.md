# Tester — lời trang giới thiệu, bản công khai 18/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

Kết luận độc lập: `ACCEPTABLE_FOR_PREPUSH_CI_SCOPED_ONLY`.
Blocking findings: **0**. Không phải nghiệm thu CI, phát hành, live hay
hoàn tất toàn goal. Bản này tổng hợp báo cáo Tester đã hoàn tất ngày
17/12; loại đường dẫn máy và thông tin phiên worker, không mở review mới.

## Định danh và phạm vi

- BASE/HEAD lúc review: `41166e08aec971593246eb57baab662e437c28c2`.
  Candidate khi review là dirty diff, không nằm trong HEAD BASE.
- Ứng dụng chỉ đổi `static/portal/portal-i18n.js`:78thêm/78xóa,
  26giátrị×3locale. Không renderer/URL/handler/auth/backend/CSS/motion.
- Đọc11tệp ứng dụng/test/fixture, ba tài liệu project và MAP do Root
  cung cấp. Không Git mutation, chạy test/browser/network hoặc production.

Các hash được Tester tự tính từ bytes CRLF→LF:

| Đối tượng | SHA-256 |
|---|---|
| Toàn tệp ứng dụng | `25fdd0a2501e3a928b60b51e52519d140045f3179a45465b819b46260296f4a1` |
| Khối LANDING_MESSAGES | `e9b3b0969a10db7bd7d534b73ca7cc5fa02908a8e7dee36cba973285ae7515d8` |
| Fixture78hàng | `614df7a77772c500a6c7f77b15c41bdf7b58da959f84d4efd07a71069be3c79c` |

## Review nguồn

- Đủ78OLD/NEW, giữ92landingkeys mỗi locale; VI khớp đặc tả, EN/ZH
  cùng nghĩa. Không thấy lời kỹ thuật hoặc cam kết xử lý/chi phí/kết
  quả vượt bằng chứng trong phạm vi26khóa.
- Current-source tests đọc nguồn vật lý và khóa full-file SHA/dictionary;
  không qua inverse để tạo GREEN.
- Helper JS/Py chỉ đảo khối LANDING_MESSAGES đã khóa row/order/locale/
  hash/EOL. Prefix/suffix và các stage lịch sử giữ nguyên byte.
- Negative controls có partial/duplicate/mutation/wrong-locale/order,
  nonallowlisted landing keys, EOL và fixture tamper/cache bypass.
- Hai hook Step6, projection lịch sử được đặt tên rõ và hai import
  đăng ký suite hẹp; không sửa old fixture/hash/BASE/assertion/workflow.
- Boundary amendment giải quyết xung đột spec của Root, không phải
  worker sửa sai ứng dụng. Không có direct application repair của Root.

## Bằng chứng đã đọc, không thực thi lại

| Artifact/nguồn | Quan sát | Giới hạn |
|---|---|---|
| Consumer Node TAP | 109tests,109pass,0fail/skip/cancel | Tester đọc log, không chạy mới |
| Python XML cuối | 9tests,0errors/failures/skips | Target7 và hai regression, không full165 |
| Native JSON | 12publicstates, console error/warning rỗng; một replay ZH/tối/1440 | Quan sát Root, localhost thật cô lập; không signed/production |
| Target Node19 | Root báo19/19 | Tester không mở TAP này do giới hạn số artifact |
| BASE/RED | Root báo Node16/Python3; REDcopy đúng; hai regression2/2đạtBASE | Không tự nhận Tester xem toàn bộ log RED |

BroaderPython trước boundary là163PASS/2FAIL. Hai lỗi helper mới sau
correction đều đạt trong final9; không nói “165/165trên helper cuối”.
Không cộng các nhóm chồng lặp thành tổng độ phủ.

## Disposition acceptance

| AC | Kết luận |
|---|---|
| AC01 | SOURCE_ACCEPTABLE |
| AC02 | SCOPED_COPY_REVIEW_ACCEPTABLE |
| AC03 | CURRENT_SOURCE_GATE_ACCEPTABLE |
| AC04 | HISTORICAL_BOUNDARY_ACCEPTABLE |
| AC05 | INDEPENDENT_SOURCE_REVIEW_ACCEPTABLE; CI_PENDING |
| AC06 | ROOT_OBSERVED_LOCAL_PARTIAL; giữ unchecked |
| AC07 | OPEN; cần commit/PR/CI/merge/deploy/runtime/live riêng |

AC04 reject thay đổi ngoài allowlist **bên trong** ownedblock; byte
ngoại vi/stage khác được giữ, physical-current tests khóa cả tệp.
AC06 không có exportedPNG/Tester visual/all-link/12replay proof.
Không nhận WCAG/Safari/INP/fullmotion hoặc whole-goal PASS.

Root được tiếp tục metadata/provenance/prepush/CI cho đúng source hash
đã review. Docs/metadata không làm phát sinh nhu cầu chạy lại native.
Nếu source/helper/test đổi, cần review đúng delta phát sinh.

`PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0`.
`ENV_MUTATIONS=0; DEPLOY=NO; LIVE_PASS=NOT_TESTED`.
`LESSON_CANDIDATE=NONE; AUTO_PROMOTION=OFF`.

## Root delta-review sau timeout PRCI, không sửa kết luận Tester gốc

Run50201469869 bị hủy do b1vượt45phút. Antigravity4XHigh R1 đề xuất
memo hai kết quả thành công trong JS helper và ba test mới; ứng dụng/
Python/fixture/oldassertions/CIcommands giữ nguyên. Root exact-transfer,
không directlogicrepair; target22/22,consumer109/109,Python9/9đạt.

Root đọc đủ bốn record và tệp mới: loadCompiled trước lookup, key exact
string+compiledidentity, tối đa2entry, khôngcachelỗi; negative/fixture
tamper sau warm vẫn chạy và foreignbytes giữ nguyên. RED hai ca bắt
đúng chi phí hash lặp trước helper, một ca tamper vốn đạt. Root review
độc lập với Builder cho delta mới, **không phải** Tester gốc đã đọc
memo hoặc một lượt visual/CI/live mới. CI budget còn chờ chứng minh.
