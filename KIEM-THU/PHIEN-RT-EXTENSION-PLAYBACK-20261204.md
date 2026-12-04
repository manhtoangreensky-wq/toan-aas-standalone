# Tester RT-EXTENSION-PLAYBACK-20261204

Product=TOAN AAS Web extension; repo=manhtoangreensky-wq/toan-aas-standalone.
ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS; SPEC_ID=RT-AUDIO-CLARITY.
Tracker=Issue675; source cases=DANH-SACH-CASE.md, RTPLAY rows.
BASE_SHA=dbfb7b6fc921e451488406ce9f7b66e1c67ceb73.
Branch=codex/subdub-extension-tts-lifecycle-20261204.
TESTER_STATUS=OFFLINE_VERIFIED_RELEASE_PENDING.
Exact HEAD is the commit containing this case/report, recorded on Issue675.

## Acceptance and commands

- [x] Mute invalidates pending decode and cancels current/scheduled sources.
- [x] Mute→unmute cannot resurrect old work or block valid new work.
- [x] Stop/restart/decode failure and stale ended callbacks cannot play old
  sound into successor; failed server Stop still returns failure.
- [x] Old socket TTS/ACK ignored; current socket ACK still works.
- [x] Arrival order preserved despite decode completion races.
- [x] Existing raw PCM, replay, ACK, Stop authority and original assertions held.
- [x] Independent12pass/0fail; source hash matches coordinator candidate.
- [x] Real browser OfflineAudioContext3pass; baseline2mute failures reproduced.
- [x] In-memory archive CRC/all9entries exact; existing manifest unchanged.
- [ ] Exact-head full CI and new focused gate.
- [ ] Merge/tree/scoped Web release/runtime/downloaded archive hash.
- [ ] Actual installed extension behavior and original whole-goal LIVE gates.

```powershell
node --test tests/test_extension_tts_lifecycle.test.cjs
node tests/test_extension_offscreen_reconnect.test.js
node --check extensions/chrome-live-translate/offscreen.js
python -m compileall -q .
git diff --check
```

Expected focused12pass0fail; remaining commands exit0. Independent review
found two gaps after first10pass; both have RED regression before correction.
No assertion was removed from old suite. Two fixture lines set active capture
in its positive audio tests, matching real lifecycle rather than requiring
playback outside any capture.

Offline DSP rendered synthetic WAV, not a fake `createBufferSource` accepting
anything: positive output peak0.048829615116119385, both mute outputs0;
48kHz9600frames per case. No speaker/capture/session/provider call.
First harness scheduling-time carry was corrected in the fixture only.

Reviewed offscreen SHA256:
`1f59a62957ddac67e374ee94fa14acec3c115b3eaf72341a59d48baaca20f266`.
Archive23423bytes/9entries is local package proof, not installed/live proof.
Manifest1.0.0 requires source-hash identification and manual side-load reload.

## Known limitations

64pending decode observation remains a separate OPEN resource/backlog gate.
No synthetic test proves real speech recognition, translation meaning,
physical Vietnamese listening, latency or ten-minute behavior.
Do not close original RT-07/RT-08 or Issue675 from these results.
No test needs paid provider, financial mutation, role bypass or ENV change.
