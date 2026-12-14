# Kế hoạch tổng WebApp standalone — UI/UX, parity sản phẩm, locale và motion

> Hiện hành14/12:historysource d83a59d1/BASE563;278/194held,
> 11native/11PNGdecoded/Rootviewed (3restore+3read+3paging+currentnessVI1
> +rightsVI1). NativeAC03/05/06rightsLOCALđãđủ;Testerreviewdelta không
> P0/P1/P2mới. Candidatechưapush/deploy,signedUI/AC08pháthànhcònmở.
> PR892runtime563đãdelivered;khôngrerunpipeline. Đọc checklist03/12/
> spec14/12history,giữfullC01–C14 vàmotion7a→7bcuối.

> Mốc14/12:PR892B45m14timeout/A29m59SUCCESS,chưaVPS. FourShardR1
> local21PASS/9negative;172rawcommands giữ,amendment4total→6mandatoryjobs,
> 45mingiữ. Spec2026-12-14-c04-four-shard-execution;Tester/metadata/
> provenance/newCI6/main6/runtimecònmở. FullC01–C14giữ,motion7a→7bcuối.

> Bổ sung13/12 sauPR891/C0B3: main49112970654hai lượtB45phúttimeout,
> chưaVPS;khôngretry3. C04catalogscan chỉhelper/test/CI,actual283latestdistinct
> =266held+17current,CI12/negative5/Testerđạt. Docs/provenance/newPRCI/
> main4/runtimecònmở;applicationkhôngđổi. Motion7a→7bcuối.

> Mốc hiện hành13/12/2026 xem checklist03/12 và phụ lục6C12/12 trong
> cùng thư mục. C05/PR887,C06/PR888,C12/PR889 đãpháthành;C04/PR890
> đãgộp634e nhưng mainCIhai lần timeout, đang cân bằngCI trướcdeploy.
> Bằng chứng C01–C14/locale/signed/device/Safari cònmở;motion7a→7bcuối.
> Các checkpoint cũ bên dưới là lịch sử, không phải hàng đợi mới.

> **Tiếp tục02/12 — Antigravity hoạt động,05đang nghiệm thu:**
> Thử lại theo báo hạn mức mới của Owner đã nhận đủ3báo cáo nguồn
> Giọng nói/Nhạc/thông báo chung bằng4ExtraHigh; không login/account/
> settingschange. PhiếuNhạc từngtimeout vìrgtreo, đã nối đúngphiên
> trảreport; không phải quota. Findings được review một lần, nhánh
> khôngchứng minh/initialmarkup/navmapping/styleheld không nhậnLIVEbug.
>
> `VOICE-UPLOAD-SELECTION-COPY-05` sửa đúng2appinsertions cho câu tệp
> STT/Clone,RED18=6/12→combined51PASS. Haihistoryhelpers+18inputhookfiles
> giữ oldassertion/fixture/BASE; pressureJS8/Py10 vàoldJS70/Py68PASS.
> Native đã đạt36ca/12PNG/0lỗi;12ảnh đã kiểm hash và mở3ảnh,
> POSTregister1/login3/logout0/locale2MATCHED/STOP0/source5giữ.
> Checkpointd3777534 gộp mainPR848 đúnghợp, không đổi SubDub.
> Reviewđộc lập source/test/workflow Critical0/Important0, không reruntest.
> CI/PR/merge/Webdeploy05còn mở. Spec/plan/Tester riêng02/12.
> Trước06 có followup hẹp: style staged cũ10px/#9acfc6 nhạt trên nền
> sáng trongảnh;05chỉsửa chữ, không nhận contrast/readabilityPASS.
> Tiếp06VoiceStudio18keys đã chuẩn bị câu chữ, chưaapp/test; sau đó
> Music/generic theo dependency; phần đã giaoPR847vẫnđược bảo vệ.
> Không coi toàn bộlocale/auth/responsive/AX/device/offline/signedUIđạt.
> Motion vẫn LAST; toàngoal chưa hoàn thành.

> **Mốc hiện hành 02/12/2026 — FLOW04 đã cập nhật Web:**
> PR847 đã merge/runtime `ebd5a96712529995b062655d31f922529fc7e8a2`,
> tree `973504287de6579d20943accc05df76df218ea2f` đúng bản kiểm
> `bc0f8598`. CI46705150227 hai nhóm thành công, bằng chứng thực
> 18trang/456trường hợp/456PNG đã kiểm. Web-only46712496882 thành
> công; runtime,8nguồn,3dịch vụ,health và public8+8+17 khớp.
> Receipt Issue689/comment7316306564 đọc lại44033ký tự chính xác;
> PR847body7324ký tự chính xác. Không còn gate phát hành FLOW04 chờ.
>
> 24hàng/71giá trị VI/EN/ZH đã đổi, một ZH giữ; ngoài24tuple ứng
> dụng giữ nguyên. Native18ca/24chữ/18PNG phủ2key tự tới được;
> 22key unit-only. PR846/phần Phụ đề & Lồng tiếng được giữ nguyên.
> Các dòng FLOW04 chưa đổiapp/test/chưaCI bên dưới là lịch sử.
>
> Tiếp tục đúng trọng tâm: ba phiếu READ-only độc lập cho phần Giọng
> nói còn lại, Nhạc/âm thanh và thông báo dùng chung. Chưa có finding
> hay quyền BUILD mới: ba phiên Antigravity hiện trả lỗi hạn mức,
> không phải lỗi mã hoặc đăng nhập; mốc thử lại chỉ là ước tính.
> Không tạo PR trống, không tự sửa trước hai lỗi cùng tiêu chí.
> Toàn goal vẫn ACTIVE; auth/races/fullAX/responsive/device/Safari/
> offline/signed-production còn mở, Motion LAST.

> **Mốc có hiệu lực 01/12/2026 — STEPS03 đã giao, FLOW04 bắt đầu:**
> PR844/Library02 đã giao trước; PR845/11câu hướng dẫn nay cũng đã
> merge/runtime`e05f3a3410ad5c562016d7c36e51c2eff9569e54`,tree
> `5b424b5a2e4950048cddb1a90dd0fed62d64511e` exacttestedf661de12.
> CI46672201919SUCCESS25m42s/5m07s,actual18page/456record/456PNG
> đãkiểm; Web-only46679003135SUCCESS,8sourcehash/3services/health/
> public8+8+17khớp. ReceiptIssue689/comment7307520576đọc lại10286
> ký tựexact,PRbody6907exact. CI1failurePythonno-opidentity giữlịch sử;
> AG1dònghelper+testmớiRED5/3→106PASS70.22s,khôngnớiassertion.
>
> Tiếp đúng `VOICE-FLOW-COPY-04`, spec01/12 riêng:24câu trạng thái/
> kếtquả/biểumẫutựnhiên, bốnnhóm6keyproposal-onlyAGExtraHigh.
> Chưa đổiapp/test, chưa nhậnproposal/RED/GREEN/nativeCI của FLOW04.
> Nhữngmốc pendingLibrary02/STEPS03 dưới đây là lịch sử. Toàn goal
> ACTIVE,auth/race/fullAX/responsive/device/Safari/offline/signedUI
> vẫn mở;MotionLAST. KhôngBot/engine/provider/ví/PayOS/ENV/datathật.

> **Mốc có hiệu lực mới nhất 01/12/2026:** VNG01/PR843 đã giao:
> merge/runtime32ae94bb, CI46569221475 có artefact thật18 trang/
> 456 bản ghi/456 ảnh; Web-only46596100170 đạt, đối chiếu bản phục vụ
> và tài nguyên8+8+17 khớp. Receipt Issue689/comment7290427857
> đọc lại21447 ký tự, PR843 body5469 ký tự. Không fullauth/signedUI claim.
>
> Tiếp đúng thứ tự `VOICE-NATURAL-LIBRARY-02`, spec riêng01/12:
> tám câu thư viện/kết quả, raw primary21 trong cụm55 đạt; i18n16 đạt.
> Native local12 trang/24 chữ/18 ảnh đã đạt trên38e10da3; bốn khóa khác
> unit-only. JS history11, cụm263 Node cũ và Python65 đạt; metadata/
> provenance/CI/phát hành còn mở. Các mục VNG01 pending bên dưới là
> lịch sử. Toàn goal ACTIVE; các cổng rộng auth/AX/device/Safari/offline/
> signed production vẫn mở; Motion LAST. Không Bot/engine/provider/ví/data.

> **Mốc có hiệu lực mới nhất 01/12/2026:** PR841(VSP) đã giao trước đó;
> PR842(`AUTH-WORKSPACE-STALE-SESSION-01`) nay đã merge/runtime
> `1d42e089ff752ac0845bc0595252bde36775521c`, tree`7f20a1af`.
> CI46524563841 kiểm artifact thật18trang/456bản ghi/456ảnh đạt;
> Web-only deploy46548574647 thành công, VPS7hash/3dịch vụ/health và
> tài nguyên8direct+8versioned+17cache khớp. Receipt cùngIssue689/
> comment7289759213 đọc lại33317ký tự, PR842 body4834ký tự.
> Signed-production UI/fullauth chưa được chứng minh. Các dòng pending
> VSP/phiên cũ bên dưới là lịch sử, không ghi đè mốc này.
>
> Tiếp theo đúng thứ tự: `VOICE-NATURAL-GUIDANCE-01`, chỉ tám lời hướng
> dẫn từ điển theo [spec](../specs/2026-12-01-voice-natural-guidance.md);
> test AntigravityR2 đã ghépRAWexact; BASE3đạt/12lỗi câu chữ lên15đạt
> sau đúng8dòngi18n. Cụm81ca78đạt/3STToldFAIL,0lỗi mới; i18n16đạt,
> history11Node/16Pythonđạt. Native24ca/60help/24PNGđãđạt trên9ca07c85,
> 0lỗi/hostSTOP0/5hashheld;phát hành vẫn mở. Whole goal
> ACTIVE, các cổng auth/AX/device/Safari/offline/signedLIVE giữ mở,
> Motion LAST. Không đổi Bot/engine/provider/ví/PayOS/ENV/dữ liệu thật.

