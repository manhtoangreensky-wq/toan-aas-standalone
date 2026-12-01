# Phiên kiểm thử — tám hướng dẫn Giọng nói

SPEC_ID=`VOICE-NATURAL-GUIDANCE-01`; Issue689/comment7290427857.
Branch=`codex/voice-natural-guidance-20261201`.
BASE=`1d42e089ff752ac0845bc0595252bde36775521c`.
Spec=`docs/superpowers/specs/2026-12-01-voice-natural-guidance.md`.
Trạng thái=`LOCAL_NATIVE_PASS_RELEASE_PENDING`; chưa phát hành.

Ứng dụng allowlist đúng tám dòng `static/portal/portal-i18n.js`.
Không đổi field/route/API/quyền/mẫu/consent/giới hạn. Không dữ liệu khách
hay tài khoản production; host tạm, tài khoản/SQLite giả, không provider.

| Case | Điều kiện và bằng chứng bắt buộc | Trạng thái |
|---|---|---|
| VNG-LOCALE | Nguồn thật mapper/renderFields:12caseVI/EN/ZH×4group; đủ tám hướng dẫn và liên kết trợ năng |12đạt sau12REDwording |
| VNG-CONTROLS | Ba case bảo vệ:giá trị0, giới hạn, thứ tự, disabled, consent, định dạng, tên riêng/Unicode/escaping, không mutate |3đạtBASE/candidate |
| VNG-REDGREEN | BASE lỗi chữ đúng nguyên nhân rồi15case đạt sau đúng tám dòng | BASE3/12→15đạt,0skip |
| VNG-HISTORY | Cụm Voice liên quan, giữ3lỗi STT VM nền riêng, không sửa fixture để đổi tổng |81ca78đạt/3oldFAIL; i18n16đạt; history11Node/16Pythonđạt |
| VNG-NATIVE |24caseVI/EN/ZH×2viewport×4route,60help, preference thật, không fake DOM/locale |24case/60helpđạt trên9ca07c85 |
| VNG-EVIDENCE |24PNGthật signature/bytes/SHA và hình đại diện;0tràn ngang/lỗi/extraPOST, nguồn/host giữ |24PNGkiểm/hash/xemđạidiện;0lỗi/hostSTOP0/5hashheld |
| VNG-PROTECTED | Ngoài8dòng app giữ nguyên; Bot/engine/provider/ví/ENV/data và10YAML giữ |8rowreversewholeBASELF; testRAWexactAG |
| VNG-DELIVERY | Hồ sơ/provenance/metadata→CIartifact→merge exacttree→Webdeploy→runtime/assets/receipt | NOT_RUN |

Bằng chứng nằm ngoài repo trong thư mục phiên của coordinator; không
gửi rawauth/APIresponse/token/cookie/ENV/customerdata. Existing labels
đang-test/case-test/codex và mẫu Issue dùng lại; không mở tracker trống.
Không chứng minh fullauth/fullAX/Safari/thiết bị thật/offline/motion/
đầu ra provider/signedproduction. Toàn goalACTIVE, MotionLAST.
NativeauthPOSTregister1/login3/locale2/logout0/khác0khớpNodevàhost.
R3observer349dòng chỉretryDOMdetachhữu hạn, khôngđổimotion/app.
NhãnfilepickerChromeEN/ZHcòntiếngViệt của máy, khôngtoànlocalePASS.

PhụlụchistoricaldictsauCI46560028771: new11JS/8Py vàold/lowerreaders
final137JS/77Pyđạt0lỗi/0skip. OldDoc50khôiphụcđạt,oldassertions/pins/
fixturesgiữ.4oldtesthelperschỉimport/prependleafinverse;khôngsửaold
testfiles. Rootchỉsửapartialguard1dòng+1newregressionvector sau2AGfail
cùngcriterion. Mãapp/new15/native24giữđạt,CInewHEAD/pháthànhvẫnmở.
