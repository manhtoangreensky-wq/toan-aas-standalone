"""Static contracts for the private Web-native Music Directions page.

The page intentionally upgrades a narrow Bot suggestion concept without
accepting a Bot callback or keyword.  A customer chooses one reviewed Web
preset locally, writes a brief, and explicitly requests a signed transient
text receipt.  These checks keep that small workflow from silently becoming a
player, provider/job/payment path, Memory write, or cached private page.
"""

from pathlib import Path
import re
import subprocess
import sys

import pytest


ROOT = Path(__file__).parents[1]
PORTAL = (ROOT / "static" / "portal" / "portal.js").read_text(encoding="utf-8")
INTEGRATION = (ROOT / "static" / "portal" / "integration.js").read_text(encoding="utf-8")
CSS = (ROOT / "static" / "portal" / "portal.css").read_text(encoding="utf-8")
SERVICE_WORKER = (ROOT / "static" / "portal" / "service-worker.js").read_text(encoding="utf-8")
ROUTER = (ROOT / "copyfast_music_media.py").read_text(encoding="utf-8")
ENGINES = (ROOT / "copyfast_web_engine.py").read_text(encoding="utf-8")
REGISTRY = (ROOT / "copyfast_registry.py").read_text(encoding="utf-8")
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from tests.helpers.music_planning_copy_historical import (  # noqa: E402
    music_planning_copy_historical_source as music_hist,
)
from tests.helpers.voice_studio_action_feedback_historical import (  # noqa: E402
    voice_studio_action_feedback_historical_source as voice_action_hist,
)


EXPECTED_PRESET_IDS = {
    "commercial_bright",
    "cinematic_brand",
    "warm_story",
    "technology_future",
    "short_viral",
}

EXPECTED_PRESET_COMPOSER_SELECTIONS = {
    "commercial_bright": ("background", "primary", 1),
    "cinematic_brand": ("background", "primary", 2),
    "warm_story": ("background", "primary", 3),
    "technology_future": ("background", "alternate", 1),
    "short_viral": ("background", "alternate", 2),
}

BOUNDARY_FIELDS = (
    "input_persisted",
    "source_audio_inspected",
    "provider_called",
    "ai_music_called",
    "lyrics_generated",
    "audio_created",
    "preview_created",
    "output_created",
    "job_created",
    "wallet_mutated",
    "payment_started",
    "asset_saved",
    "collection_saved",
    "publish_action_created",
    "telegram_called",
    "rights_verified",
)


def _function_block(source: str, name: str) -> str:
    start = source.index(f"function {name}(")
    end = source.find("\n  function ", start + 1)
    return source[start:end if end != -1 else len(source)]


def _action_block() -> str:
    start = INTEGRATION.index('if (action === "music-direction-preset-compose")')
    end = INTEGRATION.index('if (action === "music-prompt-compose")', start)
    return INTEGRATION[start:end]


def _route_block() -> str:
    start = ROUTER.index('@router.post("/tools/music-directions/compose")')
    end = ROUTER.index('@router.post("/tools/music-prompt-composer/save")', start)
    return ROUTER[start:end]


def _music_direction_css() -> str:
    start = CSS.index(".portal-music-directions {")
    end = CSS.index("\n/*", start + 1)
    return CSS[start:end if end != -1 else len(CSS)]


def _quoted_ids_from_set(source: str, declaration: str) -> set[str]:
    start = source.index(declaration)
    end = source.index("]);", start)
    return set(re.findall(r'"([a-z_]+)"', source[start:end]))