> **Phụ lục VNG01 sau CI đầu:** PR843HEAD70a4d5e1CI46560028771red
> 3oldDocumentdictcomparators,new15pass. Test-onlyfinite8rowinverse
> đãkhôiphục137JS/77Pyđạt0lỗi/0skip,giữoldassertions/fixtures/BASE;
> app/native24giữ. Metadata245/provenance/CInewHEADtrướckhimerge/
> Webdeployvẫnmở,cùngPR843khôngtrackerhayPRmới.

> **Mốc nghiệm thu mới hơn — VSP local:** Candidate `644fd1c9d73807c9092c525fc5e1363fe921dd4d` (tree `52099156f7958a35f521fbe5c9f1aea52ba79cf2`) đã đạt9ca nhãn/bảo vệ,6góc nhìn thật `VI/EN/ZH × tts/saved`,6PNG được kiểm và3hostSTOP0; đối chiếu lịch sử đã phục hồi71Node/51Python,0lỗi/0skip. Nhóm66Voice vẫn ghi đúng63đạt/3lỗi STT nền tương đương, không nhận cả nhóm xanh. Mã ứng dụng vẫn chỉ6dòng Antigravity.
>
> Phần VSP “chưa đo/chưa patch” trong các checkpoint cũ bên dưới nay là lịch sử. Metadata, nguồn cuối/provenance, CI/PR/merge/Web deploy và biên nhận của VSP vẫn chờ; runtime phục vụ khách vẫn PR840 `c87640a6`, signed production chưa kiểm. Xem [spec VSP](../specs/2026-11-30-voice-speed-preset-locale.md), Issue689/comment7284086417; toàn goal ACTIVE, Motion LAST.

> **Mốc cập nhật mới nhất (30/11/2026 — có hiệu lực cao hơn các mốc cũ/pending-local bên dưới):** Nhánh `codex/voice-speed-preset-locale-20261130`, mã nguồn/merge hiện tại `c87640a67481b6e3e48ef0e93b90acdee2961933`. Mục tiêu tổng toàn bộ WebApp đang **ACTIVE** theo đúng thứ tự ban đầu (**Motion đứng cuối cùng — LAST**). Tài liệu bằng chứng SDFL: `../specs/2026-11-30-saved-draft-locale-evidence.md`.

## Trạng thái đo thực tế mới nhất (PR #840 & SDFL cục bộ có giới hạn)

- **PR #840 đã giao và kiểm chứng:** HEAD kiểm thử `574e9f6b2226af6b4a521023eff0d9ec3831a947`, merge/runtime `c87640a67481b6e3e48ef0e93b90acdee2961933`, cùng hash toàn cây `34e64d77541699cbe3a0348863bed1797dd1415e` (`22` tệp). Thay đổi ứng dụng chỉ gồm `2` khối trong `static/portal/integration.js` (`+10/-5`) cho định danh tính năng `voice_tts`, alias `/voice/create -> /voice/tts` và save/resume.
- **Kiểm thử cục bộ PR #840 (tách riêng, không cộng gộp):** `15` test mới đi từ BASE `11 PASS / 4 FAIL` lên `15 PASS`; tổ hợp focused đạt `72 PASS`; kiểm tra metadata `214` tệp + `1` mục tiêu đạt `PASS`; bộ lịch sử giữ tách biệt (`380 PASS` Node, `283 PASS` Python).
- **CI & Deploy PR #840:** CI run `46435311598` đạt **SUCCESS** (`2` jobs, `18` trang, `456` bản ghi, `456` hash PNG thực tế). Deploy web run `46442156577` là đợt **deploy/restart thực tế chỉ cho phần Web** đạt **SUCCESS** đúng commit merge `c87640a67481b6e3e48ef0e93b90acdee2961933` (`7` hash runtime/source khớp, tracked clean, `toanaas-web.service`, `toanaas-bot.service` và `nginx.service` active, health hợp lệ, `8` tệp public trực tiếp + `8` versioned + `17` cache bytes khớp, `0` lỗi).
- **Giới hạn xác minh phát hành & biên nhận:** Chỉ phần kiểm tra runtime/tài nguyên/health sau deploy mang tính read-only, **chưa** phải UI LIVE có đăng nhập; chưa có deploy mới cho đợt xác minh SDFL sau đó. Biên nhận ghi tại Issue `#689` comment `7278444064` và PR `#840` comment `7282790696`.
- **SDFL (`AUTH-WORKSPACE-SAVED-DRAFT-LOCALE-01`) — chấp nhận cục bộ có giới hạn (`6` dòng native mới):** Chạy trên nguồn `574e9f6b` (cây `34e64d77`): `EN` (`3 PASS`) rồi `ZH` (`3 PASS`), mỗi locale đạt đủ cả `3` `savedDraftCases` chức năng (`AC1`–`AC3`); `3` dòng `VI` trước đó giữ `PASSED_HELD` (không chạy lại; không chạy lại `72`/`380`/`283`/CI `456`).
- **Bối cảnh môi trường & 3 AC chức năng thực tế (`EN`/`ZH`):** `2` host tạm tại `localhost` (`390x844`, light, reduced motion) chạy với tài khoản tạm đăng nhập thật + DB tạm (mỗi host có `server.exitCode = 0`, không bị chặn ranh giới, `0` lỗi ngoài/trang/console, `STOP 0`, giữ `5` hash nguồn/cây/clean), gồm đổi locale `POST 1` kèm CSRF + đọc lại profile/từ điển/HTML `lang`, và đủ 3 AC chức năng: `AC1 NATIVE_SAVE_PERSISTED` (nút Lưu thật → `draft POST 1` → thẻ danh sách thật chứa đúng 1 mục), `AC2 NATIVE_RESUME_EXACT` (nút Khôi phục thật → `detail GET 1` → form TTS chính khôi phục script/xuống dòng/`male`/`speed 0.85`/`volume 0`), `AC3 PERSISTED_AFTER_DOCUMENT_RELOAD` (`hard reload` xóa RAM/mặc định, thẻ đã lưu vẫn còn, Khôi phục `detail GET 2` trả đúng toàn bộ trường).
- **Bằng chứng ảnh SDFL & giới hạn độ phủ:** Đã kiểm chữ ký/bytes/hash của `4` PNG và xem ảnh đại diện sau reload (`2` ảnh mỗi locale có trạng thái cuối dự kiến giống nhau; ảnh chỉ là bằng chứng minh họa, không phải `AC3`): `EN` `37284` bytes (SHA-256 `53707c41775bad7eb96c1e34d27806dbabdf92587bfff62cf54d9006d4cb2dc0`), `ZH` `38646` bytes (SHA-256 `706a3902237c46abf6a32fda4628069c0ce2b67f5fab52f49f60793d48144e83`). Lưu ý `4` tệp ảnh ≠ `4` tổ hợp giao diện độc lập (chỉ chứng minh `2` tổ hợp locale/viewport), **không** chứng minh motion, full contrast, full AX hay Save/Resume production có đăng nhập.
- **Biên nhận SDFL & phạm vi tệp trợ giúp:** Đã nối biên nhận `SDFL-NATIVE-SIX-20261130` vào Issue `#689` comment `7278444064` (`12168` ký tự). SDFL có bổ sung `2` tạo tác helper cục bộ do Antigravity soạn ngoài repo (host `28` dòng, runner `188` dòng) và không sửa tệp ứng dụng nào; Root chỉ ghép cơ học chính xác (không tự viết logic app/helper/test mới) và không thay đổi login, account hay settings.

## Lỗi tách biệt & Hạng mục vẫn MỞ (OPEN — giữ nguyên thứ tự mục tiêu tổng)

- **Lỗi mới `VOICE-SPEED-PRESET-LOCALE-01` (OPEN — Issue `#689` comment `7284086417`):** Cả `2` ảnh thực tế `EN` và `ZH` đều lộ ô chọn tốc độ vẫn hiển thị `"Chậm (0,85×)"` vì preset Voice dùng khóa tương đối `option.speed.*`, còn bộ render chung cần khóa đầy đủ (`9` bản dịch `voiceUi.option.speed.*` đã có sẵn, khóa trần chưa có). Pha test VSP vẫn đang tiến hành (R1 đã báo `BLOCKED` và Root đã bổ sung dữ kiện public về renderer/field cho R1A; chưa có bản vá app, kết quả `RED`/`GREEN`, native, CI hay delivery). Không che lỗi này sau `6` dòng SDFL.
- **Các yêu cầu tổng thể giữ nguyên OPEN:** `R217-03` (`SOURCE_GREEN_RUNTIME_OPEN`), `W3 OPEN`, toàn bộ mục tiêu tổng `OPEN` (**Motion đứng cuối — LAST**), cùng các yêu cầu chưa chứng minh về auth/race/`401`/thứ tự chuẩn, full AX/responsive/đa thiết bị/Safari/offline, Save/Resume production có đăng nhập, phủ toàn bộ locale và đầu ra thật của provider.
- **Bất biến phạm vi an toàn:** Không thay đổi Bot, engine, provider, ví, PayOS, ENV, backend, auth, workflow hoặc dữ liệu thật (`PROVIDER_CALLS = 0`, `WALLET_MUTATIONS = 0`, `PRODUCTION_DATA_WRITES = 0`).

