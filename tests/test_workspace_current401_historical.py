"""Behavioral pressure tests for the finite current401 history inverse."""
import hashlib
import json
import subprocess
from pathlib import Path

import pytest
from tests.helpers.voice_studio_cue_integration_historical import (
    voice_studio_cue_integration_historical_source,
)

from tests.helpers.workspace_current401_historical import (
    workspace_current401_historical_source,
)

REPO_ROOT = Path(__file__).resolve().parents[1]
TARGET_FILE = "static/portal/integration.js"
FIXTURE_PATH = REPO_ROOT / "tests" / "fixtures" / "workspace-current401-history.json"
EXPECTED_FIXTURE_SHA256 = "af4d492e1851952ae8c54a16324adb5eb5a835e125282dc19c84b8330951cf92"
EXPECTED_SPEC_ID = "AUTH-WORKSPACE-STALE-SESSION-01"
EXPECTED_BASE_SHA = "d987a9f8817bdf77991a1fa06f10d710b433ae4f"
EXPECTED_AFTER_SHA256 = "534f18e483bb57402ad6e528ca17d9be23eededbe42c60fddb11ed6f5b2593bd"
ERROR_PREFIX = "Unreviewed workspace current401 history"
STANDALONE_SIGNALS = (
    'const expectedCsrfToken = String(expectedSession.csrfToken || "");',
    'const expectedEmail = String(expectedSession.email || "");',
    "const sessionMatches = () => {",
)


def _to_eol(text: str, eol: str) -> str:
    lf = text.replace("\r\n", "\n")
    return lf.replace("\n", "\r\n") if eol == "crlf" else lf


def _flip_first_eol(text: str) -> str:
    assert "\n" in text.replace("\r\n", "\n")
    if "\r\n" in text:
        return text.replace("\r\n", "\n", 1)
    return text.replace("\n", "\r\n", 1)


def _assert_fails_closed(source: object) -> None:
    with pytest.raises(AssertionError) as exc_info:
        workspace_current401_historical_source(source, TARGET_FILE)
    assert str(exc_info.value).startswith(ERROR_PREFIX)


def _compose(
    ctx: dict,
    outer_eol: str,
    r0_eol: str,
    r1_eol: str,
    use_after: tuple[bool, bool] = (True, True),
) -> str:
    prefix, interior, suffix = (_to_eol(part, outer_eol) for part in ctx["parts"])
    rec0 = _to_eol(ctx["records"][0]["after" if use_after[0] else "before"], r0_eol)
    rec1 = _to_eol(ctx["records"][1]["after" if use_after[1] else "before"], r1_eol)
    return prefix + rec0 + interior + rec1 + suffix


def _replace_record(ctx: dict, eol: str, idx: int, replacement: str, other_after: bool = True) -> str:
    prefix, interior, suffix = (_to_eol(part, eol) for part in ctx["parts"])
    if idx == 0:
        rec0 = replacement
        rec1 = _to_eol(ctx["records"][1]["after" if other_after else "before"], eol)
    else:
        rec0 = _to_eol(ctx["records"][0]["after" if other_after else "before"], eol)
        rec1 = replacement
    return prefix + rec0 + interior + rec1 + suffix


@pytest.fixture(scope="module")
def ctx() -> dict:
    raw_fixture = FIXTURE_PATH.read_bytes().decode("utf-8").replace("\r\n", "\n")
    assert hashlib.sha256(raw_fixture.encode("utf-8")).hexdigest() == EXPECTED_FIXTURE_SHA256
    fixture = json.loads(raw_fixture)
    assert fixture["spec_id"] == EXPECTED_SPEC_ID
    assert fixture["base_sha"] == EXPECTED_BASE_SHA
    assert fixture["source_after_sha256"] == EXPECTED_AFTER_SHA256
    records = fixture["records"]
    assert isinstance(records, list) and len(records) == 2

    proc = subprocess.run(
        ["git", "show", f"{fixture['base_sha']}:{TARGET_FILE}"],
        cwd=REPO_ROOT,
        capture_output=True,
        check=True,
    )
    base_lf = proc.stdout.decode("utf-8").replace("\r\n", "\n")

    postimage_lf = base_lf
    for row in records:
        assert row["path"] == TARGET_FILE
        assert row["before"] and row["after"] and row["before"] != row["after"]
        assert postimage_lf.count(row["before"]) == 1
        postimage_lf = postimage_lf.replace(row["before"], row["after"], 1)
    assert hashlib.sha256(postimage_lf.encode("utf-8")).hexdigest() == EXPECTED_AFTER_SHA256

    b0, b1 = records[0]["before"], records[1]["before"]
    i0, i1 = base_lf.index(b0), base_lf.index(b1)
    assert i0 + len(b0) < i1
    raw_current = (REPO_ROOT / TARGET_FILE).read_bytes().decode("utf-8")
    raw_current = voice_studio_cue_integration_historical_source(raw_current, TARGET_FILE)
    return {
        "records": records,
        "base_lf": base_lf,
        "postimage_lf": postimage_lf,
        "parts": (base_lf[:i0], base_lf[i0 + len(b0) : i1], base_lf[i1 + len(b1) :]),
        "raw_current": raw_current,
    }


