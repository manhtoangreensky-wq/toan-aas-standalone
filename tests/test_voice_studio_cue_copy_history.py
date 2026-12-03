import sys
from pathlib import Path
import pytest

ROOT = Path(__file__).resolve().parent.parent
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))

from tests.helpers.voice_studio_cue_copy_historical import (
    I18N_FILE,
    RECORDS,
    voice_studio_cue_copy_historical_source,
)

OWNER = "  const VOICE_STUDIO_UI_COPY_ROWS = ["
R1 = '    ["feedback.cueReady","Đã hiển thị bảng nhịp đọc.","Reading timing guide is ready.","已显示朗读节奏指南。"],'
R2 = '    ["feedback.cueUnavailable","Chưa tải được bảng nhịp đọc. Hãy thử lại.","Couldn\'t load the reading timing guide. Please try again.","未能加载朗读节奏指南，请重试。"],'
R3 = '    ["feedback.cueSelectionInvalid","Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.","The profile or script is invalid. Please reload the page.","档案或台词无效，请刷新页面。"],'
FILTERED = '    ["feedback.filtered","Đã áp dụng bộ lọc.","Filters applied.","已应用筛选条件。"],'
UNRELATED = '    ["feedback.saved","Đã lưu thay đổi.","Changes saved.","已保存更改。"],'


def test_records_constant_exposes_three_entries():
    assert I18N_FILE == "static/portal/portal-i18n.js"
    assert isinstance(RECORDS, tuple)
    assert len(RECORDS) == 3
    assert [r["key"] for r in RECORDS] == [
        "feedback.cueReady",
        "feedback.cueUnavailable",
        "feedback.cueSelectionInvalid",
    ]


def test_peels_exact_three_rows_lf_and_crlf():
    input_lf = f"{OWNER}\n{R1}\n{R2}\n{R3}\n{FILTERED}\n{UNRELATED}\n  ];\n"
    expected_lf = f"{OWNER}\n{FILTERED}\n{UNRELATED}\n  ];\n"
    assert voice_studio_cue_copy_historical_source(input_lf, I18N_FILE) == expected_lf
    input_crlf = f"{OWNER}\r\n{R1}\r\n{R2}\r\n{R3}\r\n{FILTERED}\r\n{UNRELATED}\r\n  ];\r\n"
    expected_crlf = f"{OWNER}\r\n{FILTERED}\r\n{UNRELATED}\r\n  ];\r\n"
    assert voice_studio_cue_copy_historical_source(input_crlf, I18N_FILE) == expected_crlf


def test_preserves_unknown_prefix_suffix_and_mixed_eol_outside():
    prefix = '// header\r\nconst RE = /["\']/g;\r\n'
    suffix = f"\n{UNRELATED}\r\n  ];\n// footer\r\n"
    sample = f"{prefix}{OWNER}\n{R1}\n{R2}\n{R3}\n{FILTERED}{suffix}"
    expected = f"{prefix}{OWNER}\n{FILTERED}{suffix}"
    assert voice_studio_cue_copy_historical_source(sample, I18N_FILE) == expected


def test_typeguards_reject_non_str():
    for bad in (None, 123, b"bytes", {}):
        with pytest.raises(TypeError):
            voice_studio_cue_copy_historical_source(bad, I18N_FILE)
        with pytest.raises(TypeError):
            voice_studio_cue_copy_historical_source("", bad)


def test_foreign_file_and_no_signal_return_byte_exact_identity():
    partial_noise = f"{OWNER}\n{R1}\n{FILTERED}\n"
    for foreign in ("static/portal/portal.js", "other.js", ""):
        assert voice_studio_cue_copy_historical_source(partial_noise, foreign) == partial_noise
    all_old = "\n".join([
        'const STANDALONE_READY = "Đã hiển thị bảng nhịp đọc.";',
        'const STANDALONE_UNAVAIL = "Chưa tải được bảng nhịp đọc. Hãy thử lại.";',
        'const STANDALONE_INVALID = "Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.";',
        OWNER,
        FILTERED,
        '    ["feedback.cueExtra","Đã hiển thị bảng nhịp đọc.","Other EN.","其他。"],',
        '    ["other.notice","Hồ sơ hoặc lời thoại không hợp lệ. Hãy tải lại trang.","Different EN.","不同。"],',
        UNRELATED,
        "  ];",
    ])
    assert voice_studio_cue_copy_historical_source(all_old, I18N_FILE) == all_old


