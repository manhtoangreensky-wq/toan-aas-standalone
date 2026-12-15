import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE_SHA = 'eebc8bbe3f39c90604b7b8496d7d0e4c44d4057f';
const WF_REL = '.github/workflows/webapp-quality.yml';
const SCRIPTS = ['scripts/ci/presentation-a.sh', 'scripts/ci/presentation-b.sh'];
const SCRIPT_HDR = '#!/usr/bin/env bash\nset -euo pipefail\n\n';
const OLD_STEP = '      - name: Video Studio locale and navigation presentation regressions\n';
const SPLIT_CMD = 'python -m pytest --noconftest -q tests/test_free_tools_readable_colors_historical.py';
const SHELL_CMD = 'node scripts/ci/run-presentation-shard.mjs "${{ matrix.group }}"';
const norm = (s) => s.replace(/\r\n/g, '\n');

function parseWorkflow(src) {
  const m = src.match(/^jobs:[ \t]*\n/m);
  assert.ok(m, 'Workflow missing jobs: block');
  const jobs = new Map();
  for (const raw of src.slice(m.index + m[0].length).split(/^(?=  [a-zA-Z0-9_-]+:[ \t]*(?:#.*)?$)/m)) {
    const jm = raw.match(/^  ([a-zA-Z0-9_-]+):[ \t]*(?:#.*)?(?:\n|$)/);
    if (!jm) { assert.ok(raw.split('\n').every((l) => !l.trim() || l.trim().startsWith('#')), `Bad jobs line: ${raw}`); continue; }
    assert.ok(!jobs.has(jm[1]), `Duplicate job: ${jm[1]}`);
    const sIdx = raw.indexOf('    steps:\n');
    assert.notEqual(sIdx, -1, `Job ${jm[1]} missing steps:`);
    jobs.set(jm[1], { id: jm[1], raw, header: raw.slice(0, sIdx), steps: raw.slice(sIdx) });
  }
  return { prefix: src.slice(0, m.index + m[0].length), jobs };
}

const needJob = (jobs, id) => { const j = jobs.get(id); assert.ok(j, `Missing job: ${id}`); return j; };

function subBlock(lines, startRe, stopRe) {
  const i = lines.findIndex((l) => startRe.test(l));
  if (i === -1) return null;
  const end = lines.findIndex((l, k) => k > i && stopRe.test(l));
  return lines.slice(i + 1, end === -1 ? lines.length : end);
}

function parseList(lines, keyRe, indent) {
  const idx = lines.findIndex((l) => keyRe.test(l));
  if (idx === -1) return null;
  const val = lines[idx].replace(keyRe, '').replace(/#.*$/, '').trim();
  if (val.startsWith('[') && val.endsWith(']')) return val.slice(1, -1).split(',').map((s) => s.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean);
  if (val) return [val.replace(/^['"]|['"]$/g, '')];
  const itemRe = new RegExp(`^ {${indent + 2}}-\\s+([^\\s#]+)`);
  return subBlock(lines.slice(idx), keyRe, new RegExp(`^ {0,${indent}}[^\\s#]`)).map((l) => l.match(itemRe)?.[1].replace(/^['"]|['"]$/g, '')).filter(Boolean);
}

function parseSteps(text) {
  const chunks = text.split(/^(?=      - )/m);
  if (chunks[0] && !/^      - /.test(chunks[0])) assert.ok(chunks.shift().split('\n').every((l) => !l.trim() || l.trim().startsWith('#')), 'Unexpected step line');
  return chunks.filter(Boolean);
}

function findRun(step) {
  const lines = step.split('\n');
  const idx = lines.findIndex((l) => /^(?:      - |        )run:/.test(l));
  if (idx === -1) return null;
  const inline = lines[idx].replace(/^(?:      - |        )run:/, '').trim();
  if (inline && inline !== '|' && inline !== '|-') return inline;
  assert.ok(inline === '|' || inline === '|-', `Unsupported run syntax: ${lines[idx]}`);
  return subBlock(lines.slice(idx), /^(?:      - |        )run:/, /^ {0,8}[^\s#]/).filter(Boolean).map((l) => (assert.ok(l.startsWith('          '), `Bad run indent: ${l}`), l.slice(10))).join('\n');
}

function countKinds(cmds) {
  const node = cmds.filter((c) => /^(?:[A-Z0-9_]+=\S+\s+)*node\b/.test(c)).length, python = cmds.filter((c) => /^(?:[A-Z0-9_]+=\S+\s+)*python3?\b/.test(c)).length;
  assert.equal(node + python, cmds.length, 'Unknown command runner');
  return { node, python, total: cmds.length };
}

function spec() {
  if (spec.c) return spec.c;
  assert.ok(fs.existsSync(path.join(ROOT, '.git')), 'ROOT must contain .git');
  const base = parseWorkflow(norm(execFileSync('git', ['show', `${BASE_SHA}:${WF_REL}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 2 * 1024 * 1024 })));
  const baseVerify = needJob(base.jobs, 'verify');
  const oldIdx = baseVerify.steps.indexOf(OLD_STEP);
  const nextIdx = oldIdx === -1 ? 0 : baseVerify.steps.indexOf('\n      - name:', oldIdx) + 1;
  assert.ok(oldIdx !== -1 && nextIdx > 0, 'Baseline missing presentation step boundary');
  const stepRaw = baseVerify.steps.slice(oldIdx, nextIdx);
  const runIdx = stepRaw.indexOf('        run: |\n');
  assert.notEqual(runIdx, -1, 'Baseline presentation step missing run: |');
  const cmds = stepRaw.slice(runIdx + 15).replace(/\n+$/, '').split('\n').map((l) => (assert.match(l, /^ {10}\S/), l.slice(10)));
  assert.ok(cmds.length === 172 && cmds[89] === SPLIT_CMD && cmds.indexOf(SPLIT_CMD) === 89 && cmds.lastIndexOf(SPLIT_CMD) === 89, 'Baseline split mismatch');
  const cur = parseWorkflow(norm(fs.readFileSync(path.join(ROOT, WF_REL), 'utf8')));
  return (spec.c = { base, baseVerify, oldIdx, nextIdx, cmds, partA: cmds.slice(0, 90), partB: cmds.slice(90), cur });
}

const readScriptRaw = (rel) => { const p = path.join(ROOT, rel); assert.ok(fs.existsSync(p), `Missing partition script: ${rel}`); return fs.readFileSync(p, 'utf8'); };
const readScript = (rel) => norm(readScriptRaw(rel));

const APPROVED_SWAPS = Object.freeze([
  Object.freeze({ aSlot: 46, bSlot: 18, aCmd: 'node --test tests/image-edit-customer-copy.test.mjs tests/image-edit-customer-copy-source.test.mjs', bCmd: 'node --test tests/image-resize-control-height-source.test.mjs' }),
  Object.freeze({ aSlot: 49, bSlot: 26, aCmd: 'node --test tests/document-ocr-customer-copy.test.mjs tests/document-ocr-customer-copy-source.test.mjs', bCmd: 'node --test tests/image-enhance-step-color-source.test.mjs' }),
  Object.freeze({ aSlot: 51, bSlot: 28, aCmd: 'node --test tests/vault-customer-copy.test.mjs tests/vault-customer-copy-source.test.mjs tests/vault-hint-contrast.test.mjs tests/vault-hint-contrast-history.test.mjs', bCmd: 'node --test tests/image-resize-subtitle-wrap-source.test.mjs' }),
]);
function invertApprovedSwaps(rawA, rawB, base) {
  assert.ok(typeof rawA === 'string' && typeof rawB === 'string', 'Scripts must be strings');
  for (const [i, raw] of [rawA, rawB].entries()) assert.ok(raw.startsWith(SCRIPT_HDR), `${SCRIPTS[i]} bad header`);
  const [bodyA, bodyB] = [rawA, rawB].map((r) => r.slice(SCRIPT_HDR.length)); assert.ok(bodyA.endsWith('\n') && bodyB.endsWith('\n') && !bodyA.includes('\r') && !bodyB.includes('\r'), 'Bad endings');
  const linesA = bodyA.slice(0, -1).split('\n'), linesB = bodyB.slice(0, -1).split('\n'); assert.ok(linesA.length === 90 && linesB.length === 82, 'Bad count');
  for (const l of [...linesA, ...linesB]) assert.match(l, /^\S(?:.*\S)?$/);
  assert.deepEqual(countKinds(linesA), { node: 64, python: 26, total: 90 }); assert.deepEqual(countKinds(linesB), { node: 64, python: 18, total: 82 });
  assert.equal(new Set([...linesA, ...linesB]).size, 172);
  for (const { aSlot, bSlot, aCmd, bCmd } of APPROVED_SWAPS) { assert.equal(linesA[aSlot], bCmd); assert.equal(linesB[bSlot], aCmd); }
  const invA = [...linesA], invB = [...linesB]; for (const { aSlot, bSlot, aCmd, bCmd } of APPROVED_SWAPS) { invA[aSlot] = aCmd; invB[bSlot] = bCmd; }
  const out = [`${invA.join('\n')}\n`, `${invB.join('\n')}\n`];
  if (base) { assert.equal(out[0], `${base.partA.join('\n')}\n`); assert.equal(out[1], `${base.partB.join('\n')}\n`); assert.equal(out[0] + out[1], `${base.cmds.join('\n')}\n`); }
  return out;
}

function presGroups(pres) {
  const strat = subBlock(pres.header.split('\n'), /^    strategy:\s*(?:#.*)?$/, /^    [^\s#]/);
  assert.ok(strat && /^      fail-fast:\s*false\s*(?:#.*)?$/m.test(strat.join('\n')), 'Missing strategy or fail-fast: false');
  const mat = subBlock(strat, /^      matrix:\s*(?:#.*)?$/, /^ {0,6}[^\s#]/);
  if (!mat) assert.fail('Missing matrix: in presentation strategy');
  return parseList(mat, /^        group:/, 8);
}

test('1. partition scripts match baseline 172 commands split 90/82 with exact counts', () => {
  const { cmds, partA, partB } = spec();
  const [bodyA, bodyB] = invertApprovedSwaps(...SCRIPTS.map(readScriptRaw));
  assert.equal(bodyA, `${partA.join('\n')}\n`);
  assert.equal(bodyB, `${partB.join('\n')}\n`);
  assert.equal(bodyA + bodyB, `${cmds.join('\n')}\n`);
  assert.deepEqual(countKinds(bodyA.slice(0, -1).split('\n')), { node: 64, python: 26, total: 90 });
  assert.deepEqual(countKinds(bodyB.slice(0, -1).split('\n')), { node: 64, python: 18, total: 82 });
});

test('2. verify drops old step and presentation sets matrix a1/a2/b1/b2, fail-fast false, timeout 45', () => {
  const { cur } = spec();
  const verify = needJob(cur.jobs, 'verify');
  assert.ok(!verify.steps.includes(OLD_STEP.trimEnd()) && !verify.steps.includes(SPLIT_CMD), 'Old step still in verify');
  const pres = needJob(cur.jobs, 'presentation');
  assert.match(pres.header, /^    runs-on:\s*ubuntu-latest\s*(?:#.*)?$/m);
  assert.match(pres.header, /^    timeout-minutes:\s*45\s*(?:#.*)?$/m);
  assert.deepEqual(presGroups(pres), ['a1', 'a2', 'b1', 'b2']);
  assert.equal(parseSteps(pres.steps.replace(/^    steps:\n/, '')).filter((s) => !/^(?:      - |        )(?:if|continue-on-error):/m.test(s) && findRun(s) === SHELL_CMD).length, 1);
});

test('3. release chain covers all 6 job names with fail-closed needs and no skip', () => {
  const { cur } = spec();
  assert.deepEqual([...cur.jobs.keys()].sort(), ['authenticated-qa', 'presentation', 'verify']);
  const jobs = ['presentation', 'verify', 'authenticated-qa'].map((id) => needJob(cur.jobs, id));
  for (const j of jobs) assert.ok(!/^    (?:if|continue-on-error):/m.test(j.header), `Skip on ${j.id}`);
  assert.deepEqual(jobs.map((j) => parseList(j.header.split('\n'), /^    needs:/, 4) ?? []), [[], ['presentation'], ['verify']]);
  assert.match(jobs[0].header, /^    name:\s*['"]?Presentation regressions \(\$\{\{\s*matrix\.group\s*\}\}\)['"]?\s*(?:#.*)?$/m);
  assert.match(jobs[1].header, /^    name:\s*['"]?Verify Web App['"]?\s*(?:#.*)?$/m);
  assert.match(jobs[2].header, /^    name:\s*['"]?Authenticated WebApp QA \(R217-11\)['"]?\s*(?:#.*)?$/m);
  assert.deepEqual([...presGroups(jobs[0]).map((g) => `Presentation regressions (${g})`), 'Verify Web App', 'Authenticated WebApp QA (R217-11)'], ['Presentation regressions (a1)', 'Presentation regressions (a2)', 'Presentation regressions (b1)', 'Presentation regressions (b2)', 'Verify Web App', 'Authenticated WebApp QA (R217-11)']);
});

test('4. workflow prefix, authenticated-qa, and protected verify steps stay byte-exact vs BASE', () => {
  const { base, baseVerify, oldIdx, nextIdx, cur } = spec();
  assert.equal(cur.prefix, base.prefix);
  assert.equal(needJob(cur.jobs, 'authenticated-qa').raw.replace(/\n+$/, ''), needJob(base.jobs, 'authenticated-qa').raw.replace(/\n+$/, ''));
  assert.equal(needJob(cur.jobs, 'verify').steps.replace(/\n+$/, ''), (baseVerify.steps.slice(0, oldIdx) + baseVerify.steps.slice(nextIdx)).replace(/\n+$/, ''));
});

test('5. presentation copies BASE prerequisites and runs partition, routing, and shard runner', () => {
  const { baseVerify, oldIdx, cur } = spec();
  const stepsIdx = baseVerify.steps.indexOf('    steps:\n');
  assert.ok(stepsIdx >= 0, 'Missing BASE steps header');
  assert.equal(baseVerify.steps.indexOf('    steps:\n', stepsIdx + 1), -1, 'Expected unique BASE steps header');
  const compileMarker = '      - name: Compile Python\n', compileIdx = baseVerify.steps.indexOf(compileMarker);
  assert.ok(compileIdx > stepsIdx, 'Missing BASE Compile Python boundary');
  assert.equal(baseVerify.steps.indexOf(compileMarker, compileIdx + 1), -1, 'Expected unique Compile Python boundary');
  assert.ok(compileIdx < oldIdx, 'Compile Python boundary must precede old presentation step');
  const basePrereq = baseVerify.steps.slice(stepsIdx, compileIdx).replace(/\n+$/, '\n');
  const prereqSteps = parseSteps(basePrereq.replace(/^    steps:\n/, ''));
  assert.deepEqual(prereqSteps.map((s) => s.match(/^      - name:\s*(.+)/)?.[1]?.trim()), ['Check out source', 'Set up Python', 'Verify committed migration evidence', 'Set up Node', 'Install test dependencies']);
  assert.ok(!basePrereq.includes('Compile Python'), 'Prerequisites must exclude Compile Python');
  assert.match(basePrereq, /actions\/checkout@v4[\s\S]*fetch-depth:\s*0[\s\S]*python-version:\s*"3\.11"[\s\S]*cache:\s*pip[\s\S]*Verify committed migration evidence[\s\S]*node-version:\s*"20"[\s\S]*Install test dependencies[\s\S]*requirements-dev\.txt/);
  const pres = needJob(cur.jobs, 'presentation');
  assert.ok(pres.steps.startsWith(basePrereq), 'Presentation prerequisites must copy BASE exactly');
  const tail = parseSteps(pres.steps.slice(basePrereq.length));
  assert.equal(tail.length, 16, 'Expected partition test step, voice form copy regression step, admin customer locale and native lifecycle regression step, public offline continuity regression step, public legal and privacy locale regression step, public legal and privacy clarity regression step, shell metadata natural copy regression step, workspace draft stable resume regression step, workspace draft resume copy regression step, voice vault duplicate destination regression step, voice script history regression step, voice speed preset display regression step, step 6 closure regression step, catalog historical scan regression step, presentation shard routing regression step, and shard runner invocation');
  assert.equal(tail.filter((s) => /^      - name: Voice script history regressions\n/.test(s)).length, 1, 'Expected exactly one mandatory C04 history step');
  assert.equal(tail.filter((s) => /^      - name: Voice speed preset display regressions\n/.test(s)).length, 1, 'Expected exactly one mandatory C06 voice speed preset display step');
  assert.equal(tail.filter((s) => /^      - name: Step 6 closure regressions\n/.test(s)).length, 1, 'Expected exactly one mandatory Step 6 closure step');
  for (const s of tail) assert.ok(!/^(?:      - |        )(?:if|continue-on-error):/m.test(s), 'Step cannot skip');
  assert.deepEqual(tail.map(findRun), ['node --test tests/webapp-presentation-partition.test.mjs', 'node --test tests/voice-studio-validation-locale.test.mjs tests/voice-studio-lane-natural-copy.test.mjs tests/voice-studio-form-copy-history.test.mjs tests/voice-lane-readability-history.test.mjs tests/voice-studio-action-feedback.test.mjs tests/voice-studio-action-feedback-history.test.mjs tests/voice-studio-logout-currentness.test.mjs tests/voice-studio-logout-fence-history.test.mjs\npython -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_studio_form_copy_historical.py tests/test_voice_lane_readability_historical.py tests/test_voice_studio_action_feedback_historical.py tests/test_voice_studio_logout_fence_historical.py', 'node --test tests/admin-customer-locale-5b.test.mjs tests/admin-customer-action-locale-5b.test.mjs tests/admin-customer-flow-locale-5b.test.mjs tests/admin-customer-currentness-5b.test.mjs tests/admin-customer-native-hydration-5b.test.mjs tests/admin-customer-locale-5b-history.test.mjs tests/admin-customer-hero-locale-5b.test.mjs tests/admin-customer-bootstrap-scope-5b.test.mjs tests/auth-lifecycle-4abc-history.test.mjs\npython -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_admin_customer_locale_5b_historical.py tests/test_auth_lifecycle_4abc_historical.py', 'node --test tests/pwa-offline-continuity-5c.test.mjs tests/pwa-offline-locale.test.mjs tests/auth-pwa-install-control.test.mjs tests/pwa-landing-install-placement.test.mjs tests/offline-pwa-continuity-5c-history.test.mjs\npython -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_offline_pwa_continuity_5c_historical.py', 'node --test tests/public-legal-privacy-locale-6a-history.test.mjs\npython -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_public_legal_privacy_route_locale_6a.py tests/test_public_legal_privacy_locale_6a_historical.py', 'node --test tests/legal-privacy-clarity-6b.test.mjs tests/public-legal-privacy-clarity-6b-history.test.mjs\npython -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_legal_privacy_locale_contracts.py tests/test_public_legal_privacy_clarity_6b_historical.py', 'node --test tests/shell-metadata-natural-copy-6c1-history.test.mjs\npython -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_shell_metadata_natural_copy_6c1.py tests/test_shell_metadata_natural_copy_6c1_historical.py tests/test_shell_metadata_natural_copy_6c1_controls.py', 'node --check tests/helpers/workspace-draft-stable-resume-runtime.mjs\nnode --test tests/workspace-draft-stable-resume.test.mjs tests/workspace-draft-stable-resume-ownership.test.mjs tests/workspace-draft-native-alias.test.mjs tests/workspace-draft-stable-resume-history.test.mjs\npython -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_workspace_draft_stable_resume_historical.py', 'node --test tests/workspace-draft-resume-copy.test.mjs tests/workspace-draft-resume-copy-history.test.mjs tests/workspace-draft-resume-copy-consumers.test.mjs\npython -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_workspace_draft_resume_copy_historical.py', 'node --check tests/helpers/voice-studio-action-feedback-runtime.mjs\nnode --test tests/voice-vault-duplicate-destination.test.mjs tests/voice-vault-duplicate-destination-history.test.mjs\npython -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_vault_duplicate_destination_historical.py', "node --check tests/helpers/voice-script-history-source.mjs\nnode --check tests/helpers/voice-script-history-loader-runtime.mjs\nnode --check tests/helpers/voice-script-history-render-runtime.mjs\nnode --check tests/helpers/voice-script-history-historical.mjs\nnode --test tests/voice-script-history-loader.test.mjs tests/voice-script-history-render.test.mjs tests/voice-script-history-source.test.mjs tests/voice-script-history-historical.test.mjs\npython -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_script_history_historical.py", 'node --check tests/helpers/voice-speed-display-subject.mjs\nnode --check tests/helpers/voice-speed-preset-display-historical.mjs\nnode --test tests/voice-speed-display-c06.test.mjs tests/voice-speed-preset-locale.test.mjs tests/voice-speed-preset-display-history.test.mjs\npython -B -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_voice_speed_preset_display_historical.py', 'node --check tests/helpers/step6-closure-historical.mjs\nnode --test tests/step6-closure-historical.test.mjs tests/step6-closure-c05-c06-races.test.mjs tests/workspace-motion-read-order.test.cjs tests/motion-replace-ownership.test.mjs tests/r216-motion-lifecycle-compositor.test.mjs\npython -B -m pytest --noconftest -o addopts= -p no:cacheprovider -q tests/test_step6_closure_historical.py tests/test_portal_motion_foundation_contracts.py tests/test_uiux_m01_motion_measured_regression.py tests/test_step6_closure_chrome_gates.py tests/test_step6_motion_7a_7b.py', 'node --check tests/helpers/feature-catalog-full-bundle135-historical.mjs\nnode --test tests/feature-catalog-full-bundle135-scan-performance.test.mjs', 'node --check scripts/ci/run-presentation-shard.mjs\nnode --test tests/presentation-shard-routing.test.mjs', SHELL_CMD]);
});

test('6. actual script headers fail fast on false and failing pipeline without sentinel', () => {
  const bash = process.platform === 'win32' ? 'C:/Program Files/Git/bin/bash.exe' : 'bash';
  assert.ok(process.platform !== 'win32' || fs.existsSync(bash), `Missing Git Bash: ${bash}`);
  const opts = { cwd: ROOT, encoding: 'utf8', timeout: 5000, windowsHide: true };
  for (const rel of SCRIPTS) {
    const raw = readScript(rel), firstCmd = raw.search(/^(?:[A-Z0-9_]+=\S+\s+)*(?:node|python3?)\b/m);
    assert.ok(firstCmd > 0, `${rel} missing header`);
    const prefix = raw.slice(0, firstCmd);
    assert.ok(prefix.split('\n').every((l) => !l || l.startsWith('#') || l.startsWith('set ')));
    const ready = spawnSync(bash, ['-c', `${prefix}printf '__READY__\\n'`], opts);
    assert.ifError(ready.error);
    assert.equal(ready.status, 0, `${rel} ready status=${ready.status}`);
    assert.equal(ready.stdout, '__READY__\n', `${rel} ready stdout=${JSON.stringify(ready.stdout)}`);
    for (const probe of ['false', 'false | true']) {
      const res = spawnSync(bash, ['-c', `${prefix}${probe}\nprintf '__SENTINEL__\\n'`], opts);
      assert.ifError(res.error);
      assert.ok(res.status !== null && res.status !== 0, `${rel} (${probe}) status=${res.status}`);
      assert.ok(!`${res.stdout ?? ''}${res.stderr ?? ''}`.includes('__SENTINEL__'), `${rel} (${probe}) leaked sentinel`);
    }
    assert.equal(prefix, SCRIPT_HDR);
  }
});

const cmdsOf = (r) => r.slice(SCRIPT_HDR.length, -1).split('\n'), edit = (raw, fn) => { const l = cmdsOf(raw); fn(l); return `${SCRIPT_HDR}${l.join('\n')}\n`; };
const rejectAll = (fn) => { const s = spec(), [rawA, rawB] = SCRIPTS.map(readScriptRaw); for (const [a, b] of fn(s, rawA, rawB)) assert.throws(() => invertApprovedSwaps(a, b, s)); };
test('7. exact finite candidate/postimages/whole inverse and original pins', () => {
  const s = spec(), [rawA, rawB] = SCRIPTS.map(readScriptRaw), [physA, physB] = [rawA, rawB].map(cmdsOf);
  assert.equal(APPROVED_SWAPS.length, 3); assert.equal(BASE_SHA, 'eebc8bbe3f39c90604b7b8496d7d0e4c44d4057f'); assert.equal(s.partA[89], SPLIT_CMD);
  for (const { aSlot, bSlot, aCmd, bCmd } of APPROVED_SWAPS) { assert.equal(s.partA[aSlot], aCmd); assert.equal(s.partB[bSlot], bCmd); assert.equal(physA[aSlot], bCmd); assert.equal(physB[bSlot], aCmd); }
  assert.deepEqual(invertApprovedSwaps(rawA, rawB, s), [`${s.partA.join('\n')}\n`, `${s.partB.join('\n')}\n`]);
});
test('8. BASE-as-candidate and any one-sided/partial swap reject', () => rejectAll((s, rawA, rawB) => {
  const [baseA, baseB] = [s.partA, s.partB].map((p) => `${SCRIPT_HDR}${p.join('\n')}\n`), p0 = APPROVED_SWAPS[0];
  assert.throws(() => invertApprovedSwaps(baseA, baseB));
  return [[baseA, baseB], [edit(baseA, (l) => { l[p0.aSlot] = p0.bCmd; }), edit(baseB, (l) => { l[p0.bSlot] = p0.aCmd; })],
    ...APPROVED_SWAPS.flatMap(({ aSlot, bSlot, aCmd, bCmd }) => [[edit(rawA, (l) => { l[aSlot] = aCmd; }), rawB], [rawA, edit(rawB, (l) => { l[bSlot] = bCmd; })], [edit(rawA, (l) => { l[aSlot] = aCmd; }), edit(rawB, (l) => { l[bSlot] = bCmd; })]])];
}));
test('9. changed flag/command/unrelated script byte reject', () => rejectAll((_s, rawA, rawB) => {
  assert.throws(() => invertApprovedSwaps(edit(rawA, (l) => { l[46] += ' --bail'; }), rawB));
  return [[edit(rawA, (l) => { l[46] += ' --bail'; }), rawB], [rawA, edit(rawB, (l) => { l[18] += ' --bail'; })],
    [edit(rawA, (l) => { l[0] += ' --bail'; }), rawB], [rawA, edit(rawB, (l) => { l[0] += ' --bail'; })],
    [edit(rawA, (l) => { l[46] = 'node --test tests/foreign.test.mjs'; }), rawB], [edit(rawA, (l) => { l[0] = 'node --test tests/foreign.test.mjs'; }), rawB],
    [edit(rawA, (l) => { l[0] = l[0].replace('.mjs', '.cjs'); }), rawB], [edit(rawA, (l) => { l[0] += '\r'; }), rawB],
    [rawA.replace('pipefail', 'pipefaiX'), rawB], [`${rawA}# note\n`, rawB], [rawA.replace(/\n/g, '\r\n'), rawB], [rawA.slice(0, -1), rawB]];
}));
test('10. duplicate/drop/extra command reject', () => rejectAll((s, rawA, rawB) => [
  [edit(rawA, (l) => { l[0] = l[1]; }), rawB], [rawA, edit(rawB, (l) => { l[0] = l[1]; })], [edit(rawA, (l) => { l[2] = l[3]; }), rawB],
  [rawA, edit(rawB, (l) => { l[0] = s.partA[0]; })], [edit(rawA, (l) => { l[0] = APPROVED_SWAPS[0].bCmd; }), rawB],
  [edit(rawA, (l) => { l.splice(0, 1); }), rawB], [rawA, edit(rawB, (l) => { l.splice(0, 1); })], [edit(rawA, (l) => { l.splice(46, 1); }), rawB],
  [edit(rawA, (l) => { l.push('node --test tests/extra.test.mjs'); }), rawB], [rawA, edit(rawB, (l) => { l.push('node --test tests/extra.test.mjs'); })],
  [edit(rawA, (l) => { l.splice(46, 0, 'node --test tests/extra.test.mjs'); }), rawB],
]));
test('11. invalid type/empty/wrong-lane/order reject', () => rejectAll((s, rawA, rawB) => [
  [null, rawB], [rawA, undefined], [123, rawB], [['x'], rawB], ['', rawB], [rawA, ''], ['\n', rawB], [SCRIPT_HDR, rawB], [`${SCRIPT_HDR}\n`, rawB],
  [rawB, rawA], [edit(rawA, (l) => { l[0] = s.partB[0]; }), edit(rawB, (l) => { l[0] = s.partA[0]; })],
  [edit(rawA, (l) => { [l[2], l[3]] = [l[3], l[2]]; }), rawB], [rawA, edit(rawB, (l) => { [l[7], l[8]] = [l[8], l[7]]; })],
  [edit(rawA, (l) => { [l[46], l[49]] = [l[49], l[46]]; }), rawB],
]));
test('12. repeat-call determinism/input immutability and exact 172 multiset', () => {
  const s = spec(), [rawA, rawB] = SCRIPTS.map(readScriptRaw), snapCmds = [...s.cmds], snapA = [...s.partA], snapB = [...s.partB];
  assert.ok(Object.isFrozen(APPROVED_SWAPS) && APPROVED_SWAPS.every(Object.isFrozen));
  const r1 = invertApprovedSwaps(rawA, rawB, s), r2 = invertApprovedSwaps(rawA, rawB, s);
  assert.deepEqual(r1, r2); r1[0] = 'tampered'; assert.deepEqual(invertApprovedSwaps(rawA, rawB, s), r2);
  assert.deepEqual(s.cmds, snapCmds); assert.deepEqual(s.partA, snapA); assert.deepEqual(s.partB, snapB);
  const [physA, physB] = [rawA, rawB].map(cmdsOf);
  assert.equal(new Set([...physA, ...physB]).size, 172); assert.deepEqual([...physA, ...physB].sort(), [...s.cmds].sort());
  assert.deepEqual(physA.flatMap((l, i) => (l === s.partA[i] ? [] : [i])), [46, 49, 51]); assert.deepEqual(physB.flatMap((l, i) => (l === s.partB[i] ? [] : [i])), [18, 26, 28]);
});
