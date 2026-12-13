# Báo cáo Tester độc lập — C04 sao chép hồ sơ giọng

Đang đọc và áp dụng skill owner-governed-codex cho task này.

REPORT_ID=TESTER-C04-COPY-20261213.
REPORT_DATE=2026-12-13.
BRANCH=codex/step6-voice-vault-copy-feedback-c04.
BASE=5478ebad25378cadfadd85aaaeabd9d12db80ddf.
REVIEWED_SOURCE_HEAD=733476a73504d099b8d38c3c732a155c5febd0df.
CONTRACT=_giao-viec/TESTER-C04-COPY-20261213.md.
SOURCE_REVIEW=PASS.
FINDINGS_P0=NONE.
FINDINGS_P1=NONE.
FINDINGS_P2=NONE.
TESTS=NOT_RUN_BY_TESTER.
NATIVE_AC07=COPY_NATIVE_3LOCALE_PASS.
SCOPED_BATCH_LOCAL_ACCEPTANCE=PASS.
DEPLOYMENT_FOR_THIS_REVIEW=NOT_DEPLOYED.
SIGNED_PRODUCTION_LIVE=NOT_TESTED.
SIGNED_LIVE_ACCEPTANCE=NOT_SIGNED_LIVE.
FULL_C04=OPEN.
WHOLE_GOAL=OPEN.

## 1. Phạm vi và cách kiểm

Tester rà soát độc lập, chỉ đọc, đúng diff từ BASE đến REVIEWED_SOURCE_HEAD:
**15 tệp, +1510/-21**. Thay đổi ứng dụng duy nhất nằm trong
`static/portal/integration.js`, **+60/-2**; phần còn lại là kiểm thử,
fixture nguồn lịch sử, helper tương thích lịch sử và CI.

Đã đọc contract, mã và các seam liên quan, bộ kiểm thử mới, helper
JS/Python, các đối chiếu C12 và điều chỉnh CI trong phạm vi này. SHA-256
thô của **15/15 tệp** khớp
`c04-reviewed-source-snapshot-committed.json`, không chỉ dựa vào kết luận
tự báo cáo. Bằng chứng native sau đó ghi đúng cùng source HEAD và giữ
source/QA pins.

Tester không chạy test, compile, import ứng dụng, native runner, browser,
Antigravity, network hoặc thao tác Git/VPS. Không đọc nội dung, sửa, stage
hoặc xóa 10 tệp YAML của Owner ngoài phạm vi. Báo cáo này là tệp duy nhất
Tester được Root giao ghi sau khi review hoàn tất; không sửa ứng dụng
hoặc kiểm thử để làm báo cáo.

## 2. Kết luận rà soát nguồn

**SOURCE_REVIEW_PASS; không phát hiện P0/P1/P2 mới trong 15 tệp được giao.**

### AC01 — Bảo vệ phiên và điều hướng

- Epoch phiên được chụp trước khi chờ mutation tại
  `static/portal/integration.js:35407`.
- Helper `showDuplicatedVoiceVault` tại dòng 28101 kiểm tra session epoch,
  route hiện tại, trạng thái enabled/signed, quyền xem, trạng thái guarded
  và failed.
- Điều kiện được kiểm trước và sau phần chờ. Khi phiên, route hoặc quyền
  xem không còn phù hợp thì không tiếp tục điều hướng/thông báo.

### AC02 — Đúng bản sao và không thông báo thành công sớm

- Callsite tại `integration.js:35417` chờ helper thay vì tạo toast trước
  khi `location.assign`.
- Helper xác minh UUID, chuyển route bằng History API trong cùng tài
  liệu, xóa projection chi tiết/cue của nguồn rồi gọi lại
  `hydrateVoiceVault` hiện có.
- Chỉ tạo thông báo sau khi destination ID/projection khớp bản sao,
  trạng thái đọc là `ready` và currentness vẫn hợp lệ.
- Đọc lỗi, null, sai ID hoặc chưa ready không được thông báo thành công.
- History API thiếu hoặc ném lỗi dùng nhánh `location.assign` an toàn,
  không tạo toast sớm và không thêm storage.
- Không thêm POST hoặc retry. Loader tại dòng 18997 giữ request/session/
  route guards hiện hữu.

### AC03 — Thông báo VI/EN/ZH

Thông báo sử dụng catalogue thật, với kỳ vọng độc lập trong fixture:

