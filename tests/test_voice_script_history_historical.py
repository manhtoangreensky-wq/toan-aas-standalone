from __future__ import annotations

import ast
import builtins
import hashlib
import inspect
import io
from pathlib import Path
import subprocess
import sys
from types import MappingProxyType
from unittest.mock import patch

import pytest

REPO_ROOT = Path(__file__).resolve().parents[1]
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from tests.helpers.voice_script_history_historical import (
    VOICE_SCRIPT_HISTORY_BASE_SHA, VOICE_SCRIPT_HISTORY_CANONICAL_ORDER, VOICE_SCRIPT_HISTORY_FAILURE_PREFIX,
    VOICE_SCRIPT_HISTORY_FILE_PINS, VOICE_SCRIPT_HISTORY_FIXTURE_SHA256, VOICE_SCRIPT_HISTORY_NORMALIZATION,
    VOICE_SCRIPT_HISTORY_OWNED_SIGNALS, VOICE_SCRIPT_HISTORY_PUBLIC_PROOF_SHA, VOICE_SCRIPT_HISTORY_RECORD_COUNT,
    VOICE_SCRIPT_HISTORY_SCHEMA, VOICE_SCRIPT_HISTORY_TREE_SHA, apply_voice_script_history_historical, parse_pinned_voice_script_history_fixture,
)
from tests.helpers.voice_speed_preset_display_historical import apply_voice_speed_preset_display_historical as _apply_c06_historical, verify_voice_speed_preset_physical_source as _verify_c06_physical_source
from tests.helpers.step6_closure_historical import apply_step6_closure_historical as _apply_step6_historical

FIXTURE_PATH = REPO_ROOT / "tests" / "fixtures" / "voice-script-history-panel-source.json"
HELPER_PATH = REPO_ROOT / "tests" / "helpers" / "voice_script_history_historical.py"
TEST_PATH = Path(__file__).resolve()
ALL_SLOTS = tuple((f, pos, r) for f, order in VOICE_SCRIPT_HISTORY_CANONICAL_ORDER.items() for pos, r in enumerate(order))
DEFAULT_SEP = "\n/* sep $& $1 $$ $' $` ` */\n"
DEFAULT_PREFIX = "/* head */\r\n$& $1\n"
DEFAULT_SUFFIX = "\n$$ $' $` `tail`\r\n"


class _StrSub(str):
    """Non-primitive str subclass for strict primitive string type checks."""


def _sha256(data: bytes | str) -> str:
    return hashlib.sha256(data.encode("utf-8", errors="strict") if isinstance(data, str) else data).hexdigest()

def _to_crlf(text: str) -> str:
    return text.replace("\n", "\r\n")

def _to_lf(text: str) -> str:
    return text.replace("\r\n", "\n")

def _read_utf8_preserve_eol(path: Path) -> str:
    """Read raw bytes and decode strict UTF-8 without universal newline translation."""
    return path.read_bytes().decode("utf-8", errors="strict")

def _load_parsed() -> MappingProxyType[str, object]:
    return parse_pinned_voice_script_history_fixture(_read_utf8_preserve_eol(FIXTURE_PATH))

def _assert_fail_error(exc_type: type[Exception], fn, *args) -> None:
    """Assert fn(*args) raises the exact exception class with a FAIL: prefix."""
    with pytest.raises(exc_type) as exc_info:
        fn(*args)
    assert type(exc_info.value) is exc_type and str(exc_info.value).startswith(VOICE_SCRIPT_HISTORY_FAILURE_PREFIX)

def _assert_deep_immutable(value: object) -> None:
    """Verify nested fixture metadata and records contain only immutable objects."""
    if isinstance(value, MappingProxyType):
        for item in value.values():
            _assert_deep_immutable(item)
    elif isinstance(value, tuple):
        for item in value:
            _assert_deep_immutable(item)
    else:
        assert value is None or isinstance(value, (str, int, bytes)), f"mutable container: {type(value).__name__}"

