# SubDub Chrome1.1.0 — pre-push source/artifact report

Đang đọc và áp dụng skill owner-governed-codex cho task này.

ROOT_SPEC_ID=RT-STOP-DIAGNOSTICS;SPEC_ID=RT-AUDIO-CLARITY.
MasterIssue675/comment7366939012. Same product/goal, no competing tracker.
BASE=b1b1c8d9a5836deb56d167e209f542b641037d7d, exact source tree equals
deployedWeb1eacfaf79796031723ddf88a2ecfdf0764936025.
Branch=codex/subdub-ui-compact-20261206; HEAD recorded by containingPR.

## Observable changes

- Green action icons16/32/48/128, version1.1.0; no new permissions.
- Caption-first360px panel, optional original, background35–100%.
- Original/dub volume0–100% independently;100%unity, no amplification.
  Original0 does not mute recognitionPCM. Duck0.25×selectedoriginal.
- Native keyboard-openable collapsedbutton, opaque readabletext,
  longVietnamese28px scrolls inside400pxviewport.
- Source-only mode still shows its text; TTSwarning cannot disappear
  merely because optional source is hidden.
- Close waits existingStop response;false/reject/pending retains UI.
- Popup presentation green; all IDs/options/popup.js unchanged.

No new productiondependency,backend/auth/engine/provider/model/route/
ENV/secret/wallet/worker change. P0 PR869 andBotPR1485 remain protected.
This UI patch does not prove external-provider recovery or fix every
possible cause of the Owner's original stopped-session report.

## Empirical verification

| Gate | Result |
|---|---|
| Realcapturegraph behavioralRED | mute→changevolume→unmute previouslygain0; newtest failed before repair |
| FocusedNode command below |24pass0fail,exit0 |
| Separate read-only audio reviewer |23pass0fail,9exactfunctions+3authorized-normalizationcomparators |
| Existing reconnect/Stop executable |exit0,all originalassertions retained |
| Root realDOM/CSS UI QA |40assertions,11cases,0fail; no network/profile/capture/provider |
| Portable actualDOM runner |14casespass,exit0;viewports/modes/Stopresults/staleresponsefences |
| Download/pricing/Chrome-directPython |10pass,3existingdeprecationwarnings,exit0 |
| Final packager |14entries,29504bytes,CRCpass,everyentry byteequals source |
| Protectedwholefiles |8byte-equivalent afterLFnormalization,manifest onlyversion/icons |
| Syntax anddiffwhitespace |exit0 |
| InstalledChrome/fullLIVE |NOT_VERIFIED |

Tester-workspace suite on Windows:32pass/1baselinefailure. Failure is
`test_owner_authorized_write_uses_private_temp_file_and_cleans_it`:
Windowsreports0666 instead ofPOSIX0600. ExactHEADtest and exactHEADsync
script were byte-compared and executed inRAM: same assertionfailure at
line290. No test/permission change is part of thisUIbatch. The metadata
assertion is independently run after refreshing3existingrows/286total.
LinuxCI remains a required shippinggate; this is not hidden as all-green.

Defaultshortcaption at1440:360×124.390625,area44780.625px².
Baseline640×200.59375,area128380px²; new34.8813%ofoldarea.
At360:336×136.390625. Longcaption400height:panel376px withscroll.
Whitepage/min35%alpha contrast:main5.47632109598,source4.64781669406.
Textopacity1; backgroundalpha alone varies.

Historical expandedUIRED:9boundaryassertions (contrast/keyboard/longtext)
then2mode/errorassertions. Antigravity handoffs1/2/3 retained; third added
newAC after earlierAC alreadypassed, not resetting twice-failedcriteria.
Root did not weaken tests or change productioncode behind builder.

