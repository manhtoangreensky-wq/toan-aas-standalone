# C05-D02 — đồng bộ số đo tệp của hồ sơ kiểm thử

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=STEP6-ISOLATED-DELTA/C05-D02-CI-METADATA.
BASE_SHA=2f1968a2040b3f3a1a0f0b4a9c40a2744e394293.
PR887, branch `codex/step6-voice-read-currentness-c05`, Issue689.
Đây là sửa hồ sơ điều phối, không phải lỗi triển khai ứng dụng Antigravity.

## Lỗi có bằng chứng

CI48978263319: Presentation A/B đạt; Verify Web App dừng tại
`tests/test_p0_05d_tester_workspace.py::test_readiness_json_has_explicit_truth_and_file_metadata`.
Output:1failed,301passed,2warnings,63.83s. Authenticated job skipped;
chưa có browser/authenticated artefact để nghiệm thu, chưa merge/deploy.

Local cùng assertion đã RED:1failed,1.31s. Không gọi lại toàn474case
đã đạt hoặc native D02 vì13code/test/CI hashes không đổi.
286metadata rows được đối chiếu UTF-8/LF; đúng6row lệch:

| Tệp | Bytes đã ghi → thực tế | Lines thực tế |
|---|---:|---:|
| `.github/workflows/webapp-quality.yml` |18759→18906|366|
| `KIEM-THU/DANH-SACH-CASE.md` |287648→288613|2793|
| `TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md` |424806→426155|5678|
| `TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md` |376793→378641|4320|
| `static/portal/integration.js` |2547014→2547049|40410|
| `tests/logout-locale-return.test.mjs` |4263→4361|74|

Nguyên nhân: workflow bắt buộc thêm3test và các hồ sơ/source C05 đã được
commit nhưng local_files metadata chưa được đo lại. Không phải lý do
để bỏ assertion, xóa row, nới hash hoặc coi CI lỗi này là xanh.

## Phạm vi và checklist

Allowed:6record lines/bytes/sha256 và hai trường thời gian/phạm vi trong
`reports/migration/p0-05d-tester-workspace.json`; spec này và append
CI correction vào readiness hiện có. Sau clean commit refresh đúng hai
generated Web provenance reports bằng script hiện có.

Protected: toàn13code/test/CI C05, tests/assertions/pins, app/backend/
Bot/route-engine/provider/wallet/PayOS/ENV/dữ liệu thật,10Owner YAML.
Không thay các historical truth/remote dates/status trong metadata.

- [x] CI failure và local RED cùng assertion,6mismatch/286rows được đo.
- [ ] Đổi đúng6row bằng bytes/hash đo từ physical files,0row bị xóa/thêm.
- [ ] Whole Tester workspace test file exit0;286row match.
- [ ] Diff metadata đảo6row+hai trường trả đúng BASE;13code hashes giữ.
- [ ] Tester review hồ sơ không thay nghiệm thu app đã có; prepush seal.
- [ ] Commit hồ sơ trước, refresh Web-only provenance sau clean commit;
  Bot inventory/parity unchanged; verify expected exact final SHA.
- [ ] Push đúng branch PR887,CI mới/4job/artefact exacthead rồi mới merge/
  mainCI/Web-only deploy/runtime. Không rerun candidate cũ chưa được sửa.

Lệnh local:

```text
python -I -B -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_p0_05d_tester_workspace.py
```

Expected exit0,actual counts,0fail/skip. Test này pure-file không cần
conftest/app/DB/provider. App/native proofs cũ giữ theo fingerprints,
không chuyển chúng thành fullrepo/signed production LIVE.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;PRODUCTION_DATA_WRITES=0.
DEPLOY=NO;LIVE_PASS=NOT_TESTED;WHOLE_GOAL_COMPLETE=false.

## Bổ sung sau local comparison — giữ nguyên cổng Ubuntu

Whole file trên Windows: candidate32passed/1failed,2.03s,exit1.
Lỗi còn lại duy nhất:
`test_owner_authorized_write_uses_private_temp_file_and_cleans_it`,
Windows quan sát mode438 thay384. Không sửa test hoặc permission code.

Replay metadata BASE trong RAM với cùng physical test/script đã đối
chiếu exact Git bytes:31passed/2failed,1.65s; đúng mode case trên và
metadata case. Candidate đã sửa metadata case;0newfailure. Replay không
ghi checkout hoặc gọi GitHub thật; runner trong test là fixture.
Detector replay exit0 chỉ chứng nhận đúng hai baseline failures, không
phải tuyên bố cả bộ test xanh.

286/286row physical lines/bytes/SHA khớp. Đảo đúng6row và hai trường
thời gian/phạm vi trả nguyên JSON BASE. Do khác nền tảng, yêu cầu local
whole-exit0 ở checklist trên chưa đạt; được chuyển sang replacement
Ubuntu CI với đầy đủ assertion giữ nguyên, không skip/xfail hoặc nới
mode expectation. Không merge trước4job+artefact gate thật.
