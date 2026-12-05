# Hồ sơ giọng và lời thoại — lời nhắn thao tác

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=VOICE-STUDIO-ACTION-FEEDBACK-06D2
BASE_SHA=28f3f346046bcf038932d024758581d7c5c43c0d
BRANCH=codex/voice-action-feedback-20261204
TRACKER=Issue689/comment7402395372
STATUS=LOCAL_BEHAVIOR_VERIFIED_RELEASE_GATES_OPEN

## Receipt phát hành cuối — 05/12/2026

Các mục local/cổng mở phía dưới giữ làm lịch sử. Đợt đã giao bằngPR866,
testedHEAD3c618abaec9723cf9048d85091a04096c0e6cc00,merge/runtime
f641378bb6b143866d5bba6f7e8cfe0b549abc68. Mergedtree
de5335f9fdbbea3d697cbd7da91a035b39938aa3khớpchínhxáctestedtree.
CI47467945883SUCCESS4jobs;18pages/456recordđạt,456PNGhashkhớp,
Pillowverify+loadđủ474ảnhcurrent/0lỗi;khôngdùng96legacy.
Artifacts15911872920/15912415432. Webdeploy47472052713SUCCESS1m5s,
completed03:14:54UTC. Runtime/source10hash/clean/healthđạt,
Web/Bot/nginxactive/running;Bot/nginxPIDkhôngđổi,chỉWebrestart.
Public8direct+8versioned+17cache-resourcekhớpsource,0lỗi.

SignedVI4/4(light/dark×390/1280):listempty/create-panelmởđược,
13textfields16pxmobile/15desktop,nooverflow;Tabtên→loạihồsơ,
outline2,4pxsolid,console0. Khôngsubmitproduction. Tabđóng/viewportreset.
EN/ZHsignedLIVEvàdetail/allwritefeedbackLIVEgiữmởvìprofileVI/noactual
profiles;khôngđổiprofileproductionhoặctạorecordđểépđóng.
LocalnativeVI/EN/ZH/SQLitevàhandler13brancheslàbằngchứngriêng.
Profilelocaleưu tiênquerylangtrongphầnđãđăngnhậplàcontracthiệnhành,
khôngphảilỗimớichỉvì?lang=enhiệnVItrêntàikhoảnVI.

ReceiptIssue689/comment7402395372readbackEXACT16144chars,
PR866/comment7431074154EXACT4677chars. PROVIDER_CALLS=0;
WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0.
STATUS_CURRENT=DEPLOYED_SCOPED_VI_LIVE_PASS;
EN_ZH_AND_DETAIL_LIVE_OPEN;WHOLE_GOAL_COMPLETE=false.

## Thay đổi người dùng nhìn thấy

44 thông báo cố định về hồ sơ giọng và lời thoại được viết tự nhiên
theo tiếng Việt, Anh, Trung. Các từ nội bộ như revision, receipt,
Web-native không còn xuất hiện trong những thông báo thuộc phạm vi
này. Thông báo chưa xác nhận lưu hướng người dùng tải lại để kiểm
tra, không khẳng định đã lưu hoặc khuyên gửi lại một cách mù quáng.

Ứng dụng chỉ đổi `integration.js` và `portal-i18n.js`: 12 record đã
duyệt, gồm map hữu hạn và các điểm hiển thị chữ; 44 khóa/132 giá trị
được đối chiếu với bảng chữ đích độc lập. Quyền, dữ liệu gửi đi, thứ
tự thao tác, giới hạn, chống bấm lặp và điều kiện an toàn không đổi.
Không dịch nội dung tự nhập, tên riêng hoặc thông báo tùy ý không
khớp chính xác với danh sách đã duyệt.

## Bằng chứng tại local

| Cổng | Kết quả đo được |
|---|---|
| Test trước khi áp ứng dụng | 10 test: 1 đạt, 9 thất bại đúng lời cũ/thiếu khóa; không lỗi dựng môi trường |
| Ứng dụng vật lý | Hai tệp bằng chính xác Git BASE cộng 12 record đóng băng |
| Node mới, sau sửa kỳ vọng test | 18 đạt, 0 lỗi; 2283,129 ms |
| Python lịch sử mới | 7 đạt, 0 lỗi; 6,80 s |
| Python biểu mẫu + lịch sử mới | 14 đạt, 0 lỗi; 47,03 s |
| Nhóm Node liên quan ngày 05/12 | 122 bài: 121 đạt trong sandbox; 1 ca tệp tạm đạt khi chạy host, tổng đối chiếu 122/122 |
| Nhóm Python cũ ngày 05/12 | 76 đạt, 0 lỗi; 176,64 s; gồm 26 ca cue sau giữ đúng loại lỗi |
| Kiểm cú pháp | integration, i18n và hai tệp runtime-test mới exit 0 |

Không cộng các nhóm có phần giao nhau thành tổng test duy nhất.
Hai reader/importguard bổ sung đã đối chiếu byte cùng chuỗi proposal:
7tệp hook/CI khớp chính xác; không thay các assertion/hash/BASE cũ.
286đườngdẫn metadata đã đo lại,5hàng thay đổi đúng tệp hiện hành.
NhãnTester22tên vàIssue689OPENđã đọc lại; hai mẫuissue sẵn có được giữ.

### Review cuối — hai điểm giữ cổng phát hành mở

