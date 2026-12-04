# SubDub extension playback — pre-push evidence

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY retained.
Repo=manhtoangreensky-wq/toan-aas-standalone; tracker=Issue675.
BASE_SHA=dbfb7b6fc921e451488406ce9f7b66e1c67ceb73.
Branch=codex/subdub-extension-tts-lifecycle-20261204.
HEAD=commit containing this report; exact source revision must be recorded on
the tracker after commit. Whole goal is ACTIVE/INCOMPLETE.

## Reproduced defect and correction

Existing offscreen playback checked mute before asynchronous audio decoding,
but not after completion. It could schedule old audio in a successor context,
continue queued sound after mute, reverse arrival order, or leave source audio
ducked after a decoder error. Source/Node/browser fixtures reproduce these
effects; none is attributed as the sole cause of the Owner's English/VI mix.

The patch adds a local playback generation/context check, ordered scheduling,
tracked BufferSources and immediate cancellation on mute/Stop. Ducking begins
only after valid sound is scheduled. Old ended callbacks do not affect a new
context. TTS admission requires active capture and old socket messages cannot
enter a successor's event handler. No audio speed, voice/provider/engine,
request/route, wallet/pricing, permissions or capture/resampling change.

Stop authority remains unchanged: local sound is silenced while the existing
server Stop request is attempted; a failed Stop still returns failure and
retains retry authority. Silence must not be presented as server settlement.

## Measured verification

| Check | Actual outcome |
|---|---|
| Original shipped source, first final10-case RED | exit1;9 assertion failures/1 preservation pass;135.5454ms; no setup errors |
| First candidate | 10pass/0fail;119.2475ms |
| Independent review | Reproduced two additional P1 gaps: new TTS after failed Stop and old socket entering successor |
| Two review regressions before correction | exit1;10pass/2 assertion failures;150.0806ms |
| Final focused suite | exit0;12pass/0fail/0skip;169.0963ms |
| Independent final focused suite | exit0;12pass/0fail;207.2856ms; both P1 findings closed |
| Legacy executable reconnect/ACK/Stop suite | exit0; original assertions retained; only two active-capture fixture setup lines added |
| JS syntax, complete Python compileall, diff check | exit0 |
| Source comparator | Seven PCM/replay/ACK/Stop helper functions exact; Start exact minus old counter reset; Stop exact minus local cancel; socket handlers exact minus identity guard; event handling outside TTS exact |
| Real browser OfflineAudioContext | Baseline1pass/2fail vs candidate3pass/0fail; three9600-frame/48kHz renders; positive peak0.048829615116119385, candidate mute peaks0 |
| Browser console | No error/warn entries on candidate fixture |
| Existing ZIP packager, all entries/CRC | 23423bytes;9entries; all entries byte-identical to extension directory; CRC PASS |
| Separate focused workflow | Antigravity artifact exact; YAML parsed;1job/3commands; existing quality/deploy workflows unchanged |

Reviewed runtime file SHA256:
`1f59a62957ddac67e374ee94fa14acec3c115b3eaf72341a59d48baaca20f266`.
Baseline file SHA256:
`682007f71eb297efe979f3491d3f899ed572a0ec9298e1d60f1ed794ad5b69a6`.

The first DSP harness retained scheduling time between scenarios, hiding one
baseline failure. Reset only the fixture timeline, then reran both unchanged
sources: baseline failed both mute cases and candidate passed all three.
No source fix was made to fit the harness. Owned servers and fixture tabs were
closed. Offline render is real DSP, not physical speaker/listening or extension
installation/native capture proof.

Antigravity21 supplied a generic race proposal with no application data;
only necessary inline operations were integrated, no new framework. Its
standalone abstraction is not a product dependency. Antigravity22 authored
the new focused workflow. Both workers ended exit0; coordinator independently
parsed/executed the relevant artifact/tests. No duplicate worker.

## Current operations and original feature comparison

Current candidate behavior and failure semantics are appended to
`TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`; original RT-06/RT-07/RT-08 comparison is
in `TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`.
Original feature sources found:30/11 recovery plan and live report under
docs/superpowers/plans and docs/reports. No invented initial feature list.