> **Lưu ý lịch sử:** Mọi mốc cập nhật `pending-local` cũ và lịch sử lỗi nền xuất hiện bên dưới đều là **tài liệu lịch sử**, giữ nguyên vẹn không xóa hoặc thay thế; mốc `30/11/2026` ở trên là trạng thái có hiệu lực mới nhất.

---


> **Checkpoint `2026-11-30` — `AUTH-WORKSPACE-SAVED-DRAFT-01`** · `STATUS: LOCAL_ALIAS_NATIVE_PASS_RELEASE_PENDING`
> Xem đầy đủ tại [spec `2026-11-30-workspace-draft-native-alias.md`](../specs/2026-11-30-workspace-draft-native-alias.md) (Issue `#689` / `7278444064`).
>
> - **Candidate & phạm vi:** `codex/workspace-draft-native-alias-20261130` (BASE `0855b7ca` → `3ac25778`, tree `632f6f39`); `2` block (`+10/-5`) trong `static/portal/integration.js` cho `voice_tts` (`/voice/create` ↔ `/voice/tts`). Không sửa backend/auth/CSRF/provider/wallet/Bot/workflow hay copy UI khách.
> - **App & Chrome VI:** `15` ca JS mới (`BASE 11/4` → `15 PASS`); batch JS ảnh hưởng `72 PASS, 0 FAIL, 0 SKIP` (`1630.5458ms`); Chrome native `VI 390x844 light/reduced` đạt `3 AC PASS` (`1` POST + `2` GET, `2` PNG cùng endstate `38834` bytes, SHA-256 `baf1e36a...`).
> - **Hồi quy tách riêng:** Node `5` file `380 PASS, 0 FAIL, 0 SKIP` (`2868.8613ms`, không cộng vào `72`). `LATEST_BEFORE_DISPATCH` thay thế riêng cổng Python R2 `PENDING` cũ: `5` file Python **`283 PASS, 0 FAIL`** (`exit 0`, `11.14s`, không chạy lại app/native/Node).
> - **Trạng thái giao hàng & còn mở:** Chưa push/PR/CI/merge/deploy SDF; Bản đã triển khai giữ `c9200c31` (PR `#838`); `SIGNED_UI_LIVE=NOT_TESTED`. Toàn mục tiêu `ACTIVE`, `R217-03=SOURCE_GREEN_RUNTIME_OPEN`, `W3=OPEN`, `EN`/`ZH`, full auth, race/`401`, Safari/device, AX, responsive, offline, provider output, `Motion LAST` vẫn `OPEN`.
> - **Nguyên tắc lịch sử:** Không gộp lỗi ATC baseline cũ thành PASS; giữ nguyên toàn bộ nội dung lịch sử bên dưới.

## Checkpoint mới nhất — 30/11/2026 (`WORKSPACE-LOCALE-EVIDENCE-DOCS-01`)

> Phạm vi lịch sử: các đoạn đang chờ bên dưới là ghi chép lịch sử; checkpoint này chỉ cập nhật các sự kiện WDR và 12 AC locale cục bộ khớp bên dưới, không đóng hàng loạt toàn bộ mục mở hoặc tuyên bố hoàn tất mục tiêu tổng.

- **Trạng thái đợt hiện tại (`DOCS_ONLY`)**: nhánh tài liệu `codex/workspace-locale-evidence-20261130` (từ BASE `c9200c31a98ab3d6e1410b7d082701cb43be683c`) đang ở trạng thái giao tài liệu `PENDING` (chưa chạy CI/merge mới cho nhánh tài liệu); không thay đổi mã nguồn ứng dụng, test, workflow hay triển khai/restart mới.
- **WDR — `DELIVERED_BOUNDED` (PR `#838`, Issue `#689` / bình luận `7272883952` — `9783` ký tự)**:
  - Mã & phạm vi: tested HEAD `7b3818e9eb87bd2700887c3681bf1c1acff94ddc`, merged/runtime `c9200c31a98ab3d6e1410b7d082701cb43be683c`, whole-tree `7c2201979dc1f5da4d41accfd037eb3326a358bb`; `21` tệp (phạm vi app đúng `3` caller blocks + `36` dòng chèn trong `static/portal/integration.js`; không sửa helper/API/retry/auth/CSS/locale/backend/wallet/Bot/route-engine/provider/ENV/workflow/dữ liệu).
  - Test app & cục bộ: trên BASE `a1f62392` (`5` PASS, `21` wrong-toast FAIL) lên `26` unit test mới PASS + `31` test cũ = `57` unique Node PASS; `1` lượt chạy thực tế VI `390x844` dark/reduced-motion cạn `3` GET retry / `4` attempts hiển thị thẻ lỗi thật, `falseSuccess: false`, bấm `Làm mới` thành công (`2` PNG đã kiểm tra hash và xem, `0` lỗi). Hai test thứ tự phản hồi cũ giữ trạng thái `NOT_REACHABLE_BY_FILTER_UI` / `NOT_MEASURED`.
  - CI & deploy: First CI `46403682137` (`23` PASS / `3` FAIL chỉ ở comparator logout toàn nguồn cũ; helper/pressure `374` Node / `251` Python PASS — không cộng vào `57` app tests; `202` metadata rows / `1` Python PASS; mốc ATC `167/4/3` & `601/52` giữ nguyên); Final CI `46406762781` `SUCCESS` (`18` trang, `456` bản ghi xác thực / `456` PASS, `456` PNG hashes; artifacts `15373154745` & `15375345724`); Web-only deploy `46412844593` `SUCCESS` (backup+forward từ `88e3a630`, `7` source hashes khớp, `8` direct / `8` versioned / `17` cache asset bytes exact, chỉ restart Web); receipt PR `#838` `7277709561` (`1952` ký tự), PR body `2753` ký tự. Vẫn giữ `SIGNED_WORKSPACE_PRODUCTION=NOT_TESTED`.
- **Locale signed Voice/Music EN/ZH — `12 AC LOCAL_PASS` (Issue `#689` / bình luận `7275406471` — `3337` ký tự; không thêm tính năng mới)**:
  - Trên cùng nguồn `7b3818e9eb87bd2700887c3681bf1c1acff94ddc` (`c9200c31a98ab3d6e1410b7d082701cb43be683c`), `4` lượt Chrome localhost `390x844` (`Music EN/ZH` dark, `Voice EN/ZH` light) dùng tài khoản QA tạm đăng nhập thật + lưu preference qua CSRF cho kết quả đúng `12` AC cục bộ mới (chi tiết tại [docs/superpowers/specs/2026-11-30-signed-voice-music-draft-evidence.md](../specs/2026-11-30-signed-voice-music-draft-evidence.md)); không tính lại mốc VI `3`/product, keyboard (`30`/`462` names/`432` Tabs/`30` PNG) và hydration (`6`/`18` fields/`6` PNG) đang `PASSED_HELD`, không gộp `60` quan sát ready/copy thành `60` AC.
- **Phạm vi mục tiêu tổng vẫn mở**: mục tiêu tổng vẫn `ACTIVE`, `R217-03` giữ `SOURCE_GREEN_RUNTIME_OPEN`, `W3` giữ `OPEN`, `Motion` giữ `LAST`; chưa chứng minh `signed production`, canonical server-saved draft/order/race, expiry/`401`, session/route races, full AX/screen reader/thiết bị thật/Safari/offline cache/all responsive/full motion hay đầu ra provider.

## WDR — kết quả mới nhất 30/11/2026, chờ phát hành

PR #838 đã có. CI `46403682137` dừng ở ba so sánh toàn nguồn cũ; hai
phiên Antigravity đã xử lý hữu hạn phần kiểm tra,374 Node/251 Python
đạt0 lỗi/0 skip. Mã ứng dụng không đổi; chờ CI mới trước merge/deploy.

Candidate `a98cd6a0`: đã áp đúng đề xuất Antigravity, thêm 36 dòng ở ba
caller; 26 ca mới đạt sau BASE 5 đạt/21 lỗi, 31 ca liên quan đạt.
Một tình huống VI390 tối/giảm chuyển động đã chứng minh tải lỗi không báo
thành công và Làm mới hoạt động; hai ảnh có hash, không lỗi ngoài dự kiến.
Giữ nguyên API/hydrator/auth/copy/CSS và nguồn ngoài ba cặp thay thế.
Đang hoàn tất hồ sơ/Tester/metadata; chưa push/CI/merge/deploy bản này.
Mốc đề xuất OPEN/NOT_RUN bên dưới là lịch sử trước khi chạy.
Không đóng thứ tự phản hồi, race/AX/device/Safari/offline/signed production.
Goal vẫn ACTIVE, Motion LAST; bằng chứng cũ đã đạt không chạy lại.

