"""Source-AST handoff tests for public /legal and /privacy route locale handling."""

from __future__ import annotations

import ast
import asyncio
import copy
import hashlib
import json
from pathlib import Path
from typing import Any

import pytest
from fastapi import HTTPException
from starlette.requests import Request

ROOT = Path(__file__).resolve().parents[1]
APP_PATH = ROOT / "app.py"
SOURCE_TEXT = APP_PATH.read_text(encoding="utf-8")
MODULE_AST = ast.parse(SOURCE_TEXT)
EXPECTED_HANDLER_AST_SHA256 = (
    "cf28027c6bed0aa2ac07155ff0660ec29730a0de3e042ddab2cb39b311e070f3"
)
EXPECTED_ACCESS_HELPER_AST_SHA256 = (
    "1ca23974d3ce185e405991e0350c9a397471bfca613c43de6cc163adb38ffc59"
)
QUERY_CASES: tuple[tuple[str, str], ...] = (
    ("", "vi"),
    ("lang=", "vi"),
    ("lang=vi", "vi"),
    ("lang=en", "en"),
    ("lang=zh", "zh"),
    ("lang=fr", "vi"),
    ("lang=EN", "vi"),
    ("lang=zh-CN", "vi"),
    ("lang=en&lang=zh", "zh"),
    ("lang=%65n&next=%2Fprojects%3Flang%3Dzh", "en"),
)


def _extract_top_level_assign(name: str) -> ast.Assign:
    matches = [
        node
        for node in MODULE_AST.body
        if isinstance(node, ast.Assign)
        and len(node.targets) == 1
        and isinstance(node.targets[0], ast.Name)
        and node.targets[0].id == name
    ]
    assert len(matches) == 1, f"expected single top-level assignment for {name}"
    return copy.deepcopy(matches[0])


def _extract_top_level_def(
    node_type: type[ast.FunctionDef] | type[ast.AsyncFunctionDef], name: str
) -> ast.FunctionDef | ast.AsyncFunctionDef:
    matches = [n for n in MODULE_AST.body if isinstance(n, node_type) and n.name == name]
    assert len(matches) == 1, f"expected single top-level {node_type.__name__} {name}"
    return copy.deepcopy(matches[0])


def _build_page_namespace() -> tuple[
    dict[str, Any],
    list[tuple[str, str]],
    list[tuple[dict[str, str], str]],
]:
    """Compile extracted page handler and locale helpers in an isolated namespace."""
    welcome_locales = _extract_top_level_assign("PUBLIC_WELCOME_INTERFACE_LOCALES")
    access_locales = _extract_top_level_assign("PUBLIC_ACCESS_INTERFACE_LOCALES")
    welcome_helper = _extract_top_level_def(
        ast.FunctionDef, "_public_welcome_interface_locale"
    )
    access_helper = _extract_top_level_def(
        ast.FunctionDef, "_public_access_interface_locale"
    )
    page_handler = _extract_top_level_def(ast.AsyncFunctionDef, "page")
    welcome_helper.decorator_list = []
    access_helper.decorator_list = []
    page_handler.decorator_list = []
    exec_module = ast.Module(
        body=[
            ast.ImportFrom(
                module="__future__",
                names=[ast.alias(name="annotations", asname=None)],
                level=0,
            ),
            welcome_locales,
            access_locales,
            welcome_helper,
            access_helper,
            page_handler,
        ],
        type_ignores=[],
    )
    ast.fix_missing_locations(exec_module)
    compiled = compile(exec_module, str(APP_PATH), "exec")
    render_calls: list[tuple[str, str]] = []
    attach_calls: list[tuple[dict[str, str], str]] = []

    def _render_portal(path: str, interface_locale: str) -> dict[str, str]:
        render_calls.append((path, interface_locale))
        return {"path": path, "interface_locale": interface_locale}

    def _attach_live_translate_studio(
        response: dict[str, str], path: str
    ) -> dict[str, str]:
        attach_calls.append((response, path))
        return response

    def _unexpected_current_session(_request: Request) -> dict[str, Any]:
        raise AssertionError("public route must not read current_session")
    namespace: dict[str, Any] = {
        "Request": Request,
        "HTTPException": HTTPException,
        "_legacy_html_redirects": {},
        "render_portal": _render_portal,
        "_attach_live_translate_studio": _attach_live_translate_studio,
        "current_session": _unexpected_current_session,
    }
    exec(compiled, namespace)
    return namespace, render_calls, attach_calls


def _make_request(route: str, query: str) -> Request:
    return Request(
        {
            "type": "http",
            "method": "GET",
            "path": route,
            "query_string": query.encode("ascii"),
            "headers": [],
            "scheme": "http",
            "server": ("testserver", 80),
        }
    )


def _assert_public_route_locale(
    route: str, query: str, expected_locale: str
) -> None:
    namespace, render_calls, attach_calls = _build_page_namespace()
    request = _make_request(route, query)
    expected_path = route.lstrip("/")
    result = asyncio.run(namespace["page"](expected_path, request))
    expected_response = {"path": expected_path, "interface_locale": expected_locale}
    assert result == expected_response
    assert render_calls == [(expected_path, expected_locale)]
    assert attach_calls == [(expected_response, route)]


