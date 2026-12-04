"""Finite historical compatibility adapter for VOICE-STUDIO-DETAIL-CUSTOMER-HISTORY-06D1."""
import json
import re
if __package__:
    from .voice_studio_cue_copy_historical import voice_studio_cue_copy_historical_source
else:
    from pathlib import Path
    import sys
    _h = str(Path(__file__).resolve().parent)
    if _h not in sys.path:
        sys.path.insert(0, _h)
    from voice_studio_cue_copy_historical import voice_studio_cue_copy_historical_source
FAIL = "Unreviewed Voice studio detail clarity history"
PORTAL_FILE = "static/portal/portal.js"
I18N_FILE = "static/portal/portal-i18n.js"
DETAIL_BRANCH_LINE = r"if (/^\/voice-studio\/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(normalized)) {"
POLICY_CLASS = 'class="portal-card portal-card-pad portal-voice-studio-policy"'
DETAIL_CLASSES = ('class="portal-voice-studio-history-grid"', 'class="portal-card portal-card-pad portal-voice-studio-activity"', 'class="portal-card portal-card-pad portal-voice-studio-boundary"')
PORTAL_RECORDS = (
    {"id": "resolvePageSection",
     "old": 'path: "/voice-studio/:id", routePath: normalized, title: "Voice Studio", icon: ICONS.voice, section: "Voice Studio & Consent Vault",',
     "new": 'path: "/voice-studio/:id", routePath: normalized, title: "Voice Studio", icon: ICONS.voice, section: voiceStudioText("page.title", "Hồ sơ giọng và lời thoại"),'},
    {"id": "renderVoiceStudioPolicy",
     "old": '  function renderVoiceStudioPolicy(context) {\n    const policy = context.voiceStudioPolicy && typeof context.voiceStudioPolicy === "object" ? context.voiceStudioPolicy : {};\n    const runtimeReady = [policy.tts, policy.voice_clone, policy.preview, policy.output_delivery].some((value) => ["ready", "available", "enabled"].includes(String(value || "").trim().toLowerCase()));\n    const runtimeSummary = runtimeReady\n      ? voiceStudioText("policy.runtimeReady", "Một số capability đã được máy chủ công bố; từng thao tác vẫn cần kiểm tra quyền và trạng thái riêng.")\n      : voiceStudioText("policy.runtimeGuarded", "Tạo giọng, nhân bản, nghe thử và bàn giao chỉ mở khi máy chủ công bố capability tương ứng.");\n    return `<aside class="portal-card portal-card-pad portal-voice-studio-policy"><div class="portal-card-header"><div><span class="portal-section-kicker">${safeText(voiceStudioText("policy.kicker", "GIỚI HẠN CỦA TRANG"))}</span><h2 class="portal-card-title">${safeText(voiceStudioText("policy.title", "Soạn và lưu hồ sơ, không tạo giọng nói"))}</h2><p class="portal-card-subtitle">${safeText(voiceStudioText("policy.description", "Trang chỉ giữ thông tin riêng tư và lời thoại. Không tải lên âm thanh hoặc kết nối dịch vụ tạo giọng."))}</p></div>${badge("guarded")}</div><div class="portal-voice-studio-guard-list"><p class="portal-form-note portal-voice-studio-guard-summary">${safeText(runtimeSummary)}</p></div><div class="portal-notice portal-notice--info"><span class="portal-notice-icon" aria-hidden="true">i</span><div><strong>${safeText(voiceStudioText("policy.consent.title", "Xác nhận quyền là do bạn tự khai báo"))}</strong><p>${safeText(voiceStudioText("policy.consent.description", "Hệ thống lưu lời xác nhận để tham khảo nội bộ; không xác minh danh tính, cấp quyền sử dụng hoặc mở tính năng nhân bản giọng."))}</p></div></div></aside>`;\n  }',
     "new": '  function renderVoiceStudioPolicy(context) {\n    return `<aside class="portal-card portal-card-pad portal-voice-studio-policy"><div class="portal-card-header"><h2 class="portal-card-title">${safeText(voiceStudioText("policy.toggle", "Quyền sử dụng và phạm vi của hồ sơ"))}</h2></div><div class="portal-notice portal-notice--info"><span class="portal-notice-icon" aria-hidden="true">i</span><div><strong>${safeText(voiceStudioText("policy.consent.title", "Xác nhận quyền là do bạn tự khai báo"))}</strong><p>${safeText(voiceStudioText("policy.consent.description", "Hệ thống lưu lời xác nhận để tham khảo nội bộ; không xác minh danh tính, cấp quyền sử dụng hoặc mở tính năng nhân bản giọng."))}</p></div></div></aside>`;\n  }'},
    {"id": "renderVoiceStudioDetailBoundary",
     "old": '      <div class="portal-voice-studio-history-grid"><section class="portal-card portal-card-pad"><div class="portal-card-header"><div><span class="portal-section-kicker">${safeText(voiceStudioText("detail.sections.history", ""))}</span><h2 class="portal-card-title">${safeText(voiceStudioText("detail.sections.history", ""))}</h2><p class="portal-card-subtitle">${safeText(voiceStudioText("detail.history.description", ""))}</p></div></div>${versionMarkup}</section><section class="portal-card portal-card-pad portal-voice-studio-activity"><div class="portal-card-header"><div><span class="portal-section-kicker">${safeText(voiceStudioText("detail.sections.activity", ""))}</span><h2 class="portal-card-title">${safeText(voiceStudioText("detail.sections.activity", ""))}</h2><p class="portal-card-subtitle">${safeText(voiceStudioText("activity.description", ""))}</p></div></div>${events.length ? `<div class="portal-voice-studio-events">${events.map((item) => `<div><span aria-hidden="true">•</span><span><strong>${safeText(voiceStudioEventLabel(item.action))}</strong><small>v${safeText(String(item.revision || 1))} · ${safeText(String(item.created_at || "—"))}</small></span></div>`).join("")}</div>` : `<p class="portal-form-note">${safeText(voiceStudioText("empty.events.title", ""))}</p>`}</section></div>\n      <section class="portal-card portal-card-pad portal-voice-studio-boundary"><div class="portal-card-header"><div><span class="portal-section-kicker">${safeText(voiceStudioText("detail.sections.policy", ""))}</span><h2 class="portal-card-title">${safeText(voiceStudioText("detail.boundary.title", ""))}</h2><p class="portal-card-subtitle">${safeText(voiceStudioText("detail.boundary.description", ""))}</p></div>${badge("guarded")}</div><div class="portal-panel-list"><div class="portal-panel-row"><strong>${safeText(voiceStudioText("detail.notes.integrationTitle", ""))}</strong><span>${safeText(voiceStudioText("detail.notes.integration", ""))}</span></div><div class="portal-panel-row"><strong>${safeText(voiceStudioText("detail.notes.safetyTitle", ""))}</strong><span>${safeText(voiceStudioText("detail.notes.safety", ""))}</span></div></div></section>\n    </article>`;',
     "new": '      <div class="portal-voice-studio-history-grid"><section class="portal-card portal-card-pad"><div class="portal-card-header"><div><span class="portal-section-kicker">${safeText(voiceStudioText("detail.sections.history", ""))}</span><h2 class="portal-card-title">${safeText(voiceStudioText("detail.sections.history", ""))}</h2><p class="portal-card-subtitle">${safeText(voiceStudioText("detail.history.description", ""))}</p></div></div>${versionMarkup}</section><section class="portal-card portal-card-pad portal-voice-studio-activity"><div class="portal-card-header"><div><span class="portal-section-kicker">${safeText(voiceStudioText("detail.sections.activity", ""))}</span><h2 class="portal-card-title">${safeText(voiceStudioText("detail.sections.activity", ""))}</h2><p class="portal-card-subtitle">${safeText(voiceStudioText("activity.description", ""))}</p></div></div>${events.length ? `<div class="portal-voice-studio-events">${events.map((item) => `<div><span aria-hidden="true">•</span><span><strong>${safeText(voiceStudioEventLabel(item.action))}</strong><small>v${safeText(String(item.revision || 1))} · ${safeText(String(item.created_at || "—"))}</small></span></div>`).join("")}</div>` : `<p class="portal-form-note">${safeText(voiceStudioText("empty.events.title", ""))}</p>`}</section></div>\n\n    </article>`;'},
)
I18N_RECORDS = (
    {"key": "composer.description", "old": '    ,["composer.description","Chỉ tạo khung văn bản có nhãn rõ ràng; không tạo âm thanh hay công việc xử lý.","Creates labeled text outlines only; no audio or processing job is created.","仅创建带标签的文本提纲；不会生成音频或处理任务。"]', "new": '    ,["composer.description","Soạn khung lời thoại để chỉnh sửa; không tạo âm thanh.","Draft a script outline to edit; no audio is generated.","编写可编辑的台词提纲；不会生成音频。"]'},
    {"key": "composer.note", "old": '    ,["composer.note","Khung được lưu riêng tư để rà soát thủ công.","Outlines are saved privately for manual review.","提纲会私密保存以供人工审核。"]', "new": '    ,["composer.note","Bạn có thể chỉnh sửa khung lời thoại sau khi tạo.","You can edit the script outline after creating it.","创建后可以编辑台词提纲。"]'},
    {"key": "detail.editor.description", "old": '    ,["detail.editor.description","Mỗi lần lưu tạo một phiên bản mới. Máy chủ kiểm tra quyền sở hữu và phiên bản trước khi ghi.","Each save creates a new version. The server checks ownership and revision before writing.","每次保存都会创建新版本。服务器写入前会检查所有权和版本。"]', "new": '    ,["detail.editor.description","Mỗi lần lưu sẽ tạo một phiên bản mới.","Each save creates a new version.","每次保存都会创建一个新版本。"]'},
    {"key": "script.form.note", "old": '    ,["script.form.note","Lưu lời thoại không gửi nội dung tới dịch vụ tạo giọng, bản nghe thử hoặc công việc xử lý.","Saving a script does not send it to voice generation, preview or processing jobs.","保存台词不会将内容发送到语音生成、试听或处理任务。"]', "new": '    ,["script.form.note","Lời thoại được lưu riêng tư để bạn tiếp tục chỉnh sửa.","Scripts are saved privately so you can keep editing.","台词会私密保存，方便继续编辑。"]'},
)
def _to_crlf(s: str) -> str: return s.replace("\n", "\r\n")
def _fail(reason: str): raise ValueError(f"{FAIL}: {reason}")
def _outside_of(text: str, span) -> str: return f"{text[:span[0]]}\n{text[span[1]:]}" if span else text
def _assert_absent(text: str, tokens, label: str):
    for t in tokens:
        if t in text: _fail(label)
