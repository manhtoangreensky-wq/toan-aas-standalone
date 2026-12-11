"""Tests for the OFFLINE-PWA-CONTINUITY-5C finite historical adapter."""
from __future__ import annotations

import hashlib
import json
from pathlib import Path
import subprocess
import sys

import pytest

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from tests.helpers.admin_customer_locale_5b_historical import (
    FAIL as FAIL_5B, admin_customer_locale_5b_historical_source)
from tests.helpers.offline_pwa_continuity_5c_historical import (
    BASE_SHA, FAIL, HTML_FILE, JS_FILE, SPEC_ID, offline_pwa_continuity_5c_historical_source)

FIXTURE_PATH = ROOT / "tests" / "fixtures" / "offline-pwa-continuity-5c-history.json"
FIXTURE_LF_SHA256 = "08ffc8f0fdd03ad17c89abde355192ab85be0406906ebcd4f786170d20119c16"
EXPECTED_FILE_HASHES = {
    JS_FILE: {
        "before_lf_sha256": "94c197bfb52199d41ab35dbdcf43995aa6839c4f90a28c071ddecaf2f57159d6",
        "after_lf_sha256": "07907d0b54f4f2c3eb4af98a9beeaefdca60e666bf22d57bf224ea01b17c0bd2",
    },
    HTML_FILE: {
        "before_lf_sha256": "cc8a54608aee86826d9cfec05cde52959877a6ba1b806631ea297ef1bc5c066c",
        "after_lf_sha256": "0ae3e0038565c4ceafd53e8260ec876f50a80b3b0543407f89d100a0753a9a35",
    },
}
TARGET_FILES = (JS_FILE, HTML_FILE)