Tester session=RT-EXTENSION-PLAYBACK-20261204; independent offline review done,
release/installed-extension LIVE still pending. Cases and limits are in
`KIEM-THU/PHIEN-RT-EXTENSION-PLAYBACK-20261204.md` and case registry.
Reuse Issue675 and existing tester workflow; no new competing project/issue.

## Scope and remaining gaps

Exactly one runtime source file changed. All Bot/server Python, extension
manifest/background/content/popup, Studio, auth, billing, DB, ENV/secrets,
provider/model/engine and existing CI/deploy workflows are unchanged.
Manifest remains1.0.0; a source hash is required to identify this side-loaded
archive. Existing installed extensions are not automatically replaced.

Independent review observed64 immediate decodes behind an unresolved head.
This is an OPEN resource/backlog limitation, not a proven production memory
failure. No arbitrary threshold/drop/queue enlargement is included.

Continuous ASR, semantic quality, real source/dub volume and CC/hot voice,
unseen/second-language clips, caption/playback latency,10minute stability,
receipt matrix, extension parity and full-page translation remain OPEN.
No claim that cancellation fixes NASA/Spirit recognition or the whole goal.

TESTS=commands above; FULL_REPOSITORY_PYTEST=NOT_RUN (no Python runtime edit).
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; CAPTURES=0; DEPLOY=NO.
LIVE_PASS=NO; pre-push review complete; CI/merge/deploy gates remain required.

Secret scan retained8findings on whole old files: two documentation words
following “bearer” and six synthetic session-ID fixtures; each exact line
is unchanged in BASE. No scanner pattern was weakened. All110addedlines
have zero matching secret shapes; all four new files pass the full scanner.
Do not call the raw whole-file scanner clean: findings were classified.

## FullCI first-head failure and Antigravity24 correction

PR863head9209b0b0/fullCI47366382106: both presentation groups SUCCESS;
Verify failed at unchanged `test_focus_live_mode_and_extension_admin_guards`
because the actual private Set was renamed from activeTtsSources to ttsSources.
CI output1failed/16passed/4subtests; later gates and authQA SKIPPED.
No merge/deploy occurred. This missed compatibility check is not a wallet
production failure and does not justify weakening the old assertion.

Antigravity24 authored exactly six identifier substitutions restoring the
meaningful original Set name. Parent integrated and verified inverse rename
recovers reviewed1f59a629…20f266 exactly. No dead numeric counter/comment,
assertion or unrelated code change. Actual failed pytest reproduced RED,
then GREEN1pass0.54s with normalCI fixtures; Node12pass139.8831ms and
independent12pass183.6306ms. Final candidate offscreen SHA256:
`4a63ce047e5b07853486ecd4a31f9e2b1fc880fddb5306ad7c05b5598dbeaabe`.
ZIP now23426bytes/9entriesCRC/everyentryexact; previous23423bytes/hash is
the prior reviewed source, not the current release identifier.

Broader local check:102Nodecases pass0fail1174.4983ms; legacy suite passes.
Six Python groups with explicit temporarySQLite produced30pass,
17pass+4subtests,12pass+9subtests,53pass/4fail,27pass/1fail,32pass.
The five socket/context failures take the durable branch because this local
safety harness supplies a temporaryDB while upstream fixtures mock persistence
and expect RAM mode. Do not call all local Python green or fix server code
inside this client-only patch. Five failures require independent baseline/CI
comparison before a regression classification; prior source hashes unchanged.

Initial harness also forced ENV=test over fixtures' TOAN_AAS_ENV=production
and Windows patch.dict removed empty Git environment values from child
inheritance. Both were isolated and corrected only in the outside-repo runner:
no forced mode, full explicit child environment preserves existing values.
An attempted unset-DB mode was rejected before execution for risk of default
database access and has been disabled; no workaround/defaultDB run performed.
Every executed harness reported zero external socket attempts and temp cleanup.

FullCI must rerun on the corrected exact head. Prior first-head failures and
skipped gates remain historical evidence, not relabeled PASS.

## Second fullCI — source passed realtime; Tester metadata corrected

FullCI47375859712onheadedf89319: bothpresentationgroupsSUCCESS. Verify passed
all realtime regression groups (including five locally persistent-mode
failures), executable extension, pinned Bot acceptance, shared contracts,
route/safety/R37–40 and Composer. Critical then stopped at1FAIL/295PASS
because measured case registry had2607lines while its metadata recorded2593.
Browser/authQA afterward SKIPPED, notPASS; no merge/deploy.

