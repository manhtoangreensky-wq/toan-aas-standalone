# Music preset cue readability implementation plan

> **For agentic workers:** Use Antigravity proposals already returned for
> code; Root executes this checklist with superpowers:executing-plans.

**Goal:** Make all ten Music/SFX preset cue labels readable in light/dark
themes without changing the established design or behavior.

**Architecture:** Append one scoped CSS override using the inherited ink
token and12px text. Keep the grouped background/border declarations and
all existing JS, form state, routes and capabilities unchanged.

**Tech Stack:** FastAPI, vanilla JavaScript/CSS, Node test runner;
isolated native browser against the real app.

**Spec:** `docs/superpowers/specs/2026-12-05-music-preset-cue-readability.md`

## Global constraints

- BASE=f641378bb6b143866d5bba6f7e8cfe0b549abc68; Issue689 only.
- Code allowlist: portal-theme.css and music-sfx-presentation-layout.test.mjs.
- No new package, refactor, !important, raw color, note visibility or motion.
- Every cue≥12px/contrast≥4.5; all five choices remain usable.
- No provider/wallet/PayOS/Bot/SubDub/auth/API/ENV or production data changes.
- Proposal-only Antigravity4ExtraHigh/xhigh; apply exact records.
- Preserve10oldYAML; one branch/PR; merge/deploy only after all gates.
- CI47477428831 exposed a historical-reader gap. Spec amendment adds
  only four existing helper/test files; app CSS/layout test remain locked.
  R1JS71pass/Python85pass1nested-scope failure; R2 exact proposals now
  pass71targetedJS/151downstreamJS/172Python; app remains unchanged.

## Task1 — exact test and CSS integration

Files:
`static/portal/portal-theme.css`;
`tests/music-sfx-presentation-layout.test.mjs`.

- [x] Verify linked worktree, clean tracked source and BASE main.
- [x] Inspect the two reviewed proposal anchors on the current source.
- [x] RED: exact test candidate executed on actual BASE CSS in RAM:
 53tests/52pass/1missingoverride, no harness error. Keep evidence.
- [x] Transfer the test proposal unchanged; compare physical candidate bytes.
- [x] Transfer the CSS proposal unchanged; compare full CSS to BASE plus
  exactly one insertion. Rule code is fully specified in the spec.
- [x] Run `node --test tests/music-sfx-presentation-layout.test.mjs
  tests/music-boundary-clarity.test.mjs` → zero failures.
- [x] Run related Music/SFX locale, interaction, guard, layout and Python
  contracts; keep old assertions and historical BASE/hash unchanged.

## Task2 — real rendered result in isolation

Root reuses the inspected parent host:
`auth_workspace_host_nov30.py`, SHA256
`0fe142b768d5402b6060d3ebccddf31242fd6a243e94b4b58bc0519502b2b2f1`.
Only new wrapper may add exact GET two Music/SFX page paths and locale
POST to its existing fake-account allowlist; draft/Voice/compose writes
remain denied. Loopback, filesystem and fake-child-secret fences remain.

- [x] Antigravity returns a finite new wrapper; Root checks exact diff,
  syntax, parent hash and prepared allowlist before starting.
- [x] Start app with fresh temporary DB/asset root and child-only fake
  secret; no environment-file/host-setting change.
- [x] Use the app's real interface-locale endpoint on the temporary
  account, not a forced query override. The bounded host intentionally
  excludes the Account page; do not widen it to visit unrelated settings.
  Keep fake session/CSRF in the local driver memory only, never in logs,
  worker payload or production. Reload page and verify actual DOM locale.
- [x] Measure two routes×three locales×two themes×two viewport widths.
  For each of120actual cues, record font and composited contrast.
- [x] Exercise five choices, keyboard/focus and selection state; no submit.
  Record viewport overflow and unchanged background/border/sibling styles.
- [x] View representative light/dark/mobile/desktop screenshots; capture
  console issues and actual host counters without customer data.
- [x] Close temporary browser tab, reset viewport, stop only the exact
  test host and save stop receipt. No unrelated process or data deletion.

## Task3 — review, documentation and delivery

Files:
`TAI-LIEU/01-NGHIEP-VU-VAN-HANH.md`,
`TAI-LIEU/02-CHUC-NANG-GOC-VA-HIEN-TAI.md`,
`KIEM-THU/PHIEN-MUSIC-PRESET-READABILITY-20261205.md`,
this spec/plan and parent checklist; finite report/provenance files.

- [x] One final independent review of the stable app/test delta, not an
  audit of all previously accepted Voice/Music code.
- [x] Update current operations and compare original
  `docs/migration/MUSIC_DIRECTION_PRESET_CONTRACT.md` and
  `docs/migration/MUSIC_MEDIA_WORKSPACE_CONTRACT.md`.
- [x] Create the independent Tester scope and evidence map. Include
  Voice06D2 final delivery receipt in tracked report/checklist updates.
- [x] Initial metadata286rows/target1PASS and provenance verified on0afa;
  source40a971cd, onePR867 created. CI47477428831 failed history gates.
- [x] Complete exact Music history R2 in four files; retain old tests,
  pins and fixtures; targeted plus bounded downstream checks zero fail.
- [x] Refresh metadata/provenance after correction, update three prepush
  groups and push the same branch/PR. Keep failed CI history visible.
- [x] Verify exact-head CI/current artifacts, merge exact tested tree,
  exclusive standard Web-only deploy and actual runtime/source/services.
- [x] Signed VI scopedLIVE on both Music/SFX routes. Leave unexercised
  signed EN/ZH or broader lifecycle/motion gates open; no account/data
  mutation to force them closed. Update same Issue689 and PR/readback.

No full-goal completion claim. Music07B2/C then generic/lifecycle/
responsive/accessibility/offline/live; motion last.

Finalreceipt: docs/reports/music-preset-readability-release-20261205.md.
PR867/runtime3cbb/CI47504682424/deploy47508562821; scopedVI8/8.