def _build_bundle(records, *, use_crlf=False, sep=DEFAULT_SEP, prefix=DEFAULT_PREFIX, suffix=DEFAULT_SUFFIX, omit_pos=-1, dup_pos=-1, mutate_pos=-1, mutate_fn=None, eol_overrides=None, use_old=False) -> str:
    """Build synthetic per-file source bundles with controllable EOLs and mutations."""
    chunks: list[str] = []
    for idx, rec in enumerate(records):
        if idx == omit_pos:
            continue
        text = rec["old"] if use_old else rec["new"]
        if eol_overrides[idx] if (eol_overrides is not None and idx in eol_overrides) else use_crlf:
            text = _to_crlf(text)
        if idx == mutate_pos and mutate_fn is not None:
            text = mutate_fn(text)
        chunks.append(text)
        if idx == dup_pos:
            chunks.append(text)
    return prefix + sep.join(chunks) + suffix


def test_py1_fixture_sha_envelope_pins_27_records_and_immutability() -> None:
    """Verify immutable fixture SHA, envelope key order, file pins, 27 records, and read-only return."""
    raw_bytes = FIXTURE_PATH.read_bytes()
    assert b"\r" not in raw_bytes and _sha256(raw_bytes) == VOICE_SCRIPT_HISTORY_FIXTURE_SHA256
    parsed = parse_pinned_voice_script_history_fixture(raw_bytes.decode("utf-8", errors="strict"))
    assert list(parsed.keys())[:7] == ["schema", "base_sha", "public_source_proof_sha", "base_and_public_tree", "normalization", "files", "replacements"]
    expected_meta = (("schema", VOICE_SCRIPT_HISTORY_SCHEMA), ("base_sha", VOICE_SCRIPT_HISTORY_BASE_SHA), ("public_source_proof_sha", VOICE_SCRIPT_HISTORY_PUBLIC_PROOF_SHA), ("base_and_public_tree", VOICE_SCRIPT_HISTORY_TREE_SHA), ("normalization", VOICE_SCRIPT_HISTORY_NORMALIZATION), ("files", VOICE_SCRIPT_HISTORY_FILE_PINS))
    assert all(parsed[k] == v for k, v in expected_meta) and len(parsed["replacements"]) == VOICE_SCRIPT_HISTORY_RECORD_COUNT  # type: ignore[arg-type]
    for file_path, order in VOICE_SCRIPT_HISTORY_CANONICAL_ORDER.items():
        assert parsed["by_file"][file_path] == tuple(parsed["replacements"][idx] for idx in order)  # type: ignore[index]
    assert sorted(idx for _, _, idx in ALL_SLOTS) == list(range(VOICE_SCRIPT_HISTORY_RECORD_COUNT))
    for rec in parsed["replacements"]:  # type: ignore[attr-defined]
        assert type(rec["count"]) is int and rec["count"] == 1 and "\r" not in rec["new"] and "\r" not in rec["old"]
        assert not rec["new"].endswith("\n") and not rec["old"].endswith("\n") and rec["new"] != rec["old"]
    assert "\n" not in parsed["replacements"][4]["new"] and "\n" in parsed["replacements"][4]["old"]  # type: ignore[index]
    for target in (parsed, VOICE_SCRIPT_HISTORY_FILE_PINS, VOICE_SCRIPT_HISTORY_CANONICAL_ORDER, VOICE_SCRIPT_HISTORY_OWNED_SIGNALS):
        _assert_deep_immutable(target)
    with pytest.raises(TypeError):
        parsed["replacements"][0]["new"] = "tamper"  # type: ignore[index]
    with pytest.raises(TypeError):
        parsed["schema"] = "tamper"  # type: ignore[index]
    with pytest.raises(TypeError):
        VOICE_SCRIPT_HISTORY_CANONICAL_ORDER["x"] = (0,)  # type: ignore[index]
    with pytest.raises(AttributeError):
        VOICE_SCRIPT_HISTORY_OWNED_SIGNALS.append("x")  # type: ignore[attr-defined]


def test_py2_pin_all_three_physical_candidate_hashes_before_leaf() -> None:
    """Pin all 3 actual physical candidate file LF SHA-256 hashes before invoking the leaf."""
    for pin in VOICE_SCRIPT_HISTORY_FILE_PINS:
        raw = _verify_c06_physical_source(_apply_step6_historical(_read_utf8_preserve_eol(REPO_ROOT / pin["file"]), pin["file"]), pin["file"])
        assert _sha256(_to_lf(_apply_c06_historical(raw, pin["file"]))) == pin["candidate_sha256_lf"], f"candidate hash mismatch for {pin['file']}"


