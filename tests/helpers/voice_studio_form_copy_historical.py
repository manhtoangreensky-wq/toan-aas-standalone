from __future__ import annotations

import hashlib
import json
from pathlib import Path
import re

from tests.helpers.voice_studio_action_feedback_historical import (
    voice_studio_action_feedback_historical_source,
)

__all__ = ["voice_studio_form_copy_historical_source"]

_FIXTURE_PATH = Path(__file__).resolve().parents[1] / "fixtures" / "voice-studio-form-copy-history.json"
_FIXTURE_SHA256_LF = "6a725828052800e263db15303a11b8712d92ef8bf7ed5f0c353982ba6278c788"
_SPEC_ID = "VOICE-STUDIO-FORM-COPY-20261204"
_BASE_SHA = "7307323b5e92f6457ebed209b96af6b6ecd23989"
_CVS_PREFIX = "customerVoiceStudio."
_INTEGRATION_FILE = "static/portal/integration.js"
_I18N_FILE = "static/portal/portal-i18n.js"
_RECORD_FILES = {"validation-integration": _INTEGRATION_FILE, "validation-catalogue": _I18N_FILE, "lane-0": _I18N_FILE, "lane-1": _I18N_FILE}
_ADDED_KEYS = tuple(
    f"{_CVS_PREFIX}validation.{s}"
    for s in (*(f"label_{i:02d}" for i in range(1, 18)), "template_line", "template_body", "template_reference", *(f"safety_{i:02d}" for i in range(1, 5)), "tag_limit_01", *(f"payload_{i:02d}" for i in range(1, 9)))
)
_CHANGED_KEYS = ("customerVoiceStudio.lane.description", "customerVoiceStudio.lane.saved.description")
_EOL_SPLIT_RE = re.compile(r"(\r\n|\n|\r)")
_TRAILING_COMMA_RE = re.compile(r",\s*\]$")


def _strip_cvs(key: str) -> str:
    return key[len(_CVS_PREFIX) :] if key.startswith(_CVS_PREFIX) else key


def _req_str(val: object, label: str, allow_nl: bool = False) -> str:
    if not isinstance(val, str) or not val:
        raise ValueError(f"Invalid {label}")
    if "\r" in val or (not allow_nl and "\n" in val):
        raise ValueError(f"Invalid newline in {label}")
    return val


def _split_lines(text: str) -> tuple[list[str], list[str]]:
    if not text:
        return [], []
    parts = _EOL_SPLIT_RE.split(text)
    bodies, eols = parts[0::2], parts[1::2]
    if bodies[-1] == "" and len(bodies) > len(eols):
        bodies.pop()
    else:
        eols.append("")
    return bodies, eols


def _join_lines(bodies: list[str], eols: list[str]) -> str:
    return "".join(b + e for b, e in zip(bodies, eols))


def _lf_lines(block: str) -> list[str]:
    return (block[:-1] if block.endswith("\n") else block).split("\n")


def _find_sublist(haystack: list[str], needle: list[str]) -> list[int]:
    n_len = len(needle)
    if n_len == 0 or n_len > len(haystack):
        return []
    first = needle[0]
    return [i for i in range(len(haystack) - n_len + 1) if haystack[i] == first and haystack[i : i + n_len] == needle]


def _parse_array_chunk(chunk: str) -> list[object] | None:
    cleaned = _TRAILING_COMMA_RE.sub("]", chunk) if "," in chunk else chunk
    for cand in ((chunk, cleaned) if cleaned != chunk else (chunk,)):
        try:
            obj = json.loads(cand)
            return obj if isinstance(obj, list) and obj and not isinstance(obj[0], list) else None
        except json.JSONDecodeError:
            pass
    return None


