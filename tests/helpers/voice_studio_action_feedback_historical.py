from __future__ import annotations

from dataclasses import dataclass
import hashlib
import json
from pathlib import Path
import posixpath
import re
from typing import Optional

_FIXTURE_SHA256 = "d4b95cc0cd06ad3dc096cd66ae6a610310ab61444158a73339e77bf6c1400015"
_FIXTURE_BYTES = 39052
_BASE_SHA = "28f3f346046bcf038932d024758581d7c5c43c0d"
_NS = "customerVoiceStudio.feedback.action."
_INTEGRATION_FILE = "static/portal/integration.js"
_I18N_FILE = "static/portal/portal-i18n.js"
_SUBDUB_COPY_OLD = (
    "Cần tài khoản đã nạp Xu. Cước dịch trực tiếp bằng hai lần cước Phụ đề & Lồng tiếng thông thường.",
    "An account topped up with Xu is required. Live translation costs twice the standard Subtitles & Dubbing rate.",
    "需要已充值 Xu 的账户。实时翻译费用为常规字幕与配音费用的两倍。",
)
_SUBDUB_COPY_NEW = (
    "Cần tài khoản đã nạp Xu để sử dụng dịch trực tiếp.",
    "An account topped up with Xu is required to use live translation.",
    "需要已充值 Xu 的账户才能使用实时翻译。",
)
_INTEGRATION_SIGNALS = (
    "VOICE_STUDIO_FEEDBACK_ACTIONS",
    "VOICE_STUDIO_ACTION_FEEDBACK",
    "voiceStudioActionFeedbackText",
)
_OWNER_SPECS = {
    "integration-00": ("  function voiceStudioFeedbackText(", "  function validVoiceStudioScriptId(", False),
    "integration-01": ("  async function voiceStudioMutation(", "\n  }", "mutation"),
    "integration-02": ('      if (action === "voice-vault-create") {', '      if (action === "voice-vault-update") {', False),
    "integration-03": ('      if (action === "voice-vault-update") {', '      if (["voice-vault-archive"', False),
    "integration-04": ('      if (["voice-vault-archive"', '      if (action === "voice-vault-compose") {', False),
    "integration-05": ('      if (["voice-vault-archive"', '      if (action === "voice-vault-compose") {', False),
    "integration-06": ('      if (action === "voice-vault-compose") {', '      if (action === "voice-script-create") {', False),
    "integration-07": ('      if (action === "voice-script-create") {', '      if (action === "voice-script-update") {', False),
    "integration-08": ('      if (action === "voice-script-update") {', '      if (["voice-script-archive"', False),
    "integration-09": ('      if (["voice-script-archive"', '      if (action === "voice-script-cue-sheet") {', False),
    "integration-10": ("      const editorialError =", "    } finally {\n      if (featureSubmission) {", False),
    "i18n-00": ("    VOICE_STUDIO_UI_COPY_ROWS.forEach", "  const VOICE_UI_COPY_ROWS = [", True),
}
_STR_LIT = r'(?:"(?:\\.|[^"\\])*"|\'(?:\\.|[^\'\\])*\')'
_STR_LIT_RE = re.compile(_STR_LIT)
_ROW_LINE_RE = re.compile(rf"^\s*,?\s*(\[\s*(?:{_STR_LIT}(?:\s*,\s*{_STR_LIT})*\s*,?\s*)?\])\s*,?\s*(?://.*)?$")
_MUTATION_END_RE = re.compile(r"\r?\n  \}(?=[ \t]*(?://[^\r\n]*)?(?:\r?\n|$))")
_ESC_RE = re.compile(r"\\(u\{[0-9a-fA-F]+\}|u[0-9a-fA-F]{4}|x[0-9a-fA-F]{2}|.)")
_ESC_MAP = {"n": "\n", "r": "\r", "t": "\t", "b": "\b", "f": "\f"}
__all__ = ["voice_studio_action_feedback_historical_source"]


@dataclass(frozen=True)
class _Fixture:
    records_by_file: dict[str, tuple[dict[str, str], ...]]
    short_keys: frozenset[str]
    owned_triples: frozenset[tuple[str, str, str]]
    quoted_key_re: re.Pattern[str]
    key_token_re: re.Pattern[str]
    triple_vi_re: re.Pattern[str]


_CACHED_FIXTURE: Optional[_Fixture] = None


