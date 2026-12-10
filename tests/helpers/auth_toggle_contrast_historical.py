"""One approved CSS inverse for old tests only; never application code."""
import hashlib
import json
from pathlib import Path
import re
from tests.helpers.responsive_a11y_5a_historical import responsive_a11y_5a_historical_source

FAIL = "Unreviewed auth toggle contrast history"
RAW = (Path(__file__).parents[1] / "fixtures/auth-toggle-contrast-history.json").read_bytes().replace(b"\r\n", b"\n")
assert hashlib.sha256(RAW).hexdigest() == "9fdc2800e70bbbb4038ee4a1234f7897a062463d3664f7023bfae96daa365ea5", FAIL
FIXTURE = json.loads(RAW)
assert FIXTURE["base_sha"] == "04ff62e27584239eb1e9d527f36f9bf825607f7e"
assert FIXTURE["file"] == "static/portal/portal-theme.css"
VOICE_BEFORE = ":root .portal-feature-workspace--voice-task :is(.portal-field-help, .portal-form-note) { color: var(--portal-muted); }"
VOICE_BLOCK = "\n".join([
    ':root .portal-feature-workspace--voice-task form:is([data-portal-route="/voice/stt"], [data-portal-route="/voice/clone"]) .portal-field-staged {',
    "  color: var(--portal-ink);",
    "  font-size: 14px;",
    "  line-height: 1.6;",
    "}",
])
VOICE_AFTER = VOICE_BEFORE + "\n" + VOICE_BLOCK
VOICE_MARKER_RE = re.compile(
    r'(?:\.portal-feature-workspace--voice-task[^\n{}]*(?:form:is\(|\.portal-field-staged)'
    r'|form:is\(\[data-portal-route="/voice/stt"\],\s*\[data-portal-route="/voice/clone"\]\)[^\n{}]*\.portal-field-staged)'
)
MOBILE_BEFORE = ".portal-voice-studio :is(input, textarea)::placeholder { color: var(--portal-muted); opacity: 1; }"
MOBILE_BLOCK = "\n".join([
    "@media (max-width: 700px) {",
    "  .portal-page:is(.portal-voice-studio, .portal-voice-studio-detail) :is(.portal-input, .portal-select, .portal-textarea) {",
    "    font-size: 16px;",
    "  }",
    "}",
])
MOBILE_AFTER = MOBILE_BEFORE + "\n" + MOBILE_BLOCK
MOBILE_MARKER_RE = re.compile(
    r"(?:"
    r"@media[^{};]*\{(?:"
    r'[^{};]*(?:\.portal-voice(?:-(?:studio(?:-detail)?|list|new|other|task))?(?![A-Za-z0-9_-])|data-portal-route=' '["\']?' r'/voice/)[^{};]*(?:\.portal-(?:input|select|textarea)(?![A-Za-z0-9_-])|:is\([^{};]*(?:\binput\b|\bselect\b|\btextarea\b)[^{};]*\)(?!::placeholder))'
    r"|[^{};]*\.portal-page[^\s{};]*(?:\.portal-voice-studio(?:-detail)?(?![A-Za-z0-9_-])|:(?:is|where)\([^{};]*\.portal-voice-studio(?:-detail)?(?![A-Za-z0-9_-])[^{};]*\))[^{};]*\{[^}]*font-size\s*:\s*16px\b"
    r"|\s*(?:\.portal-page\s+|:root\s+(?:\.portal-page\s+)?)?:is\([^{};]*\.portal-(?:input|select|textarea)(?![A-Za-z0-9_-])[^{};]*\)[^{};]*\{[^}]*font-size\s*:\s*16px\b"
    r")"
    r"|\.portal-voice-studio :is\(input, textarea\)::placeholder \{ color: var\(--portal-muted\); opacity: 1; \}\r?\n[ \t]*(?:\.portal-page[^\s\r\n{};]*\s*)?(?:\.portal-voice-studio(?:-detail)?(?![A-Za-z0-9_-])|:(?:is|where)\([^\r\n{}]*\.portal-voice-studio(?:-detail)?(?![A-Za-z0-9_-])[^\r\n{}]*\))[^\r\n{}]*:is\([^\r\n{}]*(?:\.portal-(?:input|select|textarea)(?![A-Za-z0-9_-])|\b(?:input|select|textarea)\b)[^\r\n{}]*\)(?!::placeholder)[^{};]*\{[^}]*font-size\s*:"
    r"|(?:\.portal-page[^\s\r\n{};]*\s*)?(?:\.portal-voice-studio(?:-detail)?(?![A-Za-z0-9_-])|:(?:is|where)\([^\r\n{}]*\.portal-voice-studio(?:-detail)?(?![A-Za-z0-9_-])[^\r\n{}]*\))[^\r\n{}]*:is\([^\r\n{}]*(?:\.portal-(?:input|select|textarea)(?![A-Za-z0-9_-])|\b(?:input|select|textarea)\b)[^\r\n{}]*\)(?!::placeholder)[^{};]*\{[^}]*font-size\s*:\s*16px\b"
    r")"
)
MUSIC_BEFORE = "\n".join([
    ".portal-page.portal-music-directions :is(.portal-music-directions-preset-cue, .portal-music-directions-guard-list em, .portal-music-directions-meta span, .portal-music-directions-index, .portal-music-directions-list-head em),",
    ".portal-page.portal-sfx-cue-sheet :is(.portal-sfx-cue-sheet-preset-cue, .portal-sfx-cue-sheet-guard-list em, .portal-sfx-cue-sheet-meta span, .portal-sfx-cue-sheet-index, .portal-sfx-cue-sheet-list-head em) {",
    "  border-color: color-mix(in srgb, var(--portal-brand) 32%, var(--portal-border));",
    "  background: color-mix(in srgb, var(--portal-brand) 10%, var(--portal-surface-light));",
    "  color: var(--portal-action);",
    "}",
])
MUSIC_BLOCK = "\n".join([
    ":root .portal-page.portal-music-directions .portal-music-directions-preset-cue,",
    ":root .portal-page.portal-sfx-cue-sheet .portal-sfx-cue-sheet-preset-cue {",
    "  color: var(--portal-ink);",
    "  font-size: 12px;",
    "}",
])
MUSIC_AFTER = MUSIC_BEFORE + "\n\n" + MUSIC_BLOCK
MUSIC_CUE = r"\.portal-(?:music-directions|sfx-cue-sheet)-preset-cue(?![A-Za-z0-9_-])"
MUSIC_MARKER_RE = re.compile(
    r"(?:"
    + r"(?:^|[{}])(?:[^()\n{}]|\([^()\n{}]*\))*" + MUSIC_CUE
    + r"|:(?:is|where)\([^(),\n{}]*" + MUSIC_CUE + r"[^(),\n{}]*\)"
    + r"|:(?:is|where)\([^()\n{}]*\.portal-(?:music-directions|sfx-cue-sheet)(?![A-Za-z0-9_-])[^()\n{}]*" + MUSIC_CUE
    + r")",
    re.MULTILINE,
)


