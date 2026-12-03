# Phiên kiểm thử RT-EXPORT-MULTIWORKER — Issue #675

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS
SPEC_ID=RT-EXPORT-MULTIWORKER
TESTER_PROJECT_ID=RTEXP-20261203
STATUS=READY_FOR_EXACT_HEAD_CI_AND_LIVE_EXPORT
BASE_SHA=80d180677cdec3859fae6c868e868bd75dabc818
BRANCH=codex/subdub-export-multiworker-20261202
SOURCE_HEAD_SHA=b6f9dc2573b0ff8254d9c1bdb040576a2c09d6d8

## Phạm vi

Một hàm product được sửa: `copyfast_realtime_translate.export_session_subtitles`.
Shared loader, stream, Stop, rate card, ví, provider, Bot/worker/extension và
các engine đã khóa không đổi. CI chỉ thêm hai lệnh test, không bỏ gate cũ.

13 behavioral cases dùng SQLite TEMP và mã export/persistence thật.
Không gửi request provider hoặc thay số dư. HTML/viewport không đổi nên
không tạo lại ma trận UI; live dùng cửa sổ Codex Web đã đăng nhập, chính chủ.

## Checklist / acceptance và evidence

- [x] 5 trạng thái cache cũ không che cue DB; không đổi session/ingress/counter.
- [x] Partial cache không mất cue sau.
- [x] RAM active mới hơn giữ đủ cue chưa persist.
- [x] Active không persist và cached fallback vẫn export được.
- [x] Owner khác và cache-owner/DB-owner conflict bị 403.
- [x] DB-only export không đăng ký session hoặc accounting registry.
- [x] DB unavailable không xóa transcript cache.
- [x] Exact BASE virtual module RED: 8 failed/79 passed, đúng lỗi export.
- [x] Candidate: 107 passed, 13 subtests passed, 3 dependency warnings.
- [x] Node history: 26 passed. Old immutable fixtures không đổi.
- [ ] Full CI của chính source HEAD.
- [ ] Merge tree bằng tested tree; Web-only exact-SHA deploy.
- [ ] Runtime source/services/health và Bot/worker bảo toàn.
- [ ] SRT/VTT thật qua nhiều GET có cùng cue và timestamps.

Không tick một gate chỉ vì gate trước xanh.

## Lệnh tái hiện local (người điều phối chạy)

```powershell
D:/TOANAAS/standalone-tmp-venv/Scripts/python.exe -m pytest -q tests/test_realtime_export_multiworker.py tests/test_realtime_export_history.py tests/test_realtime_early_events_history.py tests/test_realtime_stream_transport.py tests/test_realtime_ordered_pipeline.py tests/test_realtime_stream_socket.py tests/test_realtime_stop_diagnostics.py tests/test_realtime_wallet_readiness.py tests/test_realtime_wallet_readiness_history.py tests/test_realtime_e2e_fixes_and_chrome_direct.py tests/test_bridge_wallet_read_identity.py tests/test_bridge_wallet_read_identity_history.py
node --test tests/realtime-export-history.test.mjs tests/realtime-early-events-history.test.mjs tests/native-label-recovery-source.test.mjs tests/bridge-wallet-read-identity-history.test.mjs tests/realtime-wallet-readiness-history.test.mjs
```

Kết quả đã quan sát lần cuối: Python107/13subtests, Node26, exit0.
Log rút gọn nằm trong báo cáo PR. Raw fixtures chỉ chứa tên/nội dung giả,
không có session/cookie/account/credential thật.

Báo cáo review và đối chiếu:
`docs/reports/SUBDUB_REALTIME_EXPORT_MULTIWORKER_20261203.md`.

## Live test an toàn sau delivery

1. Xác minh exact runtime SHA trước. Không bấm Start nếu phiên cũ còn socket.
2. Chỉ dùng session test chính chủ đã có; GET export không gọi provider.
3. SRT/VTT phải parse được; cùng số cue, text và mốc thời gian.
4. Lặp GET có giới hạn, không đổi worker count, không ghi DB để tạo PASS.
5. Không suy export PASS thành full realtime PASS. Nghĩa, tiếng nghe được,
   latency, LIVE-A/B/C/D và receipt giữ nguyên gate gốc.

## Handover review

Antigravity đã trả RED và hai proposal GREEN. Proposal R2 chỉ refresh terminal;
Codex phát hiện thiếu cache CREATED/ACTIVE và side-effect registry, thêm RED,
rồi chuyển sang snapshot chỉ đọc. Đây là sửa thiếu spec sau review, không
mở worker thứ ba. Không có bản timeout hay lifecycle mới được đưa vào PR.
