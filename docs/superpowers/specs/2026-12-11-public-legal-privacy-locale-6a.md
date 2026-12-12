# 6A — ngôn ngữ của trang Điều khoản và Quyền riêng tư

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=PUBLIC-LEGAL-PRIVACY-LOCALE-6A
STATUS=DEPLOYED_SCOPED_PUBLIC_LOCALE_LIVE; POSTMERGE_MAIN_CI=PASS
BASE_SHA=1901dcc52fd028ab9b21942dce86a30e4088c237
APPLICATION_REFERENCE=318c29a9115217ad5db4c8ff7db5ef3cb6940a39
BRANCH=codex/public-legal-privacy-locale-6a
TRACKER=Issue689; finding7622202930; contract7622443211

## Mốc phát hành hiện hành

PR884 merged2026-12-11T16:12:36Z, merge/runtime
`a61bffa647d860b4ee28444ef491a49872e2db48`, cây mã
`77fc52110df3f1c620100d5274384773826e12c5` khớp testedHEAD95792d36.
PRCI48812412292 SUCCESS4/4; Webdeploy48822659044 SUCCESS. SSH sau deploy
15sourcehash/clean/health/3services đạt. REALpublic84/84view ở7widths,
7/7checkpoint (hai tải lại bỏcache),6PNG giải mã,0lỗi ngoài dự kiến/tràn.
Receipt chuẩn Issue689/comment7625229949 và PR884body.
MainCI48822330815 đã SUCCESS4/4, đã thu kết quả cuối đúngmergea61b.
Các đoạn “chưa phát hành” bên dưới giữ làm lịch sử; copy/pháp lý/contrast,
5c offline và5b signed không nằm trong nghiệm thu hẹp này.

## Lý do và thứ tự

Kiểm công khai11/12/2026 trên bản318c29a9 thấy `/legal` và `/privacy`
không nhận `lang=en/zh`:56mẫu lỗi của4tổ hợp route/ngôn ngữ trong210mẫu
bố cục. Bản dịch17key/locale đã đủ. Ba test cũ chỉ gọi trực tiếp renderer
nên vẫn3/3đạt; thiếu kiểm qua hàm trả trang thật.

PR883 tài liệu đã merge1901dcc5 sauCI48790336272 SUCCESS4/4;
không deploy/restart vì byte ứng dụng không đổi.6A tách từmain mới,
sourceapp/helper/workflow/partition được so khớp trước chuyển proposal.
Điều kiện độc lập là ngôn ngữ hai trang công khai khi online; không cần
bậtPWA hoặc signed session. Gatefull5c offlineBLOCKED_FLAG_FALSE và
5bAC7signedNOT_TESTED vẫn giữ nguyên ở bước6; không dùng6A để đóng chúng.
Thứ tự motion7a→7bcuối không thay đổi.

## Phạm vi khóa

Ứng dụng chỉ hai delta trong`app.py`:

1. Một câu docstring mở rộng mô tả helper hiển thị từ publicaccount sang
   reviewedpublicpages; thânhelper/constant không đổi.
2. Thêm đúng nhánh cuối`normalized in {"/legal", "/privacy"}` gọi
   `_public_access_interface_locale(request)`.

Không sửa publicroute set,session/quyền/redirect/next/API/auth/Bot/engine/
provider/wallet/PayOS/ENV/productiondata hoặcPWA/CSS/motion. Không sửa
nội dung pháp lý,copyfixed của legal/privacy hoặc làm ra văn bản giả.
Những câu kỹ thuật/khẳng định chưa được chứng minh làfinding riêng còn mở.

## Acceptance và bằng chứng

| AC | Điều kiện | Bằng chứng cần |
|---|---|---|
|6A-01|Hai route nhậnvi/en/zh;invalid/missing→vi;queryduplicate theo parser hiện có;next không thực thi|20actual-source handler cases,BASE RED vàcandidate GREEN|
|6A-02|Welcome/recovery giữ hành vi;không đọc account/session hoặc lưu preference|20controlcases cùng bảngquery vàsentinel session|
|6A-03|Mọi nhánh khác của page và thânhelper giữ nguyên|Hai AST comparator,exactOLD/NEW/hash|
|6A-04|Lịch sử cũ vẫn kiểm đúngsourcepin/negativecases|Hai finiteleaf,fixture2record,hook5b và old4abc/5b/5c/testconsumer không đổiassertion|
|6A-05|Bộ kiểm mới bắt buộc trongCI,giữ172lệnh cũ/4job/dependency|Partition6/6;4RAMmutants remove/skip/saiNode/saiPython đềuFAIL1|
|6A-06|Giao diệnVI/EN/ZH trên hai trang,mobile/desktop,light/dark,reload/fallback/bàn phím|Chrome trên nguồn thật qua QApublicfacade;không signed/fullASGI/offline claim|
|6A-07|MộtPR đượcCI/artefact/merge/Webdeploy/runtime/publiclive đúngrevision|Receipt riêng từng cấp,không suyLIVEtừHTTP200/hash|

