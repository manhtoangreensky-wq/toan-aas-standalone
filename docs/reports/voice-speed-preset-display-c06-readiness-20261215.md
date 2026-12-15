# C06 — bằng chứng cục bộ và các cửa phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=C06-PRESET-DISPLAY; ngày15/12/2026; Issue#689.
BASE_SHA=95a78c83fe4fc681850cc7f3882cf73a403360ee.
Branch=codex/voice-speed-preset-display-c06.
Nguồn16file đã kiểm nhưng chưa commit tại mốc này; danh tính nguồn
trong `voice-speed-preset-display-c06-source-evidence-20261215.json`.
Không dùng HEAD95 để giả vờ code dirty đã thuộc commit.

## Kết quả thực tế

|Nhóm|Kết quả giữ|Receipt SHA256|
|---|---|---|
|Renderer+locale|53PASS/0FAIL/exit0|639d771b86e385f2e72acdd386af764461e77983e7dd2e5df213047e7ff05998|
|History JS/Python|126+87PASS/0FAIL/exit0|d8512c9934ed6ade3caad037fc4c82c9852c3d40ac1a7b385eb61e699e886080|
|CIpartition|12PASS/0FAIL/exit0|9114b2fb18997f749502949ff78614a2afb04296f68ea2e749d9504eb20ff8af|
|Broader còn lại|Node1+11;Python478PASS/0FAIL/0SKIP/exit0|4a95402e34d8ae345ef04c4ec7d541505a61a438cb7bfa553c6d455547385897|
|Chrome actual|6mount/30valid/12isolation/12UAinvalid-recovery,exit0|1a52a51673dfa1ff1a69a263f12d43d8dc60d19c3e5d3781ae278c49c2cbce8f|
|Root đọc evidence|Kiểm counts/IDs/field/remount/UA/request/cleanup|3242f3192275a588aaf186797350aeb07e1dd209b08be27c49537cfebba2c3c1|

BroaderNode157=145kết quảR1đã giữ+1ca lỗi trước+11ca trước chưa import;
không phải147+12. Không cộng các nhóm chồng nhau thành tổngcoverage.
53/history/partition/broader không chạy lại chỉ vìdocs/HEAD/ngữ cảnh.
Source16 và bảy đầu vào canonical giữ byte trước/sauChrome.

Chrome có129events,54actionthu bản nháp và22GET trả trongRAM,
0unexpected/page/console;context/browser đã đóng. Nguồnportal/i18n
wholebundle nguyên vẹn;không inverse/privateexport/handlerforwarder.
Việc localdraft không chứng minh lưu backend,quote hay tạo âm thanh.

## Đối chiếu tài liệu gốc

INITIAL_FEATURE_DOC=NOT_FOUND trong đúng10tài liệu được mở;948tên tệp
được liệt kê ởTAI-LIEU/KIEM-THU/docs/README/MAP,không phải948tệp đã đọc.
Contract18/10/2026 tạiTAI-LIEU/02 nêu speed0.1–2,mặc định1,tts/saved
dùng chungfield. Đây là contract cũ có thật,không là danh sách tính năng
ban đầu. PlanVoiceStudio31/07không cóTTS nên không dùng làm nguồn gốc.
C06 chỉ làm nhãn phản ánh đúng số và đồng bộhai chiều;giữ numeric/
validation/collector/quyền/API. Không sửa các snapshotlịch sử.

## Khóa trước công bố

- [x] Antigravity triển khai;forward/inverse và16file fingerprints giữ.
- [x] Unit/history/partition/broader vàChrome thực tế có bằng chứng.
- [x] Tài liệu vận hành/featurecomparison vàphiênTester được chuẩn bị.
- [x] Tester độc lập đọc10input,0blockingfinding/0mismatch;khôngrerun.
- [ ] Readback tài liệu vànguồn staging hoàn tất.
- [ ] Provenance/secret/allowlist/stagedtree vàbáo cáo trướcpush đạt.
- [ ] Một draftPR,sáuCI,merge,sáumainCI,Web-onlydeploy.
- [ ] Runtime/source/assets/services/health đúngmergeSHA.
- [ ] Signed productionUI bằng phiên thật.

## Giới hạn

ChỉChrome390×844,syntheticclientdraft bootstrap khôngsignedauth.
Pairedform làfixtureDOMbổ sung;UAinvalid chỉVI/hairoute.
Không screenshot/visual/CSS/Safari/PWA/motion/backend/providerPASS.
Lần signedUI trước AUTH_REQUIRED được giữNOT_TESTED,khônglogin giả.
TesterSHA1443aa39562c76905b03fee7c1e1e89185487543c5920551933d6dfb92289879;
không đọc lạisource16 hoặc145oldIDs ngoài10input,cóghi rõ giới hạn.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;ENV_MUTATIONS=0;DEPLOY=NO.
ToànC01–C14 chưa hoàn thành;motion7a→7bcuối.
