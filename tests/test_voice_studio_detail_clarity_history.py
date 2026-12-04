"""Tests for VOICE-STUDIO-DETAIL-CUSTOMER-HISTORY-06D1 compatibility inverse."""
import hashlib
import json
from pathlib import Path
import subprocess
import pytest
from tests.helpers.voice_studio_detail_clarity_historical import (
    I18N_FILE,
    I18N_RECORDS,
    PORTAL_FILE,
    PORTAL_RECORDS,
    voice_studio_detail_clarity_historical_source as peel,
)
BASE_SHA = "baed92da19ddf663e7f0fb226e0c25cd17265864"
ROOT = Path(__file__).resolve().parents[1]
def _sha256(text: str) -> str: return hashlib.sha256(text.encode("utf-8")).hexdigest()
def _to_lf(text: str) -> str: return text.replace("\r\n", "\n")
def _to_crlf(text: str) -> str: return _to_lf(text).replace("\n", "\r\n")
def _read_cur(rel: str) -> str: return (ROOT / rel).read_bytes().decode("utf-8")
def _git_base(rel: str) -> str: return subprocess.check_output(["git", "show", f"{BASE_SHA}:{rel}"], cwd=ROOT).decode("utf-8")
DETAIL_BRANCH = "\n".join([
    r"    if (/^\/voice-studio\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(normalized)) {",
    '      const vaultId = normalized.split("/").pop();',
    "      return Object.freeze({",
    f"        {PORTAL_RECORDS[0]['new']}",
    "      });",
    "    }",
])
def _make_synth_portal(r1_in_can_act: bool = False, r1_detached: bool = False) -> str:
    r1, r2, r3 = PORTAL_RECORDS
    rp_body = "    return null;" if r1_in_can_act else (f"    return {{\n      {r1['new']}\n    }};" if r1_detached else DETAIL_BRANCH)
    ca_body = DETAIL_BRANCH if r1_in_can_act else "    return false;"
    return "\n".join(["  function resolvePage(path) {", rp_body, "  }", "  function canAct(page, context) {", ca_body, "  }", r2["new"], "  function renderVoiceVaultCards(items, context) {", "    return '';", "  }", "  function renderVoiceStudioDetail(page, context) {", r3["new"], "  }", "  const VIDEO_STUDIO_PLAN_STATE_LABELS = Object.freeze({", "  });"])
def test_finite_contract_covers_two_files_and_seven_records():
    assert PORTAL_FILE == "static/portal/portal.js"
    assert I18N_FILE == "static/portal/portal-i18n.js"
    assert len(PORTAL_RECORDS) == 3
    assert len(I18N_RECORDS) == 4
def test_current_sources_peel_to_git_base_byte_exact_and_preserve_crlf_and_unknown():
    for rel in (PORTAL_FILE, I18N_FILE):
        cur, base = _read_cur(rel), _git_base(rel)
        assert cur != base
        assert peel(cur, rel) == base
        assert _sha256(peel(cur, rel)) == _sha256(base)
        assert peel(_to_lf(cur), rel) == _to_lf(base)
        assert peel(_to_crlf(cur), rel) == _to_crlf(base)
        prefix = "/* keep-unknown-\u2713 */\r\n"
        assert peel(prefix + cur, rel) == prefix + base
def test_idempotence_and_all_old_identity():
    for rel in (PORTAL_FILE, I18N_FILE):
        cur, base = _read_cur(rel), _git_base(rel)
        assert peel(base, rel) == base
        assert peel(peel(cur, rel), rel) == base
        assert peel(_to_crlf(base), rel) == _to_crlf(base)
def test_foreign_file_no_signal_and_type_guards():
    cur_p, cur_i = _read_cur(PORTAL_FILE), _read_cur(I18N_FILE)
    for foreign in ("static/portal/integration.js", "other.js", ""):
        assert peel(cur_p, foreign) == cur_p
        assert peel(cur_i, foreign) == cur_i
    for rel in (PORTAL_FILE, I18N_FILE):
        for nosig in ("", "// unrelated\r\n", "  function resolvePage(path) { return null; }\n"):
            assert peel(nosig, rel) == nosig
        for bad in (None, 123, {}):
            with pytest.raises(TypeError): peel(bad, rel)
    for bad_file in (None, 123, {}):
        with pytest.raises(TypeError): peel(cur_p, bad_file)
