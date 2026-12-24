import hashlib
import json
from pathlib import Path
from unittest.mock import patch

import pytest

from tests.helpers.recovery_natural_historical import recovery_natural_historical_source
from tests.helpers.utility_current_output_historical import (
    UTILITY_CURRENT_OUTPUT_FIXTURE_SHA256,
    utility_current_output_historical_source,
)

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
PORTAL_FILE = "static/portal/portal.js"
OWN_FIX_PATH = HERE / "fixtures" / "utility-current-output-history.json"
REC_FIX_PATH = HERE / "fixtures" / "recovery-natural-copy-source.json"
OWN_FIX_BYTES = OWN_FIX_PATH.read_bytes()
FIX = json.loads(OWN_FIX_BYTES.decode("utf-8"))
BEFORE_H = FIX["before_handler"]
AFTER_H = FIX["after_handler"]
RECS = FIX["records"]
M1 = 'status.textContent = freeToolsText("json.toast.invalid"'
M2 = 'if (!inp) { if (out) out.value = ""; showToast(freeToolsText("codec.toast.emptyUrlDecode"'


def _sha(s: str) -> str:
    return hashlib.sha256(s.encode("utf-8")).hexdigest()


def _to_crlf(s: str) -> str:
    return s.replace("\n", "\r\n")


def _replace_unique(src: str, old: str, new: str, label: str) -> str:
    parts = src.split(old)
    assert len(parts) == 2, f"expected unique {label}"
    return parts[0] + new + parts[1]


def _mut_rec(idx: int, old_part: str, new_part: str, label: str) -> str:
    changed = _replace_unique(RECS[idx]["new"], old_part, new_part, label)
    assert changed != RECS[idx]["new"]
    return _replace_unique(AFTER_H, RECS[idx]["new"], changed, f"{label}:rec#{idx}")


def test_frontier_recovery_matches_leaf_on_candidate_and_preserves_outside_bytes():
    assert hashlib.sha256(OWN_FIX_BYTES).hexdigest() == UTILITY_CURRENT_OUTPUT_FIXTURE_SHA256
    pre = "/* ngoại tiếng Việt 日本語 */\r\n/* lf */\n"
    suf = "\n/* tail */\r\n"
    for src in (AFTER_H, _to_crlf(AFTER_H), pre + AFTER_H + suf, pre + _to_crlf(AFTER_H) + suf):
        assert recovery_natural_historical_source(src, PORTAL_FILE) == recovery_natural_historical_source(
            utility_current_output_historical_source(src, PORTAL_FILE), PORTAL_FILE
        )
    orig_rb = Path.read_bytes
    own_reads = 0

    def spy_rb(self: Path) -> bytes:
        nonlocal own_reads
        if self.name == "utility-current-output-history.json":
            own_reads += 1
        return orig_rb(self)

    with patch.object(Path, "read_bytes", spy_rb):
        assert recovery_natural_historical_source(AFTER_H, PORTAL_FILE) == recovery_natural_historical_source(
            utility_current_output_historical_source(AFTER_H, PORTAL_FILE), PORTAL_FILE
        )
    assert own_reads >= 1, "active candidate must invoke real leaf and read own fixture"
    phys_path = ROOT / PORTAL_FILE
    if phys_path.exists():
        phys = phys_path.read_bytes().decode("utf-8")
        phys_lf = phys.replace("\r\n", "\n")
        if _sha(phys_lf) == FIX["before_file_sha256"]:
            proj = phys_lf
            for i, rec in enumerate(RECS):
                proj = _replace_unique(proj, rec["old"], rec["new"], f"fwd#{i}")
            assert _sha(proj) == FIX["after_file_sha256"]
            assert recovery_natural_historical_source(proj, PORTAL_FILE) == recovery_natural_historical_source(
                utility_current_output_historical_source(proj, PORTAL_FILE), PORTAL_FILE
            )
        elif _sha(phys_lf) == FIX["after_file_sha256"]:
            assert recovery_natural_historical_source(phys, PORTAL_FILE) == recovery_natural_historical_source(
                utility_current_output_historical_source(phys, PORTAL_FILE), PORTAL_FILE
            )