def _extract_bracket_arrays(line: str) -> list[list[object]]:
    results: list[list[object]] = []
    stack: list[int] = []
    in_str = escaped = False
    for idx, ch in enumerate(line):
        if in_str:
            if escaped:
                escaped = False
            elif ch == "\\":
                escaped = True
            elif ch == '"':
                in_str = False
            continue
        if ch == '"':
            in_str = True
        elif ch == "[":
            stack.append(idx)
        elif ch == "]" and stack:
            chunk = line[stack.pop() : idx + 1]
            if chunk.count('"') >= 2:
                parsed = _parse_array_chunk(chunk)
                if parsed is not None:
                    results.append(parsed)
    return results


def _req_locale_map(obj: object, label: str) -> dict[str, str]:
    if not isinstance(obj, dict) or set(obj) != {"vi", "en", "zh"}:
        raise ValueError(f"Invalid {label}")
    return {loc: _req_str(obj[loc], f"{label}.{loc}") for loc in ("vi", "en", "zh")}


def _load_fixture() -> tuple[dict[str, dict[str, object]], list[dict[str, str]], list[dict[str, object]]]:
    lf_bytes = _FIXTURE_PATH.read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(lf_bytes).hexdigest() != _FIXTURE_SHA256_LF:
        raise ValueError("Fixture LF SHA256 mismatch")
    data = json.loads(lf_bytes.decode("utf-8"))
    if not isinstance(data, dict) or data.get("spec_id") != _SPEC_ID or data.get("base_sha") != _BASE_SHA:
        raise ValueError("Fixture header mismatch")
    records = data.get("records")
    if not isinstance(records, list) or len(records) != 4:
        raise ValueError("Invalid fixture records")
    by_id: dict[str, dict[str, object]] = {}
    for rec in records:
        if not isinstance(rec, dict):
            raise ValueError("Invalid fixture record")
        rid, rfile = _req_str(rec.get("id"), "id"), _req_str(rec.get("file"), "file")
        if rid not in _RECORD_FILES or rfile != _RECORD_FILES[rid] or rid in by_id:
            raise ValueError(f"Invalid record identity: {rid}")
        _req_str(rec.get("owner_start"), f"{rid}.owner_start")
        _req_str(rec.get("owner_end"), f"{rid}.owner_end")
        if _req_str(rec.get("before"), f"{rid}.before", True) == _req_str(rec.get("after"), f"{rid}.after", True):
            raise ValueError(f"Unchanged record {rid}")
        sigs = rec.get("signals")
        if not isinstance(sigs, list) or not sigs or not all(_req_str(s, "sig") for s in sigs) or len(set(sigs)) != len(sigs):
            raise ValueError(f"Invalid signals in {rid}")
        by_id[rid] = rec
    if any(by_id[lid][f] != by_id["validation-catalogue"][f] for lid in ("lane-0", "lane-1") for f in ("owner_start", "owner_end")):
        raise ValueError("Mismatched i18n owner in fixture")
    added, changed = data.get("added_rows"), data.get("changed_rows")
    if not isinstance(added, list) or len(added) != 33 or not isinstance(changed, list) or len(changed) != 2:
        raise ValueError("Invalid added_rows or changed_rows")
    for i, row in enumerate(added):
        if not isinstance(row, dict) or set(row) != {"key", "vi", "en", "zh"} or not all(_req_str(row[k], f"a.{k}") for k in row):
            raise ValueError(f"Invalid added_rows[{i}]")
    for i, row in enumerate(changed):
        if not isinstance(row, dict) or set(row) != {"key", "before", "after"}:
            raise ValueError(f"Invalid changed_rows[{i}]")
        _req_str(row["key"], "c.key")
        b_loc, a_loc = _req_locale_map(row["before"], "c.before"), _req_locale_map(row["after"], "c.after")
        if any(b_loc[loc] == a_loc[loc] for loc in ("vi", "en", "zh")):
            raise ValueError("Unchanged changed_rows locale")
    if tuple(r["key"] for r in added) != _ADDED_KEYS or tuple(r["key"] for r in changed) != _CHANGED_KEYS:
        raise ValueError("Fixture row keys mismatch")
    triples = [(r["vi"], r["en"], r["zh"]) for r in added] + [(r[p]["vi"], r[p]["en"], r[p]["zh"]) for r in changed for p in ("before", "after")]
    if len(set(triples)) != 37:
        raise ValueError("Duplicate locale triples in fixture")
    for idx, lid in enumerate(("lane-0", "lane-1")):
        crow = changed[idx]
        for p in ("before", "after"):
            lines = _lf_lines(str(by_id[lid][p]))
            if len(lines) != 1 or _extract_bracket_arrays(lines[0]) != [[_strip_cvs(crow["key"]), crow[p]["vi"], crow[p]["en"], crow[p]["zh"]]]:
                raise ValueError(f"Fixture {lid}.{p} mismatch")
    return by_id, added, changed


