from __future__ import annotations

import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from tests.helpers.voice_studio_action_feedback_historical import (  # noqa: E402
    voice_studio_action_feedback_historical_source as fn,
)

FIXTURE_PATH = ROOT / "tests" / "fixtures" / "voice-studio-action-feedback-history.json"
FIXTURE_SHA256 = "d4b95cc0cd06ad3dc096cd66ae6a610310ab61444158a73339e77bf6c1400015"
FIXTURE_BYTES = 39052
BASE_SHA = "28f3f346046bcf038932d024758581d7c5c43c0d"
NS = "customerVoiceStudio.feedback.action."
INTEGRATION_FILE = "static/portal/integration.js"
I18N_FILE = "static/portal/portal-i18n.js"
SUBDUB_COPY_OLD = (
    "Cần tài khoản đã nạp Xu. Cước dịch trực tiếp bằng hai lần cước Phụ đề & Lồng tiếng thông thường.",
    "An account topped up with Xu is required. Live translation costs twice the standard Subtitles & Dubbing rate.",
    "需要已充值 Xu 的账户。实时翻译费用为常规字幕与配音费用的两倍。",
)
SUBDUB_COPY_NEW = (
    "Cần tài khoản đã nạp Xu để sử dụng dịch trực tiếp.",
    "An account topped up with Xu is required to use live translation.",
    "需要已充值 Xu 的账户才能使用实时翻译。",
)
MUTATION_END_RE = re.compile(r"\r?\n  \}(?=[ \t]*(?://[^\r\n]*)?(?:\r?\n|$))")
ANCHORS = {
    "integration-00": ("  function voiceStudioFeedbackText(", "  function validVoiceStudioScriptId(", False),
    "integration-01": ("  async function voiceStudioMutation(", "\n  }", "mutation"),
    "integration-02": ('      if (action === "voice-vault-create") {', '      if (action === "voice-vault-update") {', False),
    "integration-03": ('      if (action === "voice-vault-update") {', '      if (["voice-vault-archive"', False),
    "integration-04": ('      if (["voice-vault-archive"', '      if (action === "voice-vault-compose") {', False),
    "integration-05": ('      if (["voice-vault-archive"', '      if (action === "voice-vault-compose") {', False),
    "integration-06": ('      if (action === "voice-vault-compose") {', '      if (action === "voice-script-create") {', False),
    "integration-07": ('      if (action === "voice-script-create") {', '      if (action === "voice-script-update") {', False),
    "integration-08": ('      if (action === "voice-script-update") {', '      if (["voice-script-archive"', False),
    "integration-09": ('      if (["voice-script-archive"', '      if (action === "voice-script-cue-sheet") {', False),
    "integration-10": ("      const editorialError =", "    } finally {\n      if (featureSubmission) {", False),
    "i18n-00": ("    VOICE_STUDIO_UI_COPY_ROWS.forEach", "  const VOICE_UI_COPY_ROWS = [", True),
}


def _load_authority() -> dict:
    raw = FIXTURE_PATH.read_bytes().replace(b"\r\n", b"\n")
    assert len(raw) == FIXTURE_BYTES
    assert hashlib.sha256(raw).hexdigest() == FIXTURE_SHA256
    return json.loads(raw.decode("utf-8"))


def _git_show_base(rel_path: str) -> str:
    proc = subprocess.run(
        ["git", "show", f"{BASE_SHA}:{rel_path}"],
        cwd=ROOT,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=False,
    )
    assert proc.returncode == 0, proc.stderr.decode("utf-8", errors="replace")
    return proc.stdout.decode("utf-8")


def _expect_raises(exc_type: type[BaseException], callable_obj, *args) -> None:
    try:
        callable_obj(*args)
    except exc_type:
        return
    raise AssertionError(f"Expected {exc_type.__name__} for {args[1:]!r}")


def _owner_window(text: str, rec_id: str) -> tuple[int, int]:
    start_m, end_m, mode = ANCHORS[rec_id]
    s_idx = text.index(start_m) + len(start_m)
    if mode == "mutation":
        m = MUTATION_END_RE.search(text, s_idx)
        assert m is not None
        e_idx = m.start()
    else:
        e_idx = text.index(end_m) + (len(end_m) if mode else 0)
    assert s_idx <= e_idx
    return s_idx, e_idx


