"""Tests for shell metadata natural copy (6C1) using AST/static seams."""

from __future__ import annotations

import ast
import copy
import hashlib
import json
import subprocess
from functools import lru_cache
from html.parser import HTMLParser
from typing import Any

import pytest

from tests.helpers.shell_metadata_6c1 import ROOT, BASE_SHA, load_source, parse_source, build_namespace, render
from tests.helpers.voice_script_history_historical import apply_voice_script_history_historical

FIXTURE_PATH = ROOT / "tests" / "fixtures" / "shell-metadata-natural-copy-6c1.json"
FIXTURE_SHA256 = "ab4dd258f1c26418d55e25992fb09fbdf102eea81cae4b5b636a1ed2ce6f13a8"
PORTAL_JS_PATH = ROOT / "static" / "portal" / "portal.js"
LOCALES = ("vi", "en", "zh")
SYNTHETIC_JOB = "/jobs/qa-job-6c"
SYNTHETIC_TICKET = "/tickets/11111111-1111-4111-8111-111111111111"
SYNTHETIC_PROJECT = "/projects/11111111-1111-4111-8111-111111111111"
CONTROLS = ("/legal", "/privacy", "/subdub", "/dashboard", "/chat", "/chat/new")
DYNAMIC_TITLE_ROUTES = {"JOB_DETAIL_PATH": SYNTHETIC_JOB, "PROJECT_PATH": SYNTHETIC_PROJECT}
DYNAMIC_DESC_ROUTES = {"JOB_DETAIL_PATH": SYNTHETIC_JOB, "TICKET_DETAIL_PATH": SYNTHETIC_TICKET}
DYNAMIC_TITLE_ATTRS = ("CHAT_WORKSPACE_PATH", "JOB_DETAIL_PATH", "TICKET_DETAIL_PATH", "MEDIA_WORKSPACE_PATH", "AUDIO_HUB_PATH", "IMAGE_HUB_PATH", "PROJECT_PATH", "CAMPAIGN_PLAN_PATH")
OLD_SET_LINE = '    const genericServerTitles = new Set(["TOAN AAS", "TOAN AAS Workspace"]);'
NEW_SET_LINE = '    const genericServerTitles = new Set(["TOAN AAS", "TOAN AAS Workspace", "Không gian làm việc · TOAN AAS"]);'

@lru_cache(maxsize=1)
def _authority() -> dict[str, Any]:
    return json.loads(FIXTURE_PATH.read_text(encoding="utf-8"))

@lru_cache(maxsize=2)
def _ns(base: bool = False) -> dict[str, Any]:
    return build_namespace(load_source(base=base))

def _leaf_cases(dflt: str, route_sec: str, dyn_sec: str) -> list[tuple[str, str | None, str, str]]:
    auth = _authority()
    return [("default", None, l, t) for l, t in auth["defaults"][dflt].items()] + [("route", r, l, t) for r, ls in auth[route_sec].items() for l, t in ls.items()] + [("dynamic", p, l, t) for p, ls in auth[dyn_sec].items() for l, t in ls.items()]

class _ShellHTMLParser(HTMLParser):
    def __init__(self) -> None:
        super().__init__(convert_charrefs=True)
        self.lang = self.locale = self.desc = self.title = self.boot_type = self.boot_raw = None
        self.counts, self._mode, self._chunks = {"title": 0, "desc": 0, "boot": 0}, None, []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        a = dict(attrs)
        if tag == "html":
            self.lang, self.locale = a.get("lang"), a.get("data-portal-locale")
        elif tag == "meta" and a.get("name") == "description":
            self.counts["desc"] += 1
            self.desc = a.get("content")
        elif tag == "title":
            self.counts["title"] += 1
            self._mode, self._chunks = "title", []
        elif tag == "script" and a.get("id") == "portal-bootstrap":
            self.counts["boot"] += 1
            self.boot_type, self._mode, self._chunks = a.get("type"), "boot", []

    def handle_data(self, data: str) -> None:
        if self._mode is not None:
            self._chunks.append(data)

    def handle_endtag(self, tag: str) -> None:
        if tag == "title" and self._mode == "title":
            self.title, self._mode = "".join(self._chunks), None
        elif tag == "script" and self._mode == "boot":
            self.boot_raw, self._mode = "".join(self._chunks), None

