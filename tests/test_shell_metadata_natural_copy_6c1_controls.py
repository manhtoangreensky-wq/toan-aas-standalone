"""Unit and physical-renderer control checks for 6C1 whole-HTML comparison."""
from pathlib import Path
import re
import sys

_REPO_ROOT = Path(__file__).resolve().parents[1]
if str(_REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(_REPO_ROOT))
sys.dont_write_bytecode = True

import pytest

from tests.helpers.shell_metadata_6c1 import ROOT, load_source, render
from tests.helpers.shell_metadata_6c1_controls import expected_shell_control_html_6c1

_LOCALES = ("vi", "en", "zh")
_PLANNED_ROUTES = ("/login", "/documents/merge")
_CONTROL_ROUTES = ("/subdub", "/documents/split", "/image/edit")
_TEMPLATES = (False, True)
_FAIL_EXC = (AssertionError, ValueError)


@pytest.fixture(scope="module")
def base_source() -> str:
    return load_source(True)


def _must_sub(pattern: bytes, repl: bytes, data: bytes) -> bytes:
    updated, count = re.subn(pattern, repl, data, count=1, flags=re.I | re.S)
    assert count == 1 and updated != data
    return updated


def _sample_html(*, title: str, desc: str, bootstrap_json: str) -> bytes:
    return (
        "<!doctype html><html><head>"
        f'<meta name="description" content="{desc}">'
        f"<title>{title}</title>"
        "</head><body>"
        f'<script id="portal-bootstrap" type="application/json">{bootstrap_json}</script>'
        "</body></html>"
    ).encode("utf-8")


def test_helper_root_matches_repo_root():
    assert ROOT == _REPO_ROOT


@pytest.mark.parametrize("route", _PLANNED_ROUTES)
@pytest.mark.parametrize("locale", _LOCALES)
@pytest.mark.parametrize("fallback", _TEMPLATES)
def test_planned_routes_match_actual_renderer_whole_body(base_source: str, route: str, locale: str, fallback: bool):
    old_resp = render(route, locale, fallback=fallback, source=base_source)
    cur_resp = render(route, locale, fallback=fallback)
    expected = expected_shell_control_html_6c1(old_resp.body, route, locale)
    assert cur_resp.status_code == old_resp.status_code == 200
    assert expected != old_resp.body
    assert cur_resp.body == expected


@pytest.mark.parametrize("route", _CONTROL_ROUTES)
@pytest.mark.parametrize("locale", _LOCALES)
@pytest.mark.parametrize("fallback", _TEMPLATES)
def test_control_routes_passthrough_and_match_base_whole_body(base_source: str, route: str, locale: str, fallback: bool):
    old_resp = render(route, locale, fallback=fallback, source=base_source)
    cur_resp = render(route, locale, fallback=fallback)
    expected = expected_shell_control_html_6c1(old_resp.body, route, locale)
    assert cur_resp.status_code == old_resp.status_code == 200
    assert expected == old_resp.body
    assert cur_resp.body == old_resp.body
    assert cur_resp.body == expected


def test_unplanned_route_passes_through_arbitrary_bytes_unmodified():
    raw = b"\xff\xfe<title>untouched</title>\r\n"
    assert expected_shell_control_html_6c1(raw, "/subdub", "vi") == raw


def test_outside_prefix_suffix_and_body_deltas_are_preserved(base_source: str):
    base_body = render("/documents/merge", "vi", fallback=False, source=base_source).body
    cur_body = render("/documents/merge", "vi", fallback=False).body
    prefix, suffix = b"<!-- outside-prefix -->\n", b"\n<!-- outside-suffix -->"
    wrapped = expected_shell_control_html_6c1(prefix + base_body + suffix, "/documents/merge", "vi")
    assert wrapped.startswith(prefix) and wrapped.endswith(suffix)
    assert wrapped != cur_body
    body_delta = _must_sub(rb'<body class="portal-body">', b'<body class="portal-body outside-delta">', base_body)
    expected_delta = expected_shell_control_html_6c1(body_delta, "/documents/merge", "vi")
    assert b"outside-delta" in expected_delta
    assert expected_delta != cur_body


