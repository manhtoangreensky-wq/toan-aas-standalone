# Independent Tester — Admin customer create dialog

PROJECT_ID=ADMIN-CUSTOMER-DIALOG-TESTER-20261219-R1
SPEC_ID=ADMIN-CUSTOMER-CREATE-DIALOG-20261219
BASE_SHA=379e8a6b662048c9d180cdf4f800929bb137501f
BRANCH=codex/admin-customer-create-dialog-20261219
REVIEWER=Independent internal Codex read-only reviewer
REVIEW_TYPE=SOURCE_AND_RECORDED_EVIDENCE, NOT_HELIUM_REVIEW
SOURCE_DELTA_REVIEW=ELIGIBLE_FOR_PROVENANCE_AND_CI
P0=0; P1=0; P2=0; NEW_MINOR_CODE_FINDINGS=0
UNRESOLVED_SOURCE_FINDINGS=0

Reviewer actually read both application diffs, every existing test delta,
all new lifecycle/history/visual Node and Python artifacts, finite helpers/
literal fixture, native fixture/runner, current spec/project/prepush/operation/
plan/case sections, portable native/verificationJSON and original receipts.
No suites rerun, file edits, network or Git mutations by reviewer.

Application hashes independently matched:

```text
portal.js=b7df0788974e09b6d788fd03d64c0e09ff4d29ba7fe45b3412adebd622283ea6
portal-theme.css=6f95c51db5c3e12ed82874c35be408d75e353a9338d1e9ffc3414461277da8e7
```

## Reviewed conclusions

- Close-only dispatch bypasses validity only for customer cancellation.
  Create/other actions retain native validity/collector behavior.
- Focus callbacks check current mount/focusgeneration, route/pathname,
  connectedDOM and current dialog; returnfocus cannot target a prior route.
- Existing manual-topup keyboard branch retains priority; customerEscape
  excludes composing, modifierTab is not trapped.
- Shared mount adds customer sync after restoreFocus in resolve/reject/sync
  branches while preserving generation guards and motion code.
- CSS append targets customer dialog inside Admin only; shared manual-topup
  selectors/semantic theme tokens stay unchanged.
- Finite JS/Python history checks exact fourJSrecords/ownedCSSappend,
  outsidebytes, LF/CRLF, types, no-op, foreignpath and mutation/partial/
  duplicate/order/comment/string/template negatives. Oldpins/assertions held.
- CSS historical scope projection requires full inverse==immutableGitBASE,
  not a blanketCSSignore. Existing untracked checks remain.
- CI entries add only3Nodeimports/2Pythonclasses. Recordedentry55Node,
  collector24with3historical+2visual/Python23PASS1deselected/hostpartition21
  are genuine terminal evidence;172commands/fourshards/workflow held.
- Native fixture and runner use actual pointer/keyboard, no JS.click or hidden
  app hook;12actualstates/0issues/errors are separate from DB write proof.

## Evidence wording limits retained

36rapidcycles are repeated completed open/close/reopen cycles, not36concurrent
network races. IME-composing and manual-topup priority are unit-harness checks,
not claimed native checks in all12states. Overlapping group counts are not summed.
Local synthetic evidence does not prove production create, fullWCAG/hardware,
whole-site speed, provider success or LIVE.

No further application/test build requested by this review. Root must still
bind portable metadata to the clean source commit, refresh Web-only provenance,
verify finalHEAD and obtain actual PRCI/artifacts/MainCI/Webdeploy/runtime/
assetparity/signedopen-focus-close-readability evidence.
Review alone does not open push or release gate.

FILES_CHANGED_BY_REVIEWER=0; SUITES_RERUN_BY_REVIEWER=0
PROVIDER_CALLS=0; WALLET_MUTATIONS=0; PRODUCTION_DATA_WRITES=0
DEPLOY=NO; LIVE_PASS=NOT_TESTED; WHOLE_GOAL_COMPLETE=false