Coordinator reproduced exact metadata test RED1fail0.83s, then reused existing
portable refresh utility. Only9measurement values(lines/bytes/SHA256) in three
existing document rows changed; identity/history/date/remote/safety fields
remain exact, source/runtime/tests/workflows unchanged. No new repair code.
Same metadata+LF tests2PASS0.74s. Entire Tester suite32PASS/1FAIL on Windows
at POSIX mode0600vs0666, unchanged security assertion; not relaxed.

Fresh complete critical list from unchanged workflow,52selectors, returned
448PASS/1FAIL/17dependencywarnings175.06s, with only the same Windows POSIX
file-mode mismatch. Every invocation used temporarySQLite/external-socket
guard and reported0externalattempts. No actual GitHub issue was created by
the Tester simulated-write case. Linux CI on the same prior source had passed
this mode case before its later metadata failure. Full new-head Linux CI
is still required; do not label local449green or skip/modify the security test.

Five earlier local socket/context failures were subsequently compared on
immutableBASEdbfb7b6f/CANDedf89319 temporary snapshots with SQLite connects
confined to each QAroot. Both5FAIL/same5nodeIDs/call/exceptions;5relevant files
byte-identical;NEW_FAILURES0 for that5case/persistent-harness comparison only.
BothDBdeny/networkdeny0; exact owned snapshots/syntheticDB removed after JSON
evidence saved. No unset-DB workaround or default/user database access.

Current runtime artifact remains4a63ce04…dbeaabe, since this correction changes
metadata/report only. Same PR863, same runtime delta, no provider/engine/route/
wallet/ENV/permission changes. Provenance refreshed mechanically after commit.

## Third fullCI — external dependency API drift, test-only compatibility pin

FullCI47384303746 on D96 FAILED. Both presentation groups SUCCESS29m01s/
28m37s. Verify58s stopped at readiness9FAIL8PASS4subtests1.27s with FastAPI
telemetry `get_logger` TypeError before application assertions. Later gates
including critical/browser/auth SKIPPED, not PASS. No merge/deploy.

Actual installation logs: old/new FastAPI0.165.1,HTTPX0.29.0,Starlette1.10.0
are equal; OpenTelemetryAPI alone among those four changed1.45.3→1.46.0.
Antigravity27 authored a two-case public framework probe and dev pin candidate.
Coordinator independently reproduced in a separate QA venv: same unchanged
probe/other installed distribution versions, API1.45.3 baseline2PASS0.159s;
upgrade only API1.46.0 gives2ERROR0.118s/exit1, including the exact same real
FastAPI `_asgi.py:332` TypeError; restore1.45.3 gives2PASS0.129s/exit0.
All distribution versions restored exactly; probe SHA256
09b3c731ba0332d8c604d99c035d5393d4a7256f8b0ab8b40710c3c9d98812ba.
First sandbox attempt hung in synthetic HTTP; only its exact owned QA process
was stopped, no child remained. Identical bounded20s probe outside sandbox
completed; no test source/behavior/exception handling changed.

Integrate only Antigravity's test-dependency pin `opentelemetry-api==1.45.3`
and explanation in requirements-dev.txt. All prior entries, production
requirements.txt, application source and old CI/deploy workflows unchanged.
No telemetry disabling, logger shim, assertion waiver or skipped gate. This
repair stabilizes the demonstrated dev/CI API incompatibility, not a wallet,
engine or provider change. New exact-head full CI remains mandatory.

Installed actual PR test requirements into that separate QA venv, pipcheck
reports no broken requirements. Re-ran the three actually failed readiness
files plus two metadata checks with normal conftest, temporary DB and
external-socket guard:19PASS/4subtests/2warnings3.88s/exit0,externalattempts0/
TEMPDBcleaned. Node18PASS0FAIL856.4365ms/exit0; integrated candidate exact,
production requirements and old quality/deploy workflows exact to BASE.

All52unchanged critical selectors in the new QA venv then completed:
448PASS/1FAIL/16warnings172.66s. Sole failure remains the already-observed
WindowsPOSIX0600-vs0666 assertion; no waiver or security change. TemporaryDB
cleaned/externalattempts0. The issue-create text was from the test double,
not an actual GitHub issue. No new failure in this critical selector comparison.