def test_preserves_custom_json_formatting_and_outside_bytes_on_merge_vi():
    raw = _sample_html(
        title="TOAN AAS Workspace",
        desc="TOAN AAS Workspace — giao diện Web an toàn.",
        bootstrap_json='{\n  "extra": "keep-spacing",\n  "interfaceLocale": "vi",\n  "path": "/documents/merge",\n  "title": "TOAN AAS Workspace"\n}',
    )
    out = expected_shell_control_html_6c1(raw, "/documents/merge", "vi").decode("utf-8")
    assert "<title>Không gian làm việc · TOAN AAS</title>" in out
    assert '<meta name="description" content="Không gian làm việc TOAN AAS.">' in out
    assert '{\n  "extra": "keep-spacing",\n  "interfaceLocale": "vi",\n  "path": "/documents/merge",\n  "title": "Không gian làm việc · TOAN AAS"\n}' in out


@pytest.mark.parametrize("bad_body", ["<html></html>", bytearray(b"<html></html>"), None])
def test_non_bytes_input_rejected_with_type_error(bad_body):
    with pytest.raises(TypeError):
        expected_shell_control_html_6c1(bad_body, "/login", "vi")  # type: ignore[arg-type]


@pytest.mark.parametrize("bad_locale", ["fr", "VI", "", None])
def test_invalid_locale_fails_closed(base_source: str, bad_locale):
    body = render("/login", "vi", fallback=False, source=base_source).body
    with pytest.raises(_FAIL_EXC):
        expected_shell_control_html_6c1(body, "/login", bad_locale)  # type: ignore[arg-type]


def test_invalid_utf8_on_planned_route_fails_closed():
    with pytest.raises(_FAIL_EXC):
        expected_shell_control_html_6c1(b"\xff\xfe<title>", "/login", "vi")


def test_guard_vectors_fail_closed_on_real_frozen_base(base_source: str):
    login_vi = render("/login", "vi", fallback=False, source=base_source).body
    merge_vi = render("/documents/merge", "vi", fallback=False, source=base_source).body
    meta_re = rb'<meta\s+name="description"\s+content="[^"]*">'
    boot_open = rb'(<script\s+id="portal-bootstrap"\s+type="application/json">\s*\{)'
    vectors: list[tuple[bytes, str, str]] = [
        (_must_sub(rb"<title>.*?</title>", b"", login_vi), "/login", "vi"),
        (_must_sub(rb"</title>", "</title><title>Đăng nhập · TOAN AAS</title>".encode("utf-8"), login_vi), "/login", "vi"),
        (_must_sub(rb"</title>", b"</title><title>unclosed", login_vi), "/login", "vi"),
        (_must_sub(rb"<title>.*?</title>", b"<title>Wrong Title</title>", login_vi), "/login", "vi"),
        (_must_sub(rb"<title>.*?</title>", b"<title>Wrong Merge</title>", merge_vi), "/documents/merge", "vi"),
        (_must_sub(meta_re, b"", login_vi), "/login", "vi"),
        (_must_sub(rb"(" + meta_re + rb")", b"\\1" + '<meta content="TOAN AAS Workspace — giao diện Web an toàn." name="description">'.encode("utf-8"), login_vi), "/login", "vi"),
        (_must_sub(rb"(" + meta_re + rb")", rb'\1<meta name="description" content="unclosed>', login_vi), "/login", "vi"),
        (_must_sub(meta_re, b'<meta name="description" content=unquoted>', login_vi), "/login", "vi"),
        (_must_sub(meta_re, b'<meta name="description">', login_vi), "/login", "vi"),
        (_must_sub(meta_re, b'<meta name="description" content="unclosed>', login_vi), "/login", "vi"),
        (_must_sub(meta_re, b'<meta name="description" content="a" content="b">', login_vi), "/login", "vi"),
        (_must_sub(meta_re, b'<meta name="description" content="Wrong">', login_vi), "/login", "vi"),
        (_must_sub(rb'<script\s+id="portal-bootstrap"[^>]*>.*?</script>', b"", login_vi), "/login", "vi"),
        (_must_sub(rb'(<script\s+id="portal-bootstrap"\s+type="application/json">)', rb'<script id="portal-bootstrap" type="text/plain">{}</script>\1', login_vi), "/login", "vi"),
        (_must_sub(rb'<script\s+id="portal-bootstrap"', b"<script id=portal-bootstrap", login_vi), "/login", "vi"),
        (_must_sub(rb'<script\s+id="portal-bootstrap"\s+type="application/json">', b'<script id="portal-bootstrap">', login_vi), "/login", "vi"),
        (_must_sub(rb'(<script\s+id="portal-bootstrap"\s+type=")application/json(")', rb"\1text/javascript\2", login_vi), "/login", "vi"),
        (_must_sub(boot_open, rb"\1,", login_vi), "/login", "vi"),
        (_must_sub(boot_open, b"\\1" + '"title":"Đăng nhập · TOAN AAS",'.encode("utf-8"), login_vi), "/login", "vi"),
        (_must_sub(boot_open, rb'\1"nested":{"k":1,"k":2},', merge_vi), "/documents/merge", "vi"),
        (_must_sub(boot_open, rb'\1"dup_title":"TOAN AAS Workspace",', merge_vi), "/documents/merge", "vi"),
        (_must_sub(rb'(<script\s+id="portal-bootstrap"[^>]*>.*?"title"\s*:\s*)"TOAN AAS Workspace"', rb'\1"Wrong Title"', merge_vi), "/documents/merge", "vi"),
        (_must_sub(rb'(<script\s+id="portal-bootstrap"[^>]*>.*?"interfaceLocale"\s*:\s*)"vi"', rb'\1"en"', login_vi), "/login", "vi"),
        (_must_sub(rb'(<script\s+id="portal-bootstrap"[^>]*>.*?"path"\s*:\s*)"/login"', rb'\1"/documents/merge"', login_vi), "/login", "vi"),
    ]
    for mutated, route, locale in vectors:
        with pytest.raises(_FAIL_EXC):
            expected_shell_control_html_6c1(mutated, route, locale)


