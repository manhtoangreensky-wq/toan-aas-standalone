export const ADMIN_CUSTOMER_DIALOG_VISUAL_FAILURE_PREFIX = "FAIL:";
export const ADMIN_CUSTOMER_DIALOG_VISUAL_FILE = "static/portal/portal-theme.css";
export const ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_LINES = Object.freeze([
  "/* ADMIN-CUSTOMER-DIALOG-VISUAL-20261220: customer dialog only. */",
  ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] .portal-admin-manual-topup-dialog {',
  "  background: var(--portal-surface-light);",
  "  color: var(--portal-ink);",
  "}",
  ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] :is(.portal-section-kicker, .portal-button--quiet) {',
  "  color: var(--portal-ink) !important;",
  "}",
  ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] :is(input, select, textarea) {',
  "  font-size: 16px;",
  "}",
  ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] :is(input, textarea)::placeholder {',
  "  color: var(--portal-muted) !important;",
  "  opacity: 1;",
  "}",
  ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] .portal-card-header > div {',
  "  min-width: 0;",
  "}",
  ':root .portal-shell[data-portal-app-kind="admin"] [data-customer-create-modal] .portal-card-header > button[data-portal-action="admin-customer-create-close"] {',
  "  width: 44px;",
  "  min-width: 44px;",
  "  min-height: 44px;",
  "  flex: 0 0 44px;",
  "  padding-inline: 0;",
  "}",
  "/* END ADMIN-CUSTOMER-DIALOG-VISUAL-20261220 */",
]);
export const ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_BLOCK = ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_LINES.join("\n");
const BLOCK_CRLF = ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_LINES.join("\r\n");
const OWNED_SIGNALS = Object.freeze([
  "ADMIN-CUSTOMER-DIALOG-VISUAL-20261220",
  "[data-customer-create-modal] .portal-admin-manual-topup-dialog",
  "[data-customer-create-modal] :is(.portal-section-kicker, .portal-button--quiet)",
  "[data-customer-create-modal] :is(input, select, textarea)",
  "[data-customer-create-modal] :is(input, textarea)::placeholder",
  "[data-customer-create-modal] .portal-card-header > div",
  '[data-customer-create-modal] .portal-card-header > button[data-portal-action="admin-customer-create-close"]',
]);
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const BLOCK_PATTERN = new RegExp(
  ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_LINES.map(escapeRegex).join("(?:\\r+\\n?|\\n)"),
  "g"
);
const fail = (reason) => new Error(`${ADMIN_CUSTOMER_DIALOG_VISUAL_FAILURE_PREFIX} ${reason}`);
const hasOwnedSignal = (source) => OWNED_SIGNALS.some((sig) => source.includes(sig));
function isTopLevelCss(source, limit) {
  let mode = 0; // 0=normal, 1=comment, 2=single-quote, 3=double-quote
  let depth = 0;
  for (let i = 0; i < limit; ) {
    const ch = source.charCodeAt(i);
    if (mode === 0) {
      if (ch === 47 && i + 1 < limit && source.charCodeAt(i + 1) === 42) { mode = 1; i += 2; continue; }
      if (ch === 39) { mode = 2; i += 1; continue; }
      if (ch === 34) { mode = 3; i += 1; continue; }
      if (ch === 123) { depth += 1; i += 1; continue; }
      if (ch === 125) { if (depth === 0) return false; depth -= 1; i += 1; continue; }
      i += 1;
      continue;
    }
    if (mode === 1) {
      if (ch === 42 && i + 1 < limit && source.charCodeAt(i + 1) === 47) { mode = 0; i += 2; continue; }
      i += 1;
      continue;
    }
    const quote = mode === 2 ? 39 : 34;
    if (ch === 92) {
      if (i + 1 < limit && source.charCodeAt(i + 1) === 13 && i + 2 < limit && source.charCodeAt(i + 2) === 10) { i += 3; continue; }
      i += i + 1 < limit ? 2 : 1;
      continue;
    }
    if (ch === quote) mode = 0;
    i += 1;
  }
  return mode === 0 && depth === 0;
}
export function adminCustomerDialogVisualHistoricalSource(source, file) {
  if (typeof source !== "string" || typeof file !== "string") {
    throw new TypeError(`${ADMIN_CUSTOMER_DIALOG_VISUAL_FAILURE_PREFIX} source and file must be primitive strings`);
  }
  if (file !== ADMIN_CUSTOMER_DIALOG_VISUAL_FILE || source === "" || !hasOwnedSignal(source)) {
    return source;
  }
  const hits = [];
  BLOCK_PATTERN.lastIndex = 0;
  let m;
  while ((m = BLOCK_PATTERN.exec(source)) !== null) {
    hits.push({ start: m.index, end: m.index + m[0].length, text: m[0] });
    BLOCK_PATTERN.lastIndex = m.index + 1;
  }
  if (hits.length !== 1) {
    throw fail("partial, missing, mutated, or duplicate owned visual CSS block");
  }
  const { start, end, text } = hits[0];
  const eol = text === ADMIN_CUSTOMER_DIALOG_VISUAL_CSS_BLOCK ? "\n" : text === BLOCK_CRLF ? "\r\n" : null;
  if (eol === null) throw fail("mixed or invalid EOL inside owned visual CSS block");
  if (start > 0 && source[start - 1] === "\r") throw fail("lone CR before owned visual CSS block");
  if (start > 0 && source[start - 1] !== "\n") throw fail("owned visual CSS block must start on its own line");
  if (end < source.length) {
    if (source[end] === "\r" && source[end + 1] !== "\n") throw fail("bad CR after owned visual CSS block");
    if (source[end] !== "\n" && source.slice(end, end + 2) !== "\r\n") throw fail("trailing content after owned visual CSS block");
  }
  if (!isTopLevelCss(source, start)) {
    throw fail("owned visual CSS block must be top-level outside comments, strings, and rule blocks");
  }
  const sep = eol + eol;
  const hasCanonicalSep =
    start >= sep.length &&
    source.slice(start - sep.length, start) === sep &&
    (eol !== "\n" || start < 3 || source[start - 3] !== "\r");
  const cutStart = hasCanonicalSep ? start - sep.length : start;
  const out = source.slice(0, cutStart) + source.slice(end);
  if (hasOwnedSignal(out)) throw fail("residual owned visual CSS signal after inversion");
  return out;
}