def _find_line_hits(text: str, needle: str, allow_indent: bool = False):
    hits, i = [], text.find(needle)
    while i != -1:
        s, e = i, i + len(needle)
        while allow_indent and s > 0 and text[s - 1] in (" ", "\t"): s -= 1
        if (s == 0 or text[s - 1] == "\n") and (e == len(text) or text[e] == "\n" or text[e:e + 2] == "\r\n"):
            hits.append((i, e, needle))
        i = text.find(needle, i + 1)
    return hits
def _find_top_block(text: str, name: str, params: str):
    top = list(re.finditer(rf"^  function {name}\({params}\) \{{", text, re.MULTILINE))
    all_m = list(re.finditer(rf"^[ \t]*function\s+{name}\s*\(", text, re.MULTILINE))
    if len(all_m) != len(top) or len(top) > 1: _fail(f"invalid {name}")
    if not top: return None
    start = top[0].start()
    eol = text.find("\n", start)
    line_end = len(text) if eol == -1 else eol
    open_line = text[start:line_end].rstrip("\r")
    if "{" in open_line and open_line.endswith("}"): return (start, line_end, open_line)
    close = re.search(r"^  \}(?=\r?\n|\Z)", text[line_end:], re.MULTILINE)
    if not close: _fail(f"unclosed {name}")
    end = line_end + close.end()
    return (start, end, text[start:end])