def test_music_directions_is_a_private_web_route_with_exactly_five_opaque_presets() -> None:
    page_start = PORTAL.index('customerPage("/media-workspace/music-directions", "Music Directions"')
    page = PORTAL[page_start:PORTAL.index("  customerPage(", page_start + 1)]
    assert 'layout: "music-direction-presets", type: "music-direction-presets"' in page
    assert 'case "music-direction-presets": return renderMusicDirectionPresets(page, context);' in PORTAL
    assert 'WebFeature("music_direction_presets", "Music Directions", "music", "/media-workspace/music-directions"' in REGISTRY
    assert 'ENGINE_SPECS.update(_many(("music_direction_presets",), mode=ENGINE_MODE_WEB_NATIVE' in ENGINES
    assert "isNativeMusicDirectionPresetPath(normalized)" in INTEGRATION

    assert _quoted_ids_from_set(INTEGRATION, "const MUSIC_DIRECTION_PRESET_IDS = new Set([") == EXPECTED_PRESET_IDS
    map_start = ROUTER.index("MUSIC_DIRECTION_PRESET_MAP")
    map_end = ROUTER.index("MUSIC_DIRECTION_PRESET_IDS", map_start)
    assert set(re.findall(r'"([a-z_]+)"\s*:', ROUTER[map_start:map_end])) == EXPECTED_PRESET_IDS
    preset_start = PORTAL.index("const MUSIC_DIRECTION_PRESETS = Object.freeze([")
    preset_end = PORTAL.index("]);", preset_start)
    assert set(re.findall(r'id: "([a-z_]+)"', PORTAL[preset_start:preset_end])) == EXPECTED_PRESET_IDS
    assert "suggest_music|" not in PORTAL[preset_start:preset_end]

    for source in (INTEGRATION, PORTAL):
        selection_start = source.index("const MUSIC_DIRECTION_PRESET_COMPOSER_SELECTIONS = Object.freeze({")
        selection_end = source.index("  });", selection_start) + len("  });")
        selection = source[selection_start:selection_end]
        for preset_id, (mode, suggestion_set, selected_suggestion) in EXPECTED_PRESET_COMPOSER_SELECTIONS.items():
            assert f'{preset_id}: Object.freeze({{ mode: "{mode}", suggestion_set: "{suggestion_set}", selected_suggestion: {selected_suggestion} }})' in selection


def test_music_directions_uses_native_radio_selection_without_auto_submit_or_navigation() -> None:
    renderer = _function_block(PORTAL, "renderMusicDirectionPresets")
    assert 'data-portal-action="music-direction-preset-compose"' in renderer
    assert 'data-portal-route="/media-workspace/music-directions"' in renderer
    assert 'type="radio" name="web_preset_id"' in renderer
    assert "data-music-direction-preset-card" in renderer
    assert "data-music-direction-submit" in renderer
    assert 'type="hidden" name="web_preset_id"' not in renderer

    sync = _function_block(PORTAL, "synchronizeMusicDirectionPresetForm")
    edit = _function_block(PORTAL, "markMusicDirectionPresetDraftEdited")
    assert 'input[name="web_preset_id"]:checked' in sync
    assert "submit.disabled = !(enabled && presetId)" in sync
    assert 'window.dispatchEvent(new CustomEvent("toanaas:music-direction-preset-draft-edited"))' in edit
    for local_only in (sync, edit):
        for forbidden in ("api(", "fetch(", "location", "history", ".submit(", ".reset(", "localStorage", "sessionStorage"):
            assert forbidden not in local_only


def test_delegated_clicks_do_not_dispatch_the_form_container_for_local_picker_changes() -> None:
    """A radio/label click may update the local picker but must not submit its form."""

    bindings = _function_block(PORTAL, "bindInteractions")

    assert 'if (action && action.tagName !== "FORM" && !action.disabled) {' in bindings
    assert 'if (action.tagName === "BUTTON" && action.type === "submit") return;' in bindings
    assert 'if (event.target.matches("[data-portal-form]")) {' in bindings


