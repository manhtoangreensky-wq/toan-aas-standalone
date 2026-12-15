import hashlib
import json
from pathlib import Path
import subprocess
import sys

import pytest

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from tests.helpers.voice_script_history_historical import apply_voice_script_history_historical as _apply_voice_script_history_historical
from tests.helpers.step6_closure_historical import apply_step6_closure_historical as _apply_step6_closure_historical
from tests.helpers.public_legal_privacy_clarity_6b_historical import (
    FAILURE_MESSAGE,
    public_legal_privacy_clarity_6b_historical_source as invert_6b,
)
from tests.helpers.shell_metadata_natural_copy_6c1_historical import (
    shell_metadata_natural_copy_6c1_historical_source,
)
from tests.helpers.workspace_draft_resume_copy_historical import (
    apply_workspace_draft_resume_copy_historical,
)

FIXTURE_PATH = ROOT / "tests" / "fixtures" / "public-legal-privacy-clarity-6b-history.json"
CSS_FILE = "static/portal/portal-theme.css"
_CHANGES = {
    "static/portal/portal.js": ("legalPrivacyText", "changedText"),
    "static/portal/portal-i18n.js": ("Thông tin về điều khoản sử dụng của TOAN AAS.", "Changed."),
    "copyfast_pages.py": ("Thông tin về điều khoản sử dụng của TOAN AAS.", "Changed."),
    CSS_FILE: ("1.625", "1.75"),
}


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _load_fixture() -> dict:
    return json.loads(FIXTURE_PATH.read_bytes().replace(b"\r\n", b"\n").decode("utf-8"))


def _git_show_base(base_sha: str, rel_path: str) -> str:
    res = subprocess.run(
        ["git", "-C", str(ROOT), "show", f"{base_sha}:{rel_path}"],
        capture_output=True,
        check=True,
    )
    return res.stdout.decode("utf-8")


def _physical_raw(rel_path: str) -> str:
    return shell_metadata_natural_copy_6c1_historical_source(
        apply_workspace_draft_resume_copy_historical(
            _apply_voice_script_history_historical(_apply_step6_closure_historical((ROOT / rel_path).read_bytes().decode("utf-8"), rel_path), rel_path),
            rel_path,
        ),
        rel_path,
    )


def _op_pair(rec: dict) -> tuple[str, str]:
    if rec["file"] == CSS_FILE:
        return "", rec["after"][len(rec["before"]) :]
    return rec["before"], rec["after"]


def _assert_rejected(source: str, rel_path: str) -> None:
    with pytest.raises(ValueError) as exc_info:
        invert_6b(source, rel_path)
    assert str(exc_info.value) == FAILURE_MESSAGE


def test_canonical_hashes_inversion_and_idempotence_lf_and_crlf() -> None:
    fix = _load_fixture()
    base_sha = fix["base_sha"]
    for rel_path, meta in fix["files"].items():
        base_raw = _git_show_base(base_sha, rel_path)
        base_lf = base_raw.replace("\r\n", "\n")
        phys_raw = _physical_raw(rel_path)
        phys_lf = phys_raw.replace("\r\n", "\n")
        assert _sha256(base_lf) == meta["before_lf_sha256"]
        assert _sha256(phys_lf) == meta["after_lf_sha256"]
        assert invert_6b(phys_raw, rel_path).replace("\r\n", "\n") == base_lf
        inv_lf = invert_6b(phys_lf, rel_path)
        assert inv_lf == base_lf
        assert invert_6b(inv_lf, rel_path) is inv_lf
        assert invert_6b(base_raw, rel_path) is base_raw
        phys_crlf = phys_lf.replace("\n", "\r\n")
        base_crlf = base_lf.replace("\n", "\r\n")
        inv_crlf = invert_6b(phys_crlf, rel_path)
        assert inv_crlf == base_crlf
        assert invert_6b(inv_crlf, rel_path) is inv_crlf
        assert invert_6b(base_crlf, rel_path) is base_crlf


def test_preserves_outside_bytes_and_mixed_crlf_prefix_lf_body() -> None:
    fix = _load_fixture()
    prefix, suffix = "/* pre \u00e9 */\r\nline1\r\n", "\n/* post \u4e2d */\r\nend\r\n"
    lf_pre, lf_suf = "/* pre */\n", "\n/* post */\n"
    for rec in fix["records"]:
        rel_path = rec["file"]
        op_before, op_after = _op_pair(rec)
        assert invert_6b(prefix + op_after + suffix, rel_path) == prefix + op_before + suffix
        assert invert_6b(
            lf_pre + op_after.replace("\n", "\r\n") + lf_suf, rel_path
        ) == lf_pre + op_before.replace("\n", "\r\n") + lf_suf
        phys_lf = _physical_raw(rel_path).replace("\r\n", "\n")
        idx = phys_lf.index(op_after)
        head = "/* hdr */\r\n" + phys_lf[:idx]
        tail = phys_lf[idx + len(op_after) :] + "\n/* ftr */\r\n"
        assert invert_6b(head + op_after + tail, rel_path) == head + op_before + tail


