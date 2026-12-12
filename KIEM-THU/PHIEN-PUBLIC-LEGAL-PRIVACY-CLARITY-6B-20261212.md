# Phiên nghiệm thu 6B — thông báo công khai rõ và dễ đọc

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TESTER_PROJECT_ID=PUBLIC-LEGAL-PRIVACY-CLARITY-6B-20261212
STATUS=ACCEPTED_SCOPED_ANONYMOUS_PUBLIC_LIVE; WHOLE_GOAL_OPEN
PRODUCT=TOAN_AAS_STANDALONE_WEBAPP
BASE_SHA=a61bffa647d860b4ee28444ef491a49872e2db48
HEAD_SHA=40a761ac82a0d6b494a71c0af27c147f7a612592
RUNTIME_SHA=fb60c059c42465a2a4f0cc065ad0b70c26697e64
BRANCH=codex/public-legal-privacy-clarity-6b
TRACKING_ISSUE=standalone689
SPEC_COMMENT=7635441581
AMENDMENT_COMMENT=7637129385

## Phạm vi cho người kiểm

Hai trang Điều khoản và Quyền riêng tư, trước/sau đăng nhập không đổi
quyền truy cập công khai. Chỉ kiểm hai trang này và các đối chiếu đã
khóa; không tạo dữ liệu thật hoặc thử thanh toán/tạo nội dung.

Nội dung sau sửa phải chỉ có tiêu đề, phần giới thiệu và một khung
thông báo ngắn đúng ngôn ngữ. Không còn ba khung giải thích kỹ thuật
hoặc lời khẳng định chưa có bằng chứng. Không tự soạn chính sách mới.

## Checklist và bằng chứng

| Mã | Điều kiện | Bằng chứng hiện có | Trạng thái |
|---|---|---|---|
|6B-COPY|Hai route×VI/EN/ZH; đúng title/description/notice, một card/notice, không panel/action|Current21Node;3Python;RED13/8+3fail→GREEN21+3pass|PASS_LOCAL|
|6B-ESCAPE|Chuỗi HTML thử chỉ hiện như chữ, không chèn ảnh/script|Sáu currentNodecase;rawinput không thay|PASS_LOCAL|
|6B-CONTROL-HTML|Hai routekhác×3locale giữ outputBASE|Sáu currentNodecase|PASS_LOCAL|
|6B-LEAF-JS|Đảo đúng4delta,giữ byte ngoài vùng,caseâm/dương/crossfile/EOL|6/6test;exactproposalR1|PASS_LOCAL|
|6B-LEAF-PY|Cùng hợp đồng,giữ Pythonidentity|6/6test;exactproposalR1|PASS_LOCAL|
|6B-HOOK|Giữ pin/assertion/erroridentity5A/5B;không dùng leaf cho current|Old8Node+15PythonPASS;21anchor10file review|PASS_LOCAL|
|6B-CI|Bước6Bmandatory;172lệnh90/82,bốn job/dependency/timeout không đổi|Partitiontests1–5PASS;test6GitBashretry ngoài sandboxPASS|PASS_LOCAL_STRUCTURE|
|6B-REGRESSION|172lệnhcũ trên nguồn mới không lỗi thêm|Đủ172/172commandPASS qua152original+20corrective;20lệnhkiểmlại1971testPASS;aggregateSHA1a665264|PASS_LOCAL_AGGREGATED|
|6B-NATIVE-BASIC|24viewVI/EN/ZH,sáng/tối,390/1440;reload/fallback/keyboard|24/24+6/6+keyboard,0error/overflow,6PNGdecode|PASS_LOCAL_SCOPED|
|6B-READABILITY|48textsampleđangkếtnối,16px,strong24px/p26px,contrast≥4.5,0unknown|R2Aexit0;48/48node đạt;16px;24/26px;12.352–14.396:1;0unknown|PASS_LOCAL|
|6B-WIDTHS|84view/7width320/375/390/414/768/1024/1440 không tràn|R2A84/84view đạt,0overflow/lỗi ngoài dự kiến;6PNGdecode/hash và ảnhVI đã mở|PASS_LOCAL|
|6B-CONTROL-STYLE|12casefixturetổnghợp giữ computedstyles/nonzerosamples|R2A12/12case,36sample khớp;fixture tổng hợp không có mạng,không phải signedLIVE|PASS_LOCAL_SYNTHETIC_ONLY|
|6B-LIVE-GENERAL|Hai trang công khai thật,bảywidth,VI/EN/ZH,sáng/tối|84/84view,7/7checkpoint,6/6assethash,6PNGdecoded;0unexpected|PASS_PUBLIC_LIVE_SCOPED|
|6B-LIVE-NOTICE|Đúngcopy/description/mộtcard/notice;24view/48node|24/24view,48/48node16px/LH24&26px,contrast12.352–14.396:1,0unknown;6PNGdecoded/hash/mởđủ|PASS_PUBLIC_LIVE_SCOPED|
|6B-RELEASE|ExactHEADCI/artefact/merge/deploy/runtime/publicoutput|PR885;PRCI48919656731/mainCI48925312719 SUCCESS4/4;570PNG/456record;deploy48930582292/runtimefb60c059;postLIVE5source6asset/healthđạt|PASS_SCOPED_RELEASE|

## Môi trường và nguồn chứng cứ

Current và historicaltest dùngNodehiệncó vàPythonQA3.14.5,pytest9.1.1;
CIchuẩnPython3.11đãđạtởPR/mainđúngrevision. Không nới cổng để bỏ
khác biệtphiênbản. Dữliệutesttổnghợp;PUBLICLIVEkhôngđăngnhập/
khôngđọcauthbody/cookie,dùngGET-only;khôngtoken/dữliệukhách.

