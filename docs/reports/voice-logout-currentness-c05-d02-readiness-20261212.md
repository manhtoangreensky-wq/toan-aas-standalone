# C05-D02 — bằng chứng cục bộ và trạng thái phát hành

Đang đọc và áp dụng skill owner-governed-codex cho task này.

TASK=STEP6-ISOLATED-DELTA/C05-D02
BASE_SHA=bdda71d7da4cdad7f1d2583e1e73f63e42ebc548
SOURCE_SNAPSHOT=1652ee2f83e6bf91e8576eacd046af13afc88c57
BRANCH=codex/step6-voice-read-currentness-c05
LOCAL_RESULT=PASS_SCOPED; PUSH_GATE=PENDING_FINAL_PROVENANCE_AND_PRIVACY_SEAL

Independent Tester đã đọc diff13file, các output474vànative summary:
`NO_NEW_P0_P1_P2_FOUND_IN_REVIEWED_C05_D02_SCOPE`.
Báo cáo `voice-logout-currentness-c05-d02-tester-20261212.md`,
SHA256 `2498e165789cdecc420c320e57e5c9fd26da263d91b0be97a6cdbfbcd94841ad`.
Reviewer không rerun, không cấp release/LIVE acceptance. Final pre-push
seal được ghi riêng trên Issue689/PR sau khi provenance/HEAD được khóa.

## Source và review

Application delta đúng một dòng Voice read epoch trong logout entry.
Raw integration bytes ngoài exact owned block bằng BASE; test forward/
inverse trên physical source độc lập và các comparator lịch sử đã đạt.
App SHA256 `6407eb141e41fc0b476562474a20eb3f53189319c299084e392864aa37c9b762`.
Tất cả13tệp code/test/CI khớp proposal đã duyệt; không root app rewrite.
Một lỗi thụt lề trong bước chuyển patch đã bị chặn trước commit/push và
khôi phục đúng whole-file projection; không tính là worker app failure.

## Lệnh và output thực tế

Danh sách file của từng nhóm được ghi tại phiên Tester tương ứng.

| Nhóm | Lệnh | Output |
|---|---|---|
| Current/protected8file | `node --test --test-reporter=tap --test-concurrency=2 <8file>` | exit0,63đạt,0lỗi/0skip/0cancel |
| History chain8file | `node --test --test-reporter=tap --test-concurrency=2 <8file>` | exit0,159đạt,0lỗi/0skip/0cancel |
| Python history/static10file | `python -B -m pytest --noconftest -o addopts= -p no:cacheprovider -q <10file>` | exit0,246đạt,129.44giây |
| Mandatory CI | `node --test tests/webapp-presentation-partition.test.mjs` | exit0,6đạt,0lỗi; Git Bash finite probes thực chạy |
| Syntax | `node --check static/portal/integration.js` | exit0 |

Tổng474đạt; không gọi đây là toàn bộ repository suite. New current4case
đã có RED2P2F trên raw BASE và GREEN4P trong nhóm63. Chín logout locale/
early-capture/rejection case vẫn chạy. Không chạy lại các nhóm đã đạt
chỉ vì commit tài liệu hoặc đổi chuỗi HEAD khi source bytes không đổi.

## Native RED → GREEN

Không chạy lại BASE RED đã giữ. Candidate dùng nguyên case/adapter đã pin
và cùng sequence real UI cue → hold response → native confirmed logout →
hold logout → release cue trước logout. Không fake payload/backend.

| Quan sát | BASE đã đo | Candidate |
|---|---|---|
| Cùng document/logout pending | true/true | true/true |
| Cue cũ hiện lại | true | false |
| Toast cue thành công mới | true | false |
| Positive cue control | đạt | đạt |

Lệnh candidate: `node step6-c05-native-adapter.cjs 1652ee2f83e6bf91e8576eacd046af13afc88c57 vi`.
Exit0; host exit0/blocked{}, page/console/unexpected0.
Summary SHA256 `289a916c661544e503a8a08ea941d482740cc27bfd59ae1f68cd162701cd9257`.
Hai PNG đã mở:

- Positive `67a15768bd853d31fcca115fb996982d112acda2c96eafc28c5a9a10f11cddda`.
- Logout-pending `43db779573508d657682f33ecac28e770ed6fa88831b32ce4747f8957aa6e3a6`.

Ảnh/DB/tài khoản giả không đưa lên repo. Không đọc token/ENV/dữ liệu khách.
Native chỉ một VI390 control; không nhận13action/fullrace/EN/ZH/signedLIVE.
Busy cuối được unit kiểm, không có explicit final-busy assertion trong case native.

## Giới hạn và phần tiếp theo

BASELINE_FAILURES=2new_current_races_on_rawBASE; existing baseline controls2PASS.
BRANCH_FAILURES=0_in_declared474_and_nativeD02.
NEW_FAILURES=0_in_same_targeted_current_and_protected_scope.
PROTECTED_COMPARATORS=physical-source+oneinsert,historychains,locale9,
no-provider/audio/bridge source contracts,mandatory CI structure.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0; ENV_MUTATIONS=0.
DEPLOY=NO_FOR_C05; LIVE_PASS=NOT_TESTED; WHOLE_GOAL_COMPLETE=false.

C06 single Resume mất form sau hydration vẫn là nativeRED riêng, không
được đóng bởi bản sửa này. C04/native33, C05race còn lại, C01–C14,
device/Safari/PWA/locale sweep và motion vẫn giữ trạng thái plan mẹ.

## CI887 — correction hồ sơ metadata

CI48978263319 exactHEAD2f: Presentation A/B đạt. Verify dừng tại
`test_readiness_json_has_explicit_truth_and_file_metadata`:1failed,
301passed,2warnings,63.83s; authenticated job skipped. Không có
browser/authenticated artefact đạt để merge; C05 chưa được phát hành.

Root đo286metadata rows,6row lệch sau C05 source/test/CI/docs thay đổi.
Local single-assertion RED1failed,1.31s cùng lỗi workflow bytes
18759khác18906. Đây là thiếu cập nhật hồ sơ điều phối, không tăng app
failure của Antigravity hoặc bỏ test để né gate.

Phạm vi correction và các hash thực được khóa ở
`2026-12-12-c05-ci-tester-metadata-amendment.md`. Chỉ cập nhật metadata/
hồ sơ;13code/test/CI files,474scoped checks và nativeD02 giữ nguyên
fingerprint và không chạy lại. Whole Tester-workspace test/provenance/
replacementCI/artefact/merge/deploy/LIVE có gate riêng, chưa suy đạt.

Correction local:286/286row khớp physical lines/bytes/SHA; exact inverse
6row+hai trường trả nguyên JSON BASE. Whole Tester file candidate
32passed/1failed,2.03s; baseline metadata replay trên cùng test/script
31passed/2failed,1.65s. Metadata case đã được sửa,0newfailure.
Mode-permission case trên Windows còn lỗi438khác384 ở cảhai phía;
không sửa code/test, không claim wholefilePASS. Replacement Ubuntu CI
giữ nguyên toàn bộ assertion và là cổng release bắt buộc.
