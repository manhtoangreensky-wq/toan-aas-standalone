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

from tests.helpers.step6_closure_historical import apply_step6_closure_historical as _apply_step6
from tests.helpers.voice_speed_preset_display_historical import (
    VOICE_SPEED_PRESET_BASE_SHA, VOICE_SPEED_PRESET_BASE_TREE, VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS, VOICE_SPEED_PRESET_CANONICAL_ORDER,
    VOICE_SPEED_PRESET_FAILURE_PREFIX, VOICE_SPEED_PRESET_FIXTURE_SHA256, VOICE_SPEED_PRESET_NORMALIZATION, VOICE_SPEED_PRESET_OWNED_SIGNALS,
    VOICE_SPEED_PRESET_RECORD_COUNT, VOICE_SPEED_PRESET_SCHEMA, apply_voice_speed_preset_display_historical,
    parse_pinned_voice_speed_preset_fixture, verify_voice_speed_preset_physical_source,
)

FIXTURE_PATH = REPO_ROOT / "tests" / "fixtures" / "voice-speed-preset-display-source.json"
HELPER_PATH = REPO_ROOT / "tests" / "helpers" / "voice_speed_preset_display_historical.py"
TEST_PATH = Path(__file__).resolve()
C04_HELPER_PATH = REPO_ROOT / "tests" / "helpers" / "voice_script_history_historical.py"
C04_TEST_PATH = REPO_ROOT / "tests" / "test_voice_script_history_historical.py"
ALL_SLOTS = tuple((f, pos, r) for f, order in VOICE_SPEED_PRESET_CANONICAL_ORDER.items() for pos, r in enumerate(order))
DEFAULT_SEP, DEFAULT_PREFIX, DEFAULT_SUFFIX = "\n/* sep $& $1 $$ $' $` ` */\n", "/* head */\r\n$& $1\n", "\n$$ $' $` `tail`\r\n"


class _StrSub(str):
    """Non-primitive str subclass for strict primitive string type checks."""

def _sha256(data: bytes | str) -> str:
    return hashlib.sha256(data.encode("utf-8", errors="strict") if isinstance(data, str) else data).hexdigest()

def _to_crlf(text: str) -> str:
    return text.replace("\n", "\r\n")

def _to_lf(text: str) -> str:
    return text.replace("\r\n", "\n")

def _read_utf8_preserve_eol(path: Path) -> str:
    return path.read_bytes().decode("utf-8", errors="strict")

def _load_parsed() -> MappingProxyType[str, object]:
    return parse_pinned_voice_speed_preset_fixture(_read_utf8_preserve_eol(FIXTURE_PATH))

def _assert_fail(exc_type: type[Exception], fn, *args) -> None:
    with pytest.raises(exc_type) as exc_info:
        fn(*args)
    assert type(exc_info.value) is exc_type and str(exc_info.value).startswith(VOICE_SPEED_PRESET_FAILURE_PREFIX)

def _assert_deep_immutable(value: object) -> None:
    if isinstance(value, (MappingProxyType, tuple)):
        for item in (value.values() if isinstance(value, MappingProxyType) else value):
            _assert_deep_immutable(item)
    else:
        assert value is None or isinstance(value, (str, int, bytes)), f"mutable container: {type(value).__name__}"

def _build_bundle(records, *, use_crlf=False, sep=DEFAULT_SEP, prefix=DEFAULT_PREFIX, suffix=DEFAULT_SUFFIX, omit_pos=-1, dup_pos=-1, mutate_pos=-1, mutate_fn=None, eol_overrides=None, use_old=False) -> str:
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

def _mutate_eol_at(text: str, bad_eol: str, *, last: bool = False) -> str:
    if not last:
        return text.replace("\n", bad_eol, 1)
    idx = text.rfind("\n")
    return f"{text[:idx]}{bad_eol}{text[idx + 1:]}"

