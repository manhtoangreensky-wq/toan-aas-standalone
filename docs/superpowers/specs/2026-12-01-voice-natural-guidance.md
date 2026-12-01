# Tám hướng dẫn Giọng nói tự nhiên, đúng ngôn ngữ

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=`VOICE-NATURAL-GUIDANCE-01`; Issue689/comment7290427857.
BASE=`1d42e089ff752ac0845bc0595252bde36775521c`;
tree=`7f20a1af4e55652146df5b0a49cc25902b6cc6c4`.
Nhánh `codex/voice-natural-guidance-20261201`.
Trạng thái: local nguồn thật đạt15ca mới, hồi quy0lỗi mới;
native24ca/60hướng dẫn đã đạt có giới hạn; phát hành còn mở.

## 1. Kết quả dành cho khách

Các hướng dẫn giúp khách chọn giọng, tốc độ, âm lượng, tên, mẫu và tệp
chép lời bằng ngôn ngữ đang chọn. Không giải thích máy chủ/tài khoản/
quy trình nội bộ. Giữ điều kiện được phép tải mẫu, quyền sử dụng và
đồng ý của người liên quan; không hứa tạo giọng thành công hoặc tự điền
tên vào ô khi chưa chứng minh hành vi đó.

## 2. Phạm vi khóa

Ứng dụng chỉ sửa tám dòng từ điển trong `static/portal/portal-i18n.js`,
tiền tố `voiceUi.`: `field.default_voice_gender.help`,
`field.voice_profile_id.help`, `field.speed.help`,
`field.volume_percent.help`, `field.display_name.help`,
`field.sample.help`, `field.source.help`, `field.source_language.help`.
Sáu dòng lấy nguyên đề xuất Antigravity R1 đã đọc; hai dòng speed và
display_name lấy nguyên R2 đã đọc. Không tự viết thêm câu mới.

Giữ mọi khóa/dòng khác, trường nhập, dữ liệu người dùng, giới hạn, route,
quyền, API và hành vi. Không sửa portal.js/integration.js/CSS/motion/
auth/backend/Bot/route-engine/provider/ví/PayOS/ENV/dữ liệu thật.
Không đọc/sửa/stage/xóa mười tệp state YAML cũ.

Đầu vào/đầu ra giữ nguyên: bộ đọc `voiceUiText(relativeKey,fallback)`
và mapper hiện tại đưa khóa đầy đủ vào `renderFields`; chỉ giá trị chữ
trả cho khách thay đổi. Không đổi chữ ký hay module dùng chung.

## 3. Nội dung đích đã duyệt

Thứ tự giá trị trong từng dòng: khóa tương đối, VI, EN, ZH.

```json
[
["field.default_voice_gender.help","Chọn giọng nam hoặc nữ có sẵn.","Choose an available male or female voice.","选择可用的男声或女声。"],
["field.voice_profile_id.help","Chỉ hiện những giọng bạn được dùng.","Only voices available for you to use are shown.","只显示你可以使用的声音。"],
["field.speed.help","Chọn tốc độ nghe thoải mái, phù hợp với bạn.","Choose a comfortable listening pace.","选择听起来舒适的语速。"],
["field.volume_percent.help","Chọn từ 0% (tắt tiếng) đến 200%; 100% là mức bình thường.","Choose from 0% (silent) to 200%; 100% is normal.","可在 0%（静音）到 200% 之间调节，100% 为正常音量。"],
["field.display_name.help","Đặt tên dễ nhận biết, hoặc để trống nếu muốn dùng tên mặc định.","Choose a recognizable name, or leave blank to use a default name.","取一个容易辨认的名称，也可以留空使用默认名称。"],
["field.sample.help","Bạn chỉ tải được mẫu lên khi mục này đang mở, và cần có quyền hoặc được đồng ý sử dụng mẫu đó.","You can upload a sample only when this option is open, and you must have the right or consent to use it.","只有在开放上传时才能上传样本，且你必须有权或已获得同意使用该样本。"],
["field.source.help","Chọn tệp đúng định dạng, kích thước cho phép và là nội dung bạn có quyền hoặc được đồng ý dùng để chép lời.","Choose a file in an allowed format and size that you have the right or consent to use for transcription.","请选择符合格式和大小要求的文件，并确保你有权或已获得同意用来转写。"],
["field.source_language.help","Nếu chưa biết ngôn ngữ, hãy chọn Tự nhận diện.","If you are not sure of the language, use automatic detection.","如果不确定语言，请选择自动识别。"]
]
```

## 4. Điều kiện nghiệm thu

- AC1: Mã thật i18n/mapper/renderFields hiển thị đúng tám hướng dẫn ở
  VI/EN/ZH trên bốn nhóm voice/voiceSaved/voiceClone/voiceStt; không chỉ
  kiểm một lời gọi từ điển. Mỗi ô liên kết đúng lời hướng dẫn trợ năng.