def test_music_directions_requires_signed_capability_csrf_and_validates_matching_receipts() -> None:
    assert '"music-direction-preset-compose": Boolean(account && me.csrf_token && musicDirectionPresetsEnabled)' in INTEGRATION
    assert '"/media-workspace/music-directions": account && musicDirectionPresetsEnabled ? "ready" : "guarded"' in INTEGRATION
    assert "function musicDirectionPresetPayload(fields)" in INTEGRATION
    assert "function musicDirectionPresetBoundaryIsSafe(value)" in INTEGRATION
    assert "function musicDirectionPresetResultIsSafe(value)" in INTEGRATION
    assert "function musicDirectionPresetResultMatchesSource(source, result)" in INTEGRATION
    assert "function musicDirectionPresetComposerMatchesPreset(presetId, composer)" in INTEGRATION

    payload = _function_block(INTEGRATION, "musicDirectionPresetPayload")
    assert 'const allowed = ["description", "language", "web_preset_id"]' in payload
    assert "MUSIC_DIRECTION_PRESET_RAW_BOT_INPUT_PATTERN.test(description)" in payload
    assert "MUSIC_DIRECTION_PRESET_IDS.has(webPresetId)" in payload
    for source in (INTEGRATION, PORTAL):
        assert "suggest_music\\|.*" in source
        assert "\\/music_library(?:\\s.*)?" in source

    boundary = _function_block(INTEGRATION, "musicDirectionPresetBoundaryIsSafe")
    assert 'value.execution === "web_native_deterministic_music_direction_only"' in boundary
    for field in BOUNDARY_FIELDS:
        assert f"value.{field} === false" in boundary

    normalizer = _function_block(PORTAL, "normalizeMusicDirectionPresetState")
    assert 'const expected = ["source", "receipt"]' in normalizer
    assert "normalizeMusicDirectionPresetReceipt(state.receipt)" in normalizer
    assert "composer.description !== source.description || composer.language !== source.language" in normalizer
    assert "musicDirectionPresetComposerMatchesPreset(source.web_preset_id, composer)" in normalizer

    matcher = _function_block(INTEGRATION, "musicDirectionPresetResultMatchesSource")
    assert "musicDirectionPresetComposerMatchesPreset(payload.web_preset_id, composer)" in matcher

    receipt_matcher = _function_block(INTEGRATION, "musicDirectionPresetComposerMatchesPreset")
    for required in (
        "composer.mode === expected.mode",
        "composer.suggestion_set === expected.suggestion_set",
        "composer.selected_suggestion === expected.selected_suggestion",
    ):
        assert required in receipt_matcher

    action = _action_block()
    for required in (
        "musicDirectionPresetPayload(fields)",
        'api("/media-workspace/tools/music-directions/compose", {',
        'method: "POST"',
        "musicDirectionPresetResultMatchesSource(payload, data)",
        "musicDirectionPresetGuardBoundaryIsSafe(data)",
        "musicDirectionPresetResult: { source: payload, receipt: data }",
        "musicDirectionPresetDraft: payload",
    ):
        assert required in action
    assert 'route !== expectedPath || currentPortalPath() !== expectedPath' in action
    assert 'capabilities["music-direction-preset-compose"] !== true' in action

    endpoint = _route_block()
    for required in (
        "MusicDirectionPresetRequest",
        "Depends(require_csrf)",
        "_require_enabled()",
        "_music_direction_preset_guard",
        "_music_direction_preset_composer_payload(payload)",
        "_music_direction_preset_boundary()",
        'status_name="draft"',
    ):
        assert required in endpoint


