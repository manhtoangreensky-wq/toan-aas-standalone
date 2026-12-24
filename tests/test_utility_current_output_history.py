import builtins
import copy
import hashlib
import importlib.util
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import pytest

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
JS_HELPER_PATH = HERE / "helpers" / "utility-current-output-historical.mjs"
PY_HELPER_PATH = HERE / "helpers" / "utility_current_output_historical.py"
JS_TEST_PATH = HERE / "utility-current-output-history.test.mjs"
PY_TEST_PATH = HERE / "test_utility_current_output_history.py"
FIXTURE_PATH = HERE / "fixtures" / "utility-current-output-history.json"


def _load_helper():
    spec = importlib.util.spec_from_file_location("utility_current_output_leaf_mod", PY_HELPER_PATH)
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


LEAF = _load_helper()
PREFIX = LEAF.UTILITY_CURRENT_OUTPUT_FAILURE_PREFIX
FIX_SHA = LEAF.UTILITY_CURRENT_OUTPUT_FIXTURE_SHA256
INVERT = LEAF.utility_current_output_historical_source
VALIDATE = LEAF.validate_utility_current_output_fixture
FIXTURE_BYTES = FIXTURE_PATH.read_bytes()
FIXTURE_RAW = FIXTURE_BYTES.decode("utf-8")
FIX = json.loads(FIXTURE_RAW)
TARGET_FILE = "static/portal/portal.js"
BASE_SHA = "379e8a6b662048c9d180cdf4f800929bb137501f"
BEFORE_H = FIX["before_handler"]
AFTER_H = FIX["after_handler"]
RECS = FIX["records"]


