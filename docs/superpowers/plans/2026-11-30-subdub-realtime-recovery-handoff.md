# Kế hoạch bàn giao: xử lý dứt điểm SubDub dịch và lồng tiếng trực tiếp

Ngày bàn giao: **30/11/2026, giờ Việt Nam**. Trạng thái: **PLAN / CHƯA NGHIỆM THU LIVE**.

## 1. Chỉ đạo của chủ dự án và cách sử dụng tài liệu

Chủ dự án yêu cầu ghi toàn bộ việc đã làm và hướng xử lý lên GitHub để người nhận tiếp tục đúng hướng. **Lượt bàn giao này chỉ viết kế hoạch, không sửa tiếp mã chạy, không sửa cấu hình VPS, không merge, không triển khai và không chạy thêm bài thử live.** Các công việc bên dưới dành cho người được giao triển khai ở bước tiếp theo.

Đích cần đạt: mở một video nước ngoài đang phát trong trình duyệt, thu đúng âm thanh của video, có phụ đề gốc và bản dịch Việt liên tục, nghe được giọng Việt, điều khiển được phiên và có bằng chứng về chất lượng, độ trễ, độ ổn định cùng phí thực tế. Chủ dự án đã cho phép dùng tài khoản admin hợp lệ và chấp nhận chi phí Xu để kiểm thử hiệu quả.

Người nhận phải thực hiện theo thứ tự phụ thuộc trong mục 5, cập nhật kết quả từng bước tại **Issue #675**, liên kết commit/PR và bằng chứng. Không tự chuyển mục tiêu sang chỉnh giao diện chung, viết thêm demo mô phỏng, hoặc đóng việc sau khi sửa được thông báo lỗi. Nếu phát hiện nguyên nhân khác, ghi bằng chứng và điều chỉnh bước xử lý tương ứng; tiêu chí hoàn thành vẫn giữ nguyên trừ khi có chỉ đạo mới của chủ dự án.

## 2. Nguồn bàn giao và các mốc đã có

