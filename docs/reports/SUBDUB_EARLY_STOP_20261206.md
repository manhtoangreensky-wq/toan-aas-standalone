# Extension early-stop P0 — pre-push report

Same master Issue675 and RT-AUDIO-CLARITY. No new feature/competing checklist.
BASE=fa859260cdad63b82a5c26aa6ccd707d486de3ff.
Branch=codex/subdub-early-stop-20261206. HEAD recorded by PR.

Owner reports a short successful translation followed by loss of captions
and dubbing. Finite historical log has failure after translation, near TTS
timeouts, but three accepted streams prevent exact Owner-session attribution.
This extension repair fixes proven handling defects, not an external outage.

Root RED6cases:4 assertion failures,2 preservation passes. Antigravity
round1 changed10 added/3 removed runtime lines across two files. Independent
root/Tester repeat:18/18 Node cases, old reconnect executable suite and
two syntax checks exit0. Twelve protected function bodies exact against BASE.
Root surrounding capture/admission/cancel/readiness/playback/timing command
also passed118 tests,0fail. Actual AST-selected packager executed in memory:
23516bytes,9entries,CRCpass,every entry byte-equal to source,manifest1.0.0.
Canonical LF hashes: offscreen544d43aadcf76222dd70d1c4a26012335f4b8032ef9d640dd2cc5d39815909e4;
backgroundb927c071c39be9b6a4f5a1f4281cccba6bac9aeeed57cc44b12830bbc711826f.
Whole-file inverse comparator equals BASE for both runtime files.

Code review: no must-fix introduced issue found. The fatal/4410 branches
use existing local failure cleanup. Saving tabId fixes lost error delivery.
No fake audio, skipped chunk, false ACK, provider retry, Stop implementation,
backend/engine/model/auth/ENV/wallet/route change.

Operations updated in TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md. Original contract
crosswalk in TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md, based on actual
extension README and RT-FIX source contracts. No invented feature inventory
or production customer/DB statistics were needed for this focused repair.
Tester project=RTEARLY-20261206, independent verifier read-only;
KIEM-THU/PHIEN-RT-EARLY-STOP-20261206.md records AC/cases/commands/limits.
Existing issue templates/tracker are reused; no new public Projects or cases.
Existing labels include test flow/severity/case-test/bug. `gh project list`
lacks read:project scope; no auth refresh or duplicate project is attempted.
The existing Issue675 and independent local Tester session remain the ledger.
CI only adds this six-case test and background syntax/path to existing gates.

Not yet proven: installed source/version/path; actual stable output; real
provider recovery; runtime delivery; physical audibility/latency/long-run.
Browser control is stopped by physical Escape; no bypass/alternate profile.
PUSH_GATE=READY for code/test evidence; this is not LIVE acceptance.
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; DEPLOY=NO; LIVE_PASS=NOT_TESTED.
