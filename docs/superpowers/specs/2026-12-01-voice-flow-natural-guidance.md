# Hướng dẫn trạng thái và kết quả Giọng nói — FLOW04

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=`VOICE-FLOW-COPY-04`; cùng Issue689.
BASE/phát hành trước=`e05f3a3410ad5c562016d7c36e51c2eff9569e54`;
tree=`5b424b5a2e4950048cddb1a90dd0fed62d64511e`.
Nhánh `codex/voice-flow-copy-20261201`.
Trạng thái đầu: CONTRACT_COPY_PROPOSALS_ONLY; chưa sửa ứng dụng/test.

## Trạng thái hiện hành — đã giao có giới hạn, 02/12/2026

PR847 đã merge/runtime `ebd5a96712529995b062655d31f922529fc7e8a2`,
tree `973504287de6579d20943accc05df76df218ea2f` khớp đúng HEAD đã
kiểm `bc0f8598bf816ef05923275651fcdda54b698004`. CI46705150227
hai nhóm thành công, thực18trang/456trường hợp/456PNG đã kiểm;
Web-only46712496882 thành công. Runtime/source8/services3/health/
public8+8+17 khớp; không ảnh hưởng runtime PR846 trước đó.

Receipt cùng Issue689/comment7316306564 được đọc lại44033ký tự;
PR847body7324ký tự khớp. Các mốc “chưa phát hành” bên dưới là lịch
sử tại checkpoint; không còn gate phát hành riêng FLOW04 đang chờ.
Hoàn tất spec này không có nghĩa fullgoal/signed-productionUI/auth/
AX/races/device/Safari/offline/motion/provideroutput đã đạt.

## Tiền đề đã giao, không chạy lại

STEPS03/PR845 đã merge/deploy Web-only và đối chiếu runtime/source/
dịch vụ/health/public8+8+17; receipt cùngIssue689/comment7307520576
đọc lại10286ký tự exact, PR body6907ký tự exact. CI46672201919 hai
SUCCESS,18page/456record/456PNG đã kiểm thực tế. Web46679003135
đạt; runtimeBASEkhớp. CI1failurePythonno-op giữ lịch sử; correctionAG
1dòng/testmới,RED5/3→106PASS70.22s. Không lấy kết quả hẹp làm fullgoal.

## Kết quả dành cho khách và thiết kế đã chọn

Thay lời diễn giải nội bộ bằng câu hướng dẫn/trạng thái tự nhiên trong
VI/EN/ZH. Không ordinaryEnglishtrongVI, không ngôn ngữ khác lẫn EN/ZH,
trừ tên riêng. Giữ nguyên nút/trạng thái/dữ liệu và điều kiện sử dụng.
Khách không phải đọc về máy chủ/phiên/API/metadata/canonical/URL,
phân biệt cờ nội bộ hoặc lời cảnh báo mang giọng tài liệu kiểm thử.
Các facts an toàn là ràng buộc cho người viết, không phải đoạn phải
nhắc lại với khách. Không hứa tạo/tải/phát/giao tệp khi chưa đủ điều kiện.

Đây là sửa câu chữ có giới hạn trên luồng đã tồn tại, không thiết kế
kiến trúc hay đổi hành vi. Theo chỉ thị Owner, tự chọn phương án
khuyên dùng trong goal, không hỏi duyệt lại lựa chọn thường lệ.
Antigravity tác giả câu chữ và mã/test/helper; Root chỉ giao, kiểm một
lượt mỗi kết quả, ghép cơ học, kiểm chứng và Git/VPS.

## Phạm vi khóa trước BUILD

Ứng dụng chỉ được đổi giá trị24hàng `VOICE_UI_COPY_ROWS` trong
`static/portal/portal-i18n.js`; key/thứ tự/hàng ngoài phạm vi giữ.
Nhóm A/B/C là18preimage đã rà trước; READ lại renderer/source đầy đủ
phát hiện6câu cùng nhóm còn giọng nội bộ nên thêm D trước giao, không
để sót rồi sửa ké sau. Cả24preimage phải exactBASE trước khi cài.

| Phiếu | Sáu khóa tương đối, không giao nhau |
|---|---|
| A — công cụ/biểu mẫu |tool.clone.description;tool.preview.description;stt.form.guarded;stt.form.processingNote;clone.form.guarded;flow.state.guarded|
| B — ghi chú trạng thái |flow.note.awaiting_confirm;flow.note.processing;flow.note.completed;flow.note.failed_no_charge;flow.note.guarded;flow.note.ready|
| C — giá/theo dõi/kết quả |flow.quoteNote;flow.trackingPending;flow.report.note;flow.report.outputReady;flow.report.outputPending;flow.report.reason|
| D — câu còn sót cùng nhóm |flow.note.error;flow.quoteNeedsRefreshNote;flow.priceUnknown;flow.trackingReady;flow.note.empty;library.state.guarded|