import json

_ALIAS_KEYS: dict[str, tuple[str, ...]] = {
    "validation.label_01": ("filter.tag.label",), "validation.label_02": ("field.title.label",), "validation.label_03": ("field.kind.label",),
    "validation.label_04": ("field.languageLabel", "field.language.label", "script.field.language"), "validation.label_05": ("vaultKind.deliveryStyle", "field.style.label"),
    "validation.label_06": ("field.context.label",), "validation.label_07": ("field.consent.label",), "validation.label_08": ("field.consentNote.label",),
    "validation.label_11": ("script.field.title",), "validation.label_12": ("script.field.kind",), "validation.label_13": ("script.field.audience",),
    "validation.label_14": ("script.field.text",), "validation.label_16": ("script.field.pronunciation",), "validation.label_17": ("filter.q.label",),
}


def _locate_owner(bodies: list[str], eols: list[str], owner_start: str, owner_end: str) -> tuple[int, int, str]:
    starts = [i for i, b in enumerate(bodies) if b.startswith(owner_start)]
    ends = [i for i, b in enumerate(bodies) if b.startswith(owner_end)]
    if len(starts) != 1 or len(ends) != 1 or starts[0] >= ends[0]:
        raise ValueError("Missing, duplicate, or malformed owner boundaries")
    owner_eols = set(eols[starts[0]:ends[0]])
    if len(owner_eols) != 1 or next(iter(owner_eols)) not in ("\n", "\r\n"):
        raise ValueError("Unsupported or mixed EOL inside owned record")
    return starts[0], ends[0], next(iter(owner_eols))


def _revert_integration(source: str, rec: dict[str, object]) -> str:
    bodies, eols = _split_lines(source)
    signals = list(rec["signals"])  # type: ignore[arg-type]
    before_b, after_b = _lf_lines(str(rec["before"])), _lf_lines(str(rec["after"]))
    all_after = _find_sublist(bodies, after_b)
    before_sig = {sig: sum(b.count(sig) for b in before_b) for sig in signals}
    if not all_after and not any(source.count(sig) > (1 if _find_sublist(bodies, before_b) else 0) * before_sig[sig] for sig in signals):
        return source
    s_i, e_i, eol = _locate_owner(bodies, eols, str(rec["owner_start"]), str(rec["owner_end"]))
    after_hits, before_hits = _find_sublist(bodies[s_i:e_i], after_b), _find_sublist(bodies[s_i:e_i], before_b)
    if len(after_hits) > 1 or len(before_hits) > 1 or len(all_after) != len(after_hits):
        raise ValueError("Duplicate or misplaced integration validation block")
    if len(after_hits) == 1:
        if before_hits or any(source.count(sig) != sum(b.count(sig) for b in after_b) for sig in signals):
            raise ValueError("Invalid integration validation block or stray signals")
        abs_s = s_i + after_hits[0]
        bodies[abs_s:abs_s + len(after_b)], eols[abs_s:abs_s + len(after_b)] = before_b, [eol] * len(before_b)
        return _join_lines(bodies, eols)
    if len(before_hits) == 1 and all(source.count(sig) == before_sig[sig] for sig in signals):
        return source
    raise ValueError("Integration new signals outside exact after block")