Final independentreview then found a separate P2 beforepush: StopA's late
response could hide/overwrite successorB. ExactBASE VM retained B; initial
candidate hidB. Root actualrender runner reproducedRED line155. Handoff4
adds only local sessiongeneration checks atClose response/catch/finally
and resetsClose onSESSION_STARTED. New14case runner proves oldok/false/
reject cannot hide/overwriteB and oldfinally cannot unlock BpendingStop.
All original40UIchecks and24Node tests remainGREEN. Independentreviewer's
3VMscenarios/21assertions pass,exit0, no remainingmustfix in thisdelta.
ServerStopauthority,sessionprotocol/backend and prices remain untouched.
No failurecounter was reset; every correction addressed newly observedAC,
not a third retry of the same twice-failedacceptance.

```text
node --test tests/test_extension_volume_controls.test.cjs tests/test_extension_tts_lifecycle.test.cjs tests/test_extension_terminal_failure.test.cjs tests/test_extension_compact_ui.test.cjs
node tests/test_extension_offscreen_reconnect.test.js
node --check extensions/chrome-live-translate/content.js
node --check extensions/chrome-live-translate/offscreen.js
node scripts/ci/check_extension_compact_ui.cjs
```

Portable browsercommand needs existingPlaywright/headlessChromium:
`PLAYWRIGHT_MODULE` chooses module;`PLAYWRIGHT_BROWSERS_PATH` existingcache;
optional`EXTENSION_UI_EVIDENCE_DIR` stores synthetic screenshots.
It always uses a temporary headlesscontext and abortsnetwork, not userChrome.
This optional renderedQA is not falsely reported as a GitHubCIjob.
OriginalfocusedCI adds icon/volume tests only; protected webapp-quality
workflow stays byte-exact.

Python verification used configuredPython3.11,`pytest --noconftest -o
addopts= -p no:cacheprovider -vv tests/test_chrome_extension_download_and_pricing.py
tests/test_realtime_e2e_fixes_and_chrome_direct.py` under60sfaulthandlerlimit.
The sandboxattempt hung and was terminated by its exact ownedPIDs; rerun
outside sandbox10pass in4.41s. No baseline/PASS fabricated from timeout.

## Before-push three gates

1. Current operations:TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md now identifies
   P0released versus UIcandidate and explains source/preset/audio/Stop limits.
   Current userguide:extensions/chrome-live-translate/README.md.
2. Original/current crosswalk:TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md,
   actualREADME/RT-FIX10/11/12 source; universalapp claims expressly limited.
3. IndependentTester session RTCOMPACT-20261206, CU1–CU10 in existing
   DANH-SACH-CASE, existingIssue675/templates/labels reused.
   No extraProject/tokenrefresh or duplicate paidStart.

SourceSHA256,canonicalLF:
- content.js `e017a3fc20241f854793497a2f13880e59eb46ad7ce2531c4578982464ca35e4`
- content.css `a13fcfa8fd6c62284117e4b306d831edd7d228a6a8ec732f2d5a3fdb9dc5cdb0`
- offscreen.js `18f2d00afbcbd03c44db13497343a30a7b61f94ed100206f544aef97d0bdb4a2`
- manifest.json `34e4416beda1ffa49800e922d75b450c3be861228d42a5376c3d4fb0ce23a007`

Synthetic screenshots live underreports/tester/rt-compact-ui-20261206/.
No recordedsourceaudio,realtranscript/account/token in committedevidence.
PhysicalEscape browsercontrol remains a gate; no alternateprofile/bypass.
DownloadedoldZIP does not update installedLoadunpacked automatically.
C1/C2/longrun/physicalaudibility/realStop/export remain open.
PUSH_GATE=READY after metadata/provenance;CI/merge/deploy/runtime are next.
PROVIDER_CALLS=0;WALLET_MUTATIONS=0;DEPLOY=NO;LIVE_PASS=NOT_TESTED.

## Follow-up UI copy correction — 06/12/2026

Customer-facing live controls no longer show the internal multiplier label
“2x SubDub”. The popup now keeps only the Xu balance; its insufficient-balance
message remains actionable without exposing the pricing formula. The Web
SubDub header, low-balance notice and PiP title use the product name only.
Canonical pricing constants and settlement logic remain unchanged and stay
covered by `test_realtime_pricing_constants`.