Đề xuất18câu cũ đã được reviewmột lần nhưng chưa accepted; còn
“khả dụng/quyền truy cập” cứng và đoạn giảng giải flags. PromptRoot cũ
mâu thuẫn quyền đọcMAP, không tính lỗi worker. Lượt mới tự chứa đủ
MAP/facts/preimage, bốn phiên đề xuất độc lập, không sharedsourcewrite.
Model đo được=`gemini-4-hydrogen-xhigh`/Gemini4HydrogenExtraHigh,
không tự gọi tênUltra; khôngđổi account/login/settings.

Không sửa renderer/auth/API/backend/CSS/motion/Bot/route-engine/
provider/ví/PayOS/ENV/dữ liệu thật. Không đọc/sửa/stage/xóa10YAMLcũ.
Không sửa các tuple STEPS03/Library02/VNG01 đã khóa hoặc usertext/rawreason.

## Facts phải giữ

`renderVoiceFlowState` dùng statusallowlist; unknown→guarded. Quote
thiếu/hết hạn dùng refresh-note riêng; giá có thể thiếu dù objectcó.
Missingprice khônglàfree hoặc số0; quotenote không chứngminh đãtrừXu.
No-charge chỉ cho lầnxửlýnày, khônghứa refund/balance.

Tracking chỉphaseconfirm; verifiedIDcóthểthiếu, vẫn cólink/jobs;
không giảID/ghép theo tên/thời gian hoặc kếtluận chưa cójob.
Report chỉphaseconfirm/cósafeobject. OutputKnown/fileexistence,
downloadReady và deliveryReady độc lập; không đổi nghĩa24câu thành
play/download/deliveryready. Reason chỉdịch nhãn, rawvalue giữescape.
Processing là đang xửlý thật;completed không đồngnghĩa file sẵnsàng.
Ready/empty/error/guarded không tự chứngminh output/quyền/tiền.
Libraryguarded không tự được gán lỗi mạng hoặc nguyên nhân đăngnhập.
Clone/STT giữ quyền mẫu/tệp và điều kiện báo giá/xác nhận.

## Acceptance và bằng chứng

- AC1: bốn proposal chỉ6key/phiếu, đủVI/EN/ZH/meaning/risks,không
  commands/writes; mỗi kết quả reviewmộtlượt; thiếucriteriontrả cùngsession.
- AC2: chốt exact24OLD/NEW sau review, khôngRoot sáng tác/thay từ lúcghép.
  Source ngoài các tuple đảo về toànBASELFexact; không nghĩa vụ phải
  đổi đủ72giá trị nếu một giá trị đã tự nhiên, phải đo delta thật.
- AC3: primaryAG mới đọc rawsource/fulli18n và renderer thật,
  literalexpected độc lập. RED đúng lỗi chữ trước app; khôngnormalize
  source dưới test hoặc mock renderer thànhPASS.
- AC4: test bảo vệ quyền/nút/quoteunknown/price0/independentreportflags/
  escapedrawreason/tracking/draft/currentness và inputimmutable. Không
  paidprovider/jobthật/walletmutation để ép đủ trạng thái.
- AC5: scoutđo readercutset trước hook/test-onlyhistory. Giữoldassertion/
  BASE/pin/fixture/leaf, source/snapshotfinite chỉ sở hữu delta thật.
  Pythonno-opobjectidentity trên equal-but-distinct memo hits, bound2,
  type/fileguards và failclosed/CRLF phải còn ý nghĩa.
- AC6: nativeactualapp/localtài khoảnDBtạm cho nhánh tựtớiđược,
  VI/EN/ZH×390×844/1440×900; khôngfakeDOM/locale/output hoặc mở
  engine/provider. Key khôngtớigiữunit-only; source/host/POST/ảnhkhớp.
- AC7: tài liệu vận hành/đốichiếugốc/Tester/metadata/provenance/
  review/secret/diff trước mộtPR;CIđúngHEAD+artefactthật,mergetreeexact,
  Web-onlydeploy/runtime/publicreceipt riêng. Khôngnhậnfullgoal từ lô này.

## Checklist, chỉ tick sau bằng chứng

