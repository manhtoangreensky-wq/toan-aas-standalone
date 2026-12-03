"""Exact finite source inverse for VOICE-STUDIO-DETAIL-LABEL-HISTORY-06B historical checks."""
import re

FAIL, PORTAL_FILE = "Unreviewed voice studio detail label history", "static/portal/portal.js"
DETAIL_FN, CARD_FN = "renderVoiceStudioDetail", "renderVoiceScriptCard"
REGEX_KW = frozenset(("return", "case", "throw", "typeof", "void", "delete", "in", "of", "instanceof", "new", "else", "do", "yield", "await"))
WORD_RE = re.compile(r"[A-Za-z0-9_$]+")
LINE_CMT_RE = re.compile(r"'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"|`(?:\\.|[^`\\])*`|/\*.*?\*/|(//|/\*)")
RECORDS = (
    (DETAIL_FN, "renderFields(voiceStudioVaultFields(context), canUpdate, context, voiceStudioVaultValues(vault))", 'renderFields(voiceStudioVaultFields(context), canUpdate, context, voiceStudioVaultValues(vault), "voice-vault-" + String(vault.id))'),
    (DETAIL_FN, 'renderFields(voiceStudioScriptFields(), canScriptCreate, context, { script_kind: "narration", language: String(vault.language || "vi"), pace_wpm: "145" })', 'renderFields(voiceStudioScriptFields(), canScriptCreate, context, { script_kind: "narration", language: String(vault.language || "vi"), pace_wpm: "145" }, "voice-script-create-" + String(vault.id))'),
    (CARD_FN, "renderFields(voiceStudioScriptFields(), canUpdate, context, voiceStudioScriptValues(script))", 'renderFields(voiceStudioScriptFields(), canUpdate, context, voiceStudioScriptValues(script), "voice-script-" + scriptId)'),)
SIGNAL_RES = tuple(re.compile(re.escape(old_expr[:-1]) + r"\s*,") for _, old_expr, _ in RECORDS)

def _skip_string(s: str, i: int, q: str) -> int:
    n, i = len(s), i + 1
    while i < n and s[i] != q: i += 2 if s[i] == "\\" else 1
    return min(i + 1, n)
def _skip_regex(s: str, i: int) -> int:
    cls, i, n = False, i + 1, len(s)
    while i < n:
        if s[i] == "\\": i += 2
        elif s[i] == "/" and not cls: return i + 1
        elif s[i] in "\n\r": return i
        else: cls = (s[i] == "[") if s[i] in "[]" else cls; i += 1
    return n
def _skip_comment(s: str, i: int) -> int:
    t = s[i : i + 2] == "//"; p = s.find("\n" if t else "*/", i + 2)
    return len(s) if p == -1 else p + (1 if t else 2)
def _find_matching_end(s: str, open_idx: int) -> int:
    stack, i, can_regex, n = [s[open_idx]], open_idx + 1, True, len(s)
    while i < n:
        ch = s[i]
        if stack[-1] == "tpl":
            if ch == "\\": i += 2
            elif ch == "`": stack.pop(); can_regex = False; i += 1
            elif s[i : i + 2] == "${": stack.append("expr"); can_regex = True; i += 2
            else: i += 1
        elif ch in " \t\r\n": i += 1
        elif s[i : i + 2] in ("//", "/*"): i = _skip_comment(s, i)
        elif ch in "'\"": i = _skip_string(s, i, ch); can_regex = False
        elif ch == "`": stack.append("tpl"); i += 1
        elif ch == "/" and can_regex: i = _skip_regex(s, i); can_regex = False
        elif ch in "([{": stack.append(ch); can_regex = True; i += 1
        elif ch in ")]}":
            popped = stack.pop()
            if popped != ("(" if ch == ")" else "[" if ch == "]" else ("expr" if popped == "expr" else "{")): return -1
            if not stack: return i
            can_regex = popped in ("{", "expr"); i += 1
        elif ch in "+-" and s[i : i + 2] == ch * 2: can_regex = False; i += 2
        elif (wm := WORD_RE.match(s, i)) is not None: can_regex = (i == 0 or s[i - 1] != ".") and wm.group(0) in REGEX_KW; i = wm.end()
        else: can_regex = ch != "."; i += 1
    return -1
def _find_owner_span(s: str, fn_name: str):
    pat = re.compile(rf"(?<![A-Za-z0-9_$])(?:async[ \t]+)?function[ \t]+{fn_name}[ \t]*\(")
    spans = []
    for m in pat.finditer(s):
        if any(cm.group(1) for cm in LINE_CMT_RE.finditer(s[s.rfind("\n", 0, m.start()) + 1 : m.start()])): continue
        if (close_paren := _find_matching_end(s, m.end() - 1)) == -1: continue
        open_brace = close_paren + 1
        while open_brace < len(s) and (s[open_brace] in " \t\r\n" or s[open_brace : open_brace + 2] in ("//", "/*")):
            open_brace = open_brace + 1 if s[open_brace] in " \t\r\n" else _skip_comment(s, open_brace)
        if open_brace >= len(s) or s[open_brace] != "{": continue
        if (close_brace := _find_matching_end(s, open_brace)) == -1: raise ValueError(f"{FAIL}: unterminated {fn_name}")
        spans.append((open_brace, close_brace + 1))
    if len(spans) != 1: raise ValueError(f"{FAIL}: expected single {fn_name}")
    return spans[0]
def voice_studio_detail_label_historical_source(source: str, file: str) -> str:
    if not isinstance(source, str) or not isinstance(file, str): raise TypeError(f"{FAIL}: source and file must be str")
    if file != PORTAL_FILE: return source
    if not any(sig.search(source) for sig in SIGNAL_RES): return source
    spans = {DETAIL_FN: _find_owner_span(source, DETAIL_FN), CARD_FN: _find_owner_span(source, CARD_FN)}
    edits = []
    for idx, (owner, old_expr, new_expr) in enumerate(RECORDS):
        pos = source.find(new_expr)
        if len(SIGNAL_RES[idx].findall(source)) != 1 or pos == -1 or source.find(new_expr, pos + len(new_expr)) != -1:
            raise ValueError(f"{FAIL}: expected single approved call {idx}")
        s, e = spans[owner]; os, oe = spans[CARD_FN if owner == DETAIL_FN else DETAIL_FN]
        if not (s <= pos and pos + len(new_expr) <= e and ((os <= s and e <= oe) or not (os <= pos and pos + len(new_expr) <= oe))):
            raise ValueError(f"{FAIL}: wrong owner for call {idx}")
        edits.append((pos, len(new_expr), old_expr))
    for pos, length, old_expr in sorted(edits, reverse=True): source = source[:pos] + old_expr + source[pos + length :]
    return source