@pytest.mark.parametrize("pin", VOICE_SCRIPT_HISTORY_FILE_PINS, ids=[p["file"] for p in VOICE_SCRIPT_HISTORY_FILE_PINS])
def test_py2_py3_physical_and_crlf_inversion_matches_real_git_base(pin: MappingProxyType[str, str]) -> None:
    """Verify physical candidate pin, real Git C0B3 BASE equality, CRLF parity, and idempotence."""
    physical = _apply_c06_historical(_verify_c06_physical_source(_apply_step6_historical(_read_utf8_preserve_eol(REPO_ROOT / pin["file"]), pin["file"]), pin["file"]), pin["file"])
    physical_lf = _to_lf(physical)
    assert _sha256(physical_lf) == pin["candidate_sha256_lf"]
    git_base_bytes = subprocess.check_output(["git", "show", f"{VOICE_SCRIPT_HISTORY_BASE_SHA}:{pin['file']}"], cwd=REPO_ROOT)
    assert _sha256(git_base_bytes) == pin["base_sha256_lf"]
    git_base = git_base_bytes.decode("utf-8", errors="strict")
    inverted = apply_voice_script_history_historical(physical, pin["file"])
    assert _sha256(_to_lf(inverted)) == pin["base_sha256_lf"] and _to_lf(inverted) == git_base
    if "\r" not in physical:
        assert inverted == git_base
    assert apply_voice_script_history_historical(inverted, pin["file"]) == inverted and apply_voice_script_history_historical(git_base, pin["file"]) == git_base
    crlf_inverted = apply_voice_script_history_historical(_to_crlf(physical_lf), pin["file"])
    assert crlf_inverted == _to_crlf(git_base) and apply_voice_script_history_historical(crlf_inverted, pin["file"]) == crlf_inverted


@pytest.mark.parametrize("pin", VOICE_SCRIPT_HISTORY_FILE_PINS, ids=[p["file"] for p in VOICE_SCRIPT_HISTORY_FILE_PINS])
def test_py3_synthetic_canonical_bundle_preserves_outer_mixed_eol_and_dollar_tokens(pin: MappingProxyType[str, str]) -> None:
    """Verify synthetic canonical LF/CRLF bundles preserve outer mixed EOL and literal $ tokens."""
    records = _load_parsed()["by_file"][pin["file"]]  # type: ignore[index]
    for use_crlf in (False, True):
        src, expected = _build_bundle(records, use_crlf=use_crlf), _build_bundle(records, use_crlf=use_crlf, use_old=True)
        actual = apply_voice_script_history_historical(src, pin["file"])
        assert actual == expected and apply_voice_script_history_historical(actual, pin["file"]) == expected


def test_py3_record4_line_free_eol_inheritance_and_valid_outer_crlf() -> None:
    """Verify line-free record 4 inherits uniform LF/CRLF and preserves valid outer CRLF after record 4."""
    records = _load_parsed()["by_file"]["static/portal/portal.js"]  # type: ignore[index]
    rec4 = records[3]
    rec4_lf = apply_voice_script_history_historical(_build_bundle(records, use_crlf=False, prefix="", sep="\n", suffix=""), "static/portal/portal.js")
    assert "\r" not in rec4_lf and rec4["old"] in rec4_lf
    rec4_crlf = apply_voice_script_history_historical(_build_bundle(records, use_crlf=True, prefix="", sep="\r\n", suffix=""), "static/portal/portal.js")
    assert "\n" not in rec4_crlf.replace("\r\n", "") and _to_crlf(rec4["old"]) in rec4_crlf
    mixed = _build_bundle(records).replace(rec4["new"] + "\n", rec4["new"] + "\r\n", 1)
    expected_mixed = _build_bundle(records, use_old=True).replace(rec4["old"] + "\n", rec4["old"] + "\r\n", 1)
    assert apply_voice_script_history_historical(mixed, "static/portal/portal.js") == expected_mixed


