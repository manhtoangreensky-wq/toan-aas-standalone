# Tester project — utility current output

PROJECT_ID=UTILITY-L23-02-03-20261224.
PROJECT_STATUS=READY_FOR_FINAL_EVIDENCE_BINDING.
PUSH_GATE=BLOCKED (final grouped/provenance/release evidence not yet sealed).
Tracker=Issue689/comment7996886144.
BASE_APP=379e8a6b662048c9d180cdf4f800929bb137501f.
CHECKOUT_HEAD=21eddf1bdcfdaa155ac8e4595a608630ef70c88f plus declared working diff.
APP_SHA256=1edb16c1ce19d53e7715e78aea0610df9f8c5704ee1696f6c7dd21d189163a8c.

## Independence

Antigravity authored three application hunks, finite leaf and integration
proposals. Codex transferred exact output and executed tests; no Root
functional app/helper repairs. A separate read-only Codex reviewer inspected
all22R1hunks, oneR2hunk,15worker files, five leaf pins, three app hunks and
3582outside tracked hashes. No material finding remained in that scope.
The reviewer ran no suites/browser/CI; this is not a fabricated Helium
Tester run or proof of release/production.

## Cases / evidence required

| ID | Result | Evidence |
|---|---|---|
|UCO01|Invalid JSON clears old result; natural VI/EN/ZH error|RAW60real-branch suite and retained native16states|
|UCO02|Empty/invalid decode clears old result; Unicode/recovery intact|Same RAW suite; actual output equality|
|UCO03|Old snapshots remain strict; unknown/partial handler rejected|Finite leaf and JS/Py frontier tests; old-reader groups|
|UCO04|Before/older/foreign inputs skip utility fixture|Guarded frontier spy with positive controls|
|UCO05|CI collects current raw and finite tests without workflow edits|Held FreeTools entries and grouped terminal output|
|UCO06|No unrelated source changed|Full hash comparator and diff review|
|UCO07|Final metadata/provenance matches shipped candidate|Pending final commit/fingerprint verification|
|UCO08|Actual deployed utility result is current|Pending exact runtime identity and scoped live interactions|

Only test synthetic strings such as Unicode greetings, small JSON and
malformed encodings. No credentials/API responses/customer data in test
payloads. No provider calls, wallet changes or production data writes.

## Commands

    node --test tests/utility-current-output-raw.test.mjs
    node --test tests/voice-studio-default-single-label.test.mjs tests/public-auth-caption-consistency.test.mjs tests/voice-studio-lane-natural-copy.test.mjs tests/recovery-natural-copy.test.mjs tests/free-tools-readable-colors.test.mjs
    python -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_studio_default_single_label.py tests/test_public_auth_caption_consistency.py tests/test_recovery_natural_history.py tests/test_free_tools_readable_colors_historical.py

Do not rerun accepted groups for context. If host isolation prevents a test,
retain the error and rerun only that blocked test under a declared normal-host
environment without changing source, thresholds or assertions.

Evidence summary: [readiness](../reports/utility-current-output-readiness-20261224.md).
Spec: [scope and acceptance](../superpowers/specs/2026-12-24-utility-current-output-l23-02-03.md).
Native utility states are retained evidence on unchanged app bytes, not a new
full runtime/live run. All unrelated site/control/device/motion gaps stay OPEN.