def test_portal_negative_cases_throw():
    cur, base = _to_lf(_read_cur(PORTAL_FILE)), _to_lf(_git_base(PORTAL_FILE))
    r1, r2, r3 = PORTAL_RECORDS
    synth = _make_synth_portal()
    assert peel(synth, PORTAL_FILE) == synth.replace(r1["new"], r1["old"]).replace(r2["new"], r2["old"]).replace(r3["new"], r3["old"])
    for rec in PORTAL_RECORDS:
        with pytest.raises(ValueError): peel(cur.replace(rec["new"], rec["old"], 1), PORTAL_FILE)
    for bad in (
        cur.replace(r1["new"], f"{r1['new']}\n        {r1['new']}", 1),
        cur.replace(r2["new"], f"{r2['new']}\n{r2['new']}", 1),
        cur.replace(r3["new"], f"{r3['new']}\n{r3['new']}", 1),
        base.replace(r1["old"], f"{r1['old']}\n        {r1['old']}", 1),
        cur.replace(r1["new"], r1["new"].replace("Hồ sơ giọng và lời thoại", "Hồ sơ khác"), 1),
        cur.replace(r2["new"], r2["new"].replace("policy.toggle", "policy.changed"), 1),
        cur.replace(r3["new"], r3["new"].replace("detail.sections.history", "detail.sections.changed"), 1),
        cur.replace(r3["new"], r3["new"].replace("\n\n", "\n      <!-- x -->\n"), 1),
        _make_synth_portal(r1_in_can_act=True),
        cur.replace(r2["new"], "", 1).replace("  function canAct(page, context) {", f"{r2['new']}\n  function canAct(page, context) {{", 1),
        cur.replace(r2["new"], "", 1).replace("  function renderVoiceVaultCards(items, context) {", f"  function renderVoiceVaultCards(items, context) {{\n{r2['new']}", 1),
        cur.replace(r3["new"], "    </article>`;", 1).replace("  function renderVoiceVaultCards(items, context) {", f"  function renderVoiceVaultCards(items, context) {{\n{r3['new']}", 1),
        cur.replace(r3["new"], "    </article>`;", 1).replace("  const VIDEO_STUDIO_PLAN_STATE_LABELS = Object.freeze({", f"{r3['new']}\n  const VIDEO_STUDIO_PLAN_STATE_LABELS = Object.freeze({{", 1),
        _make_synth_portal(r1_detached=True),
    ):
        with pytest.raises(ValueError): peel(bad, PORTAL_FILE)
    for rec in PORTAL_RECORDS:
        with pytest.raises(ValueError): peel(rec["new"], PORTAL_FILE)
        with pytest.raises(ValueError): peel(f"{cur}\n{rec['new']}", PORTAL_FILE)
def test_i18n_negative_cases_throw():
    cur, base = _to_lf(_read_cur(I18N_FILE)), _to_lf(_git_base(I18N_FILE))
    for rec in I18N_RECORDS:
        for bad in (
            cur.replace(rec["new"], rec["old"], 1),
            cur.replace(f"\n{rec['new']}", "", 1),
            cur.replace(rec["new"], f"{rec['new']}\n{rec['new']}", 1),
            base.replace(rec["old"], f"{rec['old']}\n{rec['old']}", 1),
            cur.replace(rec["new"], f"{rec['new']} /* x */", 1),
            cur.replace(f"\n{rec['new']}", "", 1) + f"\nconst OTHER_ROWS = [\n{rec['new']}\n];\n",
            rec["new"],
            f"{cur}\n{rec['new']}",
        ):
            with pytest.raises(ValueError): peel(bad, I18N_FILE)
    r3 = I18N_RECORDS[2]
    with pytest.raises(ValueError): peel(cur.replace(r3["new"], r3["new"].replace("Each save creates a new version.", "Changed."), 1), I18N_FILE)