| Locale | Thông báo |
|---|---|
| VI | Đã tạo bản sao hồ sơ giọng. |
| EN | Voice profile copied. |
| ZH | 已复制语音档案。 |

Không dịch nội dung do khách nhập. Đây là nghiệm thu thông báo sao chép,
không phải kết luận toàn trang hoặc toàn bộ locale đã hoàn tất.

### AC04 — Giữ hợp đồng thao tác

Mutation tại `integration.js:28159` giữ API, payload, expected revision,
idempotency, busy/release/discard. Không phát hiện thay đổi luồng của
12 thao tác khác.

`tests/voice-studio-action-feedback.test.mjs:306` giữ ma trận
13 thao tác × 3 locale × 4 tình huống: 153 ca giữ nguyên full trace
không phải chữ; 3 ca duplicate-success đối chiếu trường mutation cũ và
kiểm đầy đủ trace chủ đích push/clear/detail-ready/toast. Không bỏ case
hoặc lọc mất trường để che khác biệt.

Các kiểm thử chức năng mới tại
`tests/voice-vault-duplicate-destination.test.mjs` bao phủ source seams,
catalogue thật, thứ tự thao tác, đọc thất bại, guards trước/trong await
và fallback.

### AC05 — Helper lịch sử hữu hạn và từ chối nguồn sai

- JS leaf `tests/helpers/voice-vault-duplicate-destination-historical.mjs`
  giữ raw fixture pin, schema/record pins, freeze và đúng ba postimage.
- Python leaf
  `tests/helpers/voice_vault_duplicate_destination_historical.py`
  dùng tuple/MappingProxy, private imports và guards cho type/path/empty.
- Cả hai chỉ đảo ba đoạn được duyệt; đoạn lặp, sai thứ tự, thay đổi một
  phần, sai EOL hoặc còn dư đều bị từ chối. Phần ngoài các span được giữ.
- C12 seam chỉ thêm private leaf pre-peel. Physical-source tests đọc
  nguồn vật lý trước khi inverse, giữ old pins/assertions và i18n identity.
- Hai kiểm tra negative dùng nguồn vật lý sai đều bị từ chối với exit 1
  như dự kiến; không cộng thành các ca PASS.

### AC06 — CI bắt buộc, không nới đối chiếu cũ

Bước CI mới tại `.github/workflows/webapp-quality.yml:107` là bắt buộc,
không có điều kiện bỏ qua hoặc `continue-on-error`.

Partition test đổi tail 10 thành 11 và cập nhật command block tương ứng.
Diff không nới 172 partition commands/scripts, 4 jobs, needs, permissions
hoặc provenance. Các đối chiếu được bảo vệ vẫn giữ nguyên.

## 3. Receipt đã đối chiếu — không chạy lại

Các số dưới đây là output trong receipt của Root mà Tester đã đọc, không
phải lượt chạy của Tester. Không gộp thành tổng mới vì có thể giao nhau về
phạm vi.

| Receipt trong QA root | Kết quả đã đối chiếu |
|---|---|
| `c04-reviewed-source-snapshot-committed.json` | 15 source pins khớp đúng commit được review |
| `c04-duplicate-destination-r1/proposal-review-r2.json` | BASE RED exit 1; projected functional 7 PASS/0 FAIL, capability controls 5 PASS/0 FAIL |
| `c04-duplicate-dependencies-r1/js/projection-review-r1.json` | 14 PASS/0 FAIL, exit 0 |
| `c04-duplicate-dependencies-r1/py/projection-review-r1.json` | 47 PASS/0 FAIL, exit 0 |
| `c04-duplicate-dependencies-r1/runtime/projection-review-r1.json` | 10 PASS/0 FAIL, exit 0 |
| `c04-duplicate-dependencies-r1/physical-negative-r1.json` | JS và Python đều từ chối nguồn vật lý sai trước inverse, exit 1 mong đợi |
| `c04-duplicate-dependencies-r1/transitive-r1/receipt.json` | Node 154 PASS/0 FAIL; Python 273 PASS/0 FAIL; exit 0 và source pins giữ |
| `c04-duplicate-ci-r1/real-root-projection-review-r1.json` | RED test 5 do 10 khác 11; green 5 PASS cùng real Bash case 6 được giữ: 6 ca phân biệt |

Không rerun Bash hoặc các nhóm cũ chỉ để lấy lại số đếm. Receipt CI
projection dùng repo/Git objects/scripts thật, chỉ thay workflow read
boundary.