def _load_fixture() -> _Fixture:
    global _CACHED_FIXTURE
    if _CACHED_FIXTURE is not None:
        return _CACHED_FIXTURE
    path = Path(__file__).resolve().parents[2] / "tests" / "fixtures" / "voice-studio-action-feedback-history.json"
    raw = path.read_bytes().replace(b"\r\n", b"\n")
    if len(raw) != _FIXTURE_BYTES or hashlib.sha256(raw).hexdigest() != _FIXTURE_SHA256:
        raise ValueError("fixture size or sha256 mismatch")
    data = json.loads(raw.decode("utf-8"))
    if (
        not isinstance(data, dict)
        or not isinstance(data.get("spec_id"), str)
        or not data["spec_id"].strip()
        or data.get("base_sha") != _BASE_SHA
        or not isinstance(data.get("namespace"), str)
        or data["namespace"].rstrip(".") != _NS.rstrip(".")
    ):
        raise ValueError("fixture metadata mismatch")
    actions, records, rows = data.get("actions"), data.get("records"), data.get("added_rows")
    if not (isinstance(actions, list) and len(actions) == 18 and all(isinstance(a, str) and a for a in actions)):
        raise ValueError("fixture actions mismatch")
    if not (isinstance(records, list) and len(records) == 12 and isinstance(rows, list) and len(rows) == 44):
        raise ValueError("fixture counts mismatch")
    expected_ids = [f"integration-{i:02d}" for i in range(11)] + ["i18n-00"]
    for idx, (rec, exp_id) in enumerate(zip(records, expected_ids)):
        exp_file = _INTEGRATION_FILE if idx < 11 else _I18N_FILE
        if (
            not isinstance(rec, dict)
            or rec.get("id") != exp_id
            or rec.get("file") != exp_file
            or not isinstance(rec.get("before"), str)
            or not isinstance(rec.get("after"), str)
        ):
            raise ValueError("fixture record mismatch")
    short_keys: set[str] = set()
    triples: set[tuple[str, str, str]] = set()
    for row in rows:
        if not isinstance(row, dict) or not isinstance(row.get("key"), str) or not row["key"].startswith(_NS):
            raise ValueError("fixture row key mismatch")
        sk = row["key"][len(_NS) :]
        vi, en, zh = row.get("vi"), row.get("en"), row.get("zh")
        if not sk or not all(isinstance(v, str) and v for v in (vi, en, zh)):
            raise ValueError("fixture row values mismatch")
        short_keys.add(sk)
        triples.add((vi, en, zh))
    if len(short_keys) != 44:
        raise ValueError("duplicate fixture short keys")
    alts = "|".join(re.escape(k) for k in sorted(short_keys, key=len, reverse=True))
    vi_alts = "|".join(re.escape(v) for v in sorted({v for v, _, _ in triples}, key=len, reverse=True))
    _CACHED_FIXTURE = _Fixture(
        records_by_file={_INTEGRATION_FILE: tuple(records[:11]), _I18N_FILE: tuple(records[11:])},
        short_keys=frozenset(short_keys),
        owned_triples=frozenset(triples),
        quoted_key_re=re.compile(rf"""(["'`])(?:{alts})\1"""),
        key_token_re=re.compile(rf"(?:{re.escape(_NS)}|{alts})"),
        triple_vi_re=re.compile(vi_alts),
    )
    return _CACHED_FIXTURE


def _decode_js_str(token: str) -> str:
    def _sub(m: re.Match[str]) -> str:
        esc = m.group(1)
        if esc.startswith("u{"):
            code = int(esc[2:-1], 16)
            return chr(code) if code <= 0x10FFFF else m.group(0)
        if esc.startswith(("u", "x")):
            return chr(int(esc[1:], 16))
        return _ESC_MAP.get(esc, esc)

    return _ESC_RE.sub(_sub, token[1:-1])


def _parse_row_items(line: str) -> Optional[list[str]]:
    m = _ROW_LINE_RE.match(line)
    if m:
        arr = m.group(1)
        try:
            parsed = json.loads(arr)
            if isinstance(parsed, list) and all(isinstance(x, str) for x in parsed):
                return parsed
        except ValueError:
            pass
        return [_decode_js_str(tok.group(0)) for tok in _STR_LIT_RE.finditer(arr)]
    s = line.strip()
    if s.startswith(","):
        s = s[1:].lstrip()
    if s.endswith(","):
        s = s[:-1].rstrip()
    if s.startswith("[") and s.endswith("]"):
        try:
            parsed = json.loads(s)
            if isinstance(parsed, list) and parsed and isinstance(parsed[0], str):
                return [x if isinstance(x, str) else "" for x in parsed]
        except ValueError:
            pass
    return None