def _apply_forward(base_text: str, records: list[dict]) -> str:
    cur = base_text
    min_pos = 0
    for rec in records:
        s_idx, e_idx = _owner_window(cur, rec["id"])
        hit = cur.index(rec["before"], max(s_idx, min_pos), e_idx)
        assert cur.find(rec["before"], hit + 1, e_idx) == -1
        cur = cur[:hit] + rec["after"] + cur[hit + len(rec["before"]) :]
        min_pos = hit + len(rec["after"])
    return cur


def _load_state() -> tuple[dict, str, str, str, str]:
    data = _load_authority()
    base_int = _git_show_base(INTEGRATION_FILE)
    base_i18n = _git_show_base(I18N_FILE)
    cand_int = _apply_forward(base_int, data["records"][:11])
    cand_i18n = _apply_forward(base_i18n, data["records"][11:])
    for old, new in zip(SUBDUB_COPY_OLD, SUBDUB_COPY_NEW):
        cand_i18n = cand_i18n.replace(old, new)
    return data, base_int, base_i18n, cand_int, cand_i18n


def test_fixture_authority_schema_and_counts() -> None:
    data = _load_authority()
    assert isinstance(data.get("spec_id"), str) and data["spec_id"].strip()
    assert data.get("base_sha") == BASE_SHA
    assert isinstance(data.get("namespace"), str) and data["namespace"].rstrip(".") == NS.rstrip(".")
    assert len(data["actions"]) == 18
    assert [r["id"] for r in data["records"]] == [f"integration-{i:02d}" for i in range(11)] + ["i18n-00"]
    assert all(r["file"] == INTEGRATION_FILE for r in data["records"][:11])
    assert data["records"][11]["file"] == I18N_FILE
    rows = data["added_rows"]
    assert len(rows) == 44 and len({r["key"] for r in rows}) == 44
    assert all(r["key"].startswith(NS) and r["vi"] and r["en"] and r["zh"] for r in rows)


def _verify_physical_source(phys: str, cand: str, base: str, rel_path: str) -> None:
    crlf = phys.count("\r\n")
    if phys.count("\r") != crlf or (crlf and phys.count("\n") != crlf):
        raise ValueError(f"non-uniform EOL in {rel_path}")
    assert (phys.replace("\r\n", "\n") if crlf else phys) in (cand, base)
    assert fn(phys, rel_path) == (base.replace("\n", "\r\n") if crlf else base)


def test_physical_source_matches_candidate_and_inverses_to_base() -> None:
    _, base_int, base_i18n, cand_int, cand_i18n = _load_state()
    phys_int = (ROOT / INTEGRATION_FILE).read_bytes().decode("utf-8")
    phys_i18n = (ROOT / I18N_FILE).read_bytes().decode("utf-8")
    _verify_physical_source(phys_int, cand_int, base_int, INTEGRATION_FILE)
    _verify_physical_source(phys_i18n, cand_i18n, base_i18n, I18N_FILE)
    assert fn(cand_int, INTEGRATION_FILE) == base_int
    assert fn(cand_i18n, I18N_FILE) == base_i18n


