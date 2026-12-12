# 6C1 — fixture chờ khởi tạo thật trước kiểm nghiệp vụ

Đang đọc và áp dụng skill owner-governed-codex cho task này.

Parent SPEC_ID=SHELL-METADATA-NATURAL-COPY-6C1.
Dependency capsule=CI-MEDIA-FIXTURE-STARTUP/R1.
Repo `manhtoangreensky-wq/toan-aas-standalone`; Issue689; cùng PR886.
BASE `fb60c059c42465a2a4f0cc065ad0b70c26697e64`.
Ứng viên trước phụ lục `3b197457c019531cf44ee1d34eb9a609279489c0`.
Contract đã đăng Issue689/comment `7649831521`, đọc lại khớp3987ký tự.

## Bằng chứng cổng CI và giới hạn kết luận

CI48958019871: cả hai presentation job SUCCESS, Verify job150591361109
FAILURE tại critical contracts; một bài lỗi sau391bài đạt,16warnings.
Failure identity:
`tests/test_p0_media_operational_hubs_contracts.py::test_behavioral_image_local_operation_e2e`.
Lỗi xảy ra trước thao tác ảnh, tại fixture register:
`tests/test_copyfast_video_transform_operations.py:59`,503 khác200.
Authenticated QA bị skipped. Không nhận4/4 hoặc artifact/LIVE từ run này.

Ứng dụng/auth/DB và hai tệp test này không có delta từ BASE tới ứng viên
trước phụ lục. Không suy một lần CI thất bại thành baseline-equivalent
hay khẳng định đây là nguyên nhân duy nhất của mọi503.

Root đã mô hình hóa đúng loại cạnh tranh bằng startup writer thật giữ
transactionSQLite. Trước helper patch, test mới tái hiện503 tại cùng
assertion200, còn auth-negative503 đạt. Sau helper patch, cả hai đạt.
Đây là bằng chứng regression cho sự độc lập fixture/startup, không phải
quyền thay đổi bảo vệ đăng nhập production.

## Phạm vi và triển khai Antigravity

Antigravity CLI đã đăng nhập, model `gemini-4-hydrogen-xhigh`,
effort `xhigh`, conversation `0a77b6ea-2fb9-4f01-bafa-41c537d19e63`.
Worker chỉ trả đề xuất, verification NOT_RUN, không tools/Git/VPS.
Root kiểm mỗi OLD khớp duy nhất và kết quả hai tệp bằng chính xác
bốn replacement đã trả, không thêm thay đổi ứng dụng.

- `tests/test_copyfast_video_transform_operations.py`: thêm asyncio và
  đợi chính `client.app.state.copyfast_startup_reconciliation_task`
  qua portal; `wait_for(shield(task), timeout=5)` như fixture Music đã có.
  Giữ request thật, SQLite thật, assertions200 và CSRF thật.
- `tests/test_p0_media_operational_hubs_contracts.py`: giữ mọi body test
  hiện hữu, thêm imports và helper writer + hai regression. Tổng295dòng.
  Event được set sau BEGIN IMMEDIATE; Timer1giây chỉ thả khóa có kiểm soát,
  không dùng sleep để đoán readiness.
- Test âm gọi register trực tiếp khi khóa còn giữ, expected503 và exact
  `AUTH_THROTTLE_UNAVAILABLE`. Không đi qua helper đợi.

Không sửa app/auth/throttle/DB schema, timeout runtime, .env, workflow,
provider, ví/PayOS hoặc tài khoản/dữ liệu production. Không retry request,
mock success, skip, xfail hay đổi assertion để đạt.

## Kết quả thực nghiệm

Các lệnh chạy trong child tách biệt: fake secret/DB/assets riêng, chặn
socket/DNS ngoài loopback trước app import, dotenv bị vô hiệu, không cài gói.
Không có thay đổi ENV Windows hoặc `.env`.

1. Chỉ tích hợp regression, helper còn cũ:
   `pytest --noconftest -o addopts= -p no:cacheprovider -q --tb=short`
   với hai test mới → exit1,1failed/1passed trong5.32s.
   Failure đúng register503 khác200; auth-negative503 đạt.
2. Tích hợp helper worker rồi chạy cùng hai test:
   exit0,2passed trong5.58s.
3. Chạy cả hai tệp test liên quan:
   exit0,16passed trong24.13s,2warnings.
   Không chạy lại391case khác để thay chứng minh hẹp.
4. Mọi lượt source witness trước/sau giữ nguyên, blockedNetwork={}.
   Git diff chỉ hai testfiles,73insertions, không application delta.

Target selectors:

```text
tests/test_p0_media_operational_hubs_contracts.py::test_media_fixture_login_waits_for_pending_startup_writer
tests/test_p0_media_operational_hubs_contracts.py::test_media_auth_stays_fail_closed_while_startup_writer_holds_lock
```

Regressions:

```text
tests/test_copyfast_video_transform_operations.py
tests/test_p0_media_operational_hubs_contracts.py
```

Không cộng2bài targeted vào16bài full-file thành18bài riêng.
BASELINE_FAILURES=Không chạy lại full critical gate trên archivedBASE.
BRANCH_FAILURES=0 trong targeted2 và regression16 sau sửa.
NEW_FAILURES=0 trong phạm vi hai tệp đã kiểm; toàn CI mới vẫn chưa nhận đạt.

## Review và cổng trước push

TESTER_PROJECT_ID=TESTER-6C1-20261212/media-fixture-startup.
Review độc lập chỉ đọc patch, precedentMusic và receipt/stdout:
không phát hiện P0/P1/P2 trong test-only scope; đã kiểm active lifespan,
wait_for/shield, Event/transaction và negative503 không bypassauth.
Không cấp RELEASE hoặc LIVE từ review này.

OPERATIONS_DOCS=Không đổi hành vi ứng dụng; hiện trạng và đối chiếu tại
TAI-LIEU/01 và TAI-LIEU/02 của ứng viên6C1 vẫn đúng. Phụ lục này ghi rõ
khác biệt bộ kiểm và CI lỗi, không sửa biên bản6B đã phát hành.
INITIAL_FEATURE_DOC=FOUND_IN_EXISTING_R217_R218_AND_SOURCE_BASE.
INITIAL_FEATURE_COMPARISON=Không thêm/bỏ chức năng; nguồn ứng dụng giữ.

- [x] Exact worker transfer, RED→GREEN và auth fail-closed đạt.
- [x] Targeted2/full-file16 có output thật; source/protected giữ.
- [x] Review độc lập và đối chiếu tài liệu/tester hiện có.
- [ ] Compile/diff/privacy/provenance trên HEAD cuối trước push.
- [ ] CI mới đầy đủ, artifact, merge, mainCI, Web-onlydeploy và LIVE riêng.

PUSH_GATE=LOCAL_READY_SUBJECT_TO_FINAL_COMPILE_PRIVACY_PROVENANCE.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
DEPLOY=NO_FOR_6C1; LIVE_PASS=NOT_TESTED; WHOLE_GOAL_COMPLETE=false.
Các inventory và collector C04/C05/C06 tiếp theo giữ hàng đợi riêng,
không gộp nguồn thử nghiệm vào PR886 hoặc mở motion trước Step6.