def test_music_directions_fences_stale_requests_and_has_no_memory_or_runtime_side_effect_path() -> None:
    action = _action_block().lower()
    assert "++musicdirectionpresetcomposerequestepoch" in action
    assert "requestepoch !== musicdirectionpresetcomposerequestepoch" in action
    assert "currentportalpath() !== expectedpath" in action
    assert "musicdirectionpresetcomposependingrequestepoch" in action
    for forbidden in (
        "music-prompt-composer-save-memory",
        "/save",
        "/payments",
        "/jobs",
        "payos",
        "idempotency",
        "localstorage",
        "sessionstorage",
        "provider",
        "bridge",
        "telegram",
        "new audio(",
        "<audio",
    ):
        assert forbidden not in action

    listener_start = INTEGRATION.index('window.addEventListener("toanaas:music-direction-preset-draft-edited"')
    listener_end = INTEGRATION.index('window.addEventListener("toanaas:portal-action"', listener_start)
    listener = INTEGRATION[listener_start:listener_end]
    assert "++musicDirectionPresetComposeRequestEpoch" in listener
    assert "setActionBusy(\"music-direction-preset-compose\", \"/media-workspace/music-directions\", false)" in listener
    for forbidden in ("api(", "fetch(", "location", "history", "localStorage", "sessionStorage"):
        assert forbidden not in listener

    endpoint = _route_block()
    for forbidden_call in (
        "_idempotent(",
        "transaction(",
        "_record_audit(",
        "_event(",
        "web_memory_",
        "_insert_collection(",
        "_write_collection_update(",
    ):
        assert forbidden_call not in endpoint
    assert "data={\"composer\": composer, **_music_direction_preset_boundary()}" in endpoint

    result_renderer = _function_block(PORTAL, "renderMusicDirectionPresetResult")
    for forbidden in (
        "music-prompt-composer-save-memory",
        "output_url",
        "job_id",
        "audio_url",
        "preview_url",
        "asset_url",
        "payment_url",
        "collection_id",
        "telegram_message_id",
        "<audio",
        "new Audio(",
    ):
        assert forbidden not in result_renderer

    values = _function_block(PORTAL, "musicDirectionPresetFormValues")
    assert "musicDirectionPresetDraft" in values
    assert "draft.description ? draft" in values

    collector = _function_block(PORTAL, "collectFormFields")
    assert 'if (input.type === "radio")' in collector
    assert 'if (input.checked) fields[input.name] = input.value;' in collector

    locale_payload = _function_block(INTEGRATION, "interfaceLocaleUpdatePayload")
    assert 'Object.prototype.hasOwnProperty.call(source, "locale")' in locale_payload
    assert "Hãy chọn một ngôn ngữ giao diện trước khi lưu." in locale_payload


def test_music_directions_is_accessible_responsive_and_private_from_pwa_shell_cache() -> None:
    music_css = _music_direction_css()
    for selector in (
        ".portal-music-directions",
        ".portal-music-directions-form",
        ".portal-music-directions-preset-grid",
        ".portal-music-directions-preset-card[data-selected=\"true\"]",
        ".portal-music-directions-radio:focus-visible",
        ".portal-music-directions-result",
    ):
        assert selector in music_css
    assert "@media (max-width: 700px)" in music_css
    assert "grid-template-columns: 1fr" in music_css

    shell = SERVICE_WORKER.split("const SHELL = Object.freeze([", 1)[1].split("]);", 1)[0]
    private_paths = SERVICE_WORKER.split("const PRIVATE_PATH_PREFIXES = Object.freeze([", 1)[1].split("]);", 1)[0]
    assert '"/media-workspace/music-directions"' not in shell
    assert '"/media-workspace/music-directions"' in private_paths
    assert '\"/\" + \"api/v1/media-workspace\"' in private_paths
    assert '"/api/v1/media-workspace"' not in shell
    assert "SHELL_PATHS.has(url.pathname)" in SERVICE_WORKER