Review độc lập không có Critical, có hai Important trong bộ lịch sử:
raw hash chưa chấp nhận CRLF checkoutWindows và prefilter bỏ lọt dòng
đổi hẳn khóa nhưng giữ đủ ba giá trị dịch mới. Probe độc lập đã tái hiện
missing-exception ởJS và identity sai ởPython; không phải lỗi ứng dụng.
FixtureLF39052bytekhớpSHA; bảnCRLFtổnghợp39197bytechỉkhớp sau
canonicalLF. Fixture gốc không thay đổi.

Hai phiếu Antigravity đã sửa đúng bốn tệp kiểm lịch sử mới, giữ app
và checksumLF. Contract cũng phân biệt rõ: dùng lại một/hai câu thông
dụng không phải tín hiệu mới; trùng đủ ba bản dịch đã duyệt là tín hiệu
owned kể cả khóa đổi hoàn toàn. Kỳ vọng genericpositive cũ dùng cả ba
giá trị mâu thuẫn với điều này đã được ghi phụ lục trước sửa.
Review cuối sau sửa: không còn Critical/Important/Minor; bốn tệp
history nằm trong giới hạn JS238/240 + JS277/280 + Py240/240 +
Py254/260. Bộ kiểm lịch sử riêng JS8/Py8 đã đạt. Cổng CI/merge/deploy/
LIVE vẫn chưa chạy, nên chưa gọi là đã phát hành.
Hai lỗi của bộ kiểm thử R1/R2 được giữ trong nhật ký; chỉ sau hai
lượt sai cùng tiêu chí mới chỉnh trực tiếp đúng kỳ vọng sai. Không
sửa ứng dụng để làm xanh test. Lỗi thiếu đoạn nguồn của người giao
việc được ghi riêng, không tính thành lỗi worker.

## Kiểm giao diện và chức năng thật với dữ liệu tạm

Kiểm trên ứng dụng thật dùng SQLite và tài khoản tạm riêng; chặn
mạng ngoài, provider và thanh toán. Không ghi dữ liệu production.

- Tạo một hồ sơ rồi mở lại đúng tên, cách thể hiện, ngữ cảnh.
- Tạo ba lời thoại khi ngôn ngữ giao diện lần lượt là VI, EN, ZH.
  Mở lại thấy đúng nội dung đã nhập.
- Lời nhắn lưu quan sát được: “Đã tạo lời thoại.”, “Script created.”,
  “已创建台词。”.
- TikTok, Facebook và chữ “media studio” trong nội dung tự nhập giữ
  nguyên; không nhầm nội dung của khách thành nhãn giao diện.
- 12 tổ hợp VI/EN/ZH × sáng/tối × 390/1280 px đều không tràn ngang.
  Ô nhập 16 px trên điện thoại, 15 px trên máy tính.
- Viền focus solid đã quan sát ở 10 tổ hợp; hai lượt đo còn lại lấy
  sau bấm công tắc theme nên không dùng làm bằng chứng focus.
- Ảnh đã xem cho VI sáng/mobile, EN tối/mobile và ZH tối/desktop;
  không suy rộng thành đo tương phản của mọi thành phần.
- Console error/warn của tab kiểm trống sau thao tác. Đã đóng tab
  kiểm, trả viewport mặc định và dừng đúng server tạm.

Không nhận đã kiểm 13 thao tác ghi bằng browser: môi trường tạm chỉ
cho tạo/đọc hồ sơ và lời thoại; các nhánh cập nhật/lưu trữ/khôi phục/
sao chép được kiểm bằng handler thật với transport cô lập và so BASE.
Đây không phải kiểm tạo âm thanh, provider, Bot hoặc LIVE production.

## Ba phần trước push

1. Vận hành: `TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`.
2. Đối chiếu chức năng gốc:
   `TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`, nguồn
   `docs/migration/VOICE_STUDIO_CONTRACT.md`.
3. Phiên Tester riêng:
   `KIEM-THU/PHIEN-VOICE-ACTION-FEEDBACK-20261205.md`.
   Dùng cùng Issue689, không tạo bảng hoặc Issue cạnh tranh.

Review cuối, metadata đo lại, provenance, commit/push/PR, CI bốn job,
ảnh hiện hành, merge, Web-only deploy, runtime và LIVE còn là các
cổng riêng. Không dùng kết quả local để đánh dấu đã phát hành.

## Hòa giải với main trước phát hành

PR866 HEAD đầu `011d552b` có run47463984600 đang kiểm chính HEAD đó.
Main đã thêm PR863/864/865 tại519f7778, nên PR hiện xung đột ở hai
tài liệu và ba tệp metadata/provenance. Đã giữ đủ hai phần tài liệu;
so main, hai tệp chỉ thêm27/22dòng, không xóa nội dung.
17đườngdẫn upstream ngoài metadata/tài liệu được đối chiếu nguyên
byteLF với main; không sửa source SubDub của chat riêng.

Ứng dụng06D2vàbộtest riêng giữ nguyên khi gộp;18test mới đạt lại sau
hòa giải3582,4957ms.286metadata rows được đo lại;chỉ3hàng khác vì
nguồn case và hai tài liệu cập nhật. Provenance phải refresh trên commit
gộp sạch. CIHEADcũkhôngđại diện bản gộp; merge/deploy phải chờ CI đúng
HEADcuốivàtoànbộcổngảnh/runtime/LIVE. Không tạoPRthứhai.

PROVIDER_CALLS=0
WALLET_MUTATIONS=0
PRODUCTION_DATA_MUTATIONS=0
DEPLOY=NO
LIVE_PASS=NOT_TESTED
WHOLE_GOAL_COMPLETE=false
