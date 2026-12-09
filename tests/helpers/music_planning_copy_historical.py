from __future__ import annotations

import posixpath
import re

from tests.helpers.music_upload_copilot_historical import (
    music_upload_copilot_historical_source,
)

_I18N_FILE = "static/portal/portal-i18n.js"
_ERROR_PREFIX = "Unreviewed music planning copy history"
_STR_LIT = r'(?:"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\'|`(?:\\.|[^`\\${])*`)'
_ROW_KEY_RE = re.compile(rf"^\s*,?\s*\[\s*({_STR_LIT})\s*(?:,|\])")
_ESC_RE = re.compile(r"\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|[0-7]{1,3}|.)")
_ESC_MAP = {"n": "\n", "r": "\r", "t": "\t", "b": "\b", "f": "\f", "v": "\v", "0": "\0"}
_BOUNDARY_RE = re.compile(r"^\s*(?:const|let|var|function)\b")
__all__ = ["music_planning_copy_historical_source"]

_ROWS_BY_OWNER: dict[str, tuple[tuple[str, str, str], ...]] = {
    "MUSIC_DIRECTION_COPY_ROWS": (
        ("form.presetLegend",
         '    ["form.presetLegend","Mẫu âm nhạc","Web preset","Web 预设"],',
         '    ["form.presetLegend","Mẫu âm nhạc","Music preset","音乐风格"],'),
        ("form.presetHelp",
         '    ["form.presetHelp","Chỉ chọn một mẫu. Đổi lựa chọn không gửi yêu cầu, điều hướng hoặc tự gửi biểu mẫu.","Choose one preset. Changing it sends no request, navigation or automatic submission.","只能选择一个预设。更改选择不会发送请求、导航或自动提交。"],',
         '    ["form.presetHelp","Chọn một mẫu để bắt đầu. Bạn có thể đổi trước khi lập hướng.","Choose a preset to start. You can change it before creating the directions.","选择一种风格开始。生成方向前可以更改。"],'),
        ("result.kicker",
         '    ["result.kicker", "Biên nhận hướng · chỉ trong phiên", "Direction receipt · session only", "方向回执 · 仅限会话"],',
         '    ["result.kicker", "Ba hướng âm nhạc", "Three music directions", "三个音乐方向"],'),
        ("result.selected",
         '    ["result.selected","Hướng {choice} được máy chủ chọn theo mẫu","Direction {choice} selected by the server from the preset","服务器根据预设选择了方向 {choice}"],',
         '    ["result.selected","Hướng {choice} theo mẫu đã chọn","Direction {choice} for your selected preset","所选风格对应的方向 {choice}"],'),
        ("field.languageHelp",
         '    ["field.languageHelp", "Ngôn ngữ để máy chủ dựng ba văn bản hướng dẫn; không phải lựa chọn giọng hát hoặc ngôn ngữ âm thanh.", "Language used for the three direction texts; it is not a voice or audio language choice.", "用于三个方向文本的语言；不是声音或音频语言选择。"],',
         '    ["field.languageHelp", "Ngôn ngữ của ba hướng âm nhạc bằng văn bản; không phải ngôn ngữ giọng hát.", "Language of the three written music directions, not the vocal language.", "三个文字音乐方向使用的语言，不是演唱语言。"],'),
    ),
    "SFX_CUE_SHEET_COPY_ROWS": (
        ("form.presetLegend",
         '    ["form.presetLegend","Mẫu hiệu ứng âm thanh","Web SFX preset","Web 音效预设"],',
         '    ["form.presetLegend","Mẫu hiệu ứng âm thanh","Sound effect preset","音效风格"],'),
        ("form.presetHelp",
         '    ["form.presetHelp","Chỉ chọn một mẫu. Đổi lựa chọn không gửi yêu cầu, điều hướng hoặc tự gửi biểu mẫu.","Choose one preset. Changing it sends no request, navigation or automatic submission.","只能选择一个预设。更改选择不会发送请求、导航或自动提交。"],',
         '    ["form.presetHelp","Chọn một mẫu để bắt đầu. Bạn có thể đổi trước khi lập bảng gợi ý.","Choose a preset to start. You can change it before creating the suggestions.","选择一种风格开始。生成建议前可以更改。"],'),
        ("result.kicker",
         '    ["result.kicker","Bảng gợi ý · chỉ trong phiên","Cue sheet · session only","提示表 · 仅限会话"],',
         '    ["result.kicker","Gợi ý hiệu ứng âm thanh","Sound effect suggestions","音效建议"],'),
        ("result.positions",
         '    ["result.positions","3 vị trí biên tập · không có mốc thời gian phương tiện","3 editorial positions · no media timecodes","3 个编辑位置 · 没有媒体时间码"],',
         '    ["result.positions","Ba vị trí gợi ý; chưa gắn mốc thời gian","Three suggested placements, without timestamps","三个建议位置，尚未标注时间"],'),
        ("field.languageHelp",
         '    ["field.languageHelp", "Ngôn ngữ để máy chủ dựng ba chỉ dẫn biên tập; không phải lựa chọn giọng đọc hoặc tệp âm thanh.", "Language used for the three editorial cues; it is not a voice or audio file choice.", "用于三个编辑提示的语言；不是声音或音频文件选择。"],',
         '    ["field.languageHelp", "Ngôn ngữ của ba gợi ý hiệu ứng bằng văn bản; không phải ngôn ngữ giọng đọc.", "Language of the three written effect suggestions, not the narration language.", "三个文字音效建议使用的语言，不是旁白语言。"],'),
        ("preset.reveal_impact.label",
         '    ["preset.reveal_impact.label", "Điểm nhấn mở lộ", "Reveal impact", "揭示强调"],',
         '    ["preset.reveal_impact.label", "Nhấn khi hé lộ", "Reveal impact", "揭示强调"],'),
        ("preset.reveal_impact.detail",
         '    ["preset.reveal_impact.detail", "Nhấn vừa phải cho khoảnh khắc mở lộ hoặc kết luận.", "A measured accent for a reveal or conclusion.", "用于揭示或结论时的适度强调。"],',
         '    ["preset.reveal_impact.detail", "Nhấn vừa phải ở khoảnh khắc hé lộ thông tin hoặc kết luận.", "A measured accent for a reveal or conclusion.", "用于揭示或结论时的适度强调。"],'),
        ("preset.reveal_impact.cue",
         '    ["preset.reveal_impact.cue", "Mở lộ", "Reveal", "揭示"],',
         '    ["preset.reveal_impact.cue", "Hé lộ", "Reveal", "揭示"],'),
        ("preset.caption_emphasis.cue",
         '    ["preset.caption_emphasis.cue", "Chú thích / CTA", "Caption / CTA", "字幕 / CTA"]',
         '    ["preset.caption_emphasis.cue", "Chú thích / lời kêu gọi", "Caption / call to action", "字幕 / 行动号召"]',),
    ),
}


