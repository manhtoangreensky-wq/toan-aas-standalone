# C02 — một nhãn cho lựa chọn hồ sơ ưu tiên

Đang đọc và áp dụng skill owner-governed-codex cho task này.

SPEC_ID=C02-SINGLE-DEFAULT-LABEL-20261219.
BASE_SHA=382155fba311069f344975661cc7b73627f70578.
SOURCE_CHECKPOINT=c38731b23334c56aa7e5c2ad975e07b0310fb92f.
Branch codex/voice-default-single-label-20261219; Issue689/comment7809959498.
Risk COMPLEX/SINGLE. FullC01–C14 active; motion7a then7b last.

## Lỗi đã đo và kết quả cần đạt

Trên tài khoản mẫu cục bộ, ô is_default có hai nhãn native liên kết cùng
input: “Ưu tiên hồ sơ này trong phòng thu” và “Ưu tiên hồ sơ này”.
Đo trước sửa: tám trạng thái, bốn form/38control,304observations; không gọi đó
là304test hay tự kết luận vi phạm WCAG vì HTML cho phép nhiều label.

Kết quả: chỉ một nhãn đầy đủ theo VI/EN/ZH, bấm nhãn vẫn đổi đúng checkbox,
bàn phím/focus/help/giá trị/payload và các field khác không thay đổi.
Áp dụng cùng field list cho tạo mới và chi tiết, không đổi nghiệp vụ ưu tiên.

## Thiết kế khóa — đúng ba record ứng dụng

Chỉ static/portal/portal.js:

1. Nhánh checkbox dùng fieldLabel khi singleCheckboxLabel === true.
2. Bỏ outer label chỉ khi type checkbox và cờ strict true.
3. Chỉ VoiceStudio is_default opt-in bằng singleCheckboxLabel: true.

Absent/false/string/number flag và mọi non-checkbox giữ nguyên HTML BASE.
Không ARIA override để che chữ lặp, không DOM postprocess, CSS hoặc refactor.
Không đổi auth/backend/API/engine/Bot/SubDub/i18n/integration/motion/ví/PayOS.
Input id/name/value/checked/required/disabled/describedby/help giữ nguyên.

Application LF SHA256:
before fd7c3cb0e2c316d7a72db066027a1c0a8552bd70efd8aa07e42decd2c2febfd3;
after2707b89eed9756eaa62a80fff8f796b3ba5a5fcdce66605088500c749ff964da.
Bytes4620853 ->4621030. i18n unchanged
ea226b5e794c0970542ed24b66e8749396d72c0a64a4dcc48c46db12dcd0b79f.

## Nguồn tác giả và lịch sử giao việc

Antigravity Helium Extra: gemini-helium-xhigh/effortxhigh, existingCLI.
R1 ba record app đủ điều kiện; Node suite419 vượt cap340, một sizeAC fail.
R2 chỉ mechanical split314/138lines; chín function/hai constant và các dòng
nonblank khác giữ. R3 là lần đầu cho AC LEGACY_RECOVERY_RAW_INPUT: Root
thiếu allowlist/context của hai bài RAW cũ, không phải worker fail chức năng
lần hai. Chỉ thêm bốn import/input seams; không thay assertion/pin/fixture.
Root functional repairs=0. Worker/transport errors không reset bộ đếm.

Five new test/helper files, eight existing test/helper seams và một app file:
14source/testpaths. Docs/reporting amendment adds10paths, generated Web-only
provenance adds3; max27paths. No dependencies/workflow/CIcommand change.

## Acceptance/checklist

- [x] AC00 actual defect and scope measured before changes.
- [x] AC01 exactly3apprecords/one opt-in; protected appbytes held.
- [x] AC02 native32renderstates across create/detail,VI/EN/ZH,light/dark;
  VI320/390/700/1440,EN/ZH390/1440. One label,0dupIDs/overflow.
- [x] AC03 VI detail700light/create1440light labelclick changes false->true,
  nextTab to tags visible/focus-visible, Space returns false; dark390 restored.
  Other controls' native label signatures equal within locale/form.
- [x] AC04 independent physical-source oracle, meaningfulRED->GREEN,
  finite inverse/negatives and same consumer correction; oldpins held.
- [x] AC05 internal independent source review no codefinding; native evidence
  separate. Intended fresh Helium review dispatch was denied before execution.
- [ ] AC06 operating docs/feature crosswalk/Tester/provenance seal.
- [ ] AC07 one draftPR/requiredCI/mainCI/Webdeploy/runtime/actual scopedLIVE.

## Actual verification, not Builder self-report

RED on BASE: Node1P4F, Python2P1F. App exact transfer ->Node5P0F/Py3P0F.
Same consumers BASE Node59P0F/Py31P0F+3deselected; first branchNode58P1F/
Py29P2F. Two Python failures are duplicate collection of one RAW case.
After R3 focusedRAW Node1/Py1 and same consumers59Node/31Py+3deselected
PASS. Original failures retained. JSsyntax/PyAST/diffcheck/scope14 PASS.
Not fullpytestPASS; no multiplied imports/matrix coverage.

Native compact receipt docs/reports/voice-studio-default-single-label-native-20261219.json.
32renderstates/832controlobservations are not832tests. Noncheckbox16px
at<=700/15px at1440; inner390 actual layout390.3999938964844 retained.
VI/ZH native AX snapshots captured; English nativeDOMlabels measured without
a separate AXsnapshot. Two screenshots inline, not exported.

## Boundaries and release gate

Exact701 remains observer gap; fullsignedproduction/hardware/PWAflagfalse/
real24hidle/G3authtrace/fullWCAG/motion remain OPEN. Multiple labels legal;
this spec fixes repeated wording, not a full accessibility certification.
Native UI only uses synthetic account/SQLite/assets/child secret, outbound
loopback guard; voice forms not submitted. Language changed via existing
local UI VI->EN->ZH->VI; no production profile/cookie/login mutation.
Both owned fixtures explicitly stopped; browser viewport reset/tabclosed.

PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0.
MERGED != DEPLOYED != LIVE. Do not tick wholeC02/fullgoal from this scope.
No global lesson promotion. Stop on source drift, extra files, secret/data,
required behavior expansion or unresolved new failures.
