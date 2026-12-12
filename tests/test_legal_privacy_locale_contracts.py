"""Locale contracts for the public legal and privacy notices."""

from __future__ import annotations

from pathlib import Path
import re

from copyfast_pages import render_portal


ROOT = Path(__file__).resolve().parents[1]
PORTAL = (ROOT / "static" / "portal" / "portal.js").read_text(encoding="utf-8")
I18N = (ROOT / "static" / "portal" / "portal-i18n.js").read_text(encoding="utf-8")
PAGES = (ROOT / "copyfast_pages.py").read_text(encoding="utf-8")


FIXED_KEYS = frozenset(
    {
        "page.legal.title",
        "page.legal.description",
        "page.privacy.title",
        "page.privacy.description",
        "notice.title",
        "notice.legalBody",
        "notice.privacyBody",
    }
)

JARGON_FRAGMENTS = (
    "Khung hiển thị",
    "reviewed shell",
    "已审核框架",
    "phiên bản và ngày hiệu lực",
    "version and effective date",
    "版本和生效日期",
)


def _section(source: str, start: str, end: str) -> str:
    begin = source.index(start)
    return source[begin : source.index(end, begin + len(start))]


def _catalogue_block(locale: str) -> str:
    match = re.search(
        rf"Object\.assign\(LEGAL_PRIVACY_MESSAGES\.{re.escape(locale)}, \{{(?P<body>.*?)\n  \}}\);",
        I18N,
        flags=re.DOTALL,
    )
    assert match, f"Missing legal/privacy catalogue for {locale}"
    return match.group("body")


def _catalogue_keys(locale: str) -> set[str]:
    body = _catalogue_block(locale)
    keys = re.findall(r'^\s*"legalPrivacy\.([^"]+)"\s*:', body, flags=re.MULTILINE)
    assert len(keys) == len(set(keys)), f"Duplicate legal/privacy key in {locale}"
    assert not any(key.startswith("row.") for key in keys), f"Forbidden row.* key in {locale}"
    assert '"legalPrivacy.row.' not in body
    for jargon in JARGON_FRAGMENTS:
        assert jargon not in body
    return set(keys)


def test_legal_privacy_catalogue_has_equal_reviewed_vi_en_zh_keys() -> None:
    assert "const LEGAL_PRIVACY_MESSAGES = { vi: {}, en: {}, zh: {} };" in I18N
    catalogues = {locale: _catalogue_keys(locale) for locale in ("vi", "en", "zh")}
    assert catalogues["vi"] == catalogues["en"] == catalogues["zh"] == FIXED_KEYS
    assert "LEGAL_PRIVACY_MESSAGES[locale]" in I18N
    for key in FIXED_KEYS:
        assert I18N.count(f'"legalPrivacy.{key}"') == 3


def test_render_legal_keeps_route_boundary_and_localizes_fixed_copy() -> None:
    renderer = _section(PORTAL, "function renderLegal(page, context)", "function safeTelegramLink")
    assert "function legalPrivacyText(" in PORTAL
    assert 'const privacy = page.path === "/privacy";' in renderer
    assert "renderHero(page, context)" in renderer
    assert "aria-hidden" in renderer
    assert renderer.count("safeText(") >= 2
    assert "portal-page" in renderer
    assert "portal-legal-privacy-page" in renderer
    assert "portal-notice--info" in renderer
    class_tokens = [
        token
        for groups in re.findall(
            r"""\bclass\s*=\s*(?:\\"(.*?)\\"|"(.*?)"|'(.*?)')""",
            renderer,
            flags=re.DOTALL,
        )
        for attr in groups
        if attr
        for token in attr.split()
    ]
    assert class_tokens.count("portal-card") == 1
    assert class_tokens.count("portal-notice") == 1
    for key in (
        'legalPrivacyText("notice.title"',
        'legalPrivacyText("notice.legalBody"',
        'legalPrivacyText("notice.privacyBody"',
    ):
        assert key in renderer
    for fallback in (
        "Chưa có nội dung chính thức",
        "Điều khoản sử dụng chưa được công bố tại đây.",
        "Chính sách riêng tư chưa được công bố tại đây.",
    ):
        assert fallback in renderer
    assert not re.search(r"\brow\.[A-Za-z0-9_]+", renderer)
    assert "portal-panel-list" not in renderer
    assert "portal-panel-row" not in renderer
    assert "data-portal-action=" not in renderer
    assert 'href="/legal"' not in renderer
    assert 'href="/privacy"' not in renderer
    assert "href=" not in renderer
    assert "<form" not in renderer
    for jargon in JARGON_FRAGMENTS:
        assert jargon not in renderer


def test_legal_privacy_first_paint_has_route_and_locale_specific_metadata() -> None:
    expected = {
        "vi": {
            "/legal": ("Điều khoản sử dụng · TOAN AAS", "Thông tin về điều khoản sử dụng của TOAN AAS."),
            "/privacy": ("Chính sách riêng tư · TOAN AAS", "Thông tin về quyền riêng tư khi sử dụng TOAN AAS."),
        },
        "en": {
            "/legal": ("Terms of Use · TOAN AAS", "Information about the TOAN AAS Terms of Use."),
            "/privacy": ("Privacy Policy · TOAN AAS", "Information about privacy when using TOAN AAS."),
        },
        "zh": {
            "/legal": ("使用条款 · TOAN AAS", "关于 TOAN AAS 使用条款的信息。"),
            "/privacy": ("隐私政策 · TOAN AAS", "关于使用 TOAN AAS 时隐私方面的信息。"),
        },
    }
    assert '"/legal": {' in PAGES
    assert '"/privacy": {' in PAGES
    for locale, routes in expected.items():
        for route, (title, description) in routes.items():
            response = render_portal(route, interface_locale=locale)
            assert response.status_code == 200
            assert f"<title>{title}</title>".encode("utf-8") in response.body
            assert f'<meta name="description" content="{description}">'.encode("utf-8") in response.body
            meta = re.search(rb'<meta name="description" content="([^"]*)">', response.body)
            assert meta is not None
            meta_text = meta.group(1).decode("utf-8")
            assert meta_text == description
            for jargon in JARGON_FRAGMENTS:
                assert jargon not in meta_text