- AC2: Không đổi trường/thứ tự, lựa chọn, giới hạn tốc độ0.1–2/step0.05,
  âm lượng0–200/giá trị0, tên giọng tự đặt/Unicode, quyền mẫu,
  trạng thái khóa, định dạng tệp, consent và lựa chọn chép lời.
- AC3: Bộ kiểm mới thấy lỗi cũ trước khi sửa; sau sửa đạt toàn bộ.
  Hồi quy giữ các kết quả nền riêng, không đổi test cũ để giả đạt.
- AC4: Chrome localhost với tài khoản/SQLite tạm, VI/EN/ZH,
  390×844 và1440×900, bốn route:24ca trang/60lời hướng dẫn.
  Đổi ngôn ngữ qua preference thật và đọc lại; không sửa DOM,
  không thay từ điển trong RAM hay gọi mount thủ công.
- AC5: Bằng chứng ảnh thật/đúng byte/hash, không tràn ngang, lỗi console/
  trang/yêu cầu ngoài phạm vi0, host tạm kết thúc sạch và nguồn giữ.
- AC6: Tài liệu/Tester/metadata/provenance, một PR, CI và tệp bằng chứng
  thật, merge đúng tree, triển khai riêng Web, đối chiếu VPS/tài nguyên.

## 5. Cổng và giới hạn

- [x] PR842 tiền đề đã giao: merge/runtime1d42e089, đúng tree;
  CI46524563841 thực18trang/456bản ghi/456ảnh; deploy46548574647;
  runtime7hash/3dịch vụ/health, tài nguyên8+8+17đạt.
- [x] Câu chữ do Antigravity soạn và được đọc một lượt.
- [x] Kiểm mới RED15ca(3đạt/12lỗi câu chữ,2675.0234ms)→tích hợp
  tám dòng nguyên→15ca mới đạt. Cụm81ca có78đạt/3lỗi STT VM nền
  yBASE,0lỗi mới/0skip,4195.0864ms. Không sửa fixture STT cũ.
- [x] Hồi quy giữ nguyên3lỗi STT VM nền. i18n16đạt,
  history11Node/16Pythonđạt, không cộng lượt chạy lặp.
- [x] Native trên9ca07c85:VI/EN/ZH×2viewport×4route=24ca/60help;
  24PNGkiểm byte/hash, ảnh đại diện đã xem. HostSTOP0/blocks0,
  lỗi ngoài/trang/console0;5hash nguồn giữ. AuthPOST1register/3login/
  2locale/0logout/0khác khớpNodevàhost; native preference/readback thật.
- [ ] Hồ sơ/CI/merge/Web-only deploy và biên nhận riêng đợt này.

Local chỉ cho register/login/logout/interface-locale; không lưu bản nháp,
xem báo giá/tạo việc/tải mẫu/gọi dịch vụ trả phí. Không đụng tài khoản
production. Browser plugin vắng; dùng Playwright/Chrome đã có sẵn.
Không chứng minh full auth/AX/Safari/thiết bị thật/offline/motion/đầu ra
provider hoặc signed-production. Toàn goal ACTIVE; Motion LAST.
Nhãn chọn tệp do Chrome sở hữu còn theo ngôn ngữ máy ởEN/ZH; không
gán kết quả tám help thành toàn giao diện không còn từ khác ngôn ngữ.
Lượt native đầu dừng do DOMdetach ởobserver, không lỗi ứng dụng;
R3giữ retryhữu hạn và đo đủ24ca mới. Không sửa app/motion vìlỗiobserver.

## 6. Phụ lục CI hữu hạn trước chỉnh workflow

Cho test mới được thực thi ở CI, chỉ thêm
`node --test tests/voice-natural-guidance.test.mjs` ngay trước lệnh
voice-speed-preset-locale hiện có trong bước
`Video Studio locale and navigation presentation regressions` của
`.github/workflows/webapp-quality.yml`. Giữ nguyên trigger/quyền/
runner/ENV/job, mọi lệnh cũ và workflow triển khai. Đây là orchestration
để kiểm bản sửa, không thêm hành vi ứng dụng hay quyền provider.

## 7. Phụ lục lịch sử sau CI đầu tiên — cùng SPEC_ID

PR843,CI46560028771HEAD70a4d5e1 thất bại ở3testDocumentso sánh
toàn từ điển cũ; new15đạt. Local50cũ=47đạt/3lỗi; cụm rộng66cũ=
59đạt/7lỗi (thêmCustomerinverse/snapshotVI/EN/ZH). Python5consumer
34đạt. Đây là lỗi tương thích đầu vào của phép so lịch sử sau đổi8câu,
không phải lỗi app/native và không cho phép hạ assertion hoặc revertUI.

