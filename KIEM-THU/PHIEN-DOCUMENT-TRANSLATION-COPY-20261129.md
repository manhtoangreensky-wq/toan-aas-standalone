# Phiên kiểm Dịch tài liệu — DOCUMENT-TRANSLATION-COPY-20261129

Trạng thái: đã khép kiểm tại máy, đang chuẩn bị phát hành; chưa deploy.
Issue duy nhất: #689/comment `7251412063`.
BASE: `70a8fe9fd96005e034e5923588ddc6f63961340a`.
Nhánh: `codex/customer-workspace-wording-20261129`.
HEAD phát hành: chưa có. Không dùng báo cáo này thay kết quả kiểm trên kho.

## Chỗ làm việc riêng cho người kiểm

ID phiên: `DOCUMENT-TRANSLATION-COPY-20261129`.
Phạm vi: `/documents/translate`, VI/EN/ZH, sáng/tối, 390/1440.
Spec: `docs/superpowers/specs/2026-11-29-document-translation-customer-wording.md`.
Nguồn case: mục cùng tên trong `KIEM-THU/DANH-SACH-CASE.md`.
Mẫu báo lỗi và nhãn dùng bộ sẵn có; không tạo thêm loạt Issue/Project.
Người viết ứng dụng: Antigravity; Root ghép cơ học và kiểm độc lập.
Nơi bằng chứng cục bộ: thư mục artefact của phiên Codex hiện tại;
các file chính liệt kê ở sổ dưới. Khi phát hành phải ghim bản nguồn thật,
ghi ID/link kiểm trên kho và biên nhận vào cùng Issue.

## Sổ bằng chứng

| Gate | Bằng chứng | Kết quả |
|---|---|---|
| READ | `generic-workspace-current-baseline-nov29.json` | Ba màn mặc định còn lời triển khai |
| RED | `document-translation-wording-red-nov29.log` | 106 bài: 12 đạt, 94 fail đúng lời/khóa thiếu; không lỗi fixture |
| Phiếu | `document-translation-wording-queue-nov29.json` | Ba R1 BLOCKED vì Root thiếu ngữ cảnh; không edit |
| R1A | `document-translation-candidate-r1a/primary.log` | 103 đạt, ba EN tracking fail từ Job |
| R2 lời | `document-translation-candidate-r2/affected-only.log` | Chỉ ba bài sai được chạy lại: 3/3 đạt |
| Ledger lời | 103 + 3 bài riêng biệt | 106/106, 158 khóa, 18 record JS; đã ghép đúng hash |
| Browser trước sửa hiển thị | `document-translation-layout-diagnostic-HskWpd/summary.json` | 15px ở BASE và ứng viên; chữ sáng nhạt trên trắng; cột trống 348,406px |
| DOC-READABILITY | `document-translation-candidate-r3/readability-acceptance.json` | Hai record đúng: lớp trang + append bốn rule; không sửa logic |
| Browser cuối | `document-translation-browser-4ZA5eX/summary.json` | 72/72 màn,24ảnh;16px;min5,522:1;0tràn/cột trống/lỗi/kết nối ngoài |
| Node liên quan | Impact/recovery logs cùng ngày |195giữ đạt+2dictionary+21case từ hai file trước lỗi nạp=218uniquePASS |
| History mới | Pressure/review logs cùng ngày |50uniqueNode;31Python;review đã khép một Important về partial epoch |
| Python liên quan | Impact/baseline/recovery XML cùng ngày |80PASS;15staticFAIL cùng15ID ởBASE,0mới;oldleaf2PASSgiữ+2recoveryPASS |
| Ghép ứng dụng | `document-translation-integration-nov29.json` | Ba file đúng LFhash nguồn đã kiểm;Root không tự viết logic |
| Review độc lập | `document_translation_final_review` |Ứng dụng không finding;history Important đã sửa RED→GREEN,leafPython không finding |
| Đóng gói/phát hành | PR827,HEADf2f7f693/run46235552030 |CI1fail một oldreader source;đang khép,merge/deploy/runtime/receipt mở |