- `public-clarity6b-current-red-r1/report.json`
- `public-clarity6b-current-green-r1/report.json`
- `public-clarity6b-history-js-verify-r1/report.json`
- `public-clarity6b-history-py-verify-r1/report.json`
- `public-clarity6b-hooks-verify-r1/report.json`
- `public-clarity6b-presentation-a-r1/report.json` và nhóm`b`
- `public-clarity6b-presentation-serial-r1/report.json`: exit1,
  39/40lệnhđạt; a37 có50ca,49đạt/1lỗi ở comparator từ điển cũ.
- `public-clarity6b-presentation-collect-r2/report.json`: thu132lệnh
  còn thiếu,khôngchạylại40lệnh đã có kết quả.
- `public-clarity6b-catalogue-direct-green-r1/report.json`:exit0,
  a37đạt50/50 vàa38đạt32/32 sau proposalR1;không đổi assertion/pin/
  count/fixture. Chỉ hai dictionarycomparator dùng sourceleaf6B;
  các ca currentUI giữ nguồn vật lý.
- `public-clarity6b-catalogue-media-green-r1/report.json`:terminalexit0,
  a54đạt86/86PASS,khép3RED; a56đạt156/156PASS sau9RED.
  Ba tệp khớp nguyên proposalR1,sharedruntime và fixturekhôngđổi.
  ReportSHA`1e66ba20bcc3a1b79637e6976ff2f7a7889ebf5ff735de3a6a713a0fa733a4b0`.
  Tiến độ đã đăngIssue689/comment7639519472,readbackexact2540ký tự.
- `public-clarity6b-gallery-green-r2/report.json`:terminalexit0,
  155/155PASS sau3RED. R1bịloại do chuẩn hóa EOL làm mất dấu lỗi;
  R2chỉ bỏ đúng bước đó,Root không tự sửa. ReportSHA
  `0ad1ebd022e7e068d385e036d4575a39d829940153f68d3e417c16a0ab3b0a23`.
- NativeR2AreportSHA256
  `7adb4d76d363a23e2425aa740478d270979d667bec768deaf32f256b5cbe038f`;
  2reloadtắtcache và keyboardPASS,browser/hostđãđóng.
- NativebasicreportSHA256
  `9dad662669146ed9f9fe97b96ecfea631182a24ce7dea13d6f3f01ebaf7242e0`.
- `public-clarity6b-regression-aggregate.json`:172commandidentity
  duy nhất,152originalPASS+20correctivePASS;21tệp test sửa input
  khớp fullproposalhash;bốnapp/hai current6Btestkhôngđổi.
  SHA`1a665264e590791b205c5d69b673c4758ac32b20a544588e7c018266673932b9`.
- Biên bản từng nhóm/RED/GREEN và hash:
  `docs/reports/public-legal-privacy-clarity-6b-regression-closure-20261212.md`.

Các tên trên trỏ vùngbằngchứng cục bộ ngoài checkout;không đưa logthô,
địnhdanhhộithoại/tàikhoản hoặc đườngdẫnmáy vào bản công bố khi chưa
lọc. Fullreport được điều phối viên giữ để đối chiếuhash.

## Chốt trước phát hành

Không nhận báo cáo worker thay kiểm thử. NativeR1 có5nhómlỗi côngcụ
được ghi rõ,trong đó cleanupstartup và timeoutcontrol có thể gây kết
luận sai;chưa chạytoolnày. R2chỉ sửa đúngcácđiểmđó,cùngSPEC/counter.
R2 runtime dừng ở so sánh `zh` với HTML `zh-CN`; đây là thiếu ngữ cảnh
trong phiếu,không phải lỗi ứng dụng. R2A sửa duy nhất strictmap ngôn
ngữ;đã chạy cùng matrixđạt. Báo cáoR2FAIL vẫn được giữ,không đổi
thànhPASS. Không chạy lại native khi bốn nguồn ứng dụng không đổi.

Không xóa/sửa các record/pin/assertion lịch sử;khôngthayđổiapp.py,
auth/API/bridge/integration/Bot/engine/provider/ví/PayOS/ENV/data.
PWAflagfalsevà5bAC7signedLIVEgiữmở ở checklistmẹ;motion7a→7bcuối.

Cácgate6Bđãkhépđếnđầuracôngkhaithật. Báocáopháthành:
`docs/reports/public-legal-privacy-clarity-6b-release-20261212.md`.
GeneralLIVEreportSHA46ccbcf7;noticeLIVEreportSHA4091fcfb;toolR2SHA77c31777;
postLIVEruntime/source/publicassetreportSHAe1183aa4. Hai nhómLIVE
khácphạmvi,khôngcộngthành108caduynhất;smokekhôngcộngvàofull.
LivereadabilityR1bịloạitrướcrundoerrorreceiptstartup;R2chỉ2hunk,
phépđo/guardgiữbytes,441dòng;invalidCLIexpectedFAILvàsmoke/fullPASS.
Đãđóng24context/browser,mọiworkerterminal;khôngsửaứngdụngthêm.
Hồsơhậupháthànhlocalđicùngbatchkếtiếp,khôngsửađổispecđóngbăng.

PROVIDER_CALLS=0
WALLET_MUTATIONS=0
PRODUCTION_DATA_WRITES=0
DEPLOY=SUCCESS_48930582292_WEBONLY
LIVE_PASS=ANONYMOUS_PUBLIC_LEGAL_PRIVACY_NOTICE_ONLY
WHOLE_GOAL_COMPLETE=false