- [x] STEPS03đãgiaođúngBASEvà biênnhận đọc lại.
- [x] READactualrenderer/VOICE_UI_COPY_ROWS và scope24key trướcBUILD.
- [x] ContractđúngIssue689/comment7316306564/sourcebind, bốnproposalAG+MAP.
- [x] Mộtreview/proposal, chốt24tuple/71giátrịđổi/1ZHgiữ.
- [x] PrimaryRED→applicationtupleexact→GREEN.
- [x] Protectedhistory/regression và Pythonno-opidentity.
- [x] Native bounded hoặc unit-only phânloại từngkey có bằngchứng.
- [x] Tester/currentdocs/metadata/provenance/secret/diff.
- [x] MộtPR/CIartefacts/merge/Webdeploy/runtime/publicreceipt.

Trong pha copy-only, lệnh kiểm là validator JSON/envelope/6keys thật ở
thư mục điều phối; workerverifyNOT_RUN. Lệnh primary/history/native phải
ghi trong phiếu tương ứng khi các file thực sự tồn tại; chưa được dùng
file chưa tạo để báo chạy được hoặc PASS. Không đổi timeout/dropcheck.

PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0.
WHOLE_GOAL_COMPLETE=NO;MotionLAST.

## Freeze sau nghiệm thu copy, chưa cài ứng dụng

Bốn sessionterminal0/SUCCESS, mỗiđềxuấtreviewmộtlượt. A/Caccepted;
Bchỉnhriêngready sauRootbổsungcontextkhôngphảiyêucầumới(khôngtính
lỗiworker);DchỉnhriêngcâuVIpriceUnknownlần2sau1lỗitựnhiên.
22hàngcòn lại giữnguyên,khônggiao sửa cảlô. RootkhôngtựviếtgiátrịUI.

Frozen24records/71giátrịthayđổi;ZH`voiceUi.library.state.guarded`
giữ`暂不可用`. Không giảđịnhmọi3ngônngữđềuđổiởmỗihàng.
BaseLF`72619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de`;
projectedLF`9cc0380c5b82ca003255951eb0c1312fe936abcef04489b17bdbd2701f52f72a`.
FixturedataUTF8LF33214bytes,sha
`eb1a81ee93b3ed9ee9617908c9c52ab6bfd7e280e8cb64514bff970968510e67`.
24preimageexactmộtlần,đảoprojectedvềBASEexact;71changedwitnessunique/
khôngcótrongownerBASE. GiátrịZHgiữkhôngđượclàwitnesskíchhoạtepoch.

Kếhoạchthực thi:
`../plans/2026-12-01-voice-flow-natural-guidance.md`,13inputhookfiles
hữu hạn đãliệtkêtrướckhisửa. LeafS03/Library02/VNG01/assertion/pin/
fixturegiữ,Pythonno-opobjectidentity vàmemo2bắtbuộc. Primarymới
đọcrawsource,frozenexpectedđộclập,khôngnormalizer. ChưacóRED/GREEN/
native/pháthànhFLOW04tạimốcfreeze này.

## Cổng thực thi hiện tại — hạn mức worker, không phải lỗi mã

Ba phiếu primary/historyJS/historyPython và observernative đã giao
đúngmodelExtraHigh quaCLIhiệncó. CảbốntrảERROR429RESOURCE_EXHAUSTED,
khôngcóproposalcodehiệnhành; nativeCLIexit0vẫnERROR nênkhôngđượccoi
làđạt hoặc dùngstructuredoutputcũ. Không tínhquota vào sốlần sai mã.
Ứngdụng/testFLOW04chưacài,rawRED/GREEN/nativevẫnnằm sau cổng này.

Các thông báo kết thúc01/12khoảng16:06–16:07UTC báo reset sau
1h41–1h43; mốcchờdựkiến00:50ngày02/12/2026giờViệtNam.
Không camkếtresetđãxảyra,khôngbusyretry/login/accountswitch/settings.
Chỉ tiếp tục mộtprimaryprobeđúngphiếucùngconversation saumốcdựkiến;
cóSUCCESSproposalhiệnhành mớimởbaphầnsau,nếucòn429thìdừngfanout.
Frozen24row/71giátrịđượckiểmvàgiữ;goalvẫnACTIVE,chưahoànthành.

## Tiếp tục theo xác nhận mới của Owner

Owner báo hạn mức còn và yêu cầu giao lại; mốc chờ cũ chỉ là ước tính,
không dùng để phủ nhận tình trạng mới. Lượt PRIMARY cùng phiên/model
đã trả SUCCESS/PROPOSED, exit0 lúc16:40:07UTC01/12. Ba phiếu độc lập
JS/Python/native được mở sau kết quả thật này; không đổi đăng nhập,
tài khoản, model hay cấu hình.