def test_py3_py4_record4_old_containment_identity_and_overlap_rejections() -> None:
    """Verify intact record4.OLD stays identity while bare NEW, bad OLD, signals, and candidate+OLD fail."""
    portal = _load_parsed()["by_file"]["static/portal/portal.js"]  # type: ignore[index]
    rec4 = portal[3]
    old_lf, old_crlf = rec4["old"], _to_crlf(rec4["old"])
    for ctx in (old_lf, old_crlf, f"/* h */\r\n$& $1\n{old_lf}\n$$ $' $` `t`\r\n", f"/* h */\n$& $1\r\n{old_crlf}\r\n$$ $' $` `t`\n"):
        assert apply_voice_script_history_historical(ctx, "static/portal/portal.js") == ctx
    bad_cases = (
        rec4["new"], f"const a = 1;\n{rec4['new']}\n", f"{old_lf}\n{rec4['new']}", f"{rec4['new']}\n{old_lf}", f"{old_crlf}\r\n{rec4['new']}",
        f"{old_lf[:-1]}?", old_lf[:-3], old_lf.replace("\n", "\r", 1), old_lf.replace("\n", "\r\r\n", 1), f"{old_lf}\r", f"{old_lf}\rX",
        f"{old_lf}\n// voiceScriptHistory\n", f'{old_crlf}\r\nconst k = "script.history.view";\r\n', f"{_build_bundle(portal)}\n{old_lf}",
        f"{old_crlf}\r\n{_build_bundle(portal, use_crlf=True)}", _build_bundle(portal, mutate_pos=3, mutate_fn=lambda _: old_lf),
    )
    for bad in bad_cases:
        _assert_fail_error(ValueError, apply_voice_script_history_historical, bad, "static/portal/portal.js")


@pytest.mark.parametrize("file_path,pos,rec_idx", ALL_SLOTS, ids=[f"rec{r:02d}-{f}" for f, _, r in ALL_SLOTS])
def test_py4_rejects_missing_or_partial_record(file_path: str, pos: int, rec_idx: int) -> None:
    """Reject missing or partial record across all 27 fixture slots."""
    records = _load_parsed()["by_file"][file_path]  # type: ignore[index]
    bad = records[0]["new"].replace('    ,["script.history.region","Các phiên bản đã lưu","Saved versions","已保存的版本"]\n', "") if rec_idx == 0 else _build_bundle(records, omit_pos=pos)
    assert rec_idx != 0 or bad != records[0]["new"]
    _assert_fail_error(ValueError, apply_voice_script_history_historical, bad, file_path)


@pytest.mark.parametrize("file_path,pos,rec_idx", ALL_SLOTS, ids=[f"rec{r:02d}-{f}" for f, _, r in ALL_SLOTS])
def test_py4_rejects_duplicated_changed_or_truncated_record(file_path: str, pos: int, rec_idx: int) -> None:
    """Reject duplicated, mutated, or truncated record across all 27 fixture slots."""
    records = _load_parsed()["by_file"][file_path]  # type: ignore[index]
    for bad in (_build_bundle(records, dup_pos=pos), _build_bundle(records, mutate_pos=pos, mutate_fn=lambda t: f"{t[:-1]}?"), _build_bundle(records, mutate_pos=pos, mutate_fn=lambda t: t[:-3])):
        _assert_fail_error(ValueError, apply_voice_script_history_historical, bad, file_path)


@pytest.mark.parametrize("file_path,pos", [("static/portal/portal-i18n.js", 0), ("static/portal/portal.js", 0), ("static/portal/integration.js", 13)])
def test_py4_rejects_within_record_bad_eol(file_path: str, pos: int) -> None:
    """Reject mixed LF/CRLF, lone CR, and doubled CR within owned multiline blocks."""
    records = _load_parsed()["by_file"][file_path]  # type: ignore[index]
    for bad_eol in ("\r\n", "\r", "\r\r\n"):
        _assert_fail_error(ValueError, apply_voice_script_history_historical, _build_bundle(records, mutate_pos=pos, mutate_fn=lambda t, e=bad_eol: t.replace("\n", e, 1)), file_path)