## Cập nhật 30/11/2026 — WDR-DOCS R1 (`OPEN`, Issue #689 / comment 7272883952)
- Mốc hiện tại: BASE `a1f62392` (PR `#837` `DOCS_ONLY`, tested `f2c385c4`, CI `46381596156`: 2 jobs, 18 pages, 456 records, 456 PNG hashes; không deploy/restart, runtime vẫn `PR83588e`).
- Lỗi thực đo tại `f2c385c4` (VI `390x844` dark/reduced, filter + ngắt mạng có kiểm soát cạn 3 retry `GET` / 4 attempts): thẻ `"Chưa thể tải bản nháp"` cùng tồn tại với toast `"Đã áp dụng bộ lọc thư viện bản nháp."`; native retry thành công (`2` PNG hashes, `0` lỗi/request ngoài sở hữu). Lần single-abort trước là `NOT_MEASURED` (bỏ sót retry app).
- Spec liên kết: [docs/superpowers/specs/2026-11-30-workspace-draft-feedback.md](../specs/2026-11-30-workspace-draft-feedback.md) — sửa đúng 3 caller (`workspace-drafts-filter`/`filter-clear`, `workspace-drafts-page`, `workspace-drafts-refresh`) trong `static/portal/integration.js` bằng `workspaceDraftRequestIsCurrent` + trạng thái `ready`; giữ nguyên `hydrateWorkspaceDrafts`, thẻ lỗi, retry và API.
- Trạng thái & bằng chứng: `OPEN` / `NOT_RUN` (chỉ mới đề xuất đặc tả + 26 behavior unit tests độc lập; chưa viết/chạy test, chưa sửa code, chưa CI/merge/deploy).
- Ranh giới bảo vệ: không chứng minh 2 response-order gốc, pagination thực tế, cross-account native, route race, full auth/AX/Safari/offline hay signed production; `keyboard 30` & `hydration 6` giữ `PASSED_HELD`; Motion giữ `LAST`.
- [ ] Root duyệt spec `WDR-DOCS R1`, sau đó chạy test-first 26 cases, vá 3 caller, xác minh native retry VI `390x844` và CI trước khi tích hợp.

## 30/11/2026 — PR835 đã giao; bằng chứng bổ sung có giới hạn

- **Trạng thái mục tiêu:** `ACTIVE` | **W3:** `OPEN` (mục này chỉ thay thế các dòng `PENDING` bên dưới tương ứng với PR835 và các hạng mục giới hạn dưới đây; giữ nguyên toàn bộ lịch sử cũ và chưa kiểm tra các trang thật sau đăng nhập trên Web phục vụ khách).
- **Mốc mã nguồn PR835:** tested HEAD `89d426c9ee5b7b7b6711b65bd906f0642a002b34`; merged và runtime `88e3a6305cbf3427bf74f44ae35da65ae9d83e75`; tree `5393761f889d3a62e26739a272259782e05b17b4`.
- **CI và deploy chỉ riêng web:** CI `46323499511` thành công 2 nhóm, 18 trang, 456/456 bản ghi và đã xác minh 456 hash PNG thực tế. Deploy chỉ riêng web `46327203510` thành công với 8 source hash, đúng 3 dịch vụ và health, cùng byte của 8 tài nguyên trực tiếp, 8 tài nguyên gắn phiên bản và 17 tài nguyên cache.
- **Kiểm tra sau deploy và biên nhận:** 8 view công khai, 24 mẫu hover ổn định hoặc focus bằng phím Tab thật, 8 ảnh PNG, 0 lỗi và không có bất thường hay submit ngoài ý muốn; 8 hash CSS thực tế được phục vụ và 8 hash auth khớp chính xác. Biên nhận tại Issue 689 (comment `7263620197`) và PR835 (comment `7265082303`) đúng 1184 ký tự; 4 checkbox PR chỉ đánh dấu sau khi đọc lại xác nhận.
- **KEYBOARD-02 (phạm vi mới có giới hạn):** 30 view localhost mới (`VI/EN/ZH × login/register × 390 light, 768 light/dark, 1440 light/dark`; chiều cao `844`, giảm chuyển động), 462 tên AX thực tế, 432 bước Tab, 30 ảnh PNG, 0 phát hiện hay lỗi, mã thoát host 0 và giữ nguyên nguồn. 6 view `390 dark` gốc và 5 chuyển hướng máy chủ đã đạt ở KEYBOARD-01 và được giữ nguyên kết quả (`PASSED_HELD`, không phải hạng mục `PENDING` hay chưa kiểm tra) nên không chạy lặp lại trong KEYBOARD-02. Bằng chứng công khai: Issue 689 (comment `7264657626`).
- **HYDRATION-01 (6 kịch bản mới):** 6 kịch bản mới (không phải 6 tổ hợp view duy nhất mới); request GET cục bộ thực tế được giữ rồi thả nguyên vẹn không đổi; giữ nguyên 18 danh tính, giá trị và thuộc tính ô nhập cùng form, focus, vị trí con trỏ `[3, 8]` và sai lệch hình học `<= 1px`; vùng social được thay thế; 6 ảnh PNG, 0 lỗi hay submit ngoài ý muốn, mã thoát host 0. Bằng chứng công khai: comment `7264753188`.
- **Thứ tự việc còn lại:** auth, draft và tranh chấp (`races`) chưa có bằng chứng → phần responsive và accessibility còn thiếu bằng chứng (không bao gồm 6 view `390 dark` gốc và 5 chuyển hướng máy chủ vì đã đạt ở KEYBOARD-01, `PASSED_HELD`, không chạy lại) → thiết bị thật và Safari → offline và cache → các trang thật sau đăng nhập trên Web phục vụ khách → motion làm cuối cùng.
- **Ngoài phạm vi mục tiêu:** Backend, Bot, route-engine, provider, ví, PayOS, ENV và dữ liệu thật.

---

**Ngày lập:** 2026-10-16
**Chương trình:** `WEBAPP-UIUX-PARITY-20261016`
**Nhánh tài liệu:** `webapp-plan-r116` → push vào `webapp-checklist-r116`
**Mục tiêu:** có một thứ tự thi công duy nhất, một checklist có trạng thái và các spec đủ cụ thể để người thực hiện không phải đoán.

### Tiếp nối30/11/2026 — PR834 đã giao; khép một màu focus khó đọc

PR834đãgiaoCI46314959067/18trang/456records/456PNGthực,
Web46318351092/runtime04ff62e27584239eb1e9d527f36f9bf825607f7e.
Támnguồn/dịchvụ/health/assets8+8+17,public6views/9messages9corrections/
6PNGđạt;receiptIssue7260121766/PR7263806276đọclại,bốn ôtick.
Cácmốc nativevalidationPENDING dướiđây làlịchsử.

AUTH-ENTRY-KEYBOARD-01 khôngappchange:6viewsVIENZH390dark/reduced,
90namedcontrols/84Tabsteps/skipmain/toggleEnter,5serverredirects,
6PNG/0finding/errors/sourceheld. W3partial,khôngwholeAX.
Ảnhlộ chữHiện/Ẩnfocusdarkkhóđọc;đãđo3.055997:1.
PhiếuAUTH-PASSWORD-TOGGLE-CONTRAST-01,Issue689/comment7263620197:
AG4ExtraHighR1exact1CSSpair,0workerfail;native72PASS/24PNG,
minlight5.33245/dark6.14693;Rootghépđúnghashc4691faa.
Newnativecomponent4GREENtrong167PASS;4FAIL3setupERRORsameBASE/0new.
Đangchốt metadata/pháthành riêng,không JS/auth/backend/motion changes.
Lifecycle/races/responsive/AX/devices/Safari/offline/signedproduction
vẫn mở;motioncuối.

### Tiếp nối30/11/2026 — PR833 đã giao; native input locale

PR833 đã giao runtimeb232a63284cb85b89123f836e0177cf4d2d2db7e,
CI46291863197 hai nhóm đạt/18trang/456bản ghi/456ảnh thật;
Web46312325723 thành công. Tám nguồn/dịch vụ/health,8+8+17tệp
và3publicVI/EN/ZH đạt. ReceiptIssue7259135886/PR7262955853 đọcđúng,
bốn ôtick. Các dòng Telegram/MFA/Register PENDING dưới là lịch sử.

Kế tiếp AUTH-NATIVE-VALIDATION-20261130,cùngIssue689/comment7260121766:
hai AG4ExtraHighR1,5pairs/mộttệp,216oldvaluesheld,+6=222;candidate27/27,
reviewkhôngfinding. Chrome9messages/9corrections/12guards/3ảnh đạt,
host0/0rows/errors/egress/submissions. Root chỉ ghép đúngcandidate.
Spec/plan30/11auth-native-validation-locale ghi scope/test-onlyhistory/
regression/delivery;chưa phát hành phầnnhập liệu,khôngnhận auththật.
Lifecycle/draft/race/responsive/AX/devices/Safari/offline/signedproduction
còn mở theo thứ tự;motion cuối.

### Tiếp nối29/11/2026 — PR830 đã giao; lời tạo tài khoản

PR830 giao runtime7fc8e31a686d007b607f2e6ffce28c0a024872c3,
CI46263522523 hai nhóm đạt/456ảnh thực;Web46266837549.
Tám hash nguồn/dịch vụ/health/8direct/8versioned/17cache khớp;
ba trang công khai/baảnhVI/EN/ZH390dark đạt,không POSTproduction.
ReceiptIssue689/7254875478 vàPR830/7256497713 đọcđúng1844ký tự.

Kế tiếp AUTH-REGISTER-FEEDBACK-LOCALE-01,cùngIssue689/7256220861:
AntigravityR1năm cặp,ba khóa mới,giữ180giá trị cũ;workerfailures0.
Raw12/12,review một lần,6HTTPthực/6ảnh,3account DBtạm,0error/
egress/block,host0;Rootghépđúnghash4906f2b9. Related564Nodeunique/
247Python đạt,2staticGitBASEfail cùngID,0mới;history59Node/
58Python vàreviewriêngkhôngfinding. Đang chốtmetadata/phát hành.

