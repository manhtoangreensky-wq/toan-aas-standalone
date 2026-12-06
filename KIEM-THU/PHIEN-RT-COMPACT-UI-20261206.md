# Tester RTCOMPACT-20261206 — same master Issue675

Product=Web/Chrome extension;Repo=manhtoangreensky-wq/toan-aas-standalone.
ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS;SPEC_ID=RT-AUDIO-CLARITY.
BASE=b1b1c8d9a5836deb56d167e209f542b641037d7d,
tree equals deployed1eacfaf79796031723ddf88a2ecfdf0764936025.
Branch=codex/subdub-ui-compact-20261206;HEAD=containingPR.
Source cases=DANH-SACH-CASE CU1–CU10. Independent verifier=Codex,
builder=Antigravity; separate read-only audio review23pass0fail.
Status=OFFLINE_VERIFIED_RELEASE_AND_LIVE_OPEN, not overall ACCEPTED.

- [x] CU1/CU2 actualsource startCapture runtime controls:5volume tests.
- [x] P0/lifecycle retained:12audio+6terminal tests.
- [x] CU3 shortcaption360x124.390625 at1440,336x136.390625 at360.
- [x] CU4 longVI28px fits400pxviewport with scroll/fullDOMtext.
- [x] CU5 nativepill focus/Enter and contrast5.4763/4.6478 at35%alpha.
- [x] CU6 false/reject/pending/success keeps authoritativeStop boundary.
- [x] CU6b oldStopok/false/reject cannot hide/overwrite successor; oldfinally
  cannot unlock successor's pendingStop, realrender RED→GREEN.
- [x] CU7 source-only mode and visibleTTSwarning new2RED→GREEN.
- [x] CU8 realpopup.js/controlledauth,IDs/options unchanged,network0.
- [ ] CU9 finalartifact/hash/CI/release/runtime.
- [ ] CU10 installed identity,pin,reload,realoutput/Stop/export.

Commands, from repo:
```text
node --test tests/test_extension_volume_controls.test.cjs tests/test_extension_tts_lifecycle.test.cjs tests/test_extension_terminal_failure.test.cjs tests/test_extension_compact_ui.test.cjs
node tests/test_extension_offscreen_reconnect.test.js
node --check extensions/chrome-live-translate/content.js
git diff --check
```
Expected24pass0fail;others exit0. Root controlled browser uses actualJS/CSS,
aborts all network,syntheticmessages/temporaryheadlessprofile,not userChrome.
36rendered assertions initiallyGREEN;mode expansion40assertions has2RED
before repair, now40pass0fail. Portable rendered runner now14casespass:
`node scripts/ci/check_extension_compact_ui.cjs`. It requires an existing
Playwright module (`PLAYWRIGHT_MODULE` may name its absolute modulepath)
and a matching installed headlessChromium. No package changes required
by the runtime; optional QA dependency, not a new production dependency.
Outputartifact names/geometry recorded in report. Neither
syntheticSRT nor mockedauth proves real translation/login/provider recovery.
Physical browserEscape remains a live-control gate, never bypassed.
No accountID/privateaudio/credentials in evidence. Provider0/wallet0.