## Các kiểm tra phải giữ

- Nguồn thô mặc định:
  `node --test tests/document-translation-customer-wording.test.mjs`.
  Chỉ lúc kiểm đề xuất trước ghép mới đặt rõ thư mục nguồn ứng viên trong
  biến môi trường riêng của tiến trình test; không biến đổi đầu ra renderer.
- So với BASE: mọi controls, tên/giá trị/giới hạn, loại tệp, lệnh Telegram,
  liên kết, điều kiện bật/tắt, dữ liệu, chuỗi khách và dấu thoát giữ nguyên.
- Nội dung lồng nhau, boolean/rỗng, nguồn/lý do/thông báo lạ và mã theo dõi
  hợp lệ/thiếu/sai không bị đổi dữ liệu hoặc ghép mã phỏng đoán.
- Voice/Image/Music/Video: 12 màn bảo vệ giữ HTML/context nguyên vẹn.
- Browser thật qua HTTP: cỡ chữ ô nhập >=16px, nhãn/trợ giúp >=4,5:1,
  không cột trống/tràn, gõ/chọn/Tab giữ nội dung, trường khóa vẫn khóa.
- Không gửi tệp hay xác nhận yêu cầu; không provider/ví/PayOS; không tài
  khoản hay dữ liệu thật. Kiểm bộ dựng không phải signed-production PASS.

## Điều kiện mở phát hành

Chỉ mở khi tất cả gate local có bằng chứng; source review và tài liệu
vận hành/đối chiếu gốc đã xong, đầu vào lịch sử của reader cũ chỉ bổ sung
khi có fail thật. Một nhánh/một PR, kiểm đúng HEAD rồi gộp và cập nhật
riêng Web. Bản chạy/tài nguyên/biên nhận là gate riêng sau đó.
Toàn goal vẫn mở, motion cuối; không Bot/engine/provider/tiền/ENV/data.

Các bài cũ không bị sửa pin, fixture hoặc assertion. Chỉ bổ sung lớp
đầu vào hữu hạn21record/158key trước CL;primary mới vẫn dùng nguồn thô.
Đã biên dịch `app.py` và ba tệp test/helper Python, mã thoát0.
Kho standalone không có `bot.py`; không tạo hoặc biên dịch mã Bot khác.

CI1:provenance/compile/syntax đạt;CL31PASS/1FAILđúngoldi18nrecord47.
ChỉbổsunginverseDocumentsvàođầuvàosourcetestcũ,khôngđổipin/
fixture/assertion/app.Lượt saukiểmđúngHEADmới;khôngcoiCI1làđạt.

CI2run46236116213HEAD7222c7ca:dừngmộtFCRfullCSSoldguard.
ThêminputepochDocumentsđúnghelperCSS,failed-only1PASS;37relatedPASS.
MộtGPRfullCSSoldguardtáisinhRED→inputinverse→1GREEN;60Pythonrelated
PASSnguyênmã.Baapphashgiữ;khôngsửaassertion/pin/fixture.

CI3run46237393887HEAD7280dc8f:sharedselect4PASS/1FAILdo mutation
ownergặpnewDocumentsguardtrước. Chỉnormalizeinputcurrenttrướcmutation;
failed-only1PASS,appgiữ. Nhóm chưa chạy tới được kiểm gộp riêng,
không lặp18fileđãđạtlocal;chưacókếtquảthìkhôngghiPASS.

Nhóm bổ sung kết thúc:3129NodePASS/0fail;Python22record6fileđầu+
76PASS12filechưaxong=98recordkhácnhau. Windowsbrowsercleanupbịkẹt,
chỉdừng2PIDtestđúngtask,khôngserver;resumeTEMPchild-onlyđạt.
Tĩnhthêm:16bundleđãphátđạt+125PASS5filecònlại. WindowsTestClient
chưađạt/khôngfailứngdụng;LinuxCIvẫnbắtbuộc. Khôngbỏ/đổitest.
