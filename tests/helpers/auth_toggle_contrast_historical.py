"""One approved CSS inverse for old tests only; never application code."""
import hashlib
import json
from pathlib import Path
import re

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


def auth_toggle_contrast_historical_source(source: str, file: str) -> str:
    assert isinstance(source, str), FAIL
    if file != FIXTURE["file"]:
        return source
    result = source
    voice_ending = None
    voice_markers = VOICE_MARKER_RE.findall(result)
    if voice_markers:
        assert len(voice_markers) == 1, FAIL + " voice marker"
        voice_versions = [VOICE_AFTER, VOICE_AFTER.replace("\n", "\r\n")]
        assert sum(result.count(version) for version in voice_versions) == 1, FAIL + " voice"
        matched_voice = next(version for version in voice_versions if version in result)
        voice_ending = "\r\n" if "\r\n" in matched_voice else "\n"
        result = result.replace(matched_voice, VOICE_BEFORE, 1)
        assert not VOICE_MARKER_RE.search(result), FAIL + " voice residual"
    if FIXTURE["marker"] not in result:
        return result
    versions = [FIXTURE["after"], FIXTURE["after"].replace("\n", "\r\n")]
    assert sum(result.count(version) for version in versions) == 1, FAIL
    assert result.count(FIXTURE["marker"]) == 1, FAIL + " marker"
    after = next(version for version in versions if version in result)
    ending = "\r\n" if "\r\n" in after else "\n"
    if voice_ending is not None:
        assert ending == voice_ending, FAIL + " mixed eol"
    return result.replace(after, FIXTURE["before"].replace("\n", ending), 1)