def _has_base_title_entry(base_ns: dict[str, Any], route: str) -> bool:
    return route in base_ns["_PORTAL_SHELL_TITLES"] or route in {SYNTHETIC_JOB, SYNTHETIC_TICKET, SYNTHETIC_PROJECT} or route.startswith("/content/channel-strategy/") or any((p := base_ns.get(n)) is not None and p.fullmatch(route) for n in DYNAMIC_TITLE_ATTRS)

def _expected_meta(route: str, locale: str, base_ns: dict[str, Any], auth: dict[str, Any]) -> tuple[str, str]:
    t = auth["titles"].get(route, {}).get(locale) or next((auth["dynamicTitles"][p][locale] for p, r in DYNAMIC_TITLE_ROUTES.items() if r == route and locale in auth["dynamicTitles"][p]), None)
    if t is None:
        t = auth["defaults"]["workspace_title"]["vi"] if (not _has_base_title_entry(base_ns, route) and locale == "vi") else base_ns["_shell_title_for"](route, locale)
    d = auth["descriptions"].get(route, {}).get(locale) or next((auth["dynamicDescriptions"][p][locale] for p, r in DYNAMIC_DESC_ROUTES.items() if r == route and locale in auth["dynamicDescriptions"][p]), None)
    if d is None:
        d = base_ns["_shell_description_for"](route, locale) if (route in base_ns["_PORTAL_SHELL_DESCRIPTIONS"] or route in {SYNTHETIC_JOB, SYNTHETIC_TICKET}) else auth["defaults"]["description"][locale]
    return t, d

def _assert_render_matches(route: str, req_locale: object, exp_locale: str, fallback: bool) -> _ShellHTMLParser:
    exp_title, exp_desc = _expected_meta(route, exp_locale, _ns(base=True), _authority())
    resp = render(route, req_locale, fallback=fallback)
    assert resp.status_code == 200
    parsed = _ShellHTMLParser()
    parsed.feed(resp.body.decode("utf-8"))
    parsed.close()
    assert parsed.counts == {"title": 1, "desc": 1, "boot": 1} and parsed.boot_type == "application/json"
    assert parsed.lang == ("zh-CN" if exp_locale == "zh" else exp_locale)
    assert parsed.locale == exp_locale and parsed.title == exp_title and parsed.desc == exp_desc
    payload = json.loads(parsed.boot_raw or "")
    expected_keys = {"path", "title", "interfaceLocale", "apiBase", "catalogUrl", "authUrl", "buildId"} | ({"pageStates"} if route == SYNTHETIC_PROJECT else set())
    assert set(payload) == expected_keys
    if route == SYNTHETIC_PROJECT:
        assert payload["pageStates"] == {SYNTHETIC_PROJECT: "processing"}
    assert payload["path"] == route and payload["title"] == exp_title and payload["interfaceLocale"] == exp_locale
    assert payload["apiBase"] == "/api/v1" and payload["catalogUrl"] == "/api/v1/catalog" and payload["authUrl"] == "/api/v1/auth/me" and payload["buildId"] == "qa-static6c"
    return parsed

def _stmt_assigns(tree: ast.Module) -> tuple[dict[str, str], dict[str, ast.Dict]]:
    consts, dicts = {}, {}
    for s in tree.body:
        names = [t.id for t in s.targets if isinstance(t, ast.Name)] if isinstance(s, ast.Assign) else ([s.target.id] if isinstance(s, ast.AnnAssign) and isinstance(s.target, ast.Name) and s.value is not None else [])
        val = getattr(s, "value", None)
        for n in names:
            if isinstance(val, ast.Constant) and isinstance(val.value, str):
                consts[n] = val.value
            elif isinstance(val, ast.Dict):
                assert n not in dicts
                dicts[n] = val
    return consts, dicts

def _dict_entries(node: ast.Dict, consts: dict[str, str], resolve_names: bool = False) -> dict[str, ast.expr]:
    entries: dict[str, ast.expr] = {}
    for k, v in zip(node.keys, node.values):
        if isinstance(k, ast.Constant) and isinstance(k.value, str):
            key = k.value
        elif resolve_names and isinstance(k, ast.Name) and k.id in consts:
            key = consts[k.id]
        else:
            raise AssertionError(f"Invalid dict key: {ast.dump(k) if k else '**'}")
        assert key not in entries
        entries[key] = v
    return entries