_MUSIC_BASE_SHA = "3cbbf38cd745e9f203fdf02c52b4f69fec672f11"
_MUSIC_I18N_FILE = "static/portal/portal-i18n.js"
_MUSIC_ERR = r"^Unreviewed music planning copy history"
_MUSIC_EXPECTED_ROWS = (
    ("MUSIC_DIRECTION_COPY_ROWS",
     '    ["form.presetLegend","Mẫu âm nhạc","Web preset","Web 预设"],',
     '    ["form.presetLegend","Mẫu âm nhạc","Music preset","音乐风格"],'),
    ("MUSIC_DIRECTION_COPY_ROWS",
     '    ["form.presetHelp","Chỉ chọn một mẫu. Đổi lựa chọn không gửi yêu cầu, điều hướng hoặc tự gửi biểu mẫu.","Choose one preset. Changing it sends no request, navigation or automatic submission.","只能选择一个预设。更改选择不会发送请求、导航或自动提交。"],',
     '    ["form.presetHelp","Chọn một mẫu để bắt đầu. Bạn có thể đổi trước khi lập hướng.","Choose a preset to start. You can change it before creating the directions.","选择一种风格开始。生成方向前可以更改。"],'),
    ("MUSIC_DIRECTION_COPY_ROWS",
     '    ["result.kicker", "Biên nhận hướng · chỉ trong phiên", "Direction receipt · session only", "方向回执 · 仅限会话"],',
     '    ["result.kicker", "Ba hướng âm nhạc", "Three music directions", "三个音乐方向"],'),
    ("MUSIC_DIRECTION_COPY_ROWS",
     '    ["result.selected","Hướng {choice} được máy chủ chọn theo mẫu","Direction {choice} selected by the server from the preset","服务器根据预设选择了方向 {choice}"],',
     '    ["result.selected","Hướng {choice} theo mẫu đã chọn","Direction {choice} for your selected preset","所选风格对应的方向 {choice}"],'),
    ("MUSIC_DIRECTION_COPY_ROWS",
     '    ["field.languageHelp", "Ngôn ngữ để máy chủ dựng ba văn bản hướng dẫn; không phải lựa chọn giọng hát hoặc ngôn ngữ âm thanh.", "Language used for the three direction texts; it is not a voice or audio language choice.", "用于三个方向文本的语言；不是声音或音频语言选择。"],',
     '    ["field.languageHelp", "Ngôn ngữ của ba hướng âm nhạc bằng văn bản; không phải ngôn ngữ giọng hát.", "Language of the three written music directions, not the vocal language.", "三个文字音乐方向使用的语言，不是演唱语言。"],'),
    ("SFX_CUE_SHEET_COPY_ROWS",
     '    ["form.presetLegend","Mẫu hiệu ứng âm thanh","Web SFX preset","Web 音效预设"],',
     '    ["form.presetLegend","Mẫu hiệu ứng âm thanh","Sound effect preset","音效风格"],'),
    ("SFX_CUE_SHEET_COPY_ROWS",
     '    ["form.presetHelp","Chỉ chọn một mẫu. Đổi lựa chọn không gửi yêu cầu, điều hướng hoặc tự gửi biểu mẫu.","Choose one preset. Changing it sends no request, navigation or automatic submission.","只能选择一个预设。更改选择不会发送请求、导航或自动提交。"],',
     '    ["form.presetHelp","Chọn một mẫu để bắt đầu. Bạn có thể đổi trước khi lập bảng gợi ý.","Choose a preset to start. You can change it before creating the suggestions.","选择一种风格开始。生成建议前可以更改。"],'),
    ("SFX_CUE_SHEET_COPY_ROWS",
     '    ["result.kicker","Bảng gợi ý · chỉ trong phiên","Cue sheet · session only","提示表 · 仅限会话"],',
     '    ["result.kicker","Gợi ý hiệu ứng âm thanh","Sound effect suggestions","音效建议"],'),
    ("SFX_CUE_SHEET_COPY_ROWS",
     '    ["result.positions","3 vị trí biên tập · không có mốc thời gian phương tiện","3 editorial positions · no media timecodes","3 个编辑位置 · 没有媒体时间码"],',
     '    ["result.positions","Ba vị trí gợi ý; chưa gắn mốc thời gian","Three suggested placements, without timestamps","三个建议位置，尚未标注时间"],'),
    ("SFX_CUE_SHEET_COPY_ROWS",
     '    ["field.languageHelp", "Ngôn ngữ để máy chủ dựng ba chỉ dẫn biên tập; không phải lựa chọn giọng đọc hoặc tệp âm thanh.", "Language used for the three editorial cues; it is not a voice or audio file choice.", "用于三个编辑提示的语言；不是声音或音频文件选择。"],',
     '    ["field.languageHelp", "Ngôn ngữ của ba gợi ý hiệu ứng bằng văn bản; không phải ngôn ngữ giọng đọc.", "Language of the three written effect suggestions, not the narration language.", "三个文字音效建议使用的语言，不是旁白语言。"],'),
    ("SFX_CUE_SHEET_COPY_ROWS",
     '    ["preset.reveal_impact.label", "Điểm nhấn mở lộ", "Reveal impact", "揭示强调"],',
     '    ["preset.reveal_impact.label", "Nhấn khi hé lộ", "Reveal impact", "揭示强调"],'),
    ("SFX_CUE_SHEET_COPY_ROWS",
     '    ["preset.reveal_impact.detail", "Nhấn vừa phải cho khoảnh khắc mở lộ hoặc kết luận.", "A measured accent for a reveal or conclusion.", "用于揭示或结论时的适度强调。"],',
     '    ["preset.reveal_impact.detail", "Nhấn vừa phải ở khoảnh khắc hé lộ thông tin hoặc kết luận.", "A measured accent for a reveal or conclusion.", "用于揭示或结论时的适度强调。"],'),
    ("SFX_CUE_SHEET_COPY_ROWS",
     '    ["preset.reveal_impact.cue", "Mở lộ", "Reveal", "揭示"],',
     '    ["preset.reveal_impact.cue", "Hé lộ", "Reveal", "揭示"],'),
    ("SFX_CUE_SHEET_COPY_ROWS",
     '    ["preset.caption_emphasis.cue", "Chú thích / CTA", "Caption / CTA", "字幕 / CTA"]',
     '    ["preset.caption_emphasis.cue", "Chú thích / lời kêu gọi", "Caption / call to action", "字幕 / 行动号召"]',),
)