def _parse_copy_line(body: str) -> tuple[list[list[object]], bool]:
    s = body.strip()
    s = s[1:].lstrip() if s.startswith(",") else s
    s = s[:-1].rstrip() if s.endswith(",") else s
    if s.startswith("[") and s.endswith("]"):
        try:
            obj = json.loads(s)
            return ([obj], all(not isinstance(x, (list, dict)) for x in obj)) if isinstance(obj, list) else ([], False)
        except json.JSONDecodeError:
            pass
    return (_extract_bracket_arrays(s if s.startswith("[") else body) if "[" in body and "]" in body else []), False


def _revert_i18n(source: str, by_id: dict[str, dict[str, object]], added: list[dict[str, str]], changed: list[dict[str, object]]) -> str:
    cat_rec, lane_recs = by_id["validation-catalogue"], {"lane.description": by_id["lane-0"], "lane.saved.description": by_id["lane-1"]}
    val_short = {_strip_cvs(r["key"]) for r in added}
    val_all = val_short | {r["key"] for r in added}
    triple_aliases = {(r["vi"], r["en"], r["zh"]): _ALIAS_KEYS.get(_strip_cvs(r["key"]), ()) for r in added}
    val_sets, alias_pairs = {frozenset(t) for t in triple_aliases}, {(ak, t) for t, aks in triple_aliases.items() for ak in aks}
    lane_full = {str(r["key"]) for r in changed}
    lane_after_triples = {(r["after"]["vi"], r["after"]["en"], r["after"]["zh"]) for r in changed}  # type: ignore[index]
    lane_after_sets, lane_after_strs = {frozenset(t) for t in lane_after_triples}, {r["after"][loc] for r in changed for loc in ("vi", "en", "zh")}  # type: ignore[index]
    hint_re = re.compile("|".join(re.escape(h) for h in sorted({'"validation.', '"customerVoiceStudio.validation.', '"lane.', '"customerVoiceStudio.lane.', *(r["vi"] for r in added), *(r["zh"] for r in added), *lane_after_strs}, key=len, reverse=True)))
    key_lit_re = re.compile(r"(?<!\\)(?:" + "|".join(re.escape(f'"{k}"') for k in sorted(val_all | lane_full, key=len, reverse=True)) + r")")
    q_re = lambda s: re.compile(r"(?<!\\)" + re.escape(json.dumps(s, ensure_ascii=False)))
    quoted_check = [(tuple(q_re(x) for x in t), tuple(q_re(ak) for ak in aks)) for t, aks in [*triple_aliases.items(), *((t, ()) for t in lane_after_triples)]]
    bodies, eols = _split_lines(source)
    val_hits: list[tuple[int, str]] = []
    lane_hits: list[tuple[int, str, bool, bool]] = []
    for idx, body in enumerate(bodies):
        if body.count('"') < 2 or ("\\" not in body and not hint_re.search(body)):
            continue
        parsed, clean_flat = _parse_copy_line(body)
        line_sig = False
        for row in parsed:
            k = row[0] if row and isinstance(row[0], str) else ""
            vals_str = len(row) == 4 and all(isinstance(x, str) for x in row[1:])
            t = (str(row[1]), str(row[2]), str(row[3])) if vals_str else ("", "", "")
            is_alias = vals_str and (k, t) in alias_pairs
            is_val = (not is_alias) and (k in val_all or (vals_str and (t in triple_aliases or frozenset(t) in val_sets)))
            is_lane = k in lane_full or any(x in lane_after_strs for x in row[1:] if isinstance(x, str)) or (vals_str and (t in lane_after_triples or frozenset(t) in lane_after_sets))
            if is_val or is_lane:
                line_sig = True
                if not (vals_str and isinstance(row[0], str)) or len(parsed) > 1:
                    raise ValueError("Invalid or multi-array voice studio copy row")
                if is_val:
                    val_hits.append((idx, k))
                if is_lane:
                    lane_hits.append((idx, k, True, True))
            elif k in lane_recs:
                lane_hits.append((idx, k, False, vals_str and len(parsed) == 1))
        if clean_flat and not line_sig and any(any(x in (val_all | lane_full) for x in r if isinstance(x, str)) for r in parsed):
            raise ValueError("Unexpected validation key in array row")
        if not clean_flat:
            u = re.sub(r"\\(\\|u([0-9a-fA-F]{4}))", lambda m: m.group(0) if m.group(1) == "\\" else chr(int(m.group(2), 16)), body) if "\\u" in body else body
            if (not line_sig and key_lit_re.search(u)) or any(all(r.search(u) for r in tr) and not any(a.search(u) for a in aks) for tr, aks in quoted_check):
                raise ValueError("Malformed voice studio copy witness")
    cat_after, cat_before = _lf_lines(str(cat_rec["after"])), _lf_lines(str(cat_rec["before"]))
    if not (val_hits or any(sig for _, _, sig, _ in lane_hits) or _find_sublist(bodies, cat_after)):
        return source
    s_i, e_i, eol = _locate_owner(bodies, eols, str(cat_rec["owner_start"]), str(cat_rec["owner_end"]))
    if any(not (s_i <= i < e_i) for i, _ in val_hits) or any((sig and not (s_i <= i < e_i)) or (s_i <= i < e_i and not ok) for i, _, sig, ok in lane_hits):
        raise ValueError("Invalid or misplaced voice studio copy row")
    val_in, lane_in = [(i - s_i, k) for i, k in val_hits], [(i - s_i, k) for i, k, _, _ in lane_hits if s_i <= i < e_i]
    owner_bodies, cat_slice = bodies[s_i:e_i], None
    cat_hits = _find_sublist(owner_bodies, cat_after)
    if len(cat_hits) > 1:
        raise ValueError("Duplicate validation-catalogue block")
    if len(cat_hits) == 1:
        cat_rel, cat_end = cat_hits[0], cat_hits[0] + len(cat_after)
        block_keys = [k for rel_i, k in val_in if cat_rel <= rel_i < cat_end]
        if len(val_in) != 33 or len(block_keys) != 33 or set(block_keys) != val_short:
            raise ValueError("Unexpected validation rows alongside catalogue block")
        cat_slice = (s_i + cat_rel, s_i + cat_end)
    elif val_in:
        raise ValueError("Partial, modified, or misplaced validation rows")
    lane_exp = {k: (_lf_lines(str(r["before"]))[0], _lf_lines(str(r["after"]))[0]) for k, r in lane_recs.items()}
    lane_seen, after_lanes = set(), {}
    for rel_i, k in lane_in:
        if k not in lane_recs or k in lane_seen or owner_bodies[rel_i] not in lane_exp[k]:
            raise ValueError("Invalid, duplicate, or misformatted lane row")
        lane_seen.add(k)
        if owner_bodies[rel_i] == lane_exp[k][1]:
            after_lanes[k] = rel_i
    if len(after_lanes) == 1:
        raise ValueError("Partial or mixed lane-0/lane-1 rows")
    for k, rel_i in after_lanes.items():
        bodies[s_i + rel_i] = lane_exp[k][0]
    if cat_slice:
        bodies[cat_slice[0]:cat_slice[1]], eols[cat_slice[0]:cat_slice[1]] = cat_before, [eol] * len(cat_before)
    return _join_lines(bodies, eols) if (after_lanes or cat_slice) else source


def voice_studio_form_copy_historical_source(source: str, file: str) -> str:
    """Revert VOICE-STUDIO-FORM-COPY-20261204 edits to BASE history or fail closed."""
    if not isinstance(source, str) or not isinstance(file, str):
        raise TypeError("source and file must be str")
    by_id, added, changed = _load_fixture()
    norm_file = file.replace("\\", "/")
    source = voice_studio_action_feedback_historical_source(source, norm_file)
    if norm_file == _INTEGRATION_FILE:
        return _revert_integration(source, by_id["validation-integration"])
    if norm_file == _I18N_FILE:
        return _revert_i18n(source, by_id, added, changed)
    return source
