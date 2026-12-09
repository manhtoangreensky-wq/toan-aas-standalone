"""Pressure tests for the finite Voice upload selection historical adapter."""
from functools import lru_cache; import hashlib; from pathlib import Path; import subprocess

import pytest; import tests.helpers.voice_upload_selection_historical as helper_mod; from tests.helpers.voice_upload_selection_historical import voice_upload_selection_historical_source
from tests.helpers.music_upload_copilot_historical import music_upload_copilot_historical_source
from tests.helpers.voice_music_ui_historical import voice_music_ui_historical_source
from tests.helpers.voice_studio_detail_clarity_historical import voice_studio_detail_clarity_historical_source
from tests.helpers.voice_studio_detail_label_historical import voice_studio_detail_label_historical_source

ROOT = Path(__file__).resolve().parents[1]
BASE_SHA = "ebd5a96712529995b062655d31f922529fc7e8a2"
PORTAL_FILE, I18N_FILE = "static/portal/portal.js", "static/portal/portal-i18n.js"
ERROR_MATCH = "Unreviewed Voice upload selection history"
CURRENT_LF_SHA256 = {PORTAL_FILE: "94a8d5c8fee91dffe238eb15e192926ca2a808280eddb9c33e63ca0d360f5e64", I18N_FILE: "06c57f7ed40931c4ad6dabb0d282d2961a18a17df0c412434396e073f7c70fc4"}
BASE_LF_SHA256 = {PORTAL_FILE: "3505df3b9e2cf991f97a2380364ceebab7f624795f2305fe085d62a6769a4b44", I18N_FILE: "9cc0380c5b82ca003255951eb0c1312fe936abcef04489b17bdbd2701f52f72a"}
PORTAL_OWNER_OPEN = ('    if (voiceTask) {\n' '      const localSttSettingsEnabled = route === "/voice/stt" && context.session\n' '        && context.session.authenticated === true && context.session.csrfReady === true;\n' '      const fields = page.fields.map((field) => ({\n' '        ...field,\n' '        labelKey: `voiceUi.field.${field.name}.label`,')
PORTAL_OWNER_CLOSE = "\n      }));"
PORTAL_PREV = '        helpKey: field.help ? `voiceUi.field.${field.name}.help` : undefined,\n'
PORTAL_ROW = '        stagedHelpKey: field.type === "file" ? "voiceUi.form.staged" : undefined,\n'
PORTAL_NEXT = '        checkboxLabelKey: field.type === "checkbox" ? "voiceUi.field.consent.confirm" : undefined,\n'
I18N_OWNER_OPEN, I18N_OWNER_CLOSE = "  const VOICE_UI_COPY_ROWS = [", "\n  ];"
I18N_ROW = '    ["form.staged","Đã chọn {count} tệp. Bạn không cần chọn lại khi tiếp tục.","Files selected: {count}. You do not need to select them again to continue.","已选择 {count} 个文件。继续时无需重新选择。"],\n'
I18N_NEXT = '    ["form.textCount","{words} từ · {characters} ký tự","{words} words · {characters} characters","{words} 个词段 · {characters} 个字符"],\n'
SUBDUB_FALLBACK_MARKER = "    const extensionBalanceFallback = {"
SUBDUB_BANNER_MARKER = "    const extensionBannerHtml = `"
SUBDUB_BALANCE_NEW = '<span>${safeText(extensionBalanceFallback)}</span>'
SUBDUB_BALANCE_OLD = '<span>${safeText(uiText("subdubExtensionUi.balanceBody", "Cần tài khoản đã nạp Xu để sử dụng dịch trực tiếp."))}</span>'