## 4. Addendum AC07 — native ba locale

Đã đọc duy nhất sanitized receipt
`c04-copy-native-r1/artifact-verification.json` và ba PNG được liệt kê;
không đọc raw summary/log, API body hoặc dữ liệu tài khoản.

SHA-256 receipt được Tester kiểm độc lập và khớp:

`6c7ccf0ce59940a5b65d9b83e18650fc3e540c92c8a6652f0e1898994b5d4344`

Receipt ghi:

- `head=733476a73504d099b8d38c3c732a155c5febd0df`.
- `status=COPY_NATIVE_3LOCALE_PASS_ARTIFACTS_VERIFIED`.
- 3 danh tính thử, 3 record: **3 PASS, 0 FAIL, 0 NOT_REACHABLE**.
- Mỗi record VI/EN/ZH đều có control reachable, confirm valid,
  no unexpected request, exact request count, response valid và safe flags.
- Mỗi record có toast matched, readback matched và reload persisted.
- `allThreeSeedCompletionVerified=true`.
- `allThreeCleanupVerified=true`.
- `allSourceAndQaPinsHeld=true`, `owner10NamesHeld=true`.
- Mỗi locale có 0 console errors, 0 page errors, 0 observer errors,
  0 blocked requests.

Receipt không công bố số request cụ thể; Tester xác nhận
`requestCountExact=true`, không tự suy ra con số.

### Quan sát ảnh và ràng buộc với receipt

Tester đã mở đủ ba ảnh, trực tiếp thấy thông báo sao chép đúng ngôn ngữ
hiển thị rõ ở trang chi tiết bản sao. Việc đúng ID mới, đọc lại và tải lại
dựa trên các trường kiểm chứng trong receipt; không suy ra ID từ ảnh.

SHA-256 và byte của ba ảnh được kiểm độc lập, **3/3 khớp receipt**.
Ảnh hiển thị được đầy đủ; receipt cũng ghi `fullyDecoded=true` cho cả ba.
Các đường dẫn sau tương đối với QA root, không tương đối với thư mục
`c04-copy-native-r1`.

| Ảnh | Byte | SHA-256 |
|---|---:|---|
| `auth-mounted-Nr9UBo/c04-vi-voice-vault-duplicate.png` | 42941 | `1825b903dccab844774f53b33bc3782f7564654d5c25a56ca31eac18aab1945b` |
| `auth-mounted-8aG0yI/c04-en-voice-vault-duplicate.png` | 42560 | `2e90b428bd87536e5bddb17c7951f8e0f904645b44cf8b84ce48324554383be0` |
| `auth-mounted-wVJYPS/c04-zh-voice-vault-duplicate.png` | 42631 | `03acac12dd48425956fa85394d81ef11151faf41259cdfab2a8f25eac159e914` |

**AC07 đạt trong môi trường native cô lập cho đúng bản sửa này.**
Kết hợp source review trước đó, có thể ghi
`SCOPED_BATCH_LOCAL_ACCEPTANCE=PASS`.

## 5. Giới hạn và công việc còn mở

Không phát hiện lỗi ứng dụng mới trong phạm vi nguồn/thông báo đang
nghiệm thu. Không biến lỗi harness/spec hoặc điều kiện cũ thành lỗi ứng
dụng mới.

Ảnh EN/ZH có tiêu đề và nội dung thử bằng tiếng Việt do người dùng tạo;
không được tự động dịch dữ liệu này. Hậu tố **“(bản sao)”** là chữ do
backend hiện hữu tạo, không bị thay đổi bởi app diff này. Khoảng trống
bản địa hóa hậu tố cần giữ trong backlog C12 rộng hơn, không che bằng
kết luận toàn trang hoặc toàn bộ locale PASS.

Không cộng original 33, diagnostic 8 hoặc các nhóm cũ vào ba lượt native
mới. Receipt ghi không rerun original 33 hoặc old 22 passed.

Receipt ghi 0 provider calls, 0 wallet mutations, 0 production data writes
và 0 ENV mutations. Phạm vi không mở sang Bot/SubDub, engine, provider,
ví, PayOS, auth config hoặc dữ liệu production.

Kết quả này **không phải bằng chứng merge/deploy hoặc signed production
LIVE**. `MERGED != DEPLOYED != LIVE`. Full C04 và toàn goal vẫn mở; các
gate phát hành, kiểm tra thực tế sau triển khai và backlog riêng phải
được Root xử lý theo đúng checklist.