Hai tệp primary cài nguyên văn đề xuất, runtime144/test261 dòng không
trống;24 hàng expected khớp frozen dữ liệu. Ứng dụng vẫn BASE. Lệnh
`node --test --test-reporter=tap tests/voice-flow-natural-guidance.test.mjs`
thực tế exit1:75tests/1pass/74fail/0skip,9139.6785ms. Đây chưa phải RED
chỉ do câu chữ: ví dụ phiếu của Root đặt estimate/report/tracking ở
flow cấp ngoài thay vì flow.data và thiếu tên trường freshness chính xác.
Ba protection case chưa đạt. Giữ nguyên ứng dụng, giao same-session
SPEC_CLARIFICATION để sửa dữ liệu đầu vào test; không tính sai phiếu
thành lỗi code của worker và không mở quyền tự sửa của Root.

## Bằng chứng local mới nhất — 02/12/2026

Mốc phía trên là lịch sử, không còn là trạng thái đang chờ hạn mức.
PRIMARY đã được AG sửa đúng cấu trúc dữ liệu thật. Một cặp OLD không
khớp và đầu vào chống lộ URL bị bỏ trong lượt làm rõ được trả cùng
phiên sửa đúng hai cặp; sáu cặp đạt giữ nguyên. Chưa có hai lỗi thực
thi cùng tiêu chí nên Root không tự viết app/test/helper.

Raw primary trên ứng dụng BASE:75ca,71lỗi đúng câu chữ/4đạt/0skip,
7525.618ms. Ba ca bảo vệ và câu ZH giữ đều đạt. Sau ghép24tuple,
nguồn LF đúng `9cc0380c5b82ca003255951eb0c1312fe936abcef04489b17bdbd2701f52f72a`;
đảo toàn24hàng khôi phục BASE exact.4tệpNode145đạt8365.5386ms;
16tệp hồi quy Node882đạt67627.3746ms;3tệpPython47đạt73.31s;
14tệpPython483đạt107.68s. Các nhóm tệp không trùng nhau, không
cộng checkpoint cũ hoặc RED vào số ca GREEN của ứng viên.

Phiếu JS193/293dòng; Python192/300dòng sau amendment gộp import.
Native Node344→167dòng bằng định dạng; AST và comments khớp exact,
Python94dòng giữ. Node syntax và Python `--prepare` exit0, không
import app hoặc khởi động host. Full Node prepare/native chưa chạy.
Chỉ bổ sung ba lệnh chạy bộ test mới vào webapp-quality; toàn bộ lệnh
cũ và cap35 giữ nguyên. Không đổi deploy workflow.

Tester: `KIEM-THU/PHIEN-VOICE-FLOW-NATURAL-20261202.md`.
Tài liệu vận hành/đối chiếu gốc đã ghi ứng viên riêng với bản đã giao.
Metadata/provenance, nghiệm thu độc lập, native, PR/CI/merge/deploy
vẫn mở. Không nhận toàn goal đã hoàn tất; Motion LAST.

## Bằng chứng native — checkpoint 08ee30e3

Sau local gates, commit31tệp `08ee30e3e93d28206c33bc3933f0054e1636c67c`,
tree `7f62b02e3eebf0e78fb66bbb3d157f32b23ebb4d`, tracked sạch.
Full Node prepare bắt lỗi khoảng trắng trong literal tìm hàm của
observer trước, chưa khởi chạy app/host/browser. AG sửa đúng một
literal; các pin/count/guard/boundary giữ. Prepare sau đó exit0.
Đây là lỗi công cụ kiểm tra, không sửa ứng dụng và không nới gate.

Runtime localhost trên checkpoint đó exit0: ba locale × hai viewport
390×844/1440×900,6nhóm/18ca/24quan sát chữ/18PNG thật. Mọi ca và
click đều attempt1;0failure/attempt screens. Đã kiểm chữ ký, byte,
SHA256 và kích thước toàn18PNG; xem3ảnh đại diện ởVI/EN/ZH.
Không console/page error/unexpected/hostblock/overflow;5hash nguồn
giữ. Host STOPexit0; register1/login3/locale2/logout0 khớp Node/host.

Chỉ hai key mô tả clone/preview được phủ native trên hub và hai hero;
22key giữ unit-only, câuZHguarded giữ không được nhận native.
Có tương tác anchor thật, không fake DOM/report/profile/locale hoặc
tạo công việc/tệp. Fullauth/race/AX/device/Safari/offline/motion/
provider output và signed production vẫn không được chứng minh.
Nghiệm thu tích hợp độc lập `LOCAL_INTEGRATION_REVIEW_PASS`, không
Critical/Important, không chạy lại suite. Metadata/provenance và
delivery gates tiếp tục mở; chưa có PR/deploy FLOW04.
