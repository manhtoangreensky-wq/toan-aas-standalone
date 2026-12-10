import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const THEME_CSS = fs.readFileSync(path.join(ROOT, "static/portal/portal-theme.css"), "utf8").replace(/\r\n/g, "\n");
const MARKER = "/* R218-5A: responsive header, dark locale contrast, touch targets, and single scrollcontainer. */";

test("5a CSS contract preserves R218-5A dark locale contrast, 44px mobile brand, desktop single-line nav, single workspace scrollcontainer, and accessible dropdown items", () => {
  assert.equal(THEME_CSS.split(MARKER).length - 1, 1);
  const block = THEME_CSS.slice(THEME_CSS.indexOf(MARKER));

  // 1. Dark landing active/hover/focus locale contrast uses teal-dark-ink on teal-dark-soft (no dim mid-teal action color)
  assert.match(
    block,
    /html\[data-portal-theme="dark"\]\s+\.portal-landing-locale-link:is\(:hover,\s*:focus-visible,\s*\[aria-current="true"\]\)\s*\{[^}]*background:\s*var\(--portal-teal-dark-soft\);[^}]*color:\s*var\(--portal-teal-dark-ink\);/
  );

  // 2. Mobile <= 420px landing brand anchor maintains >= 44px tap target height
  assert.match(
    block,
    /@media\s*\(max-width:\s*420px\)\s*\{[^}]*\.portal-landing-brand\s*\{[^}]*min-height:\s*44px;/s
  );

  // 3. Desktop >= 1241px nav links remain single-line without wrapping
  assert.match(
    block,
    /@media\s*\(min-width:\s*1241px\)\s*\{[\s\S]*?\.portal-landing-nav-links\s+a\s*\{[^}]*white-space:\s*nowrap;/
  );

  // 4. App shell workspace establishes containing block for .portal-sr-only so html does not gain a second vertical scrollbar
  assert.match(
    block,
    /\.portal-shell:not\(\.portal-shell--auth\):not\(\.portal-shell--landing\)\s+\.portal-workspace\s*\{[^}]*position:\s*relative;/
  );

  // 5. Account dropdown menu items and logout meet 44px touch height, token-safe light/dark hover, AA logout danger color, and visible focus ring
  assert.match(
    block,
    /:root\s+\.portal-shell\s+:is\(\.portal-user-dropdown-item,\s*\.portal-user-dropdown-logout\)\s*\{[^}]*min-height:\s*44px;/
  );
  assert.match(
    block,
    /:root\s+\.portal-shell\s+\.portal-user-dropdown-logout\s*\{[^}]*color:\s*var\(--portal-danger\);/
  );
  assert.match(
    block,
    /\.portal-header-actions\s+\.portal-command-trigger\s+kbd\s*\{[^}]*white-space:\s*nowrap;/
  );
});