def _decode_js_str(token: str) -> str:
    def _sub(match: re.Match[str]) -> str:
        esc = match.group(1)
        if esc.startswith("u{"):
            cp = int(esc[2:-1], 16)
            return chr(cp) if cp <= 0x10FFFF else match.group(0)
        if esc.startswith(("u", "x")):
            return chr(int(esc[1:], 16))
        if esc in _ESC_MAP:
            return _ESC_MAP[esc]
        if esc[0] in "01234567":
            return chr(int(esc, 8))
        return esc

    return _ESC_RE.sub(_sub, token[1:-1])


def _split_lines_keep_eol(text: str) -> list[tuple[int, int, str]]:
    lines: list[tuple[int, int, str]] = []
    for m in re.finditer(r"([^\r\n]*)(\r\n|\r|\n|$)", text):
        if m.start() == len(text) and m.group(0) == "":
            break
        lines.append((m.start(), m.start() + len(m.group(1)), m.group(2)))
        if m.end() == len(text):
            break
    return lines


def _find_owner_bounds(
    lines: list[tuple[int, int, str]], source: str, owner: str
) -> tuple[int, int] | None:
    exact_decl = f"  const {owner} = ["
    ident = re.escape(owner) + r"(?![\w$])"
    decl_re = re.compile(rf"^\s*(?:const|let|var)\s+{ident}")
    assign_re = re.compile(rf"^\s*{re.escape(owner)}\s*=")
    inline_re = re.compile(rf";\s*(?:const|let|var)\s+{ident}")
    decl_indices: list[int] = []
    for idx, (start, end, _) in enumerate(lines):
        line_text = source[start:end]
        if line_text.lstrip().startswith("//"):
            continue
        if decl_re.match(line_text) or assign_re.match(line_text) or inline_re.search(line_text):
            decl_indices.append(idx)
    if not decl_indices:
        return None
    if len(decl_indices) != 1:
        raise ValueError(f"{_ERROR_PREFIX}: duplicate {owner} declaration")
    decl_idx = decl_indices[0]
    if source[lines[decl_idx][0] : lines[decl_idx][1]] != exact_decl:
        raise ValueError(f"{_ERROR_PREFIX}: invalid {owner} declaration")
    for idx in range(decl_idx + 1, len(lines)):
        start, end, _ = lines[idx]
        line_text = source[start:end]
        if line_text == "  ];":
            return decl_idx, idx
        if _BOUNDARY_RE.match(line_text):
            raise ValueError(f"{_ERROR_PREFIX}: {owner} crosses declaration boundary")
    raise ValueError(f"{_ERROR_PREFIX}: unclosed {owner} array")