def _sha256_utf8(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _read_fixture() -> dict[str, object]:
    raw_lf = FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert _sha256_utf8(raw_lf) == FIXTURE_LF_SHA256
    data = json.loads(raw_lf)
    assert data["spec_id"] == SPEC_ID
    assert data["base_sha"] == BASE_SHA
    assert len(data["records"]) == 2
    assert len(data["files"]) == 2
    files_map = {entry["file"]: entry for entry in data["files"]}
    assert set(files_map) == set(TARGET_FILES)
    for rel_path, expected in EXPECTED_FILE_HASHES.items():
        assert files_map[rel_path]["before_lf_sha256"] == expected["before_lf_sha256"]
        assert files_map[rel_path]["after_lf_sha256"] == expected["after_lf_sha256"]
    return data


def _read_current_lf(rel_path: str) -> str:
    text = (ROOT / rel_path).read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert _sha256_utf8(text) == EXPECTED_FILE_HASHES[rel_path]["after_lf_sha256"]
    return text


def _read_git_base_lf(rel_path: str) -> str:
    raw = subprocess.check_output(["git", "-C", str(ROOT), "show", f"{BASE_SHA}:{rel_path}"])
    text = raw.decode("utf-8").replace("\r\n", "\n")
    assert _sha256_utf8(text) == EXPECTED_FILE_HASHES[rel_path]["before_lf_sha256"]
    return text


def test_fixture_records_match_git_base_and_current_files() -> None:
    data = _read_fixture()
    for rec in data["records"]:
        rel_path = rec["file"]
        base_lf = _read_git_base_lf(rel_path)
        current_lf = _read_current_lf(rel_path)
        assert _sha256_utf8(rec["before"]) == rec["before_sha256"]
        assert _sha256_utf8(rec["after"]) == rec["after_sha256"]
        assert rec["before"] in base_lf
        assert rec["after"] in current_lf


@pytest.mark.parametrize("rel_path", TARGET_FILES)
def test_direct_leaf_projects_current_lf_and_crlf_to_git_base(rel_path: str) -> None:
    _read_fixture()
    current_lf = _read_current_lf(rel_path)
    base_lf = _read_git_base_lf(rel_path)
    projected_lf = offline_pwa_continuity_5c_historical_source(current_lf, rel_path)
    assert projected_lf == base_lf
    assert _sha256_utf8(projected_lf) == EXPECTED_FILE_HASHES[rel_path]["before_lf_sha256"]
    current_crlf = current_lf.replace("\n", "\r\n")
    base_crlf = base_lf.replace("\n", "\r\n")
    assert offline_pwa_continuity_5c_historical_source(current_crlf, rel_path) == base_crlf


@pytest.mark.parametrize("rel_path", TARGET_FILES)
def test_direct_leaf_legacy_identity_and_idempotence(rel_path: str) -> None:
    base_lf = _read_git_base_lf(rel_path)
    current_lf = _read_current_lf(rel_path)
    assert offline_pwa_continuity_5c_historical_source(base_lf, rel_path) == base_lf
    base_crlf = base_lf.replace("\n", "\r\n")
    assert offline_pwa_continuity_5c_historical_source(base_crlf, rel_path) == base_crlf
    once = offline_pwa_continuity_5c_historical_source(current_lf, rel_path)
    twice = offline_pwa_continuity_5c_historical_source(once, rel_path)
    assert twice == once == base_lf


def test_direct_leaf_foreign_empty_and_no_signal_preserve_identity() -> None:
    current_js = _read_current_lf(JS_FILE)
    base_html = _read_git_base_lf(HTML_FILE)
    for foreign in ("static/portal/portal.js", "static/portal/offline.css", "./static/portal/offline.js"):
        assert offline_pwa_continuity_5c_historical_source(current_js, foreign) == current_js
    for rel_path in TARGET_FILES:
        assert offline_pwa_continuity_5c_historical_source("", rel_path) == ""
    js_benign = "/* benign customer banner */\nconsole.log('ready');\n"
    assert offline_pwa_continuity_5c_historical_source(js_benign, JS_FILE) == js_benign
    html_customer_hex = base_html.replace(
        "</style>", "    .customer-pill { background: #0f766e; }\n  </style>", 1
    ).replace("Thử lại", "Thử lại #0f766e", 1)
    assert offline_pwa_continuity_5c_historical_source(html_customer_hex, HTML_FILE) == html_customer_hex


@pytest.mark.parametrize("bad_source", [None, 123, b"bytes"])
def test_direct_leaf_rejects_invalid_source_type(bad_source: object) -> None:
    with pytest.raises(TypeError, match=FAIL):
        offline_pwa_continuity_5c_historical_source(bad_source, JS_FILE)  # type: ignore[arg-type]


@pytest.mark.parametrize("bad_file", [None, 123, Path(JS_FILE)])
def test_direct_leaf_rejects_invalid_file_type(bad_file: object) -> None:
    with pytest.raises(TypeError, match=FAIL):
        offline_pwa_continuity_5c_historical_source("x", bad_file)  # type: ignore[arg-type]


def test_direct_leaf_preserves_outside_prefix_suffix_and_customer_text() -> None:
    current_js = _read_current_lf(JS_FILE)
    base_js = _read_git_base_lf(JS_FILE)
    js_prefix = "/* custom prefix */\n"
    js_suffix = "\n/* custom suffix */\n"
    js_in = js_prefix + current_js.replace("Bạn đang ngoại tuyến", "Khách ngoại tuyến", 1) + js_suffix
    js_expected = js_prefix + base_js.replace("Bạn đang ngoại tuyến", "Khách ngoại tuyến", 1) + js_suffix
    assert offline_pwa_continuity_5c_historical_source(js_in, JS_FILE) == js_expected
    assert offline_pwa_continuity_5c_historical_source(
        js_in.replace("\n", "\r\n"), JS_FILE) == js_expected.replace("\n", "\r\n")
    current_html = _read_current_lf(HTML_FILE)
    base_html = _read_git_base_lf(HTML_FILE)
    html_prefix = "<!-- custom prefix #0f766e -->\n"
    html_suffix = "\n<!-- custom suffix -->\n"
    html_in = html_prefix + current_html.replace("Thử lại", "Thử kết nối lại (#0f766e)", 1) + html_suffix
    html_expected = html_prefix + base_html.replace("Thử lại", "Thử kết nối lại (#0f766e)", 1) + html_suffix
    assert offline_pwa_continuity_5c_historical_source(html_in, HTML_FILE) == html_expected
    assert offline_pwa_continuity_5c_historical_source(
        html_in.replace("\n", "\r\n"), HTML_FILE) == html_expected.replace("\n", "\r\n")


def test_direct_leaf_rejects_altered_owned_postimage() -> None:
    current_js = _read_current_lf(JS_FILE)
    current_html = _read_current_lf(HTML_FILE)
    with pytest.raises(ValueError, match=FAIL):
        offline_pwa_continuity_5c_historical_source(current_js.replace('"/register"', '"/custom"'), JS_FILE)
    with pytest.raises(ValueError, match=FAIL):
        offline_pwa_continuity_5c_historical_source(
            current_html.replace("color: #ffffff;", "color: #000000;"), HTML_FILE)


@pytest.mark.parametrize(
    "signal", ["function getSafeContext", "const publicPaths", "function buildRetryHref", "function setRetryHref"])
def test_direct_leaf_rejects_partial_js_with_strong_signal(signal: str) -> None:
    base_js = _read_git_base_lf(JS_FILE)
    snippet = (f'  {signal} = new Set(["/welcome"]);\n' if signal.startswith("const ")
               else f"  {signal}() {{ return null; }}\n")
    partial = base_js.replace("  const buttons =", snippet + "  const buttons =", 1)
    with pytest.raises(ValueError, match=FAIL):
        offline_pwa_continuity_5c_historical_source(partial, JS_FILE)


def test_direct_leaf_rejects_truncated_js_and_partial_html() -> None:
    current_js = _read_current_lf(JS_FILE)
    current_html = _read_current_lf(HTML_FILE)
    truncated_js = current_js.split("function setRetryHref", 1)[0] + "\n})();\n"
    partial_html_short = current_html.replace(
        "border-color: #5eead4; background: #0f766e; color: #ffffff;", "background: #0f766e;", 1)
    partial_html_unclosed = current_html.replace("; color: #ffffff; }", ";", 1)
    for rel_path, broken in (
        (JS_FILE, truncated_js), (HTML_FILE, partial_html_short), (HTML_FILE, partial_html_unclosed)):
        with pytest.raises(ValueError, match=FAIL):
            offline_pwa_continuity_5c_historical_source(broken, rel_path)


def test_direct_leaf_rejects_duplicate_and_old_new_mixed_owned() -> None:
    records = {rec["file"]: rec for rec in _read_fixture()["records"]}
    current_js = _read_current_lf(JS_FILE)
    base_js = _read_git_base_lf(JS_FILE)
    current_html = _read_current_lf(HTML_FILE)
    cases = (
        (JS_FILE, current_js + "\n" + records[JS_FILE]["after"]),
        (HTML_FILE, current_html.replace("</style>", "    " + records[HTML_FILE]["after"] + "\n  </style>", 1)),
        (JS_FILE, base_js + "\n" + records[JS_FILE]["after"]),
        (JS_FILE, current_js.replace(
            'const locale = normalizeLocale(value) || "vi";',
            'const locale = Object.prototype.hasOwnProperty.call(copy, value) ? value : "vi";', 1)),
        (HTML_FILE, current_html.replace(
            records[HTML_FILE]["after"], records[HTML_FILE]["before"] + "\n    " + records[HTML_FILE]["after"], 1)),
    )
    for rel_path, broken in cases:
        with pytest.raises(ValueError, match=FAIL):
            offline_pwa_continuity_5c_historical_source(broken, rel_path)


def test_direct_leaf_rejects_mixed_eol_and_residual_postimage() -> None:
    current_js = _read_current_lf(JS_FILE)
    current_html = _read_current_lf(HTML_FILE)
    rec_js_after = next(rec["after"] for rec in _read_fixture()["records"] if rec["file"] == JS_FILE)
    cases = (
        (JS_FILE, current_js.replace("\n", "\r\n", 1)),
        (JS_FILE, current_js.replace(rec_js_after, rec_js_after.replace("\n", "\r\n", 1), 1)),
        (HTML_FILE, current_html.replace("\n", "\r\n", 1)),
        (HTML_FILE, current_html.replace("\n", "\r", 1)),
        (JS_FILE, current_js + "\nfunction getSafeContext() { return null; }\n"),
        (HTML_FILE, current_html.replace("</style>",
            '    .offline-language-switcher button[aria-pressed="true"] { background: #0f766e; }\n  </style>', 1)),
    )
    for rel_path, broken in cases:
        with pytest.raises(ValueError, match=FAIL):
            offline_pwa_continuity_5c_historical_source(broken, rel_path)


def test_direct_leaf_still_exposes_raw_corruption() -> None:
    current_js = _read_current_lf(JS_FILE)
    base_js = _read_git_base_lf(JS_FILE)
    current_html = _read_current_lf(HTML_FILE)
    base_html = _read_git_base_lf(HTML_FILE)
    projected_js = offline_pwa_continuity_5c_historical_source(
        current_js.replace("Bạn đang ngoại tuyến", "CORRUPTED_OUTSIDE", 1), JS_FILE)
    assert "CORRUPTED_OUTSIDE" in projected_js
    assert projected_js != base_js
    projected_html = offline_pwa_continuity_5c_historical_source(
        current_html.replace("#063b47", "#111111"), HTML_FILE)
    assert "#111111" in projected_html
    assert projected_html != base_html
    with pytest.raises(ValueError, match=FAIL):
        offline_pwa_continuity_5c_historical_source(
            current_js.replace("eligibleContextHref", "corruptedHref"), JS_FILE)
    with pytest.raises(ValueError, match=FAIL):
        offline_pwa_continuity_5c_historical_source(
            current_html.replace("#5eead4", "#123456"), HTML_FILE)


@pytest.mark.parametrize("rel_path", TARGET_FILES)
def test_5b_chain_hook_projects_offline_files_lf_and_crlf_to_git_base(rel_path: str) -> None:
    current_lf = _read_current_lf(rel_path)
    base_lf = _read_git_base_lf(rel_path)
    assert admin_customer_locale_5b_historical_source(current_lf, rel_path) == base_lf
    assert admin_customer_locale_5b_historical_source(
        current_lf.replace("\n", "\r\n"), rel_path) == base_lf.replace("\n", "\r\n")


@pytest.mark.parametrize("rel_path", TARGET_FILES)
def test_5b_chain_hook_preserves_legacy_identity_for_offline_files(rel_path: str) -> None:
    base_lf = _read_git_base_lf(rel_path)
    assert admin_customer_locale_5b_historical_source(base_lf, rel_path) == base_lf


def test_5b_chain_hook_rejects_malformed_offline_and_preserves_5b_type_errors() -> None:
    current_js = _read_current_lf(JS_FILE)
    current_html = _read_current_lf(HTML_FILE)
    with pytest.raises(ValueError, match=FAIL):
        admin_customer_locale_5b_historical_source(
            current_js.split("function setRetryHref", 1)[0] + "\n})();\n", JS_FILE)
    with pytest.raises(ValueError, match=FAIL):
        admin_customer_locale_5b_historical_source(
            current_html.replace("color: #ffffff;", "color: #000000;"), HTML_FILE)
    with pytest.raises(TypeError, match=FAIL_5B):
        admin_customer_locale_5b_historical_source(None, JS_FILE)  # type: ignore[arg-type]
    with pytest.raises(TypeError, match=FAIL_5B):
        admin_customer_locale_5b_historical_source("x", None)  # type: ignore[arg-type]
    foreign_source = "console.log('unrelated');\n"
    assert admin_customer_locale_5b_historical_source(foreign_source, "static/portal/unrelated.js") == foreign_source