@pytest.mark.parametrize("route", ("/legal", "/privacy"))
@pytest.mark.parametrize(("query", "expected_locale"), QUERY_CASES)
def test_public_legal_and_privacy_routes_locale(
    route: str, query: str, expected_locale: str
) -> None:
    _assert_public_route_locale(route, query, expected_locale)


@pytest.mark.parametrize("route", ("/welcome", "/password-recovery"))
@pytest.mark.parametrize(("query", "expected_locale"), QUERY_CASES)
def test_public_welcome_and_recovery_routes_locale(
    route: str, query: str, expected_locale: str
) -> None:
    _assert_public_route_locale(route, query, expected_locale)


def _iter_if_with_parents(node: ast.AST, parent: ast.AST | None = None):
    if isinstance(node, ast.If):
        yield parent, node
    for child in ast.iter_child_nodes(node):
        yield from _iter_if_with_parents(child, node)


def _is_legal_privacy_compare(test: ast.expr) -> bool:
    if not isinstance(test, ast.Compare):
        return False
    if not (isinstance(test.left, ast.Name) and test.left.id == "normalized"):
        return False
    if not (len(test.ops) == 1 and isinstance(test.ops[0], ast.In)):
        return False
    if not (len(test.comparators) == 1 and isinstance(test.comparators[0], ast.Set)):
        return False
    elts = test.comparators[0].elts
    if len(elts) != 2:
        return False
    if not all(
        isinstance(elt, ast.Constant) and isinstance(elt.value, str) for elt in elts
    ):
        return False
    return {elt.value for elt in elts} == {"/legal", "/privacy"}


def _is_exact_access_locale_assign(stmt: ast.stmt) -> bool:
    if not isinstance(stmt, ast.Assign) or stmt.type_comment is not None:
        return False
    if len(stmt.targets) != 1:
        return False
    target = stmt.targets[0]
    if not (isinstance(target, ast.Name) and target.id == "portal_interface_locale"):
        return False
    call = stmt.value
    if not isinstance(call, ast.Call):
        return False
    if not (
        isinstance(call.func, ast.Name)
        and call.func.id == "_public_access_interface_locale"
    ):
        return False
    if len(call.args) != 1 or call.keywords:
        return False
    return isinstance(call.args[0], ast.Name) and call.args[0].id == "request"


def _is_in_final_if_chain(page_ast: ast.AsyncFunctionDef, target_if: ast.If) -> bool:
    if len(page_ast.body) < 2 or not isinstance(page_ast.body[-2], ast.If):
        return False
    cur: ast.AST | None = page_ast.body[-2]
    while isinstance(cur, ast.If):
        if cur is target_if:
            return True
        cur = cur.orelse[0] if len(cur.orelse) == 1 else None
    return False


def _canonical_ast_sha256(node: ast.AST) -> str:
    def _canonical(value: Any) -> Any:
        if isinstance(value, ast.AST):
            result: dict[str, Any] = {"_type": type(value).__name__}
            for name in value._fields:
                if name == "type_params":
                    assert not getattr(value, name)
                    continue
                result[name] = _canonical(getattr(value, name))
            return result
        return [_canonical(x) for x in value] if isinstance(value, list) else value

    raw = json.dumps(
        _canonical(node), ensure_ascii=False, sort_keys=True, separators=(",", ":")
    )
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()


def test_page_handler_ast_outside_new_branch_matches_base() -> None:
    """Verify page AST outside the added /legal,/privacy elif matches base."""
    page_ast = _extract_top_level_def(ast.AsyncFunctionDef, "page")
    matches = [
        (parent, node)
        for parent, node in _iter_if_with_parents(page_ast)
        if _is_legal_privacy_compare(node.test)
    ]
    assert len(matches) == 1, "expected unique normalized in {'/legal', '/privacy'} elif"
    parent, target_if = matches[0]
    assert isinstance(parent, ast.If)
    assert len(parent.orelse) == 1 and parent.orelse[0] is target_if
    assert _is_in_final_if_chain(page_ast, target_if)
    assert len(target_if.body) == 1
    assert _is_exact_access_locale_assign(target_if.body[0])
    # Splice only this elif while preserving any following orelse so extra
    # fallback branches fail the base AST hash check.
    parent.orelse = target_if.orelse
    digest = _canonical_ast_sha256(page_ast)
    assert digest == EXPECTED_HANDLER_AST_SHA256


def test_public_access_locale_helper_ast_matches_base_without_docstring() -> None:
    """Verify _public_access_interface_locale AST (sans docstring) matches base."""
    helper_ast = _extract_top_level_def(
        ast.FunctionDef, "_public_access_interface_locale"
    )
    assert helper_ast.body
    first_stmt = helper_ast.body[0]
    assert (
        isinstance(first_stmt, ast.Expr)
        and isinstance(first_stmt.value, ast.Constant)
        and isinstance(first_stmt.value.value, str)
    )
    helper_ast.body = helper_ast.body[1:]
    digest = _canonical_ast_sha256(helper_ast)
    assert digest == EXPECTED_ACCESS_HELPER_AST_SHA256
