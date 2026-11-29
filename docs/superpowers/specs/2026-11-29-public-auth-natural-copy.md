# AUTH-PUBLIC-NATURAL-01 — lời tự nhiên trên trang đăng nhập

Đang đọc và áp dụng skill owner-governed-codex cho task này.

Sản phẩm standalone,repo manhtoangreensky-wq/toan-aas-standalone.
BASE/runtime `ce312020d8bd90b69a215b9d060bbef2297b95bd`.
Nhánh `codex/public-auth-natural-20261129`,Issue689/comment7254081691.
PR828 prerequisite đã giao:CI46248839211/456ảnh,
Webdeploy46251761181;runtime/tree/source/assets/services đúng,
receiptIssue689/7253371352,PR828/7254384413 đọc lại đúng2051ký tự.
Không kiểm lại hoặc sửa phần logout vừa giao.

## Lỗi và thiết kế hữu hạn

Lời cố định trên đăng nhập/tạo tài khoản còn OAuth,canonical,signed
session,Web/Bot/provider/server và một tiêu đề giao thức. Owner yêu cầu
câu chữ tự nhiên theoVI/EN/ZH;giữ tên riêng và nội dung khách.
Chỉ đổi49giá trị của177chuỗi hiện có,một title dùng text.login đã có;
không thêm khóa hoặc thay logic. Ba phiếu độc lập A19,B15+title,C15.

Đăng ký vẫn là “nếu địa chỉ chưa đăng ký”;không khẳng định thành công
vô điều kiện. Cảnh báo hủy/thất bại/hết hiệu lực/thay đổi trạng thái/cần
liên kết giữ ý nghĩa và hướng dẫn;không che lỗi để lời dễ đọc hơn.
TênGoogle,Apple ID,Gmail,Telegram,@toanaasbot,TOAN AAS giữ nguyên.
Ba nhãn brand cuối:Không gian làm việc/Workspace/工作空间,không lặp
tênTOAN AAS ởhai dòng liền nhau.

## Phạm vi khóa

Allowed ứng dụng:static/portal/portal-auth.js,đúng49locale/keyvalues và
một `<strong>OAuth</strong>`→`<strong>${safe(text.login)}</strong>`.
Protected:mọi khóa/thứ tự/chuỗi còn lại,querypolicy/registeredprecedence,
form/control/link,helper/signature/state/route,API/fetch/header/POST/body,
auth/session/CSRF/password/MFA/OAuth/Telegramlogic,storage/polling/
motion/CSS/backend/Bot/engine/provider/ví/PayOS/ENV/dữ liệu.
Không thay chữ tùy ý từ phản hồi API trong batch này;giữ gate đó mở.

## Checklist và bằng chứng trước ghép

- [x] Rawdictionary/queryNotice RED27:6PASS21FAIL đúng lời,0fixtureerror.
- [x] Ba Antigravity4ExtraHigh trả PROPOSEDexit0,đúng49value+1title.
- [x] R1primary26PASS/1RootoracleCJK25charfail;oracle không có trong
  contract bỏ,affected-onlyZHstate1PASS,26giữ. Khôngworkerfail/appchange.
- [x] Browser96viewunique:64VI/ENgiữ+32ZHresume;12ảnhverified,
  0error/tràn/egress,haihostexit0,sourceheld. Rootarbitrary100char
  pagegate bỏ,không tính lỗiworker hoặc lặp64màn.
- [x] Review46nonbrandvalues+title NOFINDINGS;177chuỗi/keyorder/
  unownedvalues và toàn bộ ngoài2record giữ byte-exact.
- [x] Rootphiếu ghi brandTOANAAS gây lặp;đãRED3header,R1Aworker
  chỉ3brandvalues,3GREEN+3affectedcopyGREEN. Khôngworkerfail.
- [x] Branddelta3desktopview/3ảnh đạt;source ngoài3delta giữ.
- [x] Native localeclickVI→EN,EN→ZH,ZH→VI:đúngURL/HTMLlang/form,
  3ca riêng,0error/egress,hostexit0.
- [x] PR828 đã giao và branchmới từ đúngruntime;đủ điều kiện ghép.
- [x] Ghép cơ học đúngcandidate hash,primary newest đọc nguồn thô.
- [x] Một lượt ảnh hưởng hữu hạn;20Node/4Pythonnewfailed-only đạt.
- [x] Finitehistory2record/49marker,pin97264827…;73Node/72Pythonunique;
  độc lập review NOFINDINGS,pin/fixture/assertion cũ giữ nguyên.
- [x] Vận hành/đối chiếu gốc/Tester/case/metadata127tệp đã đo,
  32PASS/1WindowsPOSIXunchanged/0mới;4Pythoncompileexit0.
- [ ] Tài liệu/Tester/metadata/provenance,mộtPR đúngHEAD.
- [ ] CI/ảnhthực→merge→Web-onlydeploy→runtime/assets/receipt.

## Bằng chứng và điều kiện mở bước tiếp

Artefact của phiên:
public-auth-natural-candidate-acceptance-r1a-nov29.json,
public-auth-natural-browser-ledger-nov29.json,
public-auth-natural-browser-brand-delta-nov29.json,
public-auth-natural-browser-locale-click-nov29.json.
CandidateLFsha256:
`dd7c37574c3dfaadd90257f4ffe5f126d2c5f4ce86d919eed6a5413c5b3d290a`.
Root đã xem ảnhVI390dark,ZH1440light vàZHbranddelta.
Builder4invocations/3proposalstreams,failures0;Root không tự viết logic.

Relatedledger:Node384giữ+20hồi phục=404unique;Python135giữ+4hồi
phục=139unique,bốnlỗinền giữ đúngID/nguyênnhân trênGitBASE.
Khôngtuyênbốtoànpytestxanh. Bốnlỗitĩnh gồmold500lineceiling,
oldZHregistrationliteral,motionoldcombinedguard vàmotionoldsourcehash.
Haioldwordingtests chỉfeedfiniteinverse;khôngsửaexpected/assertion.

PressuređầuNode70PASS3FAIL,Python69PASS3FAIL tái hiện saiEOL
mixedprefix vàduplicatemixedencoding tronghelper mới củaRoot.
Chỉhelper/test-input được sửa;ứng dụng giữ. NodeGREEN73/73doRoot
negativefiltervôýchạytoànbộ,ghiđúngkhôngnhânđôisốcase;Python23
affectedGREEN+49markerpriorPASSgiữ=72unique. ReviewhistoryNOFINDINGS.

Lệnh rawprimary:
`node --test tests/public-auth-natural-copy.test.mjs tests/public-auth-brand-subtitle.test.mjs`.
Mong đợi30ca riêng biệt đạt theo ledger,không cần lặp phần đã đạt chỉ
để có một tổng mới. So candidatehash/outsidebytes khi ghép.
Relatedinventory19Node/3Python đã chốt;chưa chạy thì không suyFAIL.
Nếu reader cũ fail thật,chỉ thêm finiteepoch,giữ pin/fixture/assertion.

## Giới hạn

PublicHTTP/Chrome390/1440/light/dark,không submit hoặc authaccount.
Không chứng minh servererror locale,thiết bị thật/Safari,production,
offline/CacheStorage,motion hoặc toànauth/draft/race/AX/responsive.
Goal active,các bước còn thiếu giữ thứ tự,motion cuối.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0.
