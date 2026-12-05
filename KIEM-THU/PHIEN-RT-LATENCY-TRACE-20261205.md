# Phiên Tester — RT-LATENCY-TRACE-20261205

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY giữ nguyên.
Repo=manhtoangreensky-wq/toan-aas-standalone; tracker=Issue675.
BASE_SHA=8a4fb3ee9850638b80521aca44a43ea1f9e54fa5.
Branch=codex/subdub-latency-optin-trace-20261205.
Source SHA256=a379a90aa56d2adc4dfa1613b5faf660795c0a1eded26bb9a594ad654f0d6313.
TESTER_SESSION=READY_FOR_EXACT_HEAD_CI; LATENCY_RESOLVED=NO.

## Phạm vi và trình tự

- [x] Review độc lập: 0 must-fix trong phạm vi quan sát; 13pass/0fail.
- [x] Actual-source client regression: 99pass/0fail; baseline86pass.
- [x] Strip telemetry trả source về BASE byte-for-byte; helper đúng bản review.
- [x] Case RTLAT-DEFAULT/CLOCK/BOUNDS/PRIVACY/OLD/PROTECTED ở bảng nguồn.
- [ ] RTLAT-DELIVERY: exact-headCI, merge/tree, Web-only deploy và runtime.
- [ ] RTLAT-LIVE: một lượt visible có giới hạn; không test trả phí lặp mù.
- [ ] Dùng kết quả chọn một sửa giảm trễ thật; không đóng goal bằng logging.

Verify từ repository root:

```text
node --test tests/live-translate-wallet-readiness.test.mjs tests/live-translate-capture-admission.test.mjs tests/live-translate-capture-cancel.test.mjs tests/live-translate-capture-signal.test.mjs tests/live-translate-playback-lifecycle.test.mjs
```

Mong đợi99pass/0fail/exit0. Entry CI readiness hiện hữu import hai module
mới; không đổi workflow hay bỏ gate cũ. Fixture dùng clock và audio giả,
không cần credential/DB/provider. Test private payload phải không có trong
summary. Kiểm protected diff và giữ nguyên routes, engine/provider/model,
auth/CSRF, ENV, tiền/ví, Stop authority, scheduling và nội dung speech.

Live chỉ sau delivery+capture-idle: giữ signed-in và hai tab nguồn/Studio,
chuẩn bị nguồn trước consent; 390/1280px kiểm layout, không đổi controls.
Không log nội dung/audio/ID/URL/token. Đếm128row có thể cắt quan sát sau đó;
cap180s chỉ giới hạn collector, không tự dừng capture.

Metrics: send→event là tương quan frame cục bộ; receipt→decode có cả main
thread; queueWait là lịch phát, không phải audible onset. Không dùng các
metric này thay caption median≤2s/p95≤4s, voice median≤4s/p95≤7s hoặc95%nghĩa.
Lượt NASA trước có111,319s nguồn/17cue, audible đã xác nhận, latency/quality
và cap test vẫn FAILED. Không hỏi lại Owner đã nghe giọng Việt chưa.