Ba audit AG đã trả kết quả thật,không cần đăng nhập lại. Telegram
pending không-im-lặng chưa có người gọi ở publicUI nên không coi
là lỗi hiển thị đã xác nhận. MFA/Telegramremaining/fullauth/draft/
race/AX/device/Safari/offline/signedproduction vẫn mở;motioncuối.

### Tiếp nối 29/11/2026 — PR829 đã giao; đúng ngôn ngữ khi đăng nhập sai

PR829 giao runtime `3decca55d105169a50e2094393075dabfb7a5f05`,
CI46254880947 hai nhóm đạt,18 trang/456 bản ghi/456 ảnh đúng hash;
Web46258413504 thành công. Tám hash nguồn/8direct/8versioned/17cache
khớp,Web/Bot/nginxactive. 48 trạng thái công khai VI/EN/ZH ở
390/1440,sáng/tối và12ảnh đạt,0lỗi/tràn/requestlạ. Receipt
Issue689/7254081691 vàPR829/7255668083 đã đọc lại,bốn bước đãtick.

Kế tiếp AUTH-LOGIN-ERROR-LOCALE-01, cùng Issue689/comment7254875478:
chỉ `/auth/login` + `LOGIN_DENIED`,ba khóa mới,bốn cặp Antigravity R1,
workerfailures0. CandidateAPI9/9 và3actualHTTPlocale đạt,review một
lần không finding;ghép đúng hash6f089b6d. Related507Nodeunique,
200Python đạt/2staticBASEfail cùngID,0mới;48Node/47Pythonhistory
vàreview riêng đạt. Đang chốtmetadata/nguồn/phát hành,không kiểm lại thừa.

Các phản hồi khác,auth/lifecycle/races còn thiếu,responsive/AX,
device/Safari/offline/phiên khách production vẫn mở;motioncuối.
Các mốc “chưa phát hành PR829” dưới đây là lịch sử.

### Tiếp nối 29/11/2026 — PR828 đã giao; lời trang đăng nhập

PR828 đã giao:CI46248839211 hai nhóm đạt,18trang/456bản ghi/
456PNG được kiểm hash;Webdeploy46251761181 thành công.
Runtimece312020d8bd90b69a215b9d060bbef2297b95bd,
câydb2029d522b8a5e0aca7b6a1cd938cdca4f4dc9bđúngbảnđãkiểm.
8sourcehash/8direct/8versioned/17cachekhớp,Web/Bot/nginxactive.
ReceiptIssue689/7253371352 vàPR828/7254384413 đọcđúng2051ký tự,
bốn bướcPRđãtick. Không mở lại bản logout vừa giao.

Nhánhcodex/public-auth-natural-20261129 từđúngruntime,cùngworktree.
AUTH-PUBLIC-NATURAL-01,Issue689/comment7254081691:
baAntigravity4ExtraHighproposal,R1Abrand doRootphiếu gây lặp,
workerfailures0.49giá trị/mộttitle trongportal-auth.js,177keyorder/
unownedvalues vàmọilogicngoàiphạmvi giữ;ghépcơhọc đúnghashdd7c3757.
Rawprimary30unique theoledger27copy+3brand,không lặp để cộngsố.
Browser96viewunique/12ảnh+3branddelta/3ảnh+3native-locale-click;
0error/tràn/egress,hostexit0. Review46nonbrandvalues+title khôngfinding;
brandexact3deltađãkiểm. Reader404Node/139Pythonunique đãkhép theo
ledgergiữ+failed-only;4staticBASEfailgiữ,0mới. History73Node/
72Pythonunique,reviewNOFINDINGS. Đangchốtmetadata/pháthành.
HaioracleCJKđộdàidoRootđặtđãbỏ,chỉaffected-only,khôngworkerfail.

Server-message locale,auth/lifecycle/races còn thiếu,responsive/AX,
device/Safari/offline/phiênkháchproduction vẫn mở theo thứ tự.
Motioncuối;toàngoalactive. Các dòng chưapháthànhPR828dưới làlịch sử.

### Tiếp nối 29/11/2026 — Giữ ngôn ngữ sau đăng xuất

PR827 đã giao đầy đủ theo bằng chứng bên dưới, không mở lại.
Phụ đề & Lồng tiếng đã kiểm trên ứng dụng thật với tài khoản thử:
15 cặp ngôn ngữ/AC riêng biệt VI/EN/ZH,390×844;12 ảnh thật được
đối chiếu;6 host exit0,0 lỗi trang/console/request lạ/host block.
Bốn chế độ,âm lượng,công tắc,kho giọng,tải lại và A→đăng xuất→B
đã đạt trong phạm vi này;không suy thiết bị thật/Safari/production.

Lộ đúng một lỗi giao diện: EN/ZH về đăng nhập tiếng Việt sau logout.
Antigravity4ExtraHigh lượt1 đã trả hai edit trong integration.js;
Root ghép cơ học,không tự viết logic ứng dụng. Chín raw primary đạt
theo ledger8giữ+1affected;EN/ZH chỉ chạy lại AC5,đều đạt.
Backend/cleanup/epochs/POST/error/helper/tiền/provider/motion giữ.
Lớp đầu vào kiểm thử cũ hữu hạn hai record:17Node/15Python pressure
và ba comparator hồi phục đạt;208ca liên quan trước đó giữ.

Đã khép source-reader891Node theo296giữ+595resume,466Python;
metadata113tệp32PASS/1WindowsPOSIXunchanged/0mới,compileexit0.
Tiếp theo:cố định nguồn/provenance,một PR đúng nguồn,
kiểm trên kho,rồi merge và cập nhật riêng Web theo quyền đã có.
Chưa phát hành bản logout. Cùng Issue689/comment7253371352;
spec2026-11-29-auth-draft-subdub-mounted. Goal vẫn active.
Sau đó giữ thứ tự:auth/draft/races còn thiếu→responsive/accessibility
→thiết bị thật/Safari→offline/cache→phiên khách trên web→motion cuối.
Những dòng “chưa có bằng chứng mounted” dưới là lịch sử đầu lượt.

### Cập nhật 29/11/2026 — Đã giao PR #825; rà phần trang công cụ

Đã giao tiếp PR827:CI46240984685hai nhóm SUCCESS,18trang/456bản ghi/
456ảnh hash thực đã đối chiếu;Webdeploy46243883299SUCCESS.
Runtime65a58a9292ffed64729e3005c480aa2a991f6397,
câyd31fc284d9d2de1f66178feee3657ca3ebfe7cadđúngbảnđãkiểm;
8sourcehash/8direct/8versioned/17cachekhớp,Web/Bot/nginxactive.
ReceiptIssue689/7251412063vàPR827/7253307320đọcđúng1942ký tự,
bốn gatePRtick. Những dòng “chưamerge/deployPR827” dưới là lịch sử.

Nhánh kế `codex/subdub-mounted-lifecycle-20261129` từ đúng runtime
65a58a92, cùngworktreecôlập. Không có codeSubDubmới hoặc bằng chứng
mountedmới;READ trước cho thấy testSD-B2 cũ chỉ chứng minh capture/
projection, chưa actualUIlogout/401/A→B. Tiếp theo là contractvàrunner
HTTPthậtcôlậptrướckhisuycólỗivàsửa. Voice/Music3ACCF94đãđạt
khônglàmlại. Không upload/estimate/confirm/provider/ví/data production.
Toàngoalactive,các mụccònmởgiữthứtự,motioncuối.

SubDubmountedđãđoVI390×844:5ACtheoledger3lượtđầu+2affected-only,
4ảnhthật/0console-pageerror/unexpected/hostblocks,hostexit0.
Actualmode/toggle/Voice-return/reload/UIlogout401/A→Bđạt;Bkhônggiữ
privateRestoreA58,mặcđịnh100. Khôngappwrite. LượtđầuAC4soentrymode
khác nhau là lỗi runner củaRoot,đã sửa vàkhôngtínhlỗiAntigravity.
Spec2026-11-29-auth-draft-subdub-mounted,Issue689comment7253371352;
EN/ZH/authremaining/races/AX/deviceSafari/offline/production/motionvẫn mở.

Tiếp nối cùng ngày: Dịch tài liệu đã được ghép cơ học đúng ba tệp ứng
dụng từ đề xuất Antigravity4ExtraHigh.158khóa mới/18record lời;thêm
riêng một lớp Documents và bốn rule hiển thị.106bài lời theo ledger
103+3;72màn/24ảnh,16px,min5,522:1,0lỗi/tràn/cột trống/kết nối ngoài.
218Nodeconsumer theo ledger195+2+21;50pressureNode/31Python đạt.
Pythonliên quan80PASS/15staticFAIL cùng15ID ởBASE,0mới;oldleaf2đạt
giữ và2sai khép. Reviewứng dụng khôngfinding;history Important đã
tái hiện/sửa/khép,leafPython khôngfinding. Đang chốt metadata/nguồn
để một PR,kiểm đúngHEAD,rồi cập nhật riêngWeb;chưamerge/deploy/LIVE.
Các dòng “chưa sửa ứng dụng” trong lượt READ dưới là lịch sử đầu ngày.

