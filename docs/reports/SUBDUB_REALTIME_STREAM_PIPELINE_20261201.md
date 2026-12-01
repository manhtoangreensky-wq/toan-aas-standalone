# SubDub realtime: bounded early-caption pipeline

Status: Web candidate, not deployed and not LIVE PASS.
PR846. First pushedhead861df885 startedCI46686310548; follow-up reconnect
regressions below supersede that source, so do not accept an older CI artifact.
Original Web base: `d1e8d017958423c28102a486482ba36bad2a8902`.
Upstream detected during work: PR845, `e05f3a3410ad5c562016d7c36e51c2eff9569e54`;
its realtime file is unchanged. Preserve its voice guidance/docs and sync once.
Single upstream rebase completed as769e66070defa7a3c862aad814c5560efc7883bf.
Only three shared documentation insertions conflicted; kept both chats' blocks.
App/i18n/sharedbridge/auth/pricing/deploy files are identical to upstream.

## Root cause and scope

Production stage timing measured seven nontrivial translation/TTS records with
4s audio taking median6.0838s sequential processing. Captions previously waited
for TTS, and Web stopped receiving while awaiting the entire Bot response.
These are server stage aggregates, not browser end-to-end percentiles.

Bot dependency PR1477 is delivered:
tested head30458526, CI46678055198 SUCCESS, merge/runtime
`6ee5eda3d786bc7e9ce28f3950d55967921e8b1a`.
Deploy46683149791 SUCCESS, workersfalse. Independent SSH15:51:16Z verified
expected source blob, clean tracked files, services active/running, NRestarts0
and valid health. Webe05f3a34 and worker917155b1 were unchanged by that rollout.

This candidate changes realtime transport/control only. No provider/model/
voice choice, batch Auto2/Multi/Smart engine, product engine, price formula,
wallet authority, auth permissions, ENV/secrets or production data change.

## Implementation

- `copyfast_realtime_stream.py`: isolated signed NDJSON client, using existing
  bridge configuration/HMAC headers without editing the shared bridge.
  No retries, redirects, arbitrary URLs or raw upstream errors.
  Exact sequence/segment/order; bounded response/event/audio bytes;
  success marker withheld until clean EOF. Closing consumer closes HTTP.
- `copyfast_realtime_pipeline.py`: two active jobs/four outstanding segments.
  Ordered caption lane can progress while preceding TTS runs.
  Audio and success commits are ordered; a failed gap cancels later work.
- `copyfast_realtime_stream_gateway.py`: integrates actual ingress, existing
  session claims/leases and accounting inputs. Reconnect joins the same claim;
  stale send completion cannot detach or poison a successor's dedupe cache.
  Stop cancels queued and running work. Malformed controls are ignored safely;
  unexpected exceptions cancel work before exiting.
- Four finite seams in the existing realtime router: new-session URL opt-in,
  Stop cancellation before existing finalization, optional socket parameter,
  dispatch after existing authentication/owner checks. Legacy JSON forward and
  the old socket body remain unchanged.
- Existing VAD-confirmed silence sends empty PCM to canonical ASR no-op.
  Unknown failed/empty ASR remains failure; no paid retry loop.
- Successful accounting still uses the existing text counters and canonical
  settlement function. Moving emission earlier does not count partial text as
  successful processing, ACK or charge. No price/ledger formula is duplicated.

## Empirical verification

All unit tests use in-process/fake transport and no real providers.

| Gate | Observed result |
|---|---|
| Transport RED → GREEN | 22 missing-consumer failures → 22 passed |
| Bounded order RED → GREEN | 6 missing-pipeline failures → 6 passed |
| Actual socket first RED → GREEN | 5 missing-entry failures → 5 passed |
| Review defects | old-send success/failure race:2 RED; malformed-control orphan:1 RED; fixed and regression-tested |
| Final transport/pipeline/socket | 40 passed,2 dependency warnings |
| Wider readiness/persistence/history | 62 passed,4 subtests passed,3 dependency warnings |
| Historical/source-protection Node | 22 passed; original151-source assertion retained |
| Python compile of four runtime files | Exit0 |
| git diff --check | Exit0 |
| Post-sync Python group | 62 passed,4 subtests passed,3 dependency warnings |
| Post-sync historical Node | 22 passed,0 failed |
| Web→actual Bot source acceptance | All22legacyitems passed; existing pin unchanged |
| Generator refresh/verify | ok=true,sourcefingerprint6407a57f44a9b057c7596a9aa6049353aa6acbe67bdb04047b977f39eb08c168 |

Two post-push reconnect mutations were then reproduced:
bufferedoldercaption vs newerpartial yieldedsequence40,20 rather than20,40;
stale-receiveexception ended the successor's active session. Each had a focused
RED1failed, then a minimal fix in the new gateway only: flush chronological
buffer before partial replay; ignore failed I/O from a superseded lease.
The earlier source fingerprint and62count above are historical, not evidence
for this follow-up until fresh verification is recorded.
Fresh follow-up group:64passed,4subtestspassed,3dependencywarnings,exit0.
ActualHTTPstreaming rerun alsoexit0 after both reconnect fixes.