def _music_window(
    owner: str, rows: list[str], eol: str = "\n", prefix: str = "", suffix: str = ""
) -> str:
    return prefix + eol.join([f"  const {owner} = [", *rows, "  ];"]) + suffix


def test_music_planning_copy_historical_physical_and_base() -> None:
    res = subprocess.run(
        ["git", "show", f"{_MUSIC_BASE_SHA}:{_MUSIC_I18N_FILE}"],
        cwd=ROOT,
        check=True,
        capture_output=True,
    )
    base_i18n = res.stdout.decode("utf-8")
    phys_i18n = (ROOT / _MUSIC_I18N_FILE).read_bytes().decode("utf-8")
    assert music_hist(base_i18n, _MUSIC_I18N_FILE) == base_i18n
    projected = music_hist(phys_i18n, _MUSIC_I18N_FILE)
    assert projected == base_i18n
    assert music_hist(projected, _MUSIC_I18N_FILE) == projected
    cand_i18n = base_i18n
    for owner in ("MUSIC_DIRECTION_COPY_ROWS", "SFX_CUE_SHEET_COPY_ROWS"):
        i0 = cand_i18n.index(f"  const {owner} = [")
        i1 = cand_i18n.index("\n  ];", i0)
        seg = cand_i18n[i0:i1]
        for row_owner, before_line, after_line in _MUSIC_EXPECTED_ROWS:
            if row_owner == owner:
                assert seg.count(before_line) == 1
                seg = seg.replace(before_line, after_line, 1)
        cand_i18n = cand_i18n[:i0] + seg + cand_i18n[i1:]
    assert cand_i18n != base_i18n
    assert music_hist(cand_i18n, _MUSIC_I18N_FILE) == base_i18n


def test_music_planning_copy_historical_types_foreign_eol_and_unknown_bytes() -> None:
    for bad_src, bad_file in ((None, _MUSIC_I18N_FILE), ("", 123)):
        with pytest.raises(TypeError):
            music_hist(bad_src, bad_file)  # type: ignore[arg-type]
    bad_win = _music_window("MUSIC_DIRECTION_COPY_ROWS", ['    ["form.presetLegend", "x"],'])
    for foreign in ("static/portal/integration.js", "other/static/portal/portal-i18n.js", ""):
        assert music_hist(bad_win, foreign) == bad_win
    unknown_row = '    ["custom.unknown", "Giữ nguyên", "Keep", "保留"],'
    for owner in ("MUSIC_DIRECTION_COPY_ROWS", "SFX_CUE_SHEET_COPY_ROWS"):
        bef = [b for o, b, _ in _MUSIC_EXPECTED_ROWS if o == owner]
        aft = [a for o, _, a in _MUSIC_EXPECTED_ROWS if o == owner]
        for eol in ("\n", "\r\n"):
            pre, suf = f"// pre{eol}", f"{eol}// post{eol}"
            w_bef = _music_window(owner, [bef[0], unknown_row, *bef[1:]], eol, pre, suf)
            w_aft = _music_window(owner, [aft[0], unknown_row, *aft[1:]], eol, pre, suf)
            assert music_hist(w_bef, _MUSIC_I18N_FILE) == w_bef
            proj = music_hist(w_aft, r".\static\portal\portal-i18n.js")
            assert proj == w_bef
            assert music_hist(proj, _MUSIC_I18N_FILE) == proj
    other_arr = _music_window("OTHER_COPY_ROWS", [a for _, _, a in _MUSIC_EXPECTED_ROWS])
    assert music_hist(other_arr, _MUSIC_I18N_FILE) == other_arr


