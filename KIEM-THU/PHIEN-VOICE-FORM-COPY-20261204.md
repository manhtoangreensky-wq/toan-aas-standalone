# Phiên kiểm thử lời nhắc biểu mẫu và chọn giọng — 04/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ID=VOICE-STUDIO-FORM-COPY-20261204
BASE_SHA=7307323b5e92f6457ebed209b96af6b6ecd23989
BRANCH=codex/voice-validation-lane-copy-20261204
TRACKER=Issue689/comment7396664183
STATUS=LOCAL_UI_VERIFIED_RELEASE_GATES_OPEN
SPEC=docs/superpowers/specs/2026-12-04-voice-validation-lane-copy.md

Không tạo project hoặc Issue cạnh tranh. Phiên chỉ kiểm Web; Bot,
SubDub, engine/provider, ví/PayOS, ENV và dữ liệu production bảo vệ.

| Case | Kết quả cần thấy | Bằng chứng hiện hành |
|---|---|---|
| VF-01 |33hàng nhãn/thông báo đủ VI/EN/ZH, không hiện thuật ngữ nội bộ | Physical24validationPASS,exactproposal;native12lỗitên đúnglocale |
| VF-02 | Giữ dữ liệu hợp lệ, giới hạn, chuẩn hóa và thứ tự chặn | Hai nhóm payload/acceptance đạt trên mã nền; nguyên tests227dòng |
| VF-03 | Lỗi tùy ý và nhãn khách không bị dịch hoặc thay nội dung | Physical24validationPASS,network0;unknownlabelgiữ |
| VF-04 | Hai mô tả chọn giọng tự nhiên, giữ route/order/quyền | Physical12rendererPASS;native12tổhợpgiữlink/thứtự |
| VF-05 | Toàn HTML ngoài hai đoạn chữ và dữ liệu khách giữ nguyên | WholeHTMLcomparatorPASS,portal.jsunchanged |
| VF-06 | Phép so lịch sử chỉ đảo4record, không che drift | JS8/Py7PASS;fixture35230B/hash6a725828…c788giữ |
| VF-07 |14nhóm nhãn trùng chữ cũ không bị báo nhầm | JS/Pyalias/failclosedtestsPASS;Rootkhônggiữdiagnosticself-edits |
| VF-08 | Test mới chạy thật trên CI, không bỏ172lệnh cũ | Hai lượt CI đã chạy; lượt đầu lỗi Image/Chat CSS, lượt hai còn hai lỗi Free Tools; gate mới phải kiểm lại đúng HEAD |
| VF-09 | Native tạm đủ VI/EN/ZH×390/1280, focus/layout/thông báo thật |12tổhợpsáng/tốiđạt;titleerrorđúnglocale;focusoutline;nooverflow;save→reread1hồsơgiả |
| VF-10 | Merge/deploy/runtime/assets/live đúng bản cuối | PR862OPEN;CI47252099772 và47259115428FAIL;chưamerge/deploy;khôngdùngHEAD07afđểpháthành |
| VF-11 | Thẻ chọn giọng dễ đọc cả sáng/tối |12tổhợpcontrastmin12,35/13,90;description/action12px;kicker4trạngtháicontrastmin7,04/font12đạt |

Lệnh đã chạy:

`node --test --test-reporter=tap tests/voice-studio-validation-locale.test.mjs tests/voice-studio-lane-natural-copy.test.mjs`

Kết quả thực tế:36test,11đạt/25thất bại đúng chữ cũ,917,2738ms,
exit1. Không SyntaxError/ReferenceError/modulefailure. Hai tệp test
khớp nguyên artifact Antigravity227/117dòng không trắng, BASEd136/eeb
giữ; nguồn ứng dụng liên quan đã so byte khớp BASE730.

Đây là RED của chức năng chữ, không phải kết quả toàn bộ goal. Test
history sau đóđãáp. Không tính thiếu dữ kiện alias của Root là
hai lần codeworker sai để tự sửa. Mọi ca chưa có output giữ mở.

GREEN vật lý sauexact4recordAntigravity:
36testPASS0FAIL825,4812ms,exit0. JSnewhistory8PASS3210,0423ms,
Pythonnewhistory7PASS28,96s. OldconsumerNode23lầnđầu22PASS1FAIL
doerrortypehook;Antigravitysửahookđúngscope→focused4PASS1283,2931ms.
OldPython84PASS8,68s. Nhómdetail/locale41test40PASS1TEMPfailure;
chạyriêngduynhấtcaTEMPngoàisandbox→1PASS134,727ms,khôngsửatest.
NhómVoicefeedback/label/customerclarity28PASS1363,2868ms.
PythonVoicecontracts/history/portability14PASS5,62s.
Không cộng các nhóm có giao nhau thành một tổng nghiệm thu.

PR862HEAD2168đãmởnhưngCI47252099772FAIL:3ImageCSS+2ChatCSSold
comparators;Verify/authSKIPPED,khôngmerge/deploy. CùngSPEC06E1thêm
finiteCSShelper/history+commonImagePresentationhook. R1exact46PASS;
partition6PASS;commonrawpin19+2PASS/directconsumer11PASS;
oldfixture/hash/BASE/assertionvàappgiữ. ChờCI4jobtrênHEADmới.

Bổ sung sau CI47259115428: chuyển hook duy nhất xuống Composer
JS/Python sau delegate đầu tiên, ImagePresentation về đúng BASE730.
Exact10record/7tệp; Python mới6PASS2,04s, FreeTools/ComposerNode18PASS
14201,8319ms, Python16PASS23,31s; hai consumer cũ11PASS16400,8984ms;
partition6PASS966,2331ms. Các nhóm chạy đúng một lượt, exit0/0FAIL.
Giữ app/fixture/hash/BASE/assertion; không chạy lại app36/native12+4.
VF-08 còn cần CI bốn job đúng HEAD cuối; VF-10 chưa được tick.

Native kiểm bằng ứng dụng thật và SQLite tạm; không provider/payment/
job. Một POST tạo hồ sơ giả thành công rồi GET chi tiết đọc lại đúng
tên tiếng Việt/TikTok/Facebook/cách thể hiện; không ghi production.
Thử lời thoại thiếu trường trả lời nhắc bắt buộc, không tạo lời thoại.
Đây không phải kiểm tạo âm thanh hay toàn bộ thao tác sửa/xóa/lifecycle.

PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_MUTATIONS=0.
DEPLOY=NO;LIVE_PASS=NOT_TESTED;WHOLE_GOAL_COMPLETE=false.
