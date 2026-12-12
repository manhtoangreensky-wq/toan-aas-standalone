import copy
import hashlib
import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import pytest

REPO_ROOT = Path(__file__).resolve().parent.parent
if str(REPO_ROOT) not in sys.path:
    sys.path.insert(0, str(REPO_ROOT))

from tests.helpers.shell_metadata_natural_copy_6c1_historical import (  # noqa: E402
    SHELL_METADATA_6C1_BASE_SHA,
    SHELL_METADATA_6C1_FAILURE_MESSAGE,
    SHELL_METADATA_6C1_FIXTURE_LF_SHA256,
    SHELL_METADATA_6C1_SPEC_ID,
    create_shell_metadata_natural_copy_6c1_historical_inverter as create_inverter,
    shell_metadata_natural_copy_6c1_historical_source as invert,
)

FIXTURE_PATH = REPO_ROOT / "tests" / "fixtures" / "shell-metadata-natural-copy-6c1-history.json"
FAIL_RE = f"^{re.escape(SHELL_METADATA_6C1_FAILURE_MESSAGE)}$"


def _lf(text: str) -> str:
    return text.replace("\r\n", "\n")


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _locate_unique_spans(source: str, records: list, key: str) -> list:
    spans = []
    for rec in records:
        needle = rec[key]
        first = source.find(needle)
        assert first != -1, f"missing {rec['id']} {key}"
        assert source.find(needle, first + 1) == -1, f"duplicate {rec['id']} {key}"
        spans.append((first, first + len(needle), rec))
    spans.sort(key=lambda item: item[0])
    for idx in range(1, len(spans)):
        assert spans[idx][0] >= spans[idx - 1][1], f"overlap at {spans[idx][2]['id']}"
    return spans


def _apply_spans(source: str, spans: list, replacement_for) -> str:
    out = source
    for idx in range(len(spans) - 1, -1, -1):
        start, end, rec = spans[idx]
        out = out[:start] + replacement_for(rec, idx) + out[end:]
    return out


def _replace_once(source: str, needle: str, replacement: str) -> str:
    idx = source.find(needle)
    assert idx != -1
    assert source.find(needle, idx + 1) == -1
    return source[:idx] + replacement + source[idx + len(needle) :]


def _mutate_block(text: str) -> str:
    idx = len(text) // 2
    while idx < len(text) and text[idx] in ("\n", "\r"):
        idx += 1
    if idx >= len(text):
        idx = 0
    return text[:idx] + ("Y" if text[idx] == "X" else "X") + text[idx + 1 :]


@pytest.fixture(scope="module")
def ctx():
    raw_text = FIXTURE_PATH.read_bytes().decode("utf-8")
    fixture = json.loads(raw_text)
    py_records = [r for r in fixture["records"] if r["file"] == "copyfast_pages.py"]
    js_records = [r for r in fixture["records"] if r["file"] == "static/portal/portal.js"]
    baselines = {
        rel: subprocess.check_output(["git", "show", f"{fixture['base_sha']}:{rel}"], cwd=REPO_ROOT).decode("utf-8")
        for rel in ("copyfast_pages.py", "static/portal/portal.js")
    }
    py_spans = _locate_unique_spans(baselines["copyfast_pages.py"], py_records, "before")
    js_spans = _locate_unique_spans(baselines["static/portal/portal.js"], js_records, "before")
    candidates = {
        "copyfast_pages.py": _apply_spans(baselines["copyfast_pages.py"], py_spans, lambda r, _: r["after"]),
        "static/portal/portal.js": _apply_spans(baselines["static/portal/portal.js"], js_spans, lambda r, _: r["after"]),
    }
    return {
        "raw_text": raw_text, "fixture": fixture, "py_records": py_records, "js_records": js_records,
        "baselines": baselines, "py_spans": py_spans, "candidates": candidates,
    }