def test_h01_fixture_raw_sha_envelope_four_records_and_immutability() -> None:
    """H01: verify fixture raw SHA, key order, 4 records, terminal LF parity, and immutability."""
    raw_bytes = FIXTURE_PATH.read_bytes()
    assert b"\r" not in raw_bytes and _sha256(raw_bytes) == VOICE_SPEED_PRESET_FIXTURE_SHA256
    parsed = parse_pinned_voice_speed_preset_fixture(raw_bytes.decode("utf-8", errors="strict"))
    assert list(parsed.keys())[:6] == ["schema", "base_sha", "base_tree", "normalization", "files", "replacements"]
    expected = (("schema", VOICE_SPEED_PRESET_SCHEMA), ("base_sha", VOICE_SPEED_PRESET_BASE_SHA), ("base_tree", VOICE_SPEED_PRESET_BASE_TREE), ("normalization", VOICE_SPEED_PRESET_NORMALIZATION), ("files", VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS))
    assert all(parsed[k] == v for k, v in expected) and len(parsed["replacements"]) == VOICE_SPEED_PRESET_RECORD_COUNT  # type: ignore[arg-type]
    for fp, order in VOICE_SPEED_PRESET_CANONICAL_ORDER.items():
        assert parsed["by_file"][fp] == tuple(parsed["replacements"][idx] for idx in order)  # type: ignore[index]
    assert sorted(idx for _, _, idx in ALL_SLOTS) == list(range(VOICE_SPEED_PRESET_RECORD_COUNT))
    for rec in parsed["replacements"]:  # type: ignore[attr-defined]
        assert type(rec["count"]) is int and rec["count"] == 1 and "\r" not in rec["new"] and "\r" not in rec["old"]
        assert rec["new"] != rec["old"] and "\n" in rec["new"] and rec["new"].endswith("\n") == rec["old"].endswith("\n")
    for target in (parsed, VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS, VOICE_SPEED_PRESET_CANONICAL_ORDER, VOICE_SPEED_PRESET_OWNED_SIGNALS):
        _assert_deep_immutable(target)
    with pytest.raises(TypeError):
        parsed["replacements"][0]["new"] = "tamper"  # type: ignore[index]
    with pytest.raises(TypeError):
        VOICE_SPEED_PRESET_CANONICAL_ORDER["x"] = (0,)  # type: ignore[index]

def test_h02_physical_candidate_verified_before_inverse_matches_real_git_base() -> None:
    """H02: read real physical files, verify candidate SHA before inverse, and match Git95 BASE."""
    for pin in VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS:
        physical = _apply_step6(_read_utf8_preserve_eol(REPO_ROOT / pin["file"]), pin["file"])
        verified = verify_voice_speed_preset_physical_source(physical, pin["file"])
        assert verified == physical and _sha256(_to_lf(verified)) == pin["candidate_sha256_lf"]
        git_base_bytes = subprocess.check_output(["git", "show", f"{VOICE_SPEED_PRESET_BASE_SHA}:{pin['file']}"], cwd=REPO_ROOT)
        assert _sha256(git_base_bytes) == pin["base_sha256_lf"]
        git_base = git_base_bytes.decode("utf-8", errors="strict")
        inverted = apply_voice_speed_preset_display_historical(verified, pin["file"])
        assert _sha256(_to_lf(inverted)) == pin["base_sha256_lf"] and _to_lf(inverted) == git_base
        assert ("\r" in physical or inverted == git_base) and apply_voice_speed_preset_display_historical(inverted, pin["file"]) == inverted and apply_voice_speed_preset_display_historical(git_base, pin["file"]) == git_base
        crlf_cand = _to_crlf(_to_lf(physical))
        assert verify_voice_speed_preset_physical_source(crlf_cand, pin["file"]) == crlf_cand and apply_voice_speed_preset_display_historical(crlf_cand, pin["file"]) == _to_crlf(git_base)

def test_h03_physical_verifier_rejects_git_base_and_one_byte_mutations() -> None:
    """H03: physical verifier rejects Git95 BASE, empty known input, and one-byte/EOL mutations."""
    for pin in VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS:
        physical_lf = _to_lf(_apply_step6(_read_utf8_preserve_eol(REPO_ROOT / pin["file"]), pin["file"]))
        git_base = subprocess.check_output(["git", "show", f"{VOICE_SPEED_PRESET_BASE_SHA}:{pin['file']}"], cwd=REPO_ROOT).decode("utf-8", errors="strict")
        mid = len(physical_lf) // 2
        flipped = physical_lf[:mid] + ("!" if physical_lf[mid] != "!" else "?") + physical_lf[mid + 1 :]
        for bad in (git_base, _to_crlf(git_base), "", physical_lf[:-1], f" {physical_lf}", f"{physical_lf} ", flipped, physical_lf.replace("\n", "\r\n", 1), physical_lf.replace("\n", "\r", 1), physical_lf.replace("\n", "\r\r\n", 1)):
            _assert_fail(ValueError, verify_voice_speed_preset_physical_source, bad, pin["file"])
    with patch("builtins.open", side_effect=FileNotFoundError("unknown file should not read fixture")):
        assert verify_voice_speed_preset_physical_source("/* integration */", "static/portal/integration.js") == "/* integration */"