def _find_dynamic_dicts(tree: ast.Module, fn_name: str) -> dict[str, ast.Dict]:
    fns = [s for s in tree.body if isinstance(s, ast.FunctionDef) and s.name == fn_name]
    assert len(fns) == 1
    found: dict[str, ast.Dict] = {}
    for n in ast.walk(fns[0]):
        if not (isinstance(n, ast.If) and isinstance(n.test, ast.Call) and len(n.body) == 1 and isinstance(n.body[0], ast.Return)):
            continue
        t, ret = n.test, n.body[0].value
        if (
            isinstance(t.func, ast.Attribute) and t.func.attr == "fullmatch" and isinstance(t.func.value, ast.Name)
            and len(t.args) == 1 and isinstance(t.args[0], ast.Name) and t.args[0].id == "normalized" and not t.keywords
            and isinstance(ret, ast.Subscript) and isinstance(ret.value, ast.Dict) and isinstance(ret.slice, ast.Name) and ret.slice.id == "locale"
        ):
            assert t.func.value.id not in found
            found[t.func.value.id] = ret.value
    return found

def _invert_leaf(cur_d: ast.expr | None, base_d: ast.expr | None, key: str, auth_val: str, cur_c: dict[str, str], base_c: dict[str, str]) -> int:
    assert isinstance(cur_d, ast.Dict) and isinstance(base_d, ast.Dict)
    cur_v, base_v = _dict_entries(cur_d, cur_c).get(key), _dict_entries(base_d, base_c).get(key)
    assert isinstance(cur_v, ast.Constant) and isinstance(cur_v.value, str) and isinstance(base_v, ast.Constant) and isinstance(base_v.value, str)
    assert cur_v.value == auth_val and base_v.value != auth_val
    cur_v.value = base_v.value
    return 1

def _invert_map(cur_m: dict[str, ast.expr], base_m: dict[str, ast.expr], auth_sec: dict[str, dict[str, str]], cur_c: dict[str, str], base_c: dict[str, str]) -> int:
    return sum(_invert_leaf(cur_m.get(k), base_m.get(k), loc, val, cur_c, base_c) for k, locs in auth_sec.items() for loc, val in locs.items())

def verify_metadata_ast_diff(current_source: str, base_source: str, auth: dict[str, Any]) -> int:
    """Invert only the 90 authority leaves in current AST and assert full BASE AST equality."""
    inv_tree, base_tree = copy.deepcopy(parse_source(current_source)), parse_source(base_source)
    cur_c, cur_dicts = _stmt_assigns(inv_tree)
    base_c, base_dicts = _stmt_assigns(base_tree)
    assert cur_c.get("PROJECT_CREATE_PATH") == "/projects/new" and cur_c.get("CAMPAIGN_CREATE_PATH") == "/campaigns/new"
    cur_copy, base_copy = _dict_entries(cur_dicts["_PORTAL_SHELL_COPY"], cur_c), _dict_entries(base_dicts["_PORTAL_SHELL_COPY"], base_c)
    inv = sum(_invert_leaf(cur_copy.get(loc), base_copy.get(loc), field, val, cur_c, base_c) for field, locs in auth["defaults"].items() for loc, val in locs.items())
    for var_name, sec in (("_PORTAL_SHELL_TITLES", "titles"), ("_PORTAL_SHELL_DESCRIPTIONS", "descriptions")):
        inv += _invert_map(_dict_entries(cur_dicts[var_name], cur_c, resolve_names=True), _dict_entries(base_dicts[var_name], base_c, resolve_names=True), auth[sec], cur_c, base_c)
    for fn_name, sec in (("_shell_title_for", "dynamicTitles"), ("_shell_description_for", "dynamicDescriptions")):
        inv += _invert_map(_find_dynamic_dicts(inv_tree, fn_name), _find_dynamic_dicts(base_tree, fn_name), auth[sec], cur_c, base_c)  # type: ignore[arg-type]
    assert inv == sum(len(v) for s in auth.values() for v in s.values()) == 90
    assert ast.dump(inv_tree, include_attributes=False) == ast.dump(base_tree, include_attributes=False)
    return inv