Bảngqueryliteral:missing,empty,vi,en,zh,fr,EN,zh-CN,
`lang=en&lang=zh`→zh và`lang=%65n&next=%2Fprojects%3Flang%3Dzh`→en.
Không thêm normalization hoặc authoritymới.

## Giao việc và lịch sử lỗi

Antigravity4HydrogenXHigh/effortxhigh,capsuleproposal-only,fullMAP.
App+42test,JSleaf/test,Pythonleaf/test,CIregistration được giao độc lập;
Root chuyển đúngbytes và gom kiểm,không tự viết bản vá ứng dụng.
PyhelperR1 vượt180dòng→workerR2 chỉxóa dòngtrống167dòng,
AST/nonblanksequenceidentical;1lỗi footprint,không phải lỗi chức năng.

Amendment7622617330 bổ sung history/CI trước tích hợp. Phép kiểmRAM
BASEkhớp oldpin,2deltaứngviên bị chuỗi lịch sử cũ từ chối đúng.
PhiếuRoot đầu đặt hook ở4abc quá muộn:Node30P2F/Py63P2F.
Amendment7623257199 ghi thiếu caller trước sửa. WorkerR1A chuyển đúng
import/call về5b sau2typecheck/trước5c/targetguard;4abc khôi phụcBASE
byteexact. ĐâylàSPEC_MISSINGcủaRoot,khôngtínhworkerfunctional failure.

## Trạng thái kiểm

AmendmentIssue689/7624678672 trước push sửa oracleAST doRootkhóa
`ast.dump`theoPython3.14máy,CI3.11khác. Antigravitychỉđổi1testmới:
canonicalJSONgiữmọifield/empty/None,bỏchỉtype_paramsrỗng,khácrỗngFAIL.
Giữ42case/scopechecks;chạylạiduyđúng42caseBASE33P9F→candidate42P0F.
Khôngđổiứngdụng/history/native. Python3.11thực trênCIvẫn là gate,
khôngnhậnPASSchỉtừsuyđoántínhtươngthích.

- [x]CapsuleBASE33PASS/9FAIL→candidate42PASS/0FAIL,compileexit0.
- [x]NhómNode32/32 vàPython65/65 sauhookR1A.
- [x]Partition6/6,4RAMmutants mỗi biến thể5PASS/1FAIL/exit1.
- [x]Consumer151sourcepin và nguyên nhómDocumentConvert33/33,exit0.
- [x]Chromeactualsourcefacade:smoke1/1→full24/24,6checkpoint+bànphím,
  6PNGdecode,0error/404/overflow;ownedhostthoát/portđóng.
- [x]Reviewscope/metadata/Tester:286identities/4rows,32PASS/1WindowsPOSIXdeselected.
- [ ]Finalchanged-contentsecret/provenanceexactHEAD trước push.
- [x]ExactHEADPRCI/artefacts/merge/Webdeploy/runtime/publiclocaleLIVE.
- [x]MainCI48822330815 sau merge SUCCESS4/4; không dùng PRCI/LIVE thay thế.

42test hành vi đọc nguồn vật lý,không dùnghistoricalprojection; testAST
không import/startfullapp,khôngENV/DB/network. Nativefacade cũng không
thay bằng chứngfullASGI hoặc production. Mỗi giới hạn giữ riêng.
NativeR1AoverallFAIL99HTTP404vìRootthiếu3bootstrapfixtures giữ lịch sử.
R1B thêm3GETsyntheticrỗng/tắt,khôngfiltererrors;smokefailfasttrướcmatrix.
KhôngimportAuth/DB:8StarterKitrecordtĩnhđượcbócASTliteral/hash trongchild.
Ảnh chỉ chứng minh locale/renderởfacade,khôngnghiệmthucontrast/copy/
pháplýhoặcmotion;câukỹthuậtvàđộrõchữcũvẫnlàfindingriêng.

PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0
ENV_MUTATIONS=0;DEPLOY=NO;WHOLE_GOAL_COMPLETE=false