Phần Tài khoản và Ngôn ngữ đã được đưa lên web qua PR #825. Lượt kiểm
tra `46188045613` đạt cả hai nhóm: 18 trang, 456 bản ghi và 456 ảnh thực
tế đã được đối chiếu. Lượt cập nhật riêng Web `46190673688` thành công.
Bản đang chạy là `70a8fe9fd96005e034e5923588ddc6f63961340a`, cây
`b0d3d8d4ed921da0fe36458db53d15e003a595b7`, đúng bản đã kiểm.

Bảy tệp nguồn, tám tệp trực tiếp, tám tệp theo phiên bản và 17 tài nguyên
bộ nhớ đệm đều khớp. Web, Bot và nginx đang hoạt động. Biên nhận tại
Issue #689/comment `7238953042` và PR #825/comment `7245915553` đã
được đọc lại đúng 1.831 ký tự; bốn bước giao hàng của PR đã đánh dấu.
Tám tệp của PR #826 được giữ nguyên, không sửa phần đó. Các mốc
“chưa phát hành PR825” bên dưới là lịch sử, không mở lại việc đã giao.

Nhánh tiếp theo `codex/customer-workspace-wording-20261129` bắt đầu từ
đúng bản đang chạy, dùng cùng chỗ làm việc đã cô lập và giữ nguyên mười
tệp trạng thái cũ. Lượt rà mới dùng phần dựng giao diện thật trên
`/documents/translate` ở VI/EN/ZH: mỗi màn hình có 29 thành phần biểu
mẫu/liên kết; vẫn còn lời giải thích nội bộ ở biểu mẫu, ghi chú, trạng
thái và khối kết nối cuối trang. Trang đã có trong danh sách đăng ký;
chưa dùng điều đó thay bằng chứng mở trang bằng phiên đăng nhập thật.

Phải chốt đủ lời cố định đang hiện trên trang này trước khi giao việc,
không chỉ sửa mười vị trí đã chọn trước rồi để sót phần khác. Chưa sửa
mã ứng dụng trong lượt rà này. Các phần độc lập sẽ được giao bằng ít
nhất ba đề xuất riêng, không cùng ghi vào mã ứng dụng. Giữ nguyên nút,
quyền, giá trị và nội dung khách.

Sau đó mới tiếp tục bản nháp Phụ đề & Lồng tiếng, đăng nhập/đăng xuất,
đổi tài khoản, kết quả trả về, bàn phím/trình đọc màn hình và các cỡ
màn hình; rồi thiết bị thật, Safari, mất mạng và phiên khách trên web.
Chuyển động vẫn là bước cuối. Toàn bộ mục tiêu chưa hoàn thành.

### Cập nhật28/11/2026 — PR824đãgiao;tiếptụcgọnlờivàngônngữ

CUSTOMER-NATURALđãgiaoPR824:CI46139279275haiSUCCESS,18trang/
456bảnghi/456ảnhđốichiếu.Webdeploy46141881531SUCCESS,runtime
2817dd9d221e04aa45945165ae60d5838cf9d920/cây9807ba77đúngbản.
7sourcehash/8direct/8versioned/17cachekhớp;Web/Bot/nginxactive.
ReceiptIssue689/7235804418vàPR824/7238862093readbackđúng,bốnôPRđãtick.
ĐãgiữPR823nguyênvẹnkhihòamain,khôngghiđènguồnrealtime/fixturebênkia.

ĐợttiếptheoCUSTOMER-LANGUAGE-CLEANUPcóspec/plan28/11cùngIssue689,
contract7238953042.BASEđúngbảnvừagiao,nhánhcodex/customer-language-cleanup-20261128.
Bađầura:10nhãntàikhoản/thiếtlập;bỏduynhấtdòngmãmặcđịnhkhông
cầnhiện;trangchọnngônngữchỉgiữlựachọn/nútlưu/cảnhbáocầnthiết.
22rawprimarybanđầuREDđúngchỗ;lượtđầu10đạt,lượtchỉsửatênbảnđịa12đạt.
BaAntigravity4ExtraHighđãtrảđềxuấtcôlập,48recordđượcghépcơhọc;
haiappfile,15khóacũ+1mới;Rootkhôngtựviếtlogicứngdụng.42lượt
trìnhduyệtđúngkhungđạt,0lỗi/tràn/kếtnốingoài;ràđộclậpứngdụngvà
phầnhistorymớikhôngfinding.10Nodepressure/4Pythonleafvàcác
readerliênquanđãkhépđúngphầnsai,khôngđổipin/assertioncũ.
Đangchốttàiliệu/nguồntrướcbảnkiểmtrênkho,gộpvàcậpnhậtWeb.
PR825CI1chỉcònmộtoldZHsectionfinderđãfailed-onlykhép;khôngđổiapp.
29/11mainnhậnPR826/a75ad840:đãgiữtámfileupstreamblobexact,
workflowmain+hailệnhtest,haiJSONgeneratedtạolại;khôngsửaphần
realtime/extension/tiền.Haifilecâuchữgiữnguyênhashđãkiểm;C6vẫnmở.

Bướcsau:ghichúmặcđịnhworkspaceđãcóđườnghiểnthịthật,rồicác
bảnnháp/lifecycle/race/AX/responsive/thiếtbị/Safari/offline/phiên
productioncònmở;motioncuối.KhôngBot/route-engine/provider/tiền/
ENV/dữliệuthật.Khôngcoi141casecủaPR824làtoàngoalhoànthành.

### Cập nhật28/11/2026 — tài liệu đã giao;đang chốt lời tài khoản

DOCUMENT-NATURALđã giao PR822/CI46116572440/Webdeploy46119482936,
runtime469f7006/cây798ae1dfđúngnguồn;456bản ghi/ảnh đạt,receipt
Issue689/7234371401 vàPR822/7235734862đọc lại. Không làm lại đợt này.

CUSTOMER-NATURALkhóa hai recordứng dụng:413khóa cũVI/EN/ZH và một
nhãn xác thực hai bước. Antigravity4ExtraHighchỉ trả đề xuất;Root ghép
cơ học,không tự viết logic. Checklist/spec/Tester riêng cùng28/11
giữ mọi lỗi đã tìm và các lượt kiểm gộp/recovery,không reset số lần sai
hoặc tính thiếuphiếu củaRootcho worker. Đang khép ảnh đúngkhung,
ràsoát,tài liệu/provenancevàphát hành;mục này chưa tickdeployed.

Thứ tự sau giao đợt này:ngôn ngữ riêng/ghi chú mặc định và tên giá trị
máy chỉ khi xác nhậnđường hiển thị thật→bản nháp Phụ đề&Lồng tiếng/
lifecycle/race/AX/responsive cònthiếu→thiết bị/Safari/offline/phiên
production→motionM-FINALcuối. KhôngBot/route-engine/provider/tiền/
ENV/dữ liệu thật. Khôngđóng toàngoal bằng riêng134đề mục lời hoặcCIxanh.

### Cập nhật28/11/2026 — lời hướng dẫn tài liệu đã kiểm tại máy

AUTH-RETURN đã giao PR821/runtimeCF94, CI46056807355 và
Webdeploy46059896569; mốc “đang khép AUTH” bên dưới giữ làm lịch sử.
Voice3ca vàMusic3ca bản nháp đã đạt ở đúng nguồn CF94, không kiểm lại.

Theo yêu cầu lời tự nhiên, DOCUMENT-NATURAL chặn phần việc kế tiếp:
bốn phiếu Antigravity4ExtraHigh độc lập,60record/304khóa/912giá trị,
ba tệp ứng dụng; Root không tự viết logic ứng dụng.34raw primary,
176Node lịch sử/liên quan,9Python theo ledger,12lượt trình duyệt và
2lượt VI tối đạt trong phạm vi. Reviewer độc lập không có finding.
Spec2026-11-28-document-natural-wording và manifest cùng ngày là nguồn
checklist; đang chuẩn bị phát hành, không coi đã chạy trên production.

Sau khi giao đợt này mới tiếp tục các chữ còn xác nhận ở ghi chú mặc định
và thiết lập, rồi bản nháp Phụ đề & Lồng tiếng/các mục còn mở. Không sửa
khóa dịch chết hoặc trang studio cũ khi chưa có đường hiển thị thật.
Không đóng toàn goal; auth/lifecycle/AX/thiết bị/Safari/offline/phiên
production còn mở, motion giữ cuối. Không Bot/engine/provider/tiền/data.

### Cập nhật28/11/2026 — AGC đã giao, AUTH-RETURN-01 đang khép

AGC PR820 đã merge/deploy: CI46039186914 haiSUCCESS/456QA,
Webdeploy46043920049SUCCESS;runtimefc9aef43/tree642a89fe.
Receipt689/7224786017 vàPR820/7224787056 exact; các mốc AGC pending
bên dưới giữ làm lịch sử, không còn là trạng thái hiện tại.

AUTH-RETURN-01 có hai worker4ExtraHigh trả proposal đúng lượt1,
chỉ hai helper;88primaryGREEN,syntax/protectedoutside exact.
Mountedactualapp4flow/8ảnh390×844:VI/API,EN/internal,ZH/dot,ZH/validlang;
wrongpassword→A→logout→B cùngcontext,0pageerror/console/unknownrequest.
Finitehistory120Node/120PythonPASS;recovery3NodeFAIL khép với8selected
PASS,Python2physicalreaderPASS;oldpin/fixture/assertions giữ nguyên.
Spec/plan riêng2026-11-28-auth-return-html-targets;exactCI/release còn mở.
Broaderauth/draft/race,AX/device/Safari/signedproduction vẫn mở;
motion M-FINAL vẫn cuối, không Bot/engine/provider/tiền/data.

