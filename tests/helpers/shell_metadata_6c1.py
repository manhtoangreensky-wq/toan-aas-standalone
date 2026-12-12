"""AST-extracted portal shell metadata helper for 6C1 verification."""

from __future__ import annotations

import ast
import html
import json
import re
import subprocess
from pathlib import Path

from fastapi import HTTPException
from fastapi.responses import HTMLResponse

ROOT = Path(__file__).resolve().parents[2]
BASE_SHA = "fb60c059c42465a2a4f0cc065ad0b70c26697e64"
# Read physical template once at startup so tests never touch auth/DB constructors.
_PHYSICAL_TEMPLATE = (ROOT / "templates" / "portal_shell.html").read_text(encoding="utf-8")

_CATALOGUE_DICTS = frozenset({"_PORTAL_SHELL_COPY", "_PORTAL_SHELL_TITLES", "_PORTAL_SHELL_DESCRIPTIONS"})
_EXTRACTED_ASSIGNMENTS = _CATALOGUE_DICTS | frozenset({"_INTERFACE_LOCALES"})
_SHELL_FUNCTIONS = frozenset({
    "_interface_locale", "_shell_title_for", "_shell_description_for", "_fallback_template", "render_portal",
})
_REQUIRED_CONSTANTS = frozenset({"CAMPAIGN_CREATE_PATH", "PROJECT_CREATE_PATH"})
_SEAM_ALLOWED_PATHS = frozenset({"/legal", "/privacy", "/subdub", "/dashboard", "/chat", "/chat/new"})
_NAMESPACE_CACHE: dict[str, dict[str, object]] = {}

__all__ = ["ROOT", "BASE_SHA", "load_source", "parse_source", "build_namespace", "render"]


class _StaticTemplate:
    """Minimal TEMPLATE seam supporting physical and fallback render modes."""

    def __init__(self, text: str, fallback: bool = False) -> None:
        self._text = text
        self._fallback = fallback

    def exists(self) -> bool:
        return not self._fallback

    def read_text(self, encoding: str = "utf-8") -> str:
        return self._text


def load_source(base: bool = False) -> str:
    """Load copyfast_pages.py from working tree or read-only BASE commit."""
    if not base:
        return (ROOT / "copyfast_pages.py").read_text(encoding="utf-8")
    cmd = ["git", "show", f"{BASE_SHA}:copyfast_pages.py"]
    return subprocess.run(cmd, cwd=ROOT, check=True, capture_output=True, text=True, encoding="utf-8").stdout


def _target_names(stmt: ast.stmt) -> list[str]:
    if isinstance(stmt, ast.Assign):
        return [t.id for t in stmt.targets if isinstance(t, ast.Name)]
    if isinstance(stmt, ast.AnnAssign) and isinstance(stmt.target, ast.Name) and stmt.value is not None:
        return [stmt.target.id]
    return []