def test_frontier_recovery_rejects_partial_and_unknown_handler_mutations():
    out_line = '        if (out) out.value = "";\n'
    st_new = 'status.textContent = freeToolsText("json.toast.invalid", "Cú pháp JSON không hợp lệ.");'
    st_old = 'status.textContent = `${freeToolsText("json.status.invalidPrefix", "❌ Lỗi cú pháp: ")} ${err.message}`;'
    bad = [
        *[_replace_unique(AFTER_H, r["new"], r["old"], f"miss#{i}") for i, r in enumerate(RECS)],
        _mut_rec(0, st_new, st_old, "partial-0b"),
        _mut_rec(1, f"{out_line}        if (status) {{\n          {st_new}", f"        if (status) {{\n          {st_new}", "partial-1a"),
        _mut_rec(2, '      } catch (err) {\n        if (out) out.value = "";\n        showToast(freeToolsText("codec.toast.urlInvalid"', '      } catch (err) {\n        showToast(freeToolsText("codec.toast.urlInvalid"', "partial-2b"),
        _replace_unique(AFTER_H, "if (!action) return;", "if (!action) return; /* unknown */", "unknown-byte"),
    ]
    for vec in bad:
        assert vec != AFTER_H and vec != BEFORE_H
        with pytest.raises(ValueError, match=r"^FAIL:"):
            recovery_natural_historical_source(vec, PORTAL_FILE)
    helper_src = (HERE / "helpers" / "recovery_natural_historical.py").read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert M1 in helper_src and M2 in helper_src
    assert helper_src.index("if type(source) is not str or type(file) is not str:") < helper_src.index("utility_current_output_historical_source(source, file)")
    assert helper_src.index("utility_current_output_historical_source(source, file)") < helper_src.index("voice_studio_default_label_historical_source(source, file)")


def test_frontier_recovery_skips_leaf_on_before_and_older_inputs_with_io_spy():
    orig_rb = Path.read_bytes
    counts = {"own": 0, "rec": 0}

    def spy_rb(self: Path) -> bytes:
        if self.name == "utility-current-output-history.json":
            counts["own"] += 1
            raise AssertionError("DENIED_OWN_FIXTURE")
        if self.name == "recovery-natural-copy-source.json":
            counts["rec"] += 1
        return orig_rb(self)

    with patch.object(Path, "read_bytes", spy_rb):
        with pytest.raises(AssertionError, match="DENIED_OWN_FIXTURE"):
            OWN_FIX_PATH.read_bytes()
        assert len(REC_FIX_PATH.read_bytes()) > 0
        assert counts == {"own": 1, "rec": 1}
        counts.update(own=0, rec=0)
        with pytest.raises(AssertionError, match="DENIED_OWN_FIXTURE"):
            recovery_natural_historical_source(AFTER_H, PORTAL_FILE)
        assert counts["own"] == 1
        counts.update(own=0, rec=0)
        for src, fn in (
            (BEFORE_H, PORTAL_FILE),
            (_to_crlf(BEFORE_H), PORTAL_FILE),
            ("/* older untouched */\nconst ok = true;\n", PORTAL_FILE),
            (AFTER_H, "static/portal/other.js"),
            ("", PORTAL_FILE),
        ):
            assert recovery_natural_historical_source(src, fn) == src
        assert counts == {"own": 0, "rec": 0}
        phys_path = ROOT / PORTAL_FILE
        if phys_path.exists():
            phys = orig_rb(phys_path).decode("utf-8")
            phys_sha = _sha(phys.replace("\r\n", "\n"))
            if phys_sha == FIX["before_file_sha256"]:
                counts["own"] = 0
                recovery_natural_historical_source(phys, PORTAL_FILE)
                assert counts["own"] == 0
            elif phys_sha == FIX["after_file_sha256"]:
                counts["own"] = 0
                with pytest.raises(AssertionError, match="DENIED_OWN_FIXTURE"):
                    recovery_natural_historical_source(phys, PORTAL_FILE)
                assert counts["own"] == 1
