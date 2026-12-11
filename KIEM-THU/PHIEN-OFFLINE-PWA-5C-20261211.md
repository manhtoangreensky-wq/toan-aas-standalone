# Phiên kiểm thử — mất mạng và quay lại đúng trang

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ID=OFFLINE-PWA-CONTINUITY-5C
BASE_SHA=ad6bccf3a5982854bf8a546fb71885428c959a55
BRANCH=codex/offline-pwa-5c
TRACKER=standalone Issue689/comment7620347008
STATUS=DEPLOYED_NOTICE_UI_PASS; FULL_OFFLINE_PRODUCTION=BLOCKED_FLAG_FALSE
PUSH_GATE=RELEASED_PR882; DOCUMENTATION_RECONCILIATION_ONLY
SOURCE=KIEM-THU/DANH-SACH-CASE.md; OF5C01–09

Mốc hiện hành: PR882 merged2026-12-11T12:09:12Z; testedHEAD6e100b34,
merge/runtime318c29a9; PRCI48770825445/mainCI48779674694 SUCCESS4/4;
Webdeploy48779736077 SUCCESS.474PNG hiện hành giải mã đạt;96PNG lịch sử
tách riêng. Public3assetshash khớp; mở trực tiếp trang thông báo đạt
4checkpoint/6PNG VI/EN/ZH×390/1440,không thay luồng mất mạng production.
Public `data.flags.pwa_enabled=false`: không tự bật ENV/đổi guard.
Các mục productionoffline vẫn BLOCKED_FLAG_FALSE,không tick toàn5c.

Lịch sử correction: CI48761370353(a)FAIL/(b)SUCCESS/Verify+AuthSKIPPED.
Old151pin tại DocumentConvert tái hiện1fail; newhistory2records
LFsha08ffc8f0fdd03ad17c89abde355192ab85be0406906ebcd4f786170d20119c16.
Không sửa oldfixture/assertion/pin/app. Hai leaf JS/Py và hookbeforeguard
đã tích hợp exactproposal; JSRED6pass3fail→17/17; PyRED24pass3fail→46/46;
nguyên DocumentConvert33/33; partition6/6. ReviewC0/I0/M0.
PythonnewtestworkerformatR2 có276dòng,ASTsame; không mấtcase/assertion.
Applicationdelta0/nativeevidenceđãđạtgiữnguyên. CI/release được chốt ở
mốc hiện hành trên; không đổi kết quả CI đầu thànhPASS.
Relatedsourcepins18selectedchecks/12filesPASS; không tính3filemarkers
không chọn test làPASS. NewDOMphysical40/40sauhookPASS, không inverseinput.

## Phạm vi và bằng chứng

Hai tệp ứng dụng: offline.js, một màu offline.html. Worker, manifest,
auth/backend/sharedUI/motion/provider/wallet/ENV/data được giữ nguyên.
Worker Antigravity dùng Gemini4XHigh/effortxhigh trong capsule riêng,
không có quyền sửa checkout/Git/VPS. Root chuyển đúng đề xuất.

| AC | Cách kiểm | Bằng chứng cục bộ | Cổng còn mở |
|---|---|---|---|
|01/02| URLvi/en/zh khác browser; fallback/missing globals |33literal matrix + static/legacy;55Node gồm19cũ,0fail| Không gọi đây là mọi locale toàn app |
|03| Publicroute/query/hash/opaque next; đổi locale; thử lạionline| DOM literal và native4context+click→online `/register` đúngquery | Productionoffline BLOCKED_FLAG_FALSE |
|04| Private/API/lookalike/malformed/crossorigin | NegativeVM + nativeprivate navigation thật thất bại | Không thử dữ liệu production |
|05| Không mạng/storage/history | Throwing sentinels và cache snapshot không đổi | Các requestprobe chỉ localhost |
|06| Installedworker thật | LocalAcontrol,17publicentries; private/API/POST không cache/offlinefail | Production BLOCKED_FLAG_FALSE; OS install/mobileSafari chưa kiểm |
|07| Hai tab/cập nhật/ứng dụng khác | LocalAactive/Bwaiting ở2tab,đóng1vẫnwaiting,đóngcuốiBactive; xóaA,giữB+sentinel khác | Production BLOCKED_FLAG_FALSE; không ép skipWaiting/claim/reload |
|08| VI/EN/ZH×390/1440,bàn phím,nút đọc được | Local6PNG và publicnotice6PNG;0overflow/pageerror;44px;contrast5,4732500812:1| Chỉ direct-notice, không fullpageAA/allbrowser/offlineflow |
|09| CI→merge→Webdeploy→runtime→publiclive | PR882/CI4job/deploy/runtime/source/services đã kiểm | Trang thông báo public đạt; fullproductionoffline vẫn mở |

Native output `offline5c-native-45yUds/report.json` (thư mục QA tạm);
6PNG đúng nguồn cuối được hash/kiểm trong audit công bố. Trang online là
fixture localhost có no-store; worker và tệp offline là nguồn thật.
Không dùng fixture thay signed-app hoặc VPS/LIVE. Bốn lỗi mạng ở phase
offline-private là kết quả mong đợi, không phải lỗi JavaScript.

## Lệnh đã chạy và kết quả

`node --test` bốn tệp PWA và `webapp-presentation-partition.test.mjs`:
61pass/0fail/0skip, exit0. NewDOM BASE36test10pass/26fail (25case
matrix+parentfail), sau proposal36/36. Old19 và partition6 nguyên nghĩa.
CIregistration test RED5pass/1fail trước workflow; sau6/6. Hai mutant
chỉ trongRAM remove/skipnewstep đều exit1/fail1; không đổi tệp vật lý.

Python ba bộ `test_portal_service_worker_lifecycle`, `test_pwa_rollout_versioning`,
`test_pwa_scope_offline_contracts`:17pass,2cảnh báo dependency nền,exit0.
`python -m py_compile app.py` và `node --check offline.js`:exit0.
Không có bot.py trong scope standalone; không tạo hoặc sửa sourceBot.

## Checklist

- [x]01–05 DOM/source tests và RED→GREEN thật.
- [x]06/07 installedworker + cache/private/update thật tại localhost.
- [x]08 mobile/desktop/keyboard/contrast; ảnh đại diện đã mở.
- [x]09 exactHEADCI/artefacts/merge/Webdeploy/runtime và publicnotice UI.
- [ ]03/06/07/09 luồng mất mạng production: BLOCKED_FLAG_FALSE.
- [x]Reviewer độc lập C0/I0/M0; exact5file/12protected comparator.
- [x]Metadata286paths/4changedrows;32pass/1WindowsPOSIXdeselected.
- [x]ExactHEADprovenance của bản phát hành PR882 đã kiểm.

5bAC7 signedproduction vẫn NOT_TESTED, giữ bắt buộc bước6. Không tự dùng
phiên tài khoản hoặc dữ liệu thật. PROVIDER_CALLS=0; WALLET_MUTATIONS=0;
PRODUCTION_DATA_WRITES=0; WHOLE_GOAL_COMPLETE=false.
