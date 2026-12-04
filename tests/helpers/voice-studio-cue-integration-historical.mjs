// Only old-test source inputs. Never imported by application code.
import assert from "node:assert/strict";
import { voiceStudioFormCopyHistoricalSource } from "./voice-studio-form-copy-historical.mjs";

const TARGET_FILE = "static/portal/integration.js";
const FAILURE = "Unreviewed voice studio cue integration history";
const INVALID_OLD = 'throw new Error("Mã Voice Vault hoặc script không hợp lệ.");';
const INVALID_NEW = 'throw new Error(voiceStudioFeedbackText("cueSelectionInvalid", "Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang."));';
const UNAVAIL_OLD = 'throw new Error("Máy chủ chưa trả cue-sheet cục bộ hợp lệ.");';
const UNAVAIL_NEW = 'throw new Error(voiceStudioFeedbackText("cueUnavailable", "Chưa tải được bảng nhịp đọc. Hãy thử lại."));';

function buildHydrate(invalidStmt, unavailStmt) {
  return [
    "  async function hydrateVoiceCueSheet(vaultId, scriptId) {",
    `    if (!validVoiceStudioVaultId(vaultId) || !validVoiceStudioScriptId(scriptId)) ${invalidStmt}`,
    '    const route = "/voice-studio/" + encodeURIComponent(String(vaultId));',
    "    const requestEpoch = ++voiceStudioCueSheetHydrationEpoch;",
    "    const sessionEpoch = voiceStudioSessionEpoch;",
    "    if (currentPortalPath() !== route) return null;",
    "    try {",
    "      const result = await api(`/voice-studio/vaults/${encodeURIComponent(String(vaultId))}/scripts/${encodeURIComponent(String(scriptId))}/cue-sheet`);",
    "      if (!voiceStudioRequestIsCurrent(requestEpoch, voiceStudioCueSheetHydrationEpoch, sessionEpoch, route)) return null;",
    '      const data = result.data && typeof result.data === "object" ? result.data : {};',
    '      const items = Array.isArray(data.items) ? data.items.filter((item) => item && typeof item === "object").slice(0, 200) : [];',
    "      if (",
    '        String(data.script_id || "") !== String(scriptId)',
    '        || data.execution !== "local_deterministic_writing_aid"',
    "        || data.provider_called !== false",
    "        || data.audio_created !== false",
    '        || !data.metrics || typeof data.metrics !== "object"',
    "      ) {",
    `        ${unavailStmt}`,
    "      }",
    "      if (!voiceStudioRequestIsCurrent(requestEpoch, voiceStudioCueSheetHydrationEpoch, sessionEpoch, route)) return null;",
    "      merge({ voiceCueSheet: { ...data, items, vault_id: String(vaultId), script_id: String(scriptId) } });",
    "      return { ...data, items };",
    "    } catch (error) {",
    "      if (!voiceStudioRequestIsCurrent(requestEpoch, voiceStudioCueSheetHydrationEpoch, sessionEpoch, route)) return null;",
    "      merge({ voiceCueSheet: {} });",
    "      throw error;",
    "    }",
    "  }"
  ].join("\n");
}

function buildAction(invalidStmt, callLines) {
  return [
    '      if (action === "voice-script-cue-sheet") {',
    '        const vaultId = String(detail.voiceVaultId || "").trim();',
    '        const scriptId = String(detail.voiceScriptId || "").trim();',
    `        if (!validVoiceStudioVaultId(vaultId) || !validVoiceStudioScriptId(scriptId)) ${invalidStmt}`,
    "        setActionBusy(action, route, true);",
    "        try {",
    ...callLines,
    "        } finally {",
    "          setActionBusy(action, route, false);",
    "        }",
    "        return;",
    "      }",
    ""
  ].join("\n");
}

const RECORDS = [
  {
    before: buildHydrate(INVALID_OLD, UNAVAIL_OLD),
    after: buildHydrate(INVALID_NEW, UNAVAIL_NEW)
  },
  {
    before: buildAction(INVALID_OLD, [
      "          await hydrateVoiceCueSheet(vaultId, scriptId);",
      '          toast("Đã tạo cue-sheet cục bộ để review script; không có audio hoặc preview.");'
    ]),
    after: buildAction(INVALID_NEW, [
      "          const result = await hydrateVoiceCueSheet(vaultId, scriptId);",
      "          if (!result) return;",
      '          toast(voiceStudioFeedbackText("cueReady", "Đã hiển thị bảng nhịp đọc."));'
    ])
  }
];

const OWNED_SIGNALS = [
  'voiceStudioFeedbackText("cueSelectionInvalid",',
  '"Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang."',
  'voiceStudioFeedbackText("cueUnavailable",',
  '"Chưa tải được bảng nhịp đọc. Hãy thử lại."',
  'voiceStudioFeedbackText("cueReady",',
  '"Đã hiển thị bảng nhịp đọc."',
  "const result = await hydrateVoiceCueSheet(vaultId, scriptId);"
];

function countOccurrences(text, needle) {
  let count = 0;
  let index = 0;
  while ((index = text.indexOf(needle, index)) !== -1) {
    count += 1;
    index += needle.length;
  }
  return count;
}

function hasOwnedSignal(normalized) {
  return OWNED_SIGNALS.some((signal) => normalized.includes(signal))
    || RECORDS.some((row) => normalized.includes(row.after));
}

export function voiceStudioCueIntegrationHistoricalSource(source, file) {
  assert.equal(typeof source, "string", FAILURE);
  if (file !== TARGET_FILE) return source;
  try {
    source = voiceStudioFormCopyHistoricalSource(source, file);
  } catch {
    assert.fail(FAILURE);
  }
  const normalized = source.replace(/\r\n/g, "\n");
  if (!hasOwnedSignal(normalized)) return source;
  const plans = RECORDS.map((row) => {
    const afterLf = row.after;
    const afterCrlf = row.after.replace(/\n/g, "\r\n");
    const lfCount = countOccurrences(source, afterLf);
    const crlfCount = countOccurrences(source, afterCrlf);
    const normCount = countOccurrences(normalized, afterLf);
    assert.equal(lfCount + crlfCount, 1, FAILURE + " missing, altered or duplicate record");
    assert.equal(normCount, 1, FAILURE + " missing, altered or duplicate record");
    const ending = crlfCount === 1 ? "\r\n" : "\n";
    const after = ending === "\r\n" ? afterCrlf : afterLf;
    return {
      after,
      before: row.before.replace(/\n/g, ending),
      index: source.indexOf(after)
    };
  });
  assert.ok(plans[0].index >= 0 && plans[0].index + plans[0].after.length <= plans[1].index, FAILURE + " out-of-order records");
  const result =
    source.slice(0, plans[0].index) +
    plans[0].before +
    source.slice(plans[0].index + plans[0].after.length, plans[1].index) +
    plans[1].before +
    source.slice(plans[1].index + plans[1].after.length);
  assert.ok(!hasOwnedSignal(result.replace(/\r\n/g, "\n")), FAILURE + " remaining reviewed slice");
  return result;
}