def _make_synthetic_sources(auth: dict[str, Any]) -> tuple[str, str]:
    def build(c_d: dict, t_d: dict, d_d: dict, dt_d: dict, dd_d: dict, esc: str, out: str) -> str:
        t_lit = repr(t_d).replace("'/projects/new':", "PROJECT_CREATE_PATH:").replace("'/campaigns/new':", "CAMPAIGN_CREATE_PATH:")
        return (
            "from __future__ import annotations\nimport html, json, re\n"
            'PROJECT_CREATE_PATH = "/projects/new"\nCAMPAIGN_CREATE_PATH = "/campaigns/new"\n'
            'JOB_DETAIL_PATH = re.compile(r"^/jobs/[^/]+$")\nTICKET_DETAIL_PATH = re.compile(r"^/tickets/[^/]+$")\nPROJECT_PATH = re.compile(r"^/projects/[^/]+$")\n'
            f'_INTERFACE_LOCALES = ("vi", "en", "zh")\n_PORTAL_SHELL_COPY = {c_d!r}\n_PORTAL_SHELL_TITLES = {t_lit}\n_PORTAL_SHELL_DESCRIPTIONS = {d_d!r}\n'
            "def _interface_locale(v): return 'vi'\ndef _shell_title_for(path: str, locale: str) -> str:\n    normalized = path.rstrip('/') or '/'\n"
            f"    if JOB_DETAIL_PATH.fullmatch(normalized): return {dt_d['JOB_DETAIL_PATH']!r}[locale]\n"
            f"    if PROJECT_PATH.fullmatch(normalized): return {dt_d['PROJECT_PATH']!r}[locale]\n"
            "    return _PORTAL_SHELL_COPY[locale]['workspace_title']\ndef _shell_description_for(path: str, locale: str) -> str:\n    normalized = path.rstrip('/') or '/'\n"
            f"    if JOB_DETAIL_PATH.fullmatch(normalized): return {dd_d['JOB_DETAIL_PATH']!r}[locale]\n"
            f"    if TICKET_DETAIL_PATH.fullmatch(normalized): return {dd_d['TICKET_DETAIL_PATH']!r}[locale]\n"
            f"    return _PORTAL_SHELL_COPY[locale]['description']\ndef _fallback_template(): return ''\ndef render_portal(path: str, interface_locale=None): return {esc}\ndef _outside_helper(): return {out!r}\n"
        )
    def old(sec: str) -> dict[str, dict[str, str]]:
        return {k: {loc: "OLD" for loc in v} for k, v in auth[sec].items()}
    b_c = {l: {"workspace_title": "OLD", "description": "OLD"} for l in LOCALES}
    c_c = {l: {"workspace_title": auth["defaults"]["workspace_title"].get(l, "OLD"), "description": auth["defaults"]["description"][l]} for l in LOCALES}
    return build(b_c, {**old("titles"), "/campaigns/new": {"vi": "OLD_CAMP"}}, old("descriptions"), old("dynamicTitles"), old("dynamicDescriptions"), "html.escape(path)", "ok"), build(c_c, {**auth["titles"], "/campaigns/new": {"vi": "OLD_CAMP"}}, auth["descriptions"], auth["dynamicTitles"], auth["dynamicDescriptions"], "html.escape(path)", "ok")

def _extract_display_page_title(portal_js: str) -> str:
    start = portal_js.find("function displayPageTitle(")
    end = portal_js.find("const NAVIGATION_I18N_KEYS", start) if start != -1 else -1
    assert start != -1 and portal_js.find("function displayPageTitle(", start + 1) == -1 and end != -1 and "}" in portal_js[start:end] and "genericServerTitles" in portal_js[start:end]
    return portal_js[start:end]

def _run_display_page_title(fn_source: str, cases: list[dict[str, Any]]) -> list[str]:
    script = "const fs=require('fs'),vm=require('vm');const p=JSON.parse(fs.readFileSync(0,'utf8'));const c=vm.createContext({});vm.runInContext(p.fnSource,c);process.stdout.write(JSON.stringify(p.cases.map(x=>c.displayPageTitle(x.page,x.context))));"
    return json.loads(subprocess.run(["node", "-e", script], cwd=ROOT, input=json.dumps({"fnSource": fn_source, "cases": cases}, ensure_ascii=False), check=True, capture_output=True, text=True, encoding="utf-8").stdout)

def _check_leaf(kind: str, target: str | None, locale: str, expected: str, tbl: str, dflt: str, fn: str, dyn: dict[str, str]) -> None:
    ns = _ns()
    if kind == "default":
        assert ns["_PORTAL_SHELL_COPY"][locale][dflt] == expected and ns[fn]("/__unlisted_6c1__", locale) == expected
    elif kind == "route":
        assert target and ns[tbl][target][locale] == expected and ns[fn](target, locale) == expected
    else:
        assert target and ns[fn](dyn[target], locale) == expected