def test_identity_idempotence_eol_backslash_foreign_and_type_guards() -> None:
    _, base_int, base_i18n, cand_int, cand_i18n = _load_state()
    assert fn(base_int, INTEGRATION_FILE) is base_int
    assert fn(base_i18n, I18N_FILE) is base_i18n
    rev_int = fn(cand_int, INTEGRATION_FILE)
    rev_i18n = fn(cand_i18n, I18N_FILE)
    assert fn(rev_int, INTEGRATION_FILE) is rev_int
    assert fn(rev_i18n, I18N_FILE) is rev_i18n
    assert fn(cand_int.replace("\n", "\r\n"), INTEGRATION_FILE) == base_int.replace("\n", "\r\n")
    assert fn(cand_i18n.replace("\n", "\r\n"), I18N_FILE) == base_i18n.replace("\n", "\r\n")
    assert fn(cand_int, "static\\portal\\integration.js") == base_int
    assert fn(cand_i18n, "static\\portal\\portal-i18n.js") == base_i18n
    for foreign in ("static/portal/portal.js", "other/integration.js", "static\\portal\\portal.js", ""):
        sample = f"{cand_int}\n// VOICE_STUDIO_ACTION_FEEDBACK_COPY_ROWS"
        assert fn(sample, foreign) is sample
    for bad_src in (None, 123, b"bytes", ["x"]):
        _expect_raises(TypeError, fn, bad_src, INTEGRATION_FILE)
        _expect_raises(TypeError, fn, bad_src, "static/portal/portal.js")
    for bad_file in (None, 123, Path(INTEGRATION_FILE), ["x"]):
        _expect_raises(TypeError, fn, base_int, bad_file)


def test_unknown_bytes_nested_mutation_braces_and_generic_text_identity() -> None:
    data, base_int, base_i18n, cand_int, cand_i18n = _load_state()
    nested = "\n    if (false) {\n      const nested = 1;\n    }\n"
    mut_anchor = ANCHORS["integration-01"][0]
    vault_ops_anchor = ANCHORS["integration-04"][0]
    pre, suf, internal = "// unknown prefix\r\n", "\r\n// unknown suffix\r\n", "\n    // internal comment\r\n"
    mod_cand = pre + cand_int.replace(mut_anchor, mut_anchor + nested, 1).replace(vault_ops_anchor, vault_ops_anchor + internal, 1) + suf
    exp_base = pre + base_int.replace(mut_anchor, mut_anchor + nested, 1).replace(vault_ops_anchor, vault_ops_anchor + internal, 1) + suf
    assert fn(mod_cand, INTEGRATION_FILE) == exp_base
    i18n_anchor = ANCHORS["i18n-00"][0]
    mod_i18n = pre + cand_i18n.replace(i18n_anchor, i18n_anchor + internal, 1) + suf
    exp_i18n = pre + base_i18n.replace(i18n_anchor, i18n_anchor + internal, 1) + suf
    assert fn(mod_i18n, I18N_FILE) == exp_i18n
    generic_row = data["added_rows"][25]
    reused_line = f'  ["oldGenericPending", {json.dumps(generic_row["vi"], ensure_ascii=False)}, "ZZZ unrelated English.", "ZZZ 无关文案。"],\n'
    base_with_generic = base_i18n + reused_line
    assert fn(base_with_generic, I18N_FILE) is base_with_generic and fn(cand_i18n + reused_line, I18N_FILE) == base_with_generic
    row0 = data["added_rows"][0]
    for partial in (
        f'  ["oldEnOnly", "ZZZ van ban khac.", {json.dumps(row0["en"])}, "ZZZ 无关文案。"],\n',
        f"  , ['oldZhOnly', 'ZZZ van ban khac.', 'ZZZ unrelated.', '{row0['zh']}']\n",
        f'  ["oldViEn", {json.dumps(row0["vi"], ensure_ascii=False)}, {json.dumps(row0["en"])}, "ZZZ 无关文案。"],\n',
        f"  , ['oldViZh', '{row0['vi']}', 'ZZZ unrelated.', '{row0['zh']}']\n",
        f'  ["oldEnZh", "ZZZ van ban khac.", {json.dumps(row0["en"])}, {json.dumps(row0["zh"], ensure_ascii=False)}],\n',
    ):
        b_part = base_i18n + partial
        assert fn(b_part, I18N_FILE) is b_part and fn(cand_i18n + partial, I18N_FILE) == b_part


