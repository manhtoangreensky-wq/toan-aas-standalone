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