def test_h04_strict_primitive_types_on_both_exports() -> None:
    """H04: enforce strict primitive str checks on both parameters of both exports."""
    for fn in (apply_voice_speed_preset_display_historical, verify_voice_speed_preset_physical_source):
        for bad in (None, 123, True, {}, [], _StrSub(""), _StrSub("static/portal/portal.js"), b"x"):
            for ok in ("static/portal/portal.js", "static/portal/foreign.js"):
                _assert_fail(TypeError, fn, bad, ok)
            for ok_src in ("", "x"):
                _assert_fail(TypeError, fn, ok_src, bad)

def test_h05_foreign_empty_unrelated_and_old_synthetic_identity() -> None:
    """H05: preserve foreign/empty without fixture read and unrelated/OLD C04/C06 inputs."""
    parsed = _load_parsed()
    foreign_paths = ("static/portal/integration.js", "static/portal/portal-auth.js", "copyfast_pages.py", "./static/portal/portal.js", "static/portal/../portal/portal.js", "static/portal/Portal.js", "static\\portal\\portal.js", " static/portal/portal.js", "static/portal/portal.js ", "__proto__", "constructor", "toString")
    sample = f"{_build_bundle(parsed['by_file']['static/portal/portal.js'])}\r\npresetCustomLabelKey\n"  # type: ignore[index]
    with patch("builtins.open", side_effect=FileNotFoundError("fixture read forbidden for foreign/empty")):
        for fp in foreign_paths:
            assert apply_voice_speed_preset_display_historical(sample, fp) == sample and verify_voice_speed_preset_physical_source(sample, fp) == sample
        for pin in VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS:
            assert apply_voice_speed_preset_display_historical("", pin["file"]) == ""
    unrelated = "const k = 'voiceUi.field.speed.presetLabel';\r\n/* data-portal-field-preset presetAriaLabelKey */\n"
    for pin in VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS:
        old_same = _build_bundle(parsed["by_file"][pin["file"]], use_old=True)  # type: ignore[index]
        assert apply_voice_speed_preset_display_historical(unrelated, pin["file"]) == unrelated and apply_voice_speed_preset_display_historical(old_same, pin["file"]) == old_same

def test_h06_preserves_foreign_prefix_suffix_and_dollar_literals() -> None:
    """H06: preserve foreign prefix/suffix, outer mixed EOLs, and literal $ replacement tokens."""
    parsed = _load_parsed()
    for pin in VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS:
        records = parsed["by_file"][pin["file"]]  # type: ignore[index]
        for use_crlf in (False, True):
            assert apply_voice_speed_preset_display_historical(_build_bundle(records, use_crlf=use_crlf), pin["file"]) == _build_bundle(records, use_crlf=use_crlf, use_old=True)

def test_h07_lf_crlf_inversion_and_idempotence_both_files() -> None:
    """H07: verify uniform LF/CRLF inversion, valid outer CRLF after terminal-LF records, and idempotence."""
    parsed = _load_parsed()
    for pin in VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS:
        records = parsed["by_file"][pin["file"]]  # type: ignore[index]
        for use_crlf in (False, True):
            sep = "\r\n" if use_crlf else "\n"
            src = _build_bundle(records, use_crlf=use_crlf, prefix="", sep=sep, suffix="")
            expected = _build_bundle(records, use_crlf=use_crlf, prefix="", sep=sep, suffix="", use_old=True)
            out = apply_voice_speed_preset_display_historical(src, pin["file"])
            assert out == expected and apply_voice_speed_preset_display_historical(out, pin["file"]) == expected
        outer_crlf = _build_bundle(records, use_crlf=False, prefix="", sep="\n", suffix="") + "\r\n/* outer */\n"
        expected_outer = _build_bundle(records, use_crlf=False, prefix="", sep="\n", suffix="", use_old=True) + "\r\n/* outer */\n"
        assert apply_voice_speed_preset_display_historical(outer_crlf, pin["file"]) == expected_outer