def test_authority_fixture_pinned_sha_and_structure() -> None:
    raw = FIXTURE_PATH.read_bytes()
    assert b"\r" not in raw and raw.endswith(b"\n") and hashlib.sha256(raw).hexdigest() == FIXTURE_SHA256
    data = json.loads(raw.decode("utf-8"))
    assert raw.decode("utf-8") == json.dumps(data, ensure_ascii=False, indent=2) + "\n"
    assert list(data) == ["defaults", "titles", "dynamicTitles", "descriptions", "dynamicDescriptions"]
    assert set(data["defaults"]) == {"description", "workspace_title"} and set(data["defaults"]["description"]) == set(LOCALES) and set(data["defaults"]["workspace_title"]) == {"vi"}
    assert set(data["dynamicTitles"]) == set(DYNAMIC_TITLE_ROUTES) and set(data["dynamicDescriptions"]) == set(DYNAMIC_DESC_ROUTES)
    assert all(isinstance(v, str) and v and set(locs) <= set(LOCALES) for s in data.values() for locs in s.values() for v in locs.values())
    assert (len(_leaf_cases("workspace_title", "titles", "dynamicTitles")), len(_leaf_cases("description", "descriptions", "dynamicDescriptions")), sum(len(v) for s in data.values() for v in s.values())) == (39, 51, 90)

@pytest.mark.parametrize(("kind", "target", "locale", "expected"), _leaf_cases("workspace_title", "titles", "dynamicTitles"))
def test_explicit_title_leaves(kind: str, target: str | None, locale: str, expected: str) -> None:
    _check_leaf(kind, target, locale, expected, "_PORTAL_SHELL_TITLES", "workspace_title", "_shell_title_for", DYNAMIC_TITLE_ROUTES)

@pytest.mark.parametrize(("kind", "target", "locale", "expected"), _leaf_cases("description", "descriptions", "dynamicDescriptions"))
def test_explicit_description_leaves(kind: str, target: str | None, locale: str, expected: str) -> None:
    _check_leaf(kind, target, locale, expected, "_PORTAL_SHELL_DESCRIPTIONS", "description", "_shell_description_for", DYNAMIC_DESC_ROUTES)

@pytest.mark.parametrize("fallback", (False, True))
@pytest.mark.parametrize("locale", LOCALES)
@pytest.mark.parametrize("route", sorted(set(_authority()["titles"]) | set(_authority()["descriptions"]) | {SYNTHETIC_JOB, SYNTHETIC_TICKET, SYNTHETIC_PROJECT} | set(CONTROLS)))
def test_render_metadata_matrix(route: str, locale: str, fallback: bool) -> None:
    _assert_render_matches(route, locale, locale, fallback)

def test_controls_and_subdub_unchanged_body() -> None:
    auth, base_ns, base_src = _authority(), _ns(base=True), load_source(base=True)
    assert not _has_base_title_entry(base_ns, "/chat/new")
    for route in CONTROLS:
        for locale in LOCALES:
            for fallback in (False, True):
                parsed = _assert_render_matches(route, locale, locale, fallback)
                base_t, base_d = base_ns["_shell_title_for"](route, locale), base_ns["_shell_description_for"](route, locale)
                if route in {"/legal", "/privacy", "/subdub"}:
                    assert parsed.title == base_t and parsed.desc == base_d
                if route == "/subdub":
                    assert render(route, locale, fallback=fallback).body == render(route, locale, fallback=fallback, source=base_src).body
                elif route in {"/dashboard", "/chat"}:
                    assert parsed.title == base_t and parsed.desc == auth["defaults"]["description"][locale] and parsed.desc != base_d
                elif route == "/chat/new":
                    exp_t = auth["defaults"]["workspace_title"]["vi"] if locale == "vi" else base_ns["_PORTAL_SHELL_COPY"][locale]["workspace_title"]
                    assert parsed.title == exp_t and parsed.desc == auth["defaults"]["description"][locale] and parsed.desc != base_d
                    assert locale != "vi" or parsed.title != base_t

@pytest.mark.parametrize(("raw_locale", "exp_locale"), [(None, "vi"), (1, "vi"), ("", "vi"), ("fr", "vi"), ("EN", "en"), ("zh-CN", "vi"), ("<img src=x onerror=alert(1)>", "vi")])
def test_invalid_locale_normalization_and_no_injection(raw_locale: object, exp_locale: str) -> None:
    assert _ns()["_interface_locale"](raw_locale) == exp_locale
    for route in ("/operations", "/wallet"):
        for fallback in (False, True):
            _assert_render_matches(route, raw_locale, exp_locale, fallback)
            html_body = render(route, raw_locale, fallback=fallback).body.decode("utf-8")
            assert "<img" not in html_body and "onerror=" not in html_body and "alert(1)" not in html_body