def test_py4_rejects_across_record_mixed_eol_record4_boundary_cr_and_reorder() -> None:
    """Reject across-record mixed EOL, true unpaired CR (CR+non-LF/EOF/doubled), and reorderings."""
    parsed = _load_parsed()
    portal, integ = parsed["by_file"]["static/portal/portal.js"], parsed["by_file"]["static/portal/integration.js"]  # type: ignore[index]
    _assert_fail_error(ValueError, apply_voice_script_history_historical, _build_bundle(portal, eol_overrides={0: True}), "static/portal/portal.js")
    _assert_fail_error(ValueError, apply_voice_script_history_historical, _build_bundle(integ, eol_overrides={0: True}), "static/portal/integration.js")
    for fn in (lambda t: f"\r{t}", lambda t: f"{t}\rX", lambda t: f"{t}\r\t", lambda t: f"{t}\r\r\n"):
        _assert_fail_error(ValueError, apply_voice_script_history_historical, _build_bundle(portal, mutate_pos=3, mutate_fn=fn), "static/portal/portal.js")
    for bad_records, file_path in (([portal[0], portal[2], portal[1], *portal[3:]], "static/portal/portal.js"), (parsed["replacements"][8:27], "static/portal/integration.js"), ([integ[0], integ[2], integ[1], *integ[3:]], "static/portal/integration.js")):
        _assert_fail_error(ValueError, apply_voice_script_history_historical, _build_bundle(bad_records), file_path)


def test_py4_owned_signal_guard_rejects_pre_and_post_inversion_residuals() -> None:
    """Reject finite owned signals appearing without a complete bundle or after inversion."""
    parsed = _load_parsed()
    altered = (
        "function normalizeVoiceScriptHistoryAlt() {}", "function loadVoiceScriptHistoryV2() {}", 'const state = { voiceScriptHistory: { state: "ready" } };',
        "let voiceScriptHistoryRequestEpoch = 1;", 'const label = "script.history.custom";', 'const key = "script.history.view";',
        '<button data-portal-action="voice-script-history">v</button>', 'if (action === "voice-script-history-page") {}',
    )
    for pin in VOICE_SCRIPT_HISTORY_FILE_PINS:
        records = parsed["by_file"][pin["file"]]  # type: ignore[index]
        for sig in altered:
            _assert_fail_error(ValueError, apply_voice_script_history_historical, f"const a = 1;\n{sig}\n", pin["file"])
        for sig in (altered[0], altered[2], altered[4]):
            _assert_fail_error(ValueError, apply_voice_script_history_historical, f"{_build_bundle(records)}\n// {sig}\n", pin["file"])
    _assert_fail_error(ValueError, apply_voice_script_history_historical, _build_bundle(parsed["by_file"]["static/portal/portal.js"]), "static/portal/integration.js")  # type: ignore[index]


def test_py5_strict_primitive_types_and_foreign_empty_unrelated_identity() -> None:
    """Verify strict primitive str checks and identity return for foreign/empty/unrelated/cross-file."""
    parsed = _load_parsed()
    for bad in (None, 123, True, {}, [], _StrSub(""), _StrSub("static/portal/portal.js"), b"x"):
        _assert_fail_error(TypeError, apply_voice_script_history_historical, bad, "static/portal/portal.js")
        _assert_fail_error(TypeError, apply_voice_script_history_historical, bad, "static/portal/foreign.js")
        _assert_fail_error(TypeError, apply_voice_script_history_historical, "", bad)
        _assert_fail_error(TypeError, apply_voice_script_history_historical, "x", bad)
    foreign_paths = ("static/portal/portal-auth.js", "copyfast_pages.py", "./static/portal/portal.js", "static/portal/../portal/portal.js", "static/portal/Portal.js", "static\\portal\\portal.js", " static/portal/portal.js", "static/portal/portal.js ", "__proto__", "constructor", "toString", "hasOwnProperty")
    sample = f"{_build_bundle(parsed['by_file']['static/portal/portal.js'])}\r\nvoiceScriptHistory\n"  # type: ignore[index]
    with patch("builtins.open", side_effect=FileNotFoundError("fixture read forbidden for foreign/empty")):
        for fp in foreign_paths:
            assert apply_voice_script_history_historical(sample, fp) == sample
        for pin in VOICE_SCRIPT_HISTORY_FILE_PINS:
            assert apply_voice_script_history_historical("", pin["file"]) == ""
    unrelated = "const portalVoice = 'portal-voice-script-history voice-script-restore-version script.action.restoreVersion detail.sections.history';\r\nconst x = 1;\n"
    for pin in VOICE_SCRIPT_HISTORY_FILE_PINS:
        assert apply_voice_script_history_historical(unrelated, pin["file"]) == unrelated
        for other in VOICE_SCRIPT_HISTORY_FILE_PINS:
            if other["file"] != pin["file"]:
                other_old = _build_bundle(parsed["by_file"][other["file"]], use_old=True)  # type: ignore[index]
                assert apply_voice_script_history_historical(other_old, pin["file"]) == other_old