def _sha256(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def _assert_hashed_eq(actual: str, expected: str) -> None:
    assert _sha256(actual) == _sha256(expected) and actual == expected


def _strip_subdub_fallback(source: str) -> str:
    if SUBDUB_FALLBACK_MARKER not in source:
        return source
    start = source.index(SUBDUB_FALLBACK_MARKER)
    banner = source.index(SUBDUB_BANNER_MARKER, start)
    suffix = source[banner:].replace(SUBDUB_BALANCE_NEW, SUBDUB_BALANCE_OLD, 1)
    assert suffix != source[banner:]
    return source[:start] + suffix


def _raw_current(rel: str) -> str:
    with (ROOT / rel).open(encoding="utf-8", newline="") as handle:
        source = music_upload_copilot_historical_source(handle.read(), rel)
    source = _strip_subdub_fallback(source) if rel == PORTAL_FILE else source
    return voice_music_ui_historical_source(voice_studio_detail_label_historical_source(voice_studio_detail_clarity_historical_source(source, rel), rel), rel)


@lru_cache(maxsize=2)
def _current_lf(rel: str) -> str:
    return _raw_current(rel).replace("\r\n", "\n")


@lru_cache(maxsize=2)
def _base_lf(rel: str) -> str:
    proc = subprocess.run(["git", "-C", str(ROOT), "show", f"{BASE_SHA}:{rel}"], check=True, capture_output=True)
    return proc.stdout.decode("utf-8").replace("\r\n", "\n")


def _span(text: str, start_m: str, end_m: str) -> tuple[int, int]:
    start = text.index(start_m)
    return start, text.index(end_m, start + len(start_m)) + len(end_m)


def _replace_span(text: str, start_m: str, end_m: str, old: str, new: str) -> str:
    start, end = _span(text, start_m, end_m)
    block = text[start:end]
    assert block.count(old) == 1
    return text[:start] + block.replace(old, new, 1) + text[end:]


def _fresh_copy(text: str, marker: str = "!") -> str:
    copy = (marker + text)[1:]
    assert copy == text and copy is not text
    return copy


@pytest.mark.parametrize("rel", [PORTAL_FILE, I18N_FILE])
def test_real_current_files_restore_exact_git_base_hashes(rel: str) -> None:
    raw_current, current, base = _raw_current(rel), _current_lf(rel), _base_lf(rel)
    assert _sha256(current) == CURRENT_LF_SHA256[rel] and _sha256(base) == BASE_LF_SHA256[rel] and current != base
    restored_raw = voice_upload_selection_historical_source(raw_current, rel)
    expected_raw = base.replace("\n", "\r\n") if "\r\n" in raw_current else base
    assert restored_raw is not raw_current
    _assert_hashed_eq(restored_raw, expected_raw)
    restored_lf = voice_upload_selection_historical_source(current, rel)
    assert restored_lf is not current
    _assert_hashed_eq(restored_lf, base)


@pytest.mark.parametrize("rel", [PORTAL_FILE, I18N_FILE])
def test_noop_identity_for_base_distinct_copies_and_unrelated_comments(rel: str) -> None:
    base = _base_lf(rel)
    base_crlf = base.replace("\n", "\r\n")
    om, cm = (PORTAL_OWNER_OPEN, PORTAL_OWNER_CLOSE) if rel == PORTAL_FILE else (I18N_OWNER_OPEN, I18N_OWNER_CLOSE)
    s, e = _span(base, om, cm)
    foreign = '\n// stagedHelpKey\n// form.staged\n// voiceUi.form.staged\n  if (docTranslateTask) {\n    const f = { stagedHelpKey: field.type === "file" ? "docTranslate.form.staged" : undefined };\n  }\n' if rel == PORTAL_FILE else '\n// ["form.staged","Đã chọn"]\n// form.staged\n  const DOC_COPY = [\n    ["form.staged","Tệp đã chọn","File selected","已选文件"],\n  ];\n'
    for seed in (base, base_crlf, "", "const older = true;\n", "const older = true;\r\n", base[:s] + base[e:], base + "\r\n// MIXED\r\n", base_crlf + "\n// MIXED\n", base + foreign, foreign + base):
        assert voice_upload_selection_historical_source(seed, rel) is seed
        if len(seed) >= 2:
            a, b = _fresh_copy(seed, "!"), _fresh_copy(seed, "?")
            assert voice_upload_selection_historical_source(a, rel) is a and voice_upload_selection_historical_source(b, rel) is b


def test_type_guards_and_foreign_file_identity() -> None:
    p_cur, i_cur = _current_lf(PORTAL_FILE), _current_lf(I18N_FILE)
    for bad_src in (None, b"bytes", 123, True, ["line"], {"source": p_cur}):
        for fn_file in (PORTAL_FILE, I18N_FILE, "static/portal/integration.js"):
            with pytest.raises(TypeError):
                voice_upload_selection_historical_source(bad_src, fn_file)
    for bad_file in (None, b"static/portal/portal.js", 42, Path(PORTAL_FILE), [PORTAL_FILE]):
        for payload in (p_cur, i_cur, p_cur.replace("\n", "\r\n")):
            with pytest.raises(TypeError):
                voice_upload_selection_historical_source(payload, bad_file)
    p_mal, i_mal = p_cur.replace(PORTAL_ROW, PORTAL_ROW * 2, 1), i_cur.replace(I18N_ROW, I18N_ROW * 2, 1)
    for wrong_file in ("static/portal/integration.js", "portal.js", "portal-i18n.js", "static\\portal\\portal.js", "extra/static/portal/portal.js", "static/portal/portal.js/", "./static/portal/portal-i18n.js", ""):
        for payload in (p_cur, i_cur, _base_lf(PORTAL_FILE), _base_lf(I18N_FILE), p_mal, i_mal):
            assert voice_upload_selection_historical_source(payload, wrong_file) is payload


@pytest.mark.parametrize("rel", [PORTAL_FILE, I18N_FILE])
def test_wrappers_crlf_outer_mixed_eol_preserved_and_idempotent(rel: str, tmp_path: Path) -> None:
    cur, base = _current_lf(rel), _base_lf(rel)
    cur_crlf, base_crlf = cur.replace("\n", "\r\n"), base.replace("\n", "\r\n")
    crlf_disk = tmp_path / Path(rel).name
    crlf_disk.write_bytes(cur_crlf.encode("utf-8"))
    with crlf_disk.open(encoding="utf-8", newline="") as handle:
        disk_raw = handle.read()
    assert "\r\n" in disk_raw
    _assert_hashed_eq(voice_upload_selection_historical_source(disk_raw, rel), base_crlf)
    for source, expected in (
        (cur_crlf, base_crlf), ("// pre\r\n" + cur + "\n// post: giữ nguyên — 保留\n", "// pre\r\n" + base + "\n// post: giữ nguyên — 保留\n"),
        ("// lf-pre\n" + cur_crlf + "\n// lf-suf\n", "// lf-pre\n" + base_crlf + "\n// lf-suf\n"), (cur + "\r\n// MIXED\r\n", base + "\r\n// MIXED\r\n"),
    ):
        once = voice_upload_selection_historical_source(source, rel)
        assert once is not source
        _assert_hashed_eq(once, expected)
        assert voice_upload_selection_historical_source(once, rel) is once


def test_portal_js_mutations_corruptions_and_misplaced_rejected() -> None:
    cur, base = _current_lf(PORTAL_FILE), _base_lf(PORTAL_FILE)
    cur_crlf, row_crlf = cur.replace("\n", "\r\n"), PORTAL_ROW.replace("\n", "\r\n")
    s, e = _span(cur, PORTAL_OWNER_OPEN, PORTAL_OWNER_CLOSE)
    bs, be = _span(base, PORTAL_OWNER_OPEN, PORTAL_OWNER_CLOSE)
    oc_crlf = PORTAL_OWNER_CLOSE.replace("\n", "\r\n")
    _, ce = _span(cur_crlf, PORTAL_OWNER_OPEN.replace("\n", "\r\n"), oc_crlf)
    def rp(old: str, new: str) -> str:
        return _replace_span(cur, PORTAL_OWNER_OPEN, PORTAL_OWNER_CLOSE, old, new)
    row_pos = cur.index(PORTAL_ROW, s, e)
    vectors = (
        rp(PORTAL_ROW, PORTAL_ROW.replace("stagedHelpKey", "stagedHelpKex", 1)), rp(PORTAL_ROW, PORTAL_ROW.replace('"voiceUi.form.staged"', '"voiceUi.form.other"', 1)), rp(PORTAL_ROW, PORTAL_ROW.replace('"file"', '"audio"', 1)), rp(PORTAL_ROW, PORTAL_ROW.replace("undefined", "null", 1)),
        rp(PORTAL_ROW, PORTAL_ROW.lstrip(" ")), rp(PORTAL_ROW, PORTAL_ROW.replace(",\n", "\n", 1)), rp(PORTAL_ROW, PORTAL_ROW.rstrip("\n")), rp(PORTAL_ROW, f"// {PORTAL_ROW}"),
        rp(PORTAL_ROW, PORTAL_ROW * 2), rp(PORTAL_NEXT, PORTAL_NEXT + PORTAL_ROW), rp(PORTAL_ROW + PORTAL_NEXT, PORTAL_NEXT + PORTAL_ROW), rp(PORTAL_PREV + PORTAL_ROW, PORTAL_ROW + PORTAL_PREV),
        rp(PORTAL_PREV + PORTAL_ROW, PORTAL_ROW), rp(PORTAL_ROW + PORTAL_NEXT, PORTAL_ROW), rp(PORTAL_ROW, row_crlf), rp(PORTAL_ROW, PORTAL_ROW.replace("\n", "\r")),
        _replace_span(cur_crlf, PORTAL_OWNER_OPEN.replace("\n", "\r\n"), oc_crlf, row_crlf, PORTAL_ROW), cur[: e - 7] + "\r\n      }));" + cur[e:], cur_crlf[: ce - 8] + "\n      }));" + cur_crlf[ce:], cur[: row_pos + len(PORTAL_ROW) // 2],
        cur[: row_pos + len(PORTAL_ROW)], cur[: e - 7], base[: base.index(PORTAL_NEXT, bs, be)] + "        stagedHelp", f"{cur}\n{cur[s:e]}\n",
        f"{cur}\n{PORTAL_OWNER_OPEN}", cur.replace(PORTAL_OWNER_OPEN, PORTAL_OWNER_OPEN.replace("voiceTask", "otherTask", 1), 1), PORTAL_ROW, f"{base}\n{PORTAL_ROW}",
        f"{cur}\n{PORTAL_ROW}", f"{base}\n// {PORTAL_ROW}", f'{base}\nconst leakedKey = "voiceUi.form.staged";\n',)
    for invalid in vectors:
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            voice_upload_selection_historical_source(invalid, PORTAL_FILE)


def test_portal_i18n_mutations_corruptions_and_misplaced_rejected() -> None:
    cur, base = _current_lf(I18N_FILE), _base_lf(I18N_FILE)
    cur_crlf, row_crlf = cur.replace("\n", "\r\n"), I18N_ROW.replace("\n", "\r\n")
    s, e = _span(cur, I18N_OWNER_OPEN, I18N_OWNER_CLOSE)
    bs, be = _span(base, I18N_OWNER_OPEN, I18N_OWNER_CLOSE)
    ic_crlf = I18N_OWNER_CLOSE.replace("\n", "\r\n")
    _, ce = _span(cur_crlf, I18N_OWNER_OPEN, ic_crlf)
    def ri(old: str, new: str) -> str:
        return _replace_span(cur, I18N_OWNER_OPEN, I18N_OWNER_CLOSE, old, new)
    row_pos = cur.index(I18N_ROW, s, e)
    vectors = (
        ri(I18N_ROW, I18N_ROW.replace('"form.staged"', '"form.stage"', 1)), ri(I18N_ROW, I18N_ROW.replace("tệp.", "file.", 1)), ri(I18N_ROW, I18N_ROW.replace("continue.", "proceed.", 1)), ri(I18N_ROW, I18N_ROW.replace("继续时无需重新选择。", "继续时不需要重新选择。", 1)),
        ri(I18N_ROW, I18N_ROW.lstrip(" ")), ri(I18N_ROW, I18N_ROW.replace(",\n", "\n", 1)), ri(I18N_ROW, I18N_ROW.rstrip("\n")), ri(I18N_ROW, f"// {I18N_ROW}"),
        ri(I18N_ROW, I18N_ROW * 2), ri(I18N_ROW + I18N_NEXT, I18N_NEXT + I18N_ROW), ri(I18N_ROW + I18N_NEXT, I18N_ROW), ri(I18N_OWNER_CLOSE, f"\n{I18N_ROW}  ];"),
        ri(I18N_ROW, row_crlf), ri(I18N_ROW, I18N_ROW.replace("\n", "\r")), ri(I18N_ROW, I18N_ROW + "// INNER\r\n"), _replace_span(cur_crlf, I18N_OWNER_OPEN, ic_crlf, row_crlf, I18N_ROW),
        cur[: e - 5] + "\r\n  ];" + cur[e:], cur_crlf[: ce - 6] + "\n  ];" + cur_crlf[ce:], cur[: row_pos + len(I18N_ROW) // 2], cur[: row_pos + len(I18N_ROW)],
        cur[: e - 5], base[: base.index(I18N_NEXT, bs, be)] + '    ["form.stag', f"{cur}\n{cur[s:e]}\n", f"{cur}\n{I18N_OWNER_OPEN}",
        cur.replace(I18N_OWNER_OPEN, "  const OTHER_COPY_ROWS = [", 1), I18N_ROW, f"{base}\n{I18N_ROW}", f"{cur}\n{I18N_ROW}",)
    for invalid in vectors:
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            voice_upload_selection_historical_source(invalid, I18N_FILE)


def test_interleaved_inputs_and_repeated_invalid_without_memo() -> None:
    assert not hasattr(helper_mod, "_source_memo")
    p_cur, p_base = _current_lf(PORTAL_FILE), _base_lf(PORTAL_FILE)
    i_cur, i_base = _current_lf(I18N_FILE), _base_lf(I18N_FILE)
    entries = (
        (PORTAL_FILE, p_cur, p_base, True), (PORTAL_FILE, p_base, p_base, False), (PORTAL_FILE, p_cur.replace("\n", "\r\n"), p_base.replace("\n", "\r\n"), True),
        (I18N_FILE, i_cur, i_base, True), (I18N_FILE, i_base, i_base, False), (I18N_FILE, i_cur.replace("\n", "\r\n"), i_base.replace("\n", "\r\n"), True),
        (I18N_FILE, "// w\r\n" + i_base + "\n", "// w\r\n" + i_base + "\n", False),)
    for idx in (0, 3, 1, 4, 2, 5, 6, 0, 4, 3, 1, 2, 6, 5):
        rel, src, exp, changed = entries[idx]
        probe = _fresh_copy(src, "~")
        out = voice_upload_selection_historical_source(probe, rel)
        if changed:
            assert out is not probe
            _assert_hashed_eq(out, exp)
        else:
            assert out is probe
    bad_p = _replace_span(p_cur, PORTAL_OWNER_OPEN, PORTAL_OWNER_CLOSE, PORTAL_ROW, PORTAL_ROW.replace('"voiceUi.form.staged"', '"voiceUi.form.bad"', 1))
    bad_i = _replace_span(i_cur, I18N_OWNER_OPEN, I18N_OWNER_CLOSE, I18N_ROW, I18N_ROW.replace('"form.staged"', '"form.bad"', 1))
    for rel, bad, base in ((PORTAL_FILE, bad_p, p_base), (I18N_FILE, bad_i, i_base)):
        for _ in range(3):
            with pytest.raises(AssertionError, match=ERROR_MATCH):
                voice_upload_selection_historical_source(bad, rel)
        _assert_hashed_eq(voice_upload_selection_historical_source(_current_lf(rel), rel), base)
        with pytest.raises(AssertionError, match=ERROR_MATCH):
            voice_upload_selection_historical_source(bad, rel)
