# Phụ lục cùng spec landing — giới hạn chi phí kiểm lịch sử, 18/12/2026

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=`LANDING-CUSTOMER-NATURAL-COPY`, AC bổ sung
`AC-HISTORY-PERFORMANCE`; PR #900, Issue #689. Không tạo PR/spec ứng dụng
mới để né lỗi. Lượt giao đầu của AC này, genuine same-AC failures=0.

HEAD lúc ghi nhận: `6c17c740a880d39544c0b0c2f383926be0b4b1e3`.
Ứng dụng giữ hash
`25fdd0a2501e3a928b60b51e52519d140045f3179a45465b819b46260296f4a1`.

## Bằng chứng và giới hạn

PRCI `50201469869` bị hủy: b1 `154823619567` vượt45m0s,
01:29:06Z→02:14:20Z. Ba nhóm presentation khác đạt; Verify/Auth bị
skip. Annotation thật: “The job has exceeded the maximum execution
time of 45m0s”. Không biến timeout thành assertion/application failure.

Partition b1 tới31/41lệnh; một số lệnh Image/Document mất199–427giây.
Đo riêng helper JS mới trên2446155ký tự: lần đầu49.9665ms,
10lần cùng current465.0648ms,10lần preimage408.7922ms.
Đây là chi phí quét lại đầu vào giống nhau có thể giới hạn. Chưa
khẳng định helper mới là nguyên nhân duy nhất của toàn bộ thời gian CI.

## Phạm vi và kết quả cần đạt

Antigravity Gemini4XHigh chỉ trả đề xuất, không Git/VPS/ENV/provider:

1. `tests/helpers/landing-customer-natural-historical.mjs`: giữ tối đa
   hai kết quả thành công cho exactsource/cùng compiledfixture; vẫn
   load/validatefixture trước mọi lookup, kể cả hit. Không cache lỗi.
2. `tests/landing-customer-natural-copy.test.mjs`: một import thu test.
3. Test mới `tests/landing-customer-natural-history-pressure.test.mjs`:
   ba ca pressure/eviction, fixturetamper/readerror và warmnegative/
   foreignbyteidentity. Không sửa bất kỳ assertion/pin/fixture cũ.

Giữ nguyên app/Python/Step6callers/workflow/canonical172commands,
bốn shard và giới hạn45phút. Không nới validation, tăng timeout,
bỏ test, tăng concurrency hoặc tối ưu các luồng đã khóa khác.

## Checklist thứ tự

- [x] Xác minh hủy do timeout bằng annotation/timing thật.
- [x] Đo chi phí helper và đọc dependency, giữ copy/native/Tester cũ.
- [x] Antigravity R1 trả đúng đề xuất ba tệp; không tự ghi PASS.
- [x] Root chỉ thêm test trước, chứng minh RED vì thiếu memo.
- [x] Exact-transfer helper, ba test mới đạt; target hiện tại22/22.
- [x] Đo cùng diagnostic trước/sau, kiểm consumers và delta-review.
- [ ] Cập nhật hồ sơ/provenance, cùng PR #900 chạy CI mới.
- [ ] Đủ sáu nhóm PR/main mới được Web-onlydeploy, runtime/live riêng.

Full C01–C14/Motion, signedproduction/hardware/offline/idle giữ mở.
Không gọi lại lượt CI cũ nguyên trạng hoặc nhận timeout đã sửa chỉ từ
microbenchmark. CI mới phải chứng minh budget sau thay đổi.
`PROVIDER_CALLS=0; WALLET_MUTATIONS=0; ENV_MUTATIONS=0`.

## Kết quả cục bộ R1, không thay bằng chứng CI

Antigravity4XHigh/xhigh trả bốn OLD/NEW và một tệp test mới; Root đọc
toàn bộ, anchor đều khớp một lần và exact-transfer. Không direct repair.
RED trước helper: ba ca,1đạt/2lỗi do số lần hash37≠7và6≠0; ca bắt
fixturetamper vẫn đạt. GREEN qua entrypoint:22/22Node, consumer109/109,
Python9/9; không cộng các nhóm có giao nhau. Chỉ có cảnh báo Pydantic cũ.

Cùng diagnostic sau sửa: first56.7395ms, current10=2.8872ms,
legacy10=49.2086ms. Chưa chứng minh toàn b1 vừa budget45phút.
Đối chiếu nguyên bài Image chậm trên BASE và candidate đều chạm giới
hạn diagnostic180giây mà chưa có assertion output: `INDETERMINATE`,
không phải bằng chứng regression của copy/helper hay hai testFAIL.

Root delta-review: không đổi primitive guards, loadCompiled/fixture
validation chạy trước lookup, cache tối đa hai cặp exactsource gắn với
compiledfixture, chỉ lưu thành công. Ba test mới quan sát hash/read
thực, eviction và các negative sau warm cache; không có debugAPI,
hash-only-key, filesystemcache hoặc bỏ assertion cũ. Review độc lập
ban đầu vẫn chỉ bao phủ ứng dụng78giátrị và helper trước memo; không
gán review cũ cho delta mới. Root kiểm delta độc lập với Builder.
