// Finite historical compatibility adapter for C02-SINGLE-DEFAULT-LABEL-20261219. Never loaded by the app.
const PORTAL_FILE = "static/portal/portal.js";
const FAILURE_PREFIX = "FAIL:";
const EXPECTED_MARKER_COUNTS = Object.freeze([
  Object.freeze(["field.singleCheckboxLabel", 2]),
  Object.freeze(["singleCheckboxLabel:", 1]),
]);
const R0_OLD_LINES = Object.freeze([
  '        const checkboxLabel = field.checkboxLabelKey',
  '          ? uiText(field.checkboxLabelKey, field.checkboxLabel || "Tôi xác nhận")',
  '          : (field.checkboxLabel || "Tôi xác nhận");',
]);
const R0_NEW_LINES = Object.freeze([
  '        const checkboxLabel = field.singleCheckboxLabel === true && !hasRequiredIndicator',
  '          ? fieldLabel',
  '          : field.checkboxLabelKey',
  '            ? uiText(field.checkboxLabelKey, field.checkboxLabel || "Tôi xác nhận")',
  '            : (field.checkboxLabel || "Tôi xác nhận");',
]);
const R0_OLD_LF = R0_OLD_LINES.join("\n");
const R0_OLD_CRLF = R0_OLD_LINES.join("\r\n");
const R1_OLD =
  '      return `<div class="portal-field${wide ? " portal-field--wide" : ""}"${wrapperData}><label for="${id}">${safeText(fieldLabel)}${requiredMark}</label>${control}${help}${staged}${referencePicker}</div>`;';
const R1_NEW =
  '      return `<div class="portal-field${wide ? " portal-field--wide" : ""}"${wrapperData}>${field.type === "checkbox" && field.singleCheckboxLabel === true && !hasRequiredIndicator && field.control !== "textarea" && field.control !== "select" ? "" : `<label for="${id}">${safeText(fieldLabel)}${requiredMark}</label>`}${control}${help}${staged}${referencePicker}</div>`;';
const R2_OLD =
  '      { name: "is_default", label: voiceStudioText("field.isDefault.label", "Ưu tiên hồ sơ này"), type: "checkbox", checkboxLabelKey: "customerVoiceStudio.field.isDefault.confirm", help: voiceStudioText("field.isDefault.help", "") },';
const R2_NEW =
  '      { name: "is_default", label: voiceStudioText("field.isDefault.label", "Ưu tiên hồ sơ này"), type: "checkbox", singleCheckboxLabel: true, checkboxLabelKey: "customerVoiceStudio.field.isDefault.confirm", help: voiceStudioText("field.isDefault.help", "") },';

let recentSuccesses = [];

const fail = (reason) => new Error(`${FAILURE_PREFIX} ${reason}`);
const hasOwnedSignal = (source) => EXPECTED_MARKER_COUNTS.some(([marker]) => source.includes(marker));

function rememberSuccess(file, source, result) {
  const kept = recentSuccesses.filter((entry) => !(entry.file === file && entry.source === source));
  recentSuccesses = [{ file, source, result }, ...kept].slice(0, 2);
}

function countLiteral(source, needle) {
  let count = 0;
  let idx = 0;
  while ((idx = source.indexOf(needle, idx)) !== -1) {
    count += 1;
    idx += 1;
  }
  return count;
}

function checkLineBoundary(source, start, end) {
  if (start > 0) {
    if (source[start - 1] === "\r") {
      throw fail("lone CR before owned default-label block");
    }
    if (source[start - 1] !== "\n") {
      throw fail("owned default-label block must start at line boundary");
    }
  }
  if (end < source.length) {
    if (source[end] === "\r" && source[end + 1] !== "\n") {
      throw fail("bad CR after owned default-label block");
    }
    if (source[end] !== "\n" && source[end] !== "\r") {
      throw fail("owned default-label block must end at line boundary");
    }
  }
}

function findMultilineMatches(source, lines) {
  const hits = [];
  let idx = 0;
  while ((idx = source.indexOf(lines[0], idx)) !== -1) {
    let pos = idx + lines[0].length;
    let eol = null;
    let matched = true;
    for (let i = 1; i < lines.length; i += 1) {
      let lineEol = null;
      if (source.startsWith("\r\n", pos)) {
        lineEol = "\r\n";
        pos += 2;
      } else if (source[pos] === "\n") {
        lineEol = "\n";
        pos += 1;
      } else if (source[pos] === "\r") {
        throw fail("mixed or invalid EOL inside owned default-label block");
      } else {
        matched = false;
        break;
      }
      if (!source.startsWith(lines[i], pos)) {
        matched = false;
        break;
      }
      if (eol === null) {
        eol = lineEol;
      } else if (eol !== lineEol) {
        throw fail("mixed or invalid EOL inside owned default-label block");
      }
      pos += lines[i].length;
    }
    if (matched) {
      checkLineBoundary(source, idx, pos);
      hits.push({ start: idx, end: pos, eol });
    }
    idx += 1;
  }
  return hits;
}

function findSingleLineMatches(source, target) {
  const hits = [];
  let idx = 0;
  while ((idx = source.indexOf(target, idx)) !== -1) {
    const end = idx + target.length;
    checkLineBoundary(source, idx, end);
    hits.push({ start: idx, end, eol: null });
    idx += 1;
  }
  return hits;
}

export function voiceStudioDefaultLabelHistoricalSource(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${FAILURE_PREFIX} source and file must be primitive strings`);
  }
  if (file !== PORTAL_FILE || source === "") {
    return source;
  }
  for (let i = 0; i < recentSuccesses.length; i += 1) {
    const entry = recentSuccesses[i];
    if (entry.file === file && entry.source === source) {
      if (i !== 0) {
        recentSuccesses.splice(i, 1);
        recentSuccesses.unshift(entry);
      }
      return entry.result;
    }
  }
  if (!hasOwnedSignal(source)) {
    return source;
  }
  for (const [marker, expected] of EXPECTED_MARKER_COUNTS) {
    if (countLiteral(source, marker) !== expected) {
      throw fail("partial, altered, or duplicate owned default-label marker");
    }
  }
  const hits0 = findMultilineMatches(source, R0_NEW_LINES);
  const hits1 = findSingleLineMatches(source, R1_NEW);
  const hits2 = findSingleLineMatches(source, R2_NEW);
  if (hits0.length !== 1 || hits1.length !== 1 || hits2.length !== 1) {
    throw fail("partial, missing, altered, or duplicate owned default-label postimages");
  }
  if (
    findMultilineMatches(source, R0_OLD_LINES).length > 0 ||
    findSingleLineMatches(source, R1_OLD).length > 0 ||
    findSingleLineMatches(source, R2_OLD).length > 0
  ) {
    throw fail("residual or duplicate old default-label record alongside owned postimage");
  }
  const chosen = [
    { ...hits0[0], replacement: hits0[0].eol === "\r\n" ? R0_OLD_CRLF : R0_OLD_LF },
    { ...hits1[0], replacement: R1_OLD },
    { ...hits2[0], replacement: R2_OLD },
  ];
  for (let i = 1; i < chosen.length; i += 1) {
    if (chosen[i].start < chosen[i - 1].end) {
      throw fail("out-of-order or overlapping owned default-label postimages");
    }
  }
  let out = source;
  for (let i = chosen.length - 1; i >= 0; i -= 1) {
    out = out.slice(0, chosen[i].start) + chosen[i].replacement + out.slice(chosen[i].end);
  }
  if (hasOwnedSignal(out)) {
    throw fail("residual owned default-label signal after inversion");
  }
  rememberSuccess(file, source, out);
  return out;
}