| Nguồn | Giá trị và cách hiểu |
| --- | --- |
| Issue điều phối đúng tính năng | [#675 — Realtime Translate & Dub](https://github.com/manhtoangreensky-wq/toan-aas-standalone/issues/675) |
| PR đã có bản sửa admission/ví | [#836](https://github.com/manhtoangreensky-wq/toan-aas-standalone/pull/836), nhánh `codex/subdub-live-wallet-readiness-20261130`, còn draft và chưa merge tại lúc bàn giao |
| Commit sửa mã đã xuất bản | `d14b6a19bb5f5a0cb9ce29c9a9d73306d5437e07` |
| Commit bằng chứng nguồn, trước khi thêm plan này | `be06a566ba5acea25fb5c59d309ead47be7728ce` |
| Web production đã đối chiếu trong lượt live trước | `88e3a6305cbf3427bf74f44ae35da65ae9d83e75`; đây là mốc đã quan sát, không thay cho việc đọc lại phiên bản khi triển khai tiếp |
| Báo cáo quan sát ban đầu | [SUBDUB-LIVE-20261130.md](../../reports/SUBDUB-LIVE-20261130.md) |
| CI của bản sửa đã kiểm tra | [Run 46337368367](https://github.com/manhtoangreensky-wq/toan-aas-standalone/actions/runs/46337368367), job `141580708848`: **failure** |
| Mẫu trải nghiệm chủ dự án gửi | [Facebook reel 2282644169190443](https://www.facebook.com/reel/2282644169190443), từ link share `1FDeGX9Ew8` |

Issue #689 thuộc đợt locale/UI khác, không phải nơi nghiệm thu realtime này. Liên hệ `Related to #689` trong mô tả PR cũ không làm cho mục tiêu realtime đã được nghiệm thu.

## 3. Những gì thực sự đã làm và giới hạn bằng chứng

### 3.1. Quan sát production trong phiên đã đăng nhập

| Hành động | Kết quả thực tế | Kết luận được phép |
| --- | --- | --- |
| Đăng nhập Web và đọc `/api/v1/auth/me` | Phiên hợp lệ, đã liên kết Telegram, `role=user` | Phiên được dùng chưa phải admin |
| Mở `/admin` | `REQUEST_DENIED`, thông báo chỉ quản trị viên được phép truy cập | Chưa có phiên admin dùng được trong lượt thử |
| Đọc `/api/v1/core/status` | `bridge_configured=true` | Có cấu hình; chưa chứng minh xác thực Web–Bot thành công |
| Đọc `/api/v1/wallet` | `ok=false`, `CORE_BRIDGE_UNAUTHORIZED`, không có số dư xác minh | Có lỗi ở đường đọc ví qua Core Bridge; chưa xác định nguyên nhân cấu hình cụ thể |
| Quan sát Studio | Hiện `0 Xu` sau khi đọc ví thất bại | UI đang biến số dư chưa biết thành số 0 |
| Bấm bắt đầu dịch/lồng tiếng tab Chrome | Trả 402 / `PRICING_NOT_CONFIGURED`, trước bước thu âm thanh | Phiên live chưa được cấp thành công; chưa có STT/dịch/TTS |
| Xem video tham chiếu | Video công khai dài khoảng 80 giây, có màn hình video và phụ đề nổi cùng bảng điều khiển | Chỉ dùng làm mẫu trải nghiệm; không phải kết quả của TOAN AAS |

Không nhận được phiên stream thành công, chưa gửi âm thanh, chưa có bản dịch thật, giọng đọc thật, SRT thật hoặc số đo hiệu năng trong lượt này. Không lấy dữ liệu này để chấm chất lượng provider. API thông tin tài khoản có thể ẩn định danh canonical; không suy việc thiếu ID trong JSON công khai thành tài khoản mất liên kết.

Đã đọc mã phía Web để xem đường admission và giao tiếp Core Bridge. Chưa có bằng chứng runtime đủ để kết luận sai token, HMAC, actor, đồng hồ hay base URL. Lỗi 402 có thông báo pricing cần được đối chiếu riêng sau khi đường đọc ví hoạt động; không mặc định mọi lỗi đều chỉ do số dư.

### 3.2. Bản sửa đã chuẩn bị trong PR #836

| Tệp | Thay đổi đã làm trước lượt chỉ viết plan |
| --- | --- |
| `copyfast_realtime_translate.py` | Khi không thể xác minh ví vì bridge chưa sẵn sàng, lỗi xác thực/mạng hoặc phản hồi sai, trả 503 trước khi cấp phiên. Số 0 đã xác minh vẫn theo admission 402. Giữ ngoại lệ admin hiện có cho `WALLET_LEDGER_UNRECONCILED`. |
| `static/portal/live-translate-studio.js` | Giữ số dư chưa biết, báo cần kiểm tra lại; làm mới tài khoản/ví khi Start; không tạo phiên nếu ví chưa xác minh; chặn Start trùng khi đang chờ. |
| `extensions/chrome-live-translate/popup.js` | Xử lý số dư chưa biết và thử lại tương tự Studio; chặn bấm Start trùng trong lúc kiểm tra trạng thái. |
| `tests/test_realtime_wallet_readiness.py` | 8 ca HTTP/ASGI admission với bridge giả lập trong môi trường cô lập. |
| `tests/live-translate-wallet-readiness.test.mjs` | 11 ca hành vi Studio/popup: ví lỗi, số 0 thật, phục hồi, không POST khi chưa sẵn sàng, Start trùng và ngoại lệ admin hiện có. |
| `.github/workflows/webapp-quality.yml` | Thêm bước chạy nhóm kiểm tra wallet readiness. |
| `reports/migration/preflight.json`, `reports/migration/web_inventory.json` | Đã refresh bằng chứng nguồn theo commit sửa mã. |
| `docs/reports/SUBDUB-LIVE-20261130.md` | Ghi quan sát production, giới hạn kiểm thử và điểm bàn giao ban đầu. |

Các thay đổi trên chưa sửa token, HMAC, quyền admin, số dư, giá, provider hay giao thức PCM/WebSocket và chưa được triển khai. Bản sửa admission chỉ làm trạng thái lỗi trung thực hơn; nó chưa chữa được đường dịch live.

### 3.3. Kiểm thử đã thực hiện trước khi chuyển sang plan

- Trước sửa: bộ Python mới thất bại 5/8, bộ Node lúc đầu thất bại 5/9 đúng các trường hợp ví chưa xác minh; ca Start trùng cũng tái hiện hai lần cấp phiên thay vì một.
- Sau sửa: **8/8 Python mới**, **11/11 Node mới** đạt. Khi chạy cùng sáu ca Python liên quan đã có: **14/14 Python đạt**.
- JavaScript syntax, Python compile và `git diff --check` đã đạt ở lượt sửa.
- CI xác nhận bước `Realtime wallet readiness regressions` **success** và bước bằng chứng migration **success**.
- Toàn bộ CI vẫn **failure** ở `Video Studio locale and navigation presentation regressions`. Ca lỗi: `tests/document-convert-customer-copy-source.test.mjs:45`, tên `151source pins protect148unchanged application files and exactly3changed sources`, lỗi `Unreviewed native label recovery source`, `0 !== 1`.
- Điểm cần truy tiếp: `tests/helpers/native-label-recovery-historical.mjs`, `tests/helpers/native_label_recovery_historical.py`, fixture `tests/fixtures/native-label-recovery-contract.json` và chuỗi helper gọi chúng. Chưa sửa lỗi này trong lượt bàn giao.
- Acceptance matrix realtime liên repo, các bước CI phía sau và authenticated QA bị **skipped**. Không gán PASS cho những bước chưa chạy.
- Các kiểm tra mới dùng VM, transport và dữ liệu tạm; không gọi provider trả phí và không chứng minh ASR/dịch/TTS live.

### 3.4. Truy cập máy chủ và trở ngại của môi trường thử

Đã nhận thông tin VPS `tg.toanaas.vn` và SSH từ chủ dự án. Lượt thử từ cloud tới IP trực tiếp trả `Network is unreachable`, tên miền trả lỗi phân giải tên, trước xác thực SSH. Đã tạo khóa SSH tạm ở môi trường thử, chưa có bằng chứng khóa được cài vào VPS và chưa đăng nhập thành công bằng khóa đó. Không cần sao chép khóa riêng hoặc đường dẫn khóa của máy cá nhân vào repo.

Kết quả này chỉ mô tả đường kết nối từ môi trường thử, không chứng minh VPS tắt hay khóa trên máy chủ dự án sai. Người nhận có thể dùng kết nối SSH đang hoạt động trên máy chủ dự án/Antigravity để xử lý vận hành trong công việc tiếp theo. Việc kết nối lại GitHub đã hoàn tất; đây là kết nối làm việc với repo, không cấp quyền SSH hoặc admin của sản phẩm.

## 4. Điều phải đọc lại trước khi triển khai

1. Đọc plan này, báo cáo 30/11, toàn bộ Issue #675 và cập nhật ngày 26/11 của issue. Phần hướng dẫn gốc của #675 là tài liệu lịch sử, không phải trạng thái runtime hiện tại.
2. Đọc router/schema hiện tại. Ví dụ cũ dùng `source_lang`, `target_lang`, `translate_and_dub` không trùng `CreateSessionRequest` đang có. Ở source `be06a566…`, tên trường là `source_language`, `target_language`; các mode là `CAPTION_ONLY`, `CAPTION_TRANSLATE`, `LIVE_DUB`, `LIVE_DUB_BILINGUAL`. Xác minh lại khi nhận việc, không copy payload cũ để kết luận API hỏng.
3. Cập nhật 26/11 đã ghi chính sách 2x SubDub, ví dụ `1.0 Xu/word` hoặc `2 Xu/block`, thay cho ghi chú `OWNER_DECISION_REQUIRED` cũ. Phải đối chiếu canonical rate card, đơn vị và receipt thật tại thời điểm test; không dùng câu cũ “không trừ Xu” làm điều kiện bắt buộc cho một phiên được tính phí hợp lệ. Quyền admin/miễn phí phải đúng chính sách thực.
4. Đọc workflow hiện hành: matrix realtime đang pin Bot `1319fcc68890d3713e2d66e043d353ad64c410e4`; các gate khác có thể pin revision khác theo hợp đồng riêng. Không tự đổi pin để vượt CI; xác định rõ source authority nào áp dụng cho từng gate và revision Bot thực chạy.
5. Giữ công việc này trong phạm vi realtime tab audio → ASR → dịch → TTS → phụ đề/điều khiển/xuất kết quả. Các kế hoạch SubDub UI lịch sử không phải bằng chứng engine realtime hoạt động.

## 5. Hàng đợi giao việc bắt buộc

Mỗi mã việc có một người chịu trách nhiệm trong đội thực hiện; người điều phối điền tên khi giao. Bảng này phân vai, không tự gán tài khoản GitHub hoặc gửi yêu cầu cho người khác.

| Thứ tự / mã | Người nhận theo vai trò | Công việc phải làm | Đầu ra và điều kiện chuyển bước |
| --- | --- | --- | --- |
| 0 — RT-00 | Điều phối + người có SSH | Đọc lại head PR/main, Web/Bot đang chạy, phiên bản extension, cấu hình đích dịch vụ và trạng thái tài khoản. Ghi kế hoạch tái hiện cho baseline/candidate. | Bảng revision, môi trường, dữ liệu thử, tình trạng từng blocker; biết rõ sẽ test source nào. |
| 1 — RT-01 | Người sửa mã + reviewer | Tái hiện ca CI lỗi trên đúng baseline/candidate; xác định fragment nào làm historical helper từ chối. Sửa tương thích nguồn và kiểm tra tương ứng theo thay đổi chính đáng. | Ca lỗi và nhóm bảo vệ liên quan chạy đạt; reviewer xác nhận không bỏ assertion, bỏ test, tự thay hash/fixture hoặc nới phạm vi source protection để nhận xanh. Sau đó toàn bộ gate đúng head phải chạy thật. |
| 2 — RT-02 | Vận hành VPS + người giữ Bot | Dùng kết nối SSH hợp lệ, kiểm tra endpoint Web→Bot, token, HMAC, actor, thời gian và mã lỗi server. Đối chiếu cấu hình thực nạp bởi dịch vụ; chỉ thay đúng mục sai rồi reload/restart có kiểm soát. | `/api/v1/wallet` từ phiên hợp lệ đọc được canonical wallet; xác thực đúng Web–Bot; health và log không có lỗi mới. Ghi nguyên nhân cùng cách sửa, chỉ báo có/khớp cho bí mật, không đưa giá trị vào GitHub. |
| 3 — RT-03 | Người phụ trách auth/ví + QA | Xác nhận tài khoản admin thật mà chủ dự án cho phép; kiểm tra role, ledger, rate card, provider readiness và admission của user. Phân biệt ví lỗi, số 0 thật, user có tiền và ngoại lệ admin được hỗ trợ. | Admin đúng quyền hoặc user đủ điều kiện tạo được phiên hợp lệ. Ví lỗi không cấp phiên và báo lỗi trung thực; số 0 thật giữ quy tắc hiện hành; không đổi role/số dư bằng đường tắt. Lỗi pricing còn lại được giải thích và xử lý riêng nếu có. |
| 4 — RT-04 | Người phụ trách Chrome/Studio | Trên Chrome thật, mở video nước ngoài, chọn đúng tab và chia sẻ audio. Kiểm tra cả Studio trực tiếp và extension đang phân phối. Xác minh audio vào và WebSocket thay vì chỉ nhìn trạng thái UI. | Có âm thanh nguồn không im lặng vào phiên, sample rate/PCM đúng hợp đồng, sequence/ack đúng và không tự thu lại giọng Việt. Hủy quyền chia sẻ/dừng nguồn phải thoát rõ ràng. |
| 5 — RT-05 | Người phụ trách engine Web/Bot | Chạy đủ ASR → bản dịch Việt → TTS → phát ra loa. Kiểm tra phân đoạn, bản tạm/bản cuối, thứ tự câu, chống lặp, timeout, retry có giới hạn và đệm/backpressure. Chỉ sửa nơi số đo chỉ ra lỗi. | Có transcript gốc, câu dịch và âm thanh thật tương ứng video đang phát; không sinh văn bản/giọng giả hoặc trạng thái thành công khi provider thất bại. Có số đo từng tầng để tối ưu đúng chỗ. |
| 6 — RT-06 | Người phụ trách client + QA | Kiểm tra phụ đề nổi theo mẫu, bật/tắt và âm lượng gốc/giọng dịch, Stop, Start lại, reconnect, mất audio track, lỗi provider, đóng tab; xuất SRT/VTT/JSON từ phiên thật. | Hiển thị dễ đọc, trạng thái đúng thực tế; không có nhiều session do bấm trùng, không trừ phí trùng, không mất/nhân đôi câu âm thầm. File tải được có nội dung và timeline khớp nguồn. |
| 7 — RT-07 | QA nghe/xem kết quả + người điều phối | Thực hiện bộ video ở mục 6, đối chiếu bản dịch từng câu, đo latency/cpu/memory/network và Xu thật. Lập danh sách lỗi theo tác động, sửa rồi thử lại đúng ca bị ảnh hưởng. | Đủ bảng số đo và đoạn video minh chứng; từng yêu cầu PASS/FAIL/BLOCKED có dẫn chứng; đạt ngưỡng mục 7. |
| 8 — RT-08 | Reviewer + người triển khai | Chốt đúng source đã kiểm, CI đầy đủ, rollout theo quy trình repo, có revision để rollback. Đối chiếu Web/Bot/extension thực chạy rồi lặp smoke test audio trên production. | Báo cáo cuối mục 8, demo thật trên production; chỉ đóng Issue #675 khi checklist được thỏa mãn. |

RT-01 và RT-02 có thể được đội thực hiện nghiên cứu độc lập khi có người phụ trách riêng; việc cấp phiên, test provider và nghiệm thu phải chờ đúng dependency. Không triển khai code có CI đỏ để thay cho xử lý nguyên nhân.

### Phân nhánh chẩn đoán khi bị chặn

- **Chưa đọc được ví:** dừng ở RT-02, truy xác thực/kết nối Web–Bot; không sửa UI thành có tiền.
- **Đọc ví được nhưng bị 402:** RT-03 đối chiếu role, giá, canonical balance và lý do admission; không coi auth đã sửa là toàn bộ pricing đã xong.
- **Tạo được phiên nhưng không có PCM/ack:** RT-04 kiểm tra tab audio, quyền capture, pipeline extension/offscreen và WSS.
- **Có audio/ack nhưng không có transcript:** RT-05 kiểm tra VAD/ASR và phản hồi Bot/provider.
- **Có transcript nhưng thiếu dịch hoặc tiếng Việt:** RT-05 truy riêng translation/TTS/định dạng audio/autoplay; không gán lỗi cho video nguồn nếu chưa đo.
- **Có đủ đầu ra nhưng trễ tăng dần:** đo thời gian từng tầng, độ dài hàng đợi và tốc độ phát TTS; điều chỉnh segmentation/buffering/catch-up theo số đo rồi thử lại. Không ưu tiên giảm Xu khi chất lượng chưa đạt.

## 6. Bộ thử live và cách đối chiếu bản dịch

| Ca | Dữ liệu và cách chạy | Bằng chứng cần giữ |
| --- | --- | --- |
| LIVE-A | Video tiếng Anh có transcript gốc chính thức, 60–120 giây, lời rõ, có câu phủ định/số liệu/tên riêng. Chốt URL và khoảng thời gian trước chạy; ứng viên đã tìm nhưng chưa test: [NASA SVS 14793](https://svs.gsfc.nasa.gov/14793). | Transcript chuẩn, bản dịch tham chiếu do người kiểm tra duyệt; đầu ra thực và đối chiếu ít nhất 20 câu qua các lượt thử. |
| LIVE-B | Một video ngôn ngữ khác mà pipeline thực sự hỗ trợ, ưu tiên tiếng Trung nếu có transcript; có nhịp nói khác LIVE-A. Không giả định hỗ trợ mọi ngôn ngữ chỉ vì có nhãn trong dropdown. | Cùng cấu trúc đối chiếu; ghi rõ ngôn ngữ nào đã được kiểm và ngôn ngữ nào chưa. |
| LIVE-C | Nguồn nói liên tục ít nhất 10 phút; thử tab đổi trạng thái, Stop/Start và một lần gián đoạn mạng có kiểm soát. | Độ trễ đầu/giữa/cuối phiên, hàng đợi, CPU/RAM/mạng, lỗi, số câu thiếu/lặp và receipt. |
| LIVE-D | Chạy lại clip đã có kết quả trên Studio và extension; kiểm tra overlay, chế độ phụ đề, âm lượng gốc/giọng Việt, export và vòng đời phiên. | Bản so sánh hai đường chạy, phiên bản extension thực dùng, lỗi khác biệt nếu có. |

Link Facebook là mẫu hành vi: phụ đề nổi trên video đang chạy, dịch và giọng đọc đi cùng nội dung, điều khiển dễ hiểu. Người nhận phải mô tả phần nào đã làm tương đương và phần nào chưa có; không lấy ảnh của mẫu làm ảnh nghiệm thu sản phẩm. Chỉ khẳng định nền tảng trình chiếu đã được kiểm thử thực tế; gặp giới hạn audio/DRM/quyền trình duyệt thì ghi rõ phạm vi đó.

Với mỗi câu được chấm, lập một dòng gồm: mã câu, mốc bắt đầu/kết thúc nguồn, transcript chuẩn, ASR thực, bản dịch tham chiếu, bản dịch thực, sai nghĩa/sót/lặp, số liệu/tên riêng/phủ định, thời điểm phụ đề và thời điểm nghe được giọng Việt. Nghe lại phần TTS để đánh giá độ rõ, phát âm và tương ứng câu; không chỉ nhìn text. Báo riêng lỗi ASR và lỗi dịch để không tối ưu sai tầng. Tối thiểu lặp LIVE-A ba lượt để nhận ra kết quả thiếu ổn định.

## 7. Mốc nghiệm thu của kế hoạch

Các ngưỡng dưới đây là **mục tiêu cho lượt triển khai tiếp theo**, chưa phải kết quả đo hoặc cam kết rằng bản hiện tại đạt. Người nhận không được tự hạ ngưỡng rồi đánh dấu hoàn thành; nếu cần thay đổi phải ghi lý do, số đo và xin chỉ đạo của chủ dự án.

| Nhóm | Điều kiện đạt |
| --- | --- |
| Đường chạy thật | Có phiên hợp lệ, audio nguồn thật, ASR, bản dịch Việt, âm thanh TTS và playback quan sát/nghe được. Cả Studio và extension được phân loại kết quả riêng. |
| Nghĩa và độ đầy đủ | Với lời rõ trong tập chấm, ít nhất 95% câu giữ được nghĩa chính; không có lỗi nghiêm trọng làm đảo phủ định hoặc sai số liệu/tên riêng đến mức đổi nghĩa. Công bố số câu, cách chấm, WER/CER nếu dùng và mọi câu sai. |
| Phụ đề | Đọc được khi xem video; câu theo đúng thứ tự, không lặp/biến mất âm thầm, có nguồn và bản dịch theo chế độ đã chọn. |
| Độ trễ phụ đề dịch | Từ lúc kết thúc câu nguồn tới khi câu dịch cuối thực sự hiện: median ≤ 2 giây, p95 ≤ 4 giây trên tập thử; ghi đủ mẫu và điều kiện mạng. Mốc 1.5–2.5 giây của guide cũ không được báo là số đo hiện tại. |
| Độ trễ giọng Việt | Từ lúc kết thúc câu nguồn tới khi bắt đầu nghe được giọng Việt tương ứng: median ≤ 4 giây, p95 ≤ 7 giây; không tích lũy độ trễ tăng liên tục trong ca 10 phút. |
| Ổn định và phục hồi | Ca 10 phút không crash; không mất/lặp câu âm thầm, queue không tăng vô hạn. Reconnect phải cho biết rõ phần đã giữ, phần bị mất và trạng thái phiên; không tuyên bố zero-loss khi chưa có bằng chứng. |
| Điều khiển và xuất kết quả | Stop kết thúc capture/playback/phiên đúng chính sách; Start lại không tạo trùng; SRT/VTT/JSON tải được, nội dung và timestamp đối chiếu được với phiên thật. |
| Quyền và tính phí | Admin đúng quyền; user 0 Xu và user đủ tiền đúng quy tắc; lỗi ví không giả thành 0; settlement/receipt theo rate card hiện hành, không charge trùng khi retry/reconnect. |
| Phát hành | CI bắt buộc đầy đủ đạt trên đúng head; nguồn triển khai Web/Bot được ghi lại; smoke test live trên bản production đạt. Không chỉ dựa vào HTTP 200 hoặc service active. |

Dùng cùng trục thời gian để đo: ghi mốc kết thúc câu trong audio nguồn, mốc render phụ đề và mốc playback âm thanh thực. Thời điểm provider trả dữ liệu chưa thay thế thời điểm người dùng nhìn/nghe được. Ghi rõ n, median, p95, giá trị lớn nhất và phương pháp đồng bộ thời gian; nếu không đo được thì để NOT_MEASURED. Tách thời gian khởi động, độ trễ ổn định và thời gian phục hồi, không gộp để che lỗi.

## 8. Gói bàn giao kết quả mà người triển khai phải nộp

1. **Revision và môi trường:** source Web/Bot/extension, deploy run, thời điểm test giờ Việt Nam, trình duyệt/thiết bị/mạng, dữ liệu thử và role đã xác minh; không công bố token/cookie/khóa riêng/raw log chứa bí mật.
2. **Nguyên nhân và bản sửa:** từng blocker ban đầu, bằng chứng trước/sau, commit xử lý; phân biệt lỗi CI, auth, pricing, capture, engine và playback. Bản sửa nào chưa triển khai phải ghi rõ.
3. **Demo sản phẩm thật:** đoạn quay có cả video nguồn, phụ đề và tiếng Việt của TOAN AAS; chỉ chia sẻ nội dung và dữ liệu tài khoản được phép. Kèm file SRT/VTT/JSON sinh từ chính phiên đó.
4. **Đánh giá:** bảng đối chiếu câu của mục 6, sai số ASR/dịch, phần nghe TTS, bảng latency p50/p95/max/n, lỗi/số câu thiếu-lặp, tài nguyên và Xu/receipt thực.
5. **Ma trận nghiệm thu:** từng mã RT và từng ca LIVE ghi PASS/FAIL/BLOCKED/NOT_RUN, link bằng chứng, lỗi còn mở và người phụ trách. Một ca FAIL/BLOCKED không được biến thành PASS chung.
6. **Kết luận:** chỉ ghi hoàn tất khi tất cả mục bắt buộc trong mục 7 đạt. Nếu chưa đạt, ghi đúng việc tiếp theo, không dùng số lượng unit test hay một video tham chiếu thay kết quả live.

Mẫu cập nhật tại Issue #675:

```text
Mã việc: RT-xx / LIVE-x
Người phụ trách:
Source Web / Bot / extension:
Môi trường và thời điểm (Asia/Saigon):
Đã tái hiện / nguyên nhân được chứng minh:
Thay đổi và commit/PR:
Kết quả kiểm tra và link bằng chứng:
Số câu / chất lượng / latency / tài nguyên / Xu (nếu áp dụng):
Trạng thái: PASS | FAIL | BLOCKED | NOT_RUN
Phần còn thiếu và bước tiếp theo:
```

## 9. Checklist điều phối — còn mở khi xuất bản plan

- [ ] RT-00: chốt revision và môi trường thực thi.
- [ ] RT-01: sửa nguyên nhân CI và chạy đầy đủ gate đúng head.
- [ ] RT-02: khôi phục xác thực Web–Bot, đọc ví canonical thành công.
- [ ] RT-03: admin/quyền/giá/admission theo chính sách thực.
- [ ] RT-04: capture tab và WSS có audio thật trên Chrome.
- [ ] RT-05: ASR → dịch → TTS → playback đủ đầu ra.
- [ ] RT-06: overlay/điều khiển/reconnect/export và settlement đúng.
- [ ] RT-07: LIVE-A/B/C/D, đối chiếu bản dịch và số đo đạt mục 7.
- [ ] RT-08: source/deploy được đối chiếu và smoke test live production đạt.
- [ ] Báo cáo cuối, demo thật, file phụ đề và receipt đã liên kết ở Issue #675.

**Mốc hoàn thành hiện tại: đã có bản sửa admission và kế hoạch bàn giao; mục tiêu dịch thuật trực tiếp vẫn chưa hoàn tất.**