def test_h08_rejects_missing_or_partial_record_all_4_slots() -> None:
    """H08: reject missing or partial records across all 4 slots including single i18n row omission."""
    parsed = _load_parsed()
    for file_path, pos, rec_idx in ALL_SLOTS:
        records = parsed["by_file"][file_path]  # type: ignore[index]
        if rec_idx == 3:
            lines = records[0]["new"].splitlines(keepends=True)
            for marker in ("field.speed.presetCustomLabel", "field.speed.presetInvalidLabel"):
                bad = "".join(line for line in lines if marker not in line)
                assert bad != records[0]["new"] and sum(marker in line for line in lines) == 1
                _assert_fail(ValueError, apply_voice_speed_preset_display_historical, bad, file_path)
        else:
            _assert_fail(ValueError, apply_voice_speed_preset_display_historical, _build_bundle(records, omit_pos=pos), file_path)
            _assert_fail(ValueError, apply_voice_speed_preset_display_historical, _build_bundle(records, mutate_pos=pos, mutate_fn=lambda t: t[len(t) // 2 :]), file_path)

def test_h09_rejects_duplicated_record_including_extra_outside_complete_bundle() -> None:
    """H09: reject duplicated record inside bundle and extra postimage outside a complete bundle."""
    parsed = _load_parsed()
    for file_path, pos, _ in ALL_SLOTS:
        records = parsed["by_file"][file_path]  # type: ignore[index]
        _assert_fail(ValueError, apply_voice_speed_preset_display_historical, _build_bundle(records, dup_pos=pos), file_path)
        _assert_fail(ValueError, apply_voice_speed_preset_display_historical, f"{_build_bundle(records)}\n{records[pos]['new']}", file_path)

def test_h10_rejects_changed_or_truncated_record_all_4_slots() -> None:
    """H10: reject changed or truncated postimages across all 4 fixture slots."""
    parsed = _load_parsed()
    for file_path, pos, _ in ALL_SLOTS:
        records = parsed["by_file"][file_path]  # type: ignore[index]
        for fn in (lambda t: f"{t[:-2]}?\n" if t.endswith("\n") else f"{t[:-1]}?", lambda t: f"{t[:-1]}?", lambda t: t[:-3]):
            _assert_fail(ValueError, apply_voice_speed_preset_display_historical, _build_bundle(records, mutate_pos=pos, mutate_fn=fn), file_path)

def test_h11_rejects_mixed_lone_doubled_cr_within_owned_multiline() -> None:
    """H11: reject mixed LF/CRLF, lone CR, doubled CR, and boundary CR inside/around owned blocks."""
    parsed = _load_parsed()
    for file_path, pos, _ in ALL_SLOTS:
        records = parsed["by_file"][file_path]  # type: ignore[index]
        for bad_eol in ("\r\n", "\r", "\r\r\n"):
            _assert_fail(ValueError, apply_voice_speed_preset_display_historical, _build_bundle(records, mutate_pos=pos, mutate_fn=lambda t, e=bad_eol: _mutate_eol_at(t, e)), file_path)
            if records[pos]["new"].endswith("\n"):
                _assert_fail(ValueError, apply_voice_speed_preset_display_historical, _build_bundle(records, mutate_pos=pos, mutate_fn=lambda t, e=bad_eol: _mutate_eol_at(t, e, last=True)), file_path)
        for bfn in (lambda t: f"\r{t}", lambda t: f"{t}\rX", lambda t: f"{t}\r\t", lambda t: f"{t}\r\r\n"):
            _assert_fail(ValueError, apply_voice_speed_preset_display_historical, _build_bundle(records, mutate_pos=pos, mutate_fn=bfn), file_path)

def test_h12_rejects_mixed_eol_across_portal_records_and_preserves_outer_mixed_eol() -> None:
    """H12: reject mixed EOL across portal records while keeping valid outer mixed EOL."""
    portal = _load_parsed()["by_file"]["static/portal/portal.js"]  # type: ignore[index]
    for idx in (0, 1, 2):
        _assert_fail(ValueError, apply_voice_speed_preset_display_historical, _build_bundle(portal, eol_overrides={idx: True}), "static/portal/portal.js")
        _assert_fail(ValueError, apply_voice_speed_preset_display_historical, _build_bundle(portal, use_crlf=True, eol_overrides={idx: False}), "static/portal/portal.js")
    outer_mixed = _build_bundle(portal, prefix="/* a */\r\n/* b */\n", sep="\n/* s */\r\n", suffix="\n/* z */\r\n")
    expected = _build_bundle(portal, prefix="/* a */\r\n/* b */\n", sep="\n/* s */\r\n", suffix="\n/* z */\r\n", use_old=True)
    assert apply_voice_speed_preset_display_historical(outer_mixed, "static/portal/portal.js") == expected

def test_h13_rejects_reordered_portal_postimages() -> None:
    """H13: reject reordered portal postimages and cross-file bundles."""
    parsed = _load_parsed()
    portal = parsed["by_file"]["static/portal/portal.js"]  # type: ignore[index]
    for bad_order in ([portal[1], portal[0], portal[2]], [portal[0], portal[2], portal[1]], [portal[2], portal[1], portal[0]]):
        _assert_fail(ValueError, apply_voice_speed_preset_display_historical, _build_bundle(bad_order), "static/portal/portal.js")
    _assert_fail(ValueError, apply_voice_speed_preset_display_historical, _build_bundle(portal), "static/portal/portal-i18n.js")

def test_h14_rejects_detached_owned_markers_before_and_after_inversion() -> None:
    """H14: reject detached owned C06 signals without complete bundle and after inversion."""
    parsed = _load_parsed()
    for pin in VOICE_SPEED_PRESET_CANDIDATE_FILE_PINS:
        complete = _build_bundle(parsed["by_file"][pin["file"]])  # type: ignore[index]
        for sig in VOICE_SPEED_PRESET_OWNED_SIGNALS:
            _assert_fail(ValueError, apply_voice_speed_preset_display_historical, f"const a = 1;\n// {sig}\n", pin["file"])
            _assert_fail(ValueError, apply_voice_speed_preset_display_historical, f"{complete}\n// {sig}\n", pin["file"])

def test_h15_rejects_fixture_tamper_and_caller_hash_without_cache_bypass() -> None:
    """H15: fail closed on missing/tampered/CRLF/BOM/extra-byte fixture and caller hashes without cache bypass."""
    raw_bytes = FIXTURE_PATH.read_bytes()
    raw_text = raw_bytes.decode("utf-8", errors="strict")
    for bad in (None, 42, True, {}, [], _StrSub(raw_text), raw_bytes):
        _assert_fail(TypeError, parse_pinned_voice_speed_preset_fixture, bad)
    assert list(inspect.signature(parse_pinned_voice_speed_preset_fixture).parameters) == ["raw"]
    for bad_text in (_to_crlf(raw_text), f"{raw_text}\n", f"{raw_text} ", f"\ufeff{raw_text}", f"{raw_text[:-2]}x}}", "{}"):
        _assert_fail(ValueError, parse_pinned_voice_speed_preset_fixture, bad_text)
        with pytest.raises(TypeError):
            parse_pinned_voice_speed_preset_fixture(bad_text, _sha256(bad_text))  # type: ignore[call-arg]
    assert apply_voice_speed_preset_display_historical("unrelated", "static/portal/portal.js") == "unrelated"
    orig_open = builtins.open
    def _missing() -> bytes:
        raise FileNotFoundError("ENOENT")
    for produce in (_missing, lambda: _to_crlf(raw_text).encode("utf-8"), lambda: raw_bytes + b"\n", lambda: f"{raw_text[:-2]}x}}".encode("utf-8"), lambda: b"\xef\xbb\xbf" + raw_bytes):
        def _fake_open(*args, _produce=produce, **kwargs):
            target = args[0] if args else kwargs.get("file", "")
            return io.BytesIO(_produce()) if str(target).replace("\\", "/").endswith("tests/fixtures/voice-speed-preset-display-source.json") else orig_open(*args, **kwargs)
        with patch("builtins.open", side_effect=_fake_open):
            _assert_fail(ValueError, apply_voice_speed_preset_display_historical, "unrelated", "static/portal/portal.js")
            _assert_fail(ValueError, verify_voice_speed_preset_physical_source, "unrelated", "static/portal/portal.js")

def test_h16_dependency_import_linecap_no_cycle_and_c04_seam_metadata() -> None:
    """H16: verify leaf/test imports, line caps, 16 test identities, no cycle, and C04 seam metadata."""
    for fp, allowed in ((HELPER_PATH, {"__future__", "dataclasses", "hashlib", "json", "pathlib", "re", "types"}), (TEST_PATH, {"__future__", "ast", "builtins", "hashlib", "inspect", "io", "pathlib", "subprocess", "sys", "types", "unittest.mock", "pytest", "tests.helpers.step6_closure_historical", "tests.helpers.voice_speed_preset_display_historical"})):
        src = _read_utf8_preserve_eol(fp)
        assert len(_to_lf(src).split("\n")) <= 300 and len(src.splitlines()) <= 300 and src.endswith("\n")
        for node in ast.walk(ast.parse(src, filename=str(fp))):
            assert not (isinstance(node, ast.Import) and any(a.name not in allowed for a in node.names))
            assert not (isinstance(node, ast.ImportFrom) and (node.level != 0 or node.module not in allowed))
            assert not (isinstance(node, ast.Name) and node.id in {"__import__", "eval", "exec"})
            assert not (isinstance(node, ast.Attribute) and node.attr in {"skip", "skipif", "xfail", "import_module", "parametrize"})
    test_funcs = [n.name for n in ast.parse(_read_utf8_preserve_eol(TEST_PATH)).body if isinstance(n, ast.FunctionDef) and n.name.startswith("test_")]
    assert len(test_funcs) == 16 and all(name.startswith(f"test_h{idx:02d}_") for idx, name in enumerate(test_funcs, 1))
    c04_h_src, c04_t_src = _read_utf8_preserve_eol(C04_HELPER_PATH), _read_utf8_preserve_eol(C04_TEST_PATH)
    assert len(_to_lf(c04_h_src).split("\n")) <= 300 and len(_to_lf(c04_t_src).split("\n")) <= 300
    c04_h_tree = ast.parse(c04_h_src, filename=str(C04_HELPER_PATH))
    c04_consts = {n.targets[0].id: ast.literal_eval(n.value) for n in c04_h_tree.body if isinstance(n, ast.Assign) and len(n.targets) == 1 and isinstance(n.targets[0], ast.Name) and n.targets[0].id.startswith("VOICE_SCRIPT_HISTORY_") and isinstance(n.value, ast.Constant)}
    assert c04_consts["VOICE_SCRIPT_HISTORY_BASE_SHA"] == "c0b3f324f4c2262817f1bed6f2fd8f009ee41a99" and c04_consts["VOICE_SCRIPT_HISTORY_FIXTURE_SHA256"] == "f5078cd146765b4c432e65ec9400a0aa59cf6de4ab997cd9127f9d5c96f1d93b" and c04_consts["VOICE_SCRIPT_HISTORY_RECORD_COUNT"] == 27
    c06_aliases = [a for n in c04_h_tree.body if isinstance(n, ast.ImportFrom) and n.module == "tests.helpers.voice_speed_preset_display_historical" for a in n.names]
    assert len(c06_aliases) == 1 and c06_aliases[0].asname is not None and c06_aliases[0].asname.startswith("_")
    c04_entry = next(n for n in c04_h_tree.body if isinstance(n, ast.FunctionDef) and n.name == "apply_voice_script_history_historical")
    assert [a.arg for a in c04_entry.args.args] == ["source", "file"] and isinstance(c04_entry.body[1], ast.If) and isinstance(c04_entry.body[2], ast.If) and isinstance(c04_entry.body[3], ast.Assign) and isinstance(c04_entry.body[4], ast.Return)
    c04_t_tree = ast.parse(c04_t_src, filename=str(C04_TEST_PATH))
    assert len([n for n in c04_t_tree.body if isinstance(n, ast.FunctionDef) and n.name.startswith("test_")]) == 13