def test_partial_cue_copy_sets_fail_three_cases():
    cases = [
        f"{OWNER}\n{R2}\n{R3}\n{FILTERED}\n",
        f"{OWNER}\n{R1}\n{R3}\n{FILTERED}\n",
        f"{OWNER}\n{R1}\n{R2}\n{FILTERED}\n",
    ]
    for sample in cases:
        with pytest.raises(ValueError):
            voice_studio_cue_copy_historical_source(sample, I18N_FILE)


def test_duplicate_cue_copy_rows_fail_three_cases():
    cases = [
        f"{OWNER}\n{R1}\n{R2}\n{R3}\n{FILTERED}\n{R1}\n",
        f"{OWNER}\n{R1}\n{R2}\n{R3}\n{FILTERED}\n{R2}\n",
        f"{OWNER}\n{R1}\n{R2}\n{R3}\n{FILTERED}\n{R3}\n",
    ]
    for sample in cases:
        with pytest.raises(ValueError):
            voice_studio_cue_copy_historical_source(sample, I18N_FILE)


def test_changed_wrong_owner_and_detached_fail():
    changed = f'{OWNER}\n    ["feedback.cueReady","Đã hiển thị bảng nhịp đọc!","Reading timing guide is ready.","已显示朗读节奏指南。"],\n{R2}\n{R3}\n{FILTERED}\n'
    wrong_owner = f"  const OTHER_UI_COPY_ROWS = [\n{R1}\n{R2}\n{R3}\n{FILTERED}\n"
    detached_after = f"{OWNER}\n{FILTERED}\n{R1}\n{R2}\n{R3}\n"
    detached_split = f"{OWNER}\n{R1}\n{R2}\n{UNRELATED}\n{R3}\n{FILTERED}\n"
    detached_no_anchor = f"{OWNER}\n{R1}\n{R2}\n{R3}\n{UNRELATED}\n"
    for sample in (changed, wrong_owner, detached_after, detached_split, detached_no_anchor):
        with pytest.raises(ValueError):
            voice_studio_cue_copy_historical_source(sample, I18N_FILE)


def test_tuples_with_changed_key_spacing_or_unicode_escape_fail():
    changed_key = f'{OWNER}\n    ["feedback.cueReadyAlt","Đã hiển thị bảng nhịp đọc.","Reading timing guide is ready.","已显示朗读节奏指南。"],\n{R2}\n{R3}\n{FILTERED}\n'
    changed_space = f'{OWNER}\n    [ "feedback.cueReady", "Đã hiển thị bảng nhịp đọc.", "Reading timing guide is ready.", "已显示朗读节奏指南。" ],\n{R2}\n{R3}\n{FILTERED}\n'
    unicode_escaped = f'{OWNER}\n    ["feedback.cueReady","\\u0110\\u00e3 hi\\u1ec3n th\\u1ecb b\\u1ea3ng nh\\u1ecbp \\u0111\\u1ecdc.","Reading timing guide is ready.","\\u5df2\\u663e\\u793a\\u6717\\u8bfb\\u8282\\u594f\\u6307\\u5357\\u3002"],\n{R2}\n{R3}\n{FILTERED}\n'
    key_and_escape_outside = f'{OWNER}\n{FILTERED}\n  [ "custom.cue", "\\u0110\\u00e3 hi\\u1ec3n th\\u1ecb b\\u1ea3ng nh\\u1ecbp \\u0111\\u1ecdc.", "Reading timing guide is ready.", "\\u5df2\\u663e\\u793a\\u6717\\u8bfb\\u8282\\u594f\\u6307\\u5357\\u3002" ],\n'
    for sample in (changed_key, changed_space, unicode_escaped, key_and_escape_outside):
        with pytest.raises(ValueError):
            voice_studio_cue_copy_historical_source(sample, I18N_FILE)