def test_music_planning_copy_historical_fail_closed_cases() -> None:
    for owner in ("MUSIC_DIRECTION_COPY_ROWS", "SFX_CUE_SHEET_COPY_ROWS"):
        bef = [b for o, b, _ in _MUSIC_EXPECTED_ROWS if o == owner]
        aft = [a for o, _, a in _MUSIC_EXPECTED_ROWS if o == owner]
        bad_cases = [
            [aft[0].replace('preset"', 'preset edited"'), *aft[1:]],
            [aft[0].replace("form.presetLegend", "form.presetOther"), *aft[1:]],
            [aft[0].replace("form.presetLegend", r"form\u002epresetLegend"), *aft[1:]],
            aft[1:],
            [aft[0], *aft],
            [bef[0], *aft[1:]],
            [aft[1], aft[0], *aft[2:]],
            [*aft, aft[0].replace("form.presetLegend", r"form\u002epresetLegend")],
        ]
        for rows in bad_cases:
            with pytest.raises(ValueError, match=_MUSIC_ERR):
                music_hist(_music_window(owner, rows), _MUSIC_I18N_FILE)
        with pytest.raises(ValueError, match=_MUSIC_ERR):
            music_hist("\n".join([f"  const {owner} = [", *aft]), _MUSIC_I18N_FILE)
        with pytest.raises(ValueError, match=_MUSIC_ERR):
            music_hist(_music_window(owner, aft) + "\n" + _music_window(owner, aft), _MUSIC_I18N_FILE)
    m_aft = [a for o, _, a in _MUSIC_EXPECTED_ROWS if o == "MUSIC_DIRECTION_COPY_ROWS"]
    s_aft = [a for o, _, a in _MUSIC_EXPECTED_ROWS if o == "SFX_CUE_SHEET_COPY_ROWS"]
    bleeding = "\n".join(["  const MUSIC_DIRECTION_COPY_ROWS = [", *m_aft, _music_window("SFX_CUE_SHEET_COPY_ROWS", s_aft)])
    with pytest.raises(ValueError, match=_MUSIC_ERR):
        music_hist(bleeding, _MUSIC_I18N_FILE)


def test_music_planning_copy_historical_legacy_voice_hook() -> None:
    m_bef_rows = [b for o, b, _ in _MUSIC_EXPECTED_ROWS if o == "MUSIC_DIRECTION_COPY_ROWS"]
    m_aft_rows = [a for o, _, a in _MUSIC_EXPECTED_ROWS if o == "MUSIC_DIRECTION_COPY_ROWS"]
    m_bef = _music_window("MUSIC_DIRECTION_COPY_ROWS", m_bef_rows)
    m_aft = _music_window("MUSIC_DIRECTION_COPY_ROWS", m_aft_rows)
    assert voice_action_hist(m_aft, _MUSIC_I18N_FILE) == m_bef
    assert voice_action_hist(m_bef, _MUSIC_I18N_FILE) == m_bef
    m_bad = _music_window("MUSIC_DIRECTION_COPY_ROWS", [m_bef_rows[0], *m_aft_rows[1:]])
    with pytest.raises(ValueError, match=_MUSIC_ERR):
        voice_action_hist(m_bad, _MUSIC_I18N_FILE)
    with pytest.raises(TypeError):
        voice_action_hist(None, _MUSIC_I18N_FILE)  # type: ignore[arg-type]
    assert voice_action_hist(m_bad, "static/portal/other.js") == m_bad
    assert voice_action_hist(m_aft, "static/portal/integration.js") == m_aft