def test_physical_bootstrap_comment_positive_equality_and_fail_closed_guards(base_source: str):
    m1, m2 = b"is a literal server-replaced JSON placeholder.", b"FastAPI must create it from a signed session, never from raw browser input."
    def _comment_parts(body: bytes) -> tuple[bytes, bytes]:
        found = [cm for cm in re.finditer(rb"<!--(.*?)-->", body, flags=re.S) if m1 in cm.group(1) or m2 in cm.group(1)]
        assert len(found) == 1
        bm = re.fullmatch(rb"\s*`(.*?)`\s+" + re.escape(m1) + rb"\s+" + re.escape(m2) + rb"\s*", found[0].group(1), flags=re.S)
        assert bm is not None
        return found[0].group(0), bm.group(1)
    merge_vi = render("/documents/merge", "vi", fallback=False, source=base_source).body
    cur_merge_vi = render("/documents/merge", "vi", fallback=False).body
    login_vi = render("/login", "vi", fallback=False, source=base_source).body
    c_full, c_json = _comment_parts(merge_vi)
    l_full, l_json = _comment_parts(login_vi)
    assert b"TOAN AAS Workspace" in c_json and merge_vi.count(c_full) == 1 and login_vi.count(l_full) == 1
    assert expected_shell_control_html_6c1(merge_vi, "/documents/merge", "vi") == cur_merge_vi
    _, cur_json = _comment_parts(cur_merge_vi)
    assert "Không gian làm việc · TOAN AAS".encode("utf-8") in cur_json and b"TOAN AAS Workspace" not in cur_json
    assert expected_shell_control_html_6c1(login_vi, "/login", "vi") == render("/login", "vi", fallback=False).body
    bad_comments = (
        c_full + b"\n" + c_full, c_full.replace(m1, m1 + b" " + m1, 1),
        c_full.replace(m2, b"", 1), c_full.replace(m1, b"", 1),
        c_full.replace(b"`" + c_json + b"`", b"`" + c_json, 1),
        c_full.replace(b"`" + c_json + b"`", c_json + b"`", 1), c_full[:-3],
        c_full.replace(b"<!--", b"<!-- extra", 1), c_full[4:-3],
        c_full.replace(b'"TOAN AAS Workspace"', b'"Wrong Comment"', 1),
        c_full.replace(c_json, c_json.replace(b"{", b"{ ", 1), 1),
        c_full.replace(c_json, b"__PORTAL_BOOTSTRAP__", 1),
    )
    vectors = [(merge_vi.replace(c_full, bad, 1), "/documents/merge", "vi") for bad in bad_comments] + [
        (login_vi.replace(l_full, l_full + b"\n" + l_full, 1), "/login", "vi"),
        (login_vi.replace(l_full, l_full.replace(l_json, l_json.replace(b"{", b"{ ", 1), 1), 1), "/login", "vi"),
    ]
    for mutated, route, locale in vectors:
        assert mutated != merge_vi and mutated != login_vi
        with pytest.raises(ValueError):
            expected_shell_control_html_6c1(mutated, route, locale)
