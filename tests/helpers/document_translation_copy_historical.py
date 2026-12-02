"""Exact old-test source input; not imported by application code."""
import hashlib
import json
from pathlib import Path
import re
from tests.helpers.logout_locale_historical import logout_locale_historical_source
from tests.helpers.public_auth_natural_historical import public_auth_natural_historical_source
from tests.helpers.auth_toggle_contrast_historical import auth_toggle_contrast_historical_source
from tests.helpers.voice_speed_preset_locale_historical import voice_speed_preset_locale_historical_source
from tests.helpers.voice_natural_guidance_historical import voice_natural_guidance_historical_source
from tests.helpers.voice_library_natural_guidance_historical import voice_library_natural_historical_source
from tests.helpers.voice_steps_natural_guidance_historical import voice_steps_natural_historical_source
from tests.helpers.voice_flow_natural_guidance_historical import voice_flow_natural_historical_source
from tests.helpers.voice_upload_selection_historical import voice_upload_selection_historical_source

_raw = (Path(__file__).parents[1] / "fixtures" / "document-translation-copy-history.json").read_text(
    encoding="utf-8"
).replace("\r\n", "\n")
assert hashlib.sha256(_raw.encode()).hexdigest() == "fe434bfbbad60524f1474eb453dfae5fd56072eae0e1692095c7b959eca70c03"
_fixture = json.loads(_raw)
assert _fixture["base_sha"] == "70a8fe9fd96005e034e5923588ddc6f63961340a"
assert len(_fixture["records"]) == 21
assert len(_fixture["values"]) == 158
for _row in _fixture["records"]:
    for _part in ("before", "after"):
        assert hashlib.sha256(_row[_part].encode()).hexdigest() == _row[f"{_part}_sha256"]


def document_translation_historical_source(source: str, file: str) -> str:
    """Reject partial epochs and peel only the pinned exact source records."""
    source = voice_upload_selection_historical_source(source, file)
    source = voice_flow_natural_historical_source(source, file)
    source = voice_steps_natural_historical_source(source, file)
    source = voice_library_natural_historical_source(source, file)
    source = voice_natural_guidance_historical_source(source, file)
    source = voice_speed_preset_locale_historical_source(source, file)
    source = auth_toggle_contrast_historical_source(source, file)
    source = public_auth_natural_historical_source(source, file)
    source = logout_locale_historical_source(source, file)
    rows = [row for row in _fixture["records"] if row["file"] == file]
    if not rows:
        return source
    normalized = source.replace("\r\n", "\n")
    markers = (
        bool(re.search(r"docTranslate[.(]|docTranslate(?:Task|Text|StateLabel|ResultLabel|FieldFallbacks)|renderDoc(?:ument)?Translate|portal-document-translate|field\.stagedHelpKey", normalized))
        if file.endswith("portal.js")
        else '"docTranslate.' in normalized if file.endswith("portal-i18n.js")
        else ".portal-page.portal-document-translate" in normalized
    )
    if not any(row["after"] in normalized for row in rows) and not markers:
        return source
    ending = "\r\n" if "\r\n" in source else "\n"
    for row in reversed(rows):
        after = row["after"].replace("\n", ending)
        before = row["before"].replace("\n", ending)
        assert source.count(after) == 1, "Unreviewed document translation history"
        source = source.replace(after, before, 1)
    return source