def _apply_edits(source: str, edits):
    out = source
    for s, e, rep in sorted(edits, key=lambda item: item[0], reverse=True): out = out[:s] + rep + out[e:]
    return out
def _peel_portal(source: str) -> str:
    v_marks = list(re.finditer(r"^  const VIDEO_STUDIO_PLAN_STATE_LABELS = Object\.freeze\(\{", source, re.MULTILINE))
    if len(v_marks) > 1: _fail("duplicate VIDEO_STUDIO_PLAN_STATE_LABELS")
    owners = [_find_top_block(source, "resolvePage", "path"), _find_top_block(source, "canAct", "page, context"), _find_top_block(source, "renderVoiceStudioPolicy", "context"), _find_top_block(source, "renderVoiceVaultCards", "items, context"), _find_top_block(source, "renderVoiceStudioDetail", "page, context"), (v_marks[0].start(), v_marks[0].start(), "") if v_marks else None]
    ordered = [o for o in owners if o is not None]
    if any(ordered[i - 1][1] >= ordered[i][0] for i in range(1, len(ordered))): _fail("wrong owner order")
    resolve_page, _, policy, _, detail, _ = owners
    r1, r2, r3 = PORTAL_RECORDS
    edits, branch, n1, o1, n2, o2, n3, o3 = [], None, 0, 0, 0, 0, 0, 0
    if resolve_page:
        b_hits = list(re.finditer(rf"^([ \t]*){re.escape(DETAIL_BRANCH_LINE)}(?=\r?\n|\Z)", resolve_page[2], re.MULTILINE))
        if len(b_hits) > 1: _fail("duplicate detail branch")
        if len(b_hits) == 1:
            bs = b_hits[0].start()
            bc = re.search(rf"^{re.escape(b_hits[0].group(1))}\}}(?=\r?\n|\Z)", resolve_page[2][bs:], re.MULTILINE)
            if not bc: _fail("unclosed detail branch")
            be = bs + bc.end()
            branch = (resolve_page[0] + bs, resolve_page[0] + be)
            b_body = resolve_page[2][bs:be]
            h_new, h_old = _find_line_hits(b_body, r1["new"], True), _find_line_hits(b_body, r1["old"], True)
            n1, o1 = len(h_new), len(h_old)
            if n1 + o1 != 1: _fail("changed or missing detail route record")
            if n1 == 1: edits.append((branch[0] + h_new[0][0], branch[0] + h_new[0][1], r1["old"]))
    _assert_absent(_outside_of(source, branch), (r1["new"], r1["old"], 'path: "/voice-studio/:id", routePath: normalized', DETAIL_BRANCH_LINE), "stray resolvePage record")
    if policy:
        if policy[2] in (r2["new"], _to_crlf(r2["new"])):
            n2 = 1
            edits.append((policy[0], policy[1], r2["old"] if policy[2] == r2["new"] else _to_crlf(r2["old"])))
        elif policy[2] in (r2["old"], _to_crlf(r2["old"])): o2 = 1
        else: _fail("changed renderVoiceStudioPolicy")
    _assert_absent(_outside_of(source, policy), (r2["new"], _to_crlf(r2["new"]), r2["old"], _to_crlf(r2["old"]), POLICY_CLASS, 'voiceStudioText("policy.toggle"', 'voiceStudioText("policy.runtimeReady"', 'voiceStudioText("policy.runtimeGuarded"'), "stray policy record")
    if detail:
        h_new = _find_line_hits(detail[2], r3["new"]) + _find_line_hits(detail[2], _to_crlf(r3["new"]))
        h_old = _find_line_hits(detail[2], r3["old"]) + _find_line_hits(detail[2], _to_crlf(r3["old"]))
        n3, o3 = len(h_new), len(h_old)
        if n3 + o3 > 1: _fail("duplicate detail boundary record")
        if n3 == 1: edits.append((detail[0] + h_new[0][0], detail[0] + h_new[0][1], r3["old"] if h_new[0][2] == r3["new"] else _to_crlf(r3["old"])))
        if n3 + o3 == 0 and any(s in detail[2] for s in (*DETAIL_CLASSES, 'voiceStudioText("detail.sections.history"')): _fail("changed detail boundary")
    _assert_absent(_outside_of(source, detail), (r3["new"], _to_crlf(r3["new"]), r3["old"], _to_crlf(r3["old"]), DETAIL_CLASSES[0], DETAIL_CLASSES[2]), "stray detail boundary record")
    if n1 + n2 + n3 == 0: return source
    if n1 + n2 + n3 != 3 or o1 + o2 + o3 != 0: _fail("partial portal postimage")
    return _apply_edits(source, edits)