def _collect_owner_replacements(
    lines: list[tuple[int, int, str]],
    source: str,
    owner: str,
    records: tuple[tuple[str, str, str], ...],
) -> list[tuple[int, int, str]]:
    bounds = _find_owner_bounds(lines, source, owner)
    if bounds is None:
        return []
    decl_idx, close_idx = bounds
    before_map = {before_line: i for i, (_, before_line, _) in enumerate(records)}
    after_map = {after_line: i for i, (_, _, after_line) in enumerate(records)}
    target_keys = {key for key, _, _ in records}
    seen_pos: list[int | None] = [None] * len(records)
    seen_state: str | None = None
    pending: list[tuple[int, int, str]] = []
    for line_idx in range(decl_idx + 1, close_idx):
        start, end, _ = lines[line_idx]
        line_text = source[start:end]
        if line_text in before_map:
            rec_idx, state = before_map[line_text], "before"
        elif line_text in after_map:
            rec_idx, state = after_map[line_text], "after"
        else:
            m = _ROW_KEY_RE.match(line_text)
            if m and _decode_js_str(m.group(1)) in target_keys:
                raise ValueError(f"{_ERROR_PREFIX}: unreviewed row in {owner}")
            continue
        if seen_pos[rec_idx] is not None:
            raise ValueError(f"{_ERROR_PREFIX}: duplicate row in {owner}")
        if seen_state is None:
            seen_state = state
        elif seen_state != state:
            raise ValueError(f"{_ERROR_PREFIX}: mixed historical state in {owner}")
        seen_pos[rec_idx] = line_idx
        if state == "after":
            pending.append((start, end, records[rec_idx][1]))
    if any(pos is None for pos in seen_pos):
        raise ValueError(f"{_ERROR_PREFIX}: missing row in {owner}")
    positions = [pos for pos in seen_pos if pos is not None]
    if any(positions[i] <= positions[i - 1] for i in range(1, len(positions))):
        raise ValueError(f"{_ERROR_PREFIX}: out-of-order rows in {owner}")
    return pending


def music_planning_copy_historical_source(source: str, file: str) -> str:
    """Project finite 07B2 music planning copy changes back to BASE 3cbbf38."""
    if not isinstance(source, str) or not isinstance(file, str):
        raise TypeError("source and file must be strings")
    norm_file = posixpath.normpath(file.replace("\\", "/"))
    if norm_file != _I18N_FILE:
        return source
    source = music_upload_copilot_historical_source(source, norm_file)
    lines = _split_lines_keep_eol(source)
    replacements: list[tuple[int, int, str]] = []
    for owner, records in _ROWS_BY_OWNER.items():
        replacements.extend(_collect_owner_replacements(lines, source, owner, records))
    if not replacements:
        return source
    replacements.sort(key=lambda item: item[0])
    out: list[str] = []
    cursor = 0
    for start, end, repl in replacements:
        out.append(source[cursor:start])
        out.append(repl)
        cursor = end
    out.append(source[cursor:])
    return "".join(out)