def test_fixture_metadata_base_blobs_and_candidates_match_pins(ctx):
    fixture = ctx["fixture"]
    assert _sha256(_lf(ctx["raw_text"])) == SHELL_METADATA_6C1_FIXTURE_LF_SHA256
    assert fixture["spec_id"] == SHELL_METADATA_6C1_SPEC_ID
    assert fixture["base_sha"] == SHELL_METADATA_6C1_BASE_SHA
    assert len(fixture["records"]) == 55
    assert len(ctx["py_records"]) == 54 and len(ctx["js_records"]) == 1
    for rec in fixture["records"]:
        assert "\r" not in rec["before"] and "\r" not in rec["after"]
        assert _sha256(rec["before"]) == rec["before_sha256"]
        assert _sha256(rec["after"]) == rec["after_sha256"]
    for rel in ("copyfast_pages.py", "static/portal/portal.js"):
        assert _sha256(_lf(ctx["baselines"][rel])) == fixture["files"][rel]["before_lf_sha256"]
        assert _sha256(_lf(ctx["candidates"][rel])) == fixture["files"][rel]["after_lf_sha256"]


def test_inverse_passthrough_unknown_files_and_wrong_types(ctx):
    for rel in ("copyfast_pages.py", "static/portal/portal.js"):
        restored = invert(ctx["candidates"][rel], rel)
        assert restored == ctx["baselines"][rel]
        assert _sha256(_lf(restored)) == ctx["fixture"]["files"][rel]["before_lf_sha256"]
        assert invert(ctx["baselines"][rel], rel) == ctx["baselines"][rel]
    for unknown in ("app.py", "./copyfast_pages.py", "static\\portal\\portal.js", ""):
        assert invert(ctx["candidates"]["copyfast_pages.py"], unknown) == ctx["candidates"]["copyfast_pages.py"]
    for bad_src, bad_file in [(123, "copyfast_pages.py"), (None, "static/portal/portal.js"), ("x", 9), ("x", None), (123, "other.py")]:
        with pytest.raises(TypeError, match=FAIL_RE):
            invert(bad_src, bad_file)


def test_fails_closed_on_each_python_partial_mutated_delta_and_duplicates(ctx):
    py_cand = ctx["candidates"]["copyfast_pages.py"]
    py_base = ctx["baselines"]["copyfast_pages.py"]
    for rec in ctx["py_records"]:
        for bad in (
            _replace_once(py_cand, rec["after"], rec["before"]),
            _replace_once(py_base, rec["before"], rec["after"]),
            _replace_once(py_cand, rec["after"], _mutate_block(rec["after"])),
        ):
            with pytest.raises(ValueError, match=FAIL_RE):
                invert(bad, "copyfast_pages.py")
    with pytest.raises(ValueError, match=FAIL_RE):
        invert(f"{py_cand}\n{ctx['py_records'][0]['after']}", "copyfast_pages.py")
    with pytest.raises(ValueError, match=FAIL_RE):
        invert(f"{ctx['candidates']['static/portal/portal.js']}\n{ctx['js_records'][0]['after']}", "static/portal/portal.js")


def test_preserves_js_partial_mutation_prefix_suffix_crlf_and_mixed_eol(ctx):
    js_cand = ctx["candidates"]["static/portal/portal.js"]
    mutated_js = _replace_once(js_cand, ctx["js_records"][0]["after"], _mutate_block(ctx["js_records"][0]["after"]))
    assert invert(mutated_js, "static/portal/portal.js") == mutated_js
    assert _sha256(_lf(mutated_js)) != ctx["fixture"]["files"]["static/portal/portal.js"]["before_lf_sha256"]

    for rel in ("copyfast_pages.py", "static/portal/portal.js"):
        pre = "# pre\r\n" if rel.endswith(".py") else "/* pre */\r\n"
        post = "\n# post\r\n" if rel.endswith(".py") else "\n/* post */\r\n"
        restored = invert(pre + ctx["candidates"][rel] + post, rel)
        assert restored == pre + ctx["baselines"][rel] + post
        assert _sha256(_lf(restored)) != ctx["fixture"]["files"][rel]["before_lf_sha256"]
        assert invert(ctx["candidates"][rel].replace("\n", "\r\n"), rel) == ctx["baselines"][rel].replace("\n", "\r\n")
        assert invert(ctx["baselines"][rel].replace("\n", "\r\n"), rel) == ctx["baselines"][rel].replace("\n", "\r\n")

    py_base = ctx["baselines"]["copyfast_pages.py"]
    use_crlf = lambda r, i: i % 2 == 0 and "\n" in r["before"] and "\n" in r["after"]
    mix_cand_body = _apply_spans(py_base, ctx["py_spans"], lambda r, i: r["after"].replace("\n", "\r\n") if use_crlf(r, i) else r["after"])
    mix_base_body = _apply_spans(py_base, ctx["py_spans"], lambda r, i: r["before"].replace("\n", "\r\n") if use_crlf(r, i) else r["before"])
    assert invert(f"# mix\r\n{mix_cand_body}\n# end\n", "copyfast_pages.py") == f"# mix\r\n{mix_base_body}\n# end\n"


