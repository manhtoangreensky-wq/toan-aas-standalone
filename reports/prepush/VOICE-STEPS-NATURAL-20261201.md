# Báo cáo trước phát hành — hướng dẫn biểu mẫu Giọng nói

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=`VOICE-NATURAL-STEPS-03`; BASE363ec327; cùngIssue689.
PUSH_GATE=REQUIRES_FINAL_METADATA_PROVENANCE_RECEIPT.
Không dùng tài liệu này như bằng chứng đã push/CI/merge/deploy.

## Review và vận hành hiện tại

PR844/runtime363ec327 là tiền đề đã giao với18trang/456records/456PNG
và public8+8+17khớp. ReadonlySSH mới đo runtime
d1e8d017958423c28102a486482ba36bad2a8902 của bản Subdub vừa có trên
main;Web/Bot/nginxactive+running. Nhánh Voice ghép giữ nguyên bản đó,
không nhận11câu mới đã lên web. KhôngRootrestart/productionwrite.

App chỉ11dòng từ điển,33giá trịVI/EN/ZH;form.draftNote giữ nguyên.
NguồnSHA25672619342af3792eba5556ed89aa60aef129263911c59a2ef367bdd33230810de;
ngoài11hàng đảo về toànBASELFexact. Khôngrenderer/auth/API/backend/
CSS/motion/provider/ví/Bot/engine/ENV/dữliệuthậtthayđổi.
Applicationcopy/primary/history/STTcode Antigravity; chỉ1dòng test-only
guard được CodexSolxhigh sửa sau2lượt sai cùngcriterion, đúngscope.

## Đối chiếu chức năng gốc

Nguồn masterR218, specVoiceMusicControls18/10/2026 và FIELD_SETS/
resolvePage/renderFormCard cùngcaseVoiceSTT hiện có. Bản đối chiếu
`TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md` giữ chức năng soạn/lưu
draft,đếm,âm lượng0,consent7bước,quote/outputthật. Chỉ bỏ diễn giải
máy chủ/phiên/capability/workflow khỏi11câu, không xóa chốt quyền.
Không kiểm kê DB/khách/tài chính ngoàiscope hoặc bịa danh sách gốc.

## Tester và số đo

Phiênriêng `KIEM-THU/PHIEN-VOICE-STEPS-NATURAL-20261201.md`,
8caseVNS trong nguồn và hướng dẫnTester. DùngIssue689/nhãn/mẫu cũ,
không tạoIssue/Project/PRtrống, không login mới/mở rộngquyền.

-RawprimaryR1A+R2exactAG285nonblank:RED3PASS18wordingFAIL
  4144.3503ms→GREEN21PASS0FAIL0skip5436.8503ms.
-Combined22Node634PASS0FAIL0skip53677.3163ms.
-Combined11Python101PASS97.87s. Giữ kết quả, không rerun Python
  sau sửa JS-only chỉ để cộng số.
-3STTbaselinefail cùngID do thiếu normalizePath:AG sửa1dòng
  setup thật,27caseSTTnayđạt;khôngweakenassertions.
-Newfinitefixture11rows15323bytesSHA
  1b137032ca00cdd1ac0703a3d921cd46a8266ed701642e472358fa5a16d0c24d.
  JS189/test273nonblank;Py173/test293.10oldinputhooks đúngphạmvi.
-JSR1/R2guardfailclosedcriterion sai2lượt;Solchỉ1dòng thêmrawprose
  witness bêntrongowner,oldquoted/prefix/memo/snapshotgiữ.
  HelperSHA d6de7960e4afe9118d4ff32a5bcc72f833c18a0ed2bc91c190b74d26189eb82f.
-NativeR1A317>300linebudgettrảAG R2format-only→275dòng.
  Lầnthậtđầu0casePASSbắt công cụ chờ draftlisting khôngđọcởVoice;
  AGsửa1hunk wait,khôngapp/host/timeoutchange. Lượtthậtsauđạt
  6groups/24cases/78texts/24PNG;allattempt1,0error/overflow/extraPOST,
  hostexit0/5sourcehashheld,register1/login3/locale2/logout0/khác0
  khớpNodevàhost.24PNGsignature/bytes/hashđượckiểm,3ảnhđãxem.
  Chínkeymới+draftNotegiữ;guarded/processingNoteunit-only.
  KhôngnhầmquotaERRORvớioldstructuredoutputhoặc exit0làsuccess.
  Ảnhcropkhôngchứngminhtoànfixedoverlay/responsive/AX/motion.

## Bổ sung sau CI đầu

PR845 được công bố với31tệp tại HEADf588bdd6; body/head/base/tệp
đọc lại exact. CI46664462789 lỗi13m04s ở một test FBC Python giữ nguyên:
no-op phải trả chính input hiện tại, memo mới trả object của lần trước.
CI1fail/21pass11.07s; local1fail/21pass34.95s, không gọi là timeout.
Khuyết phạm vi101Python cũ được ghi rõ, không nhận fullCI từ bộ đó.

Root giao AntigravityExtraHigh hai phiếu proposal-only trên5bảncopy
PUBLIC+MAP; helper1dòng từ phiênPythoncũ và testmới158nonblank.
Root chỉ ghép output:RED5fail/3pass5.57s;combined8Python106PASS
70.22s/exit0 sau sửa. Không đổi app/oldtest/fixture/pin/leafguard,
không bỏcache/tăngtimeout/bỏtest. Node634/native24 cũ khôngrerun.
Scope lần sửa thêm một tệp test, tổngphát hành32tệp so với main đã ghép.
Workflow chỉ nối testmới vào cùng lệnh Python; không bỏ lệnh cũ.
Spec/history và phiênTester ghi đúng kết quả/giới hạn, cùngIssue689/PR845.

## Cổng còn mở

Tester bounded bổ sung đã trả `CI_NOOP_BOUNDED_REVIEW_PASS`;
remeasuremetadata265identity+testmới;
provenance/secret/diff cho correction;CI mới exactHEAD+actualartefacts;
exactmerge/Web-onlydeploy/runtime/publicreceipt. Một PR845 duy nhất.
Khôngpushcorrectiontrướccổnglocal,khôngdùngpriorPR844làmcurrent.
Khôngđọcsửastagexóa10legacyYAML. Chỉremote github,khôngoriginbundle.
Signedproduction/fullauth/AX/device/Safari/offline/motion/provider
outputs chưa chứngminh. Toàn goal ACTIVE,MotionLAST.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0.