def _sha(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _sha_b(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def _to_crlf(text: str) -> str:
    return text.replace("\n", "\r\n")


def _line_count(text: str) -> int:
    norm = text.replace("\r\n", "\n")
    if norm.endswith("\n"):
        norm = norm[:-1]
    return len(norm.split("\n")) if norm else 0


def _replace_unique(src: str, old: str, new: str, label: str) -> str:
    parts = src.split(old)
    assert len(parts) == 2, f"expected unique {label}"
    return parts[0] + new + parts[1]


def _apply_forward(src: str) -> str:
    out = src
    for i, rec in enumerate(RECS):
        out = _replace_unique(out, rec["old"], rec["new"], f"fwd#{i}")
    return out


def _swap_once(src: str, a: str, b: str) -> str:
    tok = "__UTILITY_SWAP_TOKEN__"
    assert tok not in src
    return _replace_unique(_replace_unique(_replace_unique(src, a, tok, "a"), b, a, "b"), tok, b, "tok")


class _SubStr(str):
    pass


def test_a_fixture_pins_row_caps_and_complete_inverse():
    assert PREFIX == "FAIL:"
    assert _sha_b(FIXTURE_BYTES) == FIX_SHA
    assert b"\r" not in FIXTURE_BYTES
    assert not FIXTURE_BYTES.startswith(b"\xef\xbb\xbf")
    assert VALIDATE(copy.deepcopy(FIX))["schema"] == "utility-current-output-history.v1"
    assert len(RECS) == 3
    for p in (JS_HELPER_PATH, PY_HELPER_PATH, JS_TEST_PATH, PY_TEST_PATH):
        assert _line_count(p.read_bytes().decode("utf-8")) <= 300, f"{p.name} exceeded 300 lines"
    assert _sha(BEFORE_H) == FIX["before_handler_sha256"]
    assert _sha(AFTER_H) == FIX["after_handler_sha256"]
    assert INVERT(BEFORE_H, TARGET_FILE) == BEFORE_H
    assert INVERT(AFTER_H, TARGET_FILE) == BEFORE_H
    assert INVERT(INVERT(AFTER_H, TARGET_FILE), TARGET_FILE) == BEFORE_H
    assert AFTER_H != BEFORE_H


def test_b_lf_crlf_outside_preservation_and_optional_full_base_379():
    pre = "/* ngoại tiếng Việt 日本語 */\r\n/* lf */\nconst r = /[\"'`]/g;\n"
    suf = "\n  function guideCenterCatalogState(context) { return context; }\r\n"
    assert INVERT(_to_crlf(AFTER_H), TARGET_FILE) == _to_crlf(BEFORE_H)
    assert INVERT(_to_crlf(BEFORE_H), TARGET_FILE) == _to_crlf(BEFORE_H)
    assert INVERT(pre + AFTER_H + suf, TARGET_FILE) == pre + BEFORE_H + suf
    assert INVERT(pre + _to_crlf(AFTER_H) + suf, TARGET_FILE) == pre + _to_crlf(BEFORE_H) + suf
    assert INVERT(pre + BEFORE_H + suf, TARGET_FILE) == pre + BEFORE_H + suf
    if (ROOT / ".git").exists():
        base_portal = subprocess.check_output(["git", "show", f"{BASE_SHA}:{TARGET_FILE}"], cwd=ROOT).decode("utf-8").replace("\r\n", "\n")
        assert _sha(base_portal) == FIX["before_file_sha256"]
        proj_portal = _apply_forward(base_portal)
        assert _sha(proj_portal) == FIX["after_file_sha256"]
        assert INVERT(base_portal, TARGET_FILE) == base_portal
        assert INVERT(proj_portal, TARGET_FILE) == base_portal
        assert INVERT(_to_crlf(proj_portal), TARGET_FILE) == _to_crlf(base_portal)
        print("verified full BASE 379e8a6b portal.js and projected candidate")
    else:
        print("isolated layout has no .git; full BASE 379e8a6b check skipped")


def test_c_types_foreign_empty_noop_context_zero_io_hash_regex():
    for bad in (None, 42, True, {}, [], b"x", bytearray(b"x"), _SubStr("x")):
        with pytest.raises(TypeError, match=r"^FAIL:"):
            INVERT(bad, TARGET_FILE)
        with pytest.raises(TypeError, match=r"^FAIL:"):
            INVERT("x", bad)
    orig_rb, orig_open, orig_sha, orig_comp = Path.read_bytes, builtins.open, hashlib.sha256, re.compile
    counts = {"rb": 0, "open": 0, "sha": 0, "re": 0}
    def spy_rb(self):
        counts["rb"] += 1
        return orig_rb(self)
    def spy_open(*a, **kw):
        counts["open"] += 1
        return orig_open(*a, **kw)
    def spy_sha(*a, **kw):
        counts["sha"] += 1
        return orig_sha(*a, **kw)
    def spy_comp(*a, **kw):
        counts["re"] += 1
        return orig_comp(*a, **kw)
    Path.read_bytes, builtins.open, hashlib.sha256, re.compile = spy_rb, spy_open, spy_sha, spy_comp
    try:
        orig_rb(FIXTURE_PATH)
        Path.read_bytes(FIXTURE_PATH)
        with builtins.open(FIXTURE_PATH, "rb") as fh:
            fh.read(1)
        hashlib.sha256(b"ctrl").hexdigest()
        re.compile("ctrl")
        assert counts == {"rb": 1, "open": 1, "sha": 1, "re": 1}
        counts.update(rb=0, open=0, sha=0, re=0)
        inert = (
            (AFTER_H, "static/portal/other.js"),
            ("", TARGET_FILE),
            ("const ok = true;\n", TARGET_FILE),
            (f"// {FIX['start']}\nconst ok = true;\n", TARGET_FILE),
            (f"/*\n{AFTER_H}\n*/\n", TARGET_FILE),
            (f"const s = `\n{AFTER_H}\n`;\n", TARGET_FILE),
            (f"const s = '{FIX['start']}';\n", TARGET_FILE),
            (f'const s = "line\\\n{FIX["start"]}";\n', TARGET_FILE),
            ("const re = /function handleFreeToolAction\\(actionEl, event\\) \\{/;\n", TARGET_FILE),
        )
        for src, fn in inert:
            assert INVERT(src, fn) == src
        inert_counts = dict(counts)
        assert INVERT(AFTER_H, TARGET_FILE) == BEFORE_H
        active_counts = dict(counts)
    finally:
        Path.read_bytes, builtins.open, hashlib.sha256, re.compile = orig_rb, orig_open, orig_sha, orig_comp
    assert inert_counts == {"rb": 0, "open": 0, "sha": 0, "re": 0}
    assert active_counts["rb"] >= 1 and active_counts["sha"] >= 1


def test_d_context_disambiguation_inverts_real_handler_only():
    for prefix in (
        "// backtick ` does not open template\n",
        "/* backtick ` in block */\n",
        "const r = /[\"'`]/;\n",
        "const x = obj.return / 2;\n",
        'const s = "/*";\n',
        f"/*\n{AFTER_H}\n*/\n",
        'const t = `${({ a: `"` }).a}`;\n',
    ):
        assert INVERT(prefix + AFTER_H, TARGET_FILE) == prefix + BEFORE_H


def test_e_missing_partial_mutated_dup_reorder_unknown_bad_eol_and_bounds():
    def mut_rec(idx, old_part, new_part, label):
        changed = _replace_unique(RECS[idx]["new"], old_part, new_part, label)
        assert changed != RECS[idx]["new"]
        return _replace_unique(AFTER_H, RECS[idx]["new"], changed, f"{label}:rec#{idx}")
    for i, rec in enumerate(RECS):
        miss = _replace_unique(AFTER_H, rec["new"], rec["old"], f"miss#{i}")
        assert miss != AFTER_H and miss != BEFORE_H
        with pytest.raises(ValueError, match=r"^FAIL:"):
            INVERT(miss, TARGET_FILE)
        dup = _replace_unique(AFTER_H, rec["new"], rec["new"] + rec["new"], f"dup#{i}")
        assert dup != AFTER_H and dup != BEFORE_H
        with pytest.raises(ValueError, match=r"^FAIL:"):
            INVERT(dup, TARGET_FILE)
    out_line = '        if (out) out.value = "";\n'
    st_new = 'status.textContent = freeToolsText("json.toast.invalid", "Cú pháp JSON không hợp lệ.");'
    st_old = 'status.textContent = `${freeToolsText("json.status.invalidPrefix", "❌ Lỗi cú pháp: ")} ${err.message}`;'
    bad_variants = (
        *[mut_rec(idx, f'{out_line}        if (status) {{\n          {st_new}', f'        if (status) {{\n          {st_new}', f"partial-{idx}a") for idx in (0, 1)],
        *[mut_rec(idx, st_new, st_old, f"partial-{idx}b") for idx in (0, 1)],
        *[mut_rec(idx, "#ff6b6b", "#ff6b6c", f"mut-color-{idx}") for idx in (0, 1)],
        mut_rec(2, 'if (!inp) { if (out) out.value = ""; showToast(freeToolsText("codec.toast.emptyUrlDecode"', 'if (!inp) { showToast(freeToolsText("codec.toast.emptyUrlDecode"', "partial-2a"),
        mut_rec(2, '      } catch (err) {\n        if (out) out.value = "";\n        showToast(freeToolsText("codec.toast.urlInvalid"', '      } catch (err) {\n        showToast(freeToolsText("codec.toast.urlInvalid"', "partial-2b"),
        _replace_unique(AFTER_H, "if (!action) return;", "if (!action) return; /* unknown */", "unknown-byte"),
        _swap_once(AFTER_H, RECS[0]["new"], RECS[1]["new"]),
        _swap_once(AFTER_H, RECS[1]["new"], RECS[2]["new"]),
        AFTER_H.replace("\n", "\r\n", 1), AFTER_H.replace("\n", "\r", 1),
        AFTER_H.replace("  }\n", "  }\r", 1), AFTER_H.replace("  }\n", "  }\r\r\n", 1),
        AFTER_H[:-1], BEFORE_H.replace("\n", "\r\n", 1),
        f"{AFTER_H}\n{AFTER_H}", f"{BEFORE_H}\n{BEFORE_H}", AFTER_H[:-2], f"/*x*/{AFTER_H}",
    )
    for vec in bad_variants:
        assert vec != AFTER_H and vec != BEFORE_H
        with pytest.raises(ValueError, match=r"^FAIL:"):
            INVERT(vec, TARGET_FILE)


def test_f_validator_and_cold_subprocess_fixture_tamper_rejection():
    muts = (
        None, [], {**copy.deepcopy(FIX), "schema": "wrong.v1"}, {**copy.deepcopy(FIX), "base": "0" * 40},
        {**copy.deepcopy(FIX), "file": "static/portal/other.js"}, {**copy.deepcopy(FIX), "extra": 1},
        {**copy.deepcopy(FIX), "before_handler_bytes": True}, {**copy.deepcopy(FIX), "after_handler_bytes": 1},
        {**copy.deepcopy(FIX), "records": RECS[:2]}, {**copy.deepcopy(FIX), "records": [RECS[0], RECS[0], RECS[2]]},
        {**copy.deepcopy(FIX), "records": [RECS[1], RECS[0], RECS[2]]},
        {**copy.deepcopy(FIX), "records": [{**RECS[0], "extra": 1}, RECS[1], RECS[2]]},
        {**copy.deepcopy(FIX), "records": [{**RECS[0], "new": RECS[0]["new"] + "x"}, RECS[1], RECS[2]]},
        {**copy.deepcopy(FIX), "records": [{**RECS[0], "old": 123}, RECS[1], RECS[2]]},
        {**copy.deepcopy(FIX), "records": [{**RECS[0], "old": RECS[0]["new"]}, RECS[1], RECS[2]]},
    )
    for m in muts:
        with pytest.raises(ValueError, match=r"^FAIL:"):
            VALIDATE(m)
    tmp_root = Path(tempfile.gettempdir()).resolve()
    tmp = Path(tempfile.mkdtemp(prefix="uco-leaf-py-", dir=tmp_root))
    try:
        h_dir, f_dir = tmp / "tests" / "helpers", tmp / "tests" / "fixtures"
        h_dir.mkdir(parents=True, exist_ok=True); f_dir.mkdir(parents=True, exist_ok=True)
        h_copy, f_copy = h_dir / "utility_current_output_historical.py", f_dir / "utility-current-output-history.json"
        after_p, before_p, script_p = tmp / "after.js", tmp / "before.js", tmp / "run_cold.py"
        shutil.copyfile(PY_HELPER_PATH, h_copy)
        after_p.write_bytes(AFTER_H.encode("utf-8")); before_p.write_bytes(BEFORE_H.encode("utf-8"))
        script_p.write_text("\n".join((
            "import importlib.util, pathlib, sys",
            f"spec = importlib.util.spec_from_file_location('cold_uco_leaf', {str(h_copy)!r})",
            "mod = importlib.util.module_from_spec(spec)",
            "spec.loader.exec_module(mod)",
            f"after_h = pathlib.Path({str(after_p)!r}).read_bytes().decode('utf-8')",
            f"before_h = pathlib.Path({str(before_p)!r}).read_bytes().decode('utf-8')",
            f"assert mod.utility_current_output_historical_source(after_h, {TARGET_FILE!r}) == before_h",
            "sys.stdout.write('CALLED_HELPER_OK')",
        )) + "\n", encoding="utf-8")
        run = lambda: subprocess.run([sys.executable, str(script_p)], capture_output=True, text=True, check=False)
        f_copy.write_bytes(FIXTURE_BYTES); ok = run()
        assert ok.returncode == 0 and ok.stderr == "" and ok.stdout == "CALLED_HELPER_OK", f"cold valid failed: {ok.stderr}"
        dup_key_raw = FIXTURE_RAW.replace('"schema":', '"schema": "utility-current-output-history.v1", "schema":', 1).encode("utf-8")
        for label, data in (
            ("missing", None), ("invalid-json", b"{broken"), ("altered-byte", FIXTURE_BYTES + b" "),
            ("crlf", FIXTURE_RAW.replace("\n", "\r\n").encode("utf-8")), ("bom", b"\xef\xbb\xbf" + FIXTURE_BYTES), ("dup-key", dup_key_raw),
        ):
            if data is None: f_copy.unlink(missing_ok=True)
            else: f_copy.write_bytes(data)
            res = run()
            assert res.returncode != 0 and res.stdout == "" and "FAIL:" in res.stderr, f"cold tamper {label} must fail with FAIL:"
    finally:
        resolved = tmp.resolve()
        assert resolved.parent == tmp_root and resolved.name.startswith("uco-leaf-py-")
        shutil.rmtree(resolved)
