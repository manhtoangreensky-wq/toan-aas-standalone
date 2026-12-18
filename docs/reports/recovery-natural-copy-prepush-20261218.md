# RECOVERY-NATURAL-COPY — báo cáo trước push

Đang đọc và áp dụng skill owner-governed-codex cho task này.

BASE `bd2cddbd9c02577a63a77140c3992cf935c6e9c2`; branch `codex/recovery-natural-copy-20261218`; Issue #689, cùng comment7809959498. Candidate là dirty diff ngoài HEAD BASE tại lúc lập hồ sơ, được khóa bằng source hash; chưa phải commit/phát hành.

TASK=RECOVERY-NATURAL-COPY — local source gates scoped, release pending

HEAD_SHA=bd2cddbd9c02577a63a77140c3992cf935c6e9c2 (dirty candidate outside HEAD before source commit)

APPLICATION_LF_SHA256=9ae7b436d42a05d4514e7f0d0df474d7da15e6f7b6706fb0560c4676ccc60e96; 3b0fb181867bf42ec87daac154fc3683bed6b08143fd0f0a2cefc91b1ba6cc2b

FILES_CHANGED=2application+8existingtest/helper+5newtest/fixture; documentation/provenance separately declared

## Review nguồn / regression

Ứng dụng đúng13OLD/NEW đã review, exact forward/inverse, conditional isRecovery chỉ đổi copy. Full-source pins/current catalogue tests khóa phần ngoài delta; không sửa auth/availability/backend/native auth split hoặc motion. Root không viết implementation; chỉ bỏ10emptylines ở Node test và thêm finalLF khi thiếu, nonblank bytes giống đề xuất. Hai physical-input seams thiếu là lỗi scope/spec của Root, không tính worker failure.

| Gate | Kết quả thực đo | Giới hạn |
|---|---|---|
| RED trước sửa ứng dụng | Node26P/3F trong29; Python9P/1F trong10 | Đúng copy/raw hash còn thiếu; không sửa app lúc RED |
| Sau exact transfer | Node28P/1F; Python9P/1F | Mọi7test recoveryNode và3test recoveryPy PASS; chỉ hai old physical reads thiếu peel |
| Hai old physical reads sau bổ sung | Node1/1 và Python1/1 PASS, exit0 | Chạy lại đúng hai testID; giữ28/9 cũ, không gọi fresh29/29 hoặc10/10 |
| Consumer đúng ảnh hưởng | Node153/153 và Python93/93 PASS, exit0 | Không cộng nhóm chồng lặp thành tổng độ phủ |
| Public-auth static | BASE5P1F -> candidate5P1F, NEW_FAILURES=0 | Cùng ID/cause thiếu notice.defaultProfileTitle, không sửa/skip |

Lệnh thực tế (mỗi nhóm chạy một lượt ở phase tương ứng; không cần chạy lại để viết report):

- node --test tests/landing-hero-emphasis-locale.test.mjs tests/step6-closure-historical.test.mjs (RED trước app và postcopy, xem bảng).
- python -m pytest tests/test_step6_closure_historical.py -q -p no:cacheprovider (RED/postcopy).
- node --test --test-name-pattern="Step6 historical fixture matches git BASE and physical Batch 1 hashes" tests/step6-closure-historical.test.mjs (1P).
- python -m pytest tests/test_step6_closure_historical.py::Step6ClosureHistoricalTests::test_fixture_and_physical_git_base_roundtrip_lf_crlf -q -p no:cacheprovider (1P).
- node --test tests/legal-privacy-clarity-6b.test.mjs tests/public-legal-privacy-clarity-6b-history.test.mjs tests/voice-script-history-historical.test.mjs tests/voice-speed-preset-display-history.test.mjs tests/webapp-presentation-partition.test.mjs (153P).
- python -m pytest tests/test_public_legal_privacy_clarity_6b_historical.py tests/test_voice_script_history_historical.py tests/test_voice_speed_preset_display_historical.py -q -p no:cacheprovider (93P).
- python -m pytest tests/test_public_auth_locale_contracts.py tests/test_password_recovery_portal_contracts.py -q -p no:cacheprovider (5P/1baselineF).

## Ba cổng trước push

1. Docs nghiệp vụ hiện tại đã thêm phần recovery local/pending, phân biệt releasebd2c đang LIVE từ receipt cũ; không kiểm lại pipeline cũ.
2. INITIAL_FEATURE_DOC=NOT_FOUND kế thừa phạm vi10tài liệu đã ghi ở feature comparison; không nhận là tìm kiếm mới, không bịa danh sách khởi tạo. Bảng đối chiếu case recovery được cập nhật riêng.
3. TESTER_PROJECT_ID=RECOVERY-NATURAL-COPY-TESTER-20261218; manifest KIEM-THU/PHIEN-RECOVERY-NATURAL-COPY-20261218.md, TESTER_PROJECT_STATUS=READY. Independent source result ACCEPTABLE_SOURCE_FOR_PREPUSH_CI, 0findings; report docs/reports/recovery-natural-copy-tester-20261218.md. Browser/release vẫn OPEN.

SOURCE_REVIEW_GATE=ACCEPTABLE_SOURCE_FOR_PREPUSH_CI

PUSH_GATE_SNAPSHOT_AT_SOURCE_REVIEW=BLOCKED_PENDING_PROVENANCE

CURRENT_PUSH_GATE=reports/migration/p0-05d-tester-workspace.json -> latest_recovery_natural_copy_session.push_gate

Báo cáo này lưu snapshot source review trước source commit. Trạng thái đo sau đó và source_checkpoint/provenance nằm ở session recovery riêng trong metadata; chỉ push khi gate hiện hành READY và verifier đạt. HEAD cuối của commit metadata được ghi ngoài nguồn ở receipt/PR/Issue để tránh self-referential SHA. Không chạy lại test/review chỉ để đổi số SHA.

BASELINE_FAILURES=1, tests/test_public_auth_locale_contracts.py::test_public_auth_locale_copy_is_complete_without_new_browser_authority, missing notice.defaultProfileTitle

BRANCH_FAILURES=1 unchanged static baseline; two historical source-input failures separately resolved by focused reruns

NEW_FAILURES=0 within measured scoped groups

PROTECTED_COMPARATORS=exact full-source delta/inverse/current hashes/catalogue; non-recovery runtime HTML parity; finite consumers; source diff outside allowlist absent

PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0

DEPLOY=NO; LIVE_PASS=NOT_TESTED; WHOLE_GOAL_COMPLETE=false

Chưa có browser sau thay đổi, native UI mới, CI, merge, deploy hoặc LIVE. C09 trước sửa có24trạng thái VI;293mẫu màu đo được không thấp/193UNKNOWN, không phải fullWCAG. Không dùng số này để nhận copy mới hoặc mọi browser đã đạt. Không gửi yêu cầu khôi phục, đăng nhập/Telegram, email thật, provider/ví hoặc ghi production. C01-C14 vẫn ACTIVE, motion7a->7b cuối.