def test_rejects_malformed_synthetic_fixtures_refreshes_cache_and_enforces_overlap_and_lf_in_crlf(ctx):
    fixture = ctx["fixture"]
    js_cand = ctx["candidates"]["static/portal/portal.js"]
    canonical = json.dumps(fixture, separators=(",", ":"))
    with tempfile.TemporaryDirectory() as tmpdir:
        p = Path(tmpdir) / "fixture.json"
        crlf_raw = _lf(ctx["raw_text"]).replace("\n", "\r\n")
        p.write_bytes(crlf_raw.encode("utf-8"))
        inv = create_inverter(p)
        assert inv(js_cand, "static/portal/portal.js") == ctx["baselines"]["static/portal/portal.js"]
        p.write_bytes(crlf_raw.replace("SHELL-METADATA", "XHELL-METADATA").encode("utf-8"))
        with pytest.raises(ValueError, match=FAIL_RE):
            inv(js_cand, "static/portal/portal.js")
        with pytest.raises(ValueError, match=FAIL_RE):
            create_inverter(p, "bad")

        def assert_rejected(text: str) -> None:
            p.write_bytes(text.encode("utf-8"))
            with pytest.raises(ValueError, match=FAIL_RE):
                create_inverter(p, _sha256(_lf(text)))(js_cand, "static/portal/portal.js")

        assert_rejected(canonical.replace('"spec_id":', '"spec_id":"DUP","spec_id":', 1))
        assert_rejected(canonical.replace('"records":[{"id":', '"records":[{"\\u0069d":"DUP","id":', 1))
        for mutator in (
            lambda d: d.__setitem__("spec_id", "WRONG"),
            lambda d: d.__setitem__("base_sha", "0" * 40),
            lambda d: d["files"]["copyfast_pages.py"].__setitem__("after_lf_sha256", "0" * 64),
            lambda d: (d["records"][0].__setitem__("id", "titles-02"), d["records"][1].__setitem__("id", "titles-01")),
            lambda d: d["records"][0].__setitem__("file", "static/portal/portal.js"),
            lambda d: (d["records"][0].__setitem__("after", d["records"][0]["after"] + "\r"), d["records"][0].__setitem__("after_sha256", _sha256(d["records"][0]["after"]))),
            lambda d: d["records"][0].__setitem__("before_sha256", ("1" if d["records"][0]["before_sha256"][0] == "0" else "0") + d["records"][0]["before_sha256"][1:]),
        ):
            copy_doc = copy.deepcopy(fixture)
            mutator(copy_doc)
            assert_rejected(json.dumps(copy_doc))

        ovl = copy.deepcopy(fixture)
        ovl["records"][0]["after"] = "__OVL_AB__"
        ovl["records"][0]["after_sha256"] = _sha256("__OVL_AB__")
        ovl["records"][1]["after"] = "OVL_AB__C"
        ovl["records"][1]["after_sha256"] = _sha256("OVL_AB__C")
        ovl_text = json.dumps(ovl)
        p.write_bytes(ovl_text.encode("utf-8"))
        ovl_src = _replace_once(_replace_once(ctx["candidates"]["copyfast_pages.py"], ctx["py_records"][0]["after"], "__OVL_AB__C"), ctx["py_records"][1]["after"], "")
        with pytest.raises(ValueError, match=FAIL_RE):
            create_inverter(p, _sha256(ovl_text))(ovl_src, "copyfast_pages.py")

        crlf = copy.deepcopy(fixture)
        js_rec = next(r for r in crlf["records"] if r["file"] == "static/portal/portal.js")
        js_rec["before"], js_rec["before_sha256"] = "\nOLD_HDR", _sha256("\nOLD_HDR")
        js_rec["after"], js_rec["after_sha256"] = "\nNEW_HDR", _sha256("\nNEW_HDR")
        crlf_text = json.dumps(crlf)
        p.write_bytes(crlf_text.encode("utf-8"))
        assert create_inverter(p, _sha256(crlf_text))("lead\r\nNEW_HDR\r\ntail", "static/portal/portal.js") == "lead\r\nOLD_HDR\r\ntail"