def test_py1_py5_rejects_fixture_tamper_caller_hash_and_checks_source_scope() -> None:
    """Reject tampered/missing/CRLF/extra-byte/BOM fixture, caller hashes, and verify imports/line limits."""
    raw_bytes = FIXTURE_PATH.read_bytes()
    raw_text = raw_bytes.decode("utf-8", errors="strict")
    for bad in (None, 42, True, {}, [], _StrSub(raw_text), raw_bytes):
        _assert_fail_error(TypeError, parse_pinned_voice_script_history_fixture, bad)
    assert list(inspect.signature(parse_pinned_voice_script_history_fixture).parameters) == ["raw"]
    for bad_text in (_to_crlf(raw_text), f"{raw_text}\n", f"{raw_text} ", f"\ufeff{raw_text}", f"{raw_text[:-2]}x}}", "{}"):
        _assert_fail_error(ValueError, parse_pinned_voice_script_history_fixture, bad_text)
        with pytest.raises(TypeError):
            parse_pinned_voice_script_history_fixture(bad_text, _sha256(bad_text))  # type: ignore[call-arg]
    assert apply_voice_script_history_historical("unrelated", "static/portal/portal.js") == "unrelated"
    orig_open = builtins.open
    def missing_fixture() -> bytes:
        raise FileNotFoundError("ENOENT")
    for produce in (missing_fixture, lambda: _to_crlf(raw_text).encode("utf-8"), lambda: raw_bytes + b"\n", lambda: f"{raw_text[:-2]}x}}".encode("utf-8"), lambda: b"\xef\xbb\xbf" + raw_bytes):
        def fake_open(*args, _produce=produce, **kwargs):
            target = args[0] if args else kwargs.get("file", "")
            if str(target).replace("\\", "/").endswith("tests/fixtures/voice-script-history-panel-source.json"):
                return io.BytesIO(_produce())
            return orig_open(*args, **kwargs)
        with patch("builtins.open", side_effect=fake_open):
            _assert_fail_error(ValueError, apply_voice_script_history_historical, "unrelated", "static/portal/portal.js")
    helper_allowed = {"__future__", "dataclasses", "hashlib", "json", "pathlib", "re", "types", "tests.helpers.voice_speed_preset_display_historical", "tests.helpers.step6_closure_historical"}
    test_allowed = {"__future__", "ast", "builtins", "hashlib", "inspect", "io", "pathlib", "subprocess", "sys", "types", "unittest.mock", "pytest", "tests.helpers.voice_script_history_historical", "tests.helpers.voice_speed_preset_display_historical", "tests.helpers.step6_closure_historical"}
    for file_path, allowed in ((HELPER_PATH, helper_allowed), (TEST_PATH, test_allowed)):
        src = _read_utf8_preserve_eol(file_path)
        assert len(_to_lf(src).split("\n")) <= 300 and len(src.splitlines()) <= 300, f"{file_path} exceeds 300 lines"
        tree = ast.parse(src, filename=str(file_path))
        for node in ast.walk(tree):
            if isinstance(node, ast.Import):
                assert all(alias.name in allowed for alias in node.names)
            elif isinstance(node, ast.ImportFrom):
                assert node.level == 0 and node.module in allowed
            elif isinstance(node, ast.Name):
                assert node.id not in {"__import__", "eval", "exec"}
            elif isinstance(node, ast.Attribute):
                assert node.attr not in {"skip", "skipif", "xfail", "import_module"}