def test_new_tuple_values_cannot_hide_behind_renamed_spaced_or_escaped_keys():
    row = I18N_RECORDS[0]["new"]
    escaped = json.dumps(["composer.changed", *json.loads(row.strip().lstrip(","))[1:]], ensure_ascii=True)
    for changed in (row.replace('"composer.description",', '"composer.changed",'), row.replace('"composer.description",', '"composer.description" ,'), escaped):
        for owner in ("VOICE_STUDIO_UI_COPY_ROWS", "OTHER_ROWS"):
            with pytest.raises(ValueError): peel(f"const {owner} = [\n{changed}\n];\n", I18N_FILE)
def test_candidate_prefilter_preserves_all_ascii_escapes_whitespace_variants_and_noise_identity():
    def esc_all(s: str) -> str:
        raw = s.encode("utf-16-be")
        return "".join(f"\\u{(raw[i] << 8) | raw[i + 1]:04x}" for i in range(0, len(raw), 2))
    def values_of(row: str) -> list[str]:
        return json.loads(row.strip().lstrip(","))[1:]
    for rec in I18N_RECORDS:
        key, row = rec["key"], rec["new"]
        all_escaped = "    ,[" + ",".join(f'"{esc_all(s)}"' for s in (f"{key}.changed." + chr(0x1f600), *values_of(row))) + "]"
        variants = (
            all_escaped,
            row.replace(",[", ", ["),
            row.replace(f'"{key}",', f'"{key}" ,'),
            row.replace('"]', '" ]'),
            row.replace(f'"{key}",', f'"{key}.renamed",'),
        )
        for variant in variants:
            for prefix in ("const VOICE_STUDIO_UI_COPY_ROWS = [\n", "const OTHER_ROWS = [\n", "const VOICE_STUDIO_UI_COPY_ROWS = [\n];\nconst OTHER_ROWS = [\n"):
                with pytest.raises(ValueError):
                    peel(f"{prefix}{variant}\n];\n", I18N_FILE)
    values = values_of(I18N_RECORDS[0]["new"])
    escaped_unrelated = esc_all("Test " + chr(0x1f600))
    pre = [f'    ,["pre.{i}","Mục {i}","Item {i}","项目 {i}"]' for i in range(400)]
    suf = [f'    ,["suf.{i}","Mục {i}","Item {i}","项目 {i}"]' for i in range(400)]
    noise = "\n".join([
        *pre,
        f'    ,["escaped.unrelated","{escaped_unrelated}","\\u0054\\u0065\\u0073\\u0074","\\u6d4b\\u8bd5\\ud83d\\ude00"]',
        f'    ,["false.pos.five","{values[0]}","{values[1]}","{values[2]}","extra"]',
        f'    ,["false.pos.swap","{values[1]}","{values[0]}","{values[2]}"]',
        f'    ,["false.pos.sub","x {values[0]}","{values[1]}","{values[2]}"]',
        '    ,["malformed.row", "unterminated',
        "    ,[1, 2,",
        f'    {{"nonArray": "{values[0]}"}}',
        '    "plain string line"',
        '    // ["composer.description", "comment"]',
        *suf,
    ])
    old_rows = "\n".join(r["old"] for r in I18N_RECORDS)
    owned = f"const VOICE_STUDIO_UI_COPY_ROWS = [\n{noise}\n{old_rows}\n];\n"
    other = f"const OTHER_ROWS = [\n{noise}\n];\n"
    assert peel(owned, I18N_FILE) == f"const VOICE_STUDIO_UI_COPY_ROWS = [\n{noise}\n{old_rows}\n];\n"
    assert peel(_to_crlf(owned), I18N_FILE) == _to_crlf(f"const VOICE_STUDIO_UI_COPY_ROWS = [\n{noise}\n{old_rows}\n];\n")
    assert peel(other, I18N_FILE) == f"const OTHER_ROWS = [\n{noise}\n];\n"
