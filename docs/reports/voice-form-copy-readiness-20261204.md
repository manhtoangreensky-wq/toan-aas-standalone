# Biểu mẫu giọng nói — báo cáo trước phát hành04/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=VOICE-STUDIO-FORM-COPY-20261204 /06E1
BASE_SHA=7307323b5e92f6457ebed209b96af6b6ecd23989
BRANCH=codex/voice-validation-lane-copy-20261204
TRACKER=Issue689;contract7396664183;readability7398421503
STATUS=LOCAL_UI_VERIFIED_RELEASE_GATES_OPEN

## Kết quả người dùng

Lời nhắc kiểm tra form cóVI/EN/ZH, các mô tả chọn giọng ngắn và tự
nhiên hơn. Thẻ chọn giọng đọc rõ ở sáng/tối thay vì chữ nhạt trên nền
trắng. Không thay điều kiện nhập liệu, quyền, payload, URL hoặc engine.

Ứng dụng đổi đúng hai tệpJS theo4record Antigravity và CSS cục bộ cho
rail. 19callsite/normalization/guard/catch/payload giữ;33cataloguerow
mới/2lanerow được đối chiếu fixture đóng băng35230byte.
Nội dung khách và unknownlabel không qua dịch.

## Bằng chứng không trùng lặp

| Cổng | Kết quả thực tế |
|---|---|
| RED biểu mẫu |36test,11PASS25copyFAIL,917,2738ms |
| GREEN vật lý |36PASS0FAIL825,4812ms |
| Lịch sử mớiJS |8PASS0FAIL3210,0423ms;helper279/test256nonblank |
| Lịch sử mớiPython |7PASS0FAIL28,96s;helper276/test254nonblank |
| Exact transfer | R1+R1A+R2helper/testkhớp;appBASE+exact4record |
| Hiệu năng so lịch sửJS |3calls/source,medianBASE8,1982ms/candidate10,6638ms;outputBASEexact |
| OldconsumerNode |22/23trướcfixerrortype;Antigravityhookfix→focused4/4đạt |
| OldconsumerPython |84PASS8,68s |
| Detail/locale |40PASS+1TEMPfail;focusedhostTEMPcase1PASS,khôngsửatest |
| Voicefeedback/label/clarity |28PASS1363,2868ms |
| Pythoncontracts/history/portability |14PASS5,62s |
| Partition CI contract |6PASS792,2961ms;172lệnhcũgiữ;4jobs45phút |

Không cộng các nhóm có thể giao nhau thành tổng “tất cả test”.
Sai lệch spec/alias/guardplacement của người điều phối được phân biệt
với lỗi codeworker. Không tự sửa source ứng dụng; proposal được áp
nguyên văn. Bộ so cũ không đổihash/BASE/assertion/fixture kỳ vọng.

## Giao diện thật và chức năng

Ứng dụng trênloopback, tài khoản/SQLite/tệp giả riêng, không nguồn
dữ liệu production.12tổhợpVI/EN/ZH×sáng/tối×390/1280:

- Nhập tên1ký tự nhận đúng thông báo2–180ký tự theo ngôn ngữ.
- Không tràn ngang;ô nhập16pxtrên390/15pxtrên1280.
- Thẻ chọn giọnggiữ3href/thứtự;description/action12px;
  contrast nhỏ nhất12,3516:1sáng/13,9028:1tối.
- Bấm nhãn tên profilefocusđúngtitle, outline solid;Tab giữa thẻ có ring.
- Console error/warn của tab kiểm trống sau tương tác.
- Một hồ sơ giả đã POSTlưu→GETchi tiết→hiển thị đúngtên/cách thể hiện,
  gồmTikTok/Facebook;khôngđổinộidungkhách.
- Thử lời thoại chưa đủ trường chỉ hiện hướng dẫn bắt buộc, không tạo
  lời thoại hoặc âm thanh.

Native phát hiện thêm dòngkicker11px/màuchìm trênrail. AntigravityR1A
font12đúngnhưngrulechungghiđèmàu;R2sửaduy nhấtselector6-class.
Gatekicker4tổhợpsáng/tối×390/1280đạt,màutheorailtext;contrast
đốihaigradientendpointđãcompose:7,0392/17,3455sáng,
14,4376/18,0159tối.12cardcasesgiữnguồnkhôngchạylại.
HostthửđãSTOPexit0,blocked{};khôngprovider/payment/jobrequests.
Hai lỗi điều khiển browser do DOM thay lúcfill/click đã được đọc lại
trạng thái rồi tiếp tục đúngcase,chưađạtthìkhôngtínhPASS.

Không nhận đã kiểm mọi điều kiện validator bằngbrowser: các safety/
precedence/payload/unknownlabel được kiểm bằngtest runtimeJS thật.
Không nhậnprovider/Bot/tạoâmthanh/LIVE từ hồ sơ giả.