### Cập nhật27/11/2026 — GSC đã giao, AGC đang bàn giao

PR819 đã merge và triển khai Web-only: CI46021673561 hai SUCCESS,
QA456/456;deploy46027449612;runtime5f316f29/tree8bcfab62.
VPS/source sạch/ba dịch vụ/health;7direct+7versioned+17cache khớp,
receipt Issue689/7222538286 vàPR819/7222538994 đọc lại exact.
Những mục GSC pending ngay bên dưới là mốc trước giao hàng,không hiện trạng.

Kế tiếp AGC giữ guards/actions và chỉ sửa thông báo thao tác/Support/
Operations VI/EN/ZH;22proposalrecords/2appfiles. Native129PASS với ba
payment cases đã dùng constant thực; consumer222 vàGallery130 đều khép
failed-only. Node source179/snapshot34,Python198 pressure đạt;
browser108cảnh/36guard,input16,target44,0error/tràn/egress.
AGC chưa merge/deploy; docs/Tester/provenance/exactCI còn đang khép.
Auth/draft,AX/responsive còn thiếu và signed-production giữ mở;
motionM-FINAL01..06 vẫn cuối. Không mở Bot/engine/provider/tiền/data.

### Cập nhật27/11/2026 — PR818DELIVERED, GSC vẫn mở

- [x] GPC/GPR đã giao PR818/runtime29e0c154;CI45975827455 haiSUCCESS,
 Webdeploy45980538327SUCCESS;tree/assets/cache/receipt readback đúng.
- [x] GSC-DATA117row/351value và420native expansion đã khóa; không phải
 tự dịch nội dung khách. Leaf/taxonomy/backend local có bằng chứng.
- [x] GSC client55currentnessPASS sauworker/reviewgap;54taxonomyPASS;browser54native
 cảnh390/768/1440,sáng/tối,0lỗi/tràn/egress. Local, chưa phát hành.
- [x] GSC history QA:7failure đã đo→finiteleaf70PASS/composed135PASS,
 Pythonhistory51PASS;fixture/pin/kỳ vọng giữ,không sửaappđể lùiUI.
- [x] GSC mountedactualapp3locale390×844:profilefirstsignedshell→
 filter/detail/clipboard/newMemorynote exact;0unexpected/pageerror/consoleerror,
 serverexit0,DBtạm. Không phảiproduction/device/Safari/PWAcache/motion.
- [x] Pythontransport75pressurePASS;static/mount/stale7PASS/1BASEFAIL
 cùng immutableBASEproof;CIwiring chỉhai native runlines,YAML/byteguard0.
- [x] Consumerclosure121file:3121PASS giữ;40observedFAIL ở28file→
 40PASS/0FAIL/0SKIP/0ERROR sau169finitepressure;không lặp3121PASS.
- [x] RuntimecontractGSC7219170926 đã công bố đúngfile sauOwnerduyệt;
 readbackexact16416ký tự,publicationblockerđãgỡ.
- [x] PR819firstCI46006189663FAILPythoncollection;QA-onlyrecovery
 187pressurePASS và255consumer253PASS/2BASE-equivalent,
 warningtarget1GREEN;0appchange/0expectedpinchange.
- [ ] GSC sourcecommit/provenance/CI→PR→merge→Webdeploy→
 runtime/assets/cache/receipt;firstheadc2824cf1 đãpush,đangpushQArecovery
 vào cùngPR819;chưamerge/deploy.
- [ ] Signed-production/authdraft/Admin/actionBlockReason/AX/device/Safari
 vẫn theo thứ tự checklist;không suy PASS từ asset parity.
- [ ] MOTION M-FINAL vẫn làm cuối;không Bot/route-engine/provider/wallet/
 PayOS/ENV/schema/production-data mutation.

Chi tiết duy nhất của lô:
`docs/superpowers/specs/2026-11-27-gallery-native-runtime.md`.
Các trạng thái release cũ bên dưới là mốc lịch sử, không ghi đè delivery.

## 1. Phạm vi và hàng rào an toàn

Phạm vi của plan là WebApp standalone gồm customer shell, product lanes, Admin shell,
UI/UX, locale, accessibility, responsive, motion và bằng chứng browser/live. Bot/Core
chỉ là nguồn tham chiếu parity; không sửa repo Bot trong plan này.

Trong lượt lập tài liệu này **không** được:

- gọi provider trả phí, tạo job thật, trừ/nạp Xu, sửa PayOS hoặc dữ liệu production;
- đổi route, action, field, capability, CSRF, idempotency, revision hoặc server-owned data;
- đổi brand xanh dương/xanh ngọc và nền tối xanh navy thành màu đen/tím;
- merge, deploy VPS hoặc gọi API làm mutation;
- đóng một mục chỉ bằng HTTP 200 hoặc source PASS khi chưa có runtime evidence.

Các hạng mục engine/bridge/provider/wallet/PayOS được ghi ở wave deferred để không bị
bỏ sót, nhưng chỉ mở khi Owner giao task riêng và qua safety gate.

## 2. Nguồn sự thật đã đối chiếu

| Nguồn | Trạng thái dùng trong plan |
|---|---|
| `reports/audit/WEBAPP-BOT-PARITY-UIUX-MASTER-CHECKLIST-20261010.md` | checklist cũ, giữ lịch sử và bằng chứng source |
| `reports/audit/WEBAPP-E0-FULL-UIUX-ACCEPTANCE-R215-20261015.md` | source gate 5/5, browser acceptance còn mở |
| `reports/audit/WEBAPP-E0-MOTION-LIFECYCLE-COMPOSITOR-R216-20261015.md` | motion source gate xanh; live drift R216-H/R216-L/R216-P còn mở |
| `reports/audit/WEB_CUSTOMER_ADMIN_MASTER_INVENTORY_AND_GAP_MATRIX.md` | 31 capability, 139 customer entrypoints, 41 admin surfaces; real-output/bridge gap được phân loại |
| `docs/superpowers/plans/2026-10-14-webapp-uiux-motion-replan-r198.md` | thứ tự R207→R216 và motion backlog trước đó |
| PR #647 / HEAD `f59eacf63a49534854dc7cde06e5baed6546dc58` | baseline remote hiện tại; PR còn mở, chưa merge/deploy |

### Bằng chứng hiện tại không được suy rộng

- Source/static: Node suite gần nhất `469 passed`, focused gates xanh, syntax và
  `git diff --check` xanh theo R216.
- Live read-only chưa phải `LIVE_PASS`: mobile landing còn clipping/FAB bundle cũ,
  `/features → /login?next=/features` còn CTA locale cũ trong bundle, auth-product
  surfaces sau đăng nhập chưa có ma trận evidence.
- Không có bằng chứng live cho Product Video, Image AI, Voice clone, Music generation,
  Smart Multi SubDub, autopost channel bridge hoặc admin duyệt tác vụ khách; các mục
  này phải giữ `OPEN/BLOCKED`, không ghi PASS.

## 3. Chuẩn thiết kế bất biến

Đây là chuẩn nghiệm thu cho mọi surface, không phải lời gợi ý chung chung.

### 3.1 Màu và chữ

- Giữ semantic token xanh dương/xanh ngọc và dark canvas xanh navy trong
  `static/portal/portal.css` và `static/portal/portal-theme.css`; không thêm palette đen
  thuần hoặc tím làm màu chủ đạo.
- Light/dark phải có cặp chữ/nền đạt WCAG AA: chữ thường ≥ 4.5:1, chữ lớn/UI ≥ 3:1;
  focus ring không được chỉ khác bằng màu nền.
- Type scale cố định: body 16px (mobile không nhỏ hơn 16px), helper 14px, label 14–16px,
  heading trang 32px desktop/28px mobile, section 24/20px, card title 18px; line-height
  body 1.5, heading 1.2–1.3. Kiểm tra chuỗi dấu tiếng Việt `Ẫ Ặ Ệ Ộ Ỡ Ự ỷ ẳ` ở mọi weight.
- Fixed chrome của VI/EN/ZH dùng đúng một ngôn ngữ. Trong tiếng Việt chỉ giữ
  tên riêng phù hợp như `Telegram`, `PayOS`, `TikTok`, `Facebook`; các từ chung
  `Media`, `Studio`, `Content Studio` phải dùng nhãn tiếng Việt đúng ngữ cảnh.
  Chỉ giữ định dạng tệp tiêu chuẩn khi cần chọn/nhận biết tệp; không dùng mã hay
  thuật ngữ triển khai làm lời hướng dẫn khách. Không dịch ID, URL hoặc nội dung
  khách hàng; không tự thay dữ liệu nguồn. Quy định này thay allowance cũ.

### 3.2 Bố cục, component và thao tác

- Spacing scale chỉ dùng 4/8/12/16/24/32/48px; radius 12px cho field/card và 16px cho
  panel lớn; border 1px theo semantic token; không đặt số lẻ tùy ý.
- Mobile-first, breakpoint evidence bắt buộc ở 320/375/390/414/768/1024/1440px; không
  có horizontal overflow. Bảng rộng chuyển thành card dọc hoặc wrapper cuộn có nhãn.
- Mọi target chạm/click ≥44×44px, khoảng cách giữa target ≥8px; icon-only button có
  accessible name và dùng SVG hiện có, không dùng emoji làm icon.
- Mỗi form có label thật, helper/error ngay cạnh field, trạng thái disabled/loading/
  success/failed/guarded; không dùng placeholder thay label.