MUSIC_LEX_RE = re.compile(
    r'''(?s)/\*.*?\*/|"(?:\\[\s\S]|[^"\\])*"|'(?:\\[\s\S]|[^'\\])*'|'''
    r'''\\[^\r\n]|[{}]|/\*|["'\\]'''
)


def _music_top_level(source: str, limit: int) -> bool:
    depth = 0
    for match in MUSIC_LEX_RE.finditer(source[:limit]):
        token = match.group(0)
        if token == "{":
            depth += 1
        elif token == "}":
            if depth == 0:
                return False
            depth -= 1
        elif token in ("/*", "'", '"', "\\"):
            return False
    return depth == 0


def music_preset_cue_historical_source(source: str, file: str) -> str:
    assert isinstance(source, str), FAIL
    if file != "static/portal/portal-theme.css":
        return source
    source = responsive_a11y_5a_historical_source(source, file)
    if not MUSIC_MARKER_RE.search(source):
        return source
    versions = [MUSIC_AFTER, MUSIC_AFTER.replace("\n", "\r\n")]
    assert sum(source.count(version) for version in versions) == 1, FAIL + " music preset cue"
    matched = next(version for version in versions if version in source)
    assert _music_top_level(source, source.index(matched)), FAIL + " music preset cue scope"
    ending = "\r\n" if "\r\n" in matched else "\n"
    result = source.replace(matched, MUSIC_BEFORE.replace("\n", ending), 1)
    assert not MUSIC_MARKER_RE.search(result), FAIL + " music preset cue residual"
    return result


def auth_toggle_contrast_historical_source(source: str, file: str) -> str:
    assert isinstance(source, str), FAIL
    if file != FIXTURE["file"]:
        return source
    result = music_preset_cue_historical_source(source, file)
    mobile_ending = None
    mobile_markers = MOBILE_MARKER_RE.findall(result)
    if mobile_markers:
        assert len(mobile_markers) == 1, FAIL + " mobile marker"
        mobile_versions = [MOBILE_AFTER, MOBILE_AFTER.replace("\n", "\r\n")]
        assert sum(result.count(version) for version in mobile_versions) == 1, FAIL + " mobile"
        matched_mobile = next(version for version in mobile_versions if version in result)
        mobile_ending = "\r\n" if "\r\n" in matched_mobile else "\n"
        result = result.replace(matched_mobile, MOBILE_BEFORE, 1)
        assert not MOBILE_MARKER_RE.search(result), FAIL + " mobile residual"
    voice_ending = None
    voice_markers = VOICE_MARKER_RE.findall(result)
    if voice_markers:
        assert len(voice_markers) == 1, FAIL + " voice marker"
        voice_versions = [VOICE_AFTER, VOICE_AFTER.replace("\n", "\r\n")]
        assert sum(result.count(version) for version in voice_versions) == 1, FAIL + " voice"
        matched_voice = next(version for version in voice_versions if version in result)
        voice_ending = "\r\n" if "\r\n" in matched_voice else "\n"
        if mobile_ending is not None:
            assert voice_ending == mobile_ending, FAIL + " mixed eol"
        result = result.replace(matched_voice, VOICE_BEFORE, 1)
        assert not VOICE_MARKER_RE.search(result), FAIL + " voice residual"
    if FIXTURE["marker"] not in result:
        return result
    versions = [FIXTURE["after"], FIXTURE["after"].replace("\n", "\r\n")]
    assert sum(result.count(version) for version in versions) == 1, FAIL
    assert result.count(FIXTURE["marker"]) == 1, FAIL + " marker"
    after = next(version for version in versions if version in result)
    ending = "\r\n" if "\r\n" in after else "\n"
    prior_ending = voice_ending if voice_ending is not None else mobile_ending
    if prior_ending is not None:
        assert ending == prior_ending, FAIL + " mixed eol"
    return result.replace(after, FIXTURE["before"].replace("\n", ending), 1)