## Ba phần trước push

1. Vận hành: `TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`, phân biệt runtime
   PR859 với ứng viên biểu mẫu.
2. Đối chiếu gốc: `TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`, nguồn
   `docs/migration/VOICE_STUDIO_CONTRACT.md`; không thêm chức năng giả.
3. Tester: `KIEM-THU/PHIEN-VOICE-FORM-COPY-20261204.md`,VF01–11;
   trackerIssue689duynhất,khôngtạoissue/projecttrùng.

Reviewđộclập không cóCritical/Important choJS/i18n/hook vàhaiCSSrule
thẻ;selectorR2kicker cũng đã reviewđộc lập khôngfinding.
Metadata286đườngdẫnđãđolại;targetedreadiness1PASS0,91s.
Ghépmain97671de9đãpháthànhởchatSubDub:7filecode/test/workflow/
tester/reportgiữbyteexact;haiđoạntàiliệugiữđủcảhai,khôngsửachức năng.
Ứng dụngdelta soMainvẫnchỉintegration.js/portal-i18n.js/portal.css.
Commitnguồnsạch3c1672f73527f8fe79f9d9d8aa4de636bb86b0a4;
refreshprovenanceWeb-onlyfingerprint
`90a7f5f65976ee40d566d0214d78cb761f0376cc4393073b0e285637e95e6b50`.
GitHubnhãnTesterđủ,haimẫuissuehiệnhữu,Issue689OPEN;khôngtạothêm.
MườiYAMLcũgiữnguyênkhôngstage;khôngclaimworkingtreehoàntoànsạch.
PUSH_GATE=READY saucommitprovenancevàverifyexactHEAD.
CI4job/474ảnh,merge,deployment,runtime/live còn gate riêng.

## CI862 lượt đầu — giữ mở, không phát hành

HEAD2168f40fdacfa197e69e4c385643e40952f8045a,
run47252099772 kết thúcFAIL. Hai nhóm đều qua provenance, partition
contract và các test biểu mẫu mới. Presentationa144770166160 chạy9m51s,
thất bại3/15ca trongnhóm ImageEdit wholeCSS.
Presentationb144770165870 chạy15m20s,thất bại2/42ca trongnhóm
ChatrequestpanelCSS. Verify/authenticatedQA SKIPPED,khôngcóproof4job
hay474ảnhchoHEADnày;khôngmerge/deploy.

Cảhai nhómcùngcònnhìnthấy3rulemàuVoice mới khi so toànCSS cũ.
Chungđiểmvào `documentConvertCustomerHistoricalSource`,nên bổ sung
duynhất một đầu vào hữu hạn;khôngđổiCSS/renderer/hành viImage/Chat.
Spec06E1đãcóphụlục5tệpkiểm/CI;Antigravityđãtrảproposalhelper/
test/hook/CI. R1exact5tệp/new6+old40=46PASS151859,8915ms;
partition6PASS964,5099ms. Consumerbổsung30ca29PASS1raw151pinFAIL.
Read-onlytracechốtmộtcommonentryImagePresentationchohai nhánh
AudioPending/Visualvàtoànbộ151reader;đangchuyểnhookR1đếnđúng
điểmnày,khôngsửahelper88dòng/test144đãđạt. Đây là thiếu gate của
người điều phối, khôngquythành hai lỗiworkerđểtựsửacode.
Mọikếtquảnative12+4vàsave/readbackcủaứngdụnggiữnguyênvìappkhôngđổi.

## Sửa cổng đối chiếu — bằng chứng local cuối

AntigravityR1Ađãchuyểnđúng4record;DCCtrởlạinguyênHEAD2168,hook
duynhấtImagePresentation sauasserttrướcdelegate. Các file vật lý khớp
chuỗiR1+R1Aexact;newhelper88/test144nonblank,khôngđổiapp/oldfixture.

- Nhóm151pin trên17tệp:19kếtquảPASS,38175,8184ms. Hai tên test
  khôngchứa151đãđượcchọnriêng,2PASS9058,8715ms;khôngbỏsótpredicate.
- Hai consumertrực tiếpImagePresentation/AudioReadability:11PASS,
  33116,3932ms. Import/call/typeguardorderđượcreviewđộc lập,0Critical/
  Important;khôngchu kỳhayhooktrùng.
- NhómR1trướcđó6new+40Image/Chat=46PASS và6partitionPASS giữ
  bằngchứngriêng;khôngcộngthànhtổngkhôngtrùngvàkhôngsửaexpectation.