Scope test-only: fixtureimmutable8record
`tests/fixtures/voice-natural-guidance-history.json`,SHAcanonicalLF
`ed14bf4c73401932c9125be0a123f7958709bdc759086de6d839be9479e982c3`;
newJShelper+test vàPythonhelper+test mang tênvoice-natural-guidance-
historical/history. Chỉ import/prependinverse mới trong2customer-
natural-followup historicalreaders, giữchữký/fixture/BASE/assertionscũ.
Newprimary15đọcmãthật, khôngquaadapter. Khôngchạynativelại vìtest-only.

Inversehữu hạnđúng8tupleline/24giátrị,oldBASE/no-signal/foreignidentity,
unknownbytes/EOLstylegiữ,ownedpartial/missing/changed/duplicate/mixedEOL
phảidừng. JSsnapshotgiữunknownkeys/order/inputkhôngmutate,EN1giátrị
chungbefore/afterhợplệ. Impactscan13directconsumerfiles,khôngruntime.
Rootreview1lượt/proposal,workerviếtlogic. PythonR1new8+old34=41đạt/
1lỗipartial_in_base;AG R2sửachỉguard;old34giữđạt. JS R1cầnthuEOLguard
vềownedspan,khôngápchốtchomọiforeignsuffix. Chưaghiđạtnewpressure.

Sau localgates, chỉthêm2lệnhCItrongpresentationblockhiệncó:
`node --test tests/voice-natural-guidance-history.test.mjs` và
`python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_natural_guidance_historical.py`.
Mọilệnhcũ/trigger/quyền/runner/ENV/deploygiữ.5pathmớităngmetadata240→245
quautilityAGriêngsauhistoryacceptedreceiptthật,giữmọinative/root/prior/
docs/safety/remotevalues. MộtPR843cậpnhật,khôngtracker/PRmới.

### Kết quả khôi phục local mới nhất

JS137đạt/0lỗi/0skip,17421.6624ms;Python77đạt/0lỗi/0skip24.81s,
exit0. Gồmnew11JS/8Pypressure,oldDoc50vàcácreaderbậcthấpđãđo.
Scopebổsung2DocTranslationtesthelpers(import/prependleafinverse) để
phủcả5inputbypass,khôngcầnsửaoldtestfiles. NămrecordAGnhỏđãreview/
ghépnguyên;khôngvòngimport,nooldassertion/pin/fixturechange.
PythonpartialguardAGsai2lần cùngcriterion;Rootchỉđổi1dòng ngưỡng
prefixvàthêm1vector tối thiểuvàotestmới:RED1lỗi1.25s→new8đạt2.54s.
Mọiapp/nativegiữ,khôngđổichữkýmiềnchung/app/motion/backend.
Metadatacầntăng245/provenance/finalreview/CInewHEADtrướckhimerge.

### Chốt finding cuối cùng ở JS pressure adapter

Reviewdelta7d9bed4f phát hiệnP2JSminimalpartial-only-BASE chưa kích
hoạtguard;Rootno-writeprobeđãtáihiện. AntigravityR3sửađúng2record:
witnesslàtiềntốngắnnhấttớikýtựkhácđầutiên,thêm1literalvectorvào
test7. New11đạt0lỗi/0skip4052.7127ms;126oldNode/77Pygiữđạttừlượt
trước,độphủ137Nodelatest-per-case,khôngcộngthêmlượtlặp.
KhôngRootJS/appcode,mọinative/primary15giữ.245pathidentitieskhông
tăng;remeasurebytes/hashcủa2testfilesvàdocssaucheckpointnguồnmới,
khôngreruntransition/historyfacts. ChưaCI/merge/deploybảnmới.

## 8. CI lần hai — reader của phép so màn lân cận

CI46567600878HEADcb62bddađãđạtnew15/history11/Py8vàoldDocument
history, nhưng4casecủa106current-copycomparatorsDịchtàiliệucònlấy
nguyên8câuVoicecũlàmđốichứng (baVoice-neighborVI/EN/ZH,mộtdict).
Chỉtests/helpers/document-translation-runtime.mjsđượcamendthêmleaf
Voiceinversevàođiểmđọcphysicalsource,trướcinversepresetđãcó,2recordAG.
Khôngoldtestassertion/fixture/BASE/appchange. Local156ca(106copy+
50pressure)đạt0lỗi/0skip12723.0523ms.50pressuretrùngđộphủ137cũ,
distinctlatestNode243/Python77,khôngcộnglượtchạy.245pathidentities
giữ,chỉhash/runtime-readerfactscầnbổsungsaucheckpointnguồn,CI3mới
đượcchạysauđủgate. Scope1oldtesthelper,cùngPR843,khôngselfappcode.
