import assert from 'node:assert/strict';

/**
 * Append the accepted C04 empty voiceScriptHistory projection immediately after
 * voiceCueSheet on a pre-C04 normalized bootstrap object without mutating it.
 */
export function withExpectedC04History(previousNormalized) {
  assert.ok(
    previousNormalized !== null &&
      typeof previousNormalized === 'object' &&
      !Array.isArray(previousNormalized),
    'C04_HISTORY_EXPECTED_BOOTSTRAP_INVALID_INPUT: previousNormalized must be a non-null plain object'
  );
  assert.equal(
    Object.hasOwn(previousNormalized, 'voiceScriptHistory'),
    false,
    'C04_HISTORY_EXPECTED_BOOTSTRAP_EXISTING_HISTORY: previousNormalized must not already define voiceScriptHistory'
  );

  const entries = Object.entries(previousNormalized);
  const cueSheetIndex = entries.findIndex(([key]) => key === 'voiceCueSheet');
  assert.notEqual(
    cueSheetIndex,
    -1,
    'C04_HISTORY_EXPECTED_BOOTSTRAP_MISSING_ANCHOR: previousNormalized must contain voiceCueSheet'
  );

  entries.splice(cueSheetIndex + 1, 0, [
    'voiceScriptHistory',
    {
      vaultId: '',
      scriptId: '',
      vaultRevision: 0,
      scriptRevision: 0,
      state: 'idle',
      versions: [],
      offset: 0,
    },
  ]);

  return Object.fromEntries(entries);
}