CI46686310548 on861df885 failed in source-provenance before applicationtests:
the metadata commit also edited this report after measuring the fingerprint;
Markdown is eligible source, so CI correctly rejected6407a57f vs0911f913.
Fix is ordering only: finalize source/docs commit, run unchangedrefreshgenerator,
then commit only generatedevidence and verify that finalhead. No source-provenance
assertion or fingerprint algorithm is weakened.

## CI46688165562 follow-up — fixture/readiness only

The exacthead2654c0f9 run passed provenance, realtime64local-equivalent gate,
presentation/extension/canonicalmatrix/sharedcontracts, safety/integration and
composer, then stopped after227criticalpasses at
`test_music_directions_copyright_guard_returns_its_own_all_false_boundary_without_write`:
its fixture's initialregister gotHTTP503 rather than200, beforeMusicbusinesscode.
The CI log did not retain the response's errorcode; do not claim a directly
observedSQLiteexception from that log.

Evidence before any fix:

- ExactMusicfile alone4passed; runtimeauth/throttle/DB/Music have emptydiff.
- On a temporaryrealSQLiteDB, a controlledstartupwriter owningthelock caused
  register503/AUTH_THROTTLE_UNAVAILABLE; after actualstartuptaskcompletion,
  samevalidrequest200. No authguard or timeout changed.
- A newtest invokes the existingfixturelogin while startup holds the realDB:
  RED1failed503. Minimaltest-onlyhelpernowawaits the actualstartuptask through
  TestClientportal, bounded5s, before registration. It does not retry503,
  stubauth, dropassertions or modifyproductioncode.
- Fullcriticalrun locally before thisfixturenarrowfix:446passed/2failed.
  One is the alreadydocumentedWindowsPOSIX0600mismatch, unchangedassertion.
  Other is readinessmetadata after ourworkflow450lines vs recorded448.
- Allrecordedlocalfileswere measuredtogether; onlyworkflow and3docs changed
  by thisPR were stale. Updateexactline/byte/hashentries,notoriginalsourcepins.
  NewstartupregressionisalsointheexistingcriticalCIlist.

This scopes the fixture to testing Musicafterstartup rather than racing unrelated
startupmaintenance. It does not claim to fix or dismiss productionauthcontention;
that remains outside thisrealtimepatch. CIactual503 attributionis consistentwith
the deterministiccause but lacks its ownerrorcodedetail.

Freshfinalchecks:startup/Music/metadata6passed,3dependencywarnings,exit0.
Fullunchangedcriticallistplusnewregression:448passed/1failed,17warnings,165.26s;
solefailureisunchangedWindowsPOSIX0600test. No test skip or assertion weakening;
UbuntuCI must still validate all449cases. Provider/auth/DB/Musicruntimecomparison
to upstream is empty. Source/docs finalized before the next provenance refresh.

An additional provider-free actualTCP/HTTP check ran the actual Bot router and
Web parser/pipeline/socket locally, genuineHMAC, blockedTTS. Output:

```json
{"result":"CROSS_REPO_ACTUAL_HTTP_STREAM_PASS","genuine_hmac":true,"caption_before_blocked_tts":true,"ack_only_after_terminal_completion":true,"range_commit_count":1,"canonical_stage_calls":["asr","translation","tts"],"real_provider_calls":0,"wallet_mutations":0}
```

Local uvicorn/listener stopped cleanly; no production or externalprovider call.
This proves streaming over actualHTTP rather than only a bufferedASGI fake,
but still does not prove real provider quality or audibleproductionTTS.

Source compatibility is a pinned finite inverse of exactly four reviewed router
edits, fixture SHA256
`be161d47eb0f9804b215fe3bbba536116bc1db438de1c957c431f5d59afe1146`.
The original native-label/readiness fixtures and assertions remain unchanged.
Positive, idempotence, outside-byte preservation, partial/change/duplicate
mutations run in JS/Python. No source pin is broadly regenerated to accept code.

## Tester, delivery and original acceptance

Reuse Issue675 and the existing SubDub tester workspace. Cases are in
`KIEM-THU/DANH-SACH-CASE.md`; current-vs-original docs distinguish candidate
behavior from production. Optional Projects access lacks read:project; do not
reauthenticate or create duplicate infrastructure just for this patch.

- [x] Diagnose measured backlog and deliver Bot early-event dependency.
- [x] Web transport, order/bounds, real socket claims/Stop/reconnect tests.
- [x] Fix independent review defects before push.
- [x] Preserve original historical assertions with exact finite compatibility.
- [x] Commit then single sync/rebase onto current main; reverify combined source.
- [x] Refresh/verify source evidence using the unchanged generator.
- [ ] Exact-head CI; merge sequentially.
- [ ] Exact-SHA Web-only deploy, drift/health/source/service verification.
- [ ] Authorized bounded visible video; actual text/audio/artifact/timing inspection.
- [ ] Original LIVE-A/B/C/D, quality, controls, exports and stability acceptance.

PROVIDER_CALLS_FOR_THIS_PATCH_TESTS=0.
MANUAL_WALLET_MUTATIONS=0. WEB_DEPLOY=NO. LIVE_PASS=NO.
Historical real-video processing did use providers; exact count remains UNKNOWN.
Do not close the goal from these unit tests, Bot deployment or service health.