Scope cuối chỉ5tệpkiểm/CI:helpermới,testmới,ImagePresentationhook,
workflowNodecommand,partitionexpectedrunbody. DCCkhôngcòndiff.
Khôngchạylạinative/app36testchỉvìtesthelperthayđổi.
Provenance/fingerprintbêntrênlàmốc2168;phảirefreshtrêncommitnguồn
sạchcuốicủabổsungnàyvàverifyHEADtrướcpush,khôngdùngFPcũ.
MọipháthànhvẫnchờCI4job/474ảnhđúngHEADmới.

## CI lượt hai — giữ nguyên giao diện, hoàn thiện đầu vào kiểm thử

HEAD `07af5ac9243ecebc902e44f4db8b96080bce5f08`, run
`47259115428` kết thúc thất bại. Presentation (a) thất bại đúng hai
ca Free Tools so toàn bộ CSS; Presentation (b) thành công. Verify
và Authenticated QA bị bỏ qua theo dependency, không phải đã đạt.
PR862 chưa merge, chưa deploy.

Đã đối chiếu đủ 17 fixture chứa toàn nguồn `portal.css`: 16 chuỗi
kiểm cũ và nhánh Free Tools đều đi qua Composer, nhưng Free Tools
không đi qua ImagePresentation. Vì vậy bản bổ sung chuyển một hook
JS xuống Composer sau delegate đầu tiên, không đặt thêm hook trùng.
Python cần inverse hữu hạn tương ứng và hook ở cùng tầng.

Antigravity đã trả hai proposal độc lập: hai tệp Python mới và tám
thay thế chính xác trên năm tệp helper/CI. Không thay CSS ứng dụng,
hash/BASE/fixture hay assertion cũ; byte ngoài ba rule đã duyệt phải
tiếp tục được giữ và lộ ra nếu sai. Kết quả giao diện 12+4 trường hợp
và lưu/đọc lại hồ sơ giả giữ nguyên vì nguồn ứng dụng không thay đổi.
Phải có kiểm mới, review, provenance và CI đúng HEAD mới trước ship.

### Kết quả local của bản bổ sung cuối

Đã áp nguyên 10 record Antigravity trên 7 tệp; tám OLD anchor duy nhất,
hai tệp mới trước đó chưa tồn tại. So byte chuẩn LF đạt7/7, chỉ cho
EOF chuẩn. ImagePresentation khớp lại BASE730; app/oldfixture diff0.
Python helper116/test165 dòng không trống, trong trần120/180.

| Lệnh đã chạy đúng một lượt | Kết quả |
|---|---|
| `pytest tests/test_voice_lane_readability_historical.py` với `--noconftest -o addopts= -p no:cacheprovider -q` |6PASS0FAIL;2,04s;exit0 |
| `node --test --test-reporter=spec tests/free-tools-readable-colors.test.mjs tests/image-composer-native-locale-history.test.mjs` |18PASS0FAIL;14201,8319ms;exit0 |
| `pytest tests/test_free_tools_readable_colors_historical.py tests/test_image_prompt_composer_portal_contracts.py` cùng flags trên |16PASS0FAIL;23,31s;exit0 |
| `node --test --test-reporter=spec tests/image-studio-presentation.test.mjs tests/audio-review-readability.test.mjs` |11PASS0FAIL;16400,8984ms;exit0 |
| `node --test --test-reporter=spec tests/webapp-presentation-partition.test.mjs` |6PASS0FAIL;966,2331ms;exit0 |

Executable Python dùng `.venv` của workspace kỹ thuật đã có pytest,
không cài package. Các phép so cũ tiếp tục kiểm nguyên BASE và dữ liệu
lạ; không đổi kỳ vọng để làm xanh. Mọi kết quả giao diện/chức năng tạm
ở phần trên được giữ, không chạy lại do chỉ thay helper kiểm thử.
Không dùng kết quả của CI47259115428 thất bại làm bằng chứng phát hành.

Review độc lập đã đọc hai proposal và đối chiếu bảy tệp vật lý một
lượt: không có Critical/Important/Minor. Typeguard/foreign identity,
byte ngoài phạm vi, các vector âm, thứ tự delegate và việc bỏ hook
trùng đều được đối chiếu. Review không thay cho CI hoặc LIVE.
PUSH_GATE=READY sau refresh metadata, provenance trên commit sạch
và verify exact HEAD cuối; phát hành vẫn chờ đủ bốn job/474 ảnh.

PROTECTED_COMPARATORS=Auth/backend/API/renderer/motion/Bot/SubDubdiff0;
fixturecũgiữ;guard/payload/19callsPASS.
PROVIDER_CALLS=0
WALLET_MUTATIONS=0
PRODUCTION_DATA_MUTATIONS=0
DEPLOY=NO
LIVE_PASS=NOT_TESTED
WHOLE_GOAL_COMPLETE=false