def test_negative_every_integration_record_vectors() -> None:
    data, _, _, cand_int, _ = _load_state()
    for rec in data["records"][:11]:
        after, before = rec["after"], rec["before"]
        _expect_raises(ValueError, fn, cand_int.replace(after, before, 1), INTEGRATION_FILE)
        _expect_raises(ValueError, fn, cand_int.replace(after, after[: max(20, len(after) // 2)], 1), INTEGRATION_FILE)
        _expect_raises(ValueError, fn, cand_int.replace(after, after + "\n" + after, 1), INTEGRATION_FILE)
        _expect_raises(ValueError, fn, cand_int.replace(after, after.replace("(", "(/*alt*/", 1), 1), INTEGRATION_FILE)
        reverted_one = cand_int.replace(after, before, 1)
        if rec["id"] == "integration-05":
            mark = ANCHORS["integration-06"][0]
            wrong_owner = reverted_one.replace(mark, mark + "\n" + after, 1)
        else:
            mark = ANCHORS[rec["id"]][0]
            wrong_owner = reverted_one.replace(mark, after + "\n" + mark, 1)
        _expect_raises(ValueError, fn, wrong_owner, INTEGRATION_FILE)
        if "\n" in after:
            _expect_raises(ValueError, fn, cand_int.replace(after, after.replace("\n", "\r\n", 1), 1), INTEGRATION_FILE)


def test_negative_reorder_anchor_and_residual_integration_vectors() -> None:
    data, base_int, _, cand_int, _ = _load_state()
    recs = data["records"][:11]
    r2, r3, r4, r5 = recs[2]["after"], recs[3]["after"], recs[4]["after"], recs[5]["after"]
    _expect_raises(ValueError, fn, cand_int.replace(r4, "__R5__", 1).replace(r5, r4, 1).replace("__R5__", r5, 1), INTEGRATION_FILE)
    _expect_raises(ValueError, fn, cand_int.replace(r2, "__R3__", 1).replace(r3, r2, 1).replace("__R3__", r3, 1), INTEGRATION_FILE)
    dup_anchor = "  function validVoiceStudioScriptId("
    _expect_raises(ValueError, fn, cand_int + f"\n{dup_anchor}x) {{}}\n", INTEGRATION_FILE)
    _expect_raises(ValueError, fn, cand_int.replace("  async function voiceStudioMutation(", "  async function renamedMutation(", 1), INTEGRATION_FILE)
    r0 = recs[0]["after"]
    _expect_raises(ValueError, fn, cand_int + "\n" + r0.replace("\n", "\r\n", 1), INTEGRATION_FILE)
    _expect_raises(ValueError, fn, cand_int + '\n  toast(voiceStudioActionFeedbackText("voice-studio-filter", "extra"));\n', INTEGRATION_FILE)
    _expect_raises(ValueError, fn, base_int + "\n" + r0[: len(r0) // 2], INTEGRATION_FILE)


def test_negative_i18n_record_escaped_renamed_and_detached_rows() -> None:
    data, _, base_i18n, _, cand_i18n = _load_state()
    rec = data["records"][11]
    after, before = rec["after"], rec["before"]
    row0 = data["added_rows"][0]
    short0 = row0["key"][len(NS) :]
    lines = after.split("\n")
    partial_43 = "\n".join([lines[0], *lines[2:]])
    _expect_raises(ValueError, fn, cand_i18n.replace(after, partial_43, 1), I18N_FILE)
    _expect_raises(ValueError, fn, cand_i18n.replace(after, after[: len(after) // 2], 1), I18N_FILE)
    _expect_raises(ValueError, fn, cand_i18n.replace(after, after + "\n" + after, 1), I18N_FILE)
    _expect_raises(ValueError, fn, cand_i18n.replace(lines[1], lines[1] + "\n" + lines[1], 1), I18N_FILE)
    _expect_raises(ValueError, fn, cand_i18n.replace(row0["vi"], row0["vi"] + "!", 1), I18N_FILE)
    _expect_raises(ValueError, fn, cand_i18n.replace(after, after.replace("\n", "\r\n", 1), 1), I18N_FILE)
    body_only = after[: -len(before)]
    reverted = cand_i18n.replace(after, before, 1)
    _expect_raises(ValueError, fn, reverted.replace(ANCHORS["i18n-00"][0], body_only + ANCHORS["i18n-00"][0], 1), I18N_FILE)
    _expect_raises(ValueError, fn, cand_i18n + f"\n{ANCHORS['i18n-00'][0]}();\n", I18N_FILE)
    _expect_raises(ValueError, fn, cand_i18n.replace(f'"{short0}"', '"\\u0070rofileCreated"', 1), I18N_FILE)
    _expect_raises(ValueError, fn, cand_i18n.replace(f'"{short0}"', f'"{short0}Renamed"', 1), I18N_FILE)
    vals_json = f'{json.dumps(row0["vi"], ensure_ascii=False)}, {json.dumps(row0["en"])}, {json.dumps(row0["zh"], ensure_ascii=False)}'
    for detached in (
        f'  ["{short0}", {vals_json}],\n',
        f'  ["\\u0070rofileCreated", {vals_json}],\n',
        f"  , ['\\x70rofileCreated', '{row0['vi']}', '{row0['en']}', '{row0['zh']}']\n",
        f'  ["\\u0072enamedKey", {vals_json}],\n',
        f'  ["{short0}Renamed", {vals_json}],\n',
        f'  ["renamedAway", {vals_json}],\n',
        f"  , ['renamedAway', '{row0['vi']}', '{row0['en']}', '{row0['zh']}']\n",
        f'  const _extraKey = "{short0}";\n',
        f'  const _extraNs = "{row0["key"]}";\n',
    ):
        _expect_raises(ValueError, fn, base_i18n + detached, I18N_FILE)
        _expect_raises(ValueError, fn, cand_i18n + detached, I18N_FILE)


def test_fixture_and_physical_eol_variants() -> None:
    import sys
    from pathlib import Path
    from unittest.mock import patch
    exp_len, exp_sha = 39052, "d4b95cc0cd06ad3dc096cd66ae6a610310ab61444158a73339e77bf6c1400015"
    lf_raw = FIXTURE_PATH.read_bytes().replace(b"\r\n", b"\n")
    crlf_raw = lf_raw.replace(b"\n", b"\r\n")
    norm_crlf = crlf_raw.replace(b"\r\n", b"\n")
    assert len(crlf_raw) > exp_len and hashlib.sha256(crlf_raw).hexdigest() != exp_sha
    assert norm_crlf == lf_raw and all(len(b) == exp_len and hashlib.sha256(b).hexdigest() == exp_sha for b in (lf_raw, norm_crlf))
    hmod, orig_rb = sys.modules[fn.__module__], Path.read_bytes
    saved, fx_pair = hmod._CACHED_FIXTURE, []
    try:
        for sim in (lf_raw, crlf_raw):
            hmod._CACHED_FIXTURE = None
            with patch.object(Path, "read_bytes", lambda s, b=sim: b if s.name == FIXTURE_PATH.name else orig_rb(s)):
                fx_pair.append(hmod._load_fixture())
                assert len(_load_authority()["added_rows"]) == 44
        assert fx_pair[0] == fx_pair[1] and len(fx_pair[0].short_keys) == 44
        hmod._CACHED_FIXTURE = None
        with patch.object(Path, "read_bytes", lambda s, b=lf_raw.replace(b"\n", b"\r", 1): b if s.name == FIXTURE_PATH.name else orig_rb(s)):
            _expect_raises(ValueError, hmod._load_fixture)
            _expect_raises(AssertionError, _load_authority)
    finally:
        hmod._CACHED_FIXTURE = saved
    _, base_int, base_i18n, cand_int, cand_i18n = _load_state()
    for cand, base, rel in ((cand_int, base_int, INTEGRATION_FILE), (cand_i18n, base_i18n, I18N_FILE)):
        for src in (cand, base, cand.replace("\n", "\r\n"), base.replace("\n", "\r\n")):
            _verify_physical_source(src, cand, base, rel)
        for bad in (cand.replace("\n", "\r\n", 1), cand.replace("\n", "\r", 1), cand.replace("\n", "\r\n").replace("\r\n", "\r", 1)):
            _expect_raises(ValueError, _verify_physical_source, bad, cand, base, rel)
        _expect_raises(AssertionError, _verify_physical_source, cand + "\n// bad\n", cand, base, rel)