def test_current_file_matches_postimage_and_reverses_to_base(ctx: dict) -> None:
    raw_current = ctx["raw_current"]
    base_lf = ctx["base_lf"]
    postimage_lf = ctx["postimage_lf"]
    assert raw_current.replace("\r\n", "\n") == postimage_lf

    reversed_raw = workspace_current401_historical_source(raw_current, TARGET_FILE)
    assert reversed_raw != raw_current
    assert reversed_raw.replace("\r\n", "\n") == base_lf
    if "\r\n" in raw_current and "\n" not in raw_current.replace("\r\n", ""):
        assert reversed_raw == _to_eol(base_lf, "crlf")
    elif "\r\n" not in raw_current:
        assert reversed_raw == base_lf
    assert workspace_current401_historical_source(reversed_raw, TARGET_FILE) == reversed_raw

    assert workspace_current401_historical_source(postimage_lf, TARGET_FILE) == base_lf
    postimage_crlf = _to_eol(postimage_lf, "crlf")
    base_crlf = _to_eol(base_lf, "crlf")
    assert workspace_current401_historical_source(postimage_crlf, TARGET_FILE) == base_crlf
    assert workspace_current401_historical_source(base_lf, TARGET_FILE) == base_lf
    assert workspace_current401_historical_source(base_crlf, TARGET_FILE) == base_crlf


@pytest.mark.parametrize("outer_eol", ["lf", "crlf"])
@pytest.mark.parametrize("r0_eol", ["lf", "crlf"])
@pytest.mark.parametrize("r1_eol", ["lf", "crlf"])
def test_outer_and_per_record_eol_combinations(
    ctx: dict, outer_eol: str, r0_eol: str, r1_eol: str
) -> None:
    source = _compose(ctx, outer_eol, r0_eol, r1_eol, (True, True))
    expected = _compose(ctx, outer_eol, r0_eol, r1_eol, (False, False))
    result = workspace_current401_historical_source(source, TARGET_FILE)
    assert result == expected
    assert result != source
    assert workspace_current401_historical_source(result, TARGET_FILE) == result


@pytest.mark.parametrize("eol", ["lf", "crlf"])
def test_unknown_unicode_percent_html_and_outside_drift_preserved(ctx: dict, eol: str) -> None:
    nl = "\r\n" if eol == "crlf" else "\n"
    u_prefix = f"// Prefix UTF-8 nhật ký 🚀 %20 %E2%9C%93 <div data-x='a&amp;b'></div>{nl}"
    u_interior = f"  // Interior drift café %2F <span>giữ nguyên</span> — 🔒{nl}"
    u_suffix = f"{nl}// Suffix drift Tiếng Việt %3D <script>/* literal */</script> ✨{nl}"
    outside_drift = f"function unrelatedOutsideDrift() {{ return 'Tiếng Việt %20 &amp;'; }}{nl}"
    prefix, interior, suffix = (_to_eol(part, eol) for part in ctx["parts"])
    rec0_after = _to_eol(ctx["records"][0]["after"], eol)
    rec0_before = _to_eol(ctx["records"][0]["before"], eol)
    rec1_after = _to_eol(ctx["records"][1]["after"], eol)
    rec1_before = _to_eol(ctx["records"][1]["before"], eol)

    source = u_prefix + outside_drift + prefix + rec0_after + u_interior + interior + rec1_after + suffix + u_suffix
    expected = u_prefix + outside_drift + prefix + rec0_before + u_interior + interior + rec1_before + suffix + u_suffix
    result = workspace_current401_historical_source(source, TARGET_FILE)
    assert result == expected
    assert workspace_current401_historical_source(result, TARGET_FILE) == result


@pytest.mark.parametrize("eol", ["lf", "crlf"])
def test_no_signal_target_returns_exact_identity(ctx: dict, eol: str) -> None:
    nl = "\r\n" if eol == "crlf" else "\n"
    unrelated = (
        _to_eol(ctx["base_lf"], eol)
        + f"{nl}function unrelatedPublishReviewPack(t) {{ const expectedCsrfToken = String(t || ''); return expectedCsrfToken; }}{nl}"
    )
    result = workspace_current401_historical_source(unrelated, TARGET_FILE)
    assert result == unrelated and result is unrelated
    plain = f"const x = 'plain %20 café';{nl}"
    plain_result = workspace_current401_historical_source(plain, TARGET_FILE)
    assert plain_result == plain and plain_result is plain


