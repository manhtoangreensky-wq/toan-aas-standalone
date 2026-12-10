from __future__ import annotations

from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
THEME_CSS = (ROOT / "static/portal/portal-theme.css").read_text(encoding="utf-8").replace("\r\n", "\n")
MARKER = "/* R218-5A: responsive header, dark locale contrast, touch targets, and single scrollcontainer. */"


def test_responsive_a11y_5a_css_rules_present() -> None:
    assert THEME_CSS.count(MARKER) == 1
    block = THEME_CSS.split(MARKER, 1)[1]
    assert re.search(
        r'html\[data-portal-theme="dark"\]\s+\.portal-landing-locale-link:is\(:hover,\s*:focus-visible,\s*\[aria-current="true"\]\)\s*\{[^}]*background:\s*var\(--portal-teal-dark-soft\);[^}]*color:\s*var\(--portal-teal-dark-ink\);',
        block,
    )
    assert re.search(
        r"@media\s*\(max-width:\s*420px\)\s*\{[^}]*\.portal-landing-brand\s*\{[^}]*min-height:\s*44px;",
        block,
        re.DOTALL,
    )
    assert re.search(
        r"@media\s*\(min-width:\s*1241px\)\s*\{[\s\S]*?\.portal-landing-nav-links\s+a\s*\{[^}]*white-space:\s*nowrap;",
        block,
    )
    assert re.search(
        r"\.portal-shell:not\(\.portal-shell--auth\):not\(\.portal-shell--landing\)\s+\.portal-workspace\s*\{[^}]*position:\s*relative;",
        block,
    )
    assert re.search(
        r":root\s+\.portal-shell\s+:is\(\.portal-user-dropdown-item,\s*\.portal-user-dropdown-logout\)\s*\{[^}]*min-height:\s*44px;",
        block,
    )
    assert re.search(
        r":root\s+\.portal-shell\s+\.portal-user-dropdown-logout\s*\{[^}]*color:\s*var\(--portal-danger\);",
        block,
    )
    assert re.search(
        r"\.portal-header-actions\s+\.portal-command-trigger\s+kbd\s*\{[^}]*white-space:\s*nowrap;",
        block,
    )