def _collect_module_symbols(tree: ast.Module) -> tuple[dict[str, object], set[str]]:
    constants: dict[str, object] = {}
    defined: set[str] = set()
    for stmt in tree.body:
        for name in _target_names(stmt):
            defined.add(name)
            value = stmt.value  # type: ignore[attr-defined]
            if isinstance(value, ast.Constant):
                constants[name] = value.value
        if isinstance(stmt, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            defined.add(stmt.name)
        elif isinstance(stmt, (ast.Import, ast.ImportFrom)):
            defined.update(a.asname or a.name.split(".")[0] for a in stmt.names)
    return constants, defined

def _local_names(fn: ast.FunctionDef | ast.AsyncFunctionDef) -> set[str]:
    args = (*fn.args.posonlyargs, *fn.args.args, *fn.args.kwonlyargs, fn.args.vararg, fn.args.kwarg)
    names = {a.arg for a in args if a is not None}
    for node in ast.walk(fn):
        if isinstance(node, ast.Name) and isinstance(node.ctx, ast.Store):
            names.add(node.id)
        elif isinstance(node, ast.ExceptHandler) and node.name:
            names.add(node.name)
    return names

def _check_dict_keys(node: ast.Dict, constants: dict[str, object], strict: bool, dynamic: set[str]) -> None:
    seen: set[object] = set()
    for key in node.keys:
        if isinstance(key, ast.Constant):
            resolved: object = key.value
        elif isinstance(key, ast.Name) and key.id in constants:
            resolved = constants[key.id]
        elif isinstance(key, ast.Name) and not strict and key.id in dynamic:
            continue
        elif strict or isinstance(key, ast.Name):
            name = key.id if isinstance(key, ast.Name) else ast.dump(key) if key else "**"
            raise ValueError(f"Invalid or unresolved dict key {name!r} at line {node.lineno}")
        else:
            continue
        if resolved in seen:
            raise ValueError(f"Duplicate dict key {resolved!r} at line {key.lineno}")
        seen.add(resolved)

def _check_dicts_in(node: ast.AST, constants: dict[str, object], strict: bool, dynamic: set[str]) -> None:
    if isinstance(node, ast.Dict):
        _check_dict_keys(node, constants, strict, dynamic)
        for val in node.values:
            _check_dicts_in(val, constants, strict, dynamic)
        return
    for child in ast.iter_child_nodes(node):
        _check_dicts_in(child, constants, strict, dynamic)


def parse_source(source: str) -> ast.Module:
    """Parse source and fail on duplicate keys or unresolved metadata key names."""
    tree = ast.parse(source)
    constants, defined = _collect_module_symbols(tree)
    for stmt in tree.body:
        names = _target_names(stmt)
        if any(name in _CATALOGUE_DICTS for name in names):
            _check_dicts_in(stmt.value, constants, True, set())  # type: ignore[attr-defined]
        elif isinstance(stmt, (ast.FunctionDef, ast.AsyncFunctionDef)):
            strict = stmt.name in _SHELL_FUNCTIONS
            dynamic = set() if strict else (defined | _local_names(stmt))
            for node in ast.walk(stmt):
                if isinstance(node, ast.Return) and node.value is not None:
                    _check_dicts_in(node.value, constants, strict, dynamic)
    return tree

def _extract_statements(tree: ast.Module) -> list[ast.stmt]:
    selected: list[ast.stmt] = []
    for stmt in tree.body:
        if isinstance(stmt, ast.ImportFrom) and stmt.module == "__future__":
            selected.append(stmt)
            continue
        names = _target_names(stmt)
        if any(name in _EXTRACTED_ASSIGNMENTS or name.endswith("_PATH") for name in names):
            if isinstance(stmt, ast.AnnAssign) and stmt.value is not None:
                selected.append(ast.copy_location(ast.Assign(targets=[stmt.target], value=stmt.value), stmt))
            else:
                selected.append(stmt)
        elif isinstance(stmt, ast.FunctionDef) and stmt.name in _SHELL_FUNCTIONS:
            selected.append(stmt)
    return selected


def build_namespace(source: str | None = None) -> dict[str, object]:
    """AST-extract shell metadata tables/paths and exact shell render functions."""
    raw = load_source() if source is None else source
    module = ast.fix_missing_locations(ast.Module(body=_extract_statements(parse_source(raw)), type_ignores=[]))
    ns: dict[str, object] = {
        "re": re, "html": html, "json": json,
        "HTTPException": HTTPException, "HTMLResponse": HTMLResponse,
        "STARTER_KIT_KEYS": frozenset(), "_portal_build_id": lambda: "qa-static6c",
        "TEMPLATE": _StaticTemplate(_PHYSICAL_TEMPLATE, fallback=False),
    }
    ns["allowed_paths"] = lambda: set(ns["_PORTAL_SHELL_TITLES"]) | _SEAM_ALLOWED_PATHS  # type: ignore[arg-type]
    exec(compile(module, str(ROOT / "copyfast_pages.py"), "exec"), ns)
    required = _EXTRACTED_ASSIGNMENTS | _SHELL_FUNCTIONS | _REQUIRED_CONSTANTS
    if missing := sorted(name for name in required if name not in ns):
        raise ValueError(f"Missing required shell metadata symbols: {missing}")
    return ns


def render(route: str, locale: object, fallback: bool = False, source: str | None = None) -> HTMLResponse:
    """Render shell HTMLResponse via cached source namespace and explicit TEMPLATE seam."""
    raw = load_source() if source is None else source
    if raw not in _NAMESPACE_CACHE:
        _NAMESPACE_CACHE[raw] = build_namespace(raw)
    ns = _NAMESPACE_CACHE[raw]
    previous = ns["TEMPLATE"]
    ns["TEMPLATE"] = _StaticTemplate(_PHYSICAL_TEMPLATE, fallback=fallback)
    try:
        return ns["render_portal"](route, interface_locale=locale)  # type: ignore[operator, return-value]
    finally:
        ns["TEMPLATE"] = previous
