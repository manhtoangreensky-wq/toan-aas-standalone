# Voice selected-file notice — scoped readability follow-up

SPEC_ID=VOICE-UPLOAD-NOTICE-READABILITY-05A
BASE_SHA=80d180677cdec3859fae6c868e868bd75dabc818
BRANCH=codex/voice-upload-notice-readability-20261202
TRACKER=Issue689/comment7346044484
STATUS=DEPLOYED_GROUPED_LIVE_MATRIX_OPEN
WHOLE_GOAL_COMPLETE=false

PR850 delivered the VI/EN/ZH selected-file copy. Its browser review
found the existing staged notice too small and pale on the light theme.
This separate follow-up changes only presentation for the STT and Clone
file forms. The new source starts from main including PR851.

The actual production renderer measured10px text,14.5px line height and
rgb(154,207,198). Contrast was1.733448773705032 against white and
8.414837210959583 against the dark card rgb(10,45,53).
All ancestor opacity values were1. These were controlled retained-ID
render states in a signed browser, with no real upload or product write.

The bounded implementation inserts one Voice-scoped CSS rule using the
existing `--portal-ink` token,14px text and1.6line height. The selector
requires the Voice workspace and either `/voice/stt` or `/voice/clone`
form. Shared `.portal-field-staged` and the JS renderer remain protected.

Acceptance and independent verification are defined in
`KIEM-THU/PHIEN-VOICE-NOTICE-READABILITY-20261202.md`.
One temporary browser script checks the same rendered conditions
before and after the patch. Existing source-contract tests remain
unchanged; no package or production helper is added.

Local RED→GREEN đã đạt: baseline dừng đúng lỗi10px/contrast1.7334;
candidate108/108ca,36/36ảnh, min14px/1.6/12.3516,0 console/page/
failed-request/http-error/mutation. Node hồi quy50/50, Python theme26/26,
`node --check` các bundle liên quan đạt. CSS history comparator mới
28 Node/28 Python đạt; source/index sạch ở HEAD
`0e418e6a010f98034521b9e71a88ec36558317d6`.
Ngày03/12: CI47092878455 trên04943efb đạt cảhai job;18page/456record
và474ảnh đã kiểmhash/decode. PR852 mergec9e266f1c83080e1f379a3b20e5458616f868188;
tree385501c45ffcdacf964b74207efb44d64c16c282 bằngbảnđãkiểm.
Deploy47117103866SUCCESS, VPSruntimec9e266f1, nguồntracked sạch,
Web/Bot/nginxactive vàNRestarts0. Bot/nginxPIDgiữ.
CSSlocal/VPS/HTTPS cùngSHA256
faf1278d08591fcc0a8eb3904aea03a30692b532a3c0883a85c0a029407ef8c1.
KiểmIAB hai route0tệp, CSSOMruleđúng,Clone7bước mởđóngđược,
overflowfalse,consoleerror0; full108state/36ảnhLIVEcònmở.

Required delivery chain: local rendered RED→GREEN and regression,
pre-push docs/Tester gate, exact-head CI and real artifacts, merge,
Web-only deploy, runtime/source/services and deployed browser proof.
Candidate response-substituted CSS cannot establish LIVE_PASS.

Protected: all other application behavior and fixed copy, auth/roles,
upload/count/description IDs, integration/API/backend, Bot/workers,
provider, wallet/PayOS, schema/data, ENV/credentials, motion and CI.
No account/settings change is part of the task.

PROVIDER_CALLS=0
WALLET_MUTATIONS=0
PRODUCTION_DATA_MUTATIONS=0
DEPLOY=YES_47117103866_C9E266F1
LIVE_PASS=BOUNDED_ZERO_FILE_ROUTES_ONLY_FULL_MATRIX_OPEN

Owner cho phép gom live03/12; VoiceStudio06/Music được chuẩn bị và
tích hợp tiếp trong batchUI riêng, nhưng gate108ca05A vẫn chưa tick.
Generic và các mastergate còn mở. Motion vẫn cuối.