def _peel_i18n(source: str) -> str:
    opens = list(re.finditer(r"^[ \t]*const VOICE_STUDIO_UI_COPY_ROWS = \[", source, re.MULTILINE))
    if len(opens) > 1: _fail("duplicate VOICE_STUDIO_UI_COPY_ROWS")
    owner = None
    if len(opens) == 1:
        start = opens[0].start()
        close = re.search(r"^[ \t]*\];(?=\r?\n|\Z)", source[start:], re.MULTILINE)
        if not close: _fail("unclosed VOICE_STUDIO_UI_COPY_ROWS")
        end = start + close.end()
        owner = (start, end, source[start:end])
    new_values = [json.loads(r["new"].strip().lstrip(","))[1:] for r in I18N_RECORDS]
    for line in re.finditer(r"^.*$", source, re.MULTILINE):
        candidate = line[0].strip().lstrip(",").rstrip(",")
        if not candidate.lstrip(" \t\r").startswith("["): continue
        if "\\" not in candidate and not any(v[0] in candidate and v[1] in candidate and v[2] in candidate for v in new_values): continue
        try: row = json.loads(candidate)
        except ValueError: continue
        if not isinstance(row, list) or len(row) != 4: continue
        for index, values in enumerate(new_values):
            if row[1:] == values and (not owner or not owner[0] <= line.start() < owner[1] or line[0].rstrip("\r") != I18N_RECORDS[index]["new"]):
                _fail("changed or misplaced i18n tuple")
    _assert_absent(_outside_of(source, owner), [t for r in I18N_RECORDS for t in (r["new"], r["old"], r["new"][5:], r["old"][5:])], "stray i18n record")
    if not owner: return source
    new_count, edits = 0, []
    for r in I18N_RECORDS:
        key = r["key"]
        hits = list(re.finditer(rf'^[ \t]*,?[ \t]*\["{re.escape(key)}",[^\r\n]*(?=\r?\n|\Z)', owner[2], re.MULTILINE))
        if len(hits) > 1: _fail(f"duplicate i18n key {key}")
        if len(hits) == 1:
            line = hits[0].group(0)
            if line == r["new"]:
                new_count += 1
                edits.append((owner[0] + hits[0].start(), owner[0] + hits[0].end(), r["old"]))
            elif line != r["old"]: _fail(f"changed i18n row {key}")
    if new_count == 0: return source
    if new_count != len(I18N_RECORDS): _fail("partial i18n postimage")
    return _apply_edits(source, edits)
def voice_studio_detail_clarity_historical_source(source: str, file: str) -> str:
    if not isinstance(source, str): raise TypeError("source must be str")
    if not isinstance(file, str): raise TypeError("file must be str")
    current = voice_studio_cue_copy_historical_source(source, file)
    if file == PORTAL_FILE: return _peel_portal(current)
    if file == I18N_FILE: return _peel_i18n(current)
    return current