def _has_owned_signal(source: str, norm_file: str, fx: _Fixture) -> bool:
    if norm_file == _INTEGRATION_FILE:
        return any(sig in source for sig in _INTEGRATION_SIGNALS)
    if "VOICE_STUDIO_ACTION_FEEDBACK_COPY_ROWS" in source or _NS in source or fx.quoted_key_re.search(source):
        return True
    for line in source.splitlines():
        ls = line.lstrip()
        if not ls or ls[0] not in "[," or "]" not in ls or (ls[0] == "," and not ls[1:].lstrip().startswith("[")):
            continue
        if (
            "\\" not in line
            and not fx.key_token_re.search(line)
            and not (fx.triple_vi_re.search(line) and any(vi in line and en in line and zh in line for vi, en, zh in fx.owned_triples))
        ):
            continue
        items = _parse_row_items(line)
        if not items:
            continue
        key = items[0]
        short_k = key[len(_NS) :] if key.startswith(_NS) else key
        if short_k in fx.short_keys or key.startswith(_NS):
            return True
        if len(items) >= 4 and (items[1], items[2], items[3]) in fx.owned_triples:
            return True
    return False


def _find_all(haystack: str, needle: str) -> list[int]:
    hits: list[int] = []
    pos = 0
    while True:
        idx = haystack.find(needle, pos)
        if idx < 0:
            return hits
        hits.append(idx)
        pos = idx + 1


def _find_exact_span(source: str, norm_source: str, text_lf: str) -> tuple[int, int, bool]:
    if "\n" not in text_lf:
        hits = _find_all(source, text_lf)
        if len(hits) != 1 or len(_find_all(norm_source, text_lf)) != 1:
            raise ValueError("expected unique single-line match")
        return hits[0], hits[0] + len(text_lf), False
    text_crlf = text_lf.replace("\n", "\r\n")
    lf_hits = [
        pos
        for pos in _find_all(source, text_lf)
        if not (pos > 0 and source[pos - 1] == "\r" and text_lf.startswith("\n"))
    ]
    crlf_hits = _find_all(source, text_crlf)
    all_hits = [(pos, pos + len(text_lf), False) for pos in lf_hits] + [(pos, pos + len(text_crlf), True) for pos in crlf_hits]
    if len(all_hits) != 1 or len(_find_all(norm_source, text_lf)) != 1:
        raise ValueError("expected unique multiline LF or CRLF match")
    return all_hits[0]


def _owner_bounds(source: str, norm_source: str, rec_id: str) -> tuple[int, int]:
    start_marker, end_marker, mode = _OWNER_SPECS[rec_id]
    _, owner_start, _ = _find_exact_span(source, norm_source, start_marker)
    if mode == "mutation":
        m = _MUTATION_END_RE.search(source, owner_start)
        if not m:
            raise ValueError("missing mutation end anchor")
        owner_end = m.start()
    else:
        e_start, e_end, _ = _find_exact_span(source, norm_source, end_marker)
        owner_end = e_end if mode else e_start
    if owner_start > owner_end:
        raise ValueError("inverted owner bounds")
    return owner_start, owner_end


def _peel_independent_subdub_copy(source: str) -> str:
    out = source
    for old, new in zip(_SUBDUB_COPY_OLD, _SUBDUB_COPY_NEW):
        out = out.replace(new, old)
    return out


def voice_studio_action_feedback_historical_source(source: str, file: str) -> str:
    """Reverse finite 06D2 voice studio action feedback changes back to BASE 28f."""
    if not isinstance(source, str) or not isinstance(file, str):
        raise TypeError("source and file must be strings")
    norm_file = posixpath.normpath(file.replace("\\", "/"))
    if norm_file not in (_INTEGRATION_FILE, _I18N_FILE):
        return source
    fx = _load_fixture()
    if not _has_owned_signal(source, norm_file, fx):
        return source
    source = _peel_independent_subdub_copy(source) if norm_file == _I18N_FILE else source
    norm_source = source.replace("\r\n", "\n")
    planned: list[tuple[int, int, str]] = []
    prev_end = 0
    for rec in fx.records_by_file[norm_file]:
        owner_start, owner_end = _owner_bounds(source, norm_source, rec["id"])
        span_start, span_end, is_crlf = _find_exact_span(source, norm_source, rec["after"])
        if not (owner_start <= span_start and span_end <= owner_end):
            raise ValueError(f"record {rec['id']} outside owner interval")
        if span_start < prev_end:
            raise ValueError(f"record {rec['id']} violates physical order")
        prev_end = span_end
        repl = rec["before"].replace("\n", "\r\n") if is_crlf else rec["before"]
        planned.append((span_start, span_end, repl))
    out: list[str] = []
    cursor = 0
    for span_start, span_end, repl in planned:
        out.append(source[cursor:span_start])
        out.append(repl)
        cursor = span_end
    out.append(source[cursor:])
    reverted = "".join(out)
    if _has_owned_signal(reverted, norm_file, fx):
        raise ValueError("owned signal remained after inverse")
    return reverted