def test_full_file_ast_comparator() -> None:
    assert verify_metadata_ast_diff(load_source(), load_source(base=True), _authority()) == 90

def test_ast_comparator_synthetic_guards() -> None:
    auth = _authority()
    syn_base, syn_cur = _make_synthetic_sources(auth)
    assert verify_metadata_ast_diff(syn_cur, syn_base, auth) == 90
    for bad in (
        syn_cur.replace("_PORTAL_SHELL_TITLES = {", '_PORTAL_SHELL_TITLES = {"/app": {"vi": "dup"}, '),
        syn_cur.replace("_PORTAL_SHELL_TITLES = {", '_PORTAL_SHELL_TITLES = {"/projects/new": {"vi": "dup"}, '),
        syn_cur.replace("_PORTAL_SHELL_TITLES = {", '_PORTAL_SHELL_TITLES = {UNRESOLVED_6C1: {"vi": "x"}, '),
        syn_cur.replace("if JOB_DETAIL_PATH.fullmatch(normalized): return {'vi':", "if JOB_DETAIL_PATH.fullmatch(normalized): return {BAD_KEY: 'x', 'vi':", 1),
    ):
        with pytest.raises(ValueError):
            parse_source(bad)
    for bad in (syn_cur.replace("return 'ok'", "return 'changed'"), syn_cur.replace("_PORTAL_SHELL_TITLES = {", '_PORTAL_SHELL_TITLES = {"/extra-route-6c1": {"vi": "x"}, '), syn_cur.replace("OLD_CAMP", "MUTATED"), syn_cur.replace("html.escape(path)", "path")):
        with pytest.raises(AssertionError):
            verify_metadata_ast_diff(bad, syn_base, auth)

def test_portal_display_page_title_consumer() -> None:
    fn_source = _extract_display_page_title(PORTAL_JS_PATH.read_text(encoding="utf-8"))
    specs = [
        ({"title": "Specific page"}, {"title": "TOAN AAS"}, "Specific page"), ({"title": "Specific page"}, {"title": "TOAN AAS Workspace"}, "Specific page"),
        ({"title": "Specific page"}, {"title": "Không gian làm việc · TOAN AAS"}, "Specific page"), ({"title": "Specific page"}, {"title": "  Không gian làm việc · TOAN AAS  "}, "Specific page"),
        ({"title": "Specific page"}, {"title": ""}, "Specific page"), ({"title": "Specific page"}, {"title": None}, "Specific page"),
        ({"title": ""}, {"title": ""}, "TOAN AAS"), ({}, {"title": "Không gian làm việc · TOAN AAS"}, "TOAN AAS"),
        ({"title": "Specific page"}, {"title": "Dự án · TOAN AAS"}, "Dự án · TOAN AAS"), ({"title": "Specific page"}, {"title": "Work coordination · TOAN AAS"}, "Work coordination · TOAN AAS"),
        ({"title": "Specific page"}, {"title": "工作协调 · TOAN AAS"}, "工作协调 · TOAN AAS"),
    ]
    assert _run_display_page_title(fn_source, [{"page": p, "context": c} for p, c, _ in specs]) == [e for _, _, e in specs]

def test_portal_frozen_base_diff_and_new_vi_rejected_on_base() -> None:
    current_portal = PORTAL_JS_PATH.read_text(encoding="utf-8")
    base_portal = subprocess.run(["git", "show", f"{BASE_SHA}:static/portal/portal.js"], cwd=ROOT, check=True, capture_output=True, text=True, encoding="utf-8").stdout
    assert _run_display_page_title(_extract_display_page_title(base_portal), [{"page": {"title": "Specific page"}, "context": {"title": "Không gian làm việc · TOAN AAS"}}]) == ["Không gian làm việc · TOAN AAS"]
    assert base_portal.count(OLD_SET_LINE) == 1 and NEW_SET_LINE not in base_portal and current_portal.count(NEW_SET_LINE) == 1 and OLD_SET_LINE not in current_portal
    assert base_portal.replace(OLD_SET_LINE, NEW_SET_LINE, 1) == apply_voice_script_history_historical(current_portal, "static/portal/portal.js")