@pytest.mark.parametrize(
    "foreign_file",
    ["static/portal/portal.js", "app.py", "", "static/portal/integration.js.bak"],
)
def test_foreign_file_returns_exact_input(ctx: dict, foreign_file: str) -> None:
    for payload in (
        ctx["postimage_lf"],
        _to_eol(ctx["postimage_lf"], "crlf"),
        STANDALONE_SIGNALS[0],
    ):
        result = workspace_current401_historical_source(payload, foreign_file)
        assert result == payload and result is payload


@pytest.mark.parametrize("bad_source", [None, b"static", 123, ["a"], {"k": "v"}])
@pytest.mark.parametrize("file_path", [TARGET_FILE, "static/portal/portal.js"])
def test_non_string_source_fails_closed(bad_source: object, file_path: str) -> None:
    with pytest.raises(AssertionError) as exc_info:
        workspace_current401_historical_source(bad_source, file_path)
    assert str(exc_info.value).startswith(ERROR_PREFIX)


@pytest.mark.parametrize("eol", ["lf", "crlf"])
@pytest.mark.parametrize("idx", [0, 1])
def test_missing_and_within_record_mixed_eol_fail_closed(ctx: dict, eol: str, idx: int) -> None:
    use_after = (False, True) if idx == 0 else (True, False)
    _assert_fails_closed(_compose(ctx, eol, eol, eol, use_after))
    mixed_rec = _flip_first_eol(_to_eol(ctx["records"][idx]["after"], eol))
    _assert_fails_closed(_replace_record(ctx, eol, idx, mixed_rec))


@pytest.mark.parametrize("eol", ["lf", "crlf"])
@pytest.mark.parametrize("idx", [0, 1])
def test_altered_record_fails_closed(ctx: dict, eol: str, idx: int) -> None:
    original = _to_eol(ctx["records"][idx]["after"], eol)
    altered = (
        original.replace('"object"', '"string"', 1)
        if idx == 0
        else original.replace("error.status !== 401", "error.status !== 403", 1)
    )
    assert altered != original
    _assert_fails_closed(_replace_record(ctx, eol, idx, altered, other_after=True))
    _assert_fails_closed(_replace_record(ctx, eol, idx, altered, other_after=False))


@pytest.mark.parametrize("eol", ["lf", "crlf"])
@pytest.mark.parametrize("idx", [0, 1])
def test_duplicate_variants_fail_closed(ctx: dict, eol: str, idx: int) -> None:
    base_post = _compose(ctx, eol, eol, eol, (True, True))
    sep = "\r\n\r\n" if eol == "crlf" else "\n\n"
    other_eol = "crlf" if eol == "lf" else "lf"
    dup_same = _to_eol(ctx["records"][idx]["after"], eol)
    dup_opposite = _to_eol(ctx["records"][idx]["after"], other_eol)
    dup_mixed = _flip_first_eol(dup_same)
    for extra in (dup_same, dup_opposite, dup_mixed):
        _assert_fails_closed(base_post + sep + extra + sep)


@pytest.mark.parametrize("eol", ["lf", "crlf"])
@pytest.mark.parametrize("idx", [0, 1])
def test_partial_record_fails_closed(ctx: dict, eol: str, idx: int) -> None:
    lines = ctx["records"][idx]["after"].split("\n")
    partial_lf = "\n".join(lines[:-1]) if idx == 0 else "\n".join(lines[:15])
    assert partial_lf != ctx["records"][idx]["after"]
    partial = _to_eol(partial_lf, eol)
    _assert_fails_closed(_replace_record(ctx, eol, idx, partial, other_after=True))
    _assert_fails_closed(_replace_record(ctx, eol, idx, partial, other_after=False))


@pytest.mark.parametrize("eol", ["lf", "crlf"])
@pytest.mark.parametrize("signal", STANDALONE_SIGNALS)
def test_standalone_and_remaining_partial_signals_fail_closed(
    ctx: dict, eol: str, signal: str
) -> None:
    sep = "\r\n" if eol == "crlf" else "\n"
    base = _to_eol(ctx["base_lf"], eol)
    post = _to_eol(ctx["postimage_lf"], eol)
    _assert_fails_closed(base + sep + signal + sep)
    _assert_fails_closed(post + sep + signal + sep)