- Mỗi surface có một CTA chính, CTA phụ đặt sau disclosure; trạng thái động phải ghi
  rõ `draft`, `đang xử lý`, `hoàn tất`, `bị chặn`, `cần thử lại` và output thật/không có.

### 3.3 Motion và hiệu năng

- Chỉ animate `transform` và `opacity` trong hot path; cấm `transition: all`, `left`,
  `width`, `height` cho scroll/drag. Micro interaction 150–300ms, entry 240–450ms,
  exit nhanh hơn entry; easing ease-out/ease-in, không dùng linear cho UI.
- Auth render chỉ có một entry lifecycle; async hydration không giết animation hoặc
  làm thay đổi chiều cao provider. Scroll reveal phải xuất hiện khi phần tử vào viewport,
  không tạo vùng trống chờ một nhịp cuộn.
- `prefers-reduced-motion: reduce` tắt parallax/stagger và vẫn giữ trạng thái nội dung;
  cleanup observer/RAF/timer/listener khi unmount hoặc đổi route.
- PWA install CTA chỉ hiển thị sau `beforeinstallprompt` thật hoặc hướng dẫn có trạng
  thái; không để FAB che nội dung. Mục tiêu đo runtime: CLS < 0.10, LCP ≤2.5s, INP ≤200ms
  ở viewport đại diện; nếu chưa đo được ghi `RUNTIME_UNAVAILABLE`.

## 4. Thứ tự wave duy nhất

Không nhảy wave. Mỗi wave chỉ chuyển sang `CLOSED` khi checklist và evidence của wave
đó đều xanh.

### W0 — Baseline, evidence ledger và source/live drift

Khóa SHA, inventory route/product/admin, protected contracts, live defects và trạng thái
QA runtime. Cập nhật checklist ngay sau mọi lần verify. Đầu ra: spec R217-00.

### W1 — Shell, responsive và visual foundation

Sửa theo thứ tự mobile header/overflow → type/spacing hierarchy → dark/light contrast →
table/card stacking → PWA placement. Không làm motion để che layout lỗi. Đầu ra: R217-01.

### W2 — Locale purity và copy convention

Quét fixed chrome customer + admin + product lanes ở VI/EN/ZH; tách fixed copy khỏi
server data; khóa duplicate key và fallback sai ngôn ngữ. Đầu ra: R217-02.

### W3 — Auth lifecycle, first paint và accessibility

Giữ skip link, main target, server/guard boundary hiện có; kiểm tra auth async, provider
reservation, skeleton, focus, keyboard, error/empty/guarded. Đầu ra: R217-03.

### W4 — Product IA/UX theo lane, lấy flow Bot làm tham chiếu

Mỗi lane chỉ một workspace chính, có input → options → preflight → confirm → progress →
result/recovery; có báo cáo thật và boundary rõ khi engine/bridge chưa sẵn sàng. Chia nhỏ:

1. Image: tạo ảnh AI, chỉnh sửa ảnh, upload/reference, preset, output gallery.
2. Voice: giọng mặc định, giọng lưu/tải lên, preview, clone/voice library, export.
3. Music: nhạc nền và nhạc có lời trên một hub, preset, lyrics/instrumental, preview,
   output/history.
4. SubDub: một giao diện với phụ đề gốc, dịch phụ đề, lồng tiếng, combo; chọn 1/nhiều
   giọng, Smart Multi auto-detect, thư viện giọng liên kết Voice, ngôn ngữ theo catalog.
5. Video: product lanes, AI edit và manual edit, scene/timeline, upload/reference,
   progress, result/download/recovery.
6. Content/Workboard/Free Tools/Notes/Projects: tạo, lưu, sửa, phiên bản, lịch,
   publishing boundary, empty/loading/error và handoff.

Đầu ra: R217-04…R217-08; mỗi lane có một spec hẹp và test riêng, không gom refactor.

### W5 — Admin/customer visibility và permission presentation

Rà soát Admin shell theo chiều dọc, menu, operations, billing/top-up, jobs/assets,
customer directory, support, audit, reliability, ERP data views. Mọi tác vụ khách phải
chỉ ra record/request/job/report tương ứng; owner thấy toàn bộ, role khác theo policy.
UI-only contract được nghiệm thu trước; bridge/RBAC/server mutation ghi deferred nếu
chưa có bằng chứng backend. Đầu ra: R217-09.

### W6 — Motion lifecycle và perceived performance

Chỉ mở sau W1–W5 source gate. Đóng lần lượt auth render, skeleton/CLS, hover/focus,
scroll reveal, compositor, reduced motion, popup gesture, PWA readiness, then trace
CLS/LCP/INP/FPS. Đầu ra: R217-10.

### W7 — Authenticated QA matrix và parity evidence

Dựng fixture QA cô lập không provider/wallet mutation; ma trận route×locale×theme×viewport
cho customer và Admin; kiểm tra keyboard/focus, console/network, persistence, state
transitions và output boundary. Không dùng production làm QA. Đầu ra: R217-11.

### W8 — Live read-only recheck sau delivery hợp lệ

Chỉ đọc runtime sau khi code đã được Owner cho phép delivery. Recheck các defect live
R216-H/L/P, chụp DOM/screenshot/console/network/asset fingerprint, so sánh SHA. Không
merge/deploy trong plan này. Đầu ra: R217-12.

### W9 — Deferred technical program (không thực thi trong lượt tài liệu)

Giữ danh sách không được quên: Web-to-Bot adapter và real output polling/download cho
Video/Image/Voice/Music/SubDub, Smart Multi backend, autopost channel token bridge,
support ticket bridge, Admin cross-bridge trace, manual top-up approval wiring. Các mục
này chỉ mở bằng task riêng có Owner gate `PROVIDER_CALLS=0`, `WALLET_MUTATIONS=0` cho QA
và không được đánh tráo thành UI PASS. Đầu ra: R217-13 deferred register.

## 5. Quy tắc nghiệm thu và trạng thái

Trạng thái hợp lệ: `TODO`, `SOURCE_GREEN_RUNTIME_OPEN`, `LIVE_DRIFT_OPEN`, `BLOCKED`,
`DEFERRED`, `CLOSED_WITH_EVIDENCE`. Một spec chỉ đóng khi có:

1. diff đúng allowed paths và không đụng protected contracts;
2. lệnh verify ghi số pass/fail thật, `git diff --check`, syntax phù hợp;
3. browser evidence tương ứng (DOM + screenshot + console/network + viewport) nếu spec
   yêu cầu runtime;
4. checklist cập nhật cùng commit hoặc commit kế tiếp, có SHA và ngày;
5. báo cáo trung thực `PROVIDER_CALLS`, `WALLET_MUTATIONS`, `PRODUCTION_DATA_MUTATIONS`,
   `DEPLOY`, `LIVE_PASS`.

Không coi `MERGED`, `HTTP 200`, hoặc source-only test là live success.

## 6. Lệnh kiểm tra chuẩn

```powershell
node --test tests/r215-full-uiux-static-acceptance.test.mjs
node --test tests/r216-motion-lifecycle-compositor.test.mjs tests/current-main-motion-static-gates.test.mjs
node --test tests/*.test.mjs
node --check static/portal/portal.js
node --check static/portal/portal-auth.js
node --check static/portal/portal-motion.js
git diff --check
```

Khi QA runtime được cấp, bổ sung browser matrix theo R217-11; không thay các lệnh trên
bằng kiểm tra thủ công không có output.

## 7. Điều kiện dừng của lượt này

Lượt hiện tại chỉ tạo tài liệu và push branch. Không sửa mã nguồn sản phẩm, không chạy
provider, không login/mutation, không merge/deploy. Sau khi push, báo cáo SHA/link và
dừng chờ Owner mở wave tiếp theo.

## Tiếp tục được Owner mở — 29/11/2026, đăng ký rồi đăng nhập

PR831 đã giao runtime966d4a2b qua CI46278339100/Web46281970042.
18trang/456bản ghi/456PNGhash và6publicview/6PNG đạt;receipt
689/7256220861 vàPR831/7258670638 đọc lại đúng,không productionauth.

Spec kế tiếp `2026-11-29-mfa-feedback-locale.md`:hai proposal độc lập
Antigravity4ExtraHighR1,10cặp UI trong portal-auth.js;183giá trị cũ/
luồng xác thực giữ,27giá trị mới. Raw39 và6HTTP/DOMtạm đã đạt,
reviewmột lần;Rootghépbyteexact39137968,khôngsửalogicngoàiproposal.
History/regression/Tester/sourceCI/deliveryriêng còn mở. Không nhận
realMFAfactor hoặc signeddestination từ doubles/toast trước navigation.
Phần còn lại của goal giữ theo checklist;motion vẫn là bước cuối.

### Lời Telegram nhìn thấy — 30/11/2026

PR832đãgiaoCI46284364909/Web46289842938/runtimeace84172,
18trang/456PNG và3publicviews;receipt689/7258216101/PR832/7259775900.
Spec `2026-11-30-telegram-feedback-locale.md` chỉ2visibleerrorcases,
startinstruction+completiontoast:twoAG4ExtraHighR1/exact9pairs,
42candidate+6isolatedfailureHTTP/DOMPASS,reviewNOFINDINGS.
210oldvalues/orderheld,6newvalues,total216;Rootghépbyteexactd6d4a2a8.
Hiddenpending/refreshfalse/unknownresumecatchgiữ. History/regression/
Tester/sourceCI/delivery củaTGriêngcònmở;khôngnhậnBot/Telegram
verificationthật. Goalgiữnguyênphạmvi,khôngprovider/ví/ENV/data,
motioncuối.