def test_identity_for_no_signal_unknown_paths_empty_and_invalid_types() -> None:
    fix = _load_fixture()
    non_structural = (
        "Chưa có nội dung chính thức",
        "Thông tin về điều khoản sử dụng của TOAN AAS.",
        '<article class="portal-page portal-legal-privacy-page"><div class="portal-notice--info"></div></article>',
    )
    for rel_path in fix["files"]:
        empty = ""
        assert invert_6b(empty, rel_path) is empty
        for text in non_structural:
            assert invert_6b(text, rel_path) is text
    portal_phys = _physical_raw("static/portal/portal.js").replace("\r\n", "\n")
    for bad_path in (
        "unknown.py",
        "Static/portal/portal.js",
        "static\\portal\\portal.js",
        "./static/portal/portal.js",
        "/static/portal/portal.js",
        " static/portal/portal.js",
        "static/portal/portal.js ",
    ):
        assert invert_6b(portal_phys, bad_path) is portal_phys
        empty = ""
        assert invert_6b(empty, bad_path) is empty
    for bad in (None, 123, b"x", ["static/portal/portal.js"]):
        with pytest.raises(TypeError):
            invert_6b(bad, "static/portal/portal.js")  # type: ignore[arg-type]
        with pytest.raises(TypeError):
            invert_6b(bad, "unknown.py")  # type: ignore[arg-type]
        with pytest.raises(TypeError):
            invert_6b("", bad)  # type: ignore[arg-type]


def test_cross_file_4x4_identity_matrix() -> None:
    fix = _load_fixture()
    files = list(fix["files"])
    phys_map = {f: _physical_raw(f).replace("\r\n", "\n") for f in files}
    base_map = {f: _git_show_base(fix["base_sha"], f).replace("\r\n", "\n") for f in files}
    for src_file, src_text in phys_map.items():
        for decl_file in files:
            if src_file == decl_file:
                assert invert_6b(src_text, decl_file) == base_map[src_file]
            else:
                assert invert_6b(src_text, decl_file) is src_text
    for rec in fix["records"]:
        for decl_file in files:
            if rec["file"] == decl_file:
                assert invert_6b(rec["after"], decl_file) == rec["before"]
            else:
                assert invert_6b(rec["after"], decl_file) is rec["after"]


def test_owned_negatives_per_file() -> None:
    fix = _load_fixture()
    for rec in fix["records"]:
        rel_path = rec["file"]
        _, op_after = _op_pair(rec)
        old_tok, new_tok = _CHANGES[rel_path]
        assert old_tok in op_after
        trunc = op_after[: len(op_after) // 2]
        parts = op_after.split("\n")
        head, tail = "\n".join(parts[:3]), "\n".join(parts[3:])
        for bad in (
            op_after.replace(old_tok, new_tok, 1),
            trunc,
            op_after + "\n" + op_after,
            op_after + "\n" + op_after.replace("\n", "\r\n"),
            op_after.replace("\n", "\r\n", 1),
            head + "\r\n" + tail,
            op_after.replace("\n", "\r", 1),
            head + "\r" + tail,
            op_after.replace("\n", "\r\r\n", 1),
            head + "\r\r\n" + tail,
            op_after + "\n" + trunc,
            trunc + "\n" + op_after,
        ):
            _assert_rejected(bad, rel_path)


def test_css_special_mutated_anchor_and_leading_crlf_boundary() -> None:
    fix = _load_fixture()
    css_rec = next(r for r in fix["records"] if r["file"] == CSS_FILE)
    _, css_append = _op_pair(css_rec)
    mutated_anchor = ".portal-header-actions .portal-command-trigger kbd {\r\n  white-space: pre;\r\n  /* unclosed"
    css_with_tail = mutated_anchor + "\r\n" + css_append + ".trailing { color: #000; }\r\n"
    assert invert_6b(css_with_tail, CSS_FILE) == mutated_anchor + "\r\n.trailing { color: #000; }\r\n"
    _assert_rejected("body {}\n\r\n" + css_append[1:], CSS_FILE)
    _assert_rejected("}\r\n" + css_append[1:], CSS_FILE)
    _assert_rejected("body {}\n\n" + css_append[1:].replace("\n", "\r\n"), CSS_FILE)
    _assert_rejected("body {}\n\r\r\n" + css_append[1:].replace("\n", "\r\n"), CSS_FILE)
